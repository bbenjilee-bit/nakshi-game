'use strict';
/* ================= 케이블카: 섬 서쪽 끝 → 산꼭대기 → 섬 동쪽 끝 =================
   두 칸이 서로 반대로 오가요. 산꼭대기역에서는 잠깐 멈춰서, E를 누르면 내릴 수 있어요. */
const CABLE_ST={w:{n:'서쪽 바닷가역',s:0},t:{n:'산꼭대기역',s:CABLE.T},e:{n:'동쪽 바닷가역',s:CABLE.L}},CABLE_OUT={kind:'cableoff',x:0,z:0,alive:true,ok:false,t:''};
/* 케이블카 길 s 자리의 위치 · 높이 · 방향 */
function cablePt(s){s=clamp(s,0,CABLE.L);const C=IS.cab,p=cableXZ(s),a=cableXZ(s-1.2),b=cableXZ(s+1.2),l=Math.hypot(b.x-a.x,b.z-a.z)||1,w=s<CABLE.T,v=w?s/CABLE.T:(CABLE.L-s)/(CABLE.L-CABLE.T);
  return{x:p.x,z:p.z,y:lerp(w?C.yw:C.ye,C.yt,v)+(w?C.bw:C.be)*Math.sin(Math.PI*Math.pow(v,.75)),ux:(b.x-a.x)/l,uz:(b.z-a.z)/l};}
function makeCabin(col){const g=new THREE.Group(),A=lam(col),D=lam(0x2e3238),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;},gl=lam(0xbfe6f4,{transparent:true,opacity:.22,depthWrite:false});
  add(new THREE.BoxGeometry(1.9,.12,1.9),D,0,0,0);add(new THREE.BoxGeometry(2,.16,2),A,0,2.42,0);const top=add(new THREE.CylinderGeometry(.75,1.3,.26,4),A,0,2.62,0);top.rotation.y=Math.PI/4;
  for(const sx of[-1,1])for(const sz of[-1,1])add(new THREE.BoxGeometry(.1,2.4,.1),A,sx*.9,1.2,sz*.9);
  for(const s of[-1,1]){add(new THREE.BoxGeometry(.06,.62,1.76),A,s*.92,.36,0);add(new THREE.BoxGeometry(1.76,.62,.06),A,0,.36,s*.92);add(new THREE.BoxGeometry(.03,1.7,1.7),gl,s*.92,1.5,0);add(new THREE.BoxGeometry(1.7,1.7,.03),gl,0,1.5,s*.92);add(new THREE.BoxGeometry(.075,.1,1.8),lam(0xffffff),s*.925,.7,0);add(new THREE.BoxGeometry(1.8,.1,.075),lam(0xffffff),0,.7,s*.925);}
  add(new THREE.BoxGeometry(.1,1.1,.14),D,0,3.2,0);add(new THREE.BoxGeometry(.2,.16,.9),D,0,3.72,0);for(const s of[-1,1]){const w=add(new THREE.CylinderGeometry(.12,.12,.1,12),lam(0x8a9096),0,3.82,s*.32);w.rotation.z=Math.PI/2;}
  shadowAll(g);g.traverse(o=>{if(o.material===gl)o.castShadow=false;});return g;}
function poseCabs(u){const C=IS.cab,t=IS.t||0;C.u=u;[u,CABLE.L-u].forEach((v,i)=>{const p=cablePt(v),s=i?-1.35:1.35,g=C.g[i],q=Math.min(v,CABLE.L-v,Math.abs(v-CABLE.T));g.position.set(p.x+p.uz*s,p.y,p.z-p.ux*s);g.rotation.y=Math.atan2(p.ux,p.uz);g.rotation.z=Math.sin(t*1.4+i)*.02*clamp(q/12,0,1);});}
function addCable(){
  const C=IS.cab={u:0,g:[],w:[]},E=[cableXZ(0),cableXZ(CABLE.L)];C.yw=hgt(E[0].x,E[0].z)+.3;C.ye=hgt(E[1].x,E[1].z)+.3;C.yt=hgt(CABLE.A.x,CABLE.A.z)+.3;C.bw=C.be=0;
  // 나무 · 지붕 · 산비탈에 닿지 않게 줄 높이를 맞춰요
  for(const [k,a,b] of[['bw',0,CABLE.T],['be',CABLE.L,CABLE.T]])for(let n=0;n<70;n++){let low=false;for(let i=1;i<60&&!low;i++){const s=lerp(a,b,i/60),d0=Math.abs(s-a),d1=Math.abs(s-b),p=cablePt(s),need=Math.min(6.6,Math.max(0,d0-3)*.55,.3+Math.max(0,d1-3.5)*.3);for(const o of[-2.2,0,2.2])if(p.y-hgt(p.x+p.uz*o,p.z-p.ux*o)<need)low=true;}if(!low)break;C[k]+=.2;}
  const W=lam(0x8a5a34),G=lam(0x5a6068),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  for(const id of['w','t','e']){const top=id==='t',q=top?CABLE.A:id==='w'?E[0]:E[1],p=cablePt(CABLE_ST[id].s),f=id==='e'?-1:1,ux=top?CABLE.m[0]:p.ux*f,uz=top?CABLE.m[1]:p.uz*f,nx=uz,nz=-ux,g=wadd(new THREE.Group()),y=hgt(q.x,q.z),o=top?0:-1;// 끝 역은 줄 반대쪽(-)으로 지붕이 나와요
    g.position.set(q.x,y,q.z);g.rotation.y=Math.atan2(ux,uz);const add=(ge,m,x,yy,z)=>{const k=new THREE.Mesh(ge,m);k.position.set(x,yy,z);g.add(k);return k;};
    add(box(5.6,top?1.2:.14,4.4),lam(0xc09a68),0,top?-.46:.07,o*.7);for(let i=0;i<7;i++)add(box(5.62,.02,.04),W,0,.15,o*.7-1.9+i*.63);
    for(const sx of[-2.65,2.65])for(const sz of top?[-1.9,1.9]:[1.1,-2.6]){add(new THREE.CylinderGeometry(.1,.12,6,8),W,sx,1.7,sz);IS.objs.push({kind:'deco',x:q.x+nx*sx+ux*sz,z:q.z+nz*sx+uz*sz,col:.2,alive:true});}
    const rf=add(new THREE.CylinderGeometry(.05,3.9,1.5,4),lam({w:0x3a8ad0,t:0xd8503a,e:0xf0a02a}[id]),0,5.4,o*.75);rf.rotation.y=Math.PI/4;rf.scale.z=.8;add(box(5.7,.2,4.2),W,0,4.68,o*.75);
    if(!top){const wh=add(new THREE.TorusGeometry(1.35,.09,8,28),G,0,4.12,o*1.2);wh.rotation.x=Math.PI/2;C.w.push(wh);for(let i=0;i<2;i++){const sp=new THREE.Mesh(box(2.7,.08,.08),G);sp.rotation.z=i*Math.PI/2;wh.add(sp);}}
    else for(const s of[-1.35,1.35])for(const z of[-1.6,0,1.6]){const wh=add(new THREE.CylinderGeometry(.2,.2,.08,16),G,s,3.72,z);wh.rotation.z=Math.PI/2;}
    const T='🚡 '+CABLE_ST[id].n,sides=top?[]:[[0,-2.95,Math.PI]];for(const [x,z,r] of sides){const sg=makeSign(T,3.4,.6,'#ffffff','#c0402a');sg.position.set(x,3.98,z);sg.rotation.y=r;g.add(sg);}
    if(top)for(const s of[-1,1]){const sg=makeSign(T,3,.55,'#ffffff','#c0402a');sg.position.set(s*2.92,4.2,0);sg.rotation.y=s*Math.PI/2;g.add(sg);}
    curveAll(g);shadowAll(g,true);
    const bx=top?q.x+CABLE.in[0]*3.3:q.x-ux*1.7,bz=top?q.z+CABLE.in[1]*3.3:q.z-uz*1.7;IS.objs.push({kind:'cable',st:id,x:bx,z:bz,y:hgt(bx,bz),alive:true});addLabel('🚡 '+CABLE_ST[id].n,q.x,y+6.4,q.z);}
  // 줄 두 가닥 · 받침 기둥
  for(const s of[-1.35,1.35]){const pts=[];for(let i=0;i<=90;i++){const p=cablePt(CABLE.L*i/90);pts.push(new THREE.Vector3(p.x+p.uz*s,p.y+3.92,p.z-p.ux*s));}wadd(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),150,.035,5),G));}
  const free=s=>{const p=cablePt(s),h=hgt(p.x,p.z);return h>LAND-.1&&roadD(p.x,p.z)>1&&(riverD(p.x,p.z)>3)&&pondD(p.x,p.z)>CUR.pond.r+1.2&&trailD(p.x,p.z)>.5&&!onDeck(p.x,p.z)&&!IS.objs.some(o=>(o.col&&Math.hypot(o.x-p.x,o.z-p.z)<o.col+.9)||o.box&&Math.hypot(o.x-p.x,o.z-p.z)<Math.hypot(o.box.hw,o.box.hd)+.6);};
  for(const [a,b,n] of[[8,CABLE.T-8,5],[CABLE.T+8,CABLE.L-8,3]])for(let i=0;i<n;i++){const s0=lerp(a,b,n>1?i/(n-1):.5);let s=null;for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5])if(s0+d>=7&&s0+d<=CABLE.L-7&&Math.abs(s0+d-CABLE.T)>6&&free(s0+d)){s=s0+d;break;}if(s==null)continue;
    const p=cablePt(s),gy=hgt(p.x,p.z),h=p.y+4-gy,ry=Math.atan2(p.ux,p.uz),po=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.16,.34,h+.4,10),G));po.position.set(p.x,gy+h/2-.2,p.z);const ar=wadd(new THREE.Mesh(box(3.3,.18,.34),G));ar.position.set(p.x,gy+h,p.z);ar.rotation.y=ry;shadowAll(po);
    const st=wadd(new THREE.Mesh(new THREE.CylinderGeometry(.5,.62,.4,12),lam(0xc8c2b4)));st.position.set(p.x,gy+.12,p.z);IS.objs.push({kind:'deco',x:p.x,z:p.z,col:.55,alive:true});}
  C.g=[wadd(curveAll(makeCabin(0xe8604a))),wadd(curveAll(makeCabin(0x3a8ad0)))];for(const g of C.g)g.traverse(o=>{o.userData.noTwin=o===g||o.userData.noTwin;});poseCabs(0);}
/* 타기: from 역에서 dir 쪽으로 */
function cableStart(from,dir){const C=IS.cab,my=CABLE_ST[from].s,go=()=>{let i=Math.abs(C.u-my)<1.5?0:Math.abs(CABLE.L-C.u-my)<1.5?1:-1;if(i<0){i=from==='e'?1:0;poseCabs(i?CABLE.L-my:my);}
    setSit(false);IS.keys.clear();showTool(null);IS.cable={i,dir,s:my,v:0,wait:.9,at:null,goal:from==='t'?(dir>0?'e':'w'):'t',end:dir>0?'e':'w'};sfx('pop');CABLE_OUT.ok=false;CABLE_OUT.t=`${CABLE_ST[IS.cable.goal].n}으로 가는 중`;IS.pl.g.rotation.y=Math.atan2(cablePt(my).ux*dir,cablePt(my).uz*dir);
    toast(from==='t'?`🚡 ${CABLE_ST[IS.cable.end].n}으로 내려가요. 화면을 돌려 경치를 구경해요!`:`🚡 출발! 산꼭대기를 지나 ${CABLE_ST[IS.cable.end].n}까지 가요. 화면을 돌려 경치를 구경해요.`);};
  if(Math.abs(C.u-my)<1.5||Math.abs(CABLE.L-C.u-my)<1.5)go();else fade(()=>{if(!IS.cable&&IS.cab===C&&IS.mode!=='interior')go();},260);}
function cableGo(o){if(IS.cable||!IS.cab)return;if(o.st!=='t'){cableStart(o.st,o.st==='w'?1:-1);return;}
  openModal(`<h2>🚡 산꼭대기역</h2><p>어느 쪽으로 내려갈까요?</p><div class="btns"><button class="btn primary" id="cbW">⬅ ${CABLE_ST.w.n}</button><button class="btn primary" id="cbE">${CABLE_ST.e.n} ➡</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#cbW').onclick=()=>{closeModal();cableStart('t',-1);};$('#cbE').onclick=()=>{closeModal();cableStart('t',1);};$('#mClose').onclick=closeModal;}
function cableLeave(st){const u=IS.cab.u,P=IS.pl.g.position;leaveRides();poseCabs(u);const o=IS.objs.find(o=>o.kind==='cable'&&o.st===st);P.set(o.x,0,o.z);if(st==='t'){P.x+=CABLE.in[0]*.6;P.z+=CABLE.in[1]*.6;}P.y=hgt(P.x,P.z);const c=CABLE_ST[st].s,q=cableXZ(c);IS.pl.g.rotation.y=Math.atan2(P.x-q.x,P.z-q.z);if(IS.follower){IS.follower.x=P.x+.8;IS.follower.z=P.z+.8;}sfx('pop');
  toast(st==='t'?'🏔 산꼭대기에 내렸어요! 오솔길로 걸어 내려가거나 케이블카를 다시 타요.':`🚡 ${CABLE_ST[st].n}에 도착했어요.`);save();}
function cableOff(){if(IS.cable&&IS.cable.at==='t')cableLeave('t');}
const CABLE_V=8;
function updCable(dt){const K=IS.cable,C=IS.cab,P=IS.pl.g.position;
  if(K.wait>0){K.wait-=dt;K.v=0;if(K.wait<=0){if(K.at===K.end){cableLeave(K.end);return;}if(K.at==='t')K.goal=K.end;K.at=null;CABLE_OUT.ok=false;CABLE_OUT.t=`${CABLE_ST[K.goal].n}으로 가는 중`;}}
  else{const d=Math.abs(CABLE_ST[K.goal].s-K.s),vm=Math.min(CABLE_V,Math.sqrt(2*1.7*d)+.2);K.v=K.v<vm?Math.min(vm,K.v+2.4*dt):vm;K.s+=K.dir*Math.min(d,K.v*dt);if(d<.05){K.s=CABLE_ST[K.goal].s;K.at=K.goal;K.wait=K.goal===K.end?.8:7;if(K.goal!==K.end){CABLE_OUT.ok=true;sfx('pop');toast('🏔 산꼭대기역이에요. E를 누르면 내려요. 그냥 있으면 계속 가요.');}}}
  poseCabs(K.i?CABLE.L-K.s:K.s);const g=C.g[K.i];P.set(g.position.x,g.position.y+.07,g.position.z);CABLE_OUT.x=P.x;CABLE_OUT.z=P.z;CABLE_OUT.y=P.y;IS.walk=0;for(const w of C.w)w.rotation.z+=dt*K.v*.4;}
