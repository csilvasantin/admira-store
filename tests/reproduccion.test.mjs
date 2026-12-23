import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/reproduccion.js';
import {perimetro} from '../functions/_perimetro.js';
import {PlaybackMonitor, validSnapshot, attachPlaybackLifecycle} from '../reproduccion/monitor.mjs';
import {projectPlayback,PLAYBACK_DEVICES,PLAYBACK_TTL_MS} from '../functions/_playback-state.mjs';

const env = {PERIMETRO_SIGNING_KEY:'test-playback-signing-key', ADMIRA_AGENT_LOGIN_TOKEN:'test-playback-agent-token-with-thirty-two-characters', WHITELIST_SITE_TOKEN:'test-whitelist'};
const snapshot = () => ({ok:true,refreshedAt:Date.now(),devices:[{id:'d01',label:{es:'Pantalla',en:'Display'},state:'playing',alert:false,lastSeen:Date.now(),updatedAt:Date.now()}],summary:{total:1,playing:1,alerts:0}});
async function agentCookie(host='www.admira.store') {
  const response = await perimetro({request:new Request(`https://${host}/auth/agente`,{method:'POST',headers:{Authorization:'Bearer '+env.ADMIRA_AGENT_LOGIN_TOKEN,Accept:'application/json'}}),env,next:async()=>new Response('unused')},async()=>Response.json({ok:true}));
  assert.equal(response.status,200);
  return response.headers.get('set-cookie').split(';')[0];
}
const api = (path='',cookie='',method='GET',host='www.admira.store') => ({request:new Request(`https://${host}/api/reproduccion${path}`,{method,headers:{Cookie:cookie,Accept:'application/json'}}),env});

test('playback API requires its own live site session before reading any signal',async()=>{
  let calls=0;
  for(const cookie of ['', 'forged', await agentCookie('www.xpaceos.com')]) {
    const response=await onRequest(api('',cookie),async()=>{calls++;throw Error('must not fetch');});
    assert.equal(response.status,401); assert.equal((await response.json()).error,'login_required');
  }
  assert.equal(calls,0);
  assert.equal((await onRequest(api('',await agentCookie(),'GET','www.xpaceos.com'))).status,421);
});

test('shared playing state requires measured progress, while pauses need no prior playback',()=>{
  const now=Date.now();
  for(const progressAt of [undefined,0,now-PLAYBACK_TTL_MS-1,now+1000]) {
    const signal={lastSeen:now,health:{status:'playing'},item:{playback:{state:'playing',observedAt:now,progressAt}}};
    assert.equal(projectPlayback(PLAYBACK_DEVICES[0],signal,null,now).state,'unknown');
  }
  const paused={lastSeen:now,health:{status:'paused'},item:{playback:{state:'paused',observedAt:now,progressAt:0}}};
  assert.equal(projectPlayback(PLAYBACK_DEVICES[0],paused,null,now).state,'paused');
});

test('valid agent sessions read a fixed inventory with a narrow private response and no target override',async()=>{
  const cookie=await agentCookie(),calls=[];
  const fetcher=async(url)=>{
    calls.push(url);
    if(new URL(url).pathname.endsWith('/screens'))return Response.json({screens:[]});
    return Response.json({ok:true,item:{privateMetadata:'never returned'},privateMetadata:'never returned'});
  };
  const response=await onRequest(api('',cookie),fetcher), data=await response.json();
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.equal(response.headers.get('access-control-allow-origin'),null);assert.equal(data.devices.length,4);
  assert.ok(validSnapshot(data));
  assert.deepEqual(Object.keys(data.devices[0]).sort(),['id','label','state','alert','lastSeen','updatedAt'].sort());
  assert.doesNotMatch(JSON.stringify(data),/privateMetadata|screen|machine|https?:|@/);
  assert.equal(calls.length,5);
  for(const path of ['?screen=arbitrary','?url=https://arbitrary.invalid','?device=d01','?lang=en'])assert.equal((await onRequest(api(path,cookie),fetcher)).status,400);
  assert.equal((await onRequest(api('',cookie,'POST'),fetcher)).status,405);assert.equal(calls.length,5);
});

test('HTML and every monitor asset are guarded on the server, including encoded routes',async()=>{
  const cookie=await agentCookie();
  for(const path of ['/reproduccion/','/reproduccion/index.html','/reproduccion/page.mjs','/reproduccion/monitor.mjs','/reproduccion/style.css','/reproduccion//page.mjs','/%72eproduccion/style.css']) {
    let served=0;const next=async()=>{served++;return new Response('asset',{headers:{'content-type':path.endsWith('.html')?'text/html':'text/javascript'}});};
    const request=new Request('https://www.admira.store'+path,{headers:{Accept:'*/*'}});
    const blocked=await perimetro({request,env,next});assert.equal(blocked.status,302);assert.equal(served,0);
    const allowed=await perimetro({request:new Request(request,{headers:{Cookie:cookie}}),env,next});assert.equal(allowed.status,200);assert.equal(served,1);
    assert.equal(allowed.headers.get('cache-control'),'private, no-store');
  }
  const ctx=api();ctx.next=()=>onRequest(ctx);
  const blocked=await perimetro(ctx);assert.equal(blocked.status,401);assert.equal((await blocked.json()).error,'login_required');
});

test('session expiry clears displayed data and stops polling; read failures discard old green state',async()=>{
  const states=[],responses=[Response.json(snapshot()),Response.json({ok:false},{status:503}),Response.json(snapshot()),Response.json({ok:false},{status:401})];
  let calls=0;const monitor=new PlaybackMonitor({fetcher:async(url,init)=>{calls++;assert.equal(url,'/api/reproduccion');assert.equal(init.credentials,'same-origin');return responses.shift();},onChange:value=>states.push(value)});
  await monitor.refresh();assert.equal(monitor.snapshot.summary.playing,1);
  await monitor.refresh();assert.equal(monitor.status,'unavailable');assert.equal(monitor.snapshot,null);
  await monitor.refresh();assert.equal(monitor.status,'ready');
  await monitor.refresh();assert.equal(monitor.status,'login_required');assert.equal(monitor.snapshot,null);
  await monitor.refresh();assert.equal(calls,4);assert.equal(states.at(-1).snapshot,null);monitor.dispose();
});

test('default browser fetch is called without the monitor as its Window receiver',async()=>{
  const previous=globalThis.fetch;let calls=0;
  globalThis.fetch=function(url){
    if(this!==undefined)throw new TypeError('Illegal invocation');
    calls++;assert.equal(url,'/api/reproduccion');return Promise.resolve(Response.json(snapshot()));
  };
  try{const monitor=new PlaybackMonitor();await monitor.refresh();assert.equal(calls,1);assert.equal(monitor.status,'ready');assert.equal(monitor.snapshot.devices.length,1);monitor.dispose();}
  finally{globalThis.fetch=previous;}
});

test('invalid or duplicate device state is rejected; late disposed responses cannot restore a snapshot',async()=>{
  const good=snapshot();assert.ok(validSnapshot(good));
  for(const broken of [{...good,devices:[{...good.devices[0],state:'green'}]},{...good,devices:[...good.devices,...good.devices],summary:{total:2,playing:2,alerts:0}},{...good,summary:{total:1,playing:0,alerts:0}}])assert.equal(validSnapshot(broken),false);
  let finish;const changes=[];const monitor=new PlaybackMonitor({fetcher:()=>new Promise(resolve=>{finish=resolve;}),onChange:value=>changes.push(value)});
  const request=monitor.refresh();monitor.dispose();finish(Response.json(good));await request;assert.equal(monitor.snapshot,null);assert.deepEqual(changes,[{status:'loading',snapshot:null}]);
});

test('back/forward cache clears previous playback and rechecks the server session on restore',async()=>{
  const changes=[],listeners=new Map();let timer=null,reloads=0;
  const monitor=new PlaybackMonitor({fetcher:async()=>Response.json(snapshot()),onChange:value=>changes.push(value)});
  await monitor.refresh();assert.equal(monitor.snapshot.summary.playing,1);
  attachPlaybackLifecycle(monitor,{document:{hidden:false},location:{reload(){reloads++;}},setInterval(fn,ms){timer=fn;assert.equal(ms,15000);return 17;},clearInterval(id){assert.equal(id,17);timer=null;},addEventListener(name,fn){listeners.set(name,fn);}});
  listeners.get('pageshow')({persisted:false});assert.equal(reloads,0);
  listeners.get('pagehide')();assert.equal(timer,null);assert.equal(monitor.snapshot,null);assert.deepEqual(changes.at(-1),{status:'loading',snapshot:null});
  listeners.get('pageshow')({persisted:true});assert.equal(reloads,1);
});

test('monitor has bilingual help and no expert panel or target controls',()=>{
  const html=readFileSync(new URL('../reproduccion/index.html',import.meta.url),'utf8'),js=readFileSync(new URL('../reproduccion/page.mjs',import.meta.url),'utf8');
  assert.match(html,/data-expert-hidden="true"/);assert.doesNotMatch(html,/telegramDock|pfExpert|<input|<select/);
  assert.match(html,/lang="es"/);assert.match(html,/lang="en"/);assert.match(js,/attachPlaybackLifecycle/);
  for(const path of ['admira-xp/help.html','help/index.html','help/cli/index.html','mcp/index.html'])assert.match(readFileSync(new URL('../'+path,import.meta.url),'utf8'),/id="device-playback-status"/);
  for(const path of ['mcp/manifest.json','mcp/funcionalidades.json'])assert.equal(JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8')).device_playback_status.api,'/api/reproduccion');
});
