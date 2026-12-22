'use strict';
/* ================= 아쿠아리움 (강 물고기관 · 바다 물고기관 · 곤충관 · 동물관) ================= */
// 로비의 관장에게 잡은 생물을 기증하면 전시관에 하나씩 놓여요. 한 수조 · 우리에는 한 종류만,
// 다 자라도 30cm가 안 되는 작은 물고기는 관마다 "작은 물고기 수조" 하나에 같이 살아요.
const AQUA_DEF={x:30,z:4};
const MU_HALLS=[{k:'river',n:'강 물고기관',c:0x4ab0c8},{k:'sea',n:'바다 물고기관',c:0x2a6ab0},{k:'bug',n:'곤충관',c:0x5fae4a},{k:'ani',n:'동물관',c:0xc8904a},{k:'mon',n:'괴물 물고기관',c:0x6a2a8a},{k:'seafood',n:'해산물관',c:0x2a9a8a},{k:'land',n:'섬 괴물관',c:0x8a5a2a}];
// 관람 순서: 로비 → 바다 → 강 → 해산물 → 괴물 물고기 → 섬 괴물 → 곤충 → 동물 → 로비
const MU_ORDER=[1,0,5,4,6,2,3];
const muNextOf=r=>{const i=MU_ORDER.indexOf(r);return i<0||i>=MU_ORDER.length-1?-1:MU_ORDER[i+1];},muPrevOf=r=>{const i=MU_ORDER.indexOf(r);return i<=0?-1:MU_ORDER[i-1];};
const FRESH=['river','bloom'];
const isSmall=sp=>sp.max<=30;
function museum(){S.museum=S.museum||{fish:{},bug:{},ani:{}};S.museum.mon=S.museum.mon||{};S.museum.sea=S.museum.sea||{};S.museum.lmon=S.museum.lmon||{};return S.museum;}
const MU_MON_MAX=2;// 같은 괴물은 한 수조에 2마리까지
const muMonN=id=>+museum().mon[id]||0,muHasMon=id=>muMonN(id)>=MU_MON_MAX;
const isRiverMon=m=>m.loc==='river'||m.loc==='bloom';
function aquaPos(){const L=S.layout&&S.layout.home;return(L&&L.bld.aqua)||AQUA_DEF;}
function hallFish(k){const m=museum();return FISH.filter(f=>m.fish[f.id]&&(k==='river'?isFreshF(f):!isFreshF(f)));}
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
  IS.objs.push({kind:'deco',x:P.x,z:P.z,col:2.7,box:{hw:4,hd:2.8,ry},alive:true});// 네모난 건물 모양 그대로 막아요
  IS.objs.push({kind:'aquadoor',x:P.x+Math.sin(ry)*3.6,z:P.z+Math.cos(ry)*3.6,y:LAND,alive:true});
}
/* ---------- 안 ---------- */
function muBase(N,wallC,floorC){
  muFreeHQ();if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x0e1e30);const cam=new THREE.PerspectiveCamera(42,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xdff2ff,0x2a3a4a,.7));const dl=new THREE.DirectionalLight(0xfff6e8,.5);dl.position.set(4,14,8);sc.add(dl);
  const half=N*TILE/2,L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);sc.add(k);return k;};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)add(new THREE.BoxGeometry(TILE,.04,TILE),L((i+j)%2?floorC[0]:floorC[1]),-half+TILE*(i+.5),0,-half+TILE*(j+.5));
  const wm=L(wallC);const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,3.4,.2),wm,x,1.7,z);m.rotation.y=ry;};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=add(new THREE.BoxGeometry(.01,.01,.01),L(0x000000),0,-5,0);IS.iwin=win;
  add(new THREE.BoxGeometry(1.6,.03,.8),L(0x2a6ab0),0,.03,half-.45);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,ihx:half,iN:N,iobjs:[],isolids:[],muAnim:[]});IS.muCaustic=null;IS.muStreak=null;sizeIsland();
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
    muWallTank(sc,0,-half,6.6,3.1,1.0,muPickFish(FISH.filter(f=>!isFreshF(f)&&!BIGF(f)),7),null,0x2a8ac0);// 뒤쪽 벽 대형 수조
    IS.iobjs.push({kind:'mudesk',x:0,z:-half+4.3,alive:true},{kind:'muexit',x:0,z:half-.4,alive:true},{kind:'mutank',x:half-1.7,z:half-2.1,alive:true});
    const tk=makeTank(sc,half-1.7,half-.85,1.4,0x4ab0c8);tk.rotation.y=Math.PI;IS.isolids.push({x:half-1.7,z:half-.85,hw:.8,hd:.7});
    // 로비 가운데 둥근 환영 수조: 기증한 바다 물고기 몇 마리가 빙글빙글
    {const c=new THREE.Group();c.position.set(0,0,.9);sc.add(c);
      add(new THREE.CylinderGeometry(1.05,1.15,.6,28),L(0x3a5a7a),0,.3,.9);
      const wt=add(new THREE.CylinderGeometry(.95,.95,1.6,28,1,true),new THREE.MeshPhongMaterial({color:0x4aa8d0,emissive:0x0e3a50,transparent:true,opacity:.4,shininess:120,side:THREE.DoubleSide,depthWrite:false}),0,1.4,.9);wt.renderOrder=2;
      add(new THREE.CylinderGeometry(1.02,1.02,.1,28),L(0x2a2e36),0,2.22,.9);add(new THREE.CylinderGeometry(.9,.9,.1,24),L(0xe8d8b0),0,.65,.9);
      for(let i=0;i<5;i++){const h=.3+Math.random()*.4;add(new THREE.ConeGeometry(.07,h,5),L([0xf08a8a,0xf0a050,0xb08ad0][i%3]),Math.cos(i*1.3)*.55,.7+h/2,.9+Math.sin(i*1.3)*.55);}
      const fs=FISH.filter(f=>m.fish[f.id]&&!isFreshF(f)).slice(-5);
      fs.forEach(f=>muSwimmer(c,muMakeFish(f,m.fish[f.id],.55,.32),{r:.88,y0:.72,y1:2.12}));
      IS.isolids.push({x:0,z:.9,hw:1.1,hd:1.1});}
    const ts=makeSign('옛 수조',1.1,.3,'#eaf6fc','#2a6ab0');ts.position.set(half-1.7,2.4,half-.85);ts.rotation.y=Math.PI;sc.add(ts);
    // 관람 입구는 하나: 오른쪽 벽 문으로 들어가 관을 차례로 돌고, 마지막 관에서 로비로 돌아와요
    {const p={x:half,z:-1,ry:-Math.PI/2},h=MU_HALLS[MU_ORDER[0]];
      const fr=add(new THREE.BoxGeometry(.3,2.9,2.3),L(0x2a4a6a),p.x-.05,1.45,p.z);const d=add(new THREE.BoxGeometry(.12,2.4,1.6),L(h.c,{emissive:new THREE.Color(h.c).multiplyScalar(.25)}),p.x-.15,1.2,p.z);
      const sg=makeSign('관람 시작 → '+h.n,2.6,.46,'#ffffff','#2a6ab0');sg.position.set(p.x-.25,2.75,p.z);sg.rotation.y=p.ry;sc.add(sg);
      for(let i=0;i<5;i++){const ar=add(new THREE.ConeGeometry(.16,.34,3),L(0x4ab0e0,{emissive:0x1a5070}),half-1.2-i*1.1,.03,p.z);ar.rotation.set(-Math.PI/2,0,-Math.PI/2);ar.scale.y=.6;IS.muAnim.push({k:'twinkle',o:ar,ph:-i*.9});}
      IS.iobjs.push({kind:'muhall',to:MU_ORDER[0],x:p.x-.9,z:p.z,alive:true});}
    {const mp=makeSign('관람 순서 · '+MU_ORDER.map(i=>MU_HALLS[i].n.replace('관','')).join(' → '),5.4,.5,'#ffffff','#2a4a6a');mp.position.set(-half+.12,2.6,-1);mp.rotation.y=Math.PI/2;sc.add(mp);}
    return;
  }
  const H=MU_HALLS[r];IS.iobjs=[];
  if(H.k==='river'||H.k==='sea'){buildFishHall(H);return;}
  if(H.k==='bug'){buildBugHall();return;}
  if(H.k==='mon'){buildMonHall();return;}
  if(H.k==='seafood'){buildSeaHall();return;}
  if(H.k==='land'){buildLandHall();return;}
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
/* ---------- 서식지별 전시관 (강 · 바다 · 곤충 온실) ---------- */
// 실제 수족관과 생물 수집 게임 박물관에서 흔히 쓰는 방식: 서식지마다 꾸민 수조를 줄지어 놓고,
// 안쪽 끝에는 큰 볼거리(폭포 · 바다 전망창 · 큰 나무)를 둬요. 조명은 어둡게, 바닥엔 물빛이 일렁여요.
const MU_ZONE={
  river:{n:'강',water:0x58b0a0,sand:0xc2b48c,base:0x6a5a44,sign:'#2f6a5a',deco:'reed'},
  bloom:{n:'꽃 연못',water:0x6aae86,sand:0xb0a27c,base:0x6a5a44,sign:'#3f7a4a',deco:'lily'},
  tropical:{n:'열대 바다',water:0x3fb4c4,sand:0xf2ead2,base:0x5a6a7a,sign:'#1f7a8a',deco:'coral'},
  dock:{n:'부두 앞바다',water:0x4a96b0,sand:0xd8c8a0,base:0x5a6a7a,sign:'#2a5a7a',deco:'kelp'},
  sea:{n:'먼바다',water:0x3a7eb4,sand:0xcfc09a,base:0x4a5a6a,sign:'#1f4a7a',deco:'kelp'},
  ice:{n:'얼음 바다',water:0x8cc0d8,sand:0xe8f0f4,base:0x6a7a8a,sign:'#4a7a9a',deco:'ice'},
  volcano:{n:'화산 바다',water:0x5a6e86,sand:0x4a3e3c,base:0x3a3434,sign:'#7a3a2a',deco:'lava'},
  deep:{n:'깊은 바다',water:0x18345e,sand:0x34405a,base:0x2a303c,sign:'#1a2a4a',deco:'glow'}};
const ZONE_ORDER={river:['river','bloom','ice','volcano'],sea:['tropical','dock','sea','bloom','ice','volcano','deep']};
const BIGF=sp=>sp.max>=150;
let MU_CAU=null,MU_STREAK=null;
function causticTex(){if(MU_CAU)return MU_CAU;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),T=Math.PI*2;
  // 물결에 굴절된 빛 그물 무늬 (이어 붙여도 티가 안 나요)
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const px=i/N*T*2-250,py=j/N*T*2-250;let ax=px,ay=py,v=1;
    for(let n=0;n<5;n++){const t=2.4*(1-3.5/(n+1)),nx=px+Math.cos(t-ax)+Math.sin(t+ay);ay=py+Math.sin(t-ay)+Math.cos(t+ax);ax=nx;v+=1/Math.hypot(px/(Math.sin(ax+t)/.005),py/(Math.cos(ay+t)/.005));}
    v=1.17-Math.pow(v/5,1.4);const q=Math.min(255,Math.pow(Math.abs(v),8)*255),k=(j*N+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=q;im.data[k+3]=255;}
  x.putImageData(im,0,0);MU_CAU=new THREE.CanvasTexture(c);MU_CAU.wrapS=MU_CAU.wrapT=THREE.RepeatWrapping;return MU_CAU;}
function streakTex(){if(MU_STREAK)return MU_STREAK;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#bfe8f0';x.fillRect(0,0,64,128);
  const r=mulberry(3);for(let i=0;i<26;i++){x.fillStyle=`rgba(255,255,255,${.3+r()*.5})`;const px=r()*64,py=r()*128,h=20+r()*50;x.fillRect(px,py,1.5+r()*2,h);x.fillRect(px,py-128,1.5,h);}
  MU_STREAK=new THREE.CanvasTexture(c);MU_STREAK.wrapS=MU_STREAK.wrapT=THREE.RepeatWrapping;return MU_STREAK;}
function muHall(hx,hz,o){
  muFreeHQ();if(IS.isc)IS.isc.traverse(k=>{if(k.geometry)k.geometry.dispose();});
  const sc=new THREE.Scene();sc.background=new THREE.Color(o.bg);sc.fog=new THREE.Fog(o.bg,20,52);
  const cam=new THREE.PerspectiveCamera(42,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(o.sky,o.ground,o.hemi));const dl=new THREE.DirectionalLight(0xfff2e0,o.dir);dl.position.set(3,14,10);sc.add(dl);
  const L=(c,p)=>new THREE.MeshLambertMaterial(Object.assign({color:c},p||{}));const add=(geo,m,x,y,z)=>{const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);sc.add(k);return k;};
  const fl=add(new THREE.PlaneGeometry(hx*2,hz*2),L(o.floor),0,0,0);fl.rotation.x=-Math.PI/2;
  if(o.path){const p=add(new THREE.PlaneGeometry(2.4,hz*2),L(o.path),0,.01,0);p.rotation.x=-Math.PI/2;}
  IS.muCaustic=null;if(o.caustic){const t=causticTex();t.repeat.set(hx/3.2,hz/3.2);const c=add(new THREE.PlaneGeometry(hx*2,hz*2),new THREE.MeshBasicMaterial({map:t,color:o.caustic,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false}),0,.02,0);c.rotation.x=-Math.PI/2;IS.muCaustic=t;}
  const wm=L(o.wall);const wall=(w,x,z,ry)=>{const m=add(new THREE.BoxGeometry(w,4,.3),wm,x,2,z);m.rotation.y=ry;};
  wall(hx*2+.6,0,-hz-.15,0);wall(hz*2,-hx-.15,0,Math.PI/2);wall(hz*2,hx+.15,0,Math.PI/2);
  add(new THREE.BoxGeometry(1.6,.03,.8),L(o.mat||0x2a6ab0),0,.03,hz-.45);
  IS.iwin=add(new THREE.BoxGeometry(.01,.01,.01),L(0),0,-5,0);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:hz,ihx:hx,iN:Math.round(hz*2/TILE),iobjs:[{kind:'muexit',x:0,z:hz-.4,alive:true}],isolids:[],muAnim:[]});sizeIsland();
  return{sc,L,add};
}
// 줄지어 놓기: 가운데는 통로, 양쪽에 두 칸씩. 큰 수조(wide)는 한쪽을 통째로 써요.
const MU_COLS=[2.95,6.3,9.65],MU_ROW=4.6,MU_TD=1.6,MU_HX=11.5;
function muLayout(items){let side=0,row=0,k=0;const next=()=>{k=0;side++;if(side>1){side=0;row++;}};
  for(const it of items){if(it.wide){if(k>0)next();it.row=row;it.x=side?5.55:-5.55;it.w=8;next();}else{it.row=row;it.x=(side?1:-1)*MU_COLS[k];it.w=2.9;k++;if(k>=3)next();}}
  return row+(side||k?1:0);}
function muHz(rows,backD){return Math.max(6.3,(backD+1.4+rows*MU_ROW+2.8)/2);}
const muMesh=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m;};
const muLm=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
function muDeco(g,zk,w){const Z=MU_ZONE[zk],r=mulberry(w*100+zk.length*7),A=IS.muAnim;
  const rock=(x,s,c)=>{const k=muMesh(new THREE.DodecahedronGeometry(.16*s,0),muLm(c||0x7a7a7a),x,.86+.08*s,-.25+r()*.4,g);k.rotation.set(r()*3,r()*3,0);return k;};
  for(let i=0;i<3;i++)rock(-w/2+.3+r()*(w-.6),1+r(),Z.deco==='lava'||Z.deco==='glow'?0x2a2a30:0x8a8a84);
  if(Z.deco==='reed'||Z.deco==='lily'){for(let i=0;i<6;i++){const h=.6+r()*.6,c=muMesh(new THREE.ConeGeometry(.035,h,4),muLm(0x5a9a4a),-w/2+.2+r()*(w-.4),.84+h/2,-.4+r()*.2,g);A.push({k:'sway',o:c,ph:r()*6});}
    if(Z.deco==='lily')for(let i=0;i<3;i++){const p=muMesh(new THREE.CylinderGeometry(.14,.14,.02,10),muLm(0x4a9a4a),-w/2+.4+r()*(w-.8),2.16,-.3+r()*.5,g);if(i===0)muMesh(new THREE.SphereGeometry(.06,8,6),muLm(0xf4a8c8),p.position.x,2.21,p.position.z,g);}}
  if(Z.deco==='kelp')for(let i=0;i<4;i++){const h=1+r()*.35,c=new THREE.Group();c.position.set(-w/2+.25+r()*(w-.5),.84,-.42+r()*.15);g.add(c);muMesh(new THREE.BoxGeometry(.1,h,.02),muLm(0x6a7a34),0,h/2,0,c);A.push({k:'sway',o:c,ph:r()*6});}
  if(Z.deco==='coral'){const cs=[0xf08a8a,0xf0a050,0xb08ad0,0xf4d06a];for(let i=0;i<6;i++){const c=cs[i%4],x=-w/2+.25+r()*(w-.5);
    if(i%2)muMesh(new THREE.SphereGeometry(.12+r()*.08,8,6),muLm(c),x,.92,-.3+r()*.3,g);else{const h=.3+r()*.4;muMesh(new THREE.ConeGeometry(.07,h,5),muLm(c),x,.84+h/2,-.35+r()*.2,g);}}}
  if(Z.deco==='ice')for(let i=0;i<4;i++){const s=.15+r()*.2,k=muMesh(new THREE.BoxGeometry(s,s*1.6,s),new THREE.MeshPhongMaterial({color:0xf2faff,shininess:120,transparent:true,opacity:.85}),-w/2+.3+r()*(w-.6),.84+s*.8,-.3+r()*.3,g);k.rotation.y=r()*3;}
  if(Z.deco==='lava')for(let i=0;i<4;i++)muMesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0xff7a3a}),-w/2+.3+r()*(w-.6),.86,-.3+r()*.4,g);
  if(Z.deco==='glow')for(let i=0;i<7;i++){const d=muMesh(new THREE.SphereGeometry(.025,6,4),new THREE.MeshBasicMaterial({color:0x8af0ff}),-w/2+.2+r()*(w-.4),1+r()*.9,-.4+r()*.8,g);A.push({k:'twinkle',o:d,ph:r()*6});}
}
function muTank(sc,it,zk){const Z=MU_ZONE[zk],w=it.w,g=new THREE.Group();g.position.set(it.x,0,it.z);sc.add(g);
  const wc=new THREE.Color(Z.water);
  muMesh(new THREE.BoxGeometry(w+.24,.7,MU_TD+.24),muLm(Z.base),0,.35,0,g);
  muMesh(new THREE.BoxGeometry(w,1.5,.04),new THREE.MeshBasicMaterial({color:wc.clone().multiplyScalar(.5)}),0,1.45,-MU_TD/2+.02,g);
  muMesh(new THREE.BoxGeometry(w,.14,MU_TD),muLm(Z.sand),0,.77,0,g);
  muDeco(g,zk,w);
  const water=muMesh(new THREE.BoxGeometry(w,1.5,MU_TD),new THREE.MeshPhongMaterial({color:wc,emissive:wc.clone().multiplyScalar(.3),transparent:true,opacity:.36,shininess:120,specular:0xffffff,depthWrite:false}),0,1.45,0,g);water.renderOrder=2;
  muMesh(new THREE.BoxGeometry(w+.16,.14,MU_TD+.16),muLm(0x2a2e36),0,2.27,0,g);
  muMesh(new THREE.BoxGeometry(w*.9,.03,.08),new THREE.MeshBasicMaterial({color:0xfff6dc}),0,2.19,.35,g);
  for(const sx of[-1,1])for(const sz of[-1,1])muMesh(new THREE.BoxGeometry(.06,1.5,.06),muLm(0x2a2e36),sx*w/2,1.45,sz*MU_TD/2,g);
  for(let i=0;i<3;i++){const b=muMesh(new THREE.SphereGeometry(.03,6,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),-w/2+.3+Math.random()*(w-.6),.9,-.2+Math.random()*.3,g);IS.muAnim.push({k:'bub',o:b,ph:Math.random()});}
  return g;}
function muAddFish(tank,f,cm,w,n,i){const many=n>1,maxL=many?clamp(w*.85/(Math.sqrt(n)+1.2),.26,.55):Math.min(w*.4,isSmall(f)?.75:1.35),maxH=many?.34:isSmall(f)?.42:.6;
  muSwimmer(tank,muMakeFish(f,cm,maxL,maxH),{hw:w/2-.04,hd:MU_TD/2-.05,y0:.9,y1:2.12});}
function buildFishHall(H){
  const m=museum(),list=hallFish(H.k),sea=H.k==='sea',items=[];
  for(const zk of ZONE_ORDER[H.k]){const fs=list.filter(f=>f.loc===zk);if(!fs.length)continue;const sm=fs.filter(isSmall);
    // 물고기마다 자기 수조가 하나씩 있어요 (작은 물고기도 따로따로)
    for(const f of sm)items.push({zk,fish:[f],name:f.name,small:true});
    for(const f of fs.filter(f=>!isSmall(f)&&!BIGF(f)))items.push({zk,fish:[f],name:f.name});
    for(const f of fs.filter(BIGF))items.push({zk,fish:[f],name:f.name,wide:true});}
  const backD=sea?1.6:3.4,rows=muLayout(items),hz=muHz(rows,backD),hx=MU_HX;
  const{sc,L,add}=muHall(hx,hz,sea?{bg:0x0a1a30,sky:0x8ab8e0,ground:0x0a1a2a,hemi:.95,dir:.45,floor:0x2c4666,wall:0x28425f,caustic:0x6ac8ff,mat:0x2a6ab0}
    :{bg:0x14241e,sky:0xb8e0c8,ground:0x1a2a20,hemi:.95,dir:.45,floor:0x565a48,wall:0x465a4a,caustic:0x8ae8c8,path:0x6a604c,mat:0x3a7a5a});
  for(const it of items){it.z=-hz+backD+1.4+it.row*MU_ROW;const g=muTank(sc,it,it.zk);
    it.fish.forEach((f,i)=>muAddFish(g,f,m.fish[f.id],it.w,it.fish.length,i));
    const sg=makeSign(it.name,Math.min(it.w*.8,2.2),.32,'#ffffff',MU_ZONE[it.zk].sign);sg.position.set(it.x,2.58,it.z+MU_TD/2);sc.add(sg);
    IS.isolids.push({x:it.x,z:it.z,hw:it.w/2+.12,hd:MU_TD/2+.12});IS.iobjs.push({kind:'exhibit',fish:it.fish.map(f=>f.id),x:it.x,z:it.z+MU_TD/2+.5,alive:true});}
  // 서식지가 바뀌는 첫 수조 위에 구역 이름표
  let last=null;for(const it of items){if(it.zk!==last){last=it.zk;const zs=makeSign(sea?MU_ZONE[it.zk].n:MU_ZONE[it.zk].n.replace('바다','연못'),1.6,.4,MU_ZONE[it.zk].sign,'#ffffff');zs.position.set(it.x,3.05,it.z+MU_TD/2-.15);sc.add(zs);}}
  if(sea){// 안쪽 끝: 바다 전망창 (빛줄기와 물고기 떼)
    const W=hx*2-.8,win=add(new THREE.BoxGeometry(W,3.2,.5),new THREE.MeshPhongMaterial({color:0x1f5a9a,emissive:0x0c2a50,transparent:true,opacity:.85,shininess:120}),0,1.9,-hz+.3);
    add(new THREE.BoxGeometry(W+.3,.3,.7),L(0x1a2230),0,.15,-hz+.35);add(new THREE.BoxGeometry(W+.3,.2,.7),L(0x1a2230),0,3.55,-hz+.35);
    const cs=[0xf08a8a,0xf0a050,0xb08ad0,0x6ac0a0];for(let i=0;i<14;i++){const x=-W/2+.4+i*(W-.8)/13,h=.4+Math.random()*.8;add(new THREE.ConeGeometry(.12,h,5),L(cs[i%4]),x,.3+h/2,-hz+.45);}
    for(let i=0;i<5;i++){const ray=add(new THREE.PlaneGeometry(.5,3.2),new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),-W/2+1+i*(W-2)/4,1.9,-hz+.58);ray.rotation.z=.25;IS.muAnim.push({k:'ray',o:ray,ph:i});}
    const sch=new THREE.Group();sch.position.set(0,1.9,-hz+.62);sc.add(sch);const sm=new THREE.MeshBasicMaterial({color:0xcfe0ea});
    for(let i=0;i<26;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,4),sm);f.rotation.z=Math.PI/2;f.position.set((Math.random()-.5)*2.4,(Math.random()-.5)*.9,0);sch.add(f);}
    IS.muAnim.push({k:'school',o:sch,W:W/2-1.6});
    IS.isolids.push({x:0,z:-hz+.35,hw:hx,hd:.45});
    const t=makeSign('바다 전망창',2.2,.42,'#1f4a7a','#ffffff');t.position.set(0,3.85,-hz+.75);sc.add(t);
  }else{// 안쪽 끝: 바위 절벽 폭포와 웅덩이
    const rk=L(0x6a6a62);for(let i=0;i<11;i++){const s=.9+Math.random()*.8,k=add(new THREE.DodecahedronGeometry(s,0),rk,-hx+.6+i*(hx*2-1.2)/10,s*.7+(Math.abs(i-5)<2?1.6:0),-hz+.6);k.rotation.set(Math.random()*3,Math.random()*3,0);}
    const st=streakTex();st.repeat.set(1,1.4);const fall=add(new THREE.PlaneGeometry(2,3.4),new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.9}),0,1.75,-hz+1.25);IS.muStreak=st;
    const pool=add(new THREE.CircleGeometry(1,28),new THREE.MeshPhongMaterial({color:0x4a9a9a,emissive:0x123a3a,shininess:120,transparent:true,opacity:.92}),0,.06,-hz+2.3);pool.rotation.x=-Math.PI/2;pool.scale.set(3.2,1.3,1);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(new THREE.DodecahedronGeometry(.22+Math.random()*.12,0),rk,Math.cos(a)*3.3,.12,-hz+2.3+Math.sin(a)*1.4);}
    for(let i=0;i<5;i++){const f=add(new THREE.SphereGeometry(.18+Math.random()*.12,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}),(Math.random()-.5)*1.6,.15,-hz+1.45);IS.muAnim.push({k:'foam',o:f,ph:Math.random()*6});}
    for(let i=0;i<4;i++){const p=add(new THREE.CylinderGeometry(.22,.22,.02,10),L(0x4a9a4a),-2.2+i*1.4+Math.random()*.3,.08,-hz+2.6+(i%2)*.4);if(i===1)add(new THREE.SphereGeometry(.08,8,6),L(0xf4a8c8),p.position.x,.14,p.position.z);}
    IS.isolids.push({x:0,z:-hz+1.4,hw:hx,hd:1.0},{x:0,z:-hz+2.3,hw:3.4,hd:1.45});
  }
  if(!list.length)toast('아직 기증한 물고기가 없어요. 로비의 관장님께 기증해 봐요!');
}
function bugPad(sc,it,b,i){const g=new THREE.Group();g.position.set(it.x,0,it.z);sc.add(g);const A=IS.muAnim,r=mulberry(i*31+7);
  const bm=makeBugMesh(b);bm.scale.multiplyScalar(.9);const hold=new THREE.Group();hold.add(bm);g.add(hold);
  muMesh(new THREE.CylinderGeometry(.95,1.02,.16,20),muLm(0x6a5034),0,.08,0,g).scale.z=.72;
  if(b.zone==='forest'){muMesh(new THREE.CylinderGeometry(.22,.3,1.9,9),muLm(0x7a5636),0,.95,-.15,g);for(const [x,y,s] of[[0,2.1,.7],[-.4,1.9,.5],[.4,1.95,.5]])muMesh(new THREE.SphereGeometry(s,10,8),muLm(0x5f8a4a),x,y,-.15,g);
    hold.position.set(0,1,.14);A.push({k:'cling',o:hold,f:bm,ph:i});}
  else if(b.zone==='water'){const p=muMesh(new THREE.CircleGeometry(.62,20),new THREE.MeshPhongMaterial({color:0x4a9aaa,shininess:110}),0,.17,0,g);p.rotation.x=-Math.PI/2;
    for(let k=0;k<5;k++){const h=.5+r()*.4;muMesh(new THREE.ConeGeometry(.03,h,4),muLm(0x5a9a4a),-.7+r()*.3,.16+h/2,-.4+r()*.5,g);}
    A.push({k:'fly',o:hold,f:bm,cx:0,cz:0,r:.45,y:.85,ph:i});}
  else if(b.zone==='meadow'||b.zone==='any'&&b.kind!=='beetle'){const fc=[0xf4a8c8,0xf6e07a,0xffffff,0xc8a8f0,0xf08a6a];
    for(let k=0;k<9;k++){const x=(r()-.5)*1.4,z=(r()-.5)*.9,h=.25+r()*.25;muMesh(new THREE.CylinderGeometry(.015,.015,h,4),muLm(0x5a9a4a),x,.16+h/2,z,g);muMesh(new THREE.SphereGeometry(.07,7,5),muLm(fc[k%5]),x,.17+h,z,g);}
    A.push({k:'fly',o:hold,f:bm,cx:0,cz:0,r:.4,y:.95,ph:i});}
  else{muMesh(new THREE.DodecahedronGeometry(.35,0),muLm(0x8a8a80),-.45,.3,-.1,g);
    muMesh(new THREE.SphereGeometry(.55,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhongMaterial({color:0xeaf6ff,transparent:true,opacity:.22,shininess:120,depthWrite:false}),.2,.16,0,g);
    hold.position.set(.2,.3,0);A.push({k:'bob',o:hold,f:bm,ph:i,y:.3});}
  muMesh(new THREE.BoxGeometry(.05,.55,.05),muLm(0x6a4a2a),0,.28,.82,g);
  const sg=makeSign(b.name,1.2,.28,'#fbf6ea','#2a5a2a');sg.position.set(it.x,.68,it.z+.86);sc.add(sg);
  IS.isolids.push({x:it.x,z:it.z,hw:1.0,hd:.75});IS.iobjs.push({kind:'exhibit',bug:b.id,x:it.x,z:it.z+1.2,alive:true});}
function buildBugHall(){
  const m=museum(),list=BUGS.filter(b=>m.bug[b.id]),zo={meadow:0,any:1,water:2,forest:3,none:4};list.sort((a,b)=>(zo[a.zone]??5)-(zo[b.zone]??5));
  const items=list.map(b=>({b})),backD=3.4,rows=muLayout(items),hz=muHz(rows,backD),hx=MU_HX;
  const{sc,L,add}=muHall(hx,hz,{bg:0xdfeee0,sky:0xfffbe8,ground:0x8aa070,hemi:.85,dir:.6,floor:0x8fb06a,wall:0xd8e8d4,path:0xc8b48a,mat:0x5a8a4a});
  // 온실 유리 기둥
  for(let z=-hz;z<=hz;z+=2.4)for(const x of[-hx,hx])add(new THREE.BoxGeometry(.12,4,.12),L(0xf4f4ee),x*.99,2,z);
  items.forEach((it,i)=>{it.z=-hz+backD+1.4+it.row*MU_ROW;bugPad(sc,it,it.b,i);});
  // 안쪽 끝: 큰 나무와 작은 연못
  add(new THREE.CylinderGeometry(.6,.9,3.6,10),L(0x7a5636),-3.6,1.8,-hz+1.4);for(const [x,y,s] of[[-3.6,4,1.6],[-4.8,3.4,1.1],[-2.4,3.5,1.1]])add(new THREE.SphereGeometry(s,12,10),L(0x5f8a4a),x,y,-hz+1.4);
  const p=add(new THREE.CircleGeometry(1.3,24),new THREE.MeshPhongMaterial({color:0x5aa0aa,shininess:110}),3.4,.03,-hz+1.6);p.rotation.x=-Math.PI/2;p.scale.x=1.5;
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(new THREE.DodecahedronGeometry(.18,0),L(0x9a9a90),3.4+Math.cos(a)*2,.1,-hz+1.6+Math.sin(a)*1.35);}
  IS.isolids.push({x:-3.6,z:-hz+1.4,hw:1.0,hd:1.0},{x:3.4,z:-hz+1.6,hw:2.1,hd:1.4});
  if(!list.length)toast('아직 기증한 곤충이 없어요.');
}
function enterMuseum(r){
  fade(()=>{if(IS.mode==='interior')IS.isc.remove(IS.pl.g);else IS.sc.remove(IS.pl.g);
    IS.inShop=true;IS.inMuseum=true;IS.muRoom=r;buildMuRoom(r);if(r>=0)muAddNext(r);litSigns(IS.isc);IS.mode='interior';CURVE_U.value=0;IS.isc.add(IS.pl.g);
    IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;IS.icam.position.set(0,7.6,IS.ihalf+7);/* 카메라가 머리 위에서 출발하지 않게 */$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    if(r===-1)toast('아쿠아리움이에요! 관장님께 잡은 생물을 기증하면 전시관에 놓여요.');else{const n=muNextOf(r);toast(`${MU_HALLS[r].n}이에요. 다 보면 오른쪽 문으로 ${n<0?'로비로 나가요':MU_HALLS[n].n+'에 가요'}.`);}},400);
}
function exitMuseum(){
  if(IS.muRoom>=0){enterMuseum(muPrevOf(IS.muRoom));return;}
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inMuseum=false;CURVE_U.value=CURVE;
    const o=IS.objs.find(o=>o.kind==='aquadoor'),ry=IS.aquaRy;IS.pl.g.position.set(o.x+Math.sin(ry)*.6,LAND,o.z+Math.cos(ry)*.6);IS.pl.g.rotation.y=ry;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;rebuildKeep();}},400);
}
// 벽면 대형 수조: 벽에 붙어 있는 커다란 수조 (물고기 떼 + 기증한 물고기 몇 마리)
function muWallTank(sc,x,zb,W,H,D,fish,label,wcol){const g=new THREE.Group();g.position.set(x,0,zb+D/2);sc.add(g);const A=IS.muAnim,r=mulberry(Math.round(W*31+zb*7));
  const wc=new THREE.Color(wcol||0x2a8ac0),fr=muLm(0x2a2e36);
  muMesh(new THREE.BoxGeometry(W+.3,.32,D+.12),fr,0,.16,0,g);muMesh(new THREE.BoxGeometry(W+.3,.22,D+.12),fr,0,H+.11,0,g);
  for(const sx of[-1,1])muMesh(new THREE.BoxGeometry(.16,H,D+.12),fr,sx*(W/2+.07),H/2,0,g);
  muMesh(new THREE.BoxGeometry(W,H-.32,.05),new THREE.MeshBasicMaterial({color:wc.clone().multiplyScalar(.42)}),0,.32+(H-.32)/2,-D/2+.03,g);
  muMesh(new THREE.BoxGeometry(W,.12,D),muLm(0xe8d8b0),0,.38,0,g);
  for(let i=0;i<Math.round(W*.9);i++){const k=muMesh(new THREE.DodecahedronGeometry(.18+r()*.28,0),muLm(r()<.5?0x7a7a74:0x8a8478),-W/2+.4+r()*(W-.8),.45,-D/2+.2+r()*D*.5,g);k.rotation.set(r()*3,r()*3,0);}
  for(let i=0;i<Math.round(W*1.4);i++){const h=.8+r()*(H-1.4),c=new THREE.Group();c.position.set(-W/2+.2+r()*(W-.4),.44,-D/2+.12+r()*.3);g.add(c);muMesh(new THREE.BoxGeometry(.12,h,.02),muLm(r()<.5?0x5a8a3a:0x6a7a34),0,h/2,0,c);A.push({k:'sway',o:c,ph:r()*6});}
  const cs=[0xf08a8a,0xf0a050,0xb08ad0,0xf4d06a];for(let i=0;i<Math.round(W);i++){const x2=-W/2+.3+r()*(W-.6),h=.3+r()*.5;if(i%2)muMesh(new THREE.SphereGeometry(.14+r()*.1,8,6),muLm(cs[i%4]),x2,.5,-D/2+.2+r()*.4,g);else muMesh(new THREE.ConeGeometry(.08,h,5),muLm(cs[i%4]),x2,.44+h/2,-D/2+.2+r()*.3,g);}
  for(let i=0;i<Math.max(3,Math.round(W/1.6));i++){const ray=muMesh(new THREE.PlaneGeometry(.6,H-.4),new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),-W/2+.6+i*(W-1.2)/Math.max(1,Math.round(W/1.6)-1),.3+(H-.3)/2,-D/2+.1,g);ray.rotation.z=.22;A.push({k:'ray',o:ray,ph:i});}
  for(let i=0;i<Math.round(W*1.2);i++){const b=muMesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),-W/2+.3+r()*(W-.6),.5,-D/2+.15+r()*(D-.3),g);A.push({k:'bubw',o:b,ph:r(),y0:.5,h:H-.75});}
  // 작은 물고기 떼
  const sch=new THREE.Group();sch.position.set(0,H*.55,0);g.add(sch);const sm=new THREE.MeshLambertMaterial({color:0xd8e8f0,emissive:0x203040});
  for(let i=0;i<Math.round(W*4);i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.045,.2,4),sm);f.rotation.z=Math.PI/2;f.position.set((r()-.5)*Math.min(3,W*.4),(r()-.5)*.8,(r()-.5)*(D-.4));sch.add(f);}
  A.push({k:'schoolw',o:sch,W:W/2-Math.min(1.6,W*.22),y:H*.55,ph:r()*6});
  for(const f of fish)muSwimmer(g,muMakeFish(f.sp,f.cm,Math.min(1.25,W*.3),.6),{hw:W/2-.05,hd:D/2-.05,y0:.46,y1:H-.08});
  const water=muMesh(new THREE.BoxGeometry(W,H-.32,D),new THREE.MeshPhongMaterial({color:wc,emissive:wc.clone().multiplyScalar(.3),transparent:true,opacity:.3,shininess:120,specular:0xffffff,depthWrite:false}),0,.32+(H-.32)/2,0,g);water.renderOrder=2;
  muMesh(new THREE.BoxGeometry(W*.94,.03,.08),new THREE.MeshBasicMaterial({color:0xfff6dc}),0,H-.04,D/2-.12,g);
  if(label){const sg=makeSign(label,Math.min(W*.5,2.6),.36,'#ffffff','#2a6ab0');sg.position.set(x,H+.42,zb+D+.02);sc.add(sg);}
  IS.isolids.push({x,z:zb+D/2,hw:W/2+.2,hd:D/2+.1});
  IS.iobjs.push({kind:'exhibit',fish:fish.map(f=>f.sp.id),wall:true,x,z:zb+D+.6,alive:true});
  return g;}
// 기증한 물고기 중에서 무작위로 몇 마리 (대형 수조에도 함께 살아요)
function muPickFish(list,n){const m=museum(),a=list.filter(f=>m.fish[f.id]).slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n).map(f=>({sp:f,cm:m.fish[f.id]}));}
// 괴물 수조 하나: 쓰러뜨려 건진 괴물이 큰 수조 안에서 헤엄쳐요
function muMonTank(sc,x,cz,W,D,mons,label,maxL,wcol){const g=new THREE.Group();g.position.set(x,0,cz);sc.add(g);
  const wc=new THREE.Color(wcol||0x2a2a5a),rk=mulberry(Math.round(x*7+cz*13));
  muMesh(new THREE.BoxGeometry(W+.3,.4,D+.3),muLm(0x1a1622),0,.2,0,g);muMesh(new THREE.BoxGeometry(W,.12,D),muLm(0x4a4650),0,.44,0,g);
  for(let i=0;i<Math.round(W*1.2);i++){const h=.4+rk()*1.1;muMesh(new THREE.ConeGeometry(.14+rk()*.12,h,5),muLm(0x2e3a34),-W/2+.5+rk()*(W-1),.5+h/2,-D/2+.25+rk()*.5,g);}
  for(let i=0;i<5;i++){const b=muMesh(new THREE.DodecahedronGeometry(.2+rk()*.25,0),muLm(0x3a3640),-W/2+.6+rk()*(W-1.2),.6,-D/2+.4+rk()*(D*.4),g);b.rotation.set(rk()*3,rk()*3,0);}
  for(let i=0;i<6;i++){const d=muMesh(new THREE.SphereGeometry(.03,6,4),new THREE.MeshBasicMaterial({color:0xb88aff}),-W/2+.4+rk()*(W-.8),.8+rk()*2.4,-D/2+.2+rk()*(D-.4),g);IS.muAnim.push({k:'twinkle',o:d,ph:rk()*6});}
  const water=muMesh(new THREE.BoxGeometry(W,3,D),new THREE.MeshPhongMaterial({color:wc,emissive:wc.clone().multiplyScalar(.45),transparent:true,opacity:.28,shininess:120,specular:0xffffff,depthWrite:false}),0,1.9,0,g);water.renderOrder=2;
  for(const sz of[-1,1])muMesh(new THREE.BoxGeometry(W+.3,.14,.16),muLm(0x1a1622),0,3.45,sz*D/2,g);for(const sx of[-1,1])muMesh(new THREE.BoxGeometry(.16,.14,D+.3),muLm(0x1a1622),sx*W/2,3.45,0,g);
  muMesh(new THREE.BoxGeometry(W*.9,.03,.06),new THREE.MeshBasicMaterial({color:0xd8c8ff}),0,3.42,D/2-.12,g);
  for(const sx of[-1,1])for(const sz of[-1,1])muMesh(new THREE.BoxGeometry(.1,3,.1),muLm(0x1a1622),sx*W/2,1.9,sz*D/2,g);
  for(const mo of mons){const MP=buildMonster(mo),o=new THREE.Group();o.rotation.order='YXZ';o.add(MP.g);
    const bx=new THREE.Box3().setFromObject(MP.g),sz=bx.getSize(new THREE.Vector3()),c=bx.getCenter(new THREE.Vector3());
    const k=Math.min(maxL/Math.max(sz.x,sz.z,.01),1.6/Math.max(sz.y,.01));MP.g.scale.setScalar(k);MP.g.position.copy(c).multiplyScalar(-k);
    const low=mo.kind==='crab';const a=muSwimmer(g,{o,F:null,L:Math.max(sz.x,sz.z)*k,H:sz.y*k},{hw:W/2-.1,hd:D/2-.1,y0:.5,y1:low?.5+sz.y*k+.05:3.35});a.mp=MP;a.cruise*=.7;}
  const sg=makeSign(label,Math.min(W*.6,3),.42,'#ffffff','#5a2a6a');sg.position.set(x,3.85,cz+D/2);sc.add(sg);
  IS.isolids.push({x,z:cz,hw:W/2+.2,hd:D/2+.2});
  IS.iobjs.push({kind:'exhibit',mon:[...new Set(mons.map(x=>x.id))],x,z:cz+D/2+.9,alive:true});}
// 괴물 물고기관: 괴물마다 큰 수조 하나씩, 크라켄은 맨 안쪽 거대 수조
function buildMonHall(){
  const m=museum(),list=MONSTERS.filter(x=>muMonN(x.id)>0),dup=x=>Array(Math.min(MU_MON_MAX,muMonN(x.id))).fill(x);
  const boss=list.filter(x=>x.boss),sea=list.filter(x=>!x.boss&&!isRiverMon(x)),river=list.filter(x=>!x.boss&&isRiverMon(x));
  // 안쪽부터: 보스 거대 수조 → 바다 괴물 → 강 괴물 (입구 쪽)
  const ROW=5.6,D=3.4,hx=MU_HX,backD=boss.length?6.4:1.4,secs=[[sea,'🌊 바다 괴물',0x24306a,'#2a4a8a'],[river,'🏞 강 괴물',0x1f4a3a,'#2a6a4a']].filter(s=>s[0].length);
  const rows=secs.reduce((a,s)=>a+Math.ceil(s[0].length/4),0),hz=Math.max(7.5,(backD+2+rows*ROW+secs.length*1.2+3)/2);
  const{sc}=muHall(hx,hz,{bg:0x120a1c,sky:0xc8b0ff,ground:0x1a1022,hemi:1,dir:.45,floor:0x3a2f4c,wall:0x342644,caustic:0xa070ff,path:0x3a2e48,mat:0x6a2a8a});
  if(boss.length)muMonTank(sc,0,-hz+.6+2.6,hx*2-1.6,5.2,boss.flatMap(dup),'👑 '+boss.map(x=>x.name+(muMonN(x.id)>1?' ×2':'')).join(' · '),4.2);
  let z=-hz+backD+D/2+.8;
  for(const [ms,name,wc,sc2] of secs){z+=1.2;
    const zs=makeSign(name,2.6,.5,'#ffffff',sc2);zs.position.set(0,3.9,z-D/2-.3);sc.add(zs);
    ms.forEach((mo,i)=>{const n=Math.min(MU_MON_MAX,muMonN(mo.id));muMonTank(sc,[-3.45,3.45,-8.25,8.25][i%4],z+Math.floor(i/4)*ROW,4.5,D,dup(mo),mo.name+(n>1?' ×2':''),n>1?1.75:2.1,wc);});
    z+=Math.ceil(ms.length/4)*ROW;}
  const t=makeSign('🐙 괴물 물고기관',3.2,.5,'#ffffff','#5a2a6a');t.position.set(0,3.3,hz-1.6);sc.add(t);
  if(!list.length){const e=makeSign('아직 전시된 괴물이 없어요 · 낚시 전투에서 이기면 넣을 수 있어요',6,.42,'#ffffff','#3a2a4a');e.position.set(0,2,-2);sc.add(e);}
}
/* ---------- 수조 물고기: 잡았을 때와 같은 정밀 모델로 자연스럽게 헤엄쳐요 ---------- */
// 그래픽이 '낮음'이면 가벼운 모델을 써요. 움직임(방향 전환·속도·상하)은 같아요.
function muMakeFish(sp,cm,maxL,maxH){
  const o=new THREE.Group();o.rotation.order='YXZ';
  if(gfxLevel()!=='low'&&typeof hqFish==='function'){
    const F=hqFish(sp,cm,{nu:40,nv:16,texK:.125}),S=F.S,total=S.L+F.tailLen,span=Math.max(total,S.W0*2.2);
    const ht=S.H0*2+(S.dorsal==='sun'?S.H0*1.6:F.sf*.9),k=Math.min(maxL/span,maxH/ht);
    F.inner.position.set(0,-cuYc(S,.4),F.tailLen/2);
    const root=new THREE.Group();root.scale.setScalar(k);root.add(F.inner);o.add(root);
    // 지느러미 기준점은 한 번만 계산해 둬요
    for(const fn of F.fins){const c=[];for(let i=0;i<fn.ab.length/2;i++){const a=fn.ab[i*2],b=fn.ab[i*2+1],pl=fn.place(a,b);c.push(pl.u,pl.p.x,pl.p.y,pl.p.z,pl.n.x,pl.n.y,pl.n.z,a,b);}fn.c=c;}
    return{o,F,L:span*k,H:ht*k};}
  const fm=buildFishSimple(sp,cm),box=new THREE.Box3().setFromObject(fm).getSize(new THREE.Vector3());
  const k=Math.min(maxL/Math.max(box.x,box.z,.01),maxH/Math.max(box.y,.01));fm.scale.setScalar(k);fm.rotation.y=-Math.PI/2;o.add(fm);
  return{o,F:null,L:Math.max(box.x,box.z)*k,H:box.y*k};}
// B: 상자형 {hw,hd,y0,y1} 또는 원통형 {r,y0,y1}
function muSwimmer(parent,fish,B){
  const{o,F,L,H}=fish,y0=B.y0+H*.5,y1=Math.max(y0,B.y1-H*.5);
  const a={k:'swim',o,F,L,B:Object.assign({},B,{y0,y1}),yaw:Math.random()*Math.PI*2,pitch:0,roll:0,turn:0,v:0,cruise:0,tt:0,ph:Math.random()*9,bt:Math.random()*6,tgt:new THREE.Vector3()};
  muPick(a);o.position.copy(a.tgt);muPick(a);a.v=a.cruise*.6;parent.add(o);IS.muAnim.push(a);return a;}
function muPick(a){const B=a.B,m=a.L*.5;
  if(B.r){const rr=Math.max(0,B.r-m)*Math.sqrt(Math.random()),q=Math.random()*Math.PI*2;a.tgt.set(Math.cos(q)*rr,0,Math.sin(q)*rr);}
  else a.tgt.set(rand(-1,1)*Math.max(0,B.hw-m-.05),0,rand(-1,1)*Math.max(0,B.hd-m*.8));
  a.tgt.y=Math.random()<.6?rand(B.y0,B.y1):lerp(a.tgt.y||B.y0,rand(B.y0,B.y1),.4);
  const dash=Math.random()<.08;a.cruise=a.L*(dash?1.7:rand(.35,.8))/Math.max(.7,Math.sqrt(a.L*1.6));a.tt=rand(2.5,6);}
// 가까운 물고기만 매 프레임 몸을 휘게 해요 (멀면 가끔, 아주 멀면 멈춤)
const _muV=new THREE.Vector3();
function muNear(a){const P=IS.pl&&IS.pl.g.position;if(!P)return true;a.o.getWorldPosition(_muV);const d=Math.hypot(_muV.x-P.x,_muV.z-P.z);
  a.fr=(a.fr||0)+1;return d<7||d<13&&a.fr%3===0;}
function muDeform(F,t,ph,amp,bias){
  const P=F.bg.attributes.position,rs=F.rest,us=F.us,bend=u=>amp*Math.pow(Math.min(u,1.25),1.6)*Math.sin(ph-4.4*u)+bias*u*u;
  for(let i=0;i<us.length;i++)P.setX(i,rs[i*3]+bend(us[i]));
  P.needsUpdate=true;F.bg.computeVertexNormals();
  for(const fn of F.fins){const g=fn.mesh.geometry.attributes.position,c=fn.c;
    for(let i=0,j=0;j<c.length;i++,j+=9){const a=c[j+7],b=c[j+8],fl=Math.sin(t*6+b*4+a*3)*fn.flut*b;
      g.setXYZ(i,c[j+1]+bend(c[j])+c[j+4]*fl,c[j+2]+c[j+5]*fl,c[j+3]+c[j+6]*fl);}
    g.needsUpdate=true;fn.mesh.geometry.computeVertexNormals();}}
function muSwimUpd(a,dt,t){
  const P=a.o.position,B=a.B,dx=a.tgt.x-P.x,dz=a.tgt.z-P.z;
  a.tt-=dt;if(Math.hypot(dx,dz)<a.L*.35+.05||a.tt<=0)muPick(a);
  let d=Math.atan2(dx,dz)-a.yaw;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  const tr=clamp(d*1.8,-1.7,1.7);a.turn=lerp(a.turn,tr,Math.min(1,dt*3));a.yaw+=a.turn*dt;
  const want=a.cruise*(1-.65*Math.min(1,Math.abs(d)/1.5));a.v=lerp(a.v,want,Math.min(1,dt*(want>a.v?1.6:.9)));
  P.x+=Math.sin(a.yaw)*a.v*dt;P.z+=Math.cos(a.yaw)*a.v*dt;
  const dy=a.tgt.y-P.y;P.y+=clamp(dy,-1,1)*dt*.5*Math.min(1,a.v/(a.L*.3)+.3);
  // 유리에 몸이 닿지 않게: 머리·꼬리가 차지하는 폭만큼 안쪽으로
  const ex=Math.abs(Math.sin(a.yaw))*a.L*.5+.04,ez=Math.abs(Math.cos(a.yaw))*a.L*.5+.04;
  if(B.r){const lim=Math.max(0,B.r-a.L*.5),h=Math.hypot(P.x,P.z);if(h>lim){P.x*=lim/h;P.z*=lim/h;}}
  else{P.x=clamp(P.x,-Math.max(0,B.hw-ex),Math.max(0,B.hw-ex));P.z=clamp(P.z,-Math.max(0,B.hd-ez),Math.max(0,B.hd-ez));}
  P.y=clamp(P.y,B.y0,B.y1);
  a.pitch=lerp(a.pitch,clamp(-dy*.9,-.32,.32)*Math.min(1,a.v/(a.L*.25)+.2),Math.min(1,dt*2));a.roll=lerp(a.roll,-a.turn*.12,Math.min(1,dt*3));
  a.o.rotation.set(a.pitch,a.yaw,a.roll+Math.sin(t*1.1+a.ph)*.03);
  const sp=a.v/Math.max(a.L,.05);a.bt+=dt*(3.2+sp*7+Math.abs(a.turn)*3);
  if(a.mp){animMonster(a.mp,t,.25+.2*Math.sin(t*.7+a.ph));return;}
  if(a.F&&muNear(a)){const S=a.F.S,amp=(.035+.05*Math.min(1.4,sp)+Math.abs(a.turn)*.025)*(S.ray?.45:S.L>5?1.3:1);muDeform(a.F,t,a.bt,amp,-a.turn*.09*(S.ray?.3:1));}
  else{const c=a.o.children[0];if(c)c.rotation.y=-Math.PI/2+Math.sin(a.bt)*.12;}}
// 장면을 바꿀 때 정밀 물고기 텍스처를 풀어 줘요
function muFreeHQ(){for(const a of IS.muAnim||[])if(a.F){a.F.tex.map.dispose();a.F.tex.nrm.dispose();a.o.traverse(n=>{if(n.material){if(n.material.map&&n.material.map!==a.F.tex.map)n.material.map.dispose();n.material.dispose();}});}}
function updMuseum(dt){
  if(!IS.inMuseum)return;const t=IS.t;
  for(const a of IS.muAnim||[]){if(a.fn)a.fn(t,dt);else if(a.k==='swim')muSwimUpd(a,Math.min(dt,.05),t);
    else if(a.k==='fish'){a.f.position.x=Math.sin(t*.7+a.ph)*a.w;a.f.rotation.y=Math.cos(t*.7+a.ph)>0?0:Math.PI;a.f.position.y=Math.sin(t*1.3+a.ph)*.08;}
    else if(a.k==='bug'){a.o.position.y=1.35+Math.sin(t*2+a.ph)*.12;a.o.rotation.y=t*.6+a.ph;for(const w of a.f.userData.wings||[])w.rotation.z=w.userData.sd*Math.sin(t*12+a.ph)*.7;}
    else if(a.k==='bubw'){const u=(t*.32+a.ph)%1;a.o.position.y=a.y0+u*a.h;a.o.material.opacity=.6*(1-u);}
    else if(a.k==='schoolw'){const q=t*.18+a.ph;a.o.position.x=Math.sin(q)*a.W;a.o.rotation.y=Math.cos(q)>0?Math.PI:0;a.o.position.y=a.y+Math.sin(t*.6+a.ph)*.3;a.o.children.forEach((f,i)=>{f.position.y+=Math.sin(t*3+i)*.002;});}
    else if(a.k==='bub'){const u=(t*.45+a.ph)%1;a.o.position.y=.9+u*1.25;a.o.material.opacity=.6*(1-u);}
    else if(a.k==='sway')a.o.rotation.z=Math.sin(t*1.2+a.ph)*.14;
    else if(a.k==='twinkle')a.o.material.color.setScalar(.5+.5*Math.sin(t*2+a.ph));
    else if(a.k==='ray')a.o.material.opacity=.08+.06*Math.sin(t*.6+a.ph*1.7);
    else if(a.k==='school'){a.o.position.x=Math.sin(t*.25)*a.W;a.o.scale.x=Math.cos(t*.25)>0?1:-1;a.o.position.y=1.9+Math.sin(t*.7)*.25;}
    else if(a.k==='foam'){a.o.scale.setScalar(.8+.3*Math.sin(t*4+a.ph));}
    else if(a.k==='fly'){const q=t*1.1+a.ph;a.o.position.set(a.cx+Math.cos(q)*a.r,a.y+Math.sin(t*3+a.ph)*.08,a.cz+Math.sin(q)*a.r);a.o.rotation.y=-q;for(const w of a.f.userData.wings||[])w.rotation.z=w.userData.sd*Math.sin(t*14+a.ph)*.7;}
    else if(a.k==='cling'){for(const w of a.f.userData.wings||[])w.rotation.z=w.userData.sd*(Math.sin(t*3+a.ph)>.85?.4:0);}
    else if(a.k==='bob'){a.o.position.y=a.y+Math.abs(Math.sin(t*1.5+a.ph))*.05;a.o.rotation.y=Math.sin(t*.4+a.ph)*.8;}
    else if(a.k==='circ'){a.o.rotation.y=t*.45+a.ph;}
    else{a.o.rotation.y=Math.PI*.15+Math.sin(t*.5+a.ph)*.5;}}
  if(IS.aquaFish)IS.aquaFish.rotation.y=t*.4;
  if(IS.muCaustic)IS.muCaustic.offset.set(t*.018,t*.011);if(IS.muStreak)IS.muStreak.offset.y=t*1.1;
}
// 박물관 안에서는 카메라가 캐릭터를 따라가요 (넓은 전시관)
function museumCam(dt){const P=IS.pl.g.position,cx=P.x*.7;IS.icam.position.lerp(new THREE.Vector3(cx,7.6,P.z+8),Math.min(1,dt*4));IS.icam.lookAt(cx,.9,P.z-1.5);}
/* ---------- 기증 ---------- */
function openDonate(){
  const m=museum(),items=S.pocket.map((s,i)=>[s,i]).filter(([s])=>s&&(s.k==='fish'&&!m.fish[s.d.sp]||s.k==='bug'&&!m.bug[s.d.id]||s.k==='sea'&&!m.sea[s.d.id]));
  const f=IS.follower&&IS.follower.state==='tamed'&&!m.ani[IS.follower.id]?IS.follower:null;
  const cnt=Object.keys(m.fish).length+Object.keys(m.bug).length+Object.keys(m.ani).length+Object.keys(m.mon).filter(k=>m.mon[k]).length+Object.keys(m.sea).length;
  openModal(`<h2>🐟 관장님</h2><p>지금까지 <b>${cnt}종</b>을 기증받았어요. 물고기 ${Object.keys(m.fish).length}/${FISH.length} · 곤충 ${Object.keys(m.bug).length}/${BUGS.length} · 동물 ${Object.keys(m.ani).length}/${Object.keys(ANIMALS).length} · 괴물 ${Object.keys(m.mon).filter(k=>m.mon[k]).length}/${MONSTERS.length} · 해산물 ${Object.keys(m.sea).length}/${SEA.length}</p><p class="hint">괴물은 낚시 전투에서 이기면 바로 괴물 물고기관에 넣을 수 있어요.</p>
    ${items.length||f?'<p class="hint">아직 전시관에 없는 생물이에요. 기증하면 전시관에 놓이고 골드를 조금 드려요.</p>':'<p class="hint">주머니에 새로 기증할 물고기 · 곤충 · 해산물이 없어요. 길들인 동물을 데리고 와도 돼요.</p>'}
    <div class="sell">${items.map(([s,i])=>`<div class="fcard"><div class="nm"><span>${itemName(s)}</span><span class="meta">${s.k==='fish'?`${s.d.cm} cm`:s.d.cm?`${s.d.cm} cm`:''}</span></div><button class="btn primary" data-i="${i}">기증하기</button></div>`).join('')}
    ${f?`<div class="fcard"><div class="nm"><span>${f.def.name} (데려온 동물)</span></div><button class="btn primary" id="dAni">기증하기</button></div>`:''}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`,'shopm');
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,s=S.pocket[i];if(!s)return;
    if(s.k==='fish'){m.fish[s.d.sp]=s.d.cm;}else if(s.k==='sea'){m.sea[s.d.id]=1;}else{m.bug[s.d.id]=s.d.cm||1;}S.pocket[i]=null;const g=s.k==='fish'?60:s.k==='sea'?50:40;S.gold+=g;sfx('win');toast(`기증해 줘서 고마워요! +${g} G`);save();updHud();renderPocket();openDonate();});
  if(f)$('#dAni').onclick=()=>{m.ani[f.id]=true;removeAnimal(f);IS.follower=null;S.gold+=100;sfx('win');toast(`${f.def.name}를 동물관에 맡겼어요! +100 G`);save();updHud();openDonate();};
}
function showExhibit(o){
  const m=museum();
  if(o.fish){const fs=o.fish.map(id=>FISHBY[id]);openModal(`<h2>${o.wall?'🌊 대형 수조':fs.length>1?'작은 물고기 수조':fs[0].name}</h2>${o.wall?`<p class="hint">벽 전체가 수조예요. 작은 물고기 떼와 함께 ${fs.length?'기증한 물고기들이 헤엄쳐요':'물고기를 기증하면 이곳에도 함께 헤엄쳐요'}.</p>`:''}${fs.map(f=>`<p><b>${f.name}</b> · ${m.fish[f.id]} cm · ${f.desc}</p>`).join('')}<div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else if(o.mon){const ms=o.mon.map(id=>MONSTERS.find(x=>x.id===id));openModal(`<h2>🐙 ${ms.length>1?'괴물 수조':ms[0].name}</h2><p class="hint">낚시로 쓰러뜨려 건진 괴물들이에요. 유리가 아주 두꺼우니 안심하세요.</p>${ms.map(x=>`<p><b>${x.name}</b>${muMonN(x.id)>1?' ×2':''} · ${isRiverMon(x)?'강 괴물':'바다 괴물'} · ${x.size} cm · ${x.desc}</p>`).join('')}<div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else if(o.sea){const d=SEABY[o.sea];openModal(`<h2>${d.name}</h2><p class="hint">${['움직이지 않아요','느릿느릿 움직여요','재빠른 녀석이에요','아주 빨라요'][d.spd]} · ${fmt(d.price)} G</p><p>${d.desc}</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else if(o.lmon){const d=LMBY[o.lmon];openModal(`<h2>${d.name}</h2><p class="hint">${d.type==='bug'?'곤충 괴물':'동물 괴물'} · 전리품: ${d.trophy}</p><p>${d.desc} 두꺼운 유리 덕분에 가까이서 봐도 안전해요.</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else if(o.bug){const b=BUGBY[o.bug];openModal(`<h2>${b.name}</h2><p>${m.bug[b.id]>1?`${m.bug[b.id]} cm · `:''}${b.desc}</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  else{const a=ANIMALS[o.ani];openModal(`<h2>${a.name}</h2><p>${a.desc}</p><div class="btns"><button class="btn primary" id="mClose">닫기</button></div>`);}
  $('#mClose').onclick=closeModal;
}

/* ---------- 관과 관을 잇는 문: 오른쪽 벽 입구 쪽 '다음 관 →' ---------- */
function muAddNext(r){
  const sc=IS.isc,hx=IS.ihx,hz=IS.ihalf,n=muNextOf(r),c=n<0?0x3a6a9a:MU_HALLS[n].c,z=hz-1.7;
  // 문 앞을 막는 전시물이 있으면 문 자리만큼 비켜 줘요
  IS.isolids=IS.isolids.filter(b=>!(Math.abs(b.x-(hx-.9))<b.hw+.7&&Math.abs(b.z-z)<b.hd+.9));
  const L=(k,o)=>new THREE.MeshLambertMaterial(Object.assign({color:k},o||{}));const add=(g,m,x,y,zz)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,zz);sc.add(k);return k;};
  add(new THREE.BoxGeometry(.34,2.9,2.2),L(0x2a2e36),hx-.02,1.45,z);
  const glow=add(new THREE.BoxGeometry(.1,2.4,1.5),new THREE.MeshBasicMaterial({color:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.55)}),hx-.2,1.2,z);
  IS.muAnim.push({fn:t=>{glow.material.color.setHex(c).lerp(new THREE.Color(0xffffff),.45+.15*Math.sin(t*2));}});
  const sg=makeSign(n<0?'출구 · 로비로 →':'다음: '+MU_HALLS[n].n+' →',2.4,.44,'#ffffff','#'+new THREE.Color(c).getHexString());sg.position.set(hx-.3,2.75,z);sg.rotation.y=-Math.PI/2;sc.add(sg);
  const p=muPrevOf(r),ps=makeSign(p<0?'◀ 로비':'◀ '+MU_HALLS[p].n,1.6,.34,'#ffffff','#4a5a6a');ps.position.set(-1.9,.62,hz-.5);ps.rotation.x=-.35;sc.add(ps);const pt=add(new THREE.CylinderGeometry(.05,.05,.5,6),L(0x6a4428),-1.9,.25,hz-.55);
  IS.iobjs.push({kind:'muhall',to:n,x:hx-.9,z,alive:true,next:true});
}
/* ---------- 섬 괴물관: 육지 · 곤충 괴물을 서식지 우리에 전시 ---------- */
const LM_HAB={home:[0x7ab04a,0x5a8a3a],bloom:[0xe8a8c8,0x7ab04a],tropical:[0xe8d49a,0x3a9a5a],ice:[0xeef6ff,0xa8d0f0],volcano:[0x4a3430,0xd8502a]};
function buildLandHall(){
  const m=museum(),list=LAND_MON.filter(x=>m.lmon[x.id]),ROW=5.4,D=3.4,hx=MU_HX,rows=Math.ceil(list.length/4),hz=Math.max(7.5,(rows*ROW+6)/2);
  const{sc,L,add}=muHall(hx,hz,{bg:0x1e1a14,sky:0xfff0d0,ground:0x3a2e1e,hemi:.75,dir:.5,floor:0x6a5a42,wall:0x4a3e2e,path:0x8a7656,mat:0x8a5a2a});
  // 안쪽 벽: 바위 절벽과 덩굴
  for(let i=0;i<9;i++){const r=add(new THREE.DodecahedronGeometry(1+Math.random()*.8,0),L(0x5a4e40),-hx+1+i*(hx*2-2)/8,.8,-hz+.6);r.rotation.set(Math.random()*3,Math.random()*3,0);}
  list.forEach((mo,i)=>{const x=[-3.45,3.45,-8.25,8.25][i%4],z=-hz+3.2+Math.floor(i/4)*ROW;lmPen(sc,x,z,4.5,D,mo,i);});
  const t=makeSign('🐗 섬 괴물관',3,.5,'#ffffff','#6a4a1a');t.position.set(0,3.3,hz-1.6);sc.add(t);
  if(!list.length){const e=makeSign('아직 전시된 섬 괴물이 없어요 · 섬에서 괴물을 물리치면 데려올 수 있어요',6.4,.42,'#ffffff','#4a3a1a');e.position.set(0,2,-1);sc.add(e);}
}
function lmPen(sc,x,cz,W,D,mo,i){const g=new THREE.Group();g.position.set(x,0,cz);sc.add(g);const isl=mo.isl[0],hc=LM_HAB[isl]||LM_HAB.home,rk=mulberry(i*17+3);
  muMesh(new THREE.BoxGeometry(W+.3,.3,D+.3),muLm(0x3a3028),0,.15,0,g);muMesh(new THREE.BoxGeometry(W,.08,D),muLm(hc[0]),0,.34,0,g);
  for(let k=0;k<6;k++){const px=-W/2+.4+rk()*(W-.8),pz=-D/2+.3+rk()*.6;
    if(isl==='ice')muMesh(new THREE.ConeGeometry(.14,.6+rk()*.6,5),new THREE.MeshPhongMaterial({color:0xcfeaff,transparent:true,opacity:.8,shininess:120}),px,.7,pz,g);
    else if(isl==='volcano'){const b=muMesh(new THREE.DodecahedronGeometry(.2+rk()*.2,0),muLm(0x2a2220,{emissive:0x3a0a00}),px,.45,pz,g);}
    else if(isl==='tropical'){muMesh(new THREE.CylinderGeometry(.05,.07,1.2,5),muLm(0x8a6a3a),px,.95,pz,g);muMesh(new THREE.ConeGeometry(.4,.25,6),muLm(0x3a9a4a),px,1.6,pz,g);}
    else{muMesh(new THREE.ConeGeometry(.12,.4,5),muLm(hc[1]),px,.55,pz,g);}}
  // 유리 벽 (앞) + 기둥
  const gl=muMesh(new THREE.BoxGeometry(W,2.4,.05),new THREE.MeshPhongMaterial({color:0xcfe8f0,transparent:true,opacity:.16,shininess:120,depthWrite:false}),0,1.55,D/2,g);gl.renderOrder=2;
  for(const sx of[-1,1])for(const sz of[-1,1])muMesh(new THREE.BoxGeometry(.1,2.6,.1),muLm(0x2a2420),sx*W/2,1.6,sz*D/2,g);
  muMesh(new THREE.BoxGeometry(W+.2,.1,.1),muLm(0x2a2420),0,2.85,D/2,g);muMesh(new THREE.BoxGeometry(W+.2,.5,.1),muLm(0x5a4a38),0,.55,-D/2,g);muMesh(new THREE.BoxGeometry(W+.2,.1,.1),muLm(0x2a2420),0,2.85,-D/2,g);
  const base=mo.ani?makeAnimal(mo.ani):makeBugMesh(BUGBY[mo.bug]),body=new THREE.Group();body.add(base);
  const tint=mo.tint!=null?new THREE.Color(mo.tint):null;base.traverse(o=>{if(o.isMesh&&o.material&&tint){o.material=o.material.clone();if(o.material.color.getHSL({}).l>.08)o.material.color.lerp(tint,tint.getHSL({}).l>.85?.92:.6);}});
  const bx=new THREE.Box3().setFromObject(base),sz=bx.getSize(new THREE.Vector3()),k=Math.min(2.4/Math.max(sz.x,sz.z,.01),1.8/Math.max(sz.y,.01));body.scale.setScalar(k);g.add(body);
  const legs=base.userData.legs||[],wings=base.userData.wings||[],fly=mo.fly?.9:0,n=Math.min(MU_MON_MAX,+museum().lmon[mo.id]||1);
  const bodies=[body];if(n>1){const b2=body.clone();b2.scale.multiplyScalar(.8);g.add(b2);bodies.push(b2);}
  bodies.forEach((b,j)=>{let px=j?.8:-.6,pz=0,ang=rk()*6,tgt=null,wait=1+rk()*2;b.position.set(px,.38,pz);
    IS.muAnim.push({fn:(t,dt)=>{if(!muNear({o:g}))return;dt=Math.min(dt,.05);
      if(wait>0){wait-=dt;}else{if(!tgt)tgt={x:-W/2+.9+rk()*(W-1.8),z:-D/2+.8+rk()*(D-1.6)};const dx=tgt.x-px,dz=tgt.z-pz,d=Math.hypot(dx,dz);
        if(d<.1){tgt=null;wait=1.2+rk()*2.5;}else{const s=Math.min(d,dt*.7);px+=dx/d*s;pz+=dz/d*s;const a=Math.atan2(dx,dz);let da=a-ang;da=Math.atan2(Math.sin(da),Math.cos(da));ang+=da*Math.min(1,dt*5);
          legs.forEach((l,q)=>{l.rotation.x=Math.sin(t*9+q*1.6)*.45;});}}
      b.position.set(px,.38+(fly?fly+Math.sin(t*3+j)*.15:0),pz);b.rotation.y=ang;for(const w of wings)w.rotation.z=(w.userData.sd||1)*Math.sin(t*50)*.8;}});});
  const sg=makeSign(mo.name+(n>1?' ×2':''),Math.min(W*.6,2.6),.4,'#ffffff','#6a4a1a');sg.position.set(x,3.2,cz+D/2);sc.add(sg);
  IS.isolids.push({x,z:cz,hw:W/2+.2,hd:D/2+.2});IS.iobjs.push({kind:'exhibit',lmon:mo.id,x,z:cz+D/2+.9,alive:true});}

// 어두운 실내에서도 간판 글씨가 또렷하게 보이도록 살짝 빛나게 해요
function litSigns(sc){sc.traverse(o=>{if(o.isMesh&&Array.isArray(o.material))for(const m of o.material)if(m.map&&m.emissive){m.emissiveMap=m.map;m.emissive.setHex(0x8a8a8a);m.color.setHex(0x9a9a9a);m.needsUpdate=true;}});}
