'use strict';
/* ================= 문 열고 들어가기 · 주민 집 부재 ================= */
// 건물 앞에서 E를 누르면: 문 쪽으로 돌아서서 손을 뻗어 문을 열고, 한 걸음 들어가며 화면이 바뀌어요.
function findDoorMesh(o){
  if(!IS.world)return null;let best=null,bd=2.2;const wp=new THREE.Vector3();
  IS.world.traverse(n=>{if(!n.isMesh||!n.geometry||n.geometry.type!=='BoxGeometry')return;const p=n.geometry.parameters;
    if(p.height<1.2||p.height>2.6||p.depth>.2||p.width<.6||p.width>2)return;n.getWorldPosition(wp);if(wp.y>2.4)return;
    const d=Math.hypot(wp.x-o.x,wp.z-o.z);if(d<bd){bd=d;best=n;}});
  return best;}
function doorEnter(o,fn){
  if(IS.doorAnim)return;const P=IS.pl.g.position,door=findDoorMesh(o);
  const ry=Math.atan2(o.x-P.x,o.z-P.z);
  const A={t:0,o,fn,door,ry,from:{x:P.x,z:P.z},done:false};
  if(door){const w=door.geometry.parameters.width,r0=door.rotation.y,ax={x:Math.cos(r0),z:-Math.sin(r0)};
    A.save={x:door.position.x,z:door.position.z,ry:r0};
    // 문이 열리면 안쪽 어두운 공간이 보여요
    {const pa=door.geometry.parameters,dk=new THREE.Mesh(new THREE.BoxGeometry(pa.width*.96,pa.height*.97,.02),curveMat(new THREE.MeshBasicMaterial({color:0x2a2018})));dk.position.copy(door.position);dk.rotation.copy(door.rotation);door.parent.add(dk);A.dark=dk;}A.hinge={x:door.position.x-ax.x*w/2,z:door.position.z-ax.z*w/2};A.ax=ax;A.w=w;}
  IS.doorAnim=A;showTool(null);sfx('door');
}
function setDoorOpen(A,u){const d=A.door;if(!d)return;const th=u*1.35,c=Math.cos(th),s=Math.sin(th),vx=A.ax.x*c+A.ax.z*s,vz=-A.ax.x*s+A.ax.z*c;
  d.position.x=A.hinge.x+vx*A.w/2;d.position.z=A.hinge.z+vz*A.w/2;d.rotation.y=A.save.ry+th;}
function updDoorAnim(dt){const A=IS.doorAnim;if(!A)return false;A.t+=dt;const pl=IS.pl,P=pl.g.position;
  let d=A.ry-pl.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));pl.g.rotation.y+=d*Math.min(1,dt*14);
  const open=clamp((A.t-.12)/.38,0,1);setDoorOpen(A,1-Math.pow(1-open,3));
  pl.armR.rotation.x=lerp(pl.armR.rotation.x,A.t<.45?-1.45:-.3,Math.min(1,dt*14));pl.armL.rotation.x=lerp(pl.armL.rotation.x,-.2,Math.min(1,dt*10));
  if(A.t>.45){const k=clamp((A.t-.45)/.35,0,1);const tx=lerp(A.from.x,A.o.x+Math.sin(A.ry)*.7,k),tz=lerp(A.from.z,A.o.z+Math.cos(A.ry)*.7,k);P.x=tx;P.z=tz;IS.walk+=dt*9;pl.legL.rotation.x=Math.sin(IS.walk)*.55;pl.legR.rotation.x=-Math.sin(IS.walk)*.55;}
  if(A.t>.55&&!A.done){A.done=true;A.fn();}
  if(A.t>1.4){if(A.door&&A.save){A.door.position.x=A.save.x;A.door.position.z=A.save.z;A.door.rotation.y=A.save.ry;}if(A.dark){A.dark.parent.remove(A.dark);A.dark.geometry.dispose();}IS.doorAnim=null;restTool();}
  return true;}
// 주민이 집에 있는지 (밖에 나가 있으면 문이 잠겨 있어요)
function resHome(id){const n=(IS.npcs||[]).find(k=>k.id===id);return!n||!!n.inside;}
