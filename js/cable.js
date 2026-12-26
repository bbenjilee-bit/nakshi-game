'use strict';
/* ================= 섬과 섬을 잇는 긴 케이블카: 야자 섬 서쪽 끝 ↔ 불꽃 섬 동쪽 끝 =================
   다섯 섬 가운데 가장 멀리 떨어진 두 섬을 곧은 줄로 이어요. 바다를 건너 우리 섬 하늘 위도 지나가요.
   모형은 섬 고리와 함께 있어서 어느 섬에서나 보이고, 두 칸이 서로 반대로 오가요. */
const CABLE_ST={w:{isl:'tropical',s:0},e:{isl:'volcano',s:CABLE.L}},CABLE_OUT={kind:'cableoff',x:0,z:0,alive:true,ok:false,t:''},CB={u:0,g:[],w:[]};
const cableNm=st=>ISLANDS[CABLE_ST[st].isl].name;
// 받침 기둥 자리 (출발역에서 잰 거리). 두 섬의 길 · 철길과 우리 섬 땅은 피해서 세워요
const CABLE_PY=[-153,-104,-73,-42,45,76,106,159].map(X=>(X-CABLE.A[0])/CABLE.ux),CABLE_H=15;
/* 케이블카 길 s 자리의 위치 · 높이 (고리 좌표) */
function cablePt(s){s=clamp(s,0,CABLE.L);const t=1-Math.min(1,Math.max(0,Math.min(s,CABLE.L-s)-3)/50);let y=LAND+.3+CABLE_H*(1-t*t);
  for(let i=1;i<CABLE_PY.length;i++){const a=CABLE_PY[i-1],b=CABLE_PY[i];if(s>a&&s<b){const u=(s-a)/(b-a);y-=(b-a)*.07*u*(1-u);}}// 기둥 사이에서 살짝 처져요
  return{x:CABLE.A[0]+CABLE.ux*s,z:CABLE.A[1]+CABLE.uz*s,y};}
function makeCabin(col){const g=new THREE.Group(),A=lam(col),D=lam(0x2e3238),add=(ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);g.add(o);return o;},gl=lam(0xbfe6f4,{transparent:true,opacity:.22,depthWrite:false});
  add(new THREE.BoxGeometry(1.9,.12,1.9),D,0,0,0);add(new THREE.BoxGeometry(2,.16,2),A,0,2.42,0);const top=add(new THREE.CylinderGeometry(.75,1.3,.26,4),A,0,2.62,0);top.rotation.y=Math.PI/4;
  for(const sx of[-1,1])for(const sz of[-1,1])add(new THREE.BoxGeometry(.1,2.4,.1),A,sx*.9,1.2,sz*.9);
  for(const s of[-1,1]){add(new THREE.BoxGeometry(.06,.62,1.76),A,s*.92,.36,0);add(new THREE.BoxGeometry(1.76,.62,.06),A,0,.36,s*.92);add(new THREE.BoxGeometry(.03,1.7,1.7),gl,s*.92,1.5,0);add(new THREE.BoxGeometry(1.7,1.7,.03),gl,0,1.5,s*.92);add(new THREE.BoxGeometry(.075,.1,1.8),lam(0xffffff),s*.925,.7,0);add(new THREE.BoxGeometry(1.8,.1,.075),lam(0xffffff),0,.7,s*.925);}
  add(new THREE.BoxGeometry(.1,1.1,.14),D,0,3.2,0);add(new THREE.BoxGeometry(.2,.16,.9),D,0,3.72,0);for(const s of[-1,1]){const w=add(new THREE.CylinderGeometry(.12,.12,.1,12),lam(0x8a9096),0,3.82,s*.32);w.rotation.z=Math.PI/2;}
  shadowAll(g);g.traverse(o=>{if(o.material===gl)o.castShadow=false;});return g;}
function poseCabs(u){const t=IS.t||0;CB.u=u;[u,CABLE.L-u].forEach((v,i)=>{const p=cablePt(v),s=i?-1.35:1.35,g=CB.g[i],q=Math.min(v,CABLE.L-v);g.position.set(p.x+CABLE.uz*s,p.y,p.z-CABLE.ux*s);g.rotation.y=Math.atan2(CABLE.ux,CABLE.uz);g.rotation.z=Math.sin(t*1.4+i)*.02*clamp(q/12,0,1);});}
/* 역 · 줄 · 기둥 모형 */
function buildCable(par){
  const all=new THREE.Group(),W=lam(0x8a5a34),G=lam(0x5a6068),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);CB.w=[];
  for(const id of['w','e']){const f=id==='e'?-1:1,p=cablePt(CABLE_ST[id].s),g=new THREE.Group();g.position.set(p.x,LAND,p.z);g.rotation.y=Math.atan2(CABLE.ux*f,CABLE.uz*f);all.add(g);const add=(ge,m,x,y,z)=>{const k=new THREE.Mesh(ge,m);k.position.set(x,y,z);g.add(k);return k;};// +z: 줄이 나가는 쪽
    add(box(5.6,1.2,4.4),lam(0xc09a68),0,-.46,-.7);for(let i=0;i<7;i++)add(box(5.62,.02,.04),W,0,.15,-2.6+i*.63);
    for(const sx of[-2.65,2.65])for(const sz of[1.1,-2.6])add(new THREE.CylinderGeometry(.1,.12,6,8),W,sx,1.7,sz);
    const rf=add(new THREE.CylinderGeometry(.05,3.9,1.5,4),lam({w:0x3aa88a,e:0xd8503a}[id]),0,5.4,-.75);rf.rotation.y=Math.PI/4;rf.scale.z=.8;add(box(5.7,.2,4.2),W,0,4.68,-.75);
    const wh=add(new THREE.TorusGeometry(1.35,.09,8,28),G,0,4.12,-1.2);wh.rotation.x=Math.PI/2;CB.w.push(wh);for(let i=0;i<2;i++){const sp=new THREE.Mesh(box(2.7,.08,.08),G);sp.rotation.z=i*Math.PI/2;wh.add(sp);}
    for(const [z,r] of[[2.05,0],[-3.45,Math.PI]]){const sg=makeSign(`🚡 ${cableNm(id)} ➡ ${cableNm(id==='w'?'e':'w')}`,4.2,.62,'#ffffff','#c0402a');sg.position.set(0,4.4,z);sg.rotation.y=r;g.add(sg);}
    shadowAll(g,true);}
  for(const s of[-1.35,1.35]){const pts=[];for(let i=0;i<=220;i++){const p=cablePt(CABLE.L*i/220);pts.push(new THREE.Vector3(p.x+CABLE.uz*s,p.y+3.92,p.z-CABLE.ux*s));}all.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),260,.045,5),G));}
  for(const s of CABLE_PY){const p=cablePt(s),h=p.y+4+2.5,po=new THREE.Mesh(new THREE.CylinderGeometry(.2,.46,h,10),G);po.position.set(p.x,h/2-2.5,p.z);all.add(po);
    const ar=new THREE.Mesh(box(3.3,.2,.36),G);ar.position.set(p.x,p.y+4,p.z);ar.rotation.y=Math.atan2(CABLE.ux,CABLE.uz);all.add(ar);const st=new THREE.Mesh(new THREE.CylinderGeometry(.75,.9,3.4,14),lam(0xc8c2b4));st.position.set(p.x,-.35,p.z);all.add(st);po.castShadow=ar.castShadow=st.castShadow=true;}
  CB.g=[makeCabin(0xe8604a),makeCabin(0x3a8ad0)];for(const g of CB.g)all.add(g);curveAll(all);par.add(all);CB.all=all;poseCabs(0);}
{const _b=buildRing;buildRing=function(){_b.apply(this,arguments);buildCable(RG.grp);};}
/* 역 · 기둥 둘레를 비우고, 탈 수 있게 해요 */
const cableSt=id=>id==='tropical'?'w':id==='volcano'?'e':null;
function cableClear(x,z,m=0){const st=CUR&&cableSt(CUR.id);if(!st)return false;const c=ringC(),X=x+c[0]-CABLE.A[0],Z=z+c[1]-CABLE.A[1],s=X*CABLE.ux+Z*CABLE.uz,o=Math.abs(X*CABLE.uz-Z*CABLE.ux),d=st==='w'?s:CABLE.L-s;return d>-6-m&&d<17&&o<4.6+m||CABLE_PY.some(q=>Math.abs(q-s)<2+m&&o<2+m);}
{const _b=buildWorld;buildWorld=function(id){const r=_b.apply(this,arguments);const st=cableSt(CUR.id);if(!RINGI[CUR.id])return r;const c=ringC();
  for(const s of CABLE_PY){const p=cablePt(s);IS.objs.push({kind:'deco',x:p.x-c[0],z:p.z-c[1],col:.85,alive:true});}
  if(!st)return r;for(let i=IS.objs.length-1;i>=0;i--){const o=IS.objs[i];if((o.kind==='tree'||o.kind==='rock')&&cableClear(o.x,o.z)){if(o.mesh&&o.mesh.parent)o.mesh.parent.remove(o.mesh);IS.objs.splice(i,1);}}
  const f=st==='e'?-1:1,ux=CABLE.ux*f,uz=CABLE.uz*f,q=cablePt(CABLE_ST[st].s),x=q.x-c[0],z=q.z-c[1],at=(a,b)=>({x:x+uz*a+ux*b,z:z-ux*a+uz*b});
  for(const a of[-2.65,2.65])for(const b of[1.1,-2.6])IS.objs.push({kind:'deco',...at(a,b),col:.2,alive:true});
  IS.objs.push({kind:'cable',st,...at(0,-1.4),y:LAND,alive:true});addLabel(`🚡 케이블카 · ${cableNm(st==='w'?'e':'w')} 가는 역`,x,LAND+6.6,z);return r;};}
/* 타기 · 내리기 */
function cableGo(o){if(IS.cable||!CB.g.length)return;const st=o.st,to=st==='w'?'e':'w',my=CABLE_ST[st].s,i=Math.abs(CB.u-my)<1.5?0:1;
  setSit(false);IS.keys.clear();showTool(null);IS.cable={i,dir:to==='e'?1:-1,s:my,v:0,wait:.9,at:null,end:to};sfx('pop');CABLE_OUT.ok=false;CABLE_OUT.t=`${cableNm(to)}으로 가는 중`;IS.pl.g.rotation.y=Math.atan2(CABLE.ux*IS.cable.dir,CABLE.uz*IS.cable.dir);
  toast(`🚡 출발! 바다를 건너 ${cableNm(to)}까지 가요. 화면을 돌려 경치를 구경해요.`);}
function cableLeave(st){const id=CABLE_ST[st].isl;if(CUR.id!==id)ringSwitchNow(id);poseCabs(CB.u);leaveRides();const P=IS.pl.g.position,o=IS.objs.find(o=>o.kind==='cable'),c=ringC(),q=cablePt(CABLE_ST[st].s);P.set(o.x,0,o.z);P.y=hgt(P.x,P.z);IS.pl.g.rotation.y=Math.atan2(q.x-c[0]-P.x,q.z-c[1]-P.z);
  if(IS.follower){IS.follower.x=P.x+.8;IS.follower.z=P.z+.8;}sfx('pop');toast(`🚡 ${CUR.name}에 도착했어요!`);save();}
function cableOff(){}
const CABLE_V=11;
function cableOwner(){const X=cablePt(IS.cable.s).x;return X<-74?'tropical':X>74?'volcano':'home';}
{const _w=ringWant;ringWant=function(){return IS.cable?cableOwner():_w();};
 const _s=ringSwitchNow;ringSwitchNow=function(id){const k=IS.cable;_s(id);if(k)IS.cable=k;};}
function updCable(dt){const K=IS.cable,P=IS.pl.g.position;
  if(K.wait>0){K.wait-=dt;K.v=0;if(K.wait<=0&&K.at){cableLeave(K.end);return;}}
  else{const d=Math.abs(CABLE_ST[K.end].s-K.s),vm=Math.min(CABLE_V,Math.sqrt(2*1.7*d)+.2);K.v=K.v<vm?Math.min(vm,K.v+2.4*dt):vm;K.s+=K.dir*Math.min(d,K.v*dt);if(d<.05){K.s=CABLE_ST[K.end].s;K.at=K.end;K.wait=.8;}}
  poseCabs(K.i?CABLE.L-K.s:K.s);const g=CB.g[K.i],c=ringC();P.set(g.position.x-c[0],g.position.y+.07,g.position.z-c[1]);CABLE_OUT.x=P.x;CABLE_OUT.z=P.z;CABLE_OUT.y=P.y;IS.walk=0;for(const w of CB.w)w.rotation.z+=dt*K.v*.4;}
