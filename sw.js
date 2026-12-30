const C="zikir-duragi-v38",Q="zd-kuran-v1",W="zd-kelime-v1";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-180.png","./q/index.json","./q/dua.json","./q/hadis.json","./q/esma.json","./q/gunhadis.json","./q/hafs.ttf","./p/index.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==Q&&k!==W).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||/firebasedatabase\.app$/.test(new URL(e.request.url).hostname))return;
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request).then(async r=>{let t="";try{t=await r.clone().text()}catch(x){}if(r.ok&&t.includes('id="pQ"')){const c=r.clone();caches.open(C).then(x=>x.put("./index.html",c));return r}const old=await caches.match("./index.html");return old||r}).catch(()=>caches.match("./index.html")));
    return;
  }
  if(u.origin===location.origin&&/\/(q\/\d{3}|p\/\d{2})\.json$/.test(u.pathname)){
    e.respondWith(caches.open(Q).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
    return;
  }
  if(u.hostname==="api.quran.com"){
    e.respondWith(caches.open(W).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
    return;
  }
  if(/\.(mp3)$/.test(u.pathname))return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    if(r&&(r.ok||r.type==="opaque")&&(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}
    return r;
  }).catch(()=>hit)));
});
