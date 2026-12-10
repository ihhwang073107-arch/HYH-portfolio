/* 앱 설치용 서비스 워커
   - 항상 서버에서 최신 파일을 먼저 받고(옛날 화면이 남지 않게), 인터넷이 없을 때만 저장본을 씀
   - 발행 데이터(data/)와 GitHub·AI 요청은 건드리지 않음 */
const V='archive-v32';
const FILES=['admin.html','index.html','common.css','admin.css','portfolio.css','store.js','sync.js','pptx.js','music.js','cutout.js','ui.js','views1.js','views2.js','views3.js','views4.js','admin.js','portfolio.js','lock.js','admin.webmanifest','NanumSquareNeo-Rg.woff','NanumSquareNeo-Bd.woff','NanumSquareNeo-Eb.woff','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
