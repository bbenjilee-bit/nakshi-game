'use strict';
/* ================= 배 몰기 ================= */
// 배 위에서는 WASD가 배를 움직이고, 물을 보고 클릭하면 낚싯대를 던져요. 뭍 가까이에서 E로 내려요.
function startSail(){
  closeModal();if(!IS.boatOn)return;
  IS.sailing=true;IS.boatYaw=IS.boat.rotation.y||0;IS.boatSpd=0;
  const P=IS.pl.g.position;P.set(IS.boatPos.x,.7,IS.boatPos.z);IS.pl.g.rotation.y=IS.boatYaw;IS.keys.clear();
  if(IS.follower){toast(`${IS.follower.def.name}는 부두에서 기다려요.`);}
  toast('출항! WASD로 배를 몰고, 물을 보고 클릭하면 낚시해요. 섬에서 멀어질수록 먼바다 물고기가 나와요. 뭍 가까이에서 E로 내려요.');sfx('cast');
}
const boatClear=(x,z)=>hgt(x,z)<-.35&&!onPier(x,z)&&!onBridge(x,z);
function updSail(dt,mi){
  const bp=IS.boatPos;let target=0;
  if(mi&&mi.mag>.08){const y=IS.yaw,mx=(-Math.sin(y)*mi.fz+Math.cos(y)*mi.fx),mz=(-Math.cos(y)*mi.fz-Math.sin(y)*mi.fx);
    const want=Math.atan2(mx,mz);let d=want-IS.boatYaw;d=Math.atan2(Math.sin(d),Math.cos(d));IS.boatYaw+=clamp(d,-1.9*dt,1.9*dt);
    target=(mi.run?10:6.5)*mi.mag*Math.max(.25,Math.cos(d));}
  IS.boatSpd=lerp(IS.boatSpd||0,target,Math.min(1,dt*1.6));
  const fx=Math.sin(IS.boatYaw),fz=Math.cos(IS.boatYaw),s=IS.boatSpd*dt;
  const nx=bp.x+fx*s,nz=bp.z+fz*s;
  if(Math.abs(s)>0){if(boatClear(nx,nz)&&boatClear(nx+fx*2.7,nz+fz*2.7)&&boatClear(nx-fx*2.5,nz-fz*2.5)&&Math.hypot(nx,nz)<120){bp.x=nx;bp.z=nz;}
    else{if(IS.boatSpd>2){shakeCam(.12);sfx('hit');}IS.boatSpd=0;}}
  IS.boat.position.x=bp.x;IS.boat.position.z=bp.z;IS.boat.rotation.y=IS.boatYaw;
  const v=IS.objs.find(o=>o.kind==='vehicle'&&o.v==='boat');if(v){v.x=bp.x;v.z=bp.z;}
  if(IS.boatLabel){IS.boatLabel.x=bp.x;IS.boatLabel.z=bp.z;}
  if(IS.boatSpd>2&&Math.random()<dt*10){splash3(bp.x-fx*2.6+rand(-.6,.6),bp.z-fz*2.6+rand(-.6,.6),2,false,.5);if(Math.random()<.3)ripple(bp.x-fx*2.4,bp.z-fz*2.4);}
  const P=IS.pl.g.position;P.x=bp.x-fx*.3;P.z=bp.z-fz*.3;if(F.mode==='idle'&&!B)IS.pl.g.rotation.y=IS.boatYaw;
  IS.walk*=.85;
}
function findLanding(){
  const bp=IS.boatPos;let best=null,bd=1e9;
  for(let a=0;a<24;a++)for(const d of[2,2.8,3.6]){const an=a/24*Math.PI*2,x=bp.x+Math.cos(an)*d,z=bp.z+Math.sin(an)*d;
    if(onBoat(x,z))continue;if(onPier(x,z)||hgt(x,z)>-.1){if(d<bd){bd=d;best={kind:'disembark',x,z,alive:true};}}}
  return best;
}
function disembark(o){
  IS.sailing=false;IS.boatSpd=0;const P=IS.pl.g.position;P.set(o.x,onPier(o.x,o.z)?1:Math.max(hgt(o.x,o.z),0),o.z);
  if(IS.follower){IS.follower.x=o.x+.8;IS.follower.z=o.z+.8;}
  toast('배에서 내렸어요. 배는 여기 묶어 둘게요.');sfx('pop');
}

/* ================= 가방 ================= */
let bagOpen=false;
function toggleBag(force){
  bagOpen=force??!bagOpen;$('#bag').hidden=!bagOpen;
  if(bagOpen){IS.keys&&IS.keys.clear();renderIslandPanel();sfx('pop');}
  else pocketSel=-1;
}
