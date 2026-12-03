/* 배경음악: 바흐 평균율 1권 프렐류드 C장조 BWV 846 (1722, 퍼블릭 도메인)을
   Web Audio로 직접 연주. 하프시코드 + 현악 패드 + 홀 잔향.
   직접 올린 음악 파일이 있으면 그 파일을 반복 재생. 자동재생은 하지 않고 버튼으로 켬. */
(function(){
const BARS=[
'C4 E4 G4 C5 E5','C4 D4 A4 D5 F5','B3 D4 G4 D5 F5','C4 E4 G4 C5 E5','C4 E4 A4 E5 A5','C4 D4 F#4 A4 D5','B3 D4 G4 D5 G5','B3 C4 E4 G4 C5',
'A3 C4 E4 G4 C5','D3 A3 D4 F#4 C5','G3 B3 D4 G4 B4','G3 Bb3 E4 G4 C#5','F3 A3 D4 A4 D5','F3 Ab3 D4 F4 B4','E3 G3 C4 G4 C5','E3 F3 A3 C4 F4',
'D3 F3 A3 C4 F4','G2 D3 G3 B3 F4','C3 E3 G3 C4 E4','C3 G3 Bb3 C4 E4','F2 F3 A3 C4 E4','F#2 C3 A3 C4 Eb4','Ab2 F3 B3 C4 D4','G2 F3 G3 B3 D4',
'G2 E3 G3 C4 E4','G2 D3 G3 C4 F4','G2 D3 G3 B3 F4','G2 Eb3 A3 C4 F#4','G2 E3 G3 C4 G4','G2 D3 G3 C4 F4','G2 D3 G3 B3 F4','C2 C3 G3 Bb3 E4',
'C2 C3 F3 A3 E4','C2 B2 F3 G3 D4'];
const FINAL='C2 C3 E3 G3 C4 E4 G4 C5';
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const hz=n=>{const m=n.match(/^([A-G])([#b]?)(\d)$/);const midi=12*(+m[3]+1)+SEMI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*Math.pow(2,(midi-69)/12)};
const PAT=[0,1,2,3,4,2,3,4,0,1,2,3,4,2,3,4];

let ctx=null,master=null,dry=null,wet=null,wave=null,timer=null,next=0,step=0,bar=0,playing=false,audioEl=null,vol=.6,opts={};
const S16=60/72/4;// 16분음표 길이 (♩=72)

function setup(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=0;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
  master.connect(comp);comp.connect(ctx.destination);
  dry=ctx.createGain();dry.gain.value=.8;dry.connect(master);
  const conv=ctx.createConvolver();const len=ctx.sampleRate*3.2,ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  conv.buffer=ir;wet=ctx.createGain();wet.gain.value=.42;conv.connect(wet);wet.connect(master);
  dry.connect(conv);
  const N=24,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++)im[n]=(n%2?1:.55)/Math.pow(n,.9);
  wave=ctx.createPeriodicWave(re,im);
}
function pluck(f,t,len,g){
  const o=ctx.createOscillator(),o2=ctx.createOscillator(),lp=ctx.createBiquadFilter(),a=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():null;
  o.setPeriodicWave(wave);o.frequency.value=f;o2.setPeriodicWave(wave);o2.frequency.value=f*1.0025;
  lp.type='lowpass';lp.Q.value=.7;lp.frequency.setValueAtTime(Math.min(9000,f*14),t);lp.frequency.exponentialRampToValueAtTime(Math.max(500,f*2.2),t+.35);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.004);a.gain.exponentialRampToValueAtTime(g*.35,t+.12);a.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(lp);o2.connect(lp);lp.connect(a);
  if(p){p.pan.value=Math.max(-.6,Math.min(.6,(Math.log2(f/261.6))*.35));a.connect(p);p.connect(dry)}else a.connect(dry);
  o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05);
}
function pad(freqs,t,dur,g){
  for(const f of freqs){for(const d of [-6,5]){const o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),a=ctx.createGain();
    o.type='sawtooth';o.frequency.value=f;o.detune.value=d;lp.type='lowpass';lp.frequency.value=1100;
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.9);a.gain.setValueAtTime(g,t+dur-.2);a.gain.linearRampToValueAtTime(0,t+dur+1.4);
    o.connect(lp);lp.connect(a);a.connect(dry);o.start(t);o.stop(t+dur+1.5)}}
}
function schedule(){
  while(next<ctx.currentTime+.25){
    if(bar<BARS.length){
      const ch=BARS[bar].split(' ').map(hz);
      if(step===0){pad([ch[0]/2,ch[0]],next,S16*16,.011);}
      const i=PAT[step];const human=(Math.random()-.5)*.008;
      pluck(ch[i],next+human,i<2?2.6:1.5,i===0?.085:.06);
      step++;if(step===16){step=0;bar++}
      next+=S16*(bar>=BARS.length-2?1.06:1);// 끝부분 살짝 느려짐
    }else{
      const ch=FINAL.split(' ').map(hz);ch.forEach((f,k)=>pluck(f,next+k*.09,5,.07));pad([ch[0],ch[2],ch[3]],next,4,.014);
      next+=7.5;bar=0;step=0;
    }
  }
}
function fade(to,sec){const g=master.gain;g.cancelScheduledValues(ctx.currentTime);g.setValueAtTime(g.value,ctx.currentTime);g.linearRampToValueAtTime(to,ctx.currentTime+sec)}
async function play(){
  if(opts.file){if(!audioEl){audioEl=new Audio(opts.file);audioEl.loop=true}audioEl.volume=0;try{await audioEl.play()}catch(e){return false}let v=0;const iv=setInterval(()=>{v=Math.min(vol,v+.05);audioEl.volume=v;if(v>=vol)clearInterval(iv)},80);playing=true;return true}
  if(!ctx)setup();if(ctx.state==='suspended')await ctx.resume();
  next=ctx.currentTime+.15;schedule();timer=setInterval(schedule,60);fade(vol*.9,1.8);playing=true;return true;
}
function pause(){
  if(audioEl){let v=audioEl.volume;const iv=setInterval(()=>{v=Math.max(0,v-.06);audioEl.volume=v;if(v<=0){clearInterval(iv);audioEl.pause()}},60)}
  if(ctx){fade(0,.8);setTimeout(()=>{clearInterval(timer);timer=null;if(!playing)ctx.suspend()},900)}
  playing=false;
}
function setVol(v){vol=v;if(!playing)return;if(audioEl)audioEl.volume=v;if(ctx)fade(v*.9,.3)}

function button(){
  if(document.getElementById('bgm'))return;
  const st=document.createElement('style');st.textContent=`#bgm{position:fixed;left:18px;bottom:18px;z-index:80;display:flex;align-items:center;gap:10px;height:46px;padding:0 16px 0 8px;border-radius:99px;border:1px solid var(--line2,#b5b2ab);background:rgba(244,243,240,.88);backdrop-filter:blur(8px);color:var(--ink,#121212);cursor:pointer;font:13px/1 var(--sans,sans-serif);box-shadow:0 10px 26px -14px rgba(0,0,0,.4);animation:fade 1s 1.8s both}
#bgm .disc{width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#f4f3f0 0 3px,#121212 4px 7px,#2a2a2a 8px 9px,#121212 10px);display:grid;place-items:center}
#bgm.on .disc{animation:spin 3.2s linear infinite}
#bgm .eq{display:flex;gap:2px;align-items:flex-end;height:12px}#bgm .eq i{width:2px;background:currentColor;height:3px;border-radius:1px}
#bgm.on .eq i{animation:eq .9s ease-in-out infinite}#bgm.on .eq i:nth-child(2){animation-delay:.2s}#bgm.on .eq i:nth-child(3){animation-delay:.45s}
#bgm b{font-weight:800}#bgm small{display:block;color:var(--mut,#5c5a55);font-size:11px;margin-top:3px;font-family:"Playfair Display",Georgia,serif;font-style:italic}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes eq{50%{height:12px}}
@media(max-width:600px){#bgm span.t{display:none}#bgm{padding:0 10px 0 7px}}
@media (prefers-reduced-motion:reduce){#bgm.on .disc,#bgm.on .eq i{animation:none}}`;
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='bgm';b.type='button';b.setAttribute('aria-pressed','false');
  b.innerHTML=`<span class="disc" aria-hidden="true"></span><span class="t"><b>음악 켜기</b><small></small></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
  b.querySelector('small').textContent=opts.title||'J.S. Bach · Prelude in C, BWV 846';
  b.onclick=async()=>{if(playing){pause();b.classList.remove('on');b.querySelector('b').textContent='음악 켜기';b.setAttribute('aria-pressed','false')}else{if(await play()){b.classList.add('on');b.querySelector('b').textContent='음악 끄기';b.setAttribute('aria-pressed','true')}}};
  document.body.appendChild(b);
}
window.BGM={init(o){opts=o||{};vol=opts.vol!=null?opts.vol:.6;if(opts.enabled!==false)button()},play,pause,setVol,get playing(){return playing},
  preview(o){if(playing)pause();audioEl=null;opts=Object.assign({},opts,o||{});vol=opts.vol!=null?opts.vol:vol;return play()},stop(){pause();audioEl=null}};
})();
