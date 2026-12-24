// Consola física del Stream Deck XL en admira.store (24-dic-2026): la ficha /objeto/stream-deck/ es clicable con la
// misma lógica que el gemelo de AInimation Studio y la cola del puente (admira-tv #405). Helpers puros de cola.mjs,
// comprobaciones estáticas de la página y puerta de login intacta en la API.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as C from '../objeto/stream-deck/cola.mjs';

const html = readFileSync(new URL('../objeto/stream-deck/index.html', import.meta.url), 'utf8');

test('solo local: manda «l» del puente; sin él se deduce del uuid', () => {
  assert.equal(C.soloLocal({u: 'system.website', l: true}), true);
  assert.equal(C.soloLocal({u: 'system.hotkey', l: false}), false);
  assert.equal(C.soloLocal({u: 'system.hotkey'}), true);
  assert.equal(C.soloLocal({u: 'system.open'}), true);
  assert.equal(C.soloLocal({u: 'com.admira.previos.cenicienta'}), false);
  assert.equal(C.soloLocal(null), false);
});

test('acción de cada tecla: carpeta, volver o pulsar (categoría «a» del puente o uuid)', () => {
  assert.equal(C.accionDeTecla({a: 'carpeta'}), 'carpeta');
  assert.equal(C.accionDeTecla({a: 'volver'}), 'volver');
  assert.equal(C.accionDeTecla({u: 'profile.openchild'}), 'carpeta');
  assert.equal(C.accionDeTecla({u: 'com.elgato.streamdeck.profile.backtoparent'}), 'volver');
  assert.equal(C.accionDeTecla({u: 'system.website', a: 'web'}), 'pulsar');
  assert.equal(C.accionDeTecla(null), 'pulsar');
  for (const a of ['carpeta', 'volver', 'pulsar']) assert.ok(C.ACCIONES_TECLA.includes(a));
});

test('posición de las 32 teclas', () => {
  const todas = [];
  for (let f = 0; f < 4; f++) for (let c = 0; c < 8; c++) todas.push(C.posDesdeTecla(c, f));
  assert.equal(new Set(todas).size, 32);
  assert.equal(C.posDesdeTecla(8, 0), null);
  assert.equal(C.posDesdeTecla(0, 4), null);
  assert.deepEqual(C.teclaDesdePos('7,3'), {col: 7, fila: 3});
  assert.equal(C.teclaDesdePos('8,0'), null);
});

test('cuerpo de POST /cmd: confirmar solo tras aceptar; carpeta y volver con su acción; despertar', () => {
  const st = {pageId: 'pag-1'};
  assert.deepEqual(C.cuerpoPulsar(st, '2,1'), {pagina: 'pag-1', col: 2, fila: 1, accion: 'pulsar', confirmar: false});
  assert.equal(C.cuerpoPulsar(st, '2,1', true, {l: true}).confirmar, true);
  assert.equal(C.cuerpoPulsar(st, '2,1', 'si', {l: true}).confirmar, false, 'solo el booleano true confirma');
  assert.equal(C.cuerpoPulsar(st, '0,0', false, {a: 'carpeta'}).accion, 'carpeta');
  assert.equal(C.cuerpoPulsar(st, '0,3', false, {u: 'profile.backtoparent'}).accion, 'volver');
  assert.equal(C.cuerpoPulsar(null, '2,1'), null);
  assert.equal(C.cuerpoPulsar({}, '2,1'), null);
  assert.equal(C.cuerpoPulsar(st, '9,1'), null);
  assert.deepEqual(C.cuerpoDespertar(st), {accion: 'despertar', confirmar: false, pagina: 'pag-1'});
  assert.deepEqual(C.cuerpoDespertar(null), {accion: 'despertar', confirmar: false});
});

test('resultado de la cola: executed, failed, blocked, caducado y espera agotada', () => {
  assert.equal(C.siguienteEstado({estado: 'executed'}).clase, 'ok');
  assert.match(C.siguienteEstado({estado: 'executed', detalle: 'carpeta'}).texto, /carpeta abierta/);
  assert.equal(C.siguienteEstado({estado: 'failed', detalle: 'tecla_vacia'}).texto, 'Falló: tecla_vacia');
  const b = C.siguienteEstado({estado: 'blocked', detalle: 'solo_local'});
  assert.equal(b.clase, 'aviso'); assert.match(b.texto, /solo local/);
  assert.equal(C.siguienteEstado({estado: 'caducado'}).clase, 'gris');
  assert.equal(C.siguienteEstado({estado: 'pendiente'}, C.ESPERA_MS).fin, true);
  assert.equal(C.siguienteEstado({estado: 'entregado'}, 100).fin, false);
  assert.equal(C.siguienteEstado(null, 100).clase, 'pend');
});

test('rótulo de la tecla', () => {
  assert.equal(C.rotuloTecla({t: 'Hackeo'}), 'Hackeo');
  assert.equal(C.rotuloTecla({u: 'profile.openchild'}), 'Carpeta');
  assert.equal(C.rotuloTecla({u: 'profile.backtoparent'}), 'Volver');
  assert.equal(C.rotuloTecla(null), '');
});

test('la ficha de admira.store ya no salta a AInimation y carga cola.mjs', () => {
  assert.doesNotMatch(html, /location\.replace\(/);
  assert.doesNotMatch(html, /get\('hardware'\)/);
  assert.match(html, /import \* as C from "\.\/cola\.mjs/);
  assert.ok(existsSync(new URL('../objeto/stream-deck/cola.mjs', import.meta.url)));
});

test('32 teclas clicables en la retícula y en la cara 3D, Despertar y respuesta en vivo', () => {
  assert.match(html, /id="tgrid"/);
  assert.match(html, /id="despertarSD"/);
  assert.match(html, /id="tResp"/);
  assert.match(html, /b\.addEventListener\('click',\(\)=>\{/);
  assert.match(html, /pulsarTecla\(pos\)/);
  assert.match(html, /if\(k\)pulsarTecla\(C\.posDesdeTecla\(k\.userData\.col,k\.userData\.row\)\)/);
  assert.match(html, /\$\('despertarSD'\)\.addEventListener\('click'/);
  assert.match(html, /hidden=\!\(reposoActual&&!sesionPerdida\)/);
});

test('solo local pide confirmación y solo entonces manda confirmar: true', () => {
  const i = html.indexOf('function pulsarTecla(pos)');
  const cuerpo = html.slice(i, html.indexOf('\n}', i));
  assert.match(cuerpo, /if\(C\.soloLocal\(m\)\)\{/);
  assert.match(cuerpo, /if\(!confirm\(C\.t\('confirmarLocal'\)\)\)\{[^}]*return;\}/);
  assert.match(cuerpo, /confirmar=true;/);
  assert.ok(cuerpo.indexOf('confirm(') < cuerpo.indexOf('C.cuerpoPulsar('), 'la confirmación va antes de construir la orden');
  assert.match(readFileSync(new URL('../objeto/stream-deck/cola.mjs', import.meta.url), 'utf8'), /confirmarLocal: 'Esta tecla/);
});

test('la consola usa la sesión del mismo origen y la API autenticada; sigue el acuse de /cmd/<id>', () => {
  assert.match(html, /const CMD_URL=C\.API\+'\/cmd'/);
  assert.equal(C.API, '/objeto/stream-deck/api');
  assert.match(html, /fetch\(CMD_URL,\{method:'POST',credentials:'same-origin'/);
  assert.match(html, /CMD_URL\+'\/'\+encodeURIComponent\(j\.id\)/);
  assert.match(html, /C\.siguienteEstado\(orden,Date\.now\(\)-t0\)/);
  assert.doesNotMatch(html, /Authorization|Bearer|sc_[a-f0-9]|X-Proxy-Key|SUPERCOMPUTER/);
  assert.doesNotMatch(html, /lanzadera\//);
});

test('puerta de login intacta: la API sin sesión sigue dando 401 login_required', async () => {
  const {onRequest} = await import('../functions/objeto/stream-deck/api/[[path]].js');
  const env = {SUPERCOMPUTER_PROXY_KEY: 'p'.repeat(40), PERIMETRO_SIGNING_KEY: 's'.repeat(48)};
  for (const [ruta, init] of [['estado', {}], ['face.png', {}], ['cmd', {method: 'POST', body: '{}'}], ['cmd/abcd-1234', {}]]) {
    const r = await onRequest({request: new Request('https://www.admira.store/objeto/stream-deck/api/' + ruta, init), env, params: {path: ruta.split('/')}}, async () => { throw Error('no debe llegar a la nube'); });
    assert.equal(r.status, 401, ruta);
    assert.equal((await r.json()).error, 'login_required');
  }
});
