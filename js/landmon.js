'use strict';
/* ================= 섬 괴물: 돌아다니다 보면 가끔(약 10%) 곤충 괴물 · 동물 괴물이 튀어나와요 ================= */
// 전투는 낚시 괴물과 같은 턴제 전투(battle.js)를 써요. 땅 위에 서 있다는 점만 달라요.
const LAND_MON=[
  // 곤충 괴물
  {id:'kingbee',name:'독침 여왕벌',type:'bug',bug:'bee',scale:4.2,fly:1.1,size:1.5,hp:80,atk:10,gold:150,xp:50,isl:['home','bloom','tropical'],trophy:'여왕벌의 독침',
    moves:[{t:'hit',n:'독침 찌르기',m:1,w:5},{t:'multi',n:'연속 쏘기',hits:3,m:.42,w:3},{t:'blind',n:'꽃가루 뿌리기',m:.4,w:2}],desc:'벌집을 지키는 집채만 한 여왕벌.'},
  {id:'mantis',name:'사마귀 검객',type:'bug',bug:'orchidmantis',tint:0x5ab84a,scale:4,size:1.1,hp:95,atk:12,gold:170,xp:60,isl:['home','bloom'],trophy:'사마귀의 낫',
    moves:[{t:'hit',n:'낫 베기',m:1,w:5},{t:'multi',n:'쌍낫 연속 베기',hits:2,m:.65,w:3},{t:'charge',n:'낫을 높이 치켜든다',big:'일격 베기',w:2}],desc:'풀숲에 숨어 있다가 두 낫을 휘두르는 검객.'},
  {id:'stagking',name:'집게 사슴벌레 대장',type:'bug',bug:'stag',scale:4.4,size:.8,hp:110,atk:11,gold:180,xp:65,isl:['home','tropical'],trophy:'거대한 집게',
    moves:[{t:'hit',n:'집게 물기',m:1,w:5},{t:'stun',n:'집게로 꽉 조이기',m:.6,w:3},{t:'charge',n:'집게를 낮게 벌린다',big:'들어 던지기',w:2}],desc:'나무만 한 집게로 무엇이든 집어 올린다.'},
  {id:'herc',name:'황금뿔 장수풍뎅이',type:'bug',bug:'hercules',scale:4,size:.85,hp:130,atk:12,gold:220,xp:75,isl:['tropical'],trophy:'황금 뿔 조각',
    moves:[{t:'hit',n:'뿔 박치기',m:1,w:5},{t:'charge',n:'뒤로 물러나 힘을 모은다',big:'뿔 돌진',w:2},{t:'heal',n:'나무 수액 빨기',amt:.15,w:2}],desc:'햇빛에 뿔이 금빛으로 번쩍이는 숲의 왕.'},
  {id:'lavabeetle',name:'용암 풍뎅이',type:'bug',bug:'firebeetle',scale:4.4,size:.85,hp:140,atk:15,gold:260,xp:90,isl:['volcano'],trophy:'식은 용암 껍질',
    moves:[{t:'hit',n:'불뿔 박치기',m:1,w:4},{t:'spikes',n:'껍질이 시뻘겋게 달아오른다',w:3},{t:'charge',n:'몸에서 연기가 피어오른다',big:'용암 폭발',w:2}],desc:'등껍질 아래로 용암이 흐르는 풍뎅이.'},
  {id:'icestag',name:'얼음 집게벌레',type:'bug',bug:'stag',tint:0x8cc8f0,scale:4.4,size:.8,hp:115,atk:11,gold:200,xp:70,isl:['ice'],trophy:'얼음 집게',
    moves:[{t:'hit',n:'얼음 집게',m:1,w:5},{t:'spikes',n:'얼음 가시 갑옷',w:2},{t:'stun',n:'꽁꽁 얼려 버리기',m:.6,w:3}],desc:'껍질이 얼음처럼 투명한 눈꽃 섬의 집게벌레.'},
  // 동물 괴물
  {id:'rageboar',name:'광폭 멧돼지',type:'ani',ani:'boar',tint:0x5a3a28,scale:2.4,size:1,hp:120,atk:13,gold:200,xp:70,isl:['home','bloom'],trophy:'광폭 멧돼지의 엄니',
    moves:[{t:'hit',n:'엄니 들이받기',m:1,w:5},{t:'charge',n:'앞발로 땅을 긁는다',big:'전력 돌진',w:2},{t:'multi',n:'마구 짓밟기',hits:2,m:.6,w:3}],desc:'화가 나면 바위도 들이받는 멧돼지.'},
  {id:'shadowwolf',name:'그림자 늑대',type:'ani',ani:'fox',tint:0x3a3448,scale:2.4,size:1,hp:105,atk:14,gold:210,xp:75,isl:['home'],trophy:'그림자 송곳니',
    moves:[{t:'hit',n:'물어뜯기',m:1,w:5},{t:'multi',n:'연속 물기',hits:2,m:.6,w:3},{t:'blind',n:'어둠의 울부짖음',m:.4,w:2}],desc:'어둠 속에서 눈만 빛나는 늑대.'},
  {id:'lizking',name:'불꽃 왕도마뱀',type:'ani',ani:'lizard',tint:0xd8502a,scale:3,size:.8,hp:120,atk:14,gold:230,xp:80,isl:['volcano','tropical'],trophy:'왕도마뱀의 비늘',
    moves:[{t:'hit',n:'꼬리 후려치기',m:1,w:5},{t:'multi',n:'불씨 뱉기',hits:3,m:.4,w:3},{t:'heal',n:'뜨거운 바위에서 일광욕',amt:.15,w:2}],desc:'입에서 불씨를 튀기는 커다란 도마뱀.'},
  {id:'snowfox',name:'눈보라 여우',type:'ani',ani:'fox',tint:0xf4f8ff,scale:2.4,size:1,hp:100,atk:11,gold:190,xp:65,isl:['ice'],trophy:'눈꽃 여우 꼬리털',
    moves:[{t:'hit',n:'할퀴기',m:1,w:5},{t:'stun',n:'얼음 숨결',m:.6,w:3},{t:'multi',n:'눈보라 연타',hits:3,m:.4,w:2}],desc:'눈보라와 함께 나타나는 새하얀 여우.'},
  {id:'frostram',name:'서리뿔 설양',type:'ani',ani:'sheep',tint:0xdfeeff,scale:2.6,size:1.1,hp:130,atk:12,gold:210,xp:70,isl:['ice'],trophy:'서리 양털',
    moves:[{t:'hit',n:'뿔 박치기',m:1,w:5},{t:'charge',n:'뒷걸음질 친다',big:'서리 돌진',w:2},{t:'heal',n:'눈 속에서 낮잠',amt:.15,w:2}],desc:'털 속에 얼음 결정이 박힌 커다란 양.'}
];
LAND_MON.forEach(m=>{m.land=true;m.kind='land';m.w=1;});
const LMBY=Object.fromEntries(LAND_MON.map(m=>[m.id,m]));
const LM_CHANCE=.22,LM_EVERY=5,LM_COOL=15;// 5초 걸을 때마다 22% 확률로 덤벼들고, 한 번 나오면 15초 쉬어요

function lmModel(m){
  const base=m.ani?makeAnimal(m.ani):makeBugMesh(BUGBY[m.bug]);
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);body.add(base);body.scale.setScalar(m.scale);
  const mats=[],tint=m.tint!=null?new THREE.Color(m.tint):null,glow=new THREE.Color(m.id==='lavabeetle'||m.id==='lizking'?0x5a1a08:m.isl.includes('ice')?0x0a2440:0x3a0a14);
  base.traverse(o=>{if(!o.isMesh||!o.material)return;o.material=o.material.clone();const mt=o.material;
    if(tint&&mt.color&&mt.color.getHSL({}).l>.08)mt.color.lerp(tint,tint.getHSL({}).l>.85?.92:.6);if(mt.emissive)mt.emissive.copy(glow);mats.push(mt);o.castShadow=true;});
  // 발밑에 불길한 기운 (보라빛 고리)
  const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.5,32),new THREE.MeshBasicMaterial({color:m.isl.includes('ice')?0x7ad0ff:0xb03aff,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.06;ring.scale.setScalar(m.scale*.42);g.add(ring);
  curveAll(g);
  return{g,body,mats,ring,kind:'land',size:m.size,legs:base.userData.legs||[],wings:base.userData.wings||[],fly:m.fly||0};
}
function lmPose(MP,x,z,face,t,walk,y0){
  const gy=Math.max(hgt(x,z),.02);MP.g.position.set(x,gy,z);if(face!=null)MP.g.rotation.y=face;
  MP.body.position.y=(MP.fly?MP.fly+Math.sin(t*3)*.25:Math.abs(Math.sin(walk*.5))*.08)+(y0||0);
  for(const l of MP.legs)if(l.userData&&l.userData.sd!=null)l.rotation.x=Math.sin(walk+(l.userData.i||0)*1.6+(l.userData.sd>0?Math.PI:0))*.35;
  MP.legs.forEach((l,i)=>{if(!(l.userData&&l.userData.sd!=null))l.rotation.x=Math.sin(walk+(i%2?Math.PI:0))*.5;});
  for(const w of MP.wings)w.rotation.z=(w.userData.sd||1)*Math.sin(t*55)*.8;
  MP.ring.material.opacity=.3+.2*Math.sin(t*4);MP.ring.rotation.z=t*.6;
}

/* ---------- 출현 ---------- */
function lmCanRoll(){
  return IS.ready&&!B&&F.mode==='idle'&&IS.mode!=='interior'&&!IS.sailing&&!IS.ride&&!IS.drive&&!IS.cable&&!IS.rail&&!onBridge(IS.pl.g.position.x,IS.pl.g.position.z)&&!IS.swim&&!IS.fainted&&!IS.build&&!IS.sit&&
    $('#modal').hidden&&!(typeof CU!=='undefined'&&CU.open)&&typeof view!=='undefined'&&view==='island';
}
function lmSpawn(){
  const pool=LAND_MON.filter(m=>m.isl.includes(CUR.id));if(!pool.length)return false;
  const m=pool[Math.floor(Math.random()*pool.length)],P=IS.pl.g.position;
  for(let k=0;k<24;k++){const a=Math.random()*Math.PI*2,d=rand(8,11),x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;
    if(hgt(x,z)<LAND-.2||onPier(x,z)||onBridge(x,z)||islandR(x,z)>CUR.R-1)continue;
    const MP=lmModel(m);IS.sc.add(MP.g);IS.lm={m,MP,x,z,t:0,walk:0,state:'come',bang:0};lmPose(MP,x,z,Math.atan2(P.x-x,P.z-z),IS.t,0);
    sfx('monster');shakeCam(.15);banner(`⚠ ${m.name} 출현!`,'',1600);
    toast(`${josa(m.name,'이','가')} 다가와요! 맞서 싸우거나, 달려서(Shift) 멀리 도망쳐요.`);return true;}
  return false;
}
function lmRemove(){const L=IS.lm;if(!L)return;if(!B||B.MP!==L.MP)IS.sc.remove(L.MP.g);IS.lm=null;}
function updLandMon(dt){
  if(!IS.ready||!IS.pl)return;const P=IS.pl.g.position;
  IS.lmCool=Math.max(0,(IS.lmCool??20)-dt);
  const L=IS.lm;
  if(L){
    if(L.state==='battle'){if(!B){IS.lm=null;IS.lmCool=LM_COOL;}return;}
    L.t+=dt;const dx=P.x-L.x,dz=P.z-L.z,d=Math.hypot(dx,dz)||1;
    const blocked=IS.mode==='interior'||IS.sailing||IS.ride||IS.drive||IS.cable||IS.rail||IS.swim||IS.fainted||!$('#modal').hidden;
    if(L.state==='leave'||blocked||d>17||L.t>22){// 포기하고 돌아가요
      if(L.state!=='leave'){L.state='leave';L.lt=0;if(!blocked)toast(`${josa(L.m.name,'이','가')} 포기하고 돌아갔어요. 휴!`);}
      L.lt+=dt;L.x-=dx/d*4*dt;L.z-=dz/d*4*dt;L.walk+=dt*10;lmPose(L.MP,L.x,L.z,Math.atan2(-dx,-dz),IS.t,L.walk,-L.lt*.9);
      L.MP.g.scale.setScalar(Math.max(.01,1-L.lt*.6));if(L.lt>1.6){lmRemove();IS.lmCool=LM_COOL;}return;}
    const sp=L.t<.8?0:3.3;// 처음엔 잠깐 노려봐요
    if(d>2.7){const nx=L.x+dx/d*sp*dt,nz=L.z+dz/d*sp*dt;if(hgt(nx,nz)>LAND-.6){L.x=nx;L.z=nz;}L.walk+=dt*sp*3;}
    lmPose(L.MP,L.x,L.z,Math.atan2(dx,dz),IS.t,L.walk);
    L.bang-=dt;if(L.bang<=0){L.bang=1.2;pop('!','#ff5a4a',L.x,L.MP.g.position.y+2.2+(L.MP.fly||0),L.z,true);}
    if(d<=2.7&&lmCanRoll()){// 붙잡혔다! 전투 시작
      L.state='battle';const a=Math.atan2(L.x-P.x,L.z-P.z),md=3.4;F.monPos={x:P.x+Math.sin(a)*md,z:P.z+Math.cos(a)*md};
      lmPose(L.MP,F.monPos.x,F.monPos.z,a+Math.PI,IS.t,0);startBattle(L.m,L.MP);}
    return;}
  // 돌아다니는 동안만 주사위를 굴려요
  const lp=IS.lmLast||(IS.lmLast={x:P.x,z:P.z});const moved=Math.hypot(P.x-lp.x,P.z-lp.z);lp.x=P.x;lp.z=P.z;
  if(S.lmOff||moved<.01||moved>3||IS.lmCool>0||!lmCanRoll()||hgt(P.x,P.z)<LAND-.3)return;
  IS.lmWalk=(IS.lmWalk||0)+dt;if(IS.lmWalk<LM_EVERY)return;IS.lmWalk=0;
  if(Math.random()<LM_CHANCE)lmSpawn();
}
/* ---------- 섬을 돌아다니는 괴물: 늘 몇 마리씩 어슬렁거리다가, 나를 보면 쫓아오고 부딪히면 전투! ---------- */
const ROAM_RESPAWN=35;
const roamN=()=>CUR&&CUR.home?4:3;
function roamSpot(){const P=IS.pl?IS.pl.g.position:{x:SPAWN.x,z:SPAWN.z};
  for(let k=0;k<120;k++){const x=(Math.random()-.5)*CUR.R*1.7,z=(Math.random()-.5)*CUR.R*1.7,h=hgt(x,z);
    if(h<LAND-.05||h>LAND+.5||islandR(x,z)>CUR.R-3||onPier(x,z)||onBridge(x,z))continue;
    if(Math.hypot(x-P.x,z-P.z)<16||CUR.home&&Math.hypot(x-SPAWN.x,z-SPAWN.z)<11)continue;
    if(CUR.pond&&pondD(x,z)<CUR.pond.r+1.5)continue;return{x,z};}
  return null;}
function spawnRoamer(){
  const pool=LAND_MON.filter(m=>m.isl.includes(CUR.id));if(!pool.length)return;const p=roamSpot();if(!p)return;
  const m=pool[Math.floor(Math.random()*pool.length)],MP=lmModel(m);IS.sc.add(MP.g);
  const r={m,MP,x:p.x,z:p.z,hx:p.x,hz:p.z,tx:p.x,tz:p.z,wait:rand(0,3),walk:0,face:Math.random()*6.28,alert:0,seen:false};
  lmPose(MP,r.x,r.z,r.face,IS.t,0);(IS.roam=IS.roam||[]).push(r);}
function clearRoamers(){for(const r of IS.roam||[])IS.sc.remove(r.MP.g);IS.roam=[];IS.roamWait=ROAM_RESPAWN;}
function roamOK(x,z){return hgt(x,z)>LAND-.3&&!onPier(x,z)&&!onBridge(x,z)&&islandR(x,z)<CUR.R-1.5;}
function updRoamers(dt){
  if(!IS.roam||IS.mode==='interior'||S.lmOff)return;const P=IS.pl.g.position,t=IS.t;
  if(IS.roam.length<roamN()){IS.roamWait=(IS.roamWait??0)-dt;if(IS.roamWait<=0){spawnRoamer();IS.roamWait=ROAM_RESPAWN;}}
  const free=lmCanRoll()&&!IS.lm&&hgt(P.x,P.z)>LAND-.3;
  for(const r of IS.roam.slice()){
    const dx=P.x-r.x,dz=P.z-r.z,dp=Math.hypot(dx,dz)||1;if(dp>60)continue;let sp=0,face=r.face;
    if(free&&dp<7.5){// 나를 발견! 잠깐 노려보다가 쫓아와요
      if(!r.seen){r.seen=true;r.alert=0;sfx('monster');pop('!','#ff5a4a',r.x,r.MP.g.position.y+2.4+(r.MP.fly||0),r.z,true);toast(`${josa(r.m.name,'이','가')} 나를 발견했어요! 부딪히면 전투가 시작돼요.`);}
      r.alert+=dt;face=Math.atan2(dx,dz);sp=r.alert<.6?0:3.2;r.tx=P.x;r.tz=P.z;}
    else{if(r.seen&&dp>11)r.seen=false;// 멀어지면 다시 어슬렁
      r.wait-=dt;if(r.wait<=0&&Math.hypot(r.tx-r.x,r.tz-r.z)<.4){for(let k=0;k<8;k++){const tx=r.hx+rand(-7,7),tz=r.hz+rand(-7,7);if(roamOK(tx,tz)){r.tx=tx;r.tz=tz;break;}}r.wait=rand(2,5);}
      const dl=Math.hypot(r.tx-r.x,r.tz-r.z);if(dl>.4&&r.wait<1.6){sp=1.3;face=Math.atan2(r.tx-r.x,r.tz-r.z);}}
    if(sp>0){const ux=Math.sin(face),uz=Math.cos(face),nx=r.x+ux*sp*dt,nz=r.z+uz*sp*dt;if(roamOK(nx,nz)){r.x=nx;r.z=nz;}else{r.tx=r.x;r.tz=r.z;}r.walk+=dt*sp*3;}
    r.face+=Math.atan2(Math.sin(face-r.face),Math.cos(face-r.face))*Math.min(1,dt*8);
    lmPose(r.MP,r.x,r.z,r.face,t,r.walk);
    if(free&&dp<1.9){// 쾅! 부딪혔다 → 전투
      IS.roam.splice(IS.roam.indexOf(r),1);IS.roamWait=ROAM_RESPAWN;
      IS.lm={m:r.m,MP:r.MP,x:r.x,z:r.z,t:0,walk:0,state:'battle',bang:0};
      const a=Math.atan2(r.x-P.x,r.z-P.z),md=3.4;F.monPos={x:P.x+Math.sin(a)*md,z:P.z+Math.cos(a)*md};
      shakeCam(.3);sfx('hit');lmPose(r.MP,F.monPos.x,F.monPos.z,a+Math.PI,t,0);startBattle(r.m,r.MP);break;}}
}
// 전투 중 자세: 땅 위에서 덤벼들고, 쓰러지면 옆으로 넘어져 사라져요
function lmBattlePose(dt){
  const P=IS.pl.g.position,MP=B.MP,lu=Math.sin(B.mLunge*Math.PI),dx=P.x-B.mx,dz=P.z-B.mz,d=Math.hypot(dx,dz)||1;
  const x=B.mx+dx/d*lu*d*.45,z=B.mz+dz/d*lu*d*.45;
  B.lmWalk=(B.lmWalk||0)+dt*(B.mLunge>0?14:2);
  lmPose(MP,x,z,Math.atan2(dx,dz),IS.t,B.lmWalk);
  if(B.sink>0){B.sink=Math.min(1,B.sink+dt*.8);MP.body.rotation.z=B.sink*1.5;MP.g.scale.setScalar(Math.max(.01,1-B.sink*.85));}
}
function lmWin(){
  const m=B.m;sfx('win');const rg=Math.round(m.gold*B.ms.reward),rx=Math.round(m.xp*B.ms.reward);S.gold+=rg;const lv=gainXp(rx);
  S.ldex=S.ldex||{};S.ldex[m.id]=(S.ldex[m.id]||0)+1;const first=S.ldex[m.id]===1;save();
  const got=Object.keys(S.ldex).length,lmN=+museum().lmon[m.id]||0,lmFull=lmN>=MU_MON_MAX;
  openModal(`<h2>${josa(m.name,'을','를')} 물리쳤다!</h2><p class="hint">${m.desc}</p>
    <div class="facts"><div><span>보상</span><b>+${fmt(rg)} G</b></div><div><span>경험치</span><b>+${rx}</b></div><div><span>전리품</span><b style="font-size:14px">${m.trophy}</b></div></div>
    ${first?`<span class="new">새로운 섬 괴물을 물리쳤어요! (섬 괴물 ${got}/${LAND_MON.length})</span>`:''}${lv?`<span class="new">레벨 업! Lv.${S.level} · 체력과 공격력이 올랐다.</span>`:''}
    ${lmFull?`<span class="new">섬 괴물관 우리에 이미 ${MU_MON_MAX}마리가 있어요.</span>`:`<span class="new">기절한 괴물을 붙잡았다! 아쿠아리움 섬 괴물관 우리에 넣을 수 있어요.</span>`}
    <div class="btns">${lmFull?'':`<button class="btn primary" id="mAq">🐗 아쿠아리움에 넣기 (${lmN+1}/${MU_MON_MAX})</button>`}<button class="btn${lmFull?' primary':''}" id="mOk">계속 탐험하기</button></div>`,'win');
  $('#mOk').onclick=()=>{closeModal();endBattle();};B.turn='end';
  const aq=$('#mAq');if(aq)aq.onclick=()=>{museum().lmon[m.id]=lmN+1;S.gold+=100;save();sfx('win');toast(`${josa(m.name,'이','가')} 아쿠아리움 섬 괴물관으로 옮겨졌어요! (${lmN+1}/${MU_MON_MAX}) +100 G`);closeModal();endBattle();};
}
function lmLose(){
  const m=B.m;sfx('lose');S.hp=maxHp();save();
  openModal(`<h2>정신을 잃었다…</h2><p>${josa(m.name,'에게','에게')} 당해 쓰러졌다. 정신을 차려 보니 ${CUR.home?'집 앞':'부두'}이었다. 골드는 그대로다.</p>
    <div class="facts"><div><span>잃은 골드</span><b>없음</b></div><div><span>남은 체력</span><b>${S.hp}</b></div><div><span>조언</span><b style="font-size:13px">무기를 강화하거나 회복약을 챙겨요</b></div></div>
    <div class="btns"><button class="btn primary" id="mOk">다시 일어서기</button></div>`);
  $('#mOk').onclick=()=>{closeModal();endBattle();if(CUR.home)IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);else IS.pl.g.position.set(0,.99,CUR.pier0+1.5);};B.turn='end';
}
// 섬을 옮기면 쫓아오던 괴물은 사라져요
{const _bw=buildWorld;buildWorld=function(id){if(IS.lm&&IS.lm.state!=='battle')lmRemove();IS.lm=null;IS.lmCool=20;clearRoamers();const r=_bw.apply(this,arguments);
  for(let i=0;i<roamN();i++)spawnRoamer();
  if(id==='home'&&IS.ready&&!RG.pre&&S.bcDay!==S.day)setTimeout(()=>morningBroadcast(),3800);// 돌아오면 못 들은 아침 방송
  return r;};}
{const _uw=updWild;updWild=function(dt){_uw(dt);updLandMon(dt);updRoamers(dt);};}
