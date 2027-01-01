const root=self.registration.scope, prefix='eg-reader-shell-',cacheName=prefix+'1';
const shell=['./','manifest.webmanifest','book192.png','book512.png'].map(f=>new URL(f,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(shell.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.href.startsWith(root)&&r.mode==='navigate'&&(u.pathname===new URL(root).pathname||u.pathname===new URL('index.html',root).pathname)){
  e.respondWith((async()=>{
   const c=await caches.open(cacheName);
   try{
    const res=await fetch(r,{cache:'no-cache',signal:AbortSignal.timeout(3000)});
    if(res.ok&&!res.redirected&&res.headers.get('content-type')?.includes('text/html')){
     await c.put(root,res.clone()).catch(()=>{});return res
    }
   }catch{}
   return await c.match(root)||fetch(r)
  })());
 }else if(shell.includes(u.href)){
  e.respondWith(caches.open(cacheName).then(async c=>await c.match(r)||fetch(r)))
 }
});
