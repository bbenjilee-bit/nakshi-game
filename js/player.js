'use strict';
/* ================= 캐릭터 모델 ================= */
// 상체(body)는 엉덩이 높이에 축이 있어서 허리를 숙이거나 비틀 수 있어요.
let _eyeTex=null,_eyeMat=null,_eyeGeo=null;
function eyeTex(){if(_eyeTex)return _eyeTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#1e140c';x.beginPath();x.ellipse(64,64,54,60,0,0,Math.PI*2);x.fill();
  x.fillStyle='#5a3a24';x.beginPath();x.ellipse(64,84,34,26,0,0,Math.PI*2);x.fill();
  x.fillStyle='#1e140c';x.beginPath();x.ellipse(64,58,44,44,0,0,Math.PI*2);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(84,40,20,0,Math.PI*2);x.fill();x.beginPath();x.arc(48,90,9,0,Math.PI*2);x.fill();
  _eyeTex=new THREE.CanvasTexture(c);_eyeTex.anisotropy=4;return _eyeTex;}
const eyeMat=()=>_eyeMat||(_eyeMat=new THREE.MeshBasicMaterial({map:eyeTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
const eyeGeo=()=>_eyeGeo||(_eyeGeo=new THREE.CircleGeometry(.5,24).scale(.22,.25,1));// 둥근 판에 붙여서 가장자리도 동그랗게
// 볼터치 · 눈썹 · 입: 한 번만 만들어 모두가 나눠 써요
const FACE={};
const blushMat=()=>{if(FACE.bm)return FACE.bm;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);
  g.addColorStop(0,'rgba(255,128,118,.8)');g.addColorStop(.5,'rgba(255,136,126,.5)');g.addColorStop(1,'rgba(255,150,140,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  return FACE.bm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});};
const blushGeo=()=>FACE.bg||(FACE.bg=new THREE.CircleGeometry(.5,20).scale(.17,.12,1));
const browGeo=()=>{if(FACE.br)return FACE.br;const cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.055,-.008,0),new THREE.Vector3(0,.022,.006),new THREE.Vector3(.055,-.008,0));return FACE.br=new THREE.TubeGeometry(cv,8,.0105,6);};
const smileGeo=()=>{if(FACE.sm)return FACE.sm;const cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.05,.012,-.004),new THREE.Vector3(0,-.036,.012),new THREE.Vector3(.05,.012,-.004));return FACE.sm=new THREE.TubeGeometry(cv,12,.0095,6);};
// 머리카락: 앞머리는 갈래갈래 짧게, 옆은 귀를 덮고, 뒤는 목덜미까지 내려오는 한 덩어리
const HAIR={};
function hairGeo(style){
  const st=style==='long'?'long':style==='bun'?'bun':'short';if(HAIR[st])return HAIR[st];
  const N=96,Mv=22,pos=[],idx=[],D=Math.PI/180;
  for(let i=0;i<=N;i++){const a=i/N*Math.PI*2-Math.PI,ab=Math.abs(a)/D;// a=0 이 얼굴 쪽
    // 머리카락 끝의 높이: 앞(0°) → 옆(80°) → 뒤(180°)
    const lk=Math.abs(Math.sin(a*(st==='bun'?4:5.5)+.6)),front=(st==='bun'?.235:.2)-lk*.075;
    const side=st==='bun'?-.02:-.17-lk*.05,back=st==='long'?-.62-lk*.05:st==='bun'?-.27:-.33-lk*.05;
    let yE=lerp(front,side,sstep(46,66,ab));yE=lerp(yE,back,st==='long'?sstep(76,100,ab):sstep(88,135,ab));
    for(let k=0;k<=Mv+1;k++){const inner=k>Mv,u=Math.min(k,Mv)/Mv,y0=.545,y=lerp(y0,yE,1-Math.pow(1-u,1.0)),t=u;
      const yy=st==='x'?y:y0*Math.cos(t*Math.acos(clamp(yE/y0,-1,1)));let Y=yE<-.5?lerp(y0,yE,(1-Math.cos(t*Math.PI*.78))/(1-Math.cos(Math.PI*.78))):yy;
      let r=Math.sqrt(Math.max(0,1-Math.pow(Y/y0,2)))*.535;
      if(Y<-.02){const d=(-.02-Y);const body=st==='long'?.535-d*.12:.535-d*d*1.1;r=st==='long'?body:Math.max(r,lerp(r,body,.75));}
      const flare=Math.pow(t,3)*.018,rip=.013*Math.pow(t,1.5)*lk;r+=flare+rip;
      if(inner)r=Math.max(.05,Math.sqrt(Math.max(0,.25-Math.min(.25,Y*Y))) *(Y<-.45?0:1)||r-.09),r=Math.min(r,.5),r=st==='long'&&Y<-.2?.4:r;
      const zc=st==='long'&&Y<-.1&&ab>76?-.02:0;
      pos.push(Math.sin(a)*r,Y,Math.cos(a)*r+zc);}}
  const W=Mv+2;for(let i=0;i<N;i++)for(let k=0;k<W-1;k++){const p=i*W+k,q=p+W;idx.push(p,p+1,q,q,p+1,q+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  // 이음매(뒤통수)의 법선을 맞춰 선이 보이지 않게
  const nn=g.attributes.normal;for(let k=0;k<W;k++){const b=N*W+k,v=new THREE.Vector3(nn.getX(k)+nn.getX(b),nn.getY(k)+nn.getY(b),nn.getZ(k)+nn.getZ(b)).normalize();nn.setXYZ(k,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z);}
  return HAIR[st]=g;}
// 모자 챙은 머리 둘레를 따라 휘어지고 앞으로 살짝 숙여져요
function visorGeo(){const g=new THREE.CylinderGeometry(.5,.5,.035,32,1,false,-Math.PI/2,Math.PI);g.scale(1,1,1.12);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-x*x*.5-z*z*.42);}g.computeVertexNormals();return g;}
function capParts(put){put(new THREE.SphereGeometry(.575,28,16,0,Math.PI*2,0,Math.PI*.42),0,.045,-.015);put(new THREE.CylinderGeometry(.562,.568,.05,28,1,true),0,.19,-.015);put(visorGeo(),0,.235,.2);}
function makePlayer(M,o){
  const C={shirt:o.shirt??0x2fa89c,pants:o.pants??0x3d5a8c,hair:o.hair??0x6b4423,shoe:o.shoe??0x7a5236};
  const mShirt=lam(C.shirt),mPants=lam(C.pants),mHair=lam(C.hair,{side:THREE.DoubleSide}),mShoe=lam(C.shoe);
  const g=new THREE.Group();const add=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;};
  // 다리: 반바지 자락 · 종아리 · 밑창이 있는 신발
  const leg=x=>{const p=new THREE.Group();p.position.set(x,.36,0);g.add(p);
    add(new THREE.CylinderGeometry(.125,.135,.19,14),mPants,0,-.045,0,p);
    add(new THREE.CylinderGeometry(.088,.072,.26,12),M.skin,0,-.19,0,p);
    add(new THREE.CylinderGeometry(.084,.08,.07,12),M.white,0,-.255,0,p);
    const s=add(new THREE.SphereGeometry(.12,14,10,0,Math.PI*2,0,Math.PI*.55),mShoe,0,-.335,.035,p);s.scale.set(.95,.8,1.4);
    const so=add(new THREE.CylinderGeometry(.127,.122,.04,20),M.white,0,-.337,.036,p);so.scale.set(1,1,1.4);return p;};
  const legL=leg(-.135),legR=leg(.135);
  const body=new THREE.Group();body.position.y=.38;g.add(body);
  // 몸통: 어깨가 둥글고 허리로 갈수록 살짝 넓어지는 한 덩어리
  const lathe=pts=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),22);
  add(lathe([[.262,-.02],[.285,-.005],[.283,.05],[.272,.14],[.255,.23],[.235,.31],[.2,.38],[.15,.43],[.1,.455],[.001,.46]]),mShirt,0,0,0,body);
  add(lathe([[.001,-.13],[.12,-.125],[.21,-.095],[.255,-.04],[.262,.02]]),mPants,0,0,0,body);
  add(new THREE.CylinderGeometry(.095,.105,.12,12),M.skin,0,.47,0,body);
  const col=add(new THREE.TorusGeometry(.115,.026,8,22),mShirt,0,.44,.005,body);col.rotation.x=Math.PI/2-.12;
  const head=new THREE.Group();head.position.y=.9;head.scale.setScalar(.9);body.add(head);
  // 얼굴: 아래로 갈수록 살짝 갸름해져요
  const fg=new THREE.SphereGeometry(.5,32,24),fp=fg.attributes.position;
  for(let i=0;i<fp.count;i++){const y=fp.getY(i);if(y<-.08){const k=1-.13*Math.pow((-.08-y)/.42,1.4);fp.setX(i,fp.getX(i)*k);fp.setZ(i,fp.getZ(i)*(k*.5+.5));fp.setY(i,-.08+(y+.08)*.95);}}
  fg.computeVertexNormals();add(fg,M.skin,0,0,0,head);
  for(const sx of[-1,1]){const er=add(new THREE.SphereGeometry(.095,12,10),M.skin,sx*.495,-.07,-.01,head);er.scale.set(.55,1,.8);}
  add(hairGeo(o.style),mHair,0,0,0,head);
  if(o.style==='bun'){const bn=add(new THREE.SphereGeometry(.19,18,14),mHair,0,.56,-.2,head);bn.scale.set(1,.9,1);
    const bd=add(new THREE.TorusGeometry(.115,.035,8,20),mShirt,0,.475,-.165,head);bd.rotation.x=Math.PI/2-.35;}
  let tuft=null;if(!o.style){const tf=tuft=add(new THREE.ConeGeometry(.05,.17,8),mHair,.03,.575,-.06,head);tf.rotation.set(-.5,0,-.55);}
  if(o.style==='cap'){const cm=lam(o.cap||0xe8705c);capParts((geo,x,y,z)=>add(geo,cm,x,y,z,head));}
  // 눈: 작은 공 대신 동그란 눈 그림을 얼굴에 붙여요 (멀리서도 네모로 깨지지 않아요)
  const decal=(geo,mat,x,y,k)=>{const z=Math.sqrt(.25-x*x-y*y),e=new THREE.Mesh(geo,mat);e.position.set(x*k,y*k,z*k);e.rotation.set(-Math.asin(y/.5),Math.atan2(x,z),0,'YXZ');e.renderOrder=2;head.add(e);return e;};
  const eyes=[];for(const sx of[-1,1]){const e=decal(eyeGeo(),eyeMat(),sx*.175,-.04,1.02);eyes.push(e);
    decal(blushGeo(),blushMat(),sx*.285,-.165,1.012);
    const bw=add(browGeo(),mHair,0,0,0,head),bx=sx*.178,by=.115,bz=Math.sqrt(.25-bx*bx-by*by);bw.position.set(bx*1.015,by*1.015,bz*1.015);bw.rotation.set(-.2,Math.atan2(bx,bz),-sx*.1,'YXZ');bw.castShadow=false;}
  const ns=add(new THREE.SphereGeometry(.026,10,8),M.skin,0,-.105,.488,head);ns.scale.set(1.15,.8,.8);ns.castShadow=false;
  const mo=add(smileGeo(),M.mouth||(M.mouth=lam(0x9a4a40)),0,-.165,.463,head);mo.rotation.x=.3;mo.castShadow=false;
  // 팔: 둥근 어깨에서 자연스럽게 살짝 벌어져 내려와요 (소매 · 팔 · 엄지가 있는 손)
  const arm=sx=>{const p=new THREE.Group();p.position.set(sx*.235,.36,0);body.add(p);const q=new THREE.Group();q.rotation.z=sx*.3;p.add(q);
    add(new THREE.SphereGeometry(.083,14,10),mShirt,0,-.005,0,q);
    add(new THREE.CylinderGeometry(.082,.1,.17,14),mShirt,0,-.09,0,q);
    add(new THREE.CylinderGeometry(.056,.05,.2,10),M.skin,0,-.22,0,q);
    const h=add(new THREE.SphereGeometry(.075,14,10),M.skin,0,-.34,0,q);h.scale.set(.85,1.05,1);
    const th=add(new THREE.SphereGeometry(.03,8,6),M.skin,-sx*.045,-.32,.05,q);th.scale.set(1,1.4,1);p.userData.in=q;return p;};
  const armL=arm(-1),armR=arm(1);
  const slot=new THREE.Group();slot.position.set(.1,-.33,0);armR.add(slot);
  const held=new THREE.Group();held.position.set(0,1.97,0);body.add(held);
  const P={tuft,g,body,legL,legR,armL,armR,head,held,slot,eyes,tools:{},mats:[M.skin,mShirt,mPants,mHair]};
  if(o.npc)return P;
  const tool=(kind)=>{const t=new THREE.Group();const len=kind==='shovel'?1.15:kind==='net'?1.6:kind==='rod'?2.2:kind==='harpoon'?1.8:kind==='rope'?.4:.95;
    const handle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,len,6),kind==='harpoon'?M.iron:M.wood2);handle.rotation.x=Math.PI/2;handle.position.z=len/2-.15;t.add(handle);
    if(kind==='axe'){// 자루는 팔을 따라 앞으로 뻗고, 날은 휘두르는 방향(-x)을 향해요
      handle.rotation.x=0;handle.position.set(0,-(len/2-.15),0);const hy=-(len-.28);
      const h=new THREE.Mesh(new THREE.BoxGeometry(.26,.24,.05),M.stoneHead);h.position.set(-.13,hy,0);t.add(h);t.userData.h=h;
      const edge=new THREE.Mesh(new THREE.BoxGeometry(.05,.3,.035),M.iron);edge.position.set(-.27,hy,0);t.add(edge);
      const poll=new THREE.Mesh(new THREE.BoxGeometry(.08,.12,.06),M.stoneHead);poll.position.set(.05,hy,0);t.add(poll);}
    if(kind==='pick'){const h=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.7),M.stoneHead);h.rotation.x=Math.PI/2;h.position.set(0,0,.8);t.add(h);t.userData.h=h;}
    if(kind==='net'){// 고리는 자루와 같은 평면으로 이어지고, 그물주머니는 아래로 늘어져요
      const rg=new THREE.Mesh(new THREE.TorusGeometry(.3,.025,6,20),M.white);rg.rotation.x=Math.PI/2;rg.position.z=len-.15+.3;t.add(rg);
      const bag=new THREE.Mesh(new THREE.ConeGeometry(.29,.6,16,1,true),M.netm);bag.rotation.x=Math.PI;bag.position.set(0,-.3,len-.15+.3);t.add(bag);t.userData.h=rg;t.userData.bag=bag;t.userData.ring=new THREE.Vector3(0,0,len-.15+.3);}
    if(kind==='rod'){const rl=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,10),M.iron);rl.rotation.z=Math.PI/2;rl.position.set(.08,0,.15);t.add(rl);const tip=new THREE.Object3D();tip.position.z=len-.15;t.add(tip);t.userData.tip=tip;t.userData.h=handle;}
    if(kind==='harpoon'||kind==='sword'){handle.visible=false;t.userData.harp=true;}
    if(kind==='sling'){handle.visible=false;const w=M.wood2;const st=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,.32,6),w);st.rotation.x=Math.PI/2;st.position.z=.06;t.add(st);
      for(const sd of[-1,1]){const pr=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,.26,6),w);pr.rotation.set(Math.PI/2,0,0);pr.rotation.y=sd*.5;pr.position.set(sd*.06,0,.31);t.add(pr);}
      const band=new THREE.Mesh(new THREE.BoxGeometry(.24,.02,.02),lam(0x8a3a2a));band.position.set(0,0,.42);t.add(band);t.userData.h=band;}
    if(kind==='shovel'){// 삽: 자루는 팔을 따라 아래로, 끝에 넓적한 날
      handle.rotation.x=0;handle.position.set(0,-(len/2-.15),.06);handle.rotation.x=-.12;
      const grip=new THREE.Mesh(new THREE.BoxGeometry(.16,.05,.05),M.wood2);grip.position.set(0,.13,.04);t.add(grip);
      const sm=lam(0x8a949c);const bl=new THREE.Mesh(new THREE.BoxGeometry(.3,.36,.035),sm);bl.position.set(0,-(len-.05),.17);bl.rotation.x=-.25;t.add(bl);t.userData.h=bl;
      const lip=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.07),sm);lip.position.set(0,-(len-.22),.13);t.add(lip);}
    if(kind==='rope'){const r=new THREE.Mesh(new THREE.TorusGeometry(.22,.04,6,16),M.rope);r.position.z=.4;t.add(r);}
    t.traverse(n=>{if(n.isMesh)n.castShadow=true;});t.visible=false;slot.add(t);return t;};
  for(const k of['axe','pick','net','rod','harpoon','rope','sword','sling','shovel'])P.tools[k]=tool(k);
  // 방패는 왼팔 끝에 달려요. 팔을 앞으로 들면 정면을 막아요.
  const shield=new THREE.Group();shield.position.set(-.04,-.3,.04);shield.rotation.x=Math.PI/2;shield.scale.setScalar(.8);shield.visible=false;armL.add(shield);P.shield=shield;
  {const r=P.tools.rod;for(const c of[...r.children])r.remove(c);r.userData.tier=-1;}
  return P;
}
function showTool(k){for(const t in IS.pl.tools)IS.pl.tools[t].visible=t===k;IS.toolShown=k;if(IS.pl.shield)IS.pl.shield.visible=k==='sword'&&S.shield>=0;}
// 손에 든(어깨에 멘) 도구로 돌아가기
function restTool(){showTool(IS.build&&IS.mode!=='interior'?'shovel':S.equip||null);}
function refreshTools(){
  const T=IS.pl.tools,M=IS.M;
  {const h=T.harpoon;if(h.userData.lv!==S.harpoon){if(h.userData.model)h.remove(h.userData.model);const m=curveAll(buildHarpoon(S.harpoon,M));m.position.z=-.15;h.add(m);h.userData.model=m;h.userData.lv=S.harpoon;}}
  {const h=T.sword;if(S.sword>=0&&h.userData.lv!==S.sword){if(h.userData.model)h.remove(h.userData.model);const m=curveAll(buildSword(S.sword,M));m.position.z=-.1;h.add(m);h.userData.model=m;h.userData.lv=S.sword;}}
  {const h=IS.pl.shield;if(h&&S.shield>=0&&h.userData.lv!==S.shield){if(h.userData.model)h.remove(h.userData.model);const m=curveAll(buildShield(S.shield,M));h.add(m);h.userData.model=m;h.userData.lv=S.shield;}}
  for(const k of['axe','pick']){T[k].userData.h.material=S.tools[k]>=2?M.iron:M.stoneHead;}
  T.net.userData.h.material=S.tools.net>=2?M.gold:M.white;
  refreshGear();
}

/* ================= 동작 애니메이션 ================= */
const ANIMS={
  pick:{dur:.55,mid:.5},uproot:{dur:.95,mid:.8},shake:{dur:.75,mid:.3},eat:{dur:.7,mid:.5},
  axe:{dur:.6,mid:.86,tool:'axe'},mine:{dur:.6,mid:.74,tool:'pick'},net:{dur:.55,mid:.68,tool:'net'},rope:{dur:.55,mid:.6,tool:'rope'},
  feed:{dur:.6,mid:.5},sleep:{dur:.4,mid:.5},sling:{dur:.5,mid:.6,tool:'sling'}
};
function playAnim(type,onMid){if(IS.anim&&IS.anim.t<IS.anim.dur)return false;const a=ANIMS[type];IS.anim={type,t:0,dur:a.dur,mid:a.mid,onMid,fired:false};if(a.tool)showTool(a.tool);return true;}
const animBusy=()=>IS.anim&&IS.anim.t<IS.anim.dur;
const easeIn=u=>u*u,easeOut=u=>1-(1-u)*(1-u);
// 반환값: 이번 프레임에 애니메이션이 자세를 정했는지
function updAnim(P,dt){
  const A=IS.anim;if(!A||A.t>=A.dur)return false;
  A.t+=dt;const u=clamp(A.t/A.dur,0,1);
  if(!A.fired&&u>=A.mid){A.fired=true;A.onMid&&A.onMid();}
  const b=P.body,aR=P.armR,aL=P.armL,s=Math.sin(u*Math.PI);
  b.rotation.set(0,0,0);aR.rotation.set(0,0,0);aL.rotation.set(0,0,0);P.legL.rotation.x=0;P.legR.rotation.x=0;P.head.rotation.set(0,0,0);
  switch(A.type){
    case 'pick':case 'feed':b.rotation.x=s*(A.type==='feed'?.6:1.05);aR.rotation.x=-s*(A.type==='feed'?1.4:1.0);aL.rotation.x=-s*.7;P.legL.rotation.x=-s*.25;P.legR.rotation.x=s*.25;break;
    case 'uproot':{const bend=u<.4?easeOut(u/.4)*1.15:u<.75?1.15-Math.sin((u-.4)/.35*Math.PI)*.18:lerp(1.15,0,easeOut((u-.75)/.25));// 떨림 없이 쓱 뽑아요
      b.rotation.x=bend;aR.rotation.x=aL.rotation.x=-Math.max(0,bend)*1.05-.1;P.legL.rotation.x=-.3*Math.max(0,bend);P.legR.rotation.x=.3*Math.max(0,bend);break;}
    case 'shake':aR.rotation.x=aL.rotation.x=-1.5;b.rotation.x=.15;b.rotation.z=Math.sin(A.t*42)*.07*(1-u);break;
    case 'eat':aR.rotation.x=-2.3*s;aR.rotation.z=-.5*s;P.head.rotation.x=Math.sin(A.t*30)*.08*s;break;
    case 'axe':{const wind=u<.45?easeOut(u/.45):1-easeIn((u-.45)/.55)*1.6;b.rotation.y=wind*1.1;aR.rotation.x=-1.45;aL.rotation.x=-1.3;aL.rotation.z=.4;b.rotation.x=u>.45?.15:0;break;}
    case 'mine':{// 위에서 아래로: 머리 위로 들어 올렸다가 단숨에 내려찍기
      if(u<.45){const k=easeOut(u/.45);aR.rotation.x=aL.rotation.x=lerp(0,-3.05,k);b.rotation.x=lerp(0,-.22,k);}
      else{const k=easeIn(clamp((u-.45)/.3,0,1));aR.rotation.x=aL.rotation.x=lerp(-3.05,.15,k);b.rotation.x=lerp(-.22,.5,k);}
      aL.rotation.z=.25;break;}
    case 'net':{// 머리 위로 들어 올렸다가 위에서 아래로 덮치기
      if(u<.4){const k=easeOut(u/.4);aR.rotation.x=lerp(0,-2.9,k);b.rotation.x=lerp(0,-.15,k);}
      else{const k=easeIn(clamp((u-.4)/.32,0,1));aR.rotation.x=lerp(-2.9,-.1,k);b.rotation.x=lerp(-.15,.4,k);}
      aL.rotation.x=-.3;break;}
    case 'sling':{const k=u<.6?easeOut(u/.6):1-easeIn((u-.6)/.4);aR.rotation.x=-2.3;aL.rotation.x=lerp(-1.6,-2.3,1-k);aL.rotation.z=.3;P.head.rotation.x=-.25;break;}
    case 'rope':{const k=u<.35?easeOut(u/.35):1-easeIn((u-.35)/.65);aR.rotation.x=lerp(-.6,-2.5,k);b.rotation.y=lerp(-.8,.8,k);break;}
    case 'sleep':b.rotation.x=-.2*s;break;
  }
  if(u>=1){b.rotation.set(0,0,0);if(F.mode==='idle'&&!B)restTool();}
  return true;
}
