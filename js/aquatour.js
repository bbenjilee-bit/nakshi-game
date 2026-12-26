'use strict';
/* ================= 한 맵으로 이어진 아쿠아리움 =================
   로비부터 마지막 해저터널까지 관을 앞뒤로 붙여서, 화면이 바뀌지 않고 걸어서 쭉 이어져요.
   · 관은 따로 만들어 두고(덩어리), 캐릭터와 가까운 관만 장면에 붙여요 → 맵이 길어도 가벼워요
   · 물고기 · 괴물은 가까운 것부터 조금씩 만들어서 걷는 중에 멈칫하지 않아요
   · 관마다 다른 배경색 · 안개 · 조명은 경계를 지날 때 서서히 바뀌어요 */
let MT=null;// {ch:{관:덩어리}, act:[붙어 있는 덩어리(앞→뒤)], cur, hemi, dir}
const MT_AHEAD=46,MT_BEHIND=12,_mtV=new THREE.Vector3(),_mtC=new THREE.Color();
function muLater(par,fn){if(IS.muQ)IS.muQ.push({par,fn});else fn();}
// 이 관에 전시된 것이 바뀌었는지 알아보는 표시
function mtSig(r){const m=museum(),k=r===-1?'fish':MU_HALLS[r].k;return JSON.stringify(k==='bug'?m.bug:k==='ani'?m.ani:k==='land'?m.lmon:k==='seafood'?m.sea:k==='mon'||k==='rmon'?m.mon:m.fish);}

/* 뒷벽 대신 아치 통로: 벽을 뚫고 다음 관 이름을 걸어요. 지나가면 벽과 뒤쪽 장식이 유리처럼 비쳐 시야를 안 가려요 */
function muArchway(r,n,dx){const sc=IS.isc,hx=IS.ihx,hz=IS.ihalf,c=muCol(n),wall=sc.children.find(m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&m.position.z<-hz&&m.geometry.parameters.width>hx*2),H=wall.geometry.parameters.height,wm=wall.material;
  sc.remove(wall);wall.geometry.dispose();
  const deco=ahUnit(sc,-hz+2.2);for(const o of sc.children.slice())if(o!==deco.up&&o!==deco.low&&o.position.z<-hz+4.4&&o.position.z>-hz-1&&!(o.isMesh&&/Plane|Circle|Ring/.test(o.geometry.type)&&Math.abs(o.rotation.x+Math.PI/2)<.01)&&!o.isLight&&o.position.y>-1&&!(o.isMesh&&o.position.y<.06))deco.up.add(o);
  const u=ahUnit(sc,-hz),W=1.35,x0=-hx-.15,x1=hx+.15,box=(a,b,y0,y1)=>muMesh(new THREE.BoxGeometry(b-a,y1-y0,.3),wm,(a+b)/2,(y0+y1)/2,-hz,u.up);
  box(x0,dx-W,0,H);box(dx+W,x1,0,H);if(H>3.1)box(dx-W,dx+W,2.9,H);
  const fr=muLm(0x2a2e36),gl=new THREE.MeshBasicMaterial({color:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.35)});
  for(const s of[-1,1]){muMesh(new THREE.BoxGeometry(.24,2.9,.6),fr,dx+s*(W+.02),1.45,-hz,u.up);muMesh(new THREE.BoxGeometry(.05,2.6,.05),gl,dx+s*(W-.11),1.35,-hz+.3,u.up);
    const a=s<0?x0:dx+W,b=s<0?dx-W:x1;IS.isolids.push({x:(a+b)/2,z:-hz,hw:(b-a)/2,hd:.15});}
  muMesh(new THREE.BoxGeometry(W*2+.4,.24,.6),fr,dx,2.95,-hz,u.up);muMesh(new THREE.BoxGeometry(W*2-.2,.05,.05),gl,dx,2.8,-hz+.3,u.up);
  const sg=makeSign((r===-1?'관람 시작 ⬆ ':'다음 ⬆ ')+muName(n),2.7,.46,'#ffffff','#'+new THREE.Color(c).getHexString());sg.position.set(dx,3.3,-hz+.33);u.up.add(sg);
  const mt=muMesh(new THREE.BoxGeometry(2.2,.03,.7),new THREE.MeshBasicMaterial({color:gl.color,transparent:true,opacity:.55}),dx,.045,-hz,sc);mt.renderOrder=1;}

/* ---------- 관 하나를 덩어리로 만들기 ---------- */
function mtBuild(r){
  const keep={};for(const k of['isc','muAnim','iobjs','isolids','muOcc','muCaustic','muStreak'])keep[k]=IS[k];
  IS.isc=null;IS.muAnim=[];IS.muOcc=[];IS.muQ=[];buildMuRoom(r);muAddDoors(r);
  const sc=IS.isc,g=new THREE.Group(),hm=sc.children.find(o=>o.isHemisphereLight),dl=sc.children.find(o=>o.isDirectionalLight);
  for(const o of sc.children.slice())if(!o.isLight)g.add(o);litSigns(g);
  const c={r,g,hz:IS.ihalf,hx:IS.ihx,zc:0,on:false,sig:mtSig(r),anim:IS.muAnim,occ:IS.muOcc,objs:IS.iobjs,sol:IS.isolids,ca:IS.muCaustic,st:IS.muStreak,q:IS.muQ,
    bg:sc.background.clone(),sky:hm.color.clone(),gnd:hm.groundColor.clone(),hi:hm.intensity,di:dl.intensity};
  for(const o of c.objs)o.lz=o.z;for(const b of c.sol)b.lz=b.z;for(const u of c.occ)u.lz=u.z;
  IS.muQ=null;Object.assign(IS,keep);return c;}
function mtFree(c){const a=IS.muAnim;IS.muAnim=c.anim;muFreeHQ();IS.muAnim=a;c.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});if(c.g.parent)c.g.parent.remove(c.g);}
function mtAttach(r,at){let c=MT.ch[r];if(c.sig!==mtSig(r)){mtFree(c);c=MT.ch[r]=mtBuild(r);}// 새로 기증한 게 있으면 다시 꾸며요
  c.zc=at(c);c.g.position.z=c.zc;for(const o of c.objs)o.z=o.lz+c.zc;for(const b of c.sol)b.z=b.lz+c.zc;for(const u of c.occ)u.z=u.lz+c.zc;IS.isc.add(c.g);c.g.updateMatrixWorld(true);c.on=true;return c;}
function mtDetach(c){IS.isc.remove(c.g);c.on=false;}
// 캐릭터 둘레에 필요한 관을 붙이고 먼 관을 떼요
function mtSync(){const P=IS.pl.g.position,A=MT.act;let ch=false;
  for(;;){const l=A[A.length-1],n=muNb(l.r,'N'),e=l.zc-l.hz;if(n===null||P.z-e>MT_AHEAD)break;A.push(mtAttach(n,c=>e-c.hz));ch=true;}
  for(;;){const f=A[0],n=muNb(f.r,'S'),e=f.zc+f.hz;if(n===null||e-P.z>MT_BEHIND)break;A.unshift(mtAttach(n,c=>e+c.hz));ch=true;}
  while(A.length>1&&A[0]!==MT.cur&&A[0].zc-A[0].hz-P.z>MT_BEHIND+6){mtDetach(A.shift());ch=true;}
  while(A.length>1&&A[A.length-1]!==MT.cur&&P.z-(A[A.length-1].zc+A[A.length-1].hz)>MT_AHEAD+6){mtDetach(A.pop());ch=true;}
  if(ch){IS.iobjs=A.flatMap(c=>c.objs);IS.isolids=A.flatMap(c=>c.sol);IS.muOcc=A.flatMap(c=>c.occ);}
  const cur=A.find(c=>P.z<=c.zc+c.hz&&P.z>c.zc-c.hz)||MT.cur;
  if(cur!==MT.cur){MT.cur=cur;IS.muRoom=cur.r;IS.ihalf=cur.hz;IS.ihx=cur.hx;toast(cur.r===-1?'로비예요.':`${MU_TOUR.indexOf(cur.r)}. ${muName(cur.r)}이에요.`);}}
function mtLight(){const P=IS.pl.g.position,c=MT.cur,A=MT.act,i=A.indexOf(c),B=5,a=c.zc+c.hz-P.z,b=P.z-(c.zc-c.hz);let o=null,k=0;
  if(a<B&&A[i-1]){o=A[i-1];k=.5-a/B/2;}else if(b<B&&A[i+1]){o=A[i+1];k=.5-b/B/2;}
  const mx=(t,p)=>{t.copy(c[p]);if(o)t.lerp(o[p],k);};mx(IS.isc.background,'bg');IS.isc.fog.color.copy(IS.isc.background);mx(MT.hemi.color,'sky');mx(MT.hemi.groundColor,'gnd');
  MT.hemi.intensity=o?lerp(c.hi,o.hi,k):c.hi;MT.dir.intensity=o?lerp(c.di,o.di,k):c.di;MT.dir.position.set(P.x+3,14,P.z+10);MT.dir.target.position.set(P.x,0,P.z);}
// 물고기 · 괴물은 가까운 것부터, 한 번에 조금씩 만들어요
function mtFill(ms,near){const P=IS.pl.g.position,t0=performance.now(),an=IS.muAnim;
  do{let bc=null,bi=-1,bd=near;for(const c of MT.act)for(let i=0;i<c.q.length;i++){c.q[i].par.getWorldPosition(_mtV);const d=Math.hypot(_mtV.x-P.x,_mtV.z-P.z);if(d<bd){bd=d;bc=c;bi=i;}}
    if(!bc)break;const [q]=bc.q.splice(bi,1);IS.muAnim=bc.anim;q.fn();IS.muAnim=an;}while(performance.now()-t0<ms);}
function muClamp(P){const A=MT.act,c=A.find(c=>P.z<=c.zc+c.hz&&P.z>c.zc-c.hz)||(P.z>A[0].zc?A[0]:A[A.length-1]);P.x=clamp(P.x,-c.hx+.4,c.hx-.4);P.z=clamp(P.z,A[A.length-1].zc-A[A.length-1].hz+.4,A[0].zc+A[0].hz-.2);}
{const _u=updMuseum;updMuseum=function(dt){if(!IS.inMuseum||!MT)return;mtSync();mtLight();mtFill(4,40);
  for(const c of MT.act){IS.muAnim=c.anim;IS.muCaustic=c.ca;IS.muStreak=c.st;_u(dt);}};}

/* ---------- 들어가기 · 나가기 ---------- */
function mtDispose(){if(!MT)return;for(const r in MT.ch)mtFree(MT.ch[r]);MT=null;IS.muAnim=[];}
function enterMuseum(r=-1){
  fade(()=>{const P=IS.pl.g,fresh=!(IS.inMuseum&&MT);P.parent&&P.parent.remove(P);
    if(fresh){mtDispose();MT={ch:{},act:[],cur:null};for(const k of MU_TOUR)MT.ch[k]=mtBuild(k);
      const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,16/9,.1,200);sc.background=new THREE.Color(0);sc.fog=new THREE.Fog(0,20,52);
      MT.hemi=new THREE.HemisphereLight(0xffffff,0,1);MT.dir=new THREE.DirectionalLight(0xfff4e4,.5);sc.add(MT.hemi,MT.dir,MT.dir.target);
      Object.assign(IS,{isc:sc,icam:cam,iN:9,inShop:true,inMuseum:true,mode:'interior'});CURVE_U.value=0;}
    else for(const c of MT.act)mtDetach(c);
    IS.isc.add(P);const c=mtAttach(r,()=>0);MT.act=[c];MT.cur=c;IS.muRoom=r;IS.ihalf=c.hz;IS.ihx=c.hx;IS.iobjs=c.objs;IS.isolids=c.sol;IS.muOcc=c.occ;sizeIsland();
    P.position.set(0,0,c.hz-1.5);P.rotation.y=Math.PI;IS.icam.position.set(0,5.7,c.hz+6.4);
    mtSync();mtLight();mtFill(250,24);$('#labels').style.visibility='hidden';$('#interiorBar').hidden=true;
    toast(r===-1?'아쿠아리움 로비예요! 오른쪽 안쪽 통로로 관람을 시작해서 쭉 걸어가면 반대편 출구로 나와요.':`${muName(r)}이에요.`);},400);}
function exitMuseum(out){
  fade(()=>{IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';IS.inShop=false;IS.inMuseum=false;CURVE_U.value=CURVE;mtDispose();
    const o=out&&IS.objs.find(o=>o.kind==='aquaout')||IS.objs.find(o=>o.kind==='aquadoor'),ry=o.ry!=null?o.ry:IS.aquaRy;IS.pl.g.position.set(o.x+Math.sin(ry)*.6,LAND,o.z+Math.cos(ry)*.6);IS.pl.g.rotation.y=ry;$('#labels').style.visibility='';
    if(IS.needRebuild){IS.needRebuild=false;rebuildKeep();}},400);}
// 로비에서 새로 기증하면 붙어 있던 다음 관도 바로 새로 꾸며요
{const _o=openDonate;openDonate=function(){if(MT&&MT.act.some(c=>c!==MT.cur&&c.sig!==mtSig(c.r))){for(const c of MT.act)if(c!==MT.cur)mtDetach(c);MT.act=[MT.cur];IS.iobjs=MT.cur.objs;IS.isolids=MT.cur.sol;IS.muOcc=MT.cur.occ;mtSync();}_o();};}
