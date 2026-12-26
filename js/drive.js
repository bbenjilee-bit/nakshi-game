'use strict';
/* ================= 도로 · 자동차 · 산 · 케이블카 (우리 섬) ================= */
/* ---------- 도로 ---------- */
const ROAD_HW=1.6;
const ROAD_PTS={home:[
  [[0,5],[0,12],[0,20],[0,30],[0,42],[0,57]],// 남쪽 큰길: 광장 → 다리 → 순환 도로 → 부두
  [[0,30],[14,30.4],[26,29.4],[33.5,31],[39,35.5],[41.6,40]],[[0,30],[-14,30],[-27,30],[-35,32.5],[-40,37],[-42,39.8]],// 마을길 → 순환 도로
  [[4.8,2],[12,3.2],[19,3],[22.2,3.5]],// 동쪽: 상점 · 수족관
  [[19,3],[18.7,-7],[19.4,-16],[15,-18.6],[9,-18.4],[8.6,-11],[6.4,-8],[3,-6.6],[0,-4.8]],// 북쪽 한 바퀴: 산기슭 → 시청 뒤 → 광장
  [[18.8,-8.6],[28,-10],[38,-7],[45,0],[51,7]],// 동쪽 바깥길
  [[-4.8,1.5],[-12,1],[-19,.4],[-30,0],[-46,1],[-55,2]]],// 서쪽 길
  // 다른 섬: 부두 앞에서 순환 도로까지
  volcano:[[[0,21],[-4,17.5],[-11,15.6],[-19.6,15]]],ice:[[[0,16],[4,12],[10.5,5],[18.4,-5.4]]],bloom:[[[0,17],[-6,12.5],[-13,4.5],[-21.4,-7.6]]],tropical:[[[0,19],[4,16],[10,14.4],[16.9,14]]]};
for(const id of RING_IDS){const I=RINGI[id],p=[];for(let t=I.a-.012;t<I.b+.013;t+=.024)p.push([Math.sin(t)*RW-I.c[0],Math.cos(t)*RW-I.c[1]]);ROAD_PTS[id].push(p);}
const ROADSETS={};for(const id in ROAD_PTS){const R=ROAD_PTS[id].map(p=>{const c=new THREE.CatmullRomCurve3(p.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),n=Math.round(c.getLength()/1);return c.getSpacedPoints(n).map(v=>[v.x,v.z]);});
  ROADSETS[id]={R,BB:R.map(R=>[Math.min(...R.map(p=>p[0])),Math.max(...R.map(p=>p[0])),Math.min(...R.map(p=>p[1])),Math.max(...R.map(p=>p[1]))])};}
/* 길 가장자리까지의 거리 (음수면 길 위). roadD는 철길 · 역 자리까지 함께 봐요 */
function roadD0(x,z,skip=-1){const Q=CUR&&ROADSETS[CUR.id];if(!Q)return 99;let d=99;for(let i=0;i<Q.R.length;i++){if(i===skip)continue;const b=Q.BB[i];if(x<b[0]-6||x>b[1]+6||z<b[2]-6||z>b[3]+6)continue;d=segMin(Q.R[i],x,z,d);}return d-ROAD_HW;}
const roadD=(x,z)=>Math.min(roadD0(x,z),ringD(x,z));
// 산 오솔길: 산기슭 길에서 빙 돌아 꼭대기까지
const TRAIL=new THREE.CatmullRomCurve3([[19.6,-17],[16,-25],[17,-35],[23,-43.5],[32,-45.5],[40,-41],[41.5,-32.5],[36.5,-26.8],[30,-26.5],[26.5,-31],[29,-34]].map(([x,z])=>new THREE.Vector3(x,0,z))).getSpacedPoints(70).map(v=>[v.x,v.z]);
function trailD(x,z){if(x<12||x>46||z<-50||z>-14)return 99;let d=99;for(let j=0;j<TRAIL.length-1;j++)d=Math.min(d,segD(x,z,TRAIL[j][0],TRAIL[j][1],TRAIL[j+1][0],TRAIL[j+1][1]));return d-.8;}
const CABLE_L={x:23.5,z:-13.4},CAR_PARK={x:-7.6,z:4.6,ry:Math.PI/2};
const CABLE_U=(()=>{const m=ISLANDS.home.mt,dx=m.x-CABLE_L.x,dz=m.z-CABLE_L.z,l=Math.hypot(dx,dz);return{x:dx/l,z:dz/l};})(),CABLE_T={x:ISLANDS.home.mt.x-CABLE_U.x*1.3,z:ISLANDS.home.mt.z-CABLE_U.z*1.3};
/* 나무가 자라면 안 되는 자리: 정류장 · 케이블카 줄 아래 · 주차장 · 오솔길 */
function keepClear(x,z){if(!CUR.home)return false;return segD(x,z,CABLE_L.x-CABLE_U.x*3,CABLE_L.z-CABLE_U.z*3,CABLE_T.x,CABLE_T.z)<3.6||Math.hypot(x-CAR_PARK.x,z-CAR_PARK.z)<3||trailD(x,z)<.5;}

const RD={mesh:null,mats:null};
function buildRoads(){
  if(RD.mesh&&RD.mesh.parent)RD.mesh.parent.remove(RD.mesh);RD.mesh=null;const ROADS=ROADSETS[CUR.id]&&ROADSETS[CUR.id].R;if(!ROADS)return;
  const m=RD.mats=RD.mats||{a:lam(0x6b6e74,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),w:lam(0xf2efe4,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),y:lam(0xf4c63a,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),k:lam(0xb9b4a6,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})};
  const buf={a:[],w:[],y:[],k:[]},g=new THREE.Group();
  const onRail=(x,z)=>Math.abs(ringPol(x,z).r-RT)<1.7,Y=(x,z,o)=>Math.max(hgt(x,z),-.2)+o;
  const quad=(k,p,q,a,b,o)=>{const P=(s,t)=>{const x=s.x+s.nx*t,z=s.z+s.nz*t;return[x,Y(x,z,o),z];},A=P(p,a),B=P(p,b),C=P(q,a),D=P(q,b);buf[k].push(...A,...C,...B,...B,...C,...D);};
  ROADS.forEach((R,ri)=>{const S2=R.map(([x,z],i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return{x,z,nx:dz/l,nz:-dx/l};});
    for(let i=0;i<S2.length-1;i++){const p=S2[i],q=S2[i+1],mx=(p.x+q.x)/2,mz=(p.z+q.z)/2;if(onDeck(mx,mz)&&!onDeck(mx,mz).ring)continue;
      const hs=[-1,0,1].map(s=>hgt(mx+p.nx*s*1.5,mz+p.nz*s*1.5));if(Math.min(...hs)<LAND-.7||Math.max(...hs)-Math.min(...hs)>.8||Math.abs(hgt(p.x,p.z)-hgt(q.x,q.z))>.8)continue;
      for(let k=0;k<4;k++)quad('a',p,q,-ROAD_HW+k*ROAD_HW/2,-ROAD_HW+(k+1)*ROAD_HW/2,.03);
      for(const s of[-1,1]){const ex=mx+p.nx*s*1.45,ez=mz+p.nz*s*1.45;if(roadD0(ex,ez,ri)>.12&&(!CUR.home||Math.hypot(ex,ez)>5)&&!onRail(ex,ez)){quad('w',p,q,s*1.42-.05,s*1.42+.05,.045);quad('k',p,q,s*1.66-.1,s*1.66+.1,.05);}}
      if(i%3!==2&&roadD0(mx,mz,ri)>.1&&!onRail(mx,mz))quad('y',p,q,-.06,.06,.045);}
    // 길이 끝나는 곳은 둥글게 막아요
  });
  // 횡단보도: 광장 앞 네 방향
  if(CUR.home)for(const [x,z,ry] of[[0,7,0],[6.6,2.25,Math.PI/2],[-6.6,1.45,Math.PI/2],[0,27.2,0]])for(let i=-3;i<=3;i++){const c=Math.cos(ry),s=Math.sin(ry),p={x:x+c*i*.44-s*.55,z:z-s*i*.44-c*.55,nx:c,nz:-s},q={x:x+c*i*.44+s*.55,z:z-s*i*.44+c*.55,nx:c,nz:-s};quad('w',p,q,-.13,.13,.05);}
  for(const k in buf){if(!buf[k].length)continue;const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(buf[k],3));ge.computeVertexNormals();
    const n=ge.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));
    const me=new THREE.Mesh(ge,m[k]);m[k].side=THREE.DoubleSide;me.receiveShadow=true;g.add(me);}
  RD.mesh=wadd(g);}

/* ---------- 자동차 ---------- */
const CAR_OUT={kind:'caroff',x:0,z:0,alive:true};if(typeof SOLID!=='undefined')SOLID.car=1;
function makeCarOpen(col=0xe8604a){
  const g=new THREE.Group(),B=lam(col),D=lam(0x2a2c32),W=lam(0xf6f2e8),C=lam(0xc8d0d6),add=(ge,m,x,y,z,par=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o;};
  const body=new THREE.Shape();body.moveTo(-1.32,.3);body.lineTo(-1.38,.62);body.quadraticCurveTo(-1.36,.86,-1.1,.88);body.lineTo(-.72,.9);body.lineTo(-.66,.62);body.lineTo(.4,.62);body.lineTo(.5,.92);body.quadraticCurveTo(1.05,.9,1.28,.72);body.quadraticCurveTo(1.42,.6,1.38,.3);body.closePath();
  const bg=new THREE.ExtrudeGeometry(body,{depth:1.2,bevelEnabled:true,bevelThickness:.12,bevelSize:.08,bevelSegments:3,curveSegments:8});bg.translate(0,0,-.6);bg.rotateY(-Math.PI/2);add(bg,B,0,0,0);
  for(const s of[-1,1]){add(new THREE.BoxGeometry(.12,.34,1.16),B,s*.66,.74,-.13);add(new THREE.BoxGeometry(.05,.07,2.3),C,s*.735,.46,0);}
  add(new THREE.BoxGeometry(1.1,.12,.62),lam(0xe8c898),0,.6,-.26);const back=add(new THREE.BoxGeometry(1.1,.5,.16),lam(0xe8c898),0,.86,-.62);back.rotation.x=-.16;
  const ws=add(new THREE.BoxGeometry(1.16,.46,.04),lam(0xbfe6f4,{transparent:true,opacity:.42,depthWrite:false}),0,1.14,.52);ws.rotation.x=-.32;add(new THREE.BoxGeometry(1.24,.05,.07),C,0,1.36,.45);for(const s of[-1,1]){const p=add(new THREE.BoxGeometry(.05,.5,.06),C,s*.6,1.13,.52);p.rotation.x=-.32;}
  add(new THREE.BoxGeometry(1.5,.16,.14),C,0,.36,1.42);add(new THREE.BoxGeometry(1.5,.16,.14),C,0,.36,-1.42);add(new THREE.BoxGeometry(.6,.16,.05),D,0,.58,1.44);
  g.userData.lights=[];for(const s of[-1,1]){const h=add(new THREE.SphereGeometry(.15,14,10),glowMat(0xfff6d8,0xffe9a0),s*.5,.68,1.33);h.scale.z=.55;add(new THREE.TorusGeometry(.15,.025,8,18),C,s*.5,.68,1.37);add(new THREE.BoxGeometry(.2,.12,.05),lam(0xd82a2a,{emissive:0x4a0808}),s*.5,.66,-1.46);}
  const st=new THREE.Group();st.position.set(0,.98,.3);st.rotation.x=-.5;g.add(st);add(new THREE.TorusGeometry(.17,.028,8,20),D,0,0,0,st);add(new THREE.BoxGeometry(.3,.03,.03),D,0,0,0,st);g.userData.steer=st;
  g.userData.wheels=[];for(const [x,z] of[[-.68,.86],[.68,.86],[-.68,-.86],[.68,-.86]]){const p=new THREE.Group();p.position.set(x,.32,z);g.add(p);const w=new THREE.Group();p.add(w);const t=add(new THREE.CylinderGeometry(.32,.32,.24,20),D,0,0,0,w);t.rotation.z=Math.PI/2;const r=add(new THREE.CylinderGeometry(.18,.18,.26,14),W,0,0,0,w);r.rotation.z=Math.PI/2;for(let i=0;i<3;i++){const k=add(new THREE.BoxGeometry(.27,.045,.3),C,0,0,0,w);k.rotation.x=i*Math.PI/3;}
    const f=add(new THREE.TorusGeometry(.38,.07,8,16,Math.PI),B,x*1.03,.34,z);f.rotation.y=Math.PI/2;p.userData.w=w;p.userData.front=z>0;g.userData.wheels.push(p);}
  return shadowAll(g);}
function carOK(c){return c&&isFinite(c.x)&&isFinite(c.z)&&walkable(c.x,c.z)&&!onPier(c.x,c.z)&&(!!onDeck(c.x,c.z)||hgt(c.x,c.z)>LAND-.8);}
function addCar(){
  const pad=wadd(new THREE.Mesh(new THREE.PlaneGeometry(4,2.6).rotateX(-Math.PI/2),lam(0x7a7d84,{polygonOffset:true,polygonOffsetFactor:-1})));pad.position.set(CAR_PARK.x,LAND+.03,CAR_PARK.z);pad.receiveShadow=true;
  for(const [x,z,w,d] of[[0,-1.25,4,.09],[0,1.25,4,.09],[-1.95,0,.09,2.6]]){const l=wadd(new THREE.Mesh(new THREE.BoxGeometry(w,.02,d),lam(0xf2efe4)));l.position.set(CAR_PARK.x+x,LAND+.045,CAR_PARK.z+z);}
  const sg=makeSign('P 자동차 가게',1.5,.4,'#ffffff','#2a5ab0');sg.position.set(CAR_PARK.x-1.5,LAND+1.1,CAR_PARK.z-1.6);wadd(curveAll(sg));const po=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.1,6),IS.M.dark));po.position.set(CAR_PARK.x-1.5,LAND+.5,CAR_PARK.z-1.65);
}
// 차는 한 대뿐이라, 지금 차가 있는 섬에서만 보여요
function spawnCar(){if(RG.pre||carIsl()!==CUR.id&&S.car)return;if(!IS.drive&&!RG.keep&&!carOK(S.car))S.car=Object.assign(parkSpot(),{isl:CUR.id});
  IS.car=wadd(curveAll(makeCar(garage().sel,garage().own[garage().sel])));IS.car.userData.noTwin=true;IS.carObj={kind:'car',x:S.car.x,z:S.car.z,y:LAND,col:1.05,alive:true};IS.objs.push(IS.carObj);IS.carSpd=0;poseCar(1);}
function poseCar(k){const c=S.car,g=IS.car,fx=Math.sin(c.ry),fz=Math.cos(c.ry),gh=(x,z)=>{const d=onDeck(x,z);return d?deckY(d,x,z):Math.max(hgt(x,z),-.1)+xLift(x,z);};
  const a=gh(c.x+fx*.86,c.z+fz*.86),b=gh(c.x-fx*.86,c.z-fz*.86),l=gh(c.x+fz*.68,c.z-fx*.68),r=gh(c.x-fz*.68,c.z+fx*.68),lim=v=>clamp(v,-.7,.7);
  g.rotation.order='YXZ';g.position.set(c.x,lerp(g.position.y,Math.max((a+b)/2,(l+r)/2)+.02,k),c.z);g.rotation.y=c.ry;g.rotation.x=lerp(g.rotation.x,-lim(Math.atan2(a-b,1.72)),k);g.rotation.z=lerp(g.rotation.z,lim(Math.atan2(l-r,1.36)),k);
  IS.carObj.x=c.x;IS.carObj.z=c.z;IS.carObj.y=g.position.y;}
function carIn(){if(IS.drive||!IS.car)return;setSit(false);IS.keys.clear();IS.sit=true;IS.drive=true;IS.carSpd=0;showTool(null);IS.pl.g.rotation.order='YXZ';if(IS.sitCarTip!==1){IS.sitCarTip=1;toast('부릉! WASD(조이스틱)로 운전하고, Shift로 더 빨리 달려요. 도로 위에서 더 빨라요. E로 내려요.');}sfx('pop');engine(true);
  if(IS.follower)toast(`${IS.follower.def.name}는 여기서 기다려요.`);}
function carOut(){if(!IS.drive)return;const c=S.car,P=IS.pl.g.position;
  let best=null;for(const r of[1.75,2.2,2.8])for(const a of[Math.PI/2,-Math.PI/2,Math.PI,2.3,-2.3,.8,-.8,0]){const x=c.x+Math.sin(c.ry+a)*r,z=c.z+Math.cos(c.ry+a)*r;if(best||!walkable(x,z)||Math.abs(hgt(x,z)-hgt(c.x,c.z))>1.8||IS.objs.some(o=>o.alive&&o!==IS.carObj&&(o.col&&Math.hypot(o.x-x,o.z-z)<o.col+.42||o.box&&Math.hypot(o.x-x,o.z-z)<3)))continue;best={x,z};}
  leaveRides();if(!best)best={x:c.x+Math.cos(c.ry)*1.7,z:c.z-Math.sin(c.ry)*1.7};P.x=best.x;P.z=best.z;P.y=Math.max(hgt(P.x,P.z),0);if(IS.follower&&Math.hypot(IS.follower.x-P.x,IS.follower.z-P.z)>14){IS.follower.x=P.x+.8;IS.follower.z=P.z+.8;}
  sfx('pop');save();}
/* 차 · 케이블카에서 내린 상태로 되돌려요 */
function leaveRides(){if(!IS.drive&&!IS.cable&&!IS.rail)return;IS.drive=false;IS.cable=null;IS.rail=false;IS.sit=false;IS.carSpd=0;engine(false);IS.pl.g.scale.setScalar(1);const R=IS.pl.g.rotation;R.x=0;R.z=0;restTool();if(IS.cab)poseCabs(IS.cab.u<.5?0:1);}
const ENG={o:null};
function engine(on){try{if(!on||!S.sound){if(ENG.o){ENG.g.gain.linearRampToValueAtTime(0,AC.currentTime+.2);ENG.o.stop(AC.currentTime+.25);ENG.o=null;}return;}
    if(!AC)return;if(!ENG.o){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=42;f.type='lowpass';f.frequency.value=220;g.gain.value=0;o.connect(f).connect(g).connect(AC.destination);o.start();ENG.o=o;ENG.g=g;ENG.f=f;}
    const e=carSpec().eng,v=Math.abs(IS.carSpd||0),t=AC.currentTime;ENG.o.frequency.setTargetAtTime((40+v*4.5)*e,t,.1);ENG.f.frequency.setTargetAtTime(200+v*26,t,.1);ENG.g.gain.setTargetAtTime(.022+v*.0016,t,.1);}catch(e){}}
function updDrive(dt,mi){const c=S.car,P=IS.pl.g.position,R=.95,K=carSpec();let target=0,turn=0;
  const road=roadD(c.x,c.z)<.3||Math.hypot(c.x,c.z)<5.2||!!onDeck(c.x,c.z),sand=!road&&hgt(c.x,c.z)<LAND-.05;
  if(mi&&mi.mag>.08){const y=IS.yaw,mx=(-Math.sin(y)*mi.fz+Math.cos(y)*mi.fx),mz=(-Math.cos(y)*mi.fz-Math.sin(y)*mi.fx);let want=Math.atan2(mx,mz);
    const rd=ringDeck(c.x,c.z,RW_HW+.4);if(rd){const tg=rd.t+Math.PI/2,k=Math.cos(want-tg);if(Math.abs(k)>.3){const sg=k>0?1:-1;want=(sg>0?tg:tg+Math.PI)+clamp(rd.off*sg,-1.2,1.2)*.45;if(!IS.dragging){let e=want+Math.PI-IS.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));IS.yaw+=e*Math.min(1,dt*1.6);}}}// 둥근 다리에서는 길을 따라 핸들을 살짝 도와줘요
    let d=want-c.ry;d=Math.atan2(Math.sin(d),Math.cos(d));
    turn=clamp(d,-1,1);c.ry+=clamp(d,-3*dt,3*dt);target=(road?mi.run?K.run:K.road:sand?K.sand:mi.run?K.offRun:K.off)*mi.mag*Math.max(.22,Math.cos(d));}
  IS.carSpd=lerp(IS.carSpd,target,Math.min(1,dt*(target>IS.carSpd?K.acc:3.2)));
  gateBrake(c);const N=Math.max(1,Math.ceil(IS.carSpd*dt/.3));for(let k=0;k<N;k++){const s=IS.carSpd*dt/N;if(s<.0005)break;const fx=Math.sin(c.ry),fz=Math.cos(c.ry);let nx=c.x+fx*s,nz=c.z+fz*s;
    for(const o of IS.objs){if(!o.alive||o===IS.carObj)continue;if(o.box){const b=o.box,cc=Math.cos(b.ry),sn=Math.sin(b.ry),wx=nx-o.x,wz=nz-o.z;let lx=wx*cc-wz*sn,lz=wx*sn+wz*cc;const hw=b.hw+R,hd=b.hd+R;
        if(Math.abs(lx)<hw&&Math.abs(lz)<hd){if(hw-Math.abs(lx)<hd-Math.abs(lz))lx=Math.sign(lx||1)*hw;else lz=Math.sign(lz||1)*hd;nx=o.x+lx*cc+lz*sn;nz=o.z-lx*sn+lz*cc;}}
      else if(o.col){if(o.kind==='bench'&&!S.bench)continue;const dx=nx-o.x,dz=nz-o.z,d=Math.hypot(dx,dz),rr=o.col+R;if(d<rr&&d>0){nx=o.x+dx/d*rr;nz=o.z+dz/d*rr;}}}
    const deck=onDeck(c.x,c.z);if(deck&&deck.ring){const q=ringPol(nx,nz),r=clamp(q.r,RW-1.25,RW+1.25);if(r!==q.r){const w=ringXZ(q.t,r);nx=w.x;nz=w.z;}}else if(deck){const w=(deck.w||.75)-.45;if(deck.rot)nz=clamp(nz,deck.z-w,deck.z+w);else nx=clamp(nx,deck.x-w,deck.x+w);}
    const ok=(x,z)=>{const ax=x+fx*.9,az=z+fz*.9;return!onPier(ax,az)&&walkable(x,z)&&walkable(ax,az)&&hgt(ax,az)>-.05-(onDeck(ax,az)?9:0)&&(stepOK(c.x,c.z,x,z)||!!onDeck(x,z));};
    if(!ok(nx,nz)){if(ok(nx,c.z))nz=c.z;else if(ok(c.x,nz))nx=c.x;else{if(IS.carSpd>5){shakeCam(.1);sfx('hit');}IS.carSpd=0;break;}}
    const mv=Math.hypot(nx-c.x,nz-c.z);if(mv<s*.25)IS.carSpd*=.8;c.x=nx;c.z=nz;}
  for(const n of IS.npcs){const dx=n.x-c.x,dz=n.z-c.z,d=Math.hypot(dx,dz)||1;if(d<2.2&&walkable(n.x+dx/d*.3,n.z+dz/d*.3)&&!onBridge(n.x,n.z)){n.x+=dx/d*4*dt;n.z+=dz/d*4*dt;n.tx=n.x;n.tz=n.z;}}// 주민들은 알아서 비켜 줘요
  poseCar(Math.min(1,dt*12));const g=IS.car,sp=IS.carSpd;IS.carRoll=(IS.carRoll||0)+sp*dt/(g.userData.r||.32);IS.carTurn=lerp(IS.carTurn||0,turn*.45,Math.min(1,dt*8));
  for(const w of g.userData.wheels){w.userData.w.rotation.x=IS.carRoll;if(w.userData.front)w.rotation.y=IS.carTurn;}g.userData.steer.rotation.z=-IS.carTurn*1.6;
  if(!road&&sp>4&&Math.random()<dt*12)splash3(c.x-Math.sin(c.ry)*1.3+rand(-.4,.4),c.z-Math.cos(c.ry)*1.3+rand(-.4,.4),1,false,.35,Math.max(hgt(c.x,c.z),0)+.1);
  // 운전석에 앉아요
  const se=(IS._seat||(IS._seat=new THREE.Vector3())).set(0,K.seat,-.3);IS.pl.g.scale.setScalar(K.s);se.applyEuler(g.rotation).add(g.position);P.copy(se);IS.pl.g.rotation.set(g.rotation.x,c.ry,g.rotation.z,'YXZ');
  CAR_OUT.x=c.x;CAR_OUT.z=c.z;CAR_OUT.y=P.y;IS.walk=0;engine(true);}

/* ---------- 케이블카 ---------- */
function cablePt(u){const x=lerp(CABLE_L.x,CABLE_T.x,u),z=lerp(CABLE_L.z,CABLE_T.z,u),C=IS.cab;return{x,z,y:lerp(C.y0,C.y1,u)+C.bump*Math.sin(Math.PI*Math.pow(u,1.25))};}
function makeCabin(col){const g=new THREE.Group(),A=lam(col),D=lam(0x2e3238),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;},gl=lam(0xbfe6f4,{transparent:true,opacity:.22,depthWrite:false});
  add(new THREE.BoxGeometry(1.9,.12,1.9),D,0,0,0);add(new THREE.BoxGeometry(2,.16,2),A,0,2.42,0);const top=add(new THREE.CylinderGeometry(.75,1.3,.26,4),A,0,2.62,0);top.rotation.y=Math.PI/4;
  for(const sx of[-1,1])for(const sz of[-1,1])add(new THREE.BoxGeometry(.1,2.4,.1),A,sx*.9,1.2,sz*.9);
  for(const s of[-1,1]){add(new THREE.BoxGeometry(.06,.62,1.76),A,s*.92,.36,0);add(new THREE.BoxGeometry(1.76,.62,.06),A,0,.36,s*.92);add(new THREE.BoxGeometry(.03,1.7,1.7),gl,s*.92,1.5,0);add(new THREE.BoxGeometry(1.7,1.7,.03),gl,0,1.5,s*.92);add(new THREE.BoxGeometry(.075,.1,1.8),lam(0xffffff),s*.925,.7,0);add(new THREE.BoxGeometry(1.8,.1,.075),lam(0xffffff),0,.7,s*.925);}
  add(new THREE.BoxGeometry(.1,1.1,.14),D,0,3.2,0);add(new THREE.BoxGeometry(.2,.16,.9),D,0,3.72,0);for(const s of[-1,1]){const w=add(new THREE.CylinderGeometry(.12,.12,.1,12),lam(0x8a9096),0,3.82,s*.32);w.rotation.z=Math.PI/2;}
  shadowAll(g);g.traverse(o=>{if(o.material===gl)o.castShadow=false;});return g;}
function poseCabs(u){const C=IS.cab,nx=CABLE_U.z,nz=-CABLE_U.x,t=IS.t||0;C.u=u;[u,1-u].forEach((v,i)=>{const p=cablePt(v),s=i?-1.35:1.35,g=C.g[i];g.position.set(p.x+nx*s,p.y,p.z+nz*s);g.rotation.y=Math.atan2(CABLE_U.x,CABLE_U.z);g.rotation.z=Math.sin(t*1.4+i)*.018*Math.sin(Math.PI*v);});}
function addCable(){
  const C=IS.cab={u:0,g:[]};C.y0=hgt(CABLE_L.x,CABLE_L.z)+.3;C.y1=hgt(CABLE_T.x,CABLE_T.z)+.3;C.bump=0;
  // 산비탈에 닿지 않도록 줄 높이를 맞춰요
  for(let k=0;k<80;k++){let low=false;for(let i=1;i<40&&!low;i++){const u=i/40,p=cablePt(u),need=Math.min(1.1,9*Math.min(u,1-u));for(const s of[-1.9,0,1.9])if(p.y-hgt(p.x+CABLE_U.z*s,p.z-CABLE_U.x*s)<need)low=true;}if(!low)break;C.bump+=.15;}
  const W=lam(0x8a5a34),G=lam(0x5a6068),ry=Math.atan2(CABLE_U.x,CABLE_U.z),nx=CABLE_U.z,nz=-CABLE_U.x;
  for(const [q,top] of[[CABLE_L,false],[CABLE_T,true]]){const g=wadd(new THREE.Group()),y=hgt(q.x,q.z);g.position.set(q.x,y,q.z);g.rotation.y=ry;const o=top?1:-1,add=(ge,m,x,yy,z)=>{const k=new THREE.Mesh(ge,m);k.position.set(x,yy,z);g.add(k);return k;};
    add(new THREE.BoxGeometry(5.6,.14,4.4),lam(0xc09a68),0,.07,o*.7);for(let i=0;i<7;i++)add(new THREE.BoxGeometry(5.62,.02,.04),W,0,.15,o*.7-1.9+i*.63);
    for(const sx of[-2.65,2.65])for(const sz of[-1.1,2.6]){add(new THREE.CylinderGeometry(.1,.12,4.7,8),W,sx,2.35,o*sz);IS.objs.push({kind:'deco',x:q.x+nx*sx+CABLE_U.x*o*sz,z:q.z+nz*sx+CABLE_U.z*o*sz,col:.2,alive:true});}
    const rf=add(new THREE.CylinderGeometry(.05,3.9,1.5,4),lam(0xd8503a),0,5.4,o*.75);rf.rotation.y=Math.PI/4;rf.scale.z=.8;add(new THREE.BoxGeometry(5.7,.2,4.2),W,0,4.68,o*.75);
    const wh=add(new THREE.TorusGeometry(1.35,.09,8,28),G,0,4.12,o*1.2);wh.rotation.x=Math.PI/2;C.w=C.w||[];C.w.push(wh);for(let i=0;i<2;i++){const sp=new THREE.Mesh(new THREE.BoxGeometry(2.7,.08,.08),G);sp.rotation.z=i*Math.PI/2;wh.add(sp);}
    const sg=makeSign(top?'🚡 산꼭대기역':'🚡 케이블카 타는 곳',3.4,.6,'#ffffff','#c0402a');sg.position.set(0,3.95,o*2.95);sg.rotation.y=o>0?0:Math.PI;g.add(sg);if(top){const s2=sg.clone();s2.position.z=-1.35;s2.rotation.y=Math.PI;g.add(s2);}
    curveAll(g);shadowAll(g,true);IS.objs.push({kind:'cable',top,x:q.x+CABLE_U.x*o*1.7,z:q.z+CABLE_U.z*o*1.7,y,alive:true});}
  // 줄 두 가닥과 가운데 기둥
  for(const s of[-1.35,1.35]){const pts=[];for(let i=0;i<=30;i++){const p=cablePt(i/30);pts.push(new THREE.Vector3(p.x+nx*s,p.y+3.92,p.z+nz*s));}wadd(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.035,5),G));}
  {const p=cablePt(.5),gy=hgt(p.x,p.z),h=p.y+3.9-gy;const po=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.14,.3,h,10),G));po.position.set(p.x,gy+h/2,p.z);const ar=wadd(new THREE.Mesh(new THREE.BoxGeometry(3.2,.18,.3),G));ar.position.set(p.x,gy+h,p.z);ar.rotation.y=ry;shadowAll(po);IS.objs.push({kind:'deco',x:p.x,z:p.z,col:.35,alive:true});}
  C.g=[wadd(curveAll(makeCabin(0xe8604a))),wadd(curveAll(makeCabin(0x3a8ad0)))];poseCabs(0);}
function cableGo(o){if(IS.cable||!IS.cab)return;setSit(false);IS.keys.clear();showTool(null);const C=IS.cab,from=o.top?1:0,i=Math.abs(C.u-from)<.5?0:1;// 이 역에 와 있는 칸
  IS.cable={from,i,t:0,u0:C.u<.5?0:1};sfx('pop');toast(o.top?'🚡 마을로 내려가요. 화면을 돌려 경치를 구경해요!':'🚡 산꼭대기로 출발! 화면을 돌려 경치를 구경해요.');}
const CABLE_SEC=15;
function updCable(dt){const K=IS.cable,C=IS.cab,P=IS.pl.g.position;K.t+=dt;const q=clamp((K.t-.8)/CABLE_SEC,0,1),e=q*q*(3-2*q)*.7+q*.3;poseCabs(K.u0?1-e:e);
  const g=C.g[K.i];P.set(g.position.x,g.position.y+.07,g.position.z);IS.walk=0;for(const w of C.w)w.rotation.z+=dt*(q>0&&q<1?2.2:0);
  if(K.t<.1)IS.pl.g.rotation.y=Math.atan2(CABLE_U.x,CABLE_U.z)+(K.from?Math.PI:0);
  if(K.t>CABLE_SEC+1.2){const top=!K.from,o=top?1:-1,s=top?CABLE_T:CABLE_L;leaveRides();P.set(s.x+CABLE_U.x*o*2.1,0,s.z+CABLE_U.z*o*2.1);P.y=hgt(P.x,P.z);IS.pl.g.rotation.y=Math.atan2(CABLE_U.x*o,CABLE_U.z*o);sfx('pop');
    toast(top?'🏔 산꼭대기에 도착했어요! 오솔길로 걸어 내려갈 수도 있어요.':'🚡 마을에 도착했어요.');}}

/* ---------- 산꼭대기 장식 · 길가 이정표 ---------- */
function addSummit(){const m=CUR.mt,nx=CABLE_U.z,nz=-CABLE_U.x,x=m.x+nx*2.6+CABLE_U.x*1.6,z=m.z+nz*2.6+CABLE_U.z*1.6,y=hgt(x,z),g=wadd(new THREE.Group());g.position.set(x,y,z);
  for(let i=0;i<9;i++){const a=i*2.4,r=.2+(i%3)*.22,s=new THREE.Mesh(new THREE.DodecahedronGeometry(.3-i*.012,0),IS.M.rock);s.position.set(Math.cos(a)*r,.15+i*.05,Math.sin(a)*r);s.rotation.set(i,i*2,0);g.add(s);}
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,3.2,8),IS.M.white);p.position.y=1.7;g.add(p);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.8,8,1),lam(0xe8483a,{side:THREE.DoubleSide}));f.position.set(.7,2.8,0);g.add(f);IS.mtFlag=f;
  shadowAll(g);IS.objs.push({kind:'deco',x,z,col:.6,alive:true});
  const s=wadd(makeSign('🏔 우리 섬 꼭대기',2.2,.46,'#fff8ea','#4a5a6a'));curveAll(s);const sx=m.x-nx*2.4+CABLE_U.x*1.8,sz=m.z-nz*2.4+CABLE_U.z*1.8;s.position.set(sx,hgt(sx,sz)+1,sz);const sp=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,1,6),IS.M.wood2));sp.position.set(sx,hgt(sx,sz)+.5,sz-.06);
  for(const [px,pz,L] of[[16.6,5.4,['↑ 산 · 케이블카','→ 수족관']],[2.8,33.4,['🌉 찻길 다리 ↓','🚉 기차역 ←']],[17.3,-17.2,['🥾 등산로 입구']]]){const q=wadd(new THREE.Group());q.position.set(px,hgt(px,pz),pz);const po=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,1.9,6),IS.M.wood2);po.position.y=.95;q.add(po);L.forEach((t,i)=>{const b=makeSign(t,1.8,.36,'#ffffff','#2a7a4a');b.position.set(0,1.75-i*.42,.08);q.add(b);});curveAll(q);shadowAll(q);IS.objs.push({kind:'deco',x:px,z:pz,col:.2,alive:true});}}
function shiftLamps(){for(const o of IS.objs){if(!o.lamp)continue;const x0=o.x,z0=o.z;if(roadD(x0,z0)>=.45)continue;let b=null;for(let r=.4;r<5&&!b;r+=.3)for(let k=0;k<16;k++){const a=k/16*6.283,x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;if(roadD(x,z)<.5||roadD(x,z)>1.4&&r<2||IS.objs.some(q=>q!==o&&q.col&&Math.hypot(q.x-x,q.z-z)<q.col+.5))continue;b={x,z};break;}
    if(b){o.x=b.x;o.z=b.z;o.lamp.position.x=b.x;o.lamp.position.z=b.z;}}}

{const _b=buildWorld;buildWorld=function(id){if(!RG.keep&&(IS.drive||IS.cable||IS.rail))leaveRides();if(RG.keep)engine(false);IS.car=IS.cab=IS.carObj=IS.mtFlag=null;const r=_b.apply(this,arguments);
   if(CUR.home&&CUR.mt)try{shiftLamps();buildRoads();addCable();addSummit();addCar();}catch(e){console.warn('drive',e);}else try{buildRoads();}catch(e){console.warn('drive',e);}
   try{spawnCar();}catch(e){console.warn('car',e);}return r;};
 const _r=refreshTerrain;refreshTerrain=function(cx,cz,R){_r.apply(this,arguments);if(RD.mesh&&RD.mesh.parent&&R<60&&roadD0(cx,cz)<R+2)buildRoads();};}
function driveAfter(){if(!IS.pl)return;const dt=IS.dtNow||0;if(IS.mode!=='interior'&&IS.ready)updRing(dt);else if(RG.grp)moveTrain(dt);
   if(IS.drive){IS.pl.armL.rotation.x=IS.pl.armR.rotation.x=-1.25;IS.pl.armL.rotation.z=.22;IS.pl.armR.rotation.z=-.22;}
   if(IS.mtFlag&&IS.mode!=='interior'){const a=IS.mtFlag.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)+.65;a.setZ(i,Math.sin(x*4-IS.t*5)*.1*x);}a.needsUpdate=true;}}
