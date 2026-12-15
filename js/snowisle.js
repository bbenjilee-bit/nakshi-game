'use strict';
/* ================= 눈꽃 섬 꾸미기: 얼음 호수 · 거대한 눈꽃 얼음 조각 · 이글루 · 얼음 수정 · 입구 아치 ================= */
TRAVEL_INFO.ice.desc='1년 내내 눈이 펑펑! 꽁꽁 언 호수의 얼음 낚시 구멍, 거대한 눈꽃 얼음 조각, 이글루가 있어요. 빙어 · 오로라 연어 · 눈보라 여우 괴물 조심!';
SOLID.icedeco=1;
let _iceTex=null;
function iceTex(){if(_iceTex)return _iceTex;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=mulberry(77);
  const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#cfeefa');g.addColorStop(.7,'#a8d8ee');g.addColorStop(1,'#e8f6fc');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.6;// 얼음 금
  for(let i=0;i<14;i++){let px=128+(r()-.5)*200,pz=128+(r()-.5)*200;x.beginPath();x.moveTo(px,pz);for(let k=0;k<5;k++){px+=(r()-.5)*60;pz+=(r()-.5)*60;x.lineTo(px,pz);}x.stroke();}
  for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.3+r()*.6})`;x.beginPath();x.arc(r()*256,r()*256,r()*2+.5,0,Math.PI*2);x.fill();}
  _iceTex=new THREE.CanvasTexture(c);return _iceTex;}
const iceMat=()=>curveMat(new THREE.MeshPhongMaterial({color:0xbfe8ff,emissive:0x2a6a90,emissiveIntensity:.55,shininess:140,specular:0xffffff,transparent:true,opacity:.86}));
// 여섯 갈래 눈꽃 결정
function makeSnowflake(R,mat){
  const f=new THREE.Group(),bx=(w,h,d,x,y,rz,par)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,0);m.rotation.z=rz||0;par.add(m);return m;};
  for(let i=0;i<6;i++){const arm=new THREE.Group();arm.rotation.z=i*Math.PI/3;f.add(arm);
    bx(.16*R,R,.12*R,0,R/2,0,arm);
    for(const [t,l] of[[.45,.38],[.72,.26]])for(const sd of[-1,1]){const b=bx(.1*R,l*R,.1*R,0,0,0,arm);b.rotation.z=sd*.8;b.position.set(sd*Math.sin(.8)*l*R/2,t*R+Math.cos(.8)*l*R/2,0);}
    const tip=new THREE.Mesh(new THREE.OctahedronGeometry(.13*R,0),mat);tip.position.y=R;arm.add(tip);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.24*R,.24*R,.16*R,6),mat);hub.rotation.x=Math.PI/2;f.add(hub);
  return f;}
function iceSpot(r,minD,avoid){
  for(let k=0;k<200;k++){const x=(r()-.5)*CUR.R*1.5,z=(r()-.5)*CUR.R*1.5;if(hgt(x,z)<LAND-.02||hgt(x,z)>LAND+.3||islandR(x,z)>CUR.R-3)continue;
    if(pondD(x,z)<(CUR.pond?CUR.pond.r+2.5:0)||Math.abs(x)<3.5&&z>CUR.pier0-8)continue;
    if(IS.objs.some(o=>o.alive&&o.col&&Math.hypot(o.x-x,o.z-z)<o.col+minD))continue;
    if(avoid.some(a=>Math.hypot(a.x-x,a.z-z)<a.r+minD))continue;return{x,z};}
  return null;}
function addIceIsland(){
  const r=mulberry(9191*3),M=IS.M,snow=lam(0xf8fcff),used=[];IS.iceAnim=[];
  // 1) 꽁꽁 언 호수 + 얼음 낚시 구멍
  if(CUR.pond){const P=CUR.pond,tex=iceTex();
    const ice=wadd(new THREE.Mesh(new THREE.RingGeometry(.75,P.r+.9,48,2),curveMat(new THREE.MeshPhongMaterial({map:tex,color:0xffffff,emissive:0x1a4a66,emissiveIntensity:.35,shininess:150,specular:0xffffff,transparent:true,opacity:.94}))));
    ice.rotation.x=-Math.PI/2;ice.position.set(P.x,.04,P.z);ice.renderOrder=3;
    const rim=wadd(new THREE.Mesh(new THREE.TorusGeometry(.82,.12,8,24),snow));rim.rotation.x=Math.PI/2;rim.position.set(P.x,.06,P.z);
    const sg=makeSign('🎣 얼음 낚시 구멍',1.7,.34,'#ffffff','#2a6a9a');sg.position.set(P.x,1.7,P.z+P.r+1.2);wadd(sg);
    const post=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,6),M.wood2||lam(0x8a6a4a)));post.position.set(P.x,.95,P.z+P.r+1.2);
    used.push({x:P.x,z:P.z,r:P.r+1});}
  // 2) 거대한 눈꽃 얼음 조각 3개 (천천히 돌며 반짝여요)
  for(let i=0;i<3;i++){const p=iceSpot(r,3,used);if(!p)break;used.push({x:p.x,z:p.z,r:2});
    const g=wadd(new THREE.Group());g.position.set(p.x,LAND,p.z);
    const ped=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.15,.7,6),snow);ped.position.y=.35;ped.castShadow=true;g.add(ped);
    const ped2=new THREE.Mesh(new THREE.CylinderGeometry(.75,.9,.25,6),iceMat());ped2.position.y=.82;g.add(ped2);
    const fm=iceMat(),fl=makeSnowflake(1.35+r()*.3,fm);fl.position.y=2.5;fl.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.add(fl);
    IS.iceAnim.push({fl,glow:fm,ph:r()*6});IS.objs.push({kind:'icedeco',x:p.x,z:p.z,y:LAND,col:1.15,alive:true,mesh:g});}
  // 3) 이글루
  {const p=iceSpot(r,4,used);if(p){used.push({x:p.x,z:p.z,r:3});const g=wadd(new THREE.Group());g.position.set(p.x,LAND,p.z);g.rotation.y=Math.atan2(-p.x,-p.z);// 섬 가운데를 바라봐요
    const dome=new THREE.Mesh(new THREE.SphereGeometry(1.9,28,14,0,Math.PI*2,0,Math.PI/2),snow);dome.castShadow=true;dome.receiveShadow=true;g.add(dome);
    const line=lam(0xd4e2ec);for(let k=1;k<5;k++){const a=k/5*Math.PI/2,ring=new THREE.Mesh(new THREE.TorusGeometry(1.9*Math.cos(a)+.01,.025,4,40),line);ring.rotation.x=Math.PI/2;ring.position.y=1.9*Math.sin(a);g.add(ring);}
    const tg=new THREE.CylinderGeometry(.85,.85,1.3,20,1,false,-Math.PI/2,Math.PI);tg.rotateX(-Math.PI/2);const tun=new THREE.Mesh(tg,snow);tun.position.set(0,0,1.9);tun.castShadow=true;g.add(tun);
    const door=new THREE.Mesh(new THREE.CircleGeometry(.62,20,0,Math.PI),curveMat(new THREE.MeshBasicMaterial({color:0x2a3a4a})));door.position.set(0,.01,2.56);g.add(door);
    const warm=new THREE.Mesh(new THREE.CircleGeometry(.4,16,0,Math.PI),curveMat(new THREE.MeshBasicMaterial({color:0xffb860,transparent:true,opacity:.7})));warm.position.set(0,.01,2.565);g.add(warm);
    const sg=makeSign('이글루',1,.3,'#ffffff','#4a7a9a');sg.position.set(0,2.35,1.2);g.add(sg);
    IS.objs.push({kind:'icedeco',x:p.x,z:p.z,y:LAND,col:2.1,alive:true,mesh:g});
    const tz=p.z+Math.cos(g.rotation.y)*2,tx=p.x+Math.sin(g.rotation.y)*2;IS.objs.push({kind:'icedeco',x:tx,z:tz,y:LAND,col:.8,alive:true});}}
  // 4) 부두 앞 눈꽃 아치
  {const z=CUR.pier0-1.2,ice=iceMat();for(const sd of[-1,1]){const pl=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,3,6),ice));pl.position.set(sd*2.3,LAND+1.5,z);pl.castShadow=true;
      const top=wadd(makeSnowflake(.42,ice));top.position.set(sd*2.3,LAND+3.35,z);IS.iceAnim.push({fl:top,ph:sd});IS.objs.push({kind:'icedeco',x:sd*2.3,z,y:LAND,col:.35,alive:true});}
    const bar=wadd(new THREE.Mesh(new THREE.BoxGeometry(4.9,.22,.3),ice));bar.position.set(0,LAND+2.95,z);
    const sg=makeSign('❄ 눈꽃 섬에 어서 오세요 ❄',3.6,.5,'#ffffff','#2a6a9a');sg.position.set(0,LAND+2.55,z+.18);wadd(sg);
    const sg2=makeSign('❄ 눈꽃 섬 ❄',3.6,.5,'#ffffff','#2a6a9a');sg2.position.set(0,LAND+2.55,z-.18);sg2.rotation.y=Math.PI;wadd(sg2);}
  // 5) 얼음 수정 무리 (지나갈 수 있어요)
  for(let i=0;i<9;i++){const p=iceSpot(r,1.5,used);if(!p)break;used.push({x:p.x,z:p.z,r:.6});const g=wadd(new THREE.Group());g.position.set(p.x,LAND,p.z);const m=iceMat();
    for(let k=0;k<4;k++){const h=.4+r()*.8,c=new THREE.Mesh(new THREE.CylinderGeometry(0,.12+r()*.08,h,6),m);c.position.set((r()-.5)*.6,h/2,(r()-.5)*.6);c.rotation.set((r()-.5)*.5,0,(r()-.5)*.5);g.add(c);}}
  // 6) 바위마다 눈이 소복이
  for(const o of IS.objs)if(o.kind==='rock'&&o.mesh&&o.alive){const cap=new THREE.Mesh(new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),snow);cap.scale.set(1.05,.35,.95);cap.position.y=.82;o.mesh.add(cap);}
}
function updIceIsland(dt){if(!IS.iceAnim||!CUR||CUR.id!=='ice'||IS.mode==='interior')return;const t=IS.t,night=typeof isNight==='function'?isNight():false;
  for(const a of IS.iceAnim){a.fl.rotation.y=t*.35+a.ph;if(a.glow)a.fl.position.y=2.5+Math.sin(t*1.2+a.ph)*.12;
    if(a.glow)a.glow.emissiveIntensity=(night?1.3:.55)*(.8+.2*Math.sin(t*2+a.ph));}}
{const _bw=buildWorld;buildWorld=function(id){IS.iceAnim=null;const r=_bw.apply(this,arguments);if(CUR&&CUR.id==='ice')addIceIsland();return r;};}
{const _uw=updWild;updWild=function(dt){_uw(dt);updIceIsland(dt);};}
