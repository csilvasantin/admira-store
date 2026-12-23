const states = new Set(['playing','paused','stalled','offline','standby','waiting','unknown']);
const timestamp = value => value === null || (Number.isFinite(value) && value >= 0);

export function validSnapshot(value) {
  if (!value || value.ok !== true || !timestamp(value.refreshedAt) || value.refreshedAt === null || !Array.isArray(value.devices) || value.devices.length > 100) return false;
  const ids = new Set();
  for (const device of value.devices) {
    if (!device || !/^d\d{2,3}$/.test(device.id) || ids.has(device.id) || !['es','en'].every(lang => typeof device.label?.[lang] === 'string' && device.label[lang].length <= 100) || !states.has(device.state) || typeof device.alert !== 'boolean' || !timestamp(device.lastSeen) || !timestamp(device.updatedAt)) return false;
    ids.add(device.id);
  }
  return value.summary?.total === value.devices.length && value.summary.playing === value.devices.filter(device => device.state === 'playing').length && value.summary.alerts === value.devices.filter(device => device.alert).length;
}

// A failed refresh removes the previous snapshot, so a remembered green state
// cannot imply current playback. Session expiry also stops automatic requests.
export class PlaybackMonitor {
  constructor({fetcher = (...args) => fetch(...args), onChange = () => {}, timeoutMs = 10000} = {}) {
    this.fetcher = fetcher; this.onChange = onChange; this.timeoutMs = timeoutMs;
    this.snapshot = null; this.status = 'loading'; this.controller = null; this.disposed = false;
  }
  emit(status, snapshot = null) {
    this.status = status; this.snapshot = snapshot;
    if (!this.disposed) this.onChange({status, snapshot});
  }
  async refresh() {
    if (this.disposed || this.controller || this.status === 'login_required') return;
    const controller = new AbortController(); this.controller = controller;
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetcher('/api/reproduccion', {credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'}, signal:controller.signal});
      if (this.disposed) return;
      if (response.status === 401) {this.emit('login_required'); return;}
      if (!response.ok) throw Error('unavailable');
      const snapshot = await response.json();
      if (this.disposed) return;
      if (!validSnapshot(snapshot)) throw Error('invalid_snapshot');
      this.emit('ready', snapshot);
    } catch {
      if (!this.disposed) this.emit('unavailable');
    } finally {clearTimeout(timer); if (this.controller === controller) this.controller = null;}
  }
  dispose() {this.emit('loading'); this.disposed = true; this.controller?.abort();}
}

export function attachPlaybackLifecycle(monitor, win = window) {
  const timer = win.setInterval(() => {if (!win.document.hidden) void monitor.refresh();}, 15000);
  win.addEventListener('pagehide', () => {win.clearInterval(timer); monitor.dispose();}, {once:true});
  // A restored page must pass the server session gate again. Its old monitor
  // was disposed and its snapshot cleared when it entered the back/forward cache.
  win.addEventListener('pageshow', event => {if (event.persisted) win.location.reload();});
}
