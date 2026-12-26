const SHELL='zanistarast-video-only-20261226-v1';
const CORE=['./','./index.html','./video-app.js','./video-app.css','./video-catalog.js','./video-data.js','./series-registry.js','./series-registry-data.js','./review-playback.js','./review-playback.css'];
self.addEventListener('install',event=>event.waitUntil(caches.open(SHELL).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin||event.request.headers.has('range')||url.pathname.endsWith('.mp4'))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok&&['style','script','document'].includes(event.request.destination)){const copy=response.clone();caches.open(SHELL).then(cache=>cache.put(event.request,copy));}return response;}).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
