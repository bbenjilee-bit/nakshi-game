'use strict';
/* ================= 타란튤라 대장: 불꽃 섬에서 탱크를 타면 나타나요 =================
   차례를 기다리지 않는 실시간 싸움이에요. 서로 움직이면서 쏘고 피해요.
   대장 기술: 거미줄 뱉기 · 높이 뛰어 덮치기 · 돌진 · 꼬마 거미 부르기. 바닥의 빨간 표시가 위험한 자리예요.
   덮치기와 돌진 뒤에는 잠깐 어지러워해서, 그때 맞히면 두 배로 아파해요. 탱크가 고장 나도 캐릭터는 다치지 않아요. */
const BO={g:null,st:null,cd:2.5,webs:[],kids:[],marks:[]},BO_HP=36,BO_ARM=100;
const bossOn=()=>!!BO.g&&!/dead|leave|rise/.test(BO.st);
function makeBoss(){
  const g=makeTarantula(),M=new Map();g.traverse(o=>{if(!o.isMesh)return;let m=M.get(o.material);if(!m){m=curveMat(o.material.clone());const h=m.color.getHex();m.color.setHex(h===0xe0702a?0xf03a2a:h===0x2a1a14?0x4a2440:h===0x140c0a?0x2c1428:h);M.set(o.material,m);}o.material=m;});
  const in_=g.children[0],Y=curveMat(lam(0xffc93a).clone()),R=curveMat(new THREE.MeshBasicMaterial({color:0xff4a2a})),K=curveMat(lam(0x1a0c14).clone()),F=curveMat(lam(0xfff2dc).clone()),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=true;in_.add(o);return o;};
  // 왕관 · 빨간 눈 · 화난 눈썹 · 큰 송곳니
  add(new THREE.CylinderGeometry(.13,.12,.07,16),Y,0,.42,.02);for(let i=0;i<6;i++){const a=i/6*6.283,x=Math.cos(a)*.115,z=.02+Math.sin(a)*.115;add(new THREE.ConeGeometry(.034,.1,6),Y,x,.5,z);add(new THREE.SphereGeometry(.016,8,6),i%2?R:F,x,.555,z);}
  for(const s of[-1,1]){add(new THREE.SphereGeometry(.05,14,10),R,s*.075,.33,.21);const b=add(new THREE.BoxGeometry(.1,.022,.03),K,s*.075,.39,.225);b.rotation.z=s*.45;const f=add(new THREE.ConeGeometry(.03,.15,8),F,s*.06,.15,.27);f.rotation.x=Math.PI-.25;}
  for(let i=0;i<3;i++){const q=add(new THREE.BoxGeometry(.3-i*.05,.012,.045),R,0,.485-i*.035,-.22-i*.12);q.rotation.x=-.25-i*.3;}
  g.userData.mats=[...M.values(),Y];g.scale.setScalar(4.3);return g;}
/* 위험 표시 */
function boMark(x,z,r,t){const m=new THREE.Mesh(new THREE.RingGeometry(r*.86,r,36),basic(0xff3a2a,{transparent:true,opacity:.9,side:THREE.DoubleSide,depthTest:false,depthWrite:false})),d=new THREE.Mesh(new THREE.CircleGeometry(r*.86,30),basic(0xff5a3a,{transparent:true,opacity:.3,side:THREE.DoubleSide,depthTest:false,depthWrite:false})),g=new THREE.Group();g.add(m,d);g.rotation.x=-Math.PI/2;g.position.set(x,Math.max(hgt(x,z),0)+.12,z);g.renderOrder=3;d.scale.setScalar(.05);IS.sc.add(g);const k={g,d,t:0,l:t};BO.marks.push(k);return k;}
const boFree=g=>{if(!g)return;IS.sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose();});};
function bossClear(){boFree(BO.g);BO.g=null;BO.st=null;for(const w of BO.webs)boFree(w.g);for(const k of BO.kids)boFree(k.g);for(const m of BO.marks)boFree(m.g);BO.webs=[];BO.kids=[];BO.marks=[];bossHud();}
const boLand=(x,z)=>hgt(x,z)>LAND-.5&&islandR(x,z)<CUR.R-1&&pondD(x,z)>CUR.pond.r+.8;
function bossStart(){const c=S.car;for(let k=0;k<80;k++){const a=Math.random()*6.283,d=rand(10,15),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(!boLand(x,z)||hgt(x,z)>LAND+2)continue;
    Object.assign(BO,{g:makeBoss(),st:'rise',t:0,x,z,y:hgt(x,z),ry:Math.atan2(c.x-x,c.z-z),hp:BO_HP,arm:BO_ARM,inv:0,slow:0,s:Math.random()<.5?1:-1,next:1.8,walk:0,vx:0,vz:0,dodge:0,calls:0,far:0,ph:0});BO.g.position.set(x,BO.y-4,z);BO.g.rotation.y=BO.ry;IS.sc.add(BO.g);
    toast('👑 땅이 흔들려요… 타란튤라 대장이 나타났어요! 움직이면서 대포를 쏘고, 빨간 표시는 피해요!');sfx('monster');shakeCam(.5);bossHud();return true;}return false;}
function bossLeave(t){if(!BO.g||/dead|leave/.test(BO.st))return;BO.st='leave';BO.t=0;BO.cd=20;for(const w of BO.webs)boFree(w.g);for(const m of BO.marks)boFree(m.g);for(const k of BO.kids){tkPuff(k.x,k.y+.4,k.z,3,0xf4efe6,.3);boFree(k.g);}BO.webs=[];BO.marks=[];BO.kids=[];if(t)toast(t);bossHud();}
/* 탱크가 맞았어요 */
function bossHurt(n,slow){if(!bossOn()||BO.inv>0||!inTank())return;BO.inv=.7;BO.arm=Math.max(0,BO.arm-n);if(slow)BO.slow=1.6;const c=S.car,y=IS.car.position.y;pop(slow?'끈적! 느려졌어요':`탱크 -${n}`,slow?'#ffffff':'#ff8a78',c.x,y+2.8,c.z,true);for(let i=0;i<5;i++)tkBit(c.x,y+1,c.z,[0xffd23a,0xb8bec4][i%2],.1,.1,.22,.7);shakeCam(.3);sfx('hurt');bossHud();
  if(BO.arm<=0){tkPuff(c.x,y+1,c.z,14,0x8a8a8a,.9);tkBoom(1);bossLeave();toast('💨 탱크가 고장 났어요! 대장은 땅속으로 돌아갔어요. 탱크는 금방 고쳐지니까 잠시 뒤에 다시 도전해요.');if(!S.car.w)carOut();save();}}
/* 대포알이 닿았는지 (tank.js 에서 불러요) */
function bossHit(P){if(!BO.g)return false;for(const k of BO.kids)if(Math.hypot(P.x-k.x,P.z-k.z)<.95&&P.y<k.y+1.4){boKid(k);return true;}
  if(!bossOn()||Math.hypot(P.x-BO.x,P.z-BO.z)>1.75||Math.abs(P.y-BO.g.position.y-1.1)>1.9)return false;
  const cr=BO.st==='stun',n=cr?2:1;BO.hp-=n;pop(cr?`급소! -${n}`:`-${n}`,cr?'#ffe066':'#ffffff',BO.x,BO.g.position.y+3.4,BO.z,true);flashMats(BO.g.userData.mats,0xff6a5a);tkPuff(P.x,P.y,P.z,7,0xfff0d0,.5);for(let i=0;i<4;i++)tkBit(P.x,P.y,P.z,0x4a2440,.12,.12,.12,.8);tkBoom(.6);shakeCam(.1);BO.sq=1;bossHud();
  if(BO.hp<=0)bossWin();else if(BO.hp<=BO_HP*(BO.calls?.25:.55)&&BO.calls<2){BO.calls++;boCall();}return true;}
function bossWin(){bossLeave();BO.st='dead';BO.t=0;BO.cd=100;S.bossW=(S.bossW||0)+1;const g=S.bossW===1?1500:600;S.gold+=g;gainXp(120);sfx('win');save();updHud();toast(`🏆 타란튤라 대장을 이겼어요! +${fmt(g)} G${S.bossW>1?` · ${S.bossW}번째 승리`:' · 첫 승리 보너스!'}`);}
/* 꼬마 거미 */
function boCall(){toast(BO.calls===1?'🕷 대장이 화났어요! 꼬마 거미들을 불렀어요. 대포로 맞히거나 탱크로 밀어내요.':'🕷 마지막 힘을 내고 있어요! 조금만 더!');sfx('monster');for(let i=0;i<3;i++){const a=BO.ry+(i-1)*1.1,g=makeTarantula();curveAll(g);g.scale.setScalar(1.7);const x=BO.x+Math.sin(a)*2.2,z=BO.z+Math.cos(a)*2.2;g.position.set(x,hgt(x,z),z);IS.sc.add(g);tkPuff(x,hgt(x,z)+.4,z,3,0xd8c8a8,.3);BO.kids.push({g,x,z,y:hgt(x,z),w:0,t:0});}}
function boKid(k){const i=BO.kids.indexOf(k);if(i<0)return;BO.kids.splice(i,1);boFree(k.g);tkPuff(k.x,k.y+.5,k.z,6,0xf4efe6,.4);pop('뿅!','#fff',k.x,k.y+1.4,k.z);sfx('pop');}
/* 거미줄 뱉기 */
function boWeb(){const c=S.car,n=BO.ph?4:3,T=.95,v=IS.carSpd*T*.6;for(let i=0;i<n;i++){const o=i?rand(2.2,4.2):0,a=rand(0,6.283),x=c.x+Math.sin(c.ry)*v+Math.sin(a)*o,z=c.z+Math.cos(c.ry)*v+Math.cos(a)*o,g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.34,1),basic(0xffffff)),new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),basic(0xc8d4e0,{wireframe:true})));IS.sc.add(g);boMark(x,z,1.5,T+i*.12);BO.webs.push({g,x0:BO.x+Math.sin(BO.ry)*1.2,z0:BO.z+Math.cos(BO.ry)*1.2,y0:BO.g.position.y+1.4,x,z,t:0,l:T+i*.12});}sfx('cast');}
function bossHud(){let b=$('#bossHud');if(!b)return;const on=bossOn()||BO.g&&BO.st==='rise';if(b.hidden===!!on)b.hidden=!on;if(!on)return;
  $('#bossBar').style.width=`${clamp(BO.hp/BO_HP*100,0,100)}%`;$('#tankBar').style.width=`${clamp(BO.arm/BO_ARM*100,0,100)}%`;$('#bossNm').textContent=BO.st==='stun'?'👑 타란튤라 대장 · 어지러워요! 지금이에요':BO.ph?'👑 타란튤라 대장 · 화났어요':'👑 타란튤라 대장';}
function boSet(st){BO.st=st;BO.t=0;bossHud();}
function updBoss(dt){
  const ok=CUR&&CUR.id==='volcano'&&IS.mode!=='interior',tk=ok&&inTank();
  if(!BO.g){if(tk&&!S.car.w&&!B&&$('#modal').hidden&&!onDeck(S.car.x,S.car.z)&&!IS.fainted){BO.cd-=dt;if(BO.cd<=0)BO.cd=bossStart()?20:1;}else if(BO.cd>2.5)BO.cd-=dt;return;}
  if(!$('#modal').hidden||B)return;// 창을 열면 싸움도 잠깐 멈춰요
  dt=Math.min(dt,.06);const c=S.car,G=BO.g,dx=c.x-BO.x,dz=c.z-BO.z,d=Math.hypot(dx,dz)||1,ang=Math.atan2(dx,dz);BO.t+=dt;BO.inv=Math.max(0,BO.inv-dt);BO.slow=Math.max(0,BO.slow-dt);BO.dodge=Math.max(0,BO.dodge-dt);BO.sq=Math.max(0,(BO.sq||0)-dt*4);BO.ph=BO.hp<=BO_HP*.55?1:0;
  if(!/dead|leave/.test(BO.st)){if(!tk)bossLeave('타란튤라 대장이 땅속으로 돌아갔어요. 탱크를 타면 다시 나타나요.');else{const f0=BO.far;BO.far=d>32||c.w?BO.far+dt:0;if(f0<3&&BO.far>=3)toast('🕷 대장에게서 너무 멀어요! 불꽃 섬 땅 위로 돌아오지 않으면 대장이 가 버려요.');if(BO.far>11)bossLeave('너무 멀어져서 대장이 돌아갔어요. 불꽃 섬 땅 위에서 다시 만나요.');}}
  if(BO.slow>0&&tk)IS.carSpd=Math.min(IS.carSpd,2.6);
  let h=0,tilt=0,sp=0,face=ang;const mv=(vx,vz)=>{const nx=BO.x+vx*dt,nz=BO.z+vz*dt;if(boLand(nx,nz)&&Math.abs(hgt(nx,nz)-hgt(BO.x,BO.z))<.9){BO.x=nx;BO.z=nz;BO.vx=vx;BO.vz=vz;return true;}BO.vx=BO.vz=0;return false;},near=r=>tk&&Math.hypot(c.x-BO.x,c.z-BO.z)<r;
  switch(BO.st){
    case'rise':{const k=Math.min(1,BO.t/1.5);h=-4*(1-k)*(1-k);if(Math.random()<dt*24)tkPuff(BO.x,BO.y+.3,BO.z,2,0x9a8468,1.6);if(k>=1)boSet('move');break;}
    case'move':{const v=(BO.ph?5.8:4.6)*(BO.dodge>0?2.3:1),rad=clamp((d-9.5)/3,-1,1)*.9,ux=dx/d,uz=dz/d;let vx=(uz*BO.s+ux*rad),vz=(-ux*BO.s+uz*rad);const l=Math.hypot(vx,vz)||1;vx*=v/l;vz*=v/l;sp=v;
      if(!mv(vx,vz)){BO.s*=-1;if(!mv(-vx,-vz)){const q=Math.hypot(BO.x,BO.z)||1;if(!mv(-BO.x/q*v,-BO.z/q*v))mv(ux*v,uz*v);}}
      if((BO.next-=dt)<=0&&d<26){const r=Math.random(),q=c.w?'web':r<.45||d>17?'web':r<.75?'crouch':'aim';boSet(q);BO.next=BO.ph?rand(.9,1.6):rand(1.6,2.5);if(Math.random()<.4)BO.s*=-1;if(q==='aim'){BO.da=ang;}}break;}
    case'web':{tilt=-.38*Math.sin(Math.min(1,BO.t/.6)*Math.PI/2);if(BO.t>.7){boWeb();boSet('move');}break;}
    case'crouch':{h=-.35*Math.min(1,BO.t/.4);if(BO.t>.5){const p=IS.carSpd*.55;let x=c.x+Math.sin(c.ry)*p,z=c.z+Math.cos(c.ry)*p;if(!boLand(x,z)){x=c.x;z=c.z;}if(!boLand(x,z)){boSet('move');break;}BO.j={x0:BO.x,z0:BO.z,x,z};boMark(x,z,2.9,1.05);boSet('air');sfx('monster');}break;}
    case'air':{const k=Math.min(1,BO.t/1.05),j=BO.j;BO.x=lerp(j.x0,j.x,k);BO.z=lerp(j.z0,j.z,k);h=5.6*4*k*(1-k);tilt=(k-.5)*.7;if(k>=1){tkPuff(BO.x,hgt(BO.x,BO.z)+.3,BO.z,12,0xb8a488,1.9);tkBoom(1);shakeCam(.35);if(near(3))bossHurt(20);boSet('stun');BO.sl=1.7;}break;}
    case'aim':{face=BO.da;h=Math.sin(BO.t*46)*.05;if(BO.t<.45)BO.da=ang;else if(!BO.am){BO.am=1;for(let i=1;i<=5;i++)boMark(BO.x+Math.sin(BO.da)*i*2.3,BO.z+Math.cos(BO.da)*i*2.3,1.25,.45);}if(BO.t>.95){BO.am=0;boSet('dash');}break;}
    case'dash':{face=BO.da;sp=13;const go=mv(Math.sin(BO.da)*13,Math.cos(BO.da)*13);if(Math.random()<dt*30)tkPuff(BO.x,hgt(BO.x,BO.z)+.3,BO.z,1,0xb8a488,.5);const hit=near(2.5);if(hit)bossHurt(15);if(!go||hit||BO.t>.95){boSet('stun');BO.sl=1.3;}break;}
    case'stun':{face=BO.ry;tilt=.12;G.rotation.z=Math.sin(BO.t*9)*.1;BO.vx=BO.vz=0;if(Math.random()<dt*7)pop('💫','#ffe066',BO.x+rand(-.8,.8),BO.y+3,BO.z+rand(-.5,.5));if(BO.t>BO.sl){G.rotation.z=0;boSet('move');}break;}
    case'dead':{face=BO.ry;const k=Math.min(1,BO.t/.6);G.rotation.z=k*Math.PI;h=k*1.6;if(Math.random()<dt*14)tkPuff(BO.x+rand(-1,1),BO.y+rand(.4,1.6),BO.z+rand(-1,1),1,0xffe9a0,.4);if(BO.t>1.7)G.scale.setScalar(4.3*Math.max(.01,1-(BO.t-1.7)/.5));if(BO.t>2.2){tkPuff(BO.x,BO.y+1,BO.z,16,0xfff6d8,1.2);hearts(BO.x,BO.y+1.4,BO.z,9);bossClear();return;}break;}
    case'leave':{face=BO.ry;const k=Math.min(1,BO.t/1.1);h=-4.2*k*k;if(Math.random()<dt*24)tkPuff(BO.x,BO.y+.3,BO.z,2,0x9a8468,1.5);if(k>=1){bossClear();return;}break;}}
  if(BO.st!=='stun'&&BO.st!=='dead')G.rotation.z=0;
  // 대장과 탱크는 서로 겹치지 않아요
  if(tk&&/move|stun|web|aim|crouch|dead/.test(BO.st)){const e=3-Math.hypot(c.x-BO.x,c.z-BO.z);if(e>0)mv(-dx/d*Math.min(9,e*8),-dz/d*Math.min(9,e*8));}
  let e=face-BO.ry;e=Math.atan2(Math.sin(e),Math.cos(e));BO.ry+=e*Math.min(1,dt*7);BO.y=lerp(BO.y,Math.max(hgt(BO.x,BO.z),0),Math.min(1,dt*10));G.position.set(BO.x,BO.y+h,BO.z);G.rotation.order='YXZ';G.rotation.y=BO.ry;G.rotation.x=tilt;if(BO.st!=='dead'){const q=BO.sq*.1;G.scale.set(4.3*(1+q),4.3*(1-q),4.3*(1+q));}
  BO.walk+=dt*sp*2.1;for(const L of G.userData.legs)L.rotation.x=BO.st==='dead'?.5:BO.st==='air'?.45:Math.sin(BO.walk+L.userData.i*1.6+(L.userData.sd>0?Math.PI:0))*.35*(sp>0?1:.12);
  // 거미줄 · 표시 · 꼬마 거미
  for(let i=BO.webs.length-1;i>=0;i--){const w=BO.webs[i];w.t+=dt;const k=Math.min(1,w.t/w.l),gy=Math.max(hgt(w.x,w.z),0);w.g.position.set(lerp(w.x0,w.x,k),lerp(w.y0,gy,k)+3.4*4*k*(1-k),lerp(w.z0,w.z,k));w.g.rotation.x+=dt*7;w.g.rotation.y+=dt*5;if(k>=1){tkPuff(w.x,gy+.2,w.z,5,0xffffff,.7);if(tk&&Math.hypot(c.x-w.x,c.z-w.z)<1.9)bossHurt(9,true);boFree(w.g);BO.webs.splice(i,1);}}
  for(let i=BO.marks.length-1;i>=0;i--){const m=BO.marks[i];m.t+=dt;m.d.scale.setScalar(Math.min(1,.05+m.t/m.l));if(m.t>m.l+.08){boFree(m.g);BO.marks.splice(i,1);}}
  for(const k of BO.kids.slice()){const x=c.x-k.x,z=c.z-k.z,l=Math.hypot(x,z)||1,nx=k.x+x/l*5.2*dt,nz=k.z+z/l*5.2*dt;k.t+=dt;if(hgt(nx,nz)>LAND-.6){k.x=nx;k.z=nz;}k.y=hgt(k.x,k.z);k.w+=dt*22;k.g.position.set(k.x,Math.max(k.y,0),k.z);k.g.rotation.y=Math.atan2(x,z);for(const L of k.g.userData.legs)L.rotation.x=Math.sin(k.w+L.userData.i*1.6+(L.userData.sd>0?Math.PI:0))*.4;
    if(l<1.75){const run=IS.carSpd>4;boKid(k);if(!run)bossHurt(5);}else if(k.t>14)boKid(k);}
  // 화면이 대장을 따라가요 (직접 돌리는 동안은 그대로)
  if(bossOn()&&tk&&!IS.dragging&&!onDeck(c.x,c.z)&&d>3){let y=Math.atan2(c.x-BO.x,c.z-BO.z)-IS.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));IS.yaw+=y*Math.min(1,dt*1.7);}}
/* 포탑은 가까운 꼬마 거미나 대장을 스스로 노려요. 움직이는 쪽을 조금 앞서 겨눠요 */
{const _t=tkTarget;tkTarget=function(){if(!bossOn())return _t();const c=S.car;let o={x:BO.x+BO.vx*.35,z:BO.z+BO.vz*.35,y:BO.g.position.y+1.1};if(BO.st==='air'){o.x=BO.j.x;o.z=BO.j.z;o.y=BO.y+1.2;}let bd=5.5;for(const k of BO.kids){const d=Math.hypot(k.x-c.x,k.z-c.z);if(d<bd){bd=d;o={x:k.x,z:k.z,y:k.y+.4};}}const dx=o.x-c.x,dz=o.z-c.z;let a=Math.atan2(dx,dz)-c.ry;return{id:'boss',boss:true,h:o,y:o.y,d:Math.hypot(dx,dz),a:Math.atan2(Math.sin(a),Math.cos(a))};};
 const _f=tankFire;tankFire=function(){const n=TK.shells.length;_f();if(TK.shells.length>n&&bossOn()){TK.shells[TK.shells.length-1].userData.boss=true;if(BO.st==='move'&&BO.dodge<=0&&Math.random()<(BO.ph?.35:.22)){BO.dodge=.35;if(Math.random()<.5)BO.s*=-1;}}};
 const _u=updTank;updTank=function(dt){_u(dt);updBoss(dt);};
 const _b=buildWorld;buildWorld=function(){if(BO.g)bossClear();return _b.apply(this,arguments);};
 const _c=carIn;carIn=function(){const a=IS.drive;_c();if(!a&&inTank()){if(CUR.id==='volcano')toast('🎯 탱크 출동! 곧 타란튤라 대장이 나타나요. 스페이스바(💥 발사)로 쏘고, 빨간 표시는 피해요.');else if(!CUR.home)toast('🎯 탱크 출동! 불꽃 섬에 가면 타란튤라 대장과 싸울 수 있어요.');}};
 const h=document.createElement('div');h.id='bossHud';h.hidden=true;h.innerHTML='<div id="bossNm">👑 타란튤라 대장</div><div class="bb"><i id="bossBar"></i></div><div class="tb"><span>🛡 탱크</span><div class="bb"><i id="tankBar"></i></div></div>';const host=document.getElementById('stageWrap');if(host)host.appendChild(h);
 const st=document.createElement('style');st.textContent=`#bossHud{position:absolute;left:50%;bottom:112px;transform:translateX(-50%);width:min(340px,44vw);background:rgba(58,28,48,.86);color:#fff;border-radius:14px;padding:7px 12px 9px;font-family:var(--display,inherit);font-size:14px;text-align:center;z-index:5;pointer-events:none}#bossHud[hidden]{display:none}html.mob #bossHud{bottom:52px}#bossHud .bb{height:11px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden;flex:1}#bossHud .bb i{display:block;height:100%;width:100%;background:#ff5a4a;border-radius:6px;transition:width .2s}#bossHud .tb{display:flex;align-items:center;gap:7px;margin-top:6px;font-size:12px}#bossHud .tb .bb{height:8px}#bossHud .tb i{background:#7ad66a}#bossNm{margin-bottom:4px;white-space:nowrap}`;document.head.appendChild(st);}
