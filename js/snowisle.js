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
  for(let k=0;k<200;k++){const x=(r()-.5)*CUR.R*1.5,z=(r()-.5)*CUR.R*1.5;if(hgt(x,z)<LAND-.02||hgt(x,z)>LAND+.3||islandR(x,z)>CUR.R-3||roadD(x,z)<minD+.8)continue;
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
    const tz=p.z+Math.cos(g.rotation.y)*2,tx=p.x+Math.sin(g.rotation.y)*2;IS.objs.push({kind:'icedeco',x:tx,z:tz,y:LAND,col:.8,alive:true});
    const ry=g.rotation.y;IS.iglooDoor={x:p.x+Math.sin(ry)*3.15,z:p.z+Math.cos(ry)*3.15,ry};IS.objs.push({kind:'igloodoor',x:IS.iglooDoor.x,z:IS.iglooDoor.z,y:LAND,alive:true});}}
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

/* ---------- 이글루 안: 모닥불 · 털 깔개 · 얼음 탁자 · 코코아 ---------- */
REACH.igloodoor=2.2;REACH.iglooexit=1.6;REACH.igloococoa=2;REACH.igloobed=2;
function buildIglooInterior(){
  if(IS.isc)IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x1a2430);const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xdfefff,0x6a5a4a,.5));const dl=new THREE.DirectionalLight(0xcfe6ff,.3);dl.position.set(3,12,8);sc.add(dl);
  const fire=new THREE.PointLight(0xffa050,1.3,14,1.6);fire.position.set(0,1.1,-.6);sc.add(fire);
  const N=6,half=N*TILE/2,R=half+.1,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);sc.add(k);return k;};
  // 바닥: 다져진 눈 + 둥근 털 깔개
  const fl=add(new THREE.CircleGeometry(R+.4,40),L(0xe8f0f6),0,0,0);fl.rotation.x=-Math.PI/2;
  const rug=add(new THREE.CircleGeometry(1.7,32),L(0xb89a74),0,.02,-.2);rug.rotation.x=-Math.PI/2;
  const rug2=add(new THREE.RingGeometry(1.5,1.7,32),L(0x8a6a4a),0,.025,-.2);rug2.rotation.x=-Math.PI/2;
  // 둥근 얼음 벽돌 벽 (앞쪽은 터서 카메라가 안을 봐요)
  const blk=[L(0xf4f9fc),L(0xe2edf4),L(0xd6e6f0)];
  for(let row=0;row<5;row++){const rr=R-row*row*.09,n=22-row*2;for(let i=0;i<n;i++){const a=(i+(row%2)*.5)/n*Math.PI*2;if(Math.cos(a)>.55)continue;// 앞쪽 비우기
      const b=add(new THREE.BoxGeometry(2*Math.PI*rr/n-.06,.56,.5),blk[(i+row)%3],Math.sin(a)*rr,.28+row*.58,Math.cos(a)*rr);b.rotation.order='YXZ';b.rotation.set(-row*.09,a,0);}}
  // 얼음 창 (빛이 들어와요)
  const win=add(new THREE.CircleGeometry(.45,20),L(0x9fdcf2,{emissive:0x406070}),0,1.6,-R+.32);IS.iwin=win;
  // 모닥불
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(new THREE.DodecahedronGeometry(.16,0),L(0x6a6a70),Math.cos(a)*.5,.1,-.6+Math.sin(a)*.5);}
  for(let i=0;i<3;i++){const lg=add(new THREE.CylinderGeometry(.07,.07,.7,6),L(0x6a4428),0,.15,-.6);lg.rotation.set(Math.PI/2,i*1.05,0);lg.rotation.order='YXZ';lg.rotation.set(Math.PI/2-.3,i*2.1,0);}
  const flames=[];for(let i=0;i<4;i++){const fm=add(new THREE.ConeGeometry(.16-i*.025,.55-i*.08,7),new THREE.MeshBasicMaterial({color:[0xff7a1a,0xffa02a,0xffd04a,0xfff0a0][i],transparent:true,opacity:.9}),(i%2-.5)*.08,.4,-.6+(i>1?.05:-.05));flames.push(fm);}
  // 얼음 탁자 + 코코아
  const ice=new THREE.MeshPhongMaterial({color:0xbfe6f6,emissive:0x1a3a4a,transparent:true,opacity:.85,shininess:140});
  add(new THREE.CylinderGeometry(.5,.55,.6,12),ice,1.9,.3,-1.4);add(new THREE.CylinderGeometry(.75,.75,.1,16),ice,1.9,.65,-1.4);
  add(new THREE.CylinderGeometry(.09,.08,.18,10),L(0xd85a4a),1.75,.79,-1.35);add(new THREE.CylinderGeometry(.075,.075,.02,10),L(0x6a3a1a),1.75,.88,-1.35);
  add(new THREE.CylinderGeometry(.09,.08,.18,10),L(0x4a8ad8),2.05,.79,-1.5);
  // 잠자리: 털 침낭 + 베개
  const bag=add(new THREE.SphereGeometry(1,20,14),L(0x5f86b4),-2,.2,-1.05);bag.rotation.y=.35;bag.scale.set(.5,.26,1.1);const hem=add(new THREE.TorusGeometry(.4,.09,8,18),L(0xf4ead8),-2.26,.24,-1.75);hem.rotation.y=.35;hem.scale.y=.55;
  add(new THREE.SphereGeometry(.3,12,8),L(0xf4f0e8),-2.3,.3,-1.9).scale.set(1,.5,.8);
  // 낚시 도구 걸이 · 랜턴 · 쌓인 물고기
  add(new THREE.BoxGeometry(.08,1.6,.08),L(0x7a5a3a),2.6,.8,.6);const rod=add(new THREE.CylinderGeometry(.02,.03,1.6,5),L(0x3a2a1a),2.5,1.1,.6);rod.rotation.z=.25;
  const lan=add(new THREE.CylinderGeometry(.12,.14,.3,8),L(0xffd890,{emissive:0xffb040}),-2.6,.2,.6);
  for(let i=0;i<3;i++){const fsh=add(new THREE.SphereGeometry(.14,8,6),L(0x9ab0c8),1.2+i*.22,.1,.9);fsh.scale.set(2,.5,.8);}
  // 펭귄 인형
  {const pg=new THREE.Group();pg.position.set(-1.4,0,.9);pg.rotation.y=.6;sc.add(pg);const b=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),L(0x22262e));b.scale.y=1.3;b.position.y=.36;pg.add(b);
    const bl=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),L(0xf4f4f0));bl.scale.set(.9,1.2,.6);bl.position.set(0,.33,.17);pg.add(bl);
    const h=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),L(0x22262e));h.position.y=.78;pg.add(h);const bk=new THREE.Mesh(new THREE.ConeGeometry(.05,.14,6),L(0xf0a030));bk.rotation.x=Math.PI/2;bk.position.set(0,.76,.2);pg.add(bk);
    for(const sd of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.03,6,4),L(0xffffff));e.position.set(sd*.075,.83,.18);pg.add(e);}}
  const sg=makeSign('❄ 따뜻한 이글루 ❄',2.4,.42,'#ffffff','#4a7a9a');sg.position.set(0,2.9,-R+.5);sc.add(sg);
  add(new THREE.BoxGeometry(1.2,.03,.7),L(0x8a6a4a),0,.03,half-.4);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[],isolids:[{x:0,z:-.6,hw:.6,hd:.6},{x:1.9,z:-1.4,hw:.8,hd:.8},{x:-2,z:-1.2,hw:.6,hd:1}]});sizeIsland();
  IS.iglooFx={fire,flames,bag,hem};
  IS.iobjs.push({kind:'iglooexit',x:0,z:half-.4,alive:true},{kind:'igloococoa',x:1.9,z:-.4,alive:true},{kind:'igloobed',x:-1.6,z:-.3,alive:true});
}
function enterIgloo(){
  fade(()=>{IS.inShop=true;IS.inIgloo=true;buildIglooInterior();litSigns(IS.isc);IS.mode='interior';CURVE_U.value=0;
    IS.sc.remove(IS.pl.g);IS.isc.add(IS.pl.g);IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;IS.icam.position.set(0,IS.iN*1.15+2,IS.ihalf+IS.iN*.85+2);$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    sfx('door');toast('이글루 안은 생각보다 포근해요. 모닥불 앞에서 몸을 녹여요.');},450);
}
/* 침낭에서 잠자기: 쏙 들어가 누워 쿨쿨 자고, 다음 날 아침에 일어나요 */
function openIglooBed(){
  openModal(`<h2>털 침낭</h2><p>모닥불 옆이라 따뜻해요. 푹 자고 나면 아침 6시가 되고 체력이 가득 차요.</p><div class="btns"><button class="btn primary" id="mSleep">아침까지 푹 자기</button><button class="btn" id="mNap">잠깐 쉬기</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;$('#mSleep').onclick=()=>{closeModal();iglooSleep(true);};$('#mNap').onclick=()=>{closeModal();iglooSleep(false);};
}
function iglooSleep(night){
  const fx=IS.iglooFx,pl=IS.pl;if(!fx||fx.nap)return;if(IS.sit)setSit(false);
  fx.nap={t:0,z:.5,night,dur:night?3.2:2.2,end:false,bp:fx.bag.position.clone(),bs:fx.bag.scale.clone(),hp:fx.hem.position.clone(),hs:fx.hem.scale.clone(),hr:fx.hem.rotation.clone()};
  IS.talking=true;showTool(null);pl.armL.visible=pl.armR.visible=false;pl.g.rotation.order='YXZ';pl.g.rotation.set(-Math.PI/2,.35,0);pl.g.position.set(-1.79,.36,-.62);pl.head.rotation.x=.62;
  fx.bag.position.set(-1.72,.28,-.3);fx.bag.scale.set(.54,.44,1.08);fx.hem.position.set(-2,.2,-1.1);fx.hem.scale.set(.85,.62,1);
}
function iglooWake(){
  const fx=IS.iglooFx,n=fx&&fx.nap,pl=IS.pl;if(!n)return;fx.nap=null;
  fx.bag.position.copy(n.bp);fx.bag.scale.copy(n.bs);fx.hem.position.copy(n.hp);fx.hem.scale.copy(n.hs);fx.hem.rotation.copy(n.hr);
  pl.armL.visible=pl.armR.visible=true;pl.head.rotation.x=0;pl.g.rotation.set(0,0,0);pl.g.position.set(-.95,0,.55);IS.talking=false;restTool();
}
function exitIgloo(){const d=IS.iglooDoor;
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inIgloo=false;IS.iglooFx=null;CURVE_U.value=CURVE;
    if(d){IS.pl.g.position.set(d.x+Math.sin(d.ry)*.5,LAND,d.z+Math.cos(d.ry)*.5);IS.pl.g.rotation.y=d.ry;}$('#labels').style.visibility='';},450);
}
{const _ei=eInfo;eInfo=function(o){if(o)switch(o.kind){
    case'igloodoor':return{t:'이글루에 들어가기',ok:true};case'iglooexit':return{t:'밖으로 나가기',ok:true};
    case'igloococoa':return{t:'따뜻한 코코아 마시기',ok:true};case'igloobed':return{t:'침낭에서 잠자기',ok:true};}
  return _ei(o);};}
{const _it=interact;interact=function(){const o=IS.cur;if(o&&canAct())switch(o.kind){
    case'igloodoor':faceTo(o);enterIgloo();return;case'iglooexit':exitIgloo();return;
    case'igloococoa':{playAnim('eat');sfx('heal');S.hp=maxHp();S.power=Math.min(9,(S.power||0)+1);save();updHud();pop('후루룩~ 몸이 따뜻해졌다!','#fff',IS.pl.g.position.x,2.4,IS.pl.g.position.z);toast(`체력이 가득 찼어요! 힘 ${S.power}`);return;}
    case'igloobed':openIglooBed();return;}
  return _it.apply(this,arguments);};}
{const _ug=updGates;updGates=function(dt){_ug.apply(this,arguments);const fx=IS.iglooFx;if(!fx||!IS.inIgloo)return;const t=IS.t||0;
  const n=fx.nap;if(n&&!n.end){n.t+=dt;IS.blinkT=0;IS.talking=true;/* 눈을 감아요 */fx.bag.scale.y=.44+Math.sin(n.t*2.2)*.025;
    n.z-=dt;if(n.z<=0){n.z=.75;pop('Z','#fff',-2.2+Math.random()*.25,1.15,-1.7);}
    if(n.t>n.dur){n.end=true;if(n.night){sleep();setTimeout(iglooWake,690);}else{S.hp=maxHp();save();updHud();iglooWake();toast('침낭 속에서 꾸벅꾸벅… 체력이 가득 찼어요.');}}}
  fx.fire.intensity=1.15+.25*Math.sin(t*13)+.15*Math.sin(t*7.3);fx.flames.forEach((f,i)=>{f.scale.set(1+.15*Math.sin(t*11+i),1+.25*Math.sin(t*9+i*2),1);});};}
