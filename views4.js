/* 화면: 자격증 */
(function(){
const St=Store,{S,esc,fmtD,today,addDays,diffDays}=St;
const {$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,pick,withAI}=UI;
const main=()=>document.getElementById('main');
const XF={kind:'',st:'',q:''};

/* 한 줄 입력 자동 분류 */
function guessKind(t){const R=[['어학',/토익|TOEIC|토플|TOEFL|오픽|OPIc|텝스|TEPS|JLPT|JPT|HSK|DELF|IELTS|스피킹|TOEIC Speaking/i],['디자인 · 영상',/GTQ|포토샵|일러스트|컬러리스트|영상편집|프리미어|애프터|디자인|색채/i],['IT · 디지털',/컴퓨터활용|컴활|ITQ|정보처리|SQL|코딩|파이썬|정보기기|워드프로세서|DIAT|MOS/i],['마케팅 · 광고',/검색광고|애널리틱스|GA4?|SNS\s*마케팅|마케팅|광고|사회조사/i],['뷰티',/미용|메이크업|피부|네일|화장품|조향|뷰티/i],['국가기술',/기사|기능사|산업기사|기술사/]];
  for(const [k,re] of R)if(re.test(t)){const v=St.L(k);return St.CERT_KINDS.includes(v)?v:St.CERT_KINDS[0]}return St.CERT_KINDS.includes(St.L('기타'))?St.L('기타'):St.CERT_KINDS[St.CERT_KINDS.length-1]}
function parseLine(t){const p=St.parsePeriod(t);let rest=p.rest;const g=rest.match(/(\d+\s*점|\d급|[1-3]\s*급|Level\s*\d|IH|IM[1-3]?|IL|AL|N[1-5]|[A-C]\s*등급|합격)/i);const grade=g?g[1].replace(/\s+/g,''):'';if(g)rest=rest.replace(g[0],' ');
  const date=p.start&&p.start.length===7?p.start+'-01':p.start;const st=date&&date>today()?St.L('응시 예정'):St.L('취득');
  return {name:rest.replace(/(응시|시험\s*예정|예정|취득|합격)/g,' ').replace(/[,·]+/g,' ').replace(/\s+/g,' ').trim(),grade,date,kind:guessKind(t),status:st,public:true}}

V.certs={render(){
  const C=S.certs,t=today(),alertD=S.settings.certAlert||60;
  const got=C.filter(c=>c.status===St.L('취득')).length;
  const soon=C.filter(c=>(c.status!==St.L('취득')&&c.date&&c.date>=t&&diffDays(c.date,t)<=30)||(c.expiry&&diffDays(c.expiry,t)<=alertD));
  const q=XF.q.toLowerCase();
  const L=C.filter(c=>(!XF.kind||c.kind===XF.kind)&&(!XF.st||c.status===XF.st)&&(!q||(c.name+(c.issuer||'')+(c.grade||'')).toLowerCase().includes(q))).sort((a,b)=>{const o=x=>x.status===St.L('취득')?1:0;return o(a)-o(b)||((b.date||'')<(a.date||'')?-1:1)});
  main().innerHTML=`<div class="ph"><div><h1>자격증</h1><p>취득 ${got}개 · 준비 중 ${C.length-got}개 · 한 줄로 적으면 분야와 날짜를 알아서 채워요</p></div>
    <div class="row"><button class="btn" id="xPhoto">자격증 사진으로 추가</button><button class="btn pri" id="xAdd">+ 자격증 추가</button></div></div>
  <form class="quick" id="xQuick" style="margin-bottom:18px"><input id="xQuickIn" placeholder="예: 2026.08 GTQ 포토샵 1급 / 2027.01.18 토익 스피킹 응시" aria-label="한 줄 자격증 입력"><button class="btn pri sm">분류하기</button></form>
  ${soon.length?`<div class="card" style="margin-bottom:18px;border-color:var(--warn)"><h3>확인이 필요한 자격증</h3><div style="margin-top:10px">${soon.map(c=>{const ex=c.expiry&&diffDays(c.expiry,t)<=alertD;const dd=ex?diffDays(c.expiry,t):diffDays(c.date,t);return `<div class="erow" data-x="${c.id}" style="--c:var(--warn)"><span class="tag ${ex&&dd<0?'bad':'warn'}">${ex?(dd<0?'만료됨':'만료 D-'+dd):'시험 D-'+dd}</span><span style="flex:1"><b>${esc(c.name)}</b></span><span class="sm dim nowrap">${fmtD(ex?c.expiry:c.date)}</span></div>`}).join('')}</div></div>`:''}
  <div class="toolbar">
    <div class="row"><span class="lab">분야</span><div class="chips" data-xf="kind">${['',...St.CERT_KINDS].map(k=>`<button class="chip ${XF.kind===k?'on':''}" data-v="${esc(k)}">${k?esc(k)+` <span class="dim">${C.filter(c=>c.kind===k).length}</span>`:'전체'}</button>`).join('')}</div></div>
    <div class="row"><span class="lab">상태</span><div class="chips" data-xf="st">${['',...St.CERT_ST.map(St.L)].map(k=>`<button class="chip ${XF.st===k?'on':''}" data-v="${esc(k)}">${k||'전체'}</button>`).join('')}</div><input id="xQ" placeholder="검색" value="${esc(XF.q)}" style="width:180px"></div>
  </div>
  ${L.length?`<div class="grid g3">${L.map(card).join('')}</div>`:`<div class="empty">${C.length?'조건에 맞는 자격증이 없어요.':'취득한 자격증이나 준비 중인 시험을 적어보세요. 시험일은 캘린더에 자동으로 들어가요.'}</div>`}`;
  $$('[data-xf]').forEach(g=>g.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;XF[g.dataset.xf]=b.dataset.v;V.certs.render()});
  $('#xQ').oninput=e=>{XF.q=e.target.value;clearTimeout(V.certs.t);V.certs.t=setTimeout(()=>{V.certs.render();const i=$('#xQ');i.focus();i.setSelectionRange(i.value.length,i.value.length)},300)};
  $('#xAdd').onclick=()=>edit({status:St.L('취득'),public:true});
  $('#xPhoto').onclick=photo;
  $('#xQuick').onsubmit=e=>{e.preventDefault();const v=$('#xQuickIn').value.trim();if(!v)return;edit(parseLine(v),true)};
  $$('[data-x]').forEach(x=>x.onclick=e=>{if(e.target.closest('[data-xe]'))return;edit(S.certs.find(c=>c.id===x.dataset.x))});
  $$('[data-xe]').forEach(b=>b.onclick=e=>{e.stopPropagation();edit(S.certs.find(c=>c.id===b.dataset.xe))});
}};
function card(c){const t=today(),got=c.status===St.L('취득');const exD=c.expiry?diffDays(c.expiry,t):null;const exD2=c.date&&!got?diffDays(c.date,t):null;
  return `<div class="card click" data-x="${c.id}" style="display:grid;gap:6px;align-content:start"><div class="row between"><span class="tag">${esc(c.kind||'')}</span><span class="tag ${got?'ok':'warn'}">${esc(c.status||'')}${exD2!=null&&exD2>=0?' · D-'+exD2:''}</span></div>
  <h3 style="font-size:18px">${esc(c.name)}</h3>${c.grade?`<div style="font-family:var(--disp);font-size:28px;line-height:1.1">${esc(c.grade)}</div>`:''}
  <p class="sm mut">${[esc(c.issuer||''),c.date?fmtD(c.date)+(got?' 취득':' 시험'):''].filter(Boolean).join(' · ')}</p>
  ${c.expiry?`<p class="sm ${exD<0?'':''}" style="color:${exD<0?'var(--bad)':exD<=(S.settings.certAlert||60)?'var(--warn)':'var(--mut)'}">${exD<0?'유효기간 지남':'유효기간 '+fmtD(c.expiry)+'까지 (D-'+exD+')'}</p>`:''}
  <div class="row" style="gap:4px">${(c.files||[]).length?`<span class="tag">사본 ${c.files.length}</span>`:''}${c.public===false?'<span class="tag">비공개</span>':''}<button class="btn ghost sm" data-xe="${c.id}" style="min-height:28px;margin-left:auto">✎ 수정</button></div></div>`}
const XFIELDS=()=>[
  {k:'name',label:'자격증 · 시험 이름',full:true,ph:'예: GTQ 포토샵, 토익, 컴퓨터활용능력'},
  {k:'issuer',label:'발급 · 주관 기관',ph:'예: 한국생산성본부'},
  {k:'kind',label:'분야',t:'select',opts:St.CERT_KINDS},
  {k:'status',label:'상태',t:'select',opts:St.CERT_ST.map(St.L)},
  {k:'date',label:'취득일 · 시험일',t:'date'},
  {k:'grade',label:'등급 · 점수',ph:'1급, 900점, IH …'},
  {k:'expiry',label:'유효기간 (있을 때)',t:'date'},
  {k:'number',label:'자격번호 (나만 봄)'},
  {k:'files',label:'자격증 사본 · 성적표',t:'files',full:true},
  {k:'note',label:'메모 (공부법, 준비 기간 등)',t:'textarea',full:true},
  {k:'public',label:'포트폴리오에 공개 (취득한 것만 보여요)',t:'toggle'},
  {k:'showFile',label:'사본 이미지도 공개',t:'toggle'}
];
function edit(c,isNew){
  const ex=c.id?S.certs.find(x=>x.id===c.id):null;
  openModal(head(ex?'자격증 수정':'자격증 추가',isNew?'자동으로 채운 내용이에요. 확인하고 저장하세요.':'')+form(XFIELDS(),Object.assign({kind:St.CERT_KINDS[0],status:St.L('취득'),public:true},c))+
    `<div class="mfoot">${ex?'<button class="btn ghost danger" id="xDel">삭제</button>':'<span></span>'}<div class="row">${ex&&ex.status!==St.L('취득')?'<button class="btn" id="xPlan">시험 준비 일정 만들기</button>':''}<button class="btn" data-close>취소</button><button class="btn pri" id="xSave">저장</button></div></div>`,{wide:true});
  wireForm();
  $('#ff_name').addEventListener('change',e=>{if(!ex)$('#ff_kind').value=guessKind(e.target.value)});
  $('#ff_date').addEventListener('change',e=>{if(!ex&&e.target.value>today())$('#ff_status').value=St.L('응시 예정')});
  $('#xSave').onclick=()=>{const d=collect(XFIELDS());if(!d.name){toast('이름을 적어주세요');return}
    let it=ex;if(ex)Object.assign(ex,d);else{it=Object.assign({id:St.uid()},d);S.certs.push(it)}
    // 시험일 → 캘린더
    let ev=S.events.find(e=>e.certId===it.id&&e.auto);
    if(it.status!==St.L('취득')&&it.date){if(!ev){ev={id:St.uid(),certId:it.id,auto:true,done:false};S.events.push(ev)}Object.assign(ev,{title:it.name+' 시험',date:it.date,tag:St.EVENT_TAGS.includes(St.L('자격증'))?St.L('자격증'):St.L('개인'),final:true})}
    else if(ev&&it.status===St.L('취득'))ev.done=true;
    St.save('events');St.save('certs');closeModal();toast(it.status!==St.L('취득')&&it.date?'저장했어요 · 시험일을 캘린더에 넣었어요':'저장했어요');V.certs.render()};
  const pl=$('#xPlan');if(pl)pl.onclick=()=>V.calendar.project({title:ex.name+' 시험',deadline:ex.date||addDays(today(),30),tpl:'자격증',tag:St.EVENT_TAGS.includes(St.L('자격증'))?St.L('자격증'):St.L('개인')});
  const dl=$('#xDel');if(dl)dl.onclick=async()=>{if(await ask('이 자격증을 삭제할까요?','삭제',true)){S.certs=S.certs.filter(x=>x.id!==ex.id);S.events=S.events.filter(e=>!(e.certId===ex.id&&e.auto));St.save('certs');St.save('events');closeModal();V.certs.render()}};
}
async function photo(){
  const [f]=await pick('image/*');if(!f)return;const fid=await St.putFile(f);
  if(!St.aiReady()&&!(await St.claudeSample())){toast('사진을 첨부해 뒀어요. AI를 연결하면 내용도 자동으로 읽어요');edit({files:[fid],status:St.L('취득'),public:true});return}
  toast('자격증 내용을 읽는 중…',4000);
  try{const r=await St.ai(`이 이미지는 자격증, 어학 성적표, 합격증 중 하나입니다. 내용을 읽어 JSON으로 주세요: {"name":"자격증 또는 시험 이름","issuer":"발급 기관","date":"취득일 또는 시험일 YYYY-MM-DD","grade":"등급이나 점수","expiry":"유효기간 만료일 YYYY-MM-DD, 없으면 빈 문자열","number":"자격번호, 없으면 빈 문자열"}`,{json:true,images:[f]});
    edit({name:r.name||'',issuer:r.issuer||'',date:r.date||'',grade:r.grade||'',expiry:r.expiry||'',number:r.number||'',kind:guessKind((r.name||'')+' '+(r.issuer||'')),status:St.L('취득'),files:[fid],public:true},true)}
  catch(e){toast(e.message);edit({files:[fid],status:St.L('취득'),public:true})}
}

/* ================= 기획 프로젝트 (수업 · 개인 기획) ================= */
const SF2={kind:'',sem:'',q:''};
const SCF=()=>[
  {k:'title',label:'프로젝트 이름',full:true,ph:'예: 유튜브 섭식장애 정책과 먹방 산업 보고서'},
  {k:'course',label:'과목 · 계기',ph:'예: 브랜드 커뮤니케이션 수업, 개인 기획'},
  {k:'kind',label:'유형',t:'select',opts:St.SCHOOL_KINDS},
  {k:'semester',label:'학기',ph:'예: 2026-2학기'},
  {k:'date',label:'제출일',t:'date'},
  {k:'team',label:'개인 · 팀',t:'select',opts:[['','선택'],['개인','개인'],['팀','팀']]},
  {k:'members',label:'팀원 (나만 봄)',ph:'예: 지민, 희수'},
  {k:'role',label:'내 역할',t:'textarea',full:true,ph:'예: 자료조사 · 보고서 본론 작성 · 발표'},
  {k:'summary',label:'무엇을 했나요 (포트폴리오 소개)',t:'textarea',full:true,ph:'핵심 내용, 결론, 새롭게 시도한 점'},
  {k:'grade',label:'점수 · 성적',ph:'예: A+, 95점'},
  {k:'feedback',label:'교수님 피드백',t:'textarea',full:true},
  {k:'cover',label:'대표 이미지 (표지·첫 장 캡처)',t:'file',accept:'image/*'},
  {k:'files',label:'파일 (PPT · PDF · 한글 등)',t:'files',full:true},
  {k:'url',label:'링크 (구글 드라이브 · 유튜브 · 노션 등)',full:true},
  {k:'careerId',label:'관련 활동',t:'select',opts:[['','없음'],...St.careerOrder(S.careers).map(c=>[c.id,c.title.slice(0,40)])]},
  {k:'public',label:'포트폴리오에 공개',t:'toggle'},
  {k:'showGrade',label:'성적·피드백도 공개',t:'toggle'},
  {k:'showFiles',label:'파일도 공개 (내려받기)',t:'toggle'}
];
V.school={async render(){
  const L0=S.school||[];const sems=[...new Set(L0.map(x=>x.semester).filter(Boolean))].sort().reverse();
  main().innerHTML=`<div class="ph"><div><h1>기획 프로젝트</h1><p>${L0.length}개 · 수업 과제와 직접 기획한 프로젝트를 모아 두고 포트폴리오로 꺼내 써요</p></div><button class="btn pri" id="scAdd">+ 프로젝트 추가</button></div>
  <div class="toolbar"><div class="row"><span class="lab">유형</span><div class="chips" id="scK">${['',...St.SCHOOL_KINDS].map(k=>`<button class="chip ${SF2.kind===k?'on':''}" data-v="${esc(k)}">${k||'전체'}</button>`).join('')}</div></div>
    ${sems.length?`<div class="row"><span class="lab">학기</span><div class="chips" id="scS">${['',...sems].map(k=>`<button class="chip ${SF2.sem===k?'on':''}" data-v="${esc(k)}">${k||'전체'}</button>`).join('')}</div></div>`:''}
    <div class="row"><input id="scQ" placeholder="과목 · 프로젝트 검색" value="${esc(SF2.q)}" style="width:220px"></div></div><div id="scL"></div>`;
  $('#scAdd').onclick=()=>scEdit({});
  $('#scK').onclick=e=>{const b=e.target.closest('.chip');if(b){SF2.kind=b.dataset.v;V.school.render()}};
  if($('#scS'))$('#scS').onclick=e=>{const b=e.target.closest('.chip');if(b){SF2.sem=b.dataset.v;V.school.render()}};
  $('#scQ').oninput=e=>{SF2.q=e.target.value;scList()};scList();
}};
async function scList(){
  const q=SF2.q.toLowerCase();const L=(S.school||[]).filter(x=>(!SF2.kind||x.kind===SF2.kind)&&(!SF2.sem||x.semester===SF2.sem)&&(!q||((x.title||'')+(x.course||'')).toLowerCase().includes(q))).sort((a,b)=>(b.date||'')<(a.date||'')?-1:1);
  const el=$('#scL');if(!el)return;
  if(!L.length){el.innerHTML=`<div class="empty">${(S.school||[]).length?'조건에 맞는 프로젝트가 없어요.':'아직 없어요. "+ 프로젝트 추가"로 보고서·발표 자료를 올려 보세요.'}</div>`;return}
  const cards=[];for(const x of L){const u=x.cover?await St.fileURL(x.cover):'';
    cards.push(`<div class="wcard" data-sc="${x.id}"><div class="th" style="${u?`background-image:url('${u}')`:''}">${u?'':`<span class="th-lab" style="font-size:15px;font-weight:800;color:var(--ink)">${esc(x.kind||'과제')}</span>`}<span class="badge tag ac">${esc(x.kind||'과제')}</span></div><div class="bd"><b>${esc(x.title||'(제목 없음)')}</b><div class="sm mut">${esc([x.course,x.semester].filter(Boolean).join(' · '))}</div><div class="row" style="gap:4px">${x.team?`<span class="tag">${esc(x.team)}</span>`:''}${x.grade?`<span class="tag ok">${esc(x.grade)}</span>`:''}${(x.files||[]).length?`<span class="tag">파일 ${(x.files||[]).length}</span>`:''}${x.public?'':'<span class="tag">비공개</span>'}</div></div></div>`)}
  el.innerHTML=`<div class="grid g4">${cards.join('')}</div>`;
  $$('[data-sc]',el).forEach(c=>c.onclick=()=>scDetail(c.dataset.sc));
}
V.school.detail=id=>scDetail(id);
async function scDetail(id){
  const x=(S.school||[]).find(y=>y.id===id);if(!x)return;
  const files=[];for(const f of x.files||[]){const fi=await St.getFile(f);if(fi)files.push({fi,u:await St.fileURL(f)})}
  const cov=x.cover?await St.fileURL(x.cover):'';const car=S.careers.find(c=>c.id===x.careerId);
  const em=St.embedOf(x.url);
  openModal(head(x.title||'기획 프로젝트',[x.course,x.semester,fmtD(x.date)].filter(Boolean).map(esc).join(' · '))+`
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start">
    <div class="stack">${em?UI.player(x.url):cov?`<img src="${cov}" alt="" style="width:100%;border-radius:var(--r2)">`:''}
      ${files.length?`<div class="card" style="background:var(--s2)"><h4>파일 ${x.showFiles?'<span class="tag ac">공개</span>':'<span class="tag">나만 봄</span>'}</h4><div class="stack" style="gap:4px;margin-top:8px">${files.map(({fi,u})=>`<a href="${u}" target="_blank" rel="noopener" download="${esc(fi.name)}" class="sm">📎 ${esc(fi.name)}</a>`).join('')}</div></div>`:''}
      ${x.url&&!em&&/^https:\/\//.test(x.url)?`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">링크 열기 ↗</a>`:''}</div>
    <div class="stack">
      <div class="row" style="gap:4px"><span class="tag ac">${esc(x.kind||'과제')}</span>${x.team?`<span class="tag">${esc(x.team)}${x.members?' · '+esc(x.members):''}</span>`:''}${x.grade?`<span class="tag ok">${esc(x.grade)}</span>`:''}${car?`<span class="tag">활동: ${esc(car.title.slice(0,24))}</span>`:''}</div>
      ${x.role?`<div><h4>내 역할</h4><p style="margin-top:6px;white-space:pre-wrap">${esc(x.role)}</p></div>`:''}
      ${x.summary?`<div><h4>무엇을 했나요</h4><p style="margin-top:6px;white-space:pre-wrap">${esc(x.summary)}</p></div>`:''}
      ${x.feedback?`<div><h4>교수님 피드백</h4><p style="margin-top:6px;white-space:pre-wrap">${esc(x.feedback)}</p></div>`:''}
    </div></div>
  <div class="mfoot"><button class="btn ghost danger" id="scDel">삭제</button><div class="row"><label class="switch"><input type="checkbox" id="scPub" ${x.public?'checked':''}> 포폴 공개</label><select id="scPP" aria-label="포트폴리오 프로젝트" style="width:auto">${(()=>{const pp=St.pfProj('s:'+x.id);const v=pp?String(pp.size):'0';return [['3','프로젝트: 큰 카드'],['2','프로젝트: 중간 카드'],['1','프로젝트: 작은 카드'],['0','프로젝트에 안 넣음']].map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('')})()}</select><button class="btn" id="scAI">AI로 소개 다듬기</button><button class="btn pri" id="scEd">수정</button></div></div>`,{wide:true});
  $('#scEd').onclick=()=>scEdit(x);
  $('#scPub').onchange=e=>{x.public=e.target.checked;St.save('school')};
  $('#scPP').onchange=e=>{const v=+e.target.value;St.setPfProj('s:'+x.id,v?{size:v}:null);if(v&&!x.public){x.public=true;St.save('school');$('#scPub').checked=true}toast(v?'포트폴리오 프로젝트에 넣었어요':'포트폴리오 프로젝트에서 뺐어요')};
  $('#scDel').onclick=async()=>{if(!(await ask('이 프로젝트를 삭제할까요?','삭제',true)))return;S.school.splice(S.school.indexOf(x),1);St.save('school');closeModal();V.school.render()};
  $('#scAI').onclick=e=>withAI(e.target,async()=>{const r=await St.ai(`기획 프로젝트를 포트폴리오용 소개 2~3문장으로 다듬어 주세요. 사실만, 과장 없이, 명사형이 아닌 자연스러운 문장. 내 역할과 결과가 드러나게.\n과목: ${x.course}\n과제: ${x.title}\n유형: ${x.kind}\n역할: ${x.role||''}\n내용: ${x.summary||''}\n성적: ${x.grade||''}`);x.summary=String(r).trim();St.save('school');toast('소개를 다듬었어요');scDetail(id)});
}
function scEdit(x){
  const ex=x.id?(S.school||[]).find(y=>y.id===x.id):null;const F=SCF();
  openModal(head(ex?'프로젝트 수정':'프로젝트 추가','제목과 파일만 넣어도 돼요. 나머지는 나중에 채워도 괜찮아요.')+form(F,Object.assign({kind:St.SCHOOL_KINDS[0],public:false},x))+`<div class="mfoot"><span></span><div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="scSave">저장</button></div></div>`,{wide:true});
  wireForm();
  $('#scSave').onclick=()=>{const d=collect(F);if(!d.title){toast('프로젝트 이름을 적어주세요');return}
    if(ex)Object.assign(ex,d);else{S.school=S.school||[];S.school.push(Object.assign({id:St.uid()},d))}
    St.save('school');closeModal();toast('저장했어요');if(location.hash==='#school')V.school.render()};
}
})();
