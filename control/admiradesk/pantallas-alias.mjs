// Philips07 de la sala Terminator: un aparato, dos IDs (p7-mupi en flota/Xtore,
// terminator-philips en AdmiraDesk). Debe coincidir con functions/_screen-aliases.js de admira-tv.
export const PHILIPS07_CANONICAL = 'p7-mupi';
export const PHILIPS07_ALIASES = Object.freeze(['p7-mupi', 'terminator-philips']);

export function pantallasEquivalentes(id) {
  const screen = String(id || '').trim().toLowerCase();
  if (PHILIPS07_ALIASES.includes(screen)) return [...PHILIPS07_ALIASES];
  return screen ? [screen] : [];
}
