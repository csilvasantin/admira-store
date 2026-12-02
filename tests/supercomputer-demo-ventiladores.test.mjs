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

test('desde admira.live el 01 solo deja mirar el estado (saneado) y mandar escena', async () => {
  const f = nube(uno.NUBE, () => Response.json({ok:true, deseado:{escena:{modo:'secuencia'}, por:'alguien@example.com'}, informe:{audio:{salidas:['x']}}}));
  const r = await uno.onRequest(en01('estado', {headers:{Origin:LIVE}}), f);
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.deseado.por, undefined);
  assert.equal(d.informe.audio.salidas, undefined);
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  for (const [m, ruta] of [['POST', 'luz'], ['GET', 'miniatura/1.jpg'], ['POST', 'maquina2']]) {
    const x = await uno.onRequest(en01(ruta, {method:m, headers:{Origin:LIVE, Authorization:'Bearer ' + pase}, body:m === 'POST' ? '{}' : undefined}), sinRed);
    assert.equal(x.status, 404, `${m} ${ruta}`);
  }
  const pre = await uno.onRequest(en01('escena', {method:'OPTIONS', headers:{Origin:LIVE, 'Access-Control-Request-Method':'POST'}}), sinRed);
  assert.equal(pre.status, 204);
});

test('otros orígenes no ganan nada en el 01: AInimation y uno cualquiera siguen en 403', async () => {
  const {pase} = await cocina.crearPase(env, 'c@example.com', undefined, cocina.AUD_CONSEJO);
  for (const o of ['https://www.ainimation.studio', 'https://evil.example']) {
    const r = await uno.onRequest(en01('escena', {method:'POST', headers:{Origin:o, Authorization:'Bearer ' + pase}, body:ESCENA}), sinRed);
    assert.equal(r.status, 403, o);
  }
});
