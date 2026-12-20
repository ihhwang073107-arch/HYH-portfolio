/* 포트폴리오 사이트: data/portfolio.json(발행본) 또는 같은 브라우저의 관리 데이터(#preview)를 읽어 그림 */
(function(){
const St=Store,{esc,fmtN,fmtD}=St;
const {$,$$,openModal,head,slider,player,media,chart,PLAT_C}=UI;
let D=null,PREVIEW=false;const IMGS={};const R={};// 파일 주소 캐시
const src=async s=>{if(!s)return '';if(String(s).startsWith('f_')){return R[s]=R[s]||await St.fileURL(s)}return s};
const per=c=>c.end?fmtD(c.start)+' – '+fmtD(c.end):fmtD(c.start);
const yr=c=>(c.start||'').slice(0,4);

async function load(){
  PREVIEW=location.hash.startsWith('#preview');
  if(!PREVIEW){try{const r=await fetch('data/portfolio.json',{cache:'no-store'});if(r.ok){D=await r.json();return}}catch(e){}return}
  try{await St.load();if(St.S.profile){D=St.buildPortfolio(null);return}}catch(e){}
}
async function render(){
  await load();
  const pf=$('#pf');
  if(!D){pf.innerHTML='<section class="cover"><div class="cin"><h1>준비 중</h1><p class="mut">아직 발행된 포트폴리오가 없어요.</p></div></section>';return}
  const p=D.profile,sec=D.sections||{};const NM=Object.assign({award:'수상',excellent:'우수활동자',appoint:'발탁·임명'},D.names||{});
  document.title=(p.name||'')+' · Portfolio';$('#logo').textContent=p.name||'Portfolio';
  const photo=await src(p.cover||p.photo);
  {const ids=new Set();JSON.stringify(D).replace(/!\[[^\]]*\]\(([^)\s]+)\)/g,(m,x)=>{ids.add(x);return m});for(const x of ids)IMGS[x]=await src(x)}
  const W=D.works||[];for(const w of W){w._t=await src(w.thumb);w._imgs=[];for(const i of w.images||[])w._imgs.push(await src(i));w._v=await src(w.video);if(!w._t)w._t=w._imgs[0]||St.linkThumb(w.url)}
  for(const x of D.products||[])x._p=await src(x.photo);
  for(const c of D.collabs||[])c._logo=c.logo?await src(c.logo):'';
  const C=(D.careers||[]).slice();/* 관리 사이트에서 정한 순서 그대로 */
  const honors=[];C.forEach(c=>{const seen=new Set();(c.honors||[]).forEach(h=>{const key=(h.label||'').replace(/['"‘’“”\s]/g,'');if(seen.has(key))return;seen.add(key);if(h.kind===NM.award||h.kind===NM.excellent||h.kind===NM.appoint)honors.push({c,h})})});
  window.__HON=honors;window.__NM=NM;
  const SCH=D.school||[];const PJ=(D.projects||[]).map(x=>({...x,o:x.t==='c'?C.find(c=>c.id===x.id):SCH.find(y=>y.id===x.id)})).filter(x=>x.o);
  const show={projects:sec.projects!==false&&PJ.length,fame:sec.fame&&W.some(w=>w.metrics.views),works:sec.works&&W.length,data:(sec.formats&&(D.formats||[]).length)||(sec.growth&&(D.followers||[]).length),collabs:sec.collabs&&(D.collabs||[]).length,products:sec.products&&(D.products||[]).length,trends:sec.trends&&(D.trends||[]).length};
  Object.assign(show,{certs:sec.certs!==false&&(D.certs||[]).length,apps:sec.apps!==false&&(D.apps||[]).length,essays:sec.essays!==false&&(D.essays||[]).length,docs:sec.docs!==false&&(D.docs||[]).length,refs:sec.refs!==false&&(D.refs||[]).length,ideas:sec.ideas!==false&&(D.ideas||[]).length,events:sec.events!==false&&(D.events||[]).length});
  for(const c of D.careers||[]){if(c.cs&&c.cs.cover)c.cs._c=await src(c.cs.cover);c._logo=c.logo?await src(c.logo):'';c._ph=[];for(const f of c.photos||[])c._ph.push(await src(f));c._fg=[];for(const f of (c.cs&&c.cs.figs)||[])c._fg.push(Object.assign({},f,{u:await src(f.id)}))}
  for(const x of D.school||[]){x._c=x.cover?await src(x.cover):'';x._f=[];for(const f of x.files||[])x._f.push(await src(f))}for(const d of D.docs||[])d._f=await src(d.file);for(const c of D.certs||[])c._f=c.file?await src(c.file):'';for(const r of D.refs||[]){r._imgs=[];for(const x of r.images||[])r._imgs.push(await src(x))}for(const w of W){w._plans=[];for(const x of w.plans||[])w._plans.push(await src(x))}
  const NAVL={projects:'프로젝트',certs:'자격증',apps:'도전 기록',essays:'자기소개서',docs:'자료',refs:'레퍼런스',ideas:'아이디어',events:'진행 중',careers:'경력',honors:'수상',fame:'명예의 전당',works:'콘텐츠',data:'성과',collabs:'브랜드',products:'제품 분석',trends:'트렌드'};
  const navHTML=()=>order.filter(k=>show[k]).map(k=>`<a href="#${k}">${NAVL[k]}</a>`).join('')+'';
  const tot=D.totals&&D.totals.all||{views:0};
  const LY=Object.assign({x:0,y:0,scale:1,front:true,focus:25,btnAlign:'center',buttons:[{k:'intro',label:'자기소개',show:true},{k:'edu',label:'학력',show:true},{k:'contact',label:'연락하기',show:true},{k:'mediakit',label:'미디어킷',show:false}],order:['careers','certs','honors','fame','works','data','collabs','products','trends','apps','essays','docs','refs','ideas','events']},D.layout||{});
  const DROP=['resume','cases','honors','careers','fame','tools','school','data'];/* 성과 데이터 칸·미디어킷은 뺌 */
  const order=['projects',...LY.order.filter(k=>k!=='projects'&&!DROP.includes(k))].concat(['works','certs','collabs','products','trends','apps','essays','docs','refs','ideas','events'].filter(k=>!LY.order.includes(k)));
  if(order.includes('collabs')){order.splice(order.indexOf('collabs'),1);order.push('collabs')}/* 함께한 브랜드는 맨 밑 */
  $('#pnav').innerHTML=navHTML();
  {const ob=$('#devBtn');if(ob)ob.remove();if((D.devlogV||0)<(window.DEVLOG_V||0)&&window.DEVLOG0)D.devlog=window.DEVLOG0;/* 예전에 발행한 자료여도 새 글로 */
  if(D.devlog){const lg=$('#logo');let wr=lg.parentNode;if(!wr.classList.contains('lgw')){wr=document.createElement('div');wr.className='lgw';lg.parentNode.insertBefore(wr,lg);wr.appendChild(lg)}
    wr.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm devb" id="devBtn">${esc(D.devLabel||'이 사이트, 왜 만들었을까?')}</button>`);$('#devBtn').onclick=()=>openModal(`<div class="devlog">${mdLite(D.devlog)}</div>`,{wide:true})}}/* 왼쪽 위 이름 옆 */
  const blocks={
    projects:()=>projectsHTML(PJ,C,W),
    certs:()=>`<section class="band alt" id="certs"><div class="wrap"><h2>자격증</h2><p class="lead">취득한 자격과 어학 성적</p><div class="certs">${D.certs.map(c=>`<div class="cert"><span class="tag">${esc(c.kind)}</span><h3>${esc(c.name)}</h3>${c.grade?`<p class="gr">${esc(c.grade)}</p>`:''}<p class="sm mut">${[c.issuer,c.date?fmtD(c.date):'',c.expiry?fmtD(c.expiry)+'까지':''].filter(Boolean).map(esc).join(' · ')}</p>${c._f?`<a class="sm" href="${esc(c._f)}" target="_blank" rel="noopener">자격증 보기</a>`:''}</div>`).join('')}</div></div></section>`,
    apps:()=>`<section class="band" id="apps"><div class="wrap"><h2>도전 기록</h2><p class="lead">지원하고, 떨어지고, 다시 붙은 과정까지</p><div class="stack">${D.apps.map(a=>`<div class="card"><div class="row between"><div><b>${esc(a.org)}</b> <span class="mut">${esc(a.title)}</span></div><div class="row">${a.category?`<span class="tag">${esc(a.category)}</span>`:''}${a.result?`<span class="tag ${a.result==='합격'?'ok':a.result==='불합격'?'bad':''}">${esc(a.result)}</span>`:'<span class="tag warn">진행 중</span>'}</div></div><div class="row" style="gap:4px;margin-top:8px">${a.stages.map(s=>`<span class="tag ${s.st==='합격'?'ok':s.st==='불합격'?'bad':''}">${esc(s.name)}${s.st&&s.st!=='예정'?' · '+esc(s.st):''}</span>`).join('<span class="dim">›</span>')}</div>${a.regret?`<p class="sm" style="margin-top:8px">아쉬웠던 점: ${esc(a.regret)}</p>`:''}${a.next?`<p class="sm mut">다음엔: ${esc(a.next)}</p>`:''}</div>`).join('')}</div></div></section>`,
    essays:()=>`<section class="band alt" id="essays"><div class="wrap"><h2>자기소개서</h2><p class="lead">실제로 제출한 글</p><div class="stack">${D.essays.map(e=>`<details class="card"><summary style="cursor:pointer"><b>${esc(e.q)}</b><div class="sm mut" style="margin-top:4px">${esc(e.org)}${e.result?' · '+esc(e.result):''}</div></summary><p style="white-space:pre-wrap;margin-top:12px">${esc(e.a)}</p></details>`).join('')}</div></div></section>`,
    docs:()=>`<section class="band" id="docs"><div class="wrap"><h2>자료</h2><p class="lead">이력서와 포트폴리오 파일</p><div class="grid g3">${D.docs.map(d=>`<a class="card" href="${esc(d._f)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span class="tag">${esc(d.kind)}</span><h3 style="margin:8px 0 4px">${esc(d.name)}</h3><p class="sm mut">${esc(d.version)} ${d.date?'· '+fmtD(d.date):''} · 열기 →</p></a>`).join('')}</div></div></section>`,
    refs:()=>`<section class="band alt" id="refs"><div class="wrap"><h2>레퍼런스 보드</h2><p class="lead">눈여겨본 콘텐츠와 배운 점</p><div class="grid g3">${D.refs.map(r=>`<div class="card">${r._imgs[0]?`<img src="${esc(r._imgs[0])}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;margin-bottom:10px">`:''}<div class="row" style="gap:4px">${r.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div><h3 style="margin:8px 0 4px">${esc(r.title||'레퍼런스')}</h3>${r.hook?`<p class="sm">후킹: ${esc(r.hook)}</p>`:''}${r.takeaway?`<p class="sm mut">${esc(r.takeaway)}</p>`:''}${/^https:\/\//.test(r.url)?`<a class="sm" href="${esc(r.url)}" target="_blank" rel="noopener">원본 보기</a>`:''}</div>`).join('')}</div></div></section>`,
    ideas:()=>`<section class="band" id="ideas"><div class="wrap"><h2>아이디어 노트</h2><p class="lead">다음에 만들 콘텐츠</p><div class="grid g3">${D.ideas.map(i=>`<div class="card"><span class="tag">${esc(i.status)}</span><h3 style="margin:8px 0 4px">${esc(i.title)}</h3>${i.hook?`<p class="sm">“${esc(i.hook)}”</p>`:''}${i.outline.length?`<ol class="sm mut" style="padding-left:18px;margin:6px 0">${i.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>`:''}<div class="row" style="gap:4px">${i.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div></div>`).join('')}</div></div></section>`,
    events:()=>`<section class="band alt" id="events"><div class="wrap"><h2>진행 중</h2><p class="lead">지금 준비하고 있는 일</p><div class="stack">${D.events.map(e=>`<div class="row between" style="border-top:1px solid var(--line);padding:12px 0"><span><span class="tag">${esc(e.tag)}</span> <b style="margin-left:6px">${esc(e.title)}</b></span><span class="mut nowrap">${fmtD(e.date)}</span></div>`).join('')}</div></div></section>`,
    works:()=>works(W,C),
    data:()=>`<section class="band alt" id="data"><div class="wrap"><h2>성과 데이터</h2><p class="lead">형식을 바꿔가며 실험하고, 숫자로 확인합니다</p><div class="grid g2">
    ${sec.formats&&(D.formats||[]).length?`<div class="card"><h3>형식별 평균 조회수</h3><div class="fig" style="margin-top:12px"><canvas id="pFmt"></canvas></div></div>`:''}
    ${sec.growth&&(D.followers||[]).length?`<div class="card"><h3>계정 성장</h3><div class="fig" style="margin-top:12px"><canvas id="pFol"></canvas></div></div>`:''}
    ${D.totals&&Object.keys(D.totals.platforms||{}).length?`<div class="card"><h3>플랫폼별 누적</h3><div class="stack" style="margin-top:12px">${Object.entries(D.totals.platforms).map(([k,t])=>`<div><div class="row between"><span style="color:${PLAT_C[k]||'var(--ac)'}">${esc(k)}</span><span class="num">${fmtN(t.views)}회 · 좋아요 ${fmtN(t.likes)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${tot.views?t.views/tot.views*100:0}%;background:${PLAT_C[k]||'var(--ac)'}"></i></div></div>`).join('')}</div></div>`:''}
  </div></div></section>`,
    collabs:()=>{const B=D.collabs;const paid=B.filter(c=>c.paid).length;const chip=c=>`<button type="button" class="bchip${c.paid?' paid':''}" data-co="${esc(c.id||c.brand)}">${c._logo?`<img src="${esc(c._logo)}" alt="">`:''}${esc(c.brand.replace(/\s*\(.*\)/,''))}${c.paid?'<sup>유가</sup>':''}</button>`;const half=Math.ceil(B.length/2);const r1=B.slice(0,half),r2=B.slice(half);
      return `<section class="band brandband" id="collabs"><div class="wrap"><h2>함께한 브랜드</h2><p class="lead">${B.length}개 브랜드와 콘텐츠를 만들었어요${paid?` · 유가 협업 ${paid}건`:''}</p></div>
      <div class="marq" aria-label="협업 브랜드 목록">${[r1,r2.length?r2:r1].map((r,k)=>`<div class="mq-row${k?' rev':''}"><div class="mq-in">${r.map(chip).join('')}</div><div class="mq-in" aria-hidden="true">${r.map(chip).join('')}</div></div>`).join('')}</div>
      <div class="wrap"><div class="bcard" id="bcard" hidden></div></div></section>`},
    products:()=>products(D.products),
    trends:()=>`<section class="band" id="trends"><div class="wrap"><h2>트렌드 노트</h2><p class="lead">흐름을 먼저 읽고 콘텐츠로 옮깁니다</p><div class="grid g2">${D.trends.slice().sort((a,b)=>(b.month||'')<(a.month||'')?-1:1).map(t=>`<div class="card"><div class="row between"><h3 style="font-family:var(--serif);font-size:20px">${esc(t.keyword)}</h3><span class="sm dim">${esc((t.month||'').replace('-','.'))}</span></div>${t.interpretation?`<p style="margin-top:8px">${esc(t.interpretation)}</p>`:''}${t.application?`<p class="sm mut">→ ${esc(t.application)}</p>`:''}</div>`).join('')}</div></div></section>`
  };
  pf.innerHTML=`
  ${PREVIEW?'<div class="tag warn prevb">미리보기 · 공개 항목만 보여요</div>':''}
  <section class="cover" id="home">
    <p class="kick">${esc((p.nameEn||p.name||'').toLowerCase())} · beauty content portfolio</p>
    <p class="ko"><b>${esc(p.name)}</b>${p.tagline?' &nbsp;'+esc(p.tagline):''}</p>
    <div class="stage"><h1 class="word" aria-label="${esc(p.coverWord||'Portfolio.')}">${coverWord(p.coverWord||'Portfolio.')}</h1><span class="year">${new Date(D.generated).getFullYear()}</span>
      <figure class="subject${LY.front===false?' back':''}" id="subj"><div class="pos" style="translate:${+LY.x||0}vw ${+LY.y||0}vh;scale:${+LY.scale||1};--focus:${+LY.focus||25}%;--fade:${LY.fade!=null?+LY.fade:22}%">${photo?`<img src="${esc(photo)}" alt="${esc(p.name)}" id="subjImg" style="opacity:0">`:`<div class="arch"><span class="init">${esc((p.nameEn||p.name||'').slice(0,1))}</span></div>`}</div></figure>${(()=>{const nt=p.photoNote||p.intro||p.tagline||'';return nt?`<div class="pnote" id="pnote" hidden><button type="button" class="pn-x" aria-label="닫기">×</button><h3>${esc(p.photoTitle||('안녕하세요, '+(p.name||'')+'입니다'))}</h3><p>${esc(nt)}</p></div><span class="pn-hint" aria-hidden="true"><i></i>눌러서 소개 보기</span>`:''})()}</div>
    ${(()=>{const T=(D.tools||[]).filter(t=>t.name).map(t=>({n:t.name,p:t.pct!=null&&t.pct!==''?+t.pct:({3:90,2:70,1:40})[t.level]||70})).sort((a,b)=>b.p-a.p);return T.length?`<div class="tools-d" aria-label="사용하는 툴과 숙련도">${T.map(t=>`<figure class="td"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.915" class="td-bg"/><circle cx="18" cy="18" r="15.915" class="td-v" stroke-dasharray="${Math.max(0,Math.min(100,t.p))} 100"/></svg><b>${Math.round(t.p)}<small>%</small></b><figcaption>${esc(t.n)}</figcaption></figure>`).join('')}</div>`:''})()}
    ${(()=>{const hs=heroStats(p,C,W);return hs.length?`<div class="hl">${hs.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''})()}
    ${(()=>{const cw=(p.coverWords||'Plan. Shoot. Prove.').trim();const parts=(/\.\s/.test(cw)?cw.split(/(?<=\.)\s+/):cw.split(/\s*[·|/]\s*|\s+/)).filter(Boolean).slice(0,3);return `<div class="tri${/[가-힣]/.test(cw)?' ko':''}">${parts.map(w=>`<span>${esc(w)}</span>`).join('')}</div>`})()}
</section>
  <div class="nums">${[[D.stats.careers,'활동','all'],[D.stats.awards,'수상','award'],[D.stats.excellent,'우수활동자 선정','excellent']].filter(Boolean).map(([v,l,k])=>k?`<button type="button" class="num-b" data-full="${k}"><b>${v}</b><span>${l}</span><i class="num-go">전체 보기</i></button>`:`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  ${order.filter(k=>show[k]&&blocks[k]).map(k=>blocks[k]()).join('')}
  <footer class="foot closing">${p.closeKick?`<p class="cl-k">${esc(p.closeKick)}</p>`:''}<h2 class="cl-h">${esc(p.closeTitle||'감사합니다.')}</h2>${(p.closeText||p.tagline)?`<p class="cl-t">${esc(p.closeText||p.tagline)}</p>`:''}
    <div class="cl-a">${p.email?`<a class="btn pri" href="mailto:${esc(p.email)}">메일 보내기</a>`:''}<button class="btn" data-panel="contact">연락처 보기</button>${(p.sns||[]).filter(x=>/^https:\/\//.test(x.url||'')).slice(0,2).map(x=>`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.platform)}</a>`).join('')}</div>
    <p class="sm dim" id="copyL" style="margin-top:28px">${esc(((D.layout||{}).leads||{}).copy||`© ${new Date(D.generated).getFullYear()} ${p.name} · 이 사이트의 디자인, 코드, 콘텐츠는 무단 복제와 재사용을 금합니다`)}</p></footer>`;
  wire(W,C);
  /* 사진을 누르면 소개 글 */
  {const sj=document.getElementById('subj'),pn=document.getElementById('pnote');if(sj&&pn){const ht=document.querySelector('.pn-hint');if(ht)sj.appendChild(ht);/* 안내를 사진에 붙여서 같이 움직이게 */sj.classList.add('tapme');sj.setAttribute('role','button');sj.tabIndex=0;sj.setAttribute('aria-label','사진을 누르면 소개 글이 보여요');
    const tg=v=>{pn.hidden=!v;document.querySelector('.stage').classList.toggle('noted',v)};
    sj.onclick=e=>{tg(pn.hidden);if(e.detail)sj.blur()};sj.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tg(pn.hidden)}};
    pn.querySelector('.pn-x').onclick=e=>{e.stopPropagation();tg(false)};document.addEventListener('keydown',e=>{if(e.key==='Escape')tg(false)})}}
  /* 섹션 설명 문장: 관리 사이트 값이 있으면 그걸로, 미리보기에선 눌러서 바로 수정 */
  {const LD=(D.layout||{}).leads||{};$$('#pf .band').forEach(sec=>{const pl=sec.querySelector('.lead');if(!pl||!sec.id)return;if(LD[sec.id]!=null&&LD[sec.id]!=='')pl.textContent=LD[sec.id];
    if(!PREVIEW)return;pl.contentEditable='true';pl.spellcheck=false;pl.classList.add('ed-lead');pl.title='눌러서 바로 고칠 수 있어요 (미리보기에서만)';
    pl.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pl.blur()}};
    pl.onblur=()=>{const ly=St.S.settings.layout=St.S.settings.layout||{};ly.leads=ly.leads||{};ly.leads[sec.id]=pl.textContent.trim();St.save('settings');pl.classList.add('saved');setTimeout(()=>pl.classList.remove('saved'),1200)}})}
  /* 맨 아래 저작권 문구도 미리보기에서 바로 수정 (비우면 기본 문구로) */
  {const cp=$('#copyL');if(cp&&PREVIEW){const def=`© ${new Date(D.generated).getFullYear()} ${D.profile.name} · 이 사이트의 디자인, 코드, 콘텐츠는 무단 복제와 재사용을 금합니다`;
    cp.contentEditable='true';cp.spellcheck=false;cp.classList.add('ed-lead');cp.title='눌러서 바로 고칠 수 있어요 (비우면 기본 문구)';
    cp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();cp.blur()}};
    cp.onblur=()=>{const v=cp.textContent.trim();const ly=St.S.settings.layout=St.S.settings.layout||{};ly.leads=ly.leads||{};if(!v||v===def){delete ly.leads.copy;cp.textContent=def}else ly.leads.copy=v;St.save('settings');cp.classList.add('saved');setTimeout(()=>cp.classList.remove('saved'),1200)}}}
  covApply();if(PREVIEW)covEdit();
  if(PREVIEW)arrange(C,W);
  jelly();
  placeSubject();
  if(window.BGM&&D.music&&D.music.on!==false)BGM.init({vol:D.music.vol,file:D.music.file?await src(D.music.file):'',title:D.music.title});
  motion();
}
/* 첫 화면 강조 3개: 직접 적은 게 있으면 그것, 없으면 대표 수상 · 브랜드 협업 · 최고 조회수 */
function heroStats(p,C,W){if((p.heroStats||[]).length)return p.heroStats.slice(0,3);const o=[];
  const hon=[];C.forEach(c=>(c.honors||[]).forEach(h=>hon.push(h.label||'')));const top=hon.find(l=>/장관|대통령|총리/.test(l))||hon.find(l=>/대상/.test(l))||hon.find(l=>/최우수|금상/.test(l));
  if(top)o.push(top.replace(/^.*\((.+상)\).*$/,'$1'));else if(D.stats.awards)o.push(`수상 ${D.stats.awards}회`);
  if(D.stats.collabs)o.push(`브랜드 협업 ${D.stats.collabs}건`);
  const tv=(D.totals&&D.totals.all&&D.totals.all.views)||W.reduce((a,w)=>a+(w.metrics.views||0),0);if(tv>=10000)o.push(`누적 조회수 ${fmtN(tv)}`);else if(D.stats.excellent)o.push(`우수활동자 ${D.stats.excellent}회`);
  if(o.length<3)o.push(`활동 ${D.stats.careers}개`);return o.slice(0,3)}
function coverWord(w){return [...String(w)].map((ch,i)=>`<span class="ch${ch==='.'?' dot':''}" style="--i:${i}">${esc(ch)}</span>`).join('')}
/* 배경이 투명한 누끼 PNG면 글자 앞에 그대로 세우고, 일반 사진이면 아치 프레임에 담음 */
function placeSubject(){const im=document.getElementById('subjImg');if(!im){const f=document.getElementById('subj');if(f)f.classList.add('in');return}
  const go=()=>{let cut=false;try{const c=document.createElement('canvas');const w=c.width=64,h=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let t=0;for(const[px,py]of[[1,1],[w-2,1],[1,h-2],[w-2,h-2],[w>>1,1]])if(d[(py*w+px)*4+3]<30)t++;cut=t>=2}catch(e){}
    if(cut)im.className='cut';else{const a=document.createElement('div');a.className='arch';im.replaceWith(a);a.appendChild(im)}im.style.opacity=1;document.getElementById('subj').classList.add('in')};
  if(im.complete&&im.naturalWidth)go();else im.onload=go}
/* 표지 글씨 위치·크기: layout.cov = {키:{x,y,s}} — PC(701px~)에서만 적용, 폰은 기본 배치 */
const COV=[['photo','#subj','사진'],['kick','.cover .kick','카피 한 줄'],['ko','.cover .ko','이름'],['word','.cover .word','큰 제목'],['year','.cover .year','연도'],['tools','.cover .tools-d','툴 그래프'],['hl','.cover .hl','칩'],['tri','.cover .tri','세 단어']];
function covData(){return ((D.layout||{}).cov)||{}}
function covApply(){const V=covData(),wide=innerWidth>700;{const ps=document.querySelector('#subj .pos'),L=D.layout||{};if(ps){ps.style.translate=`${+L.x||0}vw ${+L.y||0}vh`;ps.style.scale=+L.scale||1}}COV.forEach(([k,sel])=>{if(k==='photo')return;const el=document.querySelector(sel);if(!el)return;const v=V[k]||{},x=wide?+v.x||0:0,y=wide?+v.y||0:0,sc=wide?+v.s||1:1;
  if(!el.dataset.cpos)el.dataset.cpos=getComputedStyle(el).position==='absolute'?'abs':'rel';
  if(el.dataset.cpos==='abs'){el.style.marginLeft=x?x+'px':'';el.style.marginTop=y?y+'px':''}else{el.style.position=x||y?'relative':'';el.style.left=x?x+'px':'';el.style.top=y?y+'px':''}
  el.style.zoom=sc!==1?sc:''})}
function covEdit(){const cv=document.querySelector('.cover');if(!cv)return;let on=false,cur=null;
  const save=()=>{const ly=St.S.settings.layout=St.S.settings.layout||{};['x','y','scale'].forEach(q=>{if(D.layout&&D.layout[q]!=null)ly[q]=D.layout[q]});ly.cov=JSON.parse(JSON.stringify(covData()));D.layout=Object.assign(D.layout||{},{cov:ly.cov});St.save('settings')};
  const V=()=>{D.layout=D.layout||{};return D.layout.cov=D.layout.cov||{}};const PH={};['x','y'].forEach(q=>Object.defineProperty(PH,q,{get:()=>+(D.layout||{})[q]||0,set:v=>{D.layout=D.layout||{};D.layout[q]=+(+v).toFixed(1)}}));Object.defineProperty(PH,'s',{get:()=>+(D.layout||{}).scale||1,set:v=>{D.layout=D.layout||{};D.layout.scale=v}});
  const ent=k=>k==='photo'?PH:(V()[k]=V()[k]||{x:0,y:0,s:1});const resetP=()=>{PH.x=0;PH.y=0;PH.s=1};
  const tg=document.createElement('button');tg.type='button';tg.className='btn sm cov-tg';tg.textContent='글씨 위치·크기 편집';document.body.appendChild(tg);
  const pn=document.createElement('div');pn.className='cov-pn';pn.hidden=true;document.body.appendChild(pn);
  const draw=()=>{const k=cur&&COV.find(c=>c[0]===cur);const e=cur?ent(cur):null;
    pn.innerHTML=`<span class="cov-n">${k?esc(k[2]):'글씨를 눌러서 고르세요'}</span>${k?`<button type="button" data-c="m" aria-label="작게">A−</button><b>${Math.round((+e.s||1)*100)}%</b><button type="button" data-c="p" aria-label="크게">A+</button><button type="button" data-c="r">원래대로</button>`:''}<button type="button" data-c="all" class="ghost">전체 초기화</button><button type="button" data-c="x" class="pri">끝내기</button><small>끌어서 옮기기 · 방향키 1px, Shift 10px · 가운데 근처에 오면 붙어요</small>`;
    COV.forEach(([kk,sel])=>{const el=document.querySelector(sel);if(el)el.classList.toggle('cov-sel',kk===cur)})};
  pn.onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;
    if(c==='x'){setOn(false);return}if(c==='all'){if(!confirmAll())return;D.layout.cov={};resetP();covApply();save();draw();return}
    const it=ent(cur);if(c==='m')it.s=Math.max(.4,+((+it.s||1)-.05).toFixed(2));if(c==='p')it.s=Math.min(2.5,+((+it.s||1)+.05).toFixed(2));if(c==='r'){if(cur==='photo')resetP();else delete V()[cur]}covApply();save();draw()};
  let armed=0;const confirmAll=()=>{if(Date.now()-armed<2500)return true;armed=Date.now();const b=pn.querySelector('[data-c=all]');if(b)b.textContent='한 번 더 누르면 초기화';return false};
  const setOn=v=>{on=v;document.documentElement.classList.toggle('coved',on);pn.hidden=!on;tg.textContent=on?'편집 중…':'글씨 위치·크기 편집';tg.classList.toggle('pri',on);if(!on){cur=null;COV.forEach(([,sel])=>{const el=document.querySelector(sel);if(el)el.classList.remove('cov-sel')})}else draw()};
  tg.onclick=()=>setOn(!on);
  COV.forEach(([k,sel])=>{const el=document.querySelector(sel);if(!el)return;el.classList.add('cov-t');el.dataset.covl=COV.find(c=>c[0]===k)[2];
    el.addEventListener('click',e=>{if(on){e.preventDefault();e.stopImmediatePropagation()}},true);
    el.addEventListener('pointerdown',e=>{if(!on)return;e.preventDefault();e.stopImmediatePropagation();cur=k;draw();if(innerWidth<=700)return;el.setPointerCapture(e.pointerId);
      const it=ent(k),isP=k==='photo',f=ZM()*(isP?1:(+it.s||1)),fx=isP?f*innerWidth/100:f,fy=isP?f*innerHeight/100:f,x0=e.clientX,y0=e.clientY,ix=+it.x||0,iy=+it.y||0;
      const mv=ev=>{let nx=ix+(ev.clientX-x0)/fx,ny=iy+(ev.clientY-y0)/fy;if(!isP){nx=Math.round(nx);ny=Math.round(ny)}
        if(!ev.altKey&&!isP){const r=el.getBoundingClientRect(),mid=(r.left+r.right)/2+(nx-(+it.x||0))*f,cx=innerWidth/2;if(Math.abs(mid-cx)<8){nx+=Math.round((cx-mid)/f)}cv.classList.toggle('cov-mid',Math.abs((r.left+r.right)/2+(nx-(+it.x||0))*f-cx)<1)}
        it.x=nx;it.y=ny;covApply()};
      const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);cv.classList.remove('cov-mid');save()};
      el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)},true)});
  addEventListener('keydown',e=>{if(!on||!cur||!/^Arrow/.test(e.key)||e.target.isContentEditable)return;e.preventDefault();const it=ent(cur),d=(e.shiftKey?10:1)/(cur==='photo'?innerWidth/100:1);
    if(e.key==='ArrowLeft')it.x=(+it.x||0)-d;if(e.key==='ArrowRight')it.x=(+it.x||0)+d;if(e.key==='ArrowUp')it.y=(+it.y||0)-d;if(e.key==='ArrowDown')it.y=(+it.y||0)+d;covApply();save()});
  addEventListener('resize',covApply)}
function motion(){
  UI.reveal('.band h2,.band .lead,.feat .card,.ci,.shelf .tr,.rk,.badge,.wk,.brands span,.prods .card,.band .grid>.card,.nums>div,.foot h2');
  const nums=document.querySelector('.nums');if(nums&&'IntersectionObserver' in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){UI.countUp(nums);o.disconnect()}});o.observe(nums)}
  if(UI.RM)return;const w=document.querySelector('.word'),sj=document.getElementById('subj'),yr=document.querySelector('.year');let tick=false;
  const td=document.querySelector('.tools-d'),hl=document.querySelector('.cover .hl'),tri=$$('.tri span');
  addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{const y=Math.min(scrollY,900);if(w)w.style.transform=`translateY(${y*.18}px)`;if(yr)yr.style.translate=`0 ${y*.28}px`;if(sj)sj.style.translate=`0 ${-y*.06}px`;document.documentElement.classList.toggle('scrolled',y>60);
    /* 아래 요소도 살짝씩 다른 속도로 */if(td)td.style.translate=`0 ${-y*.035}px`;if(tri.length===3&&innerWidth>700){tri[0].style.translate=`${-y*.03}px 0`;tri[2].style.translate=`${y*.03}px 0`}/* 세로로는 안 움직여서 아래 줄에 안 걸림 */tick=false})},{passive:true});
  /* 툴 원그래프: 보일 때 0에서 차오름 */
  if(td&&'IntersectionObserver' in window){$$('.td-v',td).forEach(c=>{c.dataset.v=c.getAttribute('stroke-dasharray');c.setAttribute('stroke-dasharray','0 100')});const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){$$('.td-v',td).forEach((c,i)=>setTimeout(()=>c.setAttribute('stroke-dasharray',c.dataset.v),i*90));o.disconnect()}},{threshold:.4});o.observe(td)}
}
function kpis(w,n){const m=w.metrics;return (w.mkeys||['views','likes','saves']).filter(k=>m[k]).slice(0,n).map(k=>`<div class="kp"><b>${fmtN(m[k])}</b><span>${esc(St.METRICS[k]||k)}</span></div>`).join('')}
/* 긴 글 꾸미기: "1. 제목" 줄은 번호 박스로 묶고, **굵게** *기울임* ==형광펜== - 목록 */
const AUTO_NUM=/(^|[^0-9A-Za-z가-힣.,#&·~\-])(\d[\d,.]*\s?(?:%|만|천|억|K|M|배|위|명|건)(?![A-Za-z0-9]|차|째|간|기|대|번))/g;
const AUTO_AW=/(최우수상|우수상|대상|장려상|금상|은상|동상|입상|우수\s?활동(?:자|팀)?\s?선정|최종 우수[^\s,.<]*\s?선정)/g;
function rinl(t,refs){return esc(t).replace(AUTO_NUM,'$1<mark class="an">$2</mark>').replace(AUTO_AW,'<b>$1</b>').replace(/\[(\d{1,2})\]/g,(m0,n)=>{const w=(refs||[])[+n-1];return w?`<button type="button" class="wref" data-w="${w.id}"><span class="n">${n}</span>${esc(w.title.length>22?w.title.slice(0,21)+'…':w.title)}</button>`:''}).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/(^|[^*])\*(?=\S)(.+?)\*(?!\*)/g,'$1<i>$2</i>')}
function rich(t,refs){t=String(t||'').replace(/\r/g,'');if(!t.trim())return '';const L=t.split('\n');let h='',st=null,ul=null,par=[],sub=false;
  const fp=()=>{if(par.length){h+=`<p>${par.join('<br>')}</p>`;par=[]}};const fu=()=>{if(ul){h+=`<ul>${ul.join('')}</ul>`;ul=null}};
  const flush=()=>{fp();fu();if(st!==null){h+='</div>';st=null}};
  L.forEach(raw=>{const l=raw.trim();const im=l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)(?:\{([^}]*)\})?$/);if(im){fp();fu();const u=IMGS[im[2]]||(/^(media\/|https:\/\/)/.test(im[2])?im[2]:'');const ia={w:100,a:'c'};String(im[3]||'').split(',').forEach(kv=>{const [k,v]=kv.split('=');if(k==='w'&&+v)ia.w=Math.max(15,Math.min(100,+v));if(k==='a'&&/^[lcr]$/.test(v))ia.a=v});if(u)h+=`<figure class="rx-img al-${ia.a}" style="--iw:${ia.w}%"><button type="button" data-rimg="${esc(u)}" data-cap="${esc(im[1])}" aria-label="사진 크게 보기"><img src="${esc(u)}" alt="${esc(im[1])}" loading="lazy"></button>${im[1]?`<figcaption>${esc(im[1])}</figcaption>`:''}</figure>`;sub=false;return}let m=l.match(/^(\d{1,2})[.)]\s+(.+)$/)||(l.match(/^##\s+(.+)$/)?[0,'',l.slice(3)]:null);
    if(m){flush();const [ti,su]=m[2].split(/\s*\|\s*/);h+=`<div class="rx-st"><h5>${m[1]?`<span class="n">${m[1]}</span>`:''}<b>${rinl(ti,refs)}</b>${su?`<em>${rinl(su,refs)}</em>`:''}</h5>`;st=1;sub=true;return}
    if(!l){fp();fu();sub=false;return}
    if(/^[-•·]\s+/.test(l)){fp();(ul=ul||[]).push(`<li>${rinl(l.replace(/^[-•·]\s+/,''),refs)}</li>`);sub=false;return}
    fu();if(sub&&st!==null&&l.length<=28&&!/[.!?다요함음됨임]$/.test(l)&&!par.length){h+=`<p class="rx-sub">${rinl(l,refs)}</p>`;sub=false;return}
    sub=false;par.push(rinl(l,refs))});
  flush();return `<div class="rx">${h}</div>`}
/* 플랫폼별 조회수 — 합산은 보조로만 */
const pShort=p=>({'인스타그램':'인스타','틱톡':'틱톡','유튜브':'유튜브','유튜브 쇼츠':'쇼츠'})[p]||p||'기타';
function platHTML(w){const K=[['views','조회'],['likes','좋아요'],['saves','저장'],['comments','댓글'],['completion','완주율']];
  return `<div class="plt">${w.plat.map(x=>`<div class="plt-r"><b class="plt-p">${esc(x.p)}</b>${K.filter(([k])=>x[k]).map(([k,l])=>`<span><b>${k==='completion'?x[k]+'%':fmtN(x[k])}</b>${l}</span>`).join('')}</div>`).join('')}</div><p class="sm dim" style="margin-top:6px">${w.plat.length}개 플랫폼 합산 조회 ${fmtN(w.plat.reduce((a,x)=>a+x.views,0))}</p>`}
function caseBody(w){const res=w.meaning||w.insight;return `<dl class="whr">
  ${w.goal?`<div><dt>What</dt><dd>${rich(w.goal)}</dd></div>`:''}
  ${w.how||w.tried?`<div><dt>How</dt><dd>${rich(w.how||w.tried)}</dd></div>`:''}
  <div><dt>Result</dt><dd>${(w.plat||[]).length>1?platHTML(w):`<div class="kps">${kpis(w,3)}</div>`}${res?`<p>${esc(res)}</p>`:''}</dd></div>
  ${w.next?`<div><dt>Next</dt><dd>${esc(w.next)}</dd></div>`:''}</dl>`}
/* ---------- 프로젝트: 관리 사이트에서 정한 순서 · 크기 · 로고 비침 ---------- */
const HON_OK=h=>{const NM=window.__NM||{};return h&&(h.kind===NM.award||h.kind===NM.excellent)};
/* 이 활동의 상 + 이 활동에 연결해 둔 상 (높은 상부터) */
function awardsOf(c,C,all){const own=(c.honors||[]).filter(HON_OK).map(h=>({l:h.label,c}));
  const kids=C.filter(x=>x.awardOf===c.id&&(all||x.awardShow!==false)).flatMap(x=>(x.honors||[]).filter(HON_OK).map(h=>({l:h.label,c:x})));
  /* 같은 이름(예: 대상)이어도 다른 대회에서 받은 상은 따로 셈. 같은 활동 안의 중복과, 연결된 상과 똑같이 적힌 본인 기록만 하나로 */
  const nk=l=>String(l||'').replace(/\s/g,'');const kidL=new Set(kids.map(x=>nk(x.l)));const seen=new Set();
  return [...own.filter(x=>!kidL.has(nk(x.l))),...kids].filter(x=>{const k=x.c.id+'|'+nk(x.l);if(!x.l||seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>honorRank(b.l)-honorRank(a.l))}
const shortAw=l=>String(l).replace(/\s*\(([^)]*상)\)/,' · $1');
function brandsOf(c){const B=D.collabs||[];const own=B.filter(b=>b.cid===c.id);return own.length||!c.acct?own:B.filter(b=>!b.cid)}
function projWorks(c,W){const ws=W.filter(w=>(c.works||[]).includes(w.id)&&!w.templateId);const pk=(c.cs&&c.cs.picks)||[];
  const picked=pk.map(id=>W.find(w=>w.id===id)).filter(Boolean);if(picked.length)return {all:ws.length?ws:picked,show:picked};
  const s=ws.slice().sort((a,b)=>(b.metrics.views||0)-(a.metrics.views||0));return {all:s,show:s}}
function ctbHTML(L,n){return L&&L.length?`<span class="ctbs" aria-label="기여도">${L.slice(0,n||8).map(z=>`<span class="cb"><span class="cb-k">${esc(z.k)}</span><span class="cb-b"><i style="width:${z.v}%"></i></span><b>${z.v}%</b></span>`).join('')}</span>`:''}
const EML={views:'조회수',likes:'좋아요',comments:'댓글',saves:'저장',shares:'공유',reposts:'리포스트'};
function emKpi(e){const ks=Object.keys(EML).filter(k=>e.m&&e.m[k]!=null);return ks.length?`<div class="kps">${ks.map(k=>`<div class="kp"><b>${fmtN(e.m[k])}</b><span>${EML[k]}</span></div>`).join('')}</div>`:''}
function emAr(e){return /릴스|숏폼|쇼츠|영상/.test(e.kind||'')?'9/16':'3/4'}
function embCards(c){return (c.embeds||[]).map(e=>`<button type="button" class="emc" data-emb="${esc(c.id+'|'+e.id)}"><div class="th" style="aspect-ratio:${emAr(e)}">${UI.thumbBox([],e.url,e.kind,emAr(e).replace('/',':'),e.kind||'')}<em class="emk">참여</em></div><span class="emc-b"><b>${esc(e.title||e.kind||'참여한 결과물')}</b>${e.m&&e.m.views?`<span class="emv"><b>${fmtN(e.m.views)}</b> 조회</span>`:''}${e.role?`<span class="sm mut">${esc(e.role)}</span>`:''}${ctbHTML(e.contribs,4)}</span></button>`).join('')}
function embModal(key){const [cid,eid]=String(key).split('|');const c=(D.careers||[]).find(x=>x.id===cid);const e=c&&(c.embeds||[]).find(x=>x.id===eid);if(!e)return;
  openModal(head(e.title||'참여한 결과물',`${esc(c.title)} · 참여`)+`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start"><div>${media(e.url,[],'')}<a class="btn sm" style="margin-top:10px" href="${esc(e.url)}" target="_blank" rel="noopener">원본 보기 ↗</a></div>
    <div class="stack"><span class="tag">직접 만든 게시물이 아니라 참여한 결과물이에요</span>${emKpi(e)}${e.insight?`<div><h4>인사이트</h4><p style="margin-top:6px;white-space:pre-wrap">${esc(e.insight)}</p></div>`:''}${e.role?`<div><h4>내가 한 일</h4><p style="margin-top:6px">${esc(e.role)}</p></div>`:''}${e.contribs.length?`<div class="ctbm"><h4>내 기여도</h4>${ctbHTML(e.contribs)}</div>`:''}</div></div>`,{wide:true})}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-emb]');if(b){ev.preventDefault();ev.stopPropagation();const k=b.dataset.emb;nav(()=>embModal(k))}},true);
/* 개발 과정: 간단한 마크다운 → HTML */
function mdLite(src){const inl=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');const L=String(src).split(/\r?\n/);let h='',i=0;
  while(i<L.length){const l=L[i];
    if(!l.trim()){i++;continue}
    let m;
    if((m=l.match(/^(#{1,3})\s+(.*)/))){const n=m[1].length;h+=`<h${n+1} class="dl-h${n}">${inl(m[2])}</h${n+1}>`;i++;continue}
    if(/^::/.test(l)){const it=l.split('::').map(x=>x.trim()).filter(Boolean).map(x=>x.split('|').map(y=>y.trim()));h+=`<div class="dl-stats">${it.map(([n,t])=>`<div><b>${inl(n||'')}</b><span>${inl(t||'')}</span></div>`).join('')}</div>`;i++;continue}
    if(/^=>/.test(l)){const st=l.replace(/^=>\s*/,'').split(/\s*(?:→|->)\s*/).filter(Boolean);h+=`<ol class="dl-flow">${st.map((x,k)=>`<li><i>${k+1}</i><span>${inl(x)}</span></li>`).join('')}</ol>`;i++;continue}
    if(/^>\s?/.test(l)){h+=`<p class="dl-q">${inl(l.replace(/^>\s?/,''))}</p>`;i++;continue}
    if(/^\|/.test(l)){const rows=[];while(i<L.length&&/^\|/.test(L[i])){const c=L[i].replace(/^\||\|\s*$/g,'').split('|').map(x=>x.trim());if(!c.every(x=>/^:?-{2,}:?$/.test(x)))rows.push(c);i++}
      h+=`<div class="dl-tw"><table class="dl-t">${rows.map((r,ri)=>`<tr>${r.map(x=>ri?`<td>${inl(x)}</td>`:`<th>${inl(x)}</th>`).join('')}</tr>`).join('')}</table></div>`;continue}
    if(/^\s*[-*]\s+/.test(l)){let s='';while(i<L.length&&/^\s*[-*]\s+/.test(L[i])){s+=`<li>${inl(L[i].replace(/^\s*[-*]\s+/,''))}</li>`;i++}h+=`<ul class="dl-l">${s}</ul>`;continue}
    if(/^\s*\d+[.)]\s+/.test(l)){let s='';while(i<L.length&&/^\s*\d+[.)]\s+/.test(L[i])){s+=`<li>${inl(L[i].replace(/^\s*\d+[.)]\s+/,''))}</li>`;i++}h+=`<ol class="dl-l">${s}</ol>`;continue}
    let p=[];while(i<L.length&&L[i].trim()&&!/^(#{1,3}\s|>|\||::|=>|\s*[-*]\s|\s*\d+[.)]\s)/.test(L[i])){p.push(inl(L[i]));i++}h+=`<p>${p.join('<br>')}</p>`}
  return h}
/* 미리보기에서 카드 순서 · 크기 · 색 · 로고를 바로 고침 (관리 사이트 데이터에 저장) */
function arrange(C,W){const sec=$('#projects');if(!sec)return;let on=false;
  const se=St.S.settings;const L=()=>se.pfProjects=se.pfProjects||[];
  const SZ={3:'큰',2:'중간',1:'작은'};
  const bar=document.createElement('div');bar.className='arr-bar';
  bar.innerHTML='<button type="button" class="btn sm" id="arrT">카드 배치 편집</button><span class="sp"></span><span class="sm mut" id="arrH">미리보기에서만 보여요</span>';
  $('#projects .lead').after(bar);
  const stSync=()=>$$('.arr-bar [data-st]',bar).forEach(b=>b.classList.toggle('pri',(b.dataset.st||'')===(pjStyle()||'')));stSync();
  $$('.arr-bar [data-st]',bar).forEach(b=>b.onclick=()=>{const ly=se.layout=se.layout||{};ly.pjStyle=b.dataset.st;D.layout=Object.assign(D.layout||{},{pjStyle:ly.pjStyle});save();stSync();draw()});
  const save=()=>{St.save('settings')};
  const resolve=()=>{const SCH=D.school||[];return L().map(x=>{const [t,id]=String(x.ref).split(':');const o=t==='c'?C.find(c=>c.id===id):SCH.find(y=>y.id===id);return o?{t,id,ref:x.ref,size:+x.size||2,w:+x.w||0,h:+x.h||0,logo:x.logo!==false,bo:x.bo!=null?+x.bo:null,dark:x.dark!=null?!!x.dark:(+x.size||2)===3,o}:null}).filter(Boolean)};
  const ent=ref=>L().find(x=>x.ref===ref);
  const draw=()=>{const P=resolve();const g=$('#projects .pj');g.outerHTML=`<div class="pj${on?' arr':''}${pjStyle()==='jelly'?' jelly':''}">${spans(P).map(x=>x.t==='s'?schoolCard(x):projCard(x,C,W)).join('')}</div>`;
    const cards=$$('#projects .pj > .pc');
    cards.forEach((el,i)=>{const x=P[i];el.dataset.ref=x.ref;
      if(!on)return;const JF=()=>!!$('#projects .pj.jelly.free');el.draggable=!JF();
      const t=document.createElement('div');t.className='arr-t';
      t.innerHTML=`<button type="button" class="ord" data-a="up" aria-label="순서 앞으로">←</button><button type="button" class="ord" data-a="down" aria-label="순서 뒤로">→</button><button type="button" class="lay" data-a="zf" title="다른 카드 위로 올려요">앞으로</button><button type="button" class="lay" data-a="zb" title="다른 카드 밑으로 내려요">뒤로</button>${[3,2,1].map(n=>`<button type="button" data-a="sz" data-v="${n}" class="${x.size===n?'on':''}">${SZ[n]}</button>`).join('')}<button type="button" data-a="dk" class="${x.dark?'on':''}">${x.dark?'검정':'밝게'}</button><button type="button" data-a="lg" class="${x.logo?'on':''}">로고 ${x.logo?'켬':'끔'}</button><button type="button" data-a="rm" class="x" aria-label="빼기">빼기</button>${el.classList.contains('has-bg')?`<label class="arr-op" title="카드 뒤 사진이 얼마나 보일지">사진 <input type="range" min="0" max="100" step="5" value="${x.bo!=null?x.bo:(x.dark?100:20)}" aria-label="사진 진하기"><b>${x.bo!=null?x.bo:(x.dark?100:20)}%</b></label>`:''}`;
      el.appendChild(t);
      {const rg=t.querySelector('.arr-op input');if(rg){const bgE=el.querySelector('.pc-bg'),lab=t.querySelector('.arr-op b');
        ['pointerdown','mousedown','click'].forEach(ev=>rg.addEventListener(ev,e=>e.stopPropagation()));
        rg.oninput=()=>{if(bgE)bgE.style.opacity=rg.value/100;lab.textContent=rg.value+'%'};
        rg.onchange=()=>{const it=ent(x.ref);if(it){it.bo=+rg.value;save()}}}}
      const rz=document.createElement('div');rz.className='arr-rz';rz.title='끌어서 크기 조절';rz.setAttribute('aria-hidden','true');el.appendChild(rz);
      /* 젤리 자유 배치: 카드를 끌어 아무 데나 놓고, 모서리로 가로·세로 자유롭게 */
      const freeze=()=>{const g=el.parentNode,W=g.clientWidth;$$('#projects .pj > .pc').forEach(c=>{const it=ent(c.dataset.ref);if(!it)return;it.fx=+(c.offsetLeft/W*100).toFixed(2);it.fy=c.offsetTop;it.fw=+(c.offsetWidth/W*100).toFixed(2);if(c.classList.contains('sized'))it.fh=c.offsetHeight;else delete it.fh})};
      el.addEventListener('pointerdown',e=>{if(!JF()||e.target.closest('.arr-t,.arr-rz'))return;e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('moving');
        const Z=ZM(),x0=e.clientX,y0=e.clientY,l0=el.offsetLeft,t0=el.offsetTop,W=el.parentNode.clientWidth;
        const mv=ev=>{let l=Math.max(0,Math.min(W-el.offsetWidth,l0+(ev.clientX-x0)/Z)),tp=Math.max(0,t0+(ev.clientY-y0)/Z),G=[];if(!ev.altKey){const k=snapMove(el,l,tp);l=k.l;tp=k.t;G=k.g}showG(el.parentNode,G);el.style.left=l/W*100+'%';el.style.top=tp+'px';freeH()};
        const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.classList.remove('moving');showG(el.parentNode,[]);freeze();save()};
        el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)});
      rz.addEventListener('pointerdown',e=>{if(!JF())return;e.preventDefault();e.stopImmediatePropagation();rz.setPointerCapture(e.pointerId);
        const Z=ZM(),x0=e.clientX,y0=e.clientY,w0=el.offsetWidth,h0=el.offsetHeight,W=el.parentNode.clientWidth;
        const mv=ev=>{let w=Math.max(160,Math.min(W-el.offsetLeft,w0+(ev.clientX-x0)/Z)),h=Math.max(120,h0+(ev.clientY-y0)/Z),G=[],eq='';if(!ev.altKey){const k=snapSize(el,w,h);w=k.w;h=k.h;G=k.g;eq=k.eq}showG(el.parentNode,G);el.style.width=w/W*100+'%';el.style.height=h+'px';el.classList.add('sized');const z=fitCard(el);rz.dataset.lab=`${Math.round(w)} × ${Math.round(h)}${eq?' · '+eq:''}${z<1?' · 글씨 '+Math.round(z*100)+'%':''}`;freeH()};
        const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);delete rz.dataset.lab;showG(el.parentNode,[]);freeze();save()};
        rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up)});
      rz.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();el.draggable=false;rz.setPointerCapture(e.pointerId);
        const Z=ZM(),g=el.parentNode,gs=getComputedStyle(g),gap=parseFloat(gs.columnGap)||16,col=(g.clientWidth-gap*11)/12,r00=el.getBoundingClientRect(),r0={width:r00.width/Z,height:r00.height/Z},x0=e.clientX,y0=e.clientY;let nw=x._sp,nh=0;
        el.style.minHeight='';const nat=el.getBoundingClientRect().height;
        const mv=ev=>{nw=Math.max(2,Math.min(12,Math.round((r0.width+(ev.clientX-x0)/Z+gap)/(col+gap))));nh=Math.max(nat/Z,Math.round(r0.height+(ev.clientY-y0)/Z));el.style.gridColumn=`span ${nw}`;el.style.minHeight=nh+'px';rz.dataset.lab=`${nw}/12칸`};
        const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);const it=ent(x.ref);if(it){it.w=nw;if(nh>nat+4)it.h=nh;else delete it.h;save()}draw()};
        rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up)});
      t.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const A=L();const k=A.findIndex(y=>y.ref===x.ref);const it=A[k];
        if(b.dataset.a==='up'&&k>0)[A[k-1],A[k]]=[A[k],A[k-1]];
        else if(b.dataset.a==='down'&&k<A.length-1)[A[k+1],A[k]]=[A[k],A[k+1]];
        else if(b.dataset.a==='zf'||b.dataset.a==='zb'){const Z=A.map((y,i)=>[y,i]).sort((p,q)=>(+p[0].z||0)-(+q[0].z||0)||p[1]-q[1]).map(z=>z[0]);const p=Z.indexOf(it),n=b.dataset.a==='zf'?p+1:p-1;if(n>=0&&n<Z.length)[Z[p],Z[n]]=[Z[n],Z[p]];Z.forEach((y,i)=>y.z=i+1)}
        else if(b.dataset.a==='sz'){it.size=+b.dataset.v;['w','h','fx','fy','fw','fh'].forEach(k=>delete it[k])}
        else if(b.dataset.a==='dk')it.dark=!x.dark;
        else if(b.dataset.a==='lg')it.logo=!x.logo;
        else if(b.dataset.a==='rm')A.splice(k,1);
        save();draw()};
      el.addEventListener('dragstart',e=>{el.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',x.ref)});
      el.addEventListener('dragend',()=>el.classList.remove('drag'));
      el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over')});
      el.addEventListener('dragleave',()=>el.classList.remove('over'));
      el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');const from=e.dataTransfer.getData('text/plain');if(!from||from===x.ref)return;const A=L();const a=A.findIndex(y=>y.ref===from),b=A.findIndex(y=>y.ref===x.ref);if(a<0||b<0)return;const [m]=A.splice(a,1);A.splice(b,0,m);save();draw()});});
    if(!on){$$('#projects [data-cv]').forEach(b=>b.onclick=()=>nav(()=>careerModal(C.find(c=>c.id===b.dataset.cv),W)));$$('#projects [data-sv]').forEach(b=>b.onclick=()=>schoolModal((D.school||[]).find(y=>y.id===b.dataset.sv)));$$('#projects [data-w]').forEach(b=>b.onclick=()=>workModal(W.find(w=>w.id===b.dataset.w)))}jelly()};
  $('#arrT').onclick=()=>{on=!on;$('#arrT').textContent=on?'편집 끝내기':'카드 배치 편집';$('#arrT').classList.toggle('pri',on);
    $('#arrH').innerHTML=on?'끌어서 옮기면 옆 카드에 자석처럼 맞춰져요 (Alt 누른 채로 끌면 해제) · 앞으로·뒤로로 겹친 카드의 위아래를 정해요 · 바로 저장돼요 · <button type="button" class="btn ghost sm" id="arrSort">중요도 순 정렬</button>'+(pjStyle()==='jelly'?' <button type="button" class="btn ghost sm" id="arrFree">자유 배치 초기화</button>':''):'미리보기에서만 보여요';
    if(on&&$('#arrFree'))$('#arrFree').onclick=()=>{L().forEach(it=>['fx','fy','fw','fh'].forEach(k=>delete it[k]));save();draw()};
    if(on)$('#arrSort').onclick=()=>{const A=L();const o=A.map((x,i)=>[x,i]).sort((p,q)=>(+q[0].size||2)-(+p[0].size||2)||p[1]-q[1]).map(z=>z[0]);A.splice(0,A.length,...o);save();draw()};
    draw()};
}
/* 젤리 글래스(실험): 내용 높이대로 빈틈없이 쌓고, 만지면 말랑하게 눌림 */
function pjStyle(){return 'jelly'}/* 젤리 유리 네모 카드 + 자유 배치 */
let __jro=null,__jrz=null;
/* 자유 배치 자료: 미리보기면 관리 데이터, 공개면 발행 자료 */
/* PC 화면 90% 배율(zoom): 마우스 좌표를 페이지 좌표로 바꿀 때 씀 */
function ZM(){return parseFloat(getComputedStyle(document.documentElement).zoom)||1}
function freeSrc(){return PREVIEW&&St.S&&St.S.settings?(St.S.settings.pfProjects||[]):(D.projects||[]).map(x=>Object.assign({ref:x.t+':'+x.id},x))}
function freeLay(){const g=$('#projects .pj.jelly');if(!g)return;const cards=$$('#projects .pj > .pc');
  g.classList.remove('free');g.style.height='';cards.forEach(el=>{el.style.left=el.style.top=el.style.width=el.style.height='';el.classList.remove('sized')});
  if(innerWidth<=700)return;
  const src=freeSrc();const W=g.clientWidth;const pos=cards.map(el=>{const e=src.find(x=>x.ref===el.dataset.ref)||{};
    el.style.zIndex=+e.z||'';return e.fw!=null&&e.fx!=null?{x:+e.fx,y:+e.fy,w:+e.fw,h:+e.fh||0}:{x:el.offsetLeft/W*100,y:el.offsetTop,w:el.offsetWidth/W*100,h:0}});
  g.classList.add('free');
  cards.forEach((el,i)=>{const p=pos[i];el.style.left=p.x+'%';el.style.top=p.y+'px';el.style.width=p.w+'%';if(p.h){el.style.height=p.h+'px';el.classList.add('sized')}});
  cards.forEach(fitCard);if(document.fonts)document.fonts.ready.then(()=>cards.forEach(fitCard));
  freeH()}
/* 작게 줄인 카드: 내용이 넘치면 글씨·여백을 같이 줄여서 '자세히 보기'까지 다 보이게 */
function fitCard(el){const m=el.querySelector('.pc-main');if(!m)return 1;if(!el.classList.contains('sized')){el.style.removeProperty('--zs');return 1}
  let z=1;for(;;z=+(z-.04).toFixed(2)){el.style.setProperty('--zs',z);if(m.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1||z<=.56)break}return z}
/* 배치 가이드: 옆 카드 가장자리·가운데·간격에 자석처럼 붙고 안내선을 보여 줌 */
const SNAP=8,SGAP=20;
function rectsBut(el){return $$('#projects .pj > .pc').filter(c=>c!==el).map(c=>({l:c.offsetLeft,t:c.offsetTop,w:c.offsetWidth,h:c.offsetHeight}))}
function near(A,T){let b=null;A.forEach(a=>T.forEach(t=>{const d=t-a;if(Math.abs(d)<=SNAP&&(!b||Math.abs(d)<Math.abs(b.d)))b={d,t}}));return b}
function snapMove(el,l,t){const W=el.parentNode.clientWidth,w=el.offsetWidth,h=el.offsetHeight,R=rectsBut(el),g=[];
  const tx=[0,W/2,W],ty=[0];R.forEach(o=>{tx.push(o.l,o.l+o.w/2,o.l+o.w,o.l-SGAP,o.l+o.w+SGAP);ty.push(o.t,o.t+o.h/2,o.t+o.h,o.t-SGAP,o.t+o.h+SGAP)});
  const bx=near([l,l+w/2,l+w],tx);if(bx&&l+bx.d>=0&&l+bx.d+w<=W){l+=bx.d;g.push({v:1,p:bx.t})}
  const by=near([t,t+h/2,t+h],ty);if(by&&t+by.d>=0){t+=by.d;g.push({v:0,p:by.t})}
  return {l,t,g}}
function snapSize(el,w,h){const W=el.parentNode.clientWidth,l=el.offsetLeft,t=el.offsetTop,R=rectsBut(el),g=[],eq=[];
  const tx=[W],ty=[];R.forEach(o=>{tx.push(o.l,o.l+o.w,o.l-SGAP);ty.push(o.t,o.t+o.h,o.t-SGAP)});
  const bx=near([l+w],tx),ew=near([w],R.map(o=>o.w));
  if(ew&&(!bx||Math.abs(ew.d)<=Math.abs(bx.d))&&l+w+ew.d<=W){w+=ew.d;eq.push('같은 너비')}else if(bx){w+=bx.d;g.push({v:1,p:bx.t})}
  const by=near([t+h],ty),eh=near([h],R.map(o=>o.h));
  if(eh&&(!by||Math.abs(eh.d)<=Math.abs(by.d))){h+=eh.d;eq.push('같은 높이')}else if(by){h+=by.d;g.push({v:0,p:by.t})}
  return {w,h,g,eq:eq.join('·')}}
function showG(box,g){$$('.arr-gd',box).forEach(x=>x.remove());g.forEach(o=>{const d=document.createElement('i');d.className='arr-gd '+(o.v?'v':'h');d.style[o.v?'left':'top']=o.p+'px';box.appendChild(d)})}
function freeH(){const g=$('#projects .pj.jelly.free');if(!g)return;let m=0;$$('#projects .pj > .pc').forEach(el=>{m=Math.max(m,el.offsetTop+el.offsetHeight)});g.style.height=(m+24)+'px'}
function jelly(){const g=$('#projects .pj');if(!g)return;if(__jro){__jro.disconnect();__jro=null}
  if(!g.classList.contains('jelly')){$$('.pc',g).forEach(el=>{el.style.gridRowEnd='';el.onpointermove=el.onpointerleave=null});return}
  const cards=$$('#projects .pj > .pc');
  const fit=el=>{if(g.classList.contains('free'))return;const gs=getComputedStyle(g),row=parseFloat(gs.gridAutoRows)||8,gap=parseFloat(gs.rowGap)||0;el.style.gridRowEnd='span '+Math.max(1,Math.ceil((el.getBoundingClientRect().height+gap)/(row+gap)))};
  cards.forEach(fit);freeLay();
  __jro=new ResizeObserver(()=>freeH());cards.forEach(el=>__jro.observe(el));
  if(!__jrz){let t=0;__jrz=()=>{clearTimeout(t);t=setTimeout(()=>{const gg=$('#projects .pj.jelly');if(gg){$$('#projects .pj > .pc').forEach(el=>{el.style.gridRowEnd=''});gg.classList.remove('free');$$('#projects .pj > .pc').forEach(fit);freeLay()}},150)};addEventListener('resize',__jrz)}
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach((el,i)=>{el.style.setProperty('--d',(i%5)*1.7+'s');if(calm)return;
    el.onpointermove=e=>{if(el.classList.contains('moving'))return;const r=el.getBoundingClientRect();const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.setProperty('--mx',(px*100).toFixed(1)+'%');el.style.setProperty('--my',(py*100).toFixed(1)+'%');
      el.style.setProperty('--sx',(1+(.5-Math.abs(py-.5))*.03).toFixed(3));el.style.setProperty('--sy',(1+(.5-Math.abs(px-.5))*.03).toFixed(3));
      el.style.setProperty('--tx',((px-.5)*6).toFixed(1)+'px');el.style.setProperty('--ty',((py-.5)*6).toFixed(1)+'px')};
    el.onpointerleave=()=>{['--sx','--sy','--tx','--ty'].forEach(k=>el.style.removeProperty(k))}})}
function kindKey(c){return c.acct?'acct':c.contest?'contest':/대외/.test(c.type||'')?'ext':/교내/.test(c.type||'')?'campus':'etc'}
function kindOf(c){return c.acct?'내 계정':c.contest?'공모전':(c.type||'활동')}
function oneLine(c){const x=c.cs||{};return c.acct?(x.theme||c.headline):c.contest?(x.idea||x.theme||c.headline):(x.background||c.headline)}
function projectsHTML(P,C,W){
  const JL=pjStyle()==='jelly';
  return `<section class="band" id="projects"><div class="wrap"><h2>프로젝트</h2><p class="lead">직접 운영한 계정부터 대외활동, 공모전, 기획까지. 무엇을 맡았고 무엇을 남겼는지 순서대로 보여 드려요</p>
  <div class="pj${JL?' jelly':''}">${spans(P).map(x=>x.t==='s'?schoolCard(x):projCard(x,C,W)).join('')}</div></div></section>`}
/* 순서는 그대로 두고, 줄 끝에 빈칸이 생기면 앞 카드를 늘려서 메꿈 (6칸 기준) */
/* 12칸 기준. 직접 정한 너비(w)는 그대로, 아니면 크기별 기본값 + 줄 끝 빈칸은 앞 카드가 메꿈 */
function spans(P){const B=pjStyle()==='jelly'?{3:12,2:6,1:6}:{3:12,2:6,1:4};/* 젤리: 반칸 단위로 빈틈없이 */let row=[],used=0;const fill=()=>{const last=row[row.length-1];if(last&&used<12&&!last.w)last._sp+=12-used;row=[];used=0};
  P.forEach(x=>{x._sp=x.w?Math.max(2,Math.min(12,+x.w)):(B[x.size]||6);if(used+x._sp>12)fill();row.push(x);used+=x._sp;if(used===12)fill()});fill();return P}
/* 참여한 결과물 조회수도 활동 총 조회에 더함 */
const embV=c=>(c.embeds||[]).reduce((a,e)=>a+(+((e.m||{}).views)||0),0);
function projCard(x,C,W){const c=x.o,cs=c.cs||{},sz=x.size||2;const aw=awardsOf(c,C);const {all,show:ws}=projWorks(c,W);const tv=all.reduce((a,w)=>a+(w.tpl?w.tpl.total:(w.metrics.views||0)),0)+embV(c);
  const bg=x.logo&&c.showLogo!==false?(c._logo||(cs._c)):'';const br=c.acct?brandsOf(c):[];
  const meta=[c.acct?'':cs.mode==='solo'?'개인':c.cs?'팀':'',per(c)].filter(Boolean).join(' · ');
  const nums=[c.acct&&(br.length||cs.brandN)?[(cs.brandN||br.length)+'곳',cs.brandL||'함께한 브랜드']:null,all.length||cs.workN?[cs.workN||all.length,'콘텐츠']:null,tv?[fmtN(tv),all.some(w=>(w.plat||[]).length>1)||embV(c)?'총 조회수 · 합산':'총 조회수']:null].filter(Boolean);
  const nTh=0;/* 카드엔 제작물을 띄우지 않고, 열면 보여요 */const line=oneLine(c);const EM=c.embeds||[];const strip=[...ws.map(w=>({w})),...EM.map(e=>({e}))].slice(0,nTh);
  return `<article class="pc s${sz} k-${kindKey(c)}${x.dark?' dk':''}${bg?' has-bg':''}${strip.length?'':' no-w'}" data-ref="c:${c.id}" style="--sp:${x._sp||6}${x.h?`;min-height:${+x.h}px`:''}">${bg?`<div class="pc-bg" style="background-image:url('${esc(bg)}')${x.bo!=null?`;opacity:${x.bo/100}`:''}" aria-hidden="true"></div>`:''}
    <button type="button" class="pc-main" data-cv="${c.id}" aria-label="${esc(c.title)} 자세히 보기">
      <span class="pc-k"><span class="pc-kl">${esc(kindOf(c))}</span><span class="pc-m">${esc(meta)}</span></span>
      <span class="pc-t">${esc(c.title)}</span>
      ${aw.length?(()=>{const G=[];aw.forEach(a=>{const l=shortAw(a.l);const g=G.find(z=>z.l===l);if(g)g.n++;else G.push({l,n:1})});const sh=G.slice(0,2),rest=G.slice(2).reduce((t,z)=>t+z.n,0);return `<span class="pc-aw">${sh.map(g=>`<b><span aria-hidden="true">🏆</span> ${esc(g.l)}${g.n>1?` ×${g.n}`:''}</b>`).join('')}${rest?`<i>외 ${rest}개</i>`:''}</span>`})():''}
      ${sz===3&&cs.myrole?`<span class="pc-r">${esc(cs.myrole)}</span>`:''}
      ${nums.length&&sz>1?`<span class="pc-n">${nums.map(([v,l])=>`<span><b>${esc(String(v))}</b>${esc(l)}</span>`).join('')}</span>`:''}

      <span class="pc-go">자세히 보기</span></button>
    ${strip.length?`<div class="pc-w">${strip.map(({w,e})=>w?`<button type="button" class="pw" data-w="${w.id}"><div class="th" style="aspect-ratio:${arOf(w)}">${UI.thumbBox(w._imgs.length>1?w._imgs.slice(0,1):[w._t],w.url,w.kind,frOf(w),w.kind||'')}</div><span>${w.metrics.views?fmtN(w.metrics.views):esc(w.kind||'')}</span></button>`:`<button type="button" class="pw" data-emb="${esc(c.id+'|'+e.id)}"><div class="th" style="aspect-ratio:${emAr(e)}">${UI.thumbBox([],e.url,e.kind,emAr(e).replace('/',':'),e.kind||'')}<em class="emk">참여</em></div><span>${esc(e.m&&e.m.views?fmtN(e.m.views):e.contribs[0]?e.contribs[0].k+' '+e.contribs[0].v+'%':'참여')}</span></button>`).join('')}</div>`:''}
  </article>`}
function schoolCard(x){const o=x.o,sz=x.size||2;const bg=x.logo?o._c:'';
  return `<article class="pc s${sz} k-plan${x.dark?' dk':''}${bg?' has-bg':''} no-w" data-ref="s:${o.id}" style="--sp:${x._sp||6}${x.h?`;min-height:${+x.h}px`:''}">${bg?`<div class="pc-bg" style="background-image:url('${esc(bg)}')${x.bo!=null?`;opacity:${x.bo/100}`:''}" aria-hidden="true"></div>`:''}
    <button type="button" class="pc-main" data-sv="${o.id}" aria-label="${esc(o.title)} 자세히 보기"><span class="pc-k"><span class="pc-kl">기획 프로젝트</span><span class="pc-m">${esc([o.kind,o.team,o.semester||(o.date||'').slice(0,4)].filter(Boolean).join(' · '))}</span></span><span class="pc-t">${esc(o.title)}</span>
    ${o.grade?`<span class="pc-aw"><b>${esc(o.grade)}</b></span>`:''}${o.course&&sz>1?`<span class="pc-r">${esc(o.course)}</span>`:''}<span class="pc-go">자세히 보기</span></button></article>`}
function skCard(o){return `<button type="button" class="wk sk" data-w="s:${o.id}" data-k="기획 프로젝트"><div class="th" style="aspect-ratio:4/3">${o._c?`<img src="${esc(o._c)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">`:`<span class="sk-ph">${esc(o.kind||'기획')}</span>`}<div class="ov"><span>기획 프로젝트</span></div></div><div class="bd"><b>${esc(o.title)}</b></div></button>`}
function schoolModal(o){if(!o)return;
  openModal(head(o.title,[o.kind,o.course,o.semester||fmtD(o.date)].filter(Boolean).map(esc).join(' · '))+`<div class="stack">${o.url&&St.embedOf(o.url)?player(o.url):o._c?`<img src="${esc(o._c)}" alt="" style="width:100%;max-height:420px;object-fit:contain;border-radius:var(--r)">`:''}
    <div class="row" style="gap:6px">${o.team?`<span class="tag">${esc(o.team)}</span>`:''}${o.grade?`<span class="pill">${esc(o.grade)}</span>`:''}${o.career?`<span class="tag">${esc(o.career)}</span>`:''}</div>
    <dl class="cdl">${[['role','내 역할'],['summary','무엇을 했나'],['feedback','교수님 피드백']].filter(([k])=>o[k]).map(([k,l])=>`<div><dt>${l}</dt><dd>${rich(o[k])}</dd></div>`).join('')}</dl>
    <div class="row" style="gap:6px">${o.url&&/^https:\/\//.test(o.url)&&!St.embedOf(o.url)?`<a class="btn sm" href="${esc(o.url)}" target="_blank" rel="noopener">결과물 보기 ↗</a>`:''}${(o._f||[]).map((f,i)=>`<a class="btn sm" href="${esc(f)}" target="_blank" rel="noopener">파일 ${i+1}</a>`).join('')}</div></div>`,{wide:true})}
/* 형식별 고정 비율: 릴스 9:16, 카드뉴스 3:4 (따로 정한 비율보다 우선) */
function frOf(w){return /릴스|숏폼|쇼츠/.test(w.kind||'')?'9:16':/카드뉴스/.test(w.kind||'')?'3:4':(w.thumbRatio||'')}
function arOf(w){const r=frOf(w);return r==='9:16'?'9/16':r==='3:4'?'3/4':r==='1:1'?'1/1':r==='4:5'?'4/5':'4/5'}
/* 창 안에서 다른 창을 열면 뒤로 돌아갈 수 있게: 닫기 = 이전 창으로 (목록 → 활동 → 영상) */
const MST=[];let MCUR=null;
function nav(fn){const m=document.getElementById('modal');if(m&&!m.hidden&&MCUR)MST.push(MCUR);else MST.length=0;MCUR=fn;fn()}
{const mo=document.getElementById('modal');if(mo)new MutationObserver(()=>{if(!mo.hidden)return;const prev=MST.pop();if(prev){MCUR=prev;prev()}else MCUR=null}).observe(mo,{attributes:true,attributeFilter:['hidden']})}
/* 숫자 버튼 → 전체 목록 */
function openFull(k,C,W){const H=window.__HON||[],NM=window.__NM||{};
  if(k==='all'){const by={};C.forEach(c=>(by[yr(c)||'-']=by[yr(c)||'-']||[]).push(c));
    openModal(head(`활동 ${C.length}개 전체`,'눌러서 자세히 볼 수 있어요')+`<div class="full">${Object.keys(by).sort().reverse().map(y=>`<div class="full-y"><h3>${y}</h3><div>${by[y].map(c=>`<button type="button" class="full-i" data-cv="${c.id}"><span class="t">${esc(c.title)}</span><span class="dim">${esc(c.type)}${(c.honors||[]).length?' · '+esc(c.honors.map(h=>h.label).join(', ')):''}</span></button>`).join('')}</div></div>`).join('')}</div>`,{wide:true})}
  else{const L=H.filter(x=>k==='award'?x.h.kind===NM.award:x.h.kind===NM.excellent);
    openModal(head(k==='award'?`수상 ${L.length}회`:`우수활동자 선정 ${L.length}회`,'')+`<div class="full">${L.map(x=>`<button type="button" class="full-i" data-cv="${x.c.id}"><span class="t">${esc(x.h.label)}</span><span class="dim">${esc(x.c.title)}${x.c.awardOf&&C.find(y=>y.id===x.c.awardOf)?' · '+esc(C.find(y=>y.id===x.c.awardOf).title)+'에서':''} · ${yr(x.c)||''}</span></button>`).join('')}</div>`,{wide:true})}
  $$('#mbody [data-cv]').forEach(b=>b.onclick=()=>nav(()=>careerModal(C.find(x=>x.id===b.dataset.cv),W)))}
/* 수상: 큰 상은 크게 보여 주고, 나머지는 종류별로 한 줄에 묶음 */
function honorRank(l){return /장관|대통령|총리/.test(l)?5:/대상|1위|최우수|금상/.test(l)?4:/우수\s*활동|상금|팀장|회장|10만/.test(l)?3:/우수상|은상|동상|장려/.test(l)?2:1}
function careerModal(c,W){if(!c)return;const C=D.careers||[];const {all:ws,show:pk}=projWorks(c,W);const x=c.cs||{};const aw=awardsOf(c,C,true);const br=brandsOf(c);
  const F=c.acct?[['theme','무엇'],['background','왜 시작했나'],['process','어떻게 만드나'],['result','무엇을 얻었나'],['lesson','다음 계획']]
    :c.contest?[['host','주최 · 주관'],['theme','공모 주제'],['team','팀 구성'],['myrole','내 역할'],['insight','문제 정의 · 인사이트'],['idea','핵심 제안'],['process','진행 과정'],['result','결과 · 심사평'],['lesson','얻은 것 · 배운 점']]
    :[['background','배경 · 맡은 미션'],['team','팀 구성'],['myrole',x.mode==='solo'?'혼자 맡은 범위':'내 역할'],['collab','팀에서 일한 방식'],['process','한 일'],['result','성과'],['lesson','얻은 것 · 배운 점']];
  const rows=F.filter(([k])=>x[k]&&!(c.contest?['host','theme','team','myrole']:c.acct?[]:['team','myrole']).includes(k));
  /* 직접 만든 칸 (예: 프로젝트 1 · 컴포트잇츠): '한 일' 앞(없으면 '성과' 앞)에 끼움 */
  {const XS=(x.secs||[]).filter(z=>z&&(z.t||z.b)&&String(z.b||'').trim());if(XS.length){XS.forEach(z=>{x['x_'+z.id]=z.b});const at=rows.findIndex(r=>['process','result','lesson'].includes(r[0]));rows.splice(at<0?rows.length:at,0,...XS.map(z=>['x_'+z.id,z.t||'']))}}const tv=ws.reduce((a,w)=>a+(w.tpl?w.tpl.total:(w.metrics.views||0)),0)+embV(c);
  /* 대표 제작물: 고른 것(없으면 조회수 순 3개) → 맨 위, 나머지는 더보기 */
  /* 이 활동에 연결된 과제·기획 프로젝트도 제작물처럼 */
  const SK=(D.school||[]).filter(o=>o.cid===c.id).map(o=>({id:'s:'+o.id,title:o.title,kind:'기획 프로젝트',_s:o,metrics:{views:0},plat:[]}));const ALL=[...ws,...SK];
  const pk2=(x.picks||[]).map(id=>ALL.find(w=>w.id===id)).filter(Boolean);
  const rep=(pk2.length?pk2:[...ws.slice().sort((a,b)=>(b.metrics.views||0)-(a.metrics.views||0)).slice(0,3),...(ws.length?[]:SK.slice(0,3))]).slice(0,8);const more=ALL.filter(w=>!rep.includes(w));
  const MIX=L=>L.map(w=>w._s?skCard(w._s):wcards([w])).join('');
  /* 활동 사진: 신문 기사처럼 글 사이사이에 */
  const PH=c._ph||[];const longR=rows.map(([k],i)=>[i,String(x[k]||'').length]).filter(([,n])=>n>50).sort((a,b)=>b[1]-a[1]).slice(0,PH.length).map(([i])=>i).sort((a,b)=>a-b);
  const phAt={};longR.forEach((ri,j)=>{phAt[ri]=j});const phLeft=PH.map((_,i)=>i).filter(i=>i>=longR.length);
  const FG=(x.figs||[]).length?(c._fg||[]):null;const rowK=new Set(rows.map(r=>r[0]));
  const figH=(f,i)=>f.u?`<figure class="nwp fg ${f.side||'r'}" style="--fw:${f.w||40}%" data-fi="${i}"${f.at!=null?` data-at="${+f.at}"`:''}><button type="button" class="cph-i" ${PREVIEW?'':`data-rimg="${esc(f.u)}" data-cap="${esc(f.cap||'')}"`} aria-label="사진 크게 보기"><img src="${esc(f.u)}" alt="${esc(f.cap||'')}" loading="lazy"></button>${f.cap?`<figcaption>${esc(f.cap)}</figcaption>`:''}</figure>`:'';
  const figsAt=(k,c2)=>FG?FG.map((f,i)=>[f,i]).filter(([f])=>f.sec===k&&((f.side==='c')===c2)).map(([f,i])=>figH(f,i)).join(''):'';
  const figIds=new Set((x.figs||[]).map(f=>f.id));const PHL=FG?(c.photos||[]).map((id,i)=>figIds.has(id)?-1:i).filter(i=>i>=0):null;
  const AUTO=longR.map((ri,j)=>({id:(c.photos||[])[j],sec:rows[ri][0],side:j%2?'l':'r',w:40}));
  const fig=i=>`<figure class="nwp ${i%2?'l':'r'}"><button type="button" class="cph-i" data-ph="${i}" aria-label="활동 사진 ${i+1} 크게 보기"><img src="${esc(PH[i])}" alt="" loading="lazy"></button></figure>`;
  const RX=t=>rich(t,rep);
  /* 정보 줄: 짧은 칸은 제목 아래 한 줄로 (글 칸에서는 뺌) */
  const PL=[...new Set(ws.flatMap(w=>(w.plat||[]).length?w.plat.map(q=>q.p):[w.platform]).filter(Boolean))].map(q=>({'인스타그램':'인스타그램','틱톡':'틱톡'})[q]||q);
  const FACT=c.contest?[['주최',x.host||c.org],['기간',per(c)],['공모 주제',x.theme],['팀',x.mode==='solo'?'개인':x.team],['내 역할',x.myrole]]
    :c.acct?[['채널',PL.join(' · ')],['기간',per(c)]]
    :[[/브랜드|화장품|코스메틱/.test(c.org||'')?'브랜드':'기관',c.org],['기간',per(c)],['팀',x.mode==='solo'?'개인':(x.team||'팀')],[x.mode==='solo'?'맡은 범위':'내 역할',x.myrole],['채널',PL.join(' · ')]];
  const CTOP=x.mode!=='solo'&&!c.acct&&(x.contribs||[]).length>0;
  const facts=FACT.filter(f=>f[1]&&String(f[1]).trim());const inFact=c.contest?['host','theme','team','myrole']:c.acct?[]:['team','myrole'];
  openModal(head(c.title,`${esc(kindOf(c))} · ${per(c)}`)+`<div class="stack">
    ${PH.length&&!rows.length?`<div class="cph">${PH.map((u,i)=>`<button type="button" class="cph-i" data-ph="${i}" aria-label="활동 사진 ${i+1} 크게 보기"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
    ${aw.length?`<div class="aw-l">${aw.map(a=>`<span class="pill aw-p">🏆 ${esc(a.l)}${a.c.id!==c.id?` <small>${esc(a.c.title)}</small>`:''}</span>`).join('')}</div>`:''}
    <div class="row" style="gap:6px">${c.cs&&!c.acct?`<span class="tag">${x.mode==='solo'?'개인 프로젝트':'팀 프로젝트'}</span>`:''}${ws.length||x.workN||embV(c)?`<span class="tag">${ws.length||x.workN?`콘텐츠 ${x.workN||ws.length}개`:''}${(c.embeds||[]).length?`${ws.length?' · ':''}참여 결과물 ${c.embeds.length}개`:''}${tv?' · 총 조회 '+fmtN(tv)+(ws.some(w=>(w.plat||[]).length>1)||embV(c)?' (합산)':''):''}</span>`:''}</div>
    ${PREVIEW?'<div class="row" style="gap:6px;margin-top:-4px"><button type="button" class="btn sm ghost" id="wnEd">콘텐츠 수 수정</button></div>':''}
    ${facts.length?`<dl class="facts">${facts.map(([a,b])=>`<div${String(b).length>22?' class="w2"':''}><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}${CTOP?`<div class="ctbm ctop"><h4>내 기여도</h4>${ctbHTML(x.contribs)}</div>`:''}
    ${rep.length?`<div class="cm2"><aside class="cm2-l">`:''}${rep.length?`<div class="repw"><h4>대표 콘텐츠${more.length?` <span class="dim">${rep.length} / ${ws.length}</span>`:''}</h4><div class="works rep" id="repW">${MIX(rep)}</div>${more.length?`<button type="button" class="btn sm" id="repMore" aria-expanded="false">나머지 ${more.length}개 더보기</button><div class="works" id="repRest" hidden>${MIX(more)}</div>`:''}</div>`:''}${rep.length?`</aside><div class="cm2-r">`:''}
    ${rows.length?`<dl class="cdl">${rows.map(([k,l])=>`<div data-k="${k}"><dt>${l}</dt><dd>${FG?figsAt(k,false):(ri=>phAt[ri]!=null?fig(phAt[ri]):'')(rows.findIndex(r=>r[0]===k))}${RX(x[k])}${FG?figsAt(k,true):''}${k==='result'&&!CTOP&&(x.contribs||[]).length?`<div class="ctbm"><h4>내 기여도</h4>${ctbHTML(x.contribs)}</div>`:''}</dd></div>`).join('')}</dl>${!CTOP&&!rows.some(r=>r[0]==='result')&&(x.contribs||[]).length?`<div class="ctbm"><h4>내 기여도</h4>${ctbHTML(x.contribs)}</div>`:''}${FG&&FG.some(f=>!rowK.has(f.sec))?`<div class="fg-orph">${FG.map((f,i)=>rowK.has(f.sec)?'':figH(f,i)).join('')}</div>`:''}${(PHL||phLeft).length?`<div class="cph">${(PHL||phLeft).map(i=>`<button type="button" class="cph-i" data-ph="${i}" aria-label="활동 사진 ${i+1} 크게 보기"><img src="${esc(PH[i])}" alt="" loading="lazy"></button>`).join('')}</div>`:''}`:`${c.headline?`<p style="font-size:17px;font-weight:700">${esc(c.headline)}</p>`:''}${c.bullets.length?`<ul style="padding-left:18px;line-height:1.8">${c.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}`}
    ${br.length||x.brandN||PREVIEW&&c.acct?`<div class="brnw"><h4>${esc(x.brandL||(c.acct?'누구와 · 함께한 브랜드':'함께한 브랜드'))}</h4><p class="brn"><b>${x.brandN||br.length}</b>곳${!x.brandN&&br.filter(b=>b.paid).length?` · 유가 협업 ${br.filter(b=>b.paid).length}건`:''}</p>${PREVIEW?'<button type="button" class="btn sm ghost" id="brnEd">숫자 · 문구 수정</button>':''}</div>`:''}
    ${x.link?`<a class="btn sm" href="${esc(x.link)}" target="_blank" rel="noopener">${c.acct?'계정 보러 가기 ↗':c.contest?'제안서 · 발표 자료 보기':'결과물 보기'}</a>`:''}${rep.length?'</div></div>':''}
    ${(c.embeds||[]).length?`<h4 style="margin-top:8px">참여한 결과물 <span class="dim">${c.embeds.length}</span></h4><p class="sm mut">직접 만들진 않았지만 기획 등에 참여한 게시물이에요</p><div class="emg">${embCards(c)}</div>`:''}</div>`,{wide:true});
  $$('#mbody [data-w]').forEach(x2=>x2.onclick=()=>{const id=x2.dataset.w;nav(()=>{if(id.startsWith('s:'))schoolModal((D.school||[]).find(o=>o.id===id.slice(2)));else workModal(W.find(w=>w.id===id))})});
  $$('#mbody .cdl dd').forEach(dd=>{[...dd.querySelectorAll(':scope > figure.nwp.fg[data-at]')].forEach(f=>{const B=[...dd.children].filter(e=>!e.matches('figure.nwp,.ctbm'));const ref=B[+f.dataset.at];if(ref)dd.insertBefore(f,ref);else{const ct=dd.querySelector(':scope > .ctbm');dd.insertBefore(f,ct||null)}})});
  $$('#repW > .wk').forEach((el,i)=>{const th=el.querySelector('.th');if(th)th.insertAdjacentHTML('beforeend',`<span class="wnum" aria-hidden="true">${i+1}</span>`)});
  {const mb=$('#repMore');if(mb)mb.onclick=()=>{const r=$('#repRest');r.hidden=!r.hidden;mb.setAttribute('aria-expanded',String(!r.hidden));mb.textContent=r.hidden?`나머지 ${more.length}개 더보기`:'접기';if(!r.hidden&&window.UI&&UI.fitLive)UI.fitLive()}}
  /* 왼쪽 대표 칸 높이 = 오른쪽 글 높이 (넘치면 그 안에서 스크롤) */
  {const l=$('#mbody .cm2-l'),r=$('#mbody .cm2-r');if(l&&r){const fit=()=>{if(innerWidth<=760){l.style.maxHeight='';return}l.style.maxHeight=Math.max(r.offsetHeight,380)+'px'};fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(r)}}
  $$('#mbody .wref').forEach(b=>{b.onclick=e=>{e.preventDefault();e.stopPropagation();const t=$(`#repW > .wk[data-w="${b.dataset.w}"]`)||$(`#mbody .cm2-l [data-w="${b.dataset.w}"]`);if(!t){const id=b.dataset.w;nav(()=>{if(id.startsWith('s:'))schoolModal((D.school||[]).find(o=>o.id===id.slice(2)));else workModal(W.find(w=>w.id===id))});return}
    const L=$('#mbody .cm2-l');if(L&&L.scrollHeight>L.clientHeight+2){const lr=L.getBoundingClientRect(),tr=t.getBoundingClientRect();const k=L.clientHeight/(lr.height||L.clientHeight)||1;L.scrollTo({top:Math.max(0,L.scrollTop+(tr.top-lr.top)*k-(L.clientHeight-tr.height*k)/2),behavior:'smooth'})}t.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'});
    t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1800)};b.title='눌러서 옆 목록에서 보기';});
  $$('#mbody .wref').forEach(b=>{const tg=()=>$(`#repW > .wk[data-w="${b.dataset.w}"]`);['mouseenter','focus'].forEach(ev=>b.addEventListener(ev,()=>{const t=tg();if(t)t.classList.add('lit')}));['mouseleave','blur'].forEach(ev=>b.addEventListener(ev,()=>{const t=tg();if(t)t.classList.remove('lit')}))});
  $$('#mbody [data-ph]').forEach(b=>b.onclick=()=>{const L=c._ph;let i=+b.dataset.ph;const show=()=>{openModal(`<div class="phv"><img src="${esc(L[i])}" alt=""><div class="row between" style="margin-top:10px"><button class="btn sm" id="phP" ${i?'':'disabled'}>← 이전</button><span class="sm mut">${i+1} / ${L.length}</span><div class="row" style="gap:6px"><button class="btn sm" id="phN" ${i<L.length-1?'':'disabled'}>다음 →</button><button class="btn sm" id="phB">돌아가기</button></div></div></div>`,{wide:true});$('#phP').onclick=()=>{i--;show()};$('#phN').onclick=()=>{i++;show()};$('#phB').onclick=()=>UI.closeModal()};nav(show)});
  if(PREVIEW)figEdit(c,W,rows.map(r=>r[0]),AUTO);if(PREVIEW&&$('#brnEd'))$('#brnEd').onclick=()=>brnEdit(c,W);if(PREVIEW&&$('#wnEd'))$('#wnEd').onclick=()=>wnEdit(c,W,ws.length)}
/* 최근 3년은 펼치고, 그 이전은 한 줄로 접어 둠 */
function tlc(C){const ys=C.map(c=>+yr(c)).filter(Boolean);if(!ys.length)return tl(C);const cut=Math.max(...ys)-2;const R=C.filter(c=>!(+yr(c))||+yr(c)>=cut),O=C.filter(c=>+yr(c)&&+yr(c)<cut);
  return tl(R)+(O.length?`<details class="older"><summary>${Math.min(...O.map(c=>+yr(c)))}–${cut-1} 활동 ${O.length}건 더 보기 <span class="dim">(${[...new Set(O.map(c=>c.type))].slice(0,3).join(' · ')})</span></summary>${tl(O)}</details>`:'')}
function tl(C){const by={};C.forEach(c=>(by[yr(c)||'-']=by[yr(c)||'-']||[]).push(c));return Object.keys(by).sort().reverse().map(y=>`<div class="yr"><h3>${y}</h3><div>${by[y].map(c=>`<div class="ci"><div class="row between"><span class="t">${esc(c.title)}</span><span class="sm dim nowrap">${per(c)}</span></div><p class="sm mut" style="margin:4px 0 0">${esc(c.headline)}</p>${c.bullets.length?`<ul>${c.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}<div class="row" style="gap:4px;margin-top:6px"><span class="tag">${esc(c.type)}</span>${(c.honors||[]).map(h=>`<span class="tag ac">${esc(h.label)}</span>`).join('')}${c.works.length?`<button class="btn ghost sm" data-cw="${c.id}">콘텐츠 ${c.works.length}개 보기</button>`:''}</div></div>`).join('')}</div></div>`).join('')}
function works(W0,C){
  const T=W0.filter(w=>w.template);const kid=new Set(W0.filter(w=>w.templateId&&T.some(t=>t.id===w.templateId)).map(w=>w.id));
  const PIN=(D.cases||[]).filter(x=>x.t==='w').map(x=>x.id);const rk=w=>{const i=PIN.indexOf(w.id);return i>=0?i:w.featured?900:9999};/* ⭐ 누른 순서대로 맨 앞 */
  const W=W0.filter(w=>!kid.has(w.id)).sort((a,b)=>rk(a)-rk(b));
  const kinds=['전체',...new Set(W.map(w=>w.kind).filter(Boolean))];
  const pj=C.filter(c=>W.some(w=>w.cid===c.id)).map(c=>[c.id,c.acct?'내 계정':c.title.replace(/\s*\(.*?\)/g,'').slice(0,22)]);
  return `<section class="band alt" id="works"><div class="wrap"><h2>콘텐츠</h2><p class="lead">${W.length}개 결과물을 형식별, 프로젝트별로 골라 볼 수 있어요</p>
  <div class="wf"><div class="chips" id="wK" role="group" aria-label="형식">${kinds.map((k,i)=>`<button class="chip ${i?'':'on'}" data-v="${esc(k)}">${esc(k)}</button>`).join('')}</div>${pj.length?`<label class="wf-p"><span>프로젝트</span><select id="wP"><option value="">전체 프로젝트</option>${pj.map(([id,l])=>`<option value="${id}">${esc(l)}</option>`).join('')}</select></label>`:''}</div>
  <div class="works" id="wG">${wcards(W)}</div>${W.length>5?`<button type="button" class="bigbtn" id="wMore"><span><b>${W.length-5}</b>개 더보기</span><small>대표 5개만 먼저 보여요</small><i aria-hidden="true">＋</i></button>`:''}</div></section>`;
}
function wcards(W){return W.map(w=>{const kids=w.template?(D.works||[]).filter(x=>x.templateId===w.id):[];const kv=kids.reduce((a,x)=>a+(x.metrics.views||0),0)+(w.metrics.views||0);
  return `<div class="wk ${w.template?'tpl':''}" data-w="${w.id}" data-k="${esc(w.kind)}" data-c="${esc(w.channel)}" data-p="${esc(w.cid||'')}"><div class="th" style="aspect-ratio:${arOf(w)}">${UI.thumbBox(w._imgs.length>1?w._imgs:[w._t],w.url,w.kind,frOf(w),w.platform||'')}${w.template?`<span class="tplmark">템플릿 · ${(w.tpl&&w.tpl.count)||kids.length+1}${w.tpl&&w.tpl.ongoing?'+':''}편</span>`:''}<div class="ov">${(w.plat||[]).length>1&&!w.template?`<span class="ovp">${w.plat.map(x=>`<span>${esc(pShort(x.p))} <b>${fmtN(x.views)}</b></span>`).join('')}</span>`:`<span>${esc(w.platform||'')}</span>`}${(w.plat||[]).length>1&&!w.template?'':w.template?`<span>평균 <b>${fmtN((w.tpl&&w.tpl.avg)||0)}</b></span>`:w.metrics.views?`<span><b>${fmtN(w.metrics.views)}</b> ${esc(w.mainLabel||'조회')}</span>`:''}</div></div><div class="bd"><div class="row" style="gap:4px">${w.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div><b style="display:block;margin-top:8px">${esc(w.title)}</b>${w.insight||w.tried?`<p class="ins">${esc(w.insight||w.tried)}</p>`:''}</div></div>`}).join('')||'<p class="mut">공개된 콘텐츠가 없어요.</p>'}
function products(P){return `<section class="band alt" id="products"><div class="wrap"><h2>제품 분석</h2><p class="lead">직접 써보고 성분과 타깃까지 뜯어본 기록</p><div class="prods">${P.map(x=>`<div class="card">${x._p?`<img src="${esc(x._p)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin-bottom:12px">`:''}<span class="sm mut">${esc(x.brand)} · ${esc(x.category||'')}</span><h3 style="font-family:var(--serif);font-size:20px;margin:4px 0 8px">${esc(x.name)}</h3>
  ${x.summary?`<p>${esc(x.summary)}</p>`:''}${x.target?`<p class="sm mut">타깃: ${esc(x.target)}</p>`:''}
  ${(x.ingredients||[]).length?`<div class="row" style="gap:4px;margin:8px 0">${x.ingredients.map(i=>`<span class="tag" title="${esc(i.role)}">${esc(i.name)}</span>`).join('')}</div>`:''}
  ${Object.keys(x.scores||{}).filter(k=>x.scores[k]).length?`<div class="stack" style="gap:4px;margin-top:10px">${Object.entries(x.scores).filter(([,v])=>v).map(([k,v])=>`<div class="sc"><span>${esc(k)}</span><div class="bar"><i style="width:${v*20}%"></i></div><span>${v}</span></div>`).join('')}</div>`:''}
  ${x.sponsored?'<p class="sm dim" style="margin-top:10px">브랜드로부터 제품을 제공받아 사용했습니다.</p>':''}</div>`).join('')}</div></div></section>`}
function brandHTML(c,full){const W=(D.works||[]).filter(w=>(c.works||[]).includes(w.id));
  return `<div class="row" style="gap:10px;flex-wrap:nowrap">${c._logo?`<img src="${esc(c._logo)}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;background:#fff">`:''}<div><b style="font-size:16px">${esc(c.brand)}</b><div class="sm mut">${[c.category,c.date?c.date.replace('-','.'):''].filter(Boolean).map(esc).join(' · ')}</div></div></div>
  ${c.from?`<p class="sm" style="margin-top:10px"><b>프로젝트</b> ${esc(c.from)}</p>`:''}${c.item?`<p class="sm" style="margin-top:${c.from?6:10}px"><b>활동</b> ${esc(c.item)}</p>`:''}${c.desc?`<p class="sm" style="margin-top:6px">${esc(c.desc)}</p>`:''}${c.result?`<p class="sm" style="margin-top:6px;font-weight:800">${esc(c.result)}</p>`:''}
  <div class="row" style="gap:4px;margin-top:8px">${c.paid?'<span class="tag ok">유가 협업</span>':''}${!c.done&&c.status?`<span class="tag warn">${esc(c.status)}</span>`:''}${W.length?`<span class="tag">콘텐츠 ${W.length}</span>`:''}</div>
  ${full&&W.length?`<div class="works" style="margin-top:16px">${wcards(W)}</div>`:(W.length?'<p class="sm dim" style="margin-top:8px">눌러서 콘텐츠 보기</p>':'')}`}
function wire(W,C){
  const adm=document.querySelector('.adm');if(adm&&window.Lock)adm.addEventListener('click',async e=>{if(Lock.isOpen())return;e.preventDefault();if(await Lock.prompt({popup:true,title:'Admin',sub:'관리 페이지 비밀번호를 입력하세요'}))location.href=adm.getAttribute('href')});
  const bc=document.getElementById('bcard');
  if(bc){const find=el=>D.collabs.find(c=>(c.id||c.brand)===el.dataset.co);
    $$('.bchip').forEach(el=>{if(el.closest('[aria-hidden="true"]'))el.tabIndex=-1;
      if(bc.parentNode!==document.body)document.body.appendChild(bc);/* 브랜드 줄 바깥에 띄워 잘리지 않게 */
      const show=()=>{const c=find(el);if(!c)return;bc.innerHTML=brandHTML(c,false);bc.hidden=false;const r=el.getBoundingClientRect(),w=bc.offsetWidth,h=bc.offsetHeight;
        const Z=ZM(),W2=w*Z,H2=h*Z;const x=Math.max(12,Math.min(r.left,innerWidth-W2-12));const below=r.bottom+10+H2<innerHeight-8;bc.style.left=x/Z+'px';bc.style.top=(below?r.bottom+10:Math.max(8,r.top-H2-10))/Z+'px'};
      el.addEventListener('mouseenter',show);el.addEventListener('focus',show);
      el.addEventListener('mouseleave',()=>bc.hidden=true);el.addEventListener('blur',()=>bc.hidden=true);
      el.onclick=()=>{const c=find(el);if(!c)return;bc.hidden=true;openModal(head(c.brand)+brandHTML(c,true),{wide:true});$$('#mbody [data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)))}})}
  if(PREVIEW){try{const y=sessionStorage.getItem('pfY');if(y){sessionStorage.removeItem('pfY');setTimeout(()=>scrollTo(0,+y),60)}}catch(e){}}
  const top=$('#top');addEventListener('scroll',()=>top.classList.toggle('solid',scrollY>40),{passive:true});
  $$('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));
  $$('[data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)));
  $$('[data-cv]').forEach(b=>b.onclick=()=>nav(()=>careerModal(C.find(x=>x.id===b.dataset.cv),W)));
  $$('[data-full]').forEach(b=>b.onclick=()=>nav(()=>openFull(b.dataset.full,C,W)));
  const wg=$('#wG'),wm=$('#wMore');/* 처음엔 일부만 */if(wg&&wm){wg.classList.add('clip');const n=wm.querySelector('b').textContent,sp=wm.querySelector('span'),sm=wm.querySelector('small');wm.setAttribute('aria-expanded','false');wm.onclick=()=>{const open=wg.classList.toggle('clip')===false;wm.setAttribute('aria-expanded',String(open));wm.classList.toggle('on',open);sp.innerHTML=open?'줄이기':`<b>${n}</b>개 더보기`;sm.textContent=open?'대표 5개만 다시 보기':'대표 5개만 먼저 보여요';if(!open){const sec=wg.closest('section');if(sec&&sec.getBoundingClientRect().top<0)sec.scrollIntoView({block:'start'})}}}
  $$('.rail').forEach(r=>{const sc=r.querySelector('.rail-s');r.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>sc.scrollBy({left:+b.dataset.rl*sc.clientWidth*.8,behavior:'smooth'}))});
  const bindCW=()=>$$('[data-cw]').forEach(b=>b.onclick=()=>{const c=C.find(x=>x.id===b.dataset.cw);const ws=W.filter(w=>c.works.includes(w.id));openModal(head(c.title,per(c))+`<div class="works">${wcards(ws)}</div>`,{wide:true});$$('#mbody [data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)))});bindCW();
  const ct=$('#cT');if(ct)ct.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',ct).forEach(x=>x.classList.toggle('on',x===b));$('#cTl').innerHTML=b.dataset.v==='전체'?tlc(C):tl(C.filter(c=>c.type===b.dataset.v));bindCW()};
  const f={k:'전체',p:''};const ap=()=>$$('#wG .wk').forEach(x=>x.style.display=(f.k==='전체'||x.dataset.k===f.k)&&(!f.p||x.dataset.p===f.p)?'':'none');
  const unclip=()=>{const g=$('#wG');if(g)g.classList.remove('clip');const mm=$('#wMore');if(mm)mm.hidden=true};
  const wk=$('#wK');if(wk)wk.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',wk).forEach(x=>x.classList.toggle('on',x===b));f.k=b.dataset.v;unclip();ap()};
  const wp=$('#wP');if(wp)wp.onchange=()=>{f.p=wp.value;unclip();ap()};
  $$('[data-sv]').forEach(b=>b.onclick=()=>schoolModal((D.school||[]).find(x=>x.id===b.dataset.sv)));
  $$('.toolrow .tl').forEach(b=>b.onclick=()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(o))});
  if($('#pFmt'))chart('pFmt',{type:'bar',data:{labels:D.formats.map(x=>x.format),datasets:[{label:'평균 조회',data:D.formats.map(x=>x.avg),backgroundColor:D.formats.map((_,i)=>i?'#bdb9b1':getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#121212'),borderRadius:6}]},options:{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{callback:v=>fmtN(v)}},y:{grid:{display:false}}}}});
  if($('#pFol')){const F=D.followers;const fp=[...new Set(F.map(x=>x.platform))];const ds=[...new Set(F.map(x=>x.date))];chart('pFol',{type:'line',data:{labels:ds.map(d=>fmtD(d).slice(2)),datasets:fp.map(p=>({label:p,data:ds.map(d=>{const x=F.find(y=>y.platform===p&&y.date===d);return x?+x.count:null}),borderColor:PLAT_C[p]||'#121212',backgroundColor:PLAT_C[p]||'#121212',spanGaps:true,tension:.3}))}})}
  const links=$$('#pnav a');const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
  $$('section[id]').forEach(s=>obs.observe(s));
  
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kw]');if(b)workModal((D.works||[]).find(x=>x.id===b.dataset.kw))});
function workModal(w){if(!w)return;const m=w.metrics;
  openModal(head(w.title,`${esc(w.kind||'')} · ${esc((w.plat||[]).length>1?w.plat.map(x=>x.p).join(' · '):(w.platform||''))} · ${w.channel==='other'?esc(w.account||'브랜드·기관 계정'):'개인 계정'} · ${fmtD(w.uploadDate)}`)+`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start"><div class="stack">${media(w.url,w._imgs,w._v)}${(w.links||[]).length?`<div class="row" style="gap:6px">${w.links.map(x=>`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.platform)}에서 보기 ↗</a>`).join('')}</div>`:''}${w.tpl?`<div class="card tplbox"><h4>템플릿 운영 기록</h4><p class="sm mut" style="margin-top:4px">한 번 만든 틀로 반복 운영한 시리즈예요${w.tpl.ongoing?' · 지금도 계속 발행 중이라 편수는 늘어나요':''}</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;margin-top:10px">${[[w.tpl.count+(w.tpl.ongoing?'+':'')+'편',w.tpl.ongoing?'지금도 발행 중':'운영 게시물'],[fmtN(w.tpl.avg),'평균 조회'],w.tpl.avgS?[fmtN(w.tpl.avgS),'평균 저장']:null,w.tpl.avgSh?[fmtN(w.tpl.avgSh),'평균 공유']:null,w.tpl.ongoing?null:[fmtN(w.tpl.total),'총 조회수'],w.tpl.period?[w.tpl.period,'운영 기간']:null,w.tpl.time?[w.tpl.time,'제작 시간']:null].filter(Boolean).map(([v,l])=>`<div><b style="font-size:18px">${esc(String(v))}</b><div class="sm mut">${l}</div></div>`).join('')}</div>${(w.tpl.best||[]).length?`<div class="row" style="gap:6px;margin-top:12px">${w.tpl.best.filter(b=>/^https:\/\//.test(b.url)).map((b,i)=>`<a class="btn sm" href="${esc(b.url)}" target="_blank" rel="noopener">대표작 ${i+1}${b.views?' · '+fmtN(b.views):''} ↗</a>`).join('')}</div>`:''}</div>`:''}${w.template?(()=>{const K=(D.works||[]).filter(x=>x.templateId===w.id);return K.length?`<div class="card tplbox"><h4>👑 이 템플릿으로 만든 게시물 ${K.length}개</h4><div class="stack" style="gap:4px;margin-top:8px">${K.map(x=>`<button class="btn ghost sm" style="justify-content:space-between;width:100%" data-kw="${x.id}"><span>${esc(x.title)}</span><span class="mut">${fmtN(x.metrics.views||0)}</span></button>`).join('')}</div></div>`:''})():''}</div>
  <div class="stack"><div class="row" style="gap:4px">${w.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div>
  ${caseBody(w)}
  ${w.regret?`<div class="lesson"><h4>아쉬웠던 점과 배운 것</h4><p style="margin-top:6px">${esc(w.regret)}</p></div>`:''}
  ${(w._plans||[]).length?`<div><h4>기획안 · 콘티</h4>${w._plans.map((u,i)=>`<a class="sm" style="display:block" href="${esc(u)}" target="_blank" rel="noopener">기획 자료 ${i+1} 열기</a>`).join('')}</div>`:''}
  ${w.career?`<p class="sm mut">활동: ${esc(w.career)}</p>`:''}${w.product?`<p class="sm mut">제품: ${esc(w.product)}</p>`:''}</div></div>`,{wide:true})}
function panel(k){const p=D.profile;if(k==='mediakit')return;
  if(k==='intro')openModal(head('자기소개')+`<p style="white-space:pre-wrap;font-size:17px;line-height:1.8">${esc(p.intro||p.bio||'')}</p>`);
  if(k==='edu')openModal(head('학력')+((p.education||[]).length?`<div class="edu">${p.education.map(e=>`<div><span><b>${esc(e.school)}</b> ${esc(e.major||'')}</span><span class="mut nowrap">${esc(e.period||'')}</span></div>`).join('')}</div>`:'<p class="mut">학력 정보가 아직 없어요.</p>'));
  if(k==='contact'){const L=(p.sns||[]).filter(x=>x.handle||x.url);
    const row=(pl,val,href,copy)=>`<div class="ct">${href?`<a class="cl" href="${esc(href)}"${/^https/.test(href)?' target="_blank" rel="noopener"':''}><span class="pl">${esc(pl)}</span><b>${esc(val)}</b></a>`:`<span class="cl"><span class="pl">${esc(pl)}</span><b>${esc(val)}</b></span>`}${copy?`<button class="btn sm" type="button" data-copy="${esc(val)}">복사</button>`:(href?'<span class="go" aria-hidden="true">↗</span>':'')}</div>`;
    const rows=[p.email?row('이메일',p.email,'mailto:'+p.email,true):'',p.phone?row('전화',p.phone,'tel:'+p.phone.replace(/[^0-9+]/g,''),true):'',...L.map(x=>row(x.platform||'SNS',x.handle||x.url,/^https:\/\//.test(x.url||'')?x.url:'',false))].join('');
    openModal(head('연락하기','편하게 연락 주세요')+(rows?`<div class="cts">${rows}</div>`:'<p class="mut">연락처가 아직 없어요.</p>'));
    $$('#mbody [data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='복사됨 ✓'}catch(e){b.textContent='길게 눌러 복사'}setTimeout(()=>b.textContent='복사',1600)})}
}
async function mediakit(){const p=D.profile,W=(D.works||[]).filter(w=>w.channel!=='other'&&w.metrics.views);const views=W.reduce((s,w)=>s+w.metrics.views,0);const er=W.length?(W.reduce((s,w)=>s+w.er,0)/W.length).toFixed(1):0;const fol={};(D.followers||[]).forEach(f=>fol[f.platform]=f);const photo=await src(p.photo);
  openModal(`<div class="mk">${head('Media Kit')}<div class="row" style="gap:18px;flex-wrap:nowrap">${photo?`<img src="${esc(photo)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover">`:''}<div><h2>${esc(p.name)}</h2><p class="mut">${(p.sns||[]).map(s=>esc(s.platform+' '+s.handle)).join(' · ')}</p><p style="color:var(--ac2)">${esc(p.tagline||'')}</p></div></div>
  <div class="kpis" style="margin-top:22px">${Object.values(fol).map(f=>`<div class="card kpi"><div class="l">${esc(f.platform)} 팔로워</div><div class="v">${fmtN(f.count)}</div></div>`).join('')}<div class="card kpi"><div class="l">누적 조회</div><div class="v">${fmtN(views)}</div></div><div class="card kpi"><div class="l">평균 조회</div><div class="v">${fmtN(W.length?Math.round(views/W.length):0)}</div></div><div class="card kpi"><div class="l">평균 참여율</div><div class="v">${er}%</div></div></div>
  ${(D.formats||[]).length?`<h4 style="margin-top:20px">강한 형식</h4><p>${D.formats.slice(0,3).map(f=>esc(f.format)+' · 평균 '+fmtN(f.avg)).join('  /  ')}</p>`:''}
  ${W.length?`<h4 style="margin-top:16px">대표 콘텐츠</h4>${W.slice().sort((a,b)=>b.metrics.views-a.metrics.views).slice(0,3).map(w=>`<p>· ${esc(w.title)} — ${fmtN(w.metrics.views)}회</p>`).join('')}`:''}
  <h4 style="margin-top:16px">함께한 브랜드 ${(D.collabs||[]).length}</h4><p>${(D.collabs||[]).map(c=>esc(c.brand.replace(/\s*\(.*\)/,''))).join(' · ')}</p>
  ${p.email?`<h4 style="margin-top:16px">문의</h4><p>${esc(p.email)}</p>`:''}</div>`,{wide:true})}
render().catch(e=>{console.error(e);document.getElementById('pf').innerHTML='<section class="cover"><div class="cin"><p class="mut">불러오지 못했어요.</p></div></section>'});
/* 글 속 사진 크게 보기 (닫으면 보던 창으로) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-rimg]');if(!b)return;e.preventDefault();e.stopPropagation();const u=b.dataset.rimg,cap=b.dataset.cap||'';nav(()=>{openModal(`<div class="phv"><img src="${esc(u)}" alt="${esc(cap)}">${cap?`<p class="sm mut" style="margin-top:8px">${esc(cap)}</p>`:''}<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm" id="phB">돌아가기</button></div></div>`,{wide:true});$('#phB').onclick=()=>UI.closeModal()})},true);

/* ---- 미리보기에서 사진 직접 배치: 넣기 · 끌어서 옮기기 · 크기 · 자르기 · 캡션 ---- */
let FGE=null;
document.addEventListener('paste',e=>{if(!PREVIEW||!FGE||!document.querySelector('#mbody.fged'))return;const fs=[...((e.clipboardData||{}).items||[])].filter(x=>x.kind==='file'&&/^image\//.test(x.type)).map(x=>x.getAsFile());if(!fs.length)return;e.preventDefault();FGE.add(fs)});
function figEdit(c,W,secs,AUTO){const car=St.S.careers.find(x=>x.id===c.id);const mb=$('#mbody');if(!car||!mb||!secs.length)return;mb.classList.add('fged');
  const T=(m,ms)=>UI.toast(m,ms);
  const scroller=()=>{let e=mb;while(e&&e!==document.body){const st=getComputedStyle(e);if(e.scrollHeight>e.clientHeight+2&&/(auto|scroll)/.test(st.overflowY))return e;e=e.parentElement}return document.scrollingElement};
  const figs=()=>{car.cs=car.cs||{};if(!(car.cs.figs||[]).length&&AUTO.length)car.cs.figs=AUTO.filter(a=>a.id).map(a=>Object.assign({cap:''},a));return car.cs.figs=car.cs.figs||[]};
  const redraw=async()=>{await St.saveNow('careers');c.cs=c.cs||{};c.cs.figs=JSON.parse(JSON.stringify(car.cs.figs||[]));c._fg=[];for(const f of c.cs.figs)c._fg.push(Object.assign({},f,{u:await src(f.id)}));const sc=scroller(),y=sc?sc.scrollTop:0;careerModal(c,W);const s2=scroller();if(s2)s2.scrollTop=y};
  let curK=secs[0];
  const add=async(files,k,side)=>{files=[...files].filter(f=>f&&/^image\//.test(f.type||''));if(!files.length)return;T('사진 넣는 중…');const F=figs();for(const f of files){const im=St.shrink?await St.shrink(f,1600):f;F.push({id:await St.putFile(im),sec:k||curK,side:side||'r',w:40,cap:''})}await redraw();T('넣었어요 · 사진을 끌어서 옮기고, 모서리를 끌어 크기를 바꿔요',3500)};
  FGE={add:fs=>add(fs,curK,'r')};
  {const tip=document.createElement('p');tip.className='fg-tip';tip.innerHTML='<b>사진 편집 중 (미리보기에서만 보여요)</b> 칸마다 <b>＋ 사진</b>으로 넣거나, 칸에 마우스를 올리고 <b>Ctrl+V</b> · 사진을 <b>끌면 그대로 따라오면서</b> 문단·박스 사이 원하는 자리(왼쪽 · 가운데 · 오른쪽)에 들어가요 · 분홍 <b>모서리</b>를 끌어 크기 조절';const hd=mb.querySelector('.mhead');if(hd)hd.after(tip);else mb.prepend(tip)}
  $$('#mbody .cdl > div[data-k]').forEach(r=>{const k=r.dataset.k,dd=r.querySelector('dd'),dt=r.querySelector('dt');
    const b=document.createElement('button');b.type='button';b.className='fg-add';b.textContent='＋ 사진';b.title='이 칸에 사진 넣기';
    b.onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=()=>add(i.files,k,'r');i.click()};(dt||r).appendChild(b);
    r.addEventListener('pointerenter',()=>{curK=k});
    dd.addEventListener('dragover',e=>{if([...(e.dataTransfer.types||[])].includes('Files')){e.preventDefault();r.classList.add('fg-drop')}});dd.addEventListener('dragleave',()=>r.classList.remove('fg-drop'));
    dd.addEventListener('drop',e=>{r.classList.remove('fg-drop');if(!(e.dataTransfer.files||[]).length)return;e.preventDefault();const rc=dd.getBoundingClientRect(),fx=(e.clientX-rc.left)/rc.width;add(e.dataTransfer.files,k,fx<.34?'l':fx>.66?'r':'c')})});
  /* 끌기: 사진이 손가락·마우스를 따라 글 사이를 실제로 움직이고, 글이 바로 다시 흐름 */
  const drag=(e,make,drop)=>{e.preventDefault();const x0=e.clientX,y0=e.clientY;let on=false,fig=null,cur=null,lx=x0,ly=y0,raf=0;const sc=scroller();
    const rowsAll=()=>$$('#mbody .cdl > div[data-k]');
    const place=()=>{raf=0;if(!fig)return;const R=rowsAll();if(!R.length)return;let row=R.find(r=>{const b=r.getBoundingClientRect();return ly>=b.top&&ly<=b.bottom});
      if(!row){row=R.reduce((a,r)=>{const b=r.getBoundingClientRect(),d=Math.min(Math.abs(ly-b.top),Math.abs(ly-b.bottom));return !a||d<a.d?{r,d}:a},null).r}
      const dd=row.querySelector('dd');const blocks=[...dd.children].filter(x=>x!==fig&&!x.matches('figure.nwp,.ctbm'));let at=blocks.findIndex(b=>{const r=b.getBoundingClientRect();return ly<r.top+r.height/2});if(at<0)at=blocks.length;
      const db=dd.getBoundingClientRect(),fx=(lx-db.left)/db.width,side=fx<.34?'l':fx>.66?'r':'c';
      const key=row.dataset.k+'|'+at+'|'+side;if(key===cur)return;cur=key;
      fig.classList.remove('l','c','r');fig.classList.add(side);const ref=blocks[at];if(ref)dd.insertBefore(fig,ref);else{const ct=dd.querySelector(':scope > .ctbm');dd.insertBefore(fig,ct||null)}
      $$('#mbody .fg-drop').forEach(x=>x!==row&&x.classList.remove('fg-drop'));row.classList.add('fg-drop');fig._t={k:row.dataset.k,at,side}};
    const as=setInterval(()=>{if(!on||!sc)return;const r=sc===document.scrollingElement?{top:0,bottom:innerHeight}:sc.getBoundingClientRect();const d=ly<r.top+70?-1:ly>r.bottom-70?1:0;if(d){sc.scrollTop+=d*14;if(!raf)raf=requestAnimationFrame(place)}},30);
    const mv=ev=>{lx=ev.clientX;ly=ev.clientY;if(!on&&Math.hypot(lx-x0,ly-y0)<6)return;if(!on){on=true;fig=make();fig.classList.add('fg-live');document.body.classList.add('fg-dragging')}if(!raf)raf=requestAnimationFrame(place)};
    const up=()=>{clearInterval(as);cancelAnimationFrame(raf);document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);document.body.classList.remove('fg-dragging');$$('#mbody .fg-drop').forEach(x=>x.classList.remove('fg-drop'));
      if(!on)return;if(fig)fig.classList.remove('fg-live');const t=fig&&fig._t;if(t)drop(t.k,t.at,t.side);else redraw()};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)};
  const idxOf=el=>{if(el.dataset.fi!=null)return +el.dataset.fi;const b=el.querySelector('[data-ph]');const id=b?(c.photos||[])[+b.dataset.ph]:null;return figs().findIndex(f=>f.id===id)};
  /* 편집 중엔 사진을 눌러도 크게 보기 대신 편집 */
  mb.addEventListener('click',e=>{const f=e.target.closest('figure.nwp,.cph .cph-i');if(f&&!e.target.closest('.fg-bar,.fg-cap'))e.stopPropagation(),e.preventDefault()},true);
  $$('#mbody figure.nwp').forEach(fg=>{if(fg.closest('.cph'))return;
    fg.classList.add('edt');fg.insertAdjacentHTML('beforeend',`<div class="fg-bar" role="toolbar" aria-label="사진 편집"><button type="button" data-s="l" title="왼쪽 (글이 오른쪽으로 흘러요)">왼쪽</button><button type="button" data-s="c" title="가운데 (글 아래 한 줄 전체)">가운데</button><button type="button" data-s="r" title="오른쪽 (글이 왼쪽으로 흘러요)">오른쪽</button><button type="button" data-t="crop">자르기</button><button type="button" data-t="cap">캡션</button><button type="button" data-t="del" title="이 칸에서 사진 빼기">빼기</button></div><span class="fg-rs" title="끌어서 크기 조절" aria-hidden="true"></span>`);
    fg.querySelector('.fg-bar').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();e.preventDefault();const i=idxOf(fg);const F=figs();const f=F[i];if(!f)return;
      if(b.dataset.s){f.side=b.dataset.s;if(f.side==='c'&&f.w<50)f.w=70;if(f.side!=='c'&&f.w>60)f.w=40;return redraw()}
      if(b.dataset.t==='del'){F.splice(i,1);return redraw()}
      if(b.dataset.t==='cap'){if(fg.querySelector('.fg-cap'))return;const inp=document.createElement('input');inp.className='fg-cap';inp.value=f.cap||'';inp.placeholder='사진 아래 설명 (Enter로 저장)';fg.appendChild(inp);inp.focus();const done=()=>{f.cap=inp.value.trim();redraw()};inp.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();inp.onblur=null;done()}if(ev.key==='Escape'){ev.stopPropagation();inp.remove()}};inp.onblur=done;return}
      if(b.dataset.t==='crop')cropFig(f.id,nid=>{if(!f.o)f.o=f.id;f.id=nid;redraw()},f.o?()=>{f.id=f.o;delete f.o;redraw()}:null)});
    /* 크기: 모서리 끌기 */
    const rs=fg.querySelector('.fg-rs');rs.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const i=idxOf(fg),F=figs(),f=F[i];if(!f)return;const dd=fg.closest('dd')||fg.parentElement;const W0=dd.getBoundingClientRect().width,w0=fg.getBoundingClientRect().width,x0=e.clientX;const dir=fg.classList.contains('r')?-1:1;rs.setPointerCapture(e.pointerId);
      const mv=ev=>{const w=Math.max(15,Math.min(100,Math.round((w0+dir*(ev.clientX-x0))/W0*100)));fg.style.setProperty('--fw',w+'%');fg.dataset.nw=w};
      const up=()=>{rs.removeEventListener('pointermove',mv);rs.removeEventListener('pointerup',up);if(fg.dataset.nw){f.w=+fg.dataset.nw;redraw()}};rs.addEventListener('pointermove',mv);rs.addEventListener('pointerup',up)});
    /* 옮기기: 사진을 끌어서 다른 칸 · 왼쪽 · 가운데 · 오른쪽 */
    const im=fg.querySelector('img');if(im)im.draggable=false;
    fg.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.fg-bar,.fg-rs,.fg-cap'))return;const i0=idxOf(fg);drag(e,()=>fg,(k,at,side)=>{const F=figs();const f=F[i0];if(!f)return redraw();f.sec=k;f.at=at;if(f.side!==side){f.side=side;if(side==='c'&&f.w<50)f.w=70;if(side!=='c'&&f.w>60)f.w=40}redraw()})})});
  /* 아래 사진 모음에 있는 사진도 끌어서 글 사이로 */
  $$('#mbody .cph .cph-i').forEach(b=>{b.classList.add('fg-src');b.title='끌어서 글 사이에 넣기';const im2=b.querySelector('img');if(im2)im2.draggable=false;
    b.addEventListener('pointerdown',e=>{if(e.button)return;drag(e,()=>{const f=document.createElement('figure');f.className='nwp fg r';f.style.setProperty('--fw','40%');f.innerHTML=`<span class="cph-i"><img src="${esc(im2?im2.src:'')}" alt=""></span>`;return f},(k,at,side)=>{const id=(c.photos||[])[+b.dataset.ph];if(!id)return redraw();figs().push({id,sec:k,at,side,w:side==='c'?70:40,cap:''});redraw()})})});
  if($('#mbody .cph .cph-i'))$('#mbody .cph').insertAdjacentHTML('beforebegin','<p class="fg-tip" style="margin:8px 0">아래 사진도 끌어서 글 사이에 넣을 수 있어요</p>')}
/* 자르기 창 */
function cropFig(id,done,orig){const ov=document.createElement('div');ov.className='fg-crop-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','사진 자르기');
  ov.innerHTML=`<div class="fg-crop-box"><div class="row between"><b>사진 자르기</b><span class="sm mut">흰 틀을 끌어 옮기고, 모서리로 크기 조절</span></div><div class="fg-crop-st"><div class="fg-crop-w"><img alt=""><div class="fg-crop-r"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div><div class="row" style="gap:6px;justify-content:flex-end">${orig?'<button type="button" class="btn sm" data-o>원본으로</button><span style="flex:1"></span>':''}<button type="button" class="btn sm" data-x>취소</button><button type="button" class="btn sm pri" data-ok>자르기 적용</button></div></div>`;
  document.body.appendChild(ov);const q=x=>ov.querySelector(x);const img=q('img'),cb=q('.fg-crop-r');src(id).then(u=>img.src=u);
  let C={x:.1,y:.1,w:.8,h:.8};const place=()=>{cb.style.left=C.x*100+'%';cb.style.top=C.y*100+'%';cb.style.width=C.w*100+'%';cb.style.height=C.h*100+'%'};place();
  cb.addEventListener('pointerdown',e=>{e.preventDefault();const r=img.getBoundingClientRect(),h=e.target.dataset.h,s0={...C},x0=e.clientX,y0=e.clientY;cb.setPointerCapture(e.pointerId);
    const mv=ev=>{const dx=(ev.clientX-x0)/r.width,dy=(ev.clientY-y0)/r.height,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
      if(!h){C.x=cl(s0.x+dx,0,1-s0.w);C.y=cl(s0.y+dy,0,1-s0.h)}else{let x1=s0.x,y1=s0.y,x2=s0.x+s0.w,y2=s0.y+s0.h;if(h.includes('w'))x1=cl(x1+dx,0,x2-.05);if(h.includes('e'))x2=cl(x2+dx,x1+.05,1);if(h.includes('n'))y1=cl(y1+dy,0,y2-.05);if(h.includes('s'))y2=cl(y2+dy,y1+.05,1);C={x:x1,y:y1,w:x2-x1,h:y2-y1}}place()};
    const up=()=>{cb.removeEventListener('pointermove',mv);cb.removeEventListener('pointerup',up)};cb.addEventListener('pointermove',mv);cb.addEventListener('pointerup',up)});
  const close=()=>{ov.remove();document.removeEventListener('keydown',ek,true)};const ek=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}};document.addEventListener('keydown',ek,true);
  q('[data-x]').onclick=close;if(q('[data-o]'))q('[data-o]').onclick=()=>{close();orig()};
  q('[data-ok]').onclick=async()=>{const b=q('[data-ok]');b.disabled=true;b.textContent='자르는 중…';try{const f=await St.getFile(id);const bm=await createImageBitmap(f.blob);const sx=Math.round(C.x*bm.width),sy=Math.round(C.y*bm.height),sw=Math.max(1,Math.round(C.w*bm.width)),sh=Math.max(1,Math.round(C.h*bm.height));
    const cv=document.createElement('canvas');cv.width=sw;cv.height=sh;cv.getContext('2d').drawImage(bm,sx,sy,sw,sh,0,0,sw,sh);const png=/png/.test(f.type||'');const bl=await new Promise(r=>cv.toBlob(r,png?'image/png':'image/jpeg',.9));
    const nid=await St.putFile(new File([bl],(f.name||'photo').replace(/\.\w+$/,'')+(png?'-crop.png':'-crop.jpg'),{type:bl.type}));close();done(nid);UI.toast('잘랐어요 · 다시 자르기에서 "원본으로" 되돌릴 수 있어요',3200)}catch(e){UI.toast('자르기에 실패했어요');b.disabled=false;b.textContent='자르기 적용'}}}

/* ---- 미리보기: 계정의 '함께한 브랜드' 숫자 · 문구 직접 수정 ---- */
function brnEdit(c,W){const car=St.S.careers.find(x=>x.id===c.id);const w=$('#mbody .brnw');if(!car||!w||w.querySelector('.brn-f'))return;const cs=car.cs=car.cs||{};
  const auto=brandsOf(c).length;w.insertAdjacentHTML('beforeend',`<div class="brn-f"><label>제목<input id="brnL" value="${esc(cs.brandL||'')}" placeholder="${esc(c.acct?'누구와 · 함께한 브랜드':'함께한 브랜드')}"></label><label>숫자 (곳)<input id="brnN" inputmode="numeric" value="${esc(String(cs.brandN||''))}" placeholder="자동: ${auto}"></label><div class="row" style="gap:6px"><button type="button" class="btn sm pri" id="brnOk">저장</button><button type="button" class="btn sm ghost" id="brnX">취소</button></div><p class="sm mut">숫자를 비우면 연결된 협찬 기록 수(${auto})로 자동 계산돼요</p></div>`);
  $('#brnN').focus();$('#brnX').onclick=()=>w.querySelector('.brn-f').remove();
  $('#brnOk').onclick=async()=>{const n=+String($('#brnN').value).replace(/[^\d]/g,'')||0;cs.brandN=n||'';cs.brandL=$('#brnL').value.trim();await St.saveNow('careers');c.cs=c.cs||{};c.cs.brandN=n||undefined;c.cs.brandL=cs.brandL||undefined;UI.toast('바꿨어요 · 포트폴리오 발행을 눌러야 공개 포폴에도 나와요',3200);careerModal(c,W)}}
/* ---- 미리보기: 맨 밑 흐르는 브랜드 줄에 직접 추가 · 빼기 ---- */
function brandBandEdit(){const sec=document.getElementById('collabs');if(!sec||sec.querySelector('.bb-ed'))return;const se=St.S.settings;const PB=()=>{const P=se.pfBrands=se.pfBrands||{};P.extra=P.extra||[];P.hide=P.hide||[];return P};
  const save=async()=>{await St.saveNow('settings');try{sessionStorage.setItem('pfY',String(scrollY))}catch(e){}location.reload()};
  const nm=b=>String(b||'').replace(/\s*\(.*\)/,'').trim();
  /* 지금 보이는 브랜드 + 뺀 브랜드 전부 */
  const shown=(D.collabs||[]).map(b=>({id:b.id||b.brand,brand:nm(b.brand),extra:!!b.extra,paid:!!b.paid}));
  const hidden=PB().hide.map(id=>{const c=(St.S.collabs||[]).find(x=>x.id===id);const e=PB().extra.find(x=>x.id===id);return c||e?{id,brand:nm((c||e).brand)}:null}).filter(Boolean);
  const item=(b,h)=>`<li class="bb-i${h?' off':''}"><span>${esc(b.brand)}${b.extra?' <small>직접 추가</small>':''}${b.paid?' <small>유가</small>':''}</span><button type="button" class="bb-b" data-${h?'show':'del'}="${esc(b.id)}">${h?'다시 보이기':'빼기'}</button></li>`;
  sec.querySelector('.wrap').insertAdjacentHTML('beforeend',`<div class="bb-ed"><p class="fg-tip" style="margin:12px 0 8px"><b>브랜드 목록 편집 (미리보기에서만 보여요)</b> 여기서 넣고 빼면 아래 흐르는 줄에 바로 반영돼요</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><input id="bbIn" placeholder="브랜드 이름 (여러 개는 쉼표로: 토리든, 라운드랩)" style="flex:1;min-width:220px"><button type="button" class="btn sm pri" id="bbAdd">추가</button></div>
    <p class="sm mut" style="margin:12px 0 6px">보이는 브랜드 ${shown.length}개</p><ul class="bb-list">${shown.map(b=>item(b,false)).join('')}</ul>
    ${hidden.length?`<p class="sm mut" style="margin:12px 0 6px">뺀 브랜드 ${hidden.length}개</p><ul class="bb-list">${hidden.map(b=>item(b,true)).join('')}</ul>`:''}</div>`);
  const add=()=>{const names=$('#bbIn').value.split(/[,，\n]/).map(x=>x.trim()).filter(Boolean);if(!names.length)return;const P=PB();const have=new Set(shown.map(b=>b.brand.toLowerCase()));let n=0;
    names.forEach(x=>{if(have.has(x.toLowerCase()))return;have.add(x.toLowerCase());P.extra.push({id:'xb_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),brand:x});n++});
    if(!n){UI.toast('이미 있는 브랜드예요');return}save()};
  $('#bbAdd').onclick=add;$('#bbIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
  sec.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del,P=PB();const ex=P.extra.findIndex(x=>x.id===id);if(ex>=0)P.extra.splice(ex,1);else if(!P.hide.includes(id))P.hide.push(id);save()});
  sec.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{const P=PB();P.hide=P.hide.filter(x=>x!==b.dataset.show);save()});
  sec.classList.add('bb-editing')}

/* ---- 미리보기: 콘텐츠 수 직접 입력 (다 안 올린 경우) ---- */
function wnEdit(c,W,auto){const car=St.S.careers.find(x=>x.id===c.id);const b=$('#wnEd');if(!car||!b||$('#wnF'))return;const cs=car.cs=car.cs||{};
  b.insertAdjacentHTML('afterend',`<span id="wnF" class="row" style="gap:6px;flex-wrap:wrap"><input id="wnN" value="${esc(String(cs.workN||''))}" placeholder="자동: ${auto}" style="width:110px;font:inherit;font-size:14px;padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc)"><span class="sm mut">개 · 예: 55 또는 55+ · 비우면 올린 개수(${auto})</span><button type="button" class="btn sm pri" id="wnOk">저장</button></span>`);$('#wnN').focus();
  const ok=async()=>{const v=String($('#wnN').value).replace(/[^\d+]/g,'').replace(/\+(?=.)/g,'');cs.workN=/^\d+\+?$/.test(v)&&+v.replace('+','')?v:'';await St.saveNow('careers');c.cs=c.cs||{};c.cs.workN=cs.workN||undefined;UI.toast('바꿨어요 · 포트폴리오 발행을 눌러야 공개 포폴에도 나와요',3200);careerModal(c,W)};
  $('#wnOk').onclick=ok;$('#wnN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok()}}}
})();

