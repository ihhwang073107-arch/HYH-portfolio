/* 기기 간 자동 동기화
   비공개 GitHub 저장소(기본 이름 HYH-data)에 내 데이터 전체를 보관하고,
   어느 기기에서 저장하든 몇 초 뒤 올리고, 다른 기기는 열 때·돌아올 때 받아옴.
   - archive.json : 프로필·설정·모든 기록
   - files/<id>   : 사진·문서 파일
   토큰은 기기마다 따로 넣고(동기화 안 함), 나머지는 전부 같이 맞춰짐. */
(function(){
const St=Store,S=St.S;
const LS='hyh-sync';
const st=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return {}}};
const setSt=o=>{try{localStorage.setItem(LS,JSON.stringify(Object.assign(st(),o)))}catch(e){}};
const CHUNK=8*1024*1024;
let busy=false,timer=null,applying=false,listeners=[];
const status={state:'off',msg:''};
function say(state,msg){status.state=state;status.msg=msg||'';listeners.forEach(f=>{try{f(status)}catch(e){}})}

function cfg(){const gh=S.settings.gh||{};const sy=S.settings.sync||{};return {on:!!sy.on,owner:gh.owner,token:gh.token,repo:sy.repo||'HYH-data',branch:'main'}}
function ready(){const c=cfg();return c.on&&c.owner&&c.token&&c.repo}

/* ---- GitHub ---- */
function api(c){
  const base=`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/`;
  const H={Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','content-type':'application/json'};
  return async(path,opt={})=>{const r=await fetch(base+path,Object.assign({headers:H,cache:'no-store'},opt));
    if(r.status===409&&/empty/i.test(path+''))return null;
    if(!r.ok){const j=await r.json().catch(()=>({}));const e=new Error(
      r.status===401?'토큰이 만료됐거나 틀렸어요':
      r.status===404||r.status===403?`'${c.repo}' 저장소를 못 찾았어요. 저장소를 만들고 토큰 권한에 추가했는지 확인해 주세요`:
      r.status===409?'저장소가 비어 있어요':
      'GitHub 오류 '+r.status+' '+(j.message||''));e.status=r.status;throw e}
    return r.status===204?null:r.json()};
}
const enc=s=>St.b64(new Blob([s],{type:'application/json'}));
const decText=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,'')),x=>x.charCodeAt(0)));
async function gitSha(blob){const buf=new Uint8Array(await blob.arrayBuffer());const head=new TextEncoder().encode('blob '+buf.length+'\0');const all=new Uint8Array(head.length+buf.length);all.set(head);all.set(buf,head.length);
  const h=await crypto.subtle.digest('SHA-1',all);return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* 저장소 상태: 커밋·파일 목록 (빈 저장소면 null) */
async function remote(call,c){
  const ref=await call('git/ref/heads/'+c.branch);
  const commit=await call('git/commits/'+ref.object.sha);const tree=await call('git/trees/'+commit.tree.sha+'?recursive=1');
  const have={};(tree.tree||[]).forEach(t=>{if(t.type==='blob')have[t.path]=t.sha});
  return {head:ref.object.sha,tree:commit.tree.sha,have};
}
/* 빈 저장소면 README 하나로 첫 커밋 만들기 */
async function initRepo(call){await call('contents/README.md',{method:'PUT',body:JSON.stringify({message:'init',content:btoa('private archive data')})})}

/* ---- 내 데이터 묶기 / 풀기 ---- */
const LOCAL_ONLY=s=>{const o=JSON.parse(JSON.stringify(s||{}));if(o.gh){o.gh.token='';o.gh.uploaded={}}return o};
function pack(){const d={};St.COLS.forEach(k=>d[k]=S[k]);return {app:'hyh-archive',v:2,rev:Date.now(),device:navigator.userAgent.slice(0,80),profile:S.profile,settings:LOCAL_ONLY(S.settings),data:d}}
async function apply(json,keepDirty){
  applying=true;try{
    const dirty=new Set(keepDirty||[]);
    if(json.profile&&!dirty.has('profile')){S.profile=json.profile;await St.put('data','profile',S.profile)}
    if(json.settings&&!dirty.has('settings')){const mine=S.settings;const nw=json.settings;
      nw.gh=Object.assign({},nw.gh||{},{token:mine.gh&&mine.gh.token||'',uploaded:mine.gh&&mine.gh.uploaded||{}});
      if(nw.ai&&!nw.ai.key&&mine.ai&&mine.ai.key)nw.ai.key=mine.ai.key;
      nw.sync=Object.assign({},nw.sync||{},mine.sync||{});
      Object.keys(S.settings).forEach(k=>delete S.settings[k]);Object.assign(S.settings,nw);await St.put('data','settings',S.settings);
      try{St.applyLists&&St.applyLists()}catch(e){}}
    /* 같은 id의 항목은 객체를 그대로 두고 내용만 바꿈 → 열려 있던 편집 화면이 저장해도 엉뚱한 곳에 써서 날아가는 일 없음 */
    const keep=(oa,na)=>{const m=new Map((oa||[]).filter(o=>o&&o.id!=null).map(o=>[o.id,o]));return na.map(n=>{const o=n&&n.id!=null&&m.get(n.id);if(o&&typeof o==='object'){Object.keys(o).forEach(q=>{if(!(q in n))delete o[q]});return Object.assign(o,n)}return n})};
    for(const k of St.COLS){if(dirty.has(k)||!json.data||!json.data[k])continue;S[k]=Array.isArray(json.data[k])&&Array.isArray(S[k])?keep(S[k],json.data[k]):json.data[k];await St.put('data',k,S[k])}
  }finally{applying=false}
}
/* 내용이 실제로 바뀐 묶음만 '바뀜'으로 봄 (화면만 열어도 저장되는 경우 무시) */
const KEYS=()=>['profile','settings',...St.COLS];
const val=k=>k==='settings'?LOCAL_ONLY(S.settings):S[k];
function fnv(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)+str.length}
const hashes=()=>{const o={};KEYS().forEach(k=>o[k]=fnv(JSON.stringify(val(k)??null)));return o};
function dirtyNow(){const me=st();if(!me.h)return me.sha?KEYS():[];const now=hashes();return KEYS().filter(k=>now[k]!==me.h[k])}
function usedFileIds(){const ids=new Set();const walk=v=>{if(typeof v==='string'){if(/^f_[a-z0-9]+$/i.test(v))ids.add(v)}else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')Object.values(v).forEach(walk)};
  walk(S.profile);walk(S.settings);St.COLS.forEach(k=>walk(S[k]));return ids}

/* ---- 받기 ---- */
async function pull({force=false}={}){
  if(!ready()||busy)return false;busy=true;say('sync','확인 중…');
  try{const c=cfg(),call=api(c);let R;
    try{R=await remote(call,c)}catch(e){if(e.status===409){busy=false;say('ok','');return false}throw e}
    const sha=R.have['archive.json'];const me=st();
    if(!sha){say('ok','클라우드가 비어 있어요');return false}
    if(sha===me.sha&&!force){say('ok','');return false}
    const blob=await call('git/blobs/'+sha);const json=JSON.parse(decText(blob.content));
    const dirty=force?[]:dirtyNow();
    /* 파일: 없는 것만 받기 */
    say('sync','받는 중…');
    const have=new Set(await St.keys('files'));
    for(const f of (json.files||[])){if(have.has(f.id))continue;const n=f.parts||1;const parts=[];let miss=false;
      for(let i=0;i<n;i++){const p=n===1?'files/'+f.id:`files/${f.id}.p${i}`;const fs=R.have[p];if(!fs){miss=true;break}
        const b=await call('git/blobs/'+fs);parts.push(St.unb64(b.content.replace(/\n/g,''),f.type))}
      if(miss)continue;
      await St.put('files',f.id,{id:f.id,name:f.name,type:f.type,size:f.size,date:f.date,blob:n===1?parts[0]:new Blob(parts,{type:f.type})})}
    await apply(json,dirty);
    const hh=hashes();if(dirty.length){const old=st().h||{};dirty.forEach(k=>hh[k]=old[k]||'x')}setSt({sha,rev:json.rev,last:Date.now(),h:hh});
    say('ok','');return true;
  }catch(e){say('err',e.message);return false}finally{busy=false}
}

/* ---- 올리기 ---- */
async function push(){
  if(!ready())return false;if(busy){schedule(3000);return false}
  busy=true;say('sync','올리는 중…');
  try{const c=cfg(),call=api(c);let R;
    try{R=await remote(call,c)}catch(e){if(e.status===409){await initRepo(call);R=await remote(call,c)}else throw e}
    const me=st();
    /* 다른 기기가 먼저 올렸으면: 그걸 먼저 받고, 내가 바꾼 부분은 지킴 */
    const rs=R.have['archive.json'];
    if(rs&&rs!==me.sha){busy=false;const got=await pull();if(got)setSt({pulledInPush:true});busy=true;R=await remote(call,c)}
    const files=[];const todo=[];
    for(const id of usedFileIds()){const f=await St.getFile(id);if(!f)continue;if(/^video\//.test(f.type||''))continue;/* 영상은 링크로 연결 — 파일은 안 올림 */
      /* 큰 파일(영상 등)은 8MB씩 나눠서 올림 — GitHub은 한 번에 큰 파일을 못 받음 */
      const n=Math.max(1,Math.ceil(f.size/CHUNK));
      files.push({id:f.id,name:f.name,type:f.type,size:f.size,date:f.date,parts:n});
      for(let i=0;i<n;i++){const p=n===1?'files/'+id:`files/${id}.p${i}`;if(R.have[p])continue;/* 같은 id의 파일은 내용이 안 바뀜 */
        todo.push({path:p,blob:n===1?f.blob:f.blob.slice(i*CHUNK,(i+1)*CHUNK)})}}
    const body=pack();body.files=files;const jb=new Blob([JSON.stringify(body)],{type:'application/json'});
    todo.push({path:'archive.json',blob:jb});
    const entries=[];let k=0;
    const worker=async()=>{while(k<todo.length){const it=todo[k++];const b=await call('git/blobs',{method:'POST',body:JSON.stringify({content:await St.b64(it.blob),encoding:'base64'})});entries.push({path:it.path,mode:'100644',type:'blob',sha:b.sha})}};
    await Promise.all([worker(),worker(),worker()]);
    const nt=await call('git/trees',{method:'POST',body:JSON.stringify({base_tree:R.tree,tree:entries})});
    const nc=await call('git/commits',{method:'POST',body:JSON.stringify({message:'sync '+new Date().toISOString(),tree:nt.sha,parents:[R.head]})});
    await call('git/refs/heads/'+c.branch,{method:'PATCH',body:JSON.stringify({sha:nc.sha})});
    const js=entries.find(e=>e.path==='archive.json').sha;
    setSt({sha:js,rev:body.rev,last:Date.now(),h:hashes()});
    say('ok','');return true;
  }catch(e){say('err',e.message);return false}finally{busy=false}
}

function schedule(ms=4000){clearTimeout(timer);timer=setTimeout(push,ms)}
/* 저장될 때마다 표시해 두고 몇 초 뒤 올림 */
St.onChange(()=>{if(applying||!ready())return;clearTimeout(timer);timer=setTimeout(()=>{if(dirtyNow().length){say('wait','저장 대기');schedule(2500)}},400)});

/* 처음 켤 때: 클라우드에 이미 데이터가 있으면 어느 쪽을 쓸지 */
async function enable(choice){
  const c=cfg();const call=api(c);let R=null;
  try{R=await remote(call,c)}catch(e){if(e.status!==409)throw e}
  const has=R&&R.have['archive.json'];
  if(has&&choice==='cloud'){setSt({sha:'',h:null});return pull({force:true})}
  setSt({sha:has||'',h:{}});return push();
}
async function hasCloud(){const c=cfg();try{const R=await remote(api(c),c);return !!R.have['archive.json']}catch(e){if(e.status===409)return false;throw e}}
function markAll(){setSt({h:{}});if(ready())schedule(1000)}

/* 다른 기기에서 바뀐 것: 앱을 열 때 / 다시 돌아올 때 / 1분마다 확인 */
let onPulled=()=>{};
/* 아직 저장 안 한 입력이 화면에 남아 있으면(글자를 고쳤는데 저장 전) 받아오기를 미룸 */
const formDirty=()=>[...document.querySelectorAll('#main input,#main textarea,#main select')].some(el=>el.type==='file'?el.files&&el.files.length:el.type==='checkbox'||el.type==='radio'?el.checked!==el.defaultChecked:el.tagName==='SELECT'?[...el.options].some(o=>o.selected!==o.defaultSelected)&&[...el.options].some(o=>o.defaultSelected):el.value!==el.defaultValue);
const editing=()=>{const m=document.getElementById('modal');return (m&&!m.hidden)||document.querySelector('.modal:not(#modal)')||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')||formDirty()};
async function check(){if(!ready()||document.hidden||editing())return;if(dirtyNow().length){await push();if(st().pulledInPush){setSt({pulledInPush:false});onPulled()}return}if(await pull())onPulled()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ready()&&dirtyNow().length){clearTimeout(timer);push()}}else check()});
setInterval(check,60000);

window.Sync={formDirty,dirtyNow,ready,pull,push,check,enable,hasCloud,markAll,status,onStatus:f=>listeners.push(f),onPulled:f=>{onPulled=f},info:st};
})();
