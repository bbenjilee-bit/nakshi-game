'use strict';
/* ================= 제작법 ================= */
const BENCH_NEED={branch:5,stone:3};
const RECIPES=[
  {id:'rod',cat:'tool',name:'나무 낚싯대',desc:'물가를 보고 클릭하면 찌를 던져요. 실을 감은 소박한 나무 막대예요.',need:{branch:4,fiber:4},own:()=>S.tools.rod>=1,make:()=>{S.tools.rod=1;}},
  {id:'axe',cat:'tool',name:'돌도끼',desc:'나무 앞에서 클릭해 베요. (3번 내리치기)',need:{branch:3,stone:2,fiber:2},own:()=>S.tools.axe>=1,make:()=>S.tools.axe=1},
  {id:'pick',cat:'tool',name:'돌곡괭이',desc:'바위 앞에서 클릭해 깨요. 돌멩이와 철광석이 나와요.',need:{branch:3,stone:3,fiber:2},own:()=>S.tools.pick>=1,make:()=>S.tools.pick=1},
  {id:'net',cat:'tool',name:'잠자리채',desc:'곤충 근처에서 클릭해 잡아요.',need:{branch:2,fiber:5},own:()=>S.tools.net>=1,make:()=>S.tools.net=1},
  {id:'sling',cat:'tool',name:'새총',desc:'하늘을 떠다니는 선물 풍선을 맞혀 떨어뜨려요.',need:{branch:4,fiber:4},own:()=>S.tools.sling>=1,make:()=>S.tools.sling=1},
  {id:'rope',cat:'tool',name:'올가미',desc:'야생동물 근처에서 클릭해 붙잡아요. 천천히 다가가야 해요.',need:{fiber:6,branch:1},own:()=>S.tools.rope>=1,make:()=>S.tools.rope=1},
  {id:'rod2',cat:'tool',name:'대나무 낚싯대',desc:'대나무 마디에 코르크 손잡이와 나무 릴. 더 빨리 감기고 줄이 덜 끊어져요.',need:{log:2,fiber:6,ore:1},pre:()=>S.tools.rod>=1,preTxt:'나무 낚싯대 먼저',own:()=>S.rod>=5,make:()=>S.rod=Math.max(S.rod,5)},
  {id:'rod3',cat:'tool',name:'철 낚싯대',desc:'은빛 금속대에 가이드 고리와 스피닝 릴. 큰 물고기와 괴물도 버텨요. 희귀어 확률 +12%',need:{log:3,ore:4,shell:2},pre:()=>S.rod>=5,preTxt:'대나무 낚싯대 먼저',own:()=>S.rod>=10,make:()=>S.rod=Math.max(S.rod,10)},
  {id:'rod4',cat:'tool',name:'용골 낚싯대',desc:'남색 용골대에 금빛 장식과 빛나는 보석. 전설의 물고기를 노려요.',need:{log:5,ore:8,shell:5,herb:3},pre:()=>S.rod>=10,preTxt:'철 낚싯대 먼저',own:()=>S.rod>=15,make:()=>S.rod=Math.max(S.rod,15)},
  {id:'rod5',cat:'tool',name:'산호 낚싯대',desc:'분홍 산호 가지가 감싼 낚싯대. 진주가 박힌 릴이 힘센 물고기도 술술 감아요.',need:{log:8,ore:16,shell:12,herb:6},pre:()=>S.rod>=15,preTxt:'용골 낚싯대 먼저',own:()=>S.rod>=20,make:()=>S.rod=Math.max(S.rod,20)},
  {id:'rod6',cat:'tool',name:'별빛 낚싯대',desc:'밤하늘을 담은 낚싯대. 별이 반짝이고 초승달 릴이 돌아가는 최고의 낚싯대.',need:{log:12,ore:24,shell:18,herb:10},pre:()=>S.rod>=20,preTxt:'산호 낚싯대 먼저',own:()=>S.rod>=25,make:()=>S.rod=Math.max(S.rod,25)},
  {id:'axe2',cat:'tool',name:'철도끼',desc:'나무를 한 번에 베고 통나무가 더 나와요.',need:{log:2,ore:3},pre:()=>S.tools.axe>=1,preTxt:'돌도끼 먼저',own:()=>S.tools.axe>=2,make:()=>S.tools.axe=2},
  {id:'pick2',cat:'tool',name:'철곡괭이',desc:'바위를 한 번에 깨고 철광석이 잘 나와요.',need:{log:2,ore:4},pre:()=>S.tools.pick>=1,preTxt:'돌곡괭이 먼저',own:()=>S.tools.pick>=2,make:()=>S.tools.pick=2},
  {id:'net2',cat:'tool',name:'황금 잠자리채',desc:'멀리서도 놓치지 않고 잡아요.',need:{log:1,ore:2,shell:3},pre:()=>S.tools.net>=1,preTxt:'잠자리채 먼저',own:()=>S.tools.net>=2,make:()=>S.tools.net=2},
  ...BOBBERS.map(b=>({id:'b_'+b.id,cat:'bob',name:b.name,desc:b.desc,need:b.need||{},own:()=>!b.need||S.bobbers.includes(b.id),make:()=>{S.bobbers.push(b.id);S.bobber=b.id;refreshGear();setTimeout(()=>toast(`${b.name}를 낚싯줄에 달았어요! 작업대 “찌” 탭이나 메뉴의 🎣 찌 바꾸기(C 키)에서 언제든 바꿀 수 있어요.`),300);}})),
  {id:'pocket',cat:'etc',name:'가방 넓히기',desc:'가방이 10칸 늘어나요. (최대 60칸 · 상점에서 골드로도 넓힐 수 있어요)',need:{fiber:10,shell:4},own:()=>S.pocketCap>=60,make:()=>{S.pocketCap+=10;ensurePocket();}},
  {id:'potion',cat:'etc',name:'회복약',desc:'괴물 전투에서 체력 +45. 여러 개 만들 수 있어요.',need:{herb:2,shell:1},repeat:true,make:()=>S.potions++}
];

/* ================= 입력 ================= */
function bindIslandInput(){
  const cv3=IS.cv3;let drag=null;
  cv3.addEventListener('contextmenu',e=>e.preventDefault());
  cv3.addEventListener('pointerdown',e=>{
    if(!$('#modal').hidden||CU.open)return;
    if(B&&B.turn==='timing'){strike();return;}
    if(F.mode!=='idle'&&e.button===0&&!IS.talking){IS.hold=true;fishPress();cv3.setPointerCapture?.(e.pointerId);return;}
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,btn:e.button,moved:false};IS.dragging=true;cv3.setPointerCapture?.(e.pointerId);
    if(e.button===0)chargeStart();});
  cv3.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.moved=true;cv3.style.cursor='grabbing';}
    if(drag.moved&&IS.mode!=='interior'){IS.yaw-=(e.clientX-drag.x)*.008;drag.x=e.clientX;drag.y=e.clientY;}});
  const end=e=>{IS.hold=false;IS.dragging=false;if(IS.charge){chargeEnd(e.type!=='pointerup');}else if(drag&&!drag.moved&&drag.btn===0&&e.type==='pointerup')toolUse();drag=null;cv3.style.cursor='';};
  cv3.addEventListener('pointerup',end);cv3.addEventListener('pointercancel',end);
  cv3.addEventListener('wheel',e=>{e.preventDefault();IS.dist=clamp(IS.dist+e.deltaY*.01,8,22);},{passive:false});
  const joy=$('#joy'),knob=joy.querySelector('i');let jid=null;
  const jm=e=>{const r=joy.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const d=Math.hypot(dx,dy),mx=r.width/2-10;if(d>mx){dx*=mx/d;dy*=mx/d;}
    knob.style.transform=`translate(${dx}px,${dy}px)`;IS.joy={x:dx/mx,y:dy/mx};};
  joy.addEventListener('pointerdown',e=>{e.stopPropagation();jid=e.pointerId;joy.setPointerCapture?.(e.pointerId);jm(e);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e);});
  const je=()=>{jid=null;knob.style.transform='';IS.joy={x:0,y:0};joy.classList.remove('floating');joy.style.left=joy.style.top=joy.style.bottom='';};joy.addEventListener('pointerup',je);joy.addEventListener('pointercancel',je);
  // 모바일: 화면 왼쪽 절반 어디든 누르면 그 자리에 조이스틱이 생겨요
  const floatOK=e=>e.pointerType==='touch'&&document.documentElement.classList.contains('touch')&&$('#modal').hidden&&!CU.open&&!B&&F.mode==='idle'&&!bagOpen;
  cv3.addEventListener('pointerdown',e=>{if(jid!==null||!floatOK(e))return;const r=$('#stageWrap').getBoundingClientRect();if(e.clientX-r.left>r.width*.5)return;
    e.stopImmediatePropagation();e.preventDefault();const w=joy.offsetWidth||150;joy.classList.add('floating');
    joy.style.left=`${clamp(e.clientX-r.left-w/2,4,r.width-w-4)}px`;joy.style.top=`${clamp(e.clientY-r.top-w/2,4,r.height-w-4)}px`;joy.style.bottom='auto';
    jid=e.pointerId;cv3.setPointerCapture?.(e.pointerId);jm(e);},true);
  cv3.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;e.stopImmediatePropagation();jm(e);},true);
  for(const t of['pointerup','pointercancel'])cv3.addEventListener(t,e=>{if(e.pointerId!==jid)return;e.stopImmediatePropagation();je();},true);
  const ub=$('#useBtn'),tb=$('#toolBtn');
  ub.addEventListener('pointerdown',e=>{e.preventDefault();ub.setPointerCapture?.(e.pointerId);IS.hold=true;pressAction();});
  tb.addEventListener('pointerdown',e=>{e.preventDefault();tb.setPointerCapture?.(e.pointerId);IS.hold=true;if(F.mode!=='idle')fishPress();else if(!chargeStart())toolUse();});
  for(const b of[ub,tb]){const ue=e=>{IS.hold=false;if(IS.charge)chargeEnd(e.type!=='pointerup');};b.addEventListener('pointerup',ue);b.addEventListener('pointercancel',ue);}
  window.addEventListener('keydown',e=>{if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(view!=='island'||!$('#modal').hidden||CU.open)return;
    const k=e.code;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
    if(B){if(e.repeat)return;if((k==='Space'||k==='KeyE')&&B.turn==='timing')strike();
      if(B.turn==='player'){const map={Digit1:'attack',Digit2:'bind',Digit3:'defend',Digit4:'potion',Digit5:'flee'};if(map[k])act(map[k]);}return;}
    if(k==='KeyG'&&!e.repeat&&F.mode==='idle'&&IS.mode!=='interior'){endPlace();setBuild(IS.build?null:'up');return;}
    if(IS.place&&k==='KeyR'&&!e.repeat){rotatePlace();return;}
    if(IS.place&&k==='KeyT'&&!e.repeat){cycleFence();return;}
    if(k==='Escape'&&(IS.place||IS.build)){endPlace();setBuild(null);return;}
    if(k==='KeyZ'&&!e.repeat&&F.mode==='idle'){setSit(!IS.sit);return;}
    if(k==='KeyB'&&!e.repeat&&!IS.talking&&F.mode==='idle'){e.preventDefault();toggleBag();return;}
    if(bagOpen){if(k==='Escape')toggleBag(false);return;}
    if(/^Digit[1-8]$/.test(k)&&!e.repeat&&F.mode==='idle'){equip(TOOLKEYS[+k.slice(5)-1][0]);return;}
    if(IS.talking){if(k==='Escape')closeTalk();return;}
    IS.keys.add(k);
    if(k==='KeyE'||k==='Space'||k==='KeyF'){IS.hold=true;if(!e.repeat)pressAction();}
    if(k==='Escape'&&['cast','wait','bite','reel'].includes(F.mode)){toast('줄을 거뒀다');endFishing();}});
  window.addEventListener('keyup',e=>{IS.keys.delete(e.code);if(e.code==='KeyE'||e.code==='Space'||e.code==='KeyF')IS.hold=false;});
  window.addEventListener('blur',()=>{IS.keys.clear();IS.hold=false;});
  if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)joy.hidden=false;
}
function pressAction(){
  if(view!=='island'||!IS.ready||!$('#modal').hidden||B||IS.talking)return;
  if(F.mode!=='idle')return fishPress();
  interact();
}
const canAct=()=>canActBase()&&!IS.charge;
const canActBase=()=>view==='island'&&IS.ready&&$('#modal').hidden&&!CU.open&&!bagOpen&&!B&&!IS.talking&&F.mode==='idle'&&!animBusy();

/* ================= 대상 찾기 ================= */
const REACH={xmastree:3.2,tbench:2.4,aquadoor:2.6,aquaout:1.8,muexit:1.6,mumap:1.5,mudesk:2.4,mutank:2.2,exhibit:1.8,hoteldoor:2.4,hotelexit:1.6,hoteldesk:2.4,hotellift:2.2,hallexit:1.6,hallclerk:2.3,hallmap:2.2,present:2,cityhall:2.6,ride:4,unride:9,gate:1.8,resdoor:2,resexit:1.6,resident:2.2,snow:3,snowman:1.9,shopdoor:2.2,shopexit:1.6,clerk:2.3,gearshelf:2.1,rack:2.1,sellbox:1.9,roomdoor:1.8,pick:1.9,drop:1.9,tree:2.4,rock:2.4,bench:2.6,car:2.7,carcall:2,station:4.6,cable:2.6,rubble:3,guide:2.3,npc:2.4,door:2,pen:2.2,vehicle:3,animal:2.6,exit:1.6,placed:1.7};
function nearest(list,ok,P,face){let best=null,bs=1e9;
  for(const o of list){if(!o.alive||!ok(o))continue;const reach=o.kind==='bug'?(S.tools.net>=2?4:3):REACH[o.kind]||2;const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz);if(d>reach)continue;
    const f=d>0?(dx*face.x+dz*face.z)/d:1;const sc=d-f*.8+(o===IS.follower&&o.state==='tamed'?.9:0)-(o.kind==='pick'||o.kind==='drop'?.6:0)-(o.kind==='pen'||o.kind==='door'||o.kind==='vehicle'?.4:0);if(sc<bs){bs=sc;best=o;}}return best;}
function findTargets(){
  const P=IS.pl.g.position,a=IS.pl.g.rotation.y,face={x:Math.sin(a),z:Math.cos(a)};
  if(IS.mode==='interior'){IS.cur=nearest(IS.iobjs,o=>true,P,face);IS.tcur=null;return;}
  if(IS.drive||IS.cable||IS.rail){IS.cur=IS.drive?CAR_OUT:IS.rail?TRAIN_OUT:CABLE_OUT;IS.tcur=null;return;}
  if(IS.sailing){IS.cur=findLanding();IS.tcur=S.equip==='rod'?findCast(IS.charge?3.2+chargeP()*8.3:undefined):null;return;}
  IS.cur=nearest(IS.objs,o=>['pick','drop','tree','npc','door','shopdoor','resdoor','gate','snowman','cityhall','hoteldoor','aquadoor','present','bench','car','carcall','station','cable','pen','vehicle','xmastree','tbench','igloodoor','rubble','guide'].includes(o.kind)||o.kind==='animal'&&o.state!=='pen',P,face);
  if(IS.ride){IS.cur=rideLanding();IS.tcur=S.equip==='rod'?findCast(IS.charge?3.2+chargeP()*8.3:undefined):null;return;}
  {const rt=rideTarget();if(rt)IS.cur=rt;}// 친구 배가 옆에 있으면 함께 타기가 먼저
  if(!IS.cur)IS.cur=snowTarget();
  if(IS.place){IS.tcur={kind:'place',x:0,z:0,alive:true};return;}
  IS.tcur=IS.build?tileTarget():nearest(IS.objs,o=>o.kind==='tree'||o.kind==='rock'||o.kind==='spider'||o.kind==='bug'||o.kind==='animal'&&o.state==='wild',P,face);
  if(S.equip==='sling'&&!IS.build){const bt=balloonTarget();if(bt)IS.tcur=bt;}
  if(S.equip==='rod'&&!IS.build)IS.tcur=findCast(IS.charge?3.2+chargeP()*8.3:undefined)||IS.tcur;
}
function eInfo(o){
  if(!o)return null;
  switch(o.kind){
    case'pick':return{t:o.mat==='herb'?'약초 뽑기':o.mat==='fiber'?'풀 뽑기':`${ITEMS[o.mat].n} 줍기`,ok:true};
    case'drop':return{t:`${o.k==='gold'?'돈 주머니':itemName(o)} 줍기`,ok:true};
    case'tree':return{t:o.palm?'야자수 흔들기':'나무 흔들기',ok:true};
    case'npc':return{t:`${o.def.name}와 이야기하기`,ok:true};
    case'door':return{t:aptOn()?'🏢 우리 아파트에 들어가기':'집에 들어가기',ok:true};
    case'shopdoor':return{t:'상점에 들어가기',ok:true};
    case'resdoor':return resHome(o.id)?{t:`${RESIDENTS[o.id].name}네 집에 들어가기`,ok:true}:{t:`${RESIDENTS[o.id].name}네 집 · 아무도 없어요`,ok:false};
    case'resexit':return{t:'밖으로 나가기',ok:true};
    case'resident':return{t:`${RESIDENTS[o.id].name}와 이야기하기`,ok:true};
    case'ride':return{t:`${o.name}의 배에 함께 타기`,ok:true};
    case'unride':return o.ok?{t:'배에서 내리기',ok:true}:{t:`${o.name}의 배에 타는 중 · 뭍 가까이에서 내려요`,ok:false};
    case'cityhall':return{t:'시청에 들어가기',ok:true};
    case'hallexit':return{t:'밖으로 나가기',ok:true};
    case'hoteldoor':return{t:'호텔에 들어가기',ok:true};
    case'aquadoor':return{t:'아쿠아리움에 들어가기',ok:true};
    case'car':return{t:'🚗 차에 타기',ok:true};case'carcall':return{t:'🚗 자동차 가게 · 차 부르기',ok:true};case'station':return{t:TR.at===CUR.id?'🚂 기차에 타기':'🔔 기차 부르기',ok:true};case'trainoff':return o.ok?{t:'🚉 이 역에서 내리기',ok:true}:{t:`🚂 다음 역: ${ISLANDS[TR.next].name}`,ok:false};case'caroff':return S.car.w&&!carShore()?{t:'🌊 물 위 · 뭍 가까이에서 내려요',ok:false}:{t:'차에서 내리기',ok:true};case'cable':return{t:'🚡 케이블카 타기',ok:true};case'cableoff':return o.ok?{t:'🚡 산꼭대기역에서 내리기',ok:true}:{t:'🚡 '+o.t,ok:false};
    case'rubble':return{t:`${RESIDENTS[o.id].name}네 집 다시 지어 주기`,ok:true};case'guide':return{t:'🗺 섬 안내도 보기',ok:true};
    case'muexit':return{t:o.out?'출구로 나가기':'밖으로 나가기',ok:true};
    case'aquaout':return{t:'수족관 출구 (입구는 건물 반대편)',ok:true};
    case'mumap':return{t:'안내도 보기 · 관 고르기',ok:true};
    case'mudesk':return{t:'관장님 · 생물 기증하기',ok:true};
    case'mutank':return{t:'옛 수조 보기',ok:true};
    case'exhibit':return{t:'전시 보기',ok:true};
    case'hotelexit':return{t:o.room?'로비로 나가기':'밖으로 나가기',ok:true};
    case'hoteldesk':return{t:'프런트 · 숙박비 받기 · 객실 늘리기',ok:true};
    case'hotellift':return{t:'엘리베이터 · 객실로 가기',ok:true};
    case'hallclerk':return{t:'창구 직원과 이야기 · 섬 꾸미기',ok:true};
    case'hallmap':return{t:'섬 지도 보기',ok:true};
    case'present':return{t:'선물 열기 🎁',ok:true};
    case'gate':return{t:IS.gateOpen?'울타리 문 닫기':'울타리 문 열기',ok:true};
    case'snow':return{t:invCount('snowball')>=3?'눈사람 만들기 ☃️ (눈덩이 3개)':`눈 뭉치기 (눈덩이 ${invCount('snowball')}/3)`,ok:true};
    case'snowman':return{t:'눈사람',ok:true};
    case'xmastree':return{t:'🎄 크리스마스 트리',ok:true};
    case'shopexit':return{t:'밖으로 나가기',ok:true};
    case'clerk':return{t:'점원과 이야기 · 장비 사기',ok:true};
    case'gearshelf':return{t:'진열대 보기 · 장비',ok:true};
    case'rack':return{t:'옷걸이 보기 · 옷 사기',ok:true};
    case'sellbox':return{t:'생선 상자 · 팔기',ok:true};
    case'exit':return{t:'밖으로 나가기',ok:true};
    case'roomdoor':return{t:`${roomRo(ROOM_NAMES[o.to])} 가기`,ok:true};
    case'placed':return{t:`${itemName(o.it)} 만지기`,ok:true};
    case'tbench':return{t:'작업대에서 만들기',ok:true};
    case'bench':return S.bench?{t:'작업대에서 만들기',ok:true}:{t:`작업대 짓기 (${needTxt(BENCH_NEED)})`,ok:canPay(BENCH_NEED)};
    case'pen':return{t:IS.follower&&IS.follower.state==='tamed'?`${IS.follower.def.name}를 우리에 넣기`:'동물 우리 보기',ok:true};
    case'vehicle':return{t:'배 타기',ok:true};
    case'disembark':return{t:'배에서 내리기',ok:true};
    case'animal':return o.state==='wild'?null:o.state==='leashed'?{t:`${o.def.name}에게 먹이 주기 (${o.trust}/${o.def.need})`,ok:true}:{t:`${o.def.name} 쓰다듬기`,ok:true};
  }
}
// 돌 · 나무 · 곤충 · 동물은 가까이 가면 이름만 보여줘요
const tInfoName=o=>o.kind==='rock'?{t:o.ore?'광석 바위':'돌',ok:true,name:true}:{t:o.palm?'야자수':o.fruit&&ITEMS[o.fruit]?`${ITEMS[o.fruit].n}나무`:'나무',ok:true,name:true};
const NEED={balloon:'sling',spider:'net',tree:'axe',rock:'pick',bug:'net',animal:'rope',cast:'rod'};
function tInfo(o){
  if(!o)return null;
  if(o.kind==='place')return placeInfo();
  if(o.kind==='balloon')return S.equip==='sling'?{t:'선물 풍선 맞히기',ok:true}:{t:'7번 키로 새총 들기',ok:false};
  if(o.kind==='build')return{t:BUILD_KINDS[IS.build]||'공사',ok:true};
  if(o.kind==='spider')return{t:'타란튤라',ok:true,name:true};
  if(o.kind==='rock'||o.kind==='tree')return tInfoName(o);
  if(o.kind==='bug')return{t:o.bug.name,ok:true,name:true};
  if(o.kind==='animal')return{t:o.def.name,ok:true,name:true};
  const need=NEED[o.kind];
  if(need&&S.equip!==need){const i=TOOLKEYS.findIndex(t=>t[0]===need),nm=TOOLKEYS[i][1];return S.tools[need]?{t:`${i+1}번 키로 ${nm} 들기`,ok:false}:{t:`${nm}${josa(nm,'이','가').slice(-1)} 필요해요 (작업대)`,ok:false};}
  if(o.kind==='bug')return{t:`꾹 눌렀다 놓기 · ${o.bug.name} 잡기`,ok:true};
  if(o.kind==='cast')return{t:`꾹 눌러 멀리 던지기 · ${LOCS[o.zone].name}`,ok:true};
  switch(o.kind){
    case'tree':return{t:o.palm?'야자수':o.fruit&&ITEMS[o.fruit]?`${ITEMS[o.fruit].n}나무`:'나무',ok:true,name:true};
    case'rock':return{t:o.ore?'광석 바위':'돌',ok:true,name:true};
    case'bug':return S.tools.net?{t:`${o.bug.name} 잡기`,ok:true}:{t:`${o.bug.name} · 잠자리채가 필요해요`,ok:false};
    case'animal':return S.tools.rope?{t:`${o.def.name} 붙잡기`,ok:true}:{t:'올가미가 필요해요',ok:false};
    case'cast':return S.tools.rod?{t:`낚싯대 던지기 · ${LOCS[o.zone].name}`,ok:true}:{t:'낚싯대가 필요해요 (작업대)',ok:false};
  }
}

/* ================= E: 줍기 · 흔들기 · 말 걸기 ================= */
function faceTo(o){const P=IS.pl.g.position;IS.pl.g.rotation.y=Math.atan2(o.x-P.x,o.z-P.z);}
function interact(){
  if(!canAct())return;const o=IS.cur;
  if(!o){pop('주변에 아무것도 없어요','#5a4632');return;}
  faceTo(o);
  switch(o.kind){
    case'pick':{if(!freeSlots()&&!S.pocket.some(s=>s&&s.k===o.mat&&s.n<ITEMS[o.mat].stack)){toast('주머니가 가득 찼어요');return;}
      playAnim(o.bend,()=>{o.alive=false;o.mesh.visible=false;o.respawn=rand(45,90);const n=o.mat==='branch'||o.mat==='fiber'?(Math.random()<.4?2:1):1;invAdd(o.mat,n);
        pop(`+${n} ${ITEMS[o.mat].n}`,'#fff',o.x,1.6,o.z);sfx('pop');afterChange();});break;}
    case'drop':{if(o.k!=='gold'&&!freeSlots()&&!S.pocket.some(s=>s&&s.k===o.k&&s.n<ITEMS[o.k].stack)){toast('주머니가 가득 찼어요');return;}
      playAnim('pick',()=>{if(!o.alive)return;o.alive=false;(o.mesh.parent||IS.world).remove(o.mesh);IS.objs.splice(IS.objs.indexOf(o),1);
        if(o.k==='gold'){const g=100*o.n;S.gold+=g;pop(`+${g} G`,'#ffe066',o.x,1.6,o.z);}else{const got=invAdd(o.k,o.n,o.d);if(got<o.n)spawnDrop(o.k,o.x,o.z,o.d,o.n-got);pop(`+${got} ${o.k==='fish'||o.k==='bug'||o.k==='furn'?itemName(o):ITEMS[o.k].n}`,'#fff',o.x,1.6,o.z);}
        sfx('pop');afterChange();});break;}
    case'tree':playAnim('shake',()=>shakeTree(o));break;
    case'npc':openTalk(o);break;
    case'door':aptOn()?openApt(o):doorEnter(o,enterHouse);break;
    case'shopdoor':doorEnter(o,enterShop);break;
    case'resdoor':if(!resHome(o.id)){sfx('miss');toast(`${RESIDENTS[o.id].name}는 지금 집에 없어요. 문이 잠겨 있어요. (밤이 되면 돌아와요)`);break;}doorEnter(o,()=>enterResHouse(o.id));break;
    case'resexit':exitResHouse();break;
    case'resident':{const n=IS.npcs.find(k=>k.id===o.id);if(n)openTalk(n);break;}
    case'ride':startRide(o);break;
    case'unride':if(o.ok)endRide(o);break;
    case'cityhall':doorEnter(o,enterHall);break;
    case'hallexit':exitHall();break;
    case'hoteldoor':doorEnter(o,()=>enterHotel(-1));break;
    case'aquadoor':doorEnter(o,()=>enterMuseum(-1));break;
    case'car':carIn();break;case'caroff':carOut();break;case'carcall':openCarShop();break;case'station':trainUse();break;case'trainoff':trainOff();break;case'cable':cableGo(o);break;case'cableoff':cableOff();break;case'rubble':openRubble(o);break;case'guide':openGuide();break;
    case'muexit':exitMuseum(o.out);break;
    case'aquaout':toast('여기는 나오는 문이에요. 들어가는 문은 건물 반대편에 있어요!');break;
    case'mudesk':openDonate();break;
    case'mumap':muMapMenu();break;
    case'mutank':setView('aquarium');break;
    case'exhibit':showExhibit(o);break;
    case'hotelexit':exitHotel();break;
    case'hoteldesk':openDesk();break;
    case'hotellift':openLift();break;
    case'hallclerk':openHall();break;
    case'hallmap':toast(`${CUR.name} 지도예요. 빨강은 우리 집, 파랑은 시청, 초록은 상점이에요.`);break;
    case'present':openPresent(o);break;
    case'gate':toggleGate();break;
    case'snow':snowAction();break;
    case'xmastree':xmTreeAct();break;
    case'snowman':{const L=['눈사람이 방긋 웃고 있어요.','차가운 코가 반짝여요.','눈사람에게 인사했어요!'];toast(L[Math.floor(Math.random()*L.length)]);break;}
    case'shopexit':exitShop();break;
    case'clerk':case'gearshelf':openShopModal('gear');break;
    case'rack':openShopModal('ward');break;
    case'sellbox':openShopModal('sell');break;
    case'exit':exitHouse();break;
    case'roomdoor':goRoom(o.to);break;
    case'placed':openPlaced(o);break;
    case'bench':openBench();break;
    case'tbench':openTravelBench();break;
    case'pen':openPen();break;
    case'vehicle':openTravel(o.v);break;
    case'disembark':disembark(o);break;
    case'animal':if(o.state==='leashed')feedAnimal(o);else if(o.state==='tamed'){openModal(`<h2>${o.def.name}</h2><p>${o.def.desc} ${CUR.home?'동물 우리 앞에서 E를 누르면 우리에 들어가요.':'우리 섬으로 데려가 우리에 넣어 줘요.'}</p><div class="btns"><button class="btn" id="mRel">풀어주기</button><button class="btn primary" id="mClose">같이 있기</button></div>`);$('#mClose').onclick=closeModal;$('#mRel').onclick=()=>{closeModal();releaseAnimal(o);};}
      else toast(`${josa(o.def.name,'은','는')} 경계하고 있어요. 올가미를 들고 클릭해서 붙잡아요.`);break;
  }
}
function shakeTree(o){
  o.shake=.7;const sk=seasonKey();
  if(o.mesh&&o.alive){const top={x:o.x,z:o.z};
    if(sk==='wi'&&!o.palm)splash3(top.x,top.z,14,false,.6,3);
    if(o.mesh.userData.fruits.length&&o.fruitN>0){for(const f of o.mesh.userData.fruits)f.visible=false;
      for(let i=0;i<o.fruitN;i++){const a=i*2.3+Math.random();spawnDrop(o.fruit,o.x+Math.cos(a)*1.2,o.z+Math.sin(a)*1.2,null);}
      sfx('pop');pop(`${ITEMS[o.fruit].n}가 떨어졌다!`,'#fff',o.x,3,o.z);o.fruitN=0;o.fruitT=rand(200,300);return;}
    if(o.shakeCd>0){pop('아무것도 떨어지지 않았다','#fff',o.x,3,o.z);return;}
    o.shakeCd=45;const r=Math.random();
    if(r<.06){spawnDrop('gold',o.x+1,o.z+.6,null,1);sfx('win');pop('돈 주머니가 떨어졌다!','#ffe066',o.x,3,o.z);}
    else if(r<.5){const n=1+(Math.random()<.4?1:0);for(let i=0;i<n;i++)spawnDrop('branch',o.x+rand(-1.2,1.2),o.z+rand(-1.2,1.2),null);pop('나뭇가지가 떨어졌다','#fff',o.x,3,o.z);sfx('pop');}
    else pop('아무것도 떨어지지 않았다','#fff',o.x,3,o.z);
  }
}
/* ================= 클릭: 도구 쓰기 ================= */
function toolUse(){
  if(!canAct()||IS.drive||IS.cable||IS.rail)return;
  if(IS.place&&IS.mode!=='interior'){confirmPlace();return;}
  if(IS.build&&IS.mode!=='interior'){doTileBuild();return;}
  if(IS.mode==='interior'){pop('집 안에서는 E로 가구를 만져요','#5a4632');return;}
  if(!S.equip){pop('숫자키 1~6으로 도구를 골라요','#5a4632');return;}
  const o=IS.tcur;
  if(!o||NEED[o.kind]!==S.equip){const msg={axe:'나무 앞에서 써요',pick:'바위 앞에서 써요',rope:'야생동물 가까이에서 써요',sling:'하늘의 선물 풍선이 가까이 오면 써요',net:'곤충 가까이에서 꾹 눌렀다 놓아요',rod:'물을 보고 꾹 눌렀다 놓아요'}[S.equip];
    playAnim({axe:'axe',pick:'mine',net:'net',rope:'rope'}[S.equip]||'pick');pop(msg,'#5a4632');return;}
  if(o.kind!=='cast')faceTo(o);
  switch(o.kind){
    case'tree':{if(!S.tools.axe){toast('나무를 베려면 도끼가 필요해요. 작업대에서 돌도끼를 만들어요.');return;}
      playAnim('axe',()=>{o.shake=.5;o.hits++;sfx('chop');if(o.hits>=2)maybeBees(o);splash3(o.x,o.z,5,false,.5,1);
        const one=S.tools.axe>=2||S.power>0;if(one&&S.tools.axe<2&&S.power>0)S.power--;
        if(o.hits>=(one?1:3)){o.alive=false;o.fall=.001;o.respawn=rand(70,110);o.hits=0;const n=S.tools.axe>=2?3:2;giveOrDrop('log',n,null,o.x,o.z);giveOrDrop('branch',1,null,o.x,o.z);
          if(o.palm)giveOrDrop('fiber',1,null,o.x,o.z);pop(`+${n} 통나무 · +1 나뭇가지`,'#fff',o.x,2.4,o.z);}afterChange();});break;}
    case'rock':{if(!S.tools.pick){toast('바위를 깨려면 곡괭이가 필요해요. 작업대에서 돌곡괭이를 만들어요.');return;}
      playAnim('mine',()=>{o.shake=.4;o.hits++;sfx('mine');shakeCam(.08);splash3(o.x,o.z,6,false,.7,.9);
        const one=S.tools.pick>=2||S.power>0;if(one&&S.tools.pick<2&&S.power>0)S.power--;
        if(o.hits>=(one?1:3)){o.alive=false;o.respawn=rand(70,110);o.hits=0;o.shrink=1;const or=o.ore?(S.tools.pick>=2?3:2):(Math.random()<(S.tools.pick>=2?.5:.25)?1:0);
          giveOrDrop('stone',2,null,o.x,o.z);if(or)giveOrDrop('ore',or,null,o.x,o.z);pop(`+2 돌멩이${or?` · +${or} 철광석`:''}`,'#fff',o.x,1.8,o.z);}afterChange();});break;}
    case'bug':netSwing(.5);break;
    case'animal':catchAnimal(o);break;
    case'balloon':shootSling(o);break;
    case'cast':{if(!S.tools.rod){toast('낚싯대가 필요해요. 작업대에서 나무 낚싯대를 만들어요 (나뭇가지 4 · 섬유 4).');return;}startCast(o);break;}
  }
}
function afterChange(){save();renderPocket();updHud();}

/* ================= 도구 고르기 · 힘 모으기 ================= */
const TOOLKEYS=[[null,'빈손'],['rod','낚싯대'],['net','잠자리채'],['axe','도끼'],['pick','곡괭이'],['rope','올가미'],['sling','새총']];
function equip(k){
  if(k&&!S.tools[k]){toast(`${TOOLKEYS.find(t=>t[0]===k)[1]}는 아직 없어요. 작업대에서 만들어요.`);return;}
  S.equip=S.equip===k?null:k;restTool();renderHotbar();save();sfx('pop');
}
function renderHotbar(){
  const el=$('#hotbar');if(!el)return;
  el.innerHTML=TOOLKEYS.map(([k,n],i)=>{const own=!k||S.tools[k];const img=k&&own&&TOOL_THUMB[k]?TOOL_THUMB[k]():'';
    return`<button class="hb ${S.equip===k?'on':''} ${own?'':'lock'}" data-k="${k||''}" aria-label="${n} (${i+1})" title="${n} (${i+1})">${img?`<img src="${img}" alt="">`:k?'<span>?</span>':'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M6 12V6a1.5 1.5 0 0 1 3 0v4V4.5a1.5 1.5 0 0 1 3 0V10V5.5a1.5 1.5 0 0 1 3 0V11v-3a1.5 1.5 0 0 1 3 0v5c0 4-2.5 7-6.5 7S5 17.5 4 15l-1.5-3.5a1.4 1.4 0 0 1 2.4-1.3z" fill="#ffd9bd" stroke="#9a7a5a"/></svg>'}<kbd>${i+1}</kbd></button>`;}).join('');
  el.querySelectorAll('.hb').forEach(b=>b.onclick=()=>{if(F.mode==='idle'&&!B)equip(b.dataset.k||null);});
  // 도구칸 접기: 지금 든 도구만 남기고 숨겨요
  const t=document.createElement('button');t.className='hbfold';t.type='button';t.textContent=S.hbFold?'▼ 도구':'▲ 접기';t.setAttribute('aria-label',S.hbFold?'도구칸 펼치기':'도구칸 접기');
  t.onclick=()=>{S.hbFold=!S.hbFold;save();renderHotbar();};el.prepend(t);el.classList.toggle('folded',!!S.hbFold);
}
const chargeP=()=>IS.charge?clamp(IS.charge.t/1.1,0,1):0;
function chargeStart(){
  if(IS.build||IS.drive||IS.cable||IS.rail||!canAct()||IS.mode==='interior')return false;const k=S.equip;if(k!=='rod'&&k!=='net')return false;
  if(k==='rod'&&!findCast(11.5)){pop('물 쪽을 보고 던져요','#5a4632');return true;}
  IS.charge={k,t:0};$('#charge').hidden=false;$('#chargeLbl').textContent=k==='rod'?'던질 힘':'휘두를 힘';return true;
}
function chargeEnd(cancel){
  const c=IS.charge;IS.charge=null;$('#charge').hidden=true;if(!c||cancel)return;
  const p=clamp(c.t/1.1,0,1);
  if(c.k==='rod'){const o=findCast(3.2+p*8.3);if(!o){pop('물 쪽을 보고 던져요','#5a4632');return;}startCast(o);if(p>.8)pop('멀리 던졌다!','#fff',o.x,1.4,o.z);}
  else netSwing(p);
}
// 잠자리채: 꾹 누른 힘만큼 앞쪽 한 지점(링)을 덮어요. 곤충이 링 안에 있어야 잡혀요.
function netSpot(p){const P=IS.pl.g.position,a=IS.pl.g.rotation.y,d=1.3+p*1.6;return{x:P.x+Math.sin(a)*d,z:P.z+Math.cos(a)*d,r:S.tools.net>=2?1:.72};}
function netHitAt(s){let best=null,bd=1e9;for(const b of[...IS.bugs,...(IS.spiders||[])]){if(!b.alive)continue;const d=Math.hypot(b.x-s.x,b.z-s.z);if(d<s.r&&d<bd){bd=d;best=b;}}return best;}
function netSwing(p){
  playAnim('net',()=>{const s=netSpot(p),o=netHitAt(s),P=IS.pl.g.position;
    if(!o){sfx('miss');for(const b of IS.bugs)if(b.alive&&Math.hypot(b.x-s.x,b.z-s.z)<2.2)b.flee=1.2;return;}
    if(o.kind==='spider'){catchSpider(o,1);return;}
    if(!freeSlots()){toast('가방이 가득 차서 놓아줬어요');return;}
    o.alive=false;IS.sc.remove(o.mesh);IS.objs.splice(IS.objs.indexOf(o),1);IS.bugs.splice(IS.bugs.indexOf(o),1);
    S.bugdex[o.bug.id]=(S.bugdex[o.bug.id]||0)+1;const cm=recordBug(o.bug);invAdd('bug',1,{id:o.bug.id,cm});sfx('catch');gainXp(3);afterChange();});
}

/* ================= 작업대 ================= */
let benchTab='tool';
function openBench(){
  IS.keys.clear();IS.hold=false;
  if(!S.bench){
    openModal(`<h2>작업대 짓기</h2><p>나뭇가지와 돌멩이를 모아 작업대를 지으면 낚싯대, 도끼, 곡괭이, 잠자리채, 가구를 만들 수 있어요.</p>
      <div class="recipes">${rcpHtml({id:'bench',name:'작업대',desc:'도구를 만드는 튼튼한 나무 작업대.',need:BENCH_NEED},canPay(BENCH_NEED)?'':'재료 부족')}</div>
      <div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
    $('#mClose').onclick=closeModal;
    const b=$('#mcard [data-r="bench"]');if(b)b.onclick=()=>{if(!canPay(BENCH_NEED))return;pay(BENCH_NEED);S.bench=true;sfx('craft');afterChange();refreshIslandWorld();closeModal();toast('작업대를 지었다! 다시 다가가서 낚싯대부터 만들어 봐요.');};
    return;
  }
  const list=benchTab==='furn'?FURN_RECIPES:RECIPES.filter(r=>r.cat===benchTab);
  const html=list.map(r=>{let block='';if(r.cat==='bob'&&r.own&&r.own()){const on=S.bobber===r.id.slice(2);return rcpHtml(r,on?'✔ 착용 중':'',on?'':'🎣 착용하기');}if(r.own&&r.own())block='보유 중';else if(r.pre&&!r.pre())block=r.preTxt;else if(!canPay(r.need))block='재료 부족';return rcpHtml(r,block);}).join('');
  const tabs=[['tool','도구'],['bob','찌'],['furn','가구'],['etc','기타']].map(([k,n])=>`<button class="tab small" data-tab="${k}" aria-pressed="${benchTab===k}">${n}</button>`).join('');
  openModal(`<h2>작업대</h2><div class="tabs">${tabs}</div><div class="recipes">${html}</div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{benchTab=b.dataset.tab;openBench();});
  for(const r of list){const b=$(`#mcard [data-r="${r.id}"]`);if(!b)continue;b.onclick=()=>{
    if(r.cat==='bob'&&r.own&&r.own()){const id=r.id.slice(2);if(S.bobber===id)return;S.bobber=id;save();refreshGear();renderIslandPanel();sfx('pop');toast(`${BOBBY[id].name}를 낚싯줄에 달았어요! 🎣`);openBench();return;}
    if(!canPay(r.need)||(r.own&&r.own())||(r.pre&&!r.pre()))return;pay(r.need);r.make();sfx('craft');afterChange();refreshIslandWorld();
    toast(`${josa(r.name,'을','를')} 만들었다!`);openBench();};}
}
function rcpHtml(r,block,label){
  const need=Object.entries(r.need).map(([k,v])=>`<span class="${invCount(k)>=v?'':'lack'}">${ITEMS[k].n} ${invCount(k)}/${v}</span>`).join('');
  return `<div class="rcp"><h3>${r.name}</h3><button class="btn ${block?'':'primary'}" data-r="${r.id}" ${block?'disabled':''}>${block||label||(r.id==='bench'?'짓기':'만들기')}</button><p>${r.desc}</p><div class="need">${need}</div></div>`;
}
function renderIslandPanel(){
  renderHotbar();
  const tl=[[S.bench,'작업대'],[S.tools.rod,RODS[S.rod].name],[S.tools.axe,S.tools.axe>=2?'철도끼':'돌도끼'],[S.tools.pick,S.tools.pick>=2?'철곡괭이':'돌곡괭이'],[S.tools.net,S.tools.net>=2?'황금 잠자리채':'잠자리채'],[S.tools.rope,'올가미']];
  $('#bobberBtn').innerHTML=`<i class="bobdot" style="background:linear-gradient(${BOBBY[S.bobber].c} 50%,${BOBBY[S.bobber].c2} 50%)"></i>찌: ${BOBBY[S.bobber].name}`;
  {const used=S.pocket.filter(Boolean).length;$('#bagCount').textContent=`${used}/${S.pocketCap}`;$('#bagBtn').classList.toggle('full',used>=S.pocketCap);}
  $('#tools').innerHTML=tl.map(([on,n])=>`<span class="tool ${on?'on':''}">${on?'':'없음 · '}${n}</span>`).join('')+(S.power?`<span class="tool on">힘 ${S.power}</span>`:'');
  renderPocket();
}
