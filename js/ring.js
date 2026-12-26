'use strict';
/* ================= 섬 고리: 다섯 섬을 둥글게 잇는 찻길 다리 · 순환 기차 =================
   모든 섬은 큰 원 위의 진짜 자리에 놓여 있어요. 가운데에서 본 각도 t(남쪽=0, 동쪽으로 커짐)와 거리 r로 자리를 나타내요.
   기찻길은 r=120, 찻길은 r=127. 섬 밖에서는 바다 위 다리가 되고, 다리 한가운데를 지나면 다음 섬으로 바뀌어요. */
const RT=120,RW=127,RW_HW=2.1,TAU=Math.PI*2,RING_H=5.4;
const RING_IDS=['home','volcano','ice','bloom','tropical'];
// c: 섬 가운데(고리 좌표), a~b: 길이 땅 위를 지나는 각도, st: 기차가 서는 각도
const RINGI={home:{c:[0,80],a:-.386,b:.4,st:-.075,p:-.2},volcano:{c:[139.6,25.9],a:1.262,b:1.53,st:1.47,p:1.5},ice:{c:[59.8,-94.7],a:2.391,b:2.755,st:2.668,p:2.72},
  bloom:{c:[-61.1,-89],a:3.616,b:3.936,st:3.783,p:3.66},tropical:{c:[-137.7,25.3],a:4.797,b:5.035,st:4.989,p:5.0}};
const RGAPS=RING_IDS.map((id,i)=>{const n=RING_IDS[(i+1)%5],a=RINGI[id].b,b=RINGI[n].a+(i===4?TAU:0);return{from:id,to:n,a,b,m:(a+b)/2};});
const rnorm=t=>((t%TAU)+TAU)%TAU;
const ringC=()=>RINGI[CUR.id].c;
function ringPol(x,z){const c=ringC(),X=x+c[0],Z=z+c[1];return{r:Math.hypot(X,Z),t:rnorm(Math.atan2(X,Z))};}
function ringXZ(t,r){const c=ringC();return{x:Math.sin(t)*r-c[0],z:Math.cos(t)*r-c[1]};}
function ringGap(t){t=rnorm(t);for(const g of RGAPS){const q=t<g.a?t+TAU:t;if(q>g.a&&q<g.b)return{g,u:(q-g.a)/(g.b-g.a)};}return null;}
function ringY(t){const q=ringGap(t);if(!q)return LAND+.05;const s=Math.sin(Math.PI*q.u);return LAND+.05+RING_H*s*s;}
// 지금 각도가 어느 섬 몫인지 (다리 한가운데가 경계)
function ringOwner(t){const q=ringGap(t);if(q)return q.u<.5?q.g.from:q.g.to;t=rnorm(t);for(const id of RING_IDS){const I=RINGI[id];if(t>=I.a&&t<=I.b||t-TAU>=I.a&&t-TAU<=I.b)return id;}return CUR.id;}
/* 길 · 철길이 차지하는 띠까지의 거리 (음수면 안쪽) */
function ringD(x,z){if(!CUR||!RINGI[CUR.id])return 99;const c=ringC(),r=Math.hypot(x+c[0],z+c[1]);if(r<100||r>145)return 99;return Math.max((ringGap(Math.atan2(x+c[0],z+c[1]))?117.6:115.2)-r,r-129.6);}
// 섬 안에서는 길이 지나는 자리를 평평하게 다져요 (예전 공사 · 연못 · 비탈에 막히지 않게)
{const _h=hgt;hgt=function(x,z){const h=_h(x,z);if(HG0||!CUR||!RINGI[CUR.id])return h;const c=ringC(),X=x+c[0],Z=z+c[1],r2=X*X+Z*Z;if(r2<12700||r2>17400)return h;
  if(ringGap(Math.atan2(X,Z)))return h;const r=Math.sqrt(r2),o=Math.max(115.2-r,r-129.6);return o>2.2?h:lerp(LAND,h,sstep(0,2.2,o));};}

// 길을 내느라 메운 땅인지 (연못 · 강 가장자리 색을 칠하지 않게)
function ringLand(x,z){if(ringD(x,z)>1.3)return false;const c=ringC();return !ringGap(Math.atan2(x+c[0],z+c[1]));}

/* ---------- 다리 위 걷기 · 운전 ---------- */
function ringDeck(x,z,w){if(!CUR||!RINGI[CUR.id])return null;const c=ringC(),X=x+c[0],Z=z+c[1],r2=X*X+Z*Z;if(r2<15000||r2>17000)return null;const off=Math.sqrt(r2)-RW;if(Math.abs(off)>=w)return null;const t=Math.atan2(X,Z);return ringGap(t)?{ring:true,w:RW_HW,t,off}:null;}
{const _a=bridgeAt;bridgeAt=(x,z)=>_a(x,z)||ringDeck(x,z,RW_HW);
 const _y=bridgeYAt;bridgeYAt=(x,z)=>{const d=!_a(x,z)&&ringDeck(x,z,RW_HW+.5);return d?ringY(d.t):_y(x,z);};
 const _o=onDeck;onDeck=(x,z)=>_o(x,z)||ringDeck(x,z,RW_HW+.4);
 const _d=deckY;deckY=(b,x,z)=>b.ring?ringY(b.t):_d(b,x,z);
 const _c=deckSideCross;deckSideCross=(a,b,c,d)=>{const p=ringDeck(a,b,RW_HW+.4),q=ringDeck(c,d,RW_HW+.4);if(p||q)return p&&q?false:Math.abs((p||q).off)>RW_HW-.3;return _c(a,b,c,d);};
 const _s=bridgeSide;bridgeSide=(x,z)=>{if(_s(x,z))return true;const c=ringC(),X=x+c[0],Z=z+c[1],r2=X*X+Z*Z;if(r2<13900||r2>17000)return false;const r=Math.sqrt(r2),o=Math.abs(r-RW);if(!(o>=RW_HW&&o<RW_HW+.6)&&Math.abs(r-RT)>1.7)return false;return !!ringGap(Math.atan2(X,Z));};}
// 헤엄 · 배: 다리가 높은 가운데 쪽은 아래로 지나갈 수 있어요
const deckBlocks=(x,z,clear)=>{const b=bridgeAt(x,z);return!!b&&!(b.ring&&ringY(b.t)>clear);};

/* ---------- 고리 모형 (모든 섬에서 함께 써요) ---------- */
const RG={grp:null,ter:{}};
function ringStrip(buf,r0,r1,ta,tb,step,y0,y1){// r0→r1 가로 띠. y0,y1: 각도→높이
  const n=Math.max(1,Math.ceil((tb-ta)*RT/step));for(let i=0;i<n;i++){const a=ta+(tb-ta)*i/n,b=ta+(tb-ta)*(i+1)/n,P=(t,r,y)=>[Math.sin(t)*r,y(t),Math.cos(t)*r],A=P(a,r0,y0),B=P(a,r1,y1),C=P(b,r0,y0),D=P(b,r1,y1);buf.push(...A,...B,...C,...B,...D,...C);}}
function ringMesh(buf,mat,cast){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(buf,3));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<-.01)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=!!cast;return m;}
function ringInst(geo,mat,list,cast){const m=new THREE.InstancedMesh(geo,mat,list.length),d=new THREE.Object3D();list.forEach((o,i)=>{d.position.set(o.x,o.y,o.z);d.rotation.set(0,o.ry||0,0);d.scale.set(o.sx||1,o.sy||1,o.sz||1);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(o.c!=null)m.setColorAt(i,new THREE.Color(o.c));});m.frustumCulled=false;m.castShadow=!!cast;m.receiveShadow=true;return m;}
function buildRing(){
  const g=new THREE.Group(),DS={side:THREE.DoubleSide},as=lam(0x6b6e74,DS),wh=lam(0xf2efe4,DS),ye=lam(0xf4c63a,DS),st=lam(0xd6d0c2,DS),wd=lam(0x8a6844,DS),bl=lam(0xa79c8a,DS),rl=lam(0x59606a,DS),rail=lam(0xe8705c,DS);
  const Y=o=>t=>ringY(t)+o,bufs={as:[],wh:[],ye:[],st:[],wd:[],bl:[],rl:[],rail:[]};
  for(const G of RGAPS){const a=G.a-.004,b=G.b+.004;
    ringStrip(bufs.as,RW-1.62,RW+1.62,a,b,2,Y(.03),Y(.03));for(const s of[-1,1]){ringStrip(bufs.wh,RW+s*1.42-.05,RW+s*1.42+.05,a,b,2,Y(.05),Y(.05));ringStrip(bufs.st,RW+s*1.62,RW+s*2.5,a,b,2,Y(.09),Y(.09));ringStrip(bufs.st,RW+s*2.5,RW+s*2.5,a,b,2,Y(.09),Y(-.45));
      for(const h of[.5,.95])for(const [p,q,u,v] of[[0,0,.05,-.05],[-.05,.05,.05,.05]])ringStrip(bufs.rail,RW+s*2.42+p,RW+s*2.42+q,a,b,2,Y(h+u),Y(h+v));}
    ringStrip(bufs.st,RW-2.5,RW+2.5,a,b,2,Y(-.45),Y(-.45));
    for(let t=a+.012;t<b-.012;t+=.024)ringStrip(bufs.ye,RW-.06,RW+.06,t,t+.012,2,Y(.05),Y(.05));
    ringStrip(bufs.wd,RT-1.5,RT+1.5,a,b,2,Y(.02),Y(.02));for(const s of[-1,1])ringStrip(bufs.wd,RT+s*1.5,RT+s*1.5,a,b,2,Y(.02),Y(-.4));}
  for(const id of RING_IDS){const I=RINGI[id];ringStrip(bufs.bl,RT-1.45,RT+1.45,I.a-.004,I.b+.004,1.5,Y(.04),Y(.04));}
  for(const s of[-.62,.62]){ringStrip(bufs.rl,RT+s-.05,RT+s+.05,0,TAU,1.4,Y(.2),Y(.2));for(const e of[-.05,.05])ringStrip(bufs.rl,RT+s+e,RT+s+e,0,TAU,1.4,Y(.2),Y(.06));}
  const M={as,wh,ye,st,wd,bl,rl,rail};for(const k in bufs)g.add(ringMesh(bufs[k],M[k],k==='as'||k==='wd'));
  const sl=[],po=[],pi=[];for(let i=0;i<820;i++){const t=i/820*TAU;sl.push({x:Math.sin(t)*RT,y:ringY(t)+.08,z:Math.cos(t)*RT,ry:t});}
  g.add(ringInst(new THREE.BoxGeometry(.3,.09,2.2),lam(0x6a4a30),sl));
  for(const G of RGAPS){const n=52;for(let i=0;i<=n;i++){const t=lerp(G.a,G.b,i/n);for(const s of[-1,1])po.push({x:Math.sin(t)*(RW+s*2.42),y:ringY(t)+.5,z:Math.cos(t)*(RW+s*2.42),ry:t});
      if(i%4===2){const y=ringY(t);for(const r of[RW-1.7,RW+1.7,RT-1,RT+1])pi.push({x:Math.sin(t)*r,y:(y-4)/2,z:Math.cos(t)*r,sy:y+3.4});}}}
  g.add(ringInst(new THREE.BoxGeometry(.12,1,.12),rail,po,true));g.add(ringInst(new THREE.CylinderGeometry(.26,.34,1,8),lam(0xc9c2b2),pi,true));
  // 다리 한가운데 아치: 여기를 지나면 다음 섬이에요
  for(const G of RGAPS){const y=ringY(G.m),a=new THREE.Group();a.position.set(Math.sin(G.m)*RW,y,Math.cos(G.m)*RW);a.rotation.y=G.m+Math.PI/2;g.add(a);
    const ar=new THREE.Mesh(new THREE.TorusGeometry(2.75,.2,10,28,Math.PI),lam(0xfff6e4));ar.scale.y=1.5;a.add(ar);
    for(const [s,to,no] of[[-1,G.to],[1,G.from]]){const sg=makeSign('➡ '+ISLANDS[to].name,2.6,.5,'#ffffff','#2a6a8a');sg.position.set(0,3.35,s*.16);if(s<0)sg.rotation.y=Math.PI;a.add(sg);}shadowAll(a);}
  for(const id of RING_IDS)g.add(makeStation(id));
  g.add(buildWater());RG.lights=[[0xffc870,14],[0xffc870,12],[0xffd8a0,16]].map(([c,d])=>{const l=new THREE.PointLight(c,0,d);g.add(l);return l;});IS.lampLights=RG.lights.slice(0,2);homeLight(0,0,LAND+3,0);
  buildTrain(g);curveAll(g);RG.grp=g;}
/* 역: 승강장 · 지붕 · 이름표 (고리 좌표) */
const STA_MID=id=>RINGI[id].st-10.6/RT;
function makeStation(id){const t=STA_MID(id),g=new THREE.Group();g.position.set(Math.sin(t)*117.2,LAND,Math.cos(t)*117.2);g.rotation.y=t+Math.PI/2;// +z: 기차가 가는 쪽, -x: 철길 쪽
  const W=lam(0x8a5a34),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;};
  add(new THREE.BoxGeometry(2.3,.12,13.5),lam(0xd8cdb8),0,.05,0);add(new THREE.BoxGeometry(.22,.13,13.5),lam(0xf4c63a),-1.0,.055,0);
  for(const z of[-3,3])add(new THREE.CylinderGeometry(.09,.1,3,8),W,.75,1.5,z);
  const rf=add(new THREE.BoxGeometry(2.4,.16,8),lam({home:0xe8705c,volcano:0x8a3a2a,ice:0x6ab4e0,bloom:0xf08ab8,tropical:0x3aa88a}[id]),0,3.05,0);rf.rotation.z=-.12;
  add(new THREE.BoxGeometry(.5,.1,2.4),W,.75,.5,0);for(const z of[-.9,.9])add(new THREE.BoxGeometry(.4,.42,.12),W,.75,.26,z);
  const next=RING_IDS[(RING_IDS.indexOf(id)+1)%5],nm=ISLANDS[id].name;
  for(const s of[1,-1]){const b=makeSign(`🚉 ${nm}역`,2.6,.56,'#ffffff','#2a5a48');b.position.set(s*.06,2.5,0);b.rotation.y=s*Math.PI/2;g.add(b);const n=makeSign(`다음 역 ➡ ${ISLANDS[next].name}`,2,.32,'#fff8ea','#7a5a3a');n.position.set(s*.06,2.02,0);n.rotation.y=s*Math.PI/2;g.add(n);}
  return shadowAll(g,true);}

/* ---------- 바다: 고리 전체를 한 장으로 (섬이 바뀌어도 물결이 이어져요) ---------- */
function buildWater(){const N=226,g=new THREE.PlaneGeometry(482,482,N,N);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,f=(k,v)=>g.setAttribute(k,new THREE.Float32BufferAttribute(new Float32Array(n*v),v));
  f('color',3);f('aAmp',1);f('aH',1);const C=g.attributes.color,d=new THREE.Color(0x2f7894);for(let i=0;i<n;i++){C.setXYZ(i,d.r,d.g,d.b);g.attributes.aAmp.setX(i,.28);g.attributes.aH.setX(i,-2.6);}
  const m=new THREE.Mesh(g,waveMat(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.9,shininess:90,specular:0x8fc8d0})));m.renderOrder=1;RG.wKey={};return RG.water=m;}
// 섬 둘레의 얕은 바다색 · 거품: 땅 모양이 바뀌었을 때만 다시 칠해요 (CUR 섬 기준)
function waterOwn(id){const key=JSON.stringify(S.tiles&&S.tiles[id]||0);if(RG.wKey[id]===key)return;RG.wKey[id]=key;
  const g=RG.water.geometry,p=g.attributes.position,A=g.attributes,c=ringC(),R=CUR.R+27,shc=new THREE.Color(CUR.cone?0x4aa8a8:0x5fbcb4),dp=new THREE.Color(0x2f7894),fo=new THREE.Color(0xd8efe6),o=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i)-c[0],z=p.getZ(i)-c[1];if(x>R||x<-R||z>R||z<-R)continue;const r=islandR(x,z);if(r>CUR.R+20)continue;const h=hgt(x,z);
    A.aAmp.setX(i,r<CUR.R?.02:.04+.24*sstep(-.3,-2.4,h));A.aH.setX(i,r<CUR.R-1?-5:h);o.copy(shc).lerp(dp,sstep(-.5,-2.4,h));if(h>-.4&&h<-.1)o.lerp(fo,.35);A.color.setXYZ(i,o.r,o.g,o.b);}
  A.aAmp.needsUpdate=A.aH.needsUpdate=A.color.needsUpdate=true;}
/* 밤 불빛은 우리 섬 자리에 늘 같은 개수로 있어요 (개수가 바뀌면 화면이 멈칫해요) */
function homeLight(i,x,y,z){const l=RG.lights[i],c=RINGI.home.c;l.position.set(x+c[0],y,z+c[1]);return l;}

/* ---------- 이웃 섬: 실제 섬과 똑같은 모습으로 남겨 둬요 ---------- */
RG.tw={};
function dropTwin(id){const t=RG.tw[id];if(!t)return;for(const g of[t.g,t.raw])if(g){RG.grp.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();});}delete RG.tw[id];}
// 계절마다 색이 바뀌는 재질은 그 섬의 색으로 따로 떠 둬요
function twinMat(m,F){const M=IS.M;if(!(M.leaf.includes(m)||m===M.blossom||m===M.cedar||m===M.palmL||m===M.cedarSnow))return m;let c=F.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.userData={curved:true};F.set(m,c);}return c;}
function toTwin(id){
  const raw=IS.world,F=new Map(),kill=[];IS.sc.remove(raw);IS.world=null;dropTwin(id);
  raw.traverse(o=>{if(o.userData.noTwin||o===IS.ocean||o.isLight||IS.sailing&&o===IS.boat)kill.push(o);});for(const o of kill){if(o.parent)o.parent.remove(o);o.traverse(q=>{if(q.geometry)q.geometry.dispose();});}
  raw.traverse(o=>{if(o.material){o.material=Array.isArray(o.material)?o.material.map(m=>twinMat(m,F)):twinMat(o.material,F);o.castShadow=false;}});
  // 땅: 물 밑은 빼고, 이 섬의 색으로
  const u={};for(const k in GROUND.u){const v=GROUND.u[k].value;u[k]={value:v.isColor?v.clone():v};}
  const T=IS.ter,g=T.geometry,ix=g.index.array,y=g.attributes.position,ni=[];for(let i=0;i<ix.length;i+=3)if(y.getY(ix[i])>-.6||y.getY(ix[i+1])>-.6||y.getY(ix[i+2])>-.6)ni.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(ni);T.material=groundMat(u);T.userData.whole=true;
  raw.position.set(RINGI[id].c[0],0,RINGI[id].c[1]);RG.grp.add(raw);RG.tw[id]={g:null,raw,F,u,season:seasonKey(),job:bakeTwin(id,raw)};}
// 재질이 같은 조각끼리 합쳐서 가볍게 만들어요. 한 번에 조금씩 해서 멈칫하지 않아요
function* bakeTwin(id,raw){
  raw.updateMatrixWorld(true);const inv=raw.matrixWorld.clone().invert(),out=new THREE.Group(),B=new Map(),mv=[],v=new THREE.Vector3(),nm=new THREE.Matrix3();out.position.copy(raw.position);
  const vis=o=>{for(;o&&o!==raw;o=o.parent)if(!o.visible)return false;return true;};const L=[];raw.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&vis(o))L.push(o);});let k=0;
  for(const o of L){const m=o.material,g=o.geometry;
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(m)||o.userData.whole||!g.attributes.normal||g.morphAttributes&&g.morphAttributes.position){mv.push(o);continue;}
    if(!g.boundingSphere)g.computeBoundingSphere();const X=inv.clone().multiply(o.matrixWorld);if(g.boundingSphere.radius*X.getMaxScaleOnAxis()<.09)continue;
    let b=B.get(m);if(!b)B.set(m,b={L:[],n:0,i:0});const at=g.attributes.position,dr=g.drawRange,cnt=g.index?g.index.count:at.count;b.L.push([g,X]);b.n+=at.count;b.i+=cnt;if(++k%150===0)yield;}
  for(const [m,b] of B){const P=new Float32Array(b.n*3),N=new Float32Array(b.n*3),U=m.map?new Float32Array(b.n*2):null,C=m.vertexColors?new Float32Array(b.n*3).fill(1):null,I=new Uint32Array(b.i);let vo=0,io=0,w=0;
    for(const [g,X] of b.L){const p=g.attributes.position,q=g.attributes.normal,t=g.attributes.uv,c=g.attributes.color;nm.getNormalMatrix(X);
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(X);const j=(vo+i)*3;P[j]=v.x;P[j+1]=v.y;P[j+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[j]=v.x;N[j+1]=v.y;N[j+2]=v.z;if(U&&t){U[(vo+i)*2]=t.getX(i);U[(vo+i)*2+1]=t.getY(i);}if(C&&c){C[j]=c.getX(i);C[j+1]=c.getY(i);C[j+2]=c.getZ(i);}}
      const n=g.index?g.index.count:p.count,fl=X.determinant()<0;for(let i=0;i<n;i+=3){const a=g.index?g.index.getX(i):i,d=g.index?g.index.getX(i+1):i+1,e=g.index?g.index.getX(i+2):i+2;I[io+i]=vo+a;I[io+i+1]=vo+(fl?e:d);I[io+i+2]=vo+(fl?d:e);}
      vo+=p.count;io+=n;w+=p.count;if(w>2500){w=0;yield;}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)G.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(I,1));out.add(new THREE.Mesh(G,m));yield;}
  for(const o of mv){const X=inv.clone().multiply(o.matrixWorld);o.parent.remove(o);X.decompose(o.position,o.quaternion,o.scale);out.add(o);}
  const t=RG.tw[id];if(!t||t.raw!==raw)return;RG.grp.remove(raw);raw.traverse(o=>{if(o.geometry)o.geometry.dispose();});t.raw=null;t.g=out;RG.grp.add(out);}
function twinStep(ms){const t0=performance.now();for(const id in RG.tw){const t=RG.tw[id];while(t.job){if(t.job.next().done)t.job=null;if(performance.now()-t0>ms)return;}}}
// 게임을 켤 때 이웃 섬을 한 번씩 만들어 둬요
function preTwins(start){RG.pre=true;const arr=IS.arrivedBy;try{for(const id of RING_IDS)if(id!==start){buildWorld(id);}clearWorld(start);twinStep(1e9);}catch(e){console.warn('twin',e);}finally{RG.pre=false;IS.arrivedBy=arr;}}
function twinSeason(){const t=RG.tw.home;if(!t)return;const keep=CUR;CUR=ISLANDS.home;const sk=seasonKey();if(t.season!==sk){t.season=sk;const L=SEASON_LOOK[sk],M=IS.M,c=(m,h)=>{const f=t.F.get(m);if(f)f.color.setHex(h);};L.leaf.forEach((h,i)=>c(M.leaf[i],h));c(M.blossom,L.blossom);c(M.cedar,L.cedar);c(M.palmL,sk==='wi'?0x8ab88a:0x58b85a);if(t.F.get(M.cedarSnow))t.F.get(M.cedarSnow).visible=sk==='wi';
    t.u.gGrassA.value.setHex(L.grass[0]);t.u.gGrassB.value.setHex(L.grass[1]);t.u.gSand.value.setHex(L.sand);}CUR=keep;}
function addRing(){
  dropTwin(CUR.id);twinSeason();if(RG.pre)return;
  const c=ringC();RG.grp.position.set(-c[0],0,-c[1]);wadd(RG.grp);
  const s=ringXZ(STA_MID(CUR.id),117.2);IS.objs.push({kind:'station',x:s.x,z:s.z,y:LAND,alive:true});addLabel(`🚉 ${CUR.name}역 · 섬 순환 기차`,s.x,LAND+4.1,s.z);
  for(const dz of[-3,3]){const q=ringXZ(STA_MID(CUR.id)+dz/117,116.45);IS.objs.push({kind:'deco',x:q.x,z:q.z,col:.18,alive:true});}
  // 주차 표지판: 차가 어디 있든 여기로 부를 수 있어요
  const p=CUR.home?{x:CAR_PARK.x-1.5,z:CAR_PARK.z-1.6}:ringXZ(RINGI[CUR.id].p,130);
  if(!CUR.home){const g=wadd(new THREE.Group());g.position.set(p.x,hgt(p.x,p.z),p.z);const po=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,6),IS.M.dark);po.position.y=.75;g.add(po);const sg=makeSign('P 차 부르는 곳',1.5,.4,'#ffffff','#2a5ab0');sg.position.set(0,1.55,.06);g.add(sg);curveAll(g);shadowAll(g);}
  IS.objs.push({kind:'carcall',x:p.x,z:p.z,y:LAND,alive:true});}
function parkSpot(){if(CUR.home)return{x:CAR_PARK.x,z:CAR_PARK.z,ry:CAR_PARK.ry};const t=RINGI[CUR.id].p-3/RT,q=ringXZ(t,128);return{x:q.x,z:q.z,ry:t+Math.PI/2};}
const carIsl=()=>S.car&&S.car.isl||'home';
function callCar(){if(IS.drive)return;const p=parkSpot();if(carIsl()===CUR.id&&S.car&&Math.hypot(S.car.x-p.x,S.car.z-p.z)<1){toast('차가 바로 옆에 있어요!');return;}
  S.car=Object.assign(p,{isl:CUR.id});if(IS.car&&IS.carObj){IS.car.position.y=LAND;poseCar(1);}else spawnCar();splash3(p.x,p.z,8,false,.6,1);sfx('pop');engine(false);toast('🚗 차를 불러왔어요!');save();}

/* ---------- 순환 기차 ---------- */
const TR={t:RINGI.home.st-1.1,v:0,wait:0,next:'home',at:null,g:null,cars:[],smoke:[]},TR_OFF=[2.3,7,11.5,16],TR_LEN=18.4,TRAIN_OUT={kind:'trainoff',x:0,z:0,alive:true};
function buildTrain(par){TR.cars=[];const L=c=>lam(c),K=L(0x2c3038),Gd=L(0xe8b84a),R=L(0xc83a32),G=L(0x2f7a58);
  const wheels=(g,zs,r)=>{for(const z of zs)for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.12,18),K);w.rotation.z=Math.PI/2;w.position.set(s*.66,r+.2,z);g.add(w);const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.35,r*.35,.16,10),Gd);h.rotation.z=Math.PI/2;h.position.copy(w.position);g.add(h);const sp=new THREE.Mesh(new THREE.BoxGeometry(.14,r*1.7,.07),R);w.add(sp);sp.rotation.z=Math.PI/2;(g.userData.w=g.userData.w||[]).push(w);w.userData.r=r;}};
  const A=(g,ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;};
  {const g=new THREE.Group();A(g,new THREE.BoxGeometry(1.5,.24,4.4),K,0,.72,0);const b=A(g,new THREE.CylinderGeometry(.62,.62,2.6,24),G,0,1.45,.75);b.rotation.x=Math.PI/2;for(const z of[-.4,.5,1.4]){const q=A(g,new THREE.TorusGeometry(.63,.04,8,28),Gd,0,1.45,z);}
    const f=A(g,new THREE.CylinderGeometry(.58,.62,.14,24),K,0,1.45,2.1);f.rotation.x=Math.PI/2;const lp=A(g,new THREE.SphereGeometry(.17,14,10),glowMat(0xfff6d8,0xffe9a0),0,1.5,2.22);lp.scale.z=.6;
    A(g,new THREE.CylinderGeometry(.17,.14,.7,14),K,0,2.3,1.6);A(g,new THREE.CylinderGeometry(.27,.18,.24,14),R,0,2.7,1.6);A(g,new THREE.SphereGeometry(.24,14,10),Gd,0,2.06,.6);
    A(g,new THREE.BoxGeometry(1.5,1,1.4),R,0,1.34,-1.35);for(const x of[-.68,.68])for(const z of[-1.98,-.72])A(g,new THREE.BoxGeometry(.12,1,.12),R,x,2.3,z);A(g,new THREE.BoxGeometry(1.8,.13,1.75),K,0,2.84,-1.35);
    const cw=A(g,new THREE.ConeGeometry(.95,.6,4),R,0,.55,2.25);cw.rotation.y=Math.PI/4;cw.scale.z=.6;wheels(g,[-1.3,-.35],.5);wheels(g,[.75,1.45],.32);TR.cars.push(g);}
  [[0x3a78b8,false],[0xe8a03a,true],[0x5a9a5a,true]].forEach(([c,roof])=>{const g=new THREE.Group(),B=L(c),W=L(0xc99a62);A(g,new THREE.BoxGeometry(1.6,.2,4),K,0,.72,0);for(const s of[-1,1]){A(g,new THREE.BoxGeometry(.1,.62,4),B,s*.78,1.12,0);A(g,new THREE.BoxGeometry(.13,.08,4.04),L(0xfff6e4),s*.78,1.45,0);A(g,new THREE.BoxGeometry(1.6,.62,.1),B,0,1.12,s*1.95);}
    for(const z of[-1.2,0,1.2]){A(g,new THREE.BoxGeometry(1.3,.1,.5),W,0,1.0,z);A(g,new THREE.BoxGeometry(1.3,.45,.08),W,0,1.24,z-.28);}
    if(roof){for(const s of[-1,1])for(const z of[-1.9,0,1.9])A(g,new THREE.BoxGeometry(.08,1.2,.08),L(0xfff6e4),s*.76,2.05,z);const r=A(g,new THREE.CylinderGeometry(1.05,1.05,4.3,20,1,false,-Math.PI/2,Math.PI),B,0,2.2,0);r.rotation.set(-Math.PI/2,0,0);r.scale.z=.5;r.position.y=2.62;}
    A(g,new THREE.BoxGeometry(.14,.1,.5),K,0,.72,2.2);wheels(g,[-1.25,1.25],.3);TR.cars.push(g);});
  TR.g=new THREE.Group();for(const c of TR.cars){shadowAll(c);TR.g.add(c);}par.add(TR.g);
  TR.smoke=[];for(let i=0;i<10;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),basic(0xffffff,{transparent:true,opacity:0,depthWrite:false}));s.userData.l=1;TR.g.add(s);TR.smoke.push(s);}}
function poseTrain(){TR.cars.forEach((c,i)=>{const t=TR.t-TR_OFF[i]/RT,y=ringY(t),e=1.6/RT;c.position.set(Math.sin(t)*RT,y,Math.cos(t)*RT);c.rotation.order='YXZ';c.rotation.y=t+Math.PI/2;c.rotation.x=-Math.atan2(ringY(t+e)-ringY(t-e),3.2);for(const w of c.userData.w)w.rotation.x=TR.roll/w.userData.r;});}
function toot(v=.05){if(!S.sound||!AC)return;try{const t=AC.currentTime;for(const [d,l] of[[0,.28],[.38,.6]])for(const f of[392,466,587]){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.04);g.gain.setValueAtTime(v,t+d+l-.08);g.gain.linearRampToValueAtTime(0,t+d+l);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+l+.02);}}catch(e){}}
const trNear=()=>{const P=IS.pl.g.position,c=ringC(),x=Math.sin(TR.t)*RT-c[0],z=Math.cos(TR.t)*RT-c[1];return Math.hypot(P.x-x,P.z-z);};
function moveTrain(dt){
  TR.roll=(TR.roll||0)+TR.v*dt;
  if(TR.at){TR.wait-=dt;TR.v=0;if(TR.wait<=0){TR.next=RING_IDS[(RING_IDS.indexOf(TR.at)+1)%5];if(IS.rail||trNear()<45)toot();if(IS.rail)toast(`🚂 출발! 다음 역은 ${ISLANDS[TR.next].name}역이에요.`);TR.at=null;}}
  else{const d=rnorm(RINGI[TR.next].st-TR.t)*RT;let vm=Math.min(16,Math.sqrt(2*3.2*d)+.25);
    // 철길 위에 사람이 있으면 멈춰서 기다려요
    if(!IS.rail&&IS.mode!=='interior'){const P=IS.pl.g.position,q=ringPol(P.x,P.z),ah=rnorm(q.t-TR.t)*RT;if(Math.abs(q.r-RT)<2&&ah<14){vm=0;if(!TR.warn){TR.warn=1;toot(.07);toast('🚂 뿌뿌! 기차가 지나가요. 철길에서 비켜 주세요!');}}else TR.warn=0;}
    TR.v=TR.v<vm?Math.min(vm,TR.v+3.4*dt):Math.max(vm,TR.v-14*dt);TR.t=rnorm(TR.t+TR.v*dt/RT);
    if(d<.12||d>TAU*RT-2&&TR.v<1){TR.t=rnorm(RINGI[TR.next].st);TR.at=TR.next;TR.wait=IS.rail?9:13;TR.v=0;if(IS.rail)toast(`🚉 ${ISLANDS[TR.at].name}역이에요. E를 누르면 내려요. 그냥 있으면 다음 역으로 가요.`);else if(TR.at===CUR.id&&trNear()<60)toot(.03);}}
  poseTrain();
  TR.st=(TR.st||0)-dt;for(const s of TR.smoke){const u=s.userData;if(u.l>=1){if(TR.st<=0){TR.st=TR.v>1?.16:.6;const t=TR.t-.7/RT;s.position.set(Math.sin(t)*RT,ringY(t)+2.95,Math.cos(t)*RT);u.l=0;}}else{u.l+=dt*.75;s.position.y+=dt*1.5;s.scale.setScalar(.7+u.l*2);s.material.opacity=.62*(1-u.l);}}
}
function trainPush(){// 기차 몸체와 겹치면 옆으로 비켜나요
  const hit=(x,z,m)=>{const q=ringPol(x,z),bk=rnorm(TR.t-q.t+.5/RT)*RT;if(bk>TR_LEN+.5)return null;const o=q.r-RT;if(Math.abs(o)>=m)return null;return ringXZ(q.t,RT+(o<0?-m:m));};
  if(!IS.rail){const P=IS.pl.g.position;if(IS.drive){const h=hit(S.car.x,S.car.z,1.75);if(h){S.car.x=h.x;S.car.z=h.z;IS.carSpd=0;}}else if(!IS.cable&&!IS.swim&&!IS.sailing){const h=hit(P.x,P.z,1.3);if(h){P.x=h.x;P.z=h.z;}}}
  if(IS.car&&!IS.drive){const h=hit(S.car.x,S.car.z,2.6);if(h){S.car.x=h.x;S.car.z=h.z;poseCar(1);}}
  for(const n of IS.npcs.concat(IS.animals)){const h=hit(n.x,n.z,1.6);if(h){n.x=h.x;n.z=h.z;n.tx=h.x;n.tz=h.z;}}}
function trainUse(){// 역에서 E
  if(TR.at===CUR.id){setSit(false);IS.keys.clear();showTool(null);IS.rail=true;IS.sit=true;TR.wait=Math.min(TR.wait,2.5);TR.v=0;sfx('pop');toast('🚂 기차에 탔어요! 섬을 한 바퀴 돌아요. 화면을 돌려 경치를 구경해요.');if(IS.follower)toast(`🚂 ${IS.follower.def.name}도 함께 탔어요!`);return;}
  const d=rnorm(RINGI[CUR.id].st-TR.t)*RT;if(d>95){TR.at=null;TR.next=CUR.id;TR.t=rnorm(RINGI[CUR.id].st-95/RT);TR.v=16;}else{TR.at=null;TR.next=CUR.id;}
  toot(.03);toast('🔔 기차를 불렀어요! 곧 도착해요. 승강장에서 기다려 주세요.');}
function trainOff(){if(!IS.rail||!TR.at)return;const id=TR.at;if(id!==CUR.id)ringSwitchNow(id);leaveRides();const q=ringXZ(STA_MID(id),117.4),P=IS.pl.g.position;P.set(q.x,LAND,q.z);IS.pl.g.rotation.y=STA_MID(id)-Math.PI;if(IS.follower){IS.follower.x=q.x+.6;IS.follower.z=q.z+.6;}TR.wait=Math.max(TR.wait,5);sfx('pop');toast(`🚉 ${CUR.name}에 내렸어요!`);save();}
function updRail(dt){moveTrain(dt);const c=TR.cars[1],o=ringC(),P=IS.pl.g.position;P.set(c.position.x-o[0]-Math.sin(c.rotation.y)*.0,c.position.y+.78,c.position.z-o[1]);IS.pl.g.rotation.set(c.rotation.x,c.rotation.y,0,'YXZ');IS.walk=0;TRAIN_OUT.x=P.x;TRAIN_OUT.z=P.z;TRAIN_OUT.ok=!!TR.at;}

/* ---------- 다음 섬으로 넘어가기 ---------- */
function ringSwitchNow(id){
  const from=CUR.id,a=RINGI[from].c,b=RINGI[id].c,dx=a[0]-b[0],dz=a[1]-b[1],P=IS.pl.g.position,k={sail:IS.sailing,rail:IS.rail,drive:IS.drive,ride:IS.ride,bp:IS.boatPos&&{...IS.boatPos},by:IS.boatYaw,bs:IS.boatSpd,cs:IS.carSpd,sit:IS.sit,ry:IS.pl.g.rotation.clone(),x:P.x+dx,y:P.y,z:P.z+dz};
  if(IS.build&&typeof setBuild==='function')setBuild(null);try{endPlace(true);}catch(e){}
  if(k.drive){S.car.x+=dx;S.car.z+=dz;S.car.isl=id;}
  IS.arrivedBy=k.sail?'boat':null;RG.keep=true;try{buildWorld(id);}finally{RG.keep=false;}
  Object.assign(IS,{sailing:k.sail,rail:k.rail,drive:k.drive,ride:k.ride,sit:k.sit,carSpd:k.cs});P.set(k.x,k.y,k.z);IS.pl.g.rotation.copy(k.ry);
  if(k.sail){IS.boatPos={x:k.bp.x+dx,z:k.bp.z+dz};IS.boatYaw=k.by;IS.boatSpd=k.bs;IS.boat.position.x=IS.boatPos.x;IS.boat.position.z=IS.boatPos.z;IS.boat.rotation.y=k.by;}
  if(k.drive&&IS.car)IS.car.position.y=k.y-.4;
  shiftPts(dx,dz);for(const o of[IS.sky,IS.stars,IS.sun,IS.sun.target])if(o){o.position.x+=dx;o.position.z+=dz;}IS.ocean.position.set(Math.round(P.x/20)*20,-.14,Math.round(P.z/20)*20);
  for(const p of IS.P3)if(p.m.parent===IS.sc){p.m.position.x+=dx;p.m.position.z+=dz;}for(const q of IS.rings){q.m.position.x+=dx;q.m.position.z+=dz;}
  IS.cam.position.x+=dx;IS.cam.position.z+=dz;if(IS.look){IS.look.x+=dx;IS.look.z+=dz;}if(IS.follower){IS.follower.x=P.x+.8;IS.follower.z=P.z+.8;}
  if(typeof sendPresence==='function')sendPresence(true);save();}
function ringWant(){const P=IS.pl.g.position;
  if(IS.sailing){const c=ringC(),X=P.x+c[0],Z=P.z+c[1],D=id=>Math.hypot(X-RINGI[id].c[0],Z-RINGI[id].c[1])-ISLANDS[id].R;let b=CUR.id,bd=D(CUR.id)-6;for(const id of RING_IDS)if(D(id)<bd){bd=D(id);b=id;}return b;}
  if(IS.rail)return ringOwner(TR.t-TR_OFF[1]/RT);if(IS.swim||IS.ride||IS.cable)return CUR.id;const d=ringDeck(P.x,P.z,RW_HW+.5);if(!d)return CUR.id;const q=ringGap(d.t);return Math.abs(q.u-.5)<.012?CUR.id:ringOwner(d.t);}
function updRing(dt){
  if(!IS.rail)moveTrain(dt);trainPush();
  // 둥근 길을 따라 화면도 함께 돌아요
  {const P=IS.pl.g.position,on=IS.rail||!IS.swim&&!IS.sailing&&!!ringDeck(P.x,P.z,RW_HW+.4);if(on){const t=ringPol(P.x,P.z).t;if(RG.pt!=null){let d=t-RG.pt;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.1&&!IS.dragging)IS.yaw+=d;}RG.pt=t;}else RG.pt=null;}
  twinStep(2.5);for(const id in RG.tw){const t=RG.tw[id],g=t.g||t.raw,c=RINGI[id].c,o=ringC(),C=IS.cam.position;g.visible=Math.hypot(C.x+o[0]-c[0],C.z+o[1]-c[1])-ISLANDS[id].R<240;}
  if(B||F.mode!=='idle'||IS.mode==='interior'||IS.fainted||IS.doorAnim)return;
  const w=ringWant();if(w!==CUR.id){ringSwitchNow(w);banner(CUR.name,IS.rail?'기차 여행 중':'',1500);}}
/* 친구에게 가기: 기차로 그 섬 역까지 바로 */
function trainTo(id){if(!ISLANDS[id]||id===CUR.id||B||F.mode!=='idle'||IS.mode==='interior'){toast('지금은 갈 수 없어요. 밖으로 나와서 다시 눌러 주세요.');return;}
  leaveRides();IS.sailing=false;toot();fade(()=>{ringSwitchNow(id);const q=ringXZ(STA_MID(id),117.4),P=IS.pl.g.position;P.set(q.x,LAND,q.z);IS.pl.g.rotation.y=STA_MID(id)-Math.PI;IS.cam.position.set(P.x,12,P.z+12);save();toast(`🚉 기차를 타고 ${CUR.name}역에 도착했어요!`);},900);}
{const _b=buildWorld;buildWorld=function(id){const r=_b.apply(this,arguments);try{addRing();}catch(e){console.warn('ring',e);}return r;};}
