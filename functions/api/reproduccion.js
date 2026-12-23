import {readSession, siteForHost} from '../_perimetro.js';
import {fetchPlaybackSnapshot} from '../_playback-state.mjs';

const headers = {'Cache-Control':'private, no-store', 'Vary':'Cookie', 'X-Content-Type-Options':'nosniff', 'X-Robots-Tag':'noindex, nofollow'};
const reply = (value, status = 200) => Response.json(value, {status, headers});

// Device selection lives in the shared server inventory. No client-supplied
// screen, URL, host or telemetry target is forwarded to the source.
export async function onRequest({request, env}, fetcher = fetch) {
  const url = new URL(request.url), site = siteForHost(url.hostname);
  if (site?.id !== 'admira-store') return reply({ok:false, error:'host'}, 421);
  const session = await readSession(request, env, site, fetcher);
  if (!session) return reply({ok:false, error:'login_required'}, 401);
  if (request.method !== 'GET') return Response.json({ok:false, error:'method_not_allowed'}, {status:405, headers:{...headers, Allow:'GET'}});
  if ([...url.searchParams].length) return reply({ok:false, error:'parameters_not_allowed'}, 400);
  try {
    const snapshot = await fetchPlaybackSnapshot(fetcher);
    // Keep an explicit response projection; upstream operational metadata never
    // reaches the browser even if a future source adds properties.
    return reply({ok:true, refreshedAt:snapshot.refreshedAt, devices:snapshot.devices.map(({id,label,state,alert,lastSeen,updatedAt}) => ({id,label,state,alert,lastSeen,updatedAt})), summary:{total:snapshot.summary.total, playing:snapshot.summary.playing, alerts:snapshot.summary.alerts}});
  } catch {
    return reply({ok:false, error:'playback_temporarily_unavailable'}, 503);
  }
}
