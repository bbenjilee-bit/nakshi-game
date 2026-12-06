'use strict';
/* ================= 날짜 · 시간 바꾸기 · 울타리 · 시청 안 · 곤충 · 동물 정보 카드 ================= */

/* ---------- 1. 날짜 · 시간 ---------- */
function openTimeSet(){
  if(!$('#modal').hidden)return;
  const sIdx=seasonIdx(),dayIn=S.day%DAYS_PER_SEASON,h=Math.floor(S.clock/60),m=Math.floor(S.clock%60);
  openModal(`<h2>🕐 날짜 · 시간 바꾸기</h2>
    <div class="tset">
      <label>계절 <select id="tsSeason">${SEASONS.map((s,i)=>`<option value="${i}" ${i===sIdx?'selected':''}>${s.n}</option>`).join('')}</select></label>
      <label>날짜 <select id="tsDay">${Array.from({length:DAYS_PER_SEASON},(_,i)=>`<option value="${i}" ${i===dayIn?'selected':''}>${i+1}일째</option>`).join('')}</select></label>
      <label>시각 <input type="range" id="tsHour" min="0" max="1439" step="10" value="${S.clock}"><b id="tsTxt"></b></label>
      <div class="btns" style="justify-content:flex-start;flex-wrap:wrap">${[['새벽 5시',300],['아침 8시',480],['낮 12시',720],['저녁 6시',1080],['밤 9시',1260]].map(([n,v])=>`<button class="btn" data-h="${v}">${n}</button>`).join('')}</div>
      <p class="hint">${CUR.fixedSeason?`${CUR.name}은(는) 계절이 늘 같아요. 우리 섬으로 돌아가면 바뀐 계절이 보여요.`:'계절과 날짜를 바꾸면 나무 색, 날씨, 나오는 물고기와 곤충도 바뀌어요.'}</p>
    </div>
    <div class="btns"><button class="btn" id="mClose">취소</button><button class="btn primary" id="tsOk">바꾸기</button></div>`);
  const hr=$('#tsHour'),txt=()=>{const v=+hr.value,H=Math.floor(v/60),M=v%60;$('#tsTxt').textContent=`${H<12?'오전':'오후'} ${H%12||12}:${String(M).padStart(2,'0')}`;};txt();hr.oninput=txt;
  $('#mcard').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hr.value=b.dataset.h;txt();});
  $('#mClose').onclick=closeModal;
  $('#tsOk').onclick=()=>{const cyc=Math.floor(S.day/(DAYS_PER_SEASON*4));S.day=cyc*DAYS_PER_SEASON*4+(+$('#tsSeason').value)*DAYS_PER_SEASON+(+$('#tsDay').value);S.clock=+hr.value;
    S.bcDay=S.day;TIME.lastSeason=null;IS.wx=undefined;save();closeModal();if(IS.ready)applySeason();toast(`${clockText()}(으)로 바꿨어요`);};
}

/* ---------- 2. 울타리 (주민 · 동물을 가둘 수 있어요) ---------- */
const FENCE_LEN=2,FENCE_PRICE=100;
function fenceSegs(){const L=S.layout&&CUR&&S.layout[CUR.id];return L&&L.fences?L.fences:[];}
function fenceEnds(f){const h=FENCE_LEN/2;return f.rot?[f.x,f.z-h,f.x,f.z+h]:[f.x-h,f.z,f.x+h,f.z];}
function userFenceHit(x,z){for(const f of fenceSegs()){if(Math.abs(x-f.x)>1.6||Math.abs(z-f.z)>1.6)continue;if(segD(x,z,...fenceEnds(f))<.3)return true;}return false;}
function buildFences(M){for(const f of fenceSegs())addFenceMesh(M,f);}
function addFenceMesh(M,f){
  const g=new THREE.Group();{const [x1,z1,x2,z2]=fenceEnds(f),y=Math.max(hgt(f.x,f.z),0);
    for(const [px,pz] of[[x1,z1],[x2,z2]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,1.05,6),M.wood2);p.position.set(px,Math.max(hgt(px,pz),0)+.52,pz);g.add(p);}
    for(const yy of[.42,.82]){const r=new THREE.Mesh(new THREE.BoxGeometry(f.rot?.08:FENCE_LEN,.1,f.rot?FENCE_LEN:.08),M.wood);r.position.set(f.x,y+yy,f.z);g.add(r);}}
  wadd(shadowAll(g,true));
}
function snapFence(x,z,rot){return rot?{x:Math.round(x/2)*2,z:Math.round((z-1)/2)*2+1}:{x:Math.round((x-1)/2)*2+1,z:Math.round(z/2)*2};}

/* ---------- 4. 시청 안 ---------- */
function buildHallInterior(){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x2a3040);const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xfff6e8,0x7a7060,.65));const dl=new THREE.DirectionalLight(0xfff0d8,.55);dl.position.set(5,12,9);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sc.add(dl);
  const N=8,half=N*TILE/2,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;sc.add(k);return k;};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=add(new THREE.BoxGeometry(TILE,.04,TILE),L((i+j)%2?0xe8e2d4:0xd4ccba),-half+TILE*(i+.5),0,-half+TILE*(j+.5));t.castShadow=false;}
  const wm=L(0xf2eee4),trim=L(0x5a7aa8);
  const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.4,.2),wm,x,1.7,z);m.rotation.y=ry;const t=add(new THREE.BoxGeometry(w,.25,.24),trim,x,.12,z);t.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(1.4,1.1,.05),L(0x9fdcf2,{emissive:0x203040}),-half*.55,2,-half+.02);IS.iwin=win;const w2=win.clone();w2.position.x=half*.55;sc.add(w2);IS.iwin2=w2;
  add(new THREE.BoxGeometry(2.4,.03,1.2),L(0xb04a3a),0,.03,half-.6);add(new THREE.BoxGeometry(1.4,.04,6),L(0xb04a3a),0,.03,0);
  // 접수 창구와 직원
  add(new THREE.BoxGeometry(4,1.05,.8),L(0x8a6a4a),0,.52,-half+2);add(new THREE.BoxGeometry(4.2,.08,1),L(0xf6f2ea),0,1.08,-half+2);
  const bell=add(new THREE.SphereGeometry(.12,12,8,0,Math.PI*2,0,Math.PI/2),L(0xf6c445),1.2,1.12,-half+2);
  const clerk=makePlayer(IS.M,{npc:true,style:'bun',shirt:0x5a7aa8,hair:0x3a2a1a,pants:0x3a3a4a});clerk.g.position.set(0,0,-half+1);sc.add(clerk.g);
  // 섬 지도 게시판
  const cv=document.createElement('canvas');cv.width=256;cv.height=192;const c=cv.getContext('2d');c.fillStyle='#bfe8f2';c.fillRect(0,0,256,192);
  c.fillStyle='#8ccf6a';c.beginPath();c.ellipse(128,96,96,74,0,0,7);c.fill();c.strokeStyle='#4fb8d8';c.lineWidth=6;c.beginPath();c.moveTo(30,110);c.bezierCurveTo(90,100,160,120,230,104);c.stroke();
  c.fillStyle='#e8584a';c.fillRect(110,80,10,10);c.fillStyle='#5a7aa8';c.fillRect(132,58,14,12);c.fillStyle='#3aa86a';c.fillRect(150,92,12,10);c.fillStyle='#3a2a1a';c.font='bold 18px sans-serif';c.fillText(CUR.name,14,24);
  const map=add(new THREE.BoxGeometry(2.4,1.8,.08),[L(0x8a5a32),L(0x8a5a32),L(0x8a5a32),L(0x8a5a32),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(cv)}),L(0x8a5a32)],-half+.12,1.9,0);map.rotation.y=Math.PI/2;
  // 화분 · 의자
  for(const [x,z] of[[half-.7,-half+.7],[-half+.7,-half+.7]]){add(new THREE.CylinderGeometry(.3,.24,.5,12),L(0xc86a4a),x,.25,z);add(new THREE.SphereGeometry(.46,10,8),L(0x5fbd52),x,.82,z);}
  for(const z of[.6,1.8]){add(new THREE.BoxGeometry(1.8,.4,.5),L(0x6a8ab8),half-1,.4,z);add(new THREE.BoxGeometry(1.8,.6,.12),L(0x6a8ab8),half-1,.7,z-.25);}
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[]});sizeIsland();
  IS.isolids=[{x:0,z:-half+2,hw:2.15,hd:.55},{x:half-1,z:.6,hw:.95,hd:.3},{x:half-1,z:1.8,hw:.95,hd:.3},{x:half-.7,z:-half+.7,hw:.4,hd:.4},{x:-half+.7,z:-half+.7,hw:.4,hd:.4}];
  IS.iobjs.push({kind:'hallexit',x:0,z:half-.4,alive:true},{kind:'hallclerk',x:0,z:-half+2.7,alive:true},{kind:'hallmap',x:-half+1.2,z:0,alive:true});
}
function enterHall(){
  fade(()=>{IS.inShop=true;IS.inHall=true;buildHallInterior();IS.mode='interior';CURVE_U.value=0;
    IS.sc.remove(IS.pl.g);IS.isc.add(IS.pl.g);IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    toast('시청이에요! 창구 직원에게 E를 눌러 섬 꾸미기를 부탁해요.');},450);
}
function exitHall(then){
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inHall=false;CURVE_U.value=CURVE;
    const o=IS.objs.find(o=>o.kind==='cityhall');const ry=Math.atan2(-HALL_POS.x,-HALL_POS.z);IS.pl.g.position.set(o.x+Math.sin(ry)*.8,LAND,o.z+Math.cos(ry)*.8);IS.pl.g.rotation.y=ry;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;rebuildKeep();}if(then)setTimeout(then,60);},450);
}
function hallGo(fn){closeModal();if(IS.inHall)exitHall(fn);else fn();}

/* ---------- 5. 곤충 · 동물 정보 카드 ---------- */
const bugCm=b=>Math.round(b.size*22*rand(.82,1.25)*10)/10;
function infoCard(o){
  const T3=window.THREE&&IS.M;const img=T3?thumb(o.key,o.build,{rot:o.rot||[-.35,.7,0]}):'';
  openModal(`<div class="icard">${img?`<img class="ithumb" src="${img}" alt="">`:''}<div>
    <h2>${o.title}</h2><div class="cu-size"><div class="cu-sw"><b>${o.size}</b></div><span>${o.range}</span></div>
    <div class="facts">${o.facts.map(([k,v])=>`<div><span>${k}</span><b style="font-size:14px">${v}</b></div>`).join('')}</div>
    <p>${o.desc}</p>${o.extra||''}<div class="btns"><button class="btn primary" id="mClose">좋아요!</button></div></div></div>`,'icardm');
  $('#mClose').onclick=closeModal;
}
function showBugCard(bug,cm,first,record,prev){
  const when=[bug.seasons?bug.seasons.map(k=>SEASONS.find(s=>s.k===k).n).join('·'):'사계절',bug.time==='night'?'밤에만':bug.time==='day'?'낮에만':'하루 종일'].join(' · ');
  const where=bug.islands?bug.islands.map(i=>ISLANDS[i]?ISLANDS[i].name:i).join(', '):{meadow:'풀밭',forest:'숲',water:'물가',any:'어디서나'}[bug.zone]||'섬 곳곳';
  infoCard({key:'bugc'+bug.id,build:()=>makeBugMesh(bug),rot:bug.kind==='spider'?[-.4,.7,0]:[-.9,.5,0],title:`${bug.name}를 잡았다!`,size:`${cm} cm`,
    range:`이 곤충은 보통 ${Math.round(bug.size*18)}~${Math.round(bug.size*27)} cm 정도예요`,
    facts:[['가격',`${fmt(bug.price)} G`],['나오는 때',when],['사는 곳',where]],desc:bug.desc,
    extra:first?'<span class="new">처음 잡았어요! 곤충 도감에 등록했어요.</span>':record?`<span class="new">최대 크기 기록 경신! (이전 ${prev} cm)</span>`:`<span class="hint">지금까지 ${S.bugdex[bug.id]}마리 잡음 · 최대 ${S.bugbest[bug.id]} cm</span>`});
}
function recordBug(bug){S.bugbest=S.bugbest||{};const cm=bugCm(bug),prev=S.bugbest[bug.id];const first=(S.bugdex[bug.id]||0)<=1;const record=!!prev&&cm>prev;S.bugbest[bug.id]=Math.max(prev||0,cm);showBugCard(bug,cm,first,record,prev);return cm;}
function showAnimalCard(a){
  const d=a.def,cm=Math.round(d.size*100*rand(.85,1.2));
  infoCard({key:'anic'+a.id,build:()=>makeAnimal(a.id),rot:[-.25,.7,0],title:`${josa(d.name,'을','를')} 길들였다!`,size:`${cm} cm`,range:`몸길이 · 친해진 뒤로 따라다녀요`,
    facts:[['좋아하는 것',ITEMS[d.likes]?ITEMS[d.likes].n:d.likes],['길들이기',`먹이 ${d.need}번`],['사는 곳',Object.values(ISLANDS).filter(i=>i.animals.includes(a.id)).map(i=>i.name).join(', ')]],
    desc:d.desc,extra:`<span class="hint">${CUR.home?'동물 우리 앞에서 E를 눌러 우리에 넣어 줘요.':'우리 섬으로 데려가 동물 우리에 넣어 줘요.'}</span>`});
}
