// Demo Ventiladores del Win95 (Carlos, 2-dic-2026 · t154u): un pase «consejo» sirve para los dos superordenadores
// (AdmiraNeXT01 = /supercomputer/api, AdmiraNeXT05 = /supercomputer/pc-cocina/api) y solo desde www.admira.live.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as cocina from '../functions/supercomputer/pc-cocina/api/[[path]].js';
import * as uno from '../functions/supercomputer/api/[[path]].js';

const LIVE = 'https://www.admira.live';
const env = {PERIMETRO_SIGNING_KEY:'k'.repeat(64), SUPERCOMPUTER_PROXY_KEY:'u'.repeat(40), SUPERCOMPUTER_PC_COCINA_PROXY_KEY:'p'.repeat(40), WHITELIST_SITE_TOKEN:'w'.repeat(20)};
const en01 = (ruta, init = {}) => ({request:new Request('https://www.admira.store/supercomputer/api/' + ruta, init), env, params:{path:ruta.split('?')[0].split('/')}});
const en05 = (ruta, init = {}) => ({request:new Request('https://www.admira.store/supercomputer/pc-cocina/api/' + ruta, init), env, params:{path:ruta.split('?')[0].split('/')}});
const sinRed = async () => { throw new Error('sin red en el test'); };
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(clave, mensaje) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(mensaje)));
}
async function cookieSesion(email) {
  const now = Math.floor(Date.now() / 1000);
  const carga = b64u(new TextEncoder().encode(JSON.stringify({v:1, aud:'admira-store', email, sub:'s', iat:now, exp:now + 600})));
  return '__Host-perimetro_session=' + carga + '.' + await hmac(env.PERIMETRO_SIGNING_KEY, 'perimetro:' + carga);
}
function nube(nubeUrl, respuesta) {
  const vistos = [];
  const f = async (url, init = {}) => {
    if (String(url).startsWith(nubeUrl)) { vistos.push({url:String(url), init}); return respuesta(String(url), init); }
    return Response.json({ok:true, allowed:true, superuser:false});
  };
  f.vistos = vistos;
  return f;
}
const ESCENA = JSON.stringify({modo:'independiente', ids:{'1':['1796206165728-5fyc2a']}});

test('enlace?m=consejo entrega un pase «consejo» que vale en el 01 y en el 05', async () => {
  const r = await cocina.onRequest(en05('enlace?o=' + encodeURIComponent(LIVE) + '&m=consejo', {headers:{Cookie:await cookieSesion('carlos@example.com')}}), nube(cocina.NUBE, () => Response.json({})));
  assert.equal(r.status, 200);
  const datos = JSON.parse(/const d=(\{.*?\}),m=/s.exec(await r.text())[1]);
  assert.equal(datos.mensaje.maquina, 'consejo');
  const pase = datos.mensaje.pase;
  assert.ok(await cocina.leerPase(pase, env, undefined, [cocina.AUD_CONSEJO]));
  assert.ok(await cocina.leerPase(pase, env), 'el 05 lo acepta');
  const f01 = nube(uno.NUBE, () => Response.json({ok:true}));
  const r01 = await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:LIVE, Authorization:'Bearer ' + pase, 'Content-Type':'application/json'}, body:ESCENA}), f01);
  assert.equal(r01.status, 200);
  assert.equal(r01.headers.get('access-control-allow-origin'), LIVE);
  assert.equal(f01.vistos.length, 1);
  assert.equal(f01.vistos[0].url, uno.NUBE + '/escena');
  assert.equal(f01.vistos[0].init.headers['X-Proxy-Key'], env.SUPERCOMPUTER_PROXY_KEY);
  assert.equal(f01.vistos[0].init.headers['X-Usuario'], 'carlos@example.com');
});

test('sin m=consejo el pase es solo del 05: el 01 lo rechaza y no llama a la nube', async () => {
  const {pase} = await cocina.crearPase(env, 'carlos@example.com');
  const r = await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:LIVE, Authorization:'Bearer ' + pase}, body:ESCENA}), sinRed);
  assert.equal(r.status, 401);
  const d = await r.json();
  assert.equal(d.error, 'enlace_required');
  assert.match(d.enlace, /\/supercomputer\/pc-cocina\/api\/enlace\?o=.*&m=consejo$/);
});

test('el login vuelve al enlace con m=consejo', async () => {
  const r = await cocina.onRequest(en05('enlace?o=' + encodeURIComponent(LIVE) + '&m=consejo'), sinRed);
  assert.equal(r.status, 302);
  assert.match(decodeURIComponent(decodeURIComponent(r.headers.get("location"))), /enlace\?o=https:\/\/www\.admira\.live&m=consejo$/);
});

test('desde admira.live el 01 deja mirar el estado (saneado) y mandar escena; luz y lo demás, 404', async () => {
  const f = nube(uno.NUBE, () => Response.json({ok:true, deseado:{escena:{modo:'secuencia'}, por:'alguien@example.com'}, informe:{audio:{salidas:['x']}}}));
  const r = await uno.onRequest(en01('estado', {headers:{Origin:LIVE}}), f);
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.deseado.por, undefined);
  assert.equal(d.informe.audio.salidas, undefined);
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  for (const [m, ruta] of [['POST', 'luz'], ['POST', 'maquina2']]) {
    const x = await uno.onRequest(en01(ruta, {method:m, headers:{Origin:LIVE, Authorization:'Bearer ' + pase}, body:m === 'POST' ? '{}' : undefined}), sinRed);
    assert.equal(x.status, 404, `${m} ${ruta}`);
  }
  const pre = await uno.onRequest(en01('escena', {method:'OPTIONS', headers:{Origin:LIVE, 'Access-Control-Request-Method':'POST'}}), sinRed);
  assert.equal(pre.status, 204);
});

// 16-dic-2026 (Carlos): el previo de cada ventilador en la tabla del Win95, como en el gemelo digital.
test('desde admira.live el 01 deja mirar la miniatura de cada ventilador, como el 05 y el gemelo de AInimation', async () => {
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const f = nube(uno.NUBE, () => new Response(jpg, {headers:{'Content-Type':'image/jpeg'}}));
  const r = await uno.onRequest(en01('miniatura/7.jpg', {headers:{Origin:LIVE}}), f);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/jpeg');
  assert.equal(r.headers.get('access-control-allow-origin'), LIVE);
  assert.deepEqual(new Uint8Array(await r.arrayBuffer()), jpg);
  assert.equal(f.vistos.length, 1);
  assert.equal(f.vistos[0].url, uno.NUBE + '/miniatura/7.jpg');
  assert.equal(f.vistos[0].init.headers['X-Usuario'], 'demo-ventiladores');
  for (const ruta of ['miniatura/0.jpg', 'miniatura/10.jpg', 'miniatura/1.png']) {
    assert.equal((await uno.onRequest(en01(ruta, {headers:{Origin:LIVE}}), sinRed)).status, 404, ruta);
  }
  const post = await uno.onRequest(en01('miniatura/1.jpg', {method:'POST', headers:{Origin:LIVE}, body:'{}'}), sinRed);
  assert.equal(post.status, 404, 'mirar, no mandar');
  const otro = await uno.onRequest(en01('miniatura/1.jpg', {headers:{Origin:'https://evil.example'}}), sinRed);
  assert.notEqual(otro.status, 200, 'otro origen no mira');
});

test('otros orígenes no ganan nada en el 01: uno cualquiera sigue en 403', async () => {
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  for (const o of ['https://evil.example']) {
    const r = await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:o, Authorization:'Bearer ' + pase}, body:ESCENA}), sinRed);
    assert.equal(r.status, 403, o);
  }
});

// 14-dic-2026: el gemelo del 01 en AInimation ya puede mirar (GET público) y mandar con su pase, como el del 05.
test('gemelo del 01 en AInimation: mirar es público; mandar sin pase, 401; demo no existe para él', async () => {
  const AIN = 'https://www.ainimation.studio';
  const f = nube(uno.NUBE, () => Response.json({ok:true, enLinea:true, deseado:{por:'alguien'}}));
  const g = await uno.onRequest(en01('estado', {headers:{Origin:AIN}}), f);
  assert.equal(g.status, 200);
  assert.equal(g.headers.get('access-control-allow-origin'), AIN);
  assert.equal((await g.json()).deseado.por, undefined);
  const sin = await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:AIN}, body:ESCENA}), sinRed);
  assert.equal(sin.status, 401);
  const solo05 = (await cocina.crearPase(env, 'c@example.com')).pase;
  const mal = await uno.onRequest(en01('luz', {method:'POST', headers:{Origin:AIN, Authorization:'Bearer ' + solo05}, body:'{}'}), sinRed);
  assert.equal(mal.status, 401, 'el pase solo del 05 no vale en el 01');
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, 'gemelo:metahuman');
  const f2 = nube(uno.NUBE, () => Response.json({ok:true}));
  const ok = await uno.onRequest(en01('luz', {method:'POST', headers:{Origin:AIN, Authorization:'Bearer ' + pase}, body:'{}'}), f2);
  assert.equal(ok.status, 200);
  const {pase:pc} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  const f3 = nube(uno.NUBE, () => Response.json({ok:true}));
  assert.equal((await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:AIN, Authorization:'Bearer ' + pc}, body:ESCENA}), f3)).status, 200);
  const demo = await uno.onRequest(en01('demo', {method:'POST', headers:{Origin:AIN, Authorization:'Bearer ' + pc}, body:'{}'}), sinRed);
  assert.equal(demo.status, 404);
  const pre = await uno.onRequest(en01('estado', {method:'OPTIONS', headers:{Origin:AIN, 'Access-Control-Request-Method':'GET'}}), sinRed);
  assert.equal(pre.status, 204);
  const enl = await uno.onRequest(en01('enlace', {headers:{}}), sinRed);
  assert.equal(enl.status, 403, 'enlace sin origen permitido');
});

// ── t155u: POST demo (activar/desactivar con la instantánea de «lo de antes» en el servidor) ──
const ACTIVAR = JSON.stringify({accion:'activar', escena:{modo:'independiente', ids:{'1':['jobs']}}});

test('POST demo llega al Worker de cada máquina solo con el pase «consejo» desde admira.live', async () => {
  const {pase} = await cocina.crearPase(env, 'carlos@example.com', undefined, cocina.AUD_CONSEJO);
  const cab = {Origin:LIVE, Authorization:'Bearer ' + pase, 'Content-Type':'application/json'};
  const f01 = nube(uno.NUBE, () => Response.json({ok:true, resultado:'activada'}));
  const r01 = await uno.onRequest(en01('demo', {method:'POST', headers:cab, body:ACTIVAR}), f01);
  assert.equal(r01.status, 200);
  assert.equal(f01.vistos[0].url, uno.NUBE + '/demo');
  assert.equal(f01.vistos[0].init.headers['X-Proxy-Key'], env.SUPERCOMPUTER_PROXY_KEY);
  assert.equal(f01.vistos[0].init.headers['X-Usuario'], 'carlos@example.com');
  const f05 = nube(cocina.NUBE, () => Response.json({ok:true, resultado:'activada'}));
  const r05 = await cocina.onRequest(en05('demo', {method:'POST', headers:cab, body:ACTIVAR}), f05);
  assert.equal(r05.status, 200);
  assert.equal(r05.headers.get('access-control-allow-origin'), LIVE);
  assert.equal(f05.vistos[0].url, cocina.NUBE + '/demo');
  assert.equal(f05.vistos[0].init.headers['X-Proxy-Key'], env.SUPERCOMPUTER_PC_COCINA_PROXY_KEY);
  for (const pre of [uno.onRequest(en01('demo', {method:'OPTIONS', headers:{Origin:LIVE, 'Access-Control-Request-Method':'POST'}}), sinRed),
    cocina.onRequest(en05('demo', {method:'OPTIONS', headers:{Origin:LIVE, 'Access-Control-Request-Method':'POST'}}), sinRed)]) {
    assert.equal((await pre).status, 204);
  }
});

test('POST demo sin pase, con el pase de AInimation, o desde otro origen: no llega al Worker', async () => {
  const solo05 = (await cocina.crearPase(env, 'c@example.com')).pase;
  for (const [fn, mk] of [[uno, en01], [cocina, en05]]) {
    const sin = await fn.onRequest(mk('demo', {method:'POST', headers:{Origin:LIVE}, body:ACTIVAR}), sinRed);
    assert.equal(sin.status, 401);
    assert.equal((await sin.json()).error, 'enlace_required');
    if (fn === uno) {
      const viejo = await fn.onRequest(mk('demo', {method:'POST', headers:{Origin:LIVE, Authorization:'Bearer ' + solo05}, body:ACTIVAR}), sinRed);
      assert.equal(viejo.status, 401, 'el pase solo del 05 no vale en el 01');
    }
  }
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  const ains = await cocina.onRequest(en05('demo', {method:'POST', headers:{Origin:'https://www.ainimation.studio', Authorization:'Bearer ' + pase}, body:ACTIVAR}), sinRed);
  assert.equal(ains.status, 404, 'AInimation no ve la ruta demo');
  const ains01 = await uno.onRequest(en01('demo', {method:'POST', headers:{Origin:'https://www.ainimation.studio', Authorization:'Bearer ' + pase}, body:ACTIVAR}), sinRed);
  assert.equal(ains01.status, 404, 'AInimation no ve la ruta demo del 01');
  const aj = await cocina.onRequest(en05('demo', {method:'POST', headers:{Origin:'https://evil.example', Authorization:'Bearer ' + pase}, body:ACTIVAR}), sinRed);
  assert.equal(aj.status, 403);
});

test('el estado público del 05 deja pasar el campo demo', async () => {
  const f = nube(cocina.NUBE, () => Response.json({ok:true, deseado:{por:'x@y.z', escena:{}}, demo:{activa:true, desde:1, conPrevio:true}}));
  const d = await (await cocina.onRequest(en05('estado', {headers:{Origin:LIVE}}), f)).json();
  assert.deepEqual(d.demo, {activa:true, desde:1, conPrevio:true});
  assert.equal(d.deseado.por, undefined);
});
