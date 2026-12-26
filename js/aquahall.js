'use strict';
/* ================= 진짜 아쿠아리움 같은 관람실 =================
   · 바위벽에 박힌 창 수조와 둥근 원통 수조를 서식지(구역)별로 배치하고, 구불구불한 관람로로 이어요.
   · 바다관 끝에는 해저터널, 강관은 유리 바닥 아래로 물길, 해산물관에는 낮은 터치풀이 있어요.
   · 이미 지나온 벽은 스르르 내려가서, 캐릭터가 벽에 가려지지 않아요. */
const AH_HX=12,AH_P=4.7;
const AH_WALL={river:0x5c6450,bloom:0x4f7050,tropical:0x2f7484,dock:0x3d5c70,sea:0x26507e,ice:0x86b0c8,volcano:0x563430,deep:0x1c2650};
const AH_FLOOR={river:0x4c5546,bloom:0x48604a,tropical:0x2c5a6c,dock:0x2a4a60,sea:0x1f3e64,ice:0x5a8098,volcano:0x43292a,deep:0x141c3c};
let AH_GLOW=null;
function ahGlowTex(){if(AH_GLOW)return AH_GLOW;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return AH_GLOW=new THREE.CanvasTexture(c);}
// 수조 불빛이 바닥에 번져요
function ahPool(sc,x,z,w,d,c,o=.5){const m=muMesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:ahGlowTex(),color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}),x,.035,z,sc);m.rotation.x=-Math.PI/2;return m;}
/* 한 줄(벽)씩: low 는 늘 보이고 up 은 캐릭터가 뒤로 지나가면 내려가요 */
// 캐릭터 앞을 가리는 수조 · 벽은 제자리에 선 채로 유리처럼 비쳐 보여요 (s: 1 또렷 → 0 비침)
const AH_SEE=.1;
function ahGhost(u){const k=lerp(AH_SEE,1,u.s),M=u.gm||(u.gm=new Map());
  const gh=m=>{let c=M.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.transparent=true;M.set(m,c);}c.opacity=(m.transparent?m.opacity:1)*k;return c;};
  u.up.traverse(o=>{if(!o.material)return;const d=o.userData;
    if(u.s>=1){if(d.gm0){o.material=d.gm0;d.gm0=null;}return;}
    if(!d.gm0)d.gm0=o.material;o.material=Array.isArray(d.gm0)?d.gm0.map(gh):gh(d.gm0);});
  if(u.s>=1){for(const c of M.values())c.dispose();M.clear();}}
function ahUnit(sc,z){const u={z,s:1,low:new THREE.Group(),up:new THREE.Group()};sc.add(u.low,u.up);(IS.muOcc=IS.muOcc||[]).push(u);return u;}
function ahHole(t,x,w,y0,y1){const p=new THREE.Path();if(t==='c'){p.absarc(x,(y0+y1)/2,(y1-y0)/2,0,Math.PI*2);return p;}
  const a=x-w/2,b=x+w/2,r=t==='arch'?Math.min(.7,w*.3):.24,q=.16;p.moveTo(a+q,y0);p.lineTo(b-q,y0);p.quadraticCurveTo(b,y0,b,y0+q);p.lineTo(b,y1-r);p.quadraticCurveTo(b,y1,b-r,y1);p.lineTo(a+r,y1);p.quadraticCurveTo(a,y1,a,y1-r);p.lineTo(a,y0+q);p.quadraticCurveTo(a,y0,a+q,y0);return p;}
// 창이 뚫린 벽 (z: 벽 앞면)
function ahFacade(par,x0,x1,z,H,holes,col,rim,rocky){
  const s=new THREE.Shape(),n=Math.max(2,Math.round((x1-x0)/.9)),r=mulberry(Math.round(x0*13+z*7)+99);s.moveTo(x0,0);s.lineTo(x1,0);
  for(let i=0;i<=n;i++){const x=lerp(x1,x0,i/n);s.lineTo(x,H+(rocky?(r()-.4)*.42:0));}s.closePath();for(const h of holes)s.holes.push(h);
  const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2,curveSegments:14});const m=muMesh(g,muLm(col,{}),0,0,z-.25,par);
  for(const h of holes){const q=h.getPoints(14).map(p=>new THREE.Vector3(p.x,p.y,z+.03));if(q[0].distanceTo(q[q.length-1])<.01)q.pop();muMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q,true,'catmullrom',.1),q.length*2,.04,6,true),new THREE.MeshBasicMaterial({color:rim}),0,0,0,par);}
  return m;}
// 창 안쪽: 뒷벽 · 모래 · 장식 · 물
function ahInside(par,x,zc,w,D,zk,h=1.5){const Z=MU_ZONE[zk],g=new THREE.Group();g.position.set(x,0,zc);par.add(g);const wc=new THREE.Color(Z.water),dk=new THREE.MeshBasicMaterial({color:wc.clone().multiplyScalar(.68)});
  muMesh(new THREE.BoxGeometry(w,h+.1,.04),dk,0,.7+h/2,-D/2,g);for(const s of[-1,1])muMesh(new THREE.BoxGeometry(.04,h+.1,D),dk,s*w/2,.7+h/2,0,g);
  muMesh(new THREE.BoxGeometry(w,.14,D),muLm(Z.sand),0,.77,0,g);muDeco(g,zk,w);
  const wa=muMesh(new THREE.BoxGeometry(w-.02,h,D-.04),new THREE.MeshPhongMaterial({color:wc,emissive:wc.clone().multiplyScalar(.35),transparent:true,opacity:.3,shininess:120,specular:0xffffff,depthWrite:false}),0,.7+h/2,0,g);wa.renderOrder=2;
  for(let i=0;i<2;i++){const ray=muMesh(new THREE.PlaneGeometry(.35,h),new THREE.MeshBasicMaterial({color:0xe8fbff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),(i-.5)*w*.45,.7+h/2,-D*.2,g);ray.rotation.z=.2;IS.muAnim.push({k:'ray',o:ray,ph:i+x});}
  for(let i=0;i<3;i++){const b=muMesh(new THREE.SphereGeometry(.03,6,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),-w/2+.3+Math.random()*(w-.6),.9,-.2+Math.random()*.3,g);IS.muAnim.push({k:'bub',o:b,ph:Math.random()});}
  return g;}
function ahLabel(par,txt,x,z,w,col){const s=makeSign(txt,Math.min(w,2.1),.3,'#ffffff',col);s.position.set(x,.4,z+.06);s.rotation.x=-.22;par.add(s);return s;}
/* 원통 수조 */
function ahCyl(sc,x,z,col,R=.86,H=1.6){const u=ahUnit(sc,z),c=new THREE.Color(col);
  muMesh(new THREE.CylinderGeometry(R+.1,R+.2,.68,30),muLm(0x232a38),x,.34,z,u.low);const ring=muMesh(new THREE.TorusGeometry(R+.1,.035,8,40),new THREE.MeshBasicMaterial({color:c.clone().lerp(new THREE.Color(0xffffff),.35)}),x,.68,z,u.low);ring.rotation.x=Math.PI/2;
  const g=new THREE.Group();g.position.set(x,0,z);u.up.add(g);muMesh(new THREE.CylinderGeometry(R-.03,R-.03,.1,28),muLm(0xe0d4b0),0,.75,0,g);
  const w=muMesh(new THREE.CylinderGeometry(R,R,H,32,1,true),new THREE.MeshPhongMaterial({color:c,emissive:c.clone().multiplyScalar(.35),transparent:true,opacity:.3,shininess:130,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false}),0,.7+H/2,0,g);w.renderOrder=2;
  const top=muMesh(new THREE.CylinderGeometry(R-.02,R-.02,.02,28),new THREE.MeshBasicMaterial({color:0xeafcff,transparent:true,opacity:.28,depthWrite:false}),0,.7+H,0,g);top.renderOrder=3;const rm=muMesh(new THREE.TorusGeometry(R+.01,.045,8,36),muLm(0x2c3444),0,.7+H,0,g);rm.rotation.x=Math.PI/2;
  for(let i=0;i<5;i++){const b=muMesh(new THREE.SphereGeometry(.03,6,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),(Math.random()-.5)*R,.9,(Math.random()-.5)*R,g);IS.muAnim.push({k:'bubw',o:b,ph:i/5,y0:.85,h:H-.25});}
  ahPool(sc,x,z+.4,R*5,R*5,c,.42);IS.isolids.push({x,z,hw:R+.12,hd:R+.12});return{u,g};}
/* 구경하는 손님 · 의자 */
const AH_LOOK=[[0xe8785a,0x3a4a6a,0x3a2a20,'long'],[0x5a9ad0,0x6a5a4a,0x20242c],[0xf0c04a,0x4a6a5a,0x7a4a2a],[0x8a6ac0,0x3a3a4a,0x4a3020,'long'],[0x6ab080,0x5a4a6a,0x1e1e24],[0xf09ab8,0x4a5a8a,0x8a5a30,'long']];
function ahGuest(sc,x,z,ry,i){const L=AH_LOOK[i%AH_LOOK.length],kid=i%3===1,p=makePlayer(IS.M,{npc:true,shirt:L[0],pants:L[1],hair:L[2],style:L[3]});p.g.position.set(x,0,z);p.g.rotation.y=ry;p.g.scale.setScalar(kid?.68:.94);sc.add(p.g);
  p.g.traverse(o=>{if(o.isMesh)o.castShadow=false;});IS.muAnim.push({fn:t=>{p.g.rotation.y=ry+Math.sin(t*.5+i*2)*.28;if(p.armR)p.armR.rotation.x=kid?-1.3-Math.max(0,Math.sin(t*.9+i))*.9:Math.sin(t*1.1+i)*.06;p.g.position.y=kid?Math.max(0,Math.sin(t*3+i))*.06*(Math.sin(t*.4+i)>.3?1:0):0;}});}
function ahBench(sc,x,z){for(const s of[-.6,.6])muMesh(new THREE.BoxGeometry(.12,.36,.42),muLm(0x2a3040),x+s,.18,z,sc);muMesh(new THREE.BoxGeometry(1.7,.1,.5),muLm(0xb08050),x,.41,z,sc);IS.isolids.push({x,z,hw:.85,hd:.2});}
/* 관람로: 불빛 점이 이어진 구불구불한 길. 강관은 유리 아래로 물이 흘러요 */
function ahPath(sc,pts,o){const C=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),n=Math.ceil(C.getLength()/.5),P=C.getSpacedPoints(n),W=1.15;
  const strip=(w,y,m,uv)=>{const v=[],t=[];for(let i=0;i<n;i++){const e=k=>{const a=P[Math.max(0,k-1)],b=P[Math.min(n,k+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;return[[P[k].x-nx*w,y,P[k].z-nz*w],[P[k].x+nx*w,y,P[k].z+nz*w]];},[a,b]=e(i),[c,d]=e(i+1);v.push(...a,...b,...c,...b,...d,...c);const q=i*.25,s=q+.25;t.push(0,q,1,q,0,s,1,q,1,s,0,s);}
    // 급하게 굽은 곳에서 면이 뒤집혀 검게 보이지 않도록 모두 위를 보게 해요
    for(let i=0;i<v.length;i+=9){const ny=(v[i+5]-v[i+2])*(v[i+6]-v[i])-(v[i+3]-v[i])*(v[i+8]-v[i+2]);if(ny<0)for(let k=0;k<3;k++){const q=v[i+3+k];v[i+3+k]=v[i+6+k];v[i+6+k]=q;if(k<2){const j=i/3*2,w=t[j+2+k];t[j+2+k]=t[j+4+k];t[j+4+k]=w;}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));return muMesh(g,m,0,0,0,sc);};
  strip(W,.012,muLm(o.col));
  if(o.stream){strip(W-.12,.02,new THREE.MeshPhongMaterial({color:0x2f7480,emissive:0x061c22,shininess:30,specular:0x16343a}));const r=mulberry(5);
    for(let i=2;i<n-1;i+=2){const p=P[i];muMesh(new THREE.SphereGeometry(.09+r()*.08,7,5),muLm([0x8a8a7a,0x6f7466,0xa39c86][i%3]),p.x+(r()-.5)*1.7,.0,p.z+(r()-.5)*.6,sc).scale.y=.35;}
    const st=streakTex();const fl=strip(W-.12,.05,new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.09,depthWrite:false}));fl.renderOrder=1;IS.muStreak=st;
    // 유리 아래를 거슬러 오르는 작은 물고기들
    const fm=[0xf08a4a,0xf6e6d0,0xd8483a].map(c=>muLm(c));for(let i=0;i<Math.min(16,n/6);i++){const f=new THREE.Group();const b=muMesh(new THREE.SphereGeometry(.13,10,6),fm[i%3],0,0,0,f);b.scale.set(.5,.12,1.4);const tl=muMesh(new THREE.ConeGeometry(.08,.16,4),fm[i%3],0,0,-.22,f);tl.rotation.x=Math.PI/2;tl.scale.y=1;tl.scale.x=.9;sc.add(f);const off=(r()-.5)*1.5,sp=.012+r()*.012,ph=r();
      IS.muAnim.push({fn:t=>{const u=(ph+t*sp)%1,a=C.getPoint(u),q=C.getPoint(Math.min(1,u+.004));f.position.set(a.x+off+Math.sin(t+i)*.1,.055,a.z);f.rotation.y=Math.atan2(q.x-a.x,q.z-a.z)+Math.sin(t*4+i)*.15;}});}}
  const L=[];for(let i=1;i<n;i+=3){const a=P[i-1],b=P[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;for(const s of[-1,1])L.push([P[i].x-(b.z-a.z)/l*W*s,P[i].z+(b.x-a.x)/l*W*s]);}
  const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,.03,8),new THREE.MeshBasicMaterial({color:o.led}),L.length),M=new THREE.Matrix4();L.forEach(([x,z],i)=>im.setMatrixAt(i,M.makeTranslation(x,.03,z)));im.frustumCulled=false;sc.add(im);}
/* 구역 문: 서식지 이름이 걸린 아치 */
function ahArch(sc,u,x,z,zk,name,w=3.2){const c=AH_WALL[zk],P=u.up;for(const s of[-1,1])muMesh(new THREE.CylinderGeometry(.16,.24,3.1,8),muLm(c),x+s*w/2,1.55,z,P);const b=muMesh(new THREE.TorusGeometry(w/2,.17,8,24,Math.PI),muLm(c),x,3.05,z,P);b.scale.y=.42;
  const sg=makeSign(name,2.3,.52,MU_ZONE[zk].sign,'#ffffff');sg.position.set(x,3.12,z+.24);P.add(sg);const r=mulberry(zk.length*31+7);
  for(let i=0;i<7;i++){const q=Math.PI*(i+.5)/7,px=x+Math.cos(q)*w/2,py=3.1+Math.sin(q)*w/2*.42,k=MU_ZONE[zk].deco;let m;
    if(k==='coral')m=muMesh(i%2?new THREE.SphereGeometry(.16,8,6):new THREE.ConeGeometry(.1,.45,6),muLm([0xf08a8a,0xf0a050,0xb08ad0,0xf4d06a][i%4]),px,py+.14,z,P);
    else if(k==='ice'){m=muMesh(new THREE.ConeGeometry(.08,.3+r()*.3,5),new THREE.MeshPhongMaterial({color:0xf2faff,shininess:120}),px,py-.3,z,P);m.rotation.x=Math.PI;}
    else if(k==='lava')m=muMesh(new THREE.DodecahedronGeometry(.15,0),muLm(0x2a2220,{emissive:i%2?0xb03a10:0x200800}),px,py+.1,z,P);
    else if(k==='glow'){m=muMesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0x8af0ff}),px,py+.18,z+.1,P);IS.muAnim.push({k:'twinkle',o:m,ph:i});}
    else m=muMesh(new THREE.SphereGeometry(.15+r()*.08,7,5),muLm(k==='kelp'?0x5a7a4a:[0x5a9a4a,0x6aaa5a,k==='lily'?0xf4a8c8:0x4a8a3a][i%3]),px,py+.1,z,P);}}

/* ---------- 배치 짜기 ---------- */
// items: {zk,name,sz:'s'|'m'|'b',cyl,...}. 한 줄에 여섯 칸(2칸+4칸), 길이 난 틈은 줄마다 좌우로 바뀌어요
function ahPlan(zones){const rows=[];let fl=1;for(const {zk,items} of zones){const cy=items.filter(i=>i.cyl),wl=items.filter(i=>!i.cyl);let first=true;const push=r=>{r.zk=zk;r.first=first;first=false;rows.push(r);};
    for(let i=0;i<cy.length;i+=6)push({t:'cyl',items:cy.slice(i,i+6),gap:0});
    let row=null;const open=()=>{fl=-fl;row={t:'wall',gap:fl*2.6,segs:[{side:-fl,cap:4,used:0,items:[]},{side:fl,cap:2,used:0,items:[]}]};push(row);};
    for(const it of wl){const n=it.sz==='b'?2:1;let s=row&&row.segs.filter(s=>s.cap-s.used>=n).sort((a,b)=>a.used/a.cap-b.used/b.cap)[0];if(!s){open();s=row.segs[0];}s.items.push(it);s.used+=n;if(n===2)row.big=true;}}
  return rows;}
function ahRowsLen(rows){return rows.reduce((a,r)=>a+(r.big?AH_P+.9:AH_P),0);}
/* 줄을 실제로 세워요. fill(item,group,w,D): 수조 안에 생물 넣기 */
function ahBuild(o,rows,z0,fill){const{sc}=o,pts=[],spots=[];let z=z0,gi=0;
  for(const r of rows){const len=r.big?AH_P+.9:AH_P,zk=r.zk,Z=MU_ZONE[zk],zf=z-2.3,wc=new THREE.Color(Z.water);// zf: 벽 앞면
    muMesh(new THREE.PlaneGeometry(AH_HX*2,len),muLm(AH_FLOOR[zk]),0,.004,z-len/2,sc).rotation.x=-Math.PI/2;
    if(r.t==='cyl'){const X=[-3.3,3.3,-6.3,6.3,-9.3,9.3];r.items.forEach((it,i)=>{const cz=zf-.75-(i>>1)%2*.7,c=ahCyl(sc,X[i],cz,Z.water);ahCylDeco(c.g,zk,i);fill(it,c.g,1.6,1.6,{r:.76,y0:.9,y1:2.14});ahLabel(c.u.low,it.name,X[i],cz+1.02,1.7,Z.sign);IS.iobjs.push(Object.assign({kind:'exhibit',x:X[i],z:cz+1.6,alive:true},it.ex));spots.push([X[i]+(i%2?.9:-.9),cz+1.75]);});
      if(r.first){const u=ahUnit(sc,zf);ahArch(sc,u,0,zf,zk,r.label);}pts.push([0,zf-.6]);}
    else{const u=ahUnit(sc,zf),g=r.gap,D=r.big?2.4:MU_TD;if(r.first)ahArch(sc,u,g,zf-.1,zk,r.label);
      for(const s of r.segs){const L=AH_HX-1.6-s.side*g,pw=L/s.cap,e0=g+s.side*1.6;if(!s.used){ahBench(sc,g+s.side*(1.6+L*.45),zf-.3);ahPlant(sc,g+s.side*(1.6+L*.45+1.6),zf-.4,zk);continue;}
        const full=s.used>=s.cap,e1=full?s.side*(AH_HX+.05):e0+s.side*(pw*s.used+.25),x0=Math.min(e0,e1),x1=Math.max(e0,e1),holes=[];let c=0;
        for(const it of s.items){const n=it.sz==='b'?2:1,x=e0+s.side*pw*(c+n/2),w=n===2?pw*2-.6:it.sz==='s'?2.1:pw-.55,h=n===2?1.9:1.5;c+=n;
          holes.push(it.sz==='s'?ahHole('c',x,0,.74,2.2):ahHole(['rr','arch'][(gi++)%2],x,w,.74,.66+h));
          const G=ahInside(u.up,x,zf-.2-D/2,w+.3,D,zk,h);fill(it,G,w+.3,D,{hw:(w+.3)/2-.06,hd:D/2-.06,y0:.9,y1:.62+h});
          ahLabel(u.low,it.name,x,zf+.03,w*.85,Z.sign);ahPool(sc,x,zf+1,w*1.5,2.8,wc,.5);IS.iobjs.push(Object.assign({kind:'exhibit',x,z:zf+.75,alive:true},it.ex));spots.push([x+(gi%2?1:-1)*w*.36,zf+.95]);}
        const H=r.big?3.05:2.75;ahFacade(u.up,x0,x1,zf,H,holes,AH_WALL[zk],wc.clone().lerp(new THREE.Color(0xffffff),.45),['river','bloom','ice','volcano','deep'].includes(zk));
        muMesh(new THREE.BoxGeometry(x1-x0,.62,.3),muLm(AH_WALL[zk]),(x0+x1)/2,.31,zf-.13,u.low);// 벽이 내려가도 남는 낮은 턱
        const cap=muMesh(new THREE.BoxGeometry(x1-x0,.1,D+.1),muLm(new THREE.Color(AH_WALL[zk]).multiplyScalar(.62).getHex()),(x0+x1)/2,H-.12,zf-.2-D/2,u.up);const e=muMesh(new THREE.BoxGeometry(.12,H-.1,D+.1),muLm(AH_WALL[zk]),e0+s.side*.06,(H-.1)/2,zf-.2-D/2,u.up);if(!full)muMesh(e.geometry,e.material,e1-s.side*.06,(H-.1)/2,zf-.2-D/2,u.up);
        IS.isolids.push({x:(x0+x1)/2,z:zf-.15-D/2,hw:(x1-x0)/2,hd:D/2+.15});}
      pts.push([g,zf+.4],[g,zf-D-.2]);}
    z-=len;}
  return{pts,spots,z};}
function ahCylDeco(g,zk,i){const r=mulberry(i*17+3),k=MU_ZONE[zk].deco;for(let j=0;j<6;j++){const a=j*1.05,q=.3+r()*.3,x=Math.cos(a)*q,z=Math.sin(a)*q;if(j%3===0)muMesh(new THREE.DodecahedronGeometry(.13+r()*.08,0),muLm(k==='lava'||k==='glow'?0x34343c:0x8a8a84),x,.84,z,g);
    else{const h=k==='coral'?.3+r()*.25:.5+r()*.5,c=new THREE.Group();c.position.set(x,.78,z);g.add(c);muMesh(new THREE.ConeGeometry(k==='coral'?.07:.035,h,5),muLm(k==='coral'?[0xf08a8a,0xf0a050,0xb08ad0][j%3]:k==='ice'?0xdff2fa:k==='glow'?0x4a6ac0:0x5a9a4a),0,h/2,0,c);if(k!=='coral'&&k!=='ice')IS.muAnim.push({k:'sway',o:c,ph:r()*6});}}}
function ahPlant(sc,x,z,zk){const c=AH_WALL[zk];muMesh(new THREE.CylinderGeometry(.42,.34,.5,14),muLm(0x3a4252),x,.25,z,sc);for(let i=0;i<7;i++){const h=.6+(i%3)*.25,m=muMesh(new THREE.ConeGeometry(.07,h,5),muLm([0x4a9a5a,0x5aaa6a,0x3f8a50][i%3]),x+Math.cos(i*.9)*.2,.45+h/2,z+Math.sin(i*.9)*.2,sc);m.rotation.z=-Math.cos(i*.9)*.3;m.rotation.x=Math.sin(i*.9)*.3;}IS.isolids.push({x,z,hw:.4,hd:.4});}
function ahGuests(sc,spots,n){const r=mulberry(spots.length*7+n),a=spots.slice();for(let i=0;i<n&&a.length;i++){const [x,z]=a.splice(Math.floor(r()*a.length),1)[0];ahGuest(sc,x,z,Math.PI+(r()-.5)*.4,i);}}

/* ---------- 강 · 바다 물고기관 ---------- */
buildFishHall=function(H){
  const m=museum(),list=hallFish(H.k),sea=H.k==='sea',zones=[];
  for(const zk of ZONE_ORDER[H.k]){const fs=list.filter(f=>f.loc===zk);if(!fs.length)continue;const sm=fs.filter(isSmall),md=fs.filter(f=>!isSmall(f)&&!BIGF(f)),bg=fs.filter(BIGF),mk=(f,sz)=>({name:f.name,f,sz,cyl:sz==='s'&&sm.length>2,ex:{fish:[f.id]}});
    // 물고기마다 자기 수조가 하나씩: 작은 물고기는 원통이나 둥근 창, 큰 물고기는 두 칸짜리 큰 창
    zones.push({zk,items:[...sm.map(f=>mk(f,'s')),...bg.map(f=>mk(f,'b')),...md.map(f=>mk(f,'m'))]});}
  const rows=ahPlan(zones);for(const r of rows)r.label=sea?MU_ZONE[r.zk].n:MU_ZONE[r.zk].n.replace('바다','연못');
  const endL=sea?12.4:5.6,hz=Math.max(8.5,(4.4+ahRowsLen(rows)+endL)/2);
  const o=muHall(AH_HX,hz,sea?{bg:0x071426,sky:0x86b4e0,ground:0x0a1a30,hemi:1.02,dir:.5,floor:0x1c3654,wall:0x1c3452,caustic:0x6ac8ff,mat:0x2a6ab0}
    :{bg:0x101c18,sky:0xb8e0c8,ground:0x16241c,hemi:1.02,dir:.5,floor:0x424a3c,wall:0x36483c,caustic:0x8ae8c8,mat:0x3a7a5a}),{sc,L,add}=o;IS.muOcc=[];
  const R=ahBuild(o,rows,hz-4.4,(it,g,w,D,B)=>muLater(g,()=>{const f=it.f,b=it.sz==='b';muSwimmer(g,B.r?muMakeFish(f,m.fish[f.id],.85,.45):muMakeFish(f,m.fish[f.id],b?2.3:it.sz==='s'?.95:Math.min(w*.5,1.4),b?1:it.sz==='s'?.5:.72),B);}));
  const pts=[[0,hz],[0,hz-3.4],...R.pts];
  if(sea){ahTunnel(o,-hz+2.3,8.6);pts.push([0,-hz+12],[0,-hz+10.9]);}
  else{ahFalls(o);pts.push([0,-hz+4.6],[0,-hz]);}
  ahPath(sc,pts,sea?{col:0x16263e,led:0x8ae0ff}:{col:0x6a6450,led:0xd8ffb0,stream:true});
  ahGuests(sc,R.spots,Math.min(8,Math.ceil(R.spots.length/3)));
  if(!list.length)toast('아직 기증한 물고기가 없어요. 로비의 관장님께 기증해 봐요!');};
/* 해저터널: 유리 터널을 걸으면 양옆과 머리 위로 물고기가 지나가요 */
function ahTunnel(o,zN,len){const{sc}=o,zc=zN+len/2,zS=zN+len,H=3.9,R=1.75,hx=AH_HX,u=ahUnit(sc,zS),wc=new THREE.Color(0x2f86c8);
  // 앞벽: 가운데 터널 입구와 양쪽 큰 전망창
  const door=new THREE.Path();door.moveTo(-R,.02);door.lineTo(R,.02);door.lineTo(R,.9);door.absarc(0,.9,R,0,Math.PI,false);door.lineTo(-R,.02);
  const W=hx-R-1.3,cx=R+.75+W/2;ahFacade(u.up,-hx,hx,zS,H+.35,[door,ahHole('arch',-cx,W,.6,3.5),ahHole('arch',cx,W,.6,3.5)],0x1d3c62,0x9ae4ff,true);
  for(const s of[-1,1]){muMesh(new THREE.BoxGeometry(hx-R-.1,.5,.3),muLm(0x1d3c62),s*(hx+R+.1)/2,.25,zS-.13,u.low);ahPool(sc,s*cx,zS+1.4,W*1.3,4,0x4ab8f0,.6);IS.isolids.push({x:s*(R-.28+(hx-R+.28)/2),z:zc,hw:(hx-R+.28)/2,hd:len/2+.2});}
  const t=makeSign('🦈 해저터널',2.8,.56,'#ffffff','#1f5a9a');t.position.set(0,3.25,zS+.2);u.up.add(t);
  // 물과 바닥
  // 터널 끝벽: 아치로 뚫려 있어서 그 너머로 출구가 보여요
  const end=new THREE.Path();end.moveTo(-R,.02);end.lineTo(R,.02);end.lineTo(R,.9);end.absarc(0,.9,R,0,Math.PI,false);end.lineTo(-R,.02);ahFacade(sc,-hx,hx,zN,H,[end],0x103a66,0x7af0a8).material=new THREE.MeshBasicMaterial({color:0x103a66});
  const es=makeSign('🟢 출구 EXIT',2.2,.46,'#ffffff','#1f8a44');es.position.set(0,3.15,zN+.16);sc.add(es);ahPool(sc,0,zN-.2,4,3,0x6affa0,.5);
  for(const s of[-1,1]){const w=hx-R,x=s*(R+w/2);muMesh(new THREE.BoxGeometry(w,.24,len),muLm(0xd8c79a),x,.12,zc,sc);}
  const top=muMesh(new THREE.PlaneGeometry(hx*2,len),new THREE.MeshPhongMaterial({color:0x58b8e8,emissive:0x0c3a60,transparent:true,opacity:.2,shininess:140,specular:0xffffff,depthWrite:false}),0,H,zc,sc);top.rotation.x=-Math.PI/2;top.renderOrder=4;
  for(const s of[-1,1]){const w=hx-R,v=muMesh(new THREE.BoxGeometry(w-.02,H-.3,len-.1),new THREE.MeshPhongMaterial({color:wc,emissive:0x0c3252,transparent:true,opacity:.16,depthWrite:false}),s*(R+w/2),.25+(H-.3)/2,zc,sc);v.renderOrder=2;}
  // 유리 터널과 테
  const gl=new THREE.MeshPhongMaterial({color:0xbfeaff,emissive:0x0a2a3a,transparent:true,opacity:.15,shininess:160,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false});
  const arch=muMesh(new THREE.CylinderGeometry(R,R,len,32,1,true,-Math.PI/2,Math.PI),gl,0,.9,zc,sc);arch.rotation.x=-Math.PI/2;arch.renderOrder=3;for(const s of[-1,1])muMesh(new THREE.BoxGeometry(.04,.9,len),gl,s*R,.45,zc,sc).renderOrder=3;
  for(let i=0;i<=4;i++){const z=zN+.1+(len-.2)*i/4,k=muMesh(new THREE.TorusGeometry(R,.05,8,30,Math.PI),muLm(0x2c4460),0,.9,z,sc);for(const s of[-1,1])muMesh(new THREE.BoxGeometry(.1,.9,.1),muLm(0x2c4460),s*R,.45,z,sc);}
  muMesh(new THREE.PlaneGeometry(R*2,len),muLm(0x14243c),0,.02,zc,sc).rotation.x=-Math.PI/2;for(const s of[-1,1])muMesh(new THREE.BoxGeometry(.06,.05,len),new THREE.MeshBasicMaterial({color:0x7ae0ff}),s*(R-.14),.04,zc,sc);
  // 산호초 · 바위 · 물풀
  const r=mulberry(41),cs=[0xf08a8a,0xf0a050,0xb08ad0,0xf4d06a,0xe86a9a];for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*(R+.7+r()*(hx-R-1.2)),z=zN+.5+r()*(len-1.1),k=i%5;
    if(k===0){const b=muMesh(new THREE.DodecahedronGeometry(.3+r()*.4,0),muLm(0x6a7078),x,.4,z,sc);b.rotation.set(r()*3,r()*3,0);}
    else if(k===1){const h=1+r()*1.5,c=new THREE.Group();c.position.set(x,.2,z);sc.add(c);muMesh(new THREE.BoxGeometry(.16,h,.03),muLm(0x5a8a3a),0,h/2,0,c);IS.muAnim.push({k:'sway',o:c,ph:r()*6});}
    else if(k===2)muMesh(new THREE.SphereGeometry(.18+r()*.2,10,7),muLm(cs[i%5]),x,.35,z,sc);
    else{const h=.4+r()*.6;for(let j=0;j<3;j++){const q=muMesh(new THREE.CylinderGeometry(.04,.07,h,6),muLm(cs[i%5]),x+(j-1)*.1,.24+h/2,z,sc);q.rotation.z=(1-j)*.35;}}}
  for(let i=0;i<6;i++){const ray=muMesh(new THREE.PlaneGeometry(.8,H),new THREE.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),(i<3?-1:1)*(3.4+(i%3)*3),H/2,zN+1.4+(i%3)*2.4,sc);ray.rotation.z=.24;IS.muAnim.push({k:'ray',o:ray,ph:i*1.3});}
  // 정어리 떼 (양쪽) — 손님을 감싸듯 원을 그려요
  const sg=new THREE.ConeGeometry(.055,.26,4);sg.rotateX(Math.PI/2);for(const s of[-1,1]){const n=60,im=new THREE.InstancedMesh(sg,new THREE.MeshPhongMaterial({color:0xd4e6f2,emissive:0x30485a,shininess:140,specular:0xffffff}),n),d=new THREE.Object3D(),q=[];for(let i=0;i<n;i++)q.push([r()*.9,(r()-.5)*.9,(r()-.5)*.7]);im.frustumCulled=false;sc.add(im);
    IS.muAnim.push({fn:t=>{for(let i=0;i<n;i++){const a=t*.42*s+q[i][0]*2.2,A=2.6+q[i][2],B=2.3+q[i][2]*.7;d.position.set(s*(R+.5+(hx-R)/2)+Math.cos(a)*A,1.9+q[i][1]+Math.sin(t*.7+i)*.08,zc+Math.sin(a)*B);d.rotation.y=Math.atan2(-Math.sin(a)*A*s,Math.cos(a)*B*s);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.instanceMatrix.needsUpdate=true;}});}
  // 기증한 바다 물고기들이 함께 살아요 (큰 물고기 먼저)
  const m=museum(),all=FISH.filter(f=>m.fish[f.id]&&!isFreshF(f)),big=muPickFish(all.filter(BIGF),6),et=muPickFish(all.filter(f=>!BIGF(f)),8),L2=big.concat(et).slice(0,11),ids=[];
  const gs=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*(R+.1+(hx-R)/2),0,zc);sc.add(g);return g;}),over=new THREE.Group();over.position.set(0,0,zc);sc.add(over);
  L2.forEach((q,i)=>{const b=BIGF(q.sp),up=i%4===3;ids.push(q.sp.id);muLater(gs[0],()=>muSwimmer(up?over:gs[i%2],muMakeFish(q.sp,q.cm,b?(up?2:2.9):1.2,up?.6:b?1.3:.7),up?{hw:6,hd:len/2-.3,y0:2.85,y1:3.75}:{hw:(hx-R)/2-.25,hd:len/2-.3,y0:.6,y1:3.5}));});
  IS.iobjs.push({kind:'exhibit',fish:ids,wall:true,x:3.4,z:zS+.8,alive:true},{kind:'exhibit',fish:ids,wall:true,x:0,z:zc,alive:true});
  ahBench(sc,-6.6,zS+2);ahBench(sc,6.6,zS+2);ahGuest(sc,-4.6,zS+1.2,Math.PI,1);ahGuest(sc,-3.8,zS+1.2,Math.PI,3);ahGuest(sc,7.2,zS+1.2,Math.PI,4);}
/* 강관 끝: 바위 절벽 폭포 */
function ahFalls(o){const{sc,L,add}=o,hz=IS.ihalf,hx=AH_HX,r=mulberry(77),rk=L(0x6c6f62),FX=6.2;
  for(let j=0;j<2;j++)for(let i=0;i<13;i++){const x=-hx+.5+i*(hx*2-1)/12;if(Math.abs(x)<2.1)continue;const s=.9+r()*.5,k=add(new THREE.DodecahedronGeometry(s,0),rk,x,.6+j*1.5,-hz+.35+(1-j)*.35);k.rotation.set(r()*3,r()*3,0);}
  const st=streakTex();st.repeat.set(1,1.4);IS.muStreak=st;for(const s of[-1,1]){const fall=add(new THREE.PlaneGeometry(2.2,3.6),new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.9}),s*FX,1.8,-hz+1.95);fall.rotation.x=-.08;
    const pool=add(new THREE.CircleGeometry(1,28),new THREE.MeshPhongMaterial({color:0x4a9a9a,emissive:0x123a3a,shininess:120,transparent:true,opacity:.92}),s*FX,.06,-hz+2.8);pool.rotation.x=-Math.PI/2;pool.scale.set(3.2,1.2,1);ahPool(sc,s*FX,-hz+3,8,4,0x7af0e0,.35);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(new THREE.DodecahedronGeometry(.2+r()*.12,0),rk,s*FX+Math.cos(a)*3.3,.12,-hz+2.8+Math.sin(a)*1.3);}
    for(let i=0;i<5;i++){const f=add(new THREE.SphereGeometry(.18+r()*.12,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}),s*FX+(r()-.5)*1.8,.15,-hz+2.1);IS.muAnim.push({k:'foam',o:f,ph:r()*6});}
    for(let i=0;i<5;i++){const h=1+r()*.8;const c=new THREE.Group();c.position.set(s*(FX+(i-2)*1.4),.05,-hz+3.7);sc.add(c);for(let j=0;j<3;j++)muMesh(new THREE.ConeGeometry(.04,h-j*.15,4),L(0x6aa04a),j*.12,h/2,0,c);IS.muAnim.push({k:'sway',o:c,ph:r()*6});}
    IS.isolids.push({x:s*FX,z:-hz+2.8,hw:3.4,hd:1.3});}
  muBackSolid(-hz+.8,.9);}

/* ---------- 해산물관: 낮은 터치풀 · 해파리 원통 · 갑각류 창 ---------- */
const AH_TOUCH=['weed','urchin','star','clam','scallop','shell','abalone','cucumber','squirt','barnacle','worm','pen'];
buildSeaHall=function(){
  const m=museum(),list=SEA.filter(s=>m.sea[s.id]),tp=list.filter(d=>AH_TOUCH.includes(d.kind)),jl=list.filter(d=>d.kind==='jelly'),ot=list.filter(d=>!AH_TOUCH.includes(d.kind)&&d.kind!=='jelly');
  const mk=d=>({name:d.name,d,sz:'m',ex:{sea:d.id}}),rows=ahPlan(ot.length?[{zk:'dock',items:ot.map(mk)}]:[]);for(const r of rows)r.label='게 · 새우 · 문어';
  const tr=Math.ceil(tp.length/6),tL=tr*3.7+(tr?1:0),jL=jl.length?5:0,hz=Math.max(8.5,(4.6+tL+ahRowsLen(rows)+jL+3.4)/2);
  const o=muHall(AH_HX,hz,{bg:0x0c2a36,sky:0xbfe8ff,ground:0x1e3a4a,hemi:.86,dir:.42,floor:0x2c5866,wall:0x24505f,mat:0x2a9a8a,caustic:0x8ae8ff}),{sc,L,add}=o;IS.muOcc=[];
  let k=0;const put=(d,g,w,h,D,y)=>{const i=k++,fit=seaFit(buildSeaMesh(d),i,w,h,D);fit.position.y=y;g.add(fit);const mesh=fit.children[0].children[0].children[0];IS.muAnim.push({fn:t=>animSea(mesh,t,i)});};
  const pts=[[0,hz],[0,hz-3.6]],spots=[];let z=hz-4.8;
  // 터치풀: 위에서 들여다보는 낮은 바위 웅덩이. 웅덩이마다 한 종류씩
  if(tp.length){const s=makeSign('🖐 터치풀 · 살살 만져 보세요',3.4,.5,'#ffffff','#1f8a80');s.position.set(-4.6,1.5,z+.75);sc.add(s);for(const q of[-1.3,1.3])add(new THREE.CylinderGeometry(.05,.05,1.4,6),L(0x3a4a52),-4.6+q,.7,z+.7);
    tp.forEach((d,i)=>{const X=[-3.4,3.4,-6.7,6.7,-10,10][i%6],Zc=z-1.4-Math.floor(i/6)*3.7-((i%6)>>1)%2*.5,g=new THREE.Group();g.position.set(X,0,Zc);sc.add(g);const r=mulberry(i*9+1);
      const bw=muMesh(new THREE.CylinderGeometry(1.24,1.36,.6,22),muLm(0x8a7c66),0,.3,0,g);bw.scale.z=.8;const sd=muMesh(new THREE.CylinderGeometry(1.1,1.1,.04,24),muLm(0xb8a67c),0,.6,0,g);sd.scale.z=.78;
      for(let j=0;j<15;j++){const a=j/15*Math.PI*2,q=muMesh(new THREE.DodecahedronGeometry(.17+r()*.07,0),muLm([0x9a8c74,0x857862,0xaa9c82][j%3]),Math.cos(a)*1.2,.66,Math.sin(a)*.96,g);q.rotation.set(r()*3,r()*3,0);}
      const f=new THREE.Group();g.add(f);put(d,f,1.35,.62,1.05,.62);
      const wa=muMesh(new THREE.CylinderGeometry(1.08,1.08,.02,26),new THREE.MeshPhongMaterial({color:0x4ab8d0,emissive:0x04303c,transparent:true,opacity:.26,shininess:150,specular:0xffffff,depthWrite:false}),0,.84,0,g);wa.scale.z=.78;wa.renderOrder=2;IS.muAnim.push({fn:t=>{wa.position.y=.84+Math.sin(t*1.4+i)*.012;}});
      ahLabel(sc,d.name,X,Zc+1.12,1.8,'#1a6a5a');ahPool(sc,X,Zc+.6,4.2,3.6,0x7af0f0,.3);IS.isolids.push({x:X,z:Zc,hw:1.3,hd:1.05});IS.iobjs.push({kind:'exhibit',sea:d.id,x:X,z:Zc+1.5,alive:true});spots.push([X+(i%2?1:-1)*.8,Zc+1.55]);});
    for(let i=0;i<tr;i++)pts.push([0,z-1.4-i*3.7]);z-=tL;}
  const R=ahBuild(o,rows,z,(it,g,w,D)=>put(it.d,g,w-.6,1.12,D-.4,.86));pts.push(...R.pts);spots.push(...R.spots);z=R.z;
  // 해파리: 색이 천천히 바뀌는 큰 원통
  if(jl.length){const s=makeSign('해파리의 방',2.4,.46,'#ffffff','#6a3aa0');s.position.set(-4,3.05,z-3.2);sc.add(s);
    [-1,1].forEach((s,i)=>{const X=s*4,Zc=z-2.6,d=jl[i],c=ahCyl(sc,X,Zc,s<0?0x8a6af0:0xf06ab8,1.15,2.1),g=c.g;g.traverse(n=>{if(n.material&&n.material.emissive&&n.material.transparent)IS.muAnim.push({fn:t=>{n.material.color.setHSL((.72+i*.14+Math.sin(t*.25+i)*.13)%1,.75,.62);n.material.emissive.copy(n.material.color).multiplyScalar(.4);}});});
      if(d){const f=new THREE.Group();g.add(f);put(d,f,1.35,1.35,1.35,1);ahLabel(c.u.low,d.name,X,Zc+1.36,1.8,'#5a2a8a');IS.iobjs.push({kind:'exhibit',sea:d.id,x:X,z:Zc+1.9,alive:true});}
      // 작은 아기 해파리들
      for(let j=0;j<6;j++){const b=new THREE.Group(),mt=new THREE.MeshBasicMaterial({color:0xf0e8ff,transparent:true,opacity:.6,depthWrite:false});muMesh(new THREE.SphereGeometry(.09,10,6,0,Math.PI*2,0,Math.PI/2),mt,0,0,0,b);for(let q=0;q<3;q++)muMesh(new THREE.BoxGeometry(.012,.14,.012),mt,(q-1)*.04,-.07,0,b);g.add(b);IS.muAnim.push({fn:t=>{const a=t*.2+j*1.05;b.position.set(Math.cos(a)*.85,1+((t*.09+j*.17)%1)*1.6,Math.sin(a)*.85);b.scale.y=1+Math.sin(t*3+j)*.2;}});}});pts.push([0,z-2.6]);}
  // 안쪽 끝: 바위와 해초 숲
  const r=mulberry(12);for(let i=0;i<13;i++){const x=-11.4+i*1.9;if(Math.abs(x)<2)continue;add(new THREE.DodecahedronGeometry(.7+i%3*.25,0),L(0x4e6468),x,.5,-hz+1+(i%2)*.3);}
  for(let i=0;i<34;i++){const h=1.2+r()*1.9,x=-AH_HX+.6+r()*(AH_HX*2-1.2);if(Math.abs(x)<1.6)continue;const c=new THREE.Group();c.position.set(x,0,-hz+.4+r()*1.4);sc.add(c);muMesh(new THREE.ConeGeometry(.09,h,5),L(0x3a8a4a),0,h/2,0,c);IS.muAnim.push({k:'sway',o:c,ph:r()*6});}
  muBackSolid(-hz+1.2,1.1);pts.push([0,-hz]);ahPath(sc,pts,{col:0xcbb98e,led:0xaaffee});ahGuests(sc,spots,Math.min(6,Math.ceil(spots.length/3)));
  if(!list.length)toast('아직 기증한 해산물이 없어요. 바다에서 잠수해서 잡아 관장님께 기증해요.');};

/* ---------- 괴물관: 철제 보강벽에 난 두꺼운 창 ---------- */
muMonTank=function(sc,x,cz,W,D,mons,label,maxL,wcol){
  const u=ahUnit(sc,cz+D/2),g=new THREE.Group(),riv=IS.muRiv,wc=new THREE.Color(wcol||0x3a2a7a),rk=mulberry(Math.round(x*7+cz*13)+500),big=W>6,zf=cz+D/2+.2,H=3.75,F=riv?0x3c5244:0x39364e;g.position.set(x,0,cz);u.up.add(g);
  const bk=new THREE.MeshBasicMaterial({color:wc.clone().multiplyScalar(.95)});muMesh(new THREE.BoxGeometry(W,3.1,.05),bk,0,1.95,-D/2,g);for(const s of[-1,1])muMesh(new THREE.BoxGeometry(.05,3.1,D),bk,s*W/2,1.95,0,g);muMesh(new THREE.BoxGeometry(W,.12,D),muLm(riv?0x6a6a50:0x5a5668),0,.44,0,g);
  for(let i=0;i<Math.round(W*1.2);i++){const h=.4+rk()*1.1,c=new THREE.Group();c.position.set(-W/2+.4+rk()*(W-.8),.48,-D/2+.25+rk()*.5);g.add(c);muMesh(new THREE.ConeGeometry(.1+rk()*.1,h,5),muLm(riv?0x4f8a4a:[0x7a4a9a,0x3a5a8a,0x9a4a6a][i%3]),0,h/2,0,c);IS.muAnim.push({k:'sway',o:c,ph:rk()*6});}
  for(let i=0;i<5;i++){const b=muMesh(new THREE.DodecahedronGeometry(.2+rk()*.25,0),muLm(0x5a5668),-W/2+.6+rk()*(W-1.2),.6,-D/2+.4+rk()*(D*.4),g);b.rotation.set(rk()*3,rk()*3,0);}
  if(big&&!riv){// 가라앉은 배
    const hl=new THREE.Group();hl.position.set(W*.28,.55,-D*.2);hl.rotation.set(.1,.5,.32);g.add(hl);const wd=muLm(0x6a4a30);const b=muMesh(new THREE.CylinderGeometry(.7,.35,2.6,8,1,false,0,Math.PI),wd,0,.35,0,hl);b.rotation.set(0,0,Math.PI/2);muMesh(new THREE.CylinderGeometry(.05,.07,1.9,6),wd,.1,1.2,0,hl);muMesh(new THREE.BoxGeometry(.9,.05,.05),wd,.1,1.6,0,hl);}
  for(let i=0;i<6;i++){const d=muMesh(new THREE.SphereGeometry(.03,6,4),new THREE.MeshBasicMaterial({color:0xb88aff}),-W/2+.4+rk()*(W-.8),.8+rk()*2.2,-D/2+.2+rk()*(D-.4),g);IS.muAnim.push({k:'twinkle',o:d,ph:rk()*6});}
  const water=muMesh(new THREE.BoxGeometry(W-.02,3,D-.02),new THREE.MeshPhongMaterial({color:wc,emissive:wc.clone().multiplyScalar(.5),transparent:true,opacity:.24,shininess:120,specular:0xffffff,depthWrite:false}),0,1.95,0,g);water.renderOrder=2;
  const ray=muMesh(new THREE.PlaneGeometry(W*.3,3),new THREE.MeshBasicMaterial({color:riv?0xc8ffd8:0xd8c8ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),-W*.15,1.95,-D*.25,g);ray.rotation.z=.2;IS.muAnim.push({k:'ray',o:ray,ph:x});
  // 앞벽 · 볼트 · 위험 줄무늬
  ahFacade(u.up,x-W/2-.18,x+W/2+.18,zf,H,[ahHole('rr',x,W-.5,.62,3.2)],F,riv?0x8affb8:0xb89aff);const bo=[];for(let i=0;i<=Math.round(W/.8);i++)for(const y of[3.42])bo.push([x-W/2+.1+i*(W-.2)/Math.round(W/.8),y]);const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6),muLm(0x9a9aa8),bo.length),M=new THREE.Matrix4();bo.forEach(([a,b],i)=>im.setMatrixAt(i,M.makeTranslation(a,b,zf+.05)));im.frustumCulled=false;u.up.add(im);
  const n=Math.round(W/.5);for(let i=0;i<n;i++)muMesh(new THREE.BoxGeometry(W/n,.12,.34),muLm(i%2?0x22242c:0xf0c030),x-W/2+W/n*(i+.5),.06,zf-.1,u.low);muMesh(new THREE.BoxGeometry(W+.36,.5,.28),muLm(F),x,.3,zf-.14,u.low);
  muMesh(new THREE.BoxGeometry(W+.3,.1,D+.1),muLm(0x23222e),x,H-.1,cz,u.up);
  for(const mo of mons)muLater(g,()=>{const MP=buildMonster(mo),o=new THREE.Group();o.rotation.order='YXZ';o.add(MP.g);const bx=new THREE.Box3().setFromObject(MP.g),sz=bx.getSize(new THREE.Vector3()),c=bx.getCenter(new THREE.Vector3());
    const k=Math.min(maxL/Math.max(sz.x,sz.z,.01),1.6/Math.max(sz.y,.01));MP.g.scale.setScalar(k);MP.g.position.copy(c).multiplyScalar(-k);
    const low=mo.kind==='crab',a=muSwimmer(g,{o,F:null,L:sz.z*k,W:sz.x*k,H:sz.y*k},{hw:W/2-.1,hd:D/2-.1,y0:.5,y1:low?.5+sz.y*k+.05:3.3});a.mp=MP;a.cruise*=.7;});
  const sg=makeSign(label,Math.min(W*.62,3),.4,'#ffffff',riv?'#2a6a4a':'#5a2a7a');sg.position.set(x,.36,zf+.08);sg.rotation.x=-.2;u.low.add(sg);ahPool(sc,x,zf+1.1,W*1.4,3.4,wc.clone().lerp(new THREE.Color(0xffffff),.3),.55);
  IS.isolids.push({x,z:cz,hw:W/2+.2,hd:D/2+.25});IS.iobjs.push({kind:'exhibit',mon:[...new Set(mons.map(x=>x.id))],x,z:zf+.7,alive:true});};
{const _m=buildMonHall;buildMonHall=function(riv){IS.muRiv=!!riv;IS.muOcc=[];_m(riv);const sc=IS.isc,hz=IS.ihalf;for(const c of sc.children)if(Math.abs(c.position.y-3.3)<.01&&Math.abs(c.position.z-hz+1.6)<.01)c.visible=false;ahGate(sc,hz-4,riv?'🏞 강 괴물관':'🌊 바다 괴물관',riv?'#2a6a4a':'#2a3a8a',0x3a3a48);const sp=IS.iobjs.filter(o=>o.mon).map((o,i)=>[o.x+(i%2?1.5:-1.5),o.z+.35]);const mp=[[0,hz]],zs=[...new Set(IS.isolids.filter(b=>Math.abs(b.hd-1.95)<.01).map(b=>b.z))].sort((a,b)=>b-a),z0=Math.min(...zs);for(const q of zs){const g=Math.round((z0-q)/-5.6)%2?1.6:-1.6;mp.push([g,q+1.7],[g,q-1.7]);}mp.push([0,-hz]);ahPath(sc,mp,{col:riv?0x4a4a38:0x241e38,led:riv?0x9affc0:0xc09aff});ahGuests(sc,sp,Math.min(5,Math.ceil(sp.length/3)));};}

/* ---------- 곤충관: 구불길이 난 유리 온실 ---------- */
function ahTree(sc,x,z,s,c=0x5f8a4a){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);sc.add(g);muMesh(new THREE.CylinderGeometry(.16,.28,1.7,8),muLm(0x7a5636),0,.85,0,g);for(const [a,b,d,q] of[[0,2.2,0,.85],[-.55,1.8,.1,.6],[.55,1.9,-.1,.62]])muMesh(new THREE.SphereGeometry(q,12,9),muLm(c),a,b,d,g);IS.isolids.push({x,z,hw:.3*s,hd:.3*s});}
function ahFlowers(sc,x,z,n,sd){const r=mulberry(sd),c=[0xf4a8c8,0xf6e07a,0xffffff,0xc8a8f0,0xf08a6a];for(let i=0;i<n;i++){const a=x+(r()-.5)*1.5,b=z+(r()-.5)*.9,h=.2+r()*.25;muMesh(new THREE.ConeGeometry(.09,h,5),muLm(0x5a9a4a),a,h/2,b,sc);muMesh(new THREE.SphereGeometry(.08,7,5),muLm(c[(i+sd)%5]),a,h+.04,b,sc);}}
function ahGate(sc,z,txt,col,wood){const u=ahUnit(sc,z);for(const s of[-1,1])muMesh(new THREE.CylinderGeometry(.13,.17,3.1,8),muLm(wood),s*1.9,1.55,z,u.up);muMesh(new THREE.BoxGeometry(4.3,.16,.2),muLm(wood),0,3.1,z,u.up);const t=makeSign(txt,3,.52,'#ffffff',col);t.position.set(0,2.75,z+.14);u.up.add(t);}
buildBugHall=function(){
  const m=museum(),zo={meadow:0,any:1,water:2,forest:3,none:4},list=BUGS.filter(b=>m.bug[b.id]).sort((a,b)=>(zo[a.zone]??5)-(zo[b.zone]??5)),ROW=4.3,rows=Math.ceil(list.length/6),hz=Math.max(8,(rows*ROW+9.5)/2),hx=MU_HX;
  const{sc,L,add}=muHall(hx,hz,{bg:0xcfe6e4,sky:0xfffbe8,ground:0x7a9060,hemi:.72,dir:.5,floor:0x7a9c58,wall:0xb4d4cc,path:0x7a9c58,mat:0x5a8a4a});IS.muOcc=[];
  const pts=[[4.95,hz+.1],[3.4,hz-2.2],[.4,hz-3.9]],spots=[],r=mulberry(91);
  for(let k=0;k<rows;k++){const z=hz-6-k*ROW,g=k%2?1.7:-1.7;pts.push([g,z]);for(let i=0;i<6;i++){const b=list[k*6+i],s=i%2?1:-1,c=i>>1,x=g+s*(2.6+c*3.05),zz=z+(c%2?-.55:.35);if(b){bugPad(sc,{x,z:zz},b,k*6+i);spots.push([x+s*.7,zz+1.45]);}else ahFlowers(sc,x,zz,8,i+k*7);}
    ahTree(sc,-Math.sign(g)*(hx-.9),z-1.9,.85+r()*.3,[0x5f8a4a,0x6f9a4a,0x4f7f4a][k%3]);ahFlowers(sc,g+2.6,z-1.9,7,k+3);ahFlowers(sc,g-2.6,z-1.9,7,k+8);}
  // 유리 온실 뼈대: 벽 기둥과 둥근 지붕 살
  for(let z=-hz+.3;z<=hz;z+=3.6){for(const x of[-hx,hx])add(new THREE.BoxGeometry(.14,4,.14),L(0xf4f8f4),x*.985,2,z);if(z<hz-6){const u=ahUnit(sc,z),a=muMesh(new THREE.TorusGeometry(hx*.985,.08,6,36,Math.PI),muLm(0xf4f8f4),0,4,z,u.up);a.scale.y=.3;}}
  // 안쪽 끝: 연못과 큰 나무
  for(const s of[-1,1]){ahTree(sc,s*8.6,-hz+1.7,1.5);ahTree(sc,s*3,-hz+1,1.1,0x6f9a4a);const p=add(new THREE.CircleGeometry(1.2,26),new THREE.MeshPhongMaterial({color:0x4a9aa6,emissive:0x0e2e34,shininess:110}),s*5.6,.03,-hz+2);p.rotation.x=-Math.PI/2;p.scale.x=1.4;for(let i=0;i<13;i++){const a=i/13*6.283;add(new THREE.DodecahedronGeometry(.2,0),L(0x9a9a90),s*5.6+Math.cos(a)*1.85,.1,-hz+2+Math.sin(a)*1.3);}IS.isolids.push({x:s*5.6,z:-hz+2,hw:1.7,hd:1.1});}
  // 온실을 자유롭게 날아다니는 나비
  for(let i=0;i<10;i++){const f=new THREE.Group(),mt=new THREE.MeshLambertMaterial({color:[0xf6a83a,0x7ab8f0,0xf6f0e0,0xe88ab8][i%4],side:THREE.DoubleSide}),W=[-1,1].map(s=>{const h=new THREE.Group();f.add(h);const w=muMesh(new THREE.CircleGeometry(.13,8),mt,s*.12,0,0,h);w.rotation.x=-Math.PI/2;return[h,s];});sc.add(f);const X=(r()-.5)*16,Z=(r()-.5)*(hz*2-6);IS.muAnim.push({fn:t=>{const a=t*.35+i*2;f.position.set(X+Math.sin(a)*2.4,1.7+Math.sin(t*1.3+i)*.4,Z+Math.cos(a*.8)*2);f.rotation.y=a;for(const [h,s] of W)h.rotation.z=s*(.2+Math.abs(Math.sin(t*9+i))*1.1);}});}
  pts.push([0,-hz+3.4],[0,-hz]);ahPath(sc,pts,{col:0xc4ae82,led:0xfff2b0});ahGate(sc,hz-4.2,'🦋 나비 온실','#4a8a4a',0x8a6a44);ahGuests(sc,spots,Math.min(6,Math.ceil(spots.length/4)));
  if(!list.length)toast('아직 기증한 곤충이 없어요.');};

/* ---------- 동물관 · 섬 괴물관: 울타리 상자 대신 바위와 물길로 나눈 방사장 ---------- */
function ahHabitat(sc,x,z,W,D,o){const g=new THREE.Group(),r=mulberry(o.i*17+3),A=IS.muAnim;g.position.set(x,0,z);sc.add(g);const u=ahUnit(sc,z-D/2+.6),bk=u.up,rockC=o.rock;
  const el=(rx,rz,y,h,m)=>{const e=muMesh(new THREE.CylinderGeometry(1,1.03,h,36),m,0,y,0,g);e.scale.set(rx,1,rz);return e;};
  el(W/2,D/2,.05,.1,muLm(rockC));el(W/2-.16,D/2-.16,.11,.02,new THREE.MeshPhongMaterial({color:o.moat,emissive:new THREE.Color(o.moat).multiplyScalar(.25),shininess:120}));el(W/2-.55,D/2-.5,.17,.26,muLm(o.ground));
  for(let i=0;i<9;i++){const a=Math.PI*(1.06+.88*i/8),k=muMesh(new THREE.DodecahedronGeometry((.5+r()*.35)*(o.tall?1.35:1),0),muLm(new THREE.Color(rockC).multiplyScalar(.85+r()*.3)),x+Math.cos(a)*(W/2-.15),o.tall?.7:.4,z+Math.sin(a)*(D/2-.1),bk);k.rotation.set(r()*3,r()*3,0);if(o.tall)k.scale.y=1.5;}
  // 서식지 장식
  for(let i=0;i<5;i++){const a=Math.PI*(1.15+.7*i/4),px=Math.cos(a)*(W/2-1),pz=Math.sin(a)*(D/2-.85),h=.6+r()*.7;
    if(o.hab==='ice')muMesh(new THREE.ConeGeometry(.17,h,5),new THREE.MeshPhongMaterial({color:0xd6f0ff,transparent:true,opacity:.85,shininess:120}),px,.3+h/2,pz,g);
    else if(o.hab==='volcano')muMesh(new THREE.DodecahedronGeometry(.25+r()*.2,0),muLm(0x2a2220,{emissive:i%2?0xa03008:0x200800}),px,.42,pz,g);
    else if(o.hab==='tropical'){muMesh(new THREE.CylinderGeometry(.05,.08,1.3,6),muLm(0x8a6a3a),px,.95,pz,g);for(let q=0;q<5;q++){const l=muMesh(new THREE.ConeGeometry(.12,.75,4),muLm(0x3a9a4a),px+Math.cos(q*1.26)*.28,1.6,pz+Math.sin(q*1.26)*.28,g);l.rotation.set(Math.sin(q*1.26)*1.35,0,-Math.cos(q*1.26)*1.35);}}
    else if(i%2){muMesh(new THREE.CylinderGeometry(.07,.1,.8,6),muLm(0x7a5636),px,.65,pz,g);muMesh(new THREE.SphereGeometry(.42,10,8),muLm(o.hab==='bloom'?0xf0a8c4:0x5f9a4a),px,1.3,pz,g);}else muMesh(new THREE.SphereGeometry(.28,9,7),muLm(0x6aa050),px,.42,pz,g);}
  // 앞쪽: 낮은 유리 난간
  const gl=muMesh(new THREE.CylinderGeometry(1,1,o.tall?.95:.6,30,1,true,-Math.PI*.36,Math.PI*.72),new THREE.MeshPhongMaterial({color:0xcfe8f0,transparent:true,opacity:.2,shininess:120,side:THREE.DoubleSide,depthWrite:false}),0,o.tall?.55:.38,0,g);gl.scale.set(W/2,1,D/2);gl.renderOrder=2;
  for(let i=0;i<=6;i++){const a=Math.PI*(.14+.72*i/6),h=o.tall?1.05:.7;muMesh(new THREE.CylinderGeometry(.04,.04,h,6),muLm(0x4a3a2a),Math.cos(a)*W/2,h/2,Math.sin(a)*D/2,g);}
  // 돌아다니는 생물 (물길 안쪽 땅에서만)
  o.bodies.forEach(({b,legs,wings,fly},j)=>{g.add(b);const RX=Math.max(.2,W/2-1.5),RZ=Math.max(.15,D/2-1.35);let px=o.bodies.length>1?(j?.7:-.7):0,pz=0,ang=.4+j,tg=null,wt=1+r()*2;
    A.push({fn:(t,dt)=>{if(!muNear({o:g}))return;dt=Math.min(dt,.05);if(wt>0){wt-=dt;legs.forEach(l=>l.rotation.x*=.85);}else{if(!tg){const a=r()*6.283,q=Math.sqrt(r());tg=[Math.cos(a)*q*RX,Math.sin(a)*q*RZ];}const dx=tg[0]-px,dz=tg[1]-pz,d=Math.hypot(dx,dz);if(d<.1){tg=null;wt=1.2+r()*2.5;}else{const s=Math.min(d,dt*.6);px+=dx/d*s;pz+=dz/d*s;let da=Math.atan2(dx,dz)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));ang+=da*Math.min(1,dt*5);legs.forEach((l,q)=>{l.rotation.x=Math.sin(t*9+q*1.6)*.45;});}}
      b.position.set(px,.3+(fly?.9+Math.sin(t*3+j)*.15:0),pz);b.rotation.y=ang;for(const w of wings)w.rotation.z=(w.userData.sd||1)*Math.sin(t*50)*.8;}});});
  const sg=makeSign(o.name,Math.min(W*.6,2.2),.36,'#ffffff',o.sign);sg.position.set(x,.42,z+D/2+.12);sg.rotation.x=-.22;sc.add(sg);
  IS.isolids.push({x,z,hw:W/2,hd:D/2});IS.iobjs.push(Object.assign({kind:'exhibit',x,z:z+D/2+.8,alive:true},o.ex));}
function ahParts(b){return{b,legs:b.userData.legs||(b.children[0]&&b.children[0].userData.legs)||[],wings:b.userData.wings||(b.children[0]&&b.children[0].userData.wings)||[],fly:false};}
// 두 칸씩 엇갈려 놓고 사이로 길을 내요
function ahField(n,hz,ROW,z0){const at=[],pts=[[0,hz],[0,hz-3.4]];for(let i=0;i<n;i++){const k=i>>2,g=k%2?1.5:-1.5,s=i%2?1:-1,c=(i%4)>>1,w=(11.2-1.5-s*g)/2;at.push([g+s*(1.5+w*(c+.5)),z0-k*ROW+(c?-.6:.4),w-.35]);if(i%4===0)pts.push([g,z0-k*ROW]);}return{at,pts};}
function buildAniHall(){const m=museum(),list=Object.keys(ANIMALS).filter(id=>m.ani[id]),ROW=6.3,hz=Math.max(8,(Math.ceil(list.length/4)*ROW+9)/2),hx=MU_HX;
  const{sc}=muHall(hx,hz,{bg:0xb8dcea,sky:0xfff8e0,ground:0x8a8a58,hemi:.72,dir:.5,floor:0x8a9c58,wall:0x9cc4c0,path:0x8a9c58,mat:0xb07a3a});IS.muOcc=[];const F=ahField(list.length,hz,ROW,hz-7),sp=[];
  list.forEach((id,i)=>{const [x,z,W]=F.at[i],a=makeAnimal(id);a.scale.multiplyScalar(.85);ahHabitat(sc,x,z,W,3.8,{i,name:ANIMALS[id].name,rock:0xa89878,moat:0x5ab0c0,ground:i%3===1?0xc8b078:0x86ac58,hab:i%3===1?'tropical':'home',sign:'#6a4a1a',ex:{ani:id},bodies:[ahParts(a)]});sp.push([x+1.2,z+2.75]);});
  ahWoods(sc,hz,hx,0x9a8a70);F.pts.push([0,-hz+3.2],[0,-hz]);ahPath(sc,F.pts,{col:0xd0b888,led:0xfff0c0});ahGate(sc,hz-4.2,'🦌 동물 마을','#8a5a24',0x8a6a44);ahGuests(sc,sp,Math.min(5,Math.ceil(sp.length/2)));if(!list.length)toast('아직 기증한 동물이 없어요.');}
function ahWoods(sc,hz,hx,rc,bare){const r=mulberry(23);for(let i=0;i<12;i++){const x=-hx+.7+i*(hx*2-1.4)/11;if(Math.abs(x)<2)continue;const k=muMesh(new THREE.DodecahedronGeometry(.8+r()*.6,0),muLm(rc),x,.5,-hz+.7,sc);k.rotation.set(r()*3,r()*3,0);if(bare)k.scale.y=1.7;else if(i%2)ahTree(sc,x,-hz+1.7,.9+r()*.4);}muBackSolid(-hz+.9,.9);}
buildLandHall=function(){const m=museum(),list=LAND_MON.filter(x=>m.lmon[x.id]),ROW=6.6,hz=Math.max(8,(Math.ceil(list.length/4)*ROW+9)/2),hx=MU_HX;
  const{sc}=muHall(hx,hz,{bg:0x1e1a14,sky:0xfff0d0,ground:0x3a2e1e,hemi:.85,dir:.55,floor:0x6a5a42,wall:0x4a3e2e,path:0x6a5a42,mat:0x8a5a2a});IS.muOcc=[];const F=ahField(list.length,hz,ROW,hz-7.2),sp=[];
  const ground={ice:0xe4f2fa,volcano:0x4a3a36,tropical:0xe0c88a,bloom:0x8ab868},moat={ice:0x8ad0f0,volcano:0xe8601a,tropical:0x3ac0c0,bloom:0x7ab8d0};
  list.forEach((mo,i)=>{const [x,z,W]=F.at[i],isl=mo.isl[0],tint=mo.tint!=null?new THREE.Color(mo.tint):null,bd=[];
    for(let j=0;j<Math.min(MU_MON_MAX,+m.lmon[mo.id]||1);j++){const base=mo.ani?makeAnimal(mo.ani):makeBugMesh(BUGBY[mo.bug]),b=new THREE.Group();b.add(base);if(tint)base.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();if(o.material.color.getHSL({}).l>.08)o.material.color.lerp(tint,tint.getHSL({}).l>.85?.92:.6);}});
      const q=new THREE.Box3().setFromObject(base).getSize(new THREE.Vector3());b.scale.setScalar(Math.min(1.9/Math.max(q.x,q.z,.01),1.5/Math.max(q.y,.01))*(j?.8:1));bd.push(Object.assign(ahParts(b),{fly:!!mo.fly}));}
    ahHabitat(sc,x,z,W,4,{i,tall:true,name:mo.name,rock:isl==='ice'?0x9ab0c0:isl==='volcano'?0x4a3834:0x7a6a54,moat:moat[isl]||0x4a90a0,ground:ground[isl]||0x7a9a54,hab:isl,sign:'#6a4a1a',ex:{lmon:mo.id},bodies:bd});ahPool(sc,x,z+2.3,W*1.3,2.6,moat[isl]||0xffd890,.3);sp.push([x+1.2,z+2.9]);});
  ahWoods(sc,hz,hx,0x5a4e40,true);F.pts.push([0,-hz+3.2],[0,-hz]);ahPath(sc,F.pts,{col:0x8a7656,led:0xffc870});ahGate(sc,hz-4.2,'🐗 섬 괴물 협곡','#6a4a1a',0x4a3626);ahGuests(sc,sp,Math.min(5,Math.ceil(sp.length/3)));
  if(!list.length)toast('아직 전시된 섬 괴물이 없어요. 섬에서 괴물을 물리치면 데려올 수 있어요.');};

/* ---------- 로비: 어두운 물빛 홀 · 손님 · 의자 ---------- */
{const _b=buildMuRoom;buildMuRoom=function(r){IS.muOcc=[];if(r===3)buildAniHall();else _b(r);if(r!==-1)return;const sc=IS.isc,h=IS.ihalf;
  const fl=muMesh(new THREE.PlaneGeometry(h*2,h*2),muLm(0x2c5a80),0,.025,0,sc);fl.rotation.x=-Math.PI/2;const t=causticTex();t.repeat.set(2.6,2.6);const c=muMesh(new THREE.PlaneGeometry(h*2,h*2),new THREE.MeshBasicMaterial({map:t,color:0x8ad8ff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}),0,.03,0,sc);c.rotation.x=-Math.PI/2;IS.muCaustic=t;
  // 바닥 물결 띠 · 환영 글씨
  for(let i=0;i<3;i++){const w=muMesh(new THREE.RingGeometry(1.75+i*.62,1.85+i*.62,48),new THREE.MeshBasicMaterial({color:0x8ae0ff,transparent:true,opacity:.5-i*.13,depthWrite:false}),0,.034,.9,sc);w.rotation.x=-Math.PI/2;IS.muAnim.push({fn:q=>{w.material.opacity=(.5-i*.13)*(.65+.35*Math.sin(q*1.5-i));}});}
  sc.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height===3.4)o.material.color.setHex(0x3a7098);});ahPool(sc,0,-h+1.9,9,3.4,0x6ad0ff,.5);
  ahBench(sc,-3.4,2.3);ahBench(sc,3.4,2.3);ahPlant(sc,-h+.8,h-.9,'river');ahGuest(sc,-1.9,1.9,2.3,1);ahGuest(sc,-2.4,-.6,1.4,3);ahGuest(sc,2.4,.2,-1.3,2);};}

/* ---------- 카메라 · 벽 내리기 ---------- */
const AH_LOOKAT=new THREE.Vector3(),AH_CAM=new THREE.Vector3();
museumCam=function(dt){const P=IS.pl.g.position,cx=P.x*.78,tall=IS.icam.aspect<1?1.35:1;AH_CAM.set(cx,5.7*tall,P.z+7.9*tall);IS.icam.position.lerp(AH_CAM,Math.min(1,dt*4));IS.icam.lookAt(lerp(IS.icam.position.x,P.x,.35),1.25,P.z-1.4);
  for(const u of IS.muOcc||[]){const want=u.z>P.z+.55?0:1;if(u.s===want){if(want||u.z>P.z+12||(u.n=(u.n||0)+1)%12)continue;}u.s=want>u.s?Math.min(1,u.s+dt*4):Math.max(0,u.s-dt*4);ahGhost(u);}};
