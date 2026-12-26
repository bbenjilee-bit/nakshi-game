'use strict';
/* ================= 벌떼 · 타란튤라 · 기절 · 땅 공사 · 아침 방송 ================= */

/* ---------- 기절: 골드는 그대로, 집 앞에서 다시 시작 ---------- */
function faint(reason){
  if(IS.fainted)return;IS.fainted=true;sfx('lose');
  for(const s of IS.swarms||[])s.life=0;
  openModal(`<h2>정신을 잃었다…</h2><p>${reason}</p><p>정신을 차려 보니 ${CUR.home?'집 앞':'부두'}이었어요. 골드는 그대로예요.</p>
    <div class="btns"><button class="btn primary" id="mRe">다시 시작</button></div>`);
  $('#mRe').onclick=()=>{closeModal();IS.fainted=false;IS.sailing=false;IS.ride=null;leaveRides();S.stings=0;setSwell(false);S.hp=maxHp();
    if(CUR.home)IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);else IS.pl.g.position.set(0,.99,CUR.pier0+1.5);save();updHud();};
}
function hurtByWild(n,label){
  S.hp=Math.max(0,S.hp-n);const P=IS.pl.g.position;pop(`-${n}`,'#ff8a78',P.x,P.y+2.3,P.z,true);flashMats(IS.pl.mats||[],0xff4a3a);shakeCam(.25);sfx('hurt');updHud();save();
  if(S.hp<=0)faint(label);
}

/* ---------- 벌떼 ---------- */
// 나무를 두 번 이상 찍으면 가끔 벌집이 흔들려 벌떼가 쫓아와요. 한 번 쏘이면 한쪽 눈이 붓고, 두 번째에 기절해요.
function maybeBees(o){if(!CUR||o.palm||Math.random()>.1)return;if((IS.swarms||[]).some(s=>s.life>0))return;spawnSwarm(o.x,o.z);}
function spawnSwarm(x,z){
  IS.swarms=IS.swarms||[];const g=new THREE.Group();const bees=[];
  for(let i=0;i<9;i++){const m=makeBugMesh(BUGBY.bee);m.scale.multiplyScalar(.42);curveAll(m);g.add(m);bees.push(m);}
  g.position.set(x,2.4,z);IS.sc.add(g);IS.swarms.push({g,bees,x,z,y:2.4,life:11,stung:false,away:0});
  toast('윙윙! 나무에서 벌떼가 나왔어요! 달려서(Shift) 도망쳐요!');sfx('monster');shakeCam(.1);
}
function updSwarms(dt){
  if(!IS.swarms||!IS.swarms.length)return;const P=IS.pl.g.position,t=IS.t;
  for(const s of IS.swarms){
    s.life-=dt;const safe=IS.mode==='interior'||IS.sailing||IS.ride||P.y<-.05;if(safe)s.life-=dt*2;
    let dx=P.x-s.x,dz=P.z-s.z;const d=Math.hypot(dx,dz)||1;
    if(s.stung||safe||s.life<2){s.x-=dx/d*7*dt;s.z-=dz/d*7*dt;s.y+=dt*1.5;}
    else{const sp=6.2;s.x+=dx/d*Math.min(sp*dt,d);s.z+=dz/d*Math.min(sp*dt,d);s.y=lerp(s.y,P.y+1.5,Math.min(1,dt*3));
      if(d<.85&&!IS.fainted){s.stung=true;sting();}}
    s.g.position.set(s.x,s.y,s.z);
    s.bees.forEach((b,i)=>{b.position.set(Math.sin(t*7+i*1.7)*.7,Math.cos(t*9+i*2.3)*.35,Math.cos(t*6+i*1.3)*.7);b.rotation.y=t*4+i;
      for(const w of b.userData.wings||[])w.rotation.z=w.userData.sd*Math.sin(t*70+i)*.8;});
    if(s.life<=0)IS.sc.remove(s.g);}
  IS.swarms=IS.swarms.filter(s=>s.life>0);
}
function sting(){
  S.stings=(S.stings||0)+1;const P=IS.pl.g.position;pop('따끔!','#ffe066',P.x,P.y+2.6,P.z,true);sfx('hurt');shakeCam(.35);flashMats(IS.pl.mats||[],0xff4a3a);
  if(S.stings>=2){save();setTimeout(()=>faint('벌에게 두 번이나 쏘여서 쓰러졌어요…'),500);return;}
  setSwell(true);save();toast('벌에 쏘여서 한쪽 눈이 퉁퉁 부었어요! 자고 일어나면 나아요. 한 번 더 쏘이면 기절해요.');
}
function setSwell(on){
  const el=$('#swell');if(el)el.hidden=true;// 화면은 가리지 않고 캐릭터 눈만 부어요
  const H=IS.pl&&IS.pl.head;if(!H)return;
  if(on&&!IS.pl.swellMesh){const m=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),lam(0xf3a6a0));m.position.set(-.17,0,.42);m.scale.set(1,.9,.6);curveMat(m.material);H.add(m);IS.pl.swellMesh=m;}
  if(!on&&IS.pl.swellMesh){H.remove(IS.pl.swellMesh);IS.pl.swellMesh=null;}
}

/* ---------- 타란튤라 (불꽃 섬) ---------- */
function makeTarantula(){
  const g=new THREE.Group(),hair=lam(0x2a1a14),dark=lam(0x140c0a),band=lam(0xe0702a),eye=curveMat(new THREE.MeshPhongMaterial({color:0x101010,shininess:120,specular:0xffffff}));
  const add=(geo,mat,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o;};
  const ab=add(new THREE.SphereGeometry(.26,16,12),hair,0,.28,-.28);ab.scale.set(1,.85,1.15);
  for(let i=0;i<10;i++){const h=add(new THREE.ConeGeometry(.02,.1,4),hair,Math.sin(i*2.1)*.18,.42+Math.cos(i*1.3)*.06,-.3+Math.cos(i*2.7)*.15);h.rotation.set(Math.sin(i)*.6,0,Math.cos(i)*.6);}
  add(new THREE.SphereGeometry(.2,14,10),dark,0,.26,.04).scale.set(1,.6,1.1);
  for(let i=0;i<4;i++)add(new THREE.SphereGeometry(.025,6,5),eye,(i%2?.03:-.03)*(i<2?1:2),.38,.18+(i<2?.02:0));
  for(const sd of[-1,1]){const f=add(new THREE.CylinderGeometry(.03,.02,.16,6),dark,sd*.06,.18,.24);f.rotation.x=1.2;}
  const legs=[];
  for(let i=0;i<4;i++)for(const sd of[-1,1]){const L=new THREE.Group();L.position.set(sd*.14,.24,.14-i*.1);L.rotation.y=sd*(-.9+i*.55);g.add(L);
    const up=new THREE.Group();L.add(up);up.rotation.z=sd*-.9;const a=add(new THREE.CylinderGeometry(.035,.03,.3,6),hair,0,.15,0,up);
    const kn=new THREE.Group();kn.position.y=.3;up.add(kn);kn.rotation.z=sd*-1.5;add(new THREE.CylinderGeometry(.03,.018,.5,6),hair,0,.25,0,kn);add(new THREE.CylinderGeometry(.036,.036,.06,6),band,0,.03,0,kn);
    a.rotation.x=0;L.userData.sd=sd;L.userData.i=i;legs.push(L);}
  g.rotation.y=Math.PI/2;const outer=new THREE.Group();g.rotation.y=0;outer.add(g);
  // 다리가 몸 양옆으로 뻗도록 바깥 그룹 기준 z가 앞
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});outer.userData.legs=legs;outer.userData.wings=[];return outer;
}
function spawnSpiders(){
  IS.spiders=[];if(!CUR||CUR.id!=='volcano')return;
  for(let n=0;n<3;n++){for(let k=0;k<200;k++){const x=(Math.random()-.5)*44,z=(Math.random()-.5)*44,h=hgt(x,z);
    if(h<LAND-.05||islandR(x,z)>CUR.R-3||Math.hypot(x,z-CUR.pier0)<8||(CUR.cone&&coneH(x,z)>1.5))continue;
    const m=makeTarantula();curveAll(m);m.scale.setScalar(1.25);m.position.set(x,h,z);IS.sc.add(m);
    const o={kind:'spider',x,z,y:h,mesh:m,tx:x,tz:z,wait:Math.random()*3,walk:0,cd:0,alive:true,home:{x,z},bug:BUGBY.tarantula,flee:0};IS.spiders.push(o);IS.objs.push(o);break;}}
}
function updSpiders(dt){
  if(!IS.spiders||!IS.spiders.length||IS.mode==='interior')return;const P=IS.pl.g.position;
  const rv=IS.drive||IS.cable||IS.rail;// 차 · 케이블카 · 기차에 타고 있으면 물지 않아요
  for(const s of IS.spiders){if(!s.alive)continue;s.cd=Math.max(0,s.cd-dt);s.flee=Math.max(0,s.flee-dt);
    const dp=Math.hypot(P.x-s.x,P.z-s.z);let sp=0;
    if(IS.drive&&dp<4.5){s.tx=s.x+(s.x-P.x)/(dp||1)*3;s.tz=s.z+(s.z-P.z)/(dp||1)*3;s.wait=1;sp=3.6;}// 차가 오면 달아나요
    else if(dp<4.5&&!rv&&!IS.sailing&&!IS.fainted&&s.flee<=0){s.tx=P.x;s.tz=P.z;sp=dp>.9?3.1:0;
      if(dp<1.1&&s.cd<=0){s.cd=1.6;s.lunge=.35;hurtByWild(14,'타란튤라에게 물려서 쓰러졌어요…');pop('콱!','#fff',s.x,1.2,s.z);}}
    else{s.wait-=dt;if(s.wait<=0&&Math.hypot(s.tx-s.x,s.tz-s.z)<.3){s.tx=s.home.x+rand(-5,5);s.tz=s.home.z+rand(-5,5);s.wait=rand(1.5,4);}sp=s.wait>0&&Math.hypot(s.tx-s.x,s.tz-s.z)<.3?0:1.1;}
    const dx=s.tx-s.x,dz=s.tz-s.z,dl=Math.hypot(dx,dz);
    if(sp>0&&dl>.2){const nx=s.x+dx/dl*sp*dt,nz=s.z+dz/dl*sp*dt;if(hgt(nx,nz)>LAND-.6){s.x=nx;s.z=nz;}else{s.tx=s.x;s.tz=s.z;}s.mesh.rotation.y=Math.atan2(dx,dz);s.walk+=dt*sp*6;}
    s.lunge=Math.max(0,(s.lunge||0)-dt);
    s.mesh.position.set(s.x,Math.max(hgt(s.x,s.z),.02)+(s.lunge>0?.12:0),s.z);
    for(const L of s.mesh.userData.legs)L.rotation.x=Math.sin(s.walk+L.userData.i*1.6+(L.userData.sd>0?Math.PI:0))*.35*(sp>0?1:0);}
}
function catchSpider(o,p){
  if(Math.random()<(S.tools.net>=2?.85:.45+.4*p)){if(!freeSlots()){toast('가방이 가득 차서 놓아줬어요');return true;}
    o.alive=false;IS.sc.remove(o.mesh);IS.objs.splice(IS.objs.indexOf(o),1);IS.spiders.splice(IS.spiders.indexOf(o),1);
    S.bugdex.tarantula=(S.bugdex.tarantula||0)+1;const cm=recordBug(BUGBY.tarantula);invAdd('bug',1,{id:'tarantula',cm});sfx('catch');gainXp(20);afterChange();return true;}
  o.flee=0;o.cd=0;pop('놓쳤다! 화가 났어요','#fff',o.x,1.2,o.z);sfx('miss');return true;
}

/* ---------- 땅 공사: 언덕 올리기 · 땅 파기(물이 차요) · 평평하게 ---------- */
const TERRA_C=1;
function terraD(x,z){const m=S.terra&&CUR&&S.terra[CUR.id];if(!m)return 0;
  const fx=x/TERRA_C,fz=z/TERRA_C,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,g=(a,b)=>m[a+','+b]||0;
  return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v;}
const BUILD_KINDS={up:'절벽 올리기 (한 칸)',down:'절벽 내리기',water:'물길 만들기',fill:'메우기 · 원래대로'};
function setBuild(k){IS.build=k||null;if(IS.pl&&F.mode==='idle'&&!B)restTool();const bar=$('#buildBar');if(bar){bar.hidden=!IS.build;bar.querySelectorAll('[data-b]').forEach(b=>b.classList.toggle('primary',b.dataset.b===IS.build));}
  if(IS.build)toast('공사 중이에요! 노란 네모 칸을 클릭(도구 버튼)하면 바뀌어요. 절벽은 시청에서 비탈길을 놓아야 오를 수 있어요. G로 끝내요.');}
function buildTarget(){if(!IS.build||IS.drive||IS.cable||IS.rail||IS.mode==='interior'||IS.sailing||IS.ride)return null;const P=IS.pl.g.position,a=IS.pl.g.rotation.y;const x=P.x+Math.sin(a)*2.4,z=P.z+Math.cos(a)*2.4;return{kind:'build',x,z,y:Math.max(hgt(x,z),0),alive:true};}
function doBuild(){
  const o=buildTarget();if(!o)return;if(onPier(o.x,o.z)||onBridge(o.x,o.z)){pop('여기는 공사할 수 없어요','#5a4632');return;}
  const now=performance.now();if(now-(IS.lastBuild||0)<160)return;IS.lastBuild=now;
  S.terra=S.terra||{};const m=S.terra[CUR.id]||(S.terra[CUR.id]={});const ci=Math.round(o.x/TERRA_C),cj=Math.round(o.z/TERRA_C);
  for(let di=-3;di<=3;di++)for(let dj=-3;dj<=3;dj++){const i=ci+di,j=cj+dj,x=i*TERRA_C,z=j*TERRA_C,d=Math.hypot(x-o.x,z-o.z),w=Math.max(0,1-d/2.6);if(w<=0)continue;
    const key=i+','+j,cur=m[key]||0,base=hgt(x,z)-terraD(x,z),h=base+cur;let nv=cur;
    if(IS.build==='raise')nv=Math.min(cur+.32*w,LAND+3.2-base);
    else if(IS.build==='dig')nv=Math.max(cur-.32*w,-1.35-base);
    else nv=cur+(LAND-h)*.55*w;
    nv=Math.round(nv*100)/100;if(Math.abs(nv)<.01)delete m[key];else m[key]=nv;}
  playAnim('mine');sfx('mine');splash3(o.x,o.z,6,false,.6,Math.max(hgt(o.x,o.z),0)+.1);
  refreshTerrain(o.x,o.z,5);save();
}
function terTypeAt(x,z,h){
  if(S.tiles&&S.tiles[CUR.id]){const i=Math.floor(x/TILE_W),j=Math.floor(z/TILE_W);if(rampAt(i,j))return 3;const sl=Math.max(Math.abs(hgt(x+.35,z)-hgt(x-.35,z)),Math.abs(hgt(x,z+.35)-hgt(x,z-.35)))/.7;if(sl>1.1&&h>-.4)return 4;if(tileLevel(i,j)==='w'&&h<LAND-.2)return 2;}
  const rd=Math.min(CUR.river.length?riverD(x,z)-2:1e9,pondD(x,z)-(CUR.pond?CUR.pond.r:0));
  if(h<LAND-.03&&rd<1.4&&!ringLand(x,z)&&islandR(x,z)<CUR.R+11)return rd<.2?5:2;
  if(CUR.cone&&coneH(x,z)>.15||CUR.mt&&mtH(x,z)>4.6)return 4;
  if(h<LAND-.02||islandR(x,z)>CUR.R)return h<.15&&islandR(x,z)<CUR.R?2:1;
  if(CUR.home&&Math.hypot(x,z)<5.2||Math.abs(x)<1.3&&z>5&&z<CUR.pier0+1)return 3;
  return 0;
}
function refreshTerrain(cx,cz,R){
  if(!IS.ter)return;const geo=IS.ter.geometry,pos=geo.attributes.position,col=geo.attributes.color;const sk=seasonKey(),L=SEASON_LOOK[sk],pal=CUR.palette||{},cc=new THREE.Color();
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);if(Math.abs(x-cx)>R||Math.abs(z-cz)>R)continue;const h=hgt(x,z);pos.setY(i,h);const t=terTypeAt(x,z,h);IS.terType[i]=t;
    if(t===0)cc.setHex(pal.grass?pal.grass[IS.terAlt[i]]:L.grass[IS.terAlt[i]]);else if(t===1)cc.setHex(pal.sand||L.sand);else if(t===2)cc.setHex(pal.bank||0xc7a77a);else if(t===3)cc.setHex(sk==='wi'&&!pal.sand?0xdcd4c4:pal.path||0xe9d5a6);else if(t===4)cc.setHex(pal.rock||0x6a5a5a);else cc.setHex(0xe8d9a8);
    col.setXYZ(i,cc.r,cc.g,cc.b);}
  pos.needsUpdate=true;col.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  for(const o of IS.objs){if(!o.mesh||Math.hypot(o.x-cx,o.z-cz)>R)continue;if(['tree','rock','pick','drop','snowman'].includes(o.kind)){const y=Math.max(hgt(o.x,o.z),-.3);o.mesh.position.y=y;o.y=y;}}
}

/* ---------- 아침 방송 ---------- */
// 매일 아침(그날 처음 게임을 켰을 때도) 마을 방송이 오늘의 날씨 · 물고기 · 소식을 알려 줘요.
function wxLabel(w){return w==='rain'?'☔ 비':w==='snow'?'❄ 눈':w==='blizzard'?'🌨 폭설':'☀ 맑음';}
function morningBroadcast(force){
  if(!IS.ready||(!force&&S.bcDay===S.day))return;
  if(!force&&CUR&&!CUR.home)return;// 다른 섬에 가 있을 땐 방송이 안 들려요 (우리 섬에 돌아오면 들려요)
  if(!force&&(IS.mode==='interior'/* 실내에서는 안 들려요. 밖에 나오면 들려요 */||!$('#modal').hidden||B||F.mode!=='idle'||CU.open)){setTimeout(()=>morningBroadcast(),4000);return;}
  S.bcDay=S.day;save();
  const sk=seasonKey(),sn=SEASONS.find(s=>s.k===sk).n,day=S.day%DAYS_PER_SEASON+1;
  const f=wxFor(S.day,0),a=wxFor(S.day,1),n=wxFor(S.day,2);
  const pool=FISH.filter(x=>(!x.seasons||x.seasons.includes(sk))&&(x.rar==='rare'||x.rar==='legendary')&&LOCS[x.loc]);
  const pick=[];const r=(i)=>{const v=Math.sin((S.day+1)*(i+3)*91.7)*43758.5;return v-Math.floor(v);};
  for(let i=0;i<2&&pool.length;i++){const p=pool[Math.floor(r(i)*pool.length)];if(!pick.includes(p))pick.push(p);}
  const resIds=Object.keys(RESIDENTS),rid=resIds[Math.floor(r(5)*resIds.length)],rd=RESIDENTS[rid];
  const tips=['나무를 여러 번 찍으면 벌떼가 나올 수 있으니 조심하세요!','비 오는 날에는 물고기가 더 잘 문대요.','불꽃 섬에는 타란튤라가 산대요. 잠자리채를 꼭 챙기세요!','상점 옷걸이에 새 옷이 걸려 있어요.','공사(G)로 언덕을 쌓거나 땅을 파서 연못을 만들 수 있어요.','친구와 함께 배를 타면 먼바다 낚시가 더 즐거워요!','밤에만 나오는 물고기와 곤충이 있어요.'];
  const tip=tips[Math.floor(r(7)*tips.length)];
  const friends=MP&&MP.room?MP.room.peers().filter(p=>!p.isMe&&p.kind==='viewer').length:0;
  const fishTxt=pick.length?pick.map(p=>`<b>${p.name}</b> (${LOCS[p.loc].name})`).join(', '):'오늘은 어디서든 손맛이 좋을 거예요';
  openModal(`<div class="bc"><div class="bc-head"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#3aa86a"/><path d="M12 16h5l7-5v18l-7-5h-5z" fill="#fff"/><path d="M27 15c2 2 2 8 0 10M30 12c4 4 4 12 0 16" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
    <div><h2>딩동댕~ 아침 방송이에요!</h2><p class="hint">${CUR.name} 마을 방송 · 진행 솔이</p></div></div>
    <p>좋은 아침이에요! 오늘은 <b>${sn} ${day}일째</b>예요.</p>
    <div class="facts"><div><span>새벽</span><b>${wxLabel(f)}</b></div><div><span>낮</span><b>${wxLabel(a)}</b></div><div><span>저녁 · 밤</span><b>${wxLabel(n)}</b></div></div>
    <p>🎣 오늘 잘 잡힌다는 물고기: ${fishTxt}</p>
    <p>🏠 ${rd.name}의 한마디: “${rd.lines[Math.floor(r(9)*rd.lines.length)]}”</p>
    <p>💡 ${tip}</p>
    ${friends?`<p>👥 지금 ${friends}명이 함께 놀고 있어요!</p>`:''}
    <div class="btns"><button class="btn primary" id="mBc">오늘도 힘내요!</button></div></div>`);
  sfx('catch');$('#mBc').onclick=closeModal;
}
function updWild(dt){updSwarms(dt);updSpiders(dt);}
