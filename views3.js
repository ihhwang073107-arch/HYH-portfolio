/* 화면: 뷰티 랩 · 협찬 · 지원 현황 · 자기소개서 · 문서함 */
(function(){
const St=Store,{S,esc,fmtN,fmtD,today,addDays,diffDays,latest,engagement}=St;
const {$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,FS,pick,withAI,slider,player}=UI;
const main=()=>document.getElementById('main');
const rer=()=>{const h=location.hash.slice(1)||'today';if(V[h])V[h].render()};
function crud(col,F,title,vals,{onSave,extraFoot=''}={}){
  const ex=vals.id?S[col].find(x=>x.id===vals.id):null;
  openModal(head((ex?'수정 · ':'추가 · ')+title)+form(F,vals)+`<div class="mfoot">${ex?'<button class="btn ghost danger" id="xDel">삭제</button>':'<span></span>'}<div class="row">${extraFoot}<button class="btn" data-close>취소</button><button class="btn pri" id="xSave">저장</button></div></div>`,{wide:F.length>8});
  wireForm();
  $('#xSave').onclick=()=>{const d=collect(F);let it;if(ex){Object.assign(ex,d);it=ex}else{it=Object.assign({id:St.uid(),date:today()},vals,d);S[col].push(it)}St.save(col);closeModal();if(onSave)onSave(it);else rer()};
  const dl=$('#xDel');if(dl)dl.onclick=async()=>{if(await ask('삭제할까요?','삭제',true)){S[col]=S[col].filter(x=>x.id!==ex.id);St.save(col);closeModal();rer()}};
}

/* ================= 뷰티 랩 ================= */
let LB='refs',LQ='',LF='';
V.lab={render(){
  main().innerHTML=`<div class="ph"><div><h1>뷰티 랩</h1><p>레퍼런스, 아이디어, 제품 분석, 트렌드를 쌓아두는 연구 노트</p></div><button class="btn pri" id="lAdd">+ 추가</button></div>
  <div class="subtabs" id="lTabs">${[['refs','레퍼런스',S.refs.length],['ideas',St.L('아이디어'),S.ideas.length],['products','제품 리뷰 · 분석',S.products.length],['trends','트렌드 노트',S.trends.length]].map(([k,l,n])=>`<button class="${LB===k?'on':''}" data-v="${k}">${l} <span class="dim">${n}</span></button>`).join('')}</div>
  <div class="row" style="margin-bottom:14px"><input id="lQ" placeholder="검색" value="${esc(LQ)}" style="width:220px">${LB==='refs'?`<div class="chips" id="lF">${['',...new Set(S.refs.flatMap(r=>r.formats||[]))].map(f=>`<button class="chip ${LF===f?'on':''}" data-v="${esc(f)}">${f||'전체 형식'}</button>`).join('')}</div>`:''}</div>
  <div id="lBody"></div>`;
  $('#lTabs').onclick=e=>{const b=e.target.closest('button');if(b){LB=b.dataset.v;LF='';V.lab.render()}};
  $('#lQ').oninput=e=>{LQ=e.target.value;body()};
  const lf=$('#lF');if(lf)lf.onclick=e=>{const b=e.target.closest('.chip');if(b){LF=b.dataset.v;V.lab.render()}};
  $('#lAdd').onclick=()=>({refs:refEdit,ideas:ideaEdit,products:prodEdit,trends:trendEdit})[LB]({});
  body();
}};
const match=(o,...ks)=>!LQ||ks.map(k=>Array.isArray(o[k])?o[k].join(' '):o[k]||'').join(' ').toLowerCase().includes(LQ.toLowerCase());
async function body(){const el=$('#lBody');el.innerHTML=await ({refs:refList,ideas:ideaList,products:prodList,trends:trendList})[LB]();
  $$('[data-ref]',el).forEach(x=>x.onclick=()=>refDetail(x.dataset.ref));$$('[data-prod]',el).forEach(x=>x.onclick=()=>prodDetail(x.dataset.prod));$$('[data-tr]',el).forEach(x=>x.onclick=()=>trendEdit(S.trends.find(t=>t.id===x.dataset.tr)));
  $$('[data-idea]',el).forEach(x=>x.onclick=e=>{if(e.target.closest('button'))return;ideaEdit(S.ideas.find(i=>i.id===x.dataset.idea))});
  $$('[data-ist]',el).forEach(b=>b.onclick=()=>{const i=S.ideas.find(x=>x.id===b.dataset.ist);const order=St.IDEA_ST;i.status=order[(order.indexOf(i.status)+1)%order.length];St.save('ideas');body()});
  $$('[data-ical]',el).forEach(b=>b.onclick=()=>{const i=S.ideas.find(x=>x.id===b.dataset.ical);V.calendar.project({title:i.title||i.text,_after:()=>{i.status=St.L('일정 등록');St.save('ideas');body()}})});
  $$('[data-iai]',el).forEach(b=>b.onclick=()=>withAI(b,async()=>{const i=S.ideas.find(x=>x.id===b.dataset.iai);const r=await St.ai(`뷰티 숏폼 아이디어 메모를 기획 초안으로 정리해 주세요. 메모: "${i.text}"\nJSON: {"title":"영상 제목","formats":["형식(POV, GRWM, 비포애프터 등)"],"hook":"첫 3초 후킹 멘트","product":"필요한 제품 또는 카테고리","outline":["장면 구성 4~6개"],"caption":"캡션 초안 한 줄"}`,{json:true});Object.assign(i,{title:r.title,formats:r.formats||[],hook:r.hook,product:r.product,outline:r.outline||[],caption:r.caption,status:i.status===St.L('아이디어')?St.L('기획 중'):i.status});St.save('ideas');body()}));
}
/* 레퍼런스 */
async function refList(){const L=S.refs.filter(r=>(!LF||(r.formats||[]).includes(LF))&&match(r,'title','hook','style','takeaway','formats','url')).slice().reverse();if(!L.length)return '<div class="empty">인상 깊었던 영상 링크나 캡처를 모아두세요. 형식 태그로 다시 찾기 쉬워요.</div>';
  const out=[];for(const r of L){const u=(r.images||[])[0]?await St.fileURL(r.images[0]):'';out.push(`<div class="wcard" data-ref="${r.id}"><div class="th" style="aspect-ratio:1;${u?`background-image:url('${u}')`:''}">${u?'':esc((St.embedOf(r.url)||{}).kind||'링크')}</div><div class="bd"><b>${esc(r.title||r.url||'레퍼런스')}</b>${r.hook?`<p class="sm mut">${esc(r.hook)}</p>`:''}<div class="row" style="gap:4px">${(r.formats||[]).map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div></div></div>`)}return `<div class="grid g4">${out.join('')}</div>`}
const RF=()=>[{k:'title',label:'제목 · 계정',full:true,ph:'예: @OOO 겨울 각질 POV'},{k:'url',label:'링크',full:true},{k:'formats',label:'형식',t:'multi',opts:St.FORMATS,add:true,full:true},{k:'hook',label:'후킹 포인트 (첫 3초)',t:'textarea'},{k:'style',label:'편집 스타일 (자막, 컷, 음악)',t:'textarea'},{k:'takeaway',label:'내 콘텐츠에 써먹을 점',t:'textarea',full:true},{k:'images',label:'캡처',t:'files',accept:'image/*',full:true},{k:'public',label:'포트폴리오에 공개',t:'toggle'}];
function refEdit(r){crud('refs',RF(),'레퍼런스',r)}
async function refDetail(id){const r=S.refs.find(x=>x.id===id);const imgs=[];for(const i of r.images||[])imgs.push(await St.fileURL(i));
  openModal(head(r.title||'레퍼런스',(r.formats||[]).join(' · '))+`<div class="grid g2" style="align-items:start"><div class="stack">${imgs.length?slider(imgs):''}${player(r.url)}</div><div class="stack">${[['후킹 포인트',r.hook],['편집 스타일',r.style],['써먹을 점',r.takeaway]].filter(x=>x[1]).map(([l,v])=>`<div><h4>${l}</h4><p style="white-space:pre-wrap;margin-top:4px">${esc(v)}</p></div>`).join('')}</div></div>
  <div class="mfoot"><button class="btn" id="rEd">수정</button><div class="row"><button class="btn" id="rIdea">아이디어로 저장</button><button class="btn pri" id="rCal">이걸로 영상 만들기</button></div></div>`,{wide:true});
  $('#rEd').onclick=()=>refEdit(r);
  $('#rIdea').onclick=()=>{S.ideas.push({id:St.uid(),text:(r.title||'레퍼런스')+' 참고: '+(r.takeaway||r.hook||''),formats:r.formats||[],refId:r.id,status:St.L('아이디어'),date:today()});St.save('ideas');closeModal();LB='ideas';V.lab.render();toast('아이디어에 넣었어요')};
  $('#rCal').onclick=()=>V.calendar.project({title:(r.formats||[])[0]?(r.formats[0]+' 영상'):'새 영상'});
}
/* 아이디어 */
async function ideaList(){const L=S.ideas.filter(i=>match(i,'text','title','hook','product','formats'));if(!L.length)return '<div class="empty">떠오르는 아이디어를 한 줄로 적어두세요. AI가 기획 초안으로 정리해 줘요.</div>';
  const cols=St.IDEA_ST;return `<div class="kanban" style="grid-template-columns:repeat(4,minmax(240px,1fr))">${cols.map(c=>{const it=L.filter(i=>(i.status||St.L('아이디어'))===c).reverse();return `<div class="kcol"><h4>${c}<span class="dim">${it.length}</span></h4>${it.map(i=>`<div class="kcard" data-idea="${i.id}"><b class="sm">${esc(i.title||i.text)}</b>${i.title?`<p class="sm mut">${esc(i.text)}</p>`:''}${i.hook?`<p class="sm" style="color:var(--ac2)">“${esc(i.hook)}”</p>`:''}${(i.outline||[]).length?`<ol class="sm mut" style="margin:4px 0;padding-left:18px">${i.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>`:''}<div class="row" style="gap:4px">${(i.formats||[]).map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}</div><div class="row" style="gap:4px;margin-top:4px">${i.outline?'':`<button class="btn sm" data-iai="${i.id}">AI 기획</button>`}<button class="btn sm" data-ical="${i.id}">일정으로</button><button class="btn ghost sm" data-ist="${i.id}">다음 단계 →</button></div></div>`).join('')}</div>`}).join('')}</div>`}
const IF=()=>[{k:'text',label:'아이디어',t:'textarea',full:true},{k:'title',label:'제목',full:true},{k:'formats',label:'형식',t:'multi',opts:St.FORMATS,add:true,full:true},{k:'hook',label:'후킹 멘트'},{k:'product',label:'제품'},{k:'status',label:'상태',t:'select',opts:St.IDEA_ST},{k:'public',label:'포트폴리오에 공개',t:'toggle'}];
function ideaEdit(i){crud('ideas',IF(),St.L('아이디어'),Object.assign({status:St.L('아이디어')},i),{onSave:it=>{if(it.outline&&typeof it.outline==='string')it.outline=[];rer()}})}
/* 제품 */
const SC=St.SCORES;
function avgScore(p){const v=Object.values(p.scores||{}).filter(Boolean);return v.length?(v.reduce((a,b)=>a+b,0)/v.length):0}
async function prodList(){const L=S.products.filter(p=>match(p,'name','brand','category','target','summary')).slice().reverse();if(!L.length)return '<div class="empty">제품명만 넣으면 AI가 성분, 타깃, 셀링 포인트 초안을 만들어요. 그 위에 내 실사용 리뷰를 쌓으세요.</div>';
  const out=[];for(const p of L){const u=p.photo?await St.fileURL(p.photo):'';const a=avgScore(p);out.push(`<div class="wcard" data-prod="${p.id}"><div class="th" style="aspect-ratio:1;${u?`background-image:url('${u}')`:''}">${u?'':esc(p.category||'제품')}${p.sponsored?'<span class="badge tag ac">협찬</span>':''}</div><div class="bd"><span class="sm mut">${esc(p.brand||'')}</span><b>${esc(p.name)}</b><div class="row between sm"><span class="mut">${esc(p.category||'')}</span>${a?`<span style="color:var(--ac)">★ ${a.toFixed(1)}</span>`:''}</div><div class="row" style="gap:4px">${(p.ingredients||[]).slice(0,3).map(i=>`<span class="tag">${esc(i.name)}</span>`).join('')}${p.public?'':'<span class="tag">비공개</span>'}</div></div></div>`)}return `<div class="grid g4">${out.join('')}</div>`}
const PF=()=>[{k:'name',label:'제품명',ph:'예: 3번 결광가득 에센스'},{k:'brand',label:'브랜드',ph:'예: 넘버즈인'},{k:'category',label:'카테고리',ph:'세럼, 선크림, 립…'},{k:'price',label:'가격 · 용량',ph:'예: 24,000원 / 50ml'},{k:'photo',label:'제품 사진',t:'file',accept:'image/*'},{k:'collabId',label:'협찬 건',t:'select',opts:[['','없음'],...S.collabs.map(c=>[c.id,c.brand])]},{k:'sponsored',label:'협찬 받은 제품',t:'toggle'},{k:'public',label:'포트폴리오에 공개',t:'toggle'}];
function prodEdit(p){crud('products',PF(),'제품',Object.assign({public:true,scores:{},ingredients:[]},p),{onSave:it=>{prodDetail(it.id)}})}
async function prodDetail(id){
  const p=S.products.find(x=>x.id===id);if(!p)return;p.scores=p.scores||{};
  const u=p.photo?await St.fileURL(p.photo):'';const ws=S.works.filter(w=>w.productId===id);
  openModal(head((p.brand?p.brand+' ':'')+p.name,`${esc(p.category||'')} ${p.price?'· '+esc(p.price):''} ${p.sponsored?'· 협찬':''}`)+`
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start">
   <div class="stack">${u?`<img src="${u}" alt="" style="border-radius:12px;max-height:280px;object-fit:cover;width:100%">`:''}
    <div class="card" style="background:var(--s2)"><div class="row between"><h3>제품 분석</h3><button class="btn sm" id="pAi">${(p.ingredients||[]).length?'AI로 다시 분석':'AI로 분석 채우기'}</button></div>
     <div id="pAna" style="margin-top:10px">${anaView(p)}</div>
     <label class="row sm" style="margin-top:10px"><input type="checkbox" id="pChk" ${p.checked?'checked':''}> 공식 전성분과 대조했어요</label>
     ${!p.checked&&(p.ingredients||[]).length?'<p class="sm" style="color:var(--warn)">AI가 채운 성분 정보는 초안이에요. 패키지나 공식몰 전성분과 한 번 확인하세요.</p>':''}</div>
    ${ws.length?`<div><h4>이 제품으로 만든 콘텐츠</h4>${ws.map(w=>`<div class="erow" data-w="${w.id}" style="margin-top:6px"><span style="flex:1">${esc(w.title)}</span><span class="sm">${fmtN(latest(w).views||0)}회</span></div>`).join('')}</div>`:''}
   </div>
   <div class="stack"><div class="card" style="background:var(--s2)"><h3>내 실사용 리뷰</h3>
    <div class="stack" style="margin-top:10px;gap:6px">${SC.map(k=>`<div class="row between"><span class="sm">${k}</span><div class="stars" data-sc="${k}">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}" class="${i<=(p.scores[k]||0)?'on':''}" aria-label="${k} ${i}점">★</button>`).join('')}</div></div>`).join('')}</div>
    <div class="form" style="margin-top:12px">
     <label class="f full">장점<textarea id="rv_pros">${esc(p.pros||'')}</textarea></label>
     <label class="f full">단점 · 아쉬운 점<textarea id="rv_cons">${esc(p.cons||'')}</textarea></label>
     <label class="f">사용 기간<input id="rv_period" value="${esc(p.period||'')}" placeholder="예: 3주"></label>
     <label class="f">재구매 의사<select id="rv_re">${['','있음','고민 중','없음'].map(x=>`<option ${p.repurchase===x?'selected':''}>${x}</option>`).join('')}</select></label>
     <label class="f full">추천 대상<input id="rv_for" value="${esc(p.recommend||'')}" placeholder="예: 속건조 있는 복합성"></label>
     <label class="f full"><span>한 줄 총평 (포폴 공개) <button type="button" class="btn ghost sm" id="sumAi">AI로 다듬기</button></span><textarea id="rv_sum">${esc(p.summary||'')}</textarea></label>
    </div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri sm" id="rvSave">리뷰 저장</button></div></div></div>
  </div>
  <div class="mfoot"><button class="btn ghost danger" id="pDel">삭제</button><div class="row"><label class="switch"><input type="checkbox" id="pPub" ${p.public?'checked':''}> 포폴 공개</label><button class="btn" id="pVid">이 제품으로 영상 일정</button><button class="btn" id="pEd">정보 수정</button></div></div>`,{wide:true});
  $$('[data-sc]').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.sc;p.scores[k]=+b.dataset.s===p.scores[k]?0:+b.dataset.s;[...g.children].forEach((x,i)=>x.classList.toggle('on',i<p.scores[k]));St.save('products')});
  const rv=()=>Object.assign(p,{pros:$('#rv_pros').value,cons:$('#rv_cons').value,period:$('#rv_period').value,repurchase:$('#rv_re').value,recommend:$('#rv_for').value,summary:$('#rv_sum').value});
  $('#rvSave').onclick=()=>{rv();St.save('products');toast('리뷰 저장')};
  $('#sumAi').onclick=e=>withAI(e.target,async()=>{rv();$('#rv_sum').value=await St.ai(`아래 실사용 리뷰를 포트폴리오에 넣을 한두 문장 총평으로 다듬어 주세요. 솔직함 유지, 과장 금지.\n제품: ${p.brand} ${p.name}\n점수: ${JSON.stringify(p.scores)}\n장점: ${p.pros}\n단점: ${p.cons}\n추천 대상: ${p.recommend}\n사용 기간: ${p.period}`)});
  $('#pChk').onchange=e=>{p.checked=e.target.checked;St.save('products')};
  $('#pPub').onchange=e=>{p.public=e.target.checked;St.save('products')};
  $('#pEd').onclick=()=>prodEdit(p);$('#pVid').onclick=()=>V.calendar.project({title:(p.brand||'')+' '+p.name+' 리뷰 영상',collabId:p.collabId||''});
  $$('[data-w]').forEach(x=>x.onclick=()=>V.works.detail(x.dataset.w));
  $('#pDel').onclick=async()=>{if(await ask('이 제품을 삭제할까요?','삭제',true)){S.products=S.products.filter(x=>x.id!==id);St.save('products');closeModal();rer()}};
  $('#pAi').onclick=e=>withAI(e.target,async()=>{rv();const r=await St.ai(`화장품을 마케터 관점에서 분석해 주세요. 확실하지 않은 정보는 "확인 필요"라고 적으세요.\n제품: ${p.brand||''} ${p.name} (${p.category||''})\nJSON: {"ingredients":[{"name":"핵심 성분","role":"역할 한 줄"}](3~6개),"target":"주 타깃(피부 타입, 연령, 고민)","points":"셀링 포인트 3개를 줄바꿈으로","competitors":"비슷한 경쟁 제품 2~3개","cautions":"주의할 점","contentIdeas":"이 제품으로 찍기 좋은 숏폼 형식 2개"}`,{json:true});Object.assign(p,{ingredients:r.ingredients||[],target:r.target||'',points:r.points||'',competitors:r.competitors||'',cautions:r.cautions||'',contentIdeas:r.contentIdeas||'',checked:false});St.save('products');prodDetail(id)});
}
function anaView(p){if(!(p.ingredients||[]).length&&!p.target)return '<p class="sm dim">아직 분석 전이에요.</p>';return `${(p.ingredients||[]).length?`<table><tbody>${p.ingredients.map(i=>`<tr><td style="width:40%"><b class="sm">${esc(i.name)}</b></td><td class="sm mut">${esc(i.role)}</td></tr>`).join('')}</tbody></table>`:''}${[['타깃',p.target],['셀링 포인트',p.points],['경쟁 제품',p.competitors],['주의할 점',p.cautions],['콘텐츠 아이디어',p.contentIdeas]].filter(x=>x[1]).map(([l,v])=>`<div style="margin-top:10px"><h4>${l}</h4><p class="sm" style="white-space:pre-wrap;margin-top:2px">${esc(v)}</p></div>`).join('')}`}
/* 트렌드 */
async function trendList(){const L=S.trends.filter(t=>match(t,'keyword','interpretation','application','source','aiNotes'));if(!L.length)return '<div class="empty">요즘 보이는 뷰티 트렌드를 적어두세요. 월별로 쌓여서 "먼저 잡은 트렌드" 기록이 돼요.</div>';
  const by={};L.forEach(t=>(by[t.month||'날짜 없음']=by[t.month||'날짜 없음']||[]).push(t));
  return Object.keys(by).sort().reverse().map(m=>`<div class="tl-year"><h3>${m.replace('-','.')}</h3><div class="grid g2">${by[m].map(t=>`<div class="card click" data-tr="${t.id}"><div class="row between"><h3>${esc(t.keyword)}</h3>${t.public?'<span class="tag ac">공개</span>':''}</div>${t.interpretation?`<p class="sm" style="margin-top:6px">${esc(t.interpretation)}</p>`:''}${t.application?`<p class="sm mut">적용: ${esc(t.application)}</p>`:''}</div>`).join('')}</div></div>`).join('')}
const TF=()=>[{k:'keyword',label:'트렌드 키워드',ph:'예: 글래스 스킨, 펩타이드, 슬로우에이징'},{k:'month',label:'시기',t:'month'},{k:'source',label:'어디서 봤나요',full:true,ph:'올리브영 랭킹, 틱톡, 기사 링크'},{k:'interpretation',label:'내 해석',t:'textarea',full:true},{k:'application',label:'내 계정에 적용할 아이디어',t:'textarea',full:true},{k:'aiNotes',label:'AI 보충 (관련 성분, 타깃, 확장 아이디어)',t:'textarea',full:true},{k:'public',label:'포트폴리오에 공개',t:'toggle'}];
function trendEdit(t){crud('trends',TF(),'트렌드',Object.assign({month:today().slice(0,7),public:true},t),{extraFoot:'<button class="btn" id="tAi">AI 보충</button>'});
  $('#tAi').onclick=e=>withAI(e.target,async()=>{$('#ff_aiNotes').value=await St.ai(`뷰티 트렌드 "${$('#ff_keyword').value}"에 대해 보충해 주세요. 내 해석: ${$('#ff_interpretation').value}\n형식: 관련 성분·제품군 / 주 타깃 / 왜 지금 뜨는지 / 숏폼 콘텐츠 확장 아이디어 2개. 각 1~2줄. 확실하지 않으면 그렇게 표시.`)})}

/* ================= 협찬 ================= */
let CB='board';
V.collab={edit:c=>coEdit(c),async render(){
  main().innerHTML=`<div class="ph"><div><h1>협찬</h1><p>제안부터 업로드까지, 그리고 브랜드에 보낼 미디어킷</p></div><div class="row"><div class="chips" id="cbT">${[['board','진행 보드'],['kit','미디어킷']].map(([k,l])=>`<button class="chip ${CB===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div><button class="btn pri" id="coAdd">+ 협찬 추가</button></div></div><div id="coBody"></div>`;
  $('#cbT').onclick=e=>{const b=e.target.closest('.chip');if(b){CB=b.dataset.v;V.collab.render()}};$('#coAdd').onclick=()=>coEdit({});
  const el=$('#coBody');
  if(CB==='board'){el.innerHTML=`<div class="kanban">${St.COLLAB_ST.map(s=>{const it=S.collabs.filter(c=>(c.status||St.L('제안'))===s);return `<div class="kcol"><h4>${s}<span class="dim">${it.length}</span></h4>${it.map(c=>`<div class="kcard" data-co="${c.id}"><b class="sm">${esc(c.brand)}</b><span class="sm mut">${esc(c.item||'')}</span><div class="row" style="gap:4px">${c.paid?'<span class="tag ok">유가</span>':''}${c.deadline&&s!==St.L('완료')?`<span class="tag ${diffDays(c.deadline,today())<=3?'bad':'warn'}">마감 ${fmtD(c.deadline).slice(5)}</span>`:''}${(c.workIds||[]).length?`<span class="tag">콘텐츠 ${c.workIds.length}</span>`:''}</div></div>`).join('')}</div>`}).join('')}</div>`;
    $$('[data-co]',el).forEach(x=>x.onclick=()=>coEdit(S.collabs.find(c=>c.id===x.dataset.co)))}
  else el.innerHTML=await kit();
  const cp=$('#kitCopy');if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText($('#kitTxt').innerText);toast('복사했어요')}catch(e){toast('복사가 막혀 있어요. 직접 선택해 복사하세요')}};
}};
const COF=()=>[{k:'brand',label:'브랜드 · 후원사'},{k:'careerId',label:'어느 활동에서 받은 협찬인가요? (학교 프로젝트·대외활동 등)',t:'select',full:true,opts:[['','개인 협찬 (내 계정)'],...St.careerOrder(S.careers).map(c=>[c.id,c.title.slice(0,44)])]},{k:'category',label:'카테고리'},{k:'item',label:'제품 · 활동 형태',full:true},{k:'status',label:'진행 상태',t:'select',opts:St.COLLAB_ST},{k:'date',label:'진행 시기',t:'month'},{k:'deadline',label:'업로드 마감',t:'date'},{k:'fee',label:'원고료 (나만 봄)',ph:'유가협업일 때'},{k:'guide',label:'브랜드 가이드 · 자료',t:'files',full:true},{k:'note',label:'메모 (나만 봄)',t:'textarea',full:true},{k:'logo',label:'브랜드 로고 (선택)',t:'file',accept:'image/*'},{k:'pfDesc',label:'포트폴리오 카드 소개 (마우스를 올리면 보여요)',t:'textarea',full:true,ph:'예: 어성초 캡슐 세럼의 진정 효과를 비포애프터 숏폼으로 소개'},{k:'pfResult',label:'포트폴리오 카드 성과 한 줄',full:true,ph:'예: 릴스 조회 3.2만 · 브랜드 재협업 요청'},{k:'paid',label:'유가 협업',t:'toggle'},{k:'public',label:'포트폴리오 "함께한 브랜드"에 보이기',t:'toggle'}];
function coEdit(c){const ex=c.id;crud('collabs',COF(),'협찬',Object.assign({status:St.L('제안'),public:true,workIds:[]},c),{extraFoot:ex?'<button class="btn" id="coPlan">마감 역산 일정</button>':''});
  const pl=$('#coPlan');if(pl)pl.onclick=()=>V.calendar.project({title:c.brand+' 협찬 콘텐츠',deadline:$('#ff_deadline').value||addDays(today(),7),collabId:c.id,tpl:'영상 업로드'})}
async function kit(){
  const p=S.profile;const mine=S.works.filter(w=>w.channel!=='other');const t=St.totals(mine);const withV=mine.filter(w=>+latest(w).views);const avg=withV.length?Math.round(t.views/withV.length):0;const er=withV.length?(withV.reduce((s,w)=>s+engagement(w),0)/withV.length).toFixed(1):'0';
  const fol={};S.followers.slice().sort((a,b)=>a.date<b.date?-1:1).forEach(f=>fol[f.platform]=f);
  const top=withV.slice().sort((a,b)=>+latest(b).views-+latest(a).views).slice(0,3);const fs=St.formatStats(mine).slice(0,3);
  const br=S.collabs.filter(c=>c.public!==false&&[St.L('완료'),St.L('업로드')].includes(c.status));
  const photo=await St.photoURL();
  return `<div class="card" style="padding:clamp(20px,4vw,40px)"><div id="kitTxt">
  <div class="row" style="gap:18px;flex-wrap:nowrap">${photo?`<img src="${photo}" alt="" style="width:88px;height:88px;border-radius:50%;object-fit:cover">`:''}<div><h2>${esc(p.name)}</h2><p class="mut">${(p.sns||[]).map(s=>esc(s.platform+' '+s.handle)).join(' · ')}</p>${p.tagline?`<p style="color:var(--ac2)">${esc(p.tagline)}</p>`:''}</div></div>
  <div class="kpis sec">${Object.values(fol).map(f=>`<div class="kpi"><div class="l">${esc(f.platform)} 팔로워</div><div class="v">${fmtN(f.count)}</div></div>`).join('')}<div class="kpi"><div class="l">누적 조회</div><div class="v">${fmtN(t.views)}</div></div><div class="kpi"><div class="l">평균 조회</div><div class="v">${fmtN(avg)}</div></div><div class="kpi"><div class="l">평균 참여율</div><div class="v">${er}%</div></div></div>
  ${top.length?`<div class="sec"><h3>대표 콘텐츠</h3>${top.map(w=>`<p style="margin-top:6px">· ${esc(w.title)} — 조회 ${fmtN(latest(w).views)}, 저장 ${fmtN(latest(w).saves||0)}</p>`).join('')}</div>`:''}
  ${fs.length?`<div class="sec"><h3>강한 형식</h3><p style="margin-top:6px">${fs.map(f=>esc(f.format)+' (평균 '+fmtN(f.avg)+')').join(' · ')}</p></div>`:''}
  <div class="sec"><h3>함께한 브랜드 ${br.length}</h3><p style="margin-top:6px">${br.map(c=>esc(c.brand.replace(/\s*\(.*\)/,''))).join(' · ')}</p></div>
  ${p.email?`<div class="sec"><h3>문의</h3><p>${esc(p.email)}</p></div>`:''}</div>
  <div class="mfoot"><span class="sm mut">숫자는 입력한 성과·팔로워 기록에서 자동 계산돼요. 포트폴리오 사이트에도 미디어킷 페이지로 들어가요.</span><button class="btn" id="kitCopy">텍스트 복사</button></div></div>`;
}

/* ================= 지원 현황 ================= */
let AF={cat:'',res:''};
const RES=['','합격','불합격','포기'];
V.apply={render(){
  const A=S.apps;const done=A.filter(a=>a.result==='합격'||a.result==='불합격');const pass=A.filter(a=>a.result==='합격');
  const byCat=St.APP_CATS.map(c=>{const x=A.filter(a=>a.category===c);const d=x.filter(a=>a.result==='합격'||a.result==='불합격');return {c,n:x.length,p:x.filter(a=>a.result==='합격').length,d:d.length}}).filter(x=>x.n);
  const drop={};A.filter(a=>a.result==='불합격').forEach(a=>{const s=(a.stages||[]).find(s=>s.st==='불합격');const k=s?s.name:'미기록';drop[k]=(drop[k]||0)+1});
  const L=A.filter(a=>(!AF.cat||a.category===AF.cat)&&(AF.res===''?true:AF.res==='진행 중'?!a.result:a.result===AF.res)).sort((a,b)=>(b.appliedAt||b.deadline||'')<(a.appliedAt||a.deadline||'')?-1:1);
  main().innerHTML=`<div class="ph"><div><h1>지원 현황</h1><p>어디에 지원했고 어디까지 갔는지 · 공개는 항목마다 고를 수 있어요</p></div><button class="btn pri" id="aAdd">+ 지원 추가</button></div>
  <div class="kpis">${[['총 지원',A.length],['합격',pass.length],['합격률',done.length?Math.round(pass.length/done.length*100)+'%':'-'],['결과 대기',A.filter(a=>!a.result).length]].map(([l,v])=>`<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
  ${A.length?`<div class="grid g2 sec"><div class="card"><h3>분야별 합격률</h3><div class="stack" style="margin-top:12px">${byCat.map(x=>`<div><div class="row between sm"><span>${x.c}</span><span class="mut">${x.p}/${x.d||0} 합격 · 지원 ${x.n}</span></div><div class="bar" style="margin-top:4px"><i style="width:${x.d?x.p/x.d*100:0}%"></i></div></div>`).join('')}</div></div>
  <div class="card"><h3>어느 단계에서 떨어졌나</h3><div class="stack" style="margin-top:12px">${Object.entries(drop).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div><div class="row between sm"><span>${esc(k)}</span><span class="mut">${n}회</span></div><div class="bar" style="margin-top:4px"><i style="width:${n/Math.max(...Object.values(drop))*100}%;background:var(--bad)"></i></div></div>`).join('')||'<p class="sm dim">불합격 기록이 없어요.</p>'}</div></div></div>`:''}
  <div class="row sec" style="margin-bottom:12px"><div class="chips" id="aCat">${['',...St.APP_CATS].map(c=>`<button class="chip ${AF.cat===c?'on':''}" data-v="${c}">${c||'전체'}</button>`).join('')}</div><div class="chips" id="aRes">${['','진행 중','합격','불합격'].map(c=>`<button class="chip ${AF.res===c?'on':''}" data-v="${c}">${c||'전체 결과'}</button>`).join('')}</div></div>
  <div class="stack">${L.map(a=>`<div class="card click" data-ap="${a.id}"><div class="row between"><div><b>${esc(a.org)}</b><span class="mut" style="margin-left:8px">${esc(a.title||'')}</span></div><div class="row"><span class="tag">${esc(a.category||'')}</span>${a.result?`<span class="tag ${a.result==='합격'?'ok':a.result==='불합격'?'bad':''}">${a.result}</span>`:a.deadline&&a.deadline>=today()?`<span class="tag warn">D-${diffDays(a.deadline,today())}</span>`:'<span class="tag warn">진행 중</span>'}</div></div><div class="steps" style="margin-top:8px">${(a.stages||[]).map(s=>`<span class="step ${s.st==='합격'?'pass':s.st==='불합격'?'fail':s.st==='대기'?'wait':''}">${esc(s.name)}${s.st&&s.st!=='예정'?' · '+s.st:''}</span>`).join('<span class="dim">›</span>')}</div>${a.regret?`<p class="sm mut" style="margin-top:6px">아쉬운 점: ${esc(a.regret)}</p>`:''}</div>`).join('')||'<div class="empty">지원한 곳을 기록해 보세요. 마감일은 캘린더에 자동으로 들어가요.</div>'}</div>`;
  $('#aAdd').onclick=()=>apEdit({});
  $('#aCat').onclick=e=>{const b=e.target.closest('.chip');if(b){AF.cat=b.dataset.v;V.apply.render()}};
  $('#aRes').onclick=e=>{const b=e.target.closest('.chip');if(b){AF.res=b.dataset.v;V.apply.render()}};
  $$('[data-ap]').forEach(x=>x.onclick=()=>apEdit(S.apps.find(a=>a.id===x.dataset.ap)));
}};
let STG=[],QA=[];
function apEdit(a){
  const ex=a.id?S.apps.find(x=>x.id===a.id):null;
  STG=(a.stages||St.APP_STAGES.map(n=>({name:n,st:'예정'}))).map(s=>({...s}));
  QA=S.essays.filter(e=>a.id&&e.appId===a.id).map(e=>({...e}));
  const F=[{k:'org',label:'지원처',ph:'예: 올리브영'},{k:'title',label:'활동 · 공고명',ph:'예: 뷰티 서포터즈 5기'},{k:'category',label:'분야',t:'select',opts:St.APP_CATS},{k:'appliedAt',label:'지원일',t:'date'},{k:'deadline',label:'서류 마감',t:'date'},{k:'result',label:'최종 결과',t:'select',opts:RES.map(r=>[r,r||'진행 중'])},
    {k:'stg',t:'html',full:true,html:'<div style="display:grid;gap:8px;font-size:13px;color:var(--mut)"><span>전형 단계</span><div id="stgEd" class="stack" style="gap:6px"></div><button type="button" class="btn sm" id="stgAdd" style="justify-self:start">+ 단계 추가</button></div>'},
    {k:'files',label:'지원서 · 포트폴리오 제출본',t:'files',full:true},
    {k:'qa',t:'html',full:true,html:'<div style="display:grid;gap:8px;font-size:13px;color:var(--mut)"><span>자소서 문항 · 답변 <span class="dim">· 자기소개서 라이브러리에 쌓여요</span></span><div id="qaEd" class="stack"></div><button type="button" class="btn sm" id="qaAdd" style="justify-self:start">+ 문항 추가</button></div>'},
    {k:'regret',label:'아쉬운 점',t:'textarea'},{k:'next',label:'다음에 바꿀 점',t:'textarea'},{k:'public',label:'포트폴리오에 공개 (지원처·단계·결과)',t:'toggle'},{k:'showNote',label:'아쉬운 점 · 다음에 바꿀 점도 공개',t:'toggle'}];
  openModal(head(ex?ex.org+' 지원':'지원 추가')+form(F,Object.assign({category:'대외활동',appliedAt:today()},a))+`<div class="mfoot">${ex?'<button class="btn ghost danger" id="aDel">삭제</button>':'<span></span>'}<div class="row">${ex?'<button class="btn" id="aPlan">준비 일정 역산</button>':''}${ex&&ex.result==='합격'?'<button class="btn" id="aCar">경력에 추가</button>':''}<button class="btn" data-close>취소</button><button class="btn pri" id="aSave">저장</button></div></div>`,{wide:true});
  wireForm();drawStg();drawQA();
  $('#stgAdd').onclick=()=>{STG.push({name:'',st:'예정'});drawStg()};$('#qaAdd').onclick=()=>{QA.push({id:St.uid(),q:'',a:''});drawQA()};
  $('#aSave').onclick=()=>{const d=collect(F);if(!d.org){toast('지원처를 적어주세요');return}d.stages=STG.filter(s=>s.name.trim());
    let it=ex;if(ex)Object.assign(ex,d);else{it=Object.assign({id:St.uid()},d);S.apps.push(it)}
    S.essays=S.essays.filter(e=>e.appId!==it.id).concat(QA.filter(q=>q.q.trim()).map(q=>Object.assign(q,{appId:it.id,org:it.org,result:it.result||''})));St.save('essays');
    if(it.deadline){let ev=S.events.find(e=>e.appId===it.id&&e.auto);if(!ev){ev={id:St.uid(),appId:it.id,auto:true,tag:'지원',done:false};S.events.push(ev)}Object.assign(ev,{title:it.org+' 지원 마감',date:it.deadline,final:true,done:!!it.result||ev.done});St.save('events')}
    St.save('apps');closeModal();toast('저장했어요');V.apply.render();
    if(!ex&&d.result==='합격')toast('합격 축하해요! 다시 열어서 "경력에 추가"를 누르세요',3500)};
  const dl=$('#aDel');if(dl)dl.onclick=async()=>{if(await ask('삭제할까요?','삭제',true)){S.apps=S.apps.filter(x=>x.id!==ex.id);S.events=S.events.filter(e=>!(e.appId===ex.id&&e.auto));St.save('apps');St.save('events');closeModal();V.apply.render()}};
  const pl=$('#aPlan');if(pl)pl.onclick=()=>V.calendar.project({title:ex.org+' '+(ex.title||'')+' 지원서',deadline:ex.deadline||addDays(today(),7),tag:'지원',tpl:'지원서',appId:ex.id});
  const ca=$('#aCar');if(ca)ca.onclick=()=>{const type={'공모전':'공모전','대외활동':'대외활동','교내활동':'교내활동','인턴':'인턴/실무'}[ex.category]||'기타';const cl=St.classify(ex.org+' '+ex.title);V.careers.edit({title:(ex.org+' '+(ex.title||'')).trim(),org:ex.org,start:today().slice(0,7),end:'now',type,scope:cl.scope,fields:cl.fields,honors:[],role:'',public:true},true)};
}
function drawStg(){const el=$('#stgEd');el.innerHTML=STG.map((s,i)=>`<div class="row" style="flex-wrap:nowrap"><input data-sn="${i}" value="${esc(s.name)}" placeholder="단계 이름"><select data-ss="${i}" style="width:120px">${['예정','대기','합격','불합격'].map(x=>`<option ${s.st===x?'selected':''}>${x}</option>`).join('')}</select><button type="button" class="btn ghost sm" data-sx="${i}" aria-label="삭제">×</button></div>`).join('');
  $$('[data-sn]',el).forEach(x=>x.oninput=()=>STG[+x.dataset.sn].name=x.value);$$('[data-ss]',el).forEach(x=>x.onchange=()=>{STG[+x.dataset.ss].st=x.value;if(x.value==='불합격')$('#ff_result').value='불합격'});$$('[data-sx]',el).forEach(x=>x.onclick=()=>{STG.splice(+x.dataset.sx,1);drawStg()})}
function drawQA(){const el=$('#qaEd');el.innerHTML=QA.map((q,i)=>`<div class="card" style="background:var(--s2);padding:12px;display:grid;gap:6px"><div class="row" style="flex-wrap:nowrap"><input data-qq="${i}" value="${esc(q.q)}" placeholder="문항"><label class="row sm nowrap" style="flex:none"><input type="checkbox" data-qp="${i}" ${q.public?'checked':''}> 공개</label><button type="button" class="btn ghost sm" data-qx="${i}" aria-label="삭제">×</button></div><textarea data-qa="${i}" placeholder="제출한 답변">${esc(q.a)}</textarea></div>`).join('');
  $$('[data-qq]',el).forEach(x=>x.oninput=()=>QA[+x.dataset.qq].q=x.value);$$('[data-qa]',el).forEach(x=>x.oninput=()=>QA[+x.dataset.qa].a=x.value);$$('[data-qp]',el).forEach(x=>x.onchange=()=>QA[+x.dataset.qp].public=x.checked);$$('[data-qx]',el).forEach(x=>x.onclick=()=>{QA.splice(+x.dataset.qx,1);drawQA()})}

/* ================= 자기소개서 ================= */
const tok=s=>new Set(String(s).replace(/[^\w가-힣\s]/g,' ').split(/\s+/).filter(w=>w.length>1));
const sim=(a,b)=>{const A=tok(a),B=tok(b);let n=0;A.forEach(x=>{if(B.has(x))n++});return n/Math.max(1,Math.min(A.size,B.size))};
let EQ='';
V.essay={render(){
  main().innerHTML=`<div class="ph"><div><h1>자기소개서</h1><p>쌓인 경력과 기록으로 쓸 소재와 방향을 잡아요</p></div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:18px;align-items:start">
   <div class="card"><h3>문항 분석</h3><div class="form" style="margin-top:12px"><label class="f">지원처<input id="eOrg" placeholder="예: 아모레퍼시픽 서포터즈"></label><label class="f">글자 수<input id="eLen" type="number" inputmode="numeric" placeholder="500"></label><label class="f full">문항<textarea id="eQ" placeholder="예: 본인이 기획한 콘텐츠 중 가장 성과가 좋았던 경험과 그 이유를 서술해 주세요."></textarea></label></div>
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="eGo">소재 · 방향 추천</button></div><div id="eOut" style="margin-top:14px"></div><div id="eSim" style="margin-top:14px"></div></div>
   <div class="card"><div class="row between"><h3>문항 라이브러리 <span class="dim">${S.essays.length}</span></h3><button class="btn sm" id="eAdd">+ 직접 추가</button></div><input id="eSearch" placeholder="문항 · 답변 검색" style="margin-top:12px" value="${esc(EQ)}"><div id="eLib" class="stack" style="margin-top:12px"></div></div>
  </div>`;
  lib();$('#eSearch').oninput=e=>{EQ=e.target.value;lib()};
  $('#eQ').oninput=e=>simShow(e.target.value);
  $('#eAdd').onclick=()=>crud('essays',[{k:'org',label:'지원처'},{k:'result',label:'결과',t:'select',opts:RES.map(r=>[r,r||'모름/진행 중'])},{k:'q',label:'문항',full:true},{k:'a',label:'답변',t:'textarea',full:true,rows:8},{k:'public',label:'포트폴리오에 공개',t:'toggle'}],'자소서 문항',{});
  $('#eGo').onclick=e=>recommend(e.target);
}};
function lib(){const q=EQ.toLowerCase();const L=S.essays.filter(e=>!q||(e.q+e.a+e.org).toLowerCase().includes(q)).slice().reverse();$('#eLib').innerHTML=L.map(e=>`<details class="card" style="background:var(--s2);padding:12px"><summary style="cursor:pointer"><b class="sm">${esc(e.q)}</b><div class="row sm mut" style="gap:6px;margin-top:4px">${esc(e.org||'')}${e.result?`<span class="tag ${e.result==='합격'?'ok':e.result==='불합격'?'bad':''}">${esc(e.result)}</span>`:''}<span class="dim">${(e.a||'').length}자</span>${e.public?'<span class="tag ac">공개</span>':''}</div></summary><p class="sm" style="white-space:pre-wrap;margin-top:10px">${esc(e.a)}</p><div class="row"><button class="btn sm" data-cp="${e.id}">답변 복사</button><label class="switch sm"><input type="checkbox" data-ep="${e.id}" ${e.public?'checked':''}> 포폴 공개</label></div></details>`).join('')||'<p class="sm dim">지원 현황에 문항과 답변을 넣으면 여기 쌓여요.</p>';
  $$('[data-ep]').forEach(c=>c.onchange=()=>{S.essays.find(x=>x.id===c.dataset.ep).public=c.checked;St.save('essays');lib()});
  $$('[data-cp]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(S.essays.find(x=>x.id===b.dataset.cp).a);toast('복사했어요')}catch(e){toast('복사가 막혀 있어요')}})}
function simShow(q){const el=$('#eSim');if(!q||q.length<8){el.innerHTML='';return}const L=S.essays.map(e=>({e,s:sim(q,e.q)})).filter(x=>x.s>=.3).sort((a,b)=>b.s-a.s).slice(0,3);el.innerHTML=L.length?`<h4>비슷한 문항에 썼던 답변</h4>${L.map(({e})=>`<div class="erow" style="margin-top:6px"><span style="flex:1" class="sm">${esc(e.q)}</span><span class="tag ${e.result==='합격'?'ok':e.result==='불합격'?'bad':''}">${esc(e.org||'')} ${esc(e.result||'')}</span></div>`).join('')}`:''}
async function recommend(btn){
  const q=$('#eQ').value.trim();if(!q){toast('문항을 넣어주세요');return}
  const out=$('#eOut');
  const kw={'홍보/마케팅':/홍보|마케팅|브랜드|광고|캠페인/,'콘텐츠 제작':/콘텐츠|영상|SNS|크리에이|제작|기획한/,'기획':/기획|전략|문제|해결|아이디어/,'진행/스피치':/소통|발표|커뮤니케이션|설득/,'정책/사회참여':/사회|공공|정책|봉사/,'미디어/취재':/미디어|언론|취재/};
  const want=Object.keys(kw).filter(k=>kw[k].test(q));
  const score=c=>(c.fields||[]).filter(f=>want.includes(f)).length*2+(c.honors||[]).length+(c.featured?2:0)+((c.notes||[]).length?1:0)+(St.yearOf(c)>='2025'?1:0);
  const cand=S.careers.slice().sort((a,b)=>score(b)-score(a)).slice(0,8);
  if(!St.aiReady()&&!(await St.claudeSample())){out.innerHTML=`<div class="aibox" style="white-space:normal"><b>문항과 잘 맞는 경력</b>${cand.slice(0,4).map(c=>`<p class="sm" style="margin-top:6px">· ${esc(c.title)} <span class="mut">${(c.honors||[]).map(h=>h.label).join(', ')}</span></p>`).join('')}<p class="sm mut" style="margin-top:8px">AI를 연결하면 문단 구성과 첫 문장까지 제안해요.</p></div>`;return}
  await withAI(btn,async()=>{const ctx=cand.map((c,i)=>`${i+1}. ${c.title} (${St.fmtPeriod(c)}) / 성과: ${(c.honors||[]).map(h=>h.label).join(', ')} / 역할: ${c.role} / 기록: ${(c.notes||[]).map(n=>n.text).join('; ')}`).join('\n');
    const tw=S.works.filter(w=>+latest(w).views).sort((a,b)=>+latest(b).views-+latest(a).views).slice(0,5).map(w=>`${w.title}(${(w.formats||[]).join('/')}, 조회 ${latest(w).views}, 시도: ${w.tried||'-'})`).join('; ');
    const r=await St.ai(`지원처: ${$('#eOrg').value}\n문항: ${q}\n글자 수: ${$('#eLen').value||'제한 없음'}\n\n내 경력 후보:\n${ctx}\n대표 콘텐츠: ${tw||'없음'}\n\n이 문항에 쓸 소재와 방향을 제안해 주세요. JSON: {"intent":"문항이 진짜 묻는 것 한 줄","picks":[{"title":"경력명","why":"이 문항에 맞는 이유","point":"강조할 수치·행동"}](2~3개),"structure":["문단 구성 3~4단계"],"opening":"첫 문장 예시","avoid":"피할 점 한 줄"}`,{json:true});
    out.innerHTML=`<div class="aibox" style="white-space:normal"><p><b>문항 의도</b> ${esc(r.intent)}</p>${(r.picks||[]).map(p=>`<div style="margin-top:10px"><b>${esc(p.title)}</b><p class="sm" style="margin:2px 0">${esc(p.why)}</p><p class="sm" style="color:var(--ac2)">강조: ${esc(p.point)}</p></div>`).join('')}<h4 style="margin-top:12px">구성</h4><ol class="sm" style="padding-left:18px;margin:4px 0">${(r.structure||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="sm" style="margin-top:8px"><b>첫 문장</b> “${esc(r.opening)}”</p><p class="sm mut">피할 점: ${esc(r.avoid)}</p></div>`});
}

/* ================= 문서함 ================= */
const DK=St.DOC_KINDS;let DF='';
V.docs={async render(){
  const L=S.docs.filter(d=>!DF||d.kind===DF).sort((a,b)=>(b.date||'')<(a.date||'')?-1:1);
  const latestOf={};S.docs.slice().sort((a,b)=>(a.date||'')<(b.date||'')?-1:1).forEach(d=>latestOf[d.kind]=d.id);
  const rows=[];for(const d of L){const f=d.file?await St.getFile(d.file):null;const u=d.file?await St.fileURL(d.file):'';rows.push(`<tr><td><b>${esc(d.name)}</b>${latestOf[d.kind]===d.id?' <span class="tag ok">최신</span>':''}${d.public?' <span class="tag ac">공개</span>':''}${d.note?`<div class="sm mut">${esc(d.note)}</div>`:''}</td><td><span class="tag">${esc(d.kind)}</span></td><td class="nowrap">${esc(d.version||'')}</td><td class="nowrap">${fmtD(d.date)}</td><td class="nowrap">${u?`<a class="btn sm" href="${u}" target="_blank" rel="noopener">열기</a> <a class="btn sm" href="${u}" download="${esc(f?f.name:'file')}">받기</a>`:''} <button class="btn ghost sm" data-de="${d.id}">수정</button></td></tr>`)}
  main().innerHTML=`<div class="ph"><div><h1>문서함</h1><p>이력서와 포트폴리오를 버전별로 보관해요</p></div><button class="btn pri" id="dAdd">+ 문서 올리기</button></div>
  <div class="chips" id="dF" style="margin-bottom:14px">${['',...DK].map(k=>`<button class="chip ${DF===k?'on':''}" data-v="${k}">${k||'전체'}</button>`).join('')}</div>
  ${rows.length?`<div class="card" style="padding:6px 8px"><table class="stack"><thead><tr><th>문서</th><th>종류</th><th>버전</th><th>날짜</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`:'<div class="empty">이력서나 포트폴리오 PDF를 올려두세요.</div>'}`;
  $('#dF').onclick=e=>{const b=e.target.closest('.chip');if(b){DF=b.dataset.v;V.docs.render()}};
  const F=[{k:'name',label:'문서 이름',full:true,ph:'예: 2026 하반기 뷰티 마케팅 이력서'},{k:'kind',label:'종류',t:'select',opts:DK},{k:'version',label:'버전',ph:'v3'},{k:'date',label:'날짜',t:'date',def:today()},{k:'file',label:'파일',t:'file',full:true},{k:'note',label:'메모 (어디에 냈는지 등)',full:true},{k:'public',label:'포트폴리오에서 내려받을 수 있게 공개',t:'toggle'}];
  $('#dAdd').onclick=()=>crud('docs',F,'문서',{kind:DF||'이력서'});
  $$('[data-de]').forEach(b=>b.onclick=()=>crud('docs',F,'문서',S.docs.find(d=>d.id===b.dataset.de)));
}};
})();
