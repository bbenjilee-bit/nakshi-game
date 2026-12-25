'use strict';
/* ================= 12월: 크리스마스 마을 =================
   12월 한 달 동안 집이 있는 섬이 크리스마스 분위기로 바뀌어요.
   · 마을 한가운데 큰 크리스마스 트리 (별 · 전구 · 장식 공 · 선물 상자)
   · 트리 둘레에 지팡이 사탕 기둥과 반짝이는 전구 줄
   · 건물 문마다 리스와 전구, 주민들은 산타 모자
   · 눈이 자주 내리고, 트리에 말을 걸면 하루 한 번 선물을 받아요 */
const isXmas=()=>new Date().getMonth()===11||!!S.xmasForce;
const XM={mats:[],star:null,light:null,tree:null};
function xmBulbMats(){if(XM.mats.length)return XM.mats;
  for(const c of[0xff4a4a,0xffd84a,0x4ad8ff,0x6aff7a,0xff8ae0])XM.mats.push(lam(c,{emissive:new THREE.Color(c),emissiveIntensity:.8}));return XM.mats;}
// 마을 한가운데: 건물들 사이 빈 땅을 찾아요
function xmTreeSpot(){
  const L=S.layout&&S.layout.home&&S.layout.home.bld||{},pts=[L.house||HOUSE_POS,L.shop||SHOP_POS,L.hall||HALL_POS,L.bench||BENCH_POS];
  const cx=pts.reduce((a,p)=>a+p.x,0)/pts.length,cz=pts.reduce((a,p)=>a+p.z,0)/pts.length;
  const free=(x,z)=>{const h=hgt(x,z);if(Math.abs(h-LAND)>.15||islandR(x,z)>CUR.R-6||onBridge(x,z)||CUR.mt&&(roadD(x,z)<1.6&&Math.hypot(x,z)>3||Math.hypot(x-CAR_PARK.x,z-CAR_PARK.z)<7.2))return false;
    for(let a=0;a<8;a++){const xx=x+Math.cos(a*.785)*2.6,zz=z+Math.sin(a*.785)*2.6;if(Math.abs(hgt(xx,zz)-LAND)>.2||fenceHit(xx,zz))return false;}
    for(const o of IS.objs){if(!o.col||!o.alive)continue;if(Math.hypot(o.x-x,o.z-z)<o.col+(o.col>=1?5.4:2.8))return false;}return true;};
  for(let r=0;r<16;r+=.8)for(let k=0;k<Math.max(1,Math.round(r*3));k++){const a=k/Math.max(1,Math.round(r*3))*Math.PI*2,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(free(x,z))return{x,z};}
  return{x:0,z:0};}
function xmStarGeo(){const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.22:.5;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
  const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1});g.center();return g;}
function addXmasTree(){
  const P=xmTreeSpot(),g=new THREE.Group(),r=mulberry(1225),bm=xmBulbMats(),bulb=new THREE.SphereGeometry(.075,6,4);
  g.position.set(P.x,LAND,P.z);
  // 받침 · 줄기 · 잎 4단
  const tub=new THREE.Mesh(new THREE.CylinderGeometry(.75,.6,.55,12),lam(0xb83a3a));tub.position.y=.27;g.add(tub);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.75,.06,6,20),lam(0xf6c445));rim.rotation.x=Math.PI/2;rim.position.y=.55;g.add(rim);
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,1.2,8),lam(0x6a4a2a));tr.position.y=.9;g.add(tr);
  const tiers=[[2.3,2.2,1.3],[1.85,2,2.5],[1.4,1.8,3.55],[.9,1.6,4.5]],leaf=[lam(0x2e7a3e),lam(0x3a8a48)],snow=lam(0xf6fbff);
  const winter=seasonKey()==='wi';
  tiers.forEach(([rad,h,y],i)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(rad,h,14),leaf[i%2]);c.position.y=y;g.add(c);
    if(winter){const sc=new THREE.Mesh(new THREE.ConeGeometry(rad*.55,h*.3,14),snow);sc.position.y=y+h*.36;g.add(sc);}});
  const surf=(y)=>{let m=.2;for(const [rad,h,ty] of tiers){const b=ty-h/2,t=ty+h/2;if(y>=b&&y<=t)m=Math.max(m,rad*(t-y)/h);}return m;};/* 가장 바깥쪽 잎 위에 놓아서 장식이 파묻히지 않게 */
  // 금색 장식 줄 (나선)
  const pts=[];for(let i=0;i<=120;i++){const u=i/120,y=1.2+u*4.1,a=u*Math.PI*2*3.2;const rr=surf(y)+.05;pts.push(new THREE.Vector3(Math.cos(a)*rr,y,Math.sin(a)*rr));}
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),200,.04,5),lam(0xf6c445,{emissive:new THREE.Color(0x6a4a10)})));
  // 반짝이는 전구 (나선을 따라)
  for(let i=0;i<70;i++){const u=i/70,y=1.15+u*4.2,a=u*Math.PI*2*4.1+.9;const rr=surf(y)+.06;const m=new THREE.Mesh(bulb,bm[i%bm.length]);m.position.set(Math.cos(a)*rr,y,Math.sin(a)*rr);g.add(m);}
  // 장식 공
  const om=[lam(0xd83a3a),lam(0xf6c445),lam(0x4a7ad8),lam(0xe8e8f0),lam(0xb05ad0)];
  for(let i=0;i<34;i++){const y=1.1+r()*3.9,a=r()*Math.PI*2,rr=surf(y)+.04;const s=new THREE.Mesh(new THREE.SphereGeometry(.11+r()*.05,10,8),om[i%om.length]);s.position.set(Math.cos(a)*rr,y-.06,Math.sin(a)*rr);g.add(s);}
  // 꼭대기 별
  const star=new THREE.Mesh(xmStarGeo(),lam(0xffd84a,{emissive:new THREE.Color(0xffb020),emissiveIntensity:.9}));star.position.y=5.55;g.add(star);XM.star=star;
  // 선물 상자
  const pc=[[0xd83a3a,0xf6f0e0],[0x3a8a5a,0xf6c445],[0x4a7ad8,0xffffff],[0xf6c445,0xd83a3a],[0xb05ad0,0xf6c445],[0xf0f0f0,0x3a8a5a]];
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3,d=1.05+r()*.35,s=.32+r()*.22,[c1,c2]=pc[i%pc.length];const bx=new THREE.Group();bx.position.set(Math.cos(a)*d,s/2,Math.sin(a)*d);bx.rotation.y=r()*3;g.add(bx);
    const b=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),lam(c1));bx.add(b);const rm=lam(c2);
    const r1=new THREE.Mesh(new THREE.BoxGeometry(s*1.02,s*1.02,s*.18),rm);bx.add(r1);const r2=new THREE.Mesh(new THREE.BoxGeometry(s*.18,s*1.02,s*1.02),rm);bx.add(r2);
    for(const sd of[-1,1]){const bw=new THREE.Mesh(new THREE.TorusGeometry(s*.16,s*.05,5,10),rm);bw.position.set(sd*s*.13,s*.55,0);bw.rotation.y=Math.PI/2;bx.add(bw);}}
  curveAll(g);wadd(shadowAll(g,true));XM.tree=g;
  const ll=new THREE.PointLight(0xffd8a0,0,16);ll.position.set(P.x,LAND+3.2,P.z);wadd(ll);XM.light=ll;
  IS.objs.push({kind:'xmastree',x:P.x,z:P.z,col:1.5,alive:true,big:g});
  // 둘레: 지팡이 사탕 기둥 + 기둥 사이 전구 줄
  const N=8,R=4.6,canes=[];
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2+Math.PI/N,x=P.x+Math.cos(a)*R,z=P.z+Math.sin(a)*R;if(Math.abs(hgt(x,z)-LAND)>.25||fenceHit(x,z)){canes.push(null);continue;}
    const c=new THREE.Group();c.position.set(x,LAND,z);
    for(let k=0;k<9;k++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.18,10),k%2?lam(0xd83a3a):lam(0xfaf6f0));s.position.y=.09+k*.18;c.add(s);}
    const hook=new THREE.Mesh(new THREE.TorusGeometry(.22,.09,8,14,Math.PI),lam(0xd83a3a));hook.position.set(.22,1.62,0);c.add(hook);c.rotation.y=-a;
    curveAll(c);wadd(shadowAll(c));IS.objs.push({kind:'deco',x,z,col:.2,alive:true});canes.push({x,z});}
  const lg=new THREE.Group();
  for(let i=0;i<N;i++){const A=canes[i],B=canes[(i+1)%N];if(!A||!B)continue;
    for(let k=1;k<10;k++){const u=k/10,x=lerp(A.x,B.x,u),z=lerp(A.z,B.z,u),y=LAND+1.55-Math.sin(u*Math.PI)*.45;const m=new THREE.Mesh(bulb,bm[(i*9+k)%bm.length]);m.position.set(x,y,z);lg.add(m);}
    const cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(A.x,LAND+1.58,A.z),new THREE.Vector3((A.x+B.x)/2,LAND+.7,(A.z+B.z)/2),new THREE.Vector3(B.x,LAND+1.58,B.z));
    lg.add(new THREE.Mesh(new THREE.TubeGeometry(cv,16,.015,4),lam(0x2a3a2a)));}
  curveAll(lg);wadd(lg);
}
// 건물 문마다 리스와 전구
function xmDoors(){const bm=xmBulbMats(),bulb=new THREE.SphereGeometry(.06,6,4),wr=lam(0x2e7a3e),bow=lam(0xd83a3a),list=[];
  IS.world.traverse(n=>{if(!n.isMesh||!n.geometry||n.geometry.type!=='BoxGeometry')return;const p=n.geometry.parameters;if(p.height<1.2||p.height>2.6||p.depth>.2||p.width<.6||p.width>2)return;list.push(n);});
  for(const d of list){const p=d.geometry.parameters,par=d.parent,dx=d.position.x,dy=d.position.y,dz=d.position.z,sd=dz>=0?1:-1,g=new THREE.Group();
    const w=new THREE.Mesh(new THREE.TorusGeometry(.2,.07,6,16),wr);w.position.set(dx,dy+p.height/2-.38,dz+sd*.08);g.add(w);
    const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),bow);b.position.set(dx,dy+p.height/2-.56,dz+sd*.12);b.scale.set(1.8,1,1);g.add(b);
    const n=Math.max(7,Math.round(p.width*7));for(let i=0;i<=n;i++){const u=i/n,x=dx-p.width/2-.12+u*(p.width+.24),y=dy+p.height/2+.16+Math.sin(u*Math.PI)*.16;const m=new THREE.Mesh(bulb,bm[i%bm.length]);m.position.set(x,y,dz+sd*.1);g.add(m);}
    curveAll(g);par.add(g);}}
// 주민들은 산타 모자
function xmHats(){const red=lam(0xd83a3a),wh=lam(0xfaf8f4);for(const n of IS.npcs||[]){const h=n.m&&n.m.head;if(!h||h.userData.xmas)continue;h.userData.xmas=true;
  const g=new THREE.Group();g.position.set(0,.42,-.02);g.rotation.x=-.25;const c=new THREE.Mesh(new THREE.ConeGeometry(.42,.75,14),red);c.position.y=.32;c.rotation.z=.35;g.add(c);
  const br=new THREE.Mesh(new THREE.TorusGeometry(.43,.09,8,18),wh);br.rotation.x=Math.PI/2;g.add(br);const pp=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),wh);pp.position.set(.26,.64,0);g.add(pp);
  curveAll(g);h.add(g);}}
function addXmas(){XM.mats.length=0;XM.star=XM.light=XM.tree=null;if(!isXmas()||!CUR||!CUR.home)return;try{addXmasTree();xmDoors();xmHats();xmTreeOrnaments();}catch(e){console.warn(e);}}
function updXmas(dt,inside){if(!XM.tree||inside)return;const t=IS.t;
  XM.mats.forEach((m,i)=>{m.emissiveIntensity=.25+.75*Math.max(0,Math.sin(t*2.2+i*1.3));});
  if(XM.star){XM.star.rotation.y+=dt*.8;XM.star.material.emissiveIntensity=.7+.3*Math.sin(t*3);}
  if(XM.light){const night=(IS.lampLights&&IS.lampLights[0]&&IS.lampLights[0].intensity>0);XM.light.intensity=night?1.1+.15*Math.sin(t*4):0;}}
// 섬의 나무마다 반짝이는 오너먼트: 나뭇잎 겉면에 장식 공 · 작은 전구를 달아요 (나무를 흔들면 같이 흔들려요)
function xmTreeOrnaments(){
  const balls=[0xd82a2a,0xf2c43a,0x2a7ad8,0xe8e8f0,0xc83a8a].map(c=>lam(c,{emissive:new THREE.Color(c).multiplyScalar(.18)}));
  const shiny=balls.map(m=>{m.shininess=90;return m;}),bulbs=xmBulbMats(),gB=new THREE.SphereGeometry(.15,10,8),gS=new THREE.SphereGeometry(.08,8,6),gCap=new THREE.CylinderGeometry(.045,.045,.06,6),cap=lam(0xd8c070);
  const rc=new THREE.Raycaster(),c=new THREE.Vector3(),box=new THREE.Box3(),dir=new THREE.Vector3(),from=new THREE.Vector3();let n=0;
  for(const o of IS.objs){if(o.kind!=='tree'||o.palm||!o.alive||!o.mesh)continue;/* 야자수엔 달지 않아요 */const g=o.mesh;g.updateMatrixWorld(true);box.setFromObject(g);if(box.isEmpty())continue;
    const h=box.max.y-box.min.y,r=mulberry(Math.round(o.x*31+o.z*17));const cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2;
    const meshes=[];g.traverse(k=>{if(k.isMesh)meshes.push(k);});const cnt=o.palm?6:11;
    for(let i=0;i<cnt*2&&g.userData.orn!==cnt;i++){
      const y=box.min.y+h*(o.palm?.78+r()*.18:.4+r()*.5),a=r()*Math.PI*2;c.set(cx,y,cz);dir.set(Math.cos(a),-.15,Math.sin(a)).normalize();from.copy(c).addScaledVector(dir,6);
      rc.set(from,dir.clone().negate());const hit=rc.intersectObjects(meshes,false)[0];if(!hit||hit.point.y<box.min.y+h*.3)continue;
      const big=r()<.6,m=new THREE.Mesh(big?gB:gS,big?shiny[Math.floor(r()*shiny.length)]:bulbs[Math.floor(r()*bulbs.length)]);
      const p=g.worldToLocal(hit.point.clone().addScaledVector(dir,big?.08:.04));m.position.copy(p);if(big){const cp=new THREE.Mesh(gCap,cap);cp.position.set(0,.15,0);m.add(cp);}
      m.scale.setScalar(1/(g.scale.x||1));m.userData.isOrn=true;g.add(m);g.userData.orn=(g.userData.orn||0)+1;n++;}}
  return n;}
// 트리에 말 걸기: 캐럴 · 하루 한 번 선물
function xmTreeAct(){sfx('jingle');banner('🎄 메리 크리스마스!','',1800);const k=new Date().toDateString();
  if(S.xmasGift!==k){S.xmasGift=k;S.gold+=200;updHud();save();setTimeout(()=>toast('트리 아래 선물 상자에서 200 G를 찾았어요! 🎁 (내일 또 와요)'),900);}
  else toast(['트리 꼭대기 별이 반짝반짝 ✨','전구가 알록달록 빛나요.','주민들도 산타 모자를 썼네요!'][Math.floor(Math.random()*3)]);}
// 오너먼트가 달린 나무를 흔들면 몇 개씩 떨어져 통통 튀고, 멈추면 주울 수 있어요
const ORN_FALL=[];
function ornDrop(m,cx,cz){const p=new THREE.Vector3();m.getWorldPosition(p);const s=m.getWorldScale(new THREE.Vector3()).x;m.parent.remove(m);IS.world.add(m);m.position.copy(p);m.scale.setScalar(s);
  const a=Math.atan2(p.z-cz,p.x-cx)+rand(-.4,.4),v=rand(.7,1.5);ORN_FALL.push({m,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rand(.5,1.6),b:0,t:-Math.random()*.25,big:m.children.length>0});}
{const _st=shakeTree;shakeTree=function(o){
  const orn=o.mesh&&o.alive?o.mesh.children.filter(k=>k.userData.isOrn):[];if(!orn.length)return _st(o);
  o.shake=.7;orn.sort(()=>Math.random()-.5);for(const m of orn.slice(0,4))ornDrop(m,o.x,o.z);sfx('jingle');pop('오너먼트가 떨어졌다!','#ffe066',o.x,3,o.z);};}
function updOrnFall(dt){for(let i=ORN_FALL.length-1;i>=0;i--){const f=ORN_FALL[i],p=f.m.position;f.t+=dt;if(!f.m.parent){ORN_FALL.splice(i,1);continue;}if(f.t<0)continue;
  f.vy-=11*dt;p.x+=f.vx*dt;p.z+=f.vz*dt;p.y+=f.vy*dt;f.m.rotation.x+=dt*4;f.m.rotation.z+=dt*3;const gy=Math.max(hgt(p.x,p.z),.02)+.14;
  if(p.y<gy){p.y=gy;f.b++;f.vy=Math.abs(f.vy)*.45;f.vx*=.6;f.vz*=.6;if(f.b===1)sfx('pop');
    if(f.b>=3||f.vy<.6){f.m.parent.remove(f.m);ORN_FALL.splice(i,1);/* 작은 전구는 사라지고 장식 공만 주울 수 있어요 */if(f.big)spawnDrop('ornament',p.x,p.z,null);}}}}
{const _uw=updWild;updWild=function(dt){_uw.apply(this,arguments);if(ORN_FALL.length&&IS.mode!=='interior')updOrnFall(Math.min(dt,.05));};}
// 마을을 지을 때마다 크리스마스 장식을 같이 놓아요
{const _bw=buildWorld;buildWorld=function(id){_bw(id);addXmas();};}
