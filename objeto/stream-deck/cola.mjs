// Consola física del Stream Deck XL en admira.store (EMAL-63, 24-dic-2026): la ficha /objeto/stream-deck/
// pasa de solo lectura a clicable, con la misma lógica que el gemelo de AInimation Studio
// (ainimation/digital-twins/stream-deck/cola.mjs, encargo #8378) y la cola del puente de AdmiraNeXT01 (admira-tv #405).
// Lógica pura (sin DOM ni red): «solo local», posición de cada tecla, cuerpo de las órdenes y lectura del resultado.
// Aquí no hay pase: la página es del mismo origen que la API y va con la cookie de sesión de admira.store
// (credentials: 'same-origin'). Sin sesión, el perímetro manda la página al login y la API responde 401.

export const API = '/objeto/stream-deck/api';
export const COLS = 8, ROWS = 4;
export const ESTADO_MS = 1500;   // sondeo de /estado
export const SONDEO_MS = 600;    // sondeo de /cmd/<id> tras una pulsación
export const ESPERA_MS = 12000;  // sin respuesta pasado este tiempo
export const ACCIONES_TECLA = ['pulsar', 'carpeta', 'volver'];

// «Solo local»: teclas que solo funcionan en Windows del 01 (Mostrar escritorio, Paint, Deshacer, Apagar PCs…).
// Si el puente manda «l» manda él; si no (puente antiguo), se deduce del uuid.
export function soloLocal(key) {
  if (!key || typeof key !== 'object') return false;
  if (typeof key.l === 'boolean') return key.l;
  const u = String(key.u || '').replace(/^com\.elgato\.streamdeck\./, '');
  return u.startsWith('system.hotkey') || u === 'system.open' || u === 'system.text';
}

// Acción de la cola para una tecla: la categoría «a» del puente (#8379) manda; si no viene, se deduce del uuid.
// Carpeta (profile.openchild) → «carpeta»; Volver (profile.backtoparent) → «volver»; el resto → «pulsar».
export function accionDeTecla(key) {
  if (!key || typeof key !== 'object') return 'pulsar';
  if (key.a === 'carpeta' || key.a === 'volver') return key.a;
  const u = String(key.u || '').replace(/^com\.elgato\.streamdeck\./, '');
  if (u === 'profile.openchild') return 'carpeta';
  if (u === 'profile.backtoparent') return 'volver';
  return 'pulsar';
}

// Tecla → clave «col,fila» del estado.
export function posDesdeTecla(col, row) {
  const c = Number(col), r = Number(row);
  if (!Number.isInteger(c) || !Number.isInteger(r) || c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
  return c + ',' + r;
}
// «col,fila» → {col, fila} o null.
export function teclaDesdePos(pos) {
  const m = /^([0-7]),([0-3])$/.exec(String(pos || ''));
  return m ? { col: Number(m[1]), fila: Number(m[2]) } : null;
}

// Cuerpo de POST /cmd para pulsar una tecla de la página que se está viendo.
// confirmar solo es true si la persona aceptó el aviso de «solo local».
export function cuerpoPulsar(estado, pos, confirmar = false, key = null) {
  const t = teclaDesdePos(pos);
  if (!t || !estado || estado.pageId == null) return null;
  const accion = accionDeTecla(key);
  return { pagina: estado.pageId, col: t.col, fila: t.fila, accion, confirmar: confirmar === true };
}
// Cuerpo de POST /cmd para despertar el deck en REPOSO.
export function cuerpoDespertar(estado) {
  const c = { accion: 'despertar', confirmar: false };
  if (estado && estado.pageId != null) c.pagina = estado.pageId;
  return c;
}

// Textos (la consola de admira.store va en español).
export const TEXTOS = {
  soloLectura: 'Tu cuenta de admira.store es de solo lectura: no puede pulsar teclas.',
  sesionCaducada: 'La sesión caducó: vuelve a iniciar sesión.',
  confirmarLocal: 'Esta tecla solo funciona en el PC del 01 (Windows). ¿Ejecutarla igualmente en remoto?',
  despertar: 'Despertar',
  sinPagina: 'Aún no hay estado del deck: espera un momento.',
  ocupado: 'Esa tecla aún espera respuesta…',
  enviada: 'Pulsación en cola',
  soloLocalTitulo: 'Solo local (Windows del 01)',
  vacia: 'Sin acción'
};
export const t = (clave) => TEXTOS[clave] || clave;

// Resultado de una orden de la cola tras «ms» desde la pulsación.
// Devuelve {fin, clase:'pend'|'ok'|'mal'|'aviso'|'gris', texto}.
export function siguienteEstado(orden, ms = 0) {
  const e = orden && orden.estado;
  const det = orden && orden.detalle ? String(orden.detalle) : '';
  if (e === 'executed') return { fin: true, clase: 'ok', texto: 'Ejecutada en el deck' + (det === 'carpeta' ? ' · carpeta abierta' : det === 'volver' ? ' · vuelta atrás' : det === 'despierto' ? ' · despierto' : '') };
  if (e === 'failed') return { fin: true, clase: 'mal', texto: 'Falló' + (det ? ': ' + det : '') };
  if (e === 'blocked') {
    return det === 'solo_local'
      ? { fin: true, clase: 'aviso', texto: 'Bloqueada: tecla solo local (Windows del 01)' }
      : { fin: true, clase: 'aviso', texto: 'Bloqueada' + (det ? ': ' + det : '') };
  }
  if (e === 'caducado' || ms >= ESPERA_MS) return { fin: true, clase: 'gris', texto: 'Sin respuesta del deck' };
  if (e === 'entregado') return { fin: false, clase: 'pend', texto: 'Entregada al 01…' };
  return { fin: false, clase: 'pend', texto: 'En cola…' };
}

// Rótulo corto de la tecla para la retícula: título, etiqueta de estado o acción.
const NOMBRES = { 'system.hotkey': 'Atajo', 'system.open': 'Abrir', 'system.website': 'Web',
  'system.multimedia': 'Multimedia', 'system.text': 'Texto', 'profile.openchild': 'Carpeta',
  'profile.backtoparent': 'Volver', 'page.next': 'Pág. →', 'page.previous': '← Pág.' };
export function rotuloTecla(key) {
  if (!key || typeof key !== 'object') return '';
  const titulo = String(key.t || '').replace(/\s+/g, ' ').trim();
  if (titulo) return titulo.slice(0, 40);
  if (key.e) return String(key.e).slice(0, 40);
  const u = String(key.u || '').replace(/^com\.elgato\.streamdeck\./, '');
  const n = NOMBRES[u] || NOMBRES[Object.keys(NOMBRES).find((k) => u.startsWith(k + '.')) || ''];
  return n || String(key.n || '').slice(0, 40);
}
