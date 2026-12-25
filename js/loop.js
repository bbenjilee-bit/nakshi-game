'use strict';
/* ================= 섬 갱신 ================= */
function moveInput(){
  let fx=0,fz=0;const K=IS.keys;
  if(K.has('KeyW')||K.has('ArrowUp'))fz+=1;if(K.has('KeyS')||K.has('ArrowDown'))fz-=1;if(K.has('KeyA')||K.has('ArrowLeft'))fx-=1;if(K.has('KeyD')||K.has('ArrowRight'))fx+=1;
  fx+=IS.joy.x;fz-=IS.joy.y;return{fx,fz,mag:Math.min(1,Math.hypot(fx,fz)),run:K.has('ShiftLeft')||K.has('ShiftRight')||!!S.autoRun||Math.hypot(IS.joy.x,IS.joy.y)>.92};// 조이스틱을 끝까지 밀어도 달려요
}
function setSit(on){if(on&&(F.mode!=='idle'||B||IS.sailing||IS.swim||IS.ride||animBusy())||IS.drive||IS.cable)return;IS.sit=on;const b=$('#mSit');if(b){b.textContent=on?'🧍 일어나기':'🪑 앉기';b.classList.toggle('on',on);}if(on){showTool(null);toast('털썩 앉았어요. 움직이면 일어나요.');}else restTool();}
function updIsland(dt){
  if(!IS.ready)return;
  IS.t+=dt;const pl=IS.pl,P=pl.g.position,inside=IS.mode==='interior';
  updWaves(dt,P,inside);updGates(dt);if(typeof updXmas==='function')updXmas(dt,inside);
  if(!B&&$('#modal').hidden&&!CU.open)advanceClock(dt);
  $('#clock').textContent=clockText();
  const canMove=!IS.doorAnim&&!IS.ride&&!IS.cable&&F.mode==='idle'&&!B&&!IS.talking&&!(animBusy()&&IS.anim.type!=='net')&&$('#modal').hidden&&!(IS.charge&&IS.charge.k==='rod');
  if(IS.charge){IS.charge.t+=dt;const p=chargeP();$('#chargeFill').style.width=`${p*100}%`;$('#charge').classList.toggle('max',p>=1);}
  const mi=canMove?moveInput():{fx:0,fz:0,mag:0};const mag=mi.mag;IS.moving=mag>.08;
  if(IS.boatLabel)IS.boatLabel.el.hidden=!!IS.sailing;// 배를 타고 있을 땐 말풍선을 숨겨요
  if(IS.swim&&!inside){updSwim(dt,canMove?mi:null);}
  else if(IS.drive&&!inside){updDrive(dt,canMove?mi:null);}
  else if(IS.cable&&!inside){updCable(dt);}
  else if(IS.sailing&&!inside){updSail(dt,canMove?mi:null);}
  else if(mag>.08){
    if(IS.sit)setSit(false);
    const y=inside?0:IS.yaw,mx=(-Math.sin(y)*mi.fz+Math.cos(y)*mi.fx),mz=(-Math.cos(y)*mi.fz-Math.sin(y)*mi.fx);const l=Math.hypot(mx,mz)||1;
    const netSlow=(IS.charge&&IS.charge.k==='net')||(animBusy()&&IS.anim.type==='net');// 잠자리채를 휘두를 땐 살금살금
    const sp=(netSlow?1.9:mi.run?8.5:5.5)*mag*dt*(inside?.75:1);let nx=P.x+mx/l*sp,nz=P.z+mz/l*sp;
    const list=inside?IS.iobjs:IS.objs;
    const okm=(x,z)=>walkable(x,z)&&stepOK(P.x,P.z,x,z)||escapeOK(P.x,P.z,x,z);// 절벽은 비탈길로만
    if(!inside&&!okm(nx,nz)){if(okm(nx,P.z))nz=P.z;else if(okm(P.x,nz))nx=P.x;else{nx=P.x;nz=P.z;}}
    for(const o of list){if(!o.box||!o.alive)continue;const b=o.box,c=Math.cos(b.ry),sn=Math.sin(b.ry),wx=nx-o.x,wz=nz-o.z;let lx=wx*c-wz*sn,lz=wx*sn+wz*c;const hw=b.hw+.35,hd=b.hd+.35;// 네모난 건물
      if(Math.abs(lx)<hw&&Math.abs(lz)<hd){if(hw-Math.abs(lx)<hd-Math.abs(lz))lx=Math.sign(lx||1)*hw;else lz=Math.sign(lz||1)*hd;nx=o.x+lx*c+lz*sn;nz=o.z-lx*sn+lz*c;}}
    for(const o of list){if(!o.col||!o.alive)continue;if(o.kind==='bench'&&!S.bench)continue;const dx=nx-o.x,dz=nz-o.z,d=Math.hypot(dx,dz),rr=o.col+.4;if(d<rr&&d>0){nx=o.x+dx/d*rr;nz=o.z+dz/d*rr;}}
    if(inside&&IS.isolids&&IS.isolids.length){const hit=(x,z)=>IS.isolids.some(b=>Math.abs(x-b.x)<b.hw+.35&&Math.abs(z-b.z)<b.hd+.35);// 책상 · 진열대는 뚫고 못 지나가요
      // 이미 가구에 끼어 있으면 어느 쪽으로든 빠져나갈 수 있어요
      if(hit(nx,nz)&&!hit(P.x,P.z)){if(!hit(nx,P.z))nz=P.z;else if(!hit(P.x,nz))nx=P.x;else{nx=P.x;nz=P.z;}}}
    if(inside||okm(nx,nz)){P.x=nx;P.z=nz;}
    const ty=Math.atan2(mx,mz);let d=ty-pl.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));pl.g.rotation.y+=d*Math.min(1,dt*12);
    IS.walk+=dt*11*mag;
    // 발소리: 다리가 땅에 닿을 때마다
    const ph=Math.floor(IS.walk/Math.PI);if(ph!==IS.stepPh){IS.stepPh=ph;if(mag>.3&&!IS.sailing){let su='grass';
      if(inside)su=IS.inMuseum||IS.inHotel||IS.inHall||IS.inShop?'floor':'wood';
      else if(onPier(P.x,P.z)||onBridge(P.x,P.z)||onBoat(P.x,P.z)||(typeof onDeck==='function'&&onDeck(P.x,P.z)))su='wood';
      else if(CUR.id==='ice'||seasonKey()==='wi')su='snow';
      else if(hgt(P.x,P.z)<.06)su='water';
      else if(hgt(P.x,P.z)<LAND-.05)su='sand';
      if(su==='water'){sfx('wade',{run:mi.run});if(Math.random()<.7)splash3(P.x+rand(-.2,.2),P.z+rand(-.2,.2),2,false,.35);if(Math.random()<.35)ripple(P.x,P.z);}// 얕은 물에서는 찰박찰박
      else sfx('step',{s:su,run:mi.run});}}
  }else IS.walk*=.85;
  if(IS.ride&&!inside)updRide(dt);
  if(!inside&&!IS.ride&&!IS.swim&&!IS.drive&&!IS.cable){const gy=onBoat(P.x,P.z)?.66+IS.boat.position.y:onPier(P.x,P.z)?1.0:onBridge(P.x,P.z)?bridgeY(P.x,P.z):Math.max(hgt(P.x,P.z),-.2);P.y=lerp(P.y,gy,Math.min(1,dt*14));}
  const sw=Math.sin(IS.walk)*.7*Math.min(1,mag*2);
  pl.head.position.y=.9+Math.abs(Math.sin(IS.walk))*.04;
  {IS.blinkT=(IS.blinkT??3)-dt;if(IS.blinkT<-.13)IS.blinkT=rand(2.2,5.5);const ey=IS.blinkT<0?.12:1;for(const e of pl.eyes||[])e.scale.y=ey;}// 가끔 눈을 깜빡여요
  // 자세: 동작 애니메이션 > 낚시 · 전투 > 걷기
  let carrying=false;
  if(IS.sit){pl.body.position.y=lerp(pl.body.position.y,.06,Math.min(1,dt*10));for(const L of[pl.legL,pl.legR]){L.position.y=lerp(L.position.y,.08,Math.min(1,dt*10));L.rotation.x=lerp(L.rotation.x,-1.5,Math.min(1,dt*10));}
    pl.armR.rotation.x=lerp(pl.armR.rotation.x,-.35,dt*8);pl.armL.rotation.x=lerp(pl.armL.rotation.x,-.35,dt*8);pl.body.rotation.x=0;}
  else if(pl.body.position.y!==.38){pl.body.position.y=lerp(pl.body.position.y,.38,Math.min(1,dt*12));for(const L of[pl.legL,pl.legR])L.position.y=lerp(L.position.y,.36,Math.min(1,dt*12));if(Math.abs(pl.body.position.y-.38)<.005){pl.body.position.y=.38;pl.legL.position.y=pl.legR.position.y=.36;}}
  if(IS.doorAnim){pl.legL.rotation.x=sw;pl.legR.rotation.x=-sw;updDoorAnim(dt);}
  else if(!IS.sit&&!updAnim(pl,dt)){
    pl.legL.rotation.x=sw;pl.legR.rotation.x=-sw;pl.body.rotation.x=lerp(pl.body.rotation.x,0,.2);pl.body.rotation.y=lerp(pl.body.rotation.y,0,.2);pl.body.rotation.z=0;
    const fm=F.mode;let aR,aL;
    if(fm==='hold'||fm==='landed'&&F.t>.6){aR=-3;aL=-3;}
    else if(B){aR=B.turn==='timing'?-2.6+Math.sin(IS.t*6)*.1:B.proj&&B.proj.slash?lerp(-2.6,-.4,clamp(B.proj.tm*4,0,1)):-1.2;aL=shieldOn()?(B.defend?-1.55:-1.05):-.4;}
    else if(fm==='cast'){aR=F.t<.15?lerp(-.9,-2.6,F.t/.15):lerp(-2.6,-1.1,clamp((F.t-.15)/.2,0,1));aL=-.6;}
    else if(fm!=='idle'){aR=-1.15+(fm==='reel'&&F.thrash?Math.sin(IS.t*30)*.08:0)+(fm==='bite'?.15:0);aL=-.9;}
    else if(IS.charge){const p=chargeP();aR=IS.charge.k==='rod'?lerp(-1.1,-2.75,p):lerp(-1,-3,p);aL=IS.charge.k==='rod'?-.7:-.3;}
    else if(IS.toolShown==='shovel'){// 공사 중: 두 손으로 삽을 쥐고, 땅을 팔 때 푹 찔러요
      const d=(performance.now()-(IS.digT||0))/380;const dig=d<1?Math.sin(d*Math.PI):0;aR=-.75-dig*.55+sw*.08;aL=-.95-dig*.5;carrying=true;}
    else if(S.equip&&IS.toolShown===S.equip){aR=(S.equip==='rope'||S.equip==='sling')?sw*.5:S.equip==='axe'?-1.8+sw*.06:-2.45;aL=-sw*.8;carrying=true;}
    else{aR=sw*.8;aL=-sw*.8;}
    pl.armR.rotation.x=lerp(pl.armR.rotation.x,aR,Math.min(1,dt*18));pl.armL.rotation.x=lerp(pl.armL.rotation.x,aL,Math.min(1,dt*18));
    pl.armL.rotation.z=fm==='hold'?-.35:0;pl.armR.rotation.z=fm==='hold'?.35:(fm==='idle'&&!B&&!IS.charge&&S.equip&&S.equip!=='rope'&&S.equip!=='sling'?-.35:0);
  }
  // 어깨에 멜 때는 잠자리채를 뒤집어 그물주머니가 아래로 늘어지게
  pl.tools.net.rotation.z=carrying?Math.PI:0;
  // 도끼는 어깨에 걸쳐 메요: 손은 가슴 앞, 날은 어깨 뒤
  if(carrying&&S.equip==='axe')pl.tools.axe.rotation.set(2.15,Math.PI,-.25,'YXZ');else pl.tools.axe.rotation.set(0,0,0);
  // 잠자리채 그물주머니는 휘두르거나 들어 올려도 늘 아래로 늘어져요 (뒤집히지 않게)
  {const net=pl.tools.net,bag=net.userData.bag;if(bag&&net.visible){net.updateWorldMatrix(true,false);const q=net.getWorldQuaternion(IS._nq||(IS._nq=new THREE.Quaternion())).invert();
    const down=(IS._nd||(IS._nd=new THREE.Vector3())).set(0,-.3,0).applyQuaternion(q);bag.position.copy(net.userData.ring).add(down);
    bag.quaternion.copy(q).multiply(IS._qx||(IS._qx=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI)));}}
  if(B&&B.pHurt>0)pl.g.position.x+=Math.sin(IS.t*60)*.02;
  if(IS.swim&&!inside)swimPose(pl,dt);
  if(inside){if(typeof swimUI==='function')swimUI(dt,true);updInterior(dt);findTargets();updPrompt();updTime(dt);updMulti(dt);return;}
  updFishing(dt);updBattle(dt);updAnimals(dt);updSea(dt);updSeaBubbles(dt);if(CUR.home)updNPCs(dt);
  // 카메라
  let cx,cy,cz,lx,ly,lz;
  if(B){const mx=B.mx,mz=B.mz,mxp=(P.x+mx)/2,mzp=(P.z+mz)/2;const dx=mx-P.x,dz=mz-P.z,d=Math.hypot(dx,dz)||1;const sx=dz/d,sz=-dx/d;
    const kk=IS.cam.aspect<1?Math.min(2.2,1.25/IS.cam.aspect):1;// 세로 화면에선 더 멀리서 둘 다 보이게
    cx=mxp+sx*13*kk-dx/d*4;cz=mzp+sz*13*kk-dz/d*4;cy=P.y+8.5*(kk>1?.85+kk*.25:1);lx=mxp;ly=P.y+1;lz=mzp;}
  else if(S.boatCam&&(IS.sailing||IS.ride)&&!IS.talking){// 배 위: 선장 어깨 뒤에서 수평선을 바라보는 낮은 시점
    const by=IS.ride?IS.rideYaw:IS.boatYaw,fx=Math.sin(by),fz=Math.cos(by);let dy=(by+Math.PI)-IS.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(!IS.dragging)IS.yaw+=dy*Math.min(1,dt*2.2);
    const back=6.2+IS.dist*.1,up=3.6+IS.dist*.05;cx=P.x+Math.sin(IS.yaw)*back;cz=P.z+Math.cos(IS.yaw)*back;cy=P.y+up;
    const fwd=F.mode!=='idle'&&F.to?null:{x:P.x-Math.sin(IS.yaw)*9,z:P.z-Math.cos(IS.yaw)*9};
    if(fwd){lx=fwd.x;lz=fwd.z;ly=P.y+.2;}else{lx=lerp(P.x,F.to.x,.7);lz=lerp(P.z,F.to.z,.7);ly=P.y+.6;}}
  else{const dd=F.mode!=='idle'?IS.dist*.85:IS.talking?IS.dist*.6:IS.drive?IS.dist*1.2:IS.cable?IS.dist*1.35:IS.dist;cx=P.x+Math.sin(IS.yaw)*dd;cz=P.z+Math.cos(IS.yaw)*dd;cy=P.y+dd*.78;lx=P.x;ly=P.y+.8;lz=P.z;
    if(CUR.mt)for(const k of[.45,.75,1.05]){const gy=hgt(P.x+(cx-P.x)*k,P.z+(cz-P.z)*k)+1.3;if(gy>P.y+.8+(cy-P.y-.8)*k)cy=P.y+.8+(gy-P.y-.8)/k;}/* 산비탈이 화면을 가리지 않게 */
    if(F.mode!=='idle'&&F.to){lx=lerp(P.x,F.to.x,.35);lz=lerp(P.z,F.to.z,.35);}
    if(IS.talking){lx=(P.x+IS.talking.x)/2;lz=(P.z+IS.talking.z)/2;ly=P.y+1.2;}}
  if(IS.doorAnim&&IS.doorAnim.cam&&IS.mode!=='interior'){const c=IS.doorAnim.cam;cx=c.x;cy=c.y;cz=c.z;lx=c.lx;ly=c.ly;lz=c.lz;}
  IS.cam.position.lerp(new THREE.Vector3(cx,cy,cz),Math.min(1,dt*5));
  IS.look=IS.look||new THREE.Vector3(lx,ly,lz);IS.look.lerp(new THREE.Vector3(lx,ly,lz),Math.min(1,dt*6));IS.cam.lookAt(IS.look);
  if(IS.shakeT>0){IS.shakeT-=dt;const s=Math.min(.4,IS.shakeT)*.8;IS.cam.position.x+=rand(-s,s);IS.cam.position.y+=rand(-s,s);}
  updTime(dt);updMulti(dt);updVillage(dt);updWild(dt);updTown(dt);updGifts(dt);
  // 잡아 올린 물고기 · 손에 든 물고기는 파닥파닥
  for(const fm of[F.fishMesh,IS.heldFish])if(fm&&fm.parent&&fm.userData.hq)hqDeform(fm.userData.hq,IS.t,F.mode==='landed'?.16:.07,F.mode==='landed'?16:9);
  const sd=IS.sunDir||{x:18,y:34,z:22};IS.sun.position.set(P.x+sd.x,sd.y,P.z+sd.z);IS.sun.target.position.set(P.x,0,P.z);
  IS.water.position.y=Math.sin(IS.t*.8)*.04;WAVE_T.value=IS.t;
  if(IS.boat&&IS.boatOn){const bx=IS.boat.position.x,bz=IS.boat.position.z,a=waveAmp(bx,bz)*.8;IS.boat.position.y=waveH(bx,bz,IS.t)*a;IS.boat.rotation.x=(waveH(bx,bz+1.5,IS.t)-waveH(bx,bz-1.5,IS.t))*a*-.25;IS.boat.rotation.z=(waveH(bx+1,bz,IS.t)-waveH(bx-1,bz,IS.t))*a*.3;}
  if(IS.boat.visible){IS.boat.position.y=Math.sin(IS.t*1.3)*.08;IS.boat.rotation.z=Math.sin(IS.t*1.1)*.03;}
  if(IS.plane.visible){IS.plane.position.y=Math.sin(IS.t*1.1+1)*.06;IS.plane.userData.prop.rotation.z+=dt*2;}
  if(IS.smoke)IS.smoke.children.forEach((s,i)=>{s.position.y=((IS.t*.6+i*1.4)%7);s.material.opacity=.5*(1-s.position.y/7);});
  // 자원
  const winter=seasonKey()==='wi';
  for(const o of IS.objs){
    if(o.kind==='tree'){const g=o.mesh,s=g.userData.s;
      if(o.shake>0){o.shake-=dt;g.rotation.z=Math.sin(o.shake*40)*.06*o.shake;}
      if(o.shakeCd>0)o.shakeCd-=dt;
      if(o.fruit&&o.fruitN===0&&o.alive&&!winter){o.fruitT-=dt;if(o.fruitT<=0){o.fruitN=g.userData.fruits.length;for(const f of g.userData.fruits)f.visible=true;}}
      if(o.fruit)for(const f of g.userData.fruits)f.visible=o.fruitN>0&&!(winter&&!o.palm);
      if(o.fall>0&&o.fall<1){o.fall=Math.min(1,o.fall+dt*1.6);g.rotation.x=o.fall*o.fall*1.5;if(o.fall>=1){g.visible=false;g.rotation.x=0;o.grow=0;}}
      if(!o.alive&&o.fall>=1){o.respawn-=dt;if(o.respawn<=0){o.alive=true;o.fall=0;g.visible=true;o.grow=.01;}}
      if(o.alive&&o.grow<1){o.grow=Math.min(1,o.grow+dt*.8);g.scale.setScalar(s*o.grow);}}
    else if(o.kind==='rock'){const g=o.mesh;
      if(o.shake>0){o.shake-=dt;g.position.x=o.x+Math.sin(o.shake*60)*.08;}else g.position.x=o.x;
      if(o.shrink>0){o.shrink=Math.max(0,o.shrink-dt*3);g.scale.setScalar(o.shrink);if(!o.shrink)g.visible=false;}
      if(!o.alive&&!o.shrink){o.respawn-=dt;if(o.respawn<=0){o.alive=true;o.grow=.01;g.visible=true;}}
      if(o.alive&&o.grow<1){o.grow=Math.min(1,o.grow+dt*1.2);g.scale.setScalar(o.grow);}}
    else if(o.kind==='pick'){if(!o.alive){o.respawn-=dt;if(o.respawn<=0){o.alive=true;o.mesh.visible=true;}}}
    else if(o.kind==='drop'){o.t+=dt;if(o.t<.5){o.mesh.position.y=o.y+Math.abs(Math.sin(o.t*12))*.3*(1-o.t*2);}}
  }
  updBugs(dt);
  for(let i=IS.P3.length-1;i>=0;i--){const p=IS.P3[i];p.life-=dt;p.vy-=12*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(clamp(p.life*1.6,.2,1));
    if(p.life<=0||p.m.position.y<-.3){p.sc.remove(p.m);IS.P3.splice(i,1);}}
  for(let i=IS.rings.length-1;i>=0;i--){const r=IS.rings[i];r.t+=dt;const s=1+r.t*(r.big?6:3.5);r.m.scale.set(s,s,1);r.m.material.opacity=Math.max(0,.8-r.t*.8);if(r.t>1){IS.sc.remove(r.m);r.m.material.dispose();IS.rings.splice(i,1);}}
  if(F.mode==='idle'&&!B)findTargets();else{IS.cur=IS.tcur=null;}
  updPrompt();
  for(const L of IS.labels){if(L.el.hidden)continue;const s=toScreen(L.x,L.y,L.z);if(!s||s.d>45){L.el.style.display='none';continue;}L.el.style.display='';L.el.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;}
}
function updPrompt(){
  const pr=$('#prompt'),ub=$('#useBtn'),tb=$('#toolBtn');
  if(F.mode!=='idle'||B||IS.talking){pr.hidden=true;IS.ring.visible=false;if(F.mode==='idle'){ub.textContent='E · 줍기/말 걸기';tb.textContent='클릭 · 도구 쓰기';}return;}
  const e=eInfo(IS.cur),t=tInfo(IS.tcur);
  const parts=[];if(e)parts.push(e.ok?`<span class="kbd">E</span>${e.t}`:`<span class="need">${e.t}</span>`);if(t)parts.push(t.name?`<span class="tname">${t.t}</span>`:t.ok?`<span class="kbd">클릭</span>${t.t}`:`<span class="need">${t.t}</span>`);
  pr.hidden=!parts.length;pr.innerHTML=parts.join('<span class="sep"></span>');
  ub.textContent=e?(e.ok?`E · ${e.t}`:'E · 가까이 가기'):'E · 줍기/말 걸기';tb.textContent=t&&!t.name?(t.ok?`클릭 · ${t.t}`:'클릭 · 도구 쓰기'):'클릭 · 도구 쓰기';
  if(IS.charge&&IS.charge.k==='net'&&IS.mode!=='interior'){const s=netSpot(chargeP());IS.ring.visible=true;IS.ring.position.set(s.x,Math.max(hgt(s.x,s.z),0)+.06,s.z);IS.ring.scale.setScalar(s.r/.85);
    IS.ring.material.color.set(netHitAt(s)?0x7be08f:0xf8d24c);return;}
  const tg=IS.cur||IS.tcur;
  if(false&&tg&&IS.mode!=='interior'){IS.ring.visible=true;const ry=tg.kind==='cast'?.05:tg.kind==='bug'?Math.max(hgt(tg.x,tg.z),0):(tg.y??hgt(tg.x,tg.z));IS.ring.position.set(tg.x,ry+.06,tg.z);
    const rs={rock:1.6,tree:1.2,bench:1.8,pick:.75,drop:.6,cast:.6,npc:.8,animal:.9,vehicle:1.4}[tg.kind]||1;IS.ring.scale.setScalar(rs*(1+Math.sin(IS.t*6)*.06));
    const ok=(tg===IS.cur?e:t)?.ok;IS.ring.material.color.set(!ok?0xec7462:tg.kind==='cast'?0x55b6e6:0xf8d24c);}
  else IS.ring.visible=false;
}
function renderIsland(){if(!IS.ready)return;if(IS.mode==='interior')IS.R.render(IS.isc,IS.icam);else IS.R.render(IS.sc,IS.cam);}

/* ================= 입력 (수조 · 탭 · 전투 버튼) ================= */
function toLogical(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();if(view!=='aquarium')return;
  const p=toLogical(e);let hit=null,hd=1e9;for(const f of S.tank){const a=AQ.fish.get(f.id);if(!a)continue;const d=Math.hypot((p.x-a.x)/(a.px*.55),(p.y-a.y)/(a.px*.3));if(d<1.3&&d<hd){hd=d;hit=f.id;}}
  if(hit){AQ.sel=hit;renderAqPanel();}else if(p.y>TANK.y0&&p.y<TANK.y1){AQ.food.push({x:p.x,y:TANK.y0+6,life:5});}
});
$('#strikeBtn').addEventListener('pointerdown',e=>{e.preventDefault();strike();});
document.querySelectorAll('#acts .act').forEach(b=>b.addEventListener('click',()=>act(b.dataset.act)));
document.querySelectorAll('button[data-view]').forEach(t=>t.addEventListener('click',()=>{if(t.disabled)return;setView(t.dataset.view);}));
$('#feedBtn').onclick=()=>{if(AQ3.ready){aq3Feed(rand(-5,5));toast('먹이를 뿌렸다');return;}for(let i=0;i<8;i++)AQ.food.push({x:rand(TANK.x0+60,TANK.x1-60),y:TANK.y0+rand(4,20),life:5});toast('먹이를 뿌렸다');};
const sb=$('#soundBtn');const updSound=()=>{sb.textContent=S.sound?'소리 끄기':'소리 켜기';sb.setAttribute('aria-pressed',S.sound);};
sb.onclick=()=>{S.sound=!S.sound;updSound();save();if(S.sound)sfx('catch');};updSound();
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});

/* ================= 메인 루프 ================= */
let last=performance.now(),incAcc=0,saveAcc=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  if(view==='island'){updIsland(dt);renderIsland();}
  if(typeof updBgm==='function')updBgm(dt);
  if(view==='aquarium'&&AQ3.ready){aq3Update(dt);aq3Render();}
  else if(view==='aquarium'){updAquarium(dt);updParts(dt);const c=ctx;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);renderAquarium(c);}
  if(!B&&S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+maxHp()/150*dt);}
  incAcc+=dt;if(incAcc>=1){incAcc=0;const inc=incomePerMin()/60;if(inc>0){S.gold+=inc;}updHud();if(view==='shop'){$('#shopGold').textContent=`보유 ${fmt(S.gold)} G`;}}
  saveAcc+=dt;if(saveAcc>10){saveAcc=0;save();}
  requestAnimationFrame(frame);
}

/* ================= 시작 ================= */
$('#cuFlap').onclick=()=>cuFlap();window.addEventListener('keydown',e=>{if(CU.open&&e.code==='Escape'&&$('#cuClose'))cuClose();});
$('#bobberBtn').onclick=()=>{if(F.mode==='idle'&&!B)openBobbers();};
$('#bagBtn').onclick=()=>{if(F.mode==='idle'&&!B)toggleBag();};$('#bagClose').onclick=()=>toggleBag(false);$('#bagGrow').onclick=()=>{toggleBag(false);setView('shop');};$('#bag').addEventListener('click',e=>{if(e.target.id==='bag')toggleBag(false);});
$('#wallBtn').onclick=()=>cycleRoom('wall');$('#floorBtn').onclick=()=>cycleRoom('floor');
(function boot(){
  ensurePocket();
  setTimeout(()=>{restTool();renderHotbar();},50);
  const away=(Date.now()-(S.last||Date.now()))/60000;
  if(away>1&&S.tank.length){const g=Math.round(incomePerMin()*Math.min(away,120));if(g>0){S.gold+=g;setTimeout(()=>toast(`자리를 비운 동안 수조 관람 수익 +${fmt(g)} G`),600);}}
  if(!window.THREE){$('#islandTab').hidden=true;view='aquarium';setView('aquarium');toast('3D 라이브러리를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.');}
  else{setView('island');if(!S.bench&&!S.tools.rod)setTimeout(()=>toast('E로 나뭇가지와 돌멩이를 주워 작업대를 지어 봐요! 나무를 흔들면 열매도 떨어져요.'),900);}
  updHud();save();
  requestAnimationFrame(frame);
})();
{const _u=updIsland;updIsland=function(dt){_u(dt);driveAfter();};}
window.__fishing={equip,chargeStart,chargeEnd,get charge(){return IS.charge},refreshGear,cuView,showCatch,interact,toolUse,travel,enterHouse,exitHouse,invAdd,invCount,pocketAct,openTalk,talkAct,get CUR(){return CUR;},sel:i=>{pocketSel=i;renderPocketActs();},step:s=>{for(let i=0;i<s/.05;i++)updIsland(.05);},get IS(){return IS;},get S(){return S;},get F(){return F;},get B(){return B;},setView,debugBattle:id=>{const m=MONBY[id];const MP=buildMonster(m);curveAll(MP.g);MP.g.position.set(47,-5,2);IS.sc.add(MP.g);Object.assign(F,{mode:'encounter',t:0,shown:false,catch:{monster:true,m},mon:MP,monPos:{x:47,z:2}});},endB:()=>{if(B)endBattle();}};

/* ===== 핸드폰 전용: 꽉 찬 가로 화면 ===== */
(function(){
  const qs=new URLSearchParams(location.search);
  const touch=qs.has('mobile')||matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&Math.min(screen.width,screen.height)<900);
  // 어떤 기기든 섬 화면은 창에 꽉 차게 보여요
  document.documentElement.classList.add('mob');if(touch)document.documentElement.classList.add('touch');
  $('#mBuild').onclick=()=>{if(IS.mode==='interior'||F.mode!=='idle')return;endPlace();setBuild(IS.build?null:'up');};
  $('#mBcBtn').onclick=()=>morningBroadcast(true);
  // 다크모드 끄기 (설정은 이 기기에 저장돼요)
  const dk=$('#mDark'),applyDk=()=>{let on=false;try{on=localStorage.getItem('simhae-fixdark')==='1';}catch(e){}document.documentElement.classList.toggle('fixdark',on);dk.textContent=on?'🌗 다크모드 켜기':'🌗 다크모드 끄기';dk.classList.toggle('on',on);};
  applyDk();dk.onclick=()=>{let on=false;try{on=localStorage.getItem('simhae-fixdark')!=='1';localStorage.setItem('simhae-fixdark',on?'1':'0');}catch(e){document.documentElement.classList.toggle('fixdark');}applyDk();
    toast(document.documentElement.classList.contains('fixdark')?'다크모드를 껐어요. 색이 더 이상해지면 한 번 더 눌러요.':'원래 화면으로 돌아왔어요.');};
  if(matchMedia('(prefers-color-scheme: dark)').matches&&!document.documentElement.classList.contains('fixdark'))setTimeout(()=>toast('화면이 어둡게 보이면 왼쪽 위 🌗 다크모드 끄기를 눌러요.'),4500);
  // ☰ 메뉴: 누르면 주르륵 펼쳐지고, 고르면 접혀요
  const mm=$('#mMenu'),ml=$('#mMenuList'),setM=o=>{ml.hidden=!o;mm.setAttribute('aria-expanded',o);mm.textContent=o?'✕ 닫기':'☰ 메뉴';};
  mm.onclick=e=>{e.stopPropagation();setM(ml.hidden);};ml.addEventListener('click',e=>{if(e.target.closest('button')&&e.target.id!=='mMp')setTimeout(()=>setM(false),50);});
  addEventListener('pointerdown',e=>{if(!ml.hidden&&!e.target.closest('#mhud'))setM(false);},true);
  $('#mTime').onclick=openTimeSet;$('#mSit').onclick=()=>setSit(!IS.sit);$('#clock').style.pointerEvents='auto';$('#clock').style.cursor='pointer';$('#clock').onclick=openTimeSet;
  $('#mMp').onclick=()=>$('#mpBtn').click();
  const rb=$('#mRun'),ur=()=>{rb.textContent=S.autoRun?'🏃 달리는 중':'🚶 걷기';rb.classList.toggle('on',!!S.autoRun);};ur();rb.onclick=()=>{S.autoRun=!S.autoRun;save();ur();toast(S.autoRun?'이제 계속 달려요! (Shift를 눌러도 달려요)':'다시 걸어요');};
  document.querySelectorAll('#buildBar [data-b]').forEach(b=>b.onclick=()=>setBuild(b.dataset.b||null));
  $('#bFence').onclick=()=>startPlace({type:'fence',rot:0,st:S.fenceSt||'wood'});$('#bRemove').onclick=()=>startPlace({type:'remove'});$('#plSt').onclick=cycleFence;
  $('#plOk').onclick=()=>confirmPlace();$('#plRot').onclick=()=>rotatePlace();$('#plCancel').onclick=()=>endPlace();
  setTimeout(()=>{if(S.stings)setSwell(true);morningBroadcast();},2500);
  const goFull=()=>{const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;
    if(!rq){toast('이 브라우저는 전체 화면을 지원하지 않아요. 핸드폰을 가로로 돌려 주세요.');return Promise.resolve(false);}
    return Promise.resolve(rq.call(el)).then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}return true;})
      .catch(()=>{toast('여기서는 전체 화면을 쓸 수 없어요. 핸드폰을 가로로 돌려 주세요.');return false;});};
  $('#mFull').onclick=()=>{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document);}else goFull();};
  $('#rhFull').onclick=()=>{goFull().then(ok=>{if(!ok)document.documentElement.classList.add('portraitOk');});};
  $('#rhSkip').onclick=()=>document.documentElement.classList.add('portraitOk');
  const ms=$('#mSound');const upd=()=>{ms.textContent=S.sound?'🔊 소리 끄기':'🔇 소리 켜기';};upd();
  ms.onclick=()=>{$('#soundBtn').click();upd();};
  const refit=()=>{requestAnimationFrame(()=>{if(typeof sizeIsland==='function')sizeIsland();});};
  addEventListener('resize',refit);addEventListener('orientationchange',()=>setTimeout(refit,250));
  document.addEventListener('fullscreenchange',refit);
  updHud();refit();
})();
