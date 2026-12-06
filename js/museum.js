'use strict';
/* ================= 아쿠아리움 (강 물고기관 · 바다 물고기관 · 곤충관 · 동물관) ================= */
// 로비의 관장에게 잡은 생물을 기증하면 전시관에 하나씩 놓여요. 한 수조 · 우리에는 한 종류만,
// 다 자라도 30cm가 안 되는 작은 물고기는 관마다 "작은 물고기 수조" 하나에 같이 살아요.
const AQUA_DEF={x:30,z:4};
const MU_HALLS=[{k:'river',n:'강 물고기관',c:0x4ab0c8},{k:'sea',n:'바다 물고기관',c:0x2a6ab0},{k:'bug',n:'곤충관',c:0x5fae4a},{k:'ani',n:'동물관',c:0xc8904a}];
const FRESH=['river','bloom'];
const isSmall=sp=>sp.max<=30;
function museum(){S.museum=S.museum||{fish:{},bug:{},ani:{}};return S.museum;}
function aquaPos(){const L=S.layout&&S.layout.home;return(L&&L.bld.aqua)||AQUA_DEF;}
function hallFish(k){const m=museum();return FISH.filter(f=>m.fish[f.id]&&(k==='river'?FRESH.includes(f.loc):!FRESH.includes(f.loc)));}
/* ---------- 바깥 건물 ---------- */
function addAquaBuilding(M){
  if(!CUR.home)return;const P=aquaPos(),g=wadd(new THREE.Group());
  const base=new THREE.Mesh(new THREE.BoxGeometry(8,.3,5.6),lam(0xc8d4dc));base.position.y=.15;g.add(base);
  const body=new THREE.Mesh(new THREE.BoxGeometry(7.4,2.8,5),lam(0xeaf4f8));body.position.y=1.7;g.add(body);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(7.5,.5,5.1),lam(0x3a8ac8));stripe.position.y=2.75;g.add(stripe);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(2.3,24,14,0,Math.PI*2,0,Math.PI/2),curveMat(new THREE.MeshPhongMaterial({color:0x9fdcf2,transparent:true,opacity:.75,shininess:120,specular:0xffffff})));dome.position.y=3.1;dome.scale.y=.8;g.add(dome);
  // 지붕 위 큰 물고기 장식
  const fish=new THREE.Group();const fb=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),lam(0xf28a3a));fb.scale.set(1.6,.9,.45);fish.add(fb);
  const ft=new THREE.Mesh(new THREE.ConeGeometry(.45,.7,3),lam(0xf28a3a));ft.rotation.z=Math.PI/2;ft.position.x=-1.05;ft.scale.z=.3;fish.add(ft);
  const fe=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),lam(0x1a1a1a));fe.position.set(.5,.12,.2);fish.add(fe);fish.position.set(0,5,0);g.add(fish);IS.aquaFish=fish;
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.9,.08),glowMat(0xbfe4f0,0xffe0a0));door.position.set(0,1.25,2.52);g.add(door);
  for(const sx of[-2.6,2.6]){const w=new THREE.Mesh(new THREE.BoxGeometry(1.6,1,.08),glowMat(0x6ab8e8,0xffd88a));w.position.set(sx,1.6,2.52);g.add(w);
    const wv=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),lam(0xf6c445));wv.position.set(sx+.3,1.6,2.58);g.add(wv);}
  const sign=makeSign('아쿠아리움',2.6,.55,'#eaf6fc','#2a6ab0');sign.position.set(0,2.75,2.6);g.add(sign);
  shadowAll(g,true);g.position.set(P.x,LAND,P.z);const ry=Math.atan2(-P.x,-P.z);g.rotation.y=ry;IS.aquaRy=ry;
  IS.objs.push({kind:'deco',x:P.x,z:P.z,col:3.6,alive:true});
  IS.objs.push({kind:'aquadoor',x:P.x+Math.sin(ry)*3.6,z:P.z+Math.cos(ry)*3.6,y:LAND,alive:true});
}
/* ---------- 안 ---------- */
function muBase(N,wallC,floorC){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x0e1e30);const cam=new THREE.PerspectiveCamera(42,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xdff2ff,0x2a3a4a,.7));const dl=new THREE.DirectionalLight(0xfff6e8,.5);dl.position.set(4,14,8);sc.add(dl);
  const half=N*TILE/2,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);sc.add(k);return k;};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)add(new THREE.BoxGeometry(TILE,.04,TILE),L((i+j)%2?floorC[0]:floorC[1]),-half+TILE*(i+.5),0,-half+TILE*(j+.5));
  const wm=L(wallC);const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.4,.2),wm,x,1.7,z);m.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(.01,.01,.01),L(0x000000),0,-5,0);IS.iwin=win;
  add(new THREE.BoxGeometry(1.6,.03,.8),L(0x2a6ab0),0,.03,half-.45);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[],isolids:[],muAnim:[]});sizeIsland();
  return{sc,half,L,add};
}
function muSlots(half){const out=[];for(let z=-half+1.8;z<half-3;z+=3.1)for(let x=-half+1.7;x<half-1.2;x+=2.9){if(Math.abs(x)<1.6)continue;out.push({x,z});}return out;}
function muNeedN(n){for(const N of[9,11,13,15,17,19,21]){if(muSlots(N*TILE/2).length>=n)return N;}return 21;}
function makeTank(sc,x,z,w,col){
  const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);
  const base=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.7,1.3),new THREE.MeshLambertMaterial({color:0x5a4a3a}));base.position.y=.35;g.add(base);
  const water=new THREE.Mesh(new THREE.BoxGeometry(w,1.3,1.1),new THREE.MeshPhongMaterial({color:col,transparent:true,opacity:.42,shininess:100,depthWrite:false}));water.position.y=1.38;g.add(water);
  const sand=new THREE.Mesh(new THREE.BoxGeometry(w,.12,1.1),new THREE.MeshLambertMaterial({color:0xe8d8b0}));sand.position.y=.77;g.add(sand);
  for(let k=0;k<3;k++){const wd=new THREE.Mesh(new THREE.ConeGeometry(.06,.5+k*.15,5),new THREE.MeshLambertMaterial({color:0x4aa86a}));wd.position.set(-w/2+.3+k*.25,1.05,-.3);g.add(wd);}
  const rim=new THREE.Mesh(new THREE.BoxGeometry(w+.1,.08,1.2),new THREE.MeshLambertMaterial({color:0x2a2a32}));rim.position.y=2.06;g.add(rim);
  return g;
}
function addFishTo(tank,sp,cm,w,n){
  const f=buildFishSimple(sp,cm);const box=new THREE.Box3().setFromObject(f).getSize(new THREE.Vector3());const s=Math.min((w*.75)/Math.max(box.x,box.z,.01),.9/Math.max(box.y,.01),1.6);
  f.scale.setScalar(s*(n>1?.65:1));const holder=new THREE.Group();holder.add(f);holder.position.set(0,1.35,0);tank.add(holder);
  IS.muAnim.push({o:holder,f,ph:Math.random()*7,w:w*.32,k:'fish'});return holder;
}
function buildMuRoom(r){
  const m=museum();
  if(r===-1){// 로비
    const{sc,half,L,add}=muBase(9,0xdff0f8,[0xc8e0ea,0xb8d4e0]);
    add(new THREE.BoxGeometry(3.2,1.05,.8),L(0x3a6a9a),0,.52,-half+3.4);add(new THREE.BoxGeometry(3.4,.08,1),L(0xf6f2ea),0,1.08,-half+3.4);
    const cur=makePlayer(IS.M,{npc:true,style:'long',shirt:0x2a6ab0,hair:0xd8d0c0,pants:0x3a3a4a});cur.g.position.set(0,0,-half+2.5);sc.add(cur.g);
    IS.isolids.push({x:0,z:-half+3.4,hw:1.75,hd:.55});
    IS.iobjs.push({kind:'mudesk',x:0,z:-half+4.3,alive:true},{kind:'muexit',x:0,z:half-.4,alive:true},{kind:'mutank',x:half-1.2,z:half-2.2,alive:true});
    const tk=makeTank(sc,half-1.2,half-2.2,1.4,0x4ab0c8);tk.rotation.y=-Math.PI/2;IS.isolids.push({x:half-1.2,z:half-2.2,hw:.7,hd:.8});
    const ts=makeSign('옛 수조',1.1,.3,'#eaf6fc','#2a6ab0');ts.position.set(half-1.2,2.4,half-2.2);ts.rotation.y=-Math.PI/2;sc.add(ts);
    // 문: 뒤쪽 벽 왼쪽 · 오른쪽 = 강 · 바다, 왼쪽 벽 = 곤충, 오른쪽 벽 = 동물
    const spots=[{x:-half+1.8,z:-half,ry:0},{x:half-1.8,z:-half,ry:0},{x:-half,z:-1,ry:Math.PI/2},{x:half,z:-1,ry:-Math.PI/2}];
    MU_HALLS.forEach((h,i)=>{const p=spots[i],nx=Math.sin(p.ry),nz=Math.cos(p.ry);
      const d=add(new THREE.BoxGeometry(1.4,2.3,.1),L(h.c),p.x+nx*.12,1.15,p.z+nz*.12);d.rotation.y=p.ry;
      const sg=makeSign(h.n,1.9,.42,'#ffffff','#'+new THREE.Color(h.c).getHexString());sg.position.set(p.x+nx*.2,2.65,p.z+nz*.2);sg.rotation.y=p.ry;sc.add(sg);
      IS.iobjs.push({kind:'muhall',to:i,x:p.x+nx*.9,z:p.z+nz*.9,alive:true});});
    return;
  }
  const H=MU_HALLS[r];IS.iobjs=[];
  if(H.k==='river'||H.k==='sea'){
    const list=hallFish(H.k),small=list.filter(isSmall),big=list.filter(f=>!isSmall(f));const N=muNeedN(big.length+(small.length?1:0));
    const{sc,half}=muBase(N,H.k==='river'?0xcfe8e0:0xc8dcef,H.k==='river'?[0xd8e8d0,0xc8dcc0]:[0xc8d8e8,0xb8cce0]);const slots=muSlots(half);let si=0;
    IS.iobjs.push({kind:'muexit',x:0,z:half-.4,alive:true});
    const put=(fishes,name)=>{const s=slots[si++];if(!s)return;const w=2.2,tk=makeTank(sc,s.x,s.z,w,H.k==='river'?0x5ac8b0:0x3a8ad8);IS.isolids.push({x:s.x,z:s.z,hw:w/2+.1,hd:.65});
      fishes.forEach((f,i)=>{const h=addFishTo(tk,f,m.fish[f.id],w,fishes.length);h.position.x=fishes.length>1?((i%4)-1.5)*.45:0;h.position.y=1.0+(Math.floor(i/4)%3)*.35+(fishes.length>1?0:.3);});
      const sg=makeSign(name,1.6,.32,'#ffffff','#1f4a6a');sg.position.set(s.x,2.35,s.z+.62);sc.add(sg);IS.iobjs.push({kind:'exhibit',fish:fishes.map(f=>f.id),x:s.x,z:s.z+1.1,alive:true});};
    if(small.length)put(small,`작은 물고기 ${small.length}종`);for(const f of big)put([f],f.name);
    if(!list.length)toast('아직 기증한 물고기가 없어요. 로비의 관장님께 기증해 봐요!');return;
  }
  if(H.k==='bug'){
    const list=BUGS.filter(b=>m.bug[b.id]);const N=muNeedN(list.length);const{sc,half}=muBase(N,0xe8f0d8,[0xd8e4c0,0xc8d8b0]);const slots=muSlots(half);
    IS.iobjs.push({kind:'muexit',x:0,z:half-.4,alive:true});
    list.forEach((b,i)=>{const s=slots[i];if(!s)return;const g=new THREE.Group();g.position.set(s.x,0,s.z);sc.add(g);
      const ped=new THREE.Mesh(new THREE.BoxGeometry(1.4,.9,1),new THREE.MeshLambertMaterial({color:0x6a5a3a}));ped.position.y=.45;g.add(ped);
      const glass=new THREE.Mesh(new THREE.BoxGeometry(1.3,1,.9),new THREE.MeshPhongMaterial({color:0xeaf6ff,transparent:true,opacity:.22,shininess:120,depthWrite:false}));glass.position.y=1.4;g.add(glass);
      const leaf=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshLambertMaterial({color:0x5fae4a}));leaf.position.set(-.35,1.05,-.2);leaf.scale.y=.6;g.add(leaf);
      const bm=makeBugMesh(b);bm.scale.multiplyScalar(.9);const hold=new THREE.Group();hold.add(bm);hold.position.set(0,1.35,0);g.add(hold);IS.muAnim.push({o:hold,f:bm,ph:i,k:'bug'});
      const sg=makeSign(b.name,1.3,.3,'#ffffff','#2a5a2a');sg.position.set(s.x,2.15,s.z+.5);sc.add(sg);IS.isolids.push({x:s.x,z:s.z,hw:.75,hd:.55});
      IS.iobjs.push({kind:'exhibit',bug:b.id,x:s.x,z:s.z+1,alive:true});});
    if(!list.length)toast('아직 기증한 곤충이 없어요.');return;
  }
  // 동물관
  const list=Object.keys(ANIMALS).filter(id=>m.ani[id]);const N=muNeedN(list.length);const{sc,half}=muBase(N,0xf4ead8,[0xd8c8a0,0xc8b890]);const slots=muSlots(half);
  IS.iobjs.push({kind:'muexit',x:0,z:half-.4,alive:true});
  list.forEach((id,i)=>{const s=slots[i];if(!s)return;const g=new THREE.Group();g.position.set(s.x,0,s.z);sc.add(g);
    const grass=new THREE.Mesh(new THREE.BoxGeometry(2.4,.06,2.2),new THREE.MeshLambertMaterial({color:0x7ac45a}));grass.position.y=.03;g.add(grass);
    for(const [x1,z1,x2,z2] of[[-1.2,-1.1,1.2,-1.1],[-1.2,-1.1,-1.2,1.1],[1.2,-1.1,1.2,1.1],[-1.2,1.1,1.2,1.1]]){const len=Math.hypot(x2-x1,z2-z1);const r=new THREE.Mesh(new THREE.BoxGeometry(.06,.08,len),new THREE.MeshLambertMaterial({color:0x8a5a32}));r.position.set((x1+x2)/2,.55,(z1+z2)/2);r.rotation.y=Math.atan2(x2-x1,z2-z1);g.add(r);
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,6),new THREE.MeshLambertMaterial({color:0x6a4a2a}));p.position.set(x1,.35,z1);g.add(p);}
    const a=makeAnimal(id);a.scale.multiplyScalar(.8);a.position.y=.06;a.rotation.y=Math.PI*.15;g.add(a);IS.muAnim.push({o:a,ph:i,k:'ani'});
    const sg=makeSign(ANIMALS[id].name,1.2,.32,'#ffffff','#6a4a1a');sg.position.set(s.x,1.4,s.z+1.15);sc.add(sg);IS.isolids.push({x:s.x,z:s.z,hw:1.25,hd:1.15});
    IS.iobjs.push({kind:'exhibit',ani:id,x:s.x,z:s.z+1.6,alive:true});});
  if(!list.length)toast('아직 기증한 동물이 없어요. 길들인 동물을 데려와 관장님께 기증해요.');
}
function enterMuseum(r){
  fade(()=>{if(IS.mode==='interior')IS.isc.remove(IS.pl.g);else IS.sc.remove(IS.pl.g);
    IS.inShop=true;IS.inMuseum=true;IS.muRoom=r;buildMuRoom(r);IS.mode='interior';CURVE_U.value=0;IS.isc.add(IS.pl.g);
    IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    if(r===-1)toast('아쿠아리움이에요! 관장님께 잡은 생물을 기증하면 전시관에 놓여요.');else toast(`${MU_HALLS[r].n}이에요.`);},400);
}
function exitMuseum(){
  if(IS.muRoom>=0){enterMuseum(-1);return;}
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inMuseum=false;CURVE_U.value=CURVE;
    const o=IS.objs.find(o=>o.kind==='aquadoor'),ry=IS.aquaRy;IS.pl.g.position.set(o.x+Math.sin(ry)*.6,LAND,o.z+Math.cos(ry)*.6);IS.pl.g.rotation.y=ry;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;rebuildKeep();}},400);
}
function updMuseum(dt){
  if(!IS.inMuseum)return;const t=IS.t;
  for(const a of IS.muAnim||[]){if(a.k==='fish'){a.o.position.x+=0;a.f.position.x=Math.sin(t*.7+a.ph)*a.w;a.f.rotation.y=Math.cos(t*.7+a.ph)>0?0:Math.PI;a.f.position.y=Math.sin(t*1.3+a.ph)*.08;}
    else if(a.k==='bug'){a.o.position.y=1.35+Math.sin(t*2+a.ph)*.12;a.o.rotation.y=t*.6+a.ph;for(const w of a.f.userData.wings||[])w.rotation.z=w.userData.sd*Math.sin(t*12+a.ph)*.7;}
    else{a.o.rotation.y=Math.PI*.15+Math.sin(t*.5+a.ph)*.5;}}
  if(IS.aquaFish)IS.aquaFish.rotation.y=t*.4;
}
// 박물관 안에서는 카메라가 캐릭터를 따라가요 (넓은 전시관)
function museumCam(dt){const P=IS.pl.g.position;IS.icam.position.lerp(new THREE.Vector3(P.x*.75,8.5,P.z+8.5),Math.min(1,dt*4));IS.icam.lookAt(P.x*.75,.6,P.z-1);}
/* ---------- 기증 ---------- */
function openDonate(){
  const m=museum(),items=S.pocket.map((s,i)=>[s,i]).filter(([s])=>s&&(s.k==='fish'&&!m.fish[s.d.sp]||s.k==='bug'&&!m.bug[s.d.id]));
  const f=IS.follower&&IS.follower.state==='tamed'&&!m.ani[IS.follower.id]?IS.follower:null;
  const cnt=Object.keys(m.fish).length+Object.keys(m.bug).length+Object.keys(m.ani).length;
  openModal(`<h2>🐟 관장님</h2><p>지금까지 <b>${cnt}종</b>을 기증받았어요. 물고기 ${Object.keys(m.fish).length}/${FISH.length} · 곤충 ${Object.keys(m.bug).length}/${BUGS.length} · 동물 ${Object.keys(m.ani).length}/${Object.keys(ANIMALS).length}</p>
    ${items.length||f?'<p class="hint">아직 전시관에 없는 생물이에요. 기증하면 전시관에 놓이고 골드를 조금 드려요.</p>':'<p class="hint">주머니에 새로 기증할 물고기나 곤충이 없어요. 길들인 동물을 데리고 와도 돼요.</p>'}
    <div class="sell">${items.map(([s,i])=>`<div class="fcard"><div class="nm"><span>${itemName(s)}</span><span class="meta">${s.k==='fish'?`${s.d.cm} cm`:s.d.cm?`${s.d.cm} cm`:''}</span></div><button class="btn primary" data-i="${i}">기증하기</button></div>`).join('')}
    ${f?`<div class="fcard"><div class="nm"><span>${f.def.name} (데려온 동물)</span></div><button class="btn primary" id="dAni">기증하기</button></div>`:''}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`,'shopm');
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,s=S.pocket[i];if(!s)return;
    if(s.k==='fish'){m.fish[s.d.sp]=s.d.cm;}else{m.bug[s.d.id]=s.d.cm||1;}S.pocket[i]=null;const g=s.k==='fish'?60:40;S.gold+=g;sfx('win');toast(`기증해 줘서 고마워요! +${g} G`);save();updHud();renderPocket();openDonate();});
  if(f)$('#dAni').onclick=()=>{m.ani[f.id]=true;removeAnimal(f);IS.follower=null;S.gold+=100;sfx('win');toast(`${f.def.name}를 동물관에 맡겼어요! +100 G`);save();updHud();openDonate();};
}
function showExhibit(o){
  const m=museum();
  if(o.fish){const fs=o.fish.map(id=>FISHBY[id]);openModal(`<h2>${fs.length>1?'작은 물고기 수조':fs[0].name}</h2>${fs.map(f=>`<p><b>${f.name}</b> · ${m.fish[f.id]} cm · ${f.desc}</p>`).join('')}<div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else if(o.bug){const b=BUGBY[o.bug];openModal(`<h2>${b.name}</h2><p>${m.bug[b.id]>1?`${m.bug[b.id]} cm · `:''}${b.desc}</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else{const a=ANIMALS[o.ani];openModal(`<h2>${a.name}</h2><p>${a.desc}</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  $('#mClose').onclick=closeModal;
}
