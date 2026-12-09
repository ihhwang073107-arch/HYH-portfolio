/* 포트폴리오 PPT 뽑기
   관리 사이트의 경력·제작물·성과를 사이트와 같은 분위기(밝은 회색 종이, 큰 세리프 제목)의 16:9 슬라이드로 만들어 .pptx 파일로 저장.
   - 사진: 올린 썸네일·카드뉴스 이미지, 유튜브는 썸네일 자동
   - 인스타·틱톡처럼 썸네일을 못 가져오는 게시물은 "게시물 보기" 링크 카드로 들어감 → 썸네일(캡처)을 올려 두면 사진으로 들어가요 */
(function(){
const St=Store,S=St.S,{esc,fmtN,fmtD}=St;
const LIB=['https://cdn.jsdelivr.net/npm/pptxgenjs@4.0.1/dist/pptxgen.bundle.js','https://cdnjs.cloudflare.com/ajax/libs/pptxgenjs/4.0.1/pptxgen.bundle.js'];
async function lib(){if(window.PptxGenJS)return;for(const u of LIB){try{await UI.loadScript(u);if(window.PptxGenJS)return}catch(e){}}throw new Error('PPT 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요')}

/* 색 · 글꼴 (사이트와 같은 톤) */
const BG='EBEAE6',INK='121212',MUT='6B6A66',DIM='9A9893',LINE='C9C7C0',CARD='F4F3F0';
const SERIF='Georgia',KO='Malgun Gothic';
const W=13.333,H=7.5,M=0.6;

/* 이미지 → 슬라이드에 넣기 좋은 크기의 data URL + 비율 */
async function imgData(src,{png=false,max=1600}={}){
  try{let blob;
    if(src instanceof Blob)blob=src;
    else{const r=await fetch(src,{mode:'cors'});if(!r.ok)return null;blob=await r.blob()}
    const bm=await createImageBitmap(blob);const k=Math.min(1,max/Math.max(bm.width,bm.height));
    const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const x=c.getContext('2d');
    if(!png){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(bm,0,0,c.width,c.height);
    return {data:c.toDataURL(png?'image/png':'image/jpeg',.86),w:c.width,h:c.height};
  }catch(e){return null}
}
async function fileImg(id,o){if(!id)return null;if(!/^f_/.test(id))return imgData(id,o);const f=await St.getFile(id);if(!f||!/^image\//.test(f.type||''))return null;return imgData(f.blob,o)}
function fit(im,x,y,w,h){const r=Math.min(w/im.w,h/im.h);const ww=im.w*r,hh=im.h*r;return {data:im.data,x:x+(w-ww)/2,y:y+(h-hh)/2,w:ww,h:hh}}
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const per=c=>c.end?fmtD(c.start)+' – '+fmtD(c.end):fmtD(c.start);
const okURL=u=>/^https:\/\//.test(u||'');

/* 공통 꾸밈 */
function base(pp,label,n){
  const s=pp.addSlide();s.background={color:BG};
  if(label){s.addText(label.toUpperCase(),{x:M,y:0.32,w:6,h:0.3,fontFace:KO,fontSize:9,color:MUT,charSpacing:3,bold:true});}
  s.addText(S.profile.name||'',{x:W-M-4,y:0.32,w:4,h:0.3,fontFace:KO,fontSize:9,color:MUT,align:'right'});
  if(n)s.addText(String(n).padStart(2,'0'),{x:W-M-1,y:H-0.55,w:1,h:0.3,fontFace:SERIF,fontSize:10,color:DIM,align:'right'});
  s.addShape('line',{x:M,y:0.7,w:W-2*M,h:0,line:{color:LINE,width:0.75}});
  return s;
}
function title(s,t,sub){s.addText(t,{x:M,y:0.9,w:W-2*M,h:0.9,fontFace:SERIF,fontSize:40,color:INK,bold:false});if(sub)s.addText(sub,{x:M,y:1.75,w:W-2*M,h:0.4,fontFace:KO,fontSize:13,color:MUT});}

/* ---------- 슬라이드들 ---------- */
async function cover(pp,o){
  const p=S.profile;const s=pp.addSlide();s.background={color:BG};
  const im=await imgData(await St.coverURL(),{png:true,max:1400});
  s.addText(String(new Date().getFullYear()),{x:M,y:0.45,w:3,h:0.4,fontFace:SERIF,fontSize:14,color:MUT});
  s.addText('Portfolio.',{x:M-0.05,y:2.2,w:9,h:2.4,fontFace:SERIF,fontSize:110,color:INK,italic:false});
  if(im){const f=fit(im,W-5.6,0.3,5.4,H-0.3);s.addImage(f)}
  s.addText(p.name||'',{x:M,y:4.75,w:7,h:0.7,fontFace:KO,fontSize:30,bold:true,color:INK});
  if(p.tagline)s.addText(p.tagline,{x:M,y:5.45,w:7.2,h:0.5,fontFace:KO,fontSize:15,color:MUT});
  const cw=(p.coverWords||'').split(/[,·\/|]/).map(x=>x.trim()).filter(Boolean).slice(0,3);
  if(cw.length)s.addText(cw.join('   ·   '),{x:M,y:H-0.9,w:8,h:0.4,fontFace:SERIF,fontSize:13,color:INK,italic:true});
}
function about(pp,o,n){
  const p=S.profile;const s=base(pp,'About',n);title(s,'About me.');
  const L=[];if(p.bio)L.push({text:'약력\n',options:{bold:true,fontSize:11,color:MUT}},{text:clip(p.bio,160)+'\n\n',options:{fontSize:16,bold:true,color:INK}});
  if((p.education||[]).length){L.push({text:'학력\n',options:{bold:true,fontSize:11,color:MUT}});p.education.forEach(e=>L.push({text:`${e.school||''} ${e.major||''}${e.period?'  ('+e.period+')':''}\n`,options:{fontSize:13,color:INK}}));L.push({text:'\n',options:{fontSize:8}})}
  const ct=[];if(p.email&&p.showEmail!==false)ct.push('✉  '+p.email);if(p.phone&&p.showPhone)ct.push('☎  '+p.phone);(p.sns||[]).forEach(x=>ct.push((x.platform||'')+'  '+(x.handle||x.url||'')));
  if(ct.length){L.push({text:'연락처\n',options:{bold:true,fontSize:11,color:MUT}});ct.forEach(t=>L.push({text:t+'\n',options:{fontSize:12,color:INK}}))}
  s.addText(L.length?L:[{text:' '}],{x:M,y:2.3,w:5.4,h:4.5,fontFace:KO,valign:'top',paraSpaceAfter:2});
  if(p.intro)s.addText(clip(p.intro,620),{x:6.6,y:2.3,w:W-6.6-M,h:4.5,fontFace:KO,fontSize:13,color:INK,valign:'top',lineSpacingMultiple:1.35});
}
function numbers(pp,o,n,D){
  const s=base(pp,'At a glance',n);title(s,'Numbers.');
  const tiles=[[D.careers.length,'경력 · 활동'],[D.awards,'수상'],[D.excellent,'우수활동 · 선정'],[D.views,'콘텐츠 총 조회수'],[D.collabs,'브랜드 협업'],[D.certs,'자격증']].filter(t=>t[0]);
  const cols=Math.min(3,tiles.length)||1,tw=(W-2*M-(cols-1)*0.3)/cols,th=2;
  tiles.slice(0,6).forEach((t,i)=>{const x=M+(i%cols)*(tw+0.3),y=2.3+Math.floor(i/cols)*(th+0.3);
    s.addShape('rect',{x,y,w:tw,h:th,fill:{color:CARD},line:{color:LINE,width:0.5}});
    s.addText(fmtN(t[0]),{x:x+0.3,y:y+0.25,w:tw-0.6,h:1.1,fontFace:SERIF,fontSize:48,color:INK});
    s.addText(t[1],{x:x+0.3,y:y+1.35,w:tw-0.6,h:0.45,fontFace:KO,fontSize:13,color:MUT,bold:true})});
}
function honors(pp,o,n0,C){
  const H0=[];C.forEach(c=>(c.honors||[]).forEach(h=>H0.push({c,h})));if(!H0.length)return n0;
  const per8=8;let n=n0;
  for(let i=0;i<H0.length;i+=per8){const s=base(pp,'Honors',++n);title(s,'Honors.',i?'':'수상 · 선정 · 임명');
    H0.slice(i,i+per8).forEach((x,j)=>{const y=2.35+j*0.58;
      s.addText(x.h.kind||'',{x:M,y,w:1.6,h:0.45,fontFace:KO,fontSize:10,bold:true,color:MUT});
      s.addText([{text:x.h.label||'',options:{bold:true,color:INK,fontSize:14}},{text:'   '+clip(x.c.title,46),options:{color:MUT,fontSize:11}}],{x:M+1.6,y,w:W-2*M-3.4,h:0.45,fontFace:KO});
      s.addText(fmtD(x.c.end||x.c.start),{x:W-M-1.8,y,w:1.8,h:0.45,fontFace:KO,fontSize:11,color:MUT,align:'right'});
      s.addShape('line',{x:M,y:y+0.5,w:W-2*M,h:0,line:{color:LINE,width:0.5}})})}
  return n;
}
function careers(pp,o,n0,C){
  /* 유형별로 묶되 한 장에 8줄씩 이어서 채움 (적은 유형 때문에 빈 장이 생기지 않게) */
  const by={};C.forEach(c=>{const k=c.type||'기타';(by[k]=by[k]||[]).push(c)});
  const rows=[];Object.keys(by).forEach(k=>{rows.push({h:k,n:by[k].length});by[k].forEach(c=>rows.push({c}))});
  const pages=[];let cur=[],hgt=0;const hh=r=>r.h?0.52:0.66;rows.forEach(r=>{const need=hh(r)+(r.h?0.66:0);if(cur.length&&hgt+need>4.75){pages.push(cur);cur=[];hgt=0}cur.push(r);hgt+=hh(r)});if(cur.length)pages.push(cur);
  let n=n0;
  pages.forEach((pg,pi)=>{const s=base(pp,'Career',++n);title(s,'Career.',`활동 ${C.length}건${pages.length>1?`  (${pi+1}/${pages.length})`:''}`);
    let y=2.3;
    pg.forEach(r=>{
      if(r.h){s.addText(`${r.h}  ${r.n}`,{x:M,y,w:W-2*M,h:0.4,fontFace:KO,fontSize:12,bold:true,color:INK});s.addShape('line',{x:M,y:y+0.42,w:W-2*M,h:0,line:{color:INK,width:1}});y+=0.52;return}
      const c=r.c;const pf=c.pf&&c.pf.headline?c.pf:null;const hon=(c.honors||[]).map(h=>h.label).join(' · ');
      s.addText(per(c),{x:M,y,w:2.3,h:0.55,fontFace:KO,fontSize:10,color:MUT,valign:'top'});
      s.addText([{text:clip(c.title,46),options:{bold:true,fontSize:13,color:INK,breakLine:true}},{text:clip((pf?pf.headline:c.role||c.org||'')+(hon?'  ★ '+hon:''),92),options:{fontSize:10,color:MUT}}],{x:M+2.4,y,w:W-2*M-2.4,h:0.58,fontFace:KO,valign:'top'});
      s.addShape('line',{x:M,y:y+0.6,w:W-2*M,h:0,line:{color:LINE,width:0.5}});y+=0.66});
  });
  return n;
}
async function work(pp,o,n,w){
  const s=base(pp,'Works',n);const m=St.latest(w);const MK=St.metricsFor(w.kind);
  let im=await fileImg(w.thumb)||await fileImg((w.images||[])[0]);const yt=St.linkThumb(w.url);if(!im&&yt)im=await imgData(yt);
  const bx=M,by=1.0,bw=5.2,bh=6.0;
  if(im){s.addImage(fit(im,bx,by,bw,bh))}
  else{s.addShape('rect',{x:bx,y:by,w:bw,h:bh,fill:{color:CARD},line:{color:LINE,width:0.5}});
    s.addText(w.platform||w.kind||'게시물',{x:bx,y:by+bh/2-0.6,w:bw,h:0.6,align:'center',fontFace:KO,fontSize:22,bold:true,color:INK});
    s.addText(okURL(w.url)?'게시물 보기 ↗':'이미지 없음',{x:bx,y:by+bh/2+0.05,w:bw,h:0.4,align:'center',fontFace:KO,fontSize:12,color:MUT,hyperlink:okURL(w.url)?{url:w.url}:undefined})}
  const rx=bx+bw+0.5,rw=W-M-rx;
  if(w.template){s.addText(`👑 직접 만든 템플릿 · 반복 운영 시리즈`,{x:rx,y:H-1.4,w:rw,h:0.35,fontFace:KO,fontSize:11,bold:true,color:'8A6A12'})}
  s.addText([w.kind,w.platform,fmtD(w.uploadDate),w.channel==='other'?(w.account||'브랜드 계정'):'개인 계정'].filter(Boolean).join('  ·  '),{x:rx,y:1.0,w:rw,h:0.35,fontFace:KO,fontSize:11,color:MUT});
  s.addText(clip(w.title,40),{x:rx,y:1.35,w:rw,h:0.9,fontFace:KO,fontSize:26,bold:true,color:INK,valign:'top'});
  if(w.template){const t=St.tplStats(w);const tiles=[[t.count+'편','운영 게시물'],[fmtN(t.total),'총 조회수'],[fmtN(t.avg),'게시물당 평균'],t.time?[t.time,'제작 시간']:null].filter(Boolean);const tw2=(rw-0.3*(tiles.length-1))/tiles.length;
    tiles.forEach(([v,l],i)=>{const x=rx+i*(tw2+0.3);s.addShape('rect',{x,y:2.45,w:tw2,h:1.15,fill:{color:CARD},line:{color:LINE,width:0.5}});s.addText(String(v),{x:x+0.15,y:2.5,w:tw2-0.3,h:0.65,fontFace:SERIF,fontSize:20,color:INK,fit:'shrink'});s.addText(l,{x:x+0.15,y:3.12,w:tw2-0.3,h:0.35,fontFace:KO,fontSize:10,color:MUT,bold:true})});
    const T2=[];if(t.period)T2.push({text:'운영 기간  '+t.period+'\n',options:{fontSize:12,color:INK}});t.best.filter(b=>okURL(b.url)).forEach((b,i)=>T2.push({text:`대표작 ${i+1}${b.views?' · '+fmtN(b.views):''} ↗\n`,options:{fontSize:12,color:INK,hyperlink:{url:b.url}}}));if(w.insight)T2.push({text:'\n'+clip(w.insight,200),options:{fontSize:12,color:INK}});
    if(T2.length)s.addText(T2,{x:rx,y:3.85,w:rw,h:2.6,fontFace:KO,valign:'top'});return}
  const ks=MK.filter(k=>+m[k]).slice(0,4);if(!ks.length&&+m.views)ks.push('views');
  const tw=(rw-0.3*(Math.max(ks.length,1)-1))/Math.max(ks.length,1);
  ks.forEach((k,i)=>{const x=rx+i*(tw+0.3);s.addShape('rect',{x,y:2.45,w:tw,h:1.15,fill:{color:CARD},line:{color:LINE,width:0.5}});
    s.addText(fmtN(+m[k]||0),{x:x+0.15,y:2.5,w:tw-0.3,h:0.65,fontFace:SERIF,fontSize:24,color:INK});
    s.addText((St.METRICS[k]||k),{x:x+0.15,y:3.12,w:tw-0.3,h:0.35,fontFace:KO,fontSize:10,color:MUT,bold:true})});
  const T=[];const add=(h,t)=>{if(t){T.push({text:h+'\n',options:{bold:true,fontSize:11,color:MUT}},{text:clip(t,230)+'\n\n',options:{fontSize:12.5,color:INK}})}};
  add('What · 무엇을 왜',w.goal);add('How · 내가 한 일',w.how||w.tried);add('Result · 숫자가 말해 주는 것',w.meaning||w.insight);add('Next · 다음엔',w.next);if(o.review)add('아쉬웠던 점과 배운 것',w.regret);
  if((w.formats||[]).length)T.push({text:(w.formats||[]).map(f=>'#'+f).join('  '),options:{fontSize:11,color:MUT}});
  if(T.length)s.addText(T,{x:rx,y:ks.length?3.85:2.45,w:rw,h:ks.length?2.6:4,fontFace:KO,valign:'top',lineSpacingMultiple:1.2});
  if(okURL(w.url))s.addText('게시물 보기 ↗',{x:rx,y:H-0.95,w:3,h:0.35,fontFace:KO,fontSize:11,bold:true,color:INK,hyperlink:{url:w.url}});
}
function perf(pp,o,n,Wk){
  const by={};Wk.forEach(w=>{const k=w.kind||'기타';by[k]=by[k]||{n:0,v:0};by[k].n++;by[k].v+=+St.latest(w).views||0});
  const ks=Object.keys(by).filter(k=>by[k].v);if(!ks.length)return false;
  const s=base(pp,'Performance',n);title(s,'Performance.','유형별 총 조회수');
  s.addChart(pp.ChartType.bar,[{name:'조회수',labels:ks,values:ks.map(k=>by[k].v)}],{x:M,y:2.3,w:7.6,h:4.6,barDir:'bar',chartColors:[INK],catAxisLabelFontFace:KO,catAxisLabelFontSize:11,valAxisLabelFontSize:9,valAxisLabelColor:MUT,catAxisLabelColor:INK,valGridLine:{color:'DDDBD6',size:0.5},showValue:true,dataLabelFontSize:10,dataLabelColor:INK,dataLabelFormatCode:'#,##0'});
  const top=Wk.slice().sort((a,b)=>(+St.latest(b).views||0)-(+St.latest(a).views||0)).slice(0,5).filter(w=>+St.latest(w).views);
  s.addText([{text:'TOP 5\n',options:{bold:true,fontSize:11,color:MUT}},...top.map((w,i)=>({text:`${i+1}. ${clip(w.title,24)}  ${fmtN(+St.latest(w).views)}\n`,options:{fontSize:13,color:INK}}))],{x:8.7,y:2.3,w:W-8.7-M,h:4.6,fontFace:KO,valign:'top',paraSpaceAfter:6});
  return true;
}
function collabs(pp,o,n,L){
  const s=base(pp,'Collaboration',n);title(s,'Brands.',`브랜드 협업 ${L.length}건`);
  const cols=4,cw=(W-2*M-0.3*(cols-1))/cols;
  L.slice(0,20).forEach((c,i)=>{const x=M+(i%cols)*(cw+0.3),y=2.3+Math.floor(i/cols)*0.95;
    s.addShape('rect',{x,y,w:cw,h:0.8,fill:{color:CARD},line:{color:LINE,width:0.5}});
    s.addText([{text:clip(c.brand,18),options:{bold:true,fontSize:13,color:INK,breakLine:true}},{text:clip([c.category,c.item].filter(Boolean).join(' · '),26),options:{fontSize:9.5,color:MUT}}],{x:x+0.15,y,w:cw-0.3,h:0.8,fontFace:KO,valign:'middle'})});
}
function certs(pp,o,n,L){
  const s=base(pp,'Certificates',n);title(s,'Certificates.');
  L.slice(0,10).forEach((c,j)=>{const y=2.35+j*0.48;
    s.addText([{text:c.name+'  ',options:{bold:true,fontSize:14,color:INK}},{text:[c.grade,c.issuer].filter(Boolean).join(' · '),options:{fontSize:11,color:MUT}}],{x:M,y,w:W-2*M-2,h:0.4,fontFace:KO});
    s.addText(fmtD(c.date),{x:W-M-2,y,w:2,h:0.4,fontFace:KO,fontSize:11,color:MUT,align:'right'})});
}
function school(pp,o,n,L){
  const per=7;for(let i=0;i<L.length;i+=per){const s=base(pp,'School',++n);title(s,'School work.',`학교 과제 · 프로젝트 ${L.length}건`);
    L.slice(i,i+per).forEach((x,j)=>{const y=2.3+j*0.66;
      s.addText([x.course,x.semester].filter(Boolean).join(' · '),{x:M,y,w:2.6,h:0.6,fontFace:KO,fontSize:10,color:MUT,valign:'top'});
      s.addText([{text:clip(x.title,44)+(x.grade&&(o.priv||x.showGrade)?'   '+x.grade:''),options:{bold:true,fontSize:13,color:INK,breakLine:true}},{text:clip([x.kind,x.team,x.role].filter(Boolean).join(' · ')+(x.summary?'  —  '+x.summary:''),96),options:{fontSize:10,color:MUT}}],{x:M+2.7,y,w:W-2*M-2.7,h:0.6,fontFace:KO,valign:'top'});
      s.addShape('line',{x:M,y:y+0.62,w:W-2*M,h:0,line:{color:LINE,width:0.5}})})}
  return n;
}
function closing(pp){
  const p=S.profile;const s=pp.addSlide();s.background={color:INK};
  s.addText('Thank you.',{x:M,y:2.2,w:W-2*M,h:1.8,fontFace:SERIF,fontSize:80,color:BG});
  const ct=[p.name,p.email&&p.showEmail!==false?p.email:'',p.phone&&p.showPhone?p.phone:'',...(p.sns||[]).map(x=>x.handle||'')].filter(Boolean).join('   ·   ');
  s.addText(ct,{x:M,y:4.3,w:W-2*M,h:0.5,fontFace:KO,fontSize:14,color:'CFCDC8'});
}

/* ---------- 만들기 ---------- */
async function build(o,say){
  await lib();say('슬라이드 만드는 중…');
  const pp=new PptxGenJS();pp.layout='LAYOUT_WIDE';pp.author=S.profile.name||'';pp.title=(S.profile.name||'')+' 포트폴리오';
  const C=St.careerOrder(S.careers).filter(c=>o.priv||c.public!==false);
  let Wk=S.works.filter(w=>(o.priv||w.public)&&!(w.templateId&&S.works.some(t=>t.id===w.templateId&&t.template)));
  if(o.sort==='views')Wk.sort((a,b)=>(+St.latest(b).views||0)-(+St.latest(a).views||0));else Wk.sort((a,b)=>(b.uploadDate||'')<(a.uploadDate||'')?-1:1);
  if(o.max)Wk=Wk.slice(0,o.max);
  const awards=C.filter(c=>(c.honors||[]).some(h=>h.kind===St.L('수상'))).length,excellent=C.filter(c=>(c.honors||[]).some(h=>h.kind===St.L('우수활동자'))).length;
  const CL=S.collabs.filter(c=>o.priv||c.public!==false);const CE=S.certs.filter(c=>(o.priv||c.public!==false)&&c.status===St.L('취득'));
  const D={careers:C,awards,excellent,views:S.works.filter(w=>o.priv||w.public).reduce((a,w)=>a+(+St.latest(w).views||0),0),collabs:CL.length,certs:CE.length};
  let n=1;
  if(o.cover)await cover(pp,o);
  if(o.about)about(pp,o,++n);
  if(o.numbers)numbers(pp,o,++n,D);
  if(o.honors)n=honors(pp,o,n,C);
  if(o.careers)n=careers(pp,o,n,C);
  if(o.works){for(let i=0;i<Wk.length;i++){say(`제작물 ${i+1}/${Wk.length} 넣는 중…`);await work(pp,o,++n,Wk[i])}}
  if(o.perf&&perf(pp,o,n+1,S.works.filter(w=>o.priv||w.public)))n++;
  const SC=(S.school||[]).filter(x=>o.priv||x.public).sort((a,b)=>(b.date||'')<(a.date||'')?-1:1);if(o.school&&SC.length)n=school(pp,o,n,SC);
  if(o.collabs&&CL.length)collabs(pp,o,++n,CL);
  if(o.certs&&CE.length)certs(pp,o,++n,CE);
  if(o.cover)closing(pp);
  say('파일로 저장하는 중…');
  const blob=await pp.write({outputType:'blob'});
  const d=new Date();const name=`${S.profile.name||'portfolio'}_포트폴리오_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.pptx`;
  return {blob,name,count:n+(o.cover?1:0)};
}

/* 옵션 창 */
function open(){
  const pubW=S.works.filter(w=>w.public).length;
  UI.openModal(UI.head('PPT로 뽑기','지금까지의 활동을 사이트와 같은 디자인의 발표 자료(.pptx)로 만들어요. 파워포인트·키노트·구글 슬라이드에서 열려요.')+`
  <div class="stack" style="gap:14px">
    <div><h4 style="margin-bottom:8px">넣을 내용</h4><div class="row" style="gap:6px 16px;flex-wrap:wrap">
      ${[['cover','표지 · 마지막 장'],['about','자기소개'],['numbers','숫자로 보는 나'],['honors','수상 · 선정'],['careers','경력 (유형별)'],['works','제작물 (1개당 1장)'],['school','학교 과제'],['perf','성과 그래프'],['collabs','브랜드 협업'],['certs','자격증']].map(([k,l])=>`<label class="row sm" style="gap:6px"><input type="checkbox" data-o="${k}" checked> ${l}</label>`).join('')}</div></div>
    <div class="form"><label class="f">제작물 순서<select id="ppSort"><option value="views">조회수 높은 순</option><option value="date">최신 순</option></select></label>
      <label class="f">제작물 최대 개수<select id="ppMax"><option value="10">10개</option><option value="20">20개</option><option value="0">전부</option><option value="5">5개</option></select></label></div>
    <label class="row sm" style="gap:6px"><input type="checkbox" id="ppPriv"> 비공개로 둔 경력·제작물도 넣기 (지금 공개 제작물 ${pubW}개)</label>
    <label class="row sm" style="gap:6px"><input type="checkbox" id="ppRev"> 아쉬운 점 · 다음엔(회고)도 넣기</label>
    <p class="sm mut">💡 인스타·틱톡 게시물은 앱 정책상 사진을 자동으로 가져올 수 없어서 "게시물 보기" 링크 카드로 들어가요. 제작물에 <b>썸네일</b>(게시물 캡처)을 올려 두면 그 사진이 들어가요. 유튜브는 썸네일이 자동으로 들어가요.</p>
    <div id="ppLog" class="sm mut"></div>
  </div>
  <div class="mfoot"><span></span><button class="btn pri" id="ppGo">PPT 만들기</button></div>`);
  UI.$('#ppGo').onclick=async e=>{const b=e.target;b.disabled=true;const log=UI.$('#ppLog');const say=t=>log.textContent=t;
    const o={priv:UI.$('#ppPriv').checked,review:UI.$('#ppRev').checked,sort:UI.$('#ppSort').value,max:+UI.$('#ppMax').value};
    document.querySelectorAll('[data-o]').forEach(x=>o[x.dataset.o]=x.checked);
    try{const r=await build(o,say);say(`완성! 슬라이드 ${r.count}장`);await UI.download(r.blob,r.name);UI.toast('PPT 파일을 만들었어요')}
    catch(err){console.error(err);say('⚠ '+(err.message||err));UI.toast(err.message||'만들지 못했어요')}finally{b.disabled=false}};
}
window.PPT={open,build};
})();
