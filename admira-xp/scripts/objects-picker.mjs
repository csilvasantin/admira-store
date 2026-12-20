// Selector «Objects» entre Venue y Style en la barra superior de XpaceOS (Carlos, 20-dic-2026).
// Reúne los elementos y todos los gemelos digitales reales de ainimation.studio/digital-twins/,
// con visor integrado bajo la barra y fallback automático a ainimation.pages.dev.

export const PRIMARY_ORIGIN = 'https://ainimation.studio';
export const FALLBACK_ORIGIN = 'https://ainimation.pages.dev';

export const DIGITAL_TWINS = Object.freeze([
  {
    id: 'galleon-100',
    name: 'Corsair Galleon 100 SD',
    path: 'digital-twins/galleon-100/',
    subEs: 'Teclado · pantalla + 12 teclas LCD',
    subEn: 'Keyboard · display + 12 LCD keys',
    descEs: 'Gemelo 3D, emisiones horizontal y vertical, playlist e iluminación.',
    descEn: '3D twin, landscape and portrait output, playlist and lighting.',
  },
  {
    id: 'apple-watch-ultra',
    name: 'Apple Watch Ultra',
    path: 'digital-twins/apple-watch-ultra/',
    subEs: 'Reloj · esfera 410 × 502',
    subEn: 'Watch · 410 × 502 face',
    descEs: 'Gemelo 3D con correa Ocean azul, playlist propia y control cruzado con el reloj físico.',
    descEn: '3D twin with blue Ocean band, its own playlist and two-way control with the physical watch.',
  },
  {
    id: 'iphone-14-pro-max-macstudio',
    name: 'iPhone 14 Pro Max',
    path: 'digital-twins/iphone-14-pro-max-macstudio/',
    subEs: 'Mac Studio · pantalla 430 × 932',
    subEn: 'Mac Studio · 430 × 932 screen',
    descEs: 'Controla el iPhone del Mac Studio, consulta las descargas y compara el vídeo con el player.',
    descEn: 'Control the Mac Studio iPhone, check its downloads and compare the video with the player snapshot.',
  },
  {
    id: 'iphone-pro-max',
    name: 'iPhone Pro Max',
    path: 'digital-twins/iphone-pro-max/',
    subEs: 'Teléfono · pantalla 440 × 956',
    subEn: 'Phone · 440 × 956 screen',
    descEs: 'Gemelo 3D con cable USB-C, playlist propia y control cruzado con el iPhone físico.',
    descEn: '3D twin with USB-C cable, its own playlist and two-way control with the physical iPhone.',
  },
  {
    id: 'eink-sy11-ab',
    name: 'SY11-ab',
    path: 'digital-twins/eink-sy11-ab/',
    subEs: 'Tinta electrónica · 480 × 800 BWRY',
    subEn: 'E-ink · 480 × 800 BWRY',
    descEs: 'Gemelo 3D de la pantallita de tinta sincronizada con el reloj del servidor iPhone · Galleon.',
    descEn: '3D twin of the e-ink display locked to the iPhone · Galleon mirror server clock.',
  },
  {
    id: 'galaxy-z-fold5',
    name: 'Samsung Galaxy Z Fold5',
    path: 'digital-twins/galaxy-z-fold5/',
    subEs: 'Fold5 · bisagra articulada en Blender',
    subEn: 'Fold5 · articulated Blender hinge',
    descEs: 'Explora el objeto abierto, Flex o cerrado con estado del player nativo.',
    descEn: 'Explore the open, Flex or closed object with native player state.',
  },
  {
    id: 'samsung-fold',
    name: 'Samsung Galaxy Z Fold 8',
    path: 'digital-twins/samsung-fold/',
    subEs: 'Interior 2256 × 2504 · Exterior 1080 × 2520',
    subEn: 'Inner 2256 × 2504 · Cover 1080 × 2520',
    descEs: 'Player Android con la playlist #fold8, previo del contenido y mando propio.',
    descEn: 'Android player with its own #fold8 playlist, content preview and remote.',
  },
  {
    id: 'iphone-duo',
    name: 'iPhone Duo · ThinkPad X1',
    path: 'digital-twins/iphone-duo/',
    subEs: 'Plegable · monitor ThinkPad + teclado',
    subEn: 'Foldable · ThinkPad monitor + keyboard',
    descEs: 'Gemelo 3D del Duo plegado con la app Windows 11 y playlist #iphoneDuo en directo.',
    descEn: '3D twin of the folded Duo running the Windows 11 app with live #iphoneDuo playlist.',
  },
  {
    id: 'iphone-duo-fisico',
    name: 'iPhone Duo',
    path: 'digital-twins/iphone-duo-fisico/',
    subEs: 'Plegable · dos pantallas · mini portátil',
    subEn: 'Foldable · two screens · mini laptop',
    descEs: 'Gemelo 3D del iPhone Duo físico de titanio abierto como un mini portátil.',
    descEn: '3D twin of the physical titanium iPhone Duo opened like a mini laptop.',
  },
  {
    id: 'trio',
    name: 'Trío · reloj + iPhone + Fold',
    path: 'digital-twins/trio/',
    subEs: 'Escenario · tres pantallas como una',
    subEn: 'Scene · three screens as one',
    descEs: 'Los tres aparatos a escala real sobre la mesa: sincronizados o extendidos.',
    descEn: 'The three devices at real scale on the table: synchronised or extended.',
  },
  {
    id: 'stream-deck',
    name: 'Stream Deck XL',
    path: 'digital-twins/stream-deck/',
    subEs: 'Controlador · 32 teclas LCD',
    subEn: 'Controller · 32 LCD keys',
    descEs: 'Cara 8 × 4, modelo 3D y señal del perfil activo cuando el puente está disponible.',
    descEn: '8 × 4 face, 3D model and active profile feed when the bridge is available.',
  },
  {
    id: 'admiranext01',
    name: 'AdmiraNeXT01',
    path: 'digital-twins/admiranext01/',
    subEs: 'Ordenador · 7 pantallas circulares',
    subEn: 'Computer · 7 circular displays',
    descEs: 'El gemelo de METAHUMAN: piezas del Stock, seis modos de reparto e iluminación por ventilador.',
    descEn: 'The METAHUMAN twin: Stock pieces, six distribution modes and per-fan lighting.',
  },
  {
    id: 'admiranext05',
    name: 'AdmiraNeXT05',
    path: 'digital-twins/admiranext05/',
    subEs: 'Ordenador · 7 pantallas circulares',
    subEn: 'Computer · 7 circular displays',
    descEs: 'Su propia disposición de ventiladores, contenidos y luz por componente en vivo.',
    descEn: 'Its own fan layout, content and per-component lighting live.',
  },
  {
    id: 'taza',
    name: 'PlayerTaza',
    path: 'taza/',
    subEs: 'Taza · display integrado',
    subEn: 'Mug · integrated display',
    descEs: 'El player de la taza, con sus proyectos y pruebas de contenido ya disponibles.',
    descEn: 'The mug player, with its existing projects and content tests.',
  },
]);

export const OBJECT_GROUPS = Object.freeze([
  {
    id: 'digital-twins',
    titleEs: 'Gemelos digitales',
    titleEn: 'Digital Twins',
    items: DIGITAL_TWINS,
  },
]);

const OTHER_TWIN_PANES = ['computerPane', 'objetoPane', 'portaventuraPane'];
const OBJECT_ALIASES = {
  corsair: 'galleon-100',
  galleon: 'galleon-100',
  watch: 'apple-watch-ultra',
  fold: 'samsung-fold',
  fold8: 'samsung-fold',
  fold5: 'galaxy-z-fold5',
  duo: 'iphone-duo-fisico',
  playertaza: 'taza',
  metahuman: 'admiranext01',
};

export function findObjectById(raw) {
  if (!raw) return null;
  const key = String(raw).trim().toLowerCase();
  const id = OBJECT_ALIASES[key] || key;
  return DIGITAL_TWINS.find((item) => item.id === id) || null;
}

export function buildObjectUrls(item, lang = 'es') {
  const l = lang === 'en' ? 'en' : 'es';
  const cleanPath = String(item.path || '').replace(/^\/+/, '');
  return {
    primary: `${PRIMARY_ORIGIN}/${cleanPath}?lang=${l}`,
    fallback: `${FALLBACK_ORIGIN}/${cleanPath}?lang=${l}`,
  };
}

export function initObjectsPicker(env = {}) {
  const doc = env.document || (typeof document !== 'undefined' ? document : null);
  const win = env.window || (typeof window !== 'undefined' ? window : null);
  if (!doc) return null;

  const picker = doc.getElementById('topbarObjects');
  const valueEl = doc.getElementById('topbarObjectsValue');
  const listEl = doc.getElementById('topbarObjectsList');
  if (!picker || !valueEl || !listEl) return null;

  let activeItem = null;
  let fallbackTimer = null;

  const isEn = () => doc.documentElement?.lang === 'en';
  const t = (es, en) => (isEn() ? en : es);

  function clearFallbackTimer() {
    if (fallbackTimer !== null && typeof clearTimeout === 'function') {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function syncTwinOpenClass() {
    const body = doc.body;
    if (!body || !body.classList) return;
    const anyOpen = [...OTHER_TWIN_PANES, 'objectsTwinPane'].some((id) => {
      const p = doc.getElementById(id);
      return !!(p && p.style && p.style.display && p.style.display !== 'none');
    });
    body.classList.toggle('xp-twin-open', anyOpen);
  }

  function hideOtherTwinPanes() {
    for (const id of OTHER_TWIN_PANES) {
      const p = doc.getElementById(id);
      if (p && p.style) p.style.display = 'none';
    }
  }

  function topBarBottom() {
    const bar = doc.getElementById('topBar');
    if (bar && typeof bar.getBoundingClientRect === 'function') {
      const rect = bar.getBoundingClientRect();
      if (rect && rect.height > 0 && rect.bottom > 0) return Math.round(rect.bottom);
    }
    return 46;
  }

  function updateUrlParam(slug) {
    try {
      const loc = win?.location || (typeof location !== 'undefined' ? location : null);
      const hist = win?.history || (typeof history !== 'undefined' ? history : null);
      if (!loc || !hist || typeof hist.replaceState !== 'function') return;
      const u = new URL(loc.href);
      if (slug) u.searchParams.set('object', slug);
      else u.searchParams.delete('object');
      const next = u.pathname + u.search + u.hash;
      if (next !== loc.pathname + loc.search + loc.hash) hist.replaceState(null, '', next);
    } catch {}
  }

  function syncSummary() {
    if (activeItem) {
      valueEl.textContent = activeItem.name;
      valueEl.removeAttribute('data-es');
      valueEl.removeAttribute('data-en');
      picker.classList.add('has-active-object');
    } else {
      valueEl.setAttribute('data-es', 'Elementos');
      valueEl.setAttribute('data-en', 'Elements');
      valueEl.textContent = t('Elementos', 'Elements');
      picker.classList.remove('has-active-object');
    }
  }

  function renderList() {
    listEl.replaceChildren();

    if (activeItem) {
      const backBtn = doc.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'objects-back-btn';
      backBtn.dataset.action = 'close-object';
      backBtn.textContent = t('← Volver al Venue (cerrar objeto)', '← Back to Venue (close object)');
      backBtn.addEventListener('click', () => {
        closeObject();
        picker.open = false;
      });
      listEl.appendChild(backBtn);
    }

    for (const group of OBJECT_GROUPS) {
      const heading = doc.createElement('div');
      heading.className = 'objects-group-title';
      heading.textContent = `${t(group.titleEs, group.titleEn)} (${group.items.length})`;
      listEl.appendChild(heading);

      for (const item of group.items) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'objects-item';
        btn.dataset.objectId = item.id;
        btn.setAttribute('aria-pressed', activeItem?.id === item.id ? 'true' : 'false');
        btn.title = t(item.descEs, item.descEn);

        const name = doc.createElement('span');
        name.className = 'objects-item-name';
        name.textContent = item.name;

        const sub = doc.createElement('small');
        sub.className = 'objects-item-sub';
        sub.textContent = t(item.subEs, item.subEn);

        btn.appendChild(name);
        btn.appendChild(sub);
        btn.addEventListener('click', () => {
          openObject(item);
          picker.open = false;
        });
        listEl.appendChild(btn);
      }
    }
  }

  function ensurePane() {
    let pane = doc.getElementById('objectsTwinPane');
    if (pane) return pane;

    pane = doc.createElement('div');
    pane.id = 'objectsTwinPane';
    pane.className = 'objects-twin-pane';
    pane.style.display = 'none';

    const bar = doc.createElement('div');
    bar.className = 'objects-pane-bar';

    const badge = doc.createElement('span');
    badge.id = 'objectsPaneTitle';
    badge.className = 'objects-pane-title';

    const actions = doc.createElement('div');
    actions.className = 'objects-pane-actions';

    const ext = doc.createElement('a');
    ext.id = 'objectsPaneExternal';
    ext.className = 'objects-pane-ext';
    ext.target = '_blank';
    ext.rel = 'noopener';

    const closeBtn = doc.createElement('button');
    closeBtn.id = 'objectsPaneClose';
    closeBtn.type = 'button';
    closeBtn.className = 'objects-pane-close';
    closeBtn.addEventListener('click', () => closeObject());

    actions.appendChild(ext);
    actions.appendChild(closeBtn);
    bar.appendChild(badge);
    bar.appendChild(actions);

    const frame = doc.createElement('iframe');
    frame.id = 'objectsTwinFrame';
    frame.className = 'objects-twin-frame';
    frame.allow = 'fullscreen; autoplay; xr-spatial-tracking';
    frame.allowFullscreen = true;

    pane.appendChild(bar);
    pane.appendChild(frame);
    doc.body.appendChild(pane);
    return pane;
  }

  function syncPaneChrome() {
    const pane = doc.getElementById('objectsTwinPane');
    if (!pane || !activeItem) return;
    pane.style.top = `${topBarBottom()}px`;
    const titleEl = doc.getElementById('objectsPaneTitle');
    const extEl = doc.getElementById('objectsPaneExternal');
    const closeEl = doc.getElementById('objectsPaneClose');
    if (titleEl) titleEl.textContent = `Objects · ${activeItem.name}`;
    if (extEl) {
      extEl.textContent = t('Abrir fuera ↗', 'Open in tab ↗');
      extEl.href = buildObjectUrls(activeItem, isEn() ? 'en' : 'es').primary;
    }
    if (closeEl) closeEl.textContent = t('← Volver al Venue', '← Back to Venue');
  }

  function openObject(itemOrId) {
    const item = typeof itemOrId === 'string' ? findObjectById(itemOrId) : itemOrId;
    if (!item) return false;

    activeItem = item;
    hideOtherTwinPanes();
    const pane = ensurePane();
    pane.style.top = `${topBarBottom()}px`;
    pane.style.display = 'flex';
    syncPaneChrome();

    const frame = pane.querySelector('iframe');
    const urls = buildObjectUrls(item, isEn() ? 'en' : 'es');
    clearFallbackTimer();

    if (frame) {
      frame.title = item.name;
      frame.dataset.fallbackUsed = '0';
      const switchToFallback = () => {
        if (frame.dataset.fallbackUsed === '1') return;
        frame.dataset.fallbackUsed = '1';
        frame.setAttribute('src', urls.fallback);
        const extEl = doc.getElementById('objectsPaneExternal');
        if (extEl) extEl.href = urls.fallback;
      };
      frame.onload = () => {
        clearFallbackTimer();
      };
      frame.onerror = () => {
        clearFallbackTimer();
        switchToFallback();
      };
      if (frame.getAttribute('src') !== urls.primary) {
        frame.setAttribute('src', urls.primary);
      }
      if (typeof setTimeout === 'function') {
        fallbackTimer = setTimeout(() => {
          // Si el dominio principal no disparó load a tiempo, intenta el espejo pages.dev.
          if (activeItem?.id === item.id && frame.dataset.fallbackUsed === '0') {
            switchToFallback();
          }
        }, 7000);
      }
    }

    syncSummary();
    renderList();
    syncTwinOpenClass();
    updateUrlParam(item.id);
    return true;
  }

  function closeObject() {
    clearFallbackTimer();
    activeItem = null;
    const pane = doc.getElementById('objectsTwinPane');
    if (pane && pane.style) pane.style.display = 'none';
    syncSummary();
    renderList();
    syncTwinOpenClass();
    updateUrlParam(null);
  }

  // Si el usuario cambia de Xpace o Venue, cerramos el objeto para volver limpiamente al espacio.
  for (const id of ['projectSelector', 'projectVenueSelector']) {
    const el = doc.getElementById(id);
    if (el && typeof el.addEventListener === 'function') {
      el.addEventListener('change', () => {
        if (activeItem) closeObject();
      });
    }
  }

  if (win && typeof win.addEventListener === 'function') {
    win.addEventListener('resize', () => {
      const pane = doc.getElementById('objectsTwinPane');
      if (pane && pane.style && pane.style.display !== 'none') {
        pane.style.top = `${topBarBottom()}px`;
      }
    });
    win.addEventListener('xpaceos:close-objects', closeObject);
  }

  if (typeof MutationObserver === 'function' && doc.documentElement) {
    new MutationObserver(() => {
      syncSummary();
      renderList();
      syncPaneChrome();
    }).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  syncSummary();
  renderList();

  // Soporte de enlace directo ?object=<slug> (funciona en modo demo pública sin cuenta).
  try {
    const loc = win?.location || (typeof location !== 'undefined' ? location : null);
    if (loc) {
      const slug = new URL(loc.href).searchParams.get('object');
      const initial = findObjectById(slug);
      if (initial) openObject(initial);
    }
  } catch {}

  const api = { openObject, closeObject, getActive: () => activeItem };
  if (win) win.XpaceObjects = api;
  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initObjectsPicker(), { once: true });
  } else {
    initObjectsPicker();
  }
}
