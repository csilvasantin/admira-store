import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DIGITAL_TWINS,
  PRIMARY_ORIGIN,
  FALLBACK_ORIGIN,
  findObjectById,
  buildObjectUrls,
  initObjectsPicker,
} from './objects-picker.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const barra = html.slice(html.indexOf('<div id="topBar">'), html.indexOf('id="projectContextChip"'));

test('la barra superior coloca Objects exactamente entre Venue y Style', () => {
  const xp = barra.indexOf('id="topbarXpace"');
  const ve = barra.indexOf('id="topbarVenue"');
  const ob = barra.indexOf('id="topbarObjects"');
  const st = barra.indexOf('id="topbarStyle"');
  const qu = barra.indexOf('id="topbarQuality"');
  assert.ok(xp > 0 && ve > xp && ob > ve && st > ob && qu > st, 'orden Xpaces → Venue → Objects → Style → Quality');
  assert.match(barra, /id="topbarObjects"[^>]*class="topbar-picker"/);
  assert.match(barra, /data-es="Objects" data-en="Objects">Objects</);
  assert.ok(html.includes('scripts/objects-picker.mjs?v=objects-1'));
});

test('el catálogo de Objects incluye todos los gemelos digitales reales de ainimation.studio/digital-twins/', () => {
  const expectedIds = [
    'galleon-100',
    'apple-watch-ultra',
    'iphone-14-pro-max-macstudio',
    'iphone-pro-max',
    'eink-sy11-ab',
    'galaxy-z-fold5',
    'samsung-fold',
    'iphone-duo',
    'iphone-duo-fisico',
    'trio',
    'stream-deck',
    'admiranext01',
    'admiranext05',
    'taza',
  ];
  assert.deepEqual(DIGITAL_TWINS.map((d) => d.id), expectedIds);
  for (const twin of DIGITAL_TWINS) {
    assert.ok(twin.name.length > 0, twin.id);
    assert.ok(twin.subEs && twin.subEn, twin.id);
    const urlsEs = buildObjectUrls(twin, 'es');
    const urlsEn = buildObjectUrls(twin, 'en');
    assert.ok(urlsEs.primary.startsWith(PRIMARY_ORIGIN + '/'));
    assert.ok(urlsEs.fallback.startsWith(FALLBACK_ORIGIN + '/'));
    assert.ok(urlsEn.primary.endsWith('?lang=en'));
  }
  assert.equal(findObjectById('corsair')?.id, 'galleon-100');
  assert.equal(findObjectById('fold')?.id, 'samsung-fold');
  assert.equal(findObjectById('duo')?.id, 'iphone-duo-fisico');
});

function createFakeDom(url = 'https://admira.store/admira-xp/?autostart=xtanco&lang=en', lang = 'en') {
  const byId = new Map();
  class FakeEl {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.attrs = new Map();
      this.dataset = {};
      this.style = {};
      this.listeners = new Map();
      this._id = '';
      this.className = '';
      this.textContent = '';
      this.open = false;
      this.classList = {
        _set: new Set(),
        add: (...cls) => cls.forEach((c) => this.classList._set.add(c)),
        remove: (...cls) => cls.forEach((c) => this.classList._set.delete(c)),
        toggle: (c, force) => {
          if (force === undefined) {
            if (this.classList._set.has(c)) this.classList._set.delete(c);
            else this.classList._set.add(c);
          } else if (force) this.classList._set.add(c);
          else this.classList._set.delete(c);
        },
        contains: (c) => this.classList._set.has(c),
      };
    }
    set id(v) {
      this._id = v;
      if (v) byId.set(v, this);
    }
    get id() {
      return this._id;
    }
    appendChild(child) {
      this.children.push(child);
      return child;
    }
    replaceChildren(...nodes) {
      this.children = [...nodes];
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this.attrs.get(k) ?? null;
    }
    removeAttribute(k) {
      this.attrs.delete(k);
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    dispatch(type) {
      for (const fn of this.listeners.get(type) || []) fn({});
    }
    querySelector(sel) {
      if (sel === 'iframe') {
        for (const c of this.children) {
          if (c.tagName === 'IFRAME') return c;
          const nested = c.querySelector?.(sel);
          if (nested) return nested;
        }
      }
      return null;
    }
    getBoundingClientRect() {
      return { top: 0, bottom: 46, height: 46 };
    }
  }

  const doc = {
    documentElement: { lang },
    body: new FakeEl('body'),
    createElement: (tag) => new FakeEl(tag),
    getElementById: (id) => byId.get(id) || null,
  };

  for (const [id, tag] of [
    ['topBar', 'div'],
    ['topbarObjects', 'details'],
    ['topbarObjectsValue', 'span'],
    ['topbarObjectsList', 'div'],
    ['projectSelector', 'select'],
    ['projectVenueSelector', 'select'],
  ]) {
    const el = doc.createElement(tag);
    el.id = id;
  }

  let currentUrl = new URL(url);
  const win = {
    location: {
      get href() { return currentUrl.href; },
      get pathname() { return currentUrl.pathname; },
      get search() { return currentUrl.search; },
      get hash() { return currentUrl.hash; },
    },
    history: {
      replaceState(_s, _t, next) {
        currentUrl = new URL(next, currentUrl.origin);
      },
    },
    addEventListener() {},
  };

  return { doc, win, byId };
}

test('seleccionar un gemelo digital lo abre en el visor integrado, actualiza URL y permite volver al Venue o hacer fallback', () => {
  const { doc, win, byId } = createFakeDom();
  const api = initObjectsPicker({ document: doc, window: win });
  assert.ok(api);
  assert.equal(byId.get('topbarObjectsValue').textContent, 'Elements');

  // Abre Corsair Galleon 100 SD
  assert.equal(api.openObject('galleon-100'), true);
  assert.equal(byId.get('topbarObjectsValue').textContent, 'Corsair Galleon 100 SD');
  assert.equal(doc.body.classList.contains('xp-twin-open'), true);
  assert.equal(new URL(win.location.href).searchParams.get('object'), 'galleon-100');

  const pane = byId.get('objectsTwinPane');
  assert.equal(pane.style.display, 'flex');
  const frame = pane.querySelector('iframe');
  assert.equal(frame.getAttribute('src'), 'https://ainimation.studio/digital-twins/galleon-100/?lang=en');

  // Fallback automático a ainimation.pages.dev ante error
  frame.onerror();
  assert.equal(frame.getAttribute('src'), 'https://ainimation.pages.dev/digital-twins/galleon-100/?lang=en');

  // Cambiar de Venue cierra el objeto y restaura la URL
  byId.get('projectVenueSelector').dispatch('change');
  assert.equal(pane.style.display, 'none');
  assert.equal(doc.body.classList.contains('xp-twin-open'), false);
  assert.equal(byId.get('topbarObjectsValue').textContent, 'Elements');
  assert.equal(new URL(win.location.href).searchParams.get('object'), null);
});

test('parámetro ?object=<slug> abre el gemelo digital automáticamente al arrancar', () => {
  const { doc, win, byId } = createFakeDom('https://admira.store/admira-xp/?autostart=xtanco&object=iphone-duo-fisico&lang=es', 'es');
  const api = initObjectsPicker({ document: doc, window: win });
  assert.equal(api.getActive()?.id, 'iphone-duo-fisico');
  assert.equal(byId.get('topbarObjectsValue').textContent, 'iPhone Duo');
  const frame = byId.get('objectsTwinPane').querySelector('iframe');
  assert.equal(frame.getAttribute('src'), 'https://ainimation.studio/digital-twins/iphone-duo-fisico/?lang=es');
});
