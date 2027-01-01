const C='app-v1',F=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('app-')&&k!==C)await caches.delete(k);await clients.claim()})()));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  // fotos que llegan con «Compartir» desde Lightroom o la galería
  if(e.request.method==='POST'&&u.pathname.endsWith('/recibir')){
    e.respondWith((async()=>{
      const d=await e.request.formData(),c=await caches.open('recibidas');let i=0;
      for(const f of d.getAll('fotos'))await c.put('foto-'+Date.now()+'-'+i++,new Response(f,{headers:{'content-type':f.type,'x-nombre':encodeURIComponent(f.name)}}));
      return Response.redirect('./?recibidas',303);
    })());return;
  }
  if(e.request.method!=='GET')return;
  // primero la red, para recibir cambios; sin conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.search){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
