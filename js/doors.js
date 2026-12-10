'use strict';
/* ================= 문 열고 들어가기 · 주민 집 부재 ================= */
// 건물 앞에서 E를 누르면: 카메라가 문 옆으로 비켜서고, 캐릭터가 문 앞으로 걸어가 손잡이를 잡고
// 문을 활짝 연 다음(안쪽 어두운 공간이 보여요) 걸어 들어가며 화면이 바뀌어요.
function findDoorMesh(o){
  if(!IS.world)return null;let best=null,bd=2.2;const wp=new THREE.Vector3();
  IS.world.traverse(n=>{if(!n.isMesh||!n.geometry||n.geometry.type!=='BoxGeometry')return;const p=n.geometry.parameters;
    if(p.height<1.2||p.height>2.6||p.depth>.2||p.width<.6||p.width>2)return;n.getWorldPosition(wp);if(wp.y>2.4)return;
    const d=Math.hypot(wp.x-o.x,wp.z-o.z);if(d<bd){bd=d;best=n;}});
  return best;}
const DOOR_T={walk:.35,reach:.55,open0:.5,open1:1.15,in0:1.2,in1:1.65,fire:1.6,end:2.2};
function doorEnter(o,fn){
  if(IS.doorAnim)return;const P=IS.pl.g.position,door=findDoorMesh(o);
  // 문이 바라보는 방향(바깥쪽): 문 메시가 있으면 그 앞면, 없으면 캐릭터 쪽
  let dp={x:o.x,z:o.z},nx=P.x-o.x,nz=P.z-o.z;
  if(door){const wp=new THREE.Vector3();door.getWorldPosition(wp);dp={x:wp.x,z:wp.z};const q=new THREE.Quaternion();door.getWorldQuaternion(q);const f=new THREE.Vector3(0,0,1).applyQuaternion(q);nx=f.x;nz=f.z;
    if(nx*(o.x-dp.x)+nz*(o.z-dp.z)<0){nx=-nx;nz=-nz;}}
  const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const sx=-nz,sz=nx;
  const front={x:dp.x+nx*.85,z:dp.z+nz*.85};
  // 건물 옆이나 뒤에 서 있으면 벽을 뚫지 않게: 먼저 문 앞쪽으로 빠져나온 뒤 문으로 가요
  const fd=(P.x-dp.x)*nx+(P.z-dp.z)*nz,mid=fd<.9?{x:P.x+nx*(.9-fd),z:P.z+nz*(.9-fd)}:null;
  const dist=(mid?Math.hypot(mid.x-P.x,mid.z-P.z)+Math.hypot(front.x-mid.x,front.z-mid.z):Math.hypot(front.x-P.x,front.z-P.z));
  const A={t:0,o,fn,door,from:{x:P.x,z:P.z},mid,wt:clamp(dist/4.5,DOOR_T.walk,1.6),front,inside:{x:dp.x-nx*.5,z:dp.z-nz*.5},ry:Math.atan2(-nx,-nz),done:false,
    cam:{x:dp.x+nx*5.4+sx*1.8,y:LAND+4.3,z:dp.z+nz*5.4+sz*1.8,lx:dp.x+nx*.3,ly:LAND+1.0,lz:dp.z+nz*.3}};
  if(door){const w=door.geometry.parameters.width,r0=door.rotation.y,ax={x:Math.cos(r0),z:-Math.sin(r0)};
    A.save={x:door.position.x,z:door.position.z,ry:r0};A.hinge={x:door.position.x-ax.x*w/2,z:door.position.z-ax.z*w/2};A.ax=ax;A.w=w;
    const pa=door.geometry.parameters,dk=new THREE.Mesh(new THREE.BoxGeometry(pa.width*.96,pa.height*.97,.02),curveMat(new THREE.MeshBasicMaterial({color:0x241a14})));
    dk.position.copy(door.position);dk.rotation.copy(door.rotation);door.parent.add(dk);A.dark=dk;}
  IS.doorAnim=A;showTool(null);
}
function setDoorOpen(A,u){const d=A.door;if(!d)return;const th=u*1.7,c=Math.cos(th),s=Math.sin(th),vx=A.ax.x*c+A.ax.z*s,vz=-A.ax.x*s+A.ax.z*c;
  d.position.x=A.hinge.x+vx*A.w/2;d.position.z=A.hinge.z+vz*A.w/2;d.rotation.y=A.save.ry+th;}
function updDoorAnim(dt){const A=IS.doorAnim;if(!A)return false;const T=DOOR_T,wt=A.wt||T.walk,sh=t=>t<wt?t*T.walk/wt:t-(wt-T.walk),t0=sh(A.t);A.t+=dt;const t=sh(A.t),tr=A.t,pl=IS.pl,P=pl.g.position;
  const walkTo=(a,b,k)=>{P.x=lerp(a.x,b.x,k);P.z=lerp(a.z,b.z,k);IS.walk+=dt*9;pl.legL.rotation.x=Math.sin(IS.walk)*.55;pl.legR.rotation.x=-Math.sin(IS.walk)*.55;};
  // 1) 문 앞으로 걸어가기
  if(tr<wt&&!A.done){const k=tr/wt;if(A.mid){const d1=Math.hypot(A.mid.x-A.from.x,A.mid.z-A.from.z),d2=Math.hypot(A.front.x-A.mid.x,A.front.z-A.mid.z),s1=d1/(d1+d2||1);
      if(k<s1)walkTo(A.from,A.mid,k/s1);else walkTo(A.mid,A.front,(k-s1)/(1-s1||1));}else walkTo(A.from,A.front,k);
    const vx=(A.mid&&k<.5?A.mid.x:A.front.x)-P.x,vz=(A.mid&&k<.5?A.mid.z:A.front.z)-P.z;if(Math.hypot(vx,vz)>.2){let d2=Math.atan2(vx,vz)-pl.g.rotation.y;d2=Math.atan2(Math.sin(d2),Math.cos(d2));pl.g.rotation.y+=d2*Math.min(1,dt*14);}}
  else{pl.legL.rotation.x*=.8;pl.legR.rotation.x*=.8;}
  if(tr>=wt){let d=A.ry-pl.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));pl.g.rotation.y+=d*Math.min(1,dt*14);}
  // 2) 손잡이 잡기 → 3) 문 활짝 (끼익~ 소리)
  if(t0<T.open0&&t>=T.open0)sfx('door');
  const op=clamp((t-T.open0)/(T.open1-T.open0),0,1);setDoorOpen(A,op<1?.5-.5*Math.cos(op*Math.PI):1);
  const reach=t>T.walk*.8&&t<T.in0;pl.armR.rotation.x=lerp(pl.armR.rotation.x,reach?-1.5:-.2,Math.min(1,dt*12));pl.armL.rotation.x=lerp(pl.armL.rotation.x,-.15,Math.min(1,dt*10));
  pl.body.rotation.x=lerp(pl.body.rotation.x,reach?.12:0,Math.min(1,dt*8));
  // 4) 걸어 들어가기
  if(t>T.in0&&!A.done)walkTo(A.front,A.inside,clamp((t-T.in0)/(T.in1-T.in0),0,1));
  if(t>=T.fire&&!A.done){A.done=true;A.fn();}
  if(t>T.end){if(A.door&&A.save){A.door.position.x=A.save.x;A.door.position.z=A.save.z;A.door.rotation.y=A.save.ry;}
    if(A.dark){A.dark.parent.remove(A.dark);A.dark.geometry.dispose();}pl.body.rotation.x=0;IS.doorAnim=null;restTool();}
  return true;}
// 주민이 집에 있는지 (밖에 나가 있으면 문이 잠겨 있어요)
function resHome(id){const n=(IS.npcs||[]).find(k=>k.id===id);return!n||!!n.inside;}
