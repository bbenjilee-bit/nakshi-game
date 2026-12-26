'use strict';
/* ================= 다른 섬의 작업대 =================
   여행 간 섬에도 부두 가까이에 작업대가 있어요. 우리 섬 작업대와 똑같이 도구와 가구를 만들 수 있어요. */
function makeBenchMesh(M){const b=new THREE.Group();
  const top=new THREE.Mesh(new THREE.BoxGeometry(2.4,.24,1.3),M.wood);top.position.y=1.0;b.add(top);
  for(const [dx,dz] of[[-1,-.5],[1,-.5],[-1,.5],[1,.5]]){const lg=new THREE.Mesh(new THREE.BoxGeometry(.18,1,.18),M.wood2);lg.position.set(dx,.5,dz);b.add(lg);}
  const shelf=new THREE.Mesh(new THREE.BoxGeometry(2.1,.08,1),M.wood2);shelf.position.y=.32;b.add(shelf);
  const saw=new THREE.Mesh(new THREE.BoxGeometry(.8,.04,.25),M.iron);saw.position.set(-.5,1.15,.1);saw.rotation.y=.4;b.add(saw);
  const ham=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.42),M.roof);ham.position.set(.6,1.2,-.1);b.add(ham);
  const vise=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),M.gold);vise.position.set(1.05,1.25,.4);b.add(vise);
  // 여행용: 천막 지붕
  for(const sx of[-1.15,1.15]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.3,6),M.wood2);p.position.set(sx,1.15,-.55);b.add(p);}
  const cl=new THREE.Mesh(new THREE.BoxGeometry(2.6,.05,1.6),lam(0x3a8ac8));cl.position.set(0,2.3,-.1);cl.rotation.x=.18;b.add(cl);
  for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,.22,3),lam(i%2?0xf6f0e0:0x3a8ac8));f.position.set(-1.1+i*.44,2.13,.68);f.rotation.x=Math.PI;b.add(f);}
  return shadowAll(b,true);}
function addTravelBench(){if(!CUR||CUR.home)return;
  const z0=(CUR.pier0||0)-3,free=(x,z)=>{if(Math.abs(x)<3.2||Math.abs(hgt(x,z)-LAND)>.12||islandR(x,z)>CUR.R-2.5||roadD(x,z)<1.9||onPier(x,z)||onBridge(x,z))return false;
    for(const [dx,dz] of[[1.4,.8],[-1.4,.8],[1.4,-.8],[-1.4,-.8]])if(Math.abs(hgt(x+dx,z+dz)-LAND)>.15)return false;
    for(const o of IS.objs){if(!o.col||!o.alive)continue;if(Math.hypot(o.x-x,o.z-z)<o.col+2.2)return false;}return true;};
  let P=null;for(let r=2.5;r<22&&!P;r+=.7)for(let k=0;k<16;k++){const a=k/16*Math.PI*2,x=Math.cos(a)*r+(k%2?3:-3),z=z0-Math.abs(Math.sin(a))*r;if(free(x,z)){P={x,z};break;}}
  if(!P)return;
  const b=makeBenchMesh(IS.M);curveAll(b);b.position.set(P.x,LAND,P.z);b.rotation.y=Math.atan2(-P.x,(CUR.pier0||0)-P.z)+Math.PI;wadd(b);
  IS.objs.push({kind:'tbench',x:P.x,z:P.z,y:LAND,alive:true,col:1.4});addLabel('🔨 작업대',P.x,LAND+2.8,P.z);}
// 다른 섬 작업대에서는 우리 섬 작업대를 아직 안 지었어도 바로 만들 수 있어요
function openTravelBench(){const had=S.bench;S.bench=true;try{openBench();}finally{S.bench=had;}}
{const _bw=buildWorld;buildWorld=function(id){_bw(id);try{addTravelBench();}catch(e){console.warn(e);}};}
