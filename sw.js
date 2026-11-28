const CACHE="amwan-finance-v1";
const APP="/amwan-finance/";
const CORE=[APP,APP+"index.html",APP+"manifest.json",APP+"icon-192.png",APP+"icon-512.png"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{const req=event.request; if(req.method!=="GET") return; const url=new URL(req.url); if(req.mode==="navigate"){event.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(APP+"index.html",copy));return res;}).catch(()=>caches.match(APP+"index.html")));return;} if(url.origin===location.origin){event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return res;})));return;} if(url.hostname==="www.gstatic.com"){event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return res;})));}});
// Background Sync is browser-dependent. This handler only signals queued sync events;
// the app must queue actual writes before this can synchronize them.
self.addEventListener("sync",event=>{if(event.tag==="amwan-finance-sync"){event.waitUntil(Promise.resolve());}});
