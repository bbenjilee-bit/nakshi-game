'use strict';
/* ================= 호텔: 로비 · 객실 꾸미기 · 손님 · 증축 ================= */
// 시청에서 호텔을 지으면 마을에 호텔이 생겨요. 로비와 객실을 가구로 꾸미면 밤마다 손님이 묵고 숙박비가 쌓여요.
// 프런트에서 숙박비를 받고 객실을 늘릴 수 있어요. 객실이 늘면 건물이 한 층씩 높아져요.
const HOTEL_DEF={x:-24,z:-30};
const HOTEL_BUILD=10000,HOTEL_MAX=16;
const roomCost=n=>Math.round(1500*Math.pow(1.35,n-1)/100)*100;
function hotelFloors(){return S.hotel?1+Math.ceil(S.hotel.rooms.length/2):0;}
function hotelSpace(i){const h=S.hotel;return i<0?h.lobby:h.rooms[i];}
const newRoom=()=>({items:[],wall:Math.floor(Math.random()*WALLS.length),floor:Math.floor(Math.random()*FLOORS.length)});
function buildHotel(){S.hotel={lobby:{items:[],wall:2,floor:1},rooms:[newRoom()],cash:0,total:0,guests:0,lastNight:S.day};}
function roomScore(sp){return Math.min(sp.items.length,10);}
function nightlyRate(i){const sp=S.hotel.rooms[i],deco=roomScore(sp),lob=Math.min(S.hotel.lobby.items.length,10);return 150+deco*45+lob*15+(sp.items.some(it=>it.k==='furn'&&it.d.id==='bed')?120:0);}
// 밤이 지날 때마다: 꾸민 방일수록 손님이 더 잘 와요
function hotelNight(){
  if(!S.hotel)return;let earned=0,guests=0;
  S.hotel.rooms.forEach((sp,i)=>{const p=.35+roomScore(sp)*.06+Math.min(S.hotel.lobby.items.length,10)*.02;if(Math.random()<Math.min(.95,p)){earned+=nightlyRate(i);guests++;}});
  S.hotel.cash+=earned;S.hotel.guests=guests;S.hotel.total+=earned;
  if(guests)setTimeout(()=>toast(`🏨 어젯밤 호텔에 손님 ${guests}명이 묵었어요! 프런트에서 숙박비 ${fmt(earned)} G를 받아요.`),3200);
}
/* ---------- 바깥 건물: 객실 2개마다 한 층씩 ---------- */
function hotelPos(){const L=S.layout&&S.layout.home;return(L&&L.bld.hotel)||HOTEL_DEF;}
// 호텔은 부두 옆 바다 위에 기둥을 박고 서 있어요. 부두에서 나무 다리(보드워크)로 이어져요.
function hotelDock(){if(!CUR||!CUR.home||!S.hotel||CUR.pier0==null)return null;const z=CUR.pier0+4.5+13;return{x:10,z,walk:{x0:1.4,x1:6.7,z0:z-1.2,z1:z+1.2},deck:{x0:6.3,x1:13.8,z0:z-4,z1:z+4}};}
function onHotelDock(x,z){const D=IS.hotelDockC;if(!D)return false;const a=D.walk,b=D.deck;return x>a.x0&&x<a.x1&&z>a.z0&&z<a.z1||x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1;}
function addHotelBuilding(M){
  IS.hotelDockC=null;if(!S.hotel||!CUR.home)return;const D=hotelDock();const P=D?{x:D.x,z:D.z}:hotelPos(),fl=hotelFloors(),FH=1.9,g=wadd(new THREE.Group());
  if(D){IS.hotelDockC=D;const dk=wadd(new THREE.Group()),wm=[M.wood,M.wood2];
    const plank=(x0,x1,z0,z1,alongX)=>{if(alongX){for(let x=x0,i=0;x<x1-.01;x+=.95,i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.88,.2,z1-z0),wm[i%2]);p.position.set(x+.475,.9,(z0+z1)/2);p.receiveShadow=true;dk.add(p);}}
      else{for(let z=z0,i=0;z<z1-.01;z+=.95,i++){const p=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,.2,.88),wm[i%2]);p.position.set((x0+x1)/2,.9,z+.475);p.receiveShadow=true;dk.add(p);}}};
    plank(D.walk.x0,D.walk.x1,D.walk.z0,D.walk.z1,true);plank(D.deck.x0,D.deck.x1,D.deck.z0,D.deck.z1,false);
    const post=(x,z)=>{const po=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,3.6,8),M.wood2);po.position.set(x,-.9,z);dk.add(po);};
    for(let x=D.walk.x0+1;x<D.walk.x1;x+=2.2)for(const z of[D.walk.z0+.15,D.walk.z1-.15])post(x,z);
    for(let x=D.deck.x0+.2;x<=D.deck.x1;x+=2.5)for(let z=D.deck.z0+.2;z<=D.deck.z1;z+=2.6)post(x,z);
    // 난간 · 등불
    const rail=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),r=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,len),M.wood);r.position.set((x0+x1)/2,1.6,(z0+z1)/2);r.rotation.y=Math.atan2(x1-x0,z1-z0);dk.add(r);
      for(let k=0;k<=Math.floor(len/1.6);k++){const t=k/Math.max(1,Math.floor(len/1.6)),pp=new THREE.Mesh(new THREE.BoxGeometry(.1,.62,.1),M.wood2);pp.position.set(x0+(x1-x0)*t,1.3,z0+(z1-z0)*t);dk.add(pp);}};
    rail(D.walk.x0+1.6,D.walk.z0,D.walk.x1,D.walk.z0);rail(D.walk.x0+1.6,D.walk.z1,D.walk.x1,D.walk.z1);
    rail(D.deck.x0,D.deck.z0,D.deck.x1,D.deck.z0);rail(D.deck.x0,D.deck.z1,D.deck.x1,D.deck.z1);rail(D.deck.x1,D.deck.z0,D.deck.x1,D.deck.z1);
    for(const z of[D.walk.z0,D.walk.z1]){const lp=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.6,6),M.dark||M.wood2);lp.position.set(4.2,1.8,z);dk.add(lp);
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),glowMat(0xfff0c0,0xffd88a));bulb.position.set(4.2,2.65,z);dk.add(bulb);}
    const sg=makeSign('🏨 호텔 부두',2,.42,'#fff8ea','#a8443a');sg.position.set(2.4,2.1,D.walk.z1+.05);dk.add(sg);
    shadowAll(dk);}
  const base=new THREE.Mesh(new THREE.BoxGeometry(7,.3,5.2),lam(0xb8a890));base.position.y=.15;g.add(base);
  const wallC=[0xf6e6cf,0xf0dcc0][0];
  for(let f=0;f<fl;f++){const b=new THREE.Mesh(new THREE.BoxGeometry(6.4,FH,4.6),lam(f?wallC:0xe8d8be));b.position.y=.3+FH*f+FH/2;g.add(b);
    const band=new THREE.Mesh(new THREE.BoxGeometry(6.6,.14,4.8),lam(0xa8443a));band.position.y=.3+FH*(f+1);g.add(band);
    if(f>0)for(let k=0;k<4;k++){const w=new THREE.Mesh(new THREE.BoxGeometry(.8,.9,.08),glowMat(0x9fdcf2,0xffd88a));w.position.set(-2.25+k*1.5,.3+FH*f+FH*.55,2.31);g.add(w);
      const bal=new THREE.Mesh(new THREE.BoxGeometry(1,.1,.4),lam(0x8a5a32));bal.position.set(-2.25+k*1.5,.3+FH*f+.12,2.5);g.add(bal);}}
  const top=.3+FH*fl;const roof=new THREE.Mesh(new THREE.BoxGeometry(6.9,.35,5.1),lam(0xa8443a));roof.position.y=top+.17;g.add(roof);
  const sign=makeSign('HOTEL 호텔',3.2,.7,'#fff8ea','#a8443a');sign.position.set(0,top+.75,1.2);g.add(sign);
  for(const sx of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.1,.6,.1),lam(0x5a3a22));st.position.set(sx*1.3,top+.45,1.2);g.add(st);}
  // 입구: 차양 · 회전문 · 화분
  const awn=new THREE.Mesh(new THREE.BoxGeometry(2.8,.12,1.4),lam(0xa8443a));awn.position.set(0,2.05,2.9);g.add(awn);
  for(const sx of[-1.25,1.25]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.8,8),lam(0xf6c445));p.position.set(sx,1.1,3.5);g.add(p);
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.3,.24,.5,12),lam(0xc86a4a));pot.position.set(sx*1.7,.55,2.75);g.add(pot);const bush=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),lam(0x5fbd52));bush.position.set(sx*1.7,1.05,2.75);g.add(bush);}
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.6,.08),glowMat(0xbfe4f0,0xffe0a0));door.position.set(0,1.1,2.33);g.add(door);
  shadowAll(g,true);g.position.set(P.x,LAND,P.z);const ry=D?-Math.PI/2:Math.atan2(-P.x,-P.z);g.rotation.y=ry;
  IS.objs.push(D?{kind:'deco',x:P.x,z:P.z,box:{hw:3.4,hd:2.5,ry},alive:true}:{kind:'deco',x:P.x,z:P.z,col:3.4,alive:true});
  IS.objs.push({kind:'hoteldoor',x:P.x+Math.sin(ry)*3.4,z:P.z+Math.cos(ry)*3.4,y:LAND,alive:true});IS.hotelDoor={ry};
}
/* ---------- 안: 로비(-1)와 객실(0..) ---------- */
function buildHotelInterior(si){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sp=hotelSpace(si),lobby=si<0;const sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2430);const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xfff6e8,0x8a6a4a,.62));const dl=new THREE.DirectionalLight(0xfff0d8,.55);dl.position.set(6,12,10);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sc.add(dl);
  const warm=new THREE.PointLight(0xffd8a0,.5,22);warm.position.set(0,3.5,0);sc.add(warm);
  const N=lobby?9:6,half=N*TILE/2,F2=FLOORS[sp.floor],L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;sc.add(k);return k;};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=add(new THREE.BoxGeometry(TILE,.04,TILE),L(F2[(i+j)%2]),-half+TILE*(i+.5),0,-half+TILE*(j+.5));t.castShadow=false;}
  const wm=L(WALLS[sp.wall]),trim=L(0xa8443a);
  const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.4,.2),wm,x,1.7,z);m.rotation.y=ry;const t=add(new THREE.BoxGeometry(w,.25,.24),trim,x,.12,z);t.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(1.4,1.1,.05),L(0x9fdcf2,{emissive:0x203040}),-half*.5,2,-half+.02);IS.iwin=win;const w2=win.clone();w2.position.x=half*.5;sc.add(w2);IS.iwin2=w2;
  add(new THREE.BoxGeometry(1.4,.03,.8),L(0xa8443a),0,.03,half-.45);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[],isolids:[]});sizeIsland();
  if(lobby){
    add(new THREE.BoxGeometry(3.6,1.05,.8),L(0x6a4a32),-half+3.2,.52,-half+1.8);add(new THREE.BoxGeometry(3.8,.08,1),L(0xf6f2ea),-half+3.2,1.08,-half+1.8);
    const bell=add(new THREE.SphereGeometry(.11,12,8,0,Math.PI*2,0,Math.PI/2),L(0xf6c445),-half+4.3,1.12,-half+1.8);
    const clerk=makePlayer(IS.M,{npc:true,style:'cap',cap:0xa8443a,shirt:0xa8443a,hair:0x2a1a12,pants:0x2a2a32});clerk.g.position.set(-half+3.2,0,-half+.9);sc.add(clerk.g);
    IS.isolids.push({x:-half+3.2,z:-half+1.8,hw:1.95,hd:.55});
    // 엘리베이터
    add(new THREE.BoxGeometry(2,3,.3),L(0xc8ccd4),half-2.2,1.5,-half+.1);add(new THREE.BoxGeometry(1.6,2.4,.05),L(0x9aa4ac,{emissive:0x101418}),half-2.2,1.2,-half+.28);
    const lamp=add(new THREE.SphereGeometry(.12,10,8),L(0xffe066,{emissive:0x886600}),half-2.2,2.7,-half+.3);
    IS.iobjs.push({kind:'hoteldesk',x:-half+3.2,z:-half+2.7,alive:true},{kind:'hotellift',x:half-2.2,z:-half+1.1,alive:true},{kind:'hotelexit',x:0,z:half-.4,alive:true});
    // 손님들
    for(let k=0;k<Math.min(S.hotel.guests||0,4);k++){const cols=[0x7ac7a8,0xf29ac0,0x4ab0c8,0xf2c94a,0xb48ad8];const gp=makePlayer(IS.M,{npc:true,style:['bun','cap','long'][k%3],cap:cols[(k+2)%5],shirt:cols[k%5],hair:[0x2a1a12,0x8a4a2a,0xf2c46a][k%3],pants:0x4a4a5a});
      gp.g.position.set(-1+k*1.3,0,1+((k%2)?1:-.5));gp.g.rotation.y=Math.PI+k;sc.add(gp.g);(IS.hguests=IS.hguests||[]).push(gp);}
  }else{
    // 객실 문(로비로)
    IS.iobjs.push({kind:'hotelexit',x:0,z:half-.4,alive:true,room:true});
    const plate=makeSign(`${si+1}호실`,1,.3,'#fff8ea','#a8443a');plate.position.set(0,2.6,-half+.05);sc.add(plate);
  }
  for(const it of sp.items)addPlaced(it);
}
function enterHotel(si){
  fade(()=>{const wasOut=IS.mode!=='interior';if(!wasOut)IS.isc.remove(IS.pl.g);else IS.sc.remove(IS.pl.g);
    IS.hguests=[];IS.inHotel=true;IS.hotelSi=si;buildHotelInterior(si);IS.mode='interior';CURVE_U.value=0;IS.isc.add(IS.pl.g);
    IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;$('#labels').style.visibility='hidden';$('#interiorBar').hidden=false;renderPocket();
    toast(si<0?'호텔 로비예요! 프런트에서 숙박비를 받고, 엘리베이터로 객실에 가요. 가구를 놓아 로비를 꾸며요.':`${si+1}호실이에요. 가구를 놓아 꾸밀수록 손님이 많이 오고 숙박비가 올라가요.`);},450);
}
function exitHotel(){
  if(IS.hotelSi>=0){enterHotel(-1);return;}
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inHotel=false;CURVE_U.value=CURVE;$('#interiorBar').hidden=true;
    const o=IS.objs.find(o=>o.kind==='hoteldoor'),ry=IS.hotelDoor.ry;IS.pl.g.position.set(o.x+Math.sin(ry)*.6,LAND,o.z+Math.cos(ry)*.6);IS.pl.g.rotation.y=ry;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;rebuildKeep();}renderPocket();},450);
}
function openLift(){
  const h=S.hotel;openModal(`<h2>🛗 엘리베이터</h2><p>어느 객실로 갈까요?</p><div class="btns" style="flex-wrap:wrap;justify-content:flex-start">${h.rooms.map((sp,i)=>`<button class="btn" data-r="${i}">${i+1}호실 · 가구 ${sp.items.length}</button>`).join('')}</div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;$('#mcard').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{closeModal();enterHotel(+b.dataset.r);});
}
function openDesk(){
  const h=S.hotel,n=h.rooms.length,next=roomCost(n+1),full=n>=HOTEL_MAX;
  openModal(`<h2>🛎 호텔 프런트</h2>
    <div class="facts"><div><span>객실</span><b>${n} / ${HOTEL_MAX}</b></div><div><span>층수</span><b>${hotelFloors()}층</b></div><div><span>어젯밤 손님</span><b>${h.guests||0}명</b></div></div>
    <div class="facts"><div><span>받을 숙박비</span><b>${fmt(h.cash)} G</b></div><div><span>지금까지 번 돈</span><b>${fmt(h.total)} G</b></div><div><span>로비 장식</span><b>${h.lobby.items.length}개</b></div></div>
    <p class="hint">객실 1박 요금: ${h.rooms.map((s,i)=>`${i+1}호 ${fmt(nightlyRate(i))}G`).join(' · ')}<br>가구를 많이 놓을수록(최대 10개), 침대가 있을수록, 로비가 화려할수록 손님이 더 자주 오고 요금도 올라가요.</p>
    <div class="btns" style="flex-wrap:wrap"><button class="btn primary" id="hCash" ${h.cash?'':'disabled'}>숙박비 받기</button><button class="btn" id="hAdd" ${full||S.gold<next?'disabled':''}>${full?'더 늘릴 수 없어요':`객실 늘리기 · ${fmt(next)} G`}</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#hCash').onclick=()=>{S.gold+=h.cash;toast(`숙박비 ${fmt(h.cash)} G를 받았어요!`);h.cash=0;sfx('buy');save();updHud();openDesk();};
  $('#hAdd').onclick=()=>{if(S.gold<next)return;S.gold-=next;h.rooms.push(newRoom());sfx('win');save();updHud();IS.needRebuild=true;
    toast(`${h.rooms.length}호실이 생겼어요!${h.rooms.length%2===1?' 호텔이 한 층 높아졌어요!':''}`);openDesk();};
}
// 호텔 안 벽지 · 바닥 바꾸기
function cycleHotel(kind){const sp=hotelSpace(IS.hotelSi);if(kind==='wall')sp.wall=(sp.wall+1)%WALLS.length;else sp.floor=(sp.floor+1)%FLOORS.length;save();
  const p={...IS.pl.g.position},r=IS.pl.g.rotation.y;IS.isc.remove(IS.pl.g);IS.hguests=[];buildHotelInterior(IS.hotelSi);IS.isc.add(IS.pl.g);IS.pl.g.position.set(p.x,p.y,p.z);IS.pl.g.rotation.y=r;}
