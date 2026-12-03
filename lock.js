/* 관리 사이트 잠금 화면 (기본 비밀번호 0503)
   주의: 브라우저에서 하는 잠금이라 진짜 보안 장치는 아니에요. 다른 사람이 화면을 바로 못 보게 막는 용도.
   (관리 데이터는 원래 내 브라우저 안에만 있어서, 다른 사람이 주소를 열어도 내 데이터는 보이지 않아요) */
(function(){
const SALT='hyh-archive:';
function hash(pin){let h=0x811c9dc5;const s=SALT+pin;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
  let h2=0x12345;for(let i=s.length-1;i>=0;i--){h2=Math.imul(h2^s.charCodeAt(i),2654435761)>>>0}return h.toString(16)+h2.toString(16)}
const DEFAULT=hash('0503');
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
let mem=false;
const current=()=>ls.get('hyh-pin-h')||DEFAULT;
const isOpen=()=>mem||ss.get('hyh-open')===current();
function open(){mem=true;ss.set('hyh-open',current())}
function lock(){mem=false;ss.del('hyh-open')}
function setPin(pin){ls.set('hyh-pin-h',hash(pin));open();return hash(pin)}
function css(){if(document.getElementById('lockcss'))return;const st=document.createElement('style');st.id='lockcss';st.textContent=`
#lockScr{position:fixed;inset:0;z-index:500;display:grid;place-items:center;background:var(--bg,#ebeae6) var(--grain,none);padding:24px;animation:lkIn .35s ease both}
#lockScr.pop{background:rgba(40,38,34,.45);backdrop-filter:blur(8px)}
#lockScr .lk{width:min(340px,100%);display:grid;gap:18px;justify-items:center;text-align:center}
#lockScr.pop .lk{background:var(--s1,#f4f3f0);border:1px solid var(--line,#d0cec8);border-radius:22px;padding:28px 22px;box-shadow:0 30px 80px rgba(0,0,0,.25)}
#lockScr .ttl{font-family:"Playfair Display",Georgia,serif;font-size:44px;line-height:1;color:var(--ink,#121212)}
#lockScr .sub{color:var(--mut,#5c5a55);font-size:14px;margin-top:-8px}
#lockScr .dots{display:flex;gap:14px;height:18px}
#lockScr .dots i{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--ink,#121212);transition:background .15s}
#lockScr .dots i.on{background:var(--ink,#121212)}
#lockScr .dots.bad{animation:lkShake .4s}
#lockScr .pad{display:grid;grid-template-columns:repeat(3,72px);gap:12px}
#lockScr .pad button{height:72px;border-radius:50%;border:1px solid var(--line2,#b5b2ab);background:var(--field,#fafaf8);font:600 24px/1 var(--sans,sans-serif);color:var(--ink,#121212);cursor:pointer;transition:background .15s,transform .1s}
#lockScr .pad button:active{transform:scale(.94);background:var(--s3,#d8d6d0)}
#lockScr .pad button.k{border:0;background:transparent;font-size:14px;font-weight:500;color:var(--mut,#5c5a55)}
#lockScr .msg{min-height:20px;font-size:13px;color:var(--bad,#a3303d)}
#lockScr input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
@keyframes lkIn{from{opacity:0}to{opacity:1}}@keyframes lkShake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`;document.head.appendChild(st)}
/* 잠금 화면: 맞으면 resolve(true), 닫으면 resolve(false) */
function prompt({popup=false,title='Archive.',sub='비밀번호 4자리를 입력하세요'}={}){
  css();return new Promise(res=>{
    const el=document.createElement('div');el.id='lockScr';if(popup)el.classList.add('pop');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','비밀번호 입력');
    el.innerHTML=`<div class="lk"><div class="ttl">${title}</div><div class="sub">${sub}</div><div class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="msg" aria-live="polite"></div>
      <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('')}<button type="button" class="k" data-x="${popup?'close':''}">${popup?'취소':''}</button><button type="button" data-n="0">0</button><button type="button" class="k" data-x="del">지우기</button></div></div>`;
    document.body.appendChild(el);
    let v='',fails=+(ss.get('hyh-fail')||0),until=+(ss.get('hyh-until')||0);
    const dots=[...el.querySelectorAll('.dots i')],msg=el.querySelector('.msg');
    const draw=()=>dots.forEach((d,i)=>d.classList.toggle('on',i<v.length));
    const done=ok=>{document.removeEventListener('keydown',kd);el.remove();res(ok)};
    const check=()=>{if(Date.now()<until){msg.textContent=`잠시 후 다시 시도하세요 (${Math.ceil((until-Date.now())/1000)}초)`;v='';draw();return}
      if(hash(v)===current()){ss.set('hyh-fail','0');open();done(true);return}
      fails++;ss.set('hyh-fail',String(fails));const box=el.querySelector('.dots');box.classList.remove('bad');void box.offsetWidth;box.classList.add('bad');
      if(fails>=5){until=Date.now()+30000;ss.set('hyh-until',String(until));fails=0;ss.set('hyh-fail','0');msg.textContent='5번 틀렸어요. 30초 뒤에 다시 시도하세요'}else msg.textContent=`비밀번호가 달라요 (${fails}/5)`;
      setTimeout(()=>{v='';draw()},350)};
    const add=n=>{if(v.length>=4)return;v+=n;msg.textContent='';draw();if(v.length===4)setTimeout(check,120)};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(popup&&e.target===el)done(false);return}if(b.dataset.n!=null)add(b.dataset.n);else if(b.dataset.x==='del'){v=v.slice(0,-1);draw()}else if(b.dataset.x==='close')done(false)});
    const kd=e=>{if(/^[0-9]$/.test(e.key)){e.preventDefault();add(e.key)}else if(e.key==='Backspace'){v=v.slice(0,-1);draw()}else if(e.key==='Escape'&&popup)done(false)};
    document.addEventListener('keydown',kd);
    setTimeout(()=>{const b=el.querySelector('[data-n="1"]');try{b.focus({preventScroll:true})}catch(e){}},50);
  })}
window.Lock={hash,isOpen,open,lock,setPin,current,prompt,DEFAULT};
})();
