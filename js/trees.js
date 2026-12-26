'use strict';
/* ================= 나무 옮겨 심기 · 섬마다 특별한 나무 ================= */
// 삽(8번)을 들고 나무 앞에서 쓰면 뿌리째 뽑혀 '묘목'이 돼요. 주머니에서 '앞에 심기'로 원하는 곳에 심어요.
// 뽑고 심은 나무는 섬마다 저장돼서, 다시 와도 그 자리에 있어요.
ITEMS.sapling={n:'나무 묘목',c:'#5aa04a',type:'tree',stack:1,price:30};
TOOLKEYS.push(['shovel','삽']);
TOOL_THUMB.shovel=()=>thumb('shovel',()=>{const t=IS.pl.tools.shovel.clone();t.visible=true;return t;},{rot:[0,.5,-.78],fat:1.5});

// 섬마다 하나씩, 그 섬에서만 자라는 특별한 나무
const TREE_SP={
  ginkgo:{isl:'home',n:'황금 은행나무',n0:3,desc:'잎이 금빛으로 반짝여요. 흔들면 돈 주머니가 잘 떨어져요.'},
  rainbow:{isl:'tropical',n:'무지개 유칼립투스',n0:3,desc:'줄기 껍질이 벗겨지며 무지개색 줄무늬가 드러나요.'},
  crystal:{isl:'ice',n:'수정 얼음나무',n0:3,desc:'가지와 잎이 모두 얼음 수정이에요. 밤이면 은은하게 빛나요.'},
  wisteria:{isl:'bloom',n:'등나무',n0:3,desc:'보랏빛 꽃송이가 주렁주렁 늘어져요.'},
  flame:{isl:'volcano',n:'불꽃나무',n0:3,desc:'잎이 불씨처럼 붉게 일렁이는 화산의 나무.'}
};
const TREE_BASIC={hard:'활엽수',cedar:'삼나무',blossom:'벚나무',palm:'야자수'};
function treeName(kind,fruit){return TREE_SP[kind]?TREE_SP[kind].n:fruit&&fruit!=='coconut'&&ITEMS[fruit]?`${ITEMS[fruit].n}나무`:TREE_BASIC[kind]||'나무';}
{const _in=itemName;itemName=function(it){if(it&&it.k==='sapling'&&it.d)return treeName(it.d.kind,it.d.fruit)+' 묘목';return _in(it);};}
{const _ic=itemColor;itemColor=function(it){if(it&&it.k==='sapling'&&it.d){const c={ginkgo:'#f6c832',rainbow:'#c86ad8',crystal:'#8cd8f0',wisteria:'#a878d8',flame:'#ff6a2a',blossom:'#f7b8d0',palm:'#6ab04a',cedar:'#3a7a4a'}[it.d.kind];if(c)return c;}return _ic(it);};}

/* ---------- 특별한 나무 모양 ---------- */
const TSP_M={};
function barkTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=mulberry(5);x.fillStyle='#7fb85a';x.fillRect(0,0,256,256);
  const cs=['#f08a3a','#d85a7a','#8a6ad8','#3f96d0','#5cc08a','#f2c94a','#a8d86a'];
  for(let i=0;i<70;i++){const px=r()*256,py=r()*256,w=6+r()*14,h=50+r()*110;x.fillStyle=cs[i%7];x.globalAlpha=.85;for(const ox of[-256,0,256])for(const oy of[-256,0,256]){x.beginPath();x.ellipse(px+ox,py+oy,w/2,h/2,.05,0,Math.PI*2);x.fill();}}
  return new THREE.CanvasTexture(c);}
function tspMat(k){if(TSP_M[k])return TSP_M[k];const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const m={ginkgoL:L(0xe8ac22,{emissive:0x1c1200}),ginkgoL2:L(0xf4c63c,{emissive:0x1c1400}),ginkgoT:L(0x6a5038),ginkgoF:L(0xffd23a,{side:THREE.DoubleSide,emissive:0x3a2a00}),rbL2:L(0x55b84e),rbBark:L(0xffffff,{map:barkTex()}),
    rbT:[L(0x6ab04a),L(0xf08a3a),L(0x8a5ad0),L(0x3a8ad0),L(0xd85a7a)],rbL:L(0x3a9a4a),
    crT:new THREE.MeshPhongMaterial({color:0xbfe6f6,emissive:0x1a3a4a,transparent:true,opacity:.85,shininess:140}),
    crL:new THREE.MeshPhongMaterial({color:0x9ae0ff,emissive:0x2a6a8a,transparent:true,opacity:.72,shininess:160,specular:0xffffff}),
    wsT:L(0x7a5a3a),wsL:L(0x6aa04a),wsF:[L(0xb08ae0,{emissive:0x1a0a2a}),L(0x9a6ad0,{emissive:0x1a0a2a}),L(0xd0b0f0,{emissive:0x1a0a2a})],
    flT:L(0x2a1a14),flL:[L(0xff5a1a,{emissive:0x8a1a00}),L(0xffa02a,{emissive:0x8a3a00}),L(0xd8301a,{emissive:0x6a0a00})]};
  Object.assign(TSP_M,m);return TSP_M[k];}
function makeSpecialTree(kind,r){
  tspMat('x');const M=TSP_M,g=new THREE.Group();g.userData.fruits=[];const sh=o=>{o.castShadow=true;g.add(o);return o;};
  const mesh=(geo,m,x,y,z)=>{const k=sh(new THREE.Mesh(geo,m));k.position.set(x,y,z);return k;};
  const blob=(m,x,y,z,k,sy=.86)=>{const b=mesh(new THREE.SphereGeometry(k,16,12),m,x,y,z);b.scale.y=sy;return b;};
  if(kind==='ginkgo'){// 위로 갈수록 좁아지는 둥근 금빛 잎뭉치
    mesh(new THREE.CylinderGeometry(.17,.32,2.2,10),M.ginkgoT,0,1.1,0);
    for(const [n,rad,y,k] of[[6,1.05,2.2,.78],[5,.8,3.05,.72],[3,.42,3.8,.6]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2+y;blob((i+n)%2?M.ginkgoL2:M.ginkgoL,Math.cos(a)*rad,y+(i%2)*.16,Math.sin(a)*rad,k);}
    blob(M.ginkgoL,0,2.8,0,1.15);blob(M.ginkgoL2,0,4.3,0,.5);
    for(let i=0;i<16;i++){const a=r()*6.28,d=.5+r()*1.4,f=mesh(new THREE.CircleGeometry(.13,5,0,Math.PI*.8),M.ginkgoF,Math.cos(a)*d,.05,Math.sin(a)*d);f.rotation.set(-Math.PI/2,0,r()*6);f.castShadow=false;}}
  else if(kind==='rainbow'){// 세로로 벗겨진 무지개 껍질 + 층층이 퍼진 잎
    mesh(new THREE.CylinderGeometry(.17,.32,3.5,14),M.rbBark,0,1.75,0);for(const [a,h] of[[.4,2.7],[2.5,2.9],[4.5,2.6]]){const b=mesh(new THREE.CylinderGeometry(.07,.11,1.3,8),M.rbBark,Math.cos(a)*.4,h+.3,Math.sin(a)*.4);b.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);}
    blob(M.rbL,0,4.15,0,1.15,.7);for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.4;blob(i%2?M.rbL:M.rbL2,Math.cos(a)*1.15,3.5+(i%2)*.35,Math.sin(a)*1.15,.78,.66);}}
  else if(kind==='crystal'){mesh(new THREE.CylinderGeometry(.14,.26,2,6),M.crT,0,1,0);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2,b=mesh(new THREE.CylinderGeometry(.04,.08,1.2,5),M.crT,Math.cos(a)*.45,2.2,Math.sin(a)*.45);b.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);}
    const top=mesh(new THREE.IcosahedronGeometry(1.1,0),M.crL,0,3,0);top.scale.y=1.3;
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2,s=mesh(new THREE.OctahedronGeometry(.45+r()*.25,0),M.crL,Math.cos(a)*1.15,2.5+r()*1.1,Math.sin(a)*1.15);s.scale.y=1.6;s.rotation.y=a;}
    g.userData.glow=M.crL;}
  else if(kind==='wisteria'){// 포도송이처럼 늘어진 꽃송이
    const t=mesh(new THREE.CylinderGeometry(.16,.3,2.6,8),M.wsT,0,1.3,0);t.rotation.z=.08;
    blob(M.wsL,0,3,0,1.25,.55);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;blob(i%2?M.wsF[2]:M.wsL,Math.cos(a)*1.15,2.85+(i%2)*.15,Math.sin(a)*1.15,.68,.6);}
    const pf=[[0,1],[.07,.97],[.17,.86],[.13,.76],[.17,.66],[.11,.55],[.14,.45],[.085,.34],[.1,.25],[.04,.12],[0,0]].map(p=>new THREE.Vector2(p[0],p[1])),lg=new THREE.LatheGeometry(pf,8);
    for(let i=0;i<30;i++){const a=i*2.4+r()*.5,d=.45+Math.sqrt(i/30)*1.35,h=.75+r()*.6,f=mesh(lg,M.wsF[i%3],Math.cos(a)*d,2.62-h,Math.sin(a)*d);f.scale.set(1.15,h,1.15);}}
  else if(kind==='flame'){// 검게 그을린 가지 위로 불씨 같은 잎, 끝에는 작은 불꽃
    mesh(new THREE.CylinderGeometry(.15,.34,2,8),M.flT,0,1,0);for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.5,b=mesh(new THREE.CylinderGeometry(.05,.11,1.3,6),M.flT,Math.cos(a)*.42,2.05,Math.sin(a)*.42);b.rotation.set(Math.sin(a)*.85,0,-Math.cos(a)*.85);}
    blob(M.flL[2],0,2.95,0,1.05);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;blob(i%2?M.flL[0]:M.flL[2],Math.cos(a)*1.02,2.55+(i%3)*.28,Math.sin(a)*1.02,.62);}
    const tip=new THREE.LatheGeometry([[0,0],[.16,.08],[.2,.22],[.13,.42],[.05,.62],[0,.75]].map(p=>new THREE.Vector2(p[0],p[1])),8);
    for(let i=0;i<11;i++){const a=i*2.4,d=i?.35+(i%3)*.38:0,f=mesh(tip,i%2?M.flL[1]:M.flL[0],Math.cos(a)*d,3.75-d*d*.75,Math.sin(a)*d);f.scale.setScalar(.9+r()*.5);f.rotation.set(Math.sin(a)*d*.45,0,-Math.cos(a)*d*.45);}
    g.userData.glow=M.flL[0];}
  curveAll(g);
  const s=.95+r()*.2;g.scale.setScalar(s);g.userData.s=s;return g;
}
{const _mt=makeTree;makeTree=function(r,M,kind,fruit){const g=TREE_SP[kind]?makeSpecialTree(kind,r):_mt(r,M,kind,fruit);g.userData.kind=kind;return g;};}

/* ---------- 저장: 섬마다 뽑은 나무 · 심은 나무 ---------- */
function forest(){S.forest=S.forest||{};const f=S.forest[CUR.id]=S.forest[CUR.id]||{gone:[],add:[]};return f;}
const treeKey=o=>`${o.x.toFixed(1)},${o.z.toFixed(1)}`;
function plantedTree(t){const h=Math.max(hgt(t.x,t.z),LAND);const o=addTree(t.kind,{x:t.x,z:t.z,h},mulberry(Math.round(t.x*131+t.z*71)),t.fruit||null);o.planted=true;if(TREE_SP[t.kind])o.special=t.kind;return o;}
function placeSpecialTrees(){
  const id=Object.keys(TREE_SP).find(k=>TREE_SP[k].isl===CUR.id);if(!id)return;const sp=TREE_SP[id],rnd=mulberry(CUR.seed*7+11);let n=0;
  for(let k=0;k<900&&n<sp.n0;k++){const x=(rnd()-.5)*(CUR.R0||CUR.R)*2.2,z=(rnd()-.5)*(CUR.R0||CUR.R)*2.2,h=hgt(x,z);if(roadD(x,z)<1.4||keepClear(x,z))continue;
    if(!(h>=LAND-.01&&h<LAND+.4)||islandR(x,z)>CUR.R-3||onPier(x,z))continue;if(CUR.home&&Math.hypot(x,z)<9||Math.abs(x)<3&&z>2)continue;
    if(CUR.river.length&&riverD(x,z)<5||pondD(x,z)<(CUR.pond?CUR.pond.r+3:0))continue;
    if(IS.objs.some(o=>CUR.mt?Math.hypot(o.x-x,o.z-z)<(o.col?o.col+3:2.6):o.col&&Math.hypot(o.x-x,o.z-z)<o.col+(k<450?2.2:1.2)))continue;// 작은 섬은 자리가 좁아서 조금 촘촘하게
    if(typeof SOLID!=='undefined'&&typeof solidAt==='function'&&solidAt(x,z))continue;
    const o=addTree(id,{x,z,h},rnd,null);o.special=id;n++;}
}
{const _bw=buildWorld;buildWorld=function(id){const r=_bw.apply(this,arguments);
  try{placeSpecialTrees();const f=forest(),gone=new Set(f.gone);
    for(let i=IS.objs.length-1;i>=0;i--){const o=IS.objs[i];if(o.kind==='tree'&&!o.planted&&gone.has(treeKey(o))){if(o.mesh&&o.mesh.parent)o.mesh.parent.remove(o.mesh);IS.objs.splice(i,1);}}
    for(const t of f.add)if(ringD(t.x,t.z)>.4)plantedTree(t);}catch(e){console.warn('forest',e);}
  return r;};}

/* ---------- 뽑기 ---------- */
function digTree(o){
  if(!o.alive){pop('베어 낸 그루터기는 다시 자랄 때까지 기다려요','#5a4632');return;}
  if(!freeSlots()){toast('주머니가 가득 차서 묘목을 담을 수 없어요.');return;}
  faceTo(o);showTool('shovel');
  playAnim('uproot',()=>{const i=IS.objs.indexOf(o);if(i<0)return;
    if(o.mesh&&o.mesh.parent)o.mesh.parent.remove(o.mesh);IS.objs.splice(i,1);
    const f=forest(),kind=o.special||(o.palm?'palm':o.mesh.userData.kind||treeKindOf(o)),fruit=o.fruit||null;
    if(o.planted){const j=f.add.findIndex(t=>Math.abs(t.x-o.x)<.05&&Math.abs(t.z-o.z)<.05);if(j>=0)f.add.splice(j,1);}else f.gone.push(treeKey(o));
    invAdd('sapling',1,{kind,fruit});sfx('chop');splash3(o.x,o.z,8,false,.6,1);shakeCam(.05);
    pop(`${treeName(kind,fruit)}를 뿌리째 뽑았다!`,'#fff',o.x,2.2,o.z);toast('주머니에 묘목이 들어왔어요. 주머니에서 묘목을 골라 “앞에 심기”를 눌러요.');afterChange();});
}
// 원래 나무의 종류: 생김새로 알아내요 (삼나무는 원뿔, 벚나무는 분홍 잎)
function treeKindOf(o){let k='hard';o.mesh.traverse(n=>{if(n.isMesh){if(n.geometry.type==='ConeGeometry'&&n.material===IS.M.cedar)k='cedar';else if(n.material===IS.M.blossom)k='blossom';}});return k;}

/* ---------- 심기 ---------- */
function plantSpot(){const P=IS.pl.g.position,a=IS.pl.g.rotation.y;
  for(const d of[1.9,2.4,1.5,2.9]){const x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d,h=hgt(x,z);
    if(h<LAND-.05||h>LAND+(mtH(x,z)>0?7:.6)||cableClear(x,z)||roadD(x,z)<.6||isWater(x,z)||onPier(x,z)||onBridge(x,z)||islandR(x,z)>CUR.R-1)continue;
    if(IS.objs.some(o=>o.alive&&!['pick','drop','bug','cast'].includes(o.kind)&&Math.hypot(o.x-x,o.z-z)<(o.col?o.col+1.4:1.6)))continue;
    if(typeof solidAt==='function'&&solidAt(x,z))continue;
    return{x,z,h};}
  return null;}
function plantSapling(i){
  const s=S.pocket[i];if(!s||s.k!=='sapling')return false;
  if(IS.mode==='interior'||IS.sailing||IS.swim){toast('밖의 땅에서 심을 수 있어요.');return false;}
  const p=plantSpot();if(!p){pop('여기엔 심을 수 없어요 · 빈 땅을 보고 심어요','#5a4632');return false;}
  const it=slotTake(i,1),t={kind:it.d.kind,fruit:it.d.fruit||null,x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100};
  playAnim('pick');showTool('shovel');forest().add.push(t);const o=plantedTree(t);o.grow=.05;
  sfx('pop');splash3(t.x,t.z,6,false,.5,1);pop(`${treeName(t.kind,t.fruit)}를 심었다!`,'#fff',t.x,2,t.z);
  if(TREE_SP[t.kind]&&TREE_SP[t.kind].isl!==CUR.id)toast(`${TREE_SP[t.kind].n}가 새 섬에 뿌리를 내렸어요!`);
  setTimeout(restTool,700);return true;
}

/* ---------- 특별한 나무 흔들기 · 반짝임 ---------- */
{const _st=shakeTree;shakeTree=function(o){
  if(!o.special||!o.alive||o.shakeCd>0)return _st(o);
  o.shake=.7;o.shakeCd=45;const r=Math.random(),gold=o.special==='ginkgo'?.45:.2;
  if(r<gold){spawnDrop('gold',o.x+1,o.z+.6,null,1);sfx('win');pop('돈 주머니가 떨어졌다!','#ffe066',o.x,3,o.z);}
  else{const n=2;for(let i=0;i<n;i++)spawnDrop('branch',o.x+rand(-1.2,1.2),o.z+rand(-1.2,1.2),null);pop(`${TREE_SP[o.special].n}에서 나뭇가지가 떨어졌다`,'#fff',o.x,3,o.z);sfx('pop');}
  const c={ginkgo:0xffd84a,rainbow:0xd88af0,crystal:0xbff0ff,wisteria:0xb08ae0,flame:0xff7a2a}[o.special];
  if(typeof splash3==='function')splash3(o.x,o.z,12,false,.5,3,c);};}
{const _uw=updWild;updWild=function(dt){_uw.apply(this,arguments);if(IS.mode==='interior')return;const t=IS.t||0;
  if(TSP_M.crL)TSP_M.crL.emissive.setHSL(.54,.6,.18+.08*Math.sin(t*1.3));
  if(TSP_M.flL)TSP_M.flL[0].emissive.setRGB(.55+.15*Math.sin(t*5),.12+.05*Math.sin(t*7),0);};}

/* ---------- 삽 쓰기 · 이름표 ---------- */
{const _tu=toolUse;toolUse=function(){
  if(S.equip==='shovel'&&!IS.build&&!IS.place&&IS.mode!=='interior'&&canAct()){const o=IS.tcur;
    if(o&&o.kind==='tree'){digTree(o);return;}
    const i=S.pocket.findIndex(s=>s&&s.k==='sapling');if(i>=0){plantSapling(i);renderPocket();return;}
    playAnim('pick');pop('나무 앞에서 쓰면 뽑을 수 있어요','#5a4632');return;}
  return _tu.apply(this,arguments);};}
{const _ti=tInfo;tInfo=function(o){
  if(o&&o.kind==='tree'){const nm=o.special?TREE_SP[o.special].n:null;
    if(S.equip==='shovel')return o.alive?{t:`삽으로 ${nm||'나무'} 뽑기`,ok:true}:{t:'그루터기',ok:false};
    if(nm)return{t:nm,ok:true,name:true};}
  return _ti(o);};}

/* ---------- 캐릭터를 가리는 나무는 비치게 ---------- */
const _ghost=new Map();
function ghostMat(m){let k=_ghost.get(m.uuid);if(!k){k=m.clone();k.userData={};k.transparent=true;k.opacity=.28;k.depthWrite=false;curveMat(k);_ghost.set(m.uuid,k);}k.color.copy(m.color);k.visible=m.visible;return k;}
function setGhost(o,on){if(!!o.ghost===on)return;o.ghost=on;(o.mesh||o.big).traverse(n=>{if(!n.isMesh||Array.isArray(n.material)||!n.material.color)return;
  if(on){n.userData.solidM=n.material;n.material=ghostMat(n.material);}else if(n.userData.solidM){n.material=n.userData.solidM;delete n.userData.solidM;}});}
function updGhost(){if(!IS.ready||!IS.pl||IS.mode==='interior')return;const P=IS.pl.g.position,C=IS.cam.position,dx=C.x-P.x,dz=C.z-P.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,slope=(C.y-P.y-1)/L;
  for(const o of IS.objs){if(!(o.kind==='tree'&&o.mesh||o.big))continue;const x=o.x-P.x,z=o.z-P.z,f=x*ux+z*uz,s=Math.abs(x*uz-z*ux);
    // 카메라와 캐릭터 사이에 있고, 시선이 나무 꼭대기보다 낮게 지나갈 때만
    const w=(o.ghost?1.95:1.7)+(o.big?.7:0),top=o.big?6:4.4;setGhost(o,!!(o.alive&&f>.35&&f<L&&s<w&&slope*(f-1.4)+1<top));}}
{const _ug=updGates;updGates=function(dt){_ug.apply(this,arguments);updGhost();};}
