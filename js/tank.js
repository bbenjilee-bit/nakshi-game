'use strict';
/* ================= 장난감 탱크 · 무너진 집 · 함께 사는 친구들(아파트) =================
   S.lodge={친구 id: 이사 온 차례}. 집이 무너진 친구는 우리 집에서 살아요. 3명부터는 우리 집이 아파트로 바뀌어요. */
const APT_MIN=3;
function lodge(){if(!S.lodge||typeof S.lodge!=='object'||Array.isArray(S.lodge))S.lodge={};return S.lodge;}
const lodging=id=>!!RES_HOUSES[id]&&!!lodge()[id];
const lodgers=()=>Object.keys(lodge()).filter(id=>RES_HOUSES[id]).sort((a,b)=>S.lodge[a]-S.lodge[b]);
const aptOn=()=>lodgers().length>=APT_MIN,aptFloors=()=>1+Math.ceil(lodgers().length/2);
/* 친구가 지금 사는 곳 */
function resPlace(id){if(!lodging(id))return RES_HOUSES[id];const hs=1+S.house.lv*.18,k=lodgers().indexOf(id);return{x:HOUSE_POS.x,z:HOUSE_POS.z,ry:0,lodge:true,door:{x:HOUSE_POS.x+((k%3)-1)*.7,z:HOUSE_POS.z+1.55*hs+1.5}};}
/* 함께 사는 친구는 낮에도 가끔 집에서 쉬어요. 막 이사 오면 먼저 집으로 걸어와요 */
function lodgeRest(n,dt){if(!lodging(n.id))return false;if(n.mv>0){n.mv-=dt;return true;}return(Math.floor(S.clock/90)+lodgers().indexOf(n.id))%3===0;}

/* ---------- 탱크 모양 ---------- */
function makeTank(col){
  const g=new THREE.Group(),B=lam(col),D=lam(0x2e3238),C=lam(0xb8bec4),Y=lam(0xf4c630),c2=lam(new THREE.Color(col).lerp(new THREE.Color(0xffffff),.35).getHex()),add=(ge,m,x=0,y=0,z=0,par=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o;};
  const prof=(pts,w,m,x=0)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?p.length===4?s.quadraticCurveTo(...p):s.lineTo(...p):s.moveTo(...p));s.closePath();const q=new THREE.ExtrudeGeometry(s,{depth:w-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:3,curveSegments:10});q.translate(0,0,-w/2+.06);q.rotateY(-Math.PI/2);return add(q,m,x);};
  prof([[-1.3,.42],[-1.36,.82],[-1.2,.94],[.9,.94],[1.36,.72],[1.2,.36]],1.16,B);
  g.userData.rollers=[];
  for(const s of[-1,1]){const x=s*.74;prof([[-1.05,.03],[-1.48,.03,-1.48,.38],[-1.48,.72,-1.05,.72],[1.05,.72],[1.48,.72,1.48,.38],[1.48,.03,1.05,.03]],.4,D,x);
    for(let i=0;i<5;i++){const z=-1.02+i*.51,w=new THREE.Group();w.position.set(x+s*.23,.32,z);g.add(w);const t=add(new THREE.CylinderGeometry(.22,.22,.08,18),c2,0,0,0,w);t.rotation.z=Math.PI/2;const h=add(new THREE.CylinderGeometry(.07,.07,.12,10),Y,0,0,0,w);h.rotation.z=Math.PI/2;for(let k=0;k<2;k++){const b=add(new THREE.BoxGeometry(.1,.36,.05),B,0,0,0,w);b.rotation.x=k*Math.PI/2;}g.userData.rollers.push(w);}
    for(let i=0;i<9;i++)add(new THREE.BoxGeometry(.44,.05,.12),C,x,.79,-1.05+i*.26);// 궤도 마디
    const hl=add(new THREE.SphereGeometry(.12,14,10),glowMat(0xfff6d8,0xffe9a0),s*.36,.72,1.36);hl.scale.z=.6;add(new THREE.TorusGeometry(.12,.02,8,18),C,s*.36,.72,1.4);}
  // 웃는 얼굴
  {const m=add(new THREE.TorusGeometry(.15,.025,8,16,Math.PI),D,0,.6,1.36);m.rotation.z=Math.PI;m.rotation.x=0;}
  // 돌아가는 포탑
  const T=new THREE.Group();T.position.set(0,.98,-.2);g.add(T);const tb=add(new THREE.CylinderGeometry(.52,.66,.42,24),c2,0,.2,0,T);tb.scale.z=1.12;add(new THREE.TorusGeometry(.5,.06,8,28),B,0,.41,0,T).rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(.4,.4,.02,20),D,0,.42,0,T);
  const br=new THREE.Group();br.position.set(0,.24,.6);T.add(br);const b1=add(new THREE.CylinderGeometry(.13,.16,1.15,16),B,0,0,.5,br);b1.rotation.x=Math.PI/2;const b2=add(new THREE.CylinderGeometry(.19,.19,.26,16),Y,0,0,1.1,br);b2.rotation.x=Math.PI/2;const b3=add(new THREE.CylinderGeometry(.12,.12,.02,14),D,0,0,1.235,br);b3.rotation.x=Math.PI/2;
  const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.283+Math.PI/2,r=i%2?.07:.16;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}for(const s of[-1,1]){const q=add(new THREE.ExtrudeGeometry(st,{depth:.02,bevelEnabled:false}),Y,s*.6,.2,0,T);q.rotation.y=s*Math.PI/2;q.rotation.x=0;}
  const po=add(new THREE.CylinderGeometry(.015,.02,1.1,6),C,-.42,.9,-.42,T);const fl=add(new THREE.PlaneGeometry(.42,.26,4,1),lam(0xf25a4a,{side:THREE.DoubleSide}),-.2,1.3,-.42,T);
  g.userData.wheels=[];g.userData.r=.22;g.userData.steer=new THREE.Object3D();g.userData.turret=T;g.userData.barrel=br;g.userData.flag=fl;
  return shadowAll(g);}
const inTank=()=>IS.drive&&garage().sel==='tank'&&IS.car&&IS.car.userData.turret;

/* ---------- 대포 ---------- */
const TK={shells:[],bits:[],puffs:[],cd:0,aim:0,hp:{}};
function tkPuff(x,y,z,n,c=0xf4efe6,r=.5){for(let i=0;i<n;i++){const m=new THREE.Mesh(TK.pg||(TK.pg=new THREE.SphereGeometry(1,10,8)),basic(c,{transparent:true,opacity:.85,depthWrite:false}));m.position.set(x+rand(-r,r),y+rand(-r*.4,r*.6),z+rand(-r,r));m.userData={t:0,l:rand(.6,1.2),s:rand(.25,.55)*Math.max(1,r),vx:rand(-1,1)*r*1.6,vy:rand(.6,1.8),vz:rand(-1,1)*r*1.6};IS.sc.add(m);TK.puffs.push(m);}}
function tkBit(x,y,z,c,w,h,d,p=1){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);m.rotation.set(rand(0,3),rand(0,3),rand(0,3));m.castShadow=true;m.userData={t:0,l:rand(1.6,2.6),vx:rand(-3.4,3.4)*p,vy:rand(2.4,6)*p,vz:rand(-3.4,3.4)*p,r:rand(-7,7)};IS.sc.add(m);TK.bits.push(m);}
/* 포탑이 노리는 친구 집: 앞쪽 부채꼴 안에서 가장 가까운 집 */
function tkTarget(){const c=S.car;let b=null,bd=28;if(!CUR.home)return null;for(const id in RES_HOUSES){if(lodging(id)||!IS.resG||!IS.resG[id])continue;const h=RES_HOUSES[id],dx=h.x-c.x,dz=h.z-c.z,d=Math.hypot(dx,dz);let a=Math.atan2(dx,dz)-c.ry;a=Math.atan2(Math.sin(a),Math.cos(a));if(d<bd&&Math.abs(a)<(d<7?2.4:.75)){bd=d;b={id,h,d,a};}}return b;}
function tankFire(){if(!inTank()||TK.cd>0||B||!$('#modal').hidden)return;TK.cd=.75;const g=IS.car,T=tkTarget(),br=g.userData.barrel;br.updateWorldMatrix(true,false);const p=new THREE.Vector3(0,0,1.25).applyMatrix4(br.matrixWorld),a=T?Math.atan2(T.h.x-p.x,T.h.z-p.z):S.car.ry+TK.aim,v=24;
  const dist=T?Math.max(1,Math.hypot(T.h.x-p.x,T.h.z-p.z)):16,t=dist/v,ty=T?T.boss?T.y:1.7+LAND:LAND,vy=clamp((ty-p.y)/t+4.5*t,-6,9);
  const m=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),lam(0x2a2c32));m.position.copy(p);m.castShadow=true;m.userData={vx:Math.sin(a)*v,vy,vz:Math.cos(a)*v,t:0,sm:0};IS.sc.add(m);TK.shells.push(m);
  tkPuff(p.x,p.y,p.z,5,0xffffff,.22);TK.kick=1;shakeCam(.09);tkBoom(.5);}
function tkBoom(k){if(!S.sound||!AC)return;try{const t=AC.currentTime,n=Math.floor(AC.sampleRate*.5),bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=bf;f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(90,t+.4);g.gain.value=.28*k;s.connect(f).connect(g).connect(AC.destination);s.start();
    const o=AC.createOscillator(),h=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.28);h.gain.setValueAtTime(.3*k,t);h.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(h).connect(AC.destination);o.start(t);o.stop(t+.36);}catch(e){}}
function updTank(dt){TK.cd=Math.max(0,TK.cd-dt);TK.kick=Math.max(0,(TK.kick||0)-dt*4);
  const on=inTank()&&IS.mode!=='interior',b=$('#fireBtn');if(b){const hide=!on||!!B||!$('#modal').hidden;if(b.hidden!==hide)b.hidden=hide;}
  if(on){const u=IS.car.userData,T=tkTarget(),w=T?T.a:0;let d=w-TK.aim;d=Math.atan2(Math.sin(d),Math.cos(d));TK.aim+=clamp(d,-3.4*dt,3.4*dt);u.turret.rotation.y=TK.aim;u.barrel.position.z=.6-TK.kick*.28;u.barrel.rotation.x=-.06;for(const r of u.rollers)r.rotation.x=IS.carRoll||0;
    const p=u.flag.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*9-IS.t*8)*.05);p.needsUpdate=true;
    // 천천히 밀고 들어가도 집이 흔들려요
    if(CUR.home&&TK.cd<=0&&Math.abs(IS.carSpd)>2.5)for(const id in RES_HOUSES){if(lodging(id))continue;const h=RES_HOUSES[id],c=S.car,x=c.x+Math.sin(c.ry)*1.2,z=c.z+Math.cos(c.ry)*1.2;if(Math.hypot(h.x-x,h.z-z)<2.35){TK.cd=.75;IS.carSpd=0;shakeCam(.12);tkBoom(.4);hitHouse(id,x,LAND+1,z);break;}}}
  const sc=IS.sc;
  for(let i=TK.shells.length-1;i>=0;i--){const m=TK.shells[i],u=m.userData,P=m.position;u.t+=dt;let done=false;const N=Math.max(1,Math.ceil(dt*24/.4));
    for(let k=0;k<N&&!done;k++){const s=dt/N;u.vy-=9*s;P.x+=u.vx*s;P.y+=u.vy*s;P.z+=u.vz*s;
      if(BO.g&&bossHit(P)){done=true;break;}
      if(CUR.home)for(const id in RES_HOUSES){const h=RES_HOUSES[id];if(!lodging(id)&&Math.hypot(P.x-h.x,P.z-h.z)<1.75&&P.y<LAND+3.6){hitHouse(id,P.x,P.y,P.z);done=true;break;}}
      if(done)break;const o=!u.boss&&P.y<LAND+3.2&&IS.objs.find(o=>o.alive&&!o.res&&o!==IS.carObj&&(o.col>=.5&&Math.hypot(P.x-o.x,P.z-o.z)<o.col*.9&&P.y<(o.y||LAND)+3||o.box&&Math.hypot(P.x-o.x,P.z-o.z)<Math.min(o.box.hw,o.box.hd)));
      if(o){if(o.kind==='tree')o.shake=.7;tkPuff(P.x,P.y,P.z,5,0xf4efe6,.35);tkBoom(.3);done=true;break;}
      const gy=hgt(P.x,P.z);if(P.y<Math.max(gy,0)){if(gy<-.05){splash3(P.x,P.z,16,false,1.2,.1);ripple(P.x,P.z,true);}else{tkPuff(P.x,gy+.2,P.z,5,0xd8c8a8,.4);splash3(P.x,P.z,6,false,.7,gy+.1);}tkBoom(.3);done=true;}}
    if(!done&&(u.sm+=dt)>.045){u.sm=0;tkPuff(P.x,P.y,P.z,1,0xffffff,.05);}
    if(done||u.t>4){sc.remove(m);m.geometry.dispose();TK.shells.splice(i,1);}}
  for(let i=TK.bits.length-1;i>=0;i--){const m=TK.bits[i],u=m.userData,P=m.position;u.t+=dt;u.vy-=12*dt;P.x+=u.vx*dt;P.y+=u.vy*dt;P.z+=u.vz*dt;const gy=Math.max(hgt(P.x,P.z),-.1)+.08;if(P.y<gy){P.y=gy;u.vy=Math.abs(u.vy)*.32;u.vx*=.55;u.vz*=.55;u.r*=.4;}m.rotation.x+=u.r*dt;m.rotation.z+=u.r*.7*dt;const k=clamp((u.l-u.t)/.4,0,1);m.scale.setScalar(Math.max(.01,k));if(u.t>u.l){sc.remove(m);m.geometry.dispose();TK.bits.splice(i,1);}}
  for(let i=TK.puffs.length-1;i>=0;i--){const m=TK.puffs[i],u=m.userData;u.t+=dt;const k=u.t/u.l;m.position.x+=u.vx*dt*(1-k);m.position.y+=u.vy*dt*(1-k*.5);m.position.z+=u.vz*dt*(1-k);m.scale.setScalar(u.s*(.5+k*1.3));m.material.opacity=.85*(1-k);if(k>=1){sc.remove(m);m.material.dispose();TK.puffs.splice(i,1);}}
  if(TK.fall){const f=TK.fall;f.t+=dt;const k=Math.min(1,f.t/.55);if(f.g){f.g.position.y=LAND-k*k*2.6;f.g.rotation.z=k*.22;f.g.rotation.x=k*.1;if(Math.random()<dt*30)tkPuff(f.x,LAND+.4,f.z,2,0xe0d4bc,1.7);}if(k>=1){const q=f;TK.fall=null;houseGone(q);}}}
/* 친구 집에 맞았어요: 세 번 맞으면 와르르 */
function hitHouse(id,x,y,z){if(lodging(id)||TK.fall||!IS.resG||!IS.resG[id])return;const h=RES_HOUSES[id],g=IS.resG[id],nm=RESIDENTS[id].name,n=TK.hp[id]=(TK.hp[id]||0)+1;
  const cs=[0xfff1d6,h.roof,0x9a6a42,0xfff1d6];for(let i=0;i<9;i++)tkBit(x,y,z,cs[i%4],rand(.15,.5),rand(.1,.3),rand(.1,.3),.8);tkPuff(x,y,z,7,0xf0e6d2,.6);tkBoom(.8);shakeCam(.14);
  const N=IS.npcs.find(k=>k.id===id);if(N&&n===1){N.inside=false;N.m.g.visible=true;N.alive=true;N.x=h.door.x+Math.sin(h.ry)*1.2;N.z=h.door.z+Math.cos(h.ry)*1.2;N.tx=N.x;N.tz=N.z;N.wait=2;}
  const roof=g.children.find(o=>o.geometry&&o.geometry.type==='ConeGeometry');
  if(n===1){if(roof){roof.rotation.z=.16;roof.position.x+=.22;}g.rotation.z=.03;toast(`${nm}: 으앗, 깜짝이야! 집이 흔들려!`);}
  else if(n===2){if(roof){roof.rotation.z=.42;roof.position.x+=.5;roof.position.y-=.35;}g.rotation.z=-.07;toast(`${nm}: 지붕이 기울었어! 한 번 더 맞으면 무너지겠어!`);}
  else{delete TK.hp[id];TK.fall={id,g,x:h.x,z:h.z,t:0,isl:CUR.id};for(let i=0;i<20;i++)tkBit(h.x+rand(-1.2,1.2),LAND+rand(.4,2.8),h.z+rand(-1.2,1.2),cs[i%4],rand(.3,.9),rand(.12,.35),rand(.12,.4),1);tkPuff(h.x,LAND+1,h.z,16,0xe8dcc4,1.8);tkBoom(1.2);shakeCam(.3);}}
function houseGone(f){const id=f.id,nm=RESIDENTS[id].name,was=aptOn(),L=lodge();if(L[id])return;L[id]=Math.max(0,...Object.values(L))+1;
  if(CUR.home&&IS.resG&&IS.resG[id]===f.g){wadd(f.g);IS.world.remove(f.g);f.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});delete IS.resG[id];for(let i=IS.objs.length-1;i>=0;i--){const o=IS.objs[i];if(o.res===id||o.kind==='resdoor'&&o.id===id)IS.objs.splice(i,1);}addRubble(id);syncApt();}
  lodgeMove();const n=IS.npcs.find(k=>k.id===id);if(n){n.inside=false;n.m.g.visible=true;n.mv=70;n.wait=0;}
  sfx('win');const c=lodgers().length;save();
  toast(`${nm}: 내 집이 없어졌어… 그럼 너희 집에서 같이 살래! 🏠`);
  setTimeout(()=>toast(aptOn()?was?`🏢 아파트가 더 높아졌어요! 이제 ${aptFloors()}층 · 함께 사는 친구 ${c}명`:`🏢 친구가 ${c}명이나 되어서 우리 집이 ${aptFloors()}층 아파트로 바뀌었어요!`:`🏠 ${nm}${_jong(nm)?'이':''}가 우리 집으로 이사 왔어요! 함께 사는 친구 ${c}명`),2600);}
function lodgeMove(){for(const n of IS.npcs||[])if(RES_HOUSES[n.id]){const h=resPlace(n.id);if(n.home!==h)n.home=h;}}

/* ---------- 무너진 자리 ---------- */
function addRubble(id){const h=RES_HOUSES[id],g=wadd(new THREE.Group()),r=mulberry(id.length*977+id.charCodeAt(0)*31+id.charCodeAt(1)),cs=[lam(0xfff1d6),lam(h.roof),lam(0x9a6a42),lam(0xb9b4a6)];g.position.set(h.x,LAND,h.z);g.rotation.y=h.ry||0;
  const add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;};
  add(new THREE.BoxGeometry(3,.08,2.8),lam(0xc8b896),0,.03,0);for(let i=0;i<20;i++){const a=r()*6.28,d=r()*1.15,o=add(new THREE.BoxGeometry(.3+r()*.8,.12+r()*.2,.16+r()*.3),cs[i%4],Math.cos(a)*d,.14+r()*.42*(1.2-d),Math.sin(a)*d*.9);o.rotation.set(r()*.7-.35,r()*6,r()*.7-.35);}
  const rf=add(new THREE.ConeGeometry(1.1,.8,4),cs[1],-.5,.5,-.3);rf.rotation.set(.5,.6,.5);
  const po=add(new THREE.CylinderGeometry(.05,.05,1.3,6),cs[2],.95,.65,1.3);const sg=makeSign('집 지을 자리',1.3,.36,'#fff8ea','#5a4632');sg.position.set(.95,1.25,1.36);g.add(sg);
  curveAll(g);shadowAll(g,true);IS.objs.push({kind:'deco',rub:id,x:h.x,z:h.z,col:1.25,alive:true},{kind:'rubble',id,x:h.x+Math.sin(h.ry||0)*1.3,z:h.z+Math.cos(h.ry||0)*1.3,y:LAND,alive:true});(IS.rubG=IS.rubG||{})[id]=g;}
const REBUILD_NEED={log:5,stone:5};
function openRubble(o){const nm=RESIDENTS[o.id].name,ok=canPay(REBUILD_NEED);openModal(`<h2>🔨 ${nm}네 집 다시 짓기</h2><p>${nm}${_jong(nm)?'은':'는'} 지금 우리 집에서 함께 살고 있어요. 집을 다시 지어 주면 여기로 돌아와요.</p><p class="hint">필요한 재료: ${needTxt(REBUILD_NEED)}</p><div class="btns"><button class="btn primary" id="rbGo"${ok?'':' disabled'}>${ok?'다시 지어 주기':'재료 부족'}</button><button class="btn" id="mClose">그대로 두기</button></div>`);
  $('#mClose').onclick=closeModal;$('#rbGo').onclick=()=>{if(!canPay(REBUILD_NEED)||!lodging(o.id))return;for(const k in REBUILD_NEED)invRemove(k,REBUILD_NEED[k]);delete S.lodge[o.id];closeModal();sfx('win');save();fade(()=>{rebuildKeep();renderPocket();const r=(IS.npcs||[]).find(k=>k.id===o.id);if(r)hearts(r.x,2.4,r.z,7);toast(`${nm}: 우와, 새집이다! 정말 고마워! 놀러 와!`);},450);};}

/* ---------- 우리 집 → 아파트 ---------- */
function syncApt(){const H=IS.houseMesh;if(!H)return;if(IS.aptG){H.remove(IS.aptG);IS.aptG.traverse(o=>{if(o.geometry)o.geometry.dispose();});IS.aptG=null;}
  const L=lodgers(),on=aptOn();for(const c of H.children)if(c.position.y>2.6&&Math.abs(c.position.x)<1.3&&Math.abs(c.position.z)<1)c.visible=!on;if(!L.length)return;
  const g=IS.aptG=new THREE.Group(),add=(ge,m,x,y,z,par=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o;},box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  if(!on){// 한두 명: 문 옆에 문패만 늘어요
    L.forEach((id,i)=>{const s=makeSign('+ '+RESIDENTS[id].name,.72,.24,'#fff8ea','#5a4632');s.position.set(1.12,.95-i*.28,1.56);g.add(s);});curveAll(g);H.add(shadowAll(g,true));return;}
  const F=aptFloors(),fh=1.95,W=3.7,D=3.2,y0=2.3,cr=lam(0xfff1d6),wh=lam(0xffffff),gr=lam(0x8a9298),wd=lam(0x9a6a42),win=glowMat(0x9fdcf2,0xffc86a);IS.aptMat=win;
  add(box(W+.24,.16,D+.24),wh,0,y0+.02,0);add(box(2.2,.14,1),lam(0xe8705c),0,1.78,1.95);for(const s of[-1,1])add(new THREE.CylinderGeometry(.05,.05,1.75,8),wh,s*.98,.9,2.35);// 현관 지붕
  for(let f=1;f<F;f++){const y=y0+fh*(f-1),ids=[L[(f-1)*2],L[(f-1)*2+1]],c=lam([0xf6d9c4,0xd6e8f0,0xe4efd0,0xf0dcec][f%4-0]);add(box(W,fh,D),c,0,y+fh/2+.08,0);add(box(W+.18,.14,D+.18),wh,0,y+fh+.06,0);
    for(let k=0;k<2;k++){const x=k?.92:-.92,id=ids[k],rc=id?RES_HOUSES[id].roof:0xc8ccd0,m=lam(rc);add(box(.74,.95,.06),win,x,y+1.02,D/2+.02);add(box(.05,.95,.08),wh,x,y+1.02,D/2+.03);add(box(1.5,.1,.62),wh,x,y+.36,D/2+.3);// 발코니
      for(let i=0;i<7;i++)add(box(.05,.4,.05),wh,x-.69+i*.23,y+.6,D/2+.57);add(box(1.48,.07,.08),m,x,y+.82,D/2+.57);for(const s of[-1,1])add(box(.07,.07,.56),m,x+s*.72,y+.82,D/2+.3);
      add(box(1,.12,.3),m,x,y+1.58,D/2+.12);// 차양
      if(id){add(box(.46,.18,.2),wd,x-.36,y+.5,D/2+.44);for(let i=0;i<3;i++)add(new THREE.SphereGeometry(.09,8,6),lam([0xff7a8a,0xfff07a,0xffffff][i]),x-.5+i*.14,y+.66,D/2+.44);const s=makeSign(`${f+1}0${k+1} ${RESIDENTS[id].name}`,.86,.22,'#fff8ea','#5a4632');s.position.set(x+.26,y+.56,D/2+.63);g.add(s);}
      add(box(.6,.7,.06),win,x,y+1.05,-D/2-.02);}
    for(const s of[-1,1])for(const z of[-.8,.8])add(box(.06,.7,.6),win,s*(W/2+.02),y+1.05,z);}
  const yt=y0+fh*(F-1)+.13;for(const s of[-1,1]){add(box(W+.18,.34,.12),wh,0,yt+.16,s*(D/2+.03));add(box(.12,.34,D+.1),wh,s*(W/2+.03),yt+.16,0);}// 옥상
  add(box(1,.9,.9),cr,.95,yt+.45,-.7);add(box(.4,.7,.05),wd,.95,yt+.35,-.23);const tk=add(new THREE.CylinderGeometry(.42,.42,.7,18),lam(0x5aaee0),-1,yt+.75,-.8);add(new THREE.ConeGeometry(.46,.24,18),lam(0x3a7ab0),-1,yt+1.22,-.8);for(const [x,z] of[[-1.25,-1.05],[-.75,-1.05],[-1.25,-.55],[-.75,-.55]])add(new THREE.CylinderGeometry(.03,.03,.42,6),gr,x,yt+.2,z);
  add(new THREE.CylinderGeometry(.02,.02,1.1,6),gr,1.3,yt+1.4,-.95);const rs=makeSign('🏢 우리 아파트',2.9,.56,'#fff8ea','#c0503a');rs.position.set(0,yt+.62,D/2-.05);g.add(rs);for(const s of[-1,1])add(new THREE.CylinderGeometry(.04,.04,.6,6),gr,s*1.1,yt+.3,D/2-.12);
  const s2=makeSign('우리 아파트',1.5,.42,'#fff8ea','#c0503a');s2.position.set(0,2.02,1.99);s2.position.z=2.0;g.add(s2);curveAll(g);H.add(shadowAll(g,true));}
/* 아파트 현관: 갈 집을 골라요 */
function openApt(o){const L=lodgers();openModal(`<h2>🏢 우리 아파트 · ${aptFloors()}층</h2><p>몇 호로 갈까요? 친구가 외출 중이면 문이 잠겨 있어요.</p><div class="btns" style="flex-wrap:wrap;justify-content:flex-start"><button class="btn primary" data-u="me">101호 · 우리 집</button>${L.map((id,i)=>{const h=resHome(id);return`<button class="btn" data-u="${id}"${h?'':' disabled'}>${2+(i>>1)}0${i%2+1}호 · ${RESIDENTS[id].name}${h?'':' (외출 중)'}</button>`;}).join('')}</div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;$('#mcard').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{closeModal();const u=b.dataset.u;doorEnter(o,u==='me'?enterHouse:()=>enterResHouse(u));});}
/* 한두 명일 때는 우리 집 거실에서 함께 지내요 */
{const _b=buildInterior;buildInterior=function(){_b.apply(this,arguments);if((IS.room||0)!==0||aptOn())return;const h=IS.ihalf,used=new Set(S.house.items.filter(i=>!(i.room||0)).map(i=>i.gx+','+i.gz)),N=IS.iN;
   for(const id of lodgers()){let s=null;for(let r=0;r<N&&!s;r++)for(const gx of[N-2,1,N-3,2]){const gz=1+r;if(gz<N-2&&!used.has(gx+','+gz)&&!used.has(gx+','+(gz+1))){s={gx,gz};used.add(gx+','+gz);used.add(gx+','+(gz+1));break;}}if(!s)s={gx:N-2,gz:1};
     const c=tileCenter(s.gx,s.gz),L=k=>new THREE.MeshLambertMaterial({color:k}),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.receiveShadow=true;IS.isc.add(o);return o;};
     add(new THREE.BoxGeometry(1.05,.1,1.9),L(RES_HOUSES[id].roof),c.x,.06,c.z+.6);add(new THREE.BoxGeometry(.98,.08,1.2),L(0xfff6e4),c.x,.13,c.z+.9);add(new THREE.BoxGeometry(.7,.14,.36),L(0xffffff),c.x,.18,c.z-.05);// 이부자리
     const n=IS.npcs.find(k=>k.id===id);if(n&&n.inside){const m=makePlayer(IS.M,{npc:true,...RESIDENTS[id]}),x=c.x+(c.x>0?-.95:.95);m.g.position.set(x,0,c.z+.5);m.g.rotation.y=c.x>0?-.5:.5;IS.isc.add(m.g);IS.iobjs.push({kind:'resident',id,x,z:c.z+.5,alive:true});}}};
 const _w=buildWorld;buildWorld=function(id){if(!RG.keep){TK.shells.concat(TK.bits,TK.puffs).forEach(m=>IS.sc&&IS.sc.remove(m));TK.shells=[];TK.bits=[];TK.puffs=[];}if(TK.fall){const f=TK.fall;TK.fall=null;const L=lodge();if(!L[f.id])L[f.id]=Math.max(0,...Object.values(L))+1;}IS.aptG=null;IS.rubG={};const r=_w.apply(this,arguments);
   if(CUR.home)try{for(const k of lodgers())if(IS.resG[k]){IS.world.remove(IS.resG[k]);delete IS.resG[k];for(let i=IS.objs.length-1;i>=0;i--){const o=IS.objs[i];if(o.res===k||o.kind==='resdoor'&&o.id===k)IS.objs.splice(i,1);}addRubble(k);}syncApt();}catch(e){console.warn('apt',e);}return r;};
 const _t=toolUse;toolUse=function(){if(inTank()&&IS.mode!=='interior'){tankFire();return;}_t.apply(this,arguments);};
 const _c=carIn;carIn=function(){const a=IS.drive;_c();if(!a&&inTank()){TK.aim=0;toast('🎯 탱크 출동! 스페이스바(화면 터치 · 💥 발사 단추)로 대포를 쏴요. 친구 집을 세 번 맞히면 무너져요. E로 내려요.');}};
 const _o=openTalk;openTalk=function(n,text){if(!text&&n&&lodging(n.id)&&Math.random()<.6){const L=aptOn()?['아파트에서 다 같이 사니까 매일 파티 같아!','옥상에서 보는 바다가 정말 멋져.','윗집 친구가 어젯밤에 춤췄나 봐. 쿵쿵 소리가 났어!']:['같이 살게 해 줘서 고마워!','너희 집 거실, 정말 포근하더라.','오늘 저녁은 내가 요리할게!'];text=`${greet()} ${L[Math.floor(Math.random()*L.length)]}`;}return _o.call(this,n,text);};
 const _d=driveAfter;driveAfter=function(){_d();if(IS.sc&&IS.pl)updTank(IS.dtNow||0);};
 addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='KeyF')&&inTank()&&view==='island'&&$('#modal').hidden&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){e.preventDefault();e.stopImmediatePropagation();tankFire();}},true);
 const b=document.createElement('button');b.id='fireBtn';b.hidden=true;b.className='firebtn';b.type='button';b.innerHTML='💥 발사<span class="kbd">스페이스</span>';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();tankFire();});const host=document.getElementById('stageWrap');if(host)host.appendChild(b);
 const st=document.createElement('style');st.textContent=`.firebtn{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);background:#d8503a;color:#fff;border:2px solid #8a2a1a;border-radius:18px;padding:8px 16px;font:inherit;font-family:var(--display,inherit);font-size:15px;box-shadow:0 3px 0 #8a2a1a;cursor:pointer;z-index:6;white-space:nowrap;touch-action:none}.firebtn[hidden]{display:none}.firebtn .kbd{margin-left:8px;background:rgba(255,255,255,.25);border-radius:6px;padding:0 6px;font-size:12px}
html.mob .firebtn{bottom:auto;top:56%;left:auto;right:max(12px,env(safe-area-inset-right,0px));transform:none;font-size:16px;padding:12px 18px}html.mob .firebtn .kbd{display:none}`;document.head.appendChild(st);}
