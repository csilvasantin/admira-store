(() => {
  const root = typeof self !== 'undefined' ? self : (typeof window !== 'undefined' ? window : globalThis);
  // Version format: v.DD.MM.YYYY.rN.HH:MM (R restarts at 1 each day).
  root.XTANCO_APP = Object.freeze({
    name: 'Admira XP // The Xpace OS',
    version: 'v.23.12.2026.r3.12:20',
    build: '20261223-1220',
    cacheName: 'xpaceos-player-blob-20261007-r4',
  });
})();
