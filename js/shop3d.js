'use strict';
/* ================= 마을 상점 (들어가서 사는 가게) ================= */
// 마을 광장 동쪽에 있는 가게. 문 앞에서 E로 들어가 점원 · 진열대 · 옷걸이 앞에서 E로 사고팔아요.
const SHOP_POS={x:11,z:-3};
function addShopBuilding(M){if(typeof addAquaBuilding==='function')addAquaBuilding(M);if(typeof addHotelBuilding==='function')addHotelBuilding(M);
  const g=wadd(new THREE.Group());
  const body=new THREE.Mesh(new THREE.BoxGeometry(4.6,2.6,3.6),lam(0xfff4e0));body.position.y=1.3;g.add(body);
  const base=new THREE.Mesh(new THREE.BoxGeometry(4.8,.3,3.8),lam(0xc8a070));base.position.y=.15;g.add(base);
  const roof=new THREE.Mesh(new THREE.CylinderGeometry(.01,3.6,1.5,4,1),lam(0x3aa86a));roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.8);roof.position.y=3.35;g.add(roof);
  // 줄무늬 차양
  for(let i=0;i<7;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.64,.08,1),lam(i%2?0xffffff:0x3aa86a));a.position.set(-1.92+i*.64,2.35,2.2);a.rotation.x=.35;g.add(a);}
  const door=new THREE.Mesh(new THREE.BoxGeometry(1,1.7,.1),M.door);door.position.set(0,.85,1.82);g.add(door);
  for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(1,.9,.08),glowMat(0x9fdcf2,0xffc86a));w.position.set(sx*1.55,1.3,1.82);g.add(w);
    const box=new THREE.Mesh(new THREE.BoxGeometry(1.1,.3,.3),lam(0x8a5a32));box.position.set(sx*1.55,.7,1.95);g.add(box);
    for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),lam([0xff8aa8,0xfff07a,0xffffff,0xb48ad8][k]));f.position.set(sx*1.55-.4+k*.27,.9,1.98);g.add(f);}}
  // 간판
  // 간판: 차양 앞쪽 위에 세워 지붕과 떨어져 있어요
  const sign=makeSign('상 점',1.8,.5,'#fff8ea','#3a8a5a');sign.position.set(0,2.55,2.8);sign.rotation.x=-.12;g.add(sign);
  for(const sx of[-.7,.7]){const st=new THREE.Mesh(new THREE.BoxGeometry(.06,.36,.06),lam(0x8a5a32));st.position.set(sx,2.22,2.74);g.add(st);}
  shadowAll(g,true);g.position.set(SHOP_POS.x,LAND,SHOP_POS.z);const ry=Math.atan2(-SHOP_POS.x,-SHOP_POS.z);g.rotation.y=ry;
  IS.objs.push({kind:'deco',x:SHOP_POS.x,z:SHOP_POS.z,col:2.4,alive:true});
  const dx=SHOP_POS.x+Math.sin(ry)*2.5,dz=SHOP_POS.z+Math.cos(ry)*2.5;IS.shopDoor={x:dx,z:dz,ry};
  IS.objs.push({kind:'shopdoor',x:dx,z:dz,y:LAND,alive:true});
}
// 나무 간판: 글자를 캔버스에 그려 앞면에 붙여요
function makeSign(text,w,h,bg,fg){
  const cv=document.createElement('canvas');cv.width=Math.round(128*w/h);cv.height=128;const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.strokeStyle='#8a5a32';c.lineWidth=12;c.strokeRect(6,6,cv.width-12,cv.height-12);
  c.fillStyle=fg;const F0=k=>`bold ${k}px "Jua","Gowun Dodum",sans-serif`;let fs=78;c.font=F0(fs);const tw=c.measureText(text).width,mw=cv.width-36;if(tw>mw){fs=Math.max(40,Math.floor(fs*mw/tw));c.font=F0(fs);}/* 판 크기에 맞게 글자를 줄여요 (눌리지 않게) */c.textAlign='center';c.textBaseline='middle';c.fillText(text,cv.width/2,cv.height/2+4,cv.width-36);
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;const wood=lam(0x8a5a32);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.07),[wood,wood,wood,wood,curveMat(new THREE.MeshLambertMaterial({map:tex})),wood]);m.castShadow=true;return m;
}
/* ---------- 친구 집 ---------- */
function buildResInterior(id){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const d=RESIDENTS[id],h=RES_HOUSES[id];const sc=new THREE.Scene();sc.background=new THREE.Color(0x2f2a28);
  const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xfff6e8,0x8a6a4a,.62));const dl=new THREE.DirectionalLight(0xfff0d8,.55);dl.position.set(5,12,9);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sc.add(dl);
  const warm=new THREE.PointLight(0xffd8a0,.55,20);warm.position.set(0,3.5,0);sc.add(warm);
  const N=6,half=N*TILE/2,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;sc.add(k);return k;};
  const wc=new THREE.Color(h.roof).lerp(new THREE.Color(0xffffff),.72);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=add(new THREE.BoxGeometry(TILE,.04,TILE),L((i+j)%2?0xd8b088:0xc89a70),-half+TILE*(i+.5),0,-half+TILE*(j+.5));t.castShadow=false;}
  const wm=L(wc.getHex()),trim=L(h.roof);
  const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.2,.2),wm,x,1.6,z);m.rotation.y=ry;const t=add(new THREE.BoxGeometry(w,.25,.24),trim,x,.12,z);t.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(1.3,1,.05),L(0x9fdcf2,{emissive:0x203040}),-half*.4,1.9,-half+.02);IS.iwin=win;const win2=win.clone();win2.position.x=half*.4;sc.add(win2);IS.iwin2=win2;
  add(new THREE.BoxGeometry(1.2,.03,.7),L(h.roof),0,.03,half-.4);
  const furn=(fid,x,z,ry=0)=>{if(!FURN[fid])return;const m=buildFurnMesh({k:'furn',d:{id:fid}});m.position.set(x,0,z);m.rotation.y=ry;sc.add(m);};
  furn('bed',-half+1.1,-half+1.3);furn('table',1.2,-.4);furn('chair',1.2,.6,Math.PI);furn('rug',-.6,.6);furn('plant',half-.6,-half+.6);furn('lamp',-half+.6,half-1.2);
  (d.gifts||[]).forEach((fid,i)=>furn(fid,half-.8,-.8+i*1.3,-Math.PI/2));
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[]});sizeIsland();
  IS.isolids=[{x:-half+1.1,z:-half+1.3,hw:.7,hd:1},{x:1.2,z:-.4,hw:.6,hd:.6}];
  IS.iobjs.push({kind:'resexit',x:0,z:half-.4,alive:true});
  const n=IS.npcs.find(k=>k.id===id);
  if(n&&n.inside){const m=makePlayer(IS.M,{npc:true,...d});m.g.position.set(-.4,0,-.6);m.g.rotation.y=.3;sc.add(m.g);IS.iobjs.push({kind:'resident',id,x:-.4,z:-.6,alive:true});}
  return n&&n.inside;
}
function enterResHouse(id){
  const d=RESIDENTS[id];if(!d)return;
  fade(()=>{IS.inShop=true;IS.inRes=id;const home=buildResInterior(id);IS.mode='interior';CURVE_U.value=0;
    IS.sc.remove(IS.pl.g);IS.isc.add(IS.pl.g);IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    toast(home?`${d.name}: 어서 와! 편하게 있다 가~`:`${d.name}는 지금 밖에 나가 있어요. 밤이 되면 집에 돌아와요.`);},450);
}
function exitResHouse(){
  const h=RES_HOUSES[IS.inRes];
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inRes=null;CURVE_U.value=CURVE;
    IS.pl.g.position.set(h.door.x,LAND,h.door.z);IS.pl.g.rotation.y=h.ry||0;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;const p={...IS.pl.g.position};buildWorld('home');IS.pl.g.position.set(p.x,p.y,p.z);}},450);
}
/* ---------- 울타리 문 · 눈사람 ---------- */
function toggleGate(){IS.gateOpen=!IS.gateOpen;sfx('pop');toast(IS.gateOpen?'울타리 문을 열었어요':'울타리 문을 닫았어요');}
function updVillage(dt){
  if(IS.penGate){IS.gateA=lerp(IS.gateA||0,IS.gateOpen?1:0,Math.min(1,dt*6));IS.penGate.rotation.y=-IS.gateA*Math.PI/2;}
}
const snowyHere=()=>seasonKey()==='wi'||CUR.id==='ice'||IS.wx==='snow'||IS.wx==='blizzard';
function snowTarget(){
  if(IS.mode==='interior'||IS.sailing||!snowyHere())return null;const P=IS.pl.g.position;if(hgt(P.x,P.z)<LAND-.3||onPier(P.x,P.z)||onBridge(P.x,P.z))return null;
  const a=IS.pl.g.rotation.y;return{kind:'snow',x:P.x+Math.sin(a)*.9,z:P.z+Math.cos(a)*.9,y:LAND,alive:true};
}
function makeSnowman(v){
  const g=new THREE.Group(),W=lam(0xfbfdff),D=lam(0x2a2a2a),R=(v||0)%3;
  const ball=(r,y)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),W);m.position.y=y;g.add(m);return m;};
  ball(.62,.55);ball(.46,1.42);const head=ball(.34,2.08);
  for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),D);e.position.set(sx*.12,2.15,.3);g.add(e);}
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.06,.3,8),lam(0xf08a2a));nose.rotation.x=Math.PI/2;nose.position.set(0,2.06,.42);g.add(nose);
  for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),D);b.position.set(0,1.62-i*.2,.44-Math.abs(i-1)*.02);g.add(b);}
  const sc=new THREE.Mesh(new THREE.TorusGeometry(.33,.08,8,16),lam([0xd04a3a,0x3a6ab0,0x3aa86a][R]));sc.rotation.x=Math.PI/2;sc.position.y=1.8;g.add(sc);
  if(R===0){const hb=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.05,14),D);hb.position.y=2.36;g.add(hb);const hc=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.32,14),D);hc.position.y=2.53;g.add(hc);}
  else if(R===1){const b=new THREE.Mesh(new THREE.SphereGeometry(.3,14,8,0,Math.PI*2,0,Math.PI/2),lam(0x3a6ab0));b.position.y=2.2;g.add(b);const p=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),W);p.position.y=2.5;g.add(p);}
  else{const bk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.26,.28,12),lam(0xd8a040));bk.position.y=2.42;bk.rotation.z=.2;g.add(bk);}
  for(const sx of[-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.75,5),lam(0x6a4a2a));arm.position.set(sx*.68,1.55,0);arm.rotation.z=sx*1.05;g.add(arm);}
  return shadowAll(curveAll(g));
}
function addSnowmanObj(s){const g=wadd(makeSnowman(s.v));g.position.set(s.x,Math.max(hgt(s.x,s.z),LAND),s.z);g.rotation.y=s.ry||0;IS.objs.push({kind:'snowman',x:s.x,z:s.z,y:LAND,col:.7,alive:true,mesh:g});}
function buildSnowmen(){S.snowmen=S.snowmen||{};for(const s of S.snowmen[CUR.id]||[])addSnowmanObj(s);}
function snowAction(){
  const n=invCount('snowball');
  if(n>=3){const P=IS.pl.g.position,a=IS.pl.g.rotation.y,x=P.x+Math.sin(a)*1.6,z=P.z+Math.cos(a)*1.6;
    if(!walkable(x,z)||IS.objs.some(o=>o.col&&Math.hypot(o.x-x,o.z-z)<o.col+.8)){toast('여기는 눈사람을 세울 자리가 없어요. 넓은 곳으로 가 봐요.');return;}
    playAnim('pick',()=>{invRemove('snowball',3);const s={x,z,ry:a+Math.PI,v:Math.floor(Math.random()*3)};S.snowmen=S.snowmen||{};(S.snowmen[CUR.id]=S.snowmen[CUR.id]||[]).push(s);addSnowmanObj(s);
      sfx('win');banner('눈사람 완성! ☃️','',1800);save();renderPocket();});return;}
  if(!freeSlots()&&!S.pocket.some(s=>s&&s.k==='snowball'&&s.n<ITEMS.snowball.stack)){toast('주머니가 가득 찼어요');return;}
  playAnim('pick',()=>{invAdd('snowball',1);sfx('pop');const P=IS.pl.g.position;pop(`눈덩이 ${invCount('snowball')}/3`,'#fff',P.x,P.y+2.2,P.z);renderPocket();});
}
function meltSnowmen(){if(!S.snowmen)return;let melted=false;for(const k of Object.keys(S.snowmen)){if(k==='ice')continue;const isl=ISLANDS[k];const wi=isl&&isl.fixedSeason?isl.fixedSeason==='wi':SEASONS[seasonIdx()].k==='wi';if(!wi&&S.snowmen[k].length){S.snowmen[k]=[];melted=true;}}
  if(melted){toast('날이 따뜻해져서 눈사람이 녹았어요…');if(IS.ready)for(const o of IS.objs.filter(o=>o.kind==='snowman')){IS.world.remove(o.mesh);o.alive=false;}IS.objs=IS.objs.filter(o=>o.kind!=='snowman'||o.alive);}}
function buildShopInterior(){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x2f3a30);
  const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xfff6e8,0x7a6a4a,.65));
  const dl=new THREE.DirectionalLight(0xfff0d8,.55);dl.position.set(5,12,9);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sc.add(dl);
  const warm=new THREE.PointLight(0xffd8a0,.55,20);warm.position.set(0,3.5,0);sc.add(warm);
  const N=7,half=N*TILE/2,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z,par=sc)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;par.add(k);return k;};
  // 바닥 · 벽
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=add(new THREE.BoxGeometry(TILE,.04,TILE),L((i+j)%2?0xf2e6cc:0xe4d2b0),-half+TILE*(i+.5),0,-half+TILE*(j+.5));t.castShadow=false;}
  const wm=L(0xd8eedd),trim=L(0x3aa86a);
  const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.2,.2),wm,x,1.6,z);m.rotation.y=ry;const t=add(new THREE.BoxGeometry(w,.25,.24),trim,x,.12,z);t.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(1.4,1,.05),L(0x9fdcf2,{emissive:0x203040}),-half*.45,1.9,-half+.02);IS.iwin=win;
  const win2=win.clone();win2.position.x=half*.45;sc.add(win2);IS.iwin2=win2;
  add(new THREE.BoxGeometry(1.2,.03,.7),L(0x3aa86a),0,.03,half-.4);
  // 계산대와 점원
  add(new THREE.BoxGeometry(3.4,1,.8),L(0xb07a44),0,.5,-half+1.9);add(new THREE.BoxGeometry(3.6,.08,1),L(0xf6f2ea),0,1.04,-half+1.9);
  const reg=add(new THREE.BoxGeometry(.5,.3,.4),L(0x4a4a52),1.1,1.23,-half+1.9);reg.rotation.y=.3;
  const clerk=makePlayer(IS.M,{npc:true,style:'cap',cap:0x3aa86a,shirt:0x3aa86a,hair:0x6a4020,pants:0x4a4a5a});clerk.g.position.set(0,0,-half+.9);sc.add(clerk.g);IS.clerk=clerk;
  // 왼쪽 진열대: 낚싯대 · 작살 · 검 · 방패
  const shelf=new THREE.Group();shelf.position.set(-half+.55,0,0);shelf.rotation.y=Math.PI/2;sc.add(shelf);
  add(new THREE.BoxGeometry(4.4,2.4,.5),L(0x9a6a3a),0,1.2,-.1,shelf);for(const y of[.7,1.5])add(new THREE.BoxGeometry(4.4,.08,.7),L(0xc89466),0,y,.15,shelf);
  const show=(m,x,y,rz,s=1)=>{curveAll(m);m.scale.setScalar(s);m.position.set(x,y,.3);m.rotation.set(-Math.PI/2,0,rz);shelf.add(m);};
  show(buildRod(S.rod,IS.M),-1.4,1.62,.15,.55);show(buildHarpoon(Math.max(S.harpoon,1),IS.M),-.2,1.62,.1,.55);
  show(buildSword(Math.max(0,S.sword),IS.M),1.1,1.62,0,.8);
  {const sh=buildShield(Math.max(0,S.shield),IS.M);curveAll(sh);sh.scale.setScalar(.75);sh.position.set(1.5,1.12,.15);shelf.add(sh);}
  for(let k=0;k<3;k++){const p=buildPotionMini(k);p.position.set(-1.6+k*.45,.82,.25);shelf.add(p);}
  // 오른쪽 옷걸이
  const rack=new THREE.Group();rack.position.set(half-1.1,0,.2);sc.add(rack);
  for(const z of[-1.2,1.2])add(new THREE.CylinderGeometry(.05,.05,1.9,8),L(0x4a4a52),0,.95,z,rack);
  {const bar=add(new THREE.CylinderGeometry(.04,.04,2.5,8),L(0xc8ccd4),0,1.85,0,rack);bar.rotation.x=Math.PI/2;}
  [0xf29ac0,0x7ac7a8,0xf2c94a,0x4ab0c8,0xc04a4a,0xf6f2ea].forEach((c,i)=>{const t=add(new THREE.BoxGeometry(.12,.7,.55),L(c),0,1.45,-1+i*.4,rack);t.rotation.x=(i%2?.05:-.05);});
  for(const [x,z,c] of[[.5,-1.4,0xe8c66a],[.5,1.4,0x4a7ad0]]){const hb=add(new THREE.CylinderGeometry(.3,.3,.05,14),L(c),x,1.1,z,rack);add(new THREE.CylinderGeometry(.18,.2,.18,14),L(c),x,1.2,z,rack);add(new THREE.CylinderGeometry(.06,.08,1.05,8),L(0xb07a44),x,.55,z,rack);}
  // 생선 상자 (팔기)
  const crate=new THREE.Group();crate.position.set(-1.2,0,half-1.6);sc.add(crate);
  add(new THREE.BoxGeometry(1.2,.5,.8),L(0x8a5a32),0,.25,0,crate);add(new THREE.BoxGeometry(1.1,.05,.7),L(0xbfe8f2),0,.5,0,crate);
  for(let k=0;k<3;k++){const f=add(new THREE.SphereGeometry(.13,8,6),L([0x6a9ab8,0xd8705a,0x9ab0c0][k]),-.3+k*.3,.56,0,crate);f.scale.set(2,.6,1);}
  // 화분
  for(const [x,z] of[[half-.6,-half+.6],[-half+.6,half-.6]]){add(new THREE.CylinderGeometry(.28,.22,.45,12),L(0xc86a4a),x,.22,z);add(new THREE.SphereGeometry(.42,10,8),L(0x5fbd52),x,.75,z);}
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[]});sizeIsland();
  IS.isolids=[{x:0,z:-half+1.9,hw:1.85,hd:.55},{x:-half+.55,z:0,hw:.45,hd:2.25},{x:half-1.1,z:.2,hw:.4,hd:1.5},{x:-1.2,z:half-1.6,hw:.65,hd:.45}];
  IS.iobjs.push({kind:'shopexit',x:0,z:half-.4,alive:true},{kind:'clerk',x:0,z:-half+2.6,alive:true},{kind:'gearshelf',x:-half+1.3,z:0,alive:true},
    {kind:'rack',x:half-1.8,z:.2,alive:true},{kind:'sellbox',x:-1.2,z:half-2.3,alive:true});
}
function buildPotionMini(k){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshLambertMaterial({color:[0xff6a7a,0x6ad0ff,0x8ae07a][k],transparent:true,opacity:.85}));b.position.y=.14;g.add(b);
  const n=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.12,8),new THREE.MeshLambertMaterial({color:0xf6f2ea}));n.position.y=.32;g.add(n);return g;}
function enterShop(){
  fade(()=>{
    IS.inShop=true;buildShopInterior();IS.mode='interior';CURVE_U.value=0;IS.outPos={x:IS.pl.g.position.x,z:IS.pl.g.position.z};
    IS.sc.remove(IS.pl.g);IS.isc.add(IS.pl.g);IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;
    $('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    toast('어서 오세요! 점원·진열대·옷걸이·생선 상자 앞에서 E를 눌러요.');
  },450);
}
function exitShop(){
  fade(()=>{
    IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;CURVE_U.value=CURVE;
    const d=IS.shopDoor;IS.pl.g.position.set(d.x+Math.sin(d.ry)*.6,LAND,d.z+Math.cos(d.ry)*.6);IS.pl.g.rotation.y=d.ry;
    $('#labels').style.visibility='';
    // 집으로 돌아갈 때 쓰는 집 안 장면을 다시 만들어 둬요
    if(IS.needRebuild){IS.needRebuild=false;const p={...IS.pl.g.position};buildWorld('home');IS.pl.g.position.set(p.x,p.y,p.z);}
  },450);
}
// 가게 안에서 여는 창: 장비 · 옷 · 팔기 탭
let SHOP_T=null;
function openShopModal(tab){
  openModal(`<div class="shophead"><h2>마을 상점</h2><span class="hint" id="mShopGold"></span></div>
    <div class="shoptabs"><button class="btn" data-t="gear">장비 · 집</button><button class="btn" data-t="ward">옷 가게</button><button class="btn" data-t="car">자동차</button><button class="btn" data-t="sell">팔기</button></div>
    <div data-p="gear"><div class="shop" id="mShopGear"></div></div><div data-p="ward"><div class="wardrobe" id="mWard"></div></div><div data-p="car"><div class="shop" id="mCars"></div></div><div data-p="sell"><div class="sell" id="mSell"></div></div>
    <div class="btns"><button class="btn primary" id="mClose">고마워요!</button></div>`,'shopm');
  SHOP_T={shop:$('#mShopGear'),ward:$('#mWard'),sell:$('#mSell')};
  const show=t=>{$('#mcard').querySelectorAll('[data-p]').forEach(p=>p.hidden=p.dataset.p!==t);$('#mcard').querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('primary',b.dataset.t===t));};
  $('#mcard').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>show(b.dataset.t));
  const cars=()=>{renderCars($('#mCars'),cars);renderShop();};cars();show(tab);$('#mClose').onclick=()=>{SHOP_T=null;closeModal();};
}
const shopT=k=>SHOP_T&&SHOP_T[k]&&SHOP_T[k].isConnected?SHOP_T[k]:null;
