// API del gemelo de la Supercomputer (Carlos, 4-nov-2026 · proyecto dirigido por Woz).
// La Supercomputer es la «store» de los 7 ventiladores con pantalla LCD de METAHUMAN: el gemelo
// (/supercomputer/) manda el modo de las pantallas y la iluminación, y ve en vivo lo que pintan.
// Dos clientes, una sola puerta en el dominio (los ISP españoles bloquean *.workers.dev a ratos):
//  · el gemelo, con la sesión de admira.store: GET estado, GET miniatura/<n>.jpg, POST escena, POST luz;
//  · el puente de METAHUMAN, con su clave Bearer: POST maquina (la valida el Worker, no esta función).
// Todo se reenvía por dentro de Cloudflare al Worker «supercomputer» (Durable Object), que vive en
// admira-tv/tools/player-ventiladores/nube. Esta función firma con SUPERCOMPUTER_PROXY_KEY (secreto de
// Pages) y le dice quién es el usuario; esa clave nunca llega al navegador.
// Guía: admira-xp/docs/supercomputer.md.
import {readSession,siteForHost} from '../../_perimetro.js';
// 2-dic-2026 (Carlos, t154u): la Demo Ventiladores del Win95 (www.admira.live) pone un consejero en cada ventilador
// de AdmiraNeXT01 y de AdmiraNeXT05 a la vez. Desde admira.live solo entra con el pase «consejo» que da
// /supercomputer/pc-cocina/api/enlace?m=consejo (misma sesión, misma firma, 1 h): mirar el estado (sin el correo de
// quien cambió ni las salidas de audio), POST escena y POST demo (activar/desactivar con la instantánea de lo de antes
// en el servidor, t155u). Nada más; sin pase, un POST de fuera sigue en 401/403.
import {ORIGENES_GEMELO,AUD_CONSEJO,leerPase,estadoPublico,reenviar as reenviarGemelo} from '../pc-cocina/api/[[path]].js';
// 14-dic-2026 (Carlos: gemelo digital de los AdmiraNeXT01 y 05): el gemelo del 01 en AInimation Studio
// (www.ainimation.studio/digital-twins/admiranext01/) ya pedía mirar y un pase, pero esta función solo abría la
// puerta al Win95: desde AInimation GET estado daba 401 y el gemelo del 01 se quedaba siempre en
// «Simulación · AdmiraNeXT01 no está en línea» aunque el PC informara. Se abre igual que en el 05:
//  · MIRAR desde AInimation es público: GET estado (sin el correo de quien cambió ni las salidas de audio) y
//    GET miniatura/<n>.jpg. Es lo que se ve por el cristal de la caja.
//  · MANDAR pide un pase propio del 01 (aud «gemelo:metahuman») o el pase «consejo»: POST escena / POST luz.
//  · GET enlace?o=<origen> entrega el pase tras comprobar la sesión de admira.store (ventana emergente).
import {crearPase} from '../pc-cocina/api/[[path]].js';
const ORIGENES_AIN=ORIGENES_GEMELO.filter(o=>/ainimation\.studio$/.test(o));
const AUD_METAHUMAN='gemelo:metahuman';
const ENLACE_01='/supercomputer/api/enlace';
function paginaEnlace01(origen,mensaje){
  const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/[^A-Za-z0-9]/g,'').slice(0,22);
  const datos=JSON.stringify({origen,mensaje}).replace(/</g,'\\u003c');
  const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>Enlazar el gemelo · admira.store</title>'
    +'<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#05070d;color:#e8f0ff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}</style>'
    +'</head><body><p id="m">Enlazando el gemelo…</p><script nonce="'+nonce+'">'
    +'const d='+datos+',m=document.getElementById("m");'
    +'if(window.opener&&!window.opener.closed){window.opener.postMessage(d.mensaje,d.origen);'
    +'m.textContent=d.mensaje.error?"Tu acceso es de solo lectura: el gemelo se queda en modo mirar. Puedes cerrar esta ventana.":"Gemelo enlazado. Puedes cerrar esta ventana.";'
    +'if(!d.mensaje.error)setTimeout(()=>window.close(),400);'
    +'}else m.textContent="Sesión iniciada. Vuelve al gemelo y pulsa «Conectar» otra vez.";'
    +'<\/script></body></html>';
  return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
}
async function enlace01(request,env,site,url,fetcher){
  if(request.method!=='GET')return reply({ok:false,error:'method'},405);
  const origen=url.searchParams.get('o')||'';
  if(!ORIGENES_AIN.includes(origen))return reply({ok:false,error:'origin'},403);
  const session=await readSession(request,env,site,fetcher);
  if(!session)return new Response(null,{status:302,headers:{Location:'/auth/login?return_to='+encodeURIComponent(ENLACE_01+'?o='+encodeURIComponent(origen)),'Cache-Control':'no-store'}});
  const base={type:'admira:supercomputer:pase',maquina:'metahuman'};
  if(session.lectura)return paginaEnlace01(origen,{...base,error:'read_only'});
  const {pase,exp}=await crearPase(env,session.email||'agente',undefined,AUD_METAHUMAN);
  return paginaEnlace01(origen,{...base,pase,exp,email:session.email||''});
}
const ORIGENES_DEMO=ORIGENES_GEMELO.filter(o=>/admira\.live$/.test(o));

export const NUBE='https://supercomputer.csilvasantin.workers.dev';
export const LOGIN_PATH='/auth/login?return_to='+encodeURIComponent('/supercomputer/');
const HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers:HEADERS});

// Qué puede pedir el gemelo (método + ruta) y adónde va en el Worker.
export function destinoGemelo(method,ruta){
  if(method==='GET'&&ruta==='estado')return '/estado';
  if(method==='GET'&&/^miniatura\/[1-9]\.jpg$/.test(ruta))return '/'+ruta;
  if(method==='POST'&&(ruta==='escena'||ruta==='luz'))return '/'+ruta;
  return null;
}

async function reenviar(fetcher,url,init){
  const r=await fetcher(url,{...init,signal:AbortSignal.timeout(8000)}).catch(()=>null);
  if(!r)return reply({ok:false,error:'nube_inalcanzable'},502);
  return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('content-type')||'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}

export async function onRequest({request,env,params},fetcher=fetch){
  const url=new URL(request.url),site=siteForHost(url.hostname);
  if(!site)return reply({ok:false,error:'host'},421);
  const ruta=[].concat(params?.path||[]).join('/');
  const nube=String(env.SUPERCOMPUTER_API||NUBE).replace(/\/$/,'');

  if(ruta==='enlace')return enlace01(request,env,site,url,fetcher);

  // Gemelo del 01 en AInimation Studio (otro dominio): mirar es público; mandar pide el pase.
  const origenAin=request.headers.get('Origin')||'';
  if(ORIGENES_AIN.includes(origenAin)){
    const cors={'Access-Control-Allow-Origin':origenAin,'Vary':'Origin'};
    const jr=(o,st)=>Response.json(o,{status:st,headers:{...HEADERS,...cors}});
    const pedido=request.method==='OPTIONS'?(request.headers.get('Access-Control-Request-Method')||'GET'):request.method;
    const destino=destinoGemelo(pedido,ruta);
    if(!destino)return jr({ok:false,error:'not_found'},404);
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Cache-Control':'no-store'}});
    if(!['GET','POST'].includes(request.method))return jr({ok:false,error:'method'},405);
    if(!env.SUPERCOMPUTER_PROXY_KEY)return jr({ok:false,error:'not_configured'},503);
    if(request.method==='GET')return reenviarGemelo(fetcher,nube+destino,{method:'GET',headers:{'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':'gemelo-publico'}},cors,ruta==='estado'?estadoPublico:null);
    const pase=await leerPase((request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,''),env,undefined,[AUD_METAHUMAN,AUD_CONSEJO]);
    if(!pase)return jr({ok:false,error:'enlace_required',enlace:url.origin+ENLACE_01+'?o='+encodeURIComponent(origenAin)},401);
    const body=await request.text();
    if(body.length>20000)return jr({ok:false,error:'too_large'},413);
    return reenviarGemelo(fetcher,nube+destino,{method:'POST',body,headers:{'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':pase.email,'Content-Type':'application/json'}},cors);
  }

  if(ruta==='maquina'){
    if(request.method!=='POST')return reply({ok:false,error:'method'},405);
    const auth=request.headers.get('Authorization')||'';
    if(!/^Bearer\s+sc_[a-f0-9]{64}$/i.test(auth))return reply({ok:false,error:'unauthorized'},401);
    const body=await request.text();
    if(body.length>400000)return reply({ok:false,error:'too_large'},413);
    return reenviar(fetcher,nube+'/maquina',{method:'POST',headers:{Authorization:auth,'Content-Type':'application/json'},body});
  }

  // Demo Ventiladores del Win95 (otro dominio): mirar (GET estado y miniaturas) sin pase, como el gemelo de AInimation;
  // mandar (POST escena y demo) pide el pase «consejo».
  // 16-dic-2026 (Carlos): «a la derecha del número de ventilador tiene que haber un previo de lo que emite cada ventilador
  // como en el gemelo digital»: la tabla del Win95 pide miniatura/<n>.jpg del 01, igual que ya hacía con el 05.
  const origin=request.headers.get('Origin')||'';
  if(ORIGENES_DEMO.includes(origin)){
    const cors={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};
    const pedido=request.method==='OPTIONS'?(request.headers.get('Access-Control-Request-Method')||'GET'):request.method;
    const miniatura=pedido==='GET'&&/^miniatura\/[1-9]\.jpg$/.test(ruta);
    const permitido=(pedido==='GET'&&ruta==='estado')||miniatura||(pedido==='POST'&&(ruta==='escena'||ruta==='demo'));
    if(!permitido)return Response.json({ok:false,error:'not_found'},{status:404,headers:{...HEADERS,...cors}});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Cache-Control':'no-store'}});
    if(!env.SUPERCOMPUTER_PROXY_KEY)return Response.json({ok:false,error:'not_configured'},{status:503,headers:{...HEADERS,...cors}});
    if(request.method==='GET')return reenviarGemelo(fetcher,nube+(miniatura?'/'+ruta:'/estado'),{method:'GET',headers:{'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':'demo-ventiladores'}},cors,miniatura?null:estadoPublico);
    const pase=await leerPase((request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,''),env,undefined,[AUD_CONSEJO]);
    if(!pase)return Response.json({ok:false,error:'enlace_required',enlace:url.origin+'/supercomputer/pc-cocina/api/enlace?o='+encodeURIComponent(origin)+'&m=consejo'},{status:401,headers:{...HEADERS,...cors}});
    const body=await request.text();
    if(body.length>20000)return Response.json({ok:false,error:'too_large'},{status:413,headers:{...HEADERS,...cors}});
    return reenviarGemelo(fetcher,nube+(ruta==='demo'?'/demo':'/escena'),{method:'POST',body,headers:{'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':pase.email,'Content-Type':'application/json'}},cors);
  }

  if(!['GET','POST'].includes(request.method))return reply({ok:false,error:'method'},405);
  // Solo la propia web cambia la escena o la luz: otra página no puede usar la sesión de quien la visite.
  if(request.method==='POST'&&request.headers.get('Origin')!==url.origin)return reply({ok:false,error:'origin'},403);
  const session=await readSession(request,env,site,fetcher);
  if(!session)return reply({ok:false,error:'login_required',login:LOGIN_PATH},401);
  if(session.lectura&&request.method!=='GET')return reply({ok:false,error:'read_only'},403);
  const destino=destinoGemelo(request.method,ruta);
  if(!destino)return reply({ok:false,error:'not_found'},404);
  if(!env.SUPERCOMPUTER_PROXY_KEY)return reply({ok:false,error:'not_configured'},503);
  const body=request.method==='POST'?await request.text():undefined;
  if(body&&body.length>20000)return reply({ok:false,error:'too_large'},413);
  return reenviar(fetcher,nube+destino,{method:request.method,body,headers:{
    'X-Proxy-Key':env.SUPERCOMPUTER_PROXY_KEY,'X-Usuario':session.email||'agente','Content-Type':'application/json'}});
}
