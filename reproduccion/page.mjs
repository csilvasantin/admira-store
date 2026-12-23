import {PlaybackMonitor} from './monitor.mjs';

const lang = new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'es';
const copy = {
  es:{eyebrow:'Dispositivos',title:'Estado de reproducción',refresh:'Actualizar',intro:'Consulta la señal del player y las alertas de cada dispositivo.',total:'Dispositivos',playing:'Reproduciendo',alerts:'Con alerta',note:'Actualización automática cada 15 segundos. Una señal sin confirmar se muestra como desconocida.',guide:'Ayuda',loading:'Cargando…',ready:'Última consulta: ',unavailable:'No se pudo consultar la señal. Se volverá a intentar.',login_required:'Tu sesión ha terminado. Inicia sesión para consultar la reproducción.',login:'Iniciar sesión',alert:'Revisa este dispositivo.',seen:'Última señal: ',never:'Sin señal confirmada',empty:'No hay dispositivos registrados.',states:{playing:'Reproduciendo',paused:'Pausado',stalled:'Reproducción detenida',offline:'Sin conexión',standby:'En espera',waiting:'Esperando señal',unknown:'Desconocido'}},
  en:{eyebrow:'Devices',title:'Playback status',refresh:'Refresh',intro:'Check each device’s player signal and alerts.',total:'Devices',playing:'Playing',alerts:'With alerts',note:'Updates automatically every 15 seconds. Unconfirmed signals are shown as unknown.',guide:'Help',loading:'Loading…',ready:'Last checked: ',unavailable:'The signal could not be checked. Retrying shortly.',login_required:'Your session has ended. Sign in to check playback.',login:'Sign in',alert:'Check this device.',seen:'Last signal: ',never:'No confirmed signal',empty:'No devices are registered.',states:{playing:'Playing',paused:'Paused',stalled:'Playback stopped',offline:'Offline',standby:'On standby',waiting:'Waiting for signal',unknown:'Unknown'}}
};
const text = copy[lang], devices = document.querySelector('#devices'), summary = document.querySelector('#summary'), status = document.querySelector('#status'), login = document.querySelector('#login'), refresh = document.querySelector('#refresh');
document.documentElement.lang = lang; document.title = text.title + ' · admira.store';
document.querySelectorAll('[data-copy]').forEach(node => {node.textContent = text[node.dataset.copy];});
document.querySelector(`nav a[lang="${lang}"]`).setAttribute('aria-current','page');
devices.setAttribute('aria-label', text.total); login.textContent = text.login;
login.href = '/auth/login?return_to=' + encodeURIComponent('/reproduccion/?lang=' + lang);
const date = value => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'es-ES', {dateStyle:'short',timeStyle:'medium'}).format(new Date(value));
const monitor = new PlaybackMonitor({onChange({status:state,snapshot}) {
  devices.replaceChildren(); summary.hidden = !snapshot; login.hidden = state !== 'login_required'; refresh.disabled = state === 'login_required';
  status.textContent = snapshot ? text.ready + date(snapshot.refreshedAt) : text[state];
  if (!snapshot) {document.querySelectorAll('[data-count]').forEach(node => {node.textContent = '0';}); return;}
  for (const key of ['total','playing','alerts']) document.querySelector(`[data-count="${key}"]`).textContent = snapshot.summary[key];
  if (!snapshot.devices.length) {status.textContent = text.empty; return;}
  for (const device of snapshot.devices) {
    const card = document.createElement('article'); card.className = 'device' + (device.alert ? ' has-alert' : ''); card.dataset.state = device.state;
    const heading = document.createElement('h2'); heading.textContent = device.label[lang];
    const badge = document.createElement('span'); badge.className = 'state'; badge.textContent = text.states[device.state];
    card.append(heading,badge);
    if (device.alert) {const alert = document.createElement('p'); alert.className = 'alert'; alert.textContent = text.alert; card.append(alert);}
    const seen = document.createElement('p'); seen.className = 'seen'; seen.textContent = device.lastSeen === null ? text.never : text.seen + date(device.lastSeen); card.append(seen); devices.append(card);
  }
}});
status.textContent = text.loading;
refresh.addEventListener('click', () => void monitor.refresh());
void monitor.refresh();
const timer = setInterval(() => {if (!document.hidden) void monitor.refresh();}, 15000);
window.addEventListener('pagehide', () => {clearInterval(timer); monitor.dispose();}, {once:true});
