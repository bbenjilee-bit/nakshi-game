'use strict';
/* ================= 수영 · 잠수 · 해산물 =================
   바닷가에서 바다를 보고 E → 풍덩 뛰어들어 헤엄쳐요. 물 위에 보글보글 거품이 올라오는 곳이 해산물이 있는 자리예요.
   그 위에서 E(또는 스페이스 · 클릭)로 잠수하면 물속으로 들어가고, 닿으면 잡아요. 빠른 녀석은 도망가니 쫓아가요.
   뭍 가까이에서 E를 누르면 올라와요. */
const SEA=[
  {id:'wakame',name:'미역',kind:'weed',sz:'m',spd:0,price:60,col:0x3a6a2a,col2:0x5a8a3a,w:10,desc:'바닷속에서 하늘하늘. 생일엔 미역국!'},
  {id:'urchin',name:'성게',kind:'urchin',sz:'s',spd:0,price:300,col:0x2a1a3a,col2:0xe8a040,w:8,desc:'가시투성이지만 속은 노랗고 고소해요.'},
  {id:'starfish',name:'불가사리',kind:'star',sz:'s',spd:0,price:150,col:0xe8703a,col2:0xf2a060,w:9,desc:'팔이 다섯 개. 잘려도 다시 자라요.'},
  {id:'oyster',name:'굴',kind:'clam',sz:'s',spd:0,price:350,col:0x8a8a80,col2:0xd8d4c8,w:8,desc:'바위에 딱 붙어 사는 바다의 우유.'},
  {id:'scallop',name:'가리비',kind:'scallop',sz:'m',spd:1,price:600,col:0xe08a5a,col2:0xf2c09a,w:7,desc:'껍데기를 여닫으며 뽕뽕 헤엄쳐요.'},
  {id:'turban',name:'소라',kind:'shell',sz:'s',spd:1,price:450,col:0x6a5a4a,col2:0xd8b090,w:7,desc:'뿔 달린 껍데기. 귀에 대면 바다 소리가 들려요.'},
  {id:'abalone',name:'전복',kind:'abalone',sz:'m',spd:1,price:1200,col:0x5a6a5a,col2:0x9ad0c8,w:4,desc:'껍데기 안쪽이 무지갯빛으로 반짝여요.'},
  {id:'seacuc',name:'해삼',kind:'cucumber',sz:'m',spd:1,price:500,col:0x4a3a2a,col2:0x6a5a3a,w:7,desc:'느릿느릿 바닥을 기어 다녀요. 오돌토돌.'},
  {id:'squirt',name:'멍게',kind:'squirt',sz:'s',spd:0,price:400,col:0xd8402a,col2:0xf2804a,w:7,desc:'울퉁불퉁 빨간 바다의 파인애플.'},
  {id:'barnacle',name:'거북손',kind:'barnacle',sz:'s',spd:0,price:550,col:0x6a6a58,col2:0xc8c0a0,w:5,desc:'거북이 발을 닮았어요. 바위틈에 모여 살아요.'},
  {id:'moonjelly',name:'보름달물해파리',kind:'jelly',sz:'s',spd:1,price:200,col:0xd8e8f8,col2:0xf2b8d8,w:7,desc:'둥실둥실. 가운데에 네 잎 클로버 무늬.',night:1},
  {id:'shrimp',name:'단새우',kind:'shrimp',sz:'s',spd:2,price:700,col:0xf28a6a,col2:0xf8c0a8,w:6,desc:'톡톡 튀어 도망가요. 달콤한 맛.'},
  {id:'swimcrab',name:'꽃게',kind:'crab',sz:'m',spd:2,price:900,col:0x5a6aa8,col2:0xe0a070,w:6,desc:'노처럼 생긴 뒷다리로 헤엄쳐요.'},
  {id:'nakji',name:'낙지',kind:'octo',sz:'s',spd:2,price:1100,col:0xc8906a,col2:0xe8c0a0,w:5,desc:'갯벌의 인삼. 가늘고 긴 다리.'},
  {id:'octopus',name:'문어',kind:'octo',sz:'m',spd:2,price:1600,col:0xc8483a,col2:0xf2907a,w:4,desc:'똑똑한 바다의 숨바꼭질 선수. 먹물을 뿜고 도망가요.'},
  {id:'spoonworm',name:'개불',kind:'worm',sz:'m',spd:1,price:800,col:0xe88a8a,col2:0xf2b0b0,w:5,desc:'모래 속에 U자 굴을 파고 살아요.'},
  {id:'penshell',name:'키조개',kind:'pen',sz:'m',spd:0,price:1400,col:0x3a3028,col2:0x8a7a68,w:4,desc:'삼각형 커다란 조개. 관자가 쫄깃해요.'},
  {id:'mantis',name:'갯가재',kind:'shrimp',sz:'m',spd:3,price:2000,col:0x6aa86a,col2:0xd8c84a,w:3,desc:'주먹 한 방이 총알처럼 빨라요!',night:1},
  {id:'lobster',name:'바닷가재',kind:'lobster',sz:'l',spd:3,price:3200,col:0x2a3a6a,col2:0x4a5a8a,w:2,desc:'커다란 집게. 아주 재빨라요.'},
  {id:'snowcrab',name:'대게',kind:'crab',sz:'l',spd:2,price:3000,col:0xd86a3a,col2:0xf2c09a,w:4,desc:'다리가 대나무처럼 길쭉해요. 차가운 바다에 살아요.',isl:['ice']},
  {id:'gianclam',name:'대왕조개',kind:'clam',sz:'xl',spd:0,price:4500,col:0x8aa8b0,col2:0x3ac8b8,w:3,desc:'사람보다 무거운 조개. 입술이 파랗게 빛나요.',isl:['tropical']},
  {id:'seapig',name:'바다돼지',kind:'cucumber',sz:'s',spd:1,price:1800,col:0xf2b0c0,col2:0xf8d0d8,w:3,desc:'분홍색 해삼 친구. 다리가 꼬물꼬물.',isl:['ice','bloom']},
  {id:'firecoral',name:'불꽃해파리',kind:'jelly',sz:'m',spd:2,price:1500,col:0xf2603a,col2:0xf8c04a,w:4,desc:'뜨거운 섬 바다에서만 보이는 붉은 해파리.',isl:['volcano']}
];
const SEABY=Object.fromEntries(SEA.map(s=>[s.id,s]));
const SEA_SZ={s:.34,m:.52,l:.78,xl:1.05};
ITEMS.sea={n:'해산물',c:'#5fc0c8',type:'sea',stack:1};
const hexc=n=>'#'+n.toString(16).padStart(6,'0');
// 아이템 이름 · 색 · 값에 해산물을 더해요
{const _n=itemName,_c=itemColor,_p=itemPrice;
  itemName=function(it){return it&&it.k==='sea'?SEABY[it.d.id].name:_n(it);};
  itemColor=function(it){return it&&it.k==='sea'?hexc(SEABY[it.d.id].col2):_c(it);};
  itemPrice=function(it){return it&&it.k==='sea'?SEABY[it.d.id].price:_p(it);};
  const _r=releaseCreature;releaseCreature=function(it){if(it&&it.k==='sea'){playAnim('pick');gainXp(2);toast(`${josa(SEABY[it.d.id].name,'을','를')} 바다로 돌려보냈어요 (+2 XP)`);sfx('pop');return;}_r(it);};}

/* ---------- 물 판단 ---------- */
const seaWater=(x,z,d=-.3)=>hgt(x,z)<d&&islandR(x,z)>CUR.R-1&&!onPier(x,z)&&!onBridge(x,z)&&!onBoat(x,z);
const SWIM_FAR=58;// 섬에서 이만큼 넘게는 못 가요
function waterY(x,z){return (IS.water?IS.water.position.y:0)+waveH(x,z,IS.t)*waveAmp(x,z);}
// 바닷가에서 바다를 보고 있으면 "뛰어들기"
function swimSpot(){
  const P=IS.pl.g.position;
  const onP=onPier(P.x,P.z);if(!onP&&hgt(P.x,P.z)>LAND-.15)return null;// 모래사장 · 부두에서만
  const a=IS.pl.g.rotation.y,fx=Math.sin(a),fz=Math.cos(a);
  for(const d of[1,1.5,2.1,2.8]){const x=P.x+fx*d,z=P.z+fz*d;if(seaWater(x,z,-.4))return{kind:'swimin',x,z,alive:true};}
  return null;}
// 헤엄치다 뭍(또는 부두)으로 올라갈 자리
function swimShore(){
  const P=IS.pl.g.position,a=IS.pl.g.rotation.y;let best=null,bs=1e9;
  for(let i=0;i<16;i++){const an=i/16*Math.PI*2;for(const d of[.9,1.4,1.9]){const x=P.x+Math.sin(an)*d,z=P.z+Math.cos(an)*d;
    const ok=onPier(x,z)||(walkable(x,z)&&hgt(x,z)>-.15&&!onBoat(x,z));if(!ok)continue;
    let da=an-a;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));const sc=d+da*.8;if(sc<bs){bs=sc;best={kind:'swimout',x,z,alive:true};}}}
  return best;}

/* ---------- 들어가기 · 나오기 ---------- */
function startSwim(o){
  const P=IS.pl.g.position;if(IS.sit)setSit(false);IS.charge=null;$('#charge').hidden=true;
  IS.swim={t:0,dive:null,cd:0,stroke:0,jump:{t:0,fx:P.x,fz:P.z,fy:P.y,tx:o.x,tz:o.z}};
  IS.pl.g.rotation.order='YXZ';IS.pl.g.rotation.y=Math.atan2(o.x-P.x,o.z-P.z);showTool(null);
  if(IS.follower&&IS.follower.state==='tamed')toast(`${IS.follower.def.name}는 바닷가에서 기다려요.`);
  if(!S.swamOnce){S.swamOnce=1;setTimeout(()=>toast('풍덩! 보글보글 거품이 올라오는 곳 위에서 E(스페이스)로 잠수하면 해산물을 잡을 수 있어요. 뭍 가까이에서 E로 올라와요.'),700);}
}
function endSwim(o){
  const pl=IS.pl,P=pl.g.position;IS.swim=null;pl.g.rotation.x=0;pl.body.rotation.x=0;pl.armL.rotation.z=pl.armR.rotation.z=0;
  if(o){P.set(o.x,onPier(o.x,o.z)?1:Math.max(hgt(o.x,o.z),-.2),o.z);sfx('surface');splash3(P.x,P.z,8,false,.7);ripple(P.x,P.z,true);}
  restTool();}
function swimAct(){
  const W=IS.swim;if(!W||W.jump)return;
  const sh=swimShore();if(sh&&!W.dive){endSwim(sh);toast('뭍으로 올라왔어요');return;}
  if(W.dive||W.cd>0)return;
  W.dive={t:0,dur:2.8};sfx('dive');vib(30);const P=IS.pl.g.position;splash3(P.x,P.z,10,false,.8);ripple(P.x,P.z,true);
}
// 버튼 · 키 연결: 헤엄치는 동안 E · 스페이스 · 클릭은 모두 "잠수 / 올라가기"
{const _f=findTargets;findTargets=function(){
  if(IS.swim&&IS.mode!=='interior'){const sh=swimShore();IS.cur=IS.swim.dive?null:sh||{kind:'divehere',x:0,z:0,alive:true};IS.tcur=null;return;}
  _f();
  if(IS.mode!=='interior'&&!IS.sailing&&!IS.ride&&!IS.build&&!IS.place&&!IS.cur&&!IS.doorAnim){const sp=swimSpot();if(sp)IS.cur=sp;}};}
{const _e=eInfo;eInfo=function(o){if(o){if(o.kind==='swimin')return{t:'🏊 바다에 뛰어들기',ok:true};if(o.kind==='swimout')return{t:'🏖 뭍으로 올라가기',ok:true};if(o.kind==='divehere')return{t:IS.swim&&IS.swim.cd>0?'숨 고르는 중…':'🤿 잠수하기',ok:!(IS.swim&&IS.swim.cd>0)};}return _e(o);};}
{const _i=interact;interact=function(){const o=IS.cur;
  if(IS.swim){if(canAct())swimAct();return;}
  if(o&&o.kind==='swimin'){if(!canAct())return;startSwim(o);return;}
  _i();};}
{const _t=toolUse;toolUse=function(){if(IS.swim){if(canActBase())swimAct();return;}_t();};
 const _c=chargeStart;chargeStart=function(){if(IS.swim){if(canActBase())swimAct();return true;}return _c();};
 const _q=equip;equip=function(k){if(IS.swim){toast('헤엄칠 때는 도구를 쓸 수 없어요');return;}return _q(k);};}

/* ---------- 헤엄치기 ---------- */
function updSwim(dt,mi){
  const W=IS.swim,pl=IS.pl,P=pl.g.position;W.t+=dt;W.cd=Math.max(0,W.cd-dt);
  // 뛰어드는 포물선
  if(W.jump){const J=W.jump;J.t+=dt/.55;const k=Math.min(1,J.t);P.x=lerp(J.fx,J.tx,k);P.z=lerp(J.fz,J.tz,k);P.y=lerp(J.fy,waterY(P.x,P.z)-.6,k)+Math.sin(k*Math.PI)*1.1;
    pl.g.rotation.x=k*1.2;
    if(k>=1){W.jump=null;sfx('jumpin');vib(40);splash3(P.x,P.z,16,false,1.2);ripple(P.x,P.z,true);ripple(P.x+.4,P.z-.3);shakeCam&&shakeCam(.06);}
    return;}
  // 뭍으로 밀려 올라왔으면 (순간이동 등) 수영 끝
  if(!seaWater(P.x,P.z,-.12)&&!W.dive){const sh=swimShore();endSwim(sh||{x:P.x,z:P.z});return;}
  const D=W.dive;let mag=mi?mi.mag:0;
  if(D){D.t+=dt;if(D.t>=D.dur){W.dive=null;W.cd=.45;sfx('surface');splash3(P.x,P.z,8,false,.7);ripple(P.x,P.z,true);}}
  if(mag>.08){
    const y=IS.yaw,mx=(-Math.sin(y)*mi.fz+Math.cos(y)*mi.fx),mz=(-Math.cos(y)*mi.fz-Math.sin(y)*mi.fx),l=Math.hypot(mx,mz)||1;
    const sp=(D?(mi.run?3.5:2.5):(mi.run?4.6:3.1))*mag*dt;let nx=P.x+mx/l*sp,nz=P.z+mz/l*sp;
    const ok=(x,z)=>seaWater(x,z,-.25)&&islandR(x,z)<CUR.R+SWIM_FAR;
    if(!ok(nx,nz)){if(ok(nx,P.z))nz=P.z;else if(ok(P.x,nz))nx=P.x;else{nx=P.x;nz=P.z;if(islandR(P.x,P.z)>CUR.R+SWIM_FAR-3&&!W.farT){W.farT=4;toast('너무 멀리 가면 위험해요! 섬 쪽으로 돌아가요.');}}}
    P.x=nx;P.z=nz;const ty=Math.atan2(mx,mz);let d=ty-pl.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));pl.g.rotation.y+=d*Math.min(1,dt*7);
    W.stroke+=dt*(mi.run?8.5:6)*mag;
    // 팔을 한 번 저을 때마다 첨벙!
    const ph=Math.floor(W.stroke/Math.PI);if(ph!==W.sph){W.sph=ph;if(!D){sfx('swim',{run:mi.run});const a=pl.g.rotation.y,s=ph%2?1:-1;splash3(P.x+Math.cos(a)*.35*s+Math.sin(a)*.4,P.z-Math.sin(a)*.35*s+Math.cos(a)*.4,mi.run?6:4,false,.6);if(ph%2)ripple(P.x,P.z);}else if(Math.random()<.5)sfx('bubble');}
  }else W.stroke+=dt*1.6;// 제자리 헤엄: 천천히 팔다리 휘젓기
  if(W.farT)W.farT=Math.max(0,W.farT-dt);
  // 높이: 물 위에선 머리만 내밀고 둥실, 잠수하면 쑥 들어가요
  const wy=waterY(P.x,P.z),dk=D?Math.sin(Math.min(1,D.t/.35)*Math.PI/2)*(D.t>D.dur-.35?(D.dur-D.t)/.35:1):0;
  P.y=lerp(P.y,wy-.42-dk*1.5+Math.sin(W.t*2.2)*.04,Math.min(1,dt*8));
  pl.g.rotation.x=lerp(pl.g.rotation.x,(mag>.08?1.15:.75)+dk*.45,Math.min(1,dt*5));
  if(D&&Math.random()<dt*7){seaBubble(P.x+rand(-.3,.3),P.z+rand(-.3,.3),.6);}
  if(!D&&mag<.08&&Math.random()<dt*.8)ripple(P.x,P.z);
  if(D)seaCatchCheck();
}
// 팔다리 자세 (걷기 자세를 덮어써요)
function swimPose(pl,dt){
  const W=IS.swim;if(!W)return;const s=W.stroke,D=W.dive;
  if(W.jump){pl.armL.rotation.x=pl.armR.rotation.x=-2.9;pl.legL.rotation.x=pl.legR.rotation.x=.2;return;}
  if(D){// 잠수: 두 팔을 앞으로 모으고 개구리차기
    pl.armL.rotation.x=pl.armR.rotation.x=-2.8+Math.sin(s)*.5;pl.armL.rotation.z=-.3-Math.max(0,Math.sin(s))*.6;pl.armR.rotation.z=.3+Math.max(0,Math.sin(s))*.6;
    pl.legL.rotation.x=pl.legR.rotation.x=.5+Math.sin(s)*.45;}
  else{// 자유형: 팔을 번갈아 크게 돌리고, 발은 파닥파닥
    pl.armR.rotation.x=-(s%(Math.PI*2));pl.armL.rotation.x=-((s+Math.PI)%(Math.PI*2));pl.armL.rotation.z=-.15;pl.armR.rotation.z=.15;
    pl.legL.rotation.x=.25+Math.sin(s*2.2)*.4;pl.legR.rotation.x=.25-Math.sin(s*2.2)*.4;}
  pl.body.rotation.x=0;pl.body.rotation.y=Math.sin(s)*.12;
}

/* ---------- 거품 ---------- */
IS.seaBub=[];
function seaBubble(x,z,s=1){if(!IS.sc)return;const g=IS._bubG||(IS._bubG=new THREE.SphereGeometry(.11,8,6)),m=IS._bubM||(IS._bubM=curveMat(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false})));
  const b=new THREE.Mesh(g,m.clone());b.position.set(x,waterY(x,z)+.02,z);b.scale.setScalar(s*rand(.6,1.3));b.renderOrder=3;IS.sc.add(b);IS.seaBub.push({m:b,t:0,life:rand(.5,.9),x,z,s:b.scale.x});}
function updSeaBubbles(dt){for(let i=IS.seaBub.length-1;i>=0;i--){const b=IS.seaBub[i];b.t+=dt;const k=b.t/b.life;
  b.m.position.y=waterY(b.x,b.z)+.03+k*.08;b.m.scale.setScalar(b.s*(1+k*.6));b.m.material.opacity=.85*(1-k);
  if(k>=1){IS.sc.remove(b.m);b.m.material.dispose();IS.seaBub.splice(i,1);}}}

/* ---------- 바닷속 해산물 ---------- */
IS.seaC=[];
const seaPool=()=>SEA.filter(s=>(!s.isl||s.isl.includes(CUR.id))&&(!s.night||isNight()||Math.random()<.25));
function seaSpawnSpot(){
  for(let k=0;k<80;k++){const a=Math.random()*Math.PI*2,r=CUR.R+rand(5,30),x=Math.cos(a)*r,z=Math.sin(a)*r/1.12;
    if(!seaWater(x,z,-.55))continue;if(Math.abs(x)<4&&z>CUR.pier0-3&&z<CUR.pier1+3)continue;if(IS.boatOn&&Math.hypot(x-IS.boatPos.x,z-IS.boatPos.z)<4)continue;
    if(IS.seaC.some(c=>Math.hypot(c.x-x,c.z-z)<4))continue;return{x,z};}
  return null;}
function spawnSea(){
  const pool=seaPool();if(!pool.length)return;const tw=pool.reduce((a,s)=>a+s.w,0);let r=Math.random()*tw,d=pool[0];for(const s of pool){r-=s.w;if(r<=0){d=s;break;}}
  const p=seaSpawnSpot();if(!p)return;const sz=SEA_SZ[d.sz];
  const sh=new THREE.Mesh(IS._seaShG||(IS._seaShG=new THREE.CircleGeometry(1,20)),curveMat(new THREE.MeshBasicMaterial({color:0x0a2030,transparent:true,opacity:0,depthWrite:false})));
  sh.rotation.x=-Math.PI/2;sh.scale.set(sz*.75,sz,1);sh.renderOrder=2;IS.sc.add(sh);
  IS.seaC.push({d,x:p.x,z:p.z,tx:p.x,tz:p.z,home:p,mesh:sh,yaw:Math.random()*6,bub:rand(.2,1),flee:0,tired:0,fade:0,wait:rand(1,4)});}
function clearSea(){for(const c of IS.seaC){IS.sc&&IS.sc.remove(c.mesh);c.mesh.material.dispose();}IS.seaC=[];for(const b of IS.seaBub){IS.sc&&IS.sc.remove(b.m);}IS.seaBub=[];}
// 물가에서 계속 걸어 들어가면 저절로 헤엄치기 시작해요
function autoSwim(){
  if(IS.swim||IS.sailing||IS.ride||IS.doorAnim||IS.build||IS.place||IS.charge||B||F.mode!=='idle'||IS.mode==='interior'||!$('#modal').hidden||animBusy())return;
  const P=IS.pl.g.position;if(onPier(P.x,P.z)||onBridge(P.x,P.z)||onBoat(P.x,P.z))return;
  if(!(hgt(P.x,P.z)<-.3&&seaWater(P.x,P.z,-.3)))return;
  if(IS.sit)setSit(false);IS.swim={t:0,dive:null,cd:.3,stroke:0,jump:null};IS.pl.g.rotation.order='YXZ';showTool(null);
  sfx('jumpin');splash3(P.x,P.z,10,false,.8);ripple(P.x,P.z,true);
  if(!S.swamOnce){S.swamOnce=1;setTimeout(()=>toast('헤엄치기 시작! 보글보글 거품이 올라오는 곳 위에서 E(스페이스)로 잠수하면 해산물을 잡을 수 있어요. 뭍 가까이에서 E로 올라와요.'),500);}}
function updSea(dt){
  if(!CUR)return;autoSwim();
  const want=CUR.home?8:6;IS.seaSpawnT=(IS.seaSpawnT||0)-dt;
  if(IS.seaC.length<want&&IS.seaSpawnT<=0){spawnSea();IS.seaSpawnT=IS.seaC.length<4?.2:rand(3,7);}
  const P=IS.pl.g.position,W=IS.swim,diving=!!(W&&W.dive);
  for(const c of IS.seaC){const d=c.d,sp=d.spd;
    const dp=Math.hypot(P.x-c.x,P.z-c.z);
    // 겁 많은 녀석은 다가오면 도망가요 (빠를수록 멀리서부터, 오래 도망가면 지쳐서 잠깐 쉬어요)
    const scare=sp>=3?(diving?4.2:2.4):sp>=2?(diving?3.2:1.6):sp>=1&&diving?1.6:0;
    if(W&&!W.jump&&dp<scare&&c.tired<=0){c.flee=Math.min(c.flee+dt,sp>=3?2.2:1.6);}else if(c.flee>0){c.flee=0;c.tired=sp>=3?1.3:1;}
    if(c.tired>0)c.tired-=dt;
    let vx=0,vz=0;
    if(c.flee>0&&c.flee<(sp>=3?2.2:1.6)){const l=dp||1;const v=[0,.9,2.2,3.1][sp];vx=(c.x-P.x)/l*v;vz=(c.z-P.z)/l*v;}
    else if(sp>0){c.wait-=dt;if(c.wait<=0&&Math.hypot(c.tx-c.x,c.tz-c.z)<.3){for(let k=0;k<8;k++){const tx=c.home.x+rand(-5,5),tz=c.home.z+rand(-5,5);if(seaWater(tx,tz,-.55)){c.tx=tx;c.tz=tz;break;}}c.wait=rand(2,6);}
      const dx=c.tx-c.x,dz=c.tz-c.z,l=Math.hypot(dx,dz);if(l>.05){const v=[0,.35,.6,.8][sp];vx=dx/l*v;vz=dz/l*v;}}
    if(vx||vz){const nx=c.x+vx*dt,nz=c.z+vz*dt;if(seaWater(nx,nz,-.5)&&islandR(nx,nz)<CUR.R+SWIM_FAR){c.x=nx;c.z=nz;}else{c.flee=0;c.tired=1;c.tx=c.x;c.tz=c.z;}
      const ty=Math.atan2(vx,vz);let da=ty-c.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));c.yaw+=da*Math.min(1,dt*6);}
    c.fade=Math.min(1,c.fade+dt*.7);
    c.mesh.position.set(c.x,waterY(c.x,c.z)+.035,c.z);c.mesh.rotation.z=-c.yaw;
    c.mesh.material.opacity=c.fade*(diving&&dp<6?.5:.26);
    // 보글보글: 해산물이 있다는 신호
    c.bub-=dt;if(c.bub<=0){c.bub=sp>=2?rand(.25,.6):rand(.5,1.2);const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++)seaBubble(c.x+rand(-.25,.25),c.z+rand(-.25,.25),.5+SEA_SZ[d.sz]*.6);
      if(dp<9&&Math.random()<.35&&IS.mode!=='interior')sfx('bubble');}
  }
}
function seaCatchCheck(){
  const P=IS.pl.g.position,W=IS.swim;if(!W||!W.dive||W.dive.t<.25)return;
  for(const c of IS.seaC){const r=.7+SEA_SZ[c.d.sz]*.5;if(Math.hypot(P.x-c.x,P.z-c.z)>r)continue;
    if(!freeSlots()){toast('주머니가 가득 찼어요! 물건을 정리하고 다시 와요.');c.flee=.01;W.dive.t=Math.max(W.dive.t,W.dive.dur-.35);return;}
    const d=c.d;invAdd('sea',1,{id:d.id});S.seadex=S.seadex||{};const first=!S.seadex[d.id];S.seadex[d.id]=(S.seadex[d.id]||0)+1;
    IS.sc.remove(c.mesh);c.mesh.material.dispose();IS.seaC.splice(IS.seaC.indexOf(c),1);IS.seaSpawnT=rand(8,16);
    W.dive.t=Math.max(W.dive.t,W.dive.dur-.35);// 잡으면 바로 물 위로
    sfx('catch');vib([30,40,60]);gainXp(3+d.spd*3);
    pop(`${d.name}!`,'#fff6c8',P.x,P.y+2.4,P.z,true);
    toast(`${first?'🆕 ':''}${josa(d.name,'을','를')} 잡았다! (${fmt(d.price)} G) · ${d.desc}`);
    afterChange();return;}
}
// 섬 갱신에 끼워 넣기 · 섬이 바뀌면 정리
{const _bw=buildWorld;buildWorld=function(id){if(IS.swim)endSwim(null);clearSea();_bw(id);IS.seaSpawnT=0;};}

/* ---------- 도감 ---------- */
{const _d=renderDex;renderDex=function(){_d();const wrap=$('#dexWrap');if(!wrap)return;const dx=S.seadex||{};
  const sec=document.createElement('div');sec.className='sec';sec.innerHTML='<span class="hint">해산물 · 바닷가에서 바다로 뛰어들어 헤엄치다가, 거품이 보글보글 올라오는 곳에서 잠수해서 잡아요</span>';
  const grid=document.createElement('div');grid.className='dex';
  for(const s of SEA){const n=dx[s.id];const d=document.createElement('div');d.className='dcard bug';const cvs=document.createElement('canvas');d.appendChild(cvs);
    const where=s.isl?{ice:'눈꽃 섬',tropical:'야자 섬',bloom:'꽃잎 섬',volcano:'불꽃 섬'}[s.isl[0]]+(s.isl[1]?' 등':'')+' 바다':'';
    const spd=['움직이지 않아요','느릿느릿','재빨라요','아주 빨라요'][s.spd];
    d.insertAdjacentHTML('beforeend',n?`<b>${s.name}</b><span>잡은 수 ${n} · ${fmt(s.price)} G · ${spd}</span><span>${s.desc}</span>`:`<b>???</b><span>아직 못 잡았어요${where?' · '+where:''}${s.night?' · 밤에 잘 보여요':''}</span>`);
    grid.appendChild(d);requestAnimationFrame(()=>miniDraw(cvs,c=>drawSea2d(c,s,80,46,!n)));}
  sec.appendChild(grid);wrap.appendChild(sec);
  const h=wrap.querySelector('.aqhead .hint');if(h)h.textContent+=` · 해산물 ${SEA.filter(s=>dx[s.id]).length}/${SEA.length}`;};}
function drawSea2d(c,s,x,y,sil){
  const a=sil?'#3d6a7a':hexc(s.col),b=sil?'#3d6a7a':hexc(s.col2),K=s.kind;c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  const ell=(x,y,rx,ry,r=0,col=a)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,r,0,7);c.fill();};
  if(K==='weed'){c.strokeStyle=a;c.lineWidth=7;for(const k of[-14,0,14]){c.beginPath();c.moveTo(k,28);for(let i=1;i<=6;i++)c.lineTo(k+Math.sin(i*1.3+k)*7,28-i*9);c.stroke();}}
  else if(K==='urchin'){c.strokeStyle=a;c.lineWidth=2.5;for(let i=0;i<28;i++){const an=i/28*Math.PI*2;c.beginPath();c.moveTo(Math.cos(an)*10,Math.sin(an)*10);c.lineTo(Math.cos(an)*27,Math.sin(an)*27);c.stroke();}ell(0,0,15,15);if(!sil)ell(0,0,5,5,0,b);}
  else if(K==='star'){c.fillStyle=a;c.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,r=i%2?10:28;c.lineTo(Math.cos(an)*r,Math.sin(an)*r);}c.closePath();c.fill();if(!sil){c.fillStyle=b;for(let i=0;i<5;i++){const an=-Math.PI/2+i*Math.PI*2/5;for(const r of[8,15,21])ell(Math.cos(an)*r,Math.sin(an)*r,2,2,0,b);}}}
  else if(K==='clam'){ell(0,0,32,20,0,a);if(!sil){c.strokeStyle=b;c.lineWidth=2;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*3,18);c.quadraticCurveTo(i*9,0,i*8,-17);c.stroke();}c.fillStyle=b;c.fillRect(-30,-2,60,4);}}
  else if(K==='scallop'){c.fillStyle=a;c.beginPath();c.moveTo(0,22);c.arc(0,22,34,-Math.PI*.86,-Math.PI*.14);c.closePath();c.fill();c.fillRect(-12,18,24,8);if(!sil){c.strokeStyle=b;c.lineWidth=2;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(0,22);c.lineTo(Math.sin(i*.3)*32,22-Math.cos(i*.3)*32);c.stroke();}}}
  else if(K==='shell'){c.fillStyle=a;c.beginPath();c.moveTo(-26,14);c.quadraticCurveTo(-10,-24,28,-2);c.quadraticCurveTo(6,22,-26,14);c.fill();if(!sil){c.strokeStyle=b;c.lineWidth=2.5;for(const k of[-12,0,12]){c.beginPath();c.arc(k,0,7,0,Math.PI*1.4);c.stroke();}c.fillStyle=b;for(const k of[-14,-2,10]){c.beginPath();c.moveTo(k,-8);c.lineTo(k+4,-20);c.lineTo(k+7,-6);c.fill();}}}
  else if(K==='abalone'){ell(0,0,32,21,-.15,a);if(!sil){ell(-2,-1,24,14,-.15,b);c.fillStyle=a;for(let i=0;i<6;i++)ell(-20+i*7,-13+i*1.2,2.2,2.2,0,a);}}
  else if(K==='cucumber'){ell(0,0,34,13,0,a);if(!sil){c.fillStyle=b;for(let i=0;i<9;i++)ell(-28+i*7,-10+(i%2)*3,3,4,0,b);ell(32,0,5,5,0,b);}if(s.id==='seapig'&&!sil){c.strokeStyle=a;c.lineWidth=4;for(const k of[-16,-4,8,20]){c.beginPath();c.moveTo(k,10);c.lineTo(k-2,20);c.stroke();}for(const k of[-8,6]){c.beginPath();c.moveTo(k,-11);c.lineTo(k+3,-24);c.stroke();}}}
  else if(K==='squirt'){ell(0,4,22,24,0,a);if(!sil){c.fillStyle=b;for(let i=0;i<14;i++)ell(Math.cos(i*2.4)*14,4+Math.sin(i*2.4)*16,3.5,3.5,0,b);}c.fillStyle=a;c.fillRect(-14,-28,8,12);c.fillRect(6,-26,8,10);}
  else if(K==='barnacle'){for(const k of[-16,0,16]){c.fillStyle=a;c.fillRect(k-5,0,10,24);c.fillStyle=b;c.beginPath();c.moveTo(k-8,2);c.quadraticCurveTo(k,-34,k+8,2);c.fill();}}
  else if(K==='jelly'){c.fillStyle=sil?a:hexc(s.col)+'cc';c.beginPath();c.arc(0,0,24,Math.PI,0);c.quadraticCurveTo(0,8,-24,0);c.fill();c.strokeStyle=sil?a:b;c.lineWidth=2;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*6,2);c.quadraticCurveTo(i*6+5,14,i*6,26);c.stroke();}if(!sil&&s.id==='moonjelly'){c.strokeStyle=b;c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.arc(Math.cos(i*Math.PI/2)*7,-9+Math.sin(i*Math.PI/2)*5,4,0,7);c.stroke();}}}
  else if(K==='octo'){const thin=s.id==='nakji';c.strokeStyle=a;c.lineWidth=thin?3:6;for(let i=0;i<8;i++){const sx=-14+i*4;c.beginPath();c.moveTo(sx,6);c.bezierCurveTo(sx-8+i*2,20,sx+(i<4?-16:16),24,sx+(i<4?-20:20),thin?32:16);c.stroke();}ell(0,-8,thin?12:17,thin?16:18,0,a);if(!sil){ell(-6,-4,3,3,0,'#fff');ell(6,-4,3,3,0,'#fff');ell(-6,-4,1.5,1.5,0,'#222');ell(6,-4,1.5,1.5,0,'#222');}}
  else if(K==='crab'){const lg=s.id==='snowcrab';c.strokeStyle=a;c.lineWidth=lg?3:4;for(const sd of[-1,1])for(let i=0;i<4;i++){c.beginPath();c.moveTo(sd*14,2+i*3);c.lineTo(sd*(lg?34:28),-4+i*6);c.lineTo(sd*(lg?40:32),10+i*5);c.stroke();}
    ell(0,0,lg?16:22,lg?14:14,0,a);for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*12,-8);c.lineTo(sd*20,-18);c.stroke();ell(sd*22,-22,6,4,sd*.6,a);}if(!sil){ell(-5,-12,2,2,0,'#222');ell(5,-12,2,2,0,'#222');ell(0,2,10,6,0,b);}}
  else if(K==='lobster'){ell(-6,0,26,9,0,a);for(let i=0;i<4;i++)ell(-28-i*5,0,4,7-i,0,a);c.fillStyle=a;c.beginPath();c.moveTo(-46,0);c.lineTo(-54,-8);c.lineTo(-54,8);c.fill();
    c.strokeStyle=a;c.lineWidth=3;for(const sd of[-1,1]){c.beginPath();c.moveTo(14,sd*4);c.lineTo(26,sd*12);c.stroke();ell(34,sd*14,10,5,sd*.2,a);c.lineWidth=1.5;c.beginPath();c.moveTo(18,sd*2);c.quadraticCurveTo(40,sd*28,10,sd*36);c.stroke();c.lineWidth=3;}if(!sil){c.strokeStyle=b;c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-12+i*6,-8);c.lineTo(-12+i*6,8);c.stroke();}}}
  else if(K==='shrimp'){c.strokeStyle=a;c.lineWidth=11;c.beginPath();c.arc(0,-2,18,Math.PI*.15,Math.PI*1.1);c.stroke();c.lineWidth=1.5;c.beginPath();c.moveTo(16,6);c.quadraticCurveTo(34,-8,30,-26);c.stroke();
    c.fillStyle=a;c.beginPath();c.moveTo(-17,-8);c.lineTo(-28,-16);c.lineTo(-26,0);c.fill();if(!sil){c.strokeStyle=b;c.lineWidth=2;for(let i=0;i<5;i++){const an=Math.PI*(.3+i*.17);c.beginPath();c.moveTo(Math.cos(an)*13,-2+Math.sin(an)*13);c.lineTo(Math.cos(an)*23,-2+Math.sin(an)*23);c.stroke();}ell(14,4,2,2,0,'#222');}
    if(s.id==='mantis'){c.strokeStyle=a;c.lineWidth=4;c.beginPath();c.moveTo(14,8);c.lineTo(24,18);c.lineTo(32,12);c.stroke();}}
  else if(K==='worm'){c.fillStyle=a;c.beginPath();c.moveTo(-30,4);c.bezierCurveTo(-30,-16,30,-16,30,0);c.bezierCurveTo(30,14,-30,18,-30,4);c.fill();if(!sil){c.fillStyle=b;for(let i=0;i<6;i++)ell(-20+i*8,-2,2,6,0,b);}}
  else if(K==='pen'){c.fillStyle=a;c.beginPath();c.moveTo(-30,16);c.lineTo(30,-6);c.quadraticCurveTo(34,10,18,22);c.closePath();c.fill();if(!sil){c.strokeStyle=b;c.lineWidth=2;for(let i=1;i<5;i++){c.beginPath();c.moveTo(-30,16);c.lineTo(30-i*4,-6+i*6);c.stroke();}}}
  c.restore();}
