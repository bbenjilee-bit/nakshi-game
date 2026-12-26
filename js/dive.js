'use strict';
/* ================= 수영 · 잠수 · 해산물 =================
   바닷가에서 🏊 버튼(Q) → 물속으로 걸어 들어가 헤엄쳐요. 물 위에 보글보글 거품이 올라오는 곳이 해산물이 있는 자리예요.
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
const seaWater=(x,z,d=-.3)=>hgt(x,z)<d&&islandR(x,z)>CUR.R-1&&!onPier(x,z)&&!deckBlocks(x,z,2.6)&&!onBoat(x,z);
const SWIM_FAR=58;// 섬에서 이만큼 넘게는 못 가요
function waterY(x,z){return (IS.water?IS.water.position.y:0)+waveH(x,z,IS.t)*waveAmp(x,z);}
// 바닷가에서 바다를 보고 있으면 "뛰어들기"
function swimSpot(){
  const P=IS.pl.g.position,onP=onPier(P.x,P.z);if(onBridge(P.x,P.z))return null;if(!onP&&hgt(P.x,P.z)>LAND-.15)return null;// 모래사장 · 얕은 물 · 부두에서만
  const a=IS.pl.g.rotation.y;let best=null,bs=1e9;
  for(let i=0;i<24;i++){const an=i/24*Math.PI*2;for(const d of[1,1.6,2.3,3,3.8]){const x=P.x+Math.sin(an)*d,z=P.z+Math.cos(an)*d;if(!seaWater(x,z,-.4))continue;
    let da=an-a;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));const sc=d+da*.6;if(sc<bs){bs=sc;best={kind:'swimin',x,z,alive:true};}break;}}
  return best;}
// 뛰어들기 자리는 잠깐 벗어나도 1.5초 동안 기억해요 (버튼이 금방 사라지지 않게)
function swimSpotSticky(dt){const P=IS.pl.g.position,c=IS._ssc;const o=swimSpot();
  if(o){IS._ssc={o,t:1.5,x:P.x,z:P.z};return o;}
  if(c&&c.t>0&&Math.hypot(P.x-c.x,P.z-c.z)<3){c.t-=dt;return c.o;}IS._ssc=null;return null;}
// 헤엄치다 뭍(또는 부두)으로 올라갈 자리
function swimShore(){
  const P=IS.pl.g.position,a=IS.pl.g.rotation.y;let best=null,bs=1e9;
  for(let i=0;i<16;i++){const an=i/16*Math.PI*2;for(const d of[.9,1.4,1.9]){const x=P.x+Math.sin(an)*d,z=P.z+Math.cos(an)*d;
    const ok=onPier(x,z)||(walkable(x,z)&&hgt(x,z)>-.15&&!onBoat(x,z));if(!ok)continue;
    let da=an-a;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));const sc=d+da*.8;if(sc<bs){bs=sc;best={kind:'swimout',x,z,alive:true};}}}
  return best;}

/* ---------- 수경 · 수영복 ---------- */
// 물에 들어가면 저절로 수영복(래시가드 + 수영 바지)으로 갈아입고 수경을 써요. 나오면 원래 옷으로.
function swimGear(on){const P=IS.pl;if(!P)return;
  if(on){if(P.swimG)return;applyOutfit(P,{});P.mats[1].color.set(0x2ab0d8);P.mats[2].color.set(0xf07a3a);
    const g=new THREE.Group(),strap=lam(0x2a3a5a),rim=lam(0x3ac8f0),lens=new THREE.MeshPhongMaterial({color:0x9ae8ff,transparent:true,opacity:.45,shininess:140,specular:0xffffff,depthWrite:false});
    const st=new THREE.Mesh(new THREE.TorusGeometry(.515,.035,6,32),strap);st.rotation.x=Math.PI/2-.12;st.position.y=.0;g.add(st);
    for(const sx of[-1,1]){const ex=sx*.18,ez=Math.sqrt(.25-ex*ex),k=.54/.5;const r=new THREE.Mesh(new THREE.TorusGeometry(.12,.03,8,20),rim);r.position.set(ex*k,-.03,ez*k);r.rotation.y=Math.atan2(ex,ez);g.add(r);
      const l=new THREE.Mesh(new THREE.CircleGeometry(.115,20),lens);l.position.set(ex*k*1.01,-.03,ez*k*1.01);l.rotation.y=Math.atan2(ex,ez);l.renderOrder=4;g.add(l);}
    const br=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.12,6),rim);br.rotation.z=Math.PI/2;br.position.set(0,-.01,.535);g.add(br);
    curveAll(g);P.head.add(g);P.swimG=g;}
  else{if(!P.swimG)return;P.head.remove(P.swimG);P.swimG.traverse(n=>{if(n.geometry)n.geometry.dispose();});P.swimG=null;applyOutfit(P);}}
/* ---------- 들어가기 · 나오기 ---------- */
function startSwim(o){
  const P=IS.pl.g.position;if(IS.sit)setSit(false);IS.charge=null;$('#charge').hidden=true;
  // 뛰어들지 않고 물속으로 자박자박 걸어 들어가요: 헤엄칠 만큼 깊은 곳까지 조금 더 걸어가요
  let ux=o.x-P.x,uz=o.z-P.z;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;let tx=o.x,tz=o.z;
  for(let k=0;k<10&&hgt(tx,tz)>-.9;k++){const nx=tx+ux*.45,nz=tz+uz*.45;if(!seaWater(nx,nz,-.2)||onPier(nx,nz))break;tx=nx;tz=nz;}
  const dist=Math.hypot(tx-P.x,tz-P.z);
  IS.swim={t:0,dive:null,cd:0,stroke:0,jump:{t:0,fx:P.x,fz:P.z,fy:P.y,tx,tz,dur:Math.max(.9,dist/2.1),walk:0,pier:onPier(P.x,P.z)}};
  IS.pl.g.rotation.order='YXZ';IS.pl.g.rotation.y=Math.atan2(o.x-P.x,o.z-P.z);showTool(null);swimGear(true);
  if(IS.follower&&IS.follower.state==='tamed')toast(`${IS.follower.def.name}는 바닷가에서 기다려요.`);
  if(!S.swamOnce){S.swamOnce=1;setTimeout(()=>toast('첨벙첨벙! 보글보글 거품이 올라오는 곳 위에서 🤿 잠수 버튼(Q · E)을 누르면 해산물을 잡을 수 있어요. 뭍 가까이에서 🏖 버튼으로 올라와요.'),700);}
}
function endSwim(o){
  const pl=IS.pl,P=pl.g.position;IS.swim=null;swimGear(false);pl.g.rotation.x=0;pl.body.rotation.x=0;pl.armL.rotation.z=pl.armR.rotation.z=0;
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
};}
{const _e=eInfo;eInfo=function(o){if(o){if(o.kind==='swimin')return{t:'🏊 바다에 들어가기',ok:true};if(o.kind==='swimout')return{t:'🏖 뭍으로 올라가기',ok:true};if(o.kind==='divehere')return{t:IS.swim&&IS.swim.cd>0?'숨 고르는 중…':'🤿 잠수하기',ok:!(IS.swim&&IS.swim.cd>0)};}return _e(o);};}
{const _i=interact;interact=function(){const o=IS.cur;
  if(IS.swim){if(canAct())swimAct();return;}
  _i();};}
{const _t=toolUse;toolUse=function(){if(IS.swim){if(canActBase())swimAct();return;}_t();};
 const _c=chargeStart;chargeStart=function(){if(IS.swim){if(canActBase())swimAct();return true;}return _c();};
 const _q=equip;equip=function(k){if(IS.swim){toast('헤엄칠 때는 도구를 쓸 수 없어요');return;}return _q(k);};}

/* ---------- 헤엄치기 ---------- */
function updSwim(dt,mi){
  const W=IS.swim,pl=IS.pl,P=pl.g.position;W.t+=dt;W.cd=Math.max(0,W.cd-dt);
  // 뛰어드는 포물선
  if(W.jump){const J=W.jump;J.t+=dt/J.dur;const k=Math.min(1,J.t);P.x=lerp(J.fx,J.tx,k);P.z=lerp(J.fz,J.tz,k);
    const sy=waterY(P.x,P.z)-.6,gy=onPier(P.x,P.z)?J.fy:hgt(P.x,P.z),want=k>=1?sy:Math.max(sy,gy);
    P.y=lerp(P.y,want,Math.min(1,dt*(J.pier?5:9)));
    const deep=clamp((sy-gy)/.7,0,1),lean=Math.max(deep,k>.8?(k-.8)/.2:0)*1.2;pl.g.rotation.x=lerp(pl.g.rotation.x,lean,Math.min(1,dt*5));
    const pw=J.walk;J.walk+=dt*9;if(Math.floor(pw/Math.PI)!==Math.floor(J.walk/Math.PI)&&gy<LAND-.05){sfx('wade');splash3(P.x,P.z,4,false,.5,Math.max(gy,sy+.6)+.05);ripple(P.x,P.z);}
    if(k>=1){W.jump=null;pl.g.rotation.x=1.2;sfx('swim');ripple(P.x,P.z,true);splash3(P.x,P.z,6,false,.6);}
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
  if(W.jump){const w=W.jump.walk,lean=pl.g.rotation.x;// 걸어 들어가는 자세: 팔다리를 번갈아 흔들고, 깊어질수록 헤엄 자세로
    if(lean<.7){pl.legL.rotation.x=Math.sin(w)*.6;pl.legR.rotation.x=-Math.sin(w)*.6;pl.armL.rotation.x=-Math.sin(w)*.5-lean*.8;pl.armR.rotation.x=Math.sin(w)*.5-lean*.8;pl.armL.rotation.z=pl.armR.rotation.z=0;}
    else{pl.armL.rotation.x=-2.2+Math.sin(w)*.6;pl.armR.rotation.x=-2.2-Math.sin(w)*.6;pl.legL.rotation.x=Math.sin(w*1.5)*.4;pl.legR.rotation.x=-Math.sin(w*1.5)*.4;}
    return;}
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
function seaBubble(x,z,s=1){if(!IS.sc)return;const g=IS._bubG||(IS._bubG=new THREE.SphereGeometry(.14,10,8)),m=IS._bubM||(IS._bubM=curveMat(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false,depthTest:false})));
  const b=new THREE.Mesh(g,m.clone());b.position.set(x,waterY(x,z)+.02,z);b.scale.setScalar(s*rand(.6,1.3));b.renderOrder=6;IS.sc.add(b);IS.seaBub.push({m:b,t:0,life:rand(.7,1.2),x,z,s:b.scale.x});}
function updSeaBubbles(dt){for(let i=IS.seaBub.length-1;i>=0;i--){const b=IS.seaBub[i];b.t+=dt;const k=b.t/b.life;
  b.m.position.y=waterY(b.x,b.z)+.03+k*.08;b.m.scale.setScalar(b.s*(1+k*.6));b.m.material.opacity=.95*(1-k*k);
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
  const fm=new THREE.Mesh(IS._seaFmG||(IS._seaFmG=new THREE.RingGeometry(.55,.75,28)),curveMat(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide})));
  fm.rotation.x=-Math.PI/2;fm.renderOrder=5;IS.sc.add(fm);
  IS.seaC.push({d,x:p.x,z:p.z,tx:p.x,tz:p.z,home:p,mesh:sh,foam:fm,yaw:Math.random()*6,bub:rand(.2,1),flee:0,tired:0,fade:0,wait:rand(1,4)});}
function clearSea(){for(const c of IS.seaC){IS.sc&&IS.sc.remove(c.mesh);c.mesh.material.dispose();IS.sc&&IS.sc.remove(c.foam);c.foam.material.dispose();}IS.seaC=[];for(const b of IS.seaBub){IS.sc&&IS.sc.remove(b.m);}IS.seaBub=[];}
// 물가에서 계속 걸어 들어가면 저절로 헤엄치기 시작해요
function autoSwim(){
  if(IS.drive||IS.cable||IS.rail||IS.swim||IS.sailing||IS.ride||IS.doorAnim||IS.build||IS.place||IS.charge||B||F.mode!=='idle'||IS.mode==='interior'||!$('#modal').hidden||animBusy())return;
  const P=IS.pl.g.position;if(onPier(P.x,P.z)||onBridge(P.x,P.z)||onBoat(P.x,P.z))return;
  if(!(hgt(P.x,P.z)<-.3&&seaWater(P.x,P.z,-.3)))return;
  if(IS.sit)setSit(false);IS.swim={t:0,dive:null,cd:.3,stroke:0,jump:null};IS.pl.g.rotation.order='YXZ';showTool(null);swimGear(true);
  sfx('swim');splash3(P.x,P.z,5,false,.6);ripple(P.x,P.z,true);
  if(!S.swamOnce){S.swamOnce=1;setTimeout(()=>toast('헤엄치기 시작! 보글보글 거품이 올라오는 곳 위에서 🤿 잠수 버튼(Q · E)을 누르면 해산물을 잡을 수 있어요. 뭍 가까이에서 🏖 버튼으로 올라와요.'),500);}}
function updSea(dt){
  if(!CUR)return;autoSwim();swimUI(dt,false);
  {const bb=IS.bob&&IS.bob.children[0],spn=bb&&bb.userData.spin;if(spn&&IS.bob.visible)spn.rotation.y+=dt*9;}// 루어 찌는 빙글빙글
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
    c.mesh.material.opacity=c.fade*(diving&&dp<6?.6:.42);
    {const u=(IS.t*.7+c.home.x)%1,fs=(.55+SEA_SZ[d.sz])*(.6+u*1.1);c.foam.position.set(c.x,waterY(c.x,c.z)+.06,c.z);c.foam.scale.set(fs,fs,1);c.foam.material.opacity=c.fade*.55*(1-u);}// 물결 고리가 퍼져요
    // 보글보글: 해산물이 있다는 신호
    c.bub-=dt;if(c.bub<=0){c.bub=sp>=2?rand(.18,.4):rand(.3,.7);const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)seaBubble(c.x+rand(-.35,.35),c.z+rand(-.35,.35),.7+SEA_SZ[d.sz]*.7);
      if(dp<9&&Math.random()<.35&&IS.mode!=='interior')sfx('bubble');}
  }
}
function seaCatchCheck(){
  const P=IS.pl.g.position,W=IS.swim;if(!W||!W.dive||W.dive.t<.25)return;
  for(const c of IS.seaC){const r=.7+SEA_SZ[c.d.sz]*.5;if(Math.hypot(P.x-c.x,P.z-c.z)>r)continue;
    if(!freeSlots()){toast('주머니가 가득 찼어요! 물건을 정리하고 다시 와요.');c.flee=.01;W.dive.t=Math.max(W.dive.t,W.dive.dur-.35);return;}
    const d=c.d;invAdd('sea',1,{id:d.id});S.seadex=S.seadex||{};const first=!S.seadex[d.id];S.seadex[d.id]=(S.seadex[d.id]||0)+1;
    IS.sc.remove(c.mesh);c.mesh.material.dispose();IS.sc.remove(c.foam);c.foam.material.dispose();IS.seaC.splice(IS.seaC.indexOf(c),1);IS.seaSpawnT=rand(8,16);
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
  const sec=document.createElement('div');sec.className='sec';sec.innerHTML='<span class="hint">해산물 · 바닷가에서 🏊 버튼(Q)으로 바다에 들어가 헤엄치다가, 거품이 보글보글 올라오는 곳에서 잠수해서 잡아요. 아쿠아리움에 기증하면 해산물관에 전시돼요</span>';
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

/* ---------- 해산물 3D 모형 (해산물관 전시용) ---------- */
function buildSeaMesh(d){
  const g=new THREE.Group(),A=lam(d.col),Bm=lam(d.col2),dk=lam(0x1a1a1a),wh=lam(0xffffff),anim={};
  const sp=(r,m,x,y,z,sx=1,sy=1,sz=1,par=g,seg=12)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o;};
  const cy=(r1,r2,h,m,x,y,z,par=g,seg=8)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);par.add(o);return o;};
  const cn=(r,h,m,x,y,z,par=g,seg=6)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),m);o.position.set(x,y,z);par.add(o);return o;};
  const eyes=(x,y,z,r=.035,par=g)=>{for(const s of[-1,1]){sp(r,wh,s*x,y,z,1,1,1,par,8);sp(r*.55,dk,s*x,y,z+r*.6,1,1,1,par,6);}};
  const K=d.kind;
  if(K==='weed'){anim.sway=[];for(let k=0;k<5;k++){const st=new THREE.Group();st.position.set((k-2)*.12,0,(k%2)*.1-.05);g.add(st);let par=st;
      for(let i=0;i<6;i++){const seg=new THREE.Group();seg.position.y=i?.16:0;par.add(seg);const l=cy(.05,.06,.17,i%2?Bm:A,0,.08,0,seg);l.scale.z=.35;anim.sway.push({o:seg,i,k});par=seg;}}}
  else if(K==='urchin'){sp(.2,A,0,.18,0,1,.85,1);for(let i=0;i<46;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/46);if(Math.cos(b)<-.5)continue;const c=cn(.022,.26,A,0,0,0);
      const v=new THREE.Vector3(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a));c.position.copy(v.clone().multiplyScalar(.27)).add(new THREE.Vector3(0,.18,0));c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);}
    sp(.05,Bm,0,.36,0);}
  else if(K==='star'){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const arm=sp(.09,A,Math.sin(a)*.18,.05,Math.cos(a)*.18,1,.45,2.6);arm.rotation.y=a;for(const r of[.1,.2,.28])sp(.022,Bm,Math.sin(a)*r,.09,Math.cos(a)*r);}sp(.1,A,0,.06,0,1,.5,1);anim.star=1;}
  else if(K==='clam'||K==='abalone'||K==='scallop'||K==='pen'){
    const big=d.sz==='xl'?1.6:1,Ls=K==='pen'?1.7:1;
    const bot=sp(.24*big,A,0,.08*big,0,1.2*Ls,.4,1);
    const lid=new THREE.Group();lid.position.set(0,.1*big,-.2*big);g.add(lid);const top=sp(.24*big,K==='abalone'?A:A,0,0,.2*big,1.2*Ls,.42,1,lid);
    if(K==='scallop'){for(let i=-4;i<=4;i++){const r=cy(.012*big,.012*big,.46*big,Bm,i*.05*big,.05*big,.22*big,lid,4);r.rotation.x=Math.PI/2;r.rotation.z=i*.12;}lid.rotation.x=-.15;anim.clap=lid;}
    else if(K==='abalone'){lid.rotation.x=0;sp(.2,Bm,0,.06,.02,1.1,.25,.9);for(let i=0;i<5;i++)sp(.022,dk,-.18+i*.07,.12,-.1+i*.02);}
    else{lid.rotation.x=-.28;sp(.18*big,Bm,0,.1*big,.02,1.05*Ls,.12,.8);anim.breathe=lid;}
    if(d.id==='gianclam'){for(let i=0;i<6;i++)sp(.06,lam(0x3ac8b8,{emissive:0x0a4a40}),-.3+i*.12,.17,.35,1,.6,1);}}
  else if(K==='shell'){const s=new THREE.Group();g.add(s);for(let i=0;i<5;i++){const r=.16-i*.028;const t=new THREE.Mesh(new THREE.TorusGeometry(r,.06-i*.009,8,16),A);t.position.y=.08+i*.07;t.rotation.x=Math.PI/2;s.add(t);
      for(let k=0;k<4;k++){const a=k/4*Math.PI*2+i;cn(.025,.08,Bm,Math.cos(a)*r,.12+i*.07,Math.sin(a)*r,s);}}cn(.04,.12,A,0,.45,0,s);sp(.1,Bm,.14,.08,.12,1,.6,1);s.rotation.z=.5;s.position.y=.05;anim.crawl=1;}
  else if(K==='cucumber'){const b=new THREE.Group();g.add(b);for(let i=0;i<7;i++)sp(.12-Math.abs(i-3)*.012,A,0,.1,(i-3)*.09,1,.85,1,b);
    for(let i=0;i<14;i++)sp(.03,Bm,(i%2?.07:-.07),.18,-.27+i*.04,1,1,1,b,6);
    if(d.id==='seapig'){for(let i=0;i<6;i++)cy(.02,.025,.1,A,(i%2?.1:-.1),.03,-.2+Math.floor(i/2)*.18,b);for(const s of[-1,1]){const t=cy(.015,.025,.16,A,s*.05,.22,-.05,b);t.rotation.z=s*.3;}}
    anim.inch=b;}
  else if(K==='squirt'){sp(.18,A,0,.2,0,1,1.3,1);for(let i=0;i<26;i++){const a=i*2.4,y=.05+((i*.37)%1)*.32;sp(.035,Bm,Math.cos(a)*.17,y,Math.sin(a)*.17,1,1,1,g,6);}
    const s1=cy(.04,.05,.12,A,-.07,.46,0);const s2=cy(.04,.05,.1,A,.08,.44,.03);anim.siph=[s1,s2];}
  else if(K==='barnacle'){for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a)*.1,z=Math.sin(a)*.1,h=.16+i%2*.06;cy(.045,.06,h,A,x,h/2,z);const c=cn(.06,.16,Bm,x,h+.08,z);c.scale.z=.6;}}
  else if(K==='jelly'){const bell=new THREE.Group();g.add(bell);
    const mat=new THREE.MeshPhongMaterial({color:d.col,transparent:true,opacity:.55,shininess:80,emissive:d.id==='firecoral'?0x401000:0x0a1420,side:THREE.DoubleSide,depthWrite:false});
    const dome=new THREE.Mesh(new THREE.SphereGeometry(.22,18,10,0,Math.PI*2,0,Math.PI/2),mat);bell.add(dome);
    if(d.id==='moonjelly')for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,12),Bm);r.position.set(Math.cos(i*Math.PI/2)*.07,.15,Math.sin(i*Math.PI/2)*.07);r.rotation.x=Math.PI/2;bell.add(r);}
    anim.tent=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2,t=cy(.008,.004,.5,new THREE.MeshLambertMaterial({color:d.col2,transparent:true,opacity:.7}),Math.cos(a)*.15,-.25,Math.sin(a)*.15,bell,4);anim.tent.push(t);}
    for(let i=0;i<4;i++){const t=cy(.03,.01,.3,mat,Math.cos(i*1.6)*.04,-.15,Math.sin(i*1.6)*.04,bell,5);}
    bell.position.y=.6;anim.jelly=bell;}
  else if(K==='shrimp'||K==='lobster'){const big=K==='lobster',segs=big?6:6,body=new THREE.Group();g.add(body);
    for(let i=0;i<segs;i++){const r=(big?.1:.07)*(1-i*.09);const s=sp(r,i%2?A:Bm,0,.12+Math.sin(i*.35)*(big?.02:.06),.2-i*(big?.1:.07),1.05,.85,.9,body);if(!big&&i===0)s.material=A;}
    const tail=cn(big?.1:.07,big?.14:.1,A,0,.1,.2-segs*(big?.1:.07),body);tail.rotation.x=-Math.PI/2;tail.scale.x=1.8;
    eyes(.05,.2,.28,.025,body);for(const s of[-1,1]){const an=cy(.005,.005,big?.6:.45,Bm,s*.03,.2,.48,body,3);an.rotation.x=Math.PI/2-.3;an.rotation.z=s*.25;}
    for(let i=0;i<4;i++)for(const s of[-1,1]){const l=cy(.008,.008,.13,A,s*.07,.04,.15-i*.06,body,3);l.rotation.z=s*.5;}
    if(big){for(const s of[-1,1]){const arm=cy(.03,.035,.2,A,s*.12,.12,.34,body);arm.rotation.x=Math.PI/2;arm.rotation.z=s*.4;const cl=sp(.08,A,s*.16,.12,.5,.8,.6,1.6,body);const pin=sp(.035,A,s*.13,.12,.62,.6,.5,1.6,body);}}
    if(d.id==='mantis'){for(const s of[-1,1]){const r=cy(.02,.02,.14,Bm,s*.06,.14,.32,body,4);r.rotation.x=.9;}}
    anim.hop=body;}
  else if(K==='crab'){const lg=d.id==='snowcrab',b=new THREE.Group();g.add(b);sp(lg?.17:.2,A,0,.14,0,1.25,.55,1,b);eyes(.06,.24,.12,.03,b);
    for(const s of[-1,1]){for(let i=0;i<4;i++){const leg=new THREE.Group();leg.position.set(s*(lg?.16:.18),.13,.08-i*.07);b.add(leg);const u=cy(.018,.018,lg?.3:.2,A,s*(lg?.13:.09),.02,0,leg,4);u.rotation.z=s*1.1;const lo=cy(.014,.01,lg?.3:.18,A,s*(lg?.27:.18),-.07,0,leg,4);lo.rotation.z=-s*.5;}
      const arm=cy(.025,.03,.16,A,s*.19,.15,.14,b);arm.rotation.z=s*.9;arm.rotation.x=.4;sp(.06,A,s*.25,.18,.22,.8,.7,1.3,b);}
    anim.crab=b;}
  else if(K==='octo'){const thin=d.id==='nakji',o=new THREE.Group();g.add(o);sp(thin?.13:.19,A,0,thin?.32:.36,-.05,1,1.2,1.05,o);eyes(thin?.07:.09,thin?.25:.27,thin?.09:.12,.035,o);
    anim.legs=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2,leg=new THREE.Group();leg.position.set(Math.cos(a)*.08,.18,Math.sin(a)*.08);leg.rotation.y=-a;o.add(leg);let par=leg;
      for(let k=0;k<4;k++){const seg=new THREE.Group();seg.position.x=k?(thin?.09:.08):0;par.add(seg);const c=cy((thin?.025:.04)*(1-k*.2),(thin?.02:.035)*(1-k*.2),thin?.1:.09,k%2?A:Bm,(thin?.045:.04),0,0,seg,5);c.rotation.z=Math.PI/2;anim.legs.push({o:seg,k,i});par=seg;}}
    anim.octo=o;}
  else if(K==='worm'){const w=new THREE.Group();g.add(w);for(let i=0;i<8;i++)sp(.08,i%2?A:Bm,0,.08+Math.sin(i/7*Math.PI)*.08,-.25+i*.07,1,1,1,w,8);anim.inch=w;}
  else sp(.2,A,0,.15,0);
  const sc={s:1,m:1.25,l:1.45,xl:1.35}[d.sz]||1;g.scale.setScalar(sc);g.userData.anim=anim;return g;}
function animSea(g,t,ph){const A=g.userData.anim||{};
  if(A.sway)for(const s of A.sway)s.o.rotation.z=Math.sin(t*1.3+s.k+s.i*.4)*.12,s.o.rotation.x=Math.cos(t*1.1+s.k*2+s.i*.3)*.08;
  if(A.clap)A.clap.rotation.x=-.15-Math.max(0,Math.sin(t*2+ph))*.35;
  if(A.breathe)A.breathe.rotation.x=-.2-Math.sin(t*.8+ph)*.1;
  if(A.inch){A.inch.scale.z=1+Math.sin(t*1.5+ph)*.08;A.inch.position.z=Math.sin(t*.3+ph)*.15;}
  if(A.siph)A.siph.forEach((s,i)=>s.scale.y=1+Math.sin(t*2+i*2+ph)*.25);
  if(A.jelly){const k=Math.sin(t*1.8+ph);A.jelly.scale.set(1+k*.08,1-k*.12,1+k*.08);A.jelly.position.y=.6+Math.sin(t*.6+ph)*.12;for(const [i,tt] of A.tent.entries())tt.rotation.z=Math.sin(t*1.8+i+ph)*.25;}
  if(A.hop){A.hop.position.z=Math.sin(t*.5+ph)*.15;A.hop.rotation.x=Math.max(0,Math.sin(t*3+ph))*.15;}
  if(A.crab){A.crab.position.x=Math.sin(t*.7+ph)*.25;A.crab.rotation.z=Math.sin(t*8+ph)*.04;}
  if(A.legs){for(const L of A.legs)L.o.rotation.z=-.35-Math.sin(t*1.6+L.i+L.k*.6+ph)*.25;A.octo.position.y=Math.sin(t*.9+ph)*.03;}
  if(A.star)g.rotation.y=t*.05+ph;}

/* ---------- 해산물관: 해산물마다 뚜껑까지 닫힌 유리 수조 ---------- */
// 움직이는 동안의 크기까지 모두 재서 수조보다 항상 작게 맞춰요 (밖으로 안 튀어나와요)
function seaFit(mesh,ph,w,h,d){const b=new THREE.Box3(),q=new THREE.Box3(),holder=new THREE.Group();holder.add(mesh);
  for(let i=0;i<36;i++){animSea(mesh,i*.37,ph);holder.updateMatrixWorld(true);q.setFromObject(holder);b.union(q);}
  const s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=Math.min(w/s.x,h/s.y,d/s.z,2.2);
  mesh.position.x-=c.x;mesh.position.z-=c.z;const o=new THREE.Group();o.scale.setScalar(k);holder.position.set(0,-b.min.y,0);
  const inner=new THREE.Group();inner.position.set(-c.x,0,-c.z);mesh.position.x+=c.x;mesh.position.z+=c.z;inner.add(holder);o.add(inner);return o;}
function buildSeaHall(){
  const m=museum(),list=SEA.filter(s=>m.sea[s.id]),items=list.map(d=>({d}));const backD=3.4,rows=muLayout(items),hz=muHz(rows,backD),hx=MU_HX;
  const{sc,L,add}=muHall(hx,hz,{bg:0x123a4a,sky:0xbfe8ff,ground:0x2a4a5a,hemi:.9,dir:.55,floor:0x3a6a78,wall:0x2a5a6a,path:0xd8c8a0,mat:0x2a9a8a,caustic:0x8ae8ff});
  items.forEach((it,i)=>{it.z=-hz+backD+1.4+it.row*MU_ROW;const d=it.d,W=2.5,g=muTank(sc,{x:it.x,z:it.z,w:W},d.night?'deep':i%3?'dock':'tropical');
    const fit=seaFit(buildSeaMesh(d),i,W-.5,1.12,MU_TD-.36);fit.position.y=d.kind==='jelly'?.98:.86;g.add(fit);const mesh=fit.children[0].children[0].children[0];IS.muAnim.push({fn:t=>animSea(mesh,t,i)});
    const sg=makeSign(d.name,1.5,.32,'#eafcff','#1a5a6a');sg.position.set(it.x,2.58,it.z+MU_TD/2);sc.add(sg);
    IS.isolids.push({x:it.x,z:it.z,hw:W/2+.12,hd:MU_TD/2+.12});IS.iobjs.push({kind:'exhibit',sea:d.id,x:it.x,z:it.z+MU_TD/2+.5,alive:true});});
  // 안쪽 끝: 커다란 바위와 해초 숲 (가운데는 통로)
  for(let k=0;k<11;k++){const x=-10+k*2;if(Math.abs(x)<2)continue;add(new THREE.DodecahedronGeometry(.7+k%3*.2,0),L(0x5a6a6a),x,.5,-hz+1.1+(k%2)*.3);}
  for(let k=0;k<28;k++){const h=1+Math.random()*1.6,x=-hx+1+Math.random()*(hx*2-2);if(Math.abs(x)<1.5)continue;add(new THREE.ConeGeometry(.08,h,5),L(0x3a8a4a),x,h/2,-hz+.5+Math.random()*1.3);}
  muBackSolid(-hz+1.2,1.1);
  if(!list.length)toast('아직 기증한 해산물이 없어요. 바다에서 잠수해서 잡아 관장님께 기증해요.');}

/* ---------- 수영 전용 버튼 (찌 던지기와 따로) ---------- */
// 화면 아래 🏊 버튼 또는 Q 키: 바닷가에서는 뛰어들기, 헤엄칠 때는 잠수 / 올라가기
function swimBtnAct(){
  if(view!=='island'||!IS.ready||IS.mode==='interior'||!$('#modal').hidden||B||IS.talking||F.mode!=='idle'||animBusy())return;
  if(IS.swim){swimAct();return;}
  if(IS.drive||IS.cable||IS.rail||IS.sailing||IS.ride||IS.doorAnim||IS.build||IS.place)return;
  const o=IS._swimAvail;if(o){if(IS.charge){IS.charge=null;$('#charge').hidden=true;}startSwim(o);}
  else toast('바닷가(모래사장 · 부두 끝)에서 바다에 들어갈 수 있어요');}
function swimUI(dt,inside){const b=$('#swimBtn');if(!b)return;
  let txt=null;
  if(!inside&&view==='island'&&!B&&F.mode==='idle'){
    if(IS.swim){if(!IS.swim.jump)txt=IS.swim.dive?null:swimShore()?'🏖 뭍으로 올라가기':'🤿 잠수하기';}
    else if(!IS.drive&&!IS.cable&&!IS.rail&&!IS.sailing&&!IS.ride&&!IS.doorAnim&&!IS.build&&!IS.place){IS._swimAvail=swimSpotSticky(dt);if(IS._swimAvail)txt='🏊 바다에 들어가기';}}
  if(!txt){if(!b.hidden)b.hidden=true;return;}
  const h=`${txt}<span class="kbd">Q</span>`;if(b.innerHTML!==h)b.innerHTML=h;if(b.hidden)b.hidden=false;}
{const b=document.createElement('button');b.id='swimBtn';b.hidden=true;b.className='swimbtn';b.onclick=e=>{e.stopPropagation();swimBtnAct();};b.addEventListener('pointerdown',e=>e.stopPropagation());
  const host=document.getElementById('stageWrap');if(host)host.appendChild(b);
  const st=document.createElement('style');st.textContent=`.swimbtn{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);background:#2a9ab8;color:#fff;border:2px solid #1a6a88;border-radius:18px;padding:8px 16px;font:inherit;font-family:var(--display,inherit);font-size:15px;box-shadow:0 3px 0 #1a6a88;cursor:pointer;z-index:6;white-space:nowrap}
.swimbtn .kbd{margin-left:8px;background:rgba(255,255,255,.25);border-radius:6px;padding:0 6px;font-size:12px}.swimbtn:active{transform:translateX(-50%) translateY(2px);box-shadow:0 1px 0 #1a6a88}
html.mob .swimbtn{bottom:auto;top:58%;left:auto;right:max(12px,env(safe-area-inset-right,0px));transform:none;font-size:14px}html.mob .swimbtn .kbd{display:none}`;document.head.appendChild(st);
  addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){swimBtnAct();}});}
