import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../control/admiradesk/gemelo.js', import.meta.url), 'utf8');

test('el modelo recibe las teclas y solo la vista autorizada puede pulsar la cara vigente', async () => {
  const keys = [{ pos: '0,0', tipo: 'ir', titulo: 'Contenidos', svg: '<svg/>' }];
  const messages = [], requests = [], events = {}, elements = new Map();
  function element() {
    const attrs = new Map();
    return {
      hidden: true, dataset: {}, classList: { add() {}, remove() {}, toggle() {} },
      getAttribute: name => attrs.get(name), setAttribute: (name, value) => attrs.set(name, value),
      append(child) { this.firstChild = child; }, replaceChildren() {},
      addEventListener(name, callback) { this[name] = callback; },
    };
  }
  const get = id => {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  };
  const frame = get('deck3d');
  frame.contentWindow = { postMessage: (data, origin) => messages.push({ data, origin }) };
  const face = { ok: true, huella: 'abc', rev: 3, paginaTitulo: 'Inicio', teclas: keys };
  runInNewContext(script, {
    URL, URLSearchParams, location: { href: 'https://www.admira.store/control/admiradesk/', search: '?vista=3d' },
    document: { getElementById: get, createElement: element },
    window: { addEventListener: (type, cb) => { events[type] = cb; } },
    setTimeout() {}, clearTimeout() {}, setInterval() {},
    fetch: async (url, init) => { requests.push([String(url), init]); return { json: async () => face }; },
  });
  await new Promise(resolve => setImmediate(resolve));
  const origin = 'https://www.ainimation.studio';
  const send = (data, from = origin, source = frame.contentWindow) => events.message({ data, origin: from, source });
  send({ type: 'admiradesk:ready' }, 'https://otro.example');
  send({ type: 'admiradesk:ready' }, origin, {});
  assert.equal(messages.length, 0);
  send({ type: 'admiradesk:ready' });
  assert.equal(messages[0].origin, origin);
  assert.deepEqual(JSON.parse(JSON.stringify(messages[0].data.teclas)), keys);
  send({ type: 'admiradesk:press', pos: '0,0', huella: 'vieja' });
  send({ type: 'admiradesk:press', pos: '0,0', huella: 'abc' });
  send({ type: 'admiradesk:press', pos: '0,0', huella: 'abc' });
  const commands = requests.filter(([, init]) => init?.method === 'POST');
  assert.equal(commands.length, 1);
  assert.equal(commands[0][0], 'https://www.admira.store/control/admiradesk/api/pulsar');
  assert.deepEqual(JSON.parse(commands[0][1].body), { tecla: '0,0', rev: 3 });
});
