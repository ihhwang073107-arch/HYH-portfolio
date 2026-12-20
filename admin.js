/* 시작 · 라우터 · 첫 화면 설정 · 관리자(설정/발행/백업) */
(function(){
const St=Store,{S,esc,today,fmtD,diffDays}=St;
const {$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,FS,pick,withAI,download,accentFrom,applyAccent}=UI;
const main=()=>document.getElementById('main');

const PF_URL='index.html';
let NAVDEF=null;
/* 포폴에 안 쓰는 메뉴는 숨김 (설정에서 다시 보기 가능) */
const NAVHIDE=['today','fame','calendar','lab','apply','essay','docs'];const navHidden=k=>NAVHIDE.includes(k)&&!S.settings.showAllNav;
function navItems(){NAVDEF=NAVDEF||[...document.querySelectorAll('#nav a')].map(a=>({k:a.dataset.v,label:a.textContent}));const saved=S.settings.nav||[];const out=saved.filter(x=>NAVDEF.some(n=>n.k===x.k)).map(x=>({...NAVDEF.find(n=>n.k===x.k),label:x.label||NAVDEF.find(n=>n.k===x.k).label,show:x.show!==false&&!navHidden(x.k)}));NAVDEF.forEach(n=>{if(!out.some(o=>o.k===n.k))out.push({...n,show:!navHidden(n.k)})});return out}
function drawNav(){const it=navItems();$('#nav').innerHTML=it.filter(n=>n.show||n.k==='settings').map(n=>`<a href="#${n.k}" data-v="${n.k}">${esc(n.label)}</a>`).join('');const v=location.hash.slice(1)||'careers';$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v))}
async function side(){
  const p=S.profile;drawNav();$('#sideName').textContent=p.name||'내 아카이브';
  const m=$('#sideMono');m.style.backgroundImage=`url('${await St.photoURL()}')`;m.textContent=''
  const lb=S.settings.lastBackup;const st=$('#saveState');
  if(window.Sync&&Sync.ready()){const i=Sync.info();st.textContent=Sync.status.state==='err'?'⚠ 동기화 오류':i.last?'동기화됨 '+new Date(i.last).toTimeString().slice(0,5):'동기화 켜짐';st.style.color=Sync.status.state==='err'?'var(--warn)':''}
  else if(!St.persistent){st.textContent='이 화면에서는 저장이 유지되지 않아요';st.style.color='var(--warn)'}
  else if(!lb||diffDays(today(),lb)>14){st.innerHTML=`<a href="#settings" style="color:var(--warn)">백업한 지 ${lb?diffDays(today(),lb)+'일':'오래'} 됐어요</a>`}
  else st.textContent='마지막 백업 '+fmtD(lb);
  applyAccent(p.accent);
}
function route(){
  let v=(location.hash.slice(1)||'careers');if(navHidden(v.split('/')[0]))v='careers';const name=V[v]&&typeof V[v].render==='function'?v:'careers';
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===name));
  Object.values(UI.charts).forEach(c=>{try{c.destroy()}catch(e){}});for(const k in UI.charts)delete UI.charts[k];
  const mn=main();mn.classList.remove('enter');void mn.offsetWidth;mn.classList.add('enter');clearTimeout(route.t);route.t=setTimeout(()=>mn.classList.remove('enter'),1200);
  Promise.resolve(V[name].render()).then(()=>{UI.countUp(main())}).catch(e=>{console.error(e);main().innerHTML=`<div class="empty">화면을 그리다 문제가 생겼어요: ${esc(e.message)}</div>`});
  window.scrollTo(0,0);
}


/* ================= 화면 편집: 버튼 · 분류 항목 ================= */
const PAGE_LISTS={certs:['CERT_KINDS'],careers:['TYPES','HONORS','FIELDS','SCOPES'],works:['WORK_KINDS','PLATFORMS','FORMATS'],stats:['PLATFORMS','WORK_KINDS'],fame:[],calendar:['EVENT_TAGS'],lab:['FORMATS','IDEA_ST','SCORES'],collab:['COLLAB_ST'],apply:['APP_CATS','APP_STAGES'],essay:[],docs:['DOC_KINDS']};
const PAGE_NAME={certs:'자격증',careers:'경력',works:'제작물',stats:'성과',fame:'명예의 전당',calendar:'캘린더',lab:'뷰티 랩',collab:'협찬',apply:'지원 현황',essay:'자기소개서',docs:'문서함'};
const PROTECT={HONORS:['수상','우수활동자','발탁·임명'],COLLAB_ST:['업로드','완료']};
const keyOf=el=>el.id||('v:'+(el.dataset.v||'all'));
const editable=root=>$$('.ph button[id]:not(#uiEdit), .ph a.btn[id], .ph .chips .chip, .subtabs button[data-v]',root);
function firstText(el){for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim())return n;return null}
function getLabel(el){const t=firstText(el);return (t?t.nodeValue:el.textContent).trim()}
function setLabel(el,v){const t=firstText(el);if(t)t.nodeValue=v+(el.children.length?' ':'');else el.textContent=v}
function applyUI(name){
  const nl=(S.settings.nav||[]).find(n=>n.k===name);const h1=$('.ph h1',main());if(nl&&nl.label&&h1&&NAVDEF&&nl.label!==(NAVDEF.find(d=>d.k===name)||{}).label)h1.textContent=nl.label;
  if(!PAGE_LISTS[name])return;const m=main();const cfg=(S.settings.ui||{})[name]||{};
  const els=editable(m);els.forEach(el=>{if(!el.dataset.def)el.dataset.def=getLabel(el);const k=keyOf(el);
    if((cfg.label||{})[k])setLabel(el,cfg.label[k]);el.hidden=(cfg.hide||[]).includes(k)});
  if(cfg.order){const groups=new Set(els.map(e=>e.parentElement));groups.forEach(g=>{const kids=[...g.children].filter(c=>els.includes(c));kids.sort((a,b)=>{const ia=cfg.order.indexOf(keyOf(a)),ib=cfg.order.indexOf(keyOf(b));return (ia<0?999:ia)-(ib<0?999:ib)});kids.forEach(c=>g.appendChild(c))})}
  const ph=$('.ph',m);if(ph&&!$('#uiEdit',m)){const b=document.createElement('button');b.className='btn ghost sm';b.id='uiEdit';b.type='button';b.textContent='✎ 화면 편집';b.title='이 화면의 버튼과 분류 항목 고치기';b.onclick=()=>pageEdit(name);const tgt=ph.querySelector('.row')||ph;tgt.appendChild(b)}
}
function pageEdit(name){
  const m=main();const els=editable(m);const cfg=JSON.parse(JSON.stringify((S.settings.ui||{})[name]||{}));cfg.label=cfg.label||{};cfg.hide=cfg.hide||[];
  const groups=[...new Set(els.map(e=>e.parentElement))].map(g=>els.filter(e=>e.parentElement===g).map(e=>({k:keyOf(e),def:e.dataset.def||getLabel(e)})));
  const nl=(S.settings.nav||[]).find(n=>n.k===name);openModal(head(((nl&&nl.label)||PAGE_NAME[name])+' 화면 편집','버튼 이름 · 순서 · 보이기와 이 화면에서 쓰는 분류 항목을 고칠 수 있어요.')+
   (groups.length?`<h3>버튼</h3><div id="peBtns" class="stack" style="gap:14px;margin:10px 0 22px"></div>`:'')+
   (PAGE_LISTS[name].length?`<h3>분류 항목</h3><p class="sm mut" style="margin:4px 0 10px">이름을 바꾸면 이미 저장된 항목도 같이 바뀌어요.</p><div id="peLists" class="stack" style="gap:18px"></div>`:'')+
   `<div class="mfoot"><button class="btn ghost" id="peReset">버튼 처음대로</button><button class="btn pri" id="peDone">완료</button></div>`,{wide:true});
  const drawB=()=>{const el=$('#peBtns');if(!el)return;el.innerHTML=groups.map((g,gi)=>`<div class="stack" style="gap:6px">${g.map((it,i)=>`<div class="row" style="flex-wrap:nowrap;background:var(--field);border:1px solid var(--line);border-radius:10px;padding:6px 8px"><input type="checkbox" data-bs="${gi}:${i}" ${cfg.hide.includes(it.k)?'':'checked'} aria-label="보이기"><input data-bl="${gi}:${i}" value="${esc(cfg.label[it.k]||it.def)}" placeholder="${esc(it.def)}" style="padding:6px 10px"><button class="btn ghost sm" data-bu="${gi}:${i}" ${i?'':'disabled'} aria-label="위로">↑</button><button class="btn ghost sm" data-bd="${gi}:${i}" ${i<g.length-1?'':'disabled'} aria-label="아래로">↓</button></div>`).join('')}</div>`).join('');
    const at=s=>s.split(':').map(Number);
    $$('[data-bs]',el).forEach(x=>x.onchange=()=>{const[g,i]=at(x.dataset.bs);const k=groups[g][i].k;cfg.hide=cfg.hide.filter(h=>h!==k);if(!x.checked)cfg.hide.push(k)});
    $$('[data-bl]',el).forEach(x=>x.oninput=()=>{const[g,i]=at(x.dataset.bl);const it=groups[g][i];const v=x.value.trim();if(!v||v===it.def)delete cfg.label[it.k];else cfg.label[it.k]=v});
    const mv=(s,d)=>{const[g,i]=at(s);const a=groups[g];[a[i],a[i+d]]=[a[i+d],a[i]];drawB()};
    $$('[data-bu]',el).forEach(x=>x.onclick=()=>mv(x.dataset.bu,-1));$$('[data-bd]',el).forEach(x=>x.onclick=()=>mv(x.dataset.bd,1))};
  drawB();
  const drawL=()=>{const el=$('#peLists');if(!el)return;el.innerHTML=PAGE_LISTS[name].map(k=>listBox(k)).join('');wireLists(el,drawL)};drawL();
  const save=()=>{cfg.order=groups.flat().map(x=>x.k);S.settings.ui=S.settings.ui||{};S.settings.ui[name]=cfg;St.save('settings')};
  $('#peDone').onclick=()=>{save();closeModal();route()};
  $('#peReset').onclick=()=>{if(S.settings.ui)delete S.settings.ui[name];St.save('settings');closeModal();route()};
}
function listBox(k){const L=St.LISTS[k];const prot=(PROTECT[k]||[]).map(St.L);
  return `<div class="card" style="background:var(--s2);padding:14px" data-list="${k}"><h4 style="color:var(--ink);font-weight:800">${esc(L.label)}</h4><div class="stack" style="gap:6px;margin-top:8px">${L.arr.map((v,i)=>{const n=St.countUse(k,v);return `<div class="row" style="flex-wrap:nowrap" data-row="${i}"><input data-ln="${i}" value="${esc(v)}" style="padding:6px 10px"><span class="sm dim nowrap" style="min-width:52px">${n?n+'개 사용':''}</span><button class="btn ghost sm" data-lu="${i}" ${i?'':'disabled'} aria-label="위로">↑</button><button class="btn ghost sm" data-ld="${i}" ${i<L.arr.length-1?'':'disabled'} aria-label="아래로">↓</button>${prot.includes(v)?'<span class="sm dim" title="기능에 쓰이는 항목이라 지울 수 없어요" style="width:44px;text-align:center">고정</span>':`<button class="btn ghost sm danger" data-lx="${i}">삭제</button>`}</div>`}).join('')}</div>
  <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input data-la placeholder="새 항목 이름" style="padding:6px 10px"><button class="btn sm" data-ladd>추가</button></div></div>`}
function wireLists(root,redraw){
  $$('[data-list]',root).forEach(box=>{const k=box.dataset.list;const A=St.LISTS[k].arr;
    $$('[data-ln]',box).forEach(x=>x.onchange=()=>{const old=A[+x.dataset.ln];if(x.value.trim()===old)return;if(St.renameItem(k,old,x.value))toast(`'${old}' → '${x.value.trim()}' 로 바꿨어요`);else{x.value=old;toast('같은 이름이 이미 있거나 비어 있어요')}redraw()});
    $$('[data-lu]',box).forEach(x=>x.onclick=()=>{St.moveItem(k,+x.dataset.lu,-1);redraw()});$$('[data-ld]',box).forEach(x=>x.onclick=()=>{St.moveItem(k,+x.dataset.ld,1);redraw()});
    $$('[data-lx]',box).forEach(x=>x.onclick=()=>{const i=+x.dataset.lx,v=A[i],n=St.countUse(k,v);if(!n){St.removeItem(k,v);redraw();return}
      const row=box.querySelector(`[data-row="${i}"]`);row.innerHTML=`<span class="sm" style="flex:1">'${esc(v)}' 항목 ${n}개를</span><select data-rp style="width:auto">${['',...A.filter(a=>a!==v)].map(o=>`<option value="${esc(o)}">${o?esc(o)+'(으)로 옮기기':'분류 없이 두기'}</option>`).join('')}</select><button class="btn sm danger" data-rok>삭제</button><button class="btn ghost sm" data-rno>취소</button>`;
      row.querySelector('[data-rno]').onclick=redraw;row.querySelector('[data-rok]').onclick=()=>{St.removeItem(k,v,row.querySelector('[data-rp]').value);toast('삭제했어요');redraw()}});
    const add=()=>{const inp=box.querySelector('[data-la]');if(St.addItem(k,inp.value)){toast('추가했어요');redraw()}else toast('비어 있거나 이미 있는 이름이에요')};
    box.querySelector('[data-ladd]').onclick=add;box.querySelector('[data-la]').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
  })
}
let pendingEdit=null;

/* ================= 첫 화면 설정 ================= */
const TAGS=['숫자로 증명하는 뷰티 콘텐츠 크리에이터','기획하고, 찍고, 편집하는 사람','브랜드의 이야기를 숏폼으로 번역합니다','작은 화면 안에서 브랜드를 키웁니다'];
function onboarding(){
  const p=S.profile;document.querySelector('.app').style.display='none';
  const wrap=document.createElement('div');wrap.className='onb';wrap.id='onb';
  wrap.innerHTML=`<div class="box">
    <div class="hero" id="obHero" style="min-height:300px"><div class="ph-img" id="obImg"></div><div class="in"><p class="mut">Portfolio</p><h1 id="obName">${esc(p.name)}</h1><p class="tl" id="obTl">${esc(p.tagline||TAGS[0])}</p></div></div>
    <p class="mut">처음 한 번만 입력하면 돼요. 나중에 관리자 페이지에서 언제든 바꿀 수 있어요.<br><span class="sm">사진은 배경을 지운 누끼 PNG면 포트폴리오 표지에서 글자 앞에 서 있는 모습이 돼요.</span></p>
    <div class="row" style="flex-wrap:nowrap;gap:16px"><button class="ph-pick" id="obPick" type="button" aria-label="사진 올리기">사진 올리기</button><div class="stack" style="flex:1"><label class="f">이름<input id="obN" value="${esc(p.name)}"></label><label class="f">영문 이름 (선택)<input id="obE" value="${esc(p.nameEn||'')}" placeholder="Hwang Yihyun"></label></div></div>
    <label class="f">카피 한 줄<input id="obT" value="${esc(p.tagline||'')}" placeholder="${esc(TAGS[0])}"></label>
    <div class="chips">${TAGS.map(t=>`<button type="button" class="chip" data-tl="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="form"><label class="f">학교<input id="obS" placeholder="건국대학교 글로컬캠퍼스"></label><label class="f">전공 · 재학 기간<input id="obM" placeholder="신문방송학과 · 2025 ~"></label></div>
    <label class="f">약력 한 줄<input id="obB" value="${esc(p.bio||'')}" placeholder="학생홍보대사 콘텐츠 팀장 · 뷰티 크리에이터 · 서포터즈 우수활동자 3회"></label>
    <label class="f">자기소개 (선택)<textarea id="obI" placeholder="포트폴리오의 자기소개 칸에 들어가요">${esc(p.intro||'')}</textarea></label>
    <div class="row between"><button class="btn ghost" id="obSkip">나중에 할게요</button><button class="btn pri" id="obGo">시작하기</button></div></div>`;
  document.body.appendChild(wrap);
  let photo=p.photo,accent=p.accent;
  St.photoURL().then(u=>{$('#obImg').style.backgroundImage=`url('${u}')`;$('#obPick').style.backgroundImage=`url('${u}')`;$('#obPick').textContent=''});
  const upd=()=>{$('#obName').textContent=$('#obN').value||'이름';$('#obTl').textContent=$('#obT').value||TAGS[0]};
  ['obN','obT'].forEach(i=>$('#'+i).oninput=upd);
  $$('[data-tl]').forEach(b=>b.onclick=()=>{$('#obT').value=b.dataset.tl;upd()});
  $('#obPick').onclick=async()=>{const [f]=await pick('image/*');if(!f)return;photo=await St.putFile(f);const u=await St.fileURL(photo);$('#obImg').style.backgroundImage=`url('${u}')`;$('#obPick').style.backgroundImage=`url('${u}')`;$('#obPick').textContent='';accent=await accentFrom(f);applyAccent(accent)};
  const fin=async(skip)=>{if(!skip){Object.assign(p,{name:$('#obN').value.trim()||p.name,nameEn:$('#obE').value.trim(),tagline:$('#obT').value.trim()||TAGS[0],bio:$('#obB').value.trim(),intro:$('#obI').value.trim(),photo,accent});const s=$('#obS').value.trim();if(s)p.education=[{school:s,major:$('#obM').value.trim(),period:''}]}
    p.onboarded=true;await St.saveNow('profile');wrap.remove();document.querySelector('.app').style.display='';await side();route()};
  $('#obGo').onclick=()=>fin(false);$('#obSkip').onclick=()=>fin(true);
}

/* ================= 관리자 ================= */
let ED=[],SNS=[];
V.settings={async render(){
  const p=S.profile,se=S.settings,ai=se.ai,gh=se.gh;
  ED=(p.education||[]).map(e=>({...e}));SNS=(p.sns||[]).map(e=>({...e}));
  const photo=await St.photoURL();const cover=await St.coverURL();
  main().innerHTML=`<div class="ph"><div><h1>관리자</h1><p>프로필, AI 연결, 포트폴리오 발행, 백업</p></div></div>
  <div class="card"><h2>프로필</h2><p class="sm mut" style="margin:6px 0 16px">포트폴리오 첫 화면과 연락처에 들어가요</p>
    <div class="row" style="gap:18px;align-items:flex-start;flex-wrap:nowrap"><div class="stack" style="gap:8px;justify-items:center;flex:none"><button class="ph-pick" id="sPh" style="background-image:url('${photo}')" type="button" aria-label="프로필 사진 바꾸기"></button><span class="sm mut">프로필 사진</span><button class="ph-pick cov" id="sCv" style="background-image:url('${cover}')" type="button" aria-label="표지 사진 바꾸기"></button><span class="sm mut">표지 사진 (누끼)</span></div>
    <div class="form" style="flex:1">
      <label class="f">이름<input id="pName" value="${esc(p.name)}"></label><label class="f">영문 이름<input id="pEn" value="${esc(p.nameEn||'')}"></label>
      <label class="f full">카피 한 줄<input id="pTl" value="${esc(p.tagline||'')}"></label>
      <label class="f full">첫 화면 강조 3개 (쉼표로 구분 · 비우면 자동: 대표 수상 · 브랜드 협업 수 · 누적 조회수)<input id="pHs" value="${esc((p.heroStats||[]).join(', '))}" placeholder="여성가족부장관상, 브랜드 협업 19건, 릴스 32만 뷰"></label>
      <label class="f">표지 큰 글자<input id="pCw" value="${esc(p.coverWord||'')}" placeholder="Portfolio."></label>
      <label class="f">표지 아래 세 단어<input id="pCws" value="${esc(p.coverWords||'')}" placeholder="Plan. Shoot. Prove."></label>
      <label class="f">사진 누르면 나오는 글 · 제목<input id="pPhT" value="${esc(p.photoTitle||'')}" placeholder="예: 안녕하세요, 황이현입니다"></label>
      <label class="f full">사진 누르면 나오는 글 · 내용<textarea id="pPhN" rows="3" placeholder="사진을 누르면 유리 카드로 떠요">${esc(p.photoNote||'')}</textarea></label>
      <label class="f">마지막 장 · 작은 글씨<input id="pClK" value="${esc(p.closeKick!=null?p.closeKick:'끝까지 봐 주셔서')}" placeholder="끝까지 봐 주셔서"></label>
      <label class="f">마지막 장 · 큰 글씨<input id="pClH" value="${esc(p.closeTitle!=null?p.closeTitle:'감사합니다.')}" placeholder="감사합니다."></label>
      <label class="f full">마지막 장 · 한 줄 (비우면 한 줄 소개가 들어가요)<input id="pClT" value="${esc(p.closeText||'')}" placeholder="예: 브랜드의 다음 이야기를 함께 만들고 싶어요"></label>
      <p class="sm mut full" style="margin:0">배경을 지운 PNG(누끼) 사진을 올리면 표지에서 큰 글자 앞에 서 있는 모습이 돼요. 일반 사진은 아치 모양 액자에 담겨요. 아이폰은 사진 속 사람을 길게 눌러 "공유 → 이미지 저장"하면 누끼 PNG가 만들어져요.</p>
      <label class="f full" hidden>약력 한 줄<input id="pBio" value="${esc(p.bio||'')}"></label>
      <label class="f full" hidden>자기소개<textarea id="pIntro" rows="5">${esc(p.intro||'')}</textarea></label>
      <label class="f">이메일<input id="pMail" type="email" value="${esc(p.email||'')}" placeholder="name@example.com"></label>
      <label class="f">전화번호<input id="pPhone" type="tel" value="${esc(p.phone||'')}" placeholder="010-0000-0000"></label>
      <div class="f full row" style="gap:18px"><label class="switch"><input type="checkbox" id="pShowMail" ${p.showEmail!==false?'checked':''}> 포트폴리오에 이메일 보이기</label><label class="switch"><input type="checkbox" id="pShowPhone" ${p.showPhone?'checked':''}> 포트폴리오에 전화번호 보이기</label></div>
    </div></div>
    <div class="stack sec" style="gap:20px"><div hidden><h4>학력</h4><div id="edEd" class="stack" style="gap:6px;margin-top:8px"></div><button class="btn sm" id="edAdd" style="margin-top:8px">+ 학력</button></div>
      <div><h4>SNS 계정</h4><div id="snsEd" class="stack" style="gap:6px;margin-top:8px"></div><button class="btn sm" id="snsAdd" style="margin-top:8px">+ 계정</button></div></div>
    <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn pri" id="pSave">프로필 저장</button></div></div>

  <div class="card sec"><h2>표지 사진 배치</h2><p class="sm mut" style="margin:6px 0 14px">움직이면 오른쪽 미리보기에 바로 반영돼요.</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start">
      <div class="stack">
        ${[['lx','좌우 위치',-30,30,1,se.layout.x],['ly','세로 위치',-20,30,1,se.layout.y],['ls','크기',60,150,1,Math.round((se.layout.scale||1)*100)],['lf','사진 초점 (위 ↔ 아래)',0,100,1,se.layout.focus??25],['lfd','아래쪽 흐림 정도',0,50,1,se.layout.fade??22]].map(([id,l,mn,mx,st,v])=>`<label class="f">${l} <span class="dim" id="${id}v">${v}</span><input type="range" id="${id}" min="${mn}" max="${mx}" step="${st}" value="${v}" style="padding:0"></label>`).join('')}
        <label class="switch"><input type="checkbox" id="lfront" ${se.layout.front!==false?'checked':''}> 사진을 글자 앞에 세우기</label>
        <button class="btn sm" id="lreset" style="justify-self:start">위치 처음대로</button>
        <h4 style="margin-top:8px" hidden>표지 버튼</h4><div id="btnOrd" class="stack" style="gap:6px" hidden></div>
        <label class="f" hidden>버튼 정렬<select id="lalign">${[['center','가운데'],['left','왼쪽'],['right','오른쪽']].map(([k,l])=>`<option value="${k}" ${se.layout.btnAlign===k?'selected':''}>${l}</option>`).join('')}</select></label>
      </div>
      <div><div style="border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--bg);aspect-ratio:4/3.4"><iframe id="pfPrev" title="표지 미리보기" src="${PF_URL}#preview" style="width:100%;height:100%;border:0"></iframe></div><p class="sm dim" style="margin-top:6px">미리보기는 공개 항목만 보여요.</p></div>
    </div></div>

  <div class="card sec"><h2>배경음악</h2><p class="sm mut" style="margin:6px 0 14px">기본 곡은 바흐 평균율 1권 프렐류드 C장조(BWV 846)를 하프시코드와 현악 음색으로 연주한 버전이에요. 방문자가 음악 버튼을 눌러야 재생돼요.</p>
    <div class="stack"><label class="switch"><input type="checkbox" id="muP" ${se.music.portfolio!==false?'checked':''}> 포트폴리오에 음악 버튼 보이기</label>
    <label class="switch"><input type="checkbox" id="muA" ${se.music.admin?'checked':''}> 관리 사이트에도 음악 버튼 보이기</label>
    <label class="f">볼륨 <span class="dim" id="muVv">${Math.round((se.music.vol??.6)*100)}</span><input type="range" id="muV" min="0" max="100" value="${Math.round((se.music.vol??.6)*100)}" style="padding:0"></label>
    <div class="row"><span class="sm">곡: <b id="muName">${se.music.file?esc(se.music.title||'직접 올린 음악'):'바흐 · 프렐류드 C장조 (기본)'}</b></span><button class="btn sm" id="muUp">음악 파일 올리기</button>${se.music.file?'<button class="btn ghost sm" id="muDef">기본 곡으로</button>':''}<button class="btn sm" id="muTry">미리 듣기</button></div></div></div>

  <div class="card sec"><h2>공개 범위</h2><p class="sm mut" style="margin:6px 0 12px">항목마다 "포트폴리오에 공개"를 켜고 끌 수 있고, 여기서 한 번에 바꿀 수도 있어요. 원고료는 항상 비공개예요.</p><div id="visTbl"></div></div>

  <div class="card sec"><h2>경력 필터 설정</h2><p class="sm mut" style="margin:6px 0 12px">경력 화면 필터 줄의 이름·순서·보이기, 항목 추가·이름 바꾸기·삭제, 나만의 필터 줄 만들기. 활동 하나하나의 분류는 경력 화면에서 "✎ 분류"를 눌러 바꿔요.</p><div id="cfEd" class="stack" style="gap:10px"></div></div>

  <div class="card sec"><h2>화면 · 분류 편집</h2><p class="sm mut" style="margin:6px 0 12px">각 화면의 버튼 이름·순서·보이기와 분류 항목(활동 유형, 형식, 태그, 진행 단계 등)을 고쳐요. 각 화면 오른쪽 위 "✎ 화면 편집"으로도 열 수 있어요.</p><div class="chips" id="peGo">${Object.entries(PAGE_NAME).map(([k,l])=>`<button class="chip" data-v="${k}">${l}</button>`).join('')}</div>
    <details style="margin-top:14px"><summary style="cursor:pointer" class="sm">모든 분류 항목 한 번에 보기</summary><div id="allLists" class="grid g2" style="margin-top:12px"></div></details></div>

  <div class="card sec"><label class="switch" style="margin-bottom:12px"><input type="checkbox" id="navAll" ${S.settings.showAllNav?'checked':''}> 숨긴 메뉴 다시 보기 (오늘 · 캘린더 · 뷰티 랩 · 지원 현황 · 자기소개서 · 문서함 · 명예의 전당)</label><h2>관리 사이트 메뉴 이름 · 순서</h2><p class="sm mut" style="margin:6px 0 12px">메뉴 이름을 바꾸면 그 화면 제목도 같이 바뀌어요. 예: 경력 → 활동 기록</p><div id="navOrd" class="stack" style="gap:6px"></div></div>

  <div class="card sec"><h2>비밀번호</h2><p class="sm mut" style="margin:6px 0 14px">관리 사이트에 들어올 때와 포트폴리오에서 관리자로 넘어갈 때 묻는 4자리 숫자예요. 처음 비밀번호는 0503이에요.</p>
    <div class="form" style="max-width:520px"><label class="f">지금 비밀번호<input id="pinOld" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><span></span><label class="f">새 비밀번호 (숫자 4자리)<input id="pinNew" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><label class="f">새 비밀번호 한 번 더<input id="pinNew2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" id="pinSave">비밀번호 바꾸기</button><span class="sm dim">잊어버리면 이 브라우저에서는 들어올 수 없으니 꼭 기억해 두세요.</span></div></div>

  <div class="card sec"><h2>AI 연결</h2><p class="sm mut" style="margin:6px 0 14px">요약, 자동 분류, 성분 분석, 인사이트 캡처 읽기에 쓰여요. 키는 이 브라우저에만 저장되고 다른 곳으로 보내지지 않아요.</p>
    <div class="form"><label class="f">서비스<select id="aiP">${[['none','연결 안 함'],['gemini','Google Gemini (무료 한도 있음)'],['anthropic','Claude API (Anthropic)']].map(([k,l])=>`<option value="${k}" ${ai.provider===k?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="f">모델 (비워두면 기본값)<input id="aiM" value="${esc(ai.auto?'':(ai.model||''))}" placeholder="${ai.provider==='anthropic'?'claude-haiku-5-5':'비워두면 자동으로 골라요'}"></label>
    <label class="f">속도 · 품질<select id="aiSp"><option value="fast" ${ai.speed!=='quality'?'selected':''}>빠르게 (가벼운 모델, 추천)</option><option value="quality" ${ai.speed==='quality'?'selected':''}>정확하게 (조금 느림, 자소서용)</option></select></label>
    <label class="f full">API 키<input id="aiK" type="password" value="${esc(ai.key||'')}" autocomplete="off"></label></div>
    <details style="margin-top:10px" class="sm mut"><summary style="cursor:pointer">키 발급 방법</summary><p style="margin-top:8px">Gemini: aistudio.google.com/apikey 에서 Google 로그인 → Create API key → 복사해서 위에 붙여넣기. 모델 칸은 비워두면 지금 쓸 수 있는 무료 모델을 알아서 골라요.<br>Claude: console.anthropic.com → API Keys → Create Key. 사용한 만큼 요금이 나가요.</p></details>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="aiT">연결 테스트</button><button class="btn pri" id="aiS">저장</button></div></div>

  <div class="card sec"><h2>포트폴리오 발행</h2><p class="sm mut" style="margin:6px 0 14px">공개로 표시한 항목만 정리해서 GitHub의 포트폴리오 사이트에 올려요. 기획안, 일정, 지원 현황, 셀프 평가는 절대 올라가지 않아요.</p>
    <h4>포트폴리오 섹션 순서 · 보이기</h4><p class="sm mut">위아래 화살표로 순서를 바꾸고, 체크를 끄면 숨겨져요. 메뉴 순서도 같이 바뀌어요.</p><div id="secOrd" class="stack" style="gap:6px;margin:10px 0 16px"></div>
    
    <div class="form"><label class="f">GitHub 사용자 이름<input id="ghO" value="${esc(gh.owner)}" placeholder="예: yihyun"></label><label class="f">저장소 이름<input id="ghR" value="${esc(gh.repo)}" placeholder="예: portfolio"></label>
      <label class="f">브랜치<input id="ghB" value="${esc(gh.branch||'main')}"></label><label class="f full">포트폴리오 주소 (Vercel을 쓰면 그 주소)<input id="ghU" value="${esc(gh.site||'')}" placeholder="https://hwangyihyun.vercel.app"></label><label class="f">토큰<span class="row" style="gap:6px;flex-wrap:nowrap"><input id="ghT" type="password" value="${esc(gh.token||'')}" autocomplete="off" placeholder="github_pat_…" style="flex:1"><button class="btn sm" id="ghTv" type="button">보기</button><button class="btn sm" id="ghTc" type="button">복사</button></span></label></div>
    <label class="row sm" style="margin-top:12px"><input type="checkbox" id="pfAuto" ${se.pfAuto!==false?'checked':''}> 발행할 때 포폴 요약이 없는 경력은 AI로 자동 요약 (AI 연결 시)</label>
    <div class="row" style="justify-content:space-between;margin-top:14px"><div class="row"><a class="btn" href="index.html#preview" target="_blank" rel="noopener">미리보기</a><button class="btn" id="pfDl">데이터 파일 받기</button></div><div class="row"><button class="btn" id="ghS">설정 저장</button><button class="btn pri" id="pfPub">포트폴리오 발행</button></div></div>
    <div id="pubLog" class="sm mut" style="margin-top:10px;white-space:pre-wrap"></div>
    ${se.lastPublish?`<p class="sm dim">마지막 발행 ${fmtD(se.lastPublish)}${gh.site&&/^https:\/\//.test(gh.site)?` · <a href="${esc(gh.site)}" target="_blank" rel="noopener">${esc(gh.site)}</a>`:gh.owner&&gh.repo?` · <a href="https://${esc(gh.owner)}.github.io/${esc(gh.repo)}/" target="_blank" rel="noopener">${esc(gh.owner)}.github.io/${esc(gh.repo)}</a>`:''}</p>`:''}</div>

  <div class="card sec" id="projCard"><h2>포트폴리오 프로젝트</h2><p class="sm mut" style="margin:6px 0 12px">포트폴리오 메인에 위에서부터 이 순서대로 나와요. 계정 · 대외활동 · 공모전 · 기획 프로젝트를 섞어서 넣고, 중요한 것일수록 큰 카드로 골라 주세요. 내용은 경력 상세의 "이력 정리"와 기획 프로젝트 상세에서 써요.</p><div id="pjL"></div><div class="row" style="margin-top:10px"><button class="btn sm" id="pjAdd">+ 프로젝트 추가</button><button class="btn ghost sm" id="pjSort">중요도 순 정렬</button><a class="btn ghost sm" href="${PF_URL}#preview" target="_blank" rel="noopener">미리보기에서 직접 배치하기 ↗</a></div></div>

  <div class="card sec" id="brandCard"><h2>함께한 브랜드 (포폴 맨 밑 흐르는 줄)</h2><p class="sm mut" style="margin:6px 0 12px">협찬 기록에 있는 브랜드는 자동으로 들어가요. 기록 없이 이름만 넣거나, 줄에서 빼고 싶은 브랜드를 여기서 정해요. 바꾼 뒤 포트폴리오 발행을 눌러 주세요.</p><div class="row" style="gap:6px;flex-wrap:wrap"><input id="bbIn" placeholder="브랜드 이름 (여러 개는 쉼표로: 토리든, 라운드랩)" style="flex:1;min-width:220px"><button type="button" class="btn pri" id="bbAdd">추가</button></div><div id="bbL" style="margin-top:12px"></div></div>
  <div class="card sec" id="devCard"><h2>개발 과정</h2><p class="sm mut" style="margin:6px 0 12px">포트폴리오 맨 위 "개발 과정" 버튼을 누르면 보이는 내용이에요. 비우고 저장하면 버튼이 사라져요.<br>쓰는 법: <b>#</b> 제목, <b>##</b> 큰 소제목, <b>###</b> 작은 소제목, <b>-</b> 목록, <b>**굵게**</b>, <b>&gt;</b> 강조 문장, <b>| 칸 | 칸 |</b> 표 (첫 줄이 머리글), <b>=&gt; 가 → 나 → 다</b> 흐름도, <b>:: 숫자 | 설명 :: 숫자 | 설명</b> 숫자 카드</p><label class="f" style="margin-bottom:10px">버튼 이름<input id="dvL" value="${esc(se.devLabel||'이 사이트, 왜 만들었을까?')}" placeholder="이 사이트, 왜 만들었을까?"></label><textarea id="dvT" rows="18" style="font-family:ui-monospace,Menlo,monospace;font-size:13px;line-height:1.6">${esc(se.devlog||'')}</textarea><div class="row" style="margin-top:10px;gap:8px"><button class="btn pri sm" id="dvS">저장</button><button class="btn ghost sm" id="dvR">기본 내용으로 되돌리기</button></div></div>
  <div class="card sec" id="toolCard"><h2>툴 · 사용 능력</h2><p class="sm mut" style="margin:6px 0 12px">포트폴리오 첫 장, 사진 아래에 원그래프로 보여요. 숙련도를 0~100%로 적어 주세요. 메모 칸은 나만 봐요.</p><div id="tlL"></div><div class="row" style="margin-top:10px"><button class="btn sm" id="tlAdd">+ 툴 추가</button><button class="btn sm pri" id="tlSave">툴 저장</button></div></div>

  <div class="card sec" id="syncCard"><h2>기기 간 자동 동기화</h2><p class="sm mut" style="margin:6px 0 14px">켜 두면 컴퓨터·휴대폰 어디서 저장하든 몇 초 뒤 비공개 GitHub 저장소에 올라가고, 다른 기기는 열 때 자동으로 받아와요. 위 "포트폴리오 발행"의 GitHub 사용자 이름·토큰을 같이 써요.</p>
    <div class="form"><label class="f">데이터 저장소 이름 (비공개)<input id="syR" value="${esc((se.sync&&se.sync.repo)||'HYH-data')}"></label>
      <label class="f">상태<span id="syS" class="sm" style="padding:10px 0">${se.sync&&se.sync.on?'켜짐':'꺼짐'}</span></label></div>
    <div class="row" style="margin-top:12px">${se.sync&&se.sync.on?'<button class="btn pri" id="syNow">지금 동기화</button><button class="btn ghost" id="syOff">끄기</button>':'<button class="btn pri" id="syOn">동기화 켜기</button>'}</div>
    <details class="sm mut" style="margin-top:12px"><summary>처음 한 번 준비하기</summary><ol style="margin:8px 0 0 18px;line-height:1.9">
      <li>GitHub에서 <b>New repository</b> → 이름 <b>HYH-data</b> → <b>Private</b> 선택 → 만들기</li>
      <li>GitHub → Settings → Developer settings → Fine-grained tokens → 지금 쓰는 토큰 → <b>Edit</b> → Repository access에 <b>HYH-data</b> 추가 → Save</li>
      <li>여기서 <b>동기화 켜기</b> (다른 기기도 토큰을 넣고 똑같이 켜기)</li></ol></details></div>

  <div class="card sec"><h2>백업 · 옮기기</h2><p class="sm mut" style="margin:6px 0 14px">모든 데이터와 첨부 파일이 파일 하나로 저장돼요. 다른 기기나 브라우저에서 "가져오기"하면 그대로 이어서 쓸 수 있어요.</p>
    <div class="row"><button class="btn pri" id="bkE">백업 파일 받기</button><button class="btn" id="bkI">백업 가져오기</button><label class="row sm"><input type="checkbox" id="bkK"> API 키·토큰도 포함</label></div></div>

  <div class="card sec"><h2>일정 템플릿</h2><p class="sm mut" style="margin:6px 0 14px">마감 역산 일정의 단계. 한 줄에 "단계 이름, 마감 며칠 전" (마감 당일은 0)</p>
    <div class="grid g2">${Object.entries(se.templates).map(([k,v])=>`<label class="f"><span>${esc(k)}</span><textarea data-tp="${esc(k)}" rows="6">${esc(v.map(s=>s[0]+', '+s[1]).join('\n'))}</textarea></label>`).join('')}</div>
    <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" id="tpNew">+ 새 템플릿</button><button class="btn pri" id="tpS">템플릿 저장</button></div></div>

  <div class="card sec" style="border-color:rgba(255,133,144,.3)"><h3>초기화</h3><p class="sm mut" style="margin:6px 0 12px">이 브라우저의 모든 데이터를 지워요. 먼저 백업하세요.</p><button class="btn danger" id="rst">전체 초기화</button></div>`;
  /* 목차: 카드가 많아서 맨 위에 바로가기 */
  {const cards=$$('main .card').filter(c=>c.querySelector('h2,h3')&&!c.hidden&&c.offsetParent!==null);
    const nav=document.createElement('nav');nav.className='six';nav.setAttribute('aria-label','관리자 목차');
    nav.innerHTML=cards.map((c,i)=>{c.id=c.id||'sx'+i;c.style.scrollMarginTop='76px';return `<button type="button" data-sx="${c.id}">${esc(c.querySelector('h2,h3').textContent.trim())}</button>`}).join('');
    $('main .ph').after(nav);$$('[data-sx]',nav).forEach(b=>b.onclick=()=>document.getElementById(b.dataset.sx).scrollIntoView({behavior:'smooth',block:'start'}))}
  drawEd();drawSns();
  $('#pinSave').onclick=()=>{const o=$('#pinOld').value,n=$('#pinNew').value,n2=$('#pinNew2').value;
    if(Lock.hash(o)!==Lock.current()){toast('지금 비밀번호가 달라요');return}
    if(!/^\d{4}$/.test(n)){toast('새 비밀번호는 숫자 4자리로 해주세요');return}
    if(n!==n2){toast('새 비밀번호 두 번이 서로 달라요');return}
    se.pinHash=Lock.setPin(n);St.save('settings');['pinOld','pinNew','pinNew2'].forEach(i=>$('#'+i).value='');toast('비밀번호를 바꿨어요')};
  if(V.careerFilterEditor)V.careerFilterEditor($('#cfEd'));
  $('#peGo').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;pendingEdit=b.dataset.v;location.hash='#'+b.dataset.v};
  const drawAll=()=>{const el=$('#allLists');el.innerHTML=Object.keys(St.LISTS).map(listBox).join('');wireLists(el,drawAll)};drawAll();
  /* 순서 편집기 */
  const ordList=(el,items,{label=false,onChange})=>{const draw=()=>{el.innerHTML=items.map((it,i)=>`<div class="row" style="flex-wrap:nowrap;background:var(--field);border:1px solid var(--line);border-radius:10px;padding:6px 8px"><input type="checkbox" data-os="${i}" ${it.show!==false?'checked':''} aria-label="보이기">${label?`<input data-ol="${i}" value="${esc(it.label)}" style="padding:6px 10px">`:`<span style="flex:1">${esc(it.label)}</span>`}<button class="btn ghost sm" data-ou="${i}" aria-label="위로" ${i?'':'disabled'}>↑</button><button class="btn ghost sm" data-od="${i}" aria-label="아래로" ${i<items.length-1?'':'disabled'}>↓</button></div>`).join('');
    $$('[data-os]',el).forEach(x=>x.onchange=()=>{items[+x.dataset.os].show=x.checked;onChange()});$$('[data-ol]',el).forEach(x=>x.oninput=()=>{items[+x.dataset.ol].label=x.value;onChange()});
    $$('[data-ou]',el).forEach(x=>x.onclick=()=>{const i=+x.dataset.ou;[items[i-1],items[i]]=[items[i],items[i-1]];draw();onChange()});$$('[data-od]',el).forEach(x=>x.onclick=()=>{const i=+x.dataset.od;[items[i+1],items[i]]=[items[i],items[i+1]];draw();onChange()})};draw()};
  const L=se.layout;let pv=null;const refresh=()=>{St.save('settings');clearTimeout(pv);pv=setTimeout(()=>{const f=$('#pfPrev');if(!f)return;try{f.contentWindow.location.reload()}catch(e){f.src=PF_URL+'#preview'}},450)};
  const SECL={projects:'프로젝트',works:'콘텐츠',data:'성과 데이터',certs:'자격증',collabs:'함께한 브랜드',products:'제품 분석',trends:'트렌드 노트',apps:'도전 기록 (지원 현황)',essays:'자기소개서',docs:'자료 (이력서·포폴 파일)',refs:'레퍼런스 보드',ideas:'아이디어 노트',events:'진행 중인 일정'};
  L.order=L.order.filter(k=>SECL[k]);
  const secItems=L.order.concat(Object.keys(SECL).filter(k=>!L.order.includes(k))).map(k=>({k,label:SECL[k],show:k==='data'?(se.pfSections.formats||se.pfSections.growth):se.pfSections[k]!==false}));
  ordList($('#secOrd'),secItems,{onChange:()=>{L.order=secItems.map(x=>x.k);secItems.forEach(x=>{if(x.k==='data'){se.pfSections.formats=se.pfSections.growth=x.show}else se.pfSections[x.k]=x.show});refresh()}});
  
  ordList($('#btnOrd'),L.buttons,{label:true,onChange:refresh});
  [['lx','x',1],['ly','y',1],['ls','scale',.01],['lf','focus',1],['lfd','fade',1]].forEach(([id,k,m])=>$('#'+id).oninput=e=>{L[k]=+e.target.value*m;$('#'+id+'v').textContent=e.target.value;refresh()});
  {const na=$('#navAll');if(na)na.onchange=e=>{S.settings.showAllNav=e.target.checked;St.save('settings');drawNav()}}
  $('#lfront').onchange=e=>{L.front=e.target.checked;refresh()};$('#lalign').onchange=e=>{L.btnAlign=e.target.value;refresh()};
  $('#lreset').onclick=()=>{Object.assign(L,{x:0,y:0,scale:1,focus:25,fade:22,front:true});St.save('settings');V.settings.render()};
  const VIS=[['careers','경력',x=>x.public!==false],['school','기획 프로젝트',x=>!!x.public],['certs','자격증',x=>x.public!==false],['works','제작물',x=>!!x.public],['collabs','협업 브랜드',x=>x.public!==false],['products','제품 분석',x=>!!x.public],['trends','트렌드 노트',x=>!!x.public],['apps','지원 현황',x=>!!x.public],['essays','자기소개서',x=>!!x.public],['docs','문서함',x=>!!x.public],['refs','레퍼런스',x=>!!x.public],['ideas','아이디어',x=>!!x.public],['events','일정',x=>!!x.public]];
  const drawVis=()=>{$('#visTbl').innerHTML=`<table class="stack"><thead><tr><th>항목</th><th class="r">공개 / 전체</th><th></th></tr></thead><tbody>${VIS.map(([c,l,f])=>`<tr><td><b>${l}</b></td><td class="r">${S[c].filter(f).length} / ${S[c].length}</td><td style="text-align:right"><button class="btn sm" data-va="${c}">전부 공개</button> <button class="btn ghost sm" data-vn="${c}">전부 비공개</button></td></tr>`).join('')}</tbody></table>`;
    $$('[data-va]').forEach(b=>b.onclick=()=>{S[b.dataset.va].forEach(x=>x.public=true);St.save(b.dataset.va);drawVis();refresh()});$$('[data-vn]').forEach(b=>b.onclick=()=>{S[b.dataset.vn].forEach(x=>x.public=false);St.save(b.dataset.vn);drawVis();refresh()})};
  drawVis();
  const nav=navItems();ordList($('#navOrd'),nav,{label:true,onChange:()=>{se.nav=nav.map(n=>({k:n.k,label:(n.label||'').trim()||NAVDEF.find(d=>d.k===n.k).label,show:n.k==='settings'?true:n.show}));St.save('settings');drawNav()}});
  /* 음악 */
  const M=se.music;
  $('#muP').onchange=e=>{M.portfolio=e.target.checked;St.save('settings')};
  $('#muA').onchange=e=>{M.admin=e.target.checked;St.save('settings');toast(e.target.checked?'새로고침하면 왼쪽 아래에 음악 버튼이 생겨요':'새로고침하면 음악 버튼이 사라져요')};
  $('#muV').oninput=e=>{M.vol=+e.target.value/100;$('#muVv').textContent=e.target.value;if(window.BGM)BGM.setVol(M.vol);St.save('settings')};
  $('#muUp').onclick=async()=>{const [f]=await pick('audio/*');if(!f)return;if(f.size>20*1024*1024){toast('20MB 이하 음악 파일만 올릴 수 있어요');return}M.file=await St.putFile(f);M.title=f.name.replace(/\.[^.]+$/,'');St.save('settings');V.settings.render()};
  const md=$('#muDef');if(md)md.onclick=()=>{M.file='';M.title='';St.save('settings');V.settings.render()};
  $('#muTry').onclick=async e=>{if(!window.BGM)return;if(BGM.playing){BGM.stop();e.target.textContent='미리 듣기';return}const ok=await BGM.preview({file:M.file?await St.fileURL(M.file):'',vol:M.vol??.6});if(ok)e.target.textContent='정지'};
  let photoId=p.photo,coverId=p.cover,acc=p.accent;
  $('#sCv').onclick=async()=>{const [f]=await pick('image/*');if(!f)return;
    const setCover=async blob=>{coverId=await St.putFile(blob instanceof File?blob:new File([blob],'cover.png',{type:'image/png'}));$('#sCv').style.backgroundImage=`url('${await St.fileURL(coverId)}')`;p.cover=coverId;await St.saveNow('profile');toast('표지 사진을 바꿨어요');const fr=$('#pfPrev');if(fr)try{fr.contentWindow.location.reload()}catch(e){}};
    if(!window.Cutout||await Cutout.hasAlpha(f)){await setCover(f);return}
    cutoutDialog(f,setCover)};
  $('#sPh').onclick=async()=>{const [f]=await pick('image/*');if(!f)return;photoId=await St.putFile(f);const u=await St.fileURL(photoId);$('#sPh').style.backgroundImage=`url('${u}')`;acc=await accentFrom(f);applyAccent(acc)};
  $('#edAdd').onclick=()=>{ED.push({school:'',major:'',period:''});drawEd()};$('#snsAdd').onclick=()=>{SNS.push({platform:'인스타그램',handle:'',url:''});drawSns()};
  $('#pSave').onclick=async()=>{Object.assign(p,{heroStats:$('#pHs').value.split(/[,·]/).map(x=>x.trim()).filter(Boolean).slice(0,3),name:$('#pName').value.trim(),nameEn:$('#pEn').value.trim(),tagline:$('#pTl').value.trim(),coverWord:$('#pCw').value.trim(),coverWords:$('#pCws').value.trim(),closeKick:$('#pClK').value.trim(),photoTitle:$('#pPhT').value.trim(),photoNote:$('#pPhN').value.trim(),closeTitle:$('#pClH').value.trim(),closeText:$('#pClT').value.trim(),bio:$('#pBio').value.trim(),intro:$('#pIntro').value.trim(),email:$('#pMail').value.trim(),phone:$('#pPhone').value.trim(),showEmail:$('#pShowMail').checked,showPhone:$('#pShowPhone').checked,education:ED.filter(e=>e.school.trim()),sns:SNS.filter(s=>s.handle.trim()||s.url.trim()),photo:photoId,cover:coverId,accent:acc});await St.saveNow('profile');side();toast('프로필 저장')};
  const saveAI=()=>{const m=$('#aiM').value.trim();Object.assign(ai,{provider:$('#aiP').value,model:m,auto:!m,cands:null,noThinkCfg:false,key:$('#aiK').value.trim(),speed:$('#aiSp').value});St.save('settings')};
  $('#aiS').onclick=()=>{saveAI();toast('AI 설정 저장')};
  $('#aiT').onclick=e=>{saveAI();withAI(e.target,async()=>{const r=await St.ai('연결 테스트입니다. "연결됐어요" 라고만 답하세요.');toast('응답: '+r.slice(0,40))})};
  if($('#ghTv'))$('#ghTv').onclick=e=>{const i=$('#ghT');i.type=i.type==='password'?'text':'password';e.target.textContent=i.type==='password'?'보기':'숨기기'};
  if($('#ghTc'))$('#ghTc').onclick=async()=>{const v=$('#ghT').value.trim();if(!v){toast('토큰이 비어 있어요');return}try{await navigator.clipboard.writeText(v);toast('토큰을 복사했어요. 다른 기기에 붙여 넣은 뒤 메시지는 지워 주세요')}catch(e){const i=$('#ghT');i.type='text';i.select();document.execCommand('copy');toast('복사했어요')}};
  const saveGH=()=>{Object.assign(gh,{site:$('#ghU').value.trim(),owner:$('#ghO').value.trim(),repo:$('#ghR').value.trim(),branch:$('#ghB').value.trim()||'main',token:$('#ghT').value.trim()});keepGH();se.pfAuto=$('#pfAuto').checked;St.save('settings')};
  $('#ghS').onclick=()=>{saveGH();toast('발행 설정 저장')};
  $('#pfPub').onclick=e=>{saveGH();publish(e.target)};
  $('#pfDl').onclick=async()=>{const pf=St.buildPortfolio({});download(new Blob([JSON.stringify(pf,null,1)],{type:'application/json'}),'portfolio.json');toast('사진은 GitHub 발행 때 함께 올라가요')};
  $('#bkE').onclick=async e=>{e.target.disabled=true;e.target.textContent='만드는 중…';try{const b=await St.exportAll($('#bkK').checked);download(b,`archive-backup-${today()}.json`);se.lastBackup=today();St.save('settings');side();toast('백업 파일을 받았어요')}finally{e.target.disabled=false;e.target.textContent='백업 파일 받기'}};
  /* 포트폴리오 프로젝트: 순서 · 카드 크기 · 로고 비침 */
  const pjLabel=ref=>{const [t,id]=ref.split(':');if(t==='s'){const x=(S.school||[]).find(y=>y.id===id);return x?['기획 프로젝트',x.title||'(제목 없음)']:null}const c=S.careers.find(x=>x.id===id);return c?[c.cs&&c.cs.mode==='account'?'내 계정':/공모전/.test((c.type||'')+c.title)?'공모전':(c.type||'활동'),c.title]:null};
  const SZ=[['3','큰'],['2','중간'],['1','작은']];
  const pjDraw=()=>{const L=se.pfProjects=(se.pfProjects||[]).filter(x=>pjLabel(x.ref));$('#pjL').innerHTML=L.length?L.map((x,i)=>{const [t,l]=pjLabel(x.ref);return `<div class="row" style="gap:8px;padding:8px 0;border-top:1px solid var(--line);flex-wrap:wrap"><b style="width:22px">${i+1}</b><span class="tag">${esc(t)}</span><button type="button" class="btn ghost sm" data-po="${esc(x.ref)}" style="flex:1 1 180px;min-width:0;justify-content:flex-start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l)}</button><select data-ps="${i}" aria-label="카드 크기" style="width:auto">${SZ.map(([v,n])=>`<option value="${v}" ${String(x.size||2)===v?'selected':''}>${n} 카드</option>`).join('')}</select><label class="row sm" style="gap:4px"><input type="checkbox" data-pk="${i}" ${(x.dark!=null?x.dark:(+x.size||2)===3)?'checked':''}> 검정 카드</label><label class="row sm" style="gap:4px"><input type="checkbox" data-pl="${i}" ${x.logo!==false?'checked':''}> 로고 비침</label><button class="btn ghost sm" data-pu="${i}" ${i?'':'disabled'} aria-label="위로">↑</button><button class="btn ghost sm" data-pd="${i}" ${i<L.length-1?'':'disabled'} aria-label="아래로">↓</button><button class="btn ghost sm danger" data-px="${i}">빼기</button></div>`}).join(''):'<p class="sm dim">아직 넣은 프로젝트가 없어요. "+ 프로젝트 추가"로 골라 주세요.</p>';
    const L2=se.pfProjects;const mv=(i,d)=>{[L2[i],L2[i+d]]=[L2[i+d],L2[i]];St.save('settings');pjDraw()};
    $$('[data-pu]').forEach(b=>b.onclick=()=>mv(+b.dataset.pu,-1));$$('[data-pd]').forEach(b=>b.onclick=()=>mv(+b.dataset.pd,1));
    $$('[data-px]').forEach(b=>b.onclick=()=>{L2.splice(+b.dataset.px,1);St.save('settings');pjDraw()});
    $$('[data-ps]').forEach(b=>b.onchange=()=>{const it=L2[+b.dataset.ps];it.size=+b.value;delete it.w;delete it.h;St.save('settings')});
    $$('[data-pl]').forEach(b=>b.onchange=()=>{L2[+b.dataset.pl].logo=b.checked;St.save('settings')});
    $$('[data-pk]').forEach(b=>b.onchange=()=>{L2[+b.dataset.pk].dark=b.checked;St.save('settings')});
    $$('[data-po]').forEach(b=>b.onclick=()=>{const [t,id]=b.dataset.po.split(':');t==='s'?V.school.detail(id):V.careers.detail(id)})};
  if($('#bbL')){const PB=()=>{const P=se.pfBrands=se.pfBrands||{};P.extra=P.extra||[];P.hide=P.hide||[];return P};const nm=b=>String(b||'').replace(/\s*\(.*\)/,'').trim();
    const bbDraw=()=>{const P=PB();const shown=St.buildPortfolio(null).collabs.map(b=>({id:b.id||b.brand,brand:nm(b.brand),extra:!!b.extra,paid:!!b.paid}));
      const hidden=P.hide.map(id=>{const c=S.collabs.find(x=>x.id===id),e=P.extra.find(x=>x.id===id);return c||e?{id,brand:nm((c||e).brand)}:null}).filter(Boolean);
      const it=(b,h)=>`<li class="bb-i${h?' off':''}"><span>${Store.esc(b.brand)}${b.extra?' <small>직접 추가</small>':''}${b.paid?' <small>유가</small>':''}</span><button type="button" class="bb-b" data-${h?'show':'del'}="${Store.esc(b.id)}">${h?'다시 보이기':'빼기'}</button></li>`;
      $('#bbL').innerHTML=`<p class="sm mut" style="margin:0 0 6px">줄에 보이는 브랜드 <b>${shown.length}</b>개</p><ul class="bb-list">${shown.map(b=>it(b,false)).join('')}</ul>${hidden.length?`<p class="sm mut" style="margin:14px 0 6px">뺀 브랜드 ${hidden.length}개</p><ul class="bb-list">${hidden.map(b=>it(b,true)).join('')}</ul>`:''}`;
      $$('#bbL [data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del,P=PB();const ex=P.extra.findIndex(x=>x.id===id);if(ex>=0)P.extra.splice(ex,1);else if(!P.hide.includes(id))P.hide.push(id);St.save('settings');bbDraw()});
      $$('#bbL [data-show]').forEach(b=>b.onclick=()=>{const P=PB();P.hide=P.hide.filter(x=>x!==b.dataset.show);St.save('settings');bbDraw()});
      return shown};
    let SH=bbDraw();
    const add=()=>{const names=$('#bbIn').value.split(/[,，\n]/).map(x=>x.trim()).filter(Boolean);if(!names.length)return;const P=PB();const have=new Set(SH.map(b=>b.brand.toLowerCase()));let n=0;
      names.forEach(x=>{if(have.has(x.toLowerCase()))return;have.add(x.toLowerCase());P.extra.push({id:'xb_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),brand:x});n++});
      if(!n){toast('이미 있는 브랜드예요');return}$('#bbIn').value='';St.save('settings');SH=bbDraw();toast(n+'개 넣었어요')};
    $('#bbAdd').onclick=add;$('#bbIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}}}
  if($('#pjL')){pjDraw();$('#pjSort').onclick=()=>{const A=se.pfProjects||[];const o=A.map((x,i)=>[x,i]).sort((p,q)=>(+q[0].size||2)-(+p[0].size||2)||p[1]-q[1]).map(z=>z[0]);A.splice(0,A.length,...o);St.save('settings');pjDraw();toast('큰 카드부터 순서대로 정렬했어요')};$('#pjAdd').onclick=()=>{const has=new Set((se.pfProjects||[]).map(x=>x.ref));const items=[...St.careerOrder(S.careers).map(c=>'c:'+c.id),...(S.school||[]).map(x=>'s:'+x.id)].filter(r=>!has.has(r)).map(r=>[r,...pjLabel(r)]);
    openModal(head('프로젝트 추가','눌러서 맨 아래에 추가해요. 순서는 목록에서 ↑↓로 바꿔요')+`<input id="pcQ" placeholder="검색" style="margin-bottom:10px"><div id="pcR" style="max-height:55vh;overflow:auto;display:grid;gap:2px"></div><div class="mfoot"><span></span><button class="btn" data-close>닫기</button></div>`);
    const dr=()=>{const q=$('#pcQ').value.toLowerCase();$('#pcR').innerHTML=items.filter(x=>!q||(x[1]+x[2]).toLowerCase().includes(q)).map(([k,t,l])=>`<button class="btn ghost" style="justify-content:flex-start;text-align:left" data-pa="${esc(k)}"><span class="tag">${esc(t)}</span>&nbsp;${esc(l)}</button>`).join('');
      $$('[data-pa]').forEach(b=>b.onclick=()=>{const r=b.dataset.pa;se.pfProjects=[...(se.pfProjects||[]),{ref:r,size:2,logo:true}];if(r.startsWith('s:')){const x=(S.school||[]).find(y=>'s:'+y.id===r);if(x&&!x.public){x.public=true;St.save('school')}}St.save('settings');b.remove();toast('추가했어요');pjDraw()})};$('#pcQ').oninput=dr;dr()}}
  /* 개발 과정 */
  if($('#dvS')){$('#dvS').onclick=()=>{se.devlog=$('#dvT').value;se.devlogV=window.DEVLOG_V;se.devLabel=$('#dvL').value.trim();St.save('settings');toast(se.devlog.trim()?'저장했어요. 발행하면 포트폴리오에 반영돼요':'비웠어요. 버튼이 사라져요')};
    $('#dvR').onclick=async()=>{if(!(await ask('지금 쓴 내용을 지우고 기본 내용으로 되돌릴까요?','되돌리기',true)))return;$('#dvT').value=DEVLOG0}}
  /* 툴 */
  const LV=[['3','능숙'],['2','활용'],['1','기초']];
  const pctOf=t=>t.pct!=null&&t.pct!==''?+t.pct:({3:90,2:70,1:40})[t.level]||70;
  const tlRow=(t,i)=>`<div class="tlr" data-i="${i}" style="display:grid;grid-template-columns:1.3fr .6fr 2fr 1.3fr auto;gap:6px;padding:6px 0;border-top:1px solid var(--line)"><input data-k="name" value="${esc(t.name||'')}" placeholder="툴 이름" aria-label="툴 이름"><label class="row" style="gap:4px;flex-wrap:nowrap"><input data-k="pct" type="number" min="0" max="100" step="5" value="${pctOf(t)}" aria-label="숙련도 퍼센트" style="min-width:0"><span class="sm mut">%</span></label><input data-k="proof" value="${esc(t.proof||'')}" placeholder="메모 (나만 봄)" aria-label="메모"><input data-k="url" value="${esc(t.url||'')}" placeholder="링크 (선택)" aria-label="링크"><button class="btn ghost sm danger" data-tx="${i}" aria-label="삭제">✕</button></div>`;
  const tlDraw=()=>{$('#tlL').innerHTML=(se.tools||[]).map(tlRow).join('')||'<p class="sm dim">툴을 추가해 주세요</p>';$$('[data-tx]').forEach(b=>b.onclick=()=>{tlRead();se.tools.splice(+b.dataset.tx,1);tlDraw()})};
  const tlRead=()=>{se.tools=$$('.tlr').map(r=>{const o={};r.querySelectorAll('[data-k]').forEach(x=>o[x.dataset.k]=x.value.trim());o.pct=Math.max(0,Math.min(100,+o.pct||0));o.level=o.pct>=80?'3':o.pct>=50?'2':'1';return o}).filter(t=>t.name)};
  if($('#tlL')){tlDraw();$('#tlAdd').onclick=()=>{tlRead();se.tools.push({name:'',pct:70,level:'2'});tlDraw()};$('#tlSave').onclick=()=>{tlRead();St.save('settings');toast('툴을 저장했어요');tlDraw()}}
  const syS=$('#syS');if(syS&&window.Sync){const show=x=>{syS.textContent=x.state==='err'?'⚠ '+x.msg:x.state==='sync'?x.msg:x.state==='wait'?'저장 대기 중…':(se.sync&&se.sync.on?'켜짐 · 최신 상태':'꺼짐');syS.style.color=x.state==='err'?'var(--warn)':''};Sync.onStatus(show);if(Sync.status.state!=='off')show(Sync.status)}
  const syGo=async(btn,fn)=>{btn.disabled=true;try{await fn()}finally{btn.disabled=false}};
  if($('#syOn'))$('#syOn').onclick=e=>syGo(e.target,async()=>{const gh=se.gh;if(!gh.owner||!gh.token){toast('위 "포트폴리오 발행"에 GitHub 사용자 이름과 토큰을 먼저 넣어주세요');return}
    se.sync={on:true,repo:$('#syR').value.trim()||'HYH-data'};await St.saveNow('settings');
    try{let choice='mine';if(await Sync.hasCloud()){choice=(await ask('클라우드에 이미 저장된 데이터가 있어요. 그 데이터를 이 기기로 받아올까요? (다른 기기에서 쓰던 내용이면 "받아오기")','받아오기'))?'cloud':'mine';if(choice==='mine'&&!(await ask('이 기기 데이터로 클라우드를 덮어쓸까요?','덮어쓰기',true))){se.sync.on=false;await St.saveNow('settings');return}}
      const ok=await Sync.enable(choice);if(!ok)throw new Error(Sync.status.msg||'동기화 실패');toast('동기화를 켰어요');await side();route()}
    catch(e){se.sync.on=false;await St.saveNow('settings');toast(e.message);V.settings.render()}});
  if($('#syNow'))$('#syNow').onclick=e=>syGo(e.target,async()=>{se.sync.repo=$('#syR').value.trim()||'HYH-data';await St.saveNow('settings');const got=await Sync.pull();if(Sync.status.state!=='err')await Sync.push();if(Sync.status.state==='err')toast(Sync.status.msg);else{toast(got?'다른 기기 변경 사항을 받았어요':'최신 상태예요');await side();route()}});
  if($('#syOff'))$('#syOff').onclick=async()=>{se.sync.on=false;await St.saveNow('settings');toast('이 기기의 동기화를 껐어요');V.settings.render()};
  $('#bkI').onclick=async()=>{const [f]=await pick('.json,application/json');if(!f)return;if(!(await ask('지금 데이터를 백업 파일 내용으로 바꿀까요?','가져오기')))return;try{await St.importAll(JSON.parse(await f.text()));restoreGH();if(window.Sync)Sync.markAll();toast('가져왔어요');await side();route()}catch(e){toast(e.message||'파일을 읽지 못했어요')}};
  $('#tpS').onclick=()=>{$$('[data-tp]').forEach(t=>{const st=t.value.split('\n').map(l=>l.split(',')).filter(a=>a[0].trim()).map(a=>[a[0].trim(),-Math.abs(parseInt(a[1])||0)]);if(st.length)se.templates[t.dataset.tp]=st});St.save('settings');toast('템플릿 저장')};
  $('#tpNew').onclick=()=>{openModal(head('새 템플릿')+form([{k:'n',label:'템플릿 이름',full:true,ph:'예: 브랜드 협찬 릴스'}])+`<div class="mfoot"><span></span><button class="btn pri" id="tpOk">만들기</button></div>`);$('#tpOk').onclick=()=>{const n=$('#ff_n').value.trim();if(!n)return;se.templates[n]=[['기획',-3],['제작',-1],['마감',0]];St.save('settings');closeModal();V.settings.render()}};
  $('#rst').onclick=async()=>{if(await ask('정말 전부 지울까요? 되돌릴 수 없어요.','전부 삭제',true)){await St.resetAll();location.reload()}};
}};
function drawEd(){const el=$('#edEd');el.innerHTML=ED.map((e,i)=>`<div class="row" style="flex-wrap:nowrap"><input data-es="${i}" value="${esc(e.school)}" placeholder="학교"><input data-em="${i}" value="${esc(e.major)}" placeholder="전공"><input data-ep="${i}" value="${esc(e.period)}" placeholder="2025 ~" style="width:120px;flex:none"><button class="btn ghost sm" data-ex="${i}" aria-label="삭제">×</button></div>`).join('')||'<p class="sm dim">없음</p>';
  $$('[data-es]',el).forEach(x=>x.oninput=()=>ED[+x.dataset.es].school=x.value);$$('[data-em]',el).forEach(x=>x.oninput=()=>ED[+x.dataset.em].major=x.value);$$('[data-ep]',el).forEach(x=>x.oninput=()=>ED[+x.dataset.ep].period=x.value);$$('[data-ex]',el).forEach(x=>x.onclick=()=>{ED.splice(+x.dataset.ex,1);drawEd()})}
function drawSns(){const el=$('#snsEd');el.innerHTML=SNS.map((e,i)=>`<div class="row" style="flex-wrap:nowrap"><select data-sp="${i}" style="width:130px;flex:none">${St.PLATFORMS.map(p=>`<option ${p===e.platform?'selected':''}>${p}</option>`).join('')}</select><input data-sh="${i}" value="${esc(e.handle)}" placeholder="@계정"><input data-su="${i}" value="${esc(e.url)}" placeholder="https://"><button class="btn ghost sm" data-sx="${i}" aria-label="삭제">×</button></div>`).join('')||'<p class="sm dim">없음</p>';
  $$('[data-sp]',el).forEach(x=>x.onchange=()=>SNS[+x.dataset.sp].platform=x.value);$$('[data-sh]',el).forEach(x=>x.oninput=()=>SNS[+x.dataset.sh].handle=x.value);$$('[data-su]',el).forEach(x=>x.oninput=()=>SNS[+x.dataset.su].url=x.value);$$('[data-sx]',el).forEach(x=>x.onclick=()=>{SNS.splice(+x.dataset.sx,1);drawSns()})}

/* 자동 누끼 미리보기 */
function cutoutDialog(file,done){
  let sens=1,res=null;const orig=URL.createObjectURL(file);
  openModal(head('배경 자동 지우기','사진 가장자리 색을 배경으로 보고 사람만 남겨요. 단색 배경 사진에서 가장 잘 돼요.')+`
   <div class="grid g2" style="align-items:start"><div><h4>원본</h4><img src="${orig}" alt="" style="max-height:52vh;margin:8px auto 0;border-radius:10px"></div>
   <div><h4>누끼 결과</h4><div id="coOut" style="margin-top:8px;min-height:200px;border-radius:10px;display:grid;place-items:center;background:repeating-conic-gradient(#ddd 0 25%,#f6f6f6 0 50%) 0 0/18px 18px"><span class="sm mut">계산 중…</span></div></div></div>
   <label class="f" style="margin-top:14px">배경 지우는 강도 <span class="dim" id="coSv">보통</span><input type="range" id="coS" min="50" max="180" value="100" style="padding:0"></label>
   <p class="sm mut" id="coMsg"></p>
   <div class="mfoot"><button class="btn ghost" id="coRaw">원본 그대로 쓰기</button><button class="btn pri" id="coOk" disabled>누끼 적용</button></div>`,{wide:true,close:()=>URL.revokeObjectURL(orig)});
  const run=async()=>{$('#coOk').disabled=true;$('#coOut').innerHTML='<span class="sm mut">계산 중…</span>';
    try{res=await Cutout.cutout(file,{sens});if(!res.blob)throw new Error('사람을 찾지 못했어요');const u=URL.createObjectURL(res.blob);$('#coOut').innerHTML=`<img src="${u}" alt="누끼 결과" style="max-height:52vh">`;$('#coOk').disabled=false;
      $('#coMsg').textContent=res.plain?'남은 배경이 보이면 강도를 올리고, 몸이 잘려 나가면 강도를 내려보세요.':'배경이 복잡한 사진이라 결과가 거칠 수 있어요. 단색 배경 사진을 쓰거나 remove.bg 같은 서비스로 딴 PNG를 올리면 더 깔끔해요.'}
    catch(e){$('#coOut').innerHTML=`<span class="sm" style="color:var(--bad)">${esc(e.message)}</span>`}};
  let tm=null;$('#coS').oninput=e=>{sens=+e.target.value/100;$('#coSv').textContent=sens<.8?'약하게':sens>1.25?'강하게':'보통';clearTimeout(tm);tm=setTimeout(run,250)};
  $('#coOk').onclick=async()=>{await done(res.blob);closeModal()};
  $('#coRaw').onclick=async()=>{await done(file);closeModal()};
  setTimeout(run,60);
}

/* GitHub로 발행 */
/* 미리보기 탭에서 바꾼 카드 배치를 이 탭에도 가져옴 (열어 둔 관리 탭이 옛 배치로 발행하지 않게) */
async function syncLayoutFromDisk(){try{const v=await St.getRaw('data','settings');if(!v)return false;/* 미리보기 탭에서 바꾼 카드 배치·표지 글씨/사진 위치·문구(layout)를 이 탭으로 가져옴 */
  const a=JSON.stringify([v.pfProjects||[],v.layout||{}]),b=JSON.stringify([S.settings.pfProjects||[],S.settings.layout||{}]);
  if(a!==b){S.settings.pfProjects=v.pfProjects||[];if(v.layout)S.settings.layout=v.layout;St.save('settings');if((location.hash||'').startsWith('#settings')&&V.settings)V.settings.render();return true}}catch(e){}return false}
window.addEventListener('focus',()=>syncLayoutFromDisk());document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLayoutFromDisk()});
window.__pub=b=>publish(b);window.__syncLay=()=>syncLayoutFromDisk();
async function publish(btn){
  const gh=S.settings.gh;const log=$('#pubLog')||pubFabLog();const say=t=>{log.textContent+=t+'\n';log.scrollTop=log.scrollHeight};log.textContent='';
  if(!gh.owner||!gh.repo||!gh.token){toast('GitHub 사용자 이름, 저장소, 토큰을 넣어주세요');return}
  btn.disabled=true;const t0=Date.now();await syncLayoutFromDisk();
  const api=`https://api.github.com/repos/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/`;
  const H={Authorization:'Bearer '+gh.token,Accept:'application/vnd.github+json','content-type':'application/json'};
  const call=async(path,opt={})=>{const r=await fetch(api+path,Object.assign({headers:H,cache:'no-store'},opt));if(!r.ok){const j=await r.json().catch(()=>({}));
    if(r.status===401)throw new Error('토큰이 만료됐거나 틀렸어요. 새 토큰을 넣어주세요');
    if(r.status===403||r.status===404)throw new Error('GitHub 접근 실패 ('+r.status+'): 토큰 권한(Contents 읽기·쓰기)과 저장소 이름을 확인하세요');
    throw new Error('GitHub 오류 ('+r.status+') '+(j.message||''))}return r.json()};
  /* git이 쓰는 파일 지문(sha1) — 같은 파일이면 다시 안 올림 */
  const gitSha=async blob=>{const buf=new Uint8Array(await blob.arrayBuffer());const head=new TextEncoder().encode('blob '+buf.length+'\0');const all=new Uint8Array(head.length+buf.length);all.set(head);all.set(buf,head.length);
    const h=await crypto.subtle.digest('SHA-1',all);return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  const withTimeout=(pr,ms)=>Promise.race([pr,new Promise((_,rej)=>setTimeout(()=>rej(new Error('시간 초과')),ms))]);
  try{
    /* 1. 포폴 요약 자동 생성 (느리면 건너뜀) */
    if(S.settings.pfAuto!==false&&(St.aiReady()||await St.claudeSample())){
      const need=S.careers.filter(c=>c.public!==false&&!(c.pf&&c.pf.headline)&&!c.pfTried);
      if(need.length){say(`경력 ${need.length}개 포폴 요약 중… (최대 40초, 안 되면 건너뛰어요)`);
        try{for(let i=0;i<need.length;i+=15){const ch=need.slice(i,i+15);
          const r=await withTimeout(St.ai(`다음 활동들을 포트폴리오 문장으로 정리해 주세요. 사실만, 수치는 앞에, 명사형 종결. JSON 배열(입력 순서 유지): [{"headline":"35자 이내","bullets":["핵심 성과 1~3개, 각 40자 이내"]}]\n\n${ch.map((c,j)=>`${j+1}. ${c.title} / ${(c.honors||[]).map(h=>h.label).join(', ')} / 역할: ${c.role||''} / 기록: ${(c.notes||[]).map(n=>n.text||n).join(' ').slice(0,300)}`).join('\n')}`,{json:true}),40000);
          ch.forEach((c,j)=>{if(Array.isArray(r)&&r[j]&&r[j].headline)c.pf={headline:r[j].headline,bullets:r[j].bullets||[],auto:true};else c.pfTried=true})}
          say('요약 완료')}catch(e){need.forEach(c=>{if(!(c.pf&&c.pf.headline))c.pfTried=true});say('요약은 건너뛰었어요 ('+e.message+')')}
        await St.saveNow('careers')}}
    /* 2. 지금 저장소 상태 한 번에 읽기 */
    say('GitHub 확인 중…');
    const ref=await call('git/ref/heads/'+encodeURIComponent(gh.branch||'main'));const head=ref.object.sha;
    const commit=await call('git/commits/'+head);const tree=await call('git/trees/'+commit.tree.sha+'?recursive=1');
    const have={};(tree.tree||[]).forEach(t=>{if(t.type==='blob')have[t.path]=t.sha});
    /* 3. 올릴 파일 고르기 (이미 같은 파일이 있으면 건너뜀) */
    const pre=St.buildPortfolio(null);const ids=new Set();
    const addId=x=>{if(x&&String(x).startsWith('f_'))ids.add(x)};
    addId(pre.profile.photo);addId(pre.profile.cover);addId(pre.music&&pre.music.file);pre.docs.forEach(d=>addId(d.file));(pre.careers||[]).forEach(c=>{if(c.cs){addId(c.cs.cover);(c.cs.figs||[]).forEach(f=>addId(f.id))}addId(c.logo);(c.photos||[]).forEach(addId)});(pre.school||[]).forEach(x=>{addId(x.cover);(x.files||[]).forEach(addId)});(pre.certs||[]).forEach(c=>addId(c.file));pre.collabs.forEach(c=>addId(c.logo));pre.refs.forEach(r=>r.images.forEach(addId));pre.works.forEach(w=>(w.plans||[]).forEach(addId));pre.works.forEach(w=>{w.images.forEach(addId);addId(w.thumb);addId(w.video)});pre.products.forEach(p=>addId(p.photo));JSON.stringify(pre).replace(/!\[[^\]]*\]\((f_[\w-]+)\)/g,(m,id)=>{addId(id);return m});
    const map={},todo=[];
    const lost=[];for(const id of ids){const f=await St.getFile(id);if(!f){lost.push(id);continue}if(/^video\//.test(f.type||'')){say('영상 파일은 건너뜀: '+f.name+' → 제작물에 영상 링크를 넣어 주세요');continue}if(f.size>18*1024*1024){say('건너뜀(18MB 초과): '+f.name+' → 큰 영상은 유튜브·인스타 링크로 연결하세요');continue}
      const ext=(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');const path='media/'+id+'.'+ext;map[id]=path;
      if(have[path]&&have[path]===await gitSha(f.blob))continue;todo.push({path,blob:f.blob,name:f.name})}
    if(lost.length){say(`⚠ 이 기기에 없는 사진·파일 ${lost.length}개는 빠져요 (다른 기기에서 올린 파일이면 그 기기에서 동기화를 마친 뒤 발행하거나, 여기서 다시 올려 주세요)`);toast(`사진·파일 ${lost.length}개를 이 기기에서 못 찾았어요 — 발행 기록을 확인해 주세요`)}
    const pfBlob=new Blob([JSON.stringify(St.buildPortfolio(map))],{type:'application/json'});
    if(have['data/portfolio.json']!==await gitSha(pfBlob))todo.push({path:'data/portfolio.json',blob:pfBlob,name:'포트폴리오 데이터'});
    if(!todo.length){say('바뀐 내용이 없어요. 이미 최신이에요.');toast('이미 최신 상태예요');return}
    /* 4. 파일 올리기 (동시에 4개씩) */
    say(`올릴 파일 ${todo.length}개`);const entries=[];let k=0;
    const worker=async()=>{while(k<todo.length){const it=todo[k++];const b=await call('git/blobs',{method:'POST',body:JSON.stringify({content:await St.b64(it.blob),encoding:'base64'})});entries.push({path:it.path,mode:'100644',type:'blob',sha:b.sha});say('✓ '+it.name)}};
    await Promise.all([worker(),worker(),worker(),worker()]);
    /* 5. 한 번에 커밋 → Vercel 배포도 한 번만 */
    /* 그 사이 GitHub에 다른 커밋이 올라왔으면(직접 파일 업로드 등) 최신 위에 다시 얹어서 최대 4번 재시도 */
    let hd=head,base=commit.tree.sha;
    for(let t=0;;t++){
      const nt=await call('git/trees',{method:'POST',body:JSON.stringify({base_tree:base,tree:entries})});
      const nc=await call('git/commits',{method:'POST',body:JSON.stringify({message:'portfolio update '+today(),tree:nt.sha,parents:[hd]})});
      try{await call('git/refs/heads/'+encodeURIComponent(gh.branch||'main'),{method:'PATCH',body:JSON.stringify({sha:nc.sha})});break}
      catch(e){if(t>=3||!/422|fast forward/i.test(String(e&&e.message||e)))throw e;say('GitHub에 새 커밋이 있어서 최신 버전 위에 다시 올리는 중…');await new Promise(r=>setTimeout(r,1500*(t+1)));
        const r2=await call('git/ref/heads/'+encodeURIComponent(gh.branch||'main'));hd=r2.object.sha;const c2=await call('git/commits/'+hd);base=c2.tree.sha}}
    gh.uploaded={};S.settings.lastPublish=today();St.save('settings');
    say(`완료! (${Math.round((Date.now()-t0)/1000)}초) 30초~1분 뒤 ${gh.site||`https://${gh.owner}.github.io/${gh.repo}/`} 에 반영돼요.`);toast('포트폴리오를 발행했어요');
  }catch(e){say('⚠ '+e.message);toast(e.message)}finally{btn.disabled=false}
}

/* 토큰·사용자 이름은 이 기기에 따로 한 번 더 보관 → 백업 불러오기나 동기화로 지워져도 자동 복구 */
const GHK='hyh-gh-keep';
function keepGH(){try{const g=S.settings.gh||{};if(g.token)localStorage.setItem(GHK,JSON.stringify({token:g.token,owner:g.owner,repo:g.repo,branch:g.branch,site:g.site}))}catch(e){}}
function restoreGH(){try{const k=JSON.parse(localStorage.getItem(GHK)||'null');const g=S.settings.gh=S.settings.gh||{};if(k&&!g.token){Object.keys(k).forEach(x=>{if(k[x]&&!g[x])g[x]=k[x]});St.save('settings');return true}if(g.token)keepGH()}catch(e){}return false}

/* 시작 */
(async()=>{
  await St.load();
  for(const k in V){if(V[k]&&typeof V[k].render==='function'){const o=V[k].render;V[k].render=async function(...a){const r=await o.apply(this,a);try{applyUI(k)}catch(e){console.error(e)}if(pendingEdit===k){pendingEdit=null;pageEdit(k)}return r}}}
  if(S.settings.pinHash&&!(()=>{try{return localStorage.getItem('hyh-pin-h')}catch(e){return null}})()){try{localStorage.setItem('hyh-pin-h',S.settings.pinHash)}catch(e){}}
  if(window.Lock&&!Lock.isOpen()){await Lock.prompt({title:'Archive.',sub:'비밀번호 4자리를 입력하세요'})}
  const lb=$('#lockNow');if(lb)lb.onclick=()=>{Lock.lock();location.reload()};
  await side();
  const mu=S.settings.music||{};if(window.BGM&&mu.admin)BGM.init({vol:mu.vol,file:mu.file?await St.fileURL(mu.file):'',title:mu.title});
  window.addEventListener('hashchange',route);
  if(window.Sync){Sync.onStatus(x=>{const e=$('#saveState');if(!e||!Sync.ready())return;e.style.color=x.state==='err'?'var(--warn)':'';e.textContent=x.state==='err'?'⚠ 동기화 오류':x.state==='sync'?'동기화 '+x.msg:x.state==='wait'?'저장 대기…':'동기화됨 '+new Date().toTimeString().slice(0,5)});
    Sync.onPulled(async()=>{await side();const m=$('#modal');if(m&&m.hidden&&!(Sync.formDirty&&Sync.formDirty()))route();toast('다른 기기에서 바뀐 내용을 받았어요')})}
  restoreGH();
  if(!S.settings.tools){S.settings.tools=[{name:'프리미어 프로 · 캡컷',level:'3',proof:'숏폼 기획부터 컷·자막 편집까지 직접 (협찬 릴스, 홍보대사 공식 릴스)'},{name:'포토샵 · 일러스트레이터',level:'2',proof:'카드뉴스 · 포스터 디자인'},{name:'피그마 · 캔바',level:'2',proof:'카드뉴스 템플릿 제작, 상세페이지 시안'},{name:'엑셀 · PPT · 한글',level:'3',proof:'제안서 · 보고서 · 성과 데이터 정리'},{name:'HTML · CSS · JS',level:'2',proof:'이 포트폴리오 사이트와 시사 상식 웹서비스를 직접 제작'},{name:'GitHub · Vercel',level:'2',proof:'웹사이트 배포 · 운영'},{name:'메타 비즈니스 스위트 · 인스타 인사이트',level:'2',proof:'게시물 성과 분석'},{name:'ChatGPT · Claude · Gemini',level:'3',proof:'리서치 · 기획 초안 · 업무 자동화'}];St.save('settings')}
  if(!S.settings.pfFix3){S.settings.pfFix3=1;const ly=S.settings.layout=S.settings.layout||{};const rec=['cases','honors','careers','tools','school','works','data','collabs'];ly.order=rec.concat((ly.order||[]).filter(k=>!rec.includes(k)));St.save('settings')}
  /* 한 번만: 채용 담당자에게 보이면 곤란한 칸은 기본으로 끄기 */
  if(!S.settings.pfFix1){S.settings.pfFix1=1;const ps=S.settings.pfSections=S.settings.pfSections||{};['apps','essays','events','ideas','refs'].forEach(k=>ps[k]=false);if(S.settings.music)S.settings.music.portfolio=false;St.save('settings')}
  /* 한 번만: 포트폴리오 순서를 임팩트 순으로 (대표 케이스 → 수상 → 경력 → …) */
  if(!S.settings.pfFix2){S.settings.pfFix2=1;const ly=S.settings.layout=S.settings.layout||{};const rec=['cases','honors','careers','tools','school','works','data','collabs'];ly.order=rec.concat((ly.order||[]).filter(k=>!rec.includes(k)));St.save('settings')}
  /* 한 번만: 프로젝트 하나의 흐름으로 (계정 · 활동 · 공모전 · 기획 프로젝트를 내가 정한 순서대로) */
  if(!S.settings.pfFix4){S.settings.pfFix4=1;const se2=S.settings;
    if(!se2.pfProjects){const L=[];const add=(r,size)=>{if(!L.some(x=>x.ref===r))L.push({ref:r,size,logo:true})};
      const acct=S.careers.find(c=>/이현저현|크리에이터/.test(c.title||''));if(acct){acct.cs=acct.cs||{};if(!acct.cs.mode||acct.cs.mode==='solo')acct.cs.mode='account';add('c:'+acct.id,3)}
      (se2.pfCases||[]).filter(k=>k.startsWith('c:')).forEach(k=>{if(S.careers.some(c=>'c:'+c.id===k))add(k,L.length<3?3:2)});
      St.careerOrder(S.careers).filter(c=>c.featured&&c.public!==false).forEach(c=>add('c:'+c.id,2));
      (S.school||[]).filter(x=>x.public).forEach(x=>add('s:'+x.id,1));
      se2.pfProjects=L.slice(0,12)}
    const ly=se2.layout=se2.layout||{};(ly.buttons||[]).forEach(b=>{if(b.k==='edu')b.label='학력'});
    const rec=['projects','works','data'];ly.order=rec.concat((ly.order||[]).filter(k=>!rec.includes(k)&&!['resume','cases','honors','careers','fame','tools','school'].includes(k)));
    if(ly.order.includes('collabs')){ly.order=ly.order.filter(k=>k!=='collabs');ly.order.push('collabs')}
    St.save('careers');St.save('settings')}
  if(S.settings.devlog===undefined||(S.settings.devlogV||0)<window.DEVLOG_V){S.settings.devlog=DEVLOG0;S.settings.devlogV=window.DEVLOG_V;St.save('settings')}/* 새 기본 글로 한 번 바꿈 */
  if(!S.profile.onboarded)onboarding();else route();
  if(window.Sync&&Sync.ready())Sync.check();
})();
})();

/* 긴 글 칸: 넓고 자동으로 늘어나게 + 꾸미기 도구(번호 제목·굵게·기울임·형광펜·목록) */
function rtWrap(ta){if(ta.dataset.rt)return;ta.dataset.rt=1;ta.classList.add('rt-ta');
  const bar=document.createElement('div');bar.className='rt-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','글 꾸미기');
  bar.innerHTML='<button type="button" data-r="h" title="번호 제목 — 포트폴리오에서 박스로 묶여요">1. 제목</button><button type="button" data-r="b" title="굵게 (Ctrl+B)"><b>B</b></button><button type="button" data-r="i" title="기울임 (Ctrl+I)"><i>I</i></button><button type="button" data-r="m" title="형광펜"><mark>형광펜</mark></button><button type="button" data-r="l" title="목록">• 목록</button>'+(ta.closest('#csBox')?'<button type="button" data-r="w" title="이 문장이 어떤 제작물 얘기인지 번호로 연결 — 포트폴리오에서 눌러 볼 수 있는 칩이 돼요">🔗 제작물 연결</button>':'');
  ta.parentNode.insertBefore(bar,ta);
  const fire=()=>ta.dispatchEvent(new Event('input',{bubbles:true}));
  const grow=()=>{ta.style.height='auto';ta.style.height=Math.max(110,ta.scrollHeight+4)+'px'};
  /* 한글 입력 중 마지막 글자가 빠지는 걸 막으려고, 고른 부분을 단어 끝까지 넓혀서 감쌈 */
  const W=/[가-힣A-Za-z0-9%.,]/;
  const wrap=(a,b)=>{let s=ta.selectionStart,e=ta.selectionEnd;const V=ta.value;if(e>s){while(s>0&&W.test(V[s-1])&&W.test(V[s]))s--;while(e<V.length&&W.test(V[e])&&W.test(V[e-1]))e++;while(e>s&&/[.,]/.test(V[e-1]))e--}const sel=V.slice(s,e);
    if(sel&&sel.startsWith(a)&&sel.endsWith(b)&&sel.length>=a.length+b.length){ta.setRangeText(sel.slice(a.length,sel.length-b.length),s,e,'select')}
    else{const t=sel||'강조할 글';ta.setRangeText(a+t+b,s,e,'end');ta.setSelectionRange(s+a.length,s+a.length+t.length)}fire()};
  const lines=fn=>{const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',e);if(le<0)le=v.length;ta.setRangeText(v.slice(ls,le).split('\n').map(fn).join('\n'),ls,le,'end');fire()};
  /* 글 속 사진: 붙여 넣기 · 끌어 놓기 · 📷 버튼 → ![설명](f_id) 한 줄로 들어감 */
  const addImg=async f=>{if(!f||!/^image\//.test(f.type||''))return;UI.toast('사진 넣는 중…');const im=await (Store.shrink?Store.shrink(f,1600):f);const id=await Store.putFile(im);const V=ta.value,s=ta.selectionStart,e=ta.selectionEnd;const pre=s&&V[s-1]!=='\n'?'\n':'';const post=V[e]!=null&&V[e]!=='\n'?'\n':'';ta.setRangeText(pre+`![](${id})`+post,s,e,'end');const c=s+pre.length+2;ta.focus();ta.setSelectionRange(c,c);fire();UI.toast('사진을 넣었어요 · 바로 설명을 치면 사진 아래 캡션이 돼요',3200)};
  if(false){ta.addEventListener('paste',e=>{const it=[...((e.clipboardData||{}).items||[])].find(x=>x.kind==='file'&&/^image\//.test(x.type));if(!it)return;e.preventDefault();addImg(it.getAsFile())});
    ta.addEventListener('dragover',e=>{if([...(e.dataTransfer||{}).types||[]].includes('Files'))e.preventDefault()});ta.addEventListener('drop',e=>{const f=[...((e.dataTransfer||{}).files||[])].filter(x=>/^image\//.test(x.type));if(!f.length)return;e.preventDefault();(async()=>{for(const x of f)await addImg(x)})()})}
  const pickImg=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=async()=>{ta.focus();for(const x of i.files)await addImg(x)};i.click()};
  const act=r=>{ta.focus();if(r==='p'){pickImg();return}if(r==='b')wrap('**','**');if(r==='i')wrap('*','*');if(r==='m')wrap('==','==');if(r==='w'){wrefPick(ta,bar);return}if(r==='l')lines(x=>/^- /.test(x)?x.slice(2):(x.trim()?'- '+x:x));
    if(r==='h'){const ls=ta.value.lastIndexOf('\n',ta.selectionStart-1)+1;const n=(ta.value.slice(0,ls).match(/^\d{1,2}[.)]\s/gm)||[]).length+1;let first=true;lines(x=>{if(!first)return x;first=false;return /^\d{1,2}[.)]\s+/.test(x)?x.replace(/^\d{1,2}[.)]\s+/,''):n+'. '+x})}};
  bar.addEventListener('mousedown',e=>e.preventDefault());bar.onclick=e=>{const b=e.target.closest('button');if(b)act(b.dataset.r)};
  ta.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey){const k=e.key.toLowerCase();if(k==='b'||k==='i'){e.preventDefault();act(k)}}});
  ta.addEventListener('input',grow);requestAnimationFrame(grow);
  /* 칸 이름을 눌러도 꾸미기 버튼이 눌리지 않게 (label 안 첫 버튼으로 클릭이 넘어가는 것 막기) */
  {const lab=ta.closest('label');if(lab)lab.addEventListener('click',e=>{if(e.target===ta||e.target.closest('.rt-bar'))return;e.preventDefault();const pv0=lab.querySelector('.rtp');if(pv0&&!pv0.hidden)pv0.click();else ta.focus()})}
  /* 이력 정리 · 케이스 칸: 안 쓸 땐 포폴처럼 미리보기, 누르면 쓰기 */
  if(/^(cs_|wc_|c_)/.test(ta.id)){const pv=document.createElement('div');pv.className='rtp';pv.tabIndex=0;pv.setAttribute('role','button');pv.setAttribute('aria-label','눌러서 고치기');ta.after(pv);
    const show=()=>{if(document.activeElement===ta)return;const v=ta.value.trim();pv.innerHTML=v?rtRender(v,rtRefs(ta)):Store.esc(ta.placeholder||'눌러서 쓰기');pv.querySelectorAll('img[data-fid]').forEach(async im=>{im.src=await Store.fileURL(im.dataset.fid)||''});pv.classList.toggle('empty',!v);pv.hidden=false;ta.hidden=true};
    const edit=()=>{pv.hidden=true;ta.hidden=false;ta.focus();grow()};
    pv.onclick=e=>{e.preventDefault();if(e.target.closest('a'))return;edit()};pv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();edit()}};
    ta.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement===ta||bar.contains(document.activeElement)||bar.querySelector('.wref-pop'))return;show()},160));
    ta.addEventListener('rtp-refresh',()=>{if(document.activeElement!==ta&&ta.hidden)show()});
    show()}}
const rtLong=t=>!['dvT','bTxt','bkL'].includes(t.id)&&!t.hasAttribute('data-tp')&&!t.closest('.rt-skip')&&!t.closest('[hidden]');
new MutationObserver(()=>document.querySelectorAll('#main textarea:not([data-rt]),#modal textarea:not([data-rt])').forEach(t=>{if(rtLong(t))rtWrap(t)})).observe(document.body,{childList:true,subtree:true});

/* 어느 화면에서든 오른쪽 아래 '포트폴리오 발행' 버튼 */
function pubFabLog(){let w=document.getElementById('pubFabW');if(!w){w=document.createElement('div');w.id='pubFabW';w.className='pubfab-log';w.innerHTML='<div class="row between"><b>발행 기록</b><button type="button" class="btn ghost sm" aria-label="닫기">닫기</button></div><pre id="pubFabLog"></pre>';w.querySelector('button').onclick=()=>w.hidden=true;document.body.appendChild(w)}w.hidden=false;return w.querySelector('pre')}
(function(){const b=document.createElement('button');b.type='button';b.className='btn pri pubfab';b.innerHTML='<span aria-hidden="true">↑</span> 포트폴리오 발행';b.title='지금 데이터로 공개 포트폴리오를 올려요';
  b.onclick=async()=>{if(b.disabled)return;if(window.__syncLay)await window.__syncLay();const pl=document.getElementById('pubLog');if(!pl)pubFabLog();const t0=b.innerHTML;b.innerHTML='발행 중…';try{await window.__pub(b)}finally{b.innerHTML=t0;const w=document.getElementById('pubFabW');if(w&&!w.querySelector('pre').textContent.trim())w.hidden=true}};
  const add=()=>{if(!document.body.contains(b))document.body.appendChild(b)};if(document.body)add();else addEventListener('DOMContentLoaded',add)})();

/* 글 속에 [1] [2]로 대표 제작물 연결 — 번호 = 포트폴리오 대표 콘텐츠 순서 */
function wrefPick(ta,bar){const S=Store.S;const box=ta.closest('#csBox');const c=box&&S.careers.find(x=>x.id===box.dataset.cid);if(!c)return;
  const vw=w=>{const m=(w.metrics||[]).slice().sort((a,b)=>a.date<b.date?-1:1);const by={};m.forEach(x=>{by[x.platform||'']=x});return Object.values(by).reduce((a,x)=>a+(+x.views||+x.impressions||+x.reach||0),0)};
  const own=S.works.filter(w=>w.careerId===c.id&&w.public&&!w.templateId);const x=c.cs=c.cs||{};
  const sk=(S.school||[]).filter(o=>o.careerId===c.id&&o.public).map(o=>({id:'s:'+o.id,title:o.title||'',public:true,metrics:[]}));const pool=[...S.works,...sk];
  let rep=(x.picks||[]).map(id=>pool.find(w=>w.id===id)).filter(w=>w&&w.public);
  const auto=!rep.length;if(auto)rep=own.length?own.slice().sort((a,b)=>vw(b)-vw(a)).slice(0,3):sk.slice(0,3);
  let pop=bar.querySelector('.wref-pop');if(pop){pop.remove();return}
  pop=document.createElement('div');pop.className='wref-pop';
  pop.innerHTML=rep.length?`<p class="sm mut">번호는 포트폴리오 '대표 콘텐츠' 순서예요${auto?' · 아직 안 골라서 조회수 순 3개로 정해 둘게요':''}</p>${rep.map((w,i)=>`<button type="button" data-i="${i+1}"><b>${i+1}</b> ${Store.esc(w.title)} <span class="dim">${vw(w)?'조회 '+vw(w).toLocaleString():''}</span></button>`).join('')}`
    :'<p class="sm mut">이 활동에 연결된 공개 제작물이 없어요. 제작물에서 이 활동을 연결하거나 "대표로 보일 제작물 고르기"로 먼저 골라 주세요.</p>';
  bar.appendChild(pop);
  pop.addEventListener('mousedown',e=>e.preventDefault());
  pop.onclick=async e=>{const b=e.target.closest('button[data-i]');if(!b)return;if(auto){x.picks=rep.map(w=>w.id);Store.save('careers')}
    const s0=ta.selectionStart,e0=ta.selectionEnd,ins=(s0&&!/\s$/.test(ta.value.slice(0,s0))?' ':'')+`[${b.dataset.i}]`;ta.focus();ta.setRangeText(ins,s0,e0,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));pop.remove()};
  const off=e=>{if(!pop.contains(e.target)&&!e.target.closest('[data-r="w"]')){pop.remove();document.removeEventListener('pointerdown',off,true)}};document.addEventListener('pointerdown',off,true)}

/* 글 미리보기 (포폴과 같은 규칙): 번호 박스 · 굵게 · 기울임 · 형광펜 · 목록 · [1] 칩 · 숫자 자동 강조 */
const AUTO_NUM=/(^|[^0-9A-Za-z가-힣.,#&·~\-])(\d[\d,.]*\s?(?:%|만|천|억|K|M|배|위|명|건)(?![A-Za-z0-9]|차|째|간|기|대|번))/g;
const AUTO_AW=/(최우수상|우수상|대상|장려상|금상|은상|동상|입상|우수\s?활동(?:자|팀)?\s?선정|최종 우수[^\s,.]*\s?선정)/g;
function rtInl(t,refs){return Store.esc(t).replace(AUTO_NUM,'$1<mark>$2</mark>').replace(AUTO_AW,'<b>$1</b>').replace(/\[(\d{1,2})\]/g,(m,n)=>`<span class="rf"><i>${n}</i>${Store.esc(((refs||[])[+n-1]||'').slice(0,18))}</span>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/(^|[^*])\*(?=\S)(.+?)\*(?!\*)/g,'$1<i>$2</i>')}
function rtRender(t,refs){const L=String(t).split('\n');let h='',st=false,ul=null,par=[],NI=0;const fp=()=>{if(par.length){h+=`<p>${par.join('<br>')}</p>`;par=[]}};const fu=()=>{if(ul){h+=`<ul>${ul.join('')}</ul>`;ul=null}};const fl=()=>{fp();fu();if(st){h+='</div>';st=false}};
  L.forEach(raw=>{const l=raw.trim();const im=l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)(?:\{([^}]*)\})?$/);if(im){fp();fu();const A=imgAttr(im[3]);h+=`<figure class="rti al-${A.a}" data-n="${NI++}" style="width:${A.w}%" title="눌러서 크기 · 위치 · 자르기"><img data-fid="${Store.esc(im[2])}" alt="${Store.esc(im[1])}">${im[1]?`<figcaption>${Store.esc(im[1])}</figcaption>`:''}</figure>`;return}const m=l.match(/^(\d{1,2})[.)]\s+(.+)$/);if(m){fl();const [ti,su]=m[2].split(/\s*\|\s*/);h+=`<div class="st"><h6><i>${m[1]}</i><b>${rtInl(ti,refs)}</b>${su?`<em>${rtInl(su,refs)}</em>`:''}</h6>`;st=true;return}
    if(!l){fp();fu();return}if(/^[-•·]\s+/.test(l)){fp();(ul=ul||[]).push(`<li>${rtInl(l.replace(/^[-•·]\s+/,''),refs)}</li>`);return}fu();par.push(rtInl(l,refs))});fl();return h}
function rtRefs(ta){const S=Store.S;const box=ta.closest('#csBox');const c=box&&S.careers.find(x=>x.id===box.dataset.cid);if(!c)return [];
  return ((c.cs||{}).picks||[]).map(id=>id.startsWith('s:')?(S.school||[]).find(o=>'s:'+o.id===id&&o.public):S.works.find(w=>w.id===id&&w.public)).filter(Boolean).map(w=>w.title||'')}

/* ---- 글 속 사진 편집: 크기 · 배치(글 감싸기) · 위아래 이동 · 자르기 · 캡션 ---- */
const IMG_RE=/^!\[([^\]]*)\]\(([^)\s]+)\)(?:\{([^}]*)\})?$/;
function imgAttr(s){const o={w:100,a:'c',o:''};String(s||'').split(',').forEach(kv=>{const [k,v]=kv.split('=').map(x=>(x||'').trim());if(k==='w'&&+v)o.w=Math.max(15,Math.min(100,Math.round(+v)));if(k==='a'&&/^[lcr]$/.test(v))o.a=v;if(k==='o'&&/^f_/.test(v))o.o=v});return o}
function imgTokStr(cap,id,A){const at=[];if(A.w!==100)at.push('w='+A.w);if(A.a!=='c')at.push('a='+A.a);if(A.o)at.push('o='+A.o);return `![${cap}](${id})`+(at.length?`{${at.join(',')}}`:'')}
function imgEdit(ta,n){const lines=()=>ta.value.split('\n');const find=()=>{let k=-1;const L=lines();for(let i=0;i<L.length;i++){if(IMG_RE.test(L[i].trim())){k++;if(k===n)return i}}return -1};
  let li=find();if(li<0)return;let m=lines()[li].trim().match(IMG_RE);let cap=m[1],id=m[2],A=imgAttr(m[3]);
  const commit=()=>{const L=lines();L[li]=imgTokStr(cap,id,A);ta.value=L.join('\n');ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('rtp-refresh'))};
  const ov=document.createElement('div');ov.className='imged';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','사진 편집');
  ov.innerHTML=`<div class="imged-box"><div class="row between"><b>사진 편집</b><button type="button" class="btn ghost sm" data-x>완료</button></div>
   <div class="imged-stage"><div class="imged-wrap"><img alt=""><div class="imged-crop" hidden><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
   <div class="imged-ctl">
    <label class="f"><span>크기 <b data-wv></b></span><input type="range" min="15" max="100" step="5" data-w></label>
    <div class="f"><span>배치</span><div class="seg" data-a><button type="button" data-v="l">왼쪽 · 글 감싸기</button><button type="button" data-v="c">가운데</button><button type="button" data-v="r">오른쪽 · 글 감싸기</button></div><small class="sm mut" style="display:block;margin-top:4px">글 감싸기는 사진 <b>아래</b>에 오는 글이 옆으로 흘러요. 감쌀 문단보다 위로 옮겨 두세요.</small></div>
    <div class="f"><span>위치 (글 사이에서 옮기기)</span><div class="row" style="gap:6px"><button type="button" class="btn sm" data-mv="-1">↑ 위로</button><button type="button" class="btn sm" data-mv="1">↓ 아래로</button><span class="sm mut" data-pos></span></div></div>
    <label class="f"><span>캡션 (사진 아래 설명)</span><input data-cap placeholder="예: 개편 전 → 후 템플릿"></label>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" data-crop>✂ 자르기</button><button type="button" class="btn sm pri" data-cok hidden>자르기 적용</button><button type="button" class="btn sm" data-ccancel hidden>취소</button><button type="button" class="btn sm" data-orig hidden>원본으로</button><span style="flex:1"></span><button type="button" class="btn sm ghost danger" data-del>사진 빼기</button></div>
   </div></div>`;
  document.body.appendChild(ov);const q=s=>ov.querySelector(s);const img=q('.imged-wrap img');
  const load=async()=>{img.src=await Store.fileURL(id)||''};load();
  const sync=()=>{q('[data-w]').value=A.w;q('[data-wv]').textContent=A.w+'%';ov.querySelectorAll('[data-a] button').forEach(b=>b.classList.toggle('on',b.dataset.v===A.a));q('[data-orig]').hidden=!A.o;q('[data-cap]').value=cap;
    const L=lines();q('[data-pos]').textContent=`${li+1}번째 줄 / ${L.length}줄`;q('[data-mv="-1"]').disabled=li<=0;q('[data-mv="1"]').disabled=li>=L.length-1};sync();
  q('[data-w]').oninput=e=>{A.w=+e.target.value;q('[data-wv]').textContent=A.w+'%';commit()};
  ov.querySelectorAll('[data-a] button').forEach(b=>b.onclick=()=>{A.a=b.dataset.v;if(A.a!=='c'&&A.w>60)A.w=45;sync();commit()});
  q('[data-cap]').oninput=e=>{cap=e.target.value.replace(/[\[\]\n]/g,'');commit()};
  ov.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const d=+b.dataset.mv;const L=lines();let j=li+d;/* 빈 줄은 건너뛰고 문단 단위로 */while(j>0&&j<L.length-1&&!L[j].trim())j+=d;if(j<0||j>=L.length)return;const [x]=L.splice(li,1);L.splice(j,0,x);ta.value=L.join('\n');li=j;ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('rtp-refresh'));n=-1;sync()});
  q('[data-del]').onclick=()=>{const L=lines();L.splice(li,1);ta.value=L.join('\n');ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('rtp-refresh'));close()};
  q('[data-orig]').onclick=()=>{id=A.o;A.o='';load();sync();commit()};
  /* 자르기: 박스를 끌어서 옮기고, 모서리로 크기 조절 */
  const cb=q('.imged-crop');let C={x:.1,y:.1,w:.8,h:.8};const place=()=>{cb.style.left=C.x*100+'%';cb.style.top=C.y*100+'%';cb.style.width=C.w*100+'%';cb.style.height=C.h*100+'%'};
  const crop=on=>{cb.hidden=!on;q('[data-crop]').hidden=on;q('[data-cok]').hidden=!on;q('[data-ccancel]').hidden=!on;if(on){C={x:.1,y:.1,w:.8,h:.8};place()}};
  q('[data-crop]').onclick=()=>crop(true);q('[data-ccancel]').onclick=()=>crop(false);
  cb.addEventListener('pointerdown',e=>{e.preventDefault();const r=img.getBoundingClientRect();const h=e.target.dataset.h;const s0={...C},x0=e.clientX,y0=e.clientY;cb.setPointerCapture(e.pointerId);
    const mv=ev=>{const dx=(ev.clientX-x0)/r.width,dy=(ev.clientY-y0)/r.height;const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
      if(!h){C.x=cl(s0.x+dx,0,1-s0.w);C.y=cl(s0.y+dy,0,1-s0.h)}else{let x1=s0.x,y1=s0.y,x2=s0.x+s0.w,y2=s0.y+s0.h;if(h.includes('w'))x1=cl(x1+dx,0,x2-.05);if(h.includes('e'))x2=cl(x2+dx,x1+.05,1);if(h.includes('n'))y1=cl(y1+dy,0,y2-.05);if(h.includes('s'))y2=cl(y2+dy,y1+.05,1);C={x:x1,y:y1,w:x2-x1,h:y2-y1}}place()};
    const up=()=>{cb.removeEventListener('pointermove',mv);cb.removeEventListener('pointerup',up)};cb.addEventListener('pointermove',mv);cb.addEventListener('pointerup',up)});
  q('[data-cok]').onclick=async()=>{const b=q('[data-cok]');b.disabled=true;b.textContent='자르는 중…';try{const f=await Store.getFile(id);const bm=await createImageBitmap(f.blob);const sx=Math.round(C.x*bm.width),sy=Math.round(C.y*bm.height),sw=Math.max(1,Math.round(C.w*bm.width)),sh=Math.max(1,Math.round(C.h*bm.height));
      const cv=document.createElement('canvas');cv.width=sw;cv.height=sh;cv.getContext('2d').drawImage(bm,sx,sy,sw,sh,0,0,sw,sh);const png=/png/.test(f.type||'');const blob=await new Promise(r=>cv.toBlob(r,png?'image/png':'image/jpeg',.9));
      const nf=new File([blob],(f.name||'photo').replace(/\.\w+$/,'')+(png?'-crop.png':'-crop.jpg'),{type:blob.type});const nid=await Store.putFile(nf);if(!A.o)A.o=id;id=nid;await load();crop(false);sync();commit();UI.toast('잘랐어요 · "원본으로"로 되돌릴 수 있어요')}
    catch(e){UI.toast('자르기에 실패했어요')}b.disabled=false;b.textContent='자르기 적용'};
  const close=()=>{ov.remove();document.removeEventListener('keydown',esc,true);ta.dispatchEvent(new Event('rtp-refresh'))};const esc=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}};document.addEventListener('keydown',esc,true);
  q('[data-x]').onclick=close;ov.addEventListener('pointerdown',e=>{if(e.target===ov)close()});setTimeout(()=>q('[data-w]').focus(),30)}

/* 한 번만 적용되는 내용 패치: 건우건희 AI 도입 사례 (2026-12-11) */
(function(){const KEY='gunwoo-ai-1';let tries=0;
  const run=async()=>{const S=Store.S;if(!S||!S.settings||!Array.isArray(S.careers)){if(tries++<60)setTimeout(run,500);return}
    const done=(S.settings.patches||[]).includes(KEY)||localStorage.getItem('hyh-patch-'+KEY);if(done)return;
    const c=S.careers.find(x=>x.id==='mx7hfyfboo63e');const w=S.works.find(x=>x.id==='mxekbv6dpr3ra');
    if(!c||!w){if(tries++<60)setTimeout(run,500);return}
    c.cs=c.cs||{};
    try{localStorage.setItem('hyh-patch-undo',JSON.stringify({cs:{myrole:c.cs.myrole,process:c.cs.process,result:c.cs.result,lesson:c.cs.lesson,picks:c.cs.picks},w:{goal:w.goal,how:w.how,meaning:w.meaning}}))}catch(e){}
c.cs.myrole='콘텐츠 팀장 · 채널 리브랜딩 · AI 제작 도입 · 의전·MC';

c.cs.process=`1. 채널을 하나의 브랜드로 | 리브랜딩과 템플릿 개편
파스텔 그린·학교 상징물 활용 디자인으로 피드를 통일하고 템플릿을 간소화함

2. 매달 다시 찾는 채널로 | 정기 콘텐츠 4종 운영
4종을 타깃별로 나누고, 카페 추천 등 실용 주제를 매번 직접 선정함

3. 팀 최초 AI 제작 도입 | 시의성 × 밈 × 마스코트
수강신청 시기에 맞춰 주제를 직접 분석하고, AI 마스코트와 밈으로 풀어냄 [1]

4. 오프라인을 팔로워로 | 연계 유입 전략 설계
축제 부스·재학생 이벤트 참여 조건을 팔로우·스토리 태그로 연결함`;

c.cs.result=`시기에 맞춘 AI 카드뉴스로 보고 끝나는 콘텐츠를 공유되는 콘텐츠로 바꿈
- 수강신청 카드뉴스 공유 998회, ==다른 카드뉴스 중간값(31회) 대비 약 32배== | 저장 178회로 다시 찾아보는 정보가 됨
- 제작 시간 2시간 → 30분, ==75% 단축== | 템플릿 간소화로 신입 기수도 바로 제작 가능해짐
- 학기당 팔로워 약 400명 증가 | 100명 참여 이벤트 등 오프라인 방문이 구독으로 이어짐`;

c.cs.lesson=`1. 브랜드 자산을 키우는 운영 | 템플릿으로 일관성을 잡고, 반응 좋은 마스코트를 AI로 확장함

2. 오프라인 접점을 온라인 자산으로 | 참여 조건 하나로 일회성 방문을 지속 구독으로 바꾸는 구조를 설계, 이후 정기 콘텐츠로 이탈률 최소화

3. 공유는 타이밍과 공감에서 나옴 | 시기 이슈를 먼저 읽고 밈으로 공감을 더하자, 조회보다 공유가 크게 움직임`;

// 수강신청 카드뉴스를 대표 콘텐츠 1번으로 ([1] 칩이 이 카드뉴스를 가리킴)
c.cs.picks=['mxekbv6dpr3ra',...(c.cs.picks||[]).filter(id=>id!=='mxekbv6dpr3ra')];

w.goal='수강신청 시즌에 재학생이 바로 공유할 카드뉴스 기획';
w.how='시기와 타깃 반응을 직접 분석해 주제를 정하고, 인기 마스코트를 AI로 만들어 "감옥에서 누가 돌아왔게~" 밈으로 도입부를 구성함';
w.meaning='조회 3.9만(다른 카드뉴스 중간값의 약 3배), 공유 998회, 저장 178회, 팔로우 18명';

    S.settings.patches=[...(S.settings.patches||[]),KEY];try{localStorage.setItem('hyh-patch-'+KEY,'1')}catch(e){}
    await Store.saveNow('careers');await Store.saveNow('works');await Store.saveNow('settings');
    UI.toast('건우건희 경력에 AI 도입 사례를 넣었어요 · 포트폴리오 발행을 눌러 주세요',5000);
    if(window.V&&V.careers&&/careers/.test(location.hash)&&document.getElementById('modal').hidden)V.careers.render()};
  setTimeout(run,1200)})();

/* 오른쪽 아래: 포트폴리오 PPT로 받기 */
(function(){const b=document.createElement('button');b.type='button';b.className='btn pptfab';b.innerHTML='<span aria-hidden="true">⬇</span> PPT로 받기';b.title='포트폴리오를 .pptx 파일로 받아요';b.onclick=()=>{if(window.PPT)PPT.open()};
  const add=()=>{if(!document.body.contains(b))document.body.appendChild(b)};if(document.body)add();else addEventListener('DOMContentLoaded',add)})();

/* 한 번만 적용되는 내용 패치: 광고연구회 포트폴리오 추가 (2026-12-20) */
(function(){const KEY='adclub-1';let tries=0;
  const run=async()=>{const S=Store.S;if(!S||!S.settings||!Array.isArray(S.careers)||!S.profile||!S.profile.onboarded){if(tries++<60)setTimeout(run,500);return}
    if((S.settings.patches||[]).includes(KEY)||localStorage.getItem('hyh-patch-'+KEY))return;
    const id=n=>'ad'+Date.now().toString(36)+n+Math.random().toString(36).slice(2,5);
    let c=S.careers.find(x=>/광고연구회/.test(x.title||''));const isNew=!c;
    if(!c){c={id:id('c'),created:new Date().toISOString()};S.careers.push(c)}
    Object.assign(c,{title:'광고연구회 · 역기획부터 광고 제안, 기업 협업까지',org:'광고연구회',type:'교내활동',start:'2026-03',end:'2026-12',public:true});
    const W=[['컴포트잇츠 이너프 역기획서 \'가볍게 충분하게\'','기획서','광고 분석 · 19장'],['오뚜기 \'내가 만든 꿀조합, 진짜 편의점 신제품이 되다\'','기획서','캠페인 제안 · 22장'],['오뚜기 \'콕콕콕 미트볼 3분 스파게티\'','카드뉴스','카드뉴스 디자인'],['슈가로로 축제 부스 홍보 카드뉴스','카드뉴스','기업 협업 콘텐츠']];
    const ids=W.map(([t,k,m],i)=>{let w=S.works.find(x=>x.careerId===c.id&&x.title===t);if(!w){w={id:id('w'+i),title:t,kind:k,careerId:c.id,public:true,metrics:[],memo:m,date:'2026-12-01'};S.works.push(w)}return w.id});
    c.cs=Object.assign(c.cs||{},{mode:'team',team:'3인 팀 (프로젝트별)',
      myrole:'광고 분석 · 자료조사 · 캠페인 기획 · PPT 제작 · 발표 · 카드뉴스 디자인 · 기업 협업 콘텐츠 제작',
      background:'광고연구회에서 실제 광고를 분석하고 문제점을 찾아 새 광고를 기획하는 활동을 함\n목표: 광고를 보는 눈에서 그치지 않고, 직접 설계하고 실행하기',
      collab:'프로젝트마다 3인 팀으로 자료조사, 기획, 디자인을 나눠 진행함\n컴포트잇츠 이너프는 광고 분석, PPT 제작, 발표를 맡고, 오뚜기는 카드뉴스 디자인을 맡으며 자료조사와 캠페인 기획은 함께함',
      process:`1. 분석 | 컴포트잇츠 이너프 역기획서
롯데웰푸드가 브랜드를 숨기고 배우 페르소나와 하루 루틴으로 신생 브랜드화한 전략을 상황·문제·타깃·IMC 순서로 분석하고, PPT 제작과 발표를 맡음 [1]

2. 진단 | 오뚜기 3분 시리즈의 문제 정의
3분 카레의 편의점 구매 비중이 5%에 그치고 컵밥·PB 간편식에 밀리는 점을 데이터로 확인함 [2]

3. 제안 | 소비자 참여형 '#오3라면 꿀조합 챔피언십'
3분 요리와 오뚜기 컵라면을 조합한 레시피를 공모하고, 소비자 투표 1등을 편의점 신제품으로 출시하는 캠페인을 기획함 [2] [3]

4. 실행 | 슈가로로 기업 협업
콘텐츠팀에서 대학 축제 슈가로로 부스 홍보 카드뉴스를 제작함 [4]`,
      result:`기업 협업 부스 ==방문 500명==: 경품 지급 수와 참여자 명단 기준으로 집계, 홍보 카드뉴스가 실제 방문으로 이어짐 [4]
- 오뚜기 3분 카레 편의점 구매 비중 5%(슈퍼마켓 69.8% 대비)를 근거로 편의점 전용 신제품 캠페인을 제안함 [2]
- 역기획서 19장, 캠페인 제안서 22장을 3인 팀으로 완성함 [1] [2]`,
      lesson:`1. 잘 만든 광고의 구조를 읽는 눈 | 분석
모델 이미지 전이와 브랜드 은닉처럼 광고가 타깃을 설득하는 방식을 분해해 봄 [1]

2. 데이터에서 시작하는 캠페인 기획 | 기획
구매 채널 데이터로 문제를 정의하고, 모디슈머 트렌드를 해결책으로 연결함 [2]

3. 기획을 실제 반응으로 확인한 경험 | 실행
기업 협업에서 만든 콘텐츠가 오프라인 방문으로 이어지는 것을 직접 확인함 [4]`,
      contribs:[{k:'광고 분석',v:60},{k:'자료조사',v:35},{k:'캠페인 기획',v:40},{k:'PPT · 디자인',v:70},{k:'발표',v:60}],
      picks:ids});
    S.settings.pfProjects=S.settings.pfProjects||[];if(!S.settings.pfProjects.some(p=>p.ref==='c:'+c.id))S.settings.pfProjects.push({ref:'c:'+c.id,size:2});
    S.settings.patches=[...(S.settings.patches||[]),KEY];try{localStorage.setItem('hyh-patch-'+KEY,'1')}catch(e){}
    await Store.saveNow('careers');await Store.saveNow('works');await Store.saveNow('settings');
    UI.toast(isNew?'광고연구회 활동을 추가했어요 · 포트폴리오 발행을 눌러 주세요':'광고연구회 활동 내용을 채웠어요 · 포트폴리오 발행을 눌러 주세요',5000);
    if(window.V&&V.careers&&/careers/.test(location.hash)&&document.getElementById('modal').hidden)V.careers.render()};
  setTimeout(run,1500)})();

/* 한 번만 적용되는 내용 패치: 광고연구회를 프로젝트별 칸으로 나누고 연결 제작물 빼기 (2026-12-20) */
(function(){const KEY='adclub-2';let tries=0;
  const run=async()=>{const S=Store.S;if(!S||!S.settings||!Array.isArray(S.careers)||!S.profile||!S.profile.onboarded){if(tries++<80)setTimeout(run,500);return}
    if((S.settings.patches||[]).includes(KEY)||localStorage.getItem('hyh-patch-'+KEY))return;
    const c=S.careers.find(x=>/광고연구회/.test(x.title||''));if(!c){if(tries++<80)setTimeout(run,500);return}
    const T=["컴포트잇츠 이너프 역기획서 '가볍게 충분하게'","오뚜기 '내가 만든 꿀조합, 진짜 편의점 신제품이 되다'","오뚜기 '콕콕콕 미트볼 3분 스파게티'","슈가로로 축제 부스 홍보 카드뉴스"];
    S.works=S.works.filter(w=>!(w.careerId===c.id&&T.includes(w.title)));
    c.cs=Object.assign(c.cs||{},{
      background:'광고연구회에서 실제 광고를 분석하고 문제점을 찾아 새 광고를 기획하는 활동을 함\n목표: 광고를 보는 눈에서 그치지 않고, 직접 설계하고 실행하기',
      collab:'프로젝트마다 3인 팀으로 자료조사, 기획, 디자인을 나눠 진행함\n자료조사와 캠페인 기획은 함께하고, 프로젝트마다 맡은 부분을 따로 정함',
      process:'',result:'',picks:[],
      secs:[
        {id:'ad1',t:'프로젝트 1 · 컴포트잇츠 이너프 역기획서',b:`롯데웰푸드 '컴포트잇츠 이너프' 광고 '가볍게 충분하게'를 역기획서 19장으로 분석함
- 맡은 일: 광고 분석 · PPT 제작 · 발표

1. 분석 | 브랜드를 숨긴 신생 브랜드 전략
롯데웰푸드를 드러내지 않고 배우 페르소나와 하루 루틴으로 새 브랜드처럼 보이게 한 전략을 정리함

2. 구조화 | 상황 · 문제 · 타깃 · IMC
광고 전략을 네 단계로 나눠 설계 의도를 거꾸로 풀어냄

3. 발표 | PPT 제작과 발표
분석 내용을 19장 PPT로 만들고 직접 발표함`},
        {id:'ad2',t:'프로젝트 2 · 오뚜기 3분 시리즈 캠페인 제안',b:`오뚜기 3분 시리즈의 편의점 판매 문제를 풀 캠페인 '내가 만든 꿀조합, 진짜 편의점 신제품이 되다'를 제안서 22장으로 기획함
- 맡은 일: 카드뉴스 디자인 · 자료조사와 캠페인 기획(공동)

1. 진단 | 편의점에서 밀리는 3분 카레
편의점 구매 비중이 ==5%==(슈퍼마켓 69.8%)에 그치고 컵밥·PB 간편식에 밀리는 점을 데이터로 확인함

2. 제안 | '#오3라면 꿀조합 챔피언십'
3분 요리와 오뚜기 컵라면 조합 레시피를 공모하고, 소비자 투표 1등을 편의점 신제품으로 출시하는 캠페인을 기획함

3. 디자인 | 카드뉴스
오뚜기 '콕콕콕 미트볼 3분 스파게티' 카드뉴스를 디자인함`},
        {id:'ad3',t:'프로젝트 3 · 슈가로로 기업 협업',b:`대학 축제 슈가로로 부스를 알리는 홍보 카드뉴스를 콘텐츠팀에서 제작함
- 맡은 일: 홍보 카드뉴스 제작

1. 결과 | 부스 방문 ==500명==
경품 지급 수와 참여자 명단 기준으로 집계, 홍보 카드뉴스가 실제 방문으로 이어짐`}],
      lesson:`1. 잘 만든 광고의 구조를 읽는 눈 | 분석
모델 이미지 전이와 브랜드 은닉처럼 광고가 타깃을 설득하는 방식을 분해해 봄

2. 데이터에서 시작하는 캠페인 기획 | 기획
구매 채널 데이터로 문제를 정의하고, 모디슈머 트렌드를 해결책으로 연결함

3. 기획을 실제 반응으로 확인한 경험 | 실행
기업 협업에서 만든 콘텐츠가 오프라인 방문으로 이어지는 것을 직접 확인함`});
    S.settings.patches=[...(S.settings.patches||[]),KEY];try{localStorage.setItem('hyh-patch-'+KEY,'1')}catch(e){}
    await Store.saveNow('careers');await Store.saveNow('works');await Store.saveNow('settings');
    UI.toast('광고연구회를 프로젝트별 칸으로 나눴어요 · 포트폴리오 발행을 눌러 주세요',5000);
    if(window.V&&V.careers&&/careers/.test(location.hash)&&document.getElementById('modal').hidden)V.careers.render()};
  setTimeout(run,3000)})();
