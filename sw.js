// Keeps a copy of the game on the device so the installed app opens fast, and opens at all with no signal.
// The page itself is always asked for fresh first, so updates arrive by themselves. Nothing here needs editing when the game changes.
const C='bellhollow-app',F='bellhollow-fonts',BASE=new URL('./',self.location).href;
async function store(r){const c=await caches.open(C),t=await r.clone().text(),want=[...t.matchAll(/(?:src|href)="((?!https?:|\/\/|data:)[\w./-]+(?:\?v=\d+)?)"/g)].map(m=>new URL(m[1],BASE).href),have=(await c.keys()).map(k=>k.url);
 await Promise.all([...new Set(want)].filter(u=>!have.includes(u)).map(async u=>{const x=await fetch(u);if(!x.ok)throw Error(u);await c.put(u,x)}));await c.put(BASE,r.clone());for(const u of have)if(u!==BASE&&!want.includes(u))await c.delete(u)}
const page=()=>fetch(BASE,{cache:'no-cache'});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(page().then(r=>r.ok&&store(r)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open(F).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}));
 if(!q.url.startsWith(BASE)||u.searchParams.has('check'))return;
 if(q.mode==='navigate'){if(u.pathname!==new URL(BASE).pathname&&!u.pathname.endsWith('/index.html'))return;
  return e.respondWith((async()=>{const old=await(await caches.open(C)).match(BASE);const net=page().then(r=>{if(!r.ok)throw 0;e.waitUntil(store(r.clone()).catch(()=>{}));return r});if(!old)return net;try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,3500))])}catch{net.catch(()=>{});return old}})())}
 e.respondWith(caches.open(C).then(async c=>await c.match(q)||fetch(q)))});
