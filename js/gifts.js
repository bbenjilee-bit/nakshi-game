'use strict';
/* ================= 하늘을 떠다니는 선물 풍선 · 새총 ================= */
// 가끔 선물 상자를 매단 풍선이 섬 위를 지나가요. 새총(작업대)으로 맞히면 선물이 떨어지고, E로 열면 골드 · 가구 · 옷 · 재료가 나와요.
function makeGiftBox(col){
  const g=new THREE.Group(),c=[0xe8584a,0x4a8ad8,0xf2c94a,0x3aa86a,0xb48ad8][col%5],rb=col%5===2?0xe8584a:0xfff4d0;
  const box=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,.6),lam(c));box.position.y=.25;g.add(box);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(.66,.12,.66),lam(c));lid.position.y=.53;g.add(lid);
  for(const r of[0,Math.PI/2]){const s=new THREE.Mesh(new THREE.BoxGeometry(.1,.62,.68),lam(rb));s.position.y=.3;s.rotation.y=r;g.add(s);}
  for(const sd of[-1,1]){const bw=new THREE.Mesh(new THREE.TorusGeometry(.1,.035,6,12),lam(rb));bw.position.set(sd*.09,.64,0);bw.rotation.y=Math.PI/2;bw.rotation.x=sd*.5;g.add(bw);}
  return shadowAll(g);
}
function makeBalloonGift(){
  const root=new THREE.Group(),col=Math.floor(Math.random()*5);const gift=makeGiftBox(col);root.add(gift);
  const cols=[0xff6a7a,0x6ab8ff,0xffd84a,0x8ae07a,0xc89aff];const bal=new THREE.Group();bal.position.y=2.1;root.add(bal);
  [[-.35,0,.0],[.35,.1,.1],[0,.35,-.2]].forEach(([x,y,z],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),curveMat(new THREE.MeshPhongMaterial({color:cols[(col+i)%5],shininess:90,specular:0xffffff})));m.scale.y=1.18;m.position.set(x,y,z);bal.add(m);
    const knot=new THREE.Mesh(new THREE.ConeGeometry(.06,.1,6),m.material);knot.position.set(x,y-.52,z);knot.rotation.x=Math.PI;bal.add(knot);
    const sg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,y-.55,z),new THREE.Vector3(0,-1.45,0)]);bal.add(new THREE.Line(sg,curveMat(new THREE.LineBasicMaterial({color:0xffffff}))));});
  curveAll(root);root.userData.col=col;root.userData.bal=bal;root.userData.gift=gift;return root;
}
function spawnBalloon(){
  if(!IS.ready||IS.balloon||IS.mode==='interior')return;
  const a=Math.random()*Math.PI*2,R=CUR.R+18,off=rand(-CUR.R*.5,CUR.R*.5);
  const sx=Math.cos(a)*R-Math.sin(a)*off,sz=Math.sin(a)*R+Math.cos(a)*off,dx=-Math.cos(a),dz=-Math.sin(a);
  const g=makeBalloonGift();g.position.set(sx,5.6,sz);IS.sc.add(g);
  IS.balloon={kind:'balloon',col:g.userData.col,g,x:sx,z:sz,y:5.6,dx,dz,alive:true,t:0,popped:false,vy:0};
  toast('🎈 하늘에 선물 풍선이 날아가요! 새총으로 맞혀 봐요.');sfx('pop');
}
function removeBalloon(){if(IS.balloon){IS.sc.remove(IS.balloon.g);IS.balloon=null;}const m=$('#balloonMark');if(m)m.style.display='none';}
function updGifts(dt){
  if(!IS.ready)return;
  IS.balloonT=(IS.balloonT??rand(40,80))-dt;
  if(IS.balloonT<=0){IS.balloonT=rand(90,170);if(IS.mode!=='interior'&&!B)spawnBalloon();}
  const b=IS.balloon;
  if(b){b.t+=dt;
    if(!b.popped){b.x+=b.dx*2.6*dt;b.z+=b.dz*2.6*dt;b.y=5.6+Math.sin(b.t*1.3)*.5;b.g.rotation.y=Math.sin(b.t*.7)*.4;b.g.userData.bal.rotation.z=Math.sin(b.t*1.7)*.12;
      if(Math.hypot(b.x,b.z)>CUR.R+22&&b.t>10)removeBalloon();else b.g.position.set(b.x,b.y,b.z);
      // 가까이 지나가면 '슝~' (지나갈 때마다 한 번, 멀어지면 다시 준비)
      const P=IS.pl.g.position,near=Math.hypot(b.x-P.x,b.z-P.z)<16;if(near&&!b.swooshed){b.swooshed=true;sfx('whoosh');}else if(!near&&Math.hypot(b.x-P.x,b.z-P.z)>24)b.swooshed=false;}
    else{// 떨어지는 선물: 물 위면 가까운 땅으로 바람에 밀려가요
      b.vy=Math.min(b.vy+dt*4,3.2);b.y-=b.vy*dt;if(b.land){b.x=lerp(b.x,b.land.x,Math.min(1,dt*3.5));b.z=lerp(b.z,b.land.z,Math.min(1,dt*3.5));}
      b.g.rotation.y+=dt*2;const gy=Math.max(hgt(b.x,b.z),0);b.g.position.set(b.x,Math.max(b.y,gy),b.z);
      if(b.y<=gy+.02){IS.sc.remove(b.g);IS.balloon=null;addPresent(b.x,b.z,b.col);}}}
  updHomeMark();
  // 화면에 풍선 위치 표시 (화면 밖이면 가장자리에 화살표)
  {let m=$('#balloonMark');if(!m){m=document.createElement('div');m.id='balloonMark';m.className='lbl';$('#labels').appendChild(m);}
    const bb=IS.balloon;if(!bb||bb.popped||IS.mode==='interior'){m.style.display='none';}else{const s=toScreen(bb.x,bb.y+2.6,bb.z),r=$('#stageWrap').getBoundingClientRect();
      if(s&&s.x>20&&s.x<r.width-20&&s.y>20&&s.y<r.height-20){m.style.display='';m.textContent='🎈 선물 풍선';m.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;}
      else{const P=IS.pl.g.position,a=Math.atan2(bb.x-P.x,bb.z-P.z)-IS.yaw;const sx2=Math.sin(a),sy2=Math.cos(a),cx=r.width/2+sx2*(r.width/2-70),cy=r.height/2+sy2*(r.height/2-50);
        m.style.display='';m.textContent='🎈 '+(Math.abs(sx2)>Math.abs(sy2)?(sx2>0?'→':'←'):(sy2>0?'↓':'↑'));m.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`;}}}
  for(const s of IS.pebbles||[]){s.t+=dt;const u=Math.min(1,s.t/s.dur);s.m.position.set(lerp(s.a.x,s.b.x,u),lerp(s.a.y,s.b.y,u)+Math.sin(u*Math.PI)*.8,lerp(s.a.z,s.b.z,u));
    if(u>=1){IS.sc.remove(s.m);s.done=true;if(s.hit&&IS.balloon&&!IS.balloon.popped)popBalloon();else if(!s.hit)pop('빗나갔다!','#fff',s.b.x,s.b.y,s.b.z);}}
  if(IS.pebbles)IS.pebbles=IS.pebbles.filter(s=>!s.done);
}
function popBalloon(){
  const b=IS.balloon;b.popped=true;b.vy=0;sfx('crit');shakeCam(.08);
  const bal=b.g.userData.bal;const bp=new THREE.Vector3();bal.getWorldPosition(bp);splash3(bp.x,bp.z,22,false,1.2,bp.y);b.g.remove(bal);
  pop('펑! 선물이 떨어져요!','#ffe066',b.x,b.y+1,b.z,true);
  // 건물 · 나무 · 바위 위나 물 위면 가까운 빈 땅으로 떨어져요
  const blocked=(x,z)=>IS.objs.some(o=>o.alive&&o.col&&['deco','tree','rock','bench','snowman','present'].includes(o.kind)&&Math.hypot(o.x-x,o.z-z)<o.col+.9);
  const okLand=(x,z)=>walkable(x,z)&&hgt(x,z)>.1&&!onPier(x,z)&&!onBridge(x,z)&&!blocked(x,z);
  let land=null;if(!okLand(b.x,b.z)){let bd=1e9;for(let r=1.5;r<=40&&!land;r+=1.5)for(let k=0;k<24;k++){const a=k/24*Math.PI*2,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;if(okLand(x,z)){const d=r;if(d<bd){bd=d;land={x,z};}}}}
  b.land=land;
}
function balloonTarget(){const b=IS.balloon;if(!b||b.popped||IS.mode==='interior')return null;const P=IS.pl.g.position;return Math.hypot(b.x-P.x,b.z-P.z)<26?b:null;}
function shootSling(o){
  const P=IS.pl.g.position;IS.pl.g.rotation.y=Math.atan2(o.x-P.x,o.z-P.z);
  playAnim('sling',()=>{const d=Math.hypot(o.x-P.x,o.z-P.z);const hit=Math.random()<clamp(1.05-d/40,.45,.95);
    const m=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),lam(0x8a8a8a));curveMat(m.material);IS.sc.add(m);
    const lead=1.1;const tx=o.x+o.dx*2.6*lead*(hit?1:1.8),tz=o.z+o.dz*2.6*lead*(hit?1:1.8);
    (IS.pebbles=IS.pebbles||[]).push({m,a:{x:P.x,y:P.y+1.8,z:P.z},b:{x:tx+(hit?0:rand(-2,2)),y:o.y+2.1,z:tz},t:0,dur:lead,hit});sfx('cast');});
}
/* ---------- 떨어진 선물 ---------- */
function addPresent(x,z,col){const g=wadd(makeGiftBox(col||0));const y=Math.max(hgt(x,z),.02);g.position.set(x,y,z);g.rotation.y=Math.random()*6;
  IS.objs.push({kind:'present',x,z,y,mesh:g,alive:true});sfx('pop');const P=IS.pl.g.position;if(Math.hypot(P.x-x,P.z-z)<30)toast('🎁 선물이 땅에 떨어졌어요! 가서 E로 열어 봐요.');}
function openPresent(o){
  playAnim('pick',()=>{o.alive=false;IS.world.remove(o.mesh);IS.objs.splice(IS.objs.indexOf(o),1);
    const r=Math.random();let msg;
    if(r<.35){const g=Math.round(rand(300,1200)/10)*10;S.gold+=g;msg=`${fmt(g)} G가 들어 있었어요!`;}
    else if(r<.6){const ids=Object.keys(FURN);const id=ids[Math.floor(Math.random()*ids.length)];giveOrDrop('furn',1,{id},o.x,o.z);msg=`가구 “${FURN[id].name}”가 들어 있었어요!`;}
    else if(r<.8){const left=Object.keys(OUTFITS).filter(k=>!S.wardrobe.includes(k));if(left.length){const id=left[Math.floor(Math.random()*left.length)];S.wardrobe.push(id);msg=`옷 “${OUTFITS[id].name}”가 들어 있었어요! 옷장에서 입어 봐요.`;}else{S.gold+=800;msg='800 G가 들어 있었어요!';}}
    else{const k=['ore','log','shell'][Math.floor(Math.random()*3)],n=k==='log'?6:5;giveOrDrop(k,n,null,o.x,o.z);msg=`${ITEMS[k].n} ${n}개가 들어 있었어요!`;}
    sfx('win');banner(`🎁 ${msg}`,'',2200);save();updHud();renderPocket();});
}
