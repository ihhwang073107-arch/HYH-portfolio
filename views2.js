/* 화면: 제작물 · 성과 · 명예의 전당 · 캘린더 */
(function(){
const St=Store,{S,esc,fmtN,fmtD,today,addDays,diffDays,latest,engagement}=St;
const {$,$$,toast,openModal,closeModal,head,ask,form,collect,wireForm,FS,pick,withAI,chart,PAL,PLAT_C,TAG_C,slider,player,media}=UI;
const main=()=>document.getElementById('main');
const chanL=c=>c==='other'?'남의 계정':'내 계정';
const stars=n=>n?'<span class="stars" aria-label="'+n+'점">'+'★'.repeat(n)+'<span style="color:var(--line2)">'+'★'.repeat(5-n)+'</span></span>':'';

/* ================= 제작물 ================= */
const WF={view:'',kind:'',chan:'',plat:'',fmt:'',q:'',sort:'new',kids:false};
const WS={on:false,pick:new Set()};
V.works={async render(){
  main().innerHTML=`<div class="ph"><div><h1>제작물</h1><p>${S.works.length}개 · 링크를 붙이면 사이트 안에서 바로 재생돼요</p></div><div class="row"><button class="btn" id="wBulk">링크 여러 개 · 파일로 추가</button><button class="btn" id="wSel">${WS.on?'✓ 선택 끝내기':'☑ 여러 개 선택'}</button><button class="btn" id="wPpt">PPT로 뽑기</button><button class="btn pri" id="wAdd">+ 제작물 추가</button></div></div>
  <div class="toolbar">
    <div class="row"><span class="lab">보기</span><div class="chips" data-f="view">${[['','전체 제작물'],['tpl','👑 템플릿만 모아 보기']].map(([k,l])=>`<button class="chip ${WF.view===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div class="row"><span class="lab">유형</span><div class="chips" data-f="kind">${['',...St.WORK_KINDS].map(k=>`<button class="chip ${WF.kind===k?'on':''}" data-v="${esc(k)}">${k||'전체'}</button>`).join('')}</div></div>
    <div class="row"><span class="lab">채널</span><div class="chips" data-f="chan">${[['','전체'],['mine','내 계정'],['other','남의 계정']].map(([k,l])=>`<button class="chip ${WF.chan===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="chips" data-f="plat">${['',...St.PLATFORMS].map(k=>`<button class="chip ${WF.plat===k?'on':''}" data-v="${esc(k)}">${k||'모든 플랫폼'}</button>`).join('')}</div></div>
    <div class="row"><span class="lab">형식</span><div class="chips" data-f="fmt">${['',...new Set([...St.FORMATS,...S.works.flatMap(w=>w.formats||[])])].map(k=>`<button class="chip ${WF.fmt===k?'on':''}" data-v="${esc(k)}">${k||'전체'}</button>`).join('')}</div></div>
    <div class="row"><input id="wQ" placeholder="검색" value="${esc(WF.q)}" style="width:200px"><select id="wSort" style="width:auto">${[['new','최신순'],['views','조회수순'],['er','참여율순'],['rating','별점순']].map(([k,l])=>`<option value="${k}" ${WF.sort===k?'selected':''}>${l}</option>`).join('')}</select></div>
  </div><div id="wList"></div>`;
  $$('.toolbar [data-f]').forEach(g=>g.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;WF[g.dataset.f]=b.dataset.v;V.works.render()});
  $('#wQ').oninput=e=>{WF.q=e.target.value;wlist()};$('#wSort').onchange=e=>{WF.sort=e.target.value;wlist()};
  $('#wPpt').onclick=()=>PPT.open();$('#wAdd').onclick=()=>edit({});$('#wBulk').onclick=bulkAdd;$('#wSel').onclick=()=>{WS.on=!WS.on;WS.pick=new Set();V.works.render()};
  wlist();
},edit,detail};
async function cardHTML(w){
  const ims=[];for(const id of (w.images||[]).slice(0,10))ims.push(await St.fileURL(id));
  let urls=ims.length>1?ims:[w.thumb?await St.fileURL(w.thumb):(ims[0]||St.linkThumb(w.url))];
  const m=latest(w);const kids=w.template?S.works.filter(x=>x.templateId===w.id):[];
  const kv=kids.reduce((a,x)=>a+(+latest(x).views||0),0);
  const sel=WS.on?`<span class="pick ${WS.pick.has(w.id)?'on':''}" aria-hidden="true">✓</span>`:'';
  return `<div class="wcard ${w.template?'tpl':''} ${WS.on&&WS.pick.has(w.id)?'picked':''}" data-w="${w.id}"><div class="th" data-ar style="--ar:${(r=>r==='9:16'?'9/16':r==='3:4'?'3/4':r==='1:1'?'1/1':'4/5')(w.thumbRatio||(/릴스|숏폼|쇼츠/.test(w.kind||'')?'9:16':/카드뉴스/.test(w.kind||'')?'3:4':''))}">${UI.thumbBox(urls,w.url,w.kind,w.thumbRatio,w.platform||w.kind)}${w.template?`<span class="tplmark">템플릿 · ${St.tplStats(w).count}${w.tplOngoing?'+':''}편</span>`:''}<span class="badge tag ${w.channel==='other'?'info':'ac'}">${chanL(w.channel)}</span>${sel}</div><div class="bd"><b>${esc(w.title)}</b>
    <div class="row between sm"><span class="mut">${esc(w.kind||'')} · ${fmtD(w.uploadDate)}</span>${stars(w.rating)}</div>
    ${w.template?(()=>{const t=St.tplStats(w);return `<div class="row sm" style="gap:10px"><span><b class="num">${t.count}${t.ongoing?'+':''}</b>편 운영</span><span class="mut">평균 조회 ${fmtN(t.avg)}</span>${t.avgSh?`<span class="mut">평균 공유 ${fmtN(t.avgSh)}</span>`:''}</div>`})():`<div class="row sm" style="gap:10px"><span>${St.mainLabel(w.kind)} <b class="num">${fmtN(m.views||0)}</b></span><span class="mut">좋아요 ${fmtN(m.likes||0)}</span><span class="mut">저장 ${fmtN(m.saves||0)}</span></div>`}
    <div class="row" style="gap:4px">${(w.links||[]).map(x=>`<span class="tag info">+${esc(x.platform)}</span>`).join('')}${(w.formats||[]).map(f=>`<span class="tag">${esc(f)}</span>`).join('')}${w.careerId?'<span class="tag">활동 연결</span>':''}${w.collabId&&S.collabs.find(c=>c.id===w.collabId)?`<span class="tag ok">${esc(S.collabs.find(c=>c.id===w.collabId).brand)}</span>`:''}${w.public?'':'<span class="tag">비공개</span>'}</div></div></div>`}
async function wlist(){
  const q=WF.q.toLowerCase();
  let L=S.works.filter(w=>(!WF.kind||w.kind===WF.kind)&&(!WF.chan||w.channel===WF.chan)&&(!WF.plat||w.platform===WF.plat||(w.links||[]).some(x=>x.platform===WF.plat))&&(!WF.fmt||(w.formats||[]).includes(WF.fmt))&&(!q||(w.title+(w.caption||'')+(w.hashtags||'')).toLowerCase().includes(q)));
  const key={new:w=>w.uploadDate||'',views:w=>+latest(w).views||0,er:engagement,rating:w=>w.rating||0}[WF.sort];
  L.sort((a,b)=>key(b)>key(a)?1:key(b)<key(a)?-1:0);
  const tpls=L.filter(w=>w.template);const hidden=L.filter(w=>!w.template&&w.templateId&&S.works.some(t=>t.id===w.templateId));
  const rest=WF.view==='tpl'?tpls:L.filter(w=>WF.kids||!hidden.includes(w));/* 템플릿도 날짜 순서 그대로 섞여서 나옴 */
  const el=$('#wList');
  if(!L.length){el.innerHTML=`<div class="empty">${S.works.length?'조건에 맞는 제작물이 없어요.':'아직 제작물이 없어요. 릴스 링크나 카드뉴스 이미지를 올려보세요.'}</div>`;return}
  const rc=[];for(const w of rest)rc.push(await cardHTML(w));
  el.innerHTML=`    ${WF.view==='tpl'&&!tpls.length?'<div class="empty">아직 템플릿이 없어요. 제작물 수정 창에서 "👑 템플릿"을 켜거나, 여러 개 선택 → 템플릿으로 표시를 눌러 보세요.</div>':''}
    ${hidden.length&&WF.view!=='tpl'?`<p class="sm mut" style="margin:6px 0 10px">템플릿으로 만든 게시물 ${hidden.length}개는 템플릿 안에 묶여 있어요. <button class="btn sm ghost" id="wKids">${WF.kids?'다시 묶기':'펼쳐 보기'}</button></p>`:''}
    <div class="grid g4">${rc.join('')}</div>
    ${WS.on?`<div class="selbar"><b id="wsN">${WS.pick.size}개 선택</b><button class="btn sm" data-ba="all">전체 선택</button><button class="btn sm pri" data-ba="career">활동 연결</button><button class="btn sm" data-ba="collab">협찬 건 연결</button><button class="btn sm" data-ba="tplin">템플릿에 묶기</button><button class="btn sm" data-ba="tpl">👑 템플릿으로 표시</button><button class="btn sm" data-ba="pub">공개 · 비공개</button><button class="btn sm danger" data-ba="del">삭제</button></div>`:''}`;
  if($('#wKids'))$('#wKids').onclick=()=>{WF.kids=!WF.kids;wlist()};
  $$('[data-w]',el).forEach(x=>x.onclick=()=>{if(!WS.on){detail(x.dataset.w);return}const id=x.dataset.w;WS.pick.has(id)?WS.pick.delete(id):WS.pick.add(id);x.classList.toggle('picked');x.querySelector('.pick').classList.toggle('on');$('#wsN').textContent=WS.pick.size+'개 선택'});
  $$('[data-ba]',el).forEach(b=>b.onclick=()=>bulk(b.dataset.ba,[...L]));
}
/* ---------- 링크 여러 개 · 인사이트 파일로 한 번에 추가 ---------- */
/* 인스타 프로필(릴스 탭)에서 누르면 화면을 끝까지 내리며 링크를 모아 주는 북마크 버튼 */
const GRAB=String.raw`javascript:(async()=>{const s=new Set();let last=-1,same=0;const take=()=>document.querySelectorAll('a[href]').forEach(a=>{const m=a.href.match(/instagram\.com\/(?:[\w.]+\/)?(reel|p)\/([\w-]+)/);if(m)s.add('https://www.instagram.com/'+m[1]+'/'+m[2]+'/')});while(same<5){take();window.scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,1400));if(s.size===last)same++;else{same=0;last=s.size}}take();const t=[...s].join('\n');const d=document.createElement('div');d.style.cssText='position:fixed;inset:20px;z-index:99999;background:white;border:2px solid black;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px sans-serif';d.innerHTML='<b>링크 '+s.size+'개를 모았어요. 복사해서 아카이브에 붙여 넣으세요.</b>';const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='flex:1;font:12px monospace';const b=document.createElement('button');b.textContent='복사하고 닫기';b.style.cssText='padding:10px;border-radius:10px;background:black;color:white;border:0;font-weight:700';b.onclick=async()=>{ta.select();try{await navigator.clipboard.writeText(t)}catch(e){document.execCommand('copy')}d.remove()};d.append(ta,b);document.body.append(d);ta.select()})()`;
function normURL(u){const m=u.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/);if(m)return 'https://www.instagram.com/'+(m[1]==='p'?'p':'reel')+'/'+m[2]+'/';return u.replace(/[?#].*$/,'').replace(/\/$/,'')}
function platOf(u){return /instagram/.test(u)?'인스타그램':/tiktok/.test(u)?'틱톡':/youtu/.test(u)?'유튜브':'기타'}
function kindOf(u,t){t=(t||'').toLowerCase();if(/reel|릴스|video|동영상|short/.test(t)||/\/reel\/|tiktok|shorts/.test(u))return '릴스/숏폼';if(/carousel|캐러셀|슬라이드|image|사진|이미지/.test(t)||/\/p\//.test(u))return '카드뉴스';if(/youtu/.test(u))return '롱폼 영상';return '기타'}
/* CSV 읽기 (따옴표·줄바꿈 처리) */
function parseCSV(txt){txt=txt.replace(/^﻿/,'');const rows=[];let row=[],cur='',q=false;for(let i=0;i<txt.length;i++){const c=txt[i];
  if(q){if(c==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
  else if(c==='"')q=true;else if(c===','||c==='\t'){row.push(cur);cur=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=c}
  if(cur||row.length){row.push(cur);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()))}
const COLMAP={url:/permalink|퍼머링크|고유\s*링크|게시물\s*링크|^링크$|url/i,date:/publish\s*time|게시\s*시간|게시\s*날짜|업로드|date|날짜/i,desc:/description|설명|캡션|caption|title|제목/i,type:/post\s*type|게시물\s*유형|유형|type/i,
  views:/^views$|조회|plays|재생/i,reach:/reach|도달/i,impressions:/impressions|노출/i,likes:/likes|좋아요|reactions/i,comments:/comments|댓글/i,shares:/shares|공유/i,saves:/saves|저장/i,follows:/follows|팔로우/i,reposts:/repost|리포스트/i,account:/account\s*username|계정\s*사용자\s*이름|username/i};
function mapCols(head){const m={};head.forEach((h,i)=>{h=h.trim();for(const k in COLMAP){if(m[k]===undefined&&COLMAP[k].test(h)){m[k]=i;break}}});return m}
const numv=v=>{v=String(v||'').replace(/[,\s]/g,'');return /^\d+(\.\d+)?$/.test(v)?+v:0};
function ymdOf(v){const m=String(v||'').match(/(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');const m2=String(v||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m2?m2[3]+'-'+m2[1].padStart(2,'0')+'-'+m2[2].padStart(2,'0'):''}
function bulkAdd(){
  openModal(head('링크 여러 개 · 파일로 한 번에 추가','하나하나 긁어 오지 않아도 돼요. 이미 있는 게시물은 알아서 건너뛰어요.')+`
  <div class="stack" style="gap:16px">
    <div class="card" style="background:var(--s2)"><h4>① 내 인스타 릴스 링크 한 번에 모으기 (컴퓨터)</h4>
      <ol class="sm" style="margin:8px 0 0 18px;line-height:1.9">
        <li>아래 버튼을 브라우저 <b>북마크 바로 끌어다 놓아요</b> (Ctrl+Shift+B로 북마크 바 켜기)</li>
        <li>인스타그램 웹에서 내 프로필 → <b>릴스</b> 탭을 열어요 (게시물 탭에서 누르면 카드뉴스도 모여요)</li>
        <li>북마크의 <b>📎 릴스 링크 모으기</b>를 눌러요 → 자동으로 끝까지 내리면서 링크를 모아요</li>
        <li>다 모이면 <b>복사하고 닫기</b> → 아래 칸에 붙여 넣기</li></ol>
      <div class="row" style="margin-top:10px"><a class="btn pri" id="grab" href="#" draggable="true" title="북마크 바로 끌어다 놓으세요">📎 릴스 링크 모으기</a><span class="sm mut">← 누르지 말고 끌어다 놓기</span></div></div>
    <div><h4>② 링크 붙여 넣기</h4><textarea id="bkL" rows="6" placeholder="링크를 줄마다, 또는 아무렇게나 붙여 넣어도 링크만 골라내요"></textarea>
      <div class="form" style="margin-top:8px"><label class="f">업로드 계정<select id="bkC"><option value="mine">내 계정</option><option value="other">남의 계정 (공식·브랜드·단체)</option></select></label><label class="f">계정 이름 (선택)<input id="bkA" placeholder="@이현저현"></label></div></div>
    <div class="card" style="background:var(--s2)"><h4>③ 또는 인사이트 파일(CSV)로 링크 + 숫자까지 한 번에</h4>
      <p class="sm" style="margin-top:6px;line-height:1.8">메타 비즈니스 스위트(business.facebook.com) → <b>인사이트 → 콘텐츠</b> → 인스타그램 선택 → 기간 정하고 <b>내보내기(CSV)</b>. 받은 파일을 넣으면 링크 · 날짜 · 설명 · 조회수 · 좋아요 · 저장 · 공유가 한 번에 들어가요. (프로페셔널 계정 필요)</p>
      <input type="file" id="bkF" accept=".csv,.tsv,text/csv" style="margin-top:8px"></div>
    <div id="bkLog" class="sm mut"></div></div>
  <div class="mfoot"><span></span><div class="row"><button class="btn" data-close>닫기</button><button class="btn pri" id="bkGo">추가하기</button></div></div>`,{wide:true});
  const g=$('#grab');g.setAttribute('href',GRAB);g.onclick=e=>{e.preventDefault();toast('누르지 말고 북마크 바로 끌어다 놓아 주세요')};
  const have=new Set(S.works.map(w=>w.url&&normURL(w.url)).filter(Boolean));
  const add=(o)=>{const u=normURL(o.url);if(!u||have.has(u))return false;have.add(u);
    const t=(o.desc||'').split(/\n/)[0].replace(/#\S+/g,'').trim().slice(0,40);
    const w={id:St.uid(),title:t||((o.kind||kindOf(u))==='릴스/숏폼'?'릴스':'게시물')+(o.date?' '+o.date.slice(2).replace(/-/g,'.'):' '+u.match(/\/([\w-]+)\/?$/)[1].slice(0,6)),
      kind:o.kind||kindOf(u),platform:platOf(u),channel:$('#bkC').value,account:$('#bkA').value.trim(),url:u,uploadDate:o.date||'',caption:o.desc||'',public:false,images:[],formats:[],metrics:[]};
    if(o.m&&Object.values(o.m).some(Boolean))w.metrics.push(Object.assign({date:today()},o.m));
    S.works.push(w);return true};
  $('#bkF').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rows=parseCSV(await f.text());if(rows.length<2){toast('파일에서 내용을 못 찾았어요');return}
    const cm=mapCols(rows[0]);
    /* 링크 열이 없으면: 게시 날짜(+제목)로 기존 제작물을 찾아 숫자만 채움 */
    if(cm.url===undefined){if(cm.date===undefined){toast('파일에 링크나 날짜 열이 없어요');return}
      let ok=0;const miss=[];for(const r of rows.slice(1)){const d=ymdOf(r[cm.date]);if(!d)continue;const t=(r[cm.desc]||'').trim();
        let C=S.works.filter(w=>w.uploadDate===d);if(C.length>1&&t){const key=t.replace(/\s/g,'').slice(0,6);const C2=C.filter(w=>(w.title+(w.caption||'')).replace(/\s/g,'').includes(key));if(C2.length)C=C2}
        const m={};['views','reach','likes','comments','shares','saves','follows','reposts'].forEach(k=>{if(cm[k]!==undefined){const v=numv(r[cm[k]]);if(v)m[k]=v}});
        if(C.length===1&&Object.keys(m).length){C[0].metrics=C[0].metrics||[];C[0].metrics.push(Object.assign({date:today()},m));ok++}else miss.push(d+(t?' '+t:''))}
      St.save('works');$('#bkLog').textContent=`${ok}개에 인사이트 숫자를 넣었어요`+(miss.length?` · 못 찾은 것: ${miss.join(', ')}`:'');toast(`${ok}개 입력했어요`);V.works.render();return}
    let n=0,skip=0,upd=0;for(const r of rows.slice(1)){const url=(r[cm.url]||'').trim();if(!/^https?:/.test(url))continue;
      const m={};['views','reach','likes','comments','shares','saves','follows','reposts'].forEach(k=>{if(cm[k]!==undefined){const v=numv(r[cm[k]]);if(v)m[k]=v}});
      if(!m.views&&cm.impressions!==undefined){const v=numv(r[cm.impressions]);if(v)m.views=v}
      const u=normURL(url);const ex=S.works.find(w=>w.url&&normURL(w.url)===u);
      if(ex){if(Object.keys(m).length){ex.metrics=ex.metrics||[];ex.metrics.push(Object.assign({date:today()},m));upd++}else skip++;continue}
      if(add({url,date:ymdOf(r[cm.date]),desc:r[cm.desc]||'',kind:kindOf(url,r[cm.type]),m}))n++;else skip++}
    St.save('works');$('#bkLog').textContent=`새로 ${n}개 추가 · 이미 있던 ${upd}개는 숫자만 업데이트${skip?` · ${skip}개 건너뜀`:''}`;toast(`${n}개 추가했어요`);V.works.render();};
  $('#bkGo').onclick=()=>{const urls=($('#bkL').value.match(/https?:\/\/[^\s"'<>]+/g)||[]).filter(u=>/instagram|tiktok|youtu/.test(u));
    if(!urls.length){toast('붙여 넣은 내용에서 인스타 · 틱톡 · 유튜브 링크를 못 찾았어요');return}
    let n=0;urls.forEach(u=>{if(add({url:u}))n++});St.save('works');closeModal();
    toast(`${n}개 추가했어요${urls.length-n?` (이미 있던 ${urls.length-n}개 건너뜀)`:''}`);WF.kind='';V.works.render()};
}
/* 여러 개 한 번에 */
function pickList(title,sub,items,cur){return new Promise(res=>{
  openModal(head(title,sub)+`<input id="plQ" placeholder="검색" style="margin-bottom:10px"><div id="plL" class="stack" style="gap:2px;max-height:50vh;overflow:auto"></div><div class="mfoot"><button class="btn ghost" id="plNone">연결 해제</button><button class="btn" data-close>취소</button></div>`);
  const draw=()=>{const q=$('#plQ').value.toLowerCase();$('#plL').innerHTML=items.filter(x=>!q||x[1].toLowerCase().includes(q)).map(([id,l,s2])=>`<button class="btn ghost" style="justify-content:flex-start;text-align:left;width:100%" data-pl="${id}"><span><b>${esc(l)}</b>${s2?`<span class="sm mut"> · ${esc(s2)}</span>`:''}</span></button>`).join('')||'<p class="sm mut">없어요</p>';
    $$('[data-pl]').forEach(b=>b.onclick=()=>{closeModal();res(b.dataset.pl)})};
  $('#plQ').oninput=draw;draw();$('#plNone').onclick=()=>{closeModal();res('')};
})}
async function bulk(a,L){
  const ids=[...WS.pick];const W=ids.map(id=>S.works.find(w=>w.id===id)).filter(Boolean);
  if(a==='all'){L.forEach(w=>WS.pick.add(w.id));wlist();return}
  if(!W.length){toast('먼저 제작물을 눌러 선택해 주세요');return}
  if(a==='career'){const id=await pickList(`활동 연결 · ${W.length}개`,'고른 활동에 한 번에 연결돼요',St.careerOrder(S.careers).map(c=>[c.id,c.title,St.fmtPeriod?St.fmtPeriod(c):(c.start||'')]));if(id===undefined)return;W.forEach(w=>w.careerId=id);toast(id?'활동에 연결했어요':'연결을 풀었어요')}
  else if(a==='collab'){if(!S.collabs.length){toast('협찬 화면에서 협찬 건을 먼저 추가해 주세요');return}const id=await pickList(`협찬 건 연결 · ${W.length}개`,'',S.collabs.map(c=>[c.id,c.brand,c.item||c.status||'']));if(id===undefined)return;W.forEach(w=>w.collabId=id);toast(id?'협찬 건에 연결했어요':'연결을 풀었어요')}
  else if(a==='tplin'){let T=S.works.filter(w=>w.template&&!WS.pick.has(w.id));
    if(!T.length){const first=W[0];if(!(await ask(`템플릿이 아직 없어요. 선택한 것 중 "${first.title}"을(를) 👑 템플릿으로 만들고 나머지 ${W.length-1}개를 묶을까요?`,'묶기')))return;first.template=true;first.templateId='';W.slice(1).forEach(w=>{w.templateId=first.id;w.template=false})}
    else{const id=await pickList('어느 템플릿에 묶을까요?','',T.map(t=>[t.id,'👑 '+t.title,'']));if(id===undefined)return;W.forEach(w=>{if(w.id!==id){w.templateId=id;w.template=false}})}
    toast('템플릿에 묶었어요')}
  else if(a==='tpl'){const on=!W.every(w=>w.template);W.forEach(w=>{w.template=on;if(on)w.templateId=''});toast(on?'👑 템플릿으로 표시했어요':'템플릿 표시를 풀었어요')}
  else if(a==='pub'){const on=!W.every(w=>w.public);W.forEach(w=>w.public=on);toast(on?'포트폴리오에 공개했어요':'비공개로 바꿨어요')}
  else if(a==='del'){if(!(await ask(`선택한 제작물 ${W.length}개를 삭제할까요? 되돌릴 수 없어요.`,'삭제',true)))return;const set=new Set(ids);S.works.splice(0,S.works.length,...S.works.filter(w=>!set.has(w.id)));S.works.forEach(w=>{if(set.has(w.templateId))w.templateId=''});WS.pick=new Set();toast('삭제했어요')}
  St.save('works');V.works.render();
}
const WFIELDS=(w={})=>[
  {k:'title',label:'제목',full:true},
  {k:'kind',label:'유형',t:'select',opts:St.WORK_KINDS},
  {k:'platform',label:'플랫폼 (대표)',t:'select',opts:St.PLATFORMS},
  {k:'xlinks',label:'다른 플랫폼에도 올렸다면 링크 (틱톡 · 유튜브 등, 줄마다 하나)',t:'textarea',full:true,ph:'https://www.tiktok.com/@...\nhttps://youtube.com/shorts/...'},
  {k:'channel',label:'업로드 계정',t:'select',opts:[['mine','내 계정'],['other','남의 계정 (공식·브랜드·단체)']]},
  {k:'account',label:'계정 이름',ph:'@olhyiioh'},
  {k:'url',label:'게시물 · 영상 링크 (붙여 넣으면 그대로 보여요)',full:true,ph:'인스타 게시물·릴스 · 틱톡 · 유튜브 · 구글 드라이브 링크'},
  {k:'uploadDate',label:'업로드 날짜',t:'date'},
  {k:'careerId',label:'이 제작물이 들어갈 활동',t:'select',opts:[['','없음'],...S.careers.slice().sort((a,b)=>(b.start||'')<(a.start||'')?-1:1).map(c=>[c.id,c.title.slice(0,40)])]},
  {k:'formats',label:'형식',t:'multi',opts:[...new Set([...St.FORMATS,...S.works.flatMap(w=>w.formats||[])])],add:true,full:true},
  {k:'productId',label:'사용 제품',t:'select',opts:[['','없음'],...S.products.map(p=>[p.id,p.brand?p.brand+' '+p.name:p.name])]},
  {k:'collabId',label:'협업 브랜드',t:'select',opts:[['','없음'],['__new','+ 새 브랜드 추가'],...S.collabs.map(c=>[c.id,c.brand])]},
  {k:'template',label:'👑 템플릿(틀)으로 만든 원본이에요',t:'toggle'},
  {k:'tplCount',label:'👑 이 템플릿으로 올린 게시물 수',t:'number'},
  {k:'tplPeriod',label:'👑 운영 기간',ph:'예: 2025.03 ~ 2025.11'},
  {k:'tplTotal',label:'👑 총 조회수 (인사이트 전체 합계)',t:'number'},
  {k:'tplTime',label:'👑 제작 시간 변화',ph:'예: 한 편 3시간 → 40분'},
  {k:'tplBest',label:'👑 대표작 1~3개 (줄마다 "링크 조회수")',t:'textarea',full:true,ph:'https://www.instagram.com/p/AAA/ 12000'},
  {k:'templateId',label:'이 템플릿으로 만든 게시물이에요',t:'select',opts:[['','아니에요'],...S.works.filter(x=>x.template&&x.id!==w.id).map(x=>[x.id,'👑 '+x.title.slice(0,36)])]},
  {k:'thumbRatio',label:'링크 썸네일: 게시물 사진 비율 (어색하면 바꿔 보세요)',t:'select',opts:[['','자동 (카드뉴스 3:4 · 릴스 9:16)'],['3:4','3:4'],['4:5','4:5'],['1:1','1:1'],['9:16','9:16']]},
  {k:'images',label:'사진으로 넣기 (링크가 안 될 때만 · 순서대로)',t:'files',accept:'image/*',full:true},
  ...(w.video?[{k:'video',label:'예전에 올린 영상 파일 (링크를 넣었으면 ✕로 지워도 돼요)',t:'file',accept:'video/*'}]:[]),
  {k:'thumb',label:'썸네일',t:'file',accept:'image/*'},
  {k:'plans',label:'기획안 · 콘티 (나만 봄)',t:'files',full:true},
  {k:'caption',label:'캡션',t:'textarea',full:true},
  {k:'hashtags',label:'해시태그',full:true,ph:'#스킨케어 #수분크림'},
  {k:'public',label:'포트폴리오에 공개',t:'toggle'}
];
function edit(w){
  const ex=w.id?S.works.find(x=>x.id===w.id):null;
  const v=Object.assign({kind:'릴스/숏폼',platform:'인스타그램',channel:'mine',account:(S.profile.sns[0]||{}).handle||'',uploadDate:today(),public:true},w);
  openModal(head(ex?'제작물 수정':'제작물 추가','링크만 넣어도 돼요. 나머지는 나중에 채워도 괜찮아요.')+form(WFIELDS(v),v)+`<div class="card mx" style="background:var(--s2);margin-top:14px"><div class="row between"><div><h3>성과 숫자 <span class="sm dim">(선택)</span></h3><p class="sm mut">${ex?'새로 확인한 숫자를 기록해요. 지난 기록은 제작물 상세 화면에 있어요.':'지금 아는 숫자만 넣어도 돼요. 같은 영상을 틱톡에도 올렸으면 줄을 추가해요.'}</p></div><button type="button" class="btn sm" id="mxAdd">+ 다른 플랫폼 숫자</button></div><div id="mxRows" class="stack" style="gap:8px;margin-top:10px"></div><p class="sm dim" style="margin-top:6px">날짜는 오늘로 자동 기록돼요</p></div>
  <div class="card" style="background:var(--s2);margin-top:14px"><h3>포트폴리오 케이스 <span class="sm dim">(선택 · 나중에 써도 돼요)</span></h3><div class="form" style="grid-template-columns:1fr;margin-top:8px">
    <label class="f full">What · 무엇을, 왜 만들었나요<textarea id="wc_goal" rows="2">${esc(v.goal||'')}</textarea></label>
    <label class="f full">How · 내가 구체적으로 한 일<textarea id="wc_how" rows="2">${esc(v.how||'')}</textarea></label>
    <label class="f full">Result · 숫자가 말해 주는 것<textarea id="wc_meaning" rows="2">${esc(v.meaning||'')}</textarea></label>
    <label class="f full">Next · 다음엔 이렇게<textarea id="wc_next" rows="2">${esc(v.next||'')}</textarea></label></div></div><div class="mfoot"><span></span><div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="wSave">저장</button></div></div>`,{wide:true});
  wireForm();
  /* 시안대로: 왼쪽(링크 · 미리보기 · 들어갈 활동 · 공개) / 오른쪽(기본 · 성과 숫자 · 케이스), 덜 쓰는 칸은 '더 보기'로 */
  {const WH=['xlinks','account','productId','collabId','template','tplCount','tplPeriod','tplTotal','tplTime','tplBest','templateId','thumbRatio','video','plans','caption','hashtags','thumb'];
    const box=k=>{const e=$('#ff_'+k)||document.querySelector(`#mbody [data-drop="${k}"]`);return e&&(e.closest('.f')||e.closest('label'))};
    const extra=WH.map(box).filter(Boolean);extra.forEach(e=>{e.hidden=true;e.classList.add('wx-more')});
    const mb=$('#mbody');const fm=mb.querySelector('.form');const mx=mb.querySelector('.card.mx');const cs=mx&&mx.nextElementSibling;
    const grid=document.createElement('div');grid.className='wdx';const Lc=document.createElement('aside');Lc.className='wdx-l';const Rc=document.createElement('div');Rc.className='wdx-r';
    const prev=document.createElement('div');prev.className='wprev';
    const drawPrev=()=>{const u=($('#ff_url')||{}).value||'';const th=St.linkThumb&&St.linkThumb(u);prev.innerHTML=th?`<img src="${esc(th)}" alt="">`:`<span>${u?'링크 미리보기는 저장 후에 보여요':'링크를 넣으면 여기 썸네일이 보여요'}</span>`};
    ['url','careerId'].forEach(k=>{const e=box(k);if(e)Lc.appendChild(e)});Lc.insertBefore(prev,Lc.children[1]||null);
    ['images','public'].forEach(k=>{const e=box(k);if(e)Lc.appendChild(e)});
    const more=document.createElement('button');more.type='button';more.className='linkbtn';more.textContent='덜 쓰는 칸 더 보기 (캡션 · 템플릿 · 협업 브랜드 등)';more.onclick=()=>{const on=extra[0]&&extra[0].hidden;extra.filter(e=>e.classList.contains('wx-more')).forEach(e=>e.hidden=!on);more.textContent=on?'덜 쓰는 칸 접기':'덜 쓰는 칸 더 보기 (캡션 · 템플릿 · 협업 브랜드 등)'};
    const h=t=>{const x=document.createElement('h3');x.className='wdx-h';x.innerHTML=t;return x};
    if(fm){fm.before(grid);Rc.append(h('기본 <small>제목과 형식만 있으면 충분해요</small>'),fm,more)}if(mx)Rc.appendChild(mx);if(cs&&cs.classList.contains('card'))Rc.appendChild(cs);
    grid.append(Lc,Rc);drawPrev();const ui=$('#ff_url');if(ui)ui.addEventListener('change',drawPrev)}
  /* 성과 숫자를 저장과 한 번에: 플랫폼마다 한 줄 */
  let MX=[{p:v.platform,d:today(),m:{}}],mxTouched=false;
  const mxKeys=()=>{const K=St.metricsFor(($('#ff_kind')||{}).value||v.kind);const pick=['views','likes','saves','shares','completion','comments'].filter(k=>K.includes(k)).slice(0,5);return pick.length?pick:K.slice(0,5)};
  const mxRead=()=>{$$('#mxRows .mxr').forEach((r,i)=>{const o=MX[i];if(!o)return;o.p=r.querySelector('[data-mp]').value;o.d=today();r.querySelectorAll('[data-mk]').forEach(inp=>{o.m[inp.dataset.mk]=inp.value})})};
  const mxDraw=()=>{const K=mxKeys();const P=[...new Set([...St.PLATFORMS])];
    $('#mxRows').innerHTML=MX.map((o,i)=>`<div class="mxr"><label class="f"><span>플랫폼</span><select data-mp>${[o.p,...P].filter((x,j,a)=>x&&a.indexOf(x)===j).map(p=>`<option ${p===o.p?'selected':''}>${esc(p)}</option>`).join('')}</select></label>${K.map(k=>`<label class="f"><span>${esc(St.METRICS[k]||k)}</span><input data-mk="${k}" type="number" inputmode="decimal" step="any" value="${esc(o.m[k]||'')}"></label>`).join('')}${i?`<button type="button" class="btn ghost sm" data-mxx="${i}" aria-label="이 줄 빼기">×</button>`:''}</div>`).join('');
    $$('#mxRows [data-mxx]').forEach(b=>b.onclick=()=>{mxRead();MX.splice(+b.dataset.mxx,1);mxDraw()});
    const s0=$('#mxRows .mxr [data-mp]');if(s0)s0.onchange=()=>{mxTouched=true}};
  mxDraw();
  $('#mxAdd').onclick=()=>{mxRead();const used=MX.map(o=>o.p);MX.push({p:St.PLATFORMS.find(p=>!used.includes(p))||'틱톡',d:today(),m:{}});mxDraw()};
  if($('#ff_kind'))$('#ff_kind').addEventListener('change',()=>{mxRead();mxDraw()});
  if($('#ff_platform'))$('#ff_platform').addEventListener('change',e=>{if(!mxTouched){mxRead();MX[0].p=e.target.value;mxDraw()}});
  $('#ff_url').addEventListener('change',e=>{const u=e.target.value;if(/tiktok/.test(u))$('#ff_platform').value='틱톡';else if(/youtu/.test(u))$('#ff_platform').value='유튜브';else if(/instagram/.test(u))$('#ff_platform').value='인스타그램';const m=u.match(/instagram\.com\/([\w.]+)\/(?:p|reel)/);if(m)$('#ff_account').value='@'+m[1]});
  $('#ff_channel').onchange=e=>{if(e.target.value==='other'&&$('#ff_account').value===(S.profile.sns[0]||{}).handle)$('#ff_account').value=''};
  /* 새 브랜드 칸: '+ 새 브랜드 추가'를 고르면 바로 아래에 펼쳐짐 */
  const cs=$('#ff_collabId');if(cs){const box=document.createElement('div');box.className='newbrand';box.hidden=true;box.style.cssText='grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;padding:12px;border-radius:12px;background:var(--s2)';
    box.innerHTML=`<label class="f">브랜드 이름<input id="nbName" placeholder="예: 아비브"></label><label class="f">카테고리<input id="nbCat" placeholder="예: 스킨케어"></label><label class="f">제공 내용 · 제품<input id="nbItem" placeholder="예: 어성초 패드 제품 제공"></label><label class="f">유가 협업<select id="nbPaid"><option value="">아니요 (제품 제공)</option><option value="1">네 (원고료 있음)</option></select></label>`;
    (cs.closest('.f')||cs).after(box);const tg=()=>{box.hidden=cs.value!=='__new';if(!box.hidden)$('#nbName').focus()};cs.addEventListener('change',tg);}
  /* 👑 템플릿 시리즈: 이 제작물이 대표, 나머지 회차는 인사이트 숫자만 → 편수 · 평균 자동 */
  let EP=(v.eps||[]).map(e=>Object.assign({},e));
  const tg0=$('#ff_template');if(tg0){
    const bx=k=>{const e=$('#ff_'+k);return e&&(e.closest('.f')||e.closest('label'))};
    const card=document.createElement('div');card.className='card tplc';card.style.cssText='background:var(--s2);margin-top:14px';
    card.innerHTML=`<h3>👑 템플릿 시리즈 <span class="sm dim">(선택)</span></h3><p class="sm mut">같은 틀로 계속 만든 콘텐츠면 켜요. 이 제작물이 대표로 보이고, 나머지 회차는 인사이트 숫자만 넣으면 편수와 평균이 자동으로 계산돼요.</p><div class="tplc-t"></div><div class="tplc-b"><div class="tplc-sum" id="epSum"></div><div id="epRows"></div><div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn sm" id="epAdd">+ 회차 추가</button><label class="row sm" style="gap:6px;cursor:pointer"><input type="checkbox" id="epOn" ${v.tplOngoing?'checked':''}> 지금도 계속 만드는 중 (편수를 '6+편'처럼 이상으로 표시)</label></div><div class="form tplc-f" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:10px"></div></div>`;
    const mx=$('#mbody .card.mx');if(mx)mx.after(card);else ($('#mbody .wdx-r')||$('#mbody')).appendChild(card);
    const tb=bx('template');if(tb){tb.hidden=false;tb.classList.remove('wx-more');card.querySelector('.tplc-t').appendChild(tb)}
    ['tplPeriod','tplTime'].forEach(k=>{const e=bx(k);if(e){e.hidden=false;e.classList.remove('wx-more');e.style.display='';card.querySelector('.tplc-f').appendChild(e)}});
    const K=[['v','조회'],['l','좋아요'],['s','저장'],['sh','공유']];
    const epRead=()=>$$('#epRows .epr').forEach((r,i)=>{r.querySelectorAll('[data-ek]').forEach(inp=>{EP[i][inp.dataset.ek]=inp.value.replace(/,/g,'').trim()})});
    const repM=()=>{const r=$('#mxRows .mxr');const o={};if(r)r.querySelectorAll('[data-mk]').forEach(i=>{o[i.dataset.mk]=i.value});const L=ex?latest(ex):{};const g=(a,b)=>+String(o[a]||'').replace(/,/g,'')||+L[a]||0;return {v:g('views'),l:g('likes'),s:g('saves'),sh:g('shares')}};
    const sum=()=>{epRead();const rows=[repM(),...EP.filter(e=>K.some(([k])=>e[k]!==''&&e[k]!=null)).map(e=>({v:+e.v||0,l:+e.l||0,s:+e.s||0,sh:+e.sh||0}))];const av=k=>{const R=rows.filter(r=>r[k]>0);return R.length?Math.round(R.reduce((a,r)=>a+r[k],0)/R.length):0};
      $('#epSum').innerHTML=`<b>${rows.length}${$('#epOn').checked?'+':''}편</b> <span class="mut">(대표 포함)</span> · 평균 조회 <b>${fmtN(av('v'))}</b> · 평균 저장 <b>${fmtN(av('s'))}</b> · 평균 공유 <b>${fmtN(av('sh'))}</b>`};
    const epDraw=()=>{$('#epRows').innerHTML=EP.map((e,i)=>`<div class="epr"><span class="epn">${i+2}편</span>${K.map(([k,l])=>`<label class="f"><span>${l}</span><input data-ek="${k}" type="text" inputmode="numeric" value="${esc(e[k]==null?'':String(e[k]))}"></label>`).join('')}<button type="button" class="btn ghost sm" data-epx="${i}" aria-label="${i+2}편 빼기">×</button></div>`).join('');
      $$('#epRows [data-epx]').forEach(b=>b.onclick=()=>{epRead();EP.splice(+b.dataset.epx,1);epDraw()});$$('#epRows input').forEach(x=>x.addEventListener('input',sum));sum()};
    $('#epAdd').onclick=()=>{epRead();EP.push({v:'',l:'',s:'',sh:''});epDraw();const L=$$('#epRows .epr input');if(L.length)L[L.length-4].focus()};
    $('#epOn').onchange=sum;$('#mxRows').addEventListener('input',sum);
    const sh=()=>{card.querySelector('.tplc-b').hidden=!tg0.checked};tg0.addEventListener('change',()=>{sh();if(tg0.checked&&!EP.length){EP.push({v:'',l:'',s:'',sh:''});epDraw()}});epDraw();sh()}
  if(v.links&&v.links.length&&$('#ff_xlinks'))$('#ff_xlinks').value=v.links.map(x=>x.url).join('\n');
  $('#wSave').onclick=()=>{const d=collect(WFIELDS(v));if(!d.title){toast('제목을 적어주세요');return}
    /* 다른 플랫폼 링크 */
    const xs=(String(d.xlinks||'').match(/https?:\/\/[^\s"'<>]+/g)||[]);delete d.xlinks;
    d.links=xs.map(u=>({url:u,platform:/tiktok/.test(u)?'틱톡':/youtu/.test(u)?'유튜브':/instagram/.test(u)?'인스타그램':'기타'}));
    /* 새 브랜드 */
    if(d.collabId==='__new'){const nm=$('#nbName').value.trim();if(!nm){toast('브랜드 이름을 적어주세요');return}
      const done=St.COLLAB_ST.includes(St.L('완료'))?St.L('완료'):St.COLLAB_ST[St.COLLAB_ST.length-1];
      const c={id:St.uid(),brand:nm,category:$('#nbCat').value.trim(),item:$('#nbItem').value.trim(),paid:!!$('#nbPaid').value,status:done,date:(d.uploadDate||today()).slice(0,7),careerId:d.careerId||'',workIds:[],public:true};
      S.collabs.push(c);d.collabId=c.id;St.save('collabs');toast(`'${nm}' 브랜드도 협업 목록에 추가했어요`)}
    const prevC=ex?ex.collabId:'';
    if($('#epRows')){$$('#epRows .epr').forEach((r,i)=>r.querySelectorAll('[data-ek]').forEach(inp=>{EP[i][inp.dataset.ek]=inp.value.replace(/,/g,'').trim()}));d.eps=d.template?EP.filter(e=>['v','l','s','sh'].some(k=>e[k]!==''&&e[k]!=null)):[];d.tplOngoing=!!(d.template&&$('#epOn').checked)}
    if(ex)Object.assign(ex,d);else{const n=Object.assign({id:St.uid(),metrics:[],rating:0,tried:'',regret:'',next:'',insight:''},d);S.works.push(n);w.id=n.id}
    const wid=ex?ex.id:w.id;
    {const tg=S.works.find(x=>x.id===wid);if(tg)['goal','how','meaning','next'].forEach(k=>{const el=$('#wc_'+k);if(el)tg[k]=el.value.trim()})}
    {mxRead();const tgt=S.works.find(x=>x.id===wid);if(tgt)MX.forEach(o=>{const r={date:o.d||today(),platform:o.p||tgt.platform};let n=0;for(const k in o.m){const val=String(o.m[k]).replace(/,/g,'').trim();if(val!==''&&!isNaN(+val)){r[k]=+val;n++}}if(n)(tgt.metrics=tgt.metrics||[]).push(r)})}
    if(prevC!==d.collabId){S.collabs.forEach(c=>{if(c.id===prevC)c.workIds=(c.workIds||[]).filter(x=>x!==wid)});const c=S.collabs.find(x=>x.id===d.collabId);if(c&&!(c.workIds||[]).includes(wid))c.workIds=[...(c.workIds||[]),wid];St.save('collabs')}
    St.save('works');closeModal();toast('저장했어요');if(location.hash==='#works')V.works.render();if(w._after)w._after(w.id)};
}
async function detail(id){
  const w=S.works.find(x=>x.id===id);if(!w)return;
  const imgs=[];for(const i of w.images||[])imgs.push(await St.fileURL(i));
  const vid=w.video?await St.fileURL(w.video):'';
  const plans=[];for(const p of w.plans||[]){const f=await St.getFile(p);if(f)plans.push({n:f.name,u:await St.fileURL(p)})}
  const ms=(w.metrics||[]).slice().sort((a,b)=>a.date<b.date?-1:1);const m=latest(w);
  const car=S.careers.find(c=>c.id===w.careerId),prod=S.products.find(p=>p.id===w.productId);const MK=St.metricsFor(w.kind);
  openModal(head(w.title,`${esc(w.kind||'')} · ${esc(w.platform||'')} · ${chanL(w.channel)} ${esc(w.account||'')} · ${fmtD(w.uploadDate)}`)+`
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;align-items:start">
    <div class="stack">${media(w.url,imgs,vid)||'<div class="empty">게시물 링크를 넣거나 사진을 올리면 여기서 볼 수 있어요</div>'}
      ${w.template?(()=>{const K=S.works.filter(x=>x.templateId===w.id);const t=St.tplStats(w);return `<div class="card tplbox"><h4>👑 템플릿 운영 기록</h4><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px;margin:10px 0">${[[t.count+(t.ongoing?'+':'')+'편',t.ongoing?'지금도 발행 중':'운영 게시물'],[fmtN(t.avg),'평균 조회'],t.avgS?[fmtN(t.avgS),'평균 저장']:null,t.avgSh?[fmtN(t.avgSh),'평균 공유']:null,[fmtN(t.total),'총 조회수'],t.period?[t.period,'운영 기간']:null,t.time?[t.time,'제작 시간']:null].filter(Boolean).map(([v,l])=>`<div><b style="font-size:17px">${esc(String(v))}</b><div class="sm mut">${l}</div></div>`).join('')}</div>${t.best.length?`<div class="sm"><b>대표작</b> ${t.best.map((b,i)=>`<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.title||('대표작 '+(i+1)))}${b.views?' · '+fmtN(b.views):''} ↗</a>`).join(' · ')}</div>`:'<p class="sm mut">수정 창에서 게시물 수 · 총 조회수 · 대표작을 적으면 여기와 포트폴리오에 나와요.</p>'}<h4 style="margin-top:12px">묶인 게시물 ${K.length}개</h4>${K.length?`<div class="stack" style="gap:4px;margin-top:8px">${K.map(x=>`<button class="btn ghost sm" style="justify-content:space-between;width:100%" data-kid="${x.id}"><span>${esc(x.title)}</span><span class="mut">${fmtD(x.uploadDate)} · ${fmtN(+latest(x).views||0)}</span></button>`).join('')}</div>`:'<p class="sm mut" style="margin-top:6px">제작물 화면에서 "여러 개 선택 → 템플릿에 묶기"로 넣을 수 있어요</p>'}</div>`})():''}
      ${(w.links||[]).length?`<div class="row" style="gap:6px">${w.links.map(x=>`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.platform)}에서 보기 ↗</a>`).join('')}</div>`:''}
      ${w.templateId&&S.works.find(x=>x.id===w.templateId)?`<button class="btn sm ghost" data-kid="${w.templateId}">👑 템플릿: ${esc(S.works.find(x=>x.id===w.templateId).title)}</button>`:''}
      ${w.caption?`<div class="card" style="background:var(--s2)"><h4>캡션</h4><p class="sm" style="white-space:pre-wrap;margin-top:6px">${esc(w.caption)}</p>${w.hashtags?`<p class="sm" style="color:var(--ac2)">${esc(w.hashtags)}</p>`:''}</div>`:''}
      ${plans.length?`<div class="card" style="background:var(--s2)"><h4>기획안 · 콘티 ${w.showPlans?'<span class="tag ac">공개</span>':'<span class="tag">나만 봄</span>'}</h4><div class="stack" style="margin-top:8px;gap:4px">${plans.map(p=>`<a href="${p.u}" target="_blank" rel="noopener" class="sm">${esc(p.n)}</a>`).join('')}</div></div>`:''}
      <div class="row" style="gap:4px">${(w.formats||[]).map(f=>`<span class="tag ac">${esc(f)}</span>`).join('')}${car?`<span class="tag">경력: ${esc(car.title.slice(0,24))}</span>`:''}${prod?`<span class="tag">제품: ${esc(prod.name)}</span>`:''}</div>
    </div>
    <div class="stack">
      <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${MK.slice(0,5).map(k=>[St.METRICS[k],m[k]]).concat([['참여율',engagement(w).toFixed(1)+'%']]).map(([l,v])=>`<div class="card kpi" style="padding:12px"><div class="l">${l}</div><div class="v" style="font-size:20px">${typeof v==='string'?v:fmtN(v||0)}</div></div>`).join('')}</div>
      <div class="card" style="background:var(--s2)"><div class="row between"><h3>성과 입력</h3><button class="btn sm" id="mShot">인사이트 캡처로 입력</button></div>
        <label class="f" style="margin-top:10px">어느 플랫폼 숫자인가요?<select id="m_platform">${[w.platform,...(w.links||[]).map(x=>x.platform),...St.PLATFORMS].filter((x,i,a)=>x&&a.indexOf(x)===i).map(p=>`<option>${esc(p)}</option>`).join('')}</select></label>
        ${Object.keys(St.platLatest(w)).length>1?`<p class="sm" style="margin-top:6px">${Object.entries(St.platLatest(w)).map(([p,x])=>`<b>${esc(p)}</b> 조회 ${fmtN(+x.views||0)}`).join(' · ')} <span class="dim">(따로 집계돼요)</span></p>`:''}
        <div class="form" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px">${[['date','날짜','date'],...MK.map(k=>[k,St.METRICS[k]])].map(([k,l,t])=>`<label class="f">${l}<input id="m_${k}" type="${t||'number'}" inputmode="decimal" step="any" ${k==='date'?`value="${today()}"`:''}></label>`).join('')}<div class="f" style="align-self:end"><button class="btn pri" id="mAdd">추가</button></div></div>
        ${ms.length?`<div class="scroll" style="margin-top:12px"><table><thead><tr><th>날짜</th>${MK.slice(0,5).map(k=>`<th class="r">${St.METRICS[k]}</th>`).join('')}<th></th></tr></thead><tbody>${ms.map((x,i)=>`<tr><td class="nowrap">${fmtD(x.date)} <select data-mpl="${i}" aria-label="이 숫자의 플랫폼" style="width:auto;padding:2px 6px;font-size:12px">${[x.platform||w.platform,...St.PLATFORMS].filter((y,j,a)=>y&&a.indexOf(y)===j).map(p=>`<option ${p===(x.platform||w.platform)?'selected':''}>${esc(p)}</option>`).join('')}</select></td>${MK.slice(0,5).map(k=>`<td class="r">${x[k]!=null?fmtN(x[k]):'-'}</td>`).join('')}<td><button class="btn ghost sm" data-mx="${i}" aria-label="삭제">×</button></td></tr>`).join('')}</tbody></table></div>`:''}</div>
      <div class="card" style="background:var(--s2)"><h3>셀프 평가 ${w.showReview?'<span class="tag ac">공개</span>':'<span class="tag">나만 봄</span>'}</h3><div class="form" style="margin-top:10px">${form([{k:'rating',label:'별점',t:'stars',full:true},{k:'tried',label:'새롭게 시도한 점 (포폴 공개)',t:'textarea',full:true},{k:'regret',label:'아쉬운 점',t:'textarea'},{k:'next',label:'다음 개선 방향',t:'textarea'}],w).replace(/^<div class="form">|<\/div>$/g,'')}</div>
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm" id="rSave">평가 저장</button></div></div>
      <div class="card" style="background:var(--s2)"><div class="row between"><div><h3>포트폴리오 케이스</h3><p class="sm mut">What 무엇을 → How 어떻게 → Result 숫자의 의미 → Next 다음엔</p></div><button class="btn sm" id="cGen">AI로 초안 쓰기</button></div>
        <label class="switch" style="margin-top:10px"><input type="checkbox" id="cFeat" ${(S.settings.pfCases||[]).includes('w:'+w.id)||w.featured?'checked':''}> ⭐ 콘텐츠 칸에서 먼저 보이기</label>
        <div class="form" style="grid-template-columns:1fr;margin-top:8px">
          <label class="f">What · 무엇을, 왜 만들었나요 <span class="dim">(처음 보는 사람도 이해하게 1~2줄)</span><textarea id="c_goal" rows="2" placeholder="예: 신입생이 학교 밥집을 몰라 학식만 먹는 문제 → 홍보대사 계정으로 밥약 정보를 정리">${esc(w.goal||'')}</textarea></label>
          <label class="f">How · 내가 구체적으로 한 일 <span class="dim">(기획 의도)</span><textarea id="c_how" rows="2" placeholder="예: 저장을 부르도록 지도+가격을 한 장에, 첫 장은 질문형 카피">${esc(w.how||w.tried||'')}</textarea></label>
          <label class="f">Result · 숫자가 말해 주는 것 <span class="dim">(숫자만 쓰지 말고 해석)</span><textarea id="c_meaning" rows="2" placeholder="예: 저장 210회, 계정 평균의 3배 → 실용 정보형이 저장을 부른다는 걸 확인">${esc(w.meaning||w.insight||'')}</textarea></label>
          <label class="f">Next · 다음엔 이렇게 <span class="dim">(아쉬웠던 점이 있으면 원인과 개선 방향)</span><textarea id="c_next" rows="2" placeholder="예: 조회수 대비 팔로우 전환이 낮음 → 마지막 장에 시리즈 예고를 넣어 팔로우 유도">${esc(w.next||'')}</textarea></label></div>
        <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm pri" id="cSave">케이스 저장</button></div></div>
    </div></div>
  <div class="mfoot"><button class="btn ghost danger" id="wDel">삭제</button><div class="row"><label class="switch"><input type="checkbox" id="wPub" ${w.public?'checked':''}> 포폴 공개</label><label class="switch"><input type="checkbox" id="wRv" ${w.showReview?'checked':''}> 셀프 평가 공개</label><label class="switch"><input type="checkbox" id="wPl" ${w.showPlans?'checked':''}> 기획안 공개</label><button class="btn" id="wEdit">정보 수정</button></div></div>`,{wide:true});
  const rd=k=>{const v=$('#m_'+k).value;return v===''?undefined:(k==='date'?v:+v)};
  $$('[data-kid]').forEach(b=>b.onclick=()=>detail(b.dataset.kid));
  /* 포폴에 안 쓰는 칸 숨김 */
  $$('#mbody h3, #mbody h4').forEach(h=>{if(/셀프 평가|템플릿 운영 기록|^캡션|기획안/.test(h.textContent.trim())){const c=h.closest('.card');if(c)c.hidden=true}});
  $('#mAdd').onclick=()=>{const r={};['date',...MK].forEach(k=>{const v=rd(k);if(v!==undefined)r[k]=v});if(Object.keys(r).length<2){toast('숫자를 하나 이상 넣어주세요');return}if($('#m_platform')&&$('#m_platform').value!==w.platform)r.platform=$('#m_platform').value;(w.metrics=w.metrics||[]).push(r);St.save('works');detail(id)};
  $$('[data-mx]').forEach(b=>b.onclick=()=>{w.metrics=ms.filter((_,i)=>i!==+b.dataset.mx);St.save('works');detail(id)});
  /* 예전에 플랫폼 없이 넣은 숫자도 여기서 틱톡 등으로 바로 바꿀 수 있게 */
  $$('[data-mpl]').forEach(sel=>sel.onchange=()=>{ms[+sel.dataset.mpl].platform=sel.value;St.save('works');toast(sel.value+' 숫자로 바꿨어요');detail(id)});
  $('#mShot').onclick=e=>shot(e.target,r=>{for(const k in r)if($('#m_'+k)&&r[k]!=null)$('#m_'+k).value=r[k];toast('숫자를 채웠어요. 확인 후 추가를 누르세요')});
  $('#rSave').onclick=()=>{Object.assign(w,{rating:FS.rating,tried:$('#ff_tried').value,regret:$('#ff_regret').value,next:$('#ff_next').value});St.save('works');toast('평가 저장')};
  if($('#iSave'))$('#iSave').onclick=()=>{w.insight=$('#iTxt').value.trim();St.save('works');toast('저장')};
  $('#cFeat').onchange=e=>{w.featured=e.target.checked;const L=S.settings.pfCases=S.settings.pfCases||[];const k='w:'+w.id;if(w.featured){if(!L.includes(k))L.push(k)}else S.settings.pfCases=L.filter(x=>x!==k);St.save('settings');St.save('works');toast(w.featured?'콘텐츠 칸 앞쪽에 보여요':'앞쪽 고정을 풀었어요')};
  $('#cSave').onclick=()=>{['goal','how','meaning','next'].forEach(k=>w[k]=$('#c_'+k).value.trim());St.save('works');toast('케이스를 저장했어요')};
  $('#cGen').onclick=e=>withAI(e.target,async()=>{const others=S.works.filter(x=>x.id!==w.id&&latest(x).views);const avg=others.length?Math.round(St.totals(others).views/others.length):0;
    const r=await St.ai(`마케터 포트폴리오용 콘텐츠 케이스를 정리해 주세요. 과장 없이 사실만, 숫자에는 반드시 해석을 붙이고, 이현 본인 시점의 담백한 문장으로.\n제목: ${w.title}\n유형: ${w.kind} / ${w.platform} / ${w.channel==='other'?'기관·브랜드 계정':'개인 계정'}\n캡션: ${(w.caption||'').slice(0,300)}\n시도한 점: ${w.tried||''}\n아쉬운 점: ${w.regret||''}\n성과: ${JSON.stringify(latest(w))}\n내 다른 콘텐츠 평균 조회수: ${avg}\nJSON으로만: {"goal":"What 1~2문장","how":"How 1~2문장","meaning":"Result: 숫자+해석 1~2문장","next":"Next: 개선 방향 1문장"}`,{json:true});
    ['goal','how','meaning','next'].forEach(k=>{if(r&&r[k])$('#c_'+k).value=r[k]});toast('초안을 채웠어요. 다듬고 "케이스 저장"을 눌러 주세요')});
  if($('#iGen'))$('#iGen').onclick=e=>withAI(e.target,async()=>{const avg=St.totals(S.works.filter(x=>x.id!==w.id&&latest(x).views)).views/Math.max(1,S.works.filter(x=>x.id!==w.id&&latest(x).views).length);
    $('#iTxt').value=await St.ai(`포트폴리오용 콘텐츠 케이스 한 문단(2~3문장)을 써주세요. "어떤 형식/시도 → 어떤 결과(수치) → 배운 점" 순서. 과장 금지.\n제목: ${w.title}\n형식: ${(w.formats||[]).join(', ')}\n시도한 점: ${$('#ff_tried').value}\n성과: 조회 ${m.views||0}, 좋아요 ${m.likes||0}, 저장 ${m.saves||0}, 공유 ${m.shares||0}, 참여율 ${engagement(w).toFixed(1)}%\n내 다른 콘텐츠 평균 조회: ${Math.round(avg)||'자료 없음'}`)});
  $('#wPub').onchange=e=>{w.public=e.target.checked;St.save('works')};
  $('#wRv').onchange=e=>{w.showReview=e.target.checked;St.save('works')};$('#wPl').onchange=e=>{w.showPlans=e.target.checked;St.save('works')};
  $('#wEdit').onclick=()=>edit(w);
  $('#wDel').onclick=async()=>{if(await ask('이 제작물을 삭제할까요?','삭제',true)){S.works=S.works.filter(x=>x.id!==id);St.save('works');closeModal();if(location.hash==='#works')V.works.render()}};
}
/* 인사이트 캡처 읽기 */
async function shot(btn,cb){
  const fs=await pick('image/*',true);if(!fs.length)return;
  if(!St.aiReady()&&!(await St.claudeSample())){toast('캡처 읽기는 AI 연결이 필요해요. 관리자 › AI 연결');return}
  withAI(btn,async()=>{const r=await St.ai(`인스타그램/틱톡/유튜브 인사이트 화면 캡처입니다. 보이는 숫자를 읽어 JSON으로 주세요. 없는 값은 null. "1.2만"은 12000, "1.2K"는 1200으로 변환.\n{"views":조회수 또는 재생수,"impressions":노출,"reach":도달한 계정,"likes":좋아요,"comments":댓글,"saves":저장,"shares":공유(보내기),"reposts":리포스트,"follows":팔로우,"profile":프로필 방문,"watch":시청 시간(시간 단위),"avgView":평균 시청 시간(초 단위),"ctr":노출 클릭률(%),"subs":구독자 증가,"completion":끝까지 본 비율(%),"swipe":카드를 끝까지 넘긴 비율(%),"followers":총 팔로워(프로필 화면일 때)}`,{json:true,images:fs});cb(r)});
}
V.shot=shot;

/* ================= 성과 ================= */
const SF={chan:'',kind:'',gran:'month',range:12,a:'',b:''};
V.stats={render(){
  const W0=S.works.filter(w=>!SF.chan||w.channel===SF.chan);const W=W0.filter(w=>!SF.kind||w.kind===SF.kind);
  /* 플랫폼별 집계: 같은 영상이라도 인스타·틱톡 숫자를 각각 */
  const allP=[...new Set(W.flatMap(w=>St.platsOf(w)))];const plats=[...St.PLATFORMS.filter(p=>allP.includes(p)),...allP.filter(p=>!St.PLATFORMS.includes(p))];
  const pm=(w,p)=>St.platLatest(w)[p]||null;
  const ptot=p=>{const t={views:0,likes:0,comments:0,saves:0,shares:0,count:0};W.forEach(w=>{const m=pm(w,p);if(!m)return;t.count++;['views','likes','comments','saves','shares'].forEach(k=>t[k]+=+m[k]||0)});return t};
  const tot=St.totals(W);
  main().innerHTML=`<div class="ph"><div><h1>성과</h1><p>입력한 인사이트를 플랫폼별·기간별로 모아봐요</p></div>
    <div class="row"><div class="chips" id="sKind">${['',...St.WORK_KINDS].map(k=>`<button class="chip ${SF.kind===k?'on':''}" data-v="${esc(k)}">${k||'모든 유형'}</button>`).join('')}</div><div class="chips" id="sChan">${[['','전체 계정'],['mine','내 계정'],['other','남의 계정']].map(([k,l])=>`<button class="chip ${SF.chan===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div></div>
  <div class="kpis">
    <div class="card kpi" style="border-color:var(--ac)"><div class="l">전체 합산 조회</div><div class="v">${fmtN(tot.views)}</div><div class="sm dim">좋아요 ${fmtN(tot.likes)} · 저장 ${fmtN(tot.saves)} · 공유 ${fmtN(tot.shares)}</div></div>
    ${plats.map(p=>{const t=ptot(p);return `<div class="card kpi"><div class="l" style="color:${PLAT_C[p]}">${p}</div><div class="v">${fmtN(t.views)}</div><div class="sm dim">콘텐츠 ${t.count} · 좋아요 ${fmtN(t.likes)} · 댓글 ${fmtN(t.comments)}</div></div>`}).join('')}
  </div>
  ${byKind(W0)}
  <div class="card sec"><div class="row between"><div><h3>기간별 조회수</h3><p class="sm mut">업로드 시점 기준, 각 콘텐츠의 최신 수치 합계</p></div>
    <div class="row"><div class="chips" id="sGran">${[['week','주간'],['month','월별']].map(([k,l])=>`<button class="chip ${SF.gran===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div><select id="sRange" style="width:auto">${[[3,'최근 3개월'],[6,'최근 6개월'],[12,'최근 1년'],[0,'전체']].map(([k,l])=>`<option value="${k}" ${SF.range==k?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="fig" style="margin-top:12px"><canvas id="chTime"></canvas></div></div>
  <div class="grid g2 sec">
    <div class="card"><h3>형식별 평균 조회수</h3><p class="sm mut">어떤 형식이 내 계정에서 잘 되는지</p><div class="fig" style="margin-top:10px;min-height:240px"><canvas id="chFmt"></canvas></div></div>
    <div class="card"><div class="row between"><div><h3>계정 성장</h3><p class="sm mut">팔로워 추이와 마일스톤</p></div><div class="row"><button class="btn sm" id="fShot">캡처로 입력</button><button class="btn sm" id="fAdd">+ 팔로워 기록</button></div></div><div class="fig" style="margin-top:10px;min-height:240px"><canvas id="chFol"></canvas></div></div>
  </div>
  <div class="grid g2 sec">
    <div class="card"><h3>해시태그 성과</h3><p class="sm mut">2번 이상 쓴 태그의 평균 조회수</p><div id="hTbl" style="margin-top:10px"></div></div>
    <div class="card"><h3>형식 실험 비교</h3><p class="sm mut">두 콘텐츠를 나란히 놓고 비교해요</p><div class="row" style="margin-top:10px;flex-wrap:nowrap"><select id="cmpA">${opts(SF.a)}</select><select id="cmpB">${opts(SF.b)}</select></div><div id="cmpOut" style="margin-top:12px"></div></div>
  </div>`;
  /* 성과 화면은 포폴에 필요한 것만: 플랫폼별 숫자 · 기간별 조회수 · TOP 5 */
  $$('#main h3').forEach(h=>{if(/계정 성장|유형별 성과|형식별 평균|형식 실험|형식별 챔피언|해시태그|월간 베스트/.test(h.textContent)){const box=h.closest('.card');if(box)box.hidden=true}});
  $$('#main .grid').forEach(g=>{if(g.children.length&&[...g.children].every(x=>x.hidden))g.hidden=true});
  $('#sChan').onclick=e=>{const b=e.target.closest('.chip');if(b){SF.chan=b.dataset.v;V.stats.render()}};
  $('#sKind').onclick=e=>{const b=e.target.closest('.chip');if(b){SF.kind=b.dataset.v;V.stats.render()}};
  $('#sGran').onclick=e=>{const b=e.target.closest('.chip');if(b){SF.gran=b.dataset.v;V.stats.render()}};
  $('#sRange').onchange=e=>{SF.range=+e.target.value;V.stats.render()};
  $('#fAdd').onclick=()=>folAdd();$('#fShot').onclick=e=>shot(e.target,r=>folAdd(r.followers));
  $('#cmpA').onchange=e=>{SF.a=e.target.value;cmp()};$('#cmpB').onchange=e=>{SF.b=e.target.value;cmp()};
  /* 기간 차트 */
  const keyOf=d=>{if(SF.gran==='month')return d.slice(0,7);const x=St.parseD(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return St.ymd(x)};
  const from=SF.range?addDays(today(),-SF.range*30.4|0):'0000';
  const Wr=W.filter(w=>w.uploadDate&&w.uploadDate>=from);
  const keys=[...new Set(Wr.map(w=>keyOf(w.uploadDate)))].sort();
  if(keys.length){chart('chTime',{type:'bar',data:{labels:keys.map(k=>SF.gran==='month'?k.replace('-','.'):fmtD(k).slice(5)+' 주'),datasets:plats.map(p=>({label:p,data:keys.map(k=>Wr.filter(w=>keyOf(w.uploadDate)===k).reduce((s,w)=>s+(+((pm(w,p)||{}).views)||0),0)),backgroundColor:PLAT_C[p],borderRadius:4,stack:'v'}))},options:{scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,beginAtZero:true,ticks:{callback:v=>fmtN(v)}}}}})}else $('#chTime').parentElement.innerHTML='<div class="empty">제작물에 업로드 날짜와 조회수를 넣으면 그래프가 그려져요.</div>';
  const fs=St.formatStats(W);
  if(fs.length)chart('chFmt',{type:'bar',data:{labels:fs.map(f=>f.format+' ('+f.n+')'),datasets:[{label:'평균 조회',data:fs.map(f=>f.avg),backgroundColor:fs.map((_,i)=>i?'#bdb9b1':'#121212'),borderRadius:4}]},options:{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{callback:v=>fmtN(v)}},y:{grid:{display:false}}}}});else $('#chFmt').parentElement.innerHTML='<div class="empty">제작물에 형식 태그를 달면 비교돼요.</div>';
  const F=S.followers.slice().sort((a,b)=>a.date<b.date?-1:1);
  if(F.length){const fp=[...new Set(F.map(f=>f.platform))];const dates=[...new Set(F.map(f=>f.date))];
    chart('chFol',{type:'line',data:{labels:dates.map(d=>fmtD(d).slice(2)),datasets:fp.map(p=>({label:p,data:dates.map(d=>{const x=F.find(f=>f.platform===p&&f.date===d);return x?+x.count:null}),borderColor:PLAT_C[p]||'#121212',backgroundColor:PLAT_C[p]||'#121212',spanGaps:true,tension:.3,pointRadius:3}))}});
  }else $('#chFol').parentElement.innerHTML='<div class="empty">팔로워 수를 가끔 기록하면 성장 곡선이 그려져요.</div>';
  /* 해시태그 */
  const tg={};for(const w of W){const v=+latest(w).views;if(!v)continue;for(const t of (w.hashtags||'').match(/#[^\s#]+/g)||[]){(tg[t]=tg[t]||[]).push(v)}}
  const tr=Object.entries(tg).filter(([,a])=>a.length>=2).map(([t,a])=>[t,a.length,Math.round(a.reduce((s,x)=>s+x,0)/a.length)]).sort((a,b)=>b[2]-a[2]).slice(0,12);
  $('#hTbl').innerHTML=tr.length?`<table><thead><tr><th>태그</th><th class="r">사용</th><th class="r">평균 조회</th></tr></thead><tbody>${tr.map(r=>`<tr><td>${esc(r[0])}</td><td class="r">${r[1]}</td><td class="r">${fmtN(r[2])}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">해시태그를 기록한 제작물이 2개 이상 쌓이면 보여요.</div>';
  cmp();
}};
/* 유형별 성과 비교: 카드뉴스 · 릴스 · 롱폼 등 */
function byKind(W){const kinds=St.WORK_KINDS.filter(k=>W.some(w=>w.kind===k&&(w.metrics||[]).length));if(!kinds.length)return '';
  const sum=(ws,k)=>ws.reduce((s,w)=>s+(+latest(w)[k]||0),0);
  return `<div class="card sec"><h3>유형별 성과</h3><p class="sm mut">모든 유형을 조회수 기준으로 비교해요 (인스타 인사이트의 '조회' 숫자)</p><div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>유형</th><th class="r">개수</th><th class="r">주요 지표 합계</th><th class="r">평균</th><th class="r">평균 저장</th><th class="r">평균 참여율</th><th>추가 지표</th></tr></thead><tbody>${kinds.map(k=>{const ws=W.filter(w=>w.kind===k&&(w.metrics||[]).length);const tv=sum(ws,'views');const ex=St.metricsFor(k).filter(m=>['watch','subs','profile','follows','swipe','completion','ctr','avgView'].includes(m)).map(m=>{const v=sum(ws,m);if(!v)return '';const avgOnly=['swipe','completion','ctr','avgView'].includes(m);return `${St.METRICS[m]} ${avgOnly?(v/ws.length).toFixed(1):fmtN(v)}`}).filter(Boolean).join(' · ');
    return `<tr><td><b>${esc(k)}</b> <span class="sm dim">${esc(St.mainLabel(k))} 기준</span></td><td class="r">${ws.length}</td><td class="r">${fmtN(tv)}</td><td class="r">${fmtN(Math.round(tv/ws.length))}</td><td class="r">${fmtN(Math.round(sum(ws,'saves')/ws.length))}</td><td class="r">${(ws.reduce((s,w)=>s+engagement(w),0)/ws.length).toFixed(1)}%</td><td class="sm mut">${ex||'-'}</td></tr>`}).join('')}</tbody></table></div></div>`}
function opts(sel){return `<option value="">선택</option>`+S.works.map(w=>`<option value="${w.id}" ${sel===w.id?'selected':''}>${esc(w.title.slice(0,30))}</option>`).join('')}
function cmp(){const a=S.works.find(w=>w.id===SF.a),b=S.works.find(w=>w.id===SF.b);const el=$('#cmpOut');if(!el)return;if(!a||!b){el.innerHTML='<p class="sm dim">두 콘텐츠를 고르세요.</p>';return}
  const rows=[['형식',w=>(w.formats||[]).join(', ')||'-'],['시도한 점',w=>w.tried||'-'],['조회',w=>fmtN(latest(w).views||0)],['좋아요',w=>fmtN(latest(w).likes||0)],['저장',w=>fmtN(latest(w).saves||0)],['공유',w=>fmtN(latest(w).shares||0)],['참여율',w=>engagement(w).toFixed(1)+'%']];
  el.innerHTML=`<table><thead><tr><th></th><th>${esc(a.title.slice(0,20))}</th><th>${esc(b.title.slice(0,20))}</th></tr></thead><tbody>${rows.map(([l,f])=>`<tr><td class="mut">${l}</td><td>${esc(f(a))}</td><td>${esc(f(b))}</td></tr>`).join('')}</tbody></table>`}
function folAdd(n){
  const F=[{k:'date',label:'날짜',t:'date',def:today()},{k:'platform',label:'플랫폼',t:'select',opts:St.PLATFORMS},{k:'count',label:'팔로워 수',t:'number'},{k:'note',label:'메모 (예: 10만뷰 릴스 직후)',full:true}];
  openModal(head('팔로워 기록')+form(F,{count:n||''})+`<div class="mfoot"><span></span><button class="btn pri" id="fSave">저장</button></div>`);
  $('#fSave').onclick=()=>{const d=collect(F);if(!d.count){toast('팔로워 수를 넣어주세요');return}S.followers.push(Object.assign({id:St.uid()},d));St.save('followers');closeModal();V.stats.render()};
}

/* ================= 명예의 전당 ================= */
let FM='views';
V.fame={render(){
  const W=S.works.filter(w=>(w.metrics||[]).length);
  const key={views:w=>+latest(w).views||0,likes:w=>+latest(w).likes||0,saves:w=>+latest(w).saves||0,er:engagement}[FM];
  const top=W.slice().sort((a,b)=>key(b)-key(a)).slice(0,5);
  const bd=St.badges();
  const months={};for(const w of W){if(!w.uploadDate)continue;const k=w.uploadDate.slice(0,7);if(!months[k]||+latest(w).views>+latest(months[k]).views)months[k]=w}
  const fs=St.formatStats(W);
  const tro=[];for(const c of S.careers)for(const h of c.honors||[])if(h.kind===St.L('수상')||h.kind===St.L('우수활동자'))tro.push({c,h});
  tro.sort((a,b)=>(b.c.start||'')<(a.c.start||'')?-1:1);
  main().innerHTML=`<div class="ph"><div><h1>명예의 전당</h1><p>최고 기록과 달성한 순간들</p></div></div>
  ${bd.length?`<div class="grid g4">${bd.map(b=>`<div class="trophy"><div class="k">${b.date?fmtD(b.date):'누적'}</div><div class="g">${esc(b.label)}</div><div class="sm mut">${esc(b.sub||'')}</div></div>`).join('')}</div>`:''}
  <div class="card sec"><div class="row between"><h3>TOP 5</h3><div class="chips" id="fmK">${[['views','조회수'],['likes','좋아요'],['saves','저장'],['er','참여율']].map(([k,l])=>`<button class="chip ${FM===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div style="margin-top:14px">${top.length?top.map((w,i)=>`<div class="row" data-w="${w.id}" style="padding:12px 4px;border-top:1px solid var(--line);cursor:pointer;flex-wrap:nowrap"><span style="font-family:var(--serif);font-size:28px;width:40px;color:${i?'var(--dim)':'var(--ac)'}">${i+1}</span><div style="flex:1"><b>${esc(w.title)}</b><div class="sm mut">${esc(w.platform||'')} · ${chanL(w.channel)} · ${(w.formats||[]).join(', ')}</div></div><span class="num" style="font-size:20px">${FM==='er'?engagement(w).toFixed(1)+'%':fmtN(key(w))}</span></div>`).join(''):'<div class="empty">성과를 입력한 제작물이 생기면 순위가 매겨져요.</div>'}</div></div>
  <div class="grid g2 sec">
    <div class="card"><h3>월간 베스트</h3><div style="margin-top:10px">${Object.keys(months).sort().reverse().slice(0,12).map(k=>`<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)" data-w="${months[k].id}"><span class="mut nowrap">${k.replace('-','.')}</span><span style="flex:1;margin:0 10px">${esc(months[k].title)}</span><span class="num">${fmtN(latest(months[k]).views||0)}</span></div>`).join('')||'<p class="mut sm">기록 없음</p>'}</div></div>
    <div class="card"><h3>형식별 챔피언</h3><div style="margin-top:10px">${fs.map(f=>`<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="tag ac">${esc(f.format)}</span><span style="flex:1;margin:0 10px">${esc(f.best.title)}</span><span class="num">${fmtN(latest(f.best).views)}</span></div>`).join('')||'<p class="mut sm">기록 없음</p>'}</div></div>
  </div>
  <div class="sec"><h2>트로피 진열장</h2><div class="grid g3" style="margin-top:14px">${tro.map(({c,h})=>`<div class="trophy"><div class="k">${esc(h.kind)} · ${St.yearOf(c)}</div><div class="g">${esc(h.label)}</div><div class="sm mut">${esc(c.title)}</div></div>`).join('')}</div></div>`;
  $('#fmK').onclick=e=>{const b=e.target.closest('.chip');if(b){FM=b.dataset.v;V.fame.render()}};
  $$('[data-w]').forEach(x=>x.onclick=()=>V.works.detail(x.dataset.w));
}};

/* ================= 캘린더 ================= */
const CL={m:today().slice(0,7),view:'month',tags:[]};
V.calendar={render(){
  const [y,mo]=CL.m.split('-').map(Number);const first=new Date(y,mo-1,1);const start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const days=[];for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);days.push(St.ymd(d))}
  const E=S.events.filter(e=>!CL.tags.length||CL.tags.includes(e.tag));const t=today();
  main().innerHTML=`<div class="ph"><div><h1>캘린더</h1><p>마감일만 넣으면 단계별 일정을 거꾸로 짜줘요</p></div><div class="row"><button class="btn" id="eAdd">+ 일정</button><button class="btn pri" id="pAdd">+ 마감 역산 일정</button></div></div>
  <div class="row between" style="margin-bottom:14px"><div class="row"><button class="btn sm" id="mPrev" aria-label="이전 달">‹</button><h2 style="min-width:140px;text-align:center">${y}. ${mo}</h2><button class="btn sm" id="mNext" aria-label="다음 달">›</button><button class="btn ghost sm" id="mToday">오늘</button></div>
    <div class="row"><div class="chips" id="tagF">${St.EVENT_TAGS.map(g=>`<button class="chip ${CL.tags.includes(g)?'on':''}" data-v="${g}" style="${CL.tags.includes(g)?`border-color:${UI.tagC(g)};color:${UI.tagC(g)}`:''}">${g}</button>`).join('')}</div><div class="chips" id="vF">${[['month','월'],['list','목록']].map(([k,l])=>`<button class="chip ${CL.view===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div></div>
  ${CL.view==='month'?`<div class="cal">${['월','화','수','목','금','토','일'].map(d=>`<div class="dh">${d}</div>`).join('')}${days.map(d=>`<div class="d ${d.slice(0,7)!==CL.m?'out':''} ${d===t?'td':''}" data-d="${d}"><span class="dn">${+d.slice(8)}</span>${E.filter(e=>e.date===d).map(e=>`<div class="ev ${e.done?'done':''}" data-e="${e.id}" style="--c:${UI.tagC(e.tag)||'var(--ac)'}" title="${esc(e.title)}">${esc(e.group?e.title.replace(e.group+' · ','')+' · '+e.group:e.title)}</div>`).join('')}</div>`).join('')}</div>`
  :`<div class="agenda">${agenda(E)}</div>`}`;
  $('#mPrev').onclick=()=>{const d=new Date(y,mo-2,1);CL.m=St.ymd(d).slice(0,7);V.calendar.render()};
  $('#mNext').onclick=()=>{const d=new Date(y,mo,1);CL.m=St.ymd(d).slice(0,7);V.calendar.render()};
  $('#mToday').onclick=()=>{CL.m=t.slice(0,7);V.calendar.render()};
  $('#tagF').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const i=CL.tags.indexOf(b.dataset.v);i<0?CL.tags.push(b.dataset.v):CL.tags.splice(i,1);V.calendar.render()};
  $('#vF').onclick=e=>{const b=e.target.closest('.chip');if(b){CL.view=b.dataset.v;V.calendar.render()}};
  $('#eAdd').onclick=()=>evEdit({date:t});$('#pAdd').onclick=()=>project({});
  $$('[data-e]').forEach(x=>x.onclick=e=>{e.stopPropagation();evDetail(x.dataset.e)});
  $$('[data-d]').forEach(x=>x.onclick=()=>evEdit({date:x.dataset.d}));
},project,evEdit};
function agenda(E){const t=today();const L=E.filter(e=>(!e.done&&e.date<t)||(e.date>=t&&e.date<=addDays(t,45))).sort((a,b)=>a.date<b.date?-1:1);if(!L.length)return '<div class="empty">앞으로 45일 일정이 없어요.</div>';const by={};L.forEach(e=>(by[e.date]=by[e.date]||[]).push(e));const W='일월화수목금토';
  return Object.keys(by).map(d=>`<div class="day"><div class="ds"><b>${+d.slice(5,7)}.${+d.slice(8)}</b>${W[St.parseD(d).getDay()]}요일${d<t?' · <span style="color:var(--bad)">지남</span>':d===t?' · 오늘':''}</div><div>${by[d].map(e=>`<div class="erow" data-e="${e.id}" style="--c:${UI.tagC(e.tag)||'var(--ac)'}"><span class="tag">${esc(e.tag)}</span><span style="flex:1;${e.done?'text-decoration:line-through;opacity:.5':''}">${esc(e.title)}</span>${e.group?`<span class="sm dim">${esc(e.group)}</span>`:''}</div>`).join('')}</div></div>`).join('')}
const EFIELDS=()=>[{k:'title',label:'일정',full:true,ph:'예: 넘버즈인 릴스 촬영'},{k:'date',label:'날짜',t:'date'},{k:'tag',label:'태그 (자동 분류)',t:'select',opts:St.EVENT_TAGS},{k:'note',label:'메모',t:'textarea',full:true},{k:'files',label:'필요한 자료 (콘티, 기획안, 가이드)',t:'files',full:true},{k:'done',label:'완료',t:'toggle'},{k:'public',label:'포트폴리오 진행 중 목록에 공개',t:'toggle'}];
function evEdit(e){
  const ex=e.id?S.events.find(x=>x.id===e.id):null;
  openModal(head(ex?'일정 수정':'일정 추가')+form(EFIELDS(),Object.assign({tag:'개인'},e))+`<div class="mfoot">${ex?'<button class="btn ghost danger" id="eDel">삭제</button>':'<button class="btn ghost sm" id="toProj">마감 역산으로 바꾸기</button>'}<div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="eSave">저장</button></div></div>`);
  wireForm();
  $('#ff_title').addEventListener('input',x=>{if(!ex)$('#ff_tag').value=St.tagEvent(x.target.value)});
  $('#eSave').onclick=()=>{const d=collect(EFIELDS());if(!d.title){toast('일정을 적어주세요');return}if(ex)Object.assign(ex,d);else S.events.push(Object.assign({id:St.uid()},d));St.save('events');closeModal();rerender()};
  const tp=$('#toProj');if(tp)tp.onclick=()=>project({title:$('#ff_title').value,deadline:$('#ff_date').value});
  const dl=$('#eDel');if(dl)dl.onclick=async()=>{if(await ask('이 일정을 삭제할까요?','삭제',true)){S.events=S.events.filter(x=>x.id!==ex.id);St.save('events');closeModal();rerender()}};
}
function rerender(){const h=location.hash.slice(1)||'today';if(V[h])V[h].render()}
async function evDetail(id){
  const e=S.events.find(x=>x.id===id);if(!e)return;
  const grp=e.gid?S.events.filter(x=>x.gid===e.gid).sort((a,b)=>a.date<b.date?-1:1):[];
  const files=[];for(const f of [...(e.files||[]),...(e.gid?(grp.find(x=>x.final)||{}).pfiles||[]:[])]){const fi=await St.getFile(f);if(fi)files.push({n:fi.name,u:await St.fileURL(f)})}
  const isUp=/업로드|게시/.test(e.title);
  openModal(head(e.title,`${fmtD(e.date)} · ${esc(e.tag)}${e.group?' · '+esc(e.group):''}`)+`
   ${e.note?`<p style="white-space:pre-wrap">${esc(e.note)}</p>`:''}
   ${grp.length?`<div class="card" style="background:var(--s2)"><h4>${esc(e.group)} 진행 단계</h4><div class="stack" style="gap:6px;margin-top:10px">${grp.map(g=>`<label class="row" style="flex-wrap:nowrap"><input type="checkbox" data-gd="${g.id}" ${g.done?'checked':''}><span style="flex:1;${g.id===e.id?'color:var(--ac2);font-weight:600':''}">${esc(g.title.replace(e.group+' · ',''))}</span><input type="date" data-gdt="${g.id}" value="${g.date}" style="width:160px;padding:4px 8px"></label>`).join('')}</div></div>`:''}
   ${files.length?`<div class="sec"><h4>자료</h4><div class="stack" style="gap:4px;margin-top:6px">${files.map(f=>`<a class="sm" href="${f.u}" target="_blank" rel="noopener">${esc(f.n)}</a>`).join('')}</div></div>`:''}
   <div class="mfoot"><div class="row">${isUp?'<button class="btn pri" id="toWork">업로드 완료 · 제작물로 등록</button>':''}</div><div class="row"><label class="switch"><input type="checkbox" id="eDone" ${e.done?'checked':''}> 완료</label><button class="btn" id="eEd">수정</button></div></div>`);
  $$('[data-gd]').forEach(c=>c.onchange=()=>{S.events.find(x=>x.id===c.dataset.gd).done=c.checked;St.save('events');rerender()});
  $$('[data-gdt]').forEach(c=>c.onchange=()=>{S.events.find(x=>x.id===c.dataset.gdt).date=c.value;St.save('events');rerender()});
  $('#eDone').onchange=x=>{e.done=x.target.checked;St.save('events');rerender()};
  $('#eEd').onclick=()=>evEdit(e);
  const tw=$('#toWork');if(tw)tw.onclick=()=>{e.done=true;St.save('events');const fin=grp.find(x=>x.final)||e;V.works.edit({title:e.group||e.title.replace(/업로드/,'').trim(),uploadDate:e.date,plans:[...(fin.pfiles||[]),...(e.files||[])],collabId:fin.collabId||'',_after:wid=>{fin.workId=wid;St.save('events')}})};
}
function project(p){
  const tpl=S.settings.templates;
  const F=[{k:'title',label:'무엇을 마감하나요',full:true,ph:'예: 넘버즈인 3번 세럼 릴스'},{k:'deadline',label:'마감 · 업로드 날짜',t:'date'},{k:'tpl',label:'단계 템플릿',t:'select',opts:Object.keys(tpl)},{k:'tag',label:'태그 (자동 분류)',t:'select',opts:St.EVENT_TAGS},{k:'pfiles',label:'기획안 · 콘티 · 가이드',t:'files',full:true},{k:'note',label:'메모',t:'textarea',full:true}];
  const guess=x=>/카드뉴스/.test(x)?'카드뉴스':/과제|레포트|보고서|발표/.test(x)?'과제':/지원|서류/.test(x)?'지원서':'영상 업로드';
  openModal(head('마감 역산 일정','마감일만 넣으면 단계별 날짜를 자동으로 나눠요. 날짜는 아래에서 고칠 수 있어요.')+form(F,Object.assign({deadline:addDays(today(),7),tpl:guess(p.title||''),tag:St.tagEvent(p.title||'')},p))+`<div id="pv" class="sec"></div><div class="mfoot"><span></span><div class="row"><button class="btn" data-close>취소</button><button class="btn pri" id="pSave">캘린더에 넣기</button></div></div>`);
  wireForm();
  let plan=[];
  const draw=()=>{const dl=$('#ff_deadline').value;if(!dl){$('#pv').innerHTML='';return}plan=St.planStages(dl,tpl[$('#ff_tpl').value]||[]);$('#pv').innerHTML=`<h4>단계</h4><div class="stack" style="gap:6px;margin-top:8px">${plan.map((s,i)=>`<div class="row" style="flex-wrap:nowrap"><input data-pn="${i}" value="${esc(s.name)}"><input type="date" data-pd="${i}" value="${s.date}" style="width:170px"></div>`).join('')}</div>${plan[0]&&plan[0].date<today()?'<p class="sm" style="color:var(--warn);margin-top:6px">시작일이 이미 지났어요. 날짜를 조정해 주세요.</p>':''}`;$$('[data-pn]').forEach(x=>x.oninput=()=>plan[+x.dataset.pn].name=x.value);$$('[data-pd]').forEach(x=>x.onchange=()=>plan[+x.dataset.pd].date=x.value)};
  draw();$('#ff_deadline').onchange=draw;$('#ff_tpl').onchange=draw;
  $('#ff_title').addEventListener('input',e=>{$('#ff_tag').value=St.tagEvent(e.target.value);const g=guess(e.target.value);if(tpl[g]){$('#ff_tpl').value=g;draw()}});
  $('#pSave').onclick=()=>{const d=collect(F);if(!d.title||!plan.length){toast('제목과 마감일을 넣어주세요');return}const gid=St.uid();
    plan.forEach((s,i)=>S.events.push({id:St.uid(),gid,group:d.title,title:d.title+' · '+s.name,date:s.date,tag:d.tag,done:false,final:i===plan.length-1,note:i===plan.length-1?d.note:'',pfiles:i===plan.length-1?d.pfiles:[],collabId:p.collabId||'',appId:p.appId||''}));
    St.save('events');closeModal();toast(plan.length+'개 단계를 캘린더에 넣었어요');if(p._after)p._after();else{CL.m=plan[0].date.slice(0,7);location.hash='#calendar';V.calendar.render()}};
}
})();
