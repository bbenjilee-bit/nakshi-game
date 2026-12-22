'use strict';
/* ================= 낚싯대 모양 · 찌 ================= */
// 찌마다 효과가 달라요. wait: 입질까지 기다리는 시간 배수, win: 챔질 여유(초), luck: 희귀어 확률, big: 큰 물고기 쪽으로, mon: 괴물 출몰 배수
const BOBBERS=[
  {id:'basic',name:'기본 찌',c:'#ff5a48',c2:'#fff8ea',desc:'빨강 · 하양 동그란 찌. 특별한 효과는 없어요.'},
  {id:'duck',name:'오리 찌',c:'#ffd84a',c2:'#ff9a3a',desc:'꽥! 물고기가 호기심에 빨리 다가와요. (입질 25% 빨라짐)',need:{fiber:4,shell:2},fx:{wait:.75}},
  {id:'feather',name:'깃털 찌',c:'#ff8a5a',c2:'#7ac7e8',desc:'길쭉해서 입질이 잘 보여요. (챔질 여유 +0.4초)',need:{branch:2,fiber:5},fx:{win:.4}},
  {id:'glow',name:'반딧불 찌',c:'#d8ff6a',c2:'#5a7a3a',desc:'밤에 은은하게 빛나요. 밤에는 입질이 빠르고 챔질 여유가 늘어요.',need:{herb:3,shell:2},fx:{night:true}},
  {id:'star',name:'별 찌',c:'#ffd040',c2:'#fff4c0',desc:'반짝이는 별 모양. 희귀한 물고기가 잘 와요. (희귀어 확률 +8%)',need:{ore:3,shell:3},fx:{luck:.08}},
  {id:'whale',name:'고래 찌',c:'#4a8ad8',c2:'#e8f4ff',desc:'큰 물고기가 좋아하는 찌. 잡히는 물고기가 커져요.',need:{log:2,ore:2},fx:{big:true}},
  {id:'monster',name:'괴물 유인 찌',c:'#8a2a6a',c2:'#ff6a8a',desc:'뾰족뾰족 수상한 찌. 괴물이 두 배로 잘 걸려요. 전투를 즐기는 낚시꾼용!',need:{ore:4,herb:2},fx:{mon:2}},
  {id:'cork',name:'코르크 찌',c:'#c8965a',c2:'#3a7ad8',desc:'가볍게 톡톡 떠 있어요. 입질도 조금 빠르고 챔질도 조금 여유로워요. (입질 10% 빨라짐 · 챔질 여유 +0.2초)',need:{branch:3,fiber:2},fx:{wait:.9,win:.2}},
  {id:'cherry',name:'체리 찌',c:'#d8203a',c2:'#4a9a3a',desc:'새빨간 체리 두 알. 달콤한 냄새에 물고기가 금방 몰려와요. (입질 35% 빨라짐)',need:{cherry:2,fiber:3},fx:{wait:.65}},
  {id:'turtle',name:'거북 찌',c:'#5aa86a',c2:'#c89a5a',desc:'느긋한 거북이. 입질은 느리지만 챔질할 시간이 아주 넉넉해요. (입질 20% 느려짐 · 챔질 여유 +0.8초)',need:{shell:4,fiber:3},fx:{wait:1.2,win:.8}},
  {id:'lure',name:'반짝 루어 찌',c:'#c8d4e0',c2:'#3ab0e8',desc:'빙글빙글 돌며 반짝여요. 희귀한 물고기도 빨리 와요. (입질 10% 빨라짐 · 희귀어 +5%)',need:{ore:2,stone:4},fx:{wait:.9,luck:.05}},
  {id:'moon',name:'달 찌',c:'#f6e8a8',c2:'#3a4a8a',desc:'초승달 모양. 밤이 되면 은은하게 빛나며 희귀한 물고기를 불러요. (밤에 희귀어 +15%)',need:{herb:2,ore:2,shell:2},fx:{moon:.15}},
  {id:'calm',name:'잔잔 찌',c:'#8ad8e8',c2:'#ffffff',desc:'물결처럼 매끈한 찌. 괴물이 잘 다가오지 않아 평화롭게 낚시해요. (괴물 출몰 절반)',need:{stone:3,shell:2,fiber:2},fx:{mon:.5}},
  {id:'rainbow',name:'무지개 찌',c:'#ff6a8a',c2:'#6ac8ff',desc:'일곱 빛깔 줄무늬의 특별한 찌. 모든 게 조금씩 좋아져요. (입질 15% 빨라짐 · 챔질 +0.3초 · 희귀어 +5%)',need:{ore:5,shell:5,herb:3},fx:{wait:.85,win:.3,luck:.05}}
];
const BOBBY=Object.fromEntries(BOBBERS.map(b=>[b.id,b]));
const ROD_LOOK=['가느다란 나무 막대에 실을 감은 소박한 낚싯대','대나무 마디와 코르크 손잡이, 나무 릴','은빛 금속대에 가이드 고리와 스피닝 릴','남색 용골대에 금빛 장식과 빛나는 보석','분홍 산호 가지와 진주가 박힌 릴','밤하늘색 대에 반짝이는 별과 초승달 릴'];
function bobberFx(){const b=BOBBY[S.bobber]||BOBBERS[0],f=b.fx||{},n=isNight();
  return{wait:(f.wait||1)*(f.night&&n?.7:1),win:(f.win||0)+(f.night&&n?.3:0),luck:(f.luck||0)+(f.moon&&n?f.moon:0),big:!!f.big,mon:f.mon||1};}

// 볼록한 별 (z 쪽이 앞면)
const starGeo=(r)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,q=i%2?r*.46:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}const e=new THREE.ExtrudeGeometry(s,{depth:r*.3,bevelEnabled:true,bevelThickness:r*.12,bevelSize:r*.1,bevelSegments:1});e.center();return e;};
function buildRod(level,M){
  const tier=Math.floor(level/5),grade=level%5;
  const g=new THREE.Group(),tip=new THREE.Object3D();
  const cyl=(r1,r2,len,mat,z,seg=8)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,seg),mat);m.rotation.x=Math.PI/2;m.position.z=z;g.add(m);return m;};
  const ring=(r,t,mat,z,y=0)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,6,14),mat);m.position.set(0,y,z);g.add(m);return m;};
  if(tier===0){const wood=lam(0x9a6a42),twine=lam(0xd8c08a);
    cyl(.024,.042,1.25,wood,.47);const s2=cyl(.012,.024,1.05,wood,1.6);s2.rotation.x=Math.PI/2-.05;s2.position.y=.025;
    for(const z of[-.05,.08,.21])ring(.045,.012,twine,z);ring(.03,.01,twine,1.1);
    const spool=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.07,10),twine);spool.rotation.z=Math.PI/2;spool.position.set(0,-.06,.25);g.add(spool);
    tip.position.set(0,.05,2.1);}
  else if(tier===1){const bam=lam(0xc8b46a),node=lam(0x8a8a3a),cork=lam(0xd8a868),reel=lam(0x9a6a42);
    cyl(.055,.055,.45,cork,.07,12);for(const z of[-.15,.29])ring(.056,.012,node,z);
    for(let i=0;i<4;i++){const r1=.038-i*.007,r2=r1-.006;cyl(r2,r1,.5,bam,.55+i*.5);ring(r1+.004,.008,node,.3+i*.5+.5);}
    const rd=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.04,16),reel);rd.rotation.z=Math.PI/2;rd.position.set(.07,-.07,.1);g.add(rd);
    const kn=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.06,6),node);kn.rotation.z=Math.PI/2;kn.position.set(.11,-.12,.1);g.add(kn);
    tip.position.set(0,0,2.3);}
  else if(tier===2){const steel=lam(0xc4ced6,{emissive:0x101418}),grip=lam(0x2a2a2a),dark=lam(0x4a525a);
    cyl(.05,.05,.5,grip,.08,12);cyl(.015,.038,2,steel,1.33,10);ring(.042,.008,dark,.34);
    for(let i=0;i<5;i++){const z=.6+i*.36,r=.05-i*.007;const gd=ring(r,.006,dark,z,-.06-r);const st=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.05,4),dark);st.position.set(0,-.035,z);g.add(st);}
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.07,.06,.13,14),dark);body.position.set(0,-.13,.25);g.add(body);
    const spool=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.06,14),steel);spool.position.set(0,-.06,.25);g.add(spool);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.13,.015,.015),dark);arm.position.set(.09,-.13,.25);g.add(arm);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),grip);kn.position.set(.15,-.13,.25);g.add(kn);
    tip.position.set(0,0,2.33);}
  else if(tier===4){// 산호: 산호 가지가 감아 올라가고 진주가 박혀 있어요
    const cor=lam(0xf2788a,{emissive:0x30080c}),cor2=lam(0xffb0a4),pearl=lam(0xfbf4f0,{emissive:0x2a2426}),sea=lam(0x2a9aa0);
    cyl(.052,.06,.5,sea,.08,14);for(const z of[-.16,.32])ring(.06,.013,pearl,z);cyl(.015,.042,2.1,cor,1.38,10);
    for(let i=0;i<9;i++){const z=.5+i*.19,a=i*2.4,l=.16-i*.009,b=new THREE.Group();b.position.z=z;b.rotation.z=a;g.add(b);
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.007,.013,l,6),cor2);t.position.set(0,l*.45+.015,l*.25);t.rotation.x=.55;b.add(t);
      const e=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),cor2);e.position.set(0,l*.88+.015,l*.52);b.add(e);}
    for(let i=0;i<5;i++){const r=.046-i*.006;ring(r,.006,pearl,.62+i*.38,-.055-r);}
    const p1=new THREE.Mesh(new THREE.SphereGeometry(.065,16,12),pearl);p1.position.z=-.23;g.add(p1);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.08,.07,.13,16),cor);body.position.set(0,-.13,.25);g.add(body);
    const spool=new THREE.Mesh(new THREE.CylinderGeometry(.066,.066,.06,16),pearl);spool.position.set(0,-.06,.25);g.add(spool);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.13,.016,.016),sea);arm.position.set(.1,-.13,.25);g.add(arm);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),pearl);kn.position.set(.17,-.13,.25);g.add(kn);
    tip.position.set(0,0,2.43);}
  else if(tier>=5){// 별빛: 밤하늘색 대에 빛나는 별 · 초승달 릴
    const night=lam(0x3a2a78,{emissive:0x140a38}),silver=lam(0xaab6d0),star=lam(0xf6c83a,{emissive:0x5a3c00}),glow=lam(0x6a80e8,{emissive:0x18225a});
    cyl(.052,.06,.5,silver,.08,14);for(const z of[-.15,.08,.31])ring(.06,.012,star,z);cyl(.024,.042,1,night,.83,12);cyl(.013,.024,1.1,glow,1.88,12);
    for(let i=0;i<6;i++){const r=.05-i*.006;ring(r,.006,silver,.55+i*.32,-.06-r);}
    const sG=starGeo(.05);for(let i=0;i<6;i++){const a=i*2.1,m=new THREE.Mesh(sG,star);m.position.set(Math.cos(a)*.05,Math.sin(a)*.05+.02,.72+i*.27);m.rotation.set(0,Math.PI/2,a);m.scale.setScalar(1-i*.07);g.add(m);}
    const e1=new THREE.Mesh(new THREE.OctahedronGeometry(.075,0),glow);e1.position.z=-.25;g.add(e1);
    const mo=new THREE.Mesh(new THREE.TorusGeometry(.085,.03,8,20,Math.PI*1.35),star);mo.position.set(.07,-.13,.25);mo.rotation.set(0,Math.PI/2,.6);g.add(mo);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.12,16),night);body.rotation.z=Math.PI/2;body.position.set(0,-.13,.25);g.add(body);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),glow);kn.position.set(.16,-.13,.25);g.add(kn);
    const ts=new THREE.Mesh(starGeo(.075),star);ts.position.z=2.46;ts.rotation.y=Math.PI/2;g.add(ts);
    tip.position.set(0,0,2.46);}
  else{const navy=lam(0x1d2a4a),gold=lam(0xf6c445,{emissive:0x2a1a00}),ivory=lam(0xf4ecd8),gem=lam(0x6ae8ff,{emissive:0x2ab8d8});
    cyl(.055,.06,.5,ivory,.08,12);for(const z of[-.15,.08,.31])ring(.06,.012,gold,z);cyl(.016,.04,2.1,navy,1.38,10);
    for(let i=0;i<6;i++){const z=.55+i*.32,r=.05-i*.006;ring(r,.007,gold,z,-.06-r);ring(.042-i*.004,.006,gold,z);}
    const g1=new THREE.Mesh(new THREE.OctahedronGeometry(.06,0),gem);g1.position.z=-.22;g.add(g1);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.075,.065,.14,16),gold);body.position.set(0,-.13,.25);g.add(body);
    const spool=new THREE.Mesh(new THREE.CylinderGeometry(.064,.064,.06,16),ivory);spool.position.set(0,-.06,.25);g.add(spool);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.026,8,6),gem);kn.position.set(.16,-.13,.25);g.add(kn);
    const st=new THREE.Mesh(new THREE.OctahedronGeometry(.045,0),gold);st.position.z=2.44;g.add(st);
    tip.position.set(0,0,2.44);}
  // 강화 단계: 손잡이 위에 금빛 띠가 하나씩 늘어나요
  const band=lam(0xf6c445,{emissive:0x3a2a00});for(let i=0;i<grade;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.05,.013,6,14),band);m.position.z=.42+i*.07;g.add(m);}
  g.add(tip);g.userData.tip=tip;g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;
}
function buildHarpoon(level,M){
  const tier=Math.floor(level/5),grade=level%5,g=new THREE.Group();
  const shaftC=[0x8a6a4a,0xb8c4cc,0x4a5a8a,0xf6c445,0x2a9aa0,0x3a2a78][tier],headC=[0x9a6a4a,0xdfe4ea,0xfff06a,0xf6c445,0xf2788a,0x7a90f0][tier];
  const shaft=lam(shaftC,tier===3?{emissive:0x2a1a00}:tier===5?{emissive:0x140a38}:{}),head=lam(headC,tier===2?{emissive:0x8a7a10}:tier===3?{emissive:0x3a2a00}:tier===4?{emissive:0x30080c}:tier===5?{emissive:0x202c70}:{});
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,1.8,8),shaft);sh.rotation.x=Math.PI/2;sh.position.z=.75;g.add(sh);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.4,8),lam(0x5a3a22));grip.rotation.x=Math.PI/2;grip.position.z=0;g.add(grip);
  const prong=(x,len)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.07,len,6),head);c.rotation.x=Math.PI/2;c.position.set(x,0,1.65+len/2);g.add(c);
    const barb=new THREE.Mesh(new THREE.ConeGeometry(.035,.14,4),head);barb.rotation.x=-Math.PI/2;barb.position.set(x+(x>=0?.05:-.05),0,1.7);g.add(barb);};
  if(tier===3){prong(0,.42);prong(-.14,.32);prong(.14,.32);const bar=new THREE.Mesh(new THREE.BoxGeometry(.34,.05,.05),head);bar.position.z=1.62;g.add(bar);}
  else if(tier===4){// 산호 가지가 갈라진 세 갈래 날과 진주
    prong(0,.44);const cor=lam(0xffb0a4),pearl=lam(0xfbf4f0,{emissive:0x2a2426});
    for(const sx of[-1,1]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.02,.04,.3,8),head);b.position.set(sx*.09,0,1.62);b.rotation.set(Math.PI/2,0,-sx*.75);g.add(b);
      const c=new THREE.Mesh(new THREE.ConeGeometry(.045,.3,8),head);c.rotation.x=Math.PI/2;c.position.set(sx*.19,0,1.85);g.add(c);}
    for(let i=0;i<6;i++){const p=new THREE.Group();p.position.z=.75+i*.13;p.rotation.z=i*2.4;g.add(p);const t=new THREE.Mesh(new THREE.CylinderGeometry(.01,.018,.13,6),cor);t.position.set(0,.08,.03);t.rotation.x=.55;p.add(t);const e=new THREE.Mesh(new THREE.SphereGeometry(.02,8,6),cor);e.position.set(0,.14,.065);p.add(e);}
    for(const [z,q] of[[-.24,.06],[1.55,.065]]){const m=new THREE.Mesh(new THREE.SphereGeometry(q,14,10),pearl);m.position.z=z;g.add(m);}}
  else if(tier===5){// 별빛 창: 길고 빛나는 결정 날 · 초승달 날개 · 별
    const star=lam(0xf6c83a,{emissive:0x5a3c00});const bl=new THREE.Mesh(new THREE.OctahedronGeometry(.1,0),head);bl.scale.set(1,.45,3.6);bl.position.z=1.95;g.add(bl);
    const mo=new THREE.Mesh(new THREE.TorusGeometry(.17,.03,8,24,Math.PI),star);mo.rotation.x=-Math.PI/2;mo.position.z=1.78;mo.rotation.z=0;g.add(mo);
    const st=new THREE.Mesh(starGeo(.1),star);st.rotation.x=-Math.PI/2;st.position.set(0,.03,1.6);g.add(st);const st2=st.clone();st2.rotation.x=Math.PI/2;st2.position.y=-.03;g.add(st2);
    for(let i=0;i<5;i++){const a=i*2.2,m=new THREE.Mesh(starGeo(.045),star);m.position.set(Math.cos(a)*.05,Math.sin(a)*.05,.5+i*.2);m.rotation.set(0,Math.PI/2,a);g.add(m);}
    const e=new THREE.Mesh(new THREE.OctahedronGeometry(.08,0),head);e.position.z=-.24;g.add(e);}
  else prong(0,tier===0?.3:.38);
  if(tier===0){for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.SphereGeometry(.025,6,4),lam(0x7a4a20));r.position.set(Math.sin(i)*.03,Math.cos(i*2)*.03,1.2+i*.12);g.add(r);}}
  if(tier===2){for(let i=0;i<3;i++){const z=new THREE.Mesh(new THREE.BoxGeometry(.02,.16,.04),head);z.position.set(0,.06*(i%2?1:-1),.9+i*.22);z.rotation.x=i%2?.6:-.6;g.add(z);}}
  for(let i=0;i<grade;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.05,.013,6,14),lam(0xf6c445,{emissive:0x3a2a00}));m.position.z=.3+i*.08;g.add(m);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;
}
/* 상점 · 단축 막대용 미리보기 그림 (3D 모델을 한 번 찍어서 이미지로) */
const THUMB={cache:new Map(),R:null,sc:null,cam:null};
function thumb(key,build,o={}){
  if(!window.THREE||!IS.M)return'';
  if(THUMB.cache.has(key))return THUMB.cache.get(key);
  if(!THUMB.R){const c=document.createElement('canvas');c.width=c.height=192;THUMB.R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});THUMB.R.setSize(192,192,false);
    THUMB.sc=new THREE.Scene();THUMB.sc.add(new THREE.HemisphereLight(0xffffff,0xc8b8a0,.9));const d=new THREE.DirectionalLight(0xfff4e0,.75);d.position.set(3,5,6);THUMB.sc.add(d);THUMB.cam=new THREE.PerspectiveCamera(30,1,.05,100);}
  const old=CURVE_U.value;CURVE_U.value=0;
  const obj=build();if(o.fat)obj.scale.set(o.fat,1,o.fat);if(o.rot)obj.rotation.set(...o.rot);const holder=new THREE.Group();holder.add(obj);THUMB.sc.add(holder);
  const box=new THREE.Box3().setFromObject(holder),size=box.getSize(new THREE.Vector3()),ctr=box.getCenter(new THREE.Vector3());
  const r=Math.max(size.x,size.y,size.z)*.62/(o.zoom||1);THUMB.cam.position.set(ctr.x+r*.9,ctr.y+r*.9,ctr.z+r*2.6);THUMB.cam.lookAt(ctr);
  THUMB.R.setClearColor(0x000000,0);THUMB.R.render(THUMB.sc,THUMB.cam);const url=THUMB.R.domElement.toDataURL('image/png');
  THUMB.sc.remove(holder);holder.traverse(n=>{if(n.geometry)n.geometry.dispose();});CURVE_U.value=old;
  THUMB.cache.set(key,url);return url;
}
// 앞(z)으로 뻗은 도구를 세운 뒤 대각선으로 눕혀서, 작은 칸에서도 모양이 잘 보이게 해요
const thumbUp=t=>{const g=new THREE.Group();t.visible=true;t.rotation.set(-Math.PI/2,0,0);t.position.set(0,0,0);g.add(t);return g;};
const TOOL_THUMB={
  rod:()=>thumb('rod'+S.rod,()=>thumbUp(buildRod(S.rod,IS.M)),{rot:[0,.4,-.78],fat:3,zoom:1.2}),
  net:()=>thumb('net'+S.tools.net,()=>{const t=IS.pl.tools.net.clone(),rim=lam(0x2f9aa8),mesh=lam(0x9fdde4,{side:THREE.DoubleSide});
    t.traverse(n=>{if(!n.isMesh)return;if(n.geometry.type==='TorusGeometry')n.material=rim;else if(n.geometry.type==='ConeGeometry'){n.material=mesh;n.scale.y=.3;n.position.y=-.09;}});return thumbUp(t);},{rot:[0,.2,-.78],fat:1.5,zoom:1.15}),
  axe:()=>thumb('axe'+S.tools.axe,()=>{const t=IS.pl.tools.axe.clone();t.visible=true;return t;},{rot:[0,.5,-.78],fat:1.5}),
  pick:()=>thumb('pick'+S.tools.pick,()=>{const g=thumbUp(IS.pl.tools.pick.clone());g.children[0].rotation.set(-Math.PI/2,0,Math.PI/2);return g;},{rot:[0,.4,-.78],fat:1.35,zoom:1.1}),
  rope:()=>thumb('rope',()=>{const t=IS.pl.tools.rope.clone();t.visible=true;return t;},{rot:[-.9,.6,0],zoom:1.2}),
  sling:()=>thumb('sling',()=>thumbUp(IS.pl.tools.sling.clone()),{rot:[0,.2,-.2],fat:1.5,zoom:1.15})
};
function buildBobber(id,M){
  const g=new THREE.Group(),add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;};
  const b=BOBBY[id];
  if(id==='duck'){const y=lam(0xffd84a),o=lam(0xff9a3a);const bd=add(new THREE.SphereGeometry(.17,14,10),y,0,.02,0);bd.scale.set(1,.75,1.25);
    add(new THREE.SphereGeometry(.1,12,10),y,0,.18,.12);const bk=add(new THREE.ConeGeometry(.04,.1,8),o,0,.17,.24);bk.rotation.x=Math.PI/2;
    for(const s of[-1,1])add(new THREE.SphereGeometry(.018,6,5),M.dark,s*.06,.21,.19);const tl=add(new THREE.ConeGeometry(.06,.12,6),y,0,.08,-.2);tl.rotation.x=-1.1;}
  else if(id==='feather'){const top=lam(0xff8a5a),bot=lam(0xfff8ea);add(new THREE.CylinderGeometry(.05,.07,.22,10),top,0,.18,0);add(new THREE.CylinderGeometry(.07,.03,.22,10),bot,0,-.03,0);
    const f=add(new THREE.SphereGeometry(.12,10,8),lam(0x7ac7e8,{side:THREE.DoubleSide}),.04,.42,0);f.scale.set(.25,1,.6);f.rotation.z=-.3;add(new THREE.CylinderGeometry(.008,.008,.3,4),M.dark,0,.38,0);}
  else if(id==='glow'){const m=lam(0xd8ff6a,{emissive:0x7ab82a});add(new THREE.SphereGeometry(.14,14,10),m,0,.02,0);add(new THREE.SphereGeometry(.26,14,10),basic(0xe8ff9a,{transparent:true,opacity:.18,depthWrite:false}),0,.02,0);
    add(new THREE.CylinderGeometry(.015,.015,.28,5),lam(0x5a7a3a),0,.25,0);add(new THREE.SphereGeometry(.04,8,6),m,0,.4,0);g.userData.glow=true;}
  else if(id==='star'){const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.08:.19,a=i/10*Math.PI*2+Math.PI/2;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
    const s=add(new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:1}),lam(0xffd040,{emissive:0x3a2a00}),0,.12,-.035);
    add(new THREE.SphereGeometry(.07,10,8),lam(0xfff4c0),0,-.04,0);}
  else if(id==='whale'){const bl=lam(0x4a8ad8),wh=lam(0xe8f4ff);const bd=add(new THREE.SphereGeometry(.17,14,10),bl,0,.03,0);bd.scale.set(1,.85,1.35);
    const bel=add(new THREE.SphereGeometry(.15,14,10),wh,0,-.03,.03);bel.scale.set(.9,.6,1.2);const tl=add(new THREE.ConeGeometry(.12,.06,4),bl,0,.12,-.26);tl.rotation.set(0,Math.PI/4,0);tl.scale.set(1.6,1,.4);
    for(const s of[-1,1])add(new THREE.SphereGeometry(.018,6,5),M.dark,s*.1,.08,.16);for(let i=0;i<3;i++)add(new THREE.SphereGeometry(.03,6,5),wh,(i-1)*.04,.26+i%2*.04,.05);}
  else if(id==='monster'){const p=lam(0x8a2a6a),k=lam(0xff6a8a,{emissive:0x3a0010});add(new THREE.SphereGeometry(.14,14,10),p,0,.02,0);
    for(let i=0;i<14;i++){const a=i*2.4,bb=Math.acos(1-2*(i+.5)/14);const sp=new THREE.Mesh(new THREE.ConeGeometry(.025,.12,5),k);sp.position.set(Math.sin(bb)*Math.cos(a)*.14,.02+Math.cos(bb)*.14,Math.sin(bb)*Math.sin(a)*.14);sp.lookAt(sp.position.clone().multiplyScalar(3));sp.rotateX(Math.PI/2);g.add(sp);}
    for(const s of[-1,1])add(new THREE.SphereGeometry(.03,8,6),lam(0xffe040,{emissive:0x806000}),s*.06,.06,.12);}
  else if(id==='cork'){const ck=lam(0xc8965a),bl=lam(0x3a7ad8);const c=add(new THREE.CylinderGeometry(.11,.11,.2,12),ck,0,.04,0);add(new THREE.CylinderGeometry(.115,.115,.05,12),bl,0,.16,0);add(new THREE.CylinderGeometry(.015,.015,.28,4),M.dark,0,.3,0);add(new THREE.SphereGeometry(.03,6,5),bl,0,.45,0);}
  else if(id==='cherry'){const r=lam(0xd8203a,{emissive:0x200004}),gr=lam(0x4a9a3a);for(const s of[-1,1])add(new THREE.SphereGeometry(.12,12,10),r,s*.1,.02,0);
    for(const s of[-1,1]){const st=add(new THREE.CylinderGeometry(.012,.012,.26,4),gr,s*.05,.2,0);st.rotation.z=-s*.4;}const lf=add(new THREE.SphereGeometry(.07,8,6),gr,.06,.34,0);lf.scale.set(1.4,.3,.7);}
  else if(id==='turtle'){const sh=lam(0x5aa86a),sk=lam(0xc89a5a);const b=add(new THREE.SphereGeometry(.17,14,10,0,Math.PI*2,0,Math.PI/2),sh,0,0,0);b.scale.set(1,.7,1.2);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=add(new THREE.CylinderGeometry(.04,.04,.01,6),lam(0x3a7a4a),Math.cos(a)*.08,.1,Math.sin(a)*.1);p.rotation.x=.2;}
    add(new THREE.SphereGeometry(.06,10,8),sk,0,.03,.22);for(const s of[-1,1])add(new THREE.SphereGeometry(.012,6,5),M.dark,s*.03,.06,.27);for(const [x,z] of[[.13,.13],[-.13,.13],[.13,-.13],[-.13,-.13]]){const f=add(new THREE.SphereGeometry(.04,6,5),sk,x,-.01,z);f.scale.set(1.3,.5,1);}}
  else if(id==='lure'){const mt=lam(0xc8d4e0,{emissive:0x202830}),bl=lam(0x3ab0e8,{emissive:0x05304a});const bd=add(new THREE.SphereGeometry(.1,12,10),bl,0,.04,0);bd.scale.set(.8,.8,1.5);
    const sp=add(new THREE.SphereGeometry(.09,10,6),mt,0,.04,.22);sp.scale.set(1,.15,1.4);g.userData.spin=sp;for(const s of[-1,1])add(new THREE.SphereGeometry(.025,6,5),lam(0xffe040),s*.06,.07,.1);add(new THREE.CylinderGeometry(.012,.012,.25,4),M.dark,0,.24,0);}
  else if(id==='moon'){const sh=new THREE.Shape();sh.absarc(0,0,.18,Math.PI*.15,Math.PI*1.85,false);sh.absarc(.08,0,.14,Math.PI*1.75,Math.PI*.25,true);
    const mm=lam(0xf6e8a8,{emissive:0x3a3010});const mn=add(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1}),mm,0,.14,-.03);g.userData.moon=mm;
    add(new THREE.SphereGeometry(.07,10,8),lam(0x3a4a8a),0,-.05,0);add(new THREE.SphereGeometry(.26,12,10),basic(0xfff4c0,{transparent:true,opacity:.12,depthWrite:false}),0,.12,0);}
  else if(id==='calm'){const a=lam(0x8ad8e8),w=lam(0xffffff);const d=add(new THREE.SphereGeometry(.15,16,10),a,0,.02,0);d.scale.set(1,.55,1);
    for(const r of[.2,.27]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.012,6,24),w);t.rotation.x=Math.PI/2;t.position.y=-.01;g.add(t);}add(new THREE.CylinderGeometry(.012,.012,.24,4),w,0,.18,0);add(new THREE.SphereGeometry(.035,8,6),w,0,.31,0);}
  else if(id==='rainbow'){const cols=[0xff5a5a,0xff9a3a,0xffd84a,0x6ad86a,0x4ab0f0,0x6a6ae8,0xb06ae0];
    cols.forEach((c,i)=>{const y=-.12+i*.045,r=Math.sqrt(Math.max(0,.16*.16-(y-.02)*(y-.02)))+.01;add(new THREE.CylinderGeometry(r,r,.045,14),lam(c),0,y,0);});
    add(new THREE.CylinderGeometry(.012,.012,.25,4),M.dark,0,.3,0);add(new THREE.SphereGeometry(.04,8,6),lam(0xffffff,{emissive:0x404040}),0,.44,0);}
  else{add(new THREE.SphereGeometry(.16,12,8,0,Math.PI*2,0,Math.PI/2),M.bob);add(new THREE.SphereGeometry(.16,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M.white);add(new THREE.CylinderGeometry(.02,.02,.3,4),M.dark,0,.25,0);}
  return g;
}
function refreshGear(){
  if(!IS.ready)return;
  const rod=IS.pl.tools.rod;
  if(rod.userData.tier!==S.rod){if(rod.userData.model)rod.remove(rod.userData.model);const m=curveAll(buildRod(S.rod,IS.M));m.position.z=-.15;rod.add(m);rod.userData.model=m;rod.userData.tip=m.userData.tip;rod.userData.tier=S.rod;
    if(S.goldRod)m.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0xf6c445),.75);if(o.material.emissive)o.material.emissive.setHex(0x3a2a00);}});}
  if(IS.bob.userData.id!==S.bobber){for(const c of[...IS.bob.children])IS.bob.remove(c);IS.bob.add(curveAll(buildBobber(S.bobber,IS.M)));IS.bob.userData.id=S.bobber;}
}
function openBobbers(){
  const own=BOBBERS.filter(b=>S.bobbers.includes(b.id));
  openModal(`<h2>찌 바꾸기</h2><p>찌마다 효과가 달라요. 새 찌는 작업대의 “찌” 탭에서 만들어요.</p><div class="recipes">${BOBBERS.map(b=>{const has=!b.need||S.bobbers.includes(b.id),on=S.bobber===b.id;
    return`<div class="rcp"><h3><i class="bobdot" style="background:linear-gradient(${b.c} 50%,${b.c2} 50%)"></i>${b.name}</h3><button class="btn ${on||!has?'':'primary'}" data-b="${b.id}" ${on||!has?'disabled':''}>${on?'사용 중':has?'사용하기':'아직 없음'}</button><p>${b.desc}</p></div>`;}).join('')}</div>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{S.bobber=b.dataset.b;save();refreshGear();renderIslandPanel();sfx('pop');toast(`${BOBBY[S.bobber].name}를 달았어요`);openBobbers();});
}

/* 상점 그림용 작은 모델 */
function makeBagModel(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,1.1,16),lam(0xc98a4a));b.position.y=.55;g.add(b);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.2,16),lam(0xa86c34));top.position.y=1.1;g.add(top);
  const h=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,20,Math.PI),lam(0x7a4a20));h.position.y=1.2;g.add(h);
  const k=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),lam(0xf8d24c));k.position.set(0,.6,.82);g.add(k);return g;}
function makeTankModel(lv){const g=new THREE.Group(),w=1.2+lv*.35;const base=new THREE.Mesh(new THREE.BoxGeometry(w,.12,.8),lam(0x8a6440));g.add(base);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(w-.05,.8,.75),lam(0x9fdcf2,{transparent:true,opacity:.45}));gl.position.y=.46;g.add(gl);
  const sand=new THREE.Mesh(new THREE.BoxGeometry(w-.1,.1,.7),lam(0xe8d4a0));sand.position.y=.11;g.add(sand);
  for(let i=0;i<=lv;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),lam([0xf59a3a,0x55b6e6,0xf2d04a,0xe8705c][i]));f.scale.set(1.5,1,.7);f.position.set(-w/2+.3+i*.32,.4+(i%2)*.18,0);g.add(f);}
  const p=new THREE.Mesh(new THREE.ConeGeometry(.08,.45,6),lam(0x4fae4c));p.position.set(w/2-.2,.35,0);g.add(p);return g;}
function makePotionModel(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),lam(0xec7462,{transparent:true,opacity:.85}));b.position.y=.5;g.add(b);
  const n=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.4,12),lam(0xdff4f8,{transparent:true,opacity:.7}));n.position.y=1.1;g.add(n);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.18,.18,12),lam(0x9a6a42));c.position.y=1.35;g.add(c);return g;}
function makeHealModel(){const g=new THREE.Group(),m=lam(0xffffff),r=lam(0xec7462);const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.9,.5),m);b.position.y=.45;g.add(b);
  const a=new THREE.Mesh(new THREE.BoxGeometry(.5,.14,.06),r);a.position.set(0,.5,.27);g.add(a);const a2=new THREE.Mesh(new THREE.BoxGeometry(.14,.5,.06),r);a2.position.set(0,.5,.27);g.add(a2);
  const h=new THREE.Mesh(new THREE.TorusGeometry(.2,.05,6,12,Math.PI),lam(0x9aa0a4));h.position.y=.9;g.add(h);return g;}
function makeHouseModel(lv,rooms=1){const g=new THREE.Group(),M=IS.M;const w=new THREE.Mesh(new THREE.BoxGeometry(3.4,2.3,3),M.cream);w.position.y=1.15;g.add(w);
  const r=new THREE.Mesh(new THREE.ConeGeometry(2.9,1.7,4),M.roof);r.rotation.y=Math.PI/4;r.position.y=3.15;g.add(r);
  const d=new THREE.Mesh(new THREE.BoxGeometry(.9,1.4,.1),M.door);d.position.set(0,.7,1.52);g.add(d);
  if(lv>=1){const e=new THREE.Mesh(new THREE.BoxGeometry(2,1.8,2.4),M.cream);e.position.set(2.5,.9,-.2);g.add(e);const er=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.1,4),M.roof);er.rotation.y=Math.PI/4;er.position.set(2.5,2.35,-.2);g.add(er);}
  if(lv>=2){const u=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.3,2),M.cream);u.position.set(-.3,4,-.3);g.add(u);const ur=new THREE.Mesh(new THREE.ConeGeometry(1.8,1,4),M.roof);ur.rotation.y=Math.PI/4;ur.position.set(-.3,5.15,-.3);g.add(ur);}
  for(let r=1;r<rooms;r++){const ax=new THREE.Mesh(new THREE.BoxGeometry(2.6,2,2.4),M.cream);ax.position.set(-.4+(r%2?-1:1)*.6,1,-2.4*r-.4);g.add(ax);const ar=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.2,4),M.roof);ar.rotation.y=Math.PI/4;ar.position.set(ax.position.x,2.6,ax.position.z);g.add(ar);}
  return g;}

/* ================= 검 · 방패 ================= */
function buildSword(level,M){
  const tier=Math.floor(level/5),grade=level%5,g=new THREE.Group();
  const bladeC=[0xc8a070,0xdfe4ea,0xfff06a,0xf6e6a0,0xf2788a,0x6a80e8][tier],guardC=[0x8a5a32,0x8a96a0,0x4a5a8a,0xf6c445,0x2a9aa0,0xf6c83a][tier];
  const blade=lam(bladeC,tier===2?{emissive:0x6a5a10}:tier===3?{emissive:0x3a3010}:tier===4?{emissive:0x30080c}:tier===5?{emissive:0x202c70}:{}),guard=lam(guardC,tier===3||tier===5?{emissive:0x3a2a00}:{});
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.04,.045,.3,8),lam(0x5a3a22));grip.rotation.x=Math.PI/2;g.add(grip);
  const pom=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),guard);pom.position.z=-.17;g.add(pom);
  const gd=new THREE.Mesh(new THREE.BoxGeometry(tier>=2?.44:.34,.06,.08),guard);gd.position.z=.17;g.add(gd);
  const len=.9+tier*.08;const bl=new THREE.Mesh(new THREE.BoxGeometry(.1+tier*.01,.025,len),blade);bl.position.z=.2+len/2;g.add(bl);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.072,.2,4),blade);tip.rotation.x=Math.PI/2;tip.rotation.y=Math.PI/4;tip.scale.set(1,1,.35);tip.position.z=.2+len+.1;g.add(tip);
  const fuller=new THREE.Mesh(new THREE.BoxGeometry(.025,.03,len*.7),lam([0x9aa4ac,0x9aa4ac,0x8ab0ff,0x9aa4ac,0xffd0c4,0x3a2a78][tier]));fuller.position.z=.2+len*.42;g.add(fuller);
  if(tier===3){const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.06),lam(0x40c0e0,{emissive:0x104050}));gem.position.set(0,.04,.17);g.add(gem);}
  if(tier===4){// 산호 검: 날 옆으로 산호 가지, 가드 끝에 진주
    const cor=lam(0xffb0a4),pearl=lam(0xfbf4f0,{emissive:0x2a2426});
    for(let i=0;i<6;i++){const sx=i%2?1:-1,l=.13-i*.012,z=.42+i*.13;const t=new THREE.Mesh(new THREE.CylinderGeometry(.009,.018,l,6),cor);t.position.set(sx*(.06+l*.3),0,z+l*.3);t.rotation.set(Math.PI/2,0,-sx*.8);g.add(t);const e=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),cor);e.position.set(sx*(.06+l*.66),0,z+l*.64);g.add(e);}
    for(const [x,z,q] of[[-.23,.17,.05],[.23,.17,.05],[0,-.17,.068]]){const m=new THREE.Mesh(new THREE.SphereGeometry(q,14,10),pearl);m.position.set(x,0,z);g.add(m);}}
  if(tier===5){// 별빛 검: 가드에 큰 별, 날에 작은 별, 초승달 가드
    const night=lam(0x3a2a78,{emissive:0x140a38});gd.visible=false;const mo=new THREE.Mesh(new THREE.TorusGeometry(.2,.032,8,24,Math.PI),guard);mo.rotation.x=Math.PI/2;mo.rotation.z=Math.PI;mo.position.z=.12;mo.rotation.set(Math.PI/2,0,0);g.add(mo);
    for(const s of[-1,1]){const m=new THREE.Mesh(starGeo(.1),guard);m.rotation.x=-s*Math.PI/2;m.position.set(0,s*.035,.24);g.add(m);for(let i=0;i<3;i++){const q=new THREE.Mesh(starGeo(.038-i*.005),guard);q.rotation.x=-s*Math.PI/2;q.position.set(i%2?.02:-.02,s*.018,.55+i*.24);g.add(q);}}
    const e=new THREE.Mesh(new THREE.OctahedronGeometry(.075,0),blade);e.position.z=-.2;g.add(e);grip.material=night;}
  for(let i=0;i<grade;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.05,.013,6,14),lam(0xf6c445,{emissive:0x3a2a00}));m.position.z=-.08+i*.06;g.add(m);}
  return g;
}
// 방패 앞면은 +z를 향해요
function buildShield(level,M){
  const tier=Math.floor(level/5),grade=level%5,g=new THREE.Group();
  const faceC=[0xb07a4a,0xb8c4cc,0xf28a7a,0xf6c445,0x5ac0c0,0x3a2a78][tier],rimC=[0x6a4a2a,0x7a8690,0xf6f2ea,0xfff0b0,0xfbe4dc,0xaab6d0][tier];
  const face=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.06,24),lam(faceC,tier===3?{emissive:0x3a2a00}:{}));face.rotation.x=Math.PI/2;g.add(face);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,6,28),lam(rimC));rim.position.z=.01;g.add(rim);
  const boss=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8,0,Math.PI*2,0,Math.PI/2),lam(rimC));boss.rotation.x=Math.PI/2;boss.position.z=.03;g.add(boss);
  if(tier===0)for(const x of[-.2,0,.2]){const p=new THREE.Mesh(new THREE.BoxGeometry(.015,.78,.01),lam(0x8a5a32));p.position.set(x,0,.035);g.add(p);}
  if(tier===1)for(const r of[0,Math.PI/2]){const b=new THREE.Mesh(new THREE.BoxGeometry(.07,.8,.02),lam(0x4a6ab0));b.rotation.z=r;b.position.z=.035;g.add(b);}
  if(tier===2)for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const d=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),lam(0xf6f2ea));d.position.set(Math.sin(a)*.27,Math.cos(a)*.27,.04);g.add(d);}
  if(tier===3){const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=i%2?.12:.3;st[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}const s=new THREE.Mesh(new THREE.ShapeGeometry(st),lam(0xfff6c0,{emissive:0x4a3a00}));s.position.z=.04;g.add(s);}
  if(tier===4){// 진주 방패: 조개껍데기 부챗살과 커다란 진주
    const rib=lam(0xf6a8a0),pearl=lam(0xfffaf4,{emissive:0x2a2426});boss.visible=false;
    for(let i=0;i<9;i++){const a=(i-4)*.33,l=.24*Math.cos(a)+Math.sqrt(.156-Math.pow(.24*Math.sin(a),2));const b=new THREE.Mesh(new THREE.CylinderGeometry(.052,.012,l,8),rib);b.scale.z=.5;b.position.set(Math.sin(a)*l*.5,-.24+Math.cos(a)*l*.5,.04);b.rotation.z=-a;g.add(b);}
    const p=new THREE.Mesh(new THREE.SphereGeometry(.115,20,14),pearl);p.position.set(0,-.2,.09);g.add(p);}
  if(tier===5){// 별빛 방패: 밤하늘에 초승달과 별
    const star=lam(0xf6c83a,{emissive:0x5a3c00}),glow=lam(0x6a80e8,{emissive:0x202c70});boss.visible=false;
    const ir=new THREE.Mesh(new THREE.TorusGeometry(.35,.014,6,36),glow);ir.position.z=.035;g.add(ir);
    const sh=new THREE.Shape();sh.absarc(0,0,.24,.55,Math.PI*2-.55,false);const ex=Math.cos(.55)*.24,ey=Math.sin(.55)*.24,cx=.1,rr=Math.hypot(ex-cx,ey),aa=Math.atan2(ey,ex-cx);sh.absarc(cx,0,rr,-aa,aa,true);
    const mo=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:1,curveSegments:24}),star);mo.position.set(-.04,0,.035);mo.rotation.z=.35;g.add(mo);
    for(const [x,y,q] of[[.13,.03,.085],[.02,.27,.035],[.22,-.18,.04],[-.2,-.25,.028],[.25,.18,.028]]){const m=new THREE.Mesh(starGeo(q),star);m.position.set(x,y,.05);g.add(m);}}
  for(let i=0;i<grade;i++){const a=i/4*Math.PI-Math.PI/2;const m=new THREE.Mesh(new THREE.SphereGeometry(.03,6,5),lam(0xf6c445,{emissive:0x3a2a00}));m.position.set(Math.cos(a)*.36,-Math.sin(a)*.36*-1-.0,.04);g.add(m);}
  return g;
}

// 메뉴 · C 키: 찌 바꾸기 (만든 찌를 골라 달아요)
(function(){const list=document.getElementById('mMenuList');if(list){const b=document.createElement('button');b.id='mBob';b.textContent='🎣 찌 바꾸기';b.onclick=()=>{if(F.mode==='idle'&&!B)openBobbers();};list.insertBefore(b,list.children[2]||null);}
  addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&view==='island'&&$('#modal').hidden&&F.mode==='idle'&&!B&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))openBobbers();});})();
