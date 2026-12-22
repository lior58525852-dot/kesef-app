// Opens instantly from the cache; fetches the newest version in the background and tells the page when one is ready.
const V='mc-v9';
const SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.includes('/api/')||/script\.google|googleusercontent|api\.github/.test(u.hostname))return; // live data: never cached
  const scopeP=new URL('./',self.location).pathname;if(r.mode==='navigate'&&!(u.pathname===scopeP||u.pathname===scopeP+'index.html'))return; // other pages (privacy.html…) straight from the network
  if(r.mode==='navigate'){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match('./'),prev=hit?hit.clone():null; // cloned now: once the page starts reading hit it can no longer be copied
      const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(async res=>{if(!res.ok)return res;const txt=await res.clone().text();const old=prev?await prev.text():null;
        await c.put('./',new Response(txt,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
        if(old!==null&&old!==txt){const cl=await self.clients.matchAll({type:'window'});cl.forEach(x=>x.postMessage('update-ready'));}return res;}).catch(()=>null);
      if(hit){e.waitUntil(net);return hit;}return (await net)||new Response('offline',{status:503});}));return;}
  if(u.searchParams.has('v'))return; // version check: always live
  if(u.origin!==location.origin&&!/cdn\.jsdelivr\.net$/.test(u.hostname))return;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})));});
