'use strict';
/* ================= 낚시 ================= */
// dist를 주면 그 거리까지 날아가요(꾹 눌러 힘 모으기). 그 지점이 물이 아니면 가장 먼 물 지점에 떨어져요.
function findCast(dist){
  if(dist!=null){const P=IS.pl.g.position,a=IS.pl.g.rotation.y,fx=Math.sin(a),fz=Math.cos(a);
    for(let d=dist;d>=1.2;d-=.3){const x=P.x+fx*d,z=P.z+fz*d;if(isWater(x,z)){const boat=onBoat(P.x,P.z);return{kind:'cast',x,z,zone:zoneAt(x,z,boat),alive:true,d};}}
    return null;}
  const P=IS.pl.g.position,a=IS.pl.g.rotation.y,fx=Math.sin(a),fz=Math.cos(a);
  for(let d=1.2;d<=6;d+=.4){const x=P.x+fx*d,z=P.z+fz*d;if(isWater(x,z)){const dd=Math.min(d+2.4,7.5);let tx=P.x+fx*dd,tz=P.z+fz*dd;if(!isWater(tx,tz)){tx=x+fx*.6;tz=z+fz*.6;}
    if(!isWater(tx,tz))return null;const boat=onBoat(P.x,P.z);return{kind:'cast',x:tx,z:tz,zone:zoneAt(tx,tz,boat),alive:true};}}
  return null;
}
function rollCatch(zone){
  const L=LOCS[zone];
  const bfx=bobberFx();
  // 괴물은 어디서나 대략 10번 중 3번 나와요 (찌에 따라 조금 달라져요)
  // 민물인지 바다인지: 강 · 연못엔 민물고기만, 바다 · 부두엔 바닷물고기만 나와요
  const fresh=zone==='river'||!['sea','dock','deep'].includes(zone)&&!!F.to&&freshAt(F.to.x,F.to.z);
  let mpool=MONSTERS.filter(m=>(m.loc===zone||(MONZONE[zone]||[]).includes(m.id))&&isRiverMon(m)===fresh);
  if(Math.random()<.3*bfx.mon&&mpool.length){const pool=mpool;const tw=pool.reduce((a,m)=>a+m.w,0);let r=Math.random()*tw;
    const rs=(1+S.rod*.03)*(zone==='ice'?.8:1);for(const m of pool){r-=m.w;if(r<=0)return{monster:true,m,str:m.reel*rs};}return{monster:true,m:pool[0],str:pool[0].reel*rs};}
  let pool=FISH.filter(f=>f.loc===zone&&isFreshF(f)===fresh&&fishOk(f));if(!pool.length)pool=FISH.filter(f=>f.loc===zone&&isFreshF(f)===fresh);
  if(pool.length<3){const base=fresh?'river':'sea';pool=pool.concat(FISH.filter(f=>f.loc===base&&fishOk(f)));}const luck=RODS[S.rod].luck+bfx.luck+(S.goldRod?.15:0);
  const ws=pool.map(f=>RAR[f.rar].w*(f.rar==='common'?1:1+luck*5));let r=Math.random()*ws.reduce((a,b)=>a+b,0),sp=pool[0];
  for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0){sp=pool[i];break;}}
  const u=bfx.big?Math.pow(Math.random(),.75):Math.pow(Math.random(),1.5);const cm=Math.round(lerp(sp.min,sp.max,u)*10)/10;
  return{monster:false,sp,cm,value:Math.round(sp.price*FISH_PAY*(.8+.7*u)),str:sp.str*(.85+.4*u)};
}
function startCast(o){
  const P=IS.pl.g.position;IS.pl.g.rotation.y=Math.atan2(o.x-P.x,o.z-P.z);IS.keys.clear();
  Object.assign(F,{mode:'cast',t:0,zone:o.zone,to:{x:o.x,z:o.z},bob:{x:P.x,y:P.y+2,z:P.z},catch:null,nibbles:0,shown:false});
  showTool('rod');sfx('cast');lockTabs();updateUseBtn();
}
// 괴물은 꼭 물 위(깊은 곳)에 나타나요: 찌 주변에서 가장 깊고 땅에서 먼 자리를 골라요
function monWaterSpot(P,bob,ux,uz,md,size){
  // 원래 거리(md) · 던진 방향을 최대한 지키면서, 몸 둘레까지 물인 자리를 골라요 (전투 화면에 둘 다 잘 보이게)
  const R=clamp((size||300)/110,1.6,5),deep=(x,z,r=R)=>{let m=hgt(x,z);for(let k=0;k<8;k++){const a=k*Math.PI/4;m=Math.max(m,hgt(x+Math.cos(a)*r,z+Math.sin(a)*r));}return m;};// 몸길이만큼 둘레가 물인지
  let best=null,bs=1e9,braw=0;
  for(const d of[md,md-1.5,md+1.5,md-3,md+2.5,md-4.5,5])for(const off of[0,.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.6,-1.6]){
    const c=Math.cos(off),s=Math.sin(off),vx=ux*c-uz*s,vz=ux*s+uz*c,x=P.x+vx*d,z=P.z+vz*d;if(onPier(x,z)||onBoat(x,z))continue;
    const dp=deep(x,z),sc=(hgt(x,z)<-.6?0:20)+(deep(x,z,1.2)<-.4?0:5)+Math.max(dp,-1.1)+Math.abs(d-md)*.08+Math.abs(off)*.15;if(sc<bs){bs=sc;braw=dp;best={x,z};}}
  if(!best)best={x:P.x+ux*md,z:P.z+uz*md};
  if(braw>-.8){const mid=deep(best.x,best.z,R*.55);best.small=mid<-.8?.62:.42;}// 좁은 연못 · 강이면 몸을 줄여서 물 밖으로 삐져나오지 않게
  return best;}
function endFishing(){
  Object.assign(F,{mode:'idle',catch:null});IS.bob.visible=false;IS.line.visible=false;IS.shadow.visible=false;restTool();
  if(IS.heldFish){IS.pl.held.remove(IS.heldFish);IS.heldFish=null;}
  $('#reel').hidden=true;$('#vignette').classList.remove('on');lockTabs();updateUseBtn();
}
function fishPress(){
  if(F.mode==='wait'){if(F.sh&&F.sh.phase==='nibble'){toast('너무 일찍 당겼어요. 찌가 쑥 가라앉을 때 당겨요!');}else toast('줄을 거뒀다');endFishing();}
  else if(F.mode==='bite'){F.mode='reel';F.P=26;F.Tn=12;F.thrash=true;F.phaseT=.7;F.rk=0;F.wasHold=false;sfx('hit');vib([70,40,90]);splash3(F.bob.x,F.bob.z,12,F.catch.monster);$('#reel').hidden=false;
    if(F.catch.monster){toast('…?! 엄청난 힘이다. 뭔가 이상하다!');shakeCam(.4);}updateUseBtn();}
}
function updFishing(dt){
  if(F.mode==='idle')return;
  const P=IS.pl.g.position;F.t+=dt;
  const tip=new THREE.Vector3();IS.pl.tools.rod.userData.tip.getWorldPosition(tip);
  if(F.mode==='cast'){const u=Math.min(1,F.t/.6);F.bob.x=lerp(tip.x,F.to.x,u);F.bob.z=lerp(tip.z,F.to.z,u);F.bob.y=lerp(tip.y,0,u)+Math.sin(u*Math.PI)*2.2;
    if(u>=1){F.mode='wait';F.t=0;F.bob.y=0;splash3(F.to.x,F.to.z,10);ripple(F.to.x,F.to.z);sfx('plop');F.catch=rollCatch(F.zone);
      const c=F.catch;const sz=c.monster?2.4:clamp(.35+c.cm/100*.7,.35,1.8);const a=Math.random()*Math.PI*2;let sx=F.to.x+Math.cos(a)*4,sz2=F.to.z+Math.sin(a)*4;
      if(!isWater(sx,sz2)){sx=F.to.x+Math.cos(a+Math.PI)*3;sz2=F.to.z+Math.sin(a+Math.PI)*3;}
      F.sh={x:sx,z:sz2,size:sz,phase:'approach',wait:rand(.8,2.2)*(1-RODS[S.rod].luck)*bobberFx().wait*(IS.wx==='rain'?.7:1),n:1+Math.floor(Math.random()*3),bump:0};
      IS.shadow.material.color.set(c.monster?0x3a0a10:0x123a4a);IS.shadow.material.opacity=c.monster?.55:.42;IS.shadow.scale.set(sz*.55,sz*1.1,1);IS.shadow.visible=true;updateUseBtn();}}
  else if(F.mode==='wait'){const s=F.sh;
    if(s.phase==='approach'){s.wait-=dt;if(s.wait<=0){const dx=F.to.x-s.x,dz=F.to.z-s.z,d=Math.hypot(dx,dz);const tgt=.25+s.size*.5;if(d>tgt){const spd=1.3/bobberFx().wait;s.x+=dx/d*spd*dt;s.z+=dz/d*spd*dt;}else{s.phase='nibble';s.wait=rand(.6,1.2);}}}
    else if(s.phase==='nibble'){s.wait-=dt;if(s.wait<=0){s.bump=1;F.dip=.5;sfx('nibble');ripple(F.to.x,F.to.z);s.n--;s.wait=rand(.8,1.6);
      if(s.n<=0){F.mode='bite';F.bite=(F.catch.monster?1.0:1.25)+bobberFx().win;F.dip=1;sfx('bite');vib([50,40,50]);splash3(F.to.x,F.to.z,16,F.catch.monster);updateUseBtn();}}}
    s.bump=Math.max(0,s.bump-dt*3);}
  else if(F.mode==='bite'){F.bite-=dt;F.dip=1;if(F.bite<=0){toast('미끼만 먹고 도망갔다… 찌가 쑥 가라앉으면 바로 눌러요!');endFishing();return;}}
  else if(F.mode==='reel'){const c=F.catch,rod=RODS[S.rod];
    F.phaseT-=dt;if(F.phaseT<=0){F.thrash=!F.thrash;F.phaseT=F.thrash?rand(.7,1.5)*(c.monster?1.25:1):rand(.75,1.9)/Math.max(.8,c.str*.8);if(F.thrash){splash3(F.bob.x,F.bob.z,8,c.monster);sfx('thrash');vib(c.monster?[120,50,120]:90);}}
    // 손맛: 날뛸 때 감으면 장력이 빠르게 올라요. 손을 떼도 장력은 천천히 풀리고, 그동안 물고기가 줄을 끌고 가요
    const pull=c.str*(F.thrash?1.75:.5);
    if(IS.hold){F.P+=(25*rod.reel-pull*5.2)*dt;F.Tn+=(13.5+pull*30)/rod.tough*dt;}else{F.Tn-=47*dt;F.P-=pull*4.8*dt;}
    // 소리 · 진동: 감을 때 릴 딸깍, 손을 떼면 줄 풀리는 소리, 날뛰는 동안 줄이 끌려 나가는 드랙 소리
    if(F.wasHold&&!IS.hold){sfx('slack');vib(15);}if(!F.wasHold&&IS.hold)sfx('reelOn');F.wasHold=IS.hold;
    F.rk-=dt;if(F.rk<=0){if(IS.hold){sfx('reel',{tn:F.Tn});F.rk=.075;if(F.thrash)vib(22);if(F.Tn>78){sfx('strain');vib(35);F.rk=.12;}}
      else if(F.thrash){sfx('drag');F.rk=.09;}else F.rk=.1;}
    F.Tn=Math.max(0,F.Tn);
    const u=clamp(F.P/100,0,1),near={x:P.x+Math.sin(IS.pl.g.rotation.y)*1.6,z:P.z+Math.cos(IS.pl.g.rotation.y)*1.6};
    F.bob.x=lerp(F.to.x,near.x,u*.8)+(F.thrash?Math.sin(F.t*23)*.18:0);F.bob.z=lerp(F.to.z,near.z,u*.8)+(F.thrash?Math.cos(F.t*19)*.18:0);F.bob.y=-.08;
    F.sh.x=F.bob.x;F.sh.z=F.bob.z;
    if(F.thrash&&Math.random()<dt*12)splash3(F.bob.x,F.bob.z,2,c.monster,.6);
    if(Math.random()<dt*2)ripple(F.bob.x,F.bob.z);
    const rm=$('#reelMsg');rm.textContent=c.monster?(F.thrash?'정체불명의 괴력! 손을 떼요!':'잠시 힘이 빠졌다… 지금 감아요!'):(F.thrash?'날뛴다! 손을 떼서 버텨요':'잠잠하다. 지금 꾹 눌러 감아요!');rm.className=F.thrash?'bad':'good';
    $('#reelP').style.width=`${u*100}%`;$('#reelT').style.width=`${clamp(F.Tn,0,100)}%`;$('#reelTbar').classList.toggle('warn',F.Tn>75);
    if(F.Tn>=100){sfx('snap');vib([220,60,140]);toast('줄이 끊어졌다! 날뛸 때는 손을 떼서 장력을 낮춰요.');splash3(F.bob.x,F.bob.z,14);shakeCam(.25);endFishing();return;}
    if(F.P<=0){toast(c.monster?'거대한 그림자가 사라졌다…':josa(c.sp.name,'이','가')+' 도망쳤다…');endFishing();return;}
    if(F.P>=100){$('#reel').hidden=true;F.t=0;IS.shadow.visible=false;IS.line.visible=false;IS.bob.visible=false;
      if(c.monster){F.mode='encounter';sfx('monster');shakeCam(1.2);$('#vignette').classList.add('on');splash3(F.bob.x,F.bob.z,46,true,1.6);
        const MP=buildMonster(c.m);curveAll(MP.g);const dx=F.bob.x-P.x,dz=F.bob.z-P.z,dl=Math.hypot(dx,dz)||1,md=c.m.kind==='kraken'?9:c.m.kind==='shark'?11:9.5;const ws=monWaterSpot(P,F.bob,dx/dl,dz/dl,md,c.m.size),mx=ws.x,mz=ws.z;if(ws.small)MP.g.scale.multiplyScalar(ws.small);MP.g.position.set(mx,-5,mz);IS.sc.add(MP.g);F.mon=MP;F.monPos={x:mx,z:mz};
        banner(`괴물이 나타났다!<small>${c.m.name}</small>`,'danger',2000);}
      else{F.mode='landed';sfx('catch');vib([40,30,40,30,140]);banner(`${josa(c.sp.name,'을','를')} 잡았다!`,'',1800);splash3(F.bob.x,F.bob.z,20,false,1.2);const fm=buildFish(c.sp,c.cm);curveAll(fm);fm.position.set(F.bob.x,0,F.bob.z);IS.sc.add(fm);F.fishMesh=fm;F.from={x:F.bob.x,z:F.bob.z};}
      updateUseBtn();}}
  else if(F.mode==='landed'){const u=clamp(F.t/.7,0,1),fm=F.fishMesh;const H=new THREE.Vector3();IS.pl.held.getWorldPosition(H);
    fm.position.set(lerp(F.from.x,H.x,u),lerp(0,H.y,u)+Math.sin(u*Math.PI)*2.5,lerp(F.from.z,H.z,u));fm.rotation.x+=dt*14;
    if(u>=1){IS.sc.remove(fm);IS.pl.held.add(fm);fm.position.set(0,0,0);fm.rotation.set(0,Math.PI/2,0);IS.heldFish=fm;F.mode='hold';F.t=0;
      banner(`${josa(F.catch.sp.name,'을','를')} 낚았다!<small>${F.catch.cm} cm</small>`,'',1500);}}
  else if(F.mode==='hold'){if(IS.heldFish)IS.heldFish.rotation.z=Math.sin(F.t*10)*.15;if(F.t>1.4&&!F.shown){F.shown=true;showCatch(F.catch);}}
  else if(F.mode==='encounter'){const MP=F.mon;const u=clamp(F.t/1.4,0,1);MP.g.position.x=F.monPos.x;MP.g.position.z=F.monPos.z;MP.g.position.y=lerp(-5,({kraken:-.4,crab:-.95,jelly:-.9}[MP.kind]??.2),1-Math.pow(1-u,3));MP.g.lookAt(P.x,MP.g.position.y,P.z);animMonster(MP,IS.t,.8);
    if(F.t>2.1&&!F.shown){F.shown=true;startBattle(F.catch.m,MP);}}
  // 찌 · 줄 · 그림자
  if(F.mode==='cast'||F.mode==='wait'||F.mode==='bite'||F.mode==='reel'){
    IS.bob.visible=true;const dip=(F.dip||0)*.22;const wy=F.mode==='cast'?0:IS.water.position.y+waveH(F.bob.x,F.bob.z,IS.t)*waveAmp(F.bob.x,F.bob.z);IS.bob.position.set(F.bob.x,F.bob.y+wy-dip+(F.mode==='wait'?Math.sin(IS.t*3)*.03:0),F.bob.z);
    const pa=IS.line.geometry.attributes.position;const sag=F.mode==='reel'?(1-clamp(F.Tn/100,0,1))*.6:F.mode==='cast'?0:.7;
    for(let i=0;i<=16;i++){const u=i/16;pa.setXYZ(i,lerp(tip.x,F.bob.x,u),lerp(tip.y,IS.bob.position.y+.2,u)-Math.sin(u*Math.PI)*sag,lerp(tip.z,F.bob.z,u));}
    pa.needsUpdate=true;IS.line.visible=true;IS.line.material.color.set(F.mode==='reel'&&F.Tn>75?0xe0402c:0x5a4632);
    if(F.sh&&F.mode!=='cast'){const s=F.sh;const bx=s.bump*.25;const ddx=F.to.x-s.x,ddz=F.to.z-s.z;if(Math.hypot(ddx,ddz)>.05)s.ang=Math.atan2(ddx,ddz);const ang=s.ang||0;const shx=s.x+Math.sin(ang)*bx,shz=s.z+Math.cos(ang)*bx;// 물결 위로 따라 올라가서 수면에 가려지지 않아요
      IS.shadow.position.set(shx,IS.water.position.y+waveH(shx,shz,IS.t)*waveAmp(shx,shz)+.07,shz);IS.shadow.rotation.z=ang+Math.PI;}}
  F.dip=Math.max(0,(F.dip||0)-dt*2.5);
}
function updateUseBtn(){
  const b=$('#useBtn');b.classList.remove('alert','reel');
  const m={cast:'휘익—',wait:'입질 기다리는 중… (누르면 줄 걷기)',bite:'지금 눌러요!',reel:'꾹 누르면 감기 · 떼면 풀기',landed:'낚았다!',hold:'낚았다!',encounter:'괴물이다!'}[F.mode];
  if(m)b.textContent=m;if(F.mode==='bite')b.classList.add('alert');if(F.mode==='reel')b.classList.add('reel');
}

