/* Service worker del Catálogo Digital: permite usar el buscador sin internet.
   Datos y página: primero la red, y si no hay internet la última copia guardada.
   Imágenes: primero la copia guardada (se actualiza en segundo plano). */
const CACHE='catalogo-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const img=/\/imagenes\//.test(u.pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const red=fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x}).catch(()=>null);
    if(img&&hit){e.waitUntil(red);return hit}
    return (await red)||hit||new Response('Sin conexión',{status:503});
  }));
});
