// Opens instantly from the cache, then quietly fetches the newest version for next time.
const V='mc-v3';
const SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.includes('/api/')||/script\.google|googleusercontent|api\.github/.test(u.hostname))return; // live data: never cached
  if(r.mode==='navigate'){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match('./');const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put('./',res.clone());return res;}).catch(()=>null);
      if(hit){e.waitUntil(net);return hit;}return (await net)||new Response('offline',{status:503});}));return;}
  if(u.origin!==location.origin&&!/cdn\.jsdelivr\.net$/.test(u.hostname))return;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})));});
