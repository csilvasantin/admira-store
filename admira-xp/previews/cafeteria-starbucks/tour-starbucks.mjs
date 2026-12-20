// Modo Visita Guiada automática (7 paradas · 3 actos: Intro · Nudo · Desenlace)
// para la vista unificada Hiperreal PBR de la cafetería alsea-sbux-021.
// Sin precios inventados ni logos oficiales de Starbucks.

export const TOUR_STOPS = [
  {
    act: 'ACTO I · INTRO',
    title: 'Fachada y Escaparate Digital',
    view: 'fachada',
    franja: 'manana',
    featuredSku: 'SBX021-FAC-01',
    durationMs: 6200,
    text: 'Llegada desde la calle ante la marquesina verde bosque, el rótulo neutro de demo, el tótem exterior IP65 y la pantalla de escaparate de 55" a 2.500 nits.',
  },
  {
    act: 'ACTO II · NUDO',
    title: 'Estantería de Producto (136 SKU)',
    view: 'estanteria',
    franja: 'manana',
    featuredSku: 'SBX021-B3I-03',
    durationMs: 6200,
    text: 'Corte limpio al interior: 136 productos individuales en 10 columnas y 5 baldas con bolsas de café, cápsulas, tazas y termos trazados en el planograma demo.',
  },
  {
    act: 'ACTO II · NUDO',
    title: 'Caja y Mostrador de Cobro (12 SKU)',
    view: 'caja',
    franja: 'manana',
    featuredSku: 'SBX021-CAJ-01',
    durationMs: 6200,
    text: 'Mostrador de listones de roble miel y cuarzo con TPV doble pantalla, datáfono contactless, impresora térmica y 12 SKU de impulso clicables.',
  },
  {
    act: 'ACTO II · NUDO',
    title: 'Vitrina Refrigerada de Bollería (28 SKU)',
    view: 'vitrina',
    franja: 'tarde',
    featuredSku: 'SBX021-PAS-N2-02',
    durationMs: 6200,
    text: 'Tres cuerpos de cristal templado inclinado a +4,0 °C con 28 bandejas de bollería, tartas, salados y bebidas en tres niveles, clicables a través del cristal.',
  },
  {
    act: 'ACTO II · NUDO',
    title: 'Barra de Espresso y Equipos (20 SKU)',
    view: 'barra',
    franja: 'tarde',
    featuredSku: 'SBX021-BAR-04',
    durationMs: 6200,
    text: 'Flujo operativo del barista con 20 equipos y estaciones: máquinas espresso doble grupo a 93 °C, molinos, siropes, blenders, horno rápido y módulos frigoríficos.',
  },
  {
    act: 'ACTO II · NUDO',
    title: '6 Menú Boards Digitales (3 / 1 / 2)',
    view: 'menuboards',
    franja: 'campana',
    featuredSku: 'SBX021-MB-04',
    durationMs: 6200,
    text: 'Circuito de señalización digital Admira en agrupación real 3 / 1 / 2 sobre la barra trasera: seis pantallas IPS verticales de 55" con contenido editorial y campaña destacada.',
  },
  {
    act: 'ACTO III · DESENLACE',
    title: 'Sala de Clientes y Conjunto (223 SKU)',
    view: 'sala',
    franja: 'campana',
    featuredSku: 'SBX021-SAL-05',
    durationMs: 6800,
    text: 'Cierre en la sala de clientes: zona lounge, mesas bistró, mesa comunal con lámparas colgantes y biofilia, completando los 223 SKU clicables del gemelo digital.',
  },
];

const FRANJA_BADGE = { manana: '☀ Mañana · 8/8 SYNC', tarde: '🧊 Tarde · 8/8 SYNC', campana: '✨ Campaña · 8/8 SYNC' };

export function createTourController({ onSetView, onSelectSku, onClearSelection, onFranja }) {
  const franjaEl = document.getElementById('tour-franja');
  const bar = document.getElementById('tour-bar');
  const btnTour = document.getElementById('btn-tour');
  const actEl = document.getElementById('tour-act');
  const stepEl = document.getElementById('tour-step');
  const titleEl = document.getElementById('tour-title');
  const descEl = document.getElementById('tour-desc');
  const fillEl = document.getElementById('tour-progress-fill');
  const dotsWrap = document.getElementById('tour-dots');
  const btnPrev = document.getElementById('tour-prev');
  const btnToggle = document.getElementById('tour-toggle');
  const btnNext = document.getElementById('tour-next');
  const btnSku = document.getElementById('tour-sku');
  const btnExit = document.getElementById('tour-exit');

  let active = false;
  let paused = false;
  let finished = false;
  let stepIndex = 0;
  let elapsedMs = 0;
  let lastTick = 0;

  dotsWrap.innerHTML = TOUR_STOPS.map(
    (s, idx) =>
      '<button class="tour-dot" data-idx="' + idx + '" title="' + (idx + 1) + '/7 · ' + s.title + '" aria-label="Ir a parada ' + (idx + 1) + ': ' + s.title + '"></button>'
  ).join('');
  const dotEls = Array.from(dotsWrap.querySelectorAll('.tour-dot'));
  dotEls.forEach((dot) => {
    dot.onclick = () => goStep(Number(dot.dataset.idx), false);
  });

  function updateUI() {
    const s = TOUR_STOPS[stepIndex];
    actEl.textContent = s.act;
    stepEl.textContent = (stepIndex + 1) + ' / ' + TOUR_STOPS.length;
    titleEl.textContent = s.title;
    descEl.textContent = s.text;
    if (franjaEl) { franjaEl.textContent = FRANJA_BADGE[s.franja] || ''; franjaEl.dataset.franja = s.franja; }
    btnSku.textContent = 'Ver ficha (' + s.featuredSku + ')';

    dotEls.forEach((d, idx) => {
      d.classList.toggle('active', idx === stepIndex);
      d.classList.toggle('done', idx < stepIndex);
    });

    if (finished) {
      btnToggle.textContent = '↻ Repetir visita';
    } else if (paused) {
      btnToggle.textContent = '▶ Reanudar';
    } else {
      btnToggle.textContent = '⏸ Pausa';
    }

    const pct = finished ? 100 : Math.min(100, (elapsedMs / s.durationMs) * 100);
    fillEl.style.width = pct.toFixed(1) + '%';
    btnTour.classList.toggle('tour-active', active);
    btnTour.textContent = active ? '⏹ Salir Visita Guiada' : '▶ Visita Guiada (7 zonas)';
    bar.classList.toggle('open', active);
  }

  function goStep(index, instant = false) {
    const total = TOUR_STOPS.length;
    stepIndex = ((index % total) + total) % total;
    elapsedMs = 0;
    finished = false;
    lastTick = performance.now();
    if (!active) active = true;
    const s = TOUR_STOPS[stepIndex];
    onClearSelection();
    onSetView(s.view, instant, instant ? 0 : 1150);
    if (onFranja && s.franja) onFranja(s.franja);
    updateUI();
  }

  function start(instant = false) {
    active = true;
    paused = false;
    finished = false;
    goStep(0, instant);
  }

  function stop() {
    if (!active) return;
    active = false;
    paused = false;
    finished = false;
    elapsedMs = 0;
    updateUI();
  }

  function pause() {
    if (!active || paused || finished) return;
    paused = true;
    updateUI();
  }

  function togglePause() {
    if (!active || finished) { start(false); return; }
    paused = !paused;
    lastTick = performance.now();
    updateUI();
  }

  function next() {
    if (!active) return;
    paused = false;
    goStep(stepIndex + 1, false);
  }

  function prev() {
    if (!active) return;
    paused = false;
    goStep(stepIndex - 1, false);
  }

  function tick(now) {
    if (!active || paused || finished) {
      lastTick = now;
      return;
    }
    if (!lastTick) lastTick = now;
    const dt = Math.min(250, Math.max(0, now - lastTick));
    lastTick = now;
    elapsedMs += dt;
    const s = TOUR_STOPS[stepIndex];
    const pct = Math.min(100, (elapsedMs / s.durationMs) * 100);
    fillEl.style.width = pct.toFixed(1) + '%';

    if (elapsedMs >= s.durationMs) {
      if (stepIndex < TOUR_STOPS.length - 1) {
        goStep(stepIndex + 1, false);
      } else {
        finished = true;
        paused = true;
        updateUI();
      }
    }
  }

  btnTour.onclick = () => (active ? stop() : start(false));
  btnPrev.onclick = prev;
  btnToggle.onclick = togglePause;
  btnNext.onclick = next;
  btnExit.onclick = stop;
  btnSku.onclick = () => {
    const s = TOUR_STOPS[stepIndex];
    pause();
    onSelectSku(s.featuredSku);
  };

  function state() {
    const s = TOUR_STOPS[stepIndex];
    return {
      active,
      paused,
      finished,
      stepIndex,
      stepNumber: stepIndex + 1,
      totalSteps: TOUR_STOPS.length,
      act: s.act,
      title: s.title,
      view: s.view,
      featuredSku: s.featuredSku,
      franja: s.franja,
    };
  }

  return { start, stop, pause, togglePause, next, prev, goStep, tick, state, isActive: () => active };
}
