/* Edit 154: cache-first (152). Before, fetch was network-first for everything,
   so every repeat visit re-downloaded ~640KB (gzip) of HTML+JS and the
   cache only helped offline. Now versioned static files and the shell
   come from cache instantly; version.txt always hits network (the page's
   update check), and a navigation carrying ?v=<build> (the update flow)
   goes network-first and refreshes the cached shell. */
const C='onyx-v177',F=['./','index.html','data.js?v=177','code-data.js?v=177','extra-data.js?v=177','physics-bank.js?v=177','big-update.js?v=177','gen-questions.js?v=177','is-questions.js?v=177','is-week2-questions.js?v=177','edits-29.js?v=177','manifest.webmanifest','icon.svg?v=177'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 if(u.pathname.endsWith('version.txt'))return;
 const isNav=e.request.mode==='navigate';
 const wantsFresh=isNav&&u.searchParams.has('v');
 if(wantsFresh){
  e.respondWith(fetch(e.request).then(r=>{let c=r.clone();
   caches.open(C).then(x=>x.put('index.html',c));return r})
   .catch(()=>caches.match('index.html')));
  return}
 e.respondWith(caches.match(e.request,{ignoreSearch:isNav}).then(hit=>{
  if(hit)return hit;
  return fetch(e.request).then(r=>{if(r.ok){let c=r.clone();
   caches.open(C).then(x=>x.put(e.request,c))}return r})
   .catch(()=>isNav?caches.match('index.html'):Response.error())}))});
