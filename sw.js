/* Offline app shell. Network-first keeps course updates from being hidden by old cache. */
const CACHE="sa-study-shell-v9-books";
const ROOT=new URL("./",self.location.href);
const SHELL=["./","index.html","style.css?v=8","manifest.json","sw.js","js/app.js?v=9","js/model.js?v=8","js/format.js?v=8","js/sync.js?v=8","js/firebase-config.js","data/lectures.js","data/flashcards.js","data/questions.js","data/materials.js","data/algorithms.js?v=9","data/aa-books.js","data/aa-math.js","assets/icon.svg","assets/icon-180.png","assets/icon-192.png","assets/icon-512.png","README.md"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new URL(path,ROOT).href))).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("sa-study-shell-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=="GET"||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname)||url.pathname.endsWith(".pdf"))return;
  if(!["navigate","same-origin","cors","no-cors"].includes(req.mode))return;
  const shellURLs=new Set(SHELL.map(path=>new URL(path,ROOT).pathname));
  if(req.mode!=="navigate"&&!shellURLs.has(url.pathname))return;
  event.respondWith(fetch(req,{cache:"no-cache"}).then(response=>{
    if(response.ok)caches.open(CACHE).then(cache=>cache.put(req,response.clone())).catch(()=>{});
    return response;
  }).catch(async()=>{
    const cached=await caches.match(req);
    if(cached)return cached;
    if(req.mode==="navigate")return (await caches.match(new URL("index.html",ROOT).href))||Response.error();
    return Response.error();
  }));
});
