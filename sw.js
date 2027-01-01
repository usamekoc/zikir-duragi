const C="zikir-duragi-v90",Q="zd-kuran-v2",W="zd-kelime-v1",D="zd-dinle-v1",N="zd-nz-v1";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-180.png","./q/index.json","./q/dua.json","./q/hadis.json","./q/esma.json","./q/gunhadis.json","./q/soru.json","./q/kardes.json","./q/hafs.ttf","./p/index.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==Q&&k!==W&&k!==D&&k!==N).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||/firebasedatabase\.app$/.test(new URL(e.request.url).hostname))return;
  if(e.request.mode==="navigate"&&/\/gizlilik\.html$/.test(u.pathname)){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();if(r.ok)caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));return}
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request.url,{cache:"no-cache",credentials:"same-origin"}).then(async r=>{let t="";try{t=await r.clone().text()}catch(x){}if(r.ok&&t.includes('id="pQ"')){const c=r.clone();caches.open(C).then(x=>x.put("./index.html",c));return r}const old=await caches.match("./index.html");return old||r}).catch(()=>caches.match("./index.html")));
    return;
  }
  if(u.origin===location.origin&&/\/([qef]\/\d{3}|p\/\d{2})\.json$/.test(u.pathname)){
    e.respondWith(caches.open(Q).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
    return;
  }
  if(u.hostname==="api.quran.com"){
    /* Quran Foundation şartı: içerik en çok 1 hafta saklanır */
    e.respondWith(caches.open(W).then(async c=>{const hit=await c.match(e.request);if(hit){const t=+hit.headers.get("x-zd-at");if(t&&Date.now()-t<6048e5)return hit;await c.delete(e.request)}const r=await fetch(e.request);if(r.ok){const H=new Headers(r.headers);H.set("x-zd-at",Date.now());H.delete("content-encoding");H.delete("content-length");c.put(e.request,new Response(await r.clone().arrayBuffer(),{status:200,headers:H}))}return r}));
    return;
  }
  if(u.origin===location.origin&&/\/d\/ort[^/]*$/.test(u.pathname)){e.respondWith(caches.open(D).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  if(u.origin===location.origin&&/\/nz\/[^/]+\.(webp|mp4)$/.test(u.pathname)&&!e.request.headers.get("range")){e.respondWith(caches.open(N).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r}))));return}
  if(/\.onnx$/.test(u.pathname))return;
  if(/\.(mp3)$/.test(u.pathname))return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    if(r&&(r.ok||r.type==="opaque")&&(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}
    return r;
  }).catch(()=>hit)));
});
