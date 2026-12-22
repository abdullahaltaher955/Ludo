// Network first, saved copy when offline
self.addEventListener("fetch",e=>{
  if(e.request.method!="GET"||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open("ludo").then(async c=>{
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}
    catch(err){return (await c.match(e.request,{ignoreSearch:true}))||Response.error()}
  }));
});
