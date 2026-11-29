'use strict';
/* ================= 야생동물 ================= */
const ANIMALS={
  rabbit:{name:'토끼',likes:'apple',need:3,col:0xf4f0ea,col2:0xffc8c8,size:.55,speed:2.6,catch:.6,ears:'long',desc:'귀가 쫑긋. 사과를 좋아해요.'},
  squirrel:{name:'다람쥐',likes:'peach',need:3,col:0xb8743a,col2:0xf0d8b0,size:.45,speed:3,catch:.5,ears:'small',tail:'bushy',desc:'볼이 빵빵. 복숭아를 좋아해요.'},
  fox:{name:'여우',likes:'cherry',need:4,col:0xe8823a,col2:0xfff4e8,size:.65,speed:3.2,catch:.45,ears:'pointy',tail:'fox',desc:'영리한 숲의 여우. 체리를 좋아해요.'},
  sheep:{name:'양',likes:'fiber',need:3,col:0xf8f6f0,col2:0x3a3030,size:.75,speed:1.6,catch:.7,ears:'flop',wool:true,desc:'폭신폭신. 풀(섬유)을 좋아해요.'},
  boar:{name:'멧돼지',likes:'orange',need:5,col:0x7a5a3a,col2:0x4a3a2a,size:.75,speed:2.8,catch:.4,ears:'small',tusk:true,desc:'힘센 멧돼지. 오렌지를 좋아해요.'},
  turtle:{name:'거북이',likes:'coconut',need:2,col:0x8ac070,col2:0x5a7a3a,size:.6,speed:.9,catch:.85,shell:true,desc:'야자 섬의 느긋한 거북이. 코코넛을 좋아해요.'},
  lizard:{name:'도마뱀',likes:'herb',need:3,col:0x5a9a4a,col2:0xd8c060,size:.5,speed:3.4,catch:.45,tail:'long',desc:'불꽃 섬의 날쌘 도마뱀. 약초를 좋아해요.'}
};
const PEN_CAP=6;
function makeAnimal(id){
  const d=ANIMALS[id],g=new THREE.Group(),m1=lam(d.col),m2=lam(d.col2),dk=IS.M.dark;
  const add=(geo,mat,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o;};
  const legs=[];
  for(const [x,z] of[[-.18,.22],[.18,.22],[-.18,-.22],[.18,-.22]]){const l=new THREE.Group();l.position.set(x,.32,z);g.add(l);add(new THREE.CylinderGeometry(.06,.06,.3,6),d.wool?m2:m1,0,-.15,0,l);legs.push(l);}
  if(d.shell){add(new THREE.SphereGeometry(.45,14,10,0,Math.PI*2,0,Math.PI/2),m2,0,.28,0).scale.set(1,.8,1.15);add(new THREE.SphereGeometry(.16,10,8),m1,0,.35,.55);
    for(const l of legs)l.position.y=.22;}
  else if(d.wool){for(let i=0;i<9;i++)add(new THREE.SphereGeometry(.26,10,8),m1,Math.sin(i*2.1)*.18,.55+Math.cos(i*1.7)*.1,-.25+(i%3)*.22);
    add(new THREE.SphereGeometry(.2,12,10),m2,0,.62,.45);}
  else{const b=add(new THREE.SphereGeometry(.32,14,10),m1,0,.5,0);b.scale.set(1,.85,1.35);add(new THREE.SphereGeometry(.2,10,8),m2,0,.45,.18).scale.set(1,.8,1);
    add(new THREE.SphereGeometry(.24,14,10),m1,0,.72,.42);}
  const hy=d.shell?.35:d.wool?.62:.72,hz=d.shell?.55:d.wool?.45:.42;
  for(const sx of[-1,1]){add(new THREE.SphereGeometry(.04,8,6),dk,sx*.1,hy+.05,hz+.17);
    if(d.ears==='long'){const e=add(new THREE.CylinderGeometry(.05,.06,.42,8),m1,sx*.09,hy+.35,hz-.05);e.rotation.z=sx*-.15;}
    if(d.ears==='pointy'){const e=add(new THREE.ConeGeometry(.08,.2,6),m1,sx*.12,hy+.24,hz);e.rotation.z=sx*-.2;}
    if(d.ears==='small')add(new THREE.SphereGeometry(.07,8,6),m1,sx*.14,hy+.18,hz-.05);
    if(d.ears==='flop'){const e=add(new THREE.SphereGeometry(.08,8,6),m2,sx*.2,hy+.02,hz);e.scale.set(1.4,.6,.8);}
    if(d.tusk){const t=add(new THREE.ConeGeometry(.03,.14,5),IS.M.white,sx*.1,hy-.08,hz+.22);t.rotation.x=-.8;}}
  add(new THREE.SphereGeometry(.05,8,6),d.wool?dk:m2,0,hy-.02,hz+.22);
  if(d.tail==='bushy'){const t=add(new THREE.SphereGeometry(.22,10,8),m1,0,.75,-.42);t.scale.set(.8,1.4,.8);}
  else if(d.tail==='fox'){const t=add(new THREE.SphereGeometry(.16,10,8),m1,0,.55,-.55);t.scale.set(.8,.8,1.8);add(new THREE.SphereGeometry(.09,8,6),m2,0,.55,-.82);}
  else if(d.tail==='long'){const t=add(new THREE.ConeGeometry(.08,.6,6),m1,0,.42,-.6);t.rotation.x=-Math.PI/2;}
  else if(!d.shell)add(new THREE.SphereGeometry(.08,8,6),d.wool?m1:m2,0,.55,-.45);
  g.scale.setScalar(d.size/.6);g.userData.legs=legs;return g;
}
function spawnAnimals(rnd){
  for(let i=0;i<CUR.animalN;i++){const id=CUR.animals[Math.floor(rnd()*CUR.animals.length)];
    for(let k=0;k<200;k++){const x=(rnd()-.5)*60,z=(rnd()-.5)*60;if(hgt(x,z)<LAND-.05||islandR(x,z)>CUR.R-2||Math.hypot(x,z)<8||CUR.cone&&coneH(x,z)>.5)continue;addAnimal(id,x,z,'wild');break;}}
  if(CUR.home)S.pen.forEach((p,i)=>addAnimal(p.id,PEN_POS.x+rand(-2,2),PEN_POS.z+rand(-1.5,1.5),'pen',p));
  if(IS.follower){const f=IS.follower;const P=IS.pl.g.position;const a=addAnimal(f.id,P.x+1,P.z+1,f.state);a.trust=f.trust;IS.follower=a;}
}
function addAnimal(id,x,z,state,rec){
  const g=makeAnimal(id);curveAll(g);g.position.set(x,Math.max(hgt(x,z),LAND),z);IS.sc.add(g);
  const a={kind:'animal',id,def:ANIMALS[id],g,x,z,state,trust:0,tx:x,tz:z,wait:rand(0,2),flee:0,walk:0,alive:true,home:{x,z},rec};
  IS.animals.push(a);IS.objs.push(a);return a;
}
function removeAnimal(a){IS.sc.remove(a.g);IS.animals.splice(IS.animals.indexOf(a),1);const i=IS.objs.indexOf(a);if(i>=0)IS.objs.splice(i,1);if(IS.follower===a)IS.follower=null;}
function catchAnimal(a){
  if(!S.tools.rope){toast('동물을 잡으려면 올가미가 필요해요. 작업대에서 만들어요 (섬유 6 · 나뭇가지 1).');return;}
  if(IS.follower){toast(`이미 ${IS.follower.def.name}${IS.follower.state==='tamed'?'를 데리고':'를 붙잡고'} 있어요. 한 마리씩만 데려갈 수 있어요.`);return;}
  playAnim('rope',()=>{
    const ch=a.flee>0?a.def.catch*.35:a.def.catch;
    if(Math.random()<ch){a.state='leashed';a.trust=0;IS.follower=a;sfx('catch');pop(`${a.def.name}를 붙잡았다!`,'#fff',a.x,1.8,a.z);
      toast(`${josa(a.def.name,'을','를')} 붙잡았어요. E를 눌러 ${ITEMS[a.def.likes].n}를 주면 빨리 길들여져요.`);}
    else{a.flee=2.5;sfx('miss');pop('도망갔다!','#fff',a.x,1.6,a.z);}
    renderPocket();});
}
function feedAnimal(a,slot){
  let i=slot;if(i==null){i=S.pocket.findIndex(s=>s&&s.k===a.def.likes);if(i<0)i=S.pocket.findIndex(s=>s&&ITEMS[s.k].type==='fruit');}
  if(i<0||!S.pocket[i]){toast(`줄 먹이가 없어요. ${a.def.name}는 ${ITEMS[a.def.likes].n}를 좋아해요.`);return;}
  const it=slotTake(i,1);const liked=it.k===a.def.likes;
  playAnim('feed',()=>{a.trust+=liked?2:1;hearts(a.x,1.4,a.z,liked?6:3);sfx('pop');
    if(a.trust>=a.def.need&&a.state==='leashed'){a.state='tamed';sfx('win');banner(`${josa(a.def.name,'을','를')} 길들였다!`,'',1600);toast(CUR.home?'동물 우리 앞에서 E를 눌러 우리에 넣어 줘요.':'우리 섬으로 데려가 동물 우리에 넣어 줘요.');}
    else pop(liked?`좋아한다! (${a.trust}/${a.def.need})`:`냠냠 (${a.trust}/${a.def.need})`,'#fff',a.x,1.6,a.z);
    save();renderPocket();});
}
function feedFollower(i){if(IS.follower)feedAnimal(IS.follower,i);}
function releaseAnimal(a){a.state='wild';a.trust=0;a.flee=2;a.home={x:a.x,z:a.z};if(IS.follower===a)IS.follower=null;hearts(a.x,1.4,a.z,4);toast(`${josa(a.def.name,'이','가')} 들판으로 돌아갔어요`);}
function openPen(){
  if(!S.penBuilt){openModal(`<h2>동물 우리 터</h2><p>작업대에서 “동물 우리”를 만들면 여기에 우리가 생겨요. 길들인 동물을 최대 ${PEN_CAP}마리까지 키울 수 있어요.</p><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);$('#mClose').onclick=closeModal;return;}
  const f=IS.follower;
  if(f&&f.state==='tamed'){if(S.pen.length>=PEN_CAP){toast('우리가 가득 찼어요');return;}
    S.pen.push({id:f.id});S.animdex[f.id]=(S.animdex[f.id]||0)+1;f.state='pen';f.tx=PEN_POS.x;f.tz=PEN_POS.z;f.wait=rand(1,3);f.rec=S.pen[S.pen.length-1];IS.follower=null;f.g.position.set(PEN_POS.x,LAND,PEN_POS.z+1);f.x=PEN_POS.x;f.z=PEN_POS.z+1;
    hearts(f.x,1.4,f.z,6);sfx('win');toast(`${josa(f.def.name,'이','가')} 우리에 들어갔어요!`);save();refreshIslandWorld();return;}
  if(f&&f.state==='leashed'){toast(`${josa(f.def.name,'은','는')} 아직 길들여지지 않았어요. 먹이를 더 줘요 (${f.trust}/${f.def.need}).`);return;}
  const list=IS.animals.filter(a=>a.state==='pen');
  openModal(`<h2>동물 우리 (${list.length}/${PEN_CAP})</h2>${list.length?'':'<p>아직 우리에 동물이 없어요. 야생동물을 올가미로 잡고 먹이를 줘서 길들여 봐요.</p>'}
    <div class="recipes">${list.map((a,i)=>`<div class="rcp"><h3>${a.def.name}</h3><button class="btn" data-i="${i}">풀어주기</button><p>${a.def.desc}</p></div>`).join('')}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const a=list[+b.dataset.i];S.pen.splice(S.pen.indexOf(a.rec),1);a.g.position.set(PEN_POS.x,LAND,PEN_POS.z+PEN_POS.d/2+1.5);a.x=PEN_POS.x;a.z=PEN_POS.z+PEN_POS.d/2+1.5;releaseAnimal(a);save();closeModal();refreshIslandWorld();});
}
function updAnimals(dt){
  const P=IS.pl.g.position,sprint=IS.keys.has('ShiftLeft')||IS.keys.has('ShiftRight');
  for(const a of IS.animals){
    let sp=0;const d=a.def;
    if(a.state==='wild'){
      const dp=Math.hypot(P.x-a.x,P.z-a.z);
      if(dp<5&&sprint&&IS.moving)a.flee=Math.max(a.flee,2);
      if(a.flee>0){a.flee-=dt;const k=dp||1;a.tx=a.x+(a.x-P.x)/k*3;a.tz=a.z+(a.z-P.z)/k*3;sp=d.speed*1.7;}
      else{a.wait-=dt;if(a.wait<=0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3){a.tx=a.home.x+rand(-8,8);a.tz=a.home.z+rand(-8,8);a.wait=rand(1.5,4);}sp=a.wait>0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3?0:d.speed*.45;}
    }else if(a.state==='leashed'||a.state==='tamed'){const dp=Math.hypot(P.x-a.x,P.z-a.z);if(dp>1.8){a.tx=P.x;a.tz=P.z;sp=Math.min(6,dp*2);}else sp=0;
      if(dp>14&&IS.mode!=='interior'){a.x=P.x-1;a.z=P.z-1;}}
    else if(a.state==='pen'){a.wait-=dt;if(a.wait<=0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3){a.tx=PEN_POS.x+rand(-PEN_POS.w/2+.7,PEN_POS.w/2-.7);a.tz=PEN_POS.z+rand(-PEN_POS.d/2+.7,PEN_POS.d/2-.7);a.wait=rand(1,4);}sp=d.speed*.35;}
    if(a.state==='pen'){// 우리 안의 동물은 울타리 밖으로 못 나가요
      const hw=PEN_POS.w/2-.55,hd=PEN_POS.d/2-.55;a.tx=clamp(a.tx,PEN_POS.x-hw,PEN_POS.x+hw);a.tz=clamp(a.tz,PEN_POS.z-hd,PEN_POS.z+hd);a.x=clamp(a.x,PEN_POS.x-hw,PEN_POS.x+hw);a.z=clamp(a.z,PEN_POS.z-hd,PEN_POS.z+hd);}
    const dx=a.tx-a.x,dz=a.tz-a.z,dl=Math.hypot(dx,dz);
    if(sp>0&&dl>.2){let nx=a.x+dx/dl*sp*dt,nz=a.z+dz/dl*sp*dt;if(walkable(nx,nz)&&(a.state!=='wild'||hgt(nx,nz)>LAND-.6)){a.x=nx;a.z=nz;}else{a.tx=a.x;a.tz=a.z;}
      a.g.rotation.y=Math.atan2(dx,dz);a.walk+=dt*sp*4;}
    a.g.position.set(a.x,(onPier(a.x,a.z)?.99:onBridge(a.x,a.z)?bridgeY(a.x,a.z):Math.max(hgt(a.x,a.z),.0))+Math.abs(Math.sin(a.walk))*(d.shell?0:.06),a.z);
    a.g.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(a.walk+(i%2?Math.PI:0))*.5*(sp>0?1:0));
  }
  const f=IS.follower;
  if(f&&IS.mode!=='interior'){const h=new THREE.Vector3();IS.pl.armL.localToWorld(h.set(0,-.34,0));const pa=IS.leash.geometry.attributes.position;pa.setXYZ(0,h.x,h.y,h.z);pa.setXYZ(1,f.x,.7,f.z);pa.needsUpdate=true;IS.leash.visible=f.state==='leashed';}
  else IS.leash.visible=false;
}

/* ================= 주민 ================= */
const RESIDENTS={
  minji:{name:'민지',style:'bun',shirt:0x7ac7a8,hair:0x2a1a12,pants:0xf2c46a,likes:'fruit',likeTxt:'열매',gifts:['radio','teddy','mirror'],
    lines:['오늘도 열매 따러 가 볼까?','나무를 흔들면 열매가 툭 떨어져!','바닷바람이 너무 좋다~','너랑 얘기하면 기분이 좋아져.']},
  haru:{name:'하루',style:'cap',cap:0x5b8bd0,shirt:0xf2d04a,hair:0x8a5a2a,pants:0x4a6a9a,likes:'fish',likeTxt:'물고기',gifts:['globe','fishpic','anchor'],
    lines:['물고기 그림자가 크면 큰 놈이야!','밤에만 나오는 물고기도 있대.','배 타고 다른 섬에 가 봤어?','언젠가 고래상어를 낚을 거야!']},
  seoyeon:{name:'서연',style:'bun',shirt:0xf29ac0,hair:0x8a4a2a,pants:0x5b8bd0,likes:'fruit',likeTxt:'열매',gifts:['lamp','plant','rug'],
    lines:['비 오는 날엔 물고기가 잘 문대!','꽃잎 섬에 가 본 적 있어? 정말 예뻐.','상점에 새 옷이 들어왔더라.','오늘 하늘 참 맑다~']},
  jiho:{name:'지호',style:'cap',cap:0x3a6ab0,shirt:0xe8e4d8,hair:0x2a1a12,pants:0x3a4a5a,likes:'fish',likeTxt:'물고기',gifts:['shelf','stool','globe'],
    lines:['눈꽃 섬엔 오로라 연어가 산대.','다리 위에서 강을 보면 물고기 그림자가 보여.','큰 물고기는 몸무게도 엄청나!','먼바다엔 실러캔스가 있다는 소문이 있어.']},
  yuna:{name:'유나',style:'long',shirt:0x4ab0c8,hair:0xf2c46a,pants:0xf6f2ea,likes:'bug',likeTxt:'곤충',gifts:['chair','table','lamp'],
    lines:['비가 그치면 곤충들이 다시 나와.','바닷가 파도 소리가 좋아.','반딧불이는 여름밤에만 볼 수 있어!','부두 옆에 사니까 매일 배를 봐.']},
  taemin:{name:'태민',style:'cap',cap:0xd04a3a,shirt:0x6a8a4a,hair:0x4a3020,pants:0x5a4a3a,likes:'fish',likeTxt:'물고기',gifts:['plant','radio','clock'],
    lines:['연못에서 철갑상어를 봤어! 진짜야!','눈 오는 날엔 대구가 맛있지.','작살보다 검이 쉽다던데?','낚싯대를 강화하면 희귀한 물고기가 잘 잡혀.']},
  doyun:{name:'도윤',style:'long',shirt:0xb07ad8,hair:0x3a2a4a,pants:0x5a5a7a,likes:'bug',likeTxt:'곤충',gifts:['clock','bugcase','telescope'],
    lines:['여름밤 물가엔 반딧불이가 있어.','겨울에도 나오는 나방이 있다니 신기하지?','장수풍뎅이는 숲에서 볼 수 있어.','별이 참 예쁘지 않아?']}
};
const SEASON_TALK={sp:'꽃잎이 날리는 봄이야. 벚꽃 나무가 분홍색이 됐어!',su:'여름이라 덥다~ 곤충이 많이 나와.',au:'단풍이 들었어. 가을엔 연어랑 갈치가 잡힌대.',wi:'눈이 소복소복! 겨울엔 대구가 맛있어.'};
function spawnResidents(){
  for(const [id,d] of Object.entries(RESIDENTS)){const h=RES_HOUSES[id];S.res[id]=S.res[id]||{f:0,gift:false,req:null,given:0};
    const m=makePlayer(IS.M,{npc:true,...d});curveAll(m.g);m.g.position.set(h.door.x,LAND,h.door.z);IS.sc.add(m.g);
    const n={kind:'npc',id,def:d,m,x:h.door.x,z:h.door.z,tx:h.door.x,tz:h.door.z,wait:rand(0,3),walk:0,alive:true,home:h,inside:false,col:.5};
    IS.npcs.push(n);IS.objs.push(n);}
}
function updNPCs(dt){
  const P=IS.pl.g.position,night=isNight();
  for(const n of IS.npcs){
    const goHome=night;
    if(goHome){n.tx=n.home.door.x;n.tz=n.home.door.z;}
    else if(n.inside){n.inside=false;n.m.g.visible=true;}
    const dp=Math.hypot(P.x-n.x,P.z-n.z);
    let sp=0;
    if(IS.talking===n){n.m.g.rotation.y=Math.atan2(P.x-n.x,P.z-n.z);}
    else{
      if(!goHome){n.wait-=dt;if(n.wait<=0&&Math.hypot(n.tx-n.x,n.tz-n.z)<.3){for(let k=0;k<10;k++){const tx=n.home.x+rand(-9,9),tz=n.home.z+rand(-9,9);if(walkable(tx,tz)&&hgt(tx,tz)>LAND-.1&&Math.hypot(tx-n.home.x,tz-n.home.z)>2.6){n.tx=tx;n.tz=tz;break;}}n.wait=rand(2,5);}}
      const dx=n.tx-n.x,dz=n.tz-n.z,dl=Math.hypot(dx,dz);
      if(dl>.25&&!(dp<2.2&&!goHome)){sp=1.5;let nx=n.x+dx/dl*sp*dt,nz=n.z+dz/dl*sp*dt;if(walkable(nx,nz)&&hgt(nx,nz)>LAND-.3){n.x=nx;n.z=nz;}else{n.tx=n.x;n.tz=n.z;}n.m.g.rotation.y=Math.atan2(dx,dz);n.walk+=dt*8;}
      else if(dp<3.5&&!goHome)n.m.g.rotation.y+=(Math.atan2(P.x-n.x,P.z-n.z)-n.m.g.rotation.y)*Math.min(1,dt*4);
      if(goHome&&dl<.4&&!n.inside){n.inside=true;n.m.g.visible=false;}
    }
    n.alive=!n.inside;
    n.m.g.position.set(n.x,LAND+Math.abs(Math.sin(n.walk))*.04,n.z);
    const sw=Math.sin(n.walk)*.6*(sp>0?1:0);n.m.legL.rotation.x=sw;n.m.legR.rotation.x=-sw;n.m.armL.rotation.x=-sw*.7;n.m.armR.rotation.x=sw*.7;
  }
}
function greet(){const h=hourNow();return h<11?'좋은 아침!':h<17?'안녕! 날씨 좋다.':h<20?'벌써 저녁이네.':'이 시간까지 안 자?';}
function friendHearts(f){const n=Math.min(5,Math.floor(f/3));return'♥'.repeat(n)+'♡'.repeat(5-n);}
function openTalk(n,text){
  IS.talking=n;IS.keys.clear();IS.hold=false;const r=S.res[n.id],d=n.def;
  if(!text)text=`${greet()} ${d.lines[Math.floor(Math.random()*d.lines.length)]}`;
  const dl=$('#dialog');dl.hidden=false;
  dl.innerHTML=`<div class="dname">${d.name} <span>${friendHearts(r.f)}</span></div><p>${text}</p><div class="row">
    <button class="btn" data-a="talk">이야기하기</button><button class="btn" data-a="gift">선물하기</button><button class="btn" data-a="req">${r.req?'부탁 들어주기':'부탁 있어?'}</button><button class="btn primary" data-a="bye">잘 가!</button></div>`;
  dl.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>talkAct(n,b.dataset.a));
  sfx('pop');
}
function closeTalk(){$('#dialog').hidden=true;IS.talking=null;}
function reqText(q){if(q.k==='fish')return`${FISHBY[q.sp].name} 한 마리`;return`${ITEMS[q.item].n} ${q.n}개`;}
function makeRequest(){
  const r=Math.random();
  if(r<.4){const pool=FISH.filter(f=>['dock','river','sea'].includes(f.loc)&&(f.rar==='common'||f.rar==='uncommon')&&fishOk(f));const sp=pool[Math.floor(Math.random()*pool.length)];return{k:'fish',sp:sp.id,reward:Math.round(sp.price*3+100)};}
  if(r<.7){const it=FRUITS[Math.floor(Math.random()*FRUITS.length)];return{k:'item',item:it,n:3,reward:180};}
  const it=['log','stone','shell','herb','fiber'][Math.floor(Math.random()*5)];return{k:'item',item:it,n:5,reward:150};
}
function talkAct(n,a){
  const r=S.res[n.id],d=n.def;
  if(a==='bye'){closeTalk();return;}
  if(a==='talk'){const extra=Math.random()<.5?SEASON_TALK[seasonKey()]:d.lines[Math.floor(Math.random()*d.lines.length)];openTalk(n,extra);return;}
  if(a==='req'){
    if(!r.req){r.req=makeRequest();save();openTalk(n,`음… 혹시 ${reqText(r.req)} 구해다 줄 수 있어? 고맙게 보답할게! (${r.req.reward} G)`);return;}
    const q=r.req;let ok=false;
    if(q.k==='fish'){const i=S.pocket.findIndex(s=>s&&s.k==='fish'&&s.d.sp===q.sp);if(i>=0){slotTake(i,1);ok=true;}}
    else if(invCount(q.item)>=q.n){invRemove(q.item,q.n);ok=true;}
    if(ok){S.gold+=q.reward;r.req=null;addFriend(n,2);sfx('win');save();updHud();renderPocket();openTalk(n,`와, 정말 고마워! 이거 받아. (+${q.reward} G)`);}
    else openTalk(n,`${reqText(q)}, 아직이야? 주머니에 넣어서 가져와 줘!`);return;}
  if(a==='gift'){
    const items=S.pocket.map((s,i)=>[s,i]).filter(([s])=>s&&ITEMS[s.k].type!=='mat'||s&&s.k!=='branch'&&s.k!=='stone'&&s.k!=='fiber');
    const dl=$('#dialog');
    dl.innerHTML=`<div class="dname">${d.name}에게 줄 선물 <span>${d.likeTxt}를 좋아해요</span></div><div class="row gifts">${items.length?items.map(([s,i])=>`<button class="btn" data-i="${i}">${itemName(s)}</button>`).join(''):'<span class="hint">줄 만한 물건이 없어요.</span>'}</div><div class="row"><button class="btn" data-a="back">돌아가기</button></div>`;
    dl.querySelector('[data-a="back"]').onclick=()=>openTalk(n);
    dl.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const it=slotTake(+b.dataset.i,1);const liked=ITEMS[it.k].type===d.likes;
      let msg;if(r.gift){msg='또 주는 거야? 고마워!';}else{r.gift=true;addFriend(n,liked?3:1);msg=liked?`우와, ${itemName(it)}! 내가 제일 좋아하는 거야!`:`${itemName(it)}? 고마워, 잘 쓸게.`;}
      hearts(n.x,2.4,n.z,liked?7:3);sfx('pop');save();renderPocket();openTalk(n,msg);});
  }
}
function addFriend(n,v){const r=S.res[n.id];const before=r.f;r.f+=v;
  const marks=[3,8,15];marks.forEach((m,i)=>{if(before<m&&r.f>=m&&n.def.gifts[i]){const fid=n.def.gifts[i];giveOrDrop('furn',1,{id:fid},n.x,n.z);setTimeout(()=>toast(`${n.def.name}가 답례로 “${FURN[fid].name}”를 줬어요! 주머니를 확인해요.`),400);}});}

/* ================= 곤충 ================= */
function makeBugMesh(b){
  const g=new THREE.Group();const bm=lam(b.col2);
  const wm=lam(b.col,{side:THREE.DoubleSide,transparent:b.kind==='dragon',opacity:b.kind==='dragon'?.7:1});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.04,.03,b.kind==='dragon'?.7:.3,6),b.kind==='dragon'?lam(b.col):bm);body.rotation.x=Math.PI/2;g.add(body);
  const wings=[];
  const K=b.kind;
  if(K==='ladybug'){const sh=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10,0,Math.PI*2,0,Math.PI/2),lam(b.col));sh.scale.set(1,.9,1.15);g.add(sh);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),bm);hd.position.set(0,.03,.2);g.add(hd);
    for(let i=0;i<7;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),bm);const a2=i/7*Math.PI*2;d.position.set(Math.cos(a2)*.11,.15,Math.sin(a2)*.12-.02);g.add(d);}
    const ln=new THREE.Mesh(new THREE.BoxGeometry(.01,.02,.4),bm);ln.position.y=.19;g.add(ln);}
  if(K==='bee'){const ab=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),lam(b.col));ab.scale.set(1,1,1.5);ab.position.z=-.06;g.add(ab);
    for(const z of[-.02,-.14]){const st=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,6,14),bm);st.position.z=z;g.add(st);}
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),bm);hd.position.z=.16;g.add(hd);}
  if(K==='stag'){const sh=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),lam(b.col));sh.scale.set(.8,.5,1.3);g.add(sh);
    for(const sd of[-1,1]){const md=new THREE.Mesh(new THREE.ConeGeometry(.035,.32,5),lam(b.col));md.rotation.set(Math.PI/2,0,sd*.5);md.position.set(sd*.07,.02,.38);g.add(md);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.02,.1,4),lam(b.col));tip.rotation.set(Math.PI/2,0,-sd*1.2);tip.position.set(sd*.13,.02,.5);g.add(tip);}}
  if(K==='cicada'){const bd=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),lam(b.col));bd.scale.set(1,.8,1.9);g.add(bd);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),bm);hd.position.z=.2;g.add(hd);for(const sd of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.04,6,4),lam(0x8a2a1a));e.position.set(sd*.08,.03,.25);g.add(e);}}
  if(K==='hopper'){const bd=new THREE.Mesh(new THREE.CylinderGeometry(.06,.04,.5,8),lam(b.col,b.glow?{emissive:new THREE.Color(b.col).multiplyScalar(.7)}:{}));bd.rotation.x=Math.PI/2;g.add(bd);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),lam(b.col));hd.position.z=.27;g.add(hd);
    for(const sd of[-1,1]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.02,.015,.36,5),lam(b.col2));lg.rotation.set(-.9,0,sd*.25);lg.position.set(sd*.08,.08,-.12);g.add(lg);
      const an=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.3,4),lam(b.col2));an.rotation.set(-1.1,0,sd*.4);an.position.set(sd*.05,.08,.38);g.add(an);}}
  if(b.kind==='beetle'){const sh=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),lam(b.col,b.glow?{emissive:new THREE.Color(b.col).multiplyScalar(.8)}:{}));sh.scale.set(.8,.6,1.2);g.add(sh);
    if(!b.glow){const horn=new THREE.Mesh(new THREE.ConeGeometry(.04,.25,5),bm);horn.rotation.x=-Math.PI/2.6;horn.position.set(0,.12,.25);g.add(horn);}}
  const n=b.kind==='dragon'?2:K==='hopper'?0:1;const clear=['bee','cicada','ladybug','stag'].includes(K);
  for(let k=0;k<n;k++)for(const sd of[-1,1]){const wgp=new THREE.Group();const geo=b.kind==='dragon'?new THREE.PlaneGeometry(.55,.12):new THREE.CircleGeometry(.19,12);
    const w=new THREE.Mesh(K==='cicada'?new THREE.PlaneGeometry(.22,.5):geo,b.kind==='beetle'||clear?lam(0xe8f0f4,{side:THREE.DoubleSide,transparent:true,opacity:.5}):wm);
    w.rotation.x=-Math.PI/2;w.position.x=sd*(b.kind==='dragon'?.28:.19);wgp.add(w);wgp.position.z=b.kind==='dragon'?.12-k*.18:0;wgp.userData.sd=sd;g.add(wgp);wings.push(wgp);}
  g.scale.setScalar(b.size/.35*1.4);g.userData.wings=wings;return g;
}
const bugEligible=()=>BUGS.filter(b=>(b.islands?b.islands.includes(CUR.id):true)&&bugSeasonOk(b));
function spawnBug(rnd=Math.random,force,fx,fz){
  let b=force;
  if(!b){const pool=bugEligible();if(!pool.length)return;const tw=pool.reduce((a,x)=>a+x.w,0);let r=rnd()*tw;b=pool[0];for(const x of pool){r-=x.w;if(r<=0){b=x;break;}}}
  let p=fx!=null?{x:fx,z:fz}:null;
  for(let k=0;k<300&&!p;k++){const x=(rnd()-.5)*70,z=(rnd()-.5)*70,h=hgt(x,z);if(h<LAND-.05||islandR(x,z)>CUR.R-1)continue;
    const nearW=Math.min(CUR.river.length?riverD(x,z):1e9,pondD(x,z)-3)<8,nearT=IS.objs.some(o=>o.kind==='tree'&&Math.hypot(o.x-x,o.z-z)<4);
    if(b.zone==='water'&&!nearW||b.zone==='forest'&&!nearT||b.zone==='meadow'&&(nearT||nearW))continue;p={x,z};}
  if(!p)p={x:rand(-15,15),z:rand(-15,15)};
  const m=makeBugMesh(b);IS.sc.add(m);
  const o={kind:'bug',bug:b,mesh:m,cx:p.x,cz:p.z,x:p.x,z:p.z,y:0,ph:rnd()*9,sp:.5+rnd()*.5,rad:1.5+rnd()*2.5,alive:true,flee:0};
  IS.bugs.push(o);IS.objs.push(o);
}
let bugTick=0;
function updBugs(dt){
  bugTick-=dt;
  if(bugTick<=0){bugTick=4;const ok=new Set(bugEligible().map(b=>b.id));
    for(const b of [...IS.bugs])if(!ok.has(b.bug.id)){IS.sc.remove(b.mesh);IS.bugs.splice(IS.bugs.indexOf(b),1);IS.objs.splice(IS.objs.indexOf(b),1);}
    if(IS.bugs.length<9&&ok.size)spawnBug();}
  for(const b of IS.bugs){const t=IS.t*b.sp+b.ph;
    if(b.flee>0){b.flee-=dt;b.cx+=Math.cos(b.ph)*dt*3;b.cz+=Math.sin(b.ph)*dt*3;}
    const nx=b.cx+Math.sin(t)*b.rad,nz=b.cz+Math.cos(t*.8)*b.rad;const gh=Math.max(hgt(nx,nz),0);
    const hop=b.bug.kind==='hopper';const ny=hop?gh+.08+Math.max(0,Math.sin(t*3.2))*.7:gh+(b.bug.kind==='dragon'?1.5:b.bug.kind==='ladybug'?.6:1.0)+Math.sin(t*2.3)*.35+(b.flee>0?1:0);
    b.mesh.rotation.y=Math.atan2(nx-b.x,nz-b.z);b.x=nx;b.z=nz;b.y=ny;b.mesh.position.set(nx,ny,nz);
    const fl=Math.sin(IS.t*({dragon:60,beetle:45,bee:70,ladybug:50,stag:45,cicada:40}[b.bug.kind]||14)+b.ph);for(const w of b.mesh.userData.wings)w.rotation.z=w.userData.sd*fl*(b.bug.kind==='dragon'?.35:.9);}
}
