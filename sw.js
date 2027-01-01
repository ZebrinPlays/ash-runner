// Keeps a copy of the game so it opens instantly and plays with no signal.
const V='ash-v26',n=V.slice(5);
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','fonts/patrick-hand-sc-latin-400-normal.woff2','fonts/saira-stencil-one-latin-400-normal.woff2',...['three.min','world','audio','car','fx','weather','cockpit','cabin','map','quests','life','danger','lesson','notes','missions','game'].map(f=>'js/'+f+'.js?v='+n)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ash-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  // the page itself: newest first, the saved copy if the network is gone or slow
  if(e.request.mode==='navigate'){e.respondWith(new Promise(ok=>{let done=false;const saved=()=>caches.open(V).then(c=>c.match('./')).then(r=>{if(r&&!done){done=true;ok(r)}});const t=setTimeout(saved,3500);
    fetch(u.href,{cache:'no-cache'}).then(r=>{clearTimeout(t);if(!done){done=true;ok(r)}}).catch(()=>{clearTimeout(t);caches.open(V).then(c=>c.match('./')).then(r=>{if(!done){done=true;ok(r||Response.error())}})})}));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
