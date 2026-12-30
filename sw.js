const CACHE='dsl-v1';
const BASIS=['./','./index.html','./offline.html','./manifest.webmanifest','./media/logo.png','./media/icon-192.png','./media/icon-512.png','./media/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASIS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return; // video's en meting altijd live
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{const kopie=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',kopie));return r;}).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./offline.html'))));
    return;
  }
  if(/\.(?:png|jpg|jpeg|svg|webmanifest|pdf)$/i.test(url.pathname)){
    e.respondWith(caches.match(req).then(hit=>{
      const live=fetch(req).then(r=>{if(r.ok){const kopie=r.clone();caches.open(CACHE).then(c=>c.put(req,kopie));}return r;}).catch(()=>hit);
      return hit||live;
    }));
  }
});
