'use strict';
/* ================= 자동차 가게: 종류 · 색깔 =================
   차마다 달리는 느낌이 달라요. road/run: 도로(달리기), off/offRun: 흙길, sand: 모래, acc: 가속 */
const CARS={
  classic:{n:'오픈카',price:0,road:12.5,run:17,off:7,offRun:9,sand:5,water:8,acc:1.8,seat:.42,s:1,eng:1,r:.32,col:0,d:'처음부터 있는 지붕 없는 차. 바람을 맞으며 달려요.'},
  sedan:{n:'승용차',price:5000,road:14,run:19,off:7.5,offRun:9.5,sand:5,water:8.5,acc:2,seat:.44,s:.8,eng:.9,r:.33,col:5,d:'조용하고 편안한 차. 도로에서 조금 더 빨라요.'},
  suv:{n:'SUV',price:12000,road:13,run:17.5,off:11.5,offRun:14.5,sand:10,water:10,acc:1.8,seat:.66,s:.8,eng:.75,r:.41,col:7,d:'큰 바퀴로 잔디밭과 모래밭도 힘차게 달려요.'},
  sport:{n:'스포츠카',price:30000,road:17.5,run:24,off:5.5,offRun:7,sand:3.5,water:11,acc:3,seat:.25,s:.76,eng:1.45,r:.33,col:1,d:'도로에서 가장 빨라요. 흙길과 모래에서는 느려요.'},
  tank:{n:'장난감 탱크',price:0,road:8.5,run:11,off:8,offRun:10.5,sand:9,water:7,acc:1.6,seat:1.02,s:.8,eng:.55,r:.2,col:4,d:'빵! 대포를 쏘는 커다란 장난감 탱크. 친구들 집을 맞히면 와르르 무너져요. 아무도 다치지 않아요.'}
};
const CAR_COLS=[['다홍',0xe8604a],['빨강',0xc81e28],['주황',0xf08a2a],['노랑',0xf4c430],['초록',0x3f9a5c],['하늘',0x5aaee0],['파랑',0x2a5ec0],['남색',0x26365e],['보라',0x7a56b8],['분홍',0xf29ac0],['하양',0xf4f2ec],['은색',0xaab2ba],['검정',0x26282e]];
/* 가진 차와 색: S.garage={own:{종류:색 번호},sel:지금 타는 차} */
function garage(){let G=S.garage;if(!G||typeof G!=='object')G=S.garage={};if(!G.own||typeof G.own!=='object')G.own={};if(G.own.classic==null)G.own.classic=0;if(G.own.tank==null)G.own.tank=4;
  for(const k in G.own)if(!CARS[k])delete G.own[k];else if(!CAR_COLS[G.own[k]])G.own[k]=CARS[k].col;if(!CARS[G.sel]||G.own[G.sel]==null)G.sel='classic';return G;}
const carSpec=()=>CARS[garage().sel];

function makeCar(type='classic',ci=0){
  const col=(CAR_COLS[ci]||CAR_COLS[0])[1];let g;if(type==='classic'||!CARS[type])g=makeCarOpen(col);else if(type==='tank')g=makeTank(col);else g=makeCarClosed(type,col);g.userData.type=type;return addCarFloat(g);}
function makeCarClosed(type,col){
  const g=new THREE.Group(),B=curveMat(new THREE.MeshPhongMaterial({color:col,specular:0x6a6e74,shininess:70})),D=lam(0x23252a),C=lam(0xc8d0d6),IN=lam(type==='sport'?0x3a3c44:0xcdb694),GL=curveMat(new THREE.MeshPhongMaterial({color:0xa8d4e4,transparent:true,opacity:.26,shininess:120,specular:0xffffff,depthWrite:false,side:THREE.DoubleSide}));
  const add=(ge,m,x=0,y=0,z=0,par=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o;},box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const beam=(a,b,t,m)=>{const A=new THREE.Vector3(...a),E=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(t,t,A.distanceTo(E),8),m);o.position.copy(A).add(E).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),E.clone().sub(A).normalize());return o;};
  // 옆모습을 그려서 폭만큼 밀어낸 차체 (z: 앞쪽이 +)
  const side=(pts,w,m,bev=.09)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===4?s.quadraticCurveTo(...p):s.lineTo(...p);s.closePath();const q=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:4,curveSegments:10});q.translate(0,0,-w/2+bev);q.rotateY(-Math.PI/2);return add(q,m);};
  const K={
    sedan:{w:1.46,zf:.92,zb:-.92,belt:.94,roof:1.86,c:{rb:-1.02,rt:-.66,ft:.36,fb:.84},wt:1.04,wb:1.26,body:[[-1.42,.3],[-1.47,.62],[-1.47,.9,-1.22,.94],[-.9,.96],[.78,.95],[1.3,.88,1.42,.7],[1.5,.56,1.46,.3]]},
    suv:{w:1.56,zf:.96,zb:-.96,belt:1.14,roof:2.12,c:{rb:-1.36,rt:-1.26,ft:.4,fb:.72},wt:1.22,wb:1.36,body:[[-1.42,.42],[-1.46,.7],[-1.46,1.12,-1.36,1.14],[.74,1.15],[1.34,1.12,1.42,.96],[1.5,.8,1.47,.42]]},
    sport:{w:1.6,zf:.98,zb:-.94,belt:.76,roof:1.56,c:{rb:-1.12,rt:-.5,ft:.2,fb:.86},wt:.98,wb:1.24,body:[[-1.46,.26],[-1.52,.6],[-1.5,.84,-1.26,.84],[-.98,.8],[.8,.74],[1.42,.66,1.6,.42],[1.64,.32,1.58,.22]]}
  }[type],R=CARS[type].r,c=K.c,y0=K.belt-.03,y1=K.roof,wt=K.wt/2,wb=K.wb/2;
  side(K.body,K.w,B);
  // 유리 · 기둥 · 지붕
  {const v=[],q=(a,b,e,f)=>v.push(...a,...b,...e,...a,...e,...f),T=(s,z)=>[s*wt,y1-.03,z],L=(s,z)=>[s*wb,y0,z];
    q(L(-1,c.fb),L(1,c.fb),T(1,c.ft),T(-1,c.ft));q(L(1,c.rb),L(-1,c.rb),T(-1,c.rt),T(1,c.rt));for(const s of[-1,1])q(L(s,c.rb),L(s,c.fb),T(s,c.ft),T(s,c.rt));
    const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(v,3));e.computeVertexNormals();const m=add(e,GL);m.userData.noSh=true;
    for(const s of[-1,1]){beam(L(s,c.fb),T(s,c.ft),.04,B);beam(L(s,c.rb),T(s,c.rt),type==='sport'?.07:.055,B);beam(T(s,c.rt),T(s,c.ft),.045,B);
      const zm=type==='suv'?[-.72,-.08]:type==='sedan'?[-.14]:[];for(const z of zm)beam(L(s,z),T(s,clamp(z,c.rt,c.ft)),.035,D);beam(L(s,c.rb),L(s,c.fb),.028,type==='sport'?D:C);}
    beam(T(-1,c.ft),T(1,c.ft),.045,B);beam(T(-1,c.rt),T(1,c.rt),.045,B);}
  {const sh=new THREE.Shape(),r=.16,x=wt+.02,a=c.rt-.05,b=c.ft+.05;sh.moveTo(-x+r,a);sh.lineTo(x-r,a);sh.quadraticCurveTo(x,a,x,a+r);sh.lineTo(x,b-r);sh.quadraticCurveTo(x,b,x-r,b);sh.lineTo(-x+r,b);sh.quadraticCurveTo(-x,b,-x,b-r);sh.lineTo(-x,a+r);sh.quadraticCurveTo(-x,a,-x+r,a);
    const q=new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.045,bevelSize:.03,bevelSegments:3});q.rotateX(Math.PI/2);add(q,type==='sport'?D:B,0,y1+.03,0);}
  // 실내: 의자 · 핸들
  const sy=CARS[type].seat;box(wb*1.7,.1,.5,IN,0,K.belt-.02,-.28);{const b=box(wb*1.6,.42,.12,IN,0,K.belt+.16,-.62);b.rotation.x=-.18;}box(wb*1.75,.1,.24,D,0,K.belt+.02,c.fb-.2);
  const st=new THREE.Group();st.position.set(0,K.belt+.13,.3);st.rotation.x=-.5;g.add(st);add(new THREE.TorusGeometry(.14,.024,8,20),D,0,0,0,st);add(new THREE.BoxGeometry(.25,.026,.026),D,0,0,0,st);g.userData.steer=st;
  const hw=K.w/2,Y=K.belt;
  // 문 틈 · 손잡이 · 거울
  for(const s of[-1,1]){const dz=type==='sport'?[.56,-.44]:[.56,-.13,-.72];for(const z of dz)box(.012,Y-.46,.018,D,s*(hw+.001),(Y+.4)/2,z);for(const z of type==='sport'?[-.28]:[-.02,-.6])box(.03,.035,.15,type==='sport'?D:C,s*(hw+.012),Y-.16,z);
    const m=add(new THREE.SphereGeometry(.1,12,8),B,s*(wb+.13),Y+.1,c.fb-.2);m.scale.set(1,.72,.6);const f=box(.13,.09,.012,C,s*(wb+.13),Y+.1,c.fb-.262);}
  // 바퀴
  g.userData.wheels=[];g.userData.r=R;const RM=type==='sport'?lam(0x3a3e46):C,ns=type==='sport'?5:type==='suv'?6:8;
  for(const [s,z] of[[-1,K.zf],[1,K.zf],[-1,K.zb],[1,K.zb]]){const x=s*(hw-.06),p=new THREE.Group();p.position.set(x,R,z);g.add(p);const w=new THREE.Group();p.add(w);
    const t=add(new THREE.CylinderGeometry(R,R,type==='sedan'?.23:.28,24),D,0,0,0,w);t.rotation.z=Math.PI/2;const sh=add(new THREE.TorusGeometry(R*.95,.045,8,24),D,s*.09,0,0,w);sh.rotation.y=Math.PI/2;
    const d=add(new THREE.CylinderGeometry(R*.64,R*.64,.02,20),lam(0x4a4e56),s*.145,0,0,w);d.rotation.z=Math.PI/2;for(let i=0;i<ns;i++){const k=add(new THREE.BoxGeometry(.03,R*.58,type==='suv'?.09:.055),RM===C?C:lam(0xd6dade),0,0,0,w);const a=i/ns*6.283;k.position.set(s*.158,Math.cos(a)*R*.33,Math.sin(a)*R*.33);k.rotation.x=a;}
    const h=add(new THREE.CylinderGeometry(R*.17,R*.17,.05,12),type==='sport'?lam(0xe8b84a):C,s*.16,0,0,w);h.rotation.z=Math.PI/2;
    const well=add(new THREE.CylinderGeometry(R*1.16,R*1.16,.05,22),D,s*(hw-.02),R+.03,z);well.rotation.z=Math.PI/2;const f=add(new THREE.TorusGeometry(R*1.2,type==='suv'?.075:.055,8,20,Math.PI),type==='suv'?D:B,s*(hw+.005),R+.02,z);f.rotation.y=Math.PI/2;
    p.userData.w=w;p.userData.front=z>0;g.userData.wheels.push(p);}
  const lampF=(x,y,z,a,b,e)=>{const h=add(new THREE.SphereGeometry(1,16,10),glowMat(0xfff8e2,0xffe9a0),x,y,z);h.scale.set(a,b,e);return h;},red=()=>lam(0xd82a2a,{emissive:0x4a0808});
  if(type==='sedan'){for(const s of[-1,1]){lampF(s*.5,.7,1.45,.17,.1,.08);const t=add(new THREE.TorusGeometry(.15,.018,8,22),C,s*.5,.7,1.485);t.scale.set(1.12,.66,1);box(.32,.1,.05,red(),s*.5,.76,-1.5);box(.06,.05,.02,lam(0xf0a03a),s*.68,.6,1.5);}
    box(.56,.15,.04,D,0,.67,1.485);for(let i=0;i<4;i++)box(.54,.014,.05,C,0,.62+i*.035,1.488);box(1.36,.12,.1,B,0,.38,1.5);box(1.36,.12,.1,B,0,.38,-1.5);box(.7,.07,.03,D,0,.38,1.56);box(.42,.12,.02,lam(0xf4f2ec),0,.56,-1.535);for(const s of[-1,1])box(.012,.05,2.1,C,s*(hw+.004),.42,0);
    for(const s of[-.34,.34])beam([s,K.belt+.015,1.0],[s*1.15,.89,1.28],.012,B);}
  else if(type==='suv'){for(const s of[-1,1]){lampF(s*.55,.9,1.43,.14,.12,.06);const t=add(new THREE.TorusGeometry(.14,.022,8,20),D,s*.55,.9,1.47);t.scale.y=.88;box(.11,.36,.05,red(),s*.64,.92,-1.49);
      beam([s*(wt-.06),y1+.13,c.rt+.08],[s*(wt-.06),y1+.13,c.ft-.05],.028,C);for(const z of[c.rt+.12,-.42,c.ft-.1])box(.04,.1,.05,D,s*(wt-.06),y1+.08,z);box(.1,.07,1.24,D,s*(hw+.06),.36,0);lampF(s*.5,.55,1.55,.07,.07,.04);}
    box(.7,.2,.05,D,0,.89,1.475);for(let i=0;i<6;i++)box(.045,.18,.06,C,-.275+i*.11,.89,1.48);box(1.5,.2,.16,D,0,.52,1.48);box(1.5,.2,.16,D,0,.52,-1.48);box(.8,.05,.05,C,0,.47,1.57);
    for(const s of[-1,1])box(.03,.17,2.7,D,s*(hw+.002),.5,0);
    const sp=add(new THREE.CylinderGeometry(.34,.34,.18,22),D,.08,1.0,-1.58);sp.rotation.x=Math.PI/2;const cv=add(new THREE.CylinderGeometry(.27,.27,.2,22),B,.08,1.0,-1.59);cv.rotation.x=Math.PI/2;const cc=add(new THREE.CylinderGeometry(.07,.07,.22,12),C,.08,1.0,-1.59);cc.rotation.x=Math.PI/2;}
  else{for(const s of[-1,1]){const h=lampF(s*.56,.63,1.36,.19,.055,.13);h.rotation.set(.35,s*.35,0);box(.5,.05,.04,red(),s*.4,.7,-1.555);box(.3,.13,.05,D,s*.5,.36,1.6);
      box(.03,.13,.3,D,s*(hw+.002),.53,-.5);box(.08,.09,1.3,D,s*(hw+.02),.26,0);const ex=add(new THREE.CylinderGeometry(.065,.065,.14,14),C,s*.26,.34,-1.56);ex.rotation.x=Math.PI/2;const e2=add(new THREE.CylinderGeometry(.045,.045,.145,14),D,s*.26,.34,-1.562);e2.rotation.x=Math.PI/2;
      box(.05,.24,.1,D,s*.5,.95,-1.38);box(.03,.17,.34,B,s*.76,1.1,-1.42);}
    const wg=box(1.52,.045,.32,B,0,1.09,-1.42);wg.rotation.x=.1;box(1.56,.05,.22,D,0,.23,1.55);box(1.3,.16,.1,D,0,.33,-1.51);
    // 가운데 두 줄무늬
    const sc=lam(col===0xf4f2ec||col===0xaab2ba?0x26282e:0xf6f4ee);for(const s of[-.13,.13]){const a=[[1.42,.665],[1.18,.735],[.86,.785]];for(let i=0;i<a.length-1;i++){const [z1,yy1]=a[i],[z2,yy2]=a[i+1],m=box(.13,.03,Math.hypot(z1-z2,yy1-yy2)+.03,sc,s,(yy1+yy2)/2+.045,(z1+z2)/2);m.rotation.x=Math.atan2(yy2-yy1,z1-z2);}box(.13,.012,c.ft-c.rt+.02,sc,s,y1+.08,(c.ft+c.rt)/2);}}
  shadowAll(g);g.traverse(o=>{if(o.userData.noSh)o.castShadow=false;});return g;}

/* 세워 둔 차의 모습을 새 종류 · 색으로 바꿔요 */
function refreshCar(){if(IS.car){if(IS.car.parent)IS.car.parent.remove(IS.car);IS.car.traverse(o=>{if(o.geometry)o.geometry.dispose();});const i=IS.objs.indexOf(IS.carObj);if(i>=0)IS.objs.splice(i,1);IS.car=IS.carObj=null;}if(CUR&&S.car)spawnCar();}
/* 이 섬의 주차 자리로 불러와요 */
function bringCar(type){if(IS.drive)return;const G=garage();G.sel=type;S.car=Object.assign(parkSpot(),{isl:CUR.id});refreshCar();save();}

/* ---------- 가게 화면 ---------- */
const carThumb=(k,c)=>thumb('car_'+k+'_'+c,()=>makeCar(k,c),{rot:[0,1.02,0],zoom:.98});
const CAR_PICK={};
function renderCars(el,again){const G=garage();el.innerHTML='';
  const bar=(v,m)=>`<span class="lvbar"><i style="width:${Math.round(v/m*100)}%"></i></span>`;
  for(const k in CARS){const K=CARS[k],own=G.own[k]!=null,sel=G.sel===k,ci=own?G.own[k]:CAR_PICK[k]??K.col;
    const d=document.createElement('div');d.className='item carcard'+(sel?' on':'');
    d.innerHTML=`<img class="carimg" src="${carThumb(k,ci)}" alt="${CAR_COLS[ci][0]} ${K.n}"><h3>${K.n}${sel?' <span class="cartag">지금 타는 차</span>':own?' <span class="cartag own">내 차</span>':''}</h3><div class="cur">${K.d}</div>
      <div class="carst"><span>도로</span>${bar(K.run,24)}<span>흙길</span>${bar(K.offRun,14.5)}<span>모래</span>${bar(K.sand,10)}<span>물 위</span>${bar(K.water,11)}</div>
      <div class="carcols" role="group" aria-label="${K.n} 색깔"></div><div class="cur carcn">색깔: ${CAR_COLS[ci][0]}${own?'':' (사기 전에 골라 보세요)'}</div>`;
    const cs=d.querySelector('.carcols');CAR_COLS.forEach(([n,h],i)=>{const b=document.createElement('button');b.type='button';b.className='carcol'+(i===ci?' on':'');b.style.background='#'+h.toString(16).padStart(6,'0');b.title=n;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',i===ci);
      b.onclick=()=>{if(own){G.own[k]=i;if(sel&&!IS.drive)refreshCar();save();sfx('pop');}else CAR_PICK[k]=i;again();};cs.appendChild(b);});
    const b=document.createElement('button');b.className='btn primary';
    if(own){b.textContent=sel?'여기로 부르기':'이 차로 바꾸기';b.onclick=()=>{bringCar(k);sfx('pop');toast(`🚗 ${K.n}를 ${CUR.home?'주차장':'표지판 옆'}으로 불러왔어요!`);again();if(IS.mode!=='interior')closeModal();};}
    else{b.innerHTML=`구매 · <span class="price">${fmt(K.price)} G</span>`;b.disabled=S.gold<K.price;b.onclick=()=>{if(S.gold<K.price||G.own[k]!=null)return;S.gold-=K.price;G.own[k]=ci;bringCar(k);sfx('buy');updHud();save();toast(`🎉 ${CAR_COLS[ci][0]} ${K.n}를 샀어요! ${CUR.home?'주차장':'표지판 옆'}에 세워 뒀어요.`);again();};}
    d.appendChild(b);el.appendChild(d);}}
function openCarShop(){if(IS.drive)return;
  openModal(`<div class="shophead"><h2>🚗 자동차 가게</h2><span class="hint" id="mCarGold"></span></div><p class="hint">모든 차가 물 위도 달려요! 색깔은 산 뒤에도 언제든 공짜로 바꿀 수 있어요. 차는 어느 섬에서든 P 표지판으로 불러요.</p><div class="shop" id="mCars"></div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`,'shopm');
  const go=()=>{$('#mCarGold').textContent=`보유 ${fmt(S.gold)} G`;renderCars($('#mCars'),go);};go();$('#mClose').onclick=closeModal;}
