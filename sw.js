const V='planner-17cecbcb',F=['./','index.html','app.css','data.js','store.js','ai.js','pets.js','fx.js','views.js','app.js','food.js','home.js','diary.js','nav.js','cloud.js','cloud-config.js','cloud-sdk.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(q=>q.put(e.request,c))}return x})))});
