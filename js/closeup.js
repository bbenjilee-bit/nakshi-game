'use strict';
/* ================= 물고기 클로즈업 ================= */
// 낚싯줄에 매달린 고품질 물고기. 몸통 · 비늘 · 무늬 · 지느러미를 물고기마다 코드로 그려요.
const CU={ready:false,open:false,fish:null,t:0,thrash:0,next:2,yaw:0,drag:null,drops:[]};
const CU_BG={dock:['#2f63d8','#8ab8ff','#c9b4f0'],river:['#2f8a9a','#9fd8c8','#d8e8b0'],sea:['#2a6fd0','#7fc4f0','#f6c8a8'],deep:['#14284f','#2f5a98','#6a6ab0'],
  tropical:['#1aa0c8','#7fe0e8','#f8e0a0'],volcano:['#5a2a3a','#c8604a','#f0b070']};
function cuInit(){
  if(CU.ready||!window.THREE)return;
  const cv=$('#cuCanvas');
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,4/5,.1,100);cam.position.set(0,-.9,13.5);cam.lookAt(0,-1.45,0);
  const env=new THREE.Scene();const g=new THREE.SphereGeometry(20,32,16),cols=[];const top=new THREE.Color(0x6aa0ff),mid=new THREE.Color(0xffffff),bot=new THREE.Color(0xd8c0f0);
  for(let i=0;i<g.attributes.position.count;i++){const y=g.attributes.position.getY(i)/20;const c=y>0?mid.clone().lerp(top,y):mid.clone().lerp(bot,-y);cols.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));env.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  for(const [x,y,z,s] of[[6,8,6,5],[-8,3,4,3],[0,-6,8,4]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({color:0xffffff}));p.position.set(x,y,z);p.lookAt(0,0,0);env.add(p);}
  sc.environment=new THREE.PMREMGenerator(R).fromScene(env,.04).texture;
  sc.add(new THREE.HemisphereLight(0xcfe2ff,0xb8a8c8,.38));
  const key=new THREE.DirectionalLight(0xfff1df,1.45);key.position.set(6,5,3);sc.add(key);
  const rim=new THREE.DirectionalLight(0xd8e8ff,.9);rim.position.set(-5,2,-6);sc.add(rim);
  Object.assign(CU,{R,sc,cam,cv,ready:true});
  new ResizeObserver(cuFit).observe($('#cuStage'));
  cv.addEventListener('pointerdown',e=>{CU.drag={x:e.clientX};cv.setPointerCapture?.(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!CU.drag)return;CU.yaw+=(e.clientX-CU.drag.x)*.01;CU.drag.x=e.clientX;});
  const end=()=>{CU.drag=null;};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  const dg=new THREE.SphereGeometry(.045,10,8),dm=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.55,roughness:0,clearcoat:1,envMapIntensity:2.5});CU.dropGeo=dg;CU.dropMat=dm;
}
function cuFit(){if(!CU.ready)return;const r=$('#cuStage').getBoundingClientRect();if(r.width<10)return;CU.R.setSize(r.width,r.height,false);CU.cam.aspect=r.width/r.height;CU.cam.updateProjectionMatrix();cuRuler();}

/* ---------- 모양 ---------- */
// 종마다 다른 몸매는 fishform.js의 표(FFORM)에서 가져와요
function cuShape(sp){
  if(sp._S)return sp._S;const f=fishForm(sp),S={fm:f,L:f.L,H0:f.H,W0:f.W,front:f.fr||.3,back:f.bk||.4,end:f.en||.2,yOff:f.yo!=null?f.yo:-.11,ns:f.ns||.5,hump:f.hump||null,bel:f.bel||0,hw:f.hw||0,flat:!!f.flat,ray:f.ray||null,
    tail:f.tail[0],scales:f.sc!=null?f.sc:1,pec:f.pec,pel:f.pel,lip:f.lip!=null?f.lip:1};
  const sf=S.sf=clamp(S.H0/.66,.62,1.35);S.fr2=S.front;S.tk=f.tail[0]==='clavus'?f.tail[1]:f.tail[0]==='whip'?1:f.tail[1]*Math.max(.62,sf*.95);
  S.fins2=(f.fins||[]).map(([nm,uc,us,h,sd])=>[nm,uc,us,h*(S.L>6?.95:nm==='sun'?1.2:Math.max(.72,sf)),sd]);
  S.er=clamp(.1*Math.pow(S.H0/.66,.6),.055,.15)*f.eye[0];S.er=Math.min(S.er,S.ray?.12:S.H0*.42);S.eu=f.eye[1];S.eth=f.eye[2];
  return sp._S=S;
}
function cuProf(S,u){const f=u<S.front?Math.pow(Math.max(0,1-Math.pow(1-u/S.front,2)),S.ns):1;const b=u>S.back?lerp(1,S.end,Math.pow(sstep(S.back,1,u),.85)):1;return f*b;}
const cuYc=(S,u)=>S.yOff*(1-sstep(0,.32,u))+.04*Math.sin(u*Math.PI);
// 등(d=1) · 배(d=-1) 쪽 높이
function cuSurf2(S,u,d){const r=S.ray?Math.pow(Math.max(0,Math.sin(Math.min(1,u*.96+.03)*Math.PI)),.6):cuProf(S,u);let k=d<0?1.06*(1+S.bel*Math.sin(clamp((u-.12)/.6,0,1)*Math.PI)):1;if(S.hump&&d>0){const q=(u-S.hump[0])/S.hump[1];k+=S.hump[2]*Math.exp(-q*q);}return S.H0*r*k;}
function cuSurfW(S,u){return S.ray?S.W0*rayWing(S.ray,u):S.W0*cuProf(S,u)*(1+S.hw*(1-sstep(.02,.42,u)));}
function cuSurf(S,u,th){const s=Math.sin(th),c=Math.cos(th);let y=c*cuSurf2(S,u,c<0?-1:1);if(S.ray)y*=1-.9*Math.pow(Math.abs(s),1.5)*.55;return new THREE.Vector3(s*cuSurfW(S,u)*(1-.08*c),cuYc(S,u)+y,S.L/2-u*S.L);}
function cuSurfN(S,u,th){const e=.004,p=cuSurf(S,clamp(u-e,.003,1),th),q=cuSurf(S,clamp(u+e,.003,1),th),a=cuSurf(S,clamp(u,.003,1),th-.02),b=cuSurf(S,clamp(u,.003,1),th+.02);
  const n=q.sub(p).cross(b.sub(a)).normalize();const o=cuSurf(S,clamp(u,.003,1),th);o.y-=cuYc(S,u);o.z=0;if(n.dot(o)<0)n.negate();return n;}

/* ---------- 무늬 텍스처 ---------- */
function cuRng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const shade=(hex,k)=>{const c=new THREE.Color(hex);if(k>1)c.lerp(new THREE.Color(0xffffff),k-1);else c.multiplyScalar(k);return'#'+c.getHexString();};
function cuTextures(sp,S,seed,K=1){
  const TW=2048,TH=1024,rnd=cuRng(seed),col=sp.col,pat=sp.pat;
  const cnv=document.createElement('canvas');cnv.width=TW*K;cnv.height=TH*K;const c=cnv.getContext('2d');c.scale(K,K);
  const g=c.createLinearGradient(0,0,0,TH);g.addColorStop(0,shade(col.b,.78));g.addColorStop(.28,col.b);g.addColorStop(.43,col.belly);g.addColorStop(.57,col.belly);g.addColorStop(.72,col.b);g.addColorStop(1,shade(col.b,.78));
  c.fillStyle=g;c.fillRect(0,0,TW,TH);
  const dots=(n,rmin,rmax,color,vband)=>{c.fillStyle=color;for(let i=0;i<n;i++){const u=lerp(.15,.95,rnd());let v=rnd()*vband;if(rnd()<.5)v=1-v;const r=lerp(rmin,rmax,rnd());for(const oy of[-TH,0,TH]){c.beginPath();c.ellipse(u*TW,v*TH+oy,r*1.3,r,0,0,7);c.fill();}}};
  c.save();
  if(pat==='spots')dots(70,8,22,'rgba(40,25,10,.38)',.36);
  if(pat==='bluespots')dots(110,5,10,'rgba(120,210,255,.95)',.3);
  if(pat==='leopard'){for(let i=0;i<60;i++){const u=lerp(.18,.95,rnd()),v0=rnd()*.34,v=rnd()<.5?v0:1-v0,r=lerp(14,26,rnd());c.fillStyle='rgba(60,35,10,.6)';c.beginPath();c.ellipse(u*TW,v*TH,r*1.3,r,0,0,7);c.fill();c.fillStyle=col.b;c.beginPath();c.ellipse(u*TW,v*TH,r*.6,r*.45,0,0,7);c.fill();}}
  if(pat==='wavy'){c.strokeStyle='rgba(15,35,45,.65)';c.lineWidth=14;for(const side of[0,1])for(let j=0;j<7;j++){c.beginPath();for(let x=TW*.2;x<TW;x+=16){const v=.04+j*.04+Math.sin(x*.012+j*1.7)*.02;const y=(side?1-v:v)*TH;x===TW*.2?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();}}
  if(pat==='line'){c.fillStyle=col.fin;c.globalAlpha=.85;c.fillRect(TW*.12,TH*.22,TW*.88,TH*.05);c.fillRect(TW*.12,TH*.73,TW*.88,TH*.05);c.globalAlpha=1;}
  if(pat==='stripes'){c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<5;i++){const x=TW*(.28+i*.14);c.beginPath();c.ellipse(x,TH*.5,TW*.03,TH*.42,0,0,7);c.fill();}}
  if(pat==='bars'){c.fillStyle=col.fin;c.globalAlpha=.75;for(let i=0;i<6;i++){const x=TW*(.22+i*.12);c.fillRect(x,0,TW*.045,TH);}c.globalAlpha=1;}
  if(pat==='glow'){dots(160,4,10,'rgba(255,255,220,.55)',.5);}
  c.restore();
  // 머리 쪽은 부드러운 피부, 아가미 덮개 선
  const hg=c.createLinearGradient(0,0,TW*.22,0);hg.addColorStop(0,shade(col.b,1.08)+'ff');hg.addColorStop(.85,shade(col.b,1.08)+'55');hg.addColorStop(1,shade(col.b,1.08)+'00');c.fillStyle=hg;c.fillRect(0,0,TW*.22,TH);
  if(S.scales>0&&!S.ray){c.strokeStyle='rgba(60,40,30,.35)';c.lineWidth=5;c.beginPath();for(let i=0;i<=40;i++){const v=.12+i/40*.76;const x=TW*(.19+.025*Math.sin(v*Math.PI));i?c.lineTo(x,TH*v):c.moveTo(x,TH*v);}c.stroke();}
  // 비늘 + 요철
  const hgt=document.createElement('canvas');hgt.width=TW/2*K;hgt.height=TH/2*K;const h=hgt.getContext('2d');h.scale(K,K);h.fillStyle='#808080';h.fillRect(0,0,TW/2,TH/2);
  if(S.scales>0){const big=S.L>5?.6:1;const sx=74*big,sy=48*big;const nc=Math.ceil(TW/(sx*.72))+2,nr=Math.ceil(TH/(sy*.86))+2;const A=S.scales;
    for(let ci=nc;ci>=0;ci--){const x0=ci*sx*.72;const u=x0/TW;if(u<.2)continue;const fade=sstep(.2,.26,u)*(1-sstep(.97,1,u))*A;
      for(let ri=-1;ri<nr;ri++){const y=ri*sy*.86+(ci%2?sy*.43:0);const vb=Math.abs(y/TH-.5);const s=.75+.25*sstep(0,.35,vb);const ex=sx*.58*s,ey=sy*.62*s;
        const gr=c.createRadialGradient(x0-ex*.4,y,ex*.1,x0,y,ex*1.05);gr.addColorStop(0,`rgba(255,255,255,${.13*fade})`);gr.addColorStop(.75,`rgba(255,255,255,${.04*fade})`);gr.addColorStop(1,`rgba(0,0,0,${.1*fade})`);
        c.fillStyle=gr;c.beginPath();c.ellipse(x0,y,ex,ey,0,-Math.PI/2,Math.PI/2);c.closePath();c.fill();
        c.strokeStyle=`rgba(50,30,20,${.26*fade})`;c.lineWidth=2;c.beginPath();c.ellipse(x0,y,ex,ey,0,-Math.PI/2,Math.PI/2);c.stroke();
        const hx=x0/2,hy=y/2,hex=ex/2,hey=ey/2;const hg2=h.createLinearGradient(hx-hex*.2,0,hx+hex,0);
        hg2.addColorStop(0,`rgba(90,90,90,${fade})`);hg2.addColorStop(.85,`rgba(205,205,205,${fade})`);hg2.addColorStop(1,`rgba(70,70,70,${fade})`);
        h.fillStyle=hg2;h.beginPath();h.ellipse(hx,hy,hex,hey,0,-Math.PI/2,Math.PI/2);h.closePath();h.fill();}}}
  else{for(let i=0;i<900;i++){const x=rnd()*TW/2,y=rnd()*TH/2;h.fillStyle=`rgba(${rnd()<.5?60:200},${rnd()<.5?60:200},128,.35)`;h.beginPath();h.arc(x,y,1.5+rnd()*2.5,0,7);h.fill();}}
  const w=TW/2*K,ht=TH/2*K,hd=h.getImageData(0,0,w,ht).data;const nm=document.createElement('canvas');nm.width=w;nm.height=ht;const ncx=nm.getContext('2d');const out=ncx.createImageData(w,ht);
  const at=(x,y)=>hd[((((y%ht)+ht)%ht)*w+clamp(x,0,w-1))*4]/255;
  for(let y=0;y<ht;y++)for(let x=0;x<w;x++){const dx=(at(x+1,y)-at(x-1,y))*2.2,dy=(at(x,y+1)-at(x,y-1))*2.2;const l=Math.hypot(dx,dy,1);const i=(y*w+x)*4;
    out.data[i]=(-dx/l*.5+.5)*255;out.data[i+1]=(dy/l*.5+.5)*255;out.data[i+2]=(1/l*.5+.5)*255;out.data[i+3]=255;}
  ncx.putImageData(out,0,0);
  const map=new THREE.CanvasTexture(cnv);map.encoding=THREE.sRGBEncoding;map.anisotropy=8;map.wrapT=THREE.RepeatWrapping;
  const nrm=new THREE.CanvasTexture(nm);nrm.wrapT=THREE.RepeatWrapping;return{map,nrm};
}
function cuFinTex(sp){
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const f=new THREE.Color(sp.col.fin),r=f.r*255|0,g=f.g*255|0,b=f.b*255|0;
  const gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,`rgba(${r},${g},${b},.95)`);gr.addColorStop(.75,`rgba(${r},${g},${b},.6)`);gr.addColorStop(1,`rgba(${r},${g},${b},.3)`);x.fillStyle=gr;x.fillRect(0,0,512,256);
  for(let i=0;i<=40;i++){const px=i/40*512;x.strokeStyle=i%2?`rgba(${r*.55|0},${g*.55|0},${b*.55|0},.45)`:'rgba(255,255,255,.4)';x.lineWidth=i%2?2.2:1.4;x.beginPath();x.moveTo(px,0);x.lineTo(px+Math.sin(i)*6,256);x.stroke();}
  x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,236,512,20);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function cuEyeTex(sp){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const ir=sp.time==='night'||sp.loc==='deep'?'#d8a030':'#c8a050';
  x.fillStyle='#e8e2d6';x.fillRect(0,0,256,256);
  const g=x.createRadialGradient(128,128,20,128,128,118);g.addColorStop(0,'#08080c');g.addColorStop(.44,'#08080c');g.addColorStop(.5,shade(ir,.7));g.addColorStop(.82,ir);g.addColorStop(.93,'#f0e0a0');g.addColorStop(1,'#5a4a36');
  x.fillStyle=g;x.beginPath();x.arc(128,128,118,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.ellipse(96,90,22,16,-.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(158,160,9,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
const TAILS={
  fork:[[-.17,0],[-.42,.3],[-.78,.78],[-.95,1.08],[-.7,1.02],[-.35,.8],[.03,.58],[.4,.82],[.75,1.05],[.98,1.1],[.86,.76],[.46,.3],[.17,0]],
  crescent:[[-.12,0],[-.35,.25],[-.8,.7],[-1.15,1.05],[-.9,.95],[-.4,.55],[0,.32],[.4,.55],[.9,.95],[1.15,1.05],[.8,.7],[.35,.25],[.12,0]],
  round:[[-.2,0],[-.45,.3],[-.55,.6],[-.35,.85],[0,.92],[.35,.85],[.55,.6],[.45,.3],[.2,0]],
  point:[[-.1,0],[-.16,.4],[0,.75],[.16,.4],[.1,0]],
  clavus:[[-.75,0],[-.9,.12],[-.6,.26],[0,.32],[.6,.26],[.9,.12],[.75,0]]
};
const DORSALS={
  normal:[[-.9,0],[-.86,.38],[-.72,.56],[-.5,.5],[-.1,.36],[.35,.28],[.75,.16],[.95,0]],
  spiny:[[-.9,0],[-.8,.7],[-.65,.4],[-.5,.75],[-.35,.42],[-.2,.72],[-.05,.4],[.1,.62],[.3,.36],[.6,.3],[.9,0]],
  tri:[[-.4,0],[-.25,.6],[-.05,.85],[.1,.5],[.4,0]],
  small:[[-.25,0],[-.1,.35],[.1,.4],[.25,0]],
  long:[[-1,0],[-.95,.35],[-.5,.3],[0,.3],[.5,.28],[.95,.2],[1,0]],
  fringe:[[-1,0],[-.9,.22],[-.5,.26],[0,.26],[.5,.24],[.9,.16],[1,0]],
  sun:[[-.3,0],[-.2,.8],[0,1.5],[.2,.9],[.3,0]]
};

/* ---------- 물고기 만들기 ---------- */
// 공용 고품질 물고기: 클로즈업(고해상도)과 수조(가벼운 버전)가 함께 써요
function hqFish(sp,cm,o={}){
  const S=cuShape(sp),tex=o.tex||cuTextures(sp,S,Math.floor(cm*137+sp.id.length*999),o.texK||1);const NU=o.nu||150,NV=o.nv||72;
  const inner=new THREE.Group();
  const pos=[],uv=[],rest=[],us=[],idx=[];
  for(let i=0;i<=NU;i++){const u=Math.max(.003,i/NU);for(let j=0;j<=NV;j++){const v=j/NV,p=cuSurf(S,u,v*Math.PI*2);pos.push(p.x,p.y,p.z);rest.push(p.x,p.y,p.z);uv.push(u,1-v);us.push(u);}}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);bg.computeVertexNormals();
  const glow=sp.pat==='glow';
  const bm=new THREE.MeshPhysicalMaterial({map:tex.map,normalMap:tex.nrm,normalScale:new THREE.Vector2(.55,.55),roughness:.34,metalness:glow?.35:sp.shape==='tuna'||sp.shape==='ribbon'?.25:.06,clearcoat:.7,clearcoatRoughness:.14,envMapIntensity:.7,
    emissive:glow?new THREE.Color(sp.col.fin).multiplyScalar(.18):new THREE.Color(0)});
  inner.add(new THREE.Mesh(bg,bm));
  const fins=[],sf=S.sf,finTex=cuFinTex(sp);
  function fin(outline,place,flut){
    const K2=outline.length,RS=8,p=[],u2=[],ab=[],ix=[];
    for(let r=0;r<=RS;r++)for(let k=0;k<K2;k++){const t=r/RS,[a,b]=outline[k];p.push(0,0,0);ab.push(a*t,b*t);u2.push(k/(K2-1),1-t);}
    for(let r=0;r<RS;r++)for(let k=0;k<K2-1;k++){const a=r*K2+k,b=a+K2;ix.push(a,b,a+1,b,b+1,a+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u2,2));g.setIndex(ix);
    const m=new THREE.MeshPhysicalMaterial({map:finTex,transparent:true,side:THREE.DoubleSide,roughness:.35,clearcoat:.4,depthWrite:false,envMapIntensity:.6});
    const mesh=new THREE.Mesh(g,m);mesh.renderOrder=2;inner.add(mesh);fins.push({mesh,ab,place,flut});
  }
  const X=new THREE.Vector3(1,0,0);
  const tailEnd=-S.L/2,tailK=S.tk;
  let tailLen=0;
  if(S.tail==='whip'){const tl=S.L*.95*(S.fm.tk||1),t=new THREE.Mesh(new THREE.CylinderGeometry(.075,.012,tl,8),bm);t.rotation.x=Math.PI/2;t.position.set(0,cuYc(S,1),tailEnd-tl*.46);inner.add(t);tailLen=tl*.96;}
  else{const o2=TAILS[S.tail];tailLen=Math.max(...o2.map(p=>p[1]))*tailK;const twin=(S.fm.x||[]).includes('twintail');
    for(const tw of twin?[-1,1]:[0])fin(o2.map(([a,b])=>[a*tailK,b*tailK]),(a,b)=>({u:1+b*.22,p:new THREE.Vector3(tw*b*.45,cuYc(S,1)+a,tailEnd-b+.03),n:X}),.1);}
  for(const [nm,uc,us2,h,sd] of S.fins2)fin(DORSALS[nm].map(([a,b])=>[a,b*h]),(a,b)=>{const u=clamp(uc+a*us2,.02,1);return{u,p:cuSurf(S,u,sd>0?0:Math.PI).add(new THREE.Vector3(0,sd*(b*.95-.03),-b*.18)),n:X};},.05);
  if(finletsOf(S))for(let i=0;i<5;i++)for(const sd of[1,-1]){const uc=.7+i*.05;fin([[-.05,0],[.02,.09],[.12,.15],[.06,0]],(a,b)=>{const u=uc+a/S.L;return{u,p:cuSurf(S,u,sd>0?0:Math.PI).add(new THREE.Vector3(0,sd*b,-a)),n:X};},.05);}
  {const X2=S.fm.x||[],wing=X2.includes('wings'),mane=X2.includes('mane'),pu=S.L>6?.09:S.front<.18?.2:.25;
  if(S.pec>0)for(const sd of S.flat?[1]:[-1,1]){const q=S.pec*Math.max(.75,sf);
    const pe=cuSurf(S,pu,sd*Math.PI*.6),pd=new THREE.Vector3(sd*.85,-.42,-.42).normalize(),pa=new THREE.Vector3(0,.25,-1).normalize(),pn=new THREE.Vector3().crossVectors(pa,pd).normalize();
    fin([[-.1,0],[-.26,.36],[-.22,.72],[0,.86],[.2,.72],[.2,.34],[.12,0]].map(([a,b])=>[a*q,b*q]),(a,b)=>({u:pu,p:pe.clone().addScaledVector(pa,a).addScaledVector(pd,b),n:pn}),.12);
    if(wing||mane){const pts=[[-.08,0]];const n=mane?11:9;for(let i=0;i<=n;i++){const a=-1.1+i/n*2.2,r=mane?(i%2?1.55:.55):1.5+(i%2?.08:0);pts.push([Math.sin(a)*r,Math.cos(a)*r]);}pts.push([.08,0]);
      const wd=new THREE.Vector3(sd*.95,.12,-.3).normalize(),wa=new THREE.Vector3(0,.12,-1).normalize(),wn=new THREE.Vector3().crossVectors(wa,wd).normalize();fin(pts,(a,b)=>({u:.24,p:pe.clone().addScaledVector(wa,a).addScaledVector(wd,b),n:wn}),.08);}
    if(S.pel>0){const q2=S.pel*Math.max(.75,sf),pv=cuSurf(S,.46,sd*Math.PI*.82),vd=new THREE.Vector3(sd*.55,-.75,-.4).normalize(),va=new THREE.Vector3(0,.1,-1).normalize(),vn=new THREE.Vector3().crossVectors(va,vd).normalize();
      fin([[-.08,0],[-.2,.3],[-.12,.55],[.05,.6],[.17,.42],[.12,0]].map(([a,b])=>[a*q2,b*q2]),(a,b)=>({u:.46,p:pv.clone().addScaledVector(va,a).addScaledVector(vd,b),n:vn}),.1);}}}
  // 눈
  const eyeTex=cuEyeTex(sp),er=S.er;
  for(const sd of[-1,1]){const u=S.flat&&sd<0?S.eu+.08:S.eu,th=S.flat?Math.PI*(sd<0?.42:.2):sd*Math.PI*S.eth,p=cuSurf(S,u,th),n=cuSurfN(S,u,th);
    const g=new THREE.Group();g.position.copy(p).addScaledVector(n,.012);g.lookAt(g.position.clone().add(n));
    g.add(new THREE.Mesh(new THREE.CircleGeometry(er,32),new THREE.MeshStandardMaterial({map:eyeTex,roughness:.25})));
    const dome=new THREE.Mesh(new THREE.SphereGeometry(er*1.04,24,12,0,Math.PI*2,0,Math.PI*.42),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.18,roughness:0,clearcoat:1,envMapIntensity:2}));dome.rotation.x=Math.PI/2;dome.position.z=-er*.35;g.add(dome);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(er*1.04,er*.14,8,32),new THREE.MeshPhysicalMaterial({color:new THREE.Color(sp.col.b),roughness:.4})));inner.add(g);}
  // 입 · 수염 · 부리 · 가시
  const skin=new THREE.MeshPhysicalMaterial({color:new THREE.Color(sp.col.belly).lerp(new THREE.Color(sp.col.b),.4),roughness:.45,clearcoat:.4});
  const y0=cuYc(S,0),z0=S.L/2,mr=clamp(.085*Math.pow(sf,.5),.05,.13);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(mr,mr*.38,12,28),skin);lip.position.set(0,y0-.045,z0-.015);lip.scale.set(1,.8,1);inner.add(lip);
  if(!S.lip)lip.visible=false;else{const lk=.62+S.lip*.32;lip.scale.set(lk*(S.hw>.2?1.5:1),lk*.8,1);}
  if(sp.beak){const bl=new THREE.Mesh(new THREE.ConeGeometry(.025,.7,8),new THREE.MeshPhysicalMaterial({color:0xe55b3c,roughness:.4}));bl.rotation.x=Math.PI/2;bl.position.set(0,y0-.08,z0+.3);inner.add(bl);}
  if((S.fm.x||[]).includes('quill')){const spm=new THREE.MeshPhysicalMaterial({color:new THREE.Color(sp.col.fin),roughness:.4});for(let i=0;i<70;i++){const u=.08+rnd01(i)*.8,th=rnd01(i+70)*Math.PI*2,p=cuSurf(S,u,th),n=cuSurfN(S,u,th);const s=new THREE.Mesh(new THREE.ConeGeometry(.04,.22,5),spm);s.position.copy(p);s.lookAt(p.clone().add(n));s.rotateX(Math.PI/2);inner.add(s);}}
  fishExtras(sp,S,{inner,skin,body:bm,y0,z0});
  return{S,sp,cm,inner,bg,rest,us,fins,tailLen,sf,y0,z0,tex};
}
function hqDeform(f,t,amp,om,th=0){
  const P=f.bg.attributes.position,rs=f.rest,us=f.us,bend=u=>amp*Math.pow(Math.min(u,1.25),1.6)*Math.sin(om*t-4.4*u)+amp*.25*u*u*Math.sin(om*t*.5);
  for(let i=0;i<us.length;i++)P.setXYZ(i,rs[i*3]+bend(us[i]),rs[i*3+1],rs[i*3+2]);
  P.needsUpdate=true;f.bg.computeVertexNormals();
  for(const fn of f.fins){const g=fn.mesh.geometry.attributes.position;
    for(let i=0;i<fn.ab.length/2;i++){const a=fn.ab[i*2],b=fn.ab[i*2+1];const pl=fn.place(a,b);const fl=Math.sin(t*(6+10*th)+b*4+a*3)*fn.flut*(1+2*th)*b;
      g.setXYZ(i,pl.p.x+bend(pl.u)+pl.n.x*fl,pl.p.y+pl.n.y*fl,pl.p.z+pl.n.z*fl);}
    g.needsUpdate=true;fn.mesh.geometry.computeVertexNormals();}
}
function cuBuild(sp,cm){
  if(CU.fish){CU.sc.remove(CU.fish.root);CU.fish.dispose();CU.fish=null;}
  const Fq=hqFish(sp,cm),{S,inner,bg,rest,us,fins,tailLen,sf,y0,z0}=Fq;
  const steel=new THREE.MeshStandardMaterial({color:0xdfe4ea,metalness:1,roughness:.18});
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,8,24,Math.PI*1.4),steel);hook.position.set(0,y0+.02,z0-.06);hook.rotation.set(0,Math.PI/2,.6);inner.add(hook);
  // 바늘이 원점, 머리가 위. 화면 높이에 맞게 크기 조절
  const hookPt=new THREE.Vector3(0,y0+.08,z0-.02);inner.position.copy(hookPt).multiplyScalar(-1);
  const total=S.L+tailLen;const hb=new THREE.Box3();inner.updateMatrixWorld(true);hqDeform(Fq,0,0,0);hb.setFromObject(inner);const hs=hb.getSize(new THREE.Vector3());const k=Math.min(5.1/Math.max(total,hs.z),4.4/Math.max(hs.x,hs.y));
  const root=new THREE.Group(),yaw=new THREE.Group(),swing=new THREE.Group();
  root.add(inner);root.rotation.x=-Math.PI/2;root.scale.setScalar(k);yaw.add(root);swing.add(yaw);swing.position.set(0,1.3,0);
  const line=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,12,6),new THREE.MeshBasicMaterial({color:0xf4f6ff}));line.position.y=6;swing.add(line);
  CU.sc.add(swing);
  CU.fish={S,sp,cm,bg,rest,us,fins,inner,root:swing,yaw,k,tailLen,dispose(){swing.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();if(o.material.normalMap)o.material.normalMap.dispose();o.material.dispose();}});}};
}
const rnd01=i=>fract(Math.sin(i*91.7+7.3)*43758.5);

/* ---------- 움직임 ---------- */
function cuBend(u,amp,om){return amp*Math.pow(Math.min(u,1.25),1.6)*Math.sin(om*CU.t-4.4*u)+amp*.25*u*u*Math.sin(om*CU.t*.5);}
function cuFlap(){const f=CU.fish;if(!f)return;CU.thrash=1;sfx('pop');
  for(let i=0;i<14;i++){const u=.5+Math.random()*.6;const lp=cuSurf(f.S,Math.min(u,1),Math.random()*Math.PI*2);if(u>1)lp.z=-f.S.L/2-(u-1)*3;
    const wp=f.inner.localToWorld(lp.clone());const m=new THREE.Mesh(CU.dropGeo,CU.dropMat);m.position.copy(wp);m.scale.setScalar(.5+Math.random());CU.sc.add(m);
    CU.drops.push({m,v:new THREE.Vector3((Math.random()-.5)*3,Math.random()*2.5,(Math.random()-.3)*2),life:1.2+Math.random()*.6});}}
function cuUpdate(dt){
  CU.t+=dt;const f=CU.fish;if(!f)return;
  CU.next-=dt;if(CU.next<=0){cuFlap();CU.next=3.5+Math.random()*3.5;}
  CU.thrash=Math.max(0,CU.thrash-dt*.75);const th=CU.thrash,amp=(.05+.36*th*th)*(f.S.L>5?1.4:1),om=3+11*th;
  hqDeform(f,CU.t,amp,om,th);
  f.root.rotation.z=Math.sin(CU.t*1.1)*.05+Math.sin(CU.t*9)*.06*th;f.root.rotation.x=Math.sin(CU.t*.8+1)*.04;
  f.yaw.rotation.y=-Math.PI/2+.3+CU.yaw+Math.sin(CU.t*7)*.12*th;
  for(let i=CU.drops.length-1;i>=0;i--){const d=CU.drops[i];d.life-=dt;d.v.y-=9*dt;d.m.position.addScaledVector(d.v,dt);if(d.life<=0){CU.sc.remove(d.m);CU.drops.splice(i,1);}}
}
let cuLast=0;
function cuFrame(now){if(!CU.open)return;const dt=Math.min(.05,(now-(cuLast||now))/1000);cuLast=now;cuUpdate(dt);CU.R.render(CU.sc,CU.cam);requestAnimationFrame(cuFrame);}

/* ---------- 줄자 ---------- */
function cuRuler(){
  const f=CU.fish,el=$('#cuRuler');if(!f||!el)return;
  const S=f.S;const head=new THREE.Vector3(0,cuYc(S,0),S.L/2+(f.S.fm.x.includes('bill2')?1.75:f.S.fm.x.includes('bill')?1.15:0)),tail=new THREE.Vector3(0,cuYc(S,1),-S.L/2-f.tailLen);
  f.root.updateMatrixWorld(true);const r=$('#cuStage').getBoundingClientRect();
  const sp=v=>{const w=f.inner.localToWorld(v.clone());w.project(CU.cam);return(-w.y*.5+.5)*r.height;};
  const y1=sp(head),y2=sp(tail),top=Math.min(y1,y2),len=Math.abs(y2-y1);
  const cm=f.cm,step=cm<=12?2:cm<=40?5:cm<=120?10:cm<=300?50:100;
  let ticks='';for(let v=0;v<=cm+.001;v+=step){const y=v/cm*len;ticks+=`<i style="top:${y}px" class="${(v/step)%2?'':'mj'}"></i>${(v/step)%2||v===0?'':`<span style="top:${y}px">${v}</span>`}`;}
  el.style.top=`${top}px`;el.style.height=`${len}px`;
  el.innerHTML=ticks+`<b style="top:${len}px">${cm} cm</b>`;
}

/* ---------- 열기 · 닫기 ---------- */
function cuOpen(sp,cm,infoHtml){
  cuInit();if(!CU.ready)return false;
  const bg=CU_BG[sp.loc]||CU_BG.sea;$('#cuStage').style.setProperty('--sky1',bg[0]);$('#cuStage').style.setProperty('--sky2',bg[1]);$('#cuStage').style.setProperty('--sky3',bg[2]);
  $('#cuInfo').innerHTML=infoHtml;$('#closeup').hidden=false;CU.open=true;CU.yaw=0;CU.thrash=.8;CU.next=2.5;
  IS.keys&&IS.keys.clear();IS.hold=false;
  // 이전에 잡은 물고기가 잠깐 비치지 않도록: 남은 모델을 지우고, 화면을 보이기 전에 새 물고기를 바로 그려요
  if(CU.fish){CU.sc.remove(CU.fish.root);CU.fish.dispose();CU.fish=null;}
  cuFit();cuBuild(sp,cm);CU.R.render(CU.sc,CU.cam);cuRuler();cuLast=0;requestAnimationFrame(cuFrame);setTimeout(cuRuler,60);
  const b=$('#cuInfo .btn.primary:not(:disabled)')||$('#cuInfo .btn');setTimeout(()=>b&&b.focus({preventScroll:true}),80);
  return true;
}
function cuClose(){CU.open=false;$('#closeup').hidden=true;if(CU.fish){CU.sc.remove(CU.fish.root);CU.fish.dispose();CU.fish=null;}CU.R.clear();for(const d of CU.drops)CU.sc.remove(d.m);CU.drops=[];}
// 몸무게: 길이의 세제곱에 비례하고, 몸이 가늘수록(asp가 클수록) 가벼워요. 같은 길이면 늘 같은 무게예요.
const SHAPE_KG={flat:.35,puffer:1.3,sunfish:.4,tuna:1.2,ribbon:.8,sword:.9};
function fishGrams(sp,cm){return .13*cm*cm*cm/Math.pow(sp.asp||3.5,2)*(SHAPE_KG[sp.shape]||1);}
function fmtWeight(g){return g<1000?`${Math.max(1,Math.round(g))} g`:g<100000?`${(g/1000).toFixed(g<10000?2:1)} kg`:g<1e6?`${Math.round(g/1000)} kg`:`${(g/1e6).toFixed(2)} t`;}
function cuInfoHtml(sp,cm,o={}){
  const r=RAR[sp.rar],e=S.dex[sp.id];
  const when=[sp.seasons?sp.seasons.map(k=>SEASONS.find(s=>s.k===k).n).join('·'):'사계절',sp.time==='night'?'밤에만':sp.time==='day'?'낮에만':'하루 종일'].join(' · ');
  const rec=o.isNew?'<span class="new">처음 잡았어요! 도감에 등록했어요.</span>':o.isRecord?`<span class="new">최대 크기 기록 경신! (이전 ${o.prevBest} cm)</span>`:e?`<span class="hint">지금까지 최대 ${e.best} cm · ${e.n}마리 잡음</span>`:'';
  const sizeTxt=cm>=100?`${(cm/100).toFixed(2)} m`:`${cm} cm`;
  const pct=Math.round((cm-sp.min)/(sp.max-sp.min)*100);
  return`<div class="cu-head"><span class="chip" style="color:${r.c}">${r.n}</span><span class="chip" style="color:#3a8fbc">${LOCS[sp.loc].name}</span></div>
    ${o.isNew?'<div class="firstcatch">🆕 첫 발견! 처음 잡은 물고기예요</div>':''}<h2>${o.title||sp.name}</h2>
    <div class="cu-size"><div class="cu-sw"><b>${sizeTxt}</b><em>${fmtWeight(fishGrams(sp,cm))}</em></div><span>이 물고기는 ${sp.min}~${sp.max} cm까지 자라요</span><div class="cu-meter"><i style="width:${clamp(pct,2,100)}%"></i></div><span>${pct>=85?'아주 큰 편이에요!':pct>=55?'꽤 큰 편이에요':pct>=25?'보통 크기예요':'작은 편이에요'}</span></div>
    <div class="facts"><div><span>가치</span><b>${fmt(o.value??Math.round(sp.price))} G</b></div><div><span>나오는 때</span><b style="font-size:13px">${when}</b></div><div><span>힘</span><b>${'●'.repeat(clamp(Math.round(sp.str*2),1,5))}</b></div></div>
    <p>${sp.desc}</p>${rec}${o.extra||''}<div class="btns">${o.buttons||'<button class="btn primary" id="cuClose">닫기</button>'}</div>`;
}
function cuView(sp,cm){if(cuOpen(sp,cm,cuInfoHtml(sp,cm,{})))$('#cuClose').onclick=cuClose;}
