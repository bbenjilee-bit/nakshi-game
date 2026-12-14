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
function makePlayer(M,o){
  const C={shirt:o.shirt??0xf59a7a,pants:o.pants??0x5b8bd0,hair:o.hair??0x6b4423,shoe:o.shoe??0x7a5236};
  const mShirt=lam(C.shirt),mPants=lam(C.pants),mHair=lam(C.hair),mShoe=lam(C.shoe);
  const g=new THREE.Group();const add=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;};
  const leg=x=>{const p=new THREE.Group();p.position.set(x,.36,0);g.add(p);add(new THREE.CylinderGeometry(.1,.1,.32,8),M.skin,0,-.16,0,p);const s=add(new THREE.SphereGeometry(.13,10,8),mShoe,0,-.34,.04,p);s.scale.set(1,.6,1.35);return p;};
  const legL=leg(-.14),legR=leg(.14);
  const body=new THREE.Group();body.position.y=.38;g.add(body);
  add(new THREE.CylinderGeometry(.27,.33,.5,14),mShirt,0,.22,0,body);
  add(new THREE.CylinderGeometry(.33,.35,.14,14),mPants,0,0,0,body);
  const head=new THREE.Group();head.position.y=.9;body.add(head);
  add(new THREE.SphereGeometry(.5,24,18),M.skin,0,0,0,head);
  const hair=add(new THREE.SphereGeometry(.53,24,16,0,Math.PI*2,0,Math.PI*.52),mHair,0,.04,-.02,head);hair.rotation.x=-.32;
  if(o.style==='bun'){add(new THREE.SphereGeometry(.2,12,10),mHair,0,.5,-.25,head);}
  if(o.style==='long'){const lh=add(new THREE.SphereGeometry(.48,16,12),mHair,0,-.25,-.18,head);lh.scale.set(1.05,1,.7);}
  if(o.style==='cap'){const cp=add(new THREE.SphereGeometry(.55,16,10,0,Math.PI*2,0,Math.PI*.45),lam(o.cap||0xe8705c),0,.08,0,head);const br=add(new THREE.CylinderGeometry(.3,.3,.05,12),lam(o.cap||0xe8705c),0,.13,.45,head);br.scale.z=1.4;}
  // 눈: 작은 공 대신 동그란 눈 그림을 얼굴에 붙여요 (멀리서도 네모로 깨지지 않아요)
  const eyes=[];for(const sx of[-1,1]){const ex=sx*.18,ey=-.03,ez=Math.sqrt(.5*.5-ex*ex-ey*ey);const e=new THREE.Mesh(eyeGeo(),eyeMat());
    const k=.512/.5;e.position.set(ex*k,ey*k,ez*k);e.rotation.set(-Math.asin(ey/.5),Math.atan2(ex,ez),0,'YXZ');e.renderOrder=2;head.add(e);eyes.push(e);
    const ch=add(new THREE.SphereGeometry(.08,10,8),M.cheek,sx*.29,-.15,.38,head);ch.scale.set(1,.6,.4);}
  const mo=add(new THREE.SphereGeometry(.035,8,6),M.dark,0,-.17,.47,head);mo.scale.set(1.4,.6,.5);
  const arm=x=>{const p=new THREE.Group();p.position.set(x,.42,0);body.add(p);add(new THREE.CylinderGeometry(.075,.075,.32,8),mShirt,0,-.16,0,p);add(new THREE.SphereGeometry(.09,10,8),M.skin,0,-.34,0,p);return p;};
  const armL=arm(-.36),armR=arm(.36);
  const slot=new THREE.Group();slot.position.set(0,-.34,0);armR.add(slot);
  const held=new THREE.Group();held.position.set(0,1.97,0);body.add(held);
  const P={g,body,legL,legR,armL,armR,head,held,slot,eyes,tools:{},mats:[M.skin,mShirt,mPants,mHair]};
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
