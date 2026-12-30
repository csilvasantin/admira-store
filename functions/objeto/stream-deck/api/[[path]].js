// API del puente EN VIVO del Stream Deck XL (Carlos, 5-nov-2026 · Woz «continua con el bridge en vivo»).
// AdmiraNeXT01 (antes METAHUMAN) lee el perfil activo de Elgato (ProfilesV3 · Pages.Current), compone la cara 8×4 y la
// sube aquí con la misma clave Bearer sc_… del puente de ventiladores. El gemelo público
// (/objeto/stream-deck/) lee la cara y el estado SIN sesión: es lo que hay sobre la mesa. Esta función
// firma con SUPERCOMPUTER_PROXY_KEY (secreto de Pages) y esa clave nunca llega al navegador.
// Todo vive en el Worker «supercomputer» (admira-tv/tools/player-ventiladores/nube), rutas /streamdeck*.
// Señal de REPOSO (10-nov-2026): el POST puede llevar `reposo` {estado:'reposo'|'activo', desde, ts, fuente,
// playlist, pieza}; esta función solo la valida por encima (objeto o null) y la nube la guarda y la devuelve
// en GET estado. Sin `reposo` todo sigue como antes. Especificación: docs § «Señal de reposo».
// Nota: el Durable Object de la nube se sigue llamando «metahuman» (idFromName): es un id interno; cambiarlo
// perdería el estado guardado, así que se mantiene como alias.
// Guía: admira-xp/docs/objeto-stream-deck.md.
import {siteForHost,readSession} from '../../../_perimetro.js';
import {crearPase,leerPase} from '../../../supercomputer/pc-cocina/api/[[path]].js';
import {NUBE} from '../../../supercomputer/api/[[path]].js';
import {almacenNube, atender, leerCuerpo} from '../../../_lanzadera.js';

const HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers:HEADERS});
export const MAX_FACE=1600000;

export const ESTADOS_REPOSO=['reposo','activo'];
// Comprueba solo la forma de la señal de reposo; el resto del cuerpo pasa intacto a la nube.
export function validarReposo(texto){
  let b;try{b=JSON.parse(texto);}catch{return null;} // JSON roto: lo rechaza la nube, como antes
  if(!b||typeof b!=='object'||!('reposo' in b)||b.reposo===null)return null;
  const r=b.reposo;
  if(typeof r!=='object'||Array.isArray(r))return 'reposo';
  if(!ESTADOS_REPOSO.includes(r.estado))return 'reposo_estado';
  if(r.pieza!=null&&(typeof r.pieza!=='object'||Array.isArray(r.pieza)))return 'reposo_pieza';
  return null;
}

// Campos que identifican el aparato físico (serie, VID/PID, host): nunca en la respuesta pública (#8378).
export const CAMPOS_PRIVADOS=['serial','serie','vid','pid','host','hostname','maquina'];
export function estadoPublico(e){
  if(!e||typeof e!=='object'||Array.isArray(e))return {ok:false,error:'estado_invalido'};
  const o={...e};for(const k of CAMPOS_PRIVADOS)delete o[k];return o;
}

export function destinoStreamDeck(method,ruta){
  if(method==='POST'&&(ruta==='face'||ruta==='maquina'))return '/streamdeck';
  if(method==='GET'&&ruta==='face.png')return '/streamdeck/face.png';
  if(method==='GET'&&ruta==='estado')return '/streamdeck/estado';
  return null;
}

// ── #8378 (23-dic-2026): login obligatorio y cola de comandos ─────────────────────────────────────────────────
// Leer (estado, face.png) y pulsar (cmd) piden ahora identidad: la sesión de admira.store (mismo origen), un pase
// del gemelo (aud «gemelo:streamdeck», 1 h, lo da GET enlace tras la sesión) desde AInimation, o, solo para leer,
// la clave de servidor X-Streamdeck-Lectura (el Win95 de admira.live, que ya exige su propia sesión). Sin nada: 401.
// El puente del 01 recoge la cola (GET cola) y acusa (POST cola/ack) con su clave Bearer sc_…, que valida la nube.
export const AUD_STREAMDECK='gemelo:streamdeck';
export const ORIGENES_SD=['https://www.ainimation.studio','https://ainimation.studio','https://ainimation.pages.dev'];
export const ENLACE_SD='/objeto/stream-deck/api/enlace';
const LECTURAS=['estado','face.png'];
export function rutaGemelo(method,ruta){
  if(method==='GET'&&LECTURAS.includes(ruta))return {destino:'/streamdeck/'+ruta,lectura:true};
  if(method==='POST'&&ruta==='cmd')return {destino:'/streamdeck/cmd',lectura:false};
  const m=/^cmd\/([a-z0-9-]{4,40})$/.exec(ruta);
  if(method==='GET'&&m)return {destino:'/streamdeck/cmd/'+m[1],lectura:true};
  return null;
}
function igualTexto(a,b){
  const x=new TextEncoder().encode(String(a??'')),y=new TextEncoder().encode(String(b??''));
  if(!x.length||x.length!==y.length)return false;let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;
}
// Quién llama: {email, lectura} o null. lectura=true no puede pulsar.
export async function identidad(request,env,site,fetcher){
  const auth=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(auth.startsWith('gm_')){
    const p=await leerPase(auth,env,undefined,[AUD_STREAMDECK]);
    return p?{email:p.email,lectura:false,via:'pase'}:null;
  }
  const clave=request.headers.get('X-Streamdeck-Lectura');
  if(clave)return env.STREAMDECK_LECTURA_KEY&&igualTexto(clave,env.STREAMDECK_LECTURA_KEY)?{email:'servidor-lectura',lectura:true,via:'clave'}:null;
  const session=await readSession(request,env,site,fetcher).catch(()=>null);
  return session?{email:session.email||'agente',lectura:!!session.lectura,via:'sesion'}:null;
}
function paginaEnlace(origen,mensaje){
  const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/[^A-Za-z0-9]/g,'').slice(0,22);
  const datos=JSON.stringify({origen,mensaje}).replace(/</g,'\\u003c');
  const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>Enlazar el Stream Deck · admira.store</title>'
    +'<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#05070d;color:#e8f0ff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}</style>'
    +'</head><body><p id="m">Enlazando el Stream Deck… / Linking the Stream Deck…</p><script nonce="'+nonce+'">'
    +'const d='+datos+',m=document.getElementById("m");'
    +'if(window.opener&&!window.opener.closed){window.opener.postMessage(d.mensaje,d.origen);'
    +'m.textContent=d.mensaje.error?"Tu acceso es de solo lectura: puedes mirar, no pulsar. / Read-only access: you can look, not press.":"Stream Deck enlazado. Puedes cerrar esta ventana. / Linked. You can close this window.";'
    +'if(!d.mensaje.error)setTimeout(()=>window.close(),400);'
    +'}else m.textContent="Sesión iniciada. Vuelve al gemelo y pulsa «Iniciar sesión» otra vez. / Signed in. Go back to the twin and press Sign in again.";'
    +'<\/script></body></html>';
  return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
}
async function enlace(request,env,site,url,fetcher){
  if(request.method!=='GET')return reply({ok:false,error:'method'},405);
  const origen=url.searchParams.get('o')||'';
  if(!ORIGENES_SD.includes(origen))return reply({ok:false,error:'origin'},403);
  const session=await readSession(request,env,site,fetcher).catch(()=>null);
  if(!session)return new Response(null,{status:302,headers:{Location:'/auth/login?return_to='+encodeURIComponent(ENLACE_SD+'?o='+encodeURIComponent(origen)),'Cache-Control':'no-store'}});
  const base={type:'admira:streamdeck:pase'};
  if(session.lectura)return paginaEnlace(origen,{...base,error:'read_only'});
  const {pase,exp}=await crearPase(env,session.email||'agente',undefined,AUD_STREAMDECK);
  return paginaEnlace(origen,{...base,pase,exp,email:session.email||''});
}

export async function onRequest({request,env,params},fetcher=fetch){
  const url=new URL(request.url);
  const site=siteForHost(url.hostname);
  if(!site)return reply({ok:false,error:'host'},421);
  const ruta=[].concat(params?.path||[]).join('/');
  const nube=String(env.SUPERCOMPUTER_API||NUBE).replace(/\/$/,'');
  if(ruta==='enlace')return enlace(request,env,site,url,fetcher);
  // Cara pública del gemelo (Carlos, 30-dic-2026 11:19: «tiene que ser exactamente igual»): la imagen 8×4 que
  // publica el puente del XL (página activa o salvapantallas real), sin sesión y sin metadatos: ni serie, ni VID/PID,
  // ni ficha de teclas. Ver la ficha y pulsar siguen pidiendo sesión; aquí solo sale el PNG.
  if(ruta==='cara.png'&&(request.method==='GET'||request.method==='HEAD'||request.method==='OPTIONS')){
    const o=request.headers.get('Origin')||'';
    const corsPub={'Access-Control-Allow-Origin':ORIGENES_SD.includes(o)?o:'*','Access-Control-Allow-Methods':'GET, HEAD, OPTIONS','Access-Control-Expose-Headers':'ETag, X-En-Linea','Vary':'Origin'};
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:corsPub});
    if(!env.SUPERCOMPUTER_PROXY_KEY)return reply({ok:false,error:'not_configured'},503);
    const resp=await fetcher(nube+'/streamdeck/face.png',{headers:{'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY},signal:AbortSignal.timeout(8000)}).catch(()=>null);
    if(!resp||resp.status!==200)return new Response(null,{status:404,headers:{'Cache-Control':'no-store',...corsPub}});
    const h={'Content-Type':'image/png','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...corsPub};
    if(resp.headers.get('etag'))h['ETag']=resp.headers.get('etag');
    if(resp.headers.get('x-en-linea'))h['X-En-Linea']=resp.headers.get('x-en-linea');
    return new Response(request.method==='HEAD'?null:resp.body,{status:200,headers:h});
  }
  // AdmiraDesk (26-nov-2026): el plugin del XL pide la cara y manda las pulsaciones por aquí, con la clave Bearer
  // de la máquina, que valida la nube. Sin CORS.
  if(ruta.startsWith('lanzadera/'))return lanzaderaMaquina(request,env,ruta.slice(10),fetcher);
  // Puente del 01: subir la cara (POST face/maquina), recoger la cola (GET cola) y acusar (POST cola/ack).
  const puente=(request.method==='POST'&&(ruta==='face'||ruta==='maquina'))||(request.method==='GET'&&ruta==='cola')||(request.method==='POST'&&ruta==='cola/ack');
  if(puente){
    const auth=request.headers.get('Authorization')||'';
    if(!/^Bearer\s+sc_[a-f0-9]{64}$/i.test(auth))return reply({ok:false,error:'unauthorized'},401);
    let init={method:request.method,headers:{Authorization:auth}};
    if(request.method==='POST'){
      const body=await request.text();
      if(body.length>MAX_FACE)return reply({ok:false,error:'too_large'},413);
      if(ruta!=='cola/ack'){const fallo=validarReposo(body);if(fallo)return reply({ok:false,error:fallo},400);}
      init={...init,headers:{...init.headers,'Content-Type':'application/json'},body};
    }
    const destino=ruta==='cola'?'/streamdeck/cola':ruta==='cola/ack'?'/streamdeck/cola/ack':'/streamdeck';
    return pasar(await fetcher(nube+destino,{...init,signal:AbortSignal.timeout(8000)}).catch(()=>null),{});
  }
  // Gemelos (admira.store mismo origen, AInimation con pase, Win95 por servidor): todo con identidad.
  const origin=request.headers.get('Origin')||'';
  const ain=ORIGENES_SD.includes(origin);
  const pedido=request.method==='OPTIONS'?(request.headers.get('Access-Control-Request-Method')||'GET'):request.method;
  const r=rutaGemelo(pedido,ruta);
  const cors=ain?{'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':'Authorization, Content-Type, If-None-Match','Access-Control-Expose-Headers':'ETag, X-Visto, X-En-Linea','Access-Control-Max-Age':'600'}:{};
  const jr=(o,st)=>Response.json(o,{status:st,headers:{...HEADERS,...cors}});
  if(!r)return jr({ok:false,error:'not_found'},404);
  if(request.method==='OPTIONS')return ain?new Response(null,{status:204,headers:cors}):jr({ok:false,error:'method'},405);
  if(!env.SUPERCOMPUTER_PROXY_KEY)return jr({ok:false,error:'not_configured'},503);
  const quien=await identidad(request,env,site,fetcher);
  const enlaceUrl=url.origin+ENLACE_SD+(ain?'?o='+encodeURIComponent(origin):'');
  if(!quien)return jr({ok:false,error:'login_required',enlace:enlaceUrl,login:url.origin+'/auth/login?return_to='+encodeURIComponent('/objeto/stream-deck/')},401);
  if(!r.lectura&&quien.lectura)return jr({ok:false,error:'read_only'},403);
  const h={'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':quien.email};
  let init={method:request.method,headers:h};
  if(request.method==='POST'){
    const body=await request.text();
    if(body.length>4000)return jr({ok:false,error:'too_large'},413);
    init={...init,headers:{...h,'Content-Type':'application/json'},body};
  }else{const inm=request.headers.get('If-None-Match');if(inm)h['If-None-Match']=inm;}
  const resp=await fetcher(nube+r.destino,{...init,signal:AbortSignal.timeout(8000)}).catch(()=>null);
  if(ruta==='estado'&&resp&&resp.status===200){
    const out=cabeceras(resp,cors);
    return new Response(JSON.stringify(estadoPublico(await resp.json().catch(()=>null))),{status:200,headers:out});
  }
  return pasar(resp,cors);
}
function cabeceras(r,cors){
  const out={...cors,'Content-Type':r.headers.get('content-type')||'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  for(const k of ['etag','x-visto','x-en-linea'])if(r.headers.get(k))out[k]=r.headers.get(k);
  return out;
}
function pasar(r,cors){
  if(!r)return Response.json({ok:false,error:'nube_inalcanzable'},{status:502,headers:{...HEADERS,...cors}});
  return new Response(r.status===304?null:r.body,{status:r.status,headers:cabeceras(r,cors)});
}

export async function lanzaderaMaquina(request,env,ruta,fetcher=fetch,opciones={}){
  const auth=request.headers.get('Authorization')||'';
  if(!/^Bearer\s+sc_[a-f0-9]{64}$/i.test(auth))return reply({ok:false,error:'unauthorized'},401);
  if(!['GET','POST'].includes(request.method))return reply({ok:false,error:'method'},405);
  const nube=String(env.SUPERCOMPUTER_API||NUBE).replace(/\/$/,'');
  const almacen=opciones.almacen||almacenNube(nube,{Authorization:auth},fetcher);
  let cuerpo;
  if(request.method==='POST'){
    const leido=await leerCuerpo(request);
    if(leido.error)return reply({ok:false,error:leido.error},400);
    cuerpo={...leido.cuerpo,origen:'fisico'};   // el plugin siempre firma como físico
  }
  try{return await atender({ruta,method:request.method,cuerpo,almacen,env,fetcher,ahora:opciones.ahora});}
  catch(e){return reply({ok:false,error:String(e.message||e).slice(0,80)},502);}
}
