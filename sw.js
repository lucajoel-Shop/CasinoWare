/* Offline-Modus: immer erst das Netz, sonst die gespeicherte Kopie */
const CACHE='casinoware-v3';
const DATEIEN=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','qr.html','404.html','datenschutz.html','agb.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('casinoware-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(a=>{
    if(a.ok){const kopie=a.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,kopie)))}
    return a;
  }).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?caches.match('index.html'):Response.error())));
});
