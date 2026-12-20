/* 화면: 오늘 · 경력 */
window.V=window.V||{};
(function(){
const St=Store,{S,esc,fmtN,fmtD,fmtPeriod,today,addDays,diffDays,latest}=St;
const {$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,FS,pick,withAI,TAG_C}=UI;
const main=()=>document.getElementById('main');

/* ================= 오늘 ================= */
V.today={async render(){
  const p=S.profile;const t=today();
  const photo=await St.photoURL();
  const all=St.totals(S.works);
  const evToday=S.events.filter(e=>!e.done&&e.date<=t).sort((a,b)=>a.date<b.date?-1:1);
  const week=addDays(t,7);
  const dl=[...S.events.filter(e=>e.final&&!e.done&&e.date>t&&e.date<=week).map(e=>({d:e.date,l:e.group||e.title,k:'일정',tag:e.tag})),
    ...S.apps.filter(a=>a.deadline&&a.deadline>=t&&a.deadline<=week&&!a.result).map(a=>({d:a.deadline,l:a.org+' 지원 마감',k:'지원',tag:'지원'})),
    ...S.certs.filter(c=>c.status!==St.L('취득')&&c.date&&c.date>=t&&c.date<=week).map(c=>({d:c.date,l:c.name+' 시험',k:'자격증',tag:St.L('자격증')})),
    ...S.certs.filter(c=>c.expiry&&c.expiry>=t&&c.expiry<=week).map(c=>({d:c.expiry,l:c.name+' 유효기간 만료',k:'자격증',tag:St.L('자격증')})),
    ...S.collabs.filter(c=>c.deadline&&c.deadline>=t&&c.deadline<=week&&c.status!==St.L('완료')).map(c=>({d:c.deadline,l:c.brand+' 협찬 마감',k:'협찬',tag:'협찬'}))].sort((a,b)=>a.d<b.d?-1:1);
  const need=S.works.filter(w=>w.uploadDate&&diffDays(t,w.uploadDate)>=3&&(!(w.metrics||[]).length||(diffDays(t,latest(w).date||w.uploadDate)>=14&&diffDays(t,w.uploadDate)<=90)));
  const aw=S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===St.L('수상'))).length;
  const ex=S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===St.L('우수활동자'))).length;
  const hr=new Date().getHours();const greet=hr<6?'늦은 밤이에요':hr<12?'좋은 아침이에요':hr<18?'좋은 오후예요':'오늘도 수고했어요';
  main().innerHTML=`
  <section class="hero">${photo?`<div class="ph-img" style="background-image:url('${photo}');background-position:center ${(S.settings.layout&&S.settings.layout.focus!=null)?S.settings.layout.focus:25}%"></div>`:''}
    <div class="in"><p class="mut">${greet} · ${t.replace(/-/g,'.')}</p><h1>${esc(p.name)}</h1>${p.tagline?`<p class="tl">${esc(p.tagline)}</p>`:'<p class="tl"><a href="#settings">관리자에서 카피 한 줄을 넣어보세요</a></p>'}</div></section>
  <div class="kpis sec">
    ${kpi(fmtN(all.views),'누적 조회수',`제작물 ${all.count}개`)}
    ${kpi(S.careers.length,'경력',`진행 중 ${S.careers.filter(St.isOngoing).length}개`)}
    ${kpi(aw+ex,'수상 · 선정',`수상 ${aw} · 우수활동자 ${ex}`)}
    ${kpi(S.collabs.filter(c=>c.status===St.L('완료')||c.status===St.L('업로드')).length,'브랜드 협업',`진행 중 ${S.collabs.filter(c=>![St.L('완료'),St.L('업로드')].includes(c.status)).length}건`)}
  </div>
  <div class="grid g2 sec">
    <div class="card"><div class="row between"><h3>오늘 할 일</h3><a class="btn sm" href="#calendar">캘린더</a></div>
      <div style="margin-top:12px">${evToday.length?evToday.map(e=>`<label class="erow" style="--c:${UI.tagC(e.tag)||'var(--ac)'}"><input type="checkbox" data-done="${e.id}"><span style="flex:1">${esc(e.title)}${e.group?` <span class="dim sm">· ${esc(e.group)}</span>`:''}</span>${e.date<t?`<span class="tag bad">${-diffDays(e.date,t)}일 지남</span>`:'<span class="tag ac">오늘</span>'}</label>`).join(''):'<p class="mut">오늘 할 일이 없어요.</p>'}</div></div>
    <div class="card"><h3>7일 안 마감</h3><div style="margin-top:12px">${dl.length?dl.map(x=>`<div class="erow" style="--c:${UI.tagC(x.tag)||'var(--ac)'}"><span class="tag">D-${diffDays(x.d,t)}</span><span style="flex:1">${esc(x.l)}</span><span class="sm dim nowrap">${fmtD(x.d)}</span></div>`).join(''):'<p class="mut">다가오는 마감이 없어요.</p>'}</div></div>
    <div class="card"><div class="row between"><h3>성과 입력이 필요한 영상</h3><a class="btn sm" href="#works">제작물</a></div>
      <div style="margin-top:12px">${need.length?need.slice(0,6).map(w=>`<div class="erow" data-work="${w.id}"><span style="flex:1">${esc(w.title)}</span><span class="sm dim">${(w.metrics||[]).length?'마지막 입력 '+fmtD(latest(w).date):'업로드 '+diffDays(t,w.uploadDate)+'일째'}</span></div>`).join(''):'<p class="mut">모두 입력되어 있어요.</p>'}</div></div>
    <div class="card"><h3>떠오른 아이디어</h3><p class="sm mut" style="margin:6px 0 10px">한 줄로 적으면 뷰티 랩 › 아이디어에 쌓여요.</p>
      <form class="quick" id="qIdea"><input id="qIdeaIn" placeholder="예: 겨울 각질 POV, 수분크림 3종 비교" aria-label="아이디어"><button class="btn pri sm">저장</button></form>
      <div style="margin-top:10px" class="stack">${S.ideas.slice(-3).reverse().map(i=>`<div class="sm"><span class="tag">${esc(i.status||St.L('아이디어'))}</span> ${esc(i.text)}</div>`).join('')}</div></div>
  </div>
  <div class="card sec"><div class="row between"><div><h3>주간 회고</h3><p class="sm mut">이번 주에 한 일, 성과 변화, 다음 주 우선순위를 정리해요.</p></div><button class="btn pri" id="weekly">이번 주 정리하기</button></div><div id="weeklyOut" style="margin-top:12px"></div></div>`;
  $$('[data-done]').forEach(c=>c.onchange=()=>{const e=S.events.find(x=>x.id===c.dataset.done);e.done=true;St.save('events');toast('완료 처리했어요');V.today.render()});
  $$('[data-work]').forEach(r=>r.onclick=()=>V.works.detail(r.dataset.work));
  $('#qIdea').onsubmit=e=>{e.preventDefault();const v=$('#qIdeaIn').value.trim();if(!v)return;S.ideas.push({id:St.uid(),text:v,formats:St.FORMATS.filter(f=>v.toUpperCase().includes(f)),status:St.L('아이디어'),date:t});St.save('ideas');toast('아이디어 저장');V.today.render()};
  $('#weekly').onclick=e=>weekly(e.target);
}};
function kpi(v,l,s){return `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="sm dim">${s}</div></div>`}
async function weekly(btn){
  const t=today(),from=addDays(t,-6),nx=addDays(t,7);
  const done=S.events.filter(e=>e.done&&e.date>=from&&e.date<=t),miss=S.events.filter(e=>!e.done&&e.date>=from&&e.date<=t),next=S.events.filter(e=>!e.done&&e.date>t&&e.date<=nx);
  const up=S.works.filter(w=>w.uploadDate>=from&&w.uploadDate<=t);
  const base=`이번 주(${fmtD(from)}~${fmtD(t)})\n· 완료한 일 ${done.length}개, 밀린 일 ${miss.length}개\n· 새로 올린 제작물 ${up.length}개${up.length?': '+up.map(w=>w.title+'('+fmtN(latest(w).views||0)+'회)').join(', '):''}\n· 다음 주 예정 ${next.length}개${next.length?': '+next.slice(0,6).map(e=>e.title).join(', '):''}`;
  const out=$('#weeklyOut');
  if(!St.aiReady()&&!(await St.claudeSample())){out.innerHTML=`<div class="aibox">${esc(base)}</div><p class="sm dim" style="margin-top:6px">AI를 연결하면 잘된 점, 아쉬운 점, 우선순위까지 정리해 줘요.</p>`;return}
  await withAI(btn,async()=>{const r=await St.ai(`아래 한 주 기록을 보고 주간 회고를 써주세요. 형식: "잘한 점" 2개, "아쉬운 점" 1~2개, "다음 주 우선순위" 3개. 각 항목 한 줄.\n\n${base}\n밀린 일: ${miss.map(e=>e.title).join(', ')||'없음'}`);out.innerHTML=`<div class="aibox">${esc(r)}</div>`});
}

/* ================= 경력 ================= */
const CF={sel:{},year:'',q:'',view:'timeline',edit:false};
/* 경력 필터 줄: 기본 4줄 + 직접 만든 줄. 이름·순서·보이기·항목 모두 고칠 수 있음 */
const BUILTIN={type:{list:'TYPES',label:'활동 유형',match:(c,v)=>c.type===v},honor:{list:'HONORS',label:'성과·선정',all:true,match:(c,v)=>(c.honors||[]).some(h=>h.kind===v)},field:{list:'FIELDS',label:'분야',match:(c,v)=>(c.fields||[]).includes(v)},scope:{list:'SCOPES',label:'소속',match:(c,v)=>c.scope===v}};
function fRows(){let r=S.settings.careerFilters;if(!Array.isArray(r)){r=Object.keys(BUILTIN).map(k=>({k,show:true}));S.settings.careerFilters=r}Object.keys(BUILTIN).forEach(k=>{if(!r.some(x=>x.k===k))r.push({k,show:true})});return r}
const rLabel=r=>r.label||(BUILTIN[r.k]||{}).label||'필터';
const rOpts=r=>BUILTIN[r.k]?St.LISTS[BUILTIN[r.k].list].arr:(r.opts=r.opts||[]);
const rMatch=(r,c,v)=>BUILTIN[r.k]?BUILTIN[r.k].match(c,v):((c.ctags||{})[r.k]||[]).includes(v);
function saveRows(){St.save('settings')}
function toolbar(years,edit=false){const R=fRows();
  const rowsH=R.filter(r=>edit||r.show!==false).map((r,ri)=>{const opts=rOpts(r);const sel=CF.sel[r.k]||[];
    if(!edit)return `<div class="row"><span class="lab">${esc(rLabel(r))}</span><div class="chips" data-f="${esc(r.k)}">${opts.map(x=>chip(x,sel.includes(x),cnt(c=>rMatch(r,c,x)))).join('')}</div></div>`;
    return `<div class="card" style="background:var(--s2);padding:12px;display:grid;gap:8px" data-row="${esc(r.k)}"><div class="row" style="flex-wrap:nowrap"><input data-rl value="${esc(rLabel(r))}" style="width:160px;padding:6px 10px;font-weight:800" aria-label="필터 줄 이름"><label class="row sm nowrap"><input type="checkbox" data-rs ${r.show!==false?'checked':''}> 보이기</label><span style="flex:1"></span><button class="btn ghost sm" data-ru ${ri?'':'disabled'} aria-label="위로">↑</button><button class="btn ghost sm" data-rd ${ri<R.length-1?'':'disabled'} aria-label="아래로">↓</button>${BUILTIN[r.k]?'':'<button class="btn ghost sm danger" data-rx>줄 삭제</button>'}</div>
      <div class="chips">${opts.map((x,i)=>`<span class="chip on" style="display:inline-flex;align-items:center;gap:4px;padding:2px 4px 2px 10px"><input data-on="${i}" value="${esc(x)}" style="width:${Math.max(4,x.length+2)}em;padding:2px 4px;border:0;background:transparent;font-size:13px" aria-label="항목 이름"><button class="btn ghost sm" data-ox="${i}" style="min-height:24px;padding:0 6px" aria-label="${esc(x)} 삭제">×</button></span>`).join('')}<input data-oa placeholder="+ 항목 추가" style="width:130px;padding:4px 10px;font-size:13px;border-radius:99px"></div></div>`}).join('');
  if(edit)return rowsH+`<div class="row"><button class="btn sm" id="fNew">+ 새 필터 줄 만들기</button><span class="sm mut">예: 활동 지역, 협업 형태, 담당 역할처럼 나만의 분류를 만들 수 있어요</span></div>`;
  return rowsH+
   `<div class="row"><span class="lab">보기</span><select id="cYear" style="width:auto"><option value="">전체 연도</option>${years.map(y=>`<option ${CF.year===y?'selected':''}>${y}</option>`).join('')}</select>
      <input id="cQ" placeholder="검색" value="${esc(CF.q)}" style="width:180px">${Object.values(CF.sel).some(a=>a.length)?'<button class="btn ghost sm" id="fClear">선택 해제</button>':''}
      <div class="chips" style="margin-left:auto" data-f="__view">${[['timeline','타임라인'],['cards','카드'],['trophy','트로피 진열장']].map(([k,l])=>`<button class="chip ${CF.view===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div>`}
function wireTb(tb=$('#cTb'),redraw=()=>V.careers.render()){const R=fRows();
  $$('[data-f]',tb).forEach(g=>g.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const f=g.dataset.f,v=b.dataset.v;if(f==='__view'){CF.view=v}else{const a=CF.sel[f]=CF.sel[f]||[];const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}redraw()});
  const cy=$('#cYear',tb);if(cy)cy.onchange=e=>{CF.year=e.target.value;list()};const cq=$('#cQ',tb);if(cq)cq.oninput=e=>{CF.q=e.target.value;list()};
  const fc=$('#fClear',tb);if(fc)fc.onclick=()=>{CF.sel={};redraw()};
  const fn=$('#fNew',tb);if(fn)fn.onclick=()=>{R.push({k:'c_'+St.uid(),label:'새 필터',opts:[],show:true});saveRows();redraw()};
  $$('[data-row]',tb).forEach(box=>{const k=box.dataset.row;const r=R.find(x=>x.k===k);const ri=R.indexOf(r);const B=BUILTIN[k];
    box.querySelector('[data-rl]').onchange=e=>{const v=e.target.value.trim();if(B&&(!v||v===B.label))delete r.label;else r.label=v||'필터';saveRows()};
    box.querySelector('[data-rs]').onchange=e=>{r.show=e.target.checked;saveRows()};
    const mv=d=>{[R[ri],R[ri+d]]=[R[ri+d],R[ri]];saveRows();redraw()};
    const u=box.querySelector('[data-ru]');if(u)u.onclick=()=>mv(-1);const dn=box.querySelector('[data-rd]');if(dn)dn.onclick=()=>mv(1);
    const rx=box.querySelector('[data-rx]');if(rx)rx.onclick=async()=>{if(!(await ask(`'${rLabel(r)}' 필터 줄을 지울까요? 경력에 붙인 이 분류도 함께 지워져요.`,'삭제',true)))return;R.splice(ri,1);S.careers.forEach(c=>{if(c.ctags)delete c.ctags[k]});St.save('careers');saveRows();redraw()};
    $$('[data-on]',box).forEach(inp=>inp.onchange=()=>{const opts=rOpts(r);const old=opts[+inp.dataset.on];const nv=inp.value.trim();if(!nv||nv===old){inp.value=old;return}
      if(B){if(!St.renameItem(B.list,old,nv)){toast('같은 이름이 이미 있어요');inp.value=old;return}}else{if(opts.includes(nv)){toast('같은 이름이 이미 있어요');inp.value=old;return}opts[+inp.dataset.on]=nv;S.careers.forEach(c=>{const a=(c.ctags||{})[k];if(a)c.ctags[k]=a.map(x=>x===old?nv:x)});St.save('careers');saveRows()}
      if(CF.sel[k])CF.sel[k]=CF.sel[k].map(x=>x===old?nv:x);toast(`'${old}' → '${nv}'`);redraw()});
    $$('[data-ox]',box).forEach(bt=>bt.onclick=async()=>{const opts=rOpts(r);const v=opts[+bt.dataset.ox];
      if(B&&(({HONORS:['수상','우수활동자','발탁·임명']})[B.list]||[]).map(St.L).includes(v)){toast('기능에 쓰이는 항목이라 지울 수 없어요. 이름은 바꿀 수 있어요');return}
      const n=cnt(c=>rMatch(r,c,v));if(n&&!(await ask(`'${v}' 항목이 경력 ${n}개에 붙어 있어요. 지우면 그 경력들에서도 빠져요.`,'삭제',true)))return;
      if(B)St.removeItem(B.list,v,n?'':undefined);else{opts.splice(+bt.dataset.ox,1);S.careers.forEach(c=>{const a=(c.ctags||{})[k];if(a)c.ctags[k]=a.filter(x=>x!==v)});St.save('careers');saveRows()}
      if(CF.sel[k])CF.sel[k]=CF.sel[k].filter(x=>x!==v);redraw()});
    const oa=box.querySelector('[data-oa]');oa.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const v=oa.value.trim();if(!v)return;oa.value='';if(B){if(!St.addItem(B.list,v)){toast('이미 있는 이름이에요');return}}else{const opts=rOpts(r);if(opts.includes(v)){toast('이미 있는 이름이에요');return}opts.push(v);saveRows()}redraw()};
    oa.onblur=()=>{if(oa.value.trim())oa.onkeydown({key:'Enter',preventDefault(){}})};
  });
}
V.careers={render(){
  {const mo=$('#modal');const open=mo&&!mo.hidden;const n0=S.careers.length;S.careers=S.careers.filter(c=>!(c._draft&&!(c.title||'').trim()&&!open));if(S.careers.length!==n0)St.save('careers')}/* 이름 없이 남은 새 활동 정리 */
  const years=[...new Set(S.careers.map(St.yearOf).filter(Boolean))].sort().reverse();
  main().innerHTML=`
  <div class="ph"><div><h1>경력</h1><p>총 ${S.careers.length}개 · 한 줄로 적으면 기간과 분류를 알아서 채워요</p></div>
    <div class="row"><button class="btn" id="cPpt">PPT로 뽑기</button><button class="btn" id="cArr">${CF.arr?'✓ 정리 끝내기':'↕ 순서 · 삭제'}</button><button class="btn" id="cBulk">여러 개 한 번에</button><button class="btn" id="cCert">상장·수료증으로 추가</button><button class="btn pri" id="cAdd">+ 경력 추가</button></div></div>
  <form class="quick" id="cQuick" style="margin-bottom:18px"><input id="cQuickIn" placeholder="예: 2026.7~9 토스 멈블 앰버서더, 릴스 10만뷰 우수활동자" aria-label="한 줄 경력 입력"><button class="btn pri sm">분류하기</button></form>
  <div class="toolbar" id="cTb">${toolbar(years)}</div>
  <div id="cList"></div>`;
  wireTb();
  $('#cAdd').onclick=()=>{const nc={id:St.uid(),title:'',org:'',type:St.TYPES.find(t=>/공모전/.test(t))||St.TYPES[0],scope:St.SCOPES[0],fields:[],honors:[],files:[],notes:[],pf:null,public:true,_draft:true};S.careers.push(nc);detail(nc.id)};
  $('#cPpt').onclick=()=>PPT.open();$('#cArr').onclick=()=>{CF.arr=!CF.arr;CF.pick=new Set();V.careers.render()};$('#cBulk').onclick=bulk;$('#cCert').onclick=cert;
  $('#cQuick').onsubmit=e=>{e.preventDefault();quick($('#cQuickIn').value,e.submitter||$('#cQuick button'))};
  list();
},detail,edit};
/* 활동 하나의 분류 태그를 바로 바꾸기 */
function tagEdit(id,after){const c=S.careers.find(x=>x.id===id);if(!c)return;
  const draw=()=>{const rows=fRows().map(r=>{const opts=rOpts(r);const single=r.k==='type'||r.k==='scope';
      const on=v=>r.k==='honor'?(c.honors||[]).some(h=>h.kind===v):rMatch(r,c,v);
      return `<div style="display:grid;gap:6px"><span class="sm mut">${esc(rLabel(r))}${single?' <span class="dim">· 하나만</span>':''}</span><div class="chips" data-tr="${esc(r.k)}">${opts.map(v=>`<button type="button" class="chip ${on(v)?'on':''}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}<input data-tadd placeholder="+ 새 항목" style="width:110px;padding:4px 10px;font-size:13px;border-radius:99px"></div></div>`}).join('');
    const per=c.start?(fmtD(c.start)+(c.end?' ~ '+(c.end==='now'?'현재':fmtD(c.end)):'')):'';
    const html=head('빠른 수정','이름 · 기간 · 분류를 바로 고쳐요')+`<div class="form" style="margin-bottom:18px"><label class="f full">활동 이름<input id="qeT" value="${esc(c.title)}"></label><label class="f">기관 · 브랜드<input id="qeO" value="${esc(c.org||'')}"></label><label class="f">활동 기간<input id="qeP" value="${esc(per)}" placeholder="2026.07 ~ 2026.09"></label></div><div class="stack" style="gap:16px">${rows}</div><div class="mfoot"><button class="btn ghost danger" id="tgDel" type="button">삭제</button><div class="row"><span class="sm mut">누르는 즉시 저장돼요</span><button class="btn pri" id="tgDone">완료</button></div></div>`;
    if(!$('#modal').hidden&&$('#tgDone'))$('#mbody').innerHTML=html;else openModal(html,{close:after});
    $$('[data-tr]').forEach(g=>{const k=g.dataset.tr;const r=fRows().find(x=>x.k===k);
      g.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v;
        if(k==='type'||k==='scope')c[k]=c[k]===v?c[k]:v;
        else if(k==='field'){c.fields=c.fields||[];const i=c.fields.indexOf(v);i<0?c.fields.push(v):c.fields.splice(i,1)}
        else if(k==='honor'){c.honors=c.honors||[];if(c.honors.some(h=>h.kind===v))c.honors=c.honors.filter(h=>h.kind!==v);else c.honors.push({kind:v,label:v})}
        else{c.ctags=c.ctags||{};const a=c.ctags[k]=c.ctags[k]||[];const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
        St.save('careers');draw()};
      const add=g.querySelector('[data-tadd]');add.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const v=add.value.trim();if(!v)return;add.value='';
        if(BUILTIN[k])St.addItem(BUILTIN[k].list,v);else if(!rOpts(r).includes(v)){rOpts(r).push(v);saveRows()}
        const b=document.createElement('button');b.className='chip';b.dataset.v=v;g.insertBefore(b,add);b.click()}});
    $('#qeT').onchange=e=>{const v=e.target.value.trim();if(!v){e.target.value=c.title;toast('이름을 비울 수는 없어요');return}c.title=v;if(c.pf&&c.pf.auto)c.pf=null;St.save('careers');toast('이름을 바꿨어요')};
    $('#qeO').onchange=e=>{c.org=e.target.value.trim();St.save('careers')};
    $('#qeP').onchange=e=>{const t=e.target.value;const p=St.parsePeriod(t.replace(/진행\s*중/,'현재'));c.start=p.start;c.end=/현재/.test(t)?'now':p.end;St.save('careers');toast('기간을 바꿨어요')};
    $('#tgDone').onclick=()=>closeModal();
    $('#tgDel').onclick=async()=>{if(!(await ask(`'${c.title}' 경력을 삭제할까요?`,'삭제',true)))return;delCareers([c.id]);closeModal();V.careers.render()}};
  draw()}
function chip(x,on,n){return `<button class="chip ${on?'on':''}" data-v="${esc(x)}">${esc(x)}${n!=null?` <span class="dim">${n}</span>`:''}</button>`}
function cnt(fn){return S.careers.filter(fn).length}
function filtered(){const q=CF.q.toLowerCase();const R=fRows();const r=S.careers.filter(c=>R.every(r=>{const sel=(CF.sel[r.k]||[]).filter(v=>rOpts(r).includes(v));if(!sel.length)return true;return (BUILTIN[r.k]&&BUILTIN[r.k].all)?sel.every(v=>rMatch(r,c,v)):sel.some(v=>rMatch(r,c,v))})&&(!CF.year||St.yearOf(c)===CF.year||(c.end&&c.end!=='now'?c.end.slice(0,4)>=CF.year&&St.yearOf(c)<=CF.year:c.end==='now'&&St.yearOf(c)<=CF.year))&&(!q||(c.title+c.role+c.org+(c.notes||[]).map(n=>n.text).join(' ')).toLowerCase().includes(q)));return St.careerOrder(r)}
function honorTags(c){return Object.values(c.ctags||{}).flat().map(x=>`<span class="tag">#${esc(x)}</span>`).join(' ')+' '+(c.honors||[]).map(h=>`<span class="tag ${h.kind===St.L('수상')?'ac':h.kind===St.L('우수활동자')?'ok':h.kind===St.L('기록 달성')?'info':'warn'}">${esc(h.label)}</span>`).join(' ')}
function list(){
  const L=filtered(),el=$('#cList');
  if(!L.length){el.innerHTML='<div class="empty">조건에 맞는 경력이 없어요.</div>';return}
  if(CF.arr){arrange(L,el);return}
  if(CF.view==='trophy'){
    const items=[];for(const c of L)for(const h of (c.honors||[]))if(!(CF.sel.honor||[]).length||CF.sel.honor.includes(h.kind))items.push({c,h});
    el.innerHTML=items.length?`<div class="grid g3">${items.map(({c,h})=>`<div class="trophy card click" data-c="${c.id}"><div class="k">${esc(h.kind)} · ${fmtD(c.start).slice(0,7)}</div><div class="g">${esc(h.label)}</div><div class="sm mut">${esc(c.title)}</div></div>`).join('')}</div>`:'<div class="empty">선정·수상 기록이 없어요.</div>';
  }else if(CF.view==='cards'){
    el.innerHTML=`<div class="grid g3">${L.map(c=>`<div class="card click" data-c="${c.id}"><div class="row between"><span class="tag">${esc(c.type)}</span><span class="sm dim nowrap">${fmtPeriod(c)}</span></div><h3 style="margin:10px 0 6px">${esc(c.title)}</h3><p class="sm mut">${esc((c.pf&&c.pf.headline)||c.role||'').slice(0,90)}</p><div class="row" style="gap:4px">${honorTags(c)}${St.isOngoing(c)?'<span class="tag ok">진행 중</span>':''}</div></div>`).join('')}</div>`;
  }else{
    const by={};for(const c of L){const y=St.yearOf(c)||'날짜 없음';(by[y]=by[y]||[]).push(c)}
    el.innerHTML=Object.keys(by).sort().reverse().map(y=>`<div class="tl-year"><h3>${y}</h3><div>${by[y].map(c=>`<div class="citem" data-c="${c.id}"><div class="row between"><span class="t">${esc(c.title)}</span><span class="sm dim nowrap">${fmtPeriod(c)}</span></div><div class="row" style="gap:4px"><span class="tag">${esc(c.type)}</span><span class="tag">${esc(c.scope||'')}</span>${(c.fields||[]).map(x=>`<span class="tag" style="background:transparent;border:1px solid var(--line)">${esc(x)}</span>`).join('')}${honorTags(c)}${St.isOngoing(c)?'<span class="tag ok">진행 중</span>':''}${c.public===false?'<span class="tag">비공개</span>':''}${(c.notes||[]).length?`<span class="tag">기록 ${c.notes.length}</span>`:''}</div></div>`).join('')}</div></div>`).join('');
  }
  $$('.citem,.card.click[data-c]',el).forEach(x=>{if(x.querySelector('[data-tg]'))return;const b=document.createElement('button');b.type='button';b.className='btn ghost sm';b.dataset.tg=x.dataset.c;b.textContent='✎ 수정';b.title='이름 · 기간 · 분류 바로 고치기';b.style.cssText='min-height:28px;padding:0 10px';(x.querySelector('.row[style*="gap:4px"]')||x).appendChild(b)});
  $$('[data-tg]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();tagEdit(b.dataset.tg,()=>{list();})});
  $$('[data-c]',el).forEach(x=>x.onclick=()=>detail(x.dataset.c));
}

/* 체크해서 여러 개 한 번에 연결 */
function multiLink(title,items,done){const sel=new Set(items.filter(x=>x.on).map(x=>x.id));
  openModal(head(title,'체크한 것만 이 활동에 연결돼요')+`<input id="mlQ" placeholder="검색" style="margin-bottom:10px"><div class="row" style="gap:6px;margin-bottom:8px"><button class="btn sm ghost" id="mlAll">보이는 것 전체 선택</button><span class="sm mut" id="mlN"></span></div><div id="mlL" style="max-height:52vh;overflow:auto;display:grid;gap:2px"></div><div class="mfoot"><button class="btn" data-close>취소</button><button class="btn pri" id="mlOk">연결하기</button></div>`);
  const vis=()=>{const q=$('#mlQ').value.toLowerCase();return items.filter(x=>!q||(x.l+x.s).toLowerCase().includes(q))};
  const cnt=()=>$('#mlN').textContent=sel.size+'개 선택';
  const draw=()=>{$('#mlL').innerHTML=vis().map(x=>`<label class="row" style="gap:10px;padding:8px 6px;border-bottom:1px solid var(--line);flex-wrap:nowrap"><input type="checkbox" data-ml="${x.id}" ${sel.has(x.id)?'checked':''} style="width:18px;height:18px;flex:none"><span style="min-width:0"><b>${esc(x.l)}</b><span class="sm mut"> · ${esc(x.s)}${x.other?' · 다른 활동에 연결됨':''}</span></span></label>`).join('')||'<p class="sm mut">없어요</p>';
    $$('[data-ml]').forEach(c=>c.onchange=()=>{c.checked?sel.add(c.dataset.ml):sel.delete(c.dataset.ml);cnt()});cnt()};
  $('#mlQ').oninput=draw;$('#mlAll').onclick=()=>{vis().forEach(x=>sel.add(x.id));draw()};$('#mlOk').onclick=()=>{closeModal();done(sel);toast('연결했어요')};draw()}

/* 순서 바꾸기 · 삭제 모드 */
function delCareers(ids){const set=new Set(ids);S.careers.splice(0,S.careers.length,...S.careers.filter(x=>!set.has(x.id)));S.works.forEach(w=>{if(set.has(w.careerId))w.careerId=''});St.save('careers');St.save('works')}
function arrange(L,el){
  CF.pick=CF.pick||new Set();
  const by={};for(const c of L){const y=St.yearOf(c)||'날짜 없음';(by[y]=by[y]||[]).push(c)}
  const ys=Object.keys(by).sort().reverse();
  el.innerHTML=`<div class="card" style="display:grid;gap:12px">
    <div class="row between"><p class="sm mut">↑↓로 같은 해 안의 순서를 바꿔요. 포트폴리오에도 이 순서로 나와요.</p>
      <div class="row"><button class="btn sm" id="arSort">날짜순으로 정렬</button><button class="btn sm danger" id="arDel" ${CF.pick.size?'':'disabled'}>선택한 ${CF.pick.size}개 삭제</button></div></div>
    ${ys.map(y=>`<div><h3 style="margin:6px 0">${y}</h3>${by[y].map((c,i)=>`<div class="row" style="flex-wrap:nowrap;gap:8px;padding:8px 6px;border-top:1px solid var(--line)">
      <input type="checkbox" data-pk="${c.id}" ${CF.pick.has(c.id)?'checked':''} aria-label="선택" style="width:18px;height:18px;flex:none">
      <span style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.title)}</b><span class="sm dim">${fmtPeriod(c)}</span></span>
      <button class="btn ghost sm" data-up="${c.id}" ${i?'':'disabled'} aria-label="위로">↑</button>
      <button class="btn ghost sm" data-dn="${c.id}" ${i<by[y].length-1?'':'disabled'} aria-label="아래로">↓</button>
      <button class="btn ghost sm danger" data-rm="${c.id}" aria-label="삭제">삭제</button></div>`).join('')}</div>`).join('')}</div>`;
  const grp=id=>{const c=S.careers.find(x=>x.id===id);const y=St.yearOf(c)||'날짜 없음';return by[y]};
  const swap=(id,d)=>{if(!S.settings.careerManual){S.careers.splice(0,S.careers.length,...St.careerOrder(S.careers));S.settings.careerManual=true;St.save('settings')}const g=grp(id);const i=g.findIndex(x=>x.id===id);const o=g[i+d];if(!o)return;
    const a=S.careers.findIndex(x=>x.id===id),b=S.careers.findIndex(x=>x.id===o.id);[S.careers[a],S.careers[b]]=[S.careers[b],S.careers[a]];St.save('careers');list()};
  $$('[data-up]',el).forEach(b=>b.onclick=()=>swap(b.dataset.up,-1));
  $$('[data-dn]',el).forEach(b=>b.onclick=()=>swap(b.dataset.dn,1));
  $$('[data-pk]',el).forEach(b=>b.onchange=()=>{b.checked?CF.pick.add(b.dataset.pk):CF.pick.delete(b.dataset.pk);const d=$('#arDel');d.disabled=!CF.pick.size;d.textContent=`선택한 ${CF.pick.size}개 삭제`});
  $$('[data-rm]',el).forEach(b=>b.onclick=async()=>{const c=S.careers.find(x=>x.id===b.dataset.rm);if(!(await ask(`'${c.title}' 경력을 삭제할까요?`,'삭제',true)))return;delCareers([c.id]);CF.pick.delete(c.id);toast('삭제했어요');V.careers.render()});
  $('#arDel').onclick=async()=>{if(!(await ask(`선택한 경력 ${CF.pick.size}개를 삭제할까요? 되돌릴 수 없어요.`,'삭제',true)))return;delCareers([...CF.pick]);toast(CF.pick.size+'개 삭제했어요');CF.pick=new Set();V.careers.render()};
  $('#arSort').onclick=async()=>{if(!(await ask('모든 경력을 시작 날짜 최신순으로 다시 정렬할까요? 직접 바꾼 순서는 사라져요.','정렬')))return;S.careers.sort((a,b)=>(b.start||'').localeCompare(a.start||''));S.settings.careerManual=false;St.save('settings');St.save('careers');list()};
}

/* 한 줄 입력 → 분류 */
async function quick(text,btn){
  text=(text||'').trim();if(!text)return;
  let d=ruleParse(text);
  if(St.aiReady()){await withAI(btn,async()=>{d=Object.assign(d,await aiParse(text))})}
  edit(d,true);
}
function ruleParse(text){const p=St.parsePeriod(text);const cl=St.classify(text);const title=p.rest.split(/,|·|\//)[0].replace(/^[\s\-–~]+/,'').trim()||text;return {title,start:p.start,end:p.end,type:cl.type,scope:cl.scope,fields:cl.fields,honors:cl.honors,role:p.rest.split(/,/).slice(1).join(',').trim()}}
async function aiParse(text){
  const r=await St.ai(`다음 경력 메모를 구조화해 주세요. 메모: """${text}"""
JSON 형식: {"title":"활동명(기관명 포함, 깔끔하게)","org":"기관/브랜드","start":"YYYY 또는 YYYY-MM 또는 YYYY-MM-DD","end":"같은 형식, 진행 중이면 now, 하루짜리면 빈 문자열","type":"${St.TYPES.join('|')} 중 하나","scope":"교내|교외|개인","fields":[${St.FIELDS.map(x=>'"'+x+'"').join(',')} 중 해당하는 것],"honors":[{"kind":"${St.HONORS.join('|')}","label":"짧은 표현"}],"role":"주요 역할과 성과를 한 문장으로"}`,{json:true});
  return {title:r.title,org:r.org||'',start:r.start||'',end:r.end||'',type:St.TYPES.includes(r.type)?r.type:'기타',scope:r.scope||'교외',fields:(r.fields||[]).filter(f=>St.FIELDS.includes(f)),honors:(r.honors||[]).filter(h=>St.HONORS.includes(h.kind)),role:r.role||''};
}

/* 수상·선정 편집기 */
let HON=[];
function honorEditor(){return `<div class="f full" style="display:grid;gap:8px;font-size:13px;color:var(--mut)"><span>성과 · 선정</span><div id="honEd" class="stack" style="gap:6px"></div><button type="button" class="btn sm" id="honAdd" style="justify-self:start">+ 성과 추가</button></div>`}
function drawHon(){const el=$('#honEd');if(!el)return;el.innerHTML=HON.map((h,i)=>`<div class="row" style="flex-wrap:nowrap"><select data-hk="${i}" style="width:150px">${St.HONORS.map(k=>`<option ${k===h.kind?'selected':''}>${k}</option>`).join('')}</select><input data-hl="${i}" value="${esc(h.label)}" placeholder="예: 대상, 우수활동자, 10만 뷰"><button type="button" class="btn ghost sm" data-hx="${i}" aria-label="삭제">×</button></div>`).join('')||'<p class="sm dim">없음</p>';
  $$('[data-hk]',el).forEach(s=>s.onchange=()=>HON[+s.dataset.hk].kind=s.value);$$('[data-hl]',el).forEach(s=>s.oninput=()=>HON[+s.dataset.hl].label=s.value);$$('[data-hx]',el).forEach(b=>b.onclick=()=>{HON.splice(+b.dataset.hx,1);drawHon()})}
const CFIELDS=()=>[
  {k:'title',label:'활동명',full:true,ph:"예: 현대약품 '랩클' 서포터즈 2기"},
  {k:'org',label:'기관 · 브랜드',ph:'예: 현대약품'},
  {k:'period',label:'활동 기간',help:'2026.07 ~ 2026.09 / 2025 ~ 현재',ph:'2026.07 ~ 2026.09'},
  {k:'type',label:'활동 유형',t:'select',opts:St.TYPES},
  {k:'scope',label:'소속',t:'select',opts:St.SCOPES},
  {k:'fields',label:'분야',t:'multi',opts:St.FIELDS,full:true},
  {k:'hon',t:'html',full:true,html:honorEditor()},
  ...fRows().filter(r=>!BUILTIN[r.k]).map(r=>({k:'ct_'+r.k,label:rLabel(r),t:'multi',opts:rOpts(r),add:true,full:true})),
  {k:'role',label:'주요 역할 · 성과',t:'textarea',full:true,ph:'무엇을 했고 어떤 결과를 냈는지'},
  {k:'files',label:'증빙 · 결과물 (상장, 수료증, 사진)',t:'files',full:true},
  {k:'public',label:'포트폴리오에 공개',t:'toggle',def:true},
  {k:'featured',label:'대표 경력으로 강조',t:'toggle'}
];
/* 경력 기본 정보 칸 값 (추가 창 · 상세 창 공통) */
function cVals(c){const ctv={};fRows().filter(r=>!BUILTIN[r.k]).forEach(r=>ctv['ct_'+r.k]=((c.ctags||{})[r.k]||[]).slice());return Object.assign({public:true},c,ctv,{period:c.start?(fmtD(c.start)+(c.end?' ~ '+(c.end==='now'?'현재':fmtD(c.end)):'')):''})}
/* '주요 역할 · 성과'는 이력 정리 칸과 겹쳐서 숨김 (내용은 그대로 보관) */
const hideRole=()=>{const r=$('#ff_role');if(r){const l=r.closest('label,.f');if(l)l.hidden=true}const fd=document.querySelector('#mbody [data-drop="files"]');if(fd){const l=fd.closest('.f');if(l)l.hidden=true}};/* 역할 · 증빙 칸은 숨김 (내용 보관) */
function edit(c,isNew){
  const ex=c.id?S.careers.find(x=>x.id===c.id):null;
  if(ex){detail(ex.id);return}/* 고치기는 상세 창 안에서 한 번에 */
  const v=cVals(c);
  HON=(c.honors||[]).map(h=>({...h}));
  openModal(head(ex?'경력 수정':'경력 추가',isNew?'자동으로 채운 내용이에요. 확인하고 저장하세요.':'')+form(CFIELDS(),v)+`<div class="mfoot"><span>${!ex&&St.aiReady()?'<button class="btn ghost sm" id="cAi">AI로 다시 분류</button>':''}</span><div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="cSave">저장</button></div></div>`);
  drawHon();wireForm();hideRole();$('#honAdd').onclick=()=>{HON.push({kind:St.L('수상'),label:''});drawHon()};
  const aiB=$('#cAi');if(aiB)aiB.onclick=()=>withAI(aiB,async()=>{const t=$('#ff_title').value+' '+$('#ff_period').value+' '+$('#ff_role').value;const d=await aiParse(t);closeModal();edit(Object.assign({},collectC(),d),true)});
  $('#cSave').onclick=()=>{const d=collectC();if(!d.title){toast('활동명을 적어주세요');return}
    const nc=Object.assign({id:St.uid(),notes:[],pf:null},d);S.careers.push(nc);St.save('careers');toast('저장했어요 — 이어서 이력 정리를 채워요');if(location.hash==='#careers')V.careers.render();detail(nc.id)};
}
function collectC(){const d=collect(CFIELDS());d.ctags={};fRows().filter(r=>!BUILTIN[r.k]).forEach(r=>{const a=d['ct_'+r.k]||[];a.forEach(x=>{if(!rOpts(r).includes(x)){rOpts(r).push(x);saveRows()}});d.ctags[r.k]=a;delete d['ct_'+r.k]});const p=St.parsePeriod(d.period.replace(/현재|진행중|진행 중/,'현재'));d.start=p.start;d.end=/현재/.test(d.period)?'now':p.end;delete d.period;d.honors=HON.filter(h=>h.label.trim());return d}

/* ---------- 포트폴리오 케이스: 공모전과 대외활동은 양식이 달라요 ---------- */
const isContest=c=>/공모전/.test(c.type||'')||/공모전/.test(c.title||'');
/* 팀으로 했는지 혼자 했는지에 따라 칸이 달라요 */
const modeOf=c=>(c.cs&&c.cs.mode)||'team';
function caseFields(c,mode){mode=mode||modeOf(c);const team=mode==='team';
  if(mode==='account')return [
    ['theme','무엇 (계정 소개)','예: 대학생 눈높이로 올리브영 신상을 써 보는 뷰티 계정 "이현저현"'],
    ['background','왜 시작했나','계정을 만든 이유, 어떤 사람에게 무엇을 주고 싶었는지'],
    ['process','어떻게 만드나','콘티 → 촬영 → 편집 → 업로드 → 인사이트 확인처럼 직접 하는 과정'],
    ['result','무엇을 얻었나 (숫자 + 해석)','예: 협찬 52건, 제안 100건 이상, 브랜드가 내 영상을 광고 소재로 골라 집행해 32만 회'],
    ['lesson','다음 계획','예: 맞팔 없이 오리지널 콘텐츠로 키우는 새 계정'],
    ['link','계정 링크','https://instagram.com/…']];
  if(isContest(c))return [
    ['host','주최 · 주관','예: 아모레퍼시픽'],['theme','공모 주제 · 과제','예: 일리윤 소셜 마케팅 혁신 아이디어'],
    ...(team?[['team','팀 구성','예: 3인 팀 (기획 · 디자인 · 데이터)'],['myrole','내 역할 · 맡은 부분','예: 팀장 · 전략 기획 · 발표']]:[]),
    ['insight','문제 정의 · 인사이트','타깃이 무엇을 불편해하는지, 어디서 기회를 봤는지'],['idea','핵심 제안 (아이디어)','한 줄로 요약한 제안 + 실행 방법'],
    ['process',team?'팀 진행 과정':'준비 과정','리서치 → 컨셉 → 제안서 → 발표 순서로 핵심만'],['result','결과 · 심사평','수상 결과, 심사위원 피드백, 숫자'],
    ['lesson','얻은 것 · 배운 점','이 공모전으로 얻은 역량, 다시 한다면 바꿀 점'],['link','제안서 · 발표 자료 링크','https://']];
  return [
    ['background','배경 · 맡은 미션','이 활동이 무엇이고, 내가 해결해야 했던 과제'],
    ...(team?[['team','팀 구성','예: 서포터즈 20명 중 콘텐츠팀 4명'],['myrole','내 역할 · 맡은 부분','예: 콘텐츠 팀장 · 월간 기획 회의 주도'],['collab','팀에서 어떻게 일했나','회의 방식, 역할 나눔, 갈등을 푼 방법']]:[['myrole','혼자 맡은 범위','예: 기획 · 촬영 · 편집 · 업로드 · 성과 분석 전부']]),
    ['process','한 일 (단계별)','기획 → 제작 → 운영 → 회고 순서로 핵심만'],
    ['result','성과 (숫자 + 해석)','연결된 제작물 숫자는 자동으로 합쳐져요. 여기엔 의미를 적어 주세요'],
    ['lesson','얻은 것 · 배운 점','이 활동으로 얻은 역량과 다음에 할 것'],['link','결과물 링크','https://']]}
function caseCard(c,mode){const x=c.cs||{};mode=mode||modeOf(c);const F=caseFields(c,mode);const pinned=(S.settings.pfCases||[]).includes('c:'+c.id);
  const ws=S.works.filter(w=>w.careerId===c.id);const tv=ws.reduce((a,w)=>a+(+latest(w).views||0),0);
  return `<div class="card" id="csBox" data-cid="${c.id}" style="background:var(--s2);margin:12px 0"><button class="btn sm" id="csAi" hidden>AI로 초안 쓰기</button>
    <div class="row" style="margin-top:10px;gap:14px"><span class="sm mut">양식</span><span class="chips" id="csMode"><button type="button" class="chip ${mode==='team'?'on':''}" data-m="team">팀으로 했어요</button><button type="button" class="chip ${mode==='solo'?'on':''}" data-m="solo">혼자 했어요</button><button type="button" class="chip ${mode==='account'?'on':''}" data-m="account">내 계정 · 채널</button></span><label class="f" style="min-width:230px" hidden>포트폴리오 프로젝트<select id="csTier">${(()=>{const pp=St.pfProj('c:'+c.id);const v=pp?String(pp.size):'0';return [['3','큰 카드 (가장 중요)'],['2','중간 카드'],['1','작은 카드'],['0','넣지 않음 (전체 보기에만)']].map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('')})()}</select></label></div>
    <div class="row" style="margin-top:10px;gap:8px" hidden><button type="button" class="btn sm" id="csPick">대표로 보일 제작물 고르기 ${(x.picks||[]).length?`(${x.picks.length}개 골랐어요)`:'(안 고르면 조회수 순)'}</button><span class="sm dim">순서는 관리 → 설정 → 포트폴리오 프로젝트에서 바꿔요</span></div>
    ${(()=>{const LONG=['insight','idea','process','result','lesson','background','collab'];const fld=([k,l,ph])=>`<label class="f ${LONG.includes(k)?'full':''}" ${k==='host'&&!x.host?'hidden':''}><span>${l}</span>${LONG.includes(k)?`<textarea id="cs_${k}" rows="2" placeholder="${esc(ph)}">${esc(x[k]||'')}</textarea>`:`<input id="cs_${k}" value="${esc(x[k]||'')}" placeholder="${esc(ph)}">`}</label>`;
      const G=[['개요','포폴 상세 창 맨 위 한 줄에 나가요',F.filter(([k])=>!LONG.includes(k)&&k!=='link')],['내용','"1. 제목 | 부제"로 쓰면 포폴에서 박스로 묶여요 · 숫자는 자동으로 강조돼요',F.filter(([k])=>['background','insight','idea','process','collab'].includes(k))],['결과','숫자는 비교 기준과 함께',F.filter(([k])=>['result','lesson'].includes(k))]];
      return G.filter(g=>g[2].length).map(([t,sub,L])=>`<section class="csg"><h3>${t} <small>${sub}</small></h3><div class="form">${L.map(fld).join('')}</div></section>`).join('')+`<section class="csg"><div class="form">${F.filter(([k])=>k==='link').map(fld).join('')}`})()}
      <div class="f full"><span>직접 만든 칸 <small class="dim">예: 프로젝트 1 · 컴포트잇츠 역기획 — 포폴에서 '한 일' 앞에 칸 하나로 나와요</small></span><div id="cxL" class="stack" style="gap:10px;margin:6px 0"></div><button type="button" class="btn sm" id="cxAdd" style="align-self:flex-start">+ 칸 추가</button></div>
      <div class="f full"><span>기여도 (항목별)</span><div id="ctbL" class="stack" style="gap:6px;margin:6px 0"></div>
        <div class="row" style="gap:6px"><input id="ctbN" list="ctbList" placeholder="항목 이름 (예: 기획, 편집, 제작)" style="flex:1 1 180px"><datalist id="ctbList">${[...new Set(S.careers.flatMap(y=>((y.cs&&y.cs.contribs)||[]).map(z=>z.k)).concat(['기획','편집','촬영','디자인','제작','발표','리서치']))].map(k=>`<option value="${esc(k)}">`).join('')}</datalist><button type="button" class="btn sm" id="ctbAdd">+ 항목 추가</button></div>
        <span class="sm dim">팀에서 이 부분을 몇 % 맡았는지 적어요. 항목은 그때그때 직접 추가하면 돼요.</span></div>
      <label class="f">카드 배경 사진 (선택)<input type="file" id="cs_cover" accept="image/*"></label>
      <label class="f">로고 (선택)<input type="file" id="cs_logo" accept="image/*"></label>
      <label class="switch full"><input type="checkbox" id="cs_showLogo" ${x.showLogo===false?'':'checked'}> 카드 배경에 로고·사진 은은하게 비치기 ${x.cover||x.logo?'<span class="dim">(올린 이미지 있음)</span>':''}</label></div></section>
    <div class="row" style="justify-content:flex-end;align-items:center;gap:10px;margin-top:8px"><span class="sm dim" id="csAuto">쓰는 동안 자동으로 저장돼요</span><button class="btn sm pri" id="csSave">케이스 저장</button></div></div>`}
function wireCase(c,id){
  /* 기여도: 항목 이름 + % 를 줄마다 */
  const x0=c.cs||{};let CB=(x0.contribs&&x0.contribs.length?x0.contribs:(+x0.contrib?[{k:'전체',v:+x0.contrib}]:[])).map(z=>({...z}));
  const ctbRead=()=>{$$('#ctbL .ctb').forEach((r,i)=>{if(CB[i]){CB[i].k=r.querySelector('[data-ck]').value.trim();CB[i].v=Math.max(0,Math.min(100,+r.querySelector('[data-cv]').value||0))}});return CB.filter(z=>z.k)};
  const ctbDraw=()=>{$('#ctbL').innerHTML=CB.map((z,i)=>`<div class="row ctb" style="gap:6px;flex-wrap:nowrap"><input data-ck value="${esc(z.k)}" aria-label="항목" style="flex:1 1 140px;min-width:0"><input data-cv type="number" min="0" max="100" step="5" value="${+z.v||0}" aria-label="퍼센트" style="width:84px"><span class="sm mut">%</span><button type="button" class="btn ghost sm danger" data-cx="${i}" aria-label="삭제">✕</button></div>`).join('')||'<p class="sm dim">아직 없어요</p>';
    $$('#ctbL [data-cx]').forEach(b=>b.onclick=()=>{ctbRead();CB.splice(+b.dataset.cx,1);ctbDraw()})};ctbDraw();
  const addCtb=()=>{const n=$('#ctbN').value.trim();if(!n){$('#ctbN').focus();return}ctbRead();CB.push({k:n,v:50});$('#ctbN').value='';ctbDraw();const r=$$('#ctbL [data-cv]');if(r.length){r[r.length-1].select()}};
  /* 직접 만든 칸 */
  let XS=((c.cs||{}).secs||[]).map(z=>({...z}));
  const cxRead=()=>{$$('#cxL .cx').forEach((r,i)=>{if(XS[i]){XS[i].t=r.querySelector('[data-xt]').value.trim();XS[i].b=r.querySelector('textarea').value}});return XS};
  const cxDraw=()=>{$('#cxL').innerHTML=XS.map((z,i)=>`<div class="cx card" style="padding:10px 12px;background:var(--bg)"><div class="row" style="gap:6px;flex-wrap:nowrap"><input data-xt value="${esc(z.t||'')}" placeholder="칸 이름 (예: 프로젝트 1 · 컴포트잇츠 역기획)" style="flex:1;min-width:0;font-weight:700"><button type="button" class="btn ghost sm" data-xu="${i}" ${i?'':'disabled'} aria-label="위로">↑</button><button type="button" class="btn ghost sm" data-xd="${i}" ${i<XS.length-1?'':'disabled'} aria-label="아래로">↓</button><button type="button" class="btn ghost sm danger" data-xx="${i}" aria-label="칸 지우기">✕</button></div><label class="f full" style="margin-top:6px"><textarea id="cs_x_${esc(z.id)}" rows="3" placeholder="내용 (1. 제목 | 부제 로 쓰면 박스로 묶여요)">${esc(z.b||'')}</textarea></label></div>`).join('')||'<p class="sm dim">없어요. 활동 안에 프로젝트가 여러 개면 칸을 나눠 보세요.</p>';
    const mv=(i,d)=>{cxRead();const [z]=XS.splice(i,1);XS.splice(i+d,0,z);cxSave();cxDraw()};
    $$('#cxL [data-xu]').forEach(b=>b.onclick=()=>mv(+b.dataset.xu,-1));$$('#cxL [data-xd]').forEach(b=>b.onclick=()=>mv(+b.dataset.xd,1));
    $$('#cxL [data-xx]').forEach(b=>b.onclick=async()=>{cxRead();const z=XS[+b.dataset.xx];if((z.b||'').trim()&&!(await ask('이 칸을 지울까요?',z.t||'(이름 없음)')))return;XS.splice(+b.dataset.xx,1);cxSave();cxDraw()})};
  const cxSave=()=>{const x=c.cs=c.cs||{};x.secs=cxRead().map(z=>({id:z.id,t:z.t,b:z.b}));St.save('careers')};
  cxDraw();$('#cxAdd').onclick=()=>{cxRead();XS.push({id:Date.now().toString(36),t:'프로젝트 '+(XS.length+1)+' · ',b:''});cxSave();cxDraw();const L=$$('#cxL [data-xt]');if(L.length){const e=L[L.length-1];e.focus();e.setSelectionRange(e.value.length,e.value.length)}};
  $('#ctbAdd').onclick=addCtb;$('#ctbN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addCtb()}};
  $$('#csMode [data-m]').forEach(b=>b.onclick=()=>{const x=c.cs=c.cs||{};caseFields(c).forEach(([k])=>{const el=$('#cs_'+k);if(el)x[k]=el.value.trim()});x.contribs=ctbRead();x.secs=cxRead().map(z=>({id:z.id,t:z.t,b:z.b}));x.contrib='';x.mode=b.dataset.m;const box=$('#csBox');const t=document.createElement('div');t.innerHTML=caseCard(c,x.mode);box.replaceWith(t.firstElementChild);wireCase(c,id)});
  $('#csTier').onchange=e=>{const v=+e.target.value;St.setPfProj('c:'+c.id,v?{size:v}:null);toast(v?['','작은 카드','중간 카드','큰 카드'][v]+'로 포트폴리오 프로젝트에 넣었어요':'포트폴리오 프로젝트에서 뺐어요')};
  $('#csPick').onclick=()=>{const x=c.cs=c.cs||{};const own=S.works.filter(w=>w.careerId===c.id);const pool=(x.mode==='account'||!own.length)?S.works.filter(w=>!w.templateId):own;
    multiLink('대표로 보일 제작물 (최대 8개)',pool.slice().sort((a,b)=>(+latest(b).views||0)-(+latest(a).views||0)).map(w=>({id:w.id,l:w.title,s:[w.kind,'조회 '+fmtN(latest(w).views||0)].filter(Boolean).join(' · '),on:(x.picks||[]).includes(w.id)})),sel=>{x.picks=[...sel].slice(0,8);St.save('careers');if(sel.size>8)toast('8개까지만 담았어요');detail(id)})};
  /* 쓰는 동안 자동 저장 — 창을 닫거나 다른 버튼을 눌러도 안 날아가게 */
  {let tm=0;const box=$('#csBox');if(box)box.addEventListener('input',e=>{if(e.target.type==='file')return;clearTimeout(tm);tm=setTimeout(()=>{const x=c.cs=c.cs||{};caseFields(c).forEach(([k])=>{const el=$('#cs_'+k);if(el)x[k]=el.value.trim()});x.contribs=ctbRead();if($('#cxL'))x.secs=cxRead().map(z=>({id:z.id,t:z.t,b:z.b}));St.save('careers');const m=$('#csAuto');if(m){m.textContent='자동 저장됨 '+new Date().toTimeString().slice(0,5)}},600)})}
  /* 대표 사진·로고는 고르는 즉시 저장 */
  [['cs_cover','cover','대표 사진'],['cs_logo','logo','로고']].forEach(([id,k,l])=>{const inp=$('#'+id);if(inp)inp.addEventListener('change',async()=>{const f=inp.files[0];if(!f)return;const x=c.cs=c.cs||{};x[k]=await St.putFile(f);inp.value='';await St.saveNow('careers');toast(l+'을(를) 저장했어요');const m=$('#csAuto');if(m)m.textContent=l+' 저장됨 '+new Date().toTimeString().slice(0,5)})});
  $('#csSave').onclick=async()=>{const x=c.cs=c.cs||{};x.mode=x.mode||'team';caseFields(c).forEach(([k])=>{const el=$('#cs_'+k);if(el)x[k]=el.value.trim()});x.contribs=ctbRead();x.secs=cxRead().map(z=>({id:z.id,t:z.t,b:z.b}));x.contrib='';x.showLogo=$('#cs_showLogo').checked;const f=$('#cs_cover').files[0];if(f)x.cover=await St.putFile(f);const lg=$('#cs_logo').files[0];if(lg)x.logo=await St.putFile(lg);St.save('careers');toast('케이스를 저장했어요')};
  $('#csAi').onclick=e=>withAI(e.target,async()=>{const F=caseFields(c);const notes=(c.notes||[]).map(n=>n.text||n).join(' / ').slice(0,1500);
    const r=await St.ai(`대학생 마케터 포트폴리오에 넣을 ${modeOf(c)==='account'?'직접 운영하는 SNS 계정':isContest(c)?'공모전':'대외활동'} 케이스 초안을 써 주세요. 사실만, 과장 없이, 숫자엔 해석을 붙이고, 모르는 칸은 빈 문자열로.\n활동: ${c.title} (${c.type}, ${fmtPeriod(c)})\n기관: ${c.org||''}\n역할·성과: ${c.role||''}\n수상·선정: ${(c.honors||[]).map(h=>h.label).join(', ')}\n활동 기록: ${notes}\nJSON으로만, 키: ${F.map(f=>f[0]).filter(k=>k!=='link').join(', ')}`,{json:true});
    F.forEach(([k])=>{if(r&&r[k]&&$('#cs_'+k)&&!$('#cs_'+k).value)$('#cs_'+k).value=r[k]});toast('빈 칸을 채웠어요. 다듬고 "케이스 저장"을 눌러 주세요')});
}

/* 상세 */
async function detail(id){
  const c=S.careers.find(x=>x.id===id);if(!c)return;
  const ws=S.works.filter(w=>w.careerId===id);const pf=c.pf||St.pfSummaryFallback(c);
  const LWU={};for(const w of ws){const t=w.thumb||(w.images||[])[0];LWU[w.id]=t?[await St.fileURL(t)]:(St.linkThumb(w.url)?[St.linkThumb(w.url)]:[])}
  const PH=[];for(const f of c.photos||[]){const u=await St.fileURL(f);if(u)PH.push({f,u})}
  const files=[];for(const f of c.files||[]){const fi=await St.getFile(f);if(fi)files.push({fi,u:await St.fileURL(f)})}
  openModal(head(c._draft&&!c.title?'새 경력':c.title,c._draft&&!c.title?'기본 정보부터 이력 정리까지 이 창 하나에서 써요. 쓰는 대로 저장돼요.':`${honorTags(c)} ${esc(c.type)} · ${esc(c.scope||'')} · ${fmtPeriod(c)}${c.org?' · '+esc(c.org):''}`)+`
  <details class="card cbasic" id="cBasic" style="background:var(--s2);margin-bottom:14px" ${c._new?'open':''}><summary><span class="row" style="gap:4px;display:inline-flex;flex-wrap:wrap"><b style="margin-right:6px">기본 정보</b><span class="tag">${esc(c.type)}</span><span class="tag">${esc(c.scope||'')}</span><span class="tag">${fmtPeriod(c)}</span>${honorTags(c)}</span><span class="sm dim" id="cBasicMsg">눌러서 고치기 · 고치면 바로 저장돼요</span></summary><div style="margin-top:12px">${form(CFIELDS(),cVals(c))}</div></details>
  <div class="sec" id="lwSec"><div class="row between"><div><h3>연결된 제작물 ${ws.length}</h3><p class="sm mut">⭐ 누른 순서가 포트폴리오 '대표 콘텐츠' 순서예요 (글 속 [1] [2] 번호와 같아요)</p></div><div class="row"><button class="btn sm" id="cWLink">기존 제작물 여러 개 연결</button><button class="btn sm" id="cSLink">과제·기획 프로젝트 연결</button><button class="btn sm" id="cWork">+ 제작물 추가</button></div></div><div id="lwWrap"></div></div>
  ${caseCard(c)}
  <div class="sec"><div class="row between"><h3>활동 기록</h3><span class="sm dim">생각나는 대로 적어두면 요약은 AI가 해요</span></div>
    <form class="quick" id="nForm" style="margin:10px 0"><input id="nIn" placeholder="예: 카드뉴스 템플릿 새로 만듦, 팔로워 반응 좋았음" aria-label="활동 기록"><input type="date" id="nDate" value="${today()}" style="width:160px"><button class="btn pri sm">기록</button></form>
    <div class="log">${(c.notes||[]).slice().reverse().map(n=>`<div class="it"><span class="dt sm dim">${fmtD(n.date)}</span><span>${esc(n.text)}</span><button class="btn ghost sm" data-nx="${n.id}" aria-label="삭제">×</button></div>`).join('')||'<p class="sm dim">아직 기록이 없어요.</p>'}</div></div>
  <div class="sec card" hidden style="background:var(--s2)"><div class="row between"><div><h3>포트폴리오용 요약</h3><p class="sm mut">포트폴리오에는 이 문장으로 깔끔하게 들어가요</p></div><button class="btn sm" id="pfGen">${c.pf?'AI로 다시 요약':'AI로 요약 만들기'}</button></div>
    <label class="f" style="margin-top:12px">한 줄 소개<input id="pfH" value="${esc(pf.headline)}"></label>
    <label class="f" style="margin-top:10px">핵심 성과 (줄마다 하나)<textarea id="pfB">${esc((pf.bullets||[]).join('\n'))}</textarea></label>
    <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn sm" id="pfSave">요약 저장</button></div></div>
  <div class="sec"><div class="row between"><h3>AI 분석 · 자소서 활용 방향</h3><button class="btn sm" id="cAna">분석하기</button></div><div id="anaOut" style="margin-top:10px">${c.ai?anaHTML(c.ai):'<p class="sm dim">역할, 기록, 제작물을 바탕으로 강점과 자소서에 쓸 방향을 정리해요.</p>'}</div></div>
  ${files.length?`<div class="sec"><h3>증빙 · 결과물</h3><div class="filelist" style="margin-top:10px">${files.map(({fi,u})=>`<a class="fthumb" href="${u}" target="_blank" rel="noopener" style="${/^image/.test(fi.type)?`background-image:url('${u}')`:''}">${/^image/.test(fi.type)?'':esc(fi.name.slice(0,28))}</a>`).join('')}</div></div>`:''}
  ${(()=>{const own=(c.honors||[]).some(St.isAward);const kids=S.careers.filter(x=>x.awardOf===id);const par=S.careers.find(x=>x.id===c.awardOf);
    return `<div class="sec" id="awSec"><div class="row between"><h3>수상 연결 ${kids.length?kids.length:''}</h3><button class="btn sm" id="awLink">이 활동으로 받은 상 연결</button></div>
    ${own?`<div class="row" style="gap:10px;margin-top:10px"><label class="f" style="min-width:260px">이 상은 어느 활동에서 받았나요?<select id="awOf"><option value="">따로 받은 상 (연결 없음)</option>${St.careerOrder(S.careers).filter(x=>x.id!==id&&!/공모전/.test(x.type||'')).map(x=>`<option value="${x.id}" ${c.awardOf===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label>${par?`<label class="switch"><input type="checkbox" id="awShow" ${c.awardShow!==false?'checked':''}> 그 활동 카드에 배지로 표시</label>`:''}</div>`:''}
    ${kids.length?`<div class="stack" style="gap:6px;margin-top:10px">${kids.map(k=>`<div class="row between" style="border-top:1px solid var(--line);padding-top:8px"><span><b>${esc((k.honors||[]).filter(St.isAward).map(h=>h.label).join(', ')||k.title)}</b> <span class="sm mut">${esc(k.title)}</span></span><label class="switch sm"><input type="checkbox" data-aws="${k.id}" ${k.awardShow!==false?'checked':''}> 카드에 표시</label></div>`).join('')}</div>`:`<p class="sm dim" style="margin-top:6px">이 활동을 하면서 받은 상(공모전·대회 등)을 연결하면 포트폴리오 카드 제목 옆에 배지로 나와요.</p>`}</div>`})()}
  <div class="sec"><div class="row between"><div><h3>활동 사진 ${PH.length||''}</h3><p class="sm mut">현장 사진, 단체 사진, 수상 사진처럼 활동을 보여 주는 사진이에요. 포트폴리오에서 카드를 열면 보여요.</p></div><label class="btn sm">+ 사진 추가<input type="file" id="phAdd" accept="image/*" multiple hidden></label></div>${PH.length?`<div class="phg">${PH.map((x,i)=>`<div class="phi"><img src="${esc(x.u)}" alt=""><div class="phb"><button type="button" class="btn ghost sm" data-phm="${i}" ${i?'':'disabled'} aria-label="앞으로">←</button><button type="button" class="btn ghost sm danger" data-phx="${i}" aria-label="삭제">✕</button></div></div>`).join('')}</div>`:''}</div>
  ${(()=>{const E=c.embeds||[];return `<div class="sec"><div class="row between"><div><h3>참여한 결과물 ${E.length||''}</h3><p class="sm mut">내가 직접 만들진 않았지만 기획 등에 참여한 게시물이에요. 제작물 목록과 조회수 합계엔 안 들어가고, 포트폴리오에 "참여" 표시와 기여도로 나와요.</p></div><button class="btn sm" id="emAdd">+ 링크로 추가</button></div>${E.length?`<div class="lw" style="margin-top:10px">${E.map(e=>`<button type="button" class="lwi" data-em="${e.id}"><div class="th" data-ar style="--ar:${/릴스|숏폼|쇼츠|영상/.test(e.kind||'')?'9/16':'3/4'}">${UI.thumbBox([],e.url,e.kind||'',/릴스|숏폼|쇼츠|영상/.test(e.kind||'')?'9:16':'3:4',e.kind||'')}</div><b>${esc(e.title||'(제목 없음)')}</b><span class="sm mut">${esc([e.m&&e.m.views!=null?'조회 '+fmtN(e.m.views):'',e.role,(e.contribs||[]).map(z=>z.k+' '+z.v+'%').join(' · ')].filter(Boolean).join(' · '))}</span></button>`).join('')}</div>`:''}</div>`})()}
  ${(()=>{const co=S.collabs.filter(x=>x.careerId===id);return `<div class="sec"><div class="row between"><h3>협찬 · 후원 ${co.length}</h3><div class="row"><button class="btn sm" id="cCoLink">기존 협찬 건 연결</button><button class="btn sm" id="cCoAdd">+ 협찬 기록</button></div></div>${co.length?`<div class="grid g3" style="margin-top:10px">${co.map(x=>`<div class="card click" data-co="${x.id}"><b>${esc(x.brand)}</b><p class="sm mut">${esc([x.item,x.status].filter(Boolean).join(' · '))}</p></div>`).join('')}</div>`:'<p class="sm dim" style="margin-top:6px">이 활동(학교 프로젝트 등)에서 받은 협찬·후원을 적어 두면 포트폴리오 협찬 목록에도 함께 나와요.</p>'}</div>`})()}

  <div class="mfoot"><button class="btn ghost danger" id="cDel">삭제</button><div class="row"><label class="switch"><input type="checkbox" id="cPub" ${c.public!==false?'checked':''}> 포폴 공개</label><button class="btn" id="cEdit">기본 정보 고치기</button></div></div>`,{wide:true,close:()=>{/* 이름 없이 닫은 새 활동은 지움 */if(c._draft&&!(c.title||'').trim()){S.careers=S.careers.filter(x=>x.id!==c.id);St.save('careers')}else if(c._draft){delete c._draft;St.save('careers')}if(location.hash==='#careers')V.careers.render()}});
  if(c._draft){const b=$('#cBasic');if(b){b.open=true;setTimeout(()=>{const t=$('#ff_title');if(t)t.focus()},60)}}
  $('#nForm').onsubmit=e=>{e.preventDefault();const t=$('#nIn').value.trim();if(!t)return;(c.notes=c.notes||[]).push({id:St.uid(),date:$('#nDate').value||today(),text:t});St.save('careers');detail(id)};
  $$('[data-nx]').forEach(b=>b.onclick=()=>{c.notes=c.notes.filter(n=>n.id!==b.dataset.nx);St.save('careers');detail(id)});
  $('#pfSave').onclick=()=>{c.pf={headline:$('#pfH').value.trim(),bullets:$('#pfB').value.split('\n').map(s=>s.trim()).filter(Boolean),manual:true};St.save('careers');toast('요약 저장')};
  $('#pfGen').onclick=e=>withAI(e.target,async()=>{c.pf=await pfAI(c);St.save('careers');$('#pfH').value=c.pf.headline;$('#pfB').value=c.pf.bullets.join('\n');toast('요약을 만들었어요')});
  $('#cAna').onclick=e=>withAI(e.target,async()=>{c.ai=await anaAI(c);St.save('careers');$('#anaOut').innerHTML=anaHTML(c.ai)});
  $('#cPub').onchange=e=>{c.public=e.target.checked;St.save('careers')};
  {const ce=$('#cEdit');if(ce)ce.onclick=()=>{const b=$('#cBasic');b.open=true;b.scrollIntoView({behavior:'smooth',block:'start'})}}
  /* 기본 정보: 상세 창 안에서 바로 고치고 자동 저장 */
  HON=(c.honors||[]).map(h=>({...h}));drawHon();wireForm();hideRole();if($('#honAdd'))$('#honAdd').onclick=()=>{HON.push({kind:St.L('수상'),label:''});drawHon()};
  {let tm=0;const box=$('#cBasic');const go=()=>{clearTimeout(tm);tm=setTimeout(()=>{let d;try{d=collectC()}catch(e){return}if(!d.title){if(!c._draft)toast('활동명은 비울 수 없어요');return}Object.assign(c,d);{const h=$('#mbody h2');if(h&&c._draft)h.textContent=d.title}St.save('careers');const m=$('#cBasicMsg');if(m)m.textContent='저장됨 '+new Date().toTimeString().slice(0,5)},500)};
    if(box){['input','change'].forEach(ev=>box.addEventListener(ev,go));box.addEventListener('click',e=>{if(e.target.closest('.form button,.chips button,[data-opt]'))go()})}}
  {const te=$('#cTagEd');if(te)te.onclick=()=>tagEdit(id,()=>detail(id))}
  const h2=$('#mbody .mhead h2');if(h2){h2.title='눌러서 이름 고치기';h2.style.cursor='text';h2.onclick=()=>tagEdit(id,()=>detail(id))}
  wireCase(c,id);
  $('#cWork').onclick=()=>V.works.edit({careerId:id});
  $('#cCoAdd').onclick=()=>V.collab.edit({careerId:id,brand:''});
  $('#phAdd').onchange=async e=>{const fs=[...e.target.files];if(!fs.length)return;toast('사진 올리는 중…');c.photos=c.photos||[];for(const f of fs){const im=await (St.shrink?St.shrink(f,1600):f);c.photos.push(await St.putFile(im))}St.save('careers');toast(fs.length+'장 추가했어요');detail(id)};
  $$('[data-phx]').forEach(b=>b.onclick=()=>{c.photos.splice(+b.dataset.phx,1);St.save('careers');detail(id)});
  $$('[data-phm]').forEach(b=>b.onclick=()=>{const i=+b.dataset.phm;[c.photos[i-1],c.photos[i]]=[c.photos[i],c.photos[i-1]];St.save('careers');detail(id)});
  $('#emAdd').onclick=()=>embedEdit(c,null);$$('[data-em]').forEach(b=>b.onclick=()=>embedEdit(c,(c.embeds||[]).find(e=>e.id===b.dataset.em)));
  if($('#awOf'))$('#awOf').onchange=e=>{c.awardOf=e.target.value;St.save('careers');toast(c.awardOf?'활동에 연결했어요':'연결을 풀었어요');detail(id)};
  if($('#awShow'))$('#awShow').onchange=e=>{c.awardShow=e.target.checked;St.save('careers')};
  $$('[data-aws]').forEach(b=>b.onchange=()=>{const k=S.careers.find(x=>x.id===b.dataset.aws);if(k){k.awardShow=b.checked;St.save('careers')}});
  $('#awLink').onclick=()=>multiLink('이 활동으로 받은 상',St.careerOrder(S.careers).filter(x=>x.id!==id&&(x.honors||[]).some(St.isAward)).map(x=>({id:x.id,l:(x.honors||[]).filter(St.isAward).map(h=>h.label).join(', '),s:x.title,on:x.awardOf===id,other:x.awardOf&&x.awardOf!==id})),sel=>{S.careers.forEach(x=>{if(sel.has(x.id))x.awardOf=id;else if(x.awardOf===id)x.awardOf=''});St.save('careers');detail(id)});
  $$('[data-co]').forEach(b=>b.onclick=()=>V.collab.edit(S.collabs.find(x=>x.id===b.dataset.co)));
  $('#cCoLink').onclick=()=>multiLink('협찬 건 연결',S.collabs.map(x=>({id:x.id,l:x.brand,s:x.item||x.status||'',on:x.careerId===id})),sel=>{S.collabs.forEach(x=>{if(sel.has(x.id))x.careerId=id;else if(x.careerId===id)x.careerId=''});St.save('collabs');detail(id)});
  $('#cSLink').onclick=()=>multiLink('과제·기획 프로젝트 연결',(S.school||[]).slice().sort((a,b)=>(b.date||'')<(a.date||'')?-1:1).map(o=>({id:o.id,l:o.title||'(제목 없음)',s:[o.course,o.kind,o.semester].filter(Boolean).join(' · ')+(o.public?'':' · 비공개'),on:o.careerId===id,other:o.careerId&&o.careerId!==id})),sel=>{(S.school||[]).forEach(o=>{if(sel.has(o.id))o.careerId=id;else if(o.careerId===id)o.careerId=''});St.save('school');detail(id)});
  $('#cWLink').onclick=()=>multiLink('제작물 여러 개 연결',S.works.slice().sort((a,b)=>(b.uploadDate||'')<(a.uploadDate||'')?-1:1).map(w=>({id:w.id,l:w.title,s:[w.kind,fmtD(w.uploadDate)].filter(Boolean).join(' · '),on:w.careerId===id,other:w.careerId&&w.careerId!==id})),sel=>{S.works.forEach(w=>{if(sel.has(w.id))w.careerId=id;else if(w.careerId===id)w.careerId=''});St.save('works');detail(id)});
  /* 연결된 제작물 + 대표 고르기(⭐) — 이 칸만 다시 그려서 쓰던 글은 그대로 */
  const drawLW=()=>{const x=c.cs=c.cs||{};
    /* 과제·기획 프로젝트도 제작물처럼 ('s:아이디') */
    const SKs=(S.school||[]).filter(o=>o.careerId===c.id).map(o=>({id:'s:'+o.id,title:o.title||'(제목 없음)',kind:'기획 프로젝트',public:!!o.public,_s:o,metrics:[]}));
    const ws=[...S.works.filter(w=>w.careerId===c.id),...SKs];const find=pid=>ws.find(w=>w.id===pid);
    const pk=(x.picks||[]).filter(pid=>find(pid));const pubPk=pk.filter(pid=>(find(pid)||{}).public);/* 번호는 공개 제작물만 — 포트폴리오와 같게 */const sorted=[...pk.map(pid=>ws.find(w=>w.id===pid)).filter(Boolean),...ws.filter(w=>!pk.includes(w.id))];
    const open=$('#lwWrap').dataset.open==='1';
    $('#lwWrap').innerHTML=(pk.length?`<div class="pkrow" aria-label="대표 순서">${pk.map((pid,n)=>{const w=find(pid);const pn=pubPk.indexOf(pid);return `<span class="pkc${pn<0?' off':''}" ${pn<0?'title="비공개라 포트폴리오엔 안 나와요"':''}><b>${pn<0?'–':pn+1}</b>${esc((w&&w.title||'').slice(0,18))}<button type="button" data-pm="${pid}" data-d="-1" aria-label="앞으로" ${n?'':'disabled'}>←</button><button type="button" data-pm="${pid}" data-d="1" aria-label="뒤로" ${n<pk.length-1?'':'disabled'}>→</button><button type="button" data-pk="${pid}" aria-label="대표에서 빼기">×</button></span>`}).join('')}</div>`:'<p class="sm dim" style="margin:6px 0">아직 대표를 안 골랐어요. 안 고르면 조회수 높은 3개가 대표로 나가요.</p>')
      +`<div class="lw ${sorted.length>8&&!open?'clip':''}" id="lwG">${sorted.map(w=>{const n0=pk.indexOf(w.id),n=pubPk.indexOf(w.id);return `<div class="lwc${n0>=0?' on':''}"><button type="button" class="lwi" data-w="${w.id}">${w._s?`<div class="th sk-th">기획 프로젝트</div>`:`<div class="th" data-ar style="--ar:${/릴스|숏폼|쇼츠/.test(w.kind||'')?'9/16':'3/4'}">${UI.thumbBox(LWU[w.id]||[],w.url,w.kind,w.thumbRatio,w.kind||'')}</div>`}<b>${esc(w.title)}</b><span class="sm mut">${esc(w.kind||'')}${w._s?'':' · 조회 '+fmtN(latest(w).views||0)}${w.public?'':' · 비공개'}</span></button><button type="button" class="lwpk" data-pk="${w.id}" aria-pressed="${n0>=0}">${n>=0?`⭐ 대표 ${n+1}`:n0>=0?'⭐ 대표 (비공개)':'☆ 대표로'}</button></div>`}).join('')}</div>${sorted.length>8&&!open?`<button class="btn sm" id="lwMore" style="margin-top:8px">${sorted.length}개 모두 보기</button>`:''}`;
    $$('#lwWrap [data-w]').forEach(b=>b.onclick=()=>{const id2=b.dataset.w;if(id2.startsWith('s:'))V.school.detail(id2.slice(2));else V.works.detail(id2)});
    $$('#lwWrap [data-pk]').forEach(b=>b.onclick=()=>{const L2=x.picks=(x.picks||[]).filter(pid=>find(pid));const i2=L2.indexOf(b.dataset.pk);if(i2>=0)L2.splice(i2,1);else{if(L2.length>=8){toast('대표는 8개까지예요');return}L2.push(b.dataset.pk)}St.save('careers');drawLW()});
    $$('#lwWrap [data-pm]').forEach(b=>b.onclick=()=>{const L2=x.picks;const i2=L2.indexOf(b.dataset.pm),j2=i2+(+b.dataset.d);if(j2<0||j2>=L2.length)return;[L2[i2],L2[j2]]=[L2[j2],L2[i2]];St.save('careers');drawLW()});
    if($('#lwMore'))$('#lwMore').onclick=()=>{$('#lwWrap').dataset.open='1';drawLW()};
    $$('#csBox textarea.rt-ta').forEach(t=>t.dispatchEvent(new Event('rtp-refresh')))};
  drawLW();
  /* 시안대로 배치: 왼쪽(대표 제작물 · 사진 · 기본 정보 요약) / 오른쪽(기본 정보 · 이력 정리 · 접힌 칸) */
  {const mb=$('#mbody');const kids=[...mb.children];const byH=re=>kids.find(e=>{const h=e.querySelector&&e.querySelector(':scope h3, :scope > .row h3, :scope .row h3');return h&&re.test(h.textContent)});
    [/활동 기록/,/AI 분석/,/증빙/].forEach(re=>{const e=byH(re);if(e)e.hidden=true});
    const grid=document.createElement('div');grid.className='cdx';const Lc=document.createElement('aside');Lc.className='cdx-l';const Rc=document.createElement('div');Rc.className='cdx-r';
    const info=document.createElement('section');info.className='cdx-info';
    info.innerHTML=`<div class="row between"><h4>기본 정보</h4><button type="button" class="linkbtn" id="cInfoEd">고치기</button></div><dl>${[['기관',c.org],['기간',fmtPeriod(c)],['유형',[c.type,c.scope].filter(Boolean).join(' · ')],['분야',(c.fields||[]).join(' · ')]].filter(r=>r[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
    const lw=$('#lwSec'),ph=byH(/활동 사진/),aw=$('#awSec'),em=byH(/참여한 결과물/),co=byH(/협찬/);
    [lw,ph].forEach(e=>{if(e)Lc.appendChild(e)});if(!c._draft)Lc.appendChild(info);if(!c._draft){const rb=document.createElement('button');rb.type='button';rb.className='btn sm rsbtn';rb.textContent='↺ 날아간 내용 되살리기';rb.onclick=()=>{if(!(window.Sync&&Sync.ready())){toast('동기화가 켜진 관리자(vercel 주소)에서만 예전 버전을 찾을 수 있어요',4000);return}restoreDlg(c.id)};const hd0=mb.querySelector('.mhead');if(hd0){const x=hd0.querySelector('[data-close]');if(x)x.before(rb);else hd0.appendChild(rb)}else Lc.prepend(rb)}
    const cb=$('#cBasic'),cs=$('#csBox');if(cb)Rc.appendChild(cb);if(cs)Rc.appendChild(cs);
    [[aw,'수상 연결'],[em,'참여한 결과물'],[co,'협찬 · 후원 브랜드']].forEach(([e,t])=>{if(!e)return;const d=document.createElement('details');d.className='cdx-acc';const h=e.querySelector('h3');const n=(h&&h.textContent.match(/\d+/)||[''])[0];d.innerHTML=`<summary><b>${t}</b><span>${n?n+'개':''} ▾</span></summary>`;d.appendChild(e);Rc.appendChild(d)});
    grid.append(Lc,Rc);const hd=mb.querySelector('.mhead');if(hd)hd.after(grid);else mb.prepend(grid);
    const ie=$('#cInfoEd');if(ie)ie.onclick=()=>{const b=$('#cBasic');if(b){b.open=true;b.scrollIntoView({behavior:'smooth',block:'start'})}}}
  $$('[data-w]').forEach(x=>x.onclick=()=>V.works.detail(x.dataset.w));
  $('#cDel').onclick=async()=>{if(await ask('이 경력을 삭제할까요?','삭제',true)){delCareers([id]);closeModal();V.careers.render()}};
}
V.careers.detail=detail;
/* 되살리기: 동기화 기록의 예전 버전에서 지금 비어 있거나 빠진 칸만 채움 (지금 쓴 건 안 건드림) */
const RS_N={'cs.background':'배경','cs.logo':'로고','cs.cover':'표지 사진','cs.theme':'공모 주제','cs.host':'주최','cs.team':'팀 구성','cs.myrole':'내 역할','cs.collab':'팀에서 일한 방식','cs.insight':'문제 정의','cs.idea':'핵심 제안','cs.process':'한 일','cs.result':'성과','cs.lesson':'배운 점','cs.link':'자료 링크','cs.picks':'대표 제작물','cs.contribs':'기여도','embeds':'참여 결과물','photos':'활동 사진','org':'기관','fields':'분야','honors':'수상'};
const rsObj=x=>x&&typeof x==='object'&&!Array.isArray(x);const rsEmpty=x=>x==null||x===''||(Array.isArray(x)&&!x.length)||(rsObj(x)&&!Object.keys(x).length);
function rsFill(cur,old,path,log){for(const k of Object.keys(old)){if(k.startsWith('_'))continue;const o=old[k],v=cur[k],p=path?path+'.'+k:k;
  if(rsEmpty(v)&&!rsEmpty(o)){cur[k]=JSON.parse(JSON.stringify(o));log.push(p);continue}
  if(rsObj(v)&&rsObj(o)){rsFill(v,o,p,log);continue}
  if(Array.isArray(v)&&Array.isArray(o)&&o.length&&o.every(x=>rsObj(x)&&x.id!=null)){o.forEach(x=>{const m=v.find(y=>rsObj(y)&&y.id===x.id);if(!m){v.push(JSON.parse(JSON.stringify(x)));log.push(p+'+')}else rsFill(m,x,p,log)})}}}
function rsPlan(cur,old){const cl=JSON.parse(JSON.stringify(cur));const log=[];rsFill(cl,old,'',log);const lab={};log.forEach(p=>{const top=p.replace(/\+$/,'').split('.').slice(0,2).join('.');const k=RS_N[top]?top:p.split('.')[0];const nm=RS_N[k]||RS_N[p.split('.')[0]]||k;if(p.endsWith('+')&&p.split('.').length===1)lab[nm]=(lab[nm]||0)+1;else if(!(nm in lab))lab[nm]=0});return {n:log.length,labels:Object.entries(lab).map(([k,v])=>v?`${k} +${v}개`:k)}}
async function restoreDlg(cid){
  openModal(head('날아간 내용 되살리기','동기화 기록에 남은 예전 버전에서, 지금 비어 있거나 빠진 칸만 채워요. 지금 써 둔 내용은 건드리지 않아요.')+`<div id="rsBody" class="stack"><p class="mut">동기화 기록을 찾는 중…</p></div><div class="mfoot"><span></span><div class="row"><button class="btn" id="rsBack">돌아가기</button></div></div>`,{wide:true});
  $('#rsBack').onclick=()=>detail(cid);
  let H;try{H=await Sync.history(60)}catch(e){$('#rsBody').innerHTML=`<p>${esc(e.message)}</p>`;return}
  const cache={};const load=async sha=>cache[sha]||(cache[sha]=await Sync.loadAt(sha));
  const when=d=>{const t=new Date(d);return isNaN(t)?d:`${t.getMonth()+1}월 ${t.getDate()}일 ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`};
  const show=async(sha)=>{const box=$('#rsBody');box.innerHTML='<p class="mut">불러오는 중…</p>';let J;try{J=await load(sha)}catch(e){box.innerHTML=`<p>${esc(e.message)}</p>`;return}
    const OC=((J&&J.data&&J.data.careers)||[]);const rows=OC.map(o=>{const cur=S.careers.find(x=>x.id===o.id);return {o,cur,plan:cur?rsPlan(cur,o):{n:1,labels:['지금은 없는 경력 (통째로 다시 넣기)']}}}).filter(r=>r.plan.n).sort((a,b)=>(b.o.id===cid)-(a.o.id===cid));
    const h=H.find(x=>x.sha===sha);
    box.innerHTML=`<p><b>${when(h&&h.date)}</b> 버전 · 지금 비어 있는 칸을 채울 수 있는 경력 ${rows.length}개</p>${rows.length?`<div class="stack" style="gap:6px">${rows.map((r,i)=>`<label class="card row" style="gap:10px;padding:12px;align-items:flex-start;cursor:pointer"><input type="checkbox" data-rs="${i}" ${r.o.id===cid?'checked':''} style="margin-top:3px"><span><b>${esc(r.o.title||'(제목 없음)')}</b><br><span class="sm mut">${esc(r.plan.labels.join(' · '))}</span></span></label>`).join('')}</div><div class="row" style="gap:8px;margin-top:6px"><button class="btn pri" id="rsGo">고른 경력 되살리기</button><button class="btn" id="rsList">다른 날짜 보기</button></div>`:`<p class="mut">이 버전엔 채울 게 없어요.</p><button class="btn" id="rsList">다른 날짜 보기</button>`}`;
    $('#rsList').onclick=list;
    if($('#rsGo'))$('#rsGo').onclick=async()=>{const pick=$$('[data-rs]').filter(x=>x.checked).map(x=>rows[+x.dataset.rs]);if(!pick.length){toast('되살릴 경력을 골라 주세요');return}
      const ids=new Set();const walk=v=>{if(typeof v==='string'){if(/^f_[a-z0-9]+$/i.test(v))ids.add(v);else(v.match(/\]\((f_[a-z0-9]+)\)/gi)||[]).forEach(x=>ids.add(x.slice(2,-1)))}else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')Object.values(v).forEach(walk)};pick.forEach(r=>walk(r.o));
      $('#rsGo').disabled=true;$('#rsGo').textContent='사진 · 파일 가져오는 중…';try{await Sync.fetchFiles(J,[...ids])}catch(e){}
      pick.forEach(r=>{const cur=S.careers.find(x=>x.id===r.o.id);if(cur)rsFill(cur,r.o,'',[]);else S.careers.push(JSON.parse(JSON.stringify(r.o)))});
      await St.saveNow('careers');toast(`${pick.length}개 경력을 되살렸어요 · 포트폴리오 발행을 눌러야 포폴에도 나와요`,4000);detail(cid)}};
  const list=async()=>{const box=$('#rsBody');box.innerHTML=`<p class="sm mut">날짜를 누르면 그 버전에서 채울 수 있는 칸을 보여줘요. 날아가기 직전 날짜를 고르면 돼요.</p><button class="btn pri" id="rsAuto">이 경력에 가장 많이 채워지는 버전 자동으로 찾기</button><div class="stack" style="gap:4px;margin-top:6px">${H.map(h=>`<button type="button" class="btn ghost sm" style="justify-content:space-between;width:100%" data-rh="${h.sha}"><span>${when(h.date)}</span><span class="mut">보기 ›</span></button>`).join('')}</div>`;
    $$('[data-rh]').forEach(b=>b.onclick=()=>show(b.dataset.rh));
    $('#rsAuto').onclick=async()=>{const b=$('#rsAuto');let best=null,bn=0;const cur=S.careers.find(x=>x.id===cid);for(let i=0;i<H.length;i++){b.textContent=`찾는 중… ${i+1} / ${H.length}`;try{const J=await load(H[i].sha);const o=((J.data||{}).careers||[]).find(x=>x.id===cid);if(o&&cur){const n=rsPlan(cur,o).n;if(n>bn){bn=n;best=H[i].sha}}}catch(e){}}
      if(best)show(best);else{b.textContent='채울 수 있는 예전 버전을 못 찾았어요';b.disabled=true}}};
  list()}
/* 참여한 결과물: 링크 + 내 역할 + 항목별 기여도 */
const EM_M=[['views','조회수'],['likes','좋아요'],['comments','댓글'],['saves','저장'],['shares','공유'],['reposts','리포스트']];
function embedEdit(c,e){const ex=!!e;e=e?{...e,contribs:(e.contribs||[]).map(z=>({...z}))}:{id:St.uid(),url:'',title:'',kind:'릴스',role:'',contribs:[]};const CB=e.contribs;
  const names=[...new Set(S.careers.flatMap(y=>[...((y.cs&&y.cs.contribs)||[]),...(y.embeds||[]).flatMap(q=>q.contribs||[])]).map(z=>z.k).concat(['기획','아이디어','대본','촬영','편집','디자인','섭외']))];
  openModal(head(ex?'참여한 결과물 수정':'참여한 결과물 추가','인스타 · 틱톡 · 유튜브 링크를 넣으면 포트폴리오에 그대로 보여요')+`<div class="form">
    <label class="f full">링크<input id="emU" value="${esc(e.url)}" placeholder="https://www.instagram.com/reel/…"></label>
    <label class="f">제목<input id="emT" value="${esc(e.title)}" placeholder="예: 홍보대사 공식 릴스 (축제 편)"></label>
    <label class="f">형식<select id="emK">${['릴스','카드뉴스','영상','게시물','기타'].map(k=>`<option ${e.kind===k?'selected':''}>${k}</option>`).join('')}</select></label>
    <label class="f full">내가 한 일 (한 줄)<input id="emR" value="${esc(e.role)}" placeholder="예: 콘셉트 기획 · 촬영 콘티 작성"></label>
    <div class="f full"><span>성과 (아는 것만)</span><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;margin-top:6px">${EM_M.map(([k,l])=>`<label class="f">${l}<input type="number" min="0" data-em-m="${k}" value="${esc((e.m||{})[k]!=null?e.m[k]:'')}"></label>`).join('')}</div></div>
    <label class="f full">인사이트 · 의미<textarea id="emI" rows="2" placeholder="예: 축제 기간 학교 공식 계정 최고 조회수, 저장이 많아 정보형 반응">${esc(e.insight||'')}</textarea></label>
    <div class="f full"><span>기여도 (항목별)</span><div id="emL" class="stack" style="gap:6px;margin:6px 0"></div><div class="row" style="gap:6px"><input id="emN" list="emList" placeholder="항목 이름 (예: 기획)" style="flex:1 1 180px"><datalist id="emList">${names.map(k=>`<option value="${esc(k)}">`).join('')}</datalist><button type="button" class="btn sm" id="emNAdd">+ 항목 추가</button></div></div></div>
    <div class="mfoot">${ex?'<button class="btn ghost danger" id="emDel">삭제</button>':'<span></span>'}<div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="emSave">저장</button></div></div>`,{wide:true});
  const read=()=>{$$('#emL .ctb').forEach((r,i)=>{if(CB[i]){CB[i].k=r.querySelector('[data-ck]').value.trim();CB[i].v=Math.max(0,Math.min(100,+r.querySelector('[data-cv]').value||0))}})};
  const draw=()=>{$('#emL').innerHTML=CB.map((z,i)=>`<div class="row ctb" style="gap:6px;flex-wrap:nowrap"><input data-ck value="${esc(z.k)}" aria-label="항목" style="flex:1 1 140px;min-width:0"><input data-cv type="number" min="0" max="100" step="5" value="${+z.v||0}" aria-label="퍼센트" style="width:84px"><span class="sm mut">%</span><button type="button" class="btn ghost sm danger" data-cx="${i}" aria-label="삭제">✕</button></div>`).join('')||'<p class="sm dim">아직 없어요</p>';$$('#emL [data-cx]').forEach(b=>b.onclick=()=>{read();CB.splice(+b.dataset.cx,1);draw()})};draw();
  const add=()=>{const n=$('#emN').value.trim();if(!n){$('#emN').focus();return}read();CB.push({k:n,v:50});$('#emN').value='';draw();const r=$$('#emL [data-cv]');if(r.length)r[r.length-1].select()};
  $('#emNAdd').onclick=add;$('#emN').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();add()}};
  $('#emSave').onclick=()=>{read();const u=$('#emU').value.trim();if(!/^https:\/\//.test(u)){toast('https:// 로 시작하는 링크를 넣어 주세요');return}
    const m={};$$('[data-em-m]').forEach(x=>{if(x.value!=='')m[x.dataset.emM]=+x.value});
    Object.assign(e,{url:u,title:$('#emT').value.trim(),kind:$('#emK').value,role:$('#emR').value.trim(),insight:$('#emI').value.trim(),m,contribs:CB.filter(z=>z.k)});
    const cc=S.careers.find(x=>x.id===c.id)||c;const L=cc.embeds=cc.embeds||[];const i=L.findIndex(x=>x.id===e.id);if(i>=0)L[i]=e;else L.push(e);St.saveNow?St.saveNow('careers'):St.save('careers');toast('저장했어요');detail(c.id)};
  if($('#emDel'))$('#emDel').onclick=async()=>{if(!(await ask('이 결과물을 뺄까요?','빼기',true)))return;{const cc=S.careers.find(x=>x.id===c.id)||c;cc.embeds=(cc.embeds||[]).filter(x=>x.id!==e.id)}St.save('careers');detail(c.id)}}
function ctx(c){const ws=S.works.filter(w=>w.careerId===c.id);return `활동명: ${c.title}\n기간: ${fmtPeriod(c)}\n유형: ${c.type}\n성과: ${(c.honors||[]).map(h=>h.label).join(', ')}\n역할: ${c.role}\n활동 기록:\n${(c.notes||[]).map(n=>'- '+n.date+' '+n.text).join('\n')}\n관련 제작물: ${ws.map(w=>w.title+' (조회 '+(latest(w).views||0)+', 형식 '+(w.formats||[]).join('/')+')').join('; ')}`}
async function pfAI(c){const r=await St.ai(`아래 활동 정보를 포트폴리오에 넣을 문장으로 정리해 주세요. 과장 없이 사실만, 수치가 있으면 앞에, 명사형 종결.\n${ctx(c)}\nJSON: {"headline":"35자 이내 한 줄","bullets":["핵심 성과 2~3개, 각 40자 이내"]}`,{json:true});return {headline:r.headline||'',bullets:(r.bullets||[]).slice(0,4),auto:true}}
async function anaAI(c){return await St.ai(`아래 활동을 분석해 주세요.\n${ctx(c)}\nJSON: {"summary":"3문장 요약","strengths":["드러나는 역량 3개"],"keywords":["자소서 키워드 4개"],"directions":[{"q":"어울리는 자소서 문항 유형","angle":"어떤 관점으로 쓸지","hook":"첫 문장 예시"}] (2~3개)}`,{json:true})}
function anaHTML(a){return `<div class="aibox" style="white-space:normal"><p>${esc(a.summary||'')}</p><div class="row" style="gap:4px;margin:8px 0">${(a.strengths||[]).map(s=>`<span class="tag ac">${esc(s)}</span>`).join('')}${(a.keywords||[]).map(s=>`<span class="tag">#${esc(s)}</span>`).join('')}</div>${(a.directions||[]).map(d=>`<div style="margin-top:10px"><b>${esc(d.q)}</b><p class="sm" style="margin:2px 0">${esc(d.angle)}</p><p class="sm mut">“${esc(d.hook)}”</p></div>`).join('')}</div>`}

/* 여러 개 한 번에 (붙여넣기 · 엑셀) */
let BULK=[];
function bulk(){
  openModal(head('여러 경력 한 번에 추가','한 줄에 하나씩 붙여넣거나, 엑셀 파일을 올리세요')+`<textarea id="bTxt" rows="8" placeholder="2026.07~2026.08 현대약품 랩클 서포터즈 랩메이트 2기, 우수활동자&#10;2025 교내 토론대회 대상"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn" id="bXls">엑셀 파일 올리기</button><button class="btn pri" id="bParse">분류하기</button></div><div id="bOut" style="margin-top:16px"></div>`,{wide:true});
  $('#bParse').onclick=e=>parseLines($('#bTxt').value.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({text:t})),e.target);
  $('#bXls').onclick=async()=>{const [f]=await pick('.xlsx,.xls,.csv');if(!f)return;if(!window.XLSX){try{toast('엑셀 도구를 불러오는 중…');await UI.loadScript(UI.XLSX_SRC)}catch(e){toast('엑셀 도구를 못 불러왔어요. 인터넷 연결을 확인해 주세요');return}}const wb=XLSX.read(await f.arrayBuffer());const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''});let hi=rows.findIndex(r=>r.some(x=>/활동명|활동 기간|기간/.test(String(x))));const hd=hi>=0?rows[hi].map(String):[];const col=re=>hd.findIndex(x=>re.test(x));const ci={p:col(/기간|일자/),t:col(/활동명|수상명|이름/),r:col(/역할|상세|내용/),n:col(/비고|실적/)};
    const items=rows.slice(hi+1).filter(r=>r.some(x=>String(x).trim())).map(r=>{const g=i=>i>=0?String(r[i]):'';return {text:[g(ci.p),g(ci.t),g(ci.r),g(ci.n)].join(' , '),period:g(ci.p),title:g(ci.t),role:g(ci.r),note:g(ci.n)}});parseLines(items,$('#bXls'))};
}
async function parseLines(items,btn){
  if(!items.length)return;
  BULK=items.map(it=>{const d=ruleParse(it.text);if(it.title){d.title=it.title;const p=St.parsePeriod(it.period);d.start=p.start;d.end=/현재/.test(it.period)?'now':p.end;d.role=it.role;const cl=St.classify(it.title+' '+it.role+' '+it.note);Object.assign(d,{type:cl.type,scope:cl.scope,fields:cl.fields,honors:cl.honors})}return d});
  if(St.aiReady()&&items.length<=40)await withAI(btn,async()=>{const r=await St.ai(`다음 경력 목록을 각각 구조화해 JSON 배열로 주세요. 각 원소: {"title","org","start","end"(진행 중이면 now),"type":"${St.TYPES.join('|')}","scope":"교내|교외|개인","fields":[${St.FIELDS.join(',')} 중],"honors":[{"kind":"${St.HONORS.join('|')}","label"}],"role"}\n\n${items.map((x,i)=>i+1+'. '+x.text).join('\n')}`,{json:true});if(Array.isArray(r)&&r.length===BULK.length)BULK=r.map(x=>({title:x.title,org:x.org||'',start:x.start||'',end:x.end||'',type:St.TYPES.includes(x.type)?x.type:'기타',scope:x.scope||'교외',fields:(x.fields||[]).filter(f=>St.FIELDS.includes(f)),honors:(x.honors||[]).filter(h=>St.HONORS.includes(h.kind)),role:x.role||''}))});
  const norm=s=>String(s).replace(/[\s'"()·]/g,'').toLowerCase();
  BULK.forEach(b=>b.dup=S.careers.some(c=>norm(c.title)===norm(b.title)&&St.yearOf(c)===(b.start||'').slice(0,4)));
  $('#bOut').innerHTML=`<div class="scroll"><table class="stack"><thead><tr><th></th><th>활동명</th><th>기간</th><th>유형</th><th>성과</th></tr></thead><tbody>${BULK.map((b,i)=>`<tr><td><input type="checkbox" data-bi="${i}" ${b.dup?'':'checked'}></td><td>${esc(b.title)}${b.dup?' <span class="tag warn">이미 있음</span>':''}</td><td class="nowrap">${fmtPeriod(b)}</td><td><select data-bt="${i}" style="padding:4px 8px">${St.TYPES.map(t=>`<option ${t===b.type?'selected':''}>${t}</option>`).join('')}</select></td><td>${(b.honors||[]).map(h=>`<span class="tag">${esc(h.label)}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div><div class="mfoot"><span class="sm mut">${BULK.length}개 인식 · 체크한 것만 추가돼요</span><button class="btn pri" id="bAdd">선택한 경력 추가</button></div>`;
  $$('[data-bt]').forEach(s=>s.onchange=()=>BULK[+s.dataset.bt].type=s.value);
  $('#bAdd').onclick=()=>{let n=0;$$('[data-bi]').forEach(c=>{if(c.checked){const b=BULK[+c.dataset.bi];delete b.dup;S.careers.push(Object.assign({id:St.uid(),notes:[],files:[],public:true,pf:null},b));n++}});St.save('careers');closeModal();toast(n+'개 추가했어요');V.careers.render()};
}

/* 상장 · 수료증 사진으로 추가 */
async function cert(){
  const [f]=await pick('image/*');if(!f)return;
  const fid=await St.putFile(f);
  if(!St.aiReady()&&!(await St.claudeSample())){toast('사진을 첨부해 뒀어요. AI를 연결하면 내용도 자동으로 읽어요');edit({files:[fid],public:true});return}
  toast('상장 내용을 읽는 중…',4000);
  try{const r=await St.ai(`이 이미지는 상장, 수료증, 위촉장, 임명장 중 하나입니다. 내용을 읽어 JSON으로 주세요: {"title":"활동명 또는 대회명","org":"수여 기관","date":"YYYY-MM-DD","kind":"수상|우수활동자|발탁·임명|수료","label":"상 이름 또는 직책(예: 대상, 최우수상, 우수활동자, 위원)","type":"${St.TYPES.join('|')}","role":"한 문장 설명"}`,{json:true,images:[f]});
    edit({title:r.title||'',org:r.org||'',start:r.date||'',end:'',type:St.TYPES.includes(r.type)?r.type:'공모전',scope:St.classify(r.title+' '+r.org).scope,fields:St.classify(r.title+' '+(r.role||'')).fields,honors:r.kind&&r.kind!=='수료'&&St.HONORS.includes(r.kind)?[{kind:r.kind,label:r.label||''}]:[],role:r.role||'',files:[fid],public:true},true)}
  catch(e){toast(e.message);edit({files:[fid],public:true})}
}
V.careersHelpers={honorTags};
V.careerFilterEditor=function ed(el){el.innerHTML=toolbar([],true);wireTb(el,()=>ed(el))};
})();
