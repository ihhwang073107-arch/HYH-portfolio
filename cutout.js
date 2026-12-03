/* 자동 누끼: 브라우저 안에서 배경을 지움 (외부 서비스·AI 키 필요 없음)
   방식: 사진 가장자리 색으로 배경 모델을 만들고, 가장자리와 이어진 '배경과 비슷한 영역'을 지운 뒤
   사람 영역만 남기고 가장자리를 부드럽게 처리. 단색·그라데이션 배경(스튜디오, 벽)에서 가장 잘 됨. */
(function(){
async function loadImg(blob){const u=URL.createObjectURL(blob);const im=new Image();im.src=u;await im.decode();return {im,u}}
function boxBlur(a,w,h,r){const t=new Float32Array(a.length),o=new Float32Array(a.length);
  for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[y*w+x]=s/(2*r+1);const x1=Math.min(w-1,x+r+1),x0=Math.max(0,x-r);s+=a[y*w+x1]-a[y*w+x0]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/(2*r+1);const y1=Math.min(h-1,y+r+1),y0=Math.max(0,y-r);s+=t[y1*w+x]-t[y0*w+x]}}
  return o}
/* 핵심: 작은 크기에서 마스크 계산 */
function computeMask(data,w,h,sens){
  const K=Math.max(3,Math.round(w*.012));
  const L=new Float32Array(h*3),R=new Float32Array(h*3);
  for(let y=0;y<h;y++)for(let c=0;c<3;c++){let a=0,b=0;for(let x=0;x<K;x++){a+=data[(y*w+x)*4+c];b+=data[(y*w+w-1-x)*4+c]}L[y*3+c]=a/K;R[y*3+c]=b/K}
  // 세로 방향으로 부드럽게
  const sm=(A)=>{const r=Math.max(4,Math.round(h*.02));const O=new Float32Array(A.length);for(let c=0;c<3;c++)for(let y=0;y<h;y++){let s=0,n=0;for(let k=-r;k<=r;k++){const yy=y+k;if(yy<0||yy>=h)continue;s+=A[yy*3+c];n++}O[y*3+c]=s/n}return O};
  const Ls=sm(L),Rs=sm(R);
  // 가장자리 잡음 → 임계값
  const devs=[];for(let y=0;y<h;y+=2)for(let x=0;x<K;x++){for(const xx of [x,w-1-x]){const i=(y*w+xx)*4,S=xx<K?Ls:Rs;devs.push(Math.hypot(data[i]-S[y*3],data[i+1]-S[y*3+1],data[i+2]-S[y*3+2]))}}
  devs.sort((a,b)=>a-b);const noise=devs[Math.floor(devs.length*.9)]||4;
  const T=Math.max(12,noise*2.4+8)*sens;
  const d=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=x/(w-1),i=(y*w+x)*4;const br=Ls[y*3]*(1-t)+Rs[y*3]*t,bg=Ls[y*3+1]*(1-t)+Rs[y*3+1]*t,bb=Ls[y*3+2]*(1-t)+Rs[y*3+2]*t;
    const dr=data[i]-br,dg=data[i+1]-bg,db=data[i+2]-bb;const lum=Math.abs(.3*dr+.59*dg+.11*db);d[y*w+x]=Math.sqrt(dr*dr*.9+dg*dg*1.1+db*db)*.8+lum*.35}
  let ds=boxBlur(d,w,h,1);
  const bgm=new Uint8Array(w*h),q=new Int32Array(w*h);let qh=0,qt=0;
  const flood=(dist,TT)=>{bgm.fill(0);qh=qt=0;const push=i=>{if(!bgm[i]&&dist[i]<TT){bgm[i]=1;q[qt++]=i}};
    for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
    while(qh<qt){const i=q[qh++],x=i%w,y=(i/w)|0;if(x>0)push(i-1);if(x<w-1)push(i+1);if(y>0)push(i-w);if(y<h-1)push(i+w)}};
  flood(ds,T);
  // 2~3번 다듬기: 찾은 배경 픽셀로 배경 색을 다시 그려서(그림자·비네팅 반영) 다시 비교
  const rB=Math.max(6,Math.round(Math.max(w,h)*.05));
  for(let it=0;it<3;it++){
    const wb=new Float32Array(w*h);for(let i=0;i<w*h;i++)wb[i]=bgm[i];const Bw=boxBlur(boxBlur(wb,w,h,rB),w,h,rB);
    const ch=[0,1,2].map(c=>{const a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=bgm[i]?data[i*4+c]:0;return boxBlur(boxBlur(a,w,h,rB),w,h,rB)});
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let br,bg,bb;if(Bw[i]>.02){br=ch[0][i]/Bw[i];bg=ch[1][i]/Bw[i];bb=ch[2][i]/Bw[i]}else{const t=x/(w-1);br=Ls[y*3]*(1-t)+Rs[y*3]*t;bg=Ls[y*3+1]*(1-t)+Rs[y*3+1]*t;bb=Ls[y*3+2]*(1-t)+Rs[y*3+2]*t}
      const dr=data[i*4]-br,dg=data[i*4+1]-bg,db=data[i*4+2]-bb;const lum=Math.abs(.3*dr+.59*dg+.11*db);d[i]=Math.sqrt(dr*dr*.9+dg*dg*1.1+db*db)*.8+lum*.35}
    ds=boxBlur(d,w,h,1);flood(ds,T*(it?1:1.1));
  }
  // 가장 큰 사람 영역만 남김
  const lab=new Int32Array(w*h);let best=0,bestN=0,id=0;
  for(let s=0;s<w*h;s++){if(bgm[s]||lab[s])continue;id++;let n=0;qh=qt=0;q[qt++]=s;lab[s]=id;while(qh<qt){const i=q[qh++];n++;const x=i%w,y=(i/w)|0;const nb=[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1];for(const j of nb)if(j>=0&&!bgm[j]&&!lab[j]){lab[j]=id;q[qt++]=j}}if(n>bestN){bestN=n;best=id}}
  const fg=new Float32Array(w*h);for(let i=0;i<w*h;i++)fg[i]=lab[i]===best?1:0;
  // 팔과 몸 사이처럼 갇힌 배경색 구멍 지우기
  const inner=new Uint8Array(w*h);for(let i=0;i<w*h;i++)inner[i]=fg[i]&&ds[i]<T*.55?1:0;
  const seen=new Uint8Array(w*h);for(let s=0;s<w*h;s++){if(!inner[s]||seen[s])continue;qh=qt=0;q[qt++]=s;seen[s]=1;while(qh<qt){const i=q[qh++];const x=i%w,y=(i/w)|0;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0&&inner[j]&&!seen[j]){seen[j]=1;q[qt++]=j}}if(qt>w*h*.0015)for(let k=0;k<qt;k++)fg[q[k]]=0}
  // 테두리 정리
  let m=boxBlur(fg,w,h,2);for(let i=0;i<m.length;i++)m[i]=m[i]>.5?1:0;
  m=boxBlur(m,w,h,1);
  const plain=noise<22;
  return {mask:m,plain,coverage:bestN/(w*h)};
}
async function cutout(blob,{sens=1,maxOut=1600}={}){
  const {im,u}=await loadImg(blob);const W=im.naturalWidth,H=im.naturalHeight;
  const sc=Math.min(1,520/Math.max(W,H));const w=Math.round(W*sc),h=Math.round(H*sc);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);
  const {mask,plain,coverage}=computeMask(x.getImageData(0,0,w,h).data,w,h,sens);
  // 작은 마스크 → 원본 크기
  const mc=document.createElement('canvas');mc.width=w;mc.height=h;const mx=mc.getContext('2d');const md=mx.createImageData(w,h);
  for(let i=0;i<w*h;i++){md.data[i*4+3]=Math.round(mask[i]*255)}mx.putImageData(md,0,0);
  const so=Math.min(1,maxOut/Math.max(W,H));const OW=Math.round(W*so),OH=Math.round(H*so);
  const oc=document.createElement('canvas');oc.width=OW;oc.height=OH;const ox=oc.getContext('2d');
  ox.drawImage(im,0,0,OW,OH);ox.globalCompositeOperation='destination-in';ox.imageSmoothingQuality='high';ox.filter=`blur(${Math.max(.6,OW/w*.45)}px)`;ox.drawImage(mc,0,0,OW,OH);ox.filter='none';
  // 사람 영역만 잘라내기
  let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++)if(mask[y*w+xx]>.3){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
  URL.revokeObjectURL(u);
  if(x1<=x0||y1<=y0)return {blob:null,plain,coverage};
  const k=OW/w,pad=Math.round(Math.max(8,(x1-x0)*.14)*k);const cx=Math.max(0,Math.floor(x0*k)-pad),cy=Math.max(0,Math.floor(y0*k)-pad),cw=Math.min(OW,Math.ceil((x1+1)*k)+pad)-cx,ch=Math.min(OH,Math.ceil((y1+1)*k)+pad)-cy;
  const fc=document.createElement('canvas');fc.width=cw;fc.height=ch;const fx=fc.getContext('2d');fx.drawImage(oc,cx,cy,cw,ch,0,0,cw,ch);
  // 아주 옅게 남은 배경 흔적 지우기 (그림자 효과에서 회색 띠로 보이는 것 방지)
  const id=fx.getImageData(0,0,cw,ch),A=id.data;for(let i=3;i<A.length;i+=4){const v=A[i];A[i]=v<48?0:v>215?255:Math.round((v-48)/(215-48)*255)}fx.putImageData(id,0,0);
  const out=await new Promise(r=>fc.toBlob(r,'image/png'));
  return {blob:out,plain,coverage};
}
async function hasAlpha(blob){try{const {im,u}=await loadImg(blob);const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data;URL.revokeObjectURL(u);let t=0;for(const [a,b] of [[1,1],[46,1],[1,46],[46,46]])if(d[(b*48+a)*4+3]<30)t++;return t>=2}catch(e){return false}}
window.Cutout={cutout,hasAlpha};
})();
