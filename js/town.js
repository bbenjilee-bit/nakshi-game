'use strict';
/* ================= 시청 · 섬 꾸미기 (절벽 · 물길 · 다리 · 비탈길 · 건물 옮기기) ================= */
// 땅은 2m 칸(타일)으로 나뉘어요. 칸마다 높이 단계(0~3)나 물길을 정할 수 있고, 절벽은 비탈길로만 오르내려요.
const TILE_W=2,CLIFF_H=1.6,WATER_OFF=-2.3;
const HALL_POS={x:2,z:-13};
const LAYOUT_DEF={house:{...HOUSE_POS},shop:{...SHOP_POS},bench:{...BENCH_POS},pen:{x:PEN_POS.x,z:PEN_POS.z},hall:{...HALL_POS},hotel:{...HOTEL_DEF},aqua:{...AQUA_DEF}};
for(const id in RES_HOUSES)LAYOUT_DEF[id]={x:RES_HOUSES[id].x,z:RES_HOUSES[id].z};
const BLD_INFO=()=>Object.assign({house:{n:'우리 집',r:3.2},shop:{n:'상점',r:3},bench:{n:'작업대',r:1.6},hall:{n:'시청',r:3.4},aqua:{n:'아쿠아리움',r:4}},S.hotel?{hotel:{n:'호텔',r:4}}:{},
  Object.fromEntries(Object.keys(RES_HOUSES).map(id=>[id,{n:`${RESIDENTS[id]?RESIDENTS[id].name:id}네 집`,r:2.2}])));
const PRICE={move:1000,bridge:3000,ramp:2000,fence:FENCE_PRICE};
function layout(){S.layout=S.layout||{};return S.layout[CUR.id]||(S.layout[CUR.id]={bld:{},bridges:[],ramps:[],fences:[]});}
function applyLayout(){
  if(!CUR||!CUR.home)return;const L=layout();
  // 철길 · 순환 도로가 새로 지나는 자리에 있던 건물은 원래 자리로, 울타리는 값을 돌려주고 치워요
  for(const id in L.bld){const p=L.bld[id];if(p&&(ringD(p.x,p.z)<2.6||CABLE_Z.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<5.5)))delete L.bld[id];}
  if(L.fences&&L.fences.length)L.fences=L.fences.filter(f=>{if(ringD(f.x,f.z)>.3)return true;S.gold+=fencePrice(f);return false;});
  const set=(o,id)=>{const p=L.bld[id]||LAYOUT_DEF[id];o.x=p.x;o.z=p.z;};
  set(HOUSE_POS,'house');set(SHOP_POS,'shop');set(BENCH_POS,'bench');set(PEN_POS,'pen');set(HALL_POS,'hall');for(const id in RES_HOUSES)set(RES_HOUSES[id],id);
}

/* ---------- 타일 높이 ---------- */
function tilesMap(){return S.tiles&&CUR?S.tiles[CUR.id]:null;}
function tileVal(m,i,j){const v=m[i+','+j];return v===undefined?0:v==='w'?WATER_OFF:v*CLIFF_H;}
function tileLevel(i,j){const m=tilesMap();const v=m&&m[i+','+j];return v===undefined?0:v;}
function rampAt(i,j){const L=S.layout&&CUR&&S.layout[CUR.id];if(!L||!L.ramps)return null;return L.ramps.find(r=>r.i===i&&r.j===j)||null;}
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
function rampVal(x,z){
  const L=S.layout&&CUR&&S.layout[CUR.id];if(!L||!L.ramps||!L.ramps.length)return null;const m=tilesMap()||{};
  for(const r of L.ramps){const [dx,dz]=DIRS[r.dir],x0=r.i*TILE_W,z0=r.j*TILE_W;
    const along=dx?(dx>0?x-x0:x0+TILE_W-x):(dz>0?z-z0:z0+TILE_W-z),side=dx?z-z0:x-x0;
    if(side<-.05||side>TILE_W+.05||along<-.45||along>TILE_W+.45)continue;
    const lo=tileVal(m,r.i,r.j),hi=tileVal(m,r.i+dx,r.j+dz);return lerp(lo,hi,clamp(along/TILE_W,0,1));}
  return null;
}
function tileOff(x,z){
  const m=tilesMap();if(!m)return 0;const rv=rampVal(x,z);if(rv!==null)return rv;
  const gx=x/TILE_W-.5,gz=z/TILE_W-.5,i=Math.floor(gx),j=Math.floor(gz),u=sstep(.32,.68,gx-i),v=sstep(.32,.68,gz-j);
  return lerp(lerp(tileVal(m,i,j),tileVal(m,i+1,j),u),lerp(tileVal(m,i,j+1),tileVal(m,i+1,j+1),u),v);
}
// 절벽은 못 올라가요: 이동할 때 높이 차가 너무 가파르면 막혀요 (비탈길 · 언덕은 OK)
// 물에 빠졌거나 갇힌 곳에서는 더 높은(땅 쪽) 방향으로는 언제든 나올 수 있어요
function stuckIn(x,z){return!walkable(x,z)||hgt(x,z)<LAND-.35&&!onPier(x,z)&&!onBridge(x,z);}
function escapeOK(x0,z0,x1,z1){return stuckIn(x0,z0)&&hgt(x1,z1)>=hgt(x0,z0)-.02&&!solidBlock(x0,z0,x1,z1,.3)&&!fenceHit(x1,z1);}
function stepOK(x0,z0,x1,z1){if(onBridge(x0,z0)||onBridge(x1,z1)||onPier(x1,z1)||onPier(x0,z0))return true;const d=Math.hypot(x1-x0,z1-z0);return Math.abs(hgt(x1,z1)-hgt(x0,z0))<=d*1.4+.03;}
// 주민 · 동물이 건물 · 나무 · 바위를 뚫고 지나가지 않게
const SOLID={deco:1,tree:1,rock:1,bench:1,snowman:1};
function solidBlock(x0,z0,x1,z1,r){for(const o of IS.objs){if(!o.col||!o.alive||!SOLID[o.kind])continue;if(o.kind==='bench'&&!S.bench)continue;
  const dn=Math.hypot(x1-o.x,z1-o.z);if(dn<o.col+r&&dn<Math.hypot(x0-o.x,z0-o.z))return true;}return false;}

/* ---------- 다리 ---------- */
function bridgeList(){const out=[];if(CUR&&CUR.bridge)out.push(Object.assign({rot:0,arch:.75},CUR.bridge));
  const L=S.layout&&CUR&&S.layout[CUR.id];if(L&&L.bridges)for(const b of L.bridges)out.push({x:b.x,z:b.z,rot:b.rot||0,half:5.4,arch:.5,custom:true});return out;}
function bLocal(b,x,z){return b.rot?{across:z-b.z,along:x-b.x}:{across:x-b.x,along:z-b.z};}
function bridgeAt(x,z){for(const b of IS.bridges||[]){const l=bLocal(b,x,z);if(Math.abs(l.across)<(b.w||.75)&&Math.abs(l.along)<b.half)return b;}return null;}
function bridgeYAt(x,z){const b=bridgeAt(x,z)||(IS.bridges||[])[0];if(!b)return LAND;const t=clamp(bLocal(b,x,z).along/b.half,-1,1);return LAND+.05+b.arch*Math.cos(t*Math.PI/2);}
function onDeck(x,z){for(const b of IS.bridges||[]){const l=bLocal(b,x,z);if(Math.abs(l.across)<(b.w||.75)+.4&&Math.abs(l.along)<b.half+.05)return b;}return null;}
function deckY(b,x,z){const t=clamp(bLocal(b,x,z).along/b.half,-1,1);return LAND+.05+b.arch*Math.cos(t*Math.PI/2);}
// 다리 옆(난간)으로 오르내리면 안 돼요: 다리 위↔밖 이동은 양 끝으로만
function deckSideCross(x0,z0,x1,z1){const a=onDeck(x0,z0),c=onDeck(x1,z1);if(!!a===!!c)return false;const b=a||c,l=bLocal(b,a?x1:x0,a?z1:z0);return Math.abs(l.along)<b.half-.25;}
function bridgeSide(x,z){for(const b of IS.bridges||[]){const l=bLocal(b,x,z);if(Math.abs(l.across)<(b.w||.75)+.85&&Math.abs(l.along)<b.half+.15&&Math.abs(l.across)>=(b.w||.75))return true;}return false;}
function makeBridgeMesh(M,b){
  const g=new THREE.Group(),n=Math.ceil(b.half*2/.5),RX=(b.w||.75)+.55,Y=a=>LAND+.05+b.arch*Math.cos(clamp(a/b.half,-1,1)*Math.PI/2);
  for(let i=0;i<=n;i++){const a=-b.half+i*(b.half*2/n),y=Y(a);const pl=new THREE.Mesh(new THREE.BoxGeometry(RX*2+.2,.16,.46),i%2?M.wood:M.wood2);pl.position.set(0,y-.08,a);pl.rotation.x=Math.sin(a/b.half*Math.PI/2)*b.arch*.5;g.add(pl);}
  for(const sx of[-1,1]){const pts=[];for(let i=0;i<=16;i++){const a=-b.half+i*(b.half*2/16);pts.push(new THREE.Vector3(sx*RX,Y(a)+.75,a));}
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.07,6,false),M.wood2));
    for(let i=0;i<=8;i++){const a=-b.half+i*(b.half*2/8);const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,.8,6),M.wood2);p.position.set(sx*RX,Y(a)+.35,a);g.add(p);}
    for(const a of[-b.half,b.half]){const cap=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),M.white);cap.position.set(sx*RX,Y(a)+.85,a);g.add(cap);}
    for(const a of[-1.6,1.6]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,2.6,8),M.wood2);leg.position.set(sx*(RX-.05),Y(a)-1.4,a);g.add(leg);}}
  g.position.set(b.x,0,b.z);g.rotation.y=b.rot?Math.PI/2:0;return shadowAll(g,true);
}
function buildBridges(M){IS.bridges=bridgeList();for(const b of IS.bridges)wadd(makeBridgeMesh(M,b));buildFences(M);}

/* ---------- 시청 건물 ---------- */
function addHallBuilding(M){
  const g=wadd(new THREE.Group());
  const body=new THREE.Mesh(new THREE.BoxGeometry(6,3.2,4.2),lam(0xf4efe2));body.position.y=1.6;g.add(body);
  const base=new THREE.Mesh(new THREE.BoxGeometry(6.4,.3,4.6),lam(0xb8a890));base.position.y=.15;g.add(base);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(6.6,.35,4.8),lam(0x5a7aa8));roof.position.y=3.35;g.add(roof);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.01,2.4,1.3,4),lam(0x5a7aa8));top.rotation.y=Math.PI/4;top.scale.set(1.25,1,.85);top.position.y=4.15;g.add(top);
  const tower=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.4,1.3),lam(0xf4efe2));tower.position.set(0,4.4,.6);g.add(tower);
  const clock=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.08,20),lam(0xffffff));clock.rotation.x=Math.PI/2;clock.position.set(0,4.5,1.27);g.add(clock);
  for(const r of[0,1.2]){const h=new THREE.Mesh(new THREE.BoxGeometry(.05,.32,.04),lam(0x2a2a32));h.position.set(Math.sin(r)*.12,4.5+Math.cos(r)*.12,1.33);h.rotation.z=-r;g.add(h);}
  const troof=new THREE.Mesh(new THREE.ConeGeometry(1.1,.9,4),lam(0x5a7aa8));troof.rotation.y=Math.PI/4;troof.position.set(0,5.55,.6);g.add(troof);
  for(const sx of[-2,-.75,.75,2]){const col=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,2.9,10),lam(0xffffff));col.position.set(sx,1.6,2.25);g.add(col);}
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.2,2,.1),M.door);door.position.set(0,1,2.12);g.add(door);
  for(const sx of[-2.3,2.3]){const w=new THREE.Mesh(new THREE.BoxGeometry(.9,1,.08),glowMat(0x9fdcf2,0xffc86a));w.position.set(sx*.9,1.7,2.12);g.add(w);}
  const flagP=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.2,6),lam(0xd8dde2));flagP.position.set(2.6,4.4,1.6);g.add(flagP);
  const flag=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,.03),lam(0x3aa86a));flag.position.set(3.05,5.2,1.6);g.add(flag);IS.hallFlag=flag;
  const sign=makeSign('시 청',1.8,.48,'#fff8ea','#2a4a7a');sign.position.set(0,2.85,2.5);g.add(sign);
  shadowAll(g,true);g.position.set(HALL_POS.x,LAND,HALL_POS.z);const ry=Math.atan2(-HALL_POS.x,-HALL_POS.z);g.rotation.y=ry;
  IS.objs.push({kind:'deco',x:HALL_POS.x,z:HALL_POS.z,col:3,alive:true});
  IS.objs.push({kind:'cityhall',x:HALL_POS.x+Math.sin(ry)*3.3,z:HALL_POS.z+Math.cos(ry)*3.3,y:LAND,alive:true});
}
function openHall(){
  const L=layout(),info=BLD_INFO();
  openModal(`<h2>시청 창구</h2><p>섬을 꾸미는 일을 도와드려요. 무엇을 할까요? <span class="hint">보유 ${fmt(S.gold)} G</span></p>
    <div class="recipes">
      <div class="rcp"><h3>🏗 섬 공사</h3><p>절벽을 쌓고 깎고, 물길을 내고 메워요. 칸 단위로 바뀌어요.</p><button class="btn primary" id="hBuild">공사 시작 (무료)</button></div>
      <div class="rcp"><h3>🌉 다리 놓기</h3><p>물길이나 강을 건너는 나무다리예요.</p><button class="btn" id="hBridge" ${S.gold<PRICE.bridge?'disabled':''}>${fmt(PRICE.bridge)} G</button></div>
      <div class="rcp"><h3>⛰ 비탈길 놓기</h3><p>한 단 높은 절벽으로 걸어 올라가는 길이에요.</p><button class="btn" id="hRamp" ${S.gold<PRICE.ramp?'disabled':''}>${fmt(PRICE.ramp)} G</button></div>
      <div class="rcp"><h3>🏨 호텔 ${S.hotel?'(지었어요)':'짓기'}</h3><p>${S.hotel?`객실 ${S.hotel.rooms.length}개 · ${hotelFloors()}층이에요. 프런트에서 객실을 늘려요.`:'로비와 객실을 꾸미면 손님이 묵고 숙박비를 벌어요.'}</p><button class="btn" id="hHotel" ${S.hotel||S.gold<HOTEL_BUILD?'disabled':''}>${S.hotel?'운영 중':`${fmt(HOTEL_BUILD)} G`}</button></div>
      <div class="rcp"><h3>🪵 울타리 세우기</h3><p>한 칸(2m)씩 이어서 세워요. 나무 · 하얀 울타리 · 생울타리 · 돌담 · 철제 · 나무 문 중에서 골라요. 공사 도구(삽)에서도 바로 세울 수 있어요.</p><button class="btn" id="hFence" ${S.gold<FENCE_PRICE?'disabled':''}>한 칸 ${FENCE_PRICE} G</button></div>
      <div class="rcp"><h3>🧹 다리 · 비탈길 · 울타리 철거</h3><p>놓은 것을 없애고 절반을 돌려받아요.</p><button class="btn" id="hRemove" ${(L.bridges.length+L.ramps.length+(L.fences||[]).length)?'':'disabled'}>철거하기</button></div>
    </div>
    <h3 style="margin:6px 0 0">🏠 건물 옮기기 · ${fmt(PRICE.move)} G</h3>
    <div class="btns" style="flex-wrap:wrap;justify-content:flex-start">${Object.entries(info).filter(([id])=>!lodging(id)).map(([id,v])=>`<button class="btn" data-mv="${id}" ${S.gold<PRICE.move?'disabled':''}>${v.n}</button>`).join('')}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`,'shopm');
  $('#mClose').onclick=closeModal;
  $('#hBuild').onclick=()=>hallGo(()=>setBuild('up'));
  $('#hBridge').onclick=()=>hallGo(()=>startPlace({type:'bridge',rot:0}));
  $('#hRamp').onclick=()=>hallGo(()=>startPlace({type:'ramp',dir:0}));
  $('#hHotel').onclick=()=>{if(S.hotel||S.gold<HOTEL_BUILD)return;S.gold-=HOTEL_BUILD;buildHotel();save();updHud();sfx('win');IS.needRebuild=true;hallGo(()=>{rebuildKeep();banner('🏨 호텔이 문을 열었어요!','',2200);toast('호텔은 마을 서북쪽에 있어요. 시청에서 위치를 옮길 수도 있어요.');});};
  $('#hFence').onclick=()=>hallGo(()=>startPlace({type:'fence',rot:0,st:S.fenceSt||'wood'}));
  $('#hRemove').onclick=()=>hallGo(()=>startPlace({type:'remove'}));
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>hallGo(()=>startPlace({type:'building',id:b.dataset.mv,rot:0})));
}

/* ---------- 놓기 모드 (건물 · 다리 · 비탈길 · 철거) ---------- */
function startPlace(p){
  endPlace(true);setBuild(null);IS.place=p;
  const mat=new THREE.MeshBasicMaterial({color:0x3aa86a,transparent:true,opacity:.38,depthWrite:false});curveMat(mat);
  let geo;if(p.type==='building'){const r=BLD_INFO()[p.id].r;geo=new THREE.CylinderGeometry(r,r,.25,28);}
  else if(p.type==='bridge')geo=new THREE.BoxGeometry(2.8,.3,10.8);else if(p.type==='ramp')geo=new THREE.BoxGeometry(TILE_W,.3,TILE_W);else if(p.type==='fence')geo=new THREE.BoxGeometry(FENCE_LEN,.9,.3);else geo=new THREE.CylinderGeometry(1.2,1.2,.3,20);
  IS.ghost=new THREE.Mesh(geo,mat);IS.ghost.renderOrder=5;IS.sc.add(IS.ghost);
  if(p.type==='ramp'){const ar=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,4),new THREE.MeshBasicMaterial({color:0xffffff}));curveMat(ar.material);ar.rotation.x=Math.PI/2;ar.position.set(0,.3,.4);IS.ghost.add(ar);}
  $('#placeBar').hidden=false;$('#plRot').hidden=p.type==='remove'||p.type==='building';$('#plSt').hidden=p.type!=='fence';
  $('#plTitle').textContent=p.type==='building'?`${BLD_INFO()[p.id].n} 옮기기`:p.type==='bridge'?'다리 놓기':p.type==='ramp'?'비탈길 놓기':p.type==='fence'?fenceTitle(p):'철거하기';
  toast(p.type==='fence'?'초록색이 될 때 클릭(도구 버튼)하면 세워져요. 계속 이어서 세울 수 있어요. R 방향 · T 종류':p.type==='remove'?'없앨 다리나 비탈길 앞에 서서 클릭(도구 버튼)해요.':'초록색이 될 때 클릭(도구 버튼)하면 놓여요. R로 방향을 바꿔요.');
}
function fenceTitle(p){const st=fenceSt(p);return`${st.n} 세우기 · 한 칸 ${st.p} G`;}
function cycleFence(){const p=IS.place;if(!p||p.type!=='fence')return;const i=FENCE_ORDER.indexOf(p.st||'wood');p.st=FENCE_ORDER[(i+1)%FENCE_ORDER.length];S.fenceSt=p.st;$('#plTitle').textContent=fenceTitle(p);sfx('pop');toast(`${fenceSt(p).n} (한 칸 ${fenceSt(p).p} G)${fenceSt(p).gate?' · 다가가면 열려요':''}`);}
function endPlace(silent){if(IS.ghost){IS.sc.remove(IS.ghost);IS.ghost=null;}IS.place=null;const b=$('#placeBar');if(b)b.hidden=true;}
function placeTarget(){const P=IS.pl.g.position,a=IS.pl.g.rotation.y,p=IS.place;const d=p.type==='building'?BLD_INFO()[p.id].r+1.6:p.type==='bridge'?4:p.type==='fence'?1.6:2.4;
  let x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;
  if(p.type==='ramp'){const i=Math.floor(x/TILE_W),j=Math.floor(z/TILE_W);return{x:i*TILE_W+1,z:j*TILE_W+1,i,j};}
  if(p.type==='fence'){const a2=Math.abs(Math.sin(a))>Math.abs(Math.cos(a));if(p.autoRot!==false)p.rot=a2?1:0;return snapFence(x,z,p.rot);}
  return{x:Math.round(x*2)/2,z:Math.round(z*2)/2};}
function rampLevelOK(i,j,dir){const lo=tileLevel(i,j),[dx,dz]=DIRS[dir],hi=tileLevel(i+dx,j+dz);return lo!=='w'&&hi!=='w'&&typeof hi==='number'&&hi===(lo||0)+1;}
function placeValid(t){
  const p=IS.place,L=layout();
  if(p.type==='building'){const r=BLD_INFO()[p.id].r;if(islandR(t.x,t.z)>CUR.R-r-2)return'바다에 너무 가까워요';if(mtH(t.x,t.z)>.05||roadD(t.x,t.z)<r*.8)return'산과 도로 위에는 놓을 수 없어요';if(CABLE_Z.some(q=>Math.hypot(q.x-t.x,q.z-t.z)<r+3))return'케이블카 역과 너무 가까워요';
    for(let k=0;k<13;k++){const a=k/12*Math.PI*2,rr=k===12?0:r*.95,x=t.x+Math.cos(a)*rr,z=t.z+Math.sin(a)*rr,h=hgt(x,z);
      if(Math.abs(h-LAND)>.12||onBridge(x,z)||bridgeSide(x,z)||onPier(x,z)||Math.abs(x)<2.2&&z>CUR.pier0-3)return'평평한 땅에만 놓을 수 있어요';}
    const info=BLD_INFO();for(const id in info){if(id===p.id)continue;const q=L.bld[id]||LAYOUT_DEF[id];if(Math.hypot(q.x-t.x,q.z-t.z)<info[id].r+r+.6)return`${info[id].n}과 너무 가까워요`;}
    return null;}
  if(p.type==='bridge'){const b={x:t.x,z:t.z,rot:p.rot,half:5.4};const end=s=>b.rot?{x:t.x+s*5.6,z:t.z}:{x:t.x,z:t.z+s*5.6};
    for(const s of[-1,1]){const e=end(s);if(hgt(e.x,e.z)<LAND-.45)return'다리 양쪽 끝은 땅이어야 해요 (조금 옮겨 봐요)';}
    let water=false;for(let s=-4;s<=4;s++){const e=b.rot?{x:t.x+s,z:t.z}:{x:t.x,z:t.z+s};if(hgt(e.x,e.z)<-.2)water=true;}if(!water)return'물 위에 놓아요';
    for(const o of IS.bridges||[])if(Math.hypot(o.x-t.x,o.z-t.z)<8)return'다른 다리와 너무 가까워요';return null;}
  if(p.type==='ramp'){if(!rampLevelOK(t.i,t.j,p.dir))return'바로 한 단 높은 절벽 쪽을 향해 놓아요 (R로 방향 바꾸기)';if(rampAt(t.i,t.j))return'이미 비탈길이 있어요';return null;}
  if(p.type==='remove'){return removeTarget(t)?null:'여기엔 없앨 다리 · 비탈길 · 울타리가 없어요';}
  if(p.type==='fence'){if(S.gold<fencePrice(p))return'골드가 모자라요';const [x1,z1,x2,z2]=fenceEnds({...t,rot:p.rot});for(const [x,z] of[[x1,z1],[t.x,t.z],[x2,z2]]){if(hgt(x,z)<LAND-.4||onPier(x,z)||onBridge(x,z)||bridgeSide(x,z))return'땅 위에만 세울 수 있어요';}
    if((layout().fences||[]).some(f=>Math.abs(f.x-t.x)<.1&&Math.abs(f.z-t.z)<.1&&(f.rot||0)===p.rot))return'이미 울타리가 있어요';
    for(const o of IS.objs)if(o.kind==='deco'&&o.col>=1&&Math.hypot(o.x-t.x,o.z-t.z)<o.col+.6)return'건물과 너무 가까워요';
    const P=IS.pl.g.position;if(segD(P.x,P.z,x1,z1,x2,z2)<.5)return'내가 서 있는 자리에는 못 세워요';return null;}
}
function removeTarget(t){const L=layout();const i=Math.floor(t.x/TILE_W),j=Math.floor(t.z/TILE_W);
  const r=L.ramps.find(r=>Math.abs(r.i-i)<=1&&Math.abs(r.j-j)<=1);if(r)return{ramp:r};
  const f=(L.fences||[]).find(f=>segD(t.x,t.z,...fenceEnds(f))<1.3);if(f)return{fence:f};
  const b=L.bridges.find(b=>Math.hypot(b.x-t.x,b.z-t.z)<5.5);if(b)return{bridge:b};return null;}
function updPlace(){
  if(!IS.place||!IS.ghost)return;const p=IS.place,t=placeTarget();
  if(p.type==='ramp'&&!rampLevelOK(t.i,t.j,p.dir)){for(let d=0;d<4;d++)if(rampLevelOK(t.i,t.j,d)){p.dir=d;break;}}
  const why=placeValid(t);IS.place.why=why;IS.place.t=t;
  IS.ghost.position.set(t.x,Math.max(hgt(t.x,t.z),0)+.2,t.z);IS.ghost.rotation.y=p.type==='fence'?(p.rot?Math.PI/2:0):p.type==='bridge'?(p.rot?Math.PI/2:0):p.type==='ramp'?Math.atan2(DIRS[p.dir][0],DIRS[p.dir][1]):0;
  IS.ghost.material.color.setHex(why?0xe0584a:0x3aa86a);
}
function placeInfo(){const p=IS.place;if(!p||!p.t)return null;return p.why?{t:p.why,ok:false}:{t:p.type==='remove'?'여기를 철거하기':'여기에 놓기',ok:true};}
function confirmPlace(){
  const p=IS.place;if(!p||!p.t)return;if(p.why){pop(p.why,'#5a4632');sfx('miss');return;}const L=layout(),t=p.t;
  if(p.type==='remove'){const r=removeTarget(t);if(r.fence){L.fences.splice(L.fences.indexOf(r.fence),1);S.gold+=fencePrice(r.fence)/2;}else if(r.ramp){L.ramps.splice(L.ramps.indexOf(r.ramp),1);S.gold+=PRICE.ramp/2;}else{L.bridges.splice(L.bridges.indexOf(r.bridge),1);S.gold+=PRICE.bridge/2;}toast('철거했어요. 비용의 절반을 돌려받았어요.');}
  else{const cost=p.type==='building'?PRICE.move:p.type==='fence'?fencePrice(p):PRICE[p.type];if(S.gold<cost){toast('골드가 모자라요');return;}S.gold-=cost;
    if(p.type==='building'){L.bld[p.id]={x:t.x,z:t.z};toast(`${BLD_INFO()[p.id].n}을(를) 옮겼어요!`);}
    else if(p.type==='fence'){L.fences=L.fences||[];const f={x:t.x,z:t.z,rot:p.rot,st:p.st||'wood'};L.fences.push(f);addFenceMesh(IS.M,f);sfx('mine');save();updHud();return;}// 울타리는 계속 이어서 세워요
    else if(p.type==='bridge'){L.bridges.push({x:t.x,z:t.z,rot:p.rot});toast('다리가 놓였어요!');}
    else{L.ramps.push({i:t.i,j:t.j,dir:p.dir});toast('비탈길이 생겼어요!');}}
  sfx('win');endPlace();save();updHud();rebuildKeep();
}
function rebuildKeep(){const P={...IS.pl.g.position},ry=IS.pl.g.rotation.y;buildWorld(CUR.id);IS.pl.g.position.set(P.x,P.y,P.z);IS.pl.g.rotation.y=ry;}
function rotatePlace(){const p=IS.place;if(!p)return;if(p.type==='fence'){p.rot=p.rot?0:1;p.autoRot=false;}if(p.type==='bridge')p.rot=p.rot?0:1;if(p.type==='ramp')p.dir=(p.dir+1)%4;sfx('pop');}

/* ---------- 타일 공사 (G) ---------- */
function tileTarget(){if(!IS.build||IS.drive||IS.cable||IS.rail||IS.mode==='interior'||IS.sailing||IS.ride)return null;const P=IS.pl.g.position,a=IS.pl.g.rotation.y;
  const x=P.x+Math.sin(a)*2.2,z=P.z+Math.cos(a)*2.2,i=Math.floor(x/TILE_W),j=Math.floor(z/TILE_W);return{kind:'build',i,j,x:i*TILE_W+1,z:j*TILE_W+1,y:Math.max(hgt(i*TILE_W+1,j*TILE_W+1),0),alive:true};}
function tileBlocked(o){
  const cx=o.x,cz=o.z;if(islandR(cx,cz)>CUR.R-3)return'바닷가는 공사할 수 없어요';if(mtH(cx,cz)>.05||roadD(cx,cz)<1.6)return'산 · 도로 · 철길은 공사할 수 없어요';
  for(let s=0;s<9;s++){const x=cx-.9+(s%3)*.9,z=cz-.9+Math.floor(s/3)*.9;if(onPier(x,z)||onBridge(x,z)||bridgeSide(x,z))return'다리 · 부두 근처는 공사할 수 없어요';}
  for(const q of IS.objs){if(q.kind==='deco'&&q.col>=1&&Math.abs(q.x-cx)<q.col+1.1&&Math.abs(q.z-cz)<q.col+1.1)return'건물이 있어서 공사할 수 없어요';
    if((q.kind==='bench'||q.kind==='cityhall'||q.kind==='door')&&Math.hypot(q.x-cx,q.z-cz)<2.4)return'건물이 있어서 공사할 수 없어요';}
  if(CUR.home&&S.penBuilt&&Math.abs(cx-PEN_POS.x)<PEN_POS.w/2+1.4&&Math.abs(cz-PEN_POS.z)<PEN_POS.d/2+1.4)return'동물 우리가 있어서 공사할 수 없어요';
  return null;
}
function doTileBuild(){
  const o=tileTarget();if(!o)return;const now=performance.now();if(now-(IS.lastBuild||0)<200)return;IS.lastBuild=now;
  IS.digT=performance.now();
  const why=tileBlocked(o);if(why){pop(why,'#5a4632');sfx('miss');return;}
  S.tiles=S.tiles||{};const m=S.tiles[CUR.id]||(S.tiles[CUR.id]={}),key=o.i+','+o.j,cur=m[key]===undefined?0:m[key];
  const baseH=hgt(o.x,o.z)-tileOff(o.x,o.z);
  if(IS.build==='up'){if(cur==='w'){pop('먼저 물길을 메워요','#5a4632');return;}if(baseH<LAND-.3){pop('모래밭에는 절벽을 쌓을 수 없어요','#5a4632');return;}if(cur>=3){pop('더 높이 쌓을 수 없어요','#5a4632');return;}m[key]=cur+1;}
  else if(IS.build==='down'){if(cur==='w'||cur<=0){pop('더 낮출 수 없어요. 물길을 만들려면 물길 버튼을 써요','#5a4632');return;}m[key]=cur-1;if(m[key]===0)delete m[key];}
  else if(IS.build==='water'){if(cur!==0){pop('물길은 맨 아래 땅에만 만들 수 있어요','#5a4632');return;}if(baseH<LAND-.3){pop('여기는 이미 물가예요','#5a4632');return;}m[key]='w';}
  else{delete m[key];if(S.terra&&S.terra[CUR.id])for(let a=0;a<3;a++)for(let b=0;b<3;b++)delete S.terra[CUR.id][(o.i*2+a)+','+(o.j*2+b)];
    const L=S.layout&&S.layout[CUR.id];if(L&&L.ramps){const r=L.ramps.findIndex(r=>r.i===o.i&&r.j===o.j);if(r>=0)L.ramps.splice(r,1);}}
  playAnim('mine');sfx('mine');splash3(o.x,o.z,8,false,.7,Math.max(hgt(o.x,o.z),0)+.1);refreshTerrain(o.x,o.z,4.5);
  // 그 칸에 서 있으면 위로 올려 줘요
  save();
}
function updTileMark(){
  if(!IS.tileMark){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));
    IS.tileMark=new THREE.LineLoop(g,curveMat(new THREE.LineBasicMaterial({color:0xffe066})));IS.tileMark.renderOrder=6;IS.sc.add(IS.tileMark);}
  const o=IS.build?tileTarget():null;IS.tileMark.visible=!!o;if(!o)return;IS.tileMark.position.set(o.x,o.y+.08,o.z);IS.tileMark.scale.setScalar(.98);
}
function updTown(dt){updPlace();updTileMark();if(IS.hallFlag)IS.hallFlag.rotation.y=Math.sin(IS.t*2)*.25;}

/* ---------- 주민 · 동물 길 찾기: 막히면 옆으로 돌아서 가요 ---------- */
// 똑바로 못 가면 같은 쪽(오른쪽 · 왼쪽)으로 조금씩 꺾어 빈 방향을 찾아요. 오래 막히면 새 목적지를 골라요.
function steerMove(e,dx,dz,step,ok){
  const base=Math.atan2(dx,dz),dist=Math.hypot(dx,dz),s=e.det||(Math.random()<.5?1:-1);
  // 진행 확인: 2.5초 동안 목적지에 0.5m도 못 다가가면 '막힘'으로 보고 새 목적지를 고르게 해요
  if(e.bestD===undefined||dist<e.bestD-.5||e.tgtX!==dx+e.x){e.bestD=dist;e.pT0=IS.t;e.tgtX=dx+e.x;}
  if(IS.t-e.pT0>2.5){e.bestD=undefined;e.stuck=99;e.det=0;return null;}
  if(e.detT>0)e.detT-=step;else e.det=0;
  // 돌아가는 중이면 방금 고른 쪽을 계속 써서 왔다 갔다(도리도리) 하지 않아요
  const tries=e.detT>0&&e.detA!==undefined?[e.detA,e.detA*.7,e.detA*1.3,0,-e.detA]:[0,.45,-.45,.9,-.9,1.35,-1.35,1.85,-1.85,2.4,-2.4].map(t=>t*s);
  for(const t of tries){const a=base+t,nx=e.x+Math.sin(a)*step,nz=e.z+Math.cos(a)*step;
    if(ok(nx,nz)){if(t!==0){e.det=Math.sign(t);e.detT=.9;e.detA=t;}e.x=nx;e.z=nz;e.stuck=0;
      let d=a-(e.face??a);d=Math.atan2(Math.sin(d),Math.cos(d));e.face=(e.face??a)+d*.25;return e.face;}}
  e.stuck=(e.stuck||0)+step;return null;
}
