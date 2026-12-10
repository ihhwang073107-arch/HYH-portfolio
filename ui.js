/* 화면 공통 도구: 모달, 폼 빌더, 파일 첨부, 토스트, 차트 */
(function(){
const {esc,putFile,fileURL,getFile,delFile}=Store;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

function toast(msg,ms=2400){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),ms)}

/* 모달 */
let onClose=null;
function openModal(html,{wide=false,close}={}){const m=$('#modal');$('#mbody').innerHTML=html;m.querySelector('.mbox').classList.toggle('wide',wide);m.hidden=false;onClose=close||null;document.body.style.overflow='hidden';setTimeout(()=>{const f=m.querySelector('input:not([type=file]):not([type=checkbox]),textarea');if(f&&!('ontouchstart' in window))f.focus()},30)}
function closeModal(){const m=$('#modal');m.hidden=true;$('#mbody').innerHTML='';document.body.style.overflow='';const c=onClose;onClose=null;if(c)c()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
document.addEventListener('mousedown',e=>{if(e.target.id==='modal')closeModal()});
function head(title,sub=''){return `<div class="mhead"><div><h2>${esc(title)}</h2>${sub?`<p class="mut sm" style="margin-top:6px">${sub}</p>`:''}</div><button class="btn ghost sm" data-close aria-label="닫기">닫기</button></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeModal()});

/* 확인 대화상자 (브라우저 confirm 대신) */
function ask(msg,okLabel='확인',danger=false){return new Promise(res=>{const prev=$('#mbody').innerHTML,wasOpen=!$('#modal').hidden;const box=document.createElement('div');box.className='modal';box.innerHTML=`<div class="mbox" style="width:min(420px,100%)"><p style="font-size:16px">${esc(msg)}</p><div class="mfoot"><span></span><div class="row"><button class="btn" data-a="0">취소</button><button class="btn ${danger?'danger':'pri'}" data-a="1">${esc(okLabel)}</button></div></div></div>`;box.style.zIndex=150;document.body.appendChild(box);box.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b||e.target===box){box.remove();res(!!(b&&b.dataset.a==='1'))}})})}

/* ---------- 폼 빌더 ---------- */
const FS={};// 폼 내부 상태(멀티 선택·파일)
function field(f,v){
  const id='ff_'+f.k,full=f.full?' full':'';const lab=`<span>${esc(f.label)}${f.help?` <span class="dim">· ${esc(f.help)}</span>`:''}</span>`;
  v=v??(f.def??'');
  switch(f.t){
    case 'textarea':return `<label class="f${full}">${lab}<textarea id="${id}" placeholder="${esc(f.ph||'')}" ${f.rows?`style="min-height:${f.rows*24}px"`:''}>${esc(v)}</textarea></label>`;
    case 'select':return `<label class="f${full}">${lab}<select id="${id}">${(f.opts||[]).map(o=>{const[val,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(val)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select></label>`;
    case 'multi':FS[f.k]=Array.isArray(v)?v.slice():[];return `<div class="f${full}" style="display:grid;gap:6px;font-size:13px;color:var(--mut)">${lab}<div class="chips" data-multi="${f.k}">${(f.opts||[]).map(o=>`<button type="button" class="chip ${FS[f.k].includes(o)?'on':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}${f.add?`<input class="addopt" data-for="${f.k}" placeholder="+ 직접 추가" style="width:120px;padding:4px 10px;font-size:13px;border-radius:99px">`:''}</div></div>`;
    case 'toggle':return `<div class="f${full}" style="align-self:end"><label class="switch"><input type="checkbox" id="${id}" ${v?'checked':''}> ${esc(f.label)}</label></div>`;
    case 'stars':FS[f.k]=+v||0;return `<div class="f${full}" style="display:grid;gap:6px;font-size:13px;color:var(--mut)">${lab}<div class="stars" data-stars="${f.k}">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}" class="${i<=FS[f.k]?'on':''}" aria-label="${i}점">★</button>`).join('')}</div></div>`;
    case 'files':case 'file':FS[f.k]=f.t==='file'?(v?[v]:[]):(Array.isArray(v)?v.slice():[]);return `<div class="f${full}" style="display:grid;gap:8px;font-size:13px;color:var(--mut)">${lab}<div class="filelist" data-files="${f.k}"></div><div class="drop" data-drop="${f.k}" data-single="${f.t==='file'?1:0}" data-accept="${esc(f.accept||'')}">파일을 끌어다 놓거나 눌러서 선택</div></div>`;
    case 'html':return `<div class="f${full}">${f.html}</div>`;
    default:return `<label class="f${full}">${lab}<input id="${id}" type="${f.t||'text'}" value="${esc(v)}" placeholder="${esc(f.ph||'')}" ${f.t==='number'?'inputmode="numeric"':''}></label>`;
  }
}
function form(fields,vals={}){return `<div class="form">${fields.map(f=>field(f,vals[f.k])).join('')}</div>`}
function collect(fields){const o={};for(const f of fields){if(f.t==='html')continue;if(f.t==='multi')o[f.k]=FS[f.k].slice();else if(f.t==='stars')o[f.k]=FS[f.k];else if(f.t==='files')o[f.k]=FS[f.k].slice();else if(f.t==='file')o[f.k]=FS[f.k][0]||'';else if(f.t==='toggle')o[f.k]=$('#ff_'+f.k).checked;else if(f.t==='number'){const x=$('#ff_'+f.k).value;o[f.k]=x===''?'':+x}else o[f.k]=$('#ff_'+f.k).value.trim()}return o}
async function renderFiles(k){const box=document.querySelector(`[data-files="${k}"]`);if(!box)return;const out=[];for(const id of FS[k]){const f=await getFile(id);if(!f)continue;const u=await fileURL(id);const img=/^image\//.test(f.type);out.push(`<div class="fthumb" style="${img?`background-image:url('${u}')`:''}">${img?'':esc(f.name.slice(0,28))}<a href="${u}" target="_blank" rel="noopener" aria-label="${esc(f.name)} 열기"></a><button type="button" data-rmf="${k}" data-id="${id}" aria-label="삭제">×</button></div>`)}box.innerHTML=out.join('')}
function wireForm(root=document){
  $$('[data-files]',root).forEach(b=>renderFiles(b.dataset.files));
}
document.addEventListener('click',async e=>{
  const c=e.target.closest('[data-multi] .chip');if(c){const k=c.parentElement.dataset.multi;const v=c.dataset.v;const a=FS[k];const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);c.classList.toggle('on');return}
  const s=e.target.closest('[data-stars] button');if(s){const k=s.parentElement.dataset.stars;FS[k]=+s.dataset.s===FS[k]?0:+s.dataset.s;[...s.parentElement.children].forEach((b,i)=>b.classList.toggle('on',i<FS[k]));return}
  const rm=e.target.closest('[data-rmf]');if(rm){const k=rm.dataset.rmf;FS[k]=FS[k].filter(x=>x!==rm.dataset.id);renderFiles(k);return}
  const d=e.target.closest('[data-drop]');if(d){pick(d.dataset.accept,d.dataset.single!=='1').then(fs=>addFiles(d,fs))}
});
document.addEventListener('keydown',e=>{const a=e.target.closest&&e.target.closest('.addopt');if(a&&e.key==='Enter'){e.preventDefault();const v=a.value.trim();if(!v)return;const k=a.dataset.for;if(!FS[k].includes(v))FS[k].push(v);const b=document.createElement('button');b.type='button';b.className='chip on';b.dataset.v=v;b.textContent=v;a.before(b);a.value=''}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.remove('over');addFiles(d,[...e.dataTransfer.files])}});
async function addFiles(d,files){const k=d.dataset.drop;if(!files.length)return;if(d.dataset.single==='1'){FS[k]=[await putFile(files[0])]}else for(const f of files)FS[k].push(await putFile(f));renderFiles(k);d.dispatchEvent(new CustomEvent('filesadded',{bubbles:true,detail:{k,files}}))}
function pick(accept='',multiple=false){return new Promise(res=>{const i=$('#hiddenFile');i.value='';i.accept=accept||'';i.multiple=multiple;i.onchange=()=>res([...i.files]);i.click()})}

/* AI 버튼 래퍼 */
async function withAI(btn,fn){const old=btn.textContent;btn.disabled=true;btn.textContent='AI 작업 중…';try{return await fn()}catch(e){toast(e.message||'AI 오류');console.error(e)}finally{btn.disabled=false;btn.textContent=old}}

/* 파일 내려받기 */
async function download(blob,name){if(window.claude&&claude.use){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:blob});return}}catch(e){toast('저장이 취소됐어요');return}}dlA(blob,name)}
function dlA(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}

/* 차트 */
const charts={};
/* 필요할 때만 외부 도구 불러오기 (첫 화면을 가볍게) */
const _ld={};function loadScript(src){return _ld[src]=_ld[src]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete _ld[src];no(new Error('불러오기 실패'))};document.head.appendChild(s)})}
const CHART_SRC='https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',XLSX_SRC='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
function chart(id,cfg){if(!window.Chart){loadScript(CHART_SRC).then(()=>chart(id,cfg)).catch(()=>{const el=document.getElementById(id);if(el)el.parentElement.innerHTML='<p class="mut sm">차트를 불러오지 못했어요(인터넷 연결 확인).</p>'});return}if(charts[id])charts[id].destroy();const el=document.getElementById(id);if(!el)return;
  const cs=getComputedStyle(document.documentElement);const mut=cs.getPropertyValue('--mut').trim(),line=cs.getPropertyValue('--line').trim();
  Chart.defaults.color=mut;Chart.defaults.font.family=cs.getPropertyValue('--sans').trim();Chart.defaults.borderColor=line;
  cfg.options=Object.assign({responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{boxWidth:10,boxHeight:10,usePointStyle:true}},tooltip:{backgroundColor:'#24222a',borderColor:'#3a3742',borderWidth:1,padding:10}},scales:cfg.type==='doughnut'?undefined:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:line},ticks:{callback:v=>Store.fmtN(v)}}}},cfg.options||{});
  charts[id]=new Chart(el,cfg)}
const PAL=['#121212','#6f6c66','#a9a59d','#36578f','#a3303d','#1d6b47','#8a5d08'];
const PLAT_C={'인스타그램':'#121212','틱톡':'#7d7a74','유튜브':'#a3303d','기타':'#b5b2ab'};
const TAG_C={'뷰티계정':'#121212','홍보대사':'#36578f','서포터즈':'#6b4f86','과제':'#8a5d08','지원':'#1d6b47','협찬':'#a3303d','개인':'#9b978f','자격증':'#5a6b3c'};

/* 사진에서 대표 색 추출 */
async function accentFrom(blob){try{const u=URL.createObjectURL(blob);const img=new Image();img.src=u;await img.decode();const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(img,0,0,48,48);const d=x.getImageData(0,0,48,48).data;let best=null,bs=-1;const buckets={};
  for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);const l=(mx+mn)/510,s=mx===mn?0:(mx-mn)/(255-Math.abs(mx+mn-255));if(l<.18||l>.9||s<.18)continue;let h=0;if(mx===r)h=((g-b)/(mx-mn))%6;else if(mx===g)h=(b-r)/(mx-mn)+2;else h=(r-g)/(mx-mn)+4;h=Math.round(h*60+360)%360;const key=Math.round(h/15);buckets[key]=(buckets[key]||0)+s}
  for(const k in buckets)if(buckets[k]>bs){bs=buckets[k];best=+k*15}URL.revokeObjectURL(u);if(best===null)return '';return `hsl(${best} 62% 76%)`}catch(e){return ''}}
function applyAccent(a){return;const r=document.documentElement.style;if(!a){r.removeProperty('--ac');r.removeProperty('--ac2');r.removeProperty('--acbg');return}const m=a.match(/hsl\((\d+)/);const h=m?m[1]:0;r.setProperty('--ac',`hsl(${h} 62% 74%)`);r.setProperty('--ac2',`hsl(${h} 70% 86%)`);r.setProperty('--acbg',`hsl(${h} 60% 70% / .13)`)}

/* 카드뉴스 슬라이더 / 영상 플레이어 */
function slider(urls,auto){if(!urls.length)return '';return `<div class="slwrap" data-slider${auto?' data-auto':''}><div class="slider" tabindex="0">${urls.map((u,i)=>`<div><img src="${esc(u)}" alt="${i+1}번째 장" loading="lazy"></div>`).join('')}</div>${urls.length>1?`<button class="nav p" aria-label="이전">‹</button><button class="nav n" aria-label="다음">›</button><span class="cnt">1 / ${urls.length}</span>`:''}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-slider] .nav');if(!b)return;const s=b.parentElement.querySelector('.slider');s.scrollBy({left:(b.classList.contains('n')?1:-1)*s.clientWidth,behavior:'smooth'})});
document.addEventListener('scroll',e=>{const s=e.target;if(!s.classList||!s.classList.contains('slider'))return;const c=s.parentElement.querySelector('.cnt');if(c)c.textContent=(Math.round(s.scrollLeft/s.clientWidth)+1)+' / '+s.children.length},true);
document.addEventListener('keydown',e=>{const s=e.target.closest&&e.target.closest('.slider');if(!s)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();s.scrollBy({left:(e.key==='ArrowRight'?1:-1)*s.clientWidth,behavior:'smooth'})}});
/* 썸네일이 없을 때: 인스타·틱톡 게시물을 작게 띄워서 썸네일처럼 보여 줌
   잘리지 않게 게시물 사진 비율(4:5 카드뉴스 · 1:1 · 9:16 릴스)에 맞춰 통째로 들어가게 줄임 */
const RATIO={'4:5':1.25,'3:4':4/3,'1:1':1,'9:16':16/9};
/* 게시물 사진 비율: 카드뉴스 기본 4:5 → 카드(4:5)와 같아서 잘림 없이 딱 맞음 */
function ratioOf(kind,r){return RATIO[r]||(/릴스|숏폼|쇼츠/.test(kind||'')?16/9:/카드뉴스/.test(kind||'')?4/3:1.25)}
function liveThumb(url,kind,ratio){const em=Store.embedOf(url);if(!em||(em.kind!=='instagram'&&em.kind!=='tiktok'))return '';
  return `<div class="lt" data-lk="${em.kind}" data-r="${ratioOf(kind,ratio)}" aria-hidden="true"><iframe src="${esc(em.src)}" loading="lazy" scrolling="no" tabindex="-1" title=""></iframe></div>`}
const _ltRO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>fitOne(e.target))):null;
function fitOne(box){const f=box.querySelector('iframe');if(!f)return;const bw=box.clientWidth,bh=box.clientHeight;if(!bw||!bh)return;
  if(box.dataset.lk==='tiktok'){const W=340,k=Math.max(bw/W,bh/600);f.style.width=W+'px';f.style.height='760px';f.style.transform=`translate(${(bw-W*k)/2}px,0) scale(${k})`;return}
  /* 인스타: 위쪽 계정 줄은 잘라내고, 사진이 카드를 빈틈없이 덮게(cover) 키움 */
  const W=400,HEAD=54,r=+box.dataset.r||1.25;
  /* 릴스: 임베드 안에선 4:5 칸 가운데에 9:16 영상이 서 있음 → 영상 부분만 잘라 꽉 채움 (아래 좋아요·댓글 줄은 안 보이게) */
  const mh=r>1.5?W*1.25:W*r,vw=r>1.5?mh*9/16:W;const k=Math.max(bw/vw,bh/mh);
  const left=(bw-W*k)/2,top=(bh-mh*k)/2-HEAD*k;
  f.style.width=W+'px';f.style.height=Math.ceil(HEAD+W*1.8+300)+'px';f.style.transform=`translate(${left}px,${top}px) scale(${k})`}
function fitLive(root){(root||document).querySelectorAll('.lt:not([data-fit])').forEach(b=>{b.dataset.fit='1';fitOne(b);_ltRO&&_ltRO.observe(b)})}

/* 카드 썸네일: 사진이 여러 장이면 마우스를 올리면(휴대폰은 화면에 보이면) 천천히 넘어감 */
function thumbBox(urls,url,kind,ratio,label){urls=(urls||[]).filter(Boolean);
  if(urls.length>1)return `<div class="ss" data-ss><div class="ss-in">${urls.slice(0,10).map(u=>`<div style="background-image:url('${esc(u)}')"></div>`).join('')}</div><div class="ss-dots">${urls.slice(0,10).map((_,i)=>`<i${i?'':' class="on"'}></i>`).join('')}</div></div>`;
  if(urls.length===1)return `<div class="ss one" style="background-image:url('${esc(urls[0])}')"></div>`;
  return liveThumb(url,kind,ratio)||`<span class="th-lab">${esc(label||'')}</span>`}
const SS=new WeakMap();
function ssGo(el,i){const n=el.querySelectorAll('.ss-in>div').length;i=((i%n)+n)%n;el.querySelector('.ss-in').style.transform=`translateX(${-i*100}%)`;el.querySelectorAll('.ss-dots i').forEach((d,j)=>d.classList.toggle('on',j===i));SS.set(el,Object.assign(SS.get(el)||{},{i}))}
function ssPlay(el){const st=SS.get(el)||{i:0};if(st.t)return;ssGo(el,(st.i||0)+1);st.t=setInterval(()=>ssGo(el,(SS.get(el).i||0)+1),1600);SS.set(el,Object.assign(SS.get(el)||{},{t:st.t}))}
function ssStop(el,reset){const st=SS.get(el);if(st&&st.t){clearInterval(st.t);st.t=0}if(reset)ssGo(el,0)}
const touchOnly=window.matchMedia&&matchMedia('(hover: none)').matches;
document.addEventListener('mouseover',e=>{const h=e.target.closest&&e.target.closest('.th');if(!h)return;const el=h.querySelector('[data-ss]');if(el)ssPlay(el)});
document.addEventListener('mouseout',e=>{const h=e.target.closest&&e.target.closest('.th');if(!h||h.contains(e.relatedTarget))return;const el=h.querySelector('[data-ss]');if(el)ssStop(el,true)});
const _ssIO=window.IntersectionObserver&&touchOnly?new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting&&x.intersectionRatio>.6?ssPlay(x.target):ssStop(x.target)),{threshold:[0,.6,1]}):null;

/* 상세 화면 슬라이드: 저절로 천천히 넘어가고, 손대면 멈춤 */
function autoSlides(root){(root||document).querySelectorAll('[data-slider][data-auto]:not([data-on])').forEach(w=>{w.dataset.on='1';const s=w.querySelector('.slider');if(!s||s.children.length<2)return;
  let t=setInterval(()=>{if(!document.body.contains(s)){clearInterval(t);return}const end=s.scrollLeft+s.clientWidth>=s.scrollWidth-4;s.scrollTo({left:end?0:s.scrollLeft+s.clientWidth,behavior:'smooth'})},2600);
  const stop=()=>{clearInterval(t)};['pointerdown','wheel','keydown','touchstart'].forEach(ev=>s.addEventListener(ev,stop,{once:true,passive:true}));w.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',stop,{once:true}))})}
function wireNew(){fitLive();autoSlides();if(_ssIO)document.querySelectorAll('[data-ss]:not([data-io])').forEach(el=>{el.dataset.io='1';_ssIO.observe(el)})}
/* 화면에 새 카드가 그려질 때마다 자동으로 맞춤 */
if(window.MutationObserver){let _q=0;new MutationObserver(()=>{if(_q)return;_q=requestAnimationFrame(()=>{_q=0;wireNew()})}).observe(document.documentElement,{childList:true,subtree:true})}
/* 게시물 링크 임베드 우선, 없으면 올린 사진 — 둘 다 있으면 버튼으로 바꿔 보기 */
function media(url,imgs,videoURL){imgs=imgs||[];
  if(videoURL)return player(url,videoURL)+(imgs.length?slider(imgs):'');
  const em=Store.embedOf(url);
  if(em&&imgs.length)return `<div class="mx"><div class="row" style="gap:6px;margin-bottom:8px"><button type="button" class="btn sm on" data-mview="e">게시물</button><button type="button" class="btn sm ghost" data-mview="p">사진 ${imgs.length}장</button></div><div class="mx-e">${player(url)}</div><div class="mx-p" hidden>${slider(imgs,true)}</div></div>`;
  if(em)return player(url);
  if(imgs.length)return slider(imgs,true);
  return '';
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mview]');if(!b)return;const w=b.closest('.mx');const pic=b.dataset.mview==='p';
  w.querySelector('.mx-e').hidden=pic;w.querySelector('.mx-p').hidden=!pic;w.querySelectorAll('[data-mview]').forEach(x=>{x.classList.toggle('on',x===b);x.classList.toggle('ghost',x!==b)});
  if(pic){const f=w.querySelector('.mx-e iframe');if(f){const s=f.src;f.src='about:blank';f.dataset.src=s}}else{const f=w.querySelector('.mx-e iframe');if(f&&f.dataset.src){f.src=f.dataset.src}}},true);
function player(url,videoURL){if(videoURL)return `<video src="${esc(videoURL)}" controls playsinline style="width:100%;max-height:70vh;border-radius:10px;background:#000"></video>`;const em=Store.embedOf(url);if(em)return `<div class="embed ${em.v?'v':'h'}"><iframe src="${esc(em.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" title="영상"></iframe></div><p class="sm dim" style="margin-top:6px">재생이 안 되면 <a href="${esc(url)}" target="_blank" rel="noopener">원본에서 보기</a></p>`;if(url&&/^https:\/\//.test(url))return `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">링크 열기</a>`;return ''}

const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let rvObs=null;
function reveal(sel,root=document){if(!('IntersectionObserver' in window)){return}rvObs=rvObs||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rvObs.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  const groups=new Map();$$(sel,root).forEach(el=>{if(el.classList.contains('rv'))return;const p=el.parentElement;const i=groups.get(p)||0;groups.set(p,i+1);el.style.transitionDelay=Math.min(i,8)*60+'ms';el.classList.add('rv');rvObs.observe(el)})}
function countUp(root=document,sel='.kpi .v, .nums b'){if(RM)return;$$(sel,root).forEach(el=>{const t=el.textContent.trim();const m=t.match(/^([\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;const end=parseFloat(m[1].replace(/,/g,''));if(!end)return;const dec=(m[1].split('.')[1]||'').length;const comma=m[1].includes(',');const suf=m[2];const st=performance.now(),D=1100;
  const fmt=v=>{let s=v.toFixed(dec);if(comma)s=Number(s).toLocaleString('ko-KR',{minimumFractionDigits:dec,maximumFractionDigits:dec});return s+suf};
  const step=now=>{const k=Math.min(1,(now-st)/D);const e=1-Math.pow(1-k,3);el.textContent=fmt(end*e);if(k<1)requestAnimationFrame(step);else el.textContent=t};el.textContent=fmt(0);requestAnimationFrame(step)})}
function tagC(t){if(TAG_C[t])return TAG_C[t];const i=Store.EVENT_TAGS.indexOf(t);return PAL[(i<0?0:i)%PAL.length]}
window.UI={media,liveThumb,fitLive,thumbBox,ratioOf,loadScript,XLSX_SRC,RM,tagC,reveal,countUp,$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,renderFiles,FS,pick,withAI,download,chart,charts,PAL,PLAT_C,TAG_C,accentFrom,applyAccent,slider,player};
})();
