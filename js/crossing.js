'use strict';
/* ================= 철길 건널목: 차단기 · 경고등 · 종소리 =================
   찻길이 철길과 만나는 곳을 스스로 찾아서 양쪽에 차단기를 세워요. 기차가 다가오면 내려오고, 다 지나가면 올라가요. */
const XG=2.7;// 철길 가운데에서 차단봉까지의 거리
const XING={L:null,bell:0,ph:0};
// 둘레 길(마지막 길)을 뺀 나머지 길이 r=RT를 지나는 자리
function findXings(){const out=[];for(const id of RING_IDS){const I=RINGI[id],Rs=ROADSETS[id].R;Rs.slice(0,-1).forEach(R=>{
    const at=r0=>{for(let i=0;i<R.length-1;i++){const p=R[i],q=R[i+1],a=Math.hypot(p[0]+I.c[0],p[1]+I.c[1])-r0,b=Math.hypot(q[0]+I.c[0],q[1]+I.c[1])-r0;if(a*b<=0&&a!==b){const u=a/(a-b),x=lerp(p[0],q[0],u)+I.c[0],z=lerp(p[1],q[1],u)+I.c[1];return Math.atan2(x,z);}}return null;};
    const t=at(RT);if(t==null)return;
    const span=o=>{const r=RT+o,m=at(r);if(m==null)return null;const inR=t=>segMin(R,Math.sin(t)*r-I.c[0],Math.cos(t)*r-I.c[1],99)<ROAD_HW;let lo=m,hi=m;while(m-lo<.06&&inR(lo-.0008))lo-=.0008;while(hi-m<.06&&inR(hi+.0008))hi+=.0008;return[lo,hi];};
    if(!span(XG)||!span(-XG))return;out.push({id,t,span,out:span(XG),inn:span(-XG),k:0,shut:false,gates:[]});});}return out;}
const xings=()=>XING.L||(XING.L=findXings());
const xDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// 작은 조각들을 색을 입혀 한 덩어리로 합쳐요 (그리는 횟수를 줄이려고)
function xMerge(L){const P=[],N=[],C=[];for(const [g0,col,x,y,z,rx=0,ry=0,rz=0] of L){const g=g0.index?g0.toNonIndexed():g0,c=new THREE.Color(col);g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;}
/* 차단기 하나. 기둥에서 +x로 봉이 뻗고, -z가 차가 오는 쪽이에요 */
function makeGate(len,road,mat,la,lb){
  const g=new THREE.Group(),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cy=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),Y=0xf6c630,K=0x26282e,G=0xc4c8cc;
  const st=[[box(.62,.14,.62),0xb8b2a4,0,.07,0],[box(.4,.86,.4),Y,0,.55,0],[box(.44,.07,.44),K,0,1.0,0],[box(.42,.1,.42),K,0,.34,0],[cy(.055,.055,1.9),G,0,1.95,0],[cy(.1,.1,.08),K,0,2.93,0]];
  for(const s of[-1,1])st.push([box(1.25,.17,.045),0xf8f6ee,0,2.62,-.07,0,0,s*.62],[box(.3,.172,.047),0xd83a30,Math.cos(.62)*.47,2.62+s*Math.sin(.62)*.47,-.07,0,0,s*.62],[box(.3,.172,.047),0xd83a30,-Math.cos(.62)*.47,2.62-s*Math.sin(.62)*.47,-.07,0,0,s*.62]);
  st.push([box(.92,.09,.07),K,0,1.98,0]);for(const s of[-1,1])st.push([cy(.21,.21,.06,20),K,s*.35,1.98,0,Math.PI/2]);
  st.push([box(road,.02,.2),0xf2efe4,len-.3-road/2,.05,-.62]);// 정지선
  const S0=new THREE.Mesh(xMerge(st),mat);S0.castShadow=S0.receiveShadow=true;g.add(S0);
  for(const [s,m] of[[-1,la],[1,lb]]){const l=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),m);l.scale.z=.62;l.position.set(s*.35,1.98,0);g.add(l);}
  for(const s of[-1,1]){const b=makeSign('철길 건널목',.98,.26,'#fff8ea','#b02a20');b.position.set(0,1.56,s*.07);if(s<0)b.rotation.y=Math.PI;g.add(b);}
  const arm=new THREE.Group();arm.position.set(0,.86,-.28);const n=Math.max(6,Math.round(len/.42)),w=(len-.1)/n,ar=[[cy(.13,.13,.14),K,0,0,0,Math.PI/2],[box(.62,.12,.09),K,-.36,0,0],[box(.26,.34,.16),0x4a4e56,-.62,0,0]];
  for(let i=0;i<n;i++)ar.push([box(w+.002,.12,.07),i%2?K:Y,.1+w*(i+.5),0,0]);ar.push([cy(.05,.05,.1,10),0xd83a30,len,0,0,Math.PI/2]);
  const A=new THREE.Mesh(xMerge(ar),mat);A.castShadow=true;arm.add(A);g.add(arm);g.userData.arm=arm;return g;}
function buildXings(par){
  const mat=lam(0xffffff,{vertexColors:true}),pn=[],DS={side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
  for(const X of xings()){
    X.la=lam(0x5a1a18);X.lb=lam(0x5a1a18);X.gates=[];
    for(const [o,sp,hi] of[[XG,X.out,true],[-XG,X.inn,false]]){const r=RT+o,road=(sp[1]-sp[0])*r,e=.62/r,t=hi?sp[1]+e:sp[0]-e,g=makeGate(road+.95,road,mat,X.la,X.lb);
      g.position.set(Math.sin(t)*r,ringY(t)-.05,Math.cos(t)*r);g.rotation.y=t+(hi?Math.PI:0);par.add(g);X.gates.push({g,arm:g.userData.arm,o,sp,t,r,a:1});}
    // 철길 위에 찻길을 이어 깔아요 (레일 자리는 비워 둬요)
    for(const [a,b] of[[-1.5,-.7],[-.54,.54],[.7,1.5]]){const A=X.span(a),B2=X.span(b),n=8;if(!A||!B2)continue;const P=(s,r,u)=>{const t=lerp(s[0],s[1],u);return[Math.sin(t)*r,ringY(t)+.062,Math.cos(t)*r];};
      for(let i=0;i<n;i++){const p=P(A,RT+a,i/n),q=P(B2,RT+b,i/n),c=P(A,RT+a,(i+1)/n),d=P(B2,RT+b,(i+1)/n);pn.push(...p,...q,...c,...q,...d,...c);}}}
  par.add(ringMesh(pn,lam(0x6b6e74,DS)));}
const onXing=t=>xings().some(X=>{const d=xDiff(t,X.t);return Math.abs(d)<.06&&d>X.span(0)[0]-X.t-.002&&d<X.span(0)[1]-X.t+.002;});
// 건널목 위에서는 바퀴가 바닥에 묻히지 않게 살짝 올라와요
function xLift(x,z){const c=ringC(),X=x+c[0],Z=z+c[1],o=Math.abs(Math.hypot(X,Z)-RT);if(o>2.1)return 0;const t=Math.atan2(X,Z);return ringGap(t)?0:.11*clamp((2.1-o)/.6,0,1);}

/* 지금 닫혀 있어야 하나요? */
function xWant(X){const back=xDiff(TR.t,X.t)*RT;if(back>=0&&back<TR_LEN+1.6)return true;// 기차가 지나는 중
  const d=rnorm(X.t-TR.t)*RT;if(TR.at)return TR.wait<3&&d<30;
  const st=rnorm(RINGI[TR.next].st-TR.t)*RT;if(st+.6<d)return false;// 건널목 앞 역에서 멈출 기차예요
  return d<Math.max(16,8+TR.v*3.6)||X.shut&&d<75;}
const xInArm=(G,t,m=0)=>{const a=xDiff(t,G.sp[0]),b=xDiff(t,G.sp[1]);return a>-m/RT&&b<m/RT;};
// 차가 철길 안이나 차단봉 밑에 있으면 봉을 내리지 않아요 (갇히거나 부딪히지 않게)
function xCarIn(X){if(X.id!==CUR.id||!S.car||!IS.car)return false;const c=S.car,fx=Math.sin(c.ry),fz=Math.cos(c.ry);if(Math.abs(xDiff(ringPol(c.x,c.z).t,X.t))>.08)return false;
  for(const k of[-1.45,-.7,0,.7,1.45]){const q=ringPol(c.x+fx*k,c.z+fz*k);if(Math.abs(q.r-RT)<XG+.12&&X.gates.some(G=>xInArm(G,q.t,1)))return true;}return false;}
function xBell(v){if(!S.sound||!AC||v<.002)return;try{const t=AC.currentTime;for(const [f,k] of[[1180,1],[1770,.45],[2950,.2]]){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(v*k,t);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.4);}}catch(e){}}
function updXings(dt){if(!XING.L||!RG.grp||!CUR)return;const c=ringC(),P=IS.pl&&IS.pl.g.position,out=IS.mode!=='interior';let ring=0;
  XING.ph+=dt;const tick=XING.ph>=.48,on=tick?(XING.on=!XING.on):XING.on;if(tick)XING.ph=0;
  for(const X of XING.L){const w=xWant(X);if(w!==X.shut){X.shut=w;X.told=false;}const down=w&&!xCarIn(X);
    for(const G of X.gates){G.a=clamp(G.a+(down?-dt/1.3:dt/1.6),0,1);const e=G.a*G.a*(3-2*G.a);G.arm.rotation.z=e*1.42;}
    X.la.emissive.setHex(w&&on?0xff2a18:0);X.lb.emissive.setHex(w&&!on?0xff2a18:0);
    if(w&&out&&P){const d=Math.hypot(P.x+c[0]-Math.sin(X.t)*RT,P.z+c[1]-Math.cos(X.t)*RT);ring=Math.max(ring,.05*clamp(1-d/34,0,1));}}
  if(tick&&ring)xBell(ring);}

/* 차 앞이 닫힌 차단봉에 닿기까지 남은 거리 (없으면 null) */
function gateAhead(c){const q=ringPol(c.x,c.z),off=q.r-RT,s=Math.sign(off),ao=Math.abs(off);if(ao<XG||ao>22)return null;const fx=Math.sin(c.ry),fz=Math.cos(c.ry);
  for(const X of xings()){if(X.id!==CUR.id||!X.shut||Math.abs(xDiff(q.t,X.t))>.25)continue;const G=X.gates.find(G=>G.o*s>0);if(G.a>.85)continue;
    const nx=c.x+fx*1.55,nz=c.z+fz*1.55,f=ringPol(nx,nz),vi=-s*(fx*Math.sin(f.t)+fz*Math.cos(f.t));if(vi<.03)continue;
    const d=(s*(f.r-RT)-XG-.45)/vi;if(d>16)continue;const h=ringPol(nx+fx*Math.max(d,0),nz+fz*Math.max(d,0));if(!xInArm(G,h.t,.9))continue;return{d:Math.max(0,d),X};}return null;}
function gateBrake(c){const h=gateAhead(c);if(!h)return;IS.carSpd=Math.min(IS.carSpd,Math.sqrt(2*22*h.d));if(h.d<1.5&&!h.X.told){h.X.told=true;toast('🚧 차단기가 내려왔어요. 기차가 지나가면 다시 열려요.');}}
/* 걸어갈 때도 내려온 봉은 넘어가지 못해요 (나오는 건 괜찮아요) */
function gateWalk(){const P=IS.pl.g.position;if(IS.drive||IS.rail||IS.cable||IS.swim||IS.sailing||IS.ride){XING.po=null;return;}const q=ringPol(P.x,P.z),off=q.r-RT,ao=Math.abs(off),p=XING.po;XING.po=off;
  if(p==null||ao>XG+.4||p*off<0||Math.abs(p)<XG+.1)return;const s=Math.sign(off);
  for(const X of xings()){if(X.id!==CUR.id)continue;const G=X.gates.find(G=>G.o*s>0);if(G.a>.45||!xInArm(G,q.t,.5))continue;const w=ringXZ(q.t,RT+s*(XG+.4));P.x=w.x;P.z=w.z;XING.po=s*(XG+.4);}}
function addXingObjs(){for(const X of xings())if(X.id===CUR.id)for(const G of X.gates){const q=ringXZ(G.t,G.r);IS.objs.push({kind:'deco',x:q.x,z:q.z,col:.34,alive:true});}}
{const _m=moveTrain;moveTrain=function(dt){_m(dt);updXings(dt);};}
