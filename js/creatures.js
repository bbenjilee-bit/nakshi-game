'use strict';
/* ================= 야생동물 ================= */
const ANIMALS={
  rabbit:{name:'토끼',likes:'apple',need:3,col:0xf4f0ea,col2:0xffc8c8,size:.55,speed:2.6,catch:.6,ears:'long',desc:'귀가 쫑긋. 사과를 좋아해요.'},
  squirrel:{name:'다람쥐',likes:'peach',need:3,col:0xb8743a,col2:0xf0d8b0,size:.45,speed:3,catch:.5,ears:'small',tail:'bushy',desc:'볼이 빵빵. 복숭아를 좋아해요.'},
  fox:{name:'여우',likes:'cherry',need:4,col:0xe8823a,col2:0xfff4e8,size:.65,speed:3.2,catch:.45,ears:'pointy',tail:'fox',desc:'영리한 숲의 여우. 체리를 좋아해요.'},
  sheep:{name:'양',likes:'fiber',need:3,col:0xf8f6f0,col2:0x3a3030,size:.75,speed:1.6,catch:.7,ears:'flop',wool:true,desc:'폭신폭신. 풀(섬유)을 좋아해요.'},
  boar:{name:'멧돼지',likes:'orange',need:5,col:0x7a5a3a,col2:0x4a3a2a,size:.75,speed:2.8,catch:.4,ears:'small',tusk:true,desc:'힘센 멧돼지. 오렌지를 좋아해요.'},
  turtle:{name:'거북이',likes:'coconut',need:2,col:0x8ac070,col2:0x5a7a3a,size:.6,speed:.9,catch:.85,shell:true,desc:'야자 섬의 느긋한 거북이. 코코넛을 좋아해요.'},
  lizard:{name:'도마뱀',likes:'herb',need:3,col:0x5a9a4a,col2:0xd8c060,size:.5,speed:3.4,catch:.45,tail:'long',desc:'불꽃 섬의 날쌘 도마뱀. 약초를 좋아해요.'}
};
const PEN_CAP=6;
const phong=(c,o={})=>curveMat(new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:60,specular:0x444444},o)));
// 동물: 둥근 몸통 · 주둥이 · 반짝이는 눈 · 발 · 종마다 다른 귀와 꼬리
function makeAnimal(id){
  const d=ANIMALS[id],g=new THREE.Group(),m1=lam(d.col),m2=lam(d.col2),dk=phong(0x1a1412,{shininess:90,specular:0x888888}),wh=lam(0xffffff),pink=lam(0xf4a6b0),nose=phong(0x3a2a2a,{shininess:80});
  const add=(geo,mat,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o;};
  const ball=(r,mat,x,y,z,sx=1,sy=1,sz=1,par=g,seg=18)=>{const o=add(new THREE.SphereGeometry(r,seg,Math.round(seg*.75)),mat,x,y,z,par);o.scale.set(sx,sy,sz);return o;};
  const legs=[];const legMat=id==='fox'||id==='sheep'?(id==='fox'?lam(0x3a2418):m2):d.wool?m2:m1;
  const legSpots=id==='lizard'?[[-.26,.2],[.26,.2],[-.26,-.24],[.26,-.24]]:id==='turtle'?[[-.3,.26],[.3,.26],[-.3,-.24],[.3,-.24]]:[[-.15,.2],[.15,.2],[-.15,-.24],[.15,-.24]];
  const legH=id==='lizard'?.14:id==='turtle'?.16:id==='rabbit'?.2:.3;
  for(const [x,z] of legSpots){const l=new THREE.Group();l.position.set(x,legH+.02,z);g.add(l);
    if(id==='turtle'){const f=ball(.1,m1,0,-.08,0,1.2,.5,1.6,l,12);f.rotation.y=x>0?.4:-.4;}
    else if(id==='lizard'){const f=add(new THREE.CylinderGeometry(.035,.03,.18,6),m1,x>0?.06:-.06,-.06,0,l);f.rotation.z=x>0?1:-1;ball(.045,m1,x>0?.12:-.12,-.12,.02,1.3,.5,1.3,l,8);}
    else{add(new THREE.CylinderGeometry(.06,.05,legH,8),legMat,0,-legH/2,0,l);ball(.065,id==='rabbit'?m1:legMat==m1?m2:legMat,0,-legH+.01,.02,1,.6,1.3,l,10);}
    legs.push(l);}
  let hx=0,hy=.72,hz=.42,headR=.24,tail=null,head=new THREE.Group();
  switch(id){
    case'rabbit':ball(.32,m1,0,.42,-.04,1,.95,1.15);ball(.2,lam(0xfffaf4),0,.36,.14,1,.9,.8);hy=.72;hz=.3;headR=.22;break;
    case'squirrel':ball(.27,m1,0,.5,0,1,1.05,1.2);ball(.19,m2,0,.46,.12,1,1,.8);hy=.8;hz=.28;headR=.2;break;
    case'fox':ball(.3,m1,0,.52,0,.95,.85,1.45);ball(.17,wh,0,.47,.3,1,.9,.8);hy=.74;hz=.5;headR=.22;break;
    case'sheep':for(let i=0;i<16;i++){const a=i*2.4;ball(.2,m1,Math.sin(a)*.2,.56+Math.cos(i*1.7)*.12,-.3+(i%4)*.2,1,1,1,g,12);}ball(.34,m1,0,.56,0,1.1,.9,1.25);hy=.66;hz=.46;headR=.17;break;
    case'boar':ball(.36,m1,0,.54,0,1,.92,1.45);ball(.25,m2,0,.47,.1,1,.8,1.2);for(let i=0;i<6;i++){const c=add(new THREE.ConeGeometry(.05,.18,5),m2,0,.86-Math.abs(i-2)*.02,.3-i*.13);c.rotation.x=-.4;}hy=.66;hz=.56;headR=.24;break;
    case'turtle':{const sh=ball(.46,lam(d.col2),0,.26,0,1,.62,1.2,g,22);const rim=add(new THREE.TorusGeometry(.43,.05,8,28),lam(0x6a8a3a),0,.24,0);rim.rotation.x=Math.PI/2;rim.scale.set(1,1.2,1);
      const plate=lam(0x4a6a2a);for(let i=0;i<7;i++){const a=i/6*Math.PI*2,r=i?.26:0;const p=add(new THREE.CylinderGeometry(.11,.12,.04,6),plate,Math.cos(a)*r,i?.47:.55,Math.sin(a)*r*1.2);p.lookAt(p.position.x*2,p.position.y*2+.8,p.position.z*2);p.rotateX(Math.PI/2);}
      hy=.32;hz=.62;headR=.15;break;}
    case'lizard':{ball(.17,m1,0,.2,0,1,.6,2.1);for(let i=0;i<8;i++){const s=ball(.03,m2,Math.sin(i*2.3)*.09,.29,-.25+i*.07,1,.4,1,g,6);}hy=.24;hz=.46;headR=.13;break;}
  }
  head.position.set(hx,hy,hz);g.add(head);
  // 머리
  const H=ball(headR,id==='sheep'?m2:m1,0,0,0,1,.95,1,head,20);
  const muz={rabbit:[.11,0x0,-.06,.17,wh],squirrel:[.1,0,-.05,.16,m2],fox:[.12,0,-.07,.2,wh],sheep:[.11,0,-.06,.13,m2],boar:[.14,0,-.05,.2,m2],turtle:[.08,0,-.02,.12,m1],lizard:[.08,0,-.03,.1,m1]}[id];
  if(muz){const mz=ball(muz[0],muz[4],0,muz[2],muz[3],1,.85,id==='fox'?1.7:id==='boar'?1.3:1.1,head,14);}
  const nz=headR*(id==='fox'?1.55:id==='boar'?1.35:1.1);
  if(id==='boar'){const disc=add(new THREE.CylinderGeometry(.08,.08,.05,14),pink,0,-.05,nz+.03,head);disc.rotation.x=Math.PI/2;for(const sx of[-1,1])ball(.018,dk,sx*.03,-.05,nz+.06,1,1,1,head,6);
    for(const sx of[-1,1]){const t=add(new THREE.ConeGeometry(.025,.13,6),wh,sx*.09,-.1,nz-.06,head);t.rotation.set(-.3,0,sx*-.4);}}
  else if(id!=='turtle'&&id!=='lizard'){ball(id==='rabbit'||id==='squirrel'?.03:.04,id==='rabbit'?pink:nose,0,-.02,nz,1,.75,.8,head,8);}
  // 눈 (반짝임)
  const ex=headR*(id==='lizard'||id==='turtle'?.62:.48),ey=headR*.22,ez=headR*(id==='lizard'?.55:.78),er=id==='lizard'?.05:id==='turtle'?.035:.045;
  for(const sx of[-1,1]){ball(er,dk,sx*ex,ey,ez,1,1.15,.7,head,10);ball(er*.35,wh,sx*ex+sx*er*.2,ey+er*.35,ez+er*.45,1,1,1,head,6);
    if(['rabbit','squirrel','sheep'].includes(id))ball(.04,pink,sx*ex*1.25,ey-.07,ez-.02,1,.6,.4,head,8);}
  // 귀
  for(const sx of[-1,1]){
    if(d.ears==='long'){const e=new THREE.Group();e.position.set(sx*.08,headR*.8,-.02);e.rotation.z=sx*-.18;e.rotation.x=-.15;head.add(e);ball(.06,m1,0,.22,0,1,3.8,.55,e,12);ball(.035,pink,0,.22,.025,1,3.4,.4,e,10);}
    if(d.ears==='pointy'){const e=add(new THREE.ConeGeometry(.085,.22,4),m1,sx*.13,headR*.95,-.02,head);e.rotation.set(0,Math.PI/4,sx*-.25);const t=add(new THREE.ConeGeometry(.04,.1,4),lam(0x2a1a12),sx*.155,headR*.95+.07,-.02,head);t.rotation.set(0,Math.PI/4,sx*-.25);}
    if(d.ears==='small'){ball(.06,m1,sx*.15,headR*.82,-.03,1,1.1,.6,head,10);ball(.035,pink,sx*.15,headR*.82,0,1,1,.4,head,8);if(id==='squirrel')add(new THREE.ConeGeometry(.025,.08,5),m1,sx*.16,headR*.82+.08,-.03,head);}
    if(d.ears==='flop'){const e=ball(.08,m2,sx*.17,headR*.3,-.02,1.5,.55,.8,head,10);e.rotation.z=sx*.5;}
  }
  if(id==='sheep')ball(.11,m1,0,headR*.85,-.02,1.2,.8,1,head,10);
  // 꼬리
  if(id==='rabbit')tail=ball(.1,wh,0,.48,-.42,1,1,1,g,10);
  else if(id==='squirrel'){tail=new THREE.Group();tail.position.set(0,.5,-.3);g.add(tail);[[0,.05,-.1,.15],[0,.28,-.2,.18],[0,.52,-.16,.19],[0,.7,-.02,.16]].forEach(([x,y,z,r])=>ball(r,m1,x,y,z,1,1.1,1,tail,12));ball(.1,m2,0,.72,.08,1,1,1,tail,10);}
  else if(id==='fox'){tail=new THREE.Group();tail.position.set(0,.55,-.46);g.add(tail);ball(.14,m1,0,-.03,-.16,.9,.9,1.6,tail,14);ball(.1,wh,0,-.07,-.42,.9,.9,1.2,tail,12);tail.rotation.x=.5;}
  else if(id==='boar'){tail=add(new THREE.CylinderGeometry(.015,.01,.18,5),m2,0,.62,-.55);tail.rotation.x=.6;}
  else if(id==='sheep')tail=ball(.1,m1,0,.6,-.5,1,1,1,g,10);
  else if(id==='turtle')tail=add(new THREE.ConeGeometry(.04,.14,6),m1,0,.2,-.56);
  else if(id==='lizard'){tail=new THREE.Group();tail.position.set(0,.2,-.32);g.add(tail);let z=0;for(let i=0;i<7;i++){const r=.09*(1-i/8);ball(r,i%2?m1:m2,0,0,z,1,.7,1.6,tail,8);z-=r*2.4;}}
  if(tail&&tail.rotation&&id==='turtle')tail.rotation.x=-Math.PI/2;
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  g.scale.setScalar(d.size/.6);g.userData.legs=legs;g.userData.head=head;g.userData.tail=tail;return g;
}
function spawnAnimals(rnd){
  for(let i=0;i<CUR.animalN;i++){const id=CUR.animals[Math.floor(rnd()*CUR.animals.length)];
    for(let k=0;k<200;k++){const x=(rnd()-.5)*CUR.R*1.8,z=(rnd()-.5)*CUR.R*1.8;if(hgt(x,z)<LAND-.05||islandR(x,z)>CUR.R-2||Math.hypot(x,z)<8||CUR.cone&&coneH(x,z)>.5)continue;addAnimal(id,x,z,'wild');break;}}
  if(CUR.home)S.pen.forEach((p,i)=>addAnimal(p.id,PEN_POS.x+rand(-2,2),PEN_POS.z+rand(-1.5,1.5),'pen',p));
  if(IS.follower){const f=IS.follower;const P=IS.pl.g.position;const a=addAnimal(f.id,P.x+1,P.z+1,f.state);a.trust=f.trust;IS.follower=a;}
}
function addAnimal(id,x,z,state,rec){
  const g=makeAnimal(id);curveAll(g);g.position.set(x,Math.max(hgt(x,z),LAND),z);IS.sc.add(g);
  const a={kind:'animal',id,def:ANIMALS[id],g,x,z,state,trust:0,tx:x,tz:z,wait:rand(0,2),flee:0,walk:0,alive:true,home:{x,z},rec};
  IS.animals.push(a);IS.objs.push(a);return a;
}
function removeAnimal(a){IS.sc.remove(a.g);IS.animals.splice(IS.animals.indexOf(a),1);const i=IS.objs.indexOf(a);if(i>=0)IS.objs.splice(i,1);if(IS.follower===a)IS.follower=null;}
function catchAnimal(a){
  if(!S.tools.rope){toast('동물을 잡으려면 올가미가 필요해요. 작업대에서 만들어요 (섬유 6 · 나뭇가지 1).');return;}
  if(IS.follower){toast(`이미 ${IS.follower.def.name}${IS.follower.state==='tamed'?'를 데리고':'를 붙잡고'} 있어요. 한 마리씩만 데려갈 수 있어요.`);return;}
  playAnim('rope',()=>{
    const ch=a.flee>0?a.def.catch*.35:a.def.catch;
    if(Math.random()<ch){a.state='leashed';a.trust=0;IS.follower=a;sfx('catch');pop(`${a.def.name}를 붙잡았다!`,'#fff',a.x,1.8,a.z);
      toast(`${josa(a.def.name,'을','를')} 붙잡았어요. E를 눌러 ${ITEMS[a.def.likes].n}를 주면 빨리 길들여져요.`);}
    else{a.flee=2.5;sfx('miss');pop('도망갔다!','#fff',a.x,1.6,a.z);}
    renderPocket();});
}
function feedAnimal(a,slot){
  let i=slot;if(i==null){i=S.pocket.findIndex(s=>s&&s.k===a.def.likes);if(i<0)i=S.pocket.findIndex(s=>s&&ITEMS[s.k].type==='fruit');}
  if(i<0||!S.pocket[i]){toast(`줄 먹이가 없어요. ${a.def.name}는 ${ITEMS[a.def.likes].n}를 좋아해요.`);return;}
  const it=slotTake(i,1);const liked=it.k===a.def.likes;
  playAnim('feed',()=>{a.trust+=liked?2:1;hearts(a.x,1.4,a.z,liked?6:3);sfx('pop');
    if(a.trust>=a.def.need&&a.state==='leashed'){a.state='tamed';sfx('win');showAnimalCard(a);}
    else pop(liked?`좋아한다! (${a.trust}/${a.def.need})`:`냠냠 (${a.trust}/${a.def.need})`,'#fff',a.x,1.6,a.z);
    save();renderPocket();});
}
function feedFollower(i){if(IS.follower)feedAnimal(IS.follower,i);}
function releaseAnimal(a){a.state='wild';a.trust=0;a.flee=2;a.home={x:a.x,z:a.z};if(IS.follower===a)IS.follower=null;hearts(a.x,1.4,a.z,4);toast(`${josa(a.def.name,'이','가')} 들판으로 돌아갔어요`);}
function openPen(){
  if(!S.penBuilt){openModal(`<h2>동물 우리 터</h2><p>작업대에서 “동물 우리”를 만들면 여기에 우리가 생겨요. 길들인 동물을 최대 ${PEN_CAP}마리까지 키울 수 있어요.</p><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);$('#mClose').onclick=closeModal;return;}
  const f=IS.follower;
  if(f&&f.state==='tamed'){if(S.pen.length>=PEN_CAP){toast('우리가 가득 찼어요');return;}
    S.pen.push({id:f.id});S.animdex[f.id]=(S.animdex[f.id]||0)+1;f.state='pen';f.tx=PEN_POS.x;f.tz=PEN_POS.z;f.wait=rand(1,3);f.rec=S.pen[S.pen.length-1];IS.follower=null;f.g.position.set(PEN_POS.x,LAND,PEN_POS.z+1);f.x=PEN_POS.x;f.z=PEN_POS.z+1;
    hearts(f.x,1.4,f.z,6);sfx('win');toast(`${josa(f.def.name,'이','가')} 우리에 들어갔어요!`);save();refreshIslandWorld();return;}
  if(f&&f.state==='leashed'){toast(`${josa(f.def.name,'은','는')} 아직 길들여지지 않았어요. 먹이를 더 줘요 (${f.trust}/${f.def.need}).`);return;}
  const list=IS.animals.filter(a=>a.state==='pen');
  openModal(`<h2>동물 우리 (${list.length}/${PEN_CAP})</h2>${list.length?'':'<p>아직 우리에 동물이 없어요. 야생동물을 올가미로 잡고 먹이를 줘서 길들여 봐요.</p>'}
    <div class="recipes">${list.map((a,i)=>`<div class="rcp"><h3>${a.def.name}</h3><button class="btn" data-i="${i}">풀어주기</button><p>${a.def.desc}</p></div>`).join('')}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const a=list[+b.dataset.i];S.pen.splice(S.pen.indexOf(a.rec),1);a.g.position.set(PEN_POS.x,LAND,PEN_POS.z+PEN_POS.d/2+1.5);a.x=PEN_POS.x;a.z=PEN_POS.z+PEN_POS.d/2+1.5;releaseAnimal(a);save();closeModal();refreshIslandWorld();});
}
function updAnimals(dt){
  const P=IS.pl.g.position,sprint=IS.keys.has('ShiftLeft')||IS.keys.has('ShiftRight');
  for(const a of IS.animals){
    let sp=0;const d=a.def;
    if(a.state==='wild'){
      const dp=Math.hypot(P.x-a.x,P.z-a.z);
      if(dp<5&&sprint&&IS.moving)a.flee=Math.max(a.flee,2);
      if(a.flee>0){a.flee-=dt;const k=dp||1;a.tx=a.x+(a.x-P.x)/k*3;a.tz=a.z+(a.z-P.z)/k*3;sp=d.speed*1.7;}
      else{a.wait-=dt;if(a.wait<=0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3){for(let k=0;k<12;k++){const tx=a.home.x+rand(-8,8),tz=a.home.z+rand(-8,8);if(walkable(tx,tz)&&hgt(tx,tz)>LAND-.3){a.tx=tx;a.tz=tz;break;}}a.wait=rand(1.5,4);}sp=a.wait>0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3?0:d.speed*.45;}
    }else if(a.state==='leashed'||a.state==='tamed'){const dp=Math.hypot(P.x-a.x,P.z-a.z);if(dp>1.8){a.tx=P.x;a.tz=P.z;sp=Math.min(6,dp*2);}else sp=0;
      if(dp>14&&IS.mode!=='interior'){a.x=P.x-1;a.z=P.z-1;}}
    else if(a.state==='pen'){a.wait-=dt;if(a.wait<=0&&Math.hypot(a.tx-a.x,a.tz-a.z)<.3){a.tx=PEN_POS.x+rand(-PEN_POS.w/2+.7,PEN_POS.w/2-.7);a.tz=PEN_POS.z+rand(-PEN_POS.d/2+.7,PEN_POS.d/2-.7);a.wait=rand(1,4);}sp=d.speed*.35;}
    if(a.state==='pen'){// 우리 안의 동물은 울타리 밖으로 못 나가요
      const hw=PEN_POS.w/2-.55,hd=PEN_POS.d/2-.55;a.tx=clamp(a.tx,PEN_POS.x-hw,PEN_POS.x+hw);a.tz=clamp(a.tz,PEN_POS.z-hd,PEN_POS.z+hd);a.x=clamp(a.x,PEN_POS.x-hw,PEN_POS.x+hw);a.z=clamp(a.z,PEN_POS.z-hd,PEN_POS.z+hd);}
    const dx=a.tx-a.x,dz=a.tz-a.z,dl=Math.hypot(dx,dz);
    if(sp>0&&dl>.2){const ok=(nx,nz)=>!deckSideCross(a.x,a.z,nx,nz)&&(walkable(nx,nz)&&stepOK(a.x,a.z,nx,nz)&&!solidBlock(a.x,a.z,nx,nz,.35)&&(a.state!=='wild'||hgt(nx,nz)>LAND-.6)||escapeOK(a.x,a.z,nx,nz));
      const ang=steerMove(a,dx,dz,sp*dt,ok);
      if(ang===null&&(a.stuck||0)>1.2){a.stuck=0;if(a.state==='wild'||a.state==='pen'){a.tx=a.x;a.tz=a.z;a.wait=rand(.5,1.5);}}
      a.g.rotation.y=ang===null?Math.atan2(dx,dz):ang;a.walk+=dt*sp*4;}
    const dk=onDeck(a.x,a.z);a.g.position.set(a.x,(onPier(a.x,a.z)?.99:dk?deckY(dk,a.x,a.z):Math.max(hgt(a.x,a.z),.0))+Math.abs(Math.sin(a.walk))*(d.shell?0:.06),a.z);
    a.g.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(a.walk+(i%2?Math.PI:0))*.5*(sp>0?1:0));
    // 꼬리 흔들기 · 고개 끄덕임 (멈춰 있을 때도 살짝)
    {const U=a.g.userData,t=IS.t+a.x;if(U.tail)U.tail.rotation.y=Math.sin(t*(sp>0?9:2.5))*(sp>0?.35:.15);if(U.head){U.head.rotation.x=sp>0?Math.sin(a.walk*2)*.06:Math.sin(t*1.3)*.08-(Math.sin(t*.37)>.7?.25:0);U.head.rotation.y=0;}}
  }
  const f=IS.follower;
  if(f&&IS.mode!=='interior'){const h=new THREE.Vector3();IS.pl.armL.localToWorld(h.set(0,-.34,0));const pa=IS.leash.geometry.attributes.position;pa.setXYZ(0,h.x,h.y,h.z);pa.setXYZ(1,f.x,.7,f.z);pa.needsUpdate=true;IS.leash.visible=f.state==='leashed';}
  else IS.leash.visible=false;
}

/* ================= 주민 ================= */
const RESIDENTS={
  minji:{name:'민지',style:'bun',shirt:0x7ac7a8,hair:0x2a1a12,pants:0xf2c46a,likes:'fruit',likeTxt:'열매',gifts:['radio','teddy','mirror'],
    lines:['오늘도 열매 따러 가 볼까?','나무를 흔들면 열매가 툭 떨어져!','바닷바람이 너무 좋다~','너랑 얘기하면 기분이 좋아져.']},
  haru:{name:'하루',style:'cap',cap:0x5b8bd0,shirt:0xf2d04a,hair:0x8a5a2a,pants:0x4a6a9a,likes:'fish',likeTxt:'물고기',gifts:['globe','fishpic','anchor'],
    lines:['물고기 그림자가 크면 큰 놈이야!','밤에만 나오는 물고기도 있대.','배 타고 다른 섬에 가 봤어?','언젠가 고래상어를 낚을 거야!']},
  seoyeon:{name:'서연',style:'bun',shirt:0xf29ac0,hair:0x8a4a2a,pants:0x5b8bd0,likes:'fruit',likeTxt:'열매',gifts:['lamp','plant','rug'],
    lines:['비 오는 날엔 물고기가 잘 문대!','꽃잎 섬에 가 본 적 있어? 정말 예뻐.','상점에 새 옷이 들어왔더라.','오늘 하늘 참 맑다~']},
  jiho:{name:'지호',style:'cap',cap:0x3a6ab0,shirt:0xe8e4d8,hair:0x2a1a12,pants:0x3a4a5a,likes:'fish',likeTxt:'물고기',gifts:['shelf','stool','globe'],
    lines:['눈꽃 섬엔 오로라 연어가 산대.','다리 위에서 강을 보면 물고기 그림자가 보여.','큰 물고기는 몸무게도 엄청나!','먼바다엔 실러캔스가 있다는 소문이 있어.']},
  yuna:{name:'유나',style:'long',shirt:0x4ab0c8,hair:0xf2c46a,pants:0xf6f2ea,likes:'bug',likeTxt:'곤충',gifts:['chair','table','lamp'],
    lines:['비가 그치면 곤충들이 다시 나와.','바닷가 파도 소리가 좋아.','반딧불이는 여름밤에만 볼 수 있어!','부두 옆에 사니까 매일 배를 봐.']},
  taemin:{name:'태민',style:'cap',cap:0xd04a3a,shirt:0x6a8a4a,hair:0x4a3020,pants:0x5a4a3a,likes:'fish',likeTxt:'물고기',gifts:['plant','radio','clock'],
    lines:['연못에서 철갑상어를 봤어! 진짜야!','눈 오는 날엔 대구가 맛있지.','작살보다 검이 쉽다던데?','낚싯대를 강화하면 희귀한 물고기가 잘 잡혀.']},
  doyun:{name:'도윤',style:'long',shirt:0xb07ad8,hair:0x3a2a4a,pants:0x5a5a7a,likes:'bug',likeTxt:'곤충',gifts:['clock','bugcase','telescope'],
    lines:['여름밤 물가엔 반딧불이가 있어.','겨울에도 나오는 나방이 있다니 신기하지?','장수풍뎅이는 숲에서 볼 수 있어.','별이 참 예쁘지 않아?']}
};
const SEASON_TALK={sp:'꽃잎이 날리는 봄이야. 벚꽃 나무가 분홍색이 됐어!',su:'여름이라 덥다~ 곤충이 많이 나와.',au:'단풍이 들었어. 가을엔 연어랑 갈치가 잡힌대.',wi:'눈이 소복소복! 겨울엔 대구가 맛있어.'};
function spawnResidents(){
  for(const [id,d] of Object.entries(RESIDENTS)){const h=resPlace(id);S.res[id]=S.res[id]||{f:0,gift:false,req:null,given:0};
    const m=makePlayer(IS.M,{npc:true,...d});curveAll(m.g);m.g.position.set(h.door.x,LAND,h.door.z);IS.sc.add(m.g);
    const n={kind:'npc',id,def:d,m,x:h.door.x,z:h.door.z,tx:h.door.x,tz:h.door.z,wait:rand(0,3),walk:0,alive:true,home:h,inside:false,col:.5};
    IS.npcs.push(n);IS.objs.push(n);}
}
function updNPCs(dt){
  const P=IS.pl.g.position,night=isNight();
  for(const n of IS.npcs){
    const goHome=night||lodgeRest(n,dt);
    if(goHome){n.tx=n.home.door.x;n.tz=n.home.door.z;}
    else if(n.inside){n.inside=false;n.m.g.visible=true;}
    const dp=Math.hypot(P.x-n.x,P.z-n.z);
    let sp=0;
    if(IS.talking===n){n.m.g.rotation.y=Math.atan2(P.x-n.x,P.z-n.z);}
    else{
      if(!goHome){n.wait-=dt;if(n.wait<=0&&Math.hypot(n.tx-n.x,n.tz-n.z)<.3){for(let k=0;k<10;k++){const tx=n.home.x+rand(-9,9),tz=n.home.z+rand(-9,9);if(walkable(tx,tz)&&hgt(tx,tz)>LAND-.1&&Math.hypot(tx-n.home.x,tz-n.home.z)>2.6){n.tx=tx;n.tz=tz;break;}}n.wait=rand(2,5);}}
      const dx=n.tx-n.x,dz=n.tz-n.z,dl=Math.hypot(dx,dz);
      if(dl>.25&&!(dp<2.2&&!goHome)){sp=1.5;const ok=(nx,nz)=>walkable(nx,nz)&&stepOK(n.x,n.z,nx,nz)&&!solidBlock(n.x,n.z,nx,nz,.35)&&hgt(nx,nz)>LAND-.3||escapeOK(n.x,n.z,nx,nz);
        const ang=steerMove(n,dx,dz,sp*dt,ok);
        if(ang===null&&(n.stuck||0)>2.5){n.stuck=0;if(goHome){n.x=n.home.door.x;n.z=n.home.door.z;}else{n.tx=n.x;n.tz=n.z;n.wait=rand(.5,2);}}// 정말 갇히면 집 앞으로
        n.m.g.rotation.y=ang===null?Math.atan2(dx,dz):ang;n.walk+=dt*8;}
      else if(dp<3.5&&!goHome)n.m.g.rotation.y+=(Math.atan2(P.x-n.x,P.z-n.z)-n.m.g.rotation.y)*Math.min(1,dt*4);
      if(goHome&&dl<.4&&!n.inside){n.inside=true;n.m.g.visible=false;}
    }
    n.alive=!n.inside;
    n.m.g.position.set(n.x,(onBridge(n.x,n.z)?bridgeY(n.x,n.z):LAND+(CUR.mt?mtH(n.x,n.z):0))+Math.abs(Math.sin(n.walk))*.04,n.z);
    const sw=Math.sin(n.walk)*.6*(sp>0?1:0);n.m.legL.rotation.x=sw;n.m.legR.rotation.x=-sw;n.m.armL.rotation.x=-sw*.7;n.m.armR.rotation.x=sw*.7;
  }
}
function greet(){const h=hourNow();return h<11?'좋은 아침!':h<17?'안녕! 날씨 좋다.':h<20?'벌써 저녁이네.':'이 시간까지 안 자?';}
function friendHearts(f){const n=Math.min(5,Math.floor(f/3));return'♥'.repeat(n)+'♡'.repeat(5-n);}
function openTalk(n,text){
  IS.talking=n;IS.keys.clear();IS.hold=false;const r=S.res[n.id],d=n.def;
  if(!text)text=`${greet()} ${d.lines[Math.floor(Math.random()*d.lines.length)]}`;
  const dl=$('#dialog');dl.hidden=false;
  dl.innerHTML=`<div class="dname">${d.name} <span>${friendHearts(r.f)}</span></div><p>${text}</p><div class="row">
    <button class="btn" data-a="talk">이야기하기</button><button class="btn" data-a="gift">선물하기</button><button class="btn" data-a="req">${r.req?'부탁 들어주기':'부탁 있어?'}</button><button class="btn primary" data-a="bye">잘 가!</button></div>`;
  dl.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>talkAct(n,b.dataset.a));
  sfx('pop');
}
function closeTalk(){$('#dialog').hidden=true;IS.talking=null;}
function reqText(q){if(q.k==='fish')return`${FISHBY[q.sp].name} 한 마리`;return`${ITEMS[q.item].n} ${q.n}개`;}
function makeRequest(){
  const r=Math.random();
  if(r<.4){const pool=FISH.filter(f=>['dock','river','sea'].includes(f.loc)&&(f.rar==='common'||f.rar==='uncommon')&&fishOk(f));const sp=pool[Math.floor(Math.random()*pool.length)];return{k:'fish',sp:sp.id,reward:Math.round(sp.price*3+100)};}
  if(r<.7){const it=FRUITS[Math.floor(Math.random()*FRUITS.length)];return{k:'item',item:it,n:3,reward:180};}
  const it=['log','stone','shell','herb','fiber'][Math.floor(Math.random()*5)];return{k:'item',item:it,n:5,reward:150};
}
function talkAct(n,a){
  const r=S.res[n.id],d=n.def;
  if(a==='bye'){closeTalk();return;}
  if(a==='talk'){const extra=Math.random()<.5?SEASON_TALK[seasonKey()]:d.lines[Math.floor(Math.random()*d.lines.length)];openTalk(n,extra);return;}
  if(a==='req'){
    if(!r.req){r.req=makeRequest();save();openTalk(n,`음… 혹시 ${reqText(r.req)} 구해다 줄 수 있어? 고맙게 보답할게! (${r.req.reward} G)`);return;}
    const q=r.req;let ok=false;
    if(q.k==='fish'){const i=S.pocket.findIndex(s=>s&&s.k==='fish'&&s.d.sp===q.sp);if(i>=0){slotTake(i,1);ok=true;}}
    else if(invCount(q.item)>=q.n){invRemove(q.item,q.n);ok=true;}
    if(ok){S.gold+=q.reward;r.req=null;addFriend(n,2);sfx('win');save();updHud();renderPocket();openTalk(n,`와, 정말 고마워! 이거 받아. (+${q.reward} G)`);}
    else openTalk(n,`${reqText(q)}, 아직이야? 주머니에 넣어서 가져와 줘!`);return;}
  if(a==='gift'){
    const items=S.pocket.map((s,i)=>[s,i]).filter(([s])=>s&&ITEMS[s.k].type!=='mat'||s&&s.k!=='branch'&&s.k!=='stone'&&s.k!=='fiber');
    const dl=$('#dialog');
    dl.innerHTML=`<div class="dname">${d.name}에게 줄 선물 <span>${d.likeTxt}를 좋아해요</span></div><div class="row gifts">${items.length?items.map(([s,i])=>`<button class="btn" data-i="${i}">${itemName(s)}</button>`).join(''):'<span class="hint">줄 만한 물건이 없어요.</span>'}</div><div class="row"><button class="btn" data-a="back">돌아가기</button></div>`;
    dl.querySelector('[data-a="back"]').onclick=()=>openTalk(n);
    dl.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const it=slotTake(+b.dataset.i,1);const liked=ITEMS[it.k].type===d.likes;
      let msg;if(r.gift){msg='또 주는 거야? 고마워!';}else{r.gift=true;addFriend(n,liked?3:1);msg=liked?`우와, ${itemName(it)}! 내가 제일 좋아하는 거야!`:`${itemName(it)}? 고마워, 잘 쓸게.`;}
      hearts(n.x,2.4,n.z,liked?7:3);sfx('pop');save();renderPocket();openTalk(n,msg);});
  }
}
function addFriend(n,v){const r=S.res[n.id];const before=r.f;r.f+=v;
  const marks=[3,8,15];marks.forEach((m,i)=>{if(before<m&&r.f>=m&&n.def.gifts[i]){const fid=n.def.gifts[i];giveOrDrop('furn',1,{id:fid},n.x,n.z);setTimeout(()=>toast(`${n.def.name}가 답례로 “${FURN[fid].name}”를 줬어요! 주머니를 확인해요.`),400);}});}

/* ================= 곤충 ================= */
/* ---------- 곤충 ---------- */
const BUG_TEX=new Map();
function wingTex(b){
  const key=b.id;if(BUG_TEX.has(key))return BUG_TEX.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');const col='#'+new THREE.Color(b.col).getHexString(),col2='#'+new THREE.Color(b.col2).getHexString();
  const gr=c.createRadialGradient(10,64,4,10,64,120);gr.addColorStop(0,col2);gr.addColorStop(.28,col);gr.addColorStop(.82,col);gr.addColorStop(1,col2);c.fillStyle=gr;c.fillRect(0,0,128,128);
  c.strokeStyle=col2;c.globalAlpha=.45;c.lineWidth=2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(4,64);c.lineTo(128,10+i*22);c.stroke();}c.globalAlpha=1;
  if(b.id==='monarch'||b.id==='butterfly'){c.fillStyle='#fff';for(let i=0;i<10;i++){c.beginPath();c.arc(112+Math.sin(i)*4,10+i*12,3,0,7);c.fill();}}
  if(b.id==='peacock'){for(const [x,y] of[[96,36],[96,96]]){c.fillStyle='#1a1a3a';c.beginPath();c.arc(x,y,16,0,7);c.fill();c.fillStyle='#5a8ad8';c.beginPath();c.arc(x,y,10,0,7);c.fill();c.fillStyle='#f6e8a0';c.beginPath();c.arc(x-3,y-3,4,0,7);c.fill();}}
  if(b.id==='whiteb'){c.fillStyle='#333';c.beginPath();c.arc(100,40,6,0,7);c.fill();c.fillRect(110,0,18,20);}
  if(b.id==='morpho'||b.id==='birdwing'){const g2=c.createLinearGradient(0,0,128,128);g2.addColorStop(0,'rgba(255,255,255,.35)');g2.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g2;c.fillRect(0,0,128,128);}
  if(b.kind==='dragon'){c.clearRect(0,0,128,128);c.fillStyle='rgba(220,240,255,.35)';c.fillRect(0,0,128,128);c.strokeStyle='rgba(60,80,100,.5)';c.lineWidth=1;for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,i*11);c.lineTo(128,i*11+6);c.stroke();c.beginPath();c.moveTo(i*11,0);c.lineTo(i*11+8,128);c.stroke();}}
  const t=new THREE.CanvasTexture(cv);BUG_TEX.set(key,t);return t;
}
function wingShape(fore,len,wid){const s=new THREE.Shape();s.moveTo(0,0);
  if(fore)s.bezierCurveTo(len*.3,wid*.9,len*.9,wid*1.05,len,wid*.55),s.bezierCurveTo(len*1.02,wid*.05,len*.5,-wid*.12,0,0);
  else s.bezierCurveTo(len*.2,-wid*.2,len*.85,-wid*.35,len*.8,-wid*.95),s.bezierCurveTo(len*.6,-wid*1.15,len*.15,-wid*.6,0,0);
  const g=new THREE.ShapeGeometry(s,10);const p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)/len,.5+p.getY(i)/(wid*2.2));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g;}
function makeBugMesh(b){
  if(b.kind==='spider')return makeTarantula();
  const g=new THREE.Group(),K=b.kind,col=b.col,col2=b.col2,glow=b.glow?{emissive:new THREE.Color(col).multiplyScalar(.7)}:{};
  const dk=phong(col2,{shininess:70}),shell=phong(col,Object.assign({shininess:110,specular:0x999999},glow)),soft=lam(col,glow);
  const add=(geo,mat,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);par.add(o);return o;};
  const ball=(r,mat,x,y,z,sx=1,sy=1,sz=1,par=g,seg=12)=>{const o=add(new THREE.SphereGeometry(r,seg,Math.round(seg*.75)),mat,x,y,z,par);o.scale.set(sx,sy,sz);return o;};
  const legs=(z0,span,len,mat=dk,yy=0)=>{len=Math.min(len,.1);for(let i=0;i<3;i++)for(const sd of[-1,1]){const l=add(new THREE.CylinderGeometry(.011,.008,len,5),mat,sd*(span*.55+len*.3),yy-.05,z0-i*span*.75);l.rotation.set((i-1)*.45,0,sd*.85);}};
  const antennae=(z,y,len,mat=dk,club=false)=>{for(const sd of[-1,1]){const pts=[new THREE.Vector3(sd*.02,y,z),new THREE.Vector3(sd*.06,y+len*.45,z+len*.35),new THREE.Vector3(sd*.1,y+len*.7,z+len*.75)];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),6,.005,4,false),mat,0,0,0);if(club)ball(.016,mat,sd*.1,y+len*.7,z+len*.75,1,1,1,g,6);}};
  const eyes=(z,y,r,x,mat=phong(0x1a1a1a,{shininess:120,specular:0xffffff}))=>{for(const sd of[-1,1])ball(r,mat,sd*x,y,z,1,1,1,g,8);};
  const wings=[];
  const clearMat=()=>curveMat(new THREE.MeshPhongMaterial({color:0xeef6ff,transparent:true,opacity:.32,side:THREE.DoubleSide,shininess:120,depthWrite:false}));
  // 얇은 막 날개: 끝이 둥근 타원
  const membrane=(len,wid,ang=0)=>{const gg=new THREE.CircleGeometry(.5,20);gg.scale(len,wid,1);gg.translate(len*.5,0,0);if(ang)gg.rotateZ(ang);return gg;};
  const wingPair=(geo,mat,x,z,rotY=0)=>{for(const sd of[-1,1]){const wg=new THREE.Group();wg.position.z=z;wg.userData.sd=sd;g.add(wg);const w=new THREE.Mesh(geo,mat);w.rotation.x=-Math.PI/2;if(sd<0)w.scale.x=-1;w.position.x=sd*x;w.rotation.z=0;wg.rotation.y=0;w.rotation.y=sd*rotY;wg.add(w);wings.push(wg);}};
  if(!K){// 나비
    ball(.025,dk,0,0,.02,1,1,5);ball(.035,dk,0,0,.15);eyes(.17,.01,.018,.025);antennae(.17,.01,.18,dk,true);
    const tex=wingTex(b),wm=curveMat(new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,transparent:true,alphaTest:.1}));
    for(const sd of[-1,1]){const wg=new THREE.Group();wg.userData.sd=sd;g.add(wg);
      for(const fore of[true,false]){const w=new THREE.Mesh(wingShape(fore,fore?.34:.28,fore?.27:.24),wm);w.rotation.x=-Math.PI/2;w.rotation.z=fore?.25:-.15;if(sd<0){w.scale.x=-1;}w.position.z=fore?.02:-.02;wg.add(w);}
      wings.push(wg);}}
  else if(K==='dragon'){for(let i=0;i<9;i++)ball(.028-i*.0015,i%2?soft:dk,0,0,-.05-i*.055,1,1,1.4,g,8);ball(.05,soft,0,0,.06,1,.9,1.3);ball(.045,soft,0,.01,.15);
    eyes(.17,.03,.035,.035,phong(0x3a8ad8,{shininess:120}));legs(.07,.035,.09);
    const wm=curveMat(new THREE.MeshPhongMaterial({map:wingTex(b),transparent:true,side:THREE.DoubleSide,depthWrite:false,shininess:120}));
    const wg=membrane(.5,.1);
    for(const z of[.09,.02])for(const sd of[-1,1]){const grp=new THREE.Group();grp.position.z=z;grp.userData.sd=sd;g.add(grp);const w=new THREE.Mesh(wg,wm);w.rotation.x=-Math.PI/2;if(sd<0)w.scale.x=-1;w.rotation.z=(z>.05?1:-1)*.1*sd;w.position.x=sd*.02;grp.add(w);wings.push(grp);}}
  else if(K==='ladybug'){const sh=new THREE.Mesh(new THREE.SphereGeometry(.2,20,14,0,Math.PI*2,0,Math.PI/2),shell);sh.scale.set(1,.85,1.15);g.add(sh);ball(.19,dk,0,-.005,0,1,.28,1.1,g,14);
    add(new THREE.BoxGeometry(.008,.01,.44),dk,0,.17,0);for(const [x,z,r] of[[.09,.07,.04],[-.09,.07,.04],[.12,-.06,.035],[-.12,-.06,.035],[.06,-.15,.03],[-.06,-.15,.03],[0,.17,.035]]){const d=ball(r,dk,x,.155-Math.hypot(x,z)*.25,z,1,.4,1,g,8);}
    const hd=ball(.09,dk,0,.03,.21,1,.8,.9);for(const sd of[-1,1])ball(.025,lam(0xffffff),sd*.05,.06,.27,1,.7,.5,g,6);legs(.06,.11,.12);antennae(.27,.05,.08,dk,true);
    const cm=clearMat();wingPair(membrane(.26,.13,-.5),cm,0,-.02);}
  else if(K==='bee'){ball(.11,soft,0,0,-.08,1,1,1.4);for(const z of[-.02,-.11,-.19]){const st=add(new THREE.TorusGeometry(.1-(Math.abs(z+.1)*.3),.03,8,18),dk,0,0,z);}
    ball(.08,lam(0x8a6a3a),0,.01,.07);ball(.065,dk,0,0,.16);eyes(.18,.02,.03,.045);antennae(.2,.03,.1);legs(.06,.07,.12);
    const wgeo=new THREE.CircleGeometry(.13,14);wgeo.scale(1.3,.6,1);wgeo.translate(.14,0,0);wingPair(wgeo,clearMat(),.02,.05);}
  else if(K==='stag'||K==='beetle'){const long=K==='stag';
    const el=new THREE.Mesh(new THREE.SphereGeometry(.18,20,14,0,Math.PI*2,0,Math.PI/2),shell);el.scale.set(.85,.75,1.35);g.add(el);ball(.17,dk,0,-.005,0,.8,.3,1.3,g,14);add(new THREE.BoxGeometry(.006,.01,.46),dk,0,.135,0);
    ball(.1,shell,0,.03,.24,1.2,.7,.8);ball(.07,dk,0,.02,.33);eyes(.35,.04,.02,.06);legs(.08,.15,.2);antennae(.38,.03,.08);
    if(long)for(const sd of[-1,1]){const pts=[new THREE.Vector3(sd*.04,.03,.38),new THREE.Vector3(sd*.12,.06,.5),new THREE.Vector3(sd*.06,.05,.64)];add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,.02,6,false),shell,0,0,0);
      const t=add(new THREE.ConeGeometry(.015,.06,5),shell,sd*.11,.07,.52);t.rotation.set(-.6,0,-sd*1.3);}
    else if(!b.glow){const pts=[new THREE.Vector3(0,.04,.35),new THREE.Vector3(0,.14,.46),new THREE.Vector3(0,.3,.44)];add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,.026,6,false),shell,0,0,0);
      const f=add(new THREE.ConeGeometry(.02,.06,5),shell,0,.32,.42);f.rotation.x=-.3;const h2=add(new THREE.ConeGeometry(.025,.12,5),shell,0,.15,.25);h2.rotation.x=.4;}
    else{ball(.09,phong(0xeaff7a,{emissive:new THREE.Color(0xd8ff6a),shininess:30}),0,-.02,-.2,1,.8,1.1);}
    wingPair(membrane(.34,.15,-.55),clearMat(),0,-.02);}
  else if(K==='cicada'){ball(.11,soft,0,0,-.02,1,.85,1.7);ball(.1,dk,0,.02,.16,1.25,.8,.8);eyes(.18,.05,.04,.11,phong(0x8a2a1a,{shininess:120}));legs(.06,.1,.13);antennae(.22,.04,.05);
    const wm=curveMat(new THREE.MeshPhongMaterial({color:0xe8f4f0,transparent:true,opacity:.42,side:THREE.DoubleSide,shininess:130,depthWrite:false}));
    wingPair(membrane(.5,.17,-.75),wm,.02,.02);}
  else if(K==='hopper'){ball(.06,soft,0,.02,-.05,1,1,3.2);ball(.06,soft,0,.04,.17,1,1.1,1.2);ball(.07,soft,0,.06,.27,.9,1.1,1);eyes(.3,.1,.022,.055);antennae(.3,.1,.32,dk);
    const wing=ball(.05,lam(col2),0,.07,-.06,.9,.35,3.2);
    for(const sd of[-1,1]){const fem=add(new THREE.CylinderGeometry(.03,.015,.26,6),soft,sd*.07,.12,-.05);fem.rotation.set(-1.15,0,sd*.2);const tib=add(new THREE.CylinderGeometry(.012,.01,.26,5),dk,sd*.09,.04,-.2);tib.rotation.set(.9,0,sd*.2);}
    legs(.15,.06,.12);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  g.scale.setScalar(b.size/.35*1.4);g.userData.wings=wings;return g;
}
const bugEligible=()=>BUGS.filter(b=>!b.ground&&(b.islands?b.islands.includes(CUR.id):true)&&bugSeasonOk(b));
function spawnBug(rnd=Math.random,force,fx,fz){
  let b=force;
  if(!b){const pool=bugEligible();if(!pool.length)return;const tw=pool.reduce((a,x)=>a+x.w,0);let r=rnd()*tw;b=pool[0];for(const x of pool){r-=x.w;if(r<=0){b=x;break;}}}
  let p=fx!=null?{x:fx,z:fz}:null;
  for(let k=0;k<300&&!p;k++){const x=(rnd()-.5)*CUR.R*2.1,z=(rnd()-.5)*CUR.R*2.1,h=hgt(x,z);if(h<LAND-.05||islandR(x,z)>CUR.R-1)continue;
    const nearW=Math.min(CUR.river.length?riverD(x,z):1e9,pondD(x,z)-3)<8,nearT=IS.objs.some(o=>o.kind==='tree'&&Math.hypot(o.x-x,o.z-z)<4);
    if(b.zone==='water'&&!nearW||b.zone==='forest'&&!nearT||b.zone==='meadow'&&(nearT||nearW))continue;p={x,z};}
  if(!p)p={x:rand(-15,15),z:rand(-15,15)};
  const m=makeBugMesh(b);IS.sc.add(m);
  const o={kind:'bug',bug:b,mesh:m,cx:p.x,cz:p.z,x:p.x,z:p.z,y:0,ph:rnd()*9,sp:.5+rnd()*.5,rad:1.5+rnd()*2.5,alive:true,flee:0};
  IS.bugs.push(o);IS.objs.push(o);
}
let bugTick=0;
function updBugs(dt){
  bugTick-=dt;
  if(bugTick<=0){bugTick=4;const ok=new Set(bugEligible().map(b=>b.id));
    for(const b of [...IS.bugs])if(!ok.has(b.bug.id)){IS.sc.remove(b.mesh);IS.bugs.splice(IS.bugs.indexOf(b),1);IS.objs.splice(IS.objs.indexOf(b),1);}
    if(IS.bugs.length<9&&ok.size)spawnBug();}
  for(const b of IS.bugs){const t=IS.t*b.sp+b.ph;
    if(b.flee>0){b.flee-=dt;b.cx+=Math.cos(b.ph)*dt*3;b.cz+=Math.sin(b.ph)*dt*3;}
    let nx=b.cx+Math.sin(t)*b.rad,nz=b.cz+Math.cos(t*.8)*b.rad;
    // 건물은 뚫고 지나가지 않고 벽을 따라 돌아가요
    for(const o of IS.objs){if(o.kind!=='deco'||!o.alive||o.col<1)continue;const dx=nx-o.x,dz=nz-o.z,d=Math.hypot(dx,dz),R=o.col+.45;if(d<R){const k=d>.01?R/d:1;nx=o.x+dx*k;nz=o.z+(d>.01?dz*k:R);if(Math.hypot(b.cx-o.x,b.cz-o.z)<R){b.cx=nx;b.cz=nz;}}}
    const gh=Math.max(hgt(nx,nz),0);
    const hop=b.bug.kind==='hopper';const ny=hop?gh+.08+Math.max(0,Math.sin(t*3.2))*.7:gh+(b.bug.kind==='dragon'?1.5:b.bug.kind==='ladybug'?.6:1.0)+Math.sin(t*2.3)*.35+(b.flee>0?1:0);
    b.mesh.rotation.y=Math.atan2(nx-b.x,nz-b.z);b.x=nx;b.z=nz;b.y=ny;b.mesh.position.set(nx,ny,nz);
    const fl=Math.sin(IS.t*({dragon:60,beetle:45,bee:70,ladybug:50,stag:45,cicada:40}[b.bug.kind]||14)+b.ph);for(const w of b.mesh.userData.wings)w.rotation.z=w.userData.sd*fl*(b.bug.kind==='dragon'?.35:.9);}
}
