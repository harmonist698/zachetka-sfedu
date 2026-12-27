// The build writes the content version and the complete allowlist, including every diagram.
const scope = new URL('./', self.location);
const cachePrefix = 'sfedu-exams-2027:' + scope.pathname + ':';
const cacheName = cachePrefix + 'de1b07ea1a8d3cc8';
const files = ["figures/01-ppf.png", "figures/02-market.png", "figures/03-consumer.png", "figures/04-competition.png", "figures/05-market-structures.png", "figures/06-production-costs.png", "figures/07-exam-engel.png", "figures/conflict_process.png", "figures/conflict_styles.png", "figures/culture.png", "figures/feedback.png", "figures/goals.png", "figures/integration.png", "figures/lifecycle.png", "figures/metrics.png", "figures/porter.png", "figures/seven_s.png", "figures/structures.png", "figures/structures2.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest"].map(path => new URL(path, scope).href);
const allowed = new Set(files);
const home = new URL('index.html',scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // A login screen, an HTML fallback or a partial upload should never replace a good build.
    const saveAsset = async href => {
      const response = await fetch(href, {cache:'reload',credentials:'same-origin'});
      if (!response.ok || response.type==='opaque' || new URL(response.url).origin!==scope.origin) throw Error('Not available');
      const mime=(response.headers.get('Content-Type')||'').toLowerCase();
      if(href===home && !(await response.clone().text()).includes('name="sfedu-release" content="de1b07ea1a8d3cc8"')) throw Error('Stale document');
      if(href.endsWith('.png')&&!mime.startsWith('image/png')) throw Error('Invalid image');
      if(href.endsWith('webmanifest')&&!(await response.clone().json()).start_url) throw Error('Invalid manifest');
      await cache.put(href,response);
    };
    for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(saveAsset));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old=(await caches.keys()).filter(k=>k.startsWith(cachePrefix)&&k!==cacheName);
    await Promise.all(old.map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==scope.origin)return;
  url.search='';url.hash='';
  const href=url.href===scope.href?home:url.href;
  // Do not handle authentication callbacks, unrelated host resources or external links.
  if(!allowed.has(href))return;
  event.respondWith((async()=>{
    try{
      const cached=await caches.match(href,{cacheName,ignoreVary:true});
      if(cached)return cached;
    }catch{}
    return fetch(event.request);
  })());
});
self.addEventListener('message', event => {
  if(event.data!=='sfedu-status'||!event.ports?.[0])return;
  event.waitUntil((async()=>{
    const entries=await (await caches.open(cacheName)).keys();
    const urls=new Set(entries.map(r=>r.url));
    event.ports[0].postMessage({version:'de1b07ea1a8d3cc8',ready:files.every(f=>urls.has(f)),count:urls.size});
  })());
});
