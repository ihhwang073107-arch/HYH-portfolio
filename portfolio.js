/* 포트폴리오 사이트: data/portfolio.json(발행본) 또는 같은 브라우저의 관리 데이터(#preview)를 읽어 그림 */
(function(){
const St=Store,{esc,fmtN,fmtD}=St;
const {$,$$,openModal,head,slider,player,media,chart,PLAT_C}=UI;
let D=null,PREVIEW=false;const R={};// 파일 주소 캐시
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
  const W=D.works||[];for(const w of W){w._t=await src(w.thumb);w._imgs=[];for(const i of w.images||[])w._imgs.push(await src(i));w._v=await src(w.video);if(!w._t)w._t=w._imgs[0]||St.linkThumb(w.url)}
  for(const x of D.products||[])x._p=await src(x.photo);
  for(const c of D.collabs||[])c._logo=c.logo?await src(c.logo):'';
  const C=(D.careers||[]).slice();/* 관리 사이트에서 정한 순서 그대로 */
  const honors=[];C.forEach(c=>{const seen=new Set();(c.honors||[]).forEach(h=>{const key=(h.label||'').replace(/['"‘’“”\s]/g,'');if(seen.has(key))return;seen.add(key);if(h.kind===NM.award||h.kind===NM.excellent||h.kind===NM.appoint)honors.push({c,h})})});
  window.__HON=honors;window.__NM=NM;
  const CASES=pickCases(W,C),PROJ=pickProjects(W,C);
  const show={projects:sec.cases!==false&&PROJ.length,tools:sec.tools!==false&&(D.tools||[]).length,cases:sec.cases!==false&&CASES.length,careers:sec.careers&&C.length,honors:sec.honors&&honors.length,fame:sec.fame&&W.some(w=>w.metrics.views),works:sec.works&&W.length,data:(sec.formats&&(D.formats||[]).length)||(sec.growth&&(D.followers||[]).length),collabs:sec.collabs&&(D.collabs||[]).length,products:sec.products&&(D.products||[]).length,trends:sec.trends&&(D.trends||[]).length};
  show.fame=false;/* 명예의 전당은 대표 케이스와 겹쳐서 포트폴리오에선 숨김 (관리 사이트엔 그대로) */
  Object.assign(show,{school:sec.school!==false&&(D.school||[]).length,certs:sec.certs!==false&&(D.certs||[]).length,apps:sec.apps!==false&&(D.apps||[]).length,essays:sec.essays!==false&&(D.essays||[]).length,docs:sec.docs!==false&&(D.docs||[]).length,refs:sec.refs!==false&&(D.refs||[]).length,ideas:sec.ideas!==false&&(D.ideas||[]).length,events:sec.events!==false&&(D.events||[]).length});
  for(const c of D.careers||[]){if(c.cs&&c.cs.cover)c.cs._c=await src(c.cs.cover)}
  for(const x of D.school||[]){x._c=x.cover?await src(x.cover):'';x._f=[];for(const f of x.files||[])x._f.push(await src(f))}for(const d of D.docs||[])d._f=await src(d.file);for(const c of D.certs||[])c._f=c.file?await src(c.file):'';for(const r of D.refs||[]){r._imgs=[];for(const x of r.images||[])r._imgs.push(await src(x))}for(const w of W){w._plans=[];for(const x of w.plans||[])w._plans.push(await src(x))}
  const NAVL={projects:'대표 프로젝트',tools:'툴',cases:'대표 케이스',school:'과제',certs:'자격증',apps:'도전 기록',essays:'자기소개서',docs:'자료',refs:'레퍼런스',ideas:'아이디어',events:'진행 중',careers:'경력',honors:'수상',fame:'명예의 전당',works:'콘텐츠',data:'성과',collabs:'브랜드',products:'제품 분석',trends:'트렌드'};
  const navHTML=()=>order.filter(k=>show[k]).map(k=>`<a href="#${k}">${NAVL[k]}</a>`).join('')+(sec.mediakit?'<a href="#mediakit">미디어킷</a>':'');
  const tot=D.totals&&D.totals.all||{views:0};
  const LY=Object.assign({x:0,y:0,scale:1,front:true,focus:25,btnAlign:'center',buttons:[{k:'intro',label:'자기소개',show:true},{k:'edu',label:'학력 · 약력',show:true},{k:'contact',label:'연락하기',show:true},{k:'mediakit',label:'미디어킷',show:false}],order:['careers','certs','honors','fame','works','data','collabs','products','trends','apps','essays','docs','refs','ideas','events']},D.layout||{});
  if(!LY.order.includes('cases'))LY.order=['cases',...LY.order];
  if(!LY.order.includes('projects'))LY.order.splice(LY.order.indexOf('cases'),0,'projects');
  if(!LY.order.includes('tools')){const i=LY.order.indexOf('careers');LY.order.splice(i<0?LY.order.length:i+1,0,'tools')}
  const order=LY.order.concat(['careers','certs','honors','fame','works','school','data','collabs','products','trends','apps','essays','docs','refs','ideas','events'].filter(k=>!LY.order.includes(k)));
  $('#pnav').innerHTML=navHTML();
  const blocks={
    projects:()=>projectsHTML(PROJ,W),
    cases:()=>casesHTML(CASES),
    tools:()=>toolsHTML(D.tools||[]),
    school:()=>`<section class="band" id="school"><div class="wrap"><h2>학교 과제 · 프로젝트</h2><p class="lead">수업에서 직접 기획하고 만든 결과물</p><div class="grid g3">${D.school.map(x=>`<div class="card sch">${x._c?`<div class="sch-c" style="background-image:url('${esc(x._c)}')"></div>`:''}<div class="row" style="gap:4px"><span class="tag ac">${esc(x.kind)}</span>${x.team?`<span class="tag">${esc(x.team)}</span>`:''}${x.grade?`<span class="tag ok">${esc(x.grade)}</span>`:''}</div><h3 style="margin-top:8px">${esc(x.title)}</h3><p class="sm mut">${esc([x.course,x.semester].filter(Boolean).join(' · '))}</p>${x.role?`<p class="sm" style="margin-top:8px"><b>역할</b> ${esc(x.role)}</p>`:''}${x.summary?`<p class="sm" style="margin-top:6px">${esc(x.summary)}</p>`:''}${x.feedback?`<p class="sm mut" style="margin-top:6px">“${esc(x.feedback)}”</p>`:''}<div class="row" style="gap:6px;margin-top:10px">${/^https:\/\//.test(x.url)?`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">보기 ↗</a>`:''}${x._f.map((u,i)=>`<a class="btn sm ghost" href="${esc(u)}" target="_blank" rel="noopener">파일 ${i+1}</a>`).join('')}</div></div>`).join('')}</div></div></section>`,
    certs:()=>`<section class="band alt" id="certs"><div class="wrap"><h2>자격증</h2><p class="lead">취득한 자격과 어학 성적</p><div class="certs">${D.certs.map(c=>`<div class="cert"><span class="tag">${esc(c.kind)}</span><h3>${esc(c.name)}</h3>${c.grade?`<p class="gr">${esc(c.grade)}</p>`:''}<p class="sm mut">${[c.issuer,c.date?fmtD(c.date):'',c.expiry?fmtD(c.expiry)+'까지':''].filter(Boolean).map(esc).join(' · ')}</p>${c._f?`<a class="sm" href="${esc(c._f)}" target="_blank" rel="noopener">자격증 보기</a>`:''}</div>`).join('')}</div></div></section>`,
    apps:()=>`<section class="band" id="apps"><div class="wrap"><h2>도전 기록</h2><p class="lead">지원하고, 떨어지고, 다시 붙은 과정까지</p><div class="stack">${D.apps.map(a=>`<div class="card"><div class="row between"><div><b>${esc(a.org)}</b> <span class="mut">${esc(a.title)}</span></div><div class="row">${a.category?`<span class="tag">${esc(a.category)}</span>`:''}${a.result?`<span class="tag ${a.result==='합격'?'ok':a.result==='불합격'?'bad':''}">${esc(a.result)}</span>`:'<span class="tag warn">진행 중</span>'}</div></div><div class="row" style="gap:4px;margin-top:8px">${a.stages.map(s=>`<span class="tag ${s.st==='합격'?'ok':s.st==='불합격'?'bad':''}">${esc(s.name)}${s.st&&s.st!=='예정'?' · '+esc(s.st):''}</span>`).join('<span class="dim">›</span>')}</div>${a.regret?`<p class="sm" style="margin-top:8px">아쉬웠던 점: ${esc(a.regret)}</p>`:''}${a.next?`<p class="sm mut">다음엔: ${esc(a.next)}</p>`:''}</div>`).join('')}</div></div></section>`,
    essays:()=>`<section class="band alt" id="essays"><div class="wrap"><h2>자기소개서</h2><p class="lead">실제로 제출한 글</p><div class="stack">${D.essays.map(e=>`<details class="card"><summary style="cursor:pointer"><b>${esc(e.q)}</b><div class="sm mut" style="margin-top:4px">${esc(e.org)}${e.result?' · '+esc(e.result):''}</div></summary><p style="white-space:pre-wrap;margin-top:12px">${esc(e.a)}</p></details>`).join('')}</div></div></section>`,
    docs:()=>`<section class="band" id="docs"><div class="wrap"><h2>자료</h2><p class="lead">이력서와 포트폴리오 파일</p><div class="grid g3">${D.docs.map(d=>`<a class="card" href="${esc(d._f)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span class="tag">${esc(d.kind)}</span><h3 style="margin:8px 0 4px">${esc(d.name)}</h3><p class="sm mut">${esc(d.version)} ${d.date?'· '+fmtD(d.date):''} · 열기 →</p></a>`).join('')}</div></div></section>`,
    refs:()=>`<section class="band alt" id="refs"><div class="wrap"><h2>레퍼런스 보드</h2><p class="lead">눈여겨본 콘텐츠와 배운 점</p><div class="grid g3">${D.refs.map(r=>`<div class="card">${r._imgs[0]?`<img src="${esc(r._imgs[0])}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;margin-bottom:10px">`:''}<div class="row" style="gap:4px">${r.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div><h3 style="margin:8px 0 4px">${esc(r.title||'레퍼런스')}</h3>${r.hook?`<p class="sm">후킹: ${esc(r.hook)}</p>`:''}${r.takeaway?`<p class="sm mut">${esc(r.takeaway)}</p>`:''}${/^https:\/\//.test(r.url)?`<a class="sm" href="${esc(r.url)}" target="_blank" rel="noopener">원본 보기</a>`:''}</div>`).join('')}</div></div></section>`,
    ideas:()=>`<section class="band" id="ideas"><div class="wrap"><h2>아이디어 노트</h2><p class="lead">다음에 만들 콘텐츠</p><div class="grid g3">${D.ideas.map(i=>`<div class="card"><span class="tag">${esc(i.status)}</span><h3 style="margin:8px 0 4px">${esc(i.title)}</h3>${i.hook?`<p class="sm">“${esc(i.hook)}”</p>`:''}${i.outline.length?`<ol class="sm mut" style="padding-left:18px;margin:6px 0">${i.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>`:''}<div class="row" style="gap:4px">${i.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div></div>`).join('')}</div></div></section>`,
    events:()=>`<section class="band alt" id="events"><div class="wrap"><h2>진행 중</h2><p class="lead">지금 준비하고 있는 일</p><div class="stack">${D.events.map(e=>`<div class="row between" style="border-top:1px solid var(--line);padding:12px 0"><span><span class="tag">${esc(e.tag)}</span> <b style="margin-left:6px">${esc(e.title)}</b></span><span class="mut nowrap">${fmtD(e.date)}</span></div>`).join('')}</div></div></section>`,
    careers:()=>careers(C),
    honors:()=>honorsHTML(honors),
    fame:()=>fame(W),
    works:()=>works(W),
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
      <figure class="subject${LY.front===false?' back':''}" id="subj"><div class="pos" style="translate:${+LY.x||0}vw ${+LY.y||0}vh;scale:${+LY.scale||1};--focus:${+LY.focus||25}%;--fade:${LY.fade!=null?+LY.fade:22}%">${photo?`<img src="${esc(photo)}" alt="${esc(p.name)}" id="subjImg" style="opacity:0">`:`<div class="arch"><span class="init">${esc((p.nameEn||p.name||'').slice(0,1))}</span></div>`}</div></figure></div>
    <div class="tri">${(p.coverWords||'Plan. Shoot. Prove.').split(/(?<=\.)\s+/).slice(0,3).map(w=>`<span>${esc(w)}</span>`).join('')}</div>
    ${(()=>{const hs=heroStats(p,C,W);return hs.length?`<div class="hl">${hs.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''})()}
    ${p.bio?`<p class="bio">${esc(p.bio)}</p>`:''}
    <div class="acts" style="justify-content:${LY.btnAlign==='left'?'flex-start':LY.btnAlign==='right'?'flex-end':'center'}">${LY.buttons.filter(b=>b.show).map((b,i)=>`<button class="btn ${i?'':'pri'}" data-panel="${esc(b.k)}">${esc(b.label)}</button>`).join('')}</div>
    <div class="sns">${(p.sns||[]).map(s=>/^https:\/\//.test(s.url||'')?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.platform)} ${esc(s.handle)}</a>`:`<span class="mut">${esc(s.platform)} ${esc(s.handle)}</span>`).join('')}</div></section>
  <div class="nums">${[[D.stats.careers,'활동','all'],[D.stats.awards,'수상','award'],[D.stats.excellent,'우수활동자 선정','excellent'],D.stats.certs?[D.stats.certs,'자격증','']:null,[D.stats.collabs,'브랜드 협업',''],tot.views?[fmtN(tot.views),'누적 조회수','']:null].filter(Boolean).map(([v,l,k])=>k?`<button type="button" class="num-b" data-full="${k}"><b>${v}</b><span>${l}</span><i class="num-go">전체 보기</i></button>`:`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <nav class="toc" aria-label="목차"><span class="toc-h">목차</span><ol>${order.filter(k=>show[k]&&blocks[k]).map(k=>`<li><a href="#${k}">${esc(NAVL[k]||k)}</a></li>`).join('')}</ol></nav>
  ${(()=>{const ks=order.filter(k=>show[k]&&blocks[k]);return ks.map((k,i)=>blocks[k]().replace(/<\/section>\s*$/,'')+(ks[i+1]?`<div class="wrap nextch"><a href="#${ks[i+1]}"><span>다음 장</span><b>${esc(NAVL[ks[i+1]]||ks[i+1])}</b><i aria-hidden="true">↓</i></a></div>`:'')+'</section>').join('')})()}
  <footer class="foot closing"><p class="cl-k">끝까지 봐 주셔서</p><h2 class="cl-h">감사합니다.</h2><p class="cl-t">${esc(p.tagline||'')}</p>
    <div class="cl-a">${p.email?`<a class="btn pri" href="mailto:${esc(p.email)}">메일 보내기</a>`:''}<button class="btn" data-panel="contact">연락처 보기</button>${(p.sns||[]).filter(x=>/^https:\/\//.test(x.url||'')).slice(0,2).map(x=>`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.platform)}</a>`).join('')}</div>
    <p class="sm dim" style="margin-top:28px">${esc(p.name)} · ${new Date(D.generated).getFullYear()}</p></footer>`;
  wire(W,C);
  placeSubject();
  if(window.BGM&&D.music&&D.music.on!==false)BGM.init({vol:D.music.vol,file:D.music.file?await src(D.music.file):'',title:D.music.title});
  motion();
  if(location.hash==='#mediakit')mediakit();
}
/* 첫 화면 강조 3개: 직접 적은 게 있으면 그것, 없으면 대표 수상 · 브랜드 협업 · 최고 조회수 */
function heroStats(p,C,W){if((p.heroStats||[]).length)return p.heroStats.slice(0,3);const o=[];
  const hon=[];C.forEach(c=>(c.honors||[]).forEach(h=>hon.push(h.label||'')));const top=hon.find(l=>/장관|대통령|총리/.test(l))||hon.find(l=>/대상/.test(l))||hon.find(l=>/최우수|금상/.test(l));
  if(top)o.push(top.replace(/^.*\((.+상)\).*$/,'$1'));else if(D.stats.awards)o.push(`수상 ${D.stats.awards}회`);
  if(D.stats.collabs)o.push(`브랜드 협업 ${D.stats.collabs}건`);
  const mx=W.reduce((a,w)=>Math.max(a,w.metrics.views||0),0);if(mx>=10000)o.push(`최고 조회수 ${fmtN(mx)}`);else if(D.stats.excellent)o.push(`우수활동자 ${D.stats.excellent}회`);
  if(o.length<3)o.push(`활동 ${D.stats.careers}개`);return o.slice(0,3)}
function coverWord(w){return [...String(w)].map((ch,i)=>`<span class="ch${ch==='.'?' dot':''}" style="--i:${i}">${esc(ch)}</span>`).join('')}
/* 배경이 투명한 누끼 PNG면 글자 앞에 그대로 세우고, 일반 사진이면 아치 프레임에 담음 */
function placeSubject(){const im=document.getElementById('subjImg');if(!im){const f=document.getElementById('subj');if(f)f.classList.add('in');return}
  const go=()=>{let cut=false;try{const c=document.createElement('canvas');const w=c.width=64,h=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let t=0;for(const[px,py]of[[1,1],[w-2,1],[1,h-2],[w-2,h-2],[w>>1,1]])if(d[(py*w+px)*4+3]<30)t++;cut=t>=2}catch(e){}
    if(cut)im.className='cut';else{const a=document.createElement('div');a.className='arch';im.replaceWith(a);a.appendChild(im)}im.style.opacity=1;document.getElementById('subj').classList.add('in')};
  if(im.complete&&im.naturalWidth)go();else im.onload=go}
function motion(){
  UI.reveal('.band h2,.band .lead,.feat .card,.ci,.shelf .tr,.rk,.badge,.wk,.brands span,.prods .card,.band .grid>.card,.nums>div,.foot h2');
  const nums=document.querySelector('.nums');if(nums&&'IntersectionObserver' in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){UI.countUp(nums);o.disconnect()}});o.observe(nums)}
  if(UI.RM)return;const w=document.querySelector('.word'),sj=document.getElementById('subj'),yr=document.querySelector('.year');let tick=false;
  addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{const y=Math.min(scrollY,900);if(w)w.style.transform=`translateY(${y*.18}px)`;if(yr)yr.style.translate=`0 ${y*.28}px`;if(sj)sj.style.translate=`0 ${-y*.06}px`;tick=false})},{passive:true});
}
/* 대표 케이스: 관리 사이트에서 고른 순서 그대로 (제작물 + 공모전·대외활동). 안 골랐으면 ⭐ 제작물, 그것도 없으면 조회수 상위 3개 */
function pickProjects(W,C){const L=(D.cases||[]).filter(x=>x.t==='c').map(x=>C.find(c=>c.id===x.id)).filter(Boolean);if(L.length)return L.slice(0,4);
  return C.filter(c=>c.cs&&(c.works||[]).length).slice(0,3)}
function pickCases(W,C){const L=(D.cases||[]).filter(x=>x.t==='w').map(x=>({t:'w',o:W.find(w=>w.id===x.id)})).filter(x=>x.o);if(L.length)return L.slice(0,6);if((D.cases||[]).length)return [];
  const base=W.filter(w=>!w.templateId);const f=base.filter(w=>w.featured);return (f.length?f:base.filter(w=>w.metrics.views).sort((a,b)=>b.metrics.views-a.metrics.views).slice(0,3)).slice(0,5).map(o=>({t:'w',o}))}
function kpis(w,n){const m=w.metrics;return (w.mkeys||['views','likes','saves']).filter(k=>m[k]).slice(0,n).map(k=>`<div class="kp"><b>${fmtN(m[k])}</b><span>${esc(St.METRICS[k]||k)}</span></div>`).join('')}
function caseBody(w){const res=w.meaning||w.insight;return `<dl class="whr">
  ${w.goal?`<div><dt>What</dt><dd>${esc(w.goal)}</dd></div>`:''}
  ${w.how||w.tried?`<div><dt>How</dt><dd>${esc(w.how||w.tried)}</dd></div>`:''}
  <div><dt>Result</dt><dd><div class="kps">${kpis(w,3)}</div>${res?`<p>${esc(res)}</p>`:''}</dd></div>
  ${w.next?`<div><dt>Next</dt><dd>${esc(w.next)}</dd></div>`:''}</dl>`}
function ccase(c){const x=c.cs||{};const hon=(c.honors||[]).map(h=>h.label).filter(Boolean);
  const what=c.contest?[x.theme,x.insight].filter(Boolean).join(' — '):x.background;const how=c.contest?[x.idea,x.process].filter(Boolean).join(' — '):[x.process,x.collab].filter(Boolean).join(' — ');
  return `<dl class="whr">${what||c.headline?`<div><dt>What</dt><dd>${esc(what||c.headline)}</dd></div>`:''}${how?`<div><dt>How</dt><dd>${esc(how)}${x.contrib?` <span class="dim">(기여도 ${esc(x.contrib)}%)</span>`:''}</dd></div>`:''}
    <div><dt>Result</dt><dd>${c._ws&&c._ws.n?`<div class="kps" style="margin-bottom:8px"><div class="kp"><b>${c._ws.n}</b><span>제작물</span></div>${c._ws.v?`<div class="kp"><b>${fmtN(c._ws.v)}</b><span>총 조회수</span></div>`:''}</div>`:''}${hon.length?`<div class="row" style="gap:6px;margin-bottom:6px">${hon.map(h=>`<span class="pill">${esc(h)}</span>`).join('')}</div>`:''}${x.result?`<p>${esc(x.result)}</p>`:(c.bullets[0]?`<p>${esc(c.bullets[0])}</p>`:'')}</dd></div>${x.lesson?`<div><dt>Gain</dt><dd>${esc(x.lesson)}</dd></div>`:''}</dl>`}
function casesHTML(L){return `<section class="band" id="cases"><div class="wrap"><h2>대표 케이스</h2><p class="lead">무엇을 왜 했고, 결과가 무엇을 말해 줬는지</p>
  <div class="cases">${L.map(({t,o})=>t==='w'?`<article class="case"><button type="button" class="case-th" data-w="${o.id}" aria-label="${esc(o.title)} 자세히 보기"><div class="th" style="aspect-ratio:${arOf(o)}">${UI.thumbBox(o._imgs.length>1?o._imgs:[o._t],o.url,o.kind,o.thumbRatio,o.platform||'')}</div></button>
    <div class="case-b"><p class="case-m">${esc([o.kind,o.platform,o.channel==='other'?(o.account||'브랜드·기관 계정'):'개인 계정',fmtD(o.uploadDate)].filter(Boolean).join(' · '))}</p><h3>${esc(o.title)}</h3>${caseBody(o)}<button type="button" class="btn sm" data-w="${o.id}">자세히 보기</button></div></article>`
    :`<article class="case"><button type="button" class="case-th" data-cv="${o.id}" aria-label="${esc(o.title)} 자세히 보기">${o.cs&&o.cs._c?`<div class="th" style="aspect-ratio:3/4;background-image:url('${esc(o.cs._c)}')"></div>`:`<div class="th ctile"><span>${esc(o.contest?'공모전':o.type)}</span><b>${esc((o.honors||[])[0]?o.honors[0].label:o.title)}</b><em>${per(o)}</em></div>`}</button>
    <div class="case-b"><p class="case-m">${esc([o.type,o.cs&&o.cs.host||o.org,per(o)].filter(Boolean).join(' · '))}</p><h3>${esc(o.title)}</h3>${ccase(o)}<button type="button" class="btn sm" data-cv="${o.id}">자세히 보기</button></div></article>`).join('')}</div></div></section>`}
/* 대표 프로젝트 = 활동 + 그 활동에서 만든 제작물을 한 번에 */
function projectsHTML(L,W){return `<section class="band alt" id="projects"><div class="wrap"><h2>대표 프로젝트</h2><p class="lead">활동 안에서 무엇을 맡았고, 무엇을 만들었고, 무엇을 얻었는지</p>
  <div class="projs">${L.map(c=>{const ws=W.filter(w=>(c.works||[]).includes(w.id)).sort((a,b)=>(b.metrics.views||0)-(a.metrics.views||0));c._ws={n:ws.length,v:ws.reduce((a,w)=>a+(w.metrics.views||0),0)};const x=c.cs||{};
    return `<article class="proj"><header class="proj-h"><p class="case-m">${esc([c.contest?'공모전':c.type,x.mode==='solo'?'개인 프로젝트':'팀 프로젝트',x.host||c.org,per(c)].filter(Boolean).join(' · '))}</p><h3>${esc(c.title)}</h3>${x.myrole?`<p class="proj-r">${esc(x.myrole)}${x.contrib?` · 기여도 ${esc(x.contrib)}%`:''}</p>`:''}</header>
      ${ccase(c)}
      ${ws.length?`<div class="proj-w" aria-label="이 프로젝트의 제작물">${ws.slice(0,8).map(w=>`<button type="button" class="pw" data-w="${w.id}"><div class="th" style="aspect-ratio:${arOf(w)}">${UI.thumbBox(w._imgs.length>1?w._imgs.slice(0,1):[w._t],w.url,w.kind,w.thumbRatio,w.kind||'')}</div><span>${w.metrics.views?fmtN(w.metrics.views):esc(w.kind||'')}</span></button>`).join('')}${ws.length>8?`<button type="button" class="pw more" data-cv="${c.id}"><span>+${ws.length-8}</span></button>`:''}</div>`:''}
      <button type="button" class="btn sm" data-cv="${c.id}">프로젝트 자세히 보기</button></article>`}).join('')}</div></div></section>`}
function arOf(w){const r=w.thumbRatio||(/릴스|숏폼|쇼츠/.test(w.kind||'')?'9:16':/카드뉴스/.test(w.kind||'')?'3:4':'');return r==='9:16'?'9/16':r==='3:4'?'3/4':r==='1:1'?'1/1':r==='4:5'?'4/5':'4/5'}
function toolsHTML(T){const LV={3:'능숙',2:'활용',1:'기초'};return `<section class="band" id="tools"><div class="wrap"><h2>툴 · 사용 능력</h2><p class="lead">기획부터 디자인, 편집, 배포까지 직접 다뤄요</p>
  <div class="tools">${T.map(t=>`<div class="tool"><div class="tool-h"><b>${esc(t.name)}</b><span class="lv" aria-label="${LV[t.level]||'활용'}">${[1,2,3].map(n=>`<i class="${n<=(+t.level||2)?'on':''}"></i>`).join('')}<em>${LV[t.level]||'활용'}</em></span></div>${t.proof?`<p>${/^https:\/\//.test(t.url||'')?`<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.proof)}</a>`:esc(t.proof)}</p>`:''}</div>`).join('')}</div></div></section>`}
/* 숫자 버튼 → 전체 목록 */
function openFull(k,C,W){const H=window.__HON||[],NM=window.__NM||{};
  if(k==='all'){const by={};C.forEach(c=>(by[yr(c)||'-']=by[yr(c)||'-']||[]).push(c));
    openModal(head(`활동 ${C.length}개 전체`,'눌러서 자세히 볼 수 있어요')+`<div class="full">${Object.keys(by).sort().reverse().map(y=>`<div class="full-y"><h3>${y}</h3><div>${by[y].map(c=>`<button type="button" class="full-i" data-cv="${c.id}"><span class="t">${esc(c.title)}</span><span class="dim">${esc(c.type)}${(c.honors||[]).length?' · '+esc(c.honors.map(h=>h.label).join(', ')):''}</span></button>`).join('')}</div></div>`).join('')}</div>`,{wide:true})}
  else{const L=H.filter(x=>k==='award'?x.h.kind===NM.award:x.h.kind===NM.excellent);
    openModal(head(k==='award'?`수상 ${L.length}회`:`우수활동자 선정 ${L.length}회`,'')+`<div class="full">${L.map(x=>`<button type="button" class="full-i" data-cv="${x.c.id}"><span class="t">${esc(x.h.label)}</span><span class="dim">${esc(x.c.title)} · ${yr(x.c)||''}</span></button>`).join('')}</div>`,{wide:true})}
  $$('#mbody [data-cv]').forEach(b=>b.onclick=()=>careerModal(C.find(x=>x.id===b.dataset.cv),W))}
function careers(C){
  const feat=C.filter(c=>c.featured).slice(0,5);const det=C.filter(c=>!c.featured&&c.cs).slice(0,6);
  const proof=c=>(c.honors||[]).map(h=>h.label).filter(Boolean)[0]||'';const since=yr(C[C.length-1]);
  return `<section class="band" id="careers"><div class="wrap"><h2>경력</h2><p class="lead">${since?since+'년부터 ':''}${C.length}개의 활동을 기획하고 이끌었어요</p>
  ${feat.length?`<div class="bento">${feat.map((c,i)=>`<button type="button" class="bt${i?'':' hero'}" data-cv="${c.id}"><span class="bt-t">${esc(c.type)} · ${per(c)}</span><b class="bt-h">${esc(c.title)}</b>${proof(c)?`<span class="bt-p">${esc(proof(c))}</span>`:''}${i===0&&c.headline?`<span class="bt-d">${esc(c.headline)}</span>`:''}</button>`).join('')}</div>`:''}
  ${det.length?`<div class="dets">${det.map(c=>`<button type="button" class="det" data-cv="${c.id}"><span class="bt-t">${esc(c.contest?'공모전':c.type)} · ${per(c)}</span><b>${esc(c.title)}</b><span class="det-d">${esc((c.cs.result||c.cs.idea||c.cs.background||c.headline||'').slice(0,90))}</span></button>`).join('')}</div>`:''}
  <button type="button" class="bigbtn" data-full="all"><span><b>${C.length}</b>개 활동 전체 보기</span><small>${since?since+'년부터 지금까지 · ':''}연도별로 펼쳐져요</small><i aria-hidden="true">＋</i></button>
  </div></section>`;
}
/* 수상: 큰 상은 크게 보여 주고, 나머지는 종류별로 한 줄에 묶음 */
function honorRank(l){return /장관|대통령|총리/.test(l)?5:/대상|1위|최우수|금상/.test(l)?4:/우수\s*활동|상금|팀장|회장|10만/.test(l)?3:/우수상|은상|동상|장려/.test(l)?2:1}
function honorsHTML(H){if(!H.length)return '';
  const S2=H.map(x=>({...x,r:honorRank(x.h.label||'')})).sort((a,b)=>b.r-a.r||(yr(b.c)||0)-(yr(a.c)||0));
  const big=S2.filter(x=>x.r>=3).slice(0,7),rest=S2.filter(x=>!big.includes(x));
  const by={};rest.forEach(x=>{const k=x.h.kind||'기타';(by[k]=by[k]||[]).push(x)});
  return `<section class="band alt" id="honors"><div class="wrap"><h2>수상 · 선정</h2><p class="lead">${(()=>{const NM=window.__NM||{};const n=k=>H.filter(x=>x.h.kind===k).length;return [[n(NM.award),'수상'],[n(NM.excellent),'우수활동자 선정'],[n(NM.appoint),'임명 · 발탁']].filter(x=>x[0]).map(([v,l])=>`${l} ${v}회`).join(' · ')})()}</p>
  <div class="aw">${big.map((x,i)=>`<button type="button" class="aw-t${i===0?' aw-1':''}" data-cv="${x.c.id}"><span class="aw-y">${yr(x.c)||''}</span><b class="aw-n">${esc(x.h.label)}</b><span class="aw-c">${esc(x.c.title)}</span></button>`).join('')}</div>
  ${Object.keys(by).length?`<details class="awd"><summary class="bigbtn"><span><b>${rest.length}</b>개 더 보기</span><small>${Object.keys(by).map(k=>esc(k)+' '+by[k].length).join(' · ')}</small><i aria-hidden="true">＋</i></summary><div class="aw-more">${Object.keys(by).map(k=>`<div class="aw-g"><h4>${esc(k)} <span class="dim">${by[k].length}</span></h4><p>${by[k].map(x=>`<button type="button" class="aw-i" data-cv="${x.c.id}">${esc(x.h.label)} <span class="dim">${esc(x.c.title)} ${yr(x.c)||''}</span></button>`).join('')}</p></div>`).join('')}</div></details>`:''}
  </div></section>`}
function careerModal(c,W){if(!c)return;const ws=W.filter(w=>(c.works||[]).includes(w.id));const x=c.cs||{};
  const F=c.contest?[['host','주최 · 주관'],['theme','공모 주제'],['team','팀 구성'],['myrole','내 역할'],['insight','문제 정의 · 인사이트'],['idea','핵심 제안'],['process','진행 과정'],['result','결과 · 심사평'],['lesson','얻은 것 · 배운 점']]:[['background','배경 · 맡은 미션'],['team','팀 구성'],['myrole',x.mode==='solo'?'혼자 맡은 범위':'내 역할'],['collab','팀에서 일한 방식'],['process','한 일'],['result','성과'],['lesson','얻은 것 · 배운 점']];
  const rows=F.filter(([k])=>x[k]);
  openModal(head(c.title,`${esc(c.contest?'공모전':c.type)} · ${per(c)}`)+`<div class="stack">${x._c?`<img src="${esc(x._c)}" alt="" style="width:100%;max-height:360px;object-fit:cover;border-radius:var(--r)">`:''}
    <div class="row" style="gap:6px">${c.cs?`<span class="tag">${x.mode==='solo'?'개인 프로젝트':'팀 프로젝트'}</span>`:''}${ws.length?`<span class="tag">제작물 ${ws.length}개${ws.reduce((a,w)=>a+(w.metrics.views||0),0)?' · 총 조회 '+fmtN(ws.reduce((a,w)=>a+(w.metrics.views||0),0)):''}</span>`:''}${(c.honors||[]).map(h=>`<span class="pill">${esc(h.label)}</span>`).join('')}${x.contrib?`<span class="tag">기여도 ${esc(x.contrib)}%</span>`:''}</div>
    ${rows.length?`<dl class="cdl">${rows.map(([k,l])=>`<div><dt>${l}</dt><dd>${esc(x[k])}</dd></div>`).join('')}</dl>`:`${c.headline?`<p style="font-size:17px;font-weight:700">${esc(c.headline)}</p>`:''}${c.bullets.length?`<ul style="padding-left:18px;line-height:1.8">${c.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}`}
    ${x.link?`<a class="btn sm" href="${esc(x.link)}" target="_blank" rel="noopener">${c.contest?'제안서 · 발표 자료 보기':'결과물 보기'}</a>`:''}
    ${ws.length?`<h4 style="margin-top:8px">이 활동에서 만든 콘텐츠</h4><div class="works">${wcards(ws)}</div>`:''}</div>`,{wide:true});
  $$('#mbody [data-w]').forEach(x2=>x2.onclick=()=>workModal(W.find(w=>w.id===x2.dataset.w)))}
/* 최근 3년은 펼치고, 그 이전은 한 줄로 접어 둠 */
function tlc(C){const ys=C.map(c=>+yr(c)).filter(Boolean);if(!ys.length)return tl(C);const cut=Math.max(...ys)-2;const R=C.filter(c=>!(+yr(c))||+yr(c)>=cut),O=C.filter(c=>+yr(c)&&+yr(c)<cut);
  return tl(R)+(O.length?`<details class="older"><summary>${Math.min(...O.map(c=>+yr(c)))}–${cut-1} 활동 ${O.length}건 더 보기 <span class="dim">(${[...new Set(O.map(c=>c.type))].slice(0,3).join(' · ')})</span></summary>${tl(O)}</details>`:'')}
function tl(C){const by={};C.forEach(c=>(by[yr(c)||'-']=by[yr(c)||'-']||[]).push(c));return Object.keys(by).sort().reverse().map(y=>`<div class="yr"><h3>${y}</h3><div>${by[y].map(c=>`<div class="ci"><div class="row between"><span class="t">${esc(c.title)}</span><span class="sm dim nowrap">${per(c)}</span></div><p class="sm mut" style="margin:4px 0 0">${esc(c.headline)}</p>${c.bullets.length?`<ul>${c.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}<div class="row" style="gap:4px;margin-top:6px"><span class="tag">${esc(c.type)}</span>${(c.honors||[]).map(h=>`<span class="tag ac">${esc(h.label)}</span>`).join('')}${c.works.length?`<button class="btn ghost sm" data-cw="${c.id}">콘텐츠 ${c.works.length}개 보기</button>`:''}</div></div>`).join('')}</div></div>`).join('')}
function fame(W){
  /* 가장 많이 본 3개를 포스터처럼 크게 */
  const top=W.filter(w=>w.metrics.views&&!w.templateId).sort((a,b)=>b.metrics.views-a.metrics.views).slice(0,3);
  const topS=W.filter(w=>w.metrics.saves).sort((a,b)=>b.metrics.saves-a.metrics.saves)[0];
  return `<section class="band" id="fame"><div class="wrap"><h2>명예의 전당</h2><p class="lead">가장 많은 사람에게 닿은 콘텐츠</p>
  ${top.length?`<div class="pod">${top.map((w,i)=>`<button type="button" class="pd${i?'':' first'}" data-w="${w.id}"><div class="th">${UI.thumbBox(w._imgs.length>1?w._imgs:[w._t],w.url,w.kind,w.thumbRatio,'')}</div><div class="pd-o"><span class="pd-r">${i+1}</span><b class="pd-v">${fmtN(w.metrics.views)}</b><span class="pd-l">${esc(w.mainLabel||'조회수')}</span><span class="pd-t">${esc(w.title)}</span></div></button>`).join('')}</div>`:''}
  <div class="fame-f">${topS?`<p><b>가장 많이 저장된 콘텐츠</b> ${esc(topS.title)} · 저장 ${fmtN(topS.metrics.saves)}</p>`:''}
  ${(D.badges||[]).length?`<div class="badges">${D.badges.map(b=>`<span class="badge"><b>${esc(b.label)}</b>${b.date?` <span class="dim">${fmtD(b.date)}</span>`:''}</span>`).join('')}</div>`:''}</div></div></section>`;
}
function works(W0){
  const T=W0.filter(w=>w.template);const kid=new Set(W0.filter(w=>w.templateId&&T.some(t=>t.id===w.templateId)).map(w=>w.id));
  const W=W0.filter(w=>!kid.has(w.id));
  const kinds=['전체',...new Set(W.map(w=>w.kind).filter(Boolean))];
  return `<section class="band alt" id="works"><div class="wrap"><h2>콘텐츠 케이스</h2><p class="lead">어떤 형식을 시도했고, 어떤 결과가 나왔는지</p>
  <div class="row" style="margin-bottom:16px"><div class="chips" id="wK">${kinds.map((k,i)=>`<button class="chip ${i?'':'on'}" data-v="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="chips" id="wC">${[['','모든 채널'],['mine','개인 계정'],['other','브랜드·기관 계정']].map(([k,l],i)=>`<button class="chip ${i?'':'on'}" data-v="${k}">${l}</button>`).join('')}</div></div>
  <div class="works" id="wG">${wcards(W)}</div>${W.length>6?`<button type="button" class="bigbtn" id="wMore"><span><b>${W.length}</b>개 콘텐츠 전체 보기</span><small>지금은 6개만 보여요</small><i aria-hidden="true">＋</i></button>`:''}</div></section>`;
}
function wcards(W){return W.map(w=>{const kids=w.template?(D.works||[]).filter(x=>x.templateId===w.id):[];const kv=kids.reduce((a,x)=>a+(x.metrics.views||0),0)+(w.metrics.views||0);
  return `<div class="wk ${w.template?'tpl':''}" data-w="${w.id}" data-k="${esc(w.kind)}" data-c="${esc(w.channel)}"><div class="th" style="aspect-ratio:${arOf(w)}">${UI.thumbBox(w._imgs.length>1?w._imgs:[w._t],w.url,w.kind,w.thumbRatio,w.platform||'')}${w.template?`<span class="tplmark">템플릿 · ${(w.tpl&&w.tpl.count)||kids.length+1}편</span>`:''}<div class="ov"><span>${esc(w.platform||'')}</span>${w.template?`<span>평균 <b>${fmtN((w.tpl&&w.tpl.avg)||0)}</b></span>`:w.metrics.views?`<span><b>${fmtN(w.metrics.views)}</b> ${esc(w.mainLabel||'조회')}</span>`:''}</div></div><div class="bd"><div class="row" style="gap:4px">${w.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div><b style="display:block;margin-top:8px">${esc(w.title)}</b>${w.insight||w.tried?`<p class="ins">${esc(w.insight||w.tried)}</p>`:''}</div></div>`}).join('')||'<p class="mut">공개된 콘텐츠가 없어요.</p>'}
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
      const show=()=>{const c=find(el);if(!c)return;bc.innerHTML=brandHTML(c,false);bc.hidden=false;const r=el.getBoundingClientRect(),p=bc.offsetParent.getBoundingClientRect();let x=r.left-p.left;const w=bc.offsetWidth;x=Math.max(0,Math.min(x,p.width-w));bc.style.left=x+'px';bc.style.top=(r.bottom-p.top+10)+'px'};
      el.addEventListener('mouseenter',show);el.addEventListener('focus',show);
      el.addEventListener('mouseleave',()=>bc.hidden=true);el.addEventListener('blur',()=>bc.hidden=true);
      el.onclick=()=>{const c=find(el);if(!c)return;bc.hidden=true;openModal(head(c.brand)+brandHTML(c,true),{wide:true});$$('#mbody [data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)))}})}
  const top=$('#top');addEventListener('scroll',()=>top.classList.toggle('solid',scrollY>40),{passive:true});
  $$('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));
  $$('[data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)));
  $$('[data-cv]').forEach(b=>b.onclick=()=>careerModal(C.find(x=>x.id===b.dataset.cv),W));
  $$('[data-full]').forEach(b=>b.onclick=()=>openFull(b.dataset.full,C,W));
  const wg=$('#wG'),wm=$('#wMore');if(wg&&wm){wg.classList.add('clip');wm.onclick=()=>{wg.classList.remove('clip');wm.remove()}}
  const pb=document.createElement('div');pb.className='progress';pb.setAttribute('aria-hidden','true');document.body.append(pb);
  addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;pb.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`},{passive:true});
  $$('.rail').forEach(r=>{const sc=r.querySelector('.rail-s');r.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>sc.scrollBy({left:+b.dataset.rl*sc.clientWidth*.8,behavior:'smooth'}))});
  const bindCW=()=>$$('[data-cw]').forEach(b=>b.onclick=()=>{const c=C.find(x=>x.id===b.dataset.cw);const ws=W.filter(w=>c.works.includes(w.id));openModal(head(c.title,per(c))+`<div class="works">${wcards(ws)}</div>`,{wide:true});$$('#mbody [data-w]').forEach(x=>x.onclick=()=>workModal(W.find(w=>w.id===x.dataset.w)))});bindCW();
  const ct=$('#cT');if(ct)ct.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',ct).forEach(x=>x.classList.toggle('on',x===b));$('#cTl').innerHTML=b.dataset.v==='전체'?tlc(C):tl(C.filter(c=>c.type===b.dataset.v));bindCW()};
  const f={k:'전체',c:''};const ap=()=>$$('#wG .wk').forEach(x=>x.style.display=(f.k==='전체'||x.dataset.k===f.k)&&(!f.c||x.dataset.c===f.c)?'':'none');
  const unclip=()=>{const g=$('#wG');if(g)g.classList.remove('clip');const mm=$('#wMore');if(mm)mm.remove()};
  const wk=$('#wK');if(wk)wk.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',wk).forEach(x=>x.classList.toggle('on',x===b));f.k=b.dataset.v;unclip();ap()};
  const wc=$('#wC');if(wc)wc.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',wc).forEach(x=>x.classList.toggle('on',x===b));f.c=b.dataset.v;unclip();ap()};
  if($('#pFmt'))chart('pFmt',{type:'bar',data:{labels:D.formats.map(x=>x.format),datasets:[{label:'평균 조회',data:D.formats.map(x=>x.avg),backgroundColor:D.formats.map((_,i)=>i?'#bdb9b1':getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#121212'),borderRadius:6}]},options:{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{callback:v=>fmtN(v)}},y:{grid:{display:false}}}}});
  if($('#pFol')){const F=D.followers;const fp=[...new Set(F.map(x=>x.platform))];const ds=[...new Set(F.map(x=>x.date))];chart('pFol',{type:'line',data:{labels:ds.map(d=>fmtD(d).slice(2)),datasets:fp.map(p=>({label:p,data:ds.map(d=>{const x=F.find(y=>y.platform===p&&y.date===d);return x?+x.count:null}),borderColor:PLAT_C[p]||'#121212',backgroundColor:PLAT_C[p]||'#121212',spanGaps:true,tension:.3}))}})}
  const links=$$('#pnav a');const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
  $$('section[id]').forEach(s=>obs.observe(s));
  addEventListener('hashchange',()=>{if(location.hash==='#mediakit')mediakit()});
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kw]');if(b)workModal((D.works||[]).find(x=>x.id===b.dataset.kw))});
function workModal(w){if(!w)return;const m=w.metrics;
  openModal(head(w.title,`${esc(w.kind||'')} · ${esc(w.platform||'')} · ${w.channel==='other'?esc(w.account||'브랜드·기관 계정'):'개인 계정'} · ${fmtD(w.uploadDate)}`)+`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start"><div class="stack">${media(w.url,w._imgs,w._v)}${(w.links||[]).length?`<div class="row" style="gap:6px">${w.links.map(x=>`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.platform)}에서 보기 ↗</a>`).join('')}</div>`:''}${w.tpl?`<div class="card tplbox"><h4>템플릿 운영 기록</h4><p class="sm mut" style="margin-top:4px">한 번 만든 틀로 반복 운영한 시리즈예요</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;margin-top:10px">${[[w.tpl.count+'편','운영 게시물'],[fmtN(w.tpl.total),'총 조회수'],[fmtN(w.tpl.avg),'게시물당 평균'],w.tpl.period?[w.tpl.period,'운영 기간']:null,w.tpl.time?[w.tpl.time,'제작 시간']:null].filter(Boolean).map(([v,l])=>`<div><b style="font-size:18px">${esc(String(v))}</b><div class="sm mut">${l}</div></div>`).join('')}</div>${(w.tpl.best||[]).length?`<div class="row" style="gap:6px;margin-top:12px">${w.tpl.best.filter(b=>/^https:\/\//.test(b.url)).map((b,i)=>`<a class="btn sm" href="${esc(b.url)}" target="_blank" rel="noopener">대표작 ${i+1}${b.views?' · '+fmtN(b.views):''} ↗</a>`).join('')}</div>`:''}</div>`:''}${w.template?(()=>{const K=(D.works||[]).filter(x=>x.templateId===w.id);return K.length?`<div class="card tplbox"><h4>👑 이 템플릿으로 만든 게시물 ${K.length}개</h4><div class="stack" style="gap:4px;margin-top:8px">${K.map(x=>`<button class="btn ghost sm" style="justify-content:space-between;width:100%" data-kw="${x.id}"><span>${esc(x.title)}</span><span class="mut">${fmtN(x.metrics.views||0)}</span></button>`).join('')}</div></div>`:''})():''}</div>
  <div class="stack"><div class="row" style="gap:4px">${w.formats.map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div>
  ${caseBody(w)}
  ${w.regret?`<div class="lesson"><h4>아쉬웠던 점과 배운 것</h4><p style="margin-top:6px">${esc(w.regret)}</p></div>`:''}
  ${(w._plans||[]).length?`<div><h4>기획안 · 콘티</h4>${w._plans.map((u,i)=>`<a class="sm" style="display:block" href="${esc(u)}" target="_blank" rel="noopener">기획 자료 ${i+1} 열기</a>`).join('')}</div>`:''}
  ${w.career?`<p class="sm mut">활동: ${esc(w.career)}</p>`:''}${w.product?`<p class="sm mut">제품: ${esc(w.product)}</p>`:''}</div></div>`,{wide:true})}
function panel(k){const p=D.profile;if(k==='mediakit'){mediakit();return}
  if(k==='intro')openModal(head('자기소개')+`<p style="white-space:pre-wrap;font-size:17px;line-height:1.8">${esc(p.intro||p.bio||'')}</p>`);
  if(k==='edu')openModal(head('학력 · 약력')+`<div class="panel-grid">${(p.education||[]).length?`<div class="edu"><h4>학력</h4>${p.education.map(e=>`<div><span><b>${esc(e.school)}</b> ${esc(e.major||'')}</span><span class="mut nowrap">${esc(e.period||'')}</span></div>`).join('')}</div>`:''}${p.bio?`<div><h4>약력</h4><p style="margin-top:6px">${esc(p.bio)}</p></div>`:''}<div class="edu"><h4>주요 경력</h4>${(D.careers||[]).filter(c=>c.featured||(c.honors||[]).length).slice(0,10).map(c=>`<div><span>${esc(c.title)}</span><span class="mut nowrap">${yr(c)}</span></div>`).join('')}</div></div>`);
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
})();
