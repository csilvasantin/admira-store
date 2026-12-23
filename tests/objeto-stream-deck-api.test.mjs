// Puente EN VIVO del Stream Deck: functions/objeto/stream-deck/api/[[path]].js
import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequest, destinoStreamDeck} from '../functions/objeto/stream-deck/api/[[path]].js';

const env = {SUPERCOMPUTER_PROXY_KEY:'p'.repeat(40)};
const llamada = (ruta, init = {}) => ({request:new Request('https://www.admira.store/objeto/stream-deck/api/' + ruta, init), env, params:{path:ruta.split('/')}});

test('rutas del puente Stream Deck', () => {
  assert.equal(destinoStreamDeck('POST', 'face'), '/streamdeck');
  assert.equal(destinoStreamDeck('POST', 'maquina'), '/streamdeck');
  assert.equal(destinoStreamDeck('GET', 'face.png'), '/streamdeck/face.png');
  assert.equal(destinoStreamDeck('GET', 'estado'), '/streamdeck/estado');
  for (const [m, r] of [['GET', 'face'], ['POST', 'estado'], ['GET', '../estado'], ['POST', 'face.png']]) assert.equal(destinoStreamDeck(m, r), null);
});

test('POST sin Bearer sc_ no llega a la nube', async () => {
  const r = await onRequest(llamada('face', {method:'POST', body:'{}'}), async () => { throw new Error('no'); });
  assert.equal(r.status, 401);
});

// #8378: leer y pulsar piden identidad (sesión, pase del gemelo o clave de lectura del servidor).
const envLogin = {SUPERCOMPUTER_PROXY_KEY:'p'.repeat(40), PERIMETRO_SIGNING_KEY:'s'.repeat(48), STREAMDECK_LECTURA_KEY:'l'.repeat(40)};
const llamadaL = (ruta, init = {}) => ({request:new Request('https://www.admira.store/objeto/stream-deck/api/' + ruta, init), env:envLogin, params:{path:ruta.split('/')}});
const nadaDeNube = async () => { throw Error('must not proxy'); };

test('#8378: sin identidad, estado, face.png y cmd dan 401 y no llegan a la nube', async () => {
  for (const [ruta, init] of [['estado', {}], ['face.png', {}], ['cmd', {method:'POST', body:'{}'}], ['cmd/abc-123', {}]]) {
    const r = await onRequest(llamadaL(ruta, init), nadaDeNube);
    assert.equal(r.status, 401, ruta);
    const j = await r.json();
    assert.equal(j.error, 'login_required');
    assert.match(j.enlace, /\/objeto\/stream-deck\/api\/enlace/);
  }
});

test('#8378: con pase del gemelo, AInimation lee la cara con CORS y pulsa con su correo; otro origen sin CORS', async () => {
  const {crearPase} = await import('../functions/supercomputer/pc-cocina/api/[[path]].js');
  const {AUD_STREAMDECK} = await import('../functions/objeto/stream-deck/api/[[path]].js');
  const {pase} = await crearPase(envLogin, 'quien@admira', undefined, AUD_STREAMDECK);
  const origin = 'https://www.ainimation.studio';
  let visto;
  const cara = await onRequest(llamadaL('face.png', {headers:{Origin:origin, Authorization:'Bearer ' + pase, 'If-None-Match':'"a"'}}), async (u, init) => { visto = {u, init}; return new Response('png', {headers:{'content-type':'image/png', etag:'"x"'}}); });
  assert.equal(cara.status, 200);
  assert.match(visto.u, /\/streamdeck\/face\.png$/);
  assert.equal(visto.init.headers['X-Proxy-Key'], envLogin.SUPERCOMPUTER_PROXY_KEY);
  assert.equal(visto.init.headers['If-None-Match'], '"a"');
  assert.equal(cara.headers.get('Access-Control-Allow-Origin'), origin);
  assert.equal(cara.headers.get('etag'), '"x"');
  const cmd = await onRequest(llamadaL('cmd', {method:'POST', headers:{Origin:origin, Authorization:'Bearer ' + pase}, body:JSON.stringify({col:1, fila:2})}), async (u, init) => { visto = {u, init}; return new Response('{"ok":true,"id":"x1"}', {status:202, headers:{'content-type':'application/json'}}); });
  assert.equal(cmd.status, 202);
  assert.match(visto.u, /\/streamdeck\/cmd$/);
  assert.equal(visto.init.headers['X-Usuario'], 'quien@admira');
  const fuera = await onRequest(llamadaL('face.png', {headers:{Origin:'https://untrusted.example', Authorization:'Bearer ' + pase}}), async () => new Response('png'));
  assert.equal(fuera.headers.get('Access-Control-Allow-Origin'), null);
  const pre = await onRequest(llamadaL('cmd', {method:'OPTIONS', headers:{Origin:origin, 'Access-Control-Request-Method':'POST'}}), nadaDeNube);
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get('Access-Control-Allow-Headers'), /Authorization/);
  const otroAud = await crearPase(envLogin, 'quien@admira', undefined, 'gemelo:metahuman');
  assert.equal((await onRequest(llamadaL('estado', {headers:{Authorization:'Bearer ' + otroAud.pase}}), nadaDeNube)).status, 401, 'un pase de otro gemelo no vale');
});

test('#8378: la clave de lectura del Win95 lee pero no pulsa; la clave mala no entra', async () => {
  const ok = await onRequest(llamadaL('estado', {headers:{'X-Streamdeck-Lectura':envLogin.STREAMDECK_LECTURA_KEY}}), async () => new Response(JSON.stringify({ok:true, serial:'S', keyCount:32}), {headers:{'content-type':'application/json'}}));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).serial, undefined);
  assert.equal((await onRequest(llamadaL('cmd', {method:'POST', headers:{'X-Streamdeck-Lectura':envLogin.STREAMDECK_LECTURA_KEY}, body:'{}'}), nadaDeNube)).status, 403);
  assert.equal((await onRequest(llamadaL('estado', {headers:{'X-Streamdeck-Lectura':'x'.repeat(40)}}), nadaDeNube)).status, 401);
});

test('#8378: el puente recoge y acusa la cola solo con su Bearer sc_', async () => {
  const sc = 'Bearer sc_' + 'a'.repeat(64);
  assert.equal((await onRequest(llamadaL('cola'), nadaDeNube)).status, 401);
  let visto;
  const r = await onRequest(llamadaL('cola', {headers:{Authorization:sc}}), async (u, init) => { visto = {u, init}; return new Response('{"ok":true,"ordenes":[]}', {headers:{'content-type':'application/json'}}); });
  assert.equal(r.status, 200);
  assert.match(visto.u, /\/streamdeck\/cola$/);
  assert.equal(visto.init.headers.Authorization, sc);
  const a = await onRequest(llamadaL('cola/ack', {method:'POST', headers:{Authorization:sc}, body:'{"id":"x","estado":"executed"}'}), async (u) => { visto = {u}; return new Response('{"ok":true}'); });
  assert.equal(a.status, 200);
  assert.match(visto.u, /\/streamdeck\/cola\/ack$/);
  const w = await onRequest(llamadaL('face', {method:'POST', headers:{Origin:'https://www.ainimation.studio'}, body:'{}'}), nadaDeNube);
  assert.equal(w.status, 401);
});

test('#8378: enlace solo para orígenes del gemelo y, sin sesión, al login', async () => {
  assert.equal((await onRequest({...llamadaL('enlace'), request:new Request('https://www.admira.store/objeto/stream-deck/api/enlace?o=' + encodeURIComponent('https://evil.example'))}, nadaDeNube)).status, 403);
  const r = await onRequest({...llamadaL('enlace'), request:new Request('https://www.admira.store/objeto/stream-deck/api/enlace?o=' + encodeURIComponent('https://www.ainimation.studio'))}, nadaDeNube);
  assert.equal(r.status, 302);
  assert.match(r.headers.get('Location'), /^\/auth\/login\?return_to=/);
});
