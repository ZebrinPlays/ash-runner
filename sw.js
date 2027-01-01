// Keeps a copy of the game so it opens instantly and plays with no signal.
const V='ash-v34',n=V.slice(5);
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','fonts/patrick-hand-sc-latin-400-normal.woff2','fonts/saira-stencil-one-latin-400-normal.woff2',...['three.min','world','audio','samples','car','fx','rigs','rides','weather','cockpit','cabin','map','quests','life','danger','patrol','finds','craft','hits','chase','storm','lesson','town','notes','missions','light','game'].map(f=>'js/'+f+'.js?v='+n)];
// recordings: saved too, but a missing one never stops the game itself from being saved
const SOUNDS='boom1 boom2 boom3 boxer_high boxer_idle boxer_low boxer_mid click clink1 clink2 coins crash1 crash2 crash3 diesel_idle diesel_rev dry flame foe1 foe2 four_idle four_off_high four_off_mid four_on_high four_on_mid glass gravel gun1 gun2 gun3 hit1 hit2 hit3 honk horn ignite launch ping1 ping2 rain_car rain_roof ratchet ricochet rocket_loop semi_idle semi_rev six_high six_idle six_low slam squeal squelch thunder1 thunder2 thunder3 thunk1 thunk2 tools v8_high v8_idle v8_low v8_mid wind wiper'.split(' ').map(f=>'sounds/'+f+'.mp3');
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)}))).then(()=>Promise.all(SOUNDS.map(f=>fetch(f).then(r=>r.ok&&c.put(f,r)).catch(()=>{}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ash-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  // the page itself: newest first, the saved copy if the network is gone or slow
  if(e.request.mode==='navigate'){e.respondWith(new Promise(ok=>{let done=false;const saved=()=>caches.open(V).then(c=>c.match('./')).then(r=>{if(r&&!done){done=true;ok(r)}});const t=setTimeout(saved,3500);
    fetch(u.href,{cache:'no-cache'}).then(r=>{clearTimeout(t);if(!done){done=true;ok(r)}}).catch(()=>{clearTimeout(t);caches.open(V).then(c=>c.match('./')).then(r=>{if(!done){done=true;ok(r||Response.error())}})})}));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
