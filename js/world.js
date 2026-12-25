'use strict';
/* ================= 섬 정의 ================= */
const BUGS=[
  {id:'whiteb',name:'배추흰나비',price:15,col:0xf8f8f0,col2:0x666666,zone:'meadow',w:6,size:.3,seasons:['sp','su','au'],time:'day',desc:'풀밭 어디에나 팔랑팔랑.'},
  {id:'butterfly',name:'호랑나비',price:30,col:0xf6c445,col2:0x2a2a2a,zone:'meadow',w:5,size:.38,seasons:['sp','su'],time:'day',desc:'노란 날개에 검은 줄무늬.'},
  {id:'dragonfly',name:'고추잠자리',price:45,col:0xe0482f,col2:0xcde8f5,zone:'water',w:5,size:.42,kind:'dragon',seasons:['su','au'],time:'day',desc:'강가와 연못 위를 맴돈다.'},
  {id:'beetle',name:'장수풍뎅이',price:120,col:0x5a3418,col2:0x2a160a,zone:'forest',w:2,size:.32,kind:'beetle',seasons:['su'],desc:'숲속 나무 사이를 묵직하게 난다.'},
  {id:'firefly',name:'반딧불이',price:80,col:0xd8ff6a,col2:0x2a2a1a,zone:'water',w:5,size:.22,kind:'beetle',glow:true,seasons:['su'],time:'night',desc:'여름밤 물가에서 반짝반짝.'},
  {id:'moth',name:'겨울자나방',price:60,col:0xd8d0c0,col2:0x7a6a5a,zone:'forest',w:4,size:.3,seasons:['wi'],desc:'추운 겨울에만 나타나는 나방.'},
  {id:'morpho',name:'푸른 모르포나비',price:350,col:0x3f8cff,col2:0x0a1a40,zone:'any',w:.6,size:.5,seasons:['su'],time:'day',desc:'보기만 해도 행운이라는 푸른 나비.'},
  {id:'birdwing',name:'비단날개나비',price:500,col:0x2fd07a,col2:0x101010,zone:'any',w:3,size:.55,islands:['tropical'],desc:'야자 섬에만 사는 초록 비단 날개.'},
  {id:'firebeetle',name:'불꽃풍뎅이',price:400,col:0xff5a2a,col2:0x3a1008,zone:'any',w:3,size:.34,kind:'beetle',glow:true,islands:['volcano'],desc:'화산 열기를 먹고 사는 풍뎅이.'},
  {id:'ladybug',name:'무당벌레',price:20,col:0xe8302a,col2:0x1a1a1a,zone:'meadow',w:5,size:.24,kind:'ladybug',seasons:['sp','su'],time:'day',desc:'빨간 등에 까만 점이 일곱 개.'},
  {id:'bee',name:'꿀벌',price:35,col:0xf6c445,col2:0x2a2a2a,zone:'meadow',w:5,size:.26,kind:'bee',seasons:['sp','su'],time:'day',desc:'꽃밭 사이를 윙윙 바쁘게 날아다닌다.'},
  {id:'peacock',name:'공작나비',price:70,col:0xc8303a,col2:0x3a2a6a,zone:'meadow',w:3,size:.4,seasons:['sp'],time:'day',desc:'날개에 공작 깃털 같은 눈무늬가 있다.'},
  {id:'monarch',name:'제왕나비',price:90,col:0xf08a2a,col2:0x1a1a1a,zone:'meadow',w:2,size:.46,seasons:['su','au'],time:'day',desc:'주황 날개의 먼 길 여행자.'},
  {id:'grasshopper',name:'방아깨비',price:25,col:0x7ac74a,col2:0x4a8a2a,zone:'meadow',w:5,size:.34,kind:'hopper',seasons:['su','au'],time:'day',desc:'풀밭에서 폴짝폴짝 뛰어다닌다.'},
  {id:'cricket',name:'귀뚜라미',price:45,col:0x5a3a20,col2:0x2a1a10,zone:'meadow',w:4,size:.26,kind:'hopper',seasons:['au'],time:'night',desc:'가을밤 귀뚤귀뚤 노래한다.'},
  {id:'cicada',name:'참매미',price:40,col:0x5a6a4a,col2:0x2a3020,zone:'forest',w:5,size:.34,kind:'cicada',seasons:['su'],time:'day',desc:'여름 나무에서 맴맴 운다.'},
  {id:'stag',name:'사슴벌레',price:150,col:0x3a2010,col2:0x1a0a05,zone:'forest',w:2,size:.36,kind:'stag',seasons:['su'],desc:'커다란 집게턱이 멋진 숲의 기사.'},
  {id:'damselfly',name:'실잠자리',price:55,col:0x3fa0e8,col2:0xcde8f5,zone:'water',w:4,size:.32,kind:'dragon',seasons:['sp','su'],time:'day',desc:'가느다란 몸이 파랗게 빛난다.'},
  {id:'hercules',name:'헤라클레스 장수풍뎅이',price:800,col:0xc8b060,col2:0x101010,zone:'forest',w:1.2,size:.55,kind:'stag',islands:['tropical'],desc:'세상에서 가장 큰 풍뎅이. 야자 섬 숲에 산다.'},
  {id:'orchidmantis',name:'난초사마귀',price:450,col:0xf6c8e0,col2:0xe890b8,zone:'any',w:2,size:.36,kind:'hopper',islands:['tropical'],desc:'꽃잎처럼 생긴 분홍 사마귀.'},
  {id:'tarantula',name:'타란튤라',price:1200,col:0x2a1a14,col2:0xe0702a,zone:'none',w:0,size:.5,kind:'spider',ground:true,islands:['volcano'],desc:'불꽃 섬 바위틈에 사는 털복숭이 거미. 가까이 가면 물어요!'},
  {id:'embercricket',name:'숯불 귀뚜라미',price:300,col:0xff5a2a,col2:0x2a0a05,zone:'any',w:3,size:.3,kind:'hopper',glow:true,islands:['volcano'],desc:'몸이 숯불처럼 은은하게 빛난다.'}
];
const BUGBY=Object.fromEntries(BUGS.map(b=>[b.id,b]));
const RIVER=[[-4,-22],[-14,-19],[-24,-22],[-33,-17],[-44,-14],[-60,-11],[-82,-9]];
// 마을 한가운데를 동서로 가로지르는 긴 강. 가운데(x=0)에 다리가 있어요.
const RIVER2=[[-80,11],[-62,13],[-48,12],[-36,13],[-26,15.5],[-16,13.5],[-6,15],[0,15],[6,15],[14,17.5],[24,16],[36,18],[50,19],[64,18],[82,20]];
const ISLANDS={
  home:{id:'home',name:'우리 섬',seed:20261121,R:66,R0:52,wob:0,river:[RIVER,RIVER2],bridge:{x:0,z:15,half:4.6,w:1.7},mt:{x:30,z:-34,r:20,h:12},pond:{x:-4,z:-22,r:4.6},home:true,
    trees:100,mix:{hard:.5,cedar:.22,blossom:.28},palms:22,rocks:36,ore:.35,fruitTypes:FRUITS,animals:['rabbit','squirrel','fox','sheep','boar'],animalN:9,
    zone:(x,z,boat)=>boat?(islandR(x,z)>CUR.R+14?'deep':'sea'):freshAt(x,z)?'river':(Math.abs(x)<12&&z>CUR.pier0-6)?'dock':'sea'},
  tropical:{id:'tropical',name:'야자 섬',seed:777,R:25,wob:2,river:[],pond:{x:7,z:-5,r:4.2},fixedSeason:'su',palette:{sand:0xfaf0cc,grass:[0x5fc45a,0x54b84e]},
    trees:12,mix:{hard:1,cedar:0,blossom:0},palms:34,rocks:6,ore:.2,fruitTypes:['orange','peach'],animals:['turtle','rabbit'],animalN:4,zone:(x,z,boat)=>boat?'deep':'tropical'},
  ice:{id:'ice',name:'눈꽃 섬',seed:9191,R:26,wob:3,river:[],pond:{x:-6,z:-5,r:4},fixedSeason:'wi',palette:{sand:0xe6edf2,grass:[0xf4f8fa,0xe4ecf2],path:0xd0d8e0,bank:0xb8c4cc,rock:0x8a96a0},
    trees:18,mix:{hard:0,cedar:1,blossom:0},palms:0,rocks:16,ore:.45,fruitTypes:[],animals:['fox','rabbit'],animalN:4,zone:(x,z,boat)=>boat?'deep':'ice'},
  bloom:{id:'bloom',name:'꽃잎 섬',seed:5151,R:27,wob:1,river:[],pond:{x:5,z:-6,r:6.5},fixedSeason:'sp',palette:{sand:0xf6e8d8,grass:[0x9ad878,0x8ccc6c]},
    trees:30,mix:{hard:.25,cedar:0,blossom:.75},palms:0,rocks:6,ore:.15,fruitTypes:['peach','cherry','apple'],animals:['rabbit','sheep','squirrel'],animalN:5,zone:(x,z,boat)=>boat?'deep':'bloom'},
  volcano:{id:'volcano',name:'불꽃 섬',seed:4242,R:28,wob:4,river:[],pond:{x:-10,z:6,r:3.4},fixedSeason:'au',cone:{x:4,z:-6,r:16,h:5.5},
    palette:{sand:0x6a5e5a,grass:[0x7f8a52,0x737e48],rock:0x5a4848,path:0x8a7a6a,bank:0x5a4a44},
    trees:12,mix:{hard:0,cedar:1,blossom:0},palms:0,rocks:34,ore:.7,fruitTypes:[],animals:['lizard'],animalN:4,zone:(x,z,boat)=>boat?'deep':'volcano'}
};
let CUR=ISLANDS.home;
const BENCH_POS={x:4,z:-3},HOUSE_POS={x:-7,z:-5},SPAWN={x:0,z:6},PEN_POS={x:-12,z:6.5,w:6,d:5};
const RES_HOUSES={minji:{x:14,z:-13,roof:0x6aa8e0},haru:{x:17,z:9,roof:0x9a7ad8},doyun:{x:-22,z:-5,roof:0x5fb87a},seoyeon:{x:24,z:-3,roof:0xf29ac0},jiho:{x:-24,z:6,roof:0xe8a040},yuna:{x:9,z:23,roof:0x4ab0c8},taemin:{x:6,z:-24,roof:0xb0604a}};
const CURVE=.0011,LAND=1,CURVE_U={value:CURVE};
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function segD(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az;const t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-ax-dx*t,pz-az-dz*t);}
function riverD(x,z){let d=1e9;for(const R of CUR.river)for(let i=0;i<R.length-1;i++)d=Math.min(d,segD(x,z,...R[i],...R[i+1]));return d;}
const pondD=(x,z)=>CUR.pond?Math.hypot(x-CUR.pond.x,z-CUR.pond.z):1e9;
function islandR(x,z){const a=Math.atan2(z,x),w=CUR.wob;return Math.hypot(x,z*1.12)+Math.sin(a*5+w)*2.4+Math.sin(a*3+1+w)*1.8;}
function coneH(x,z){const c=CUR.cone;if(!c)return 0;const d=Math.hypot(x-c.x,z-c.z);if(d>c.r)return 0;let h=c.h*sstep(c.r,c.r*.2,d);if(d<c.r*.16)h-=1.2*sstep(c.r*.16,0,d);return h;}
// 우리 섬의 산: 꼭대기는 평평하고, 비탈은 어디든 걸어서 오를 수 있는 기울기예요
let HG0=false;// 넓히기 전 섬 모양으로 계산 (예전 나무 자리를 그대로 지키려고 써요)
function mtH(x,z){const m=CUR.mt;if(!m||HG0)return 0;const dx=x-m.x,dz=z-m.z;if(Math.abs(dx)>m.r*1.15||Math.abs(dz)>m.r*1.15)return 0;
  const a=Math.atan2(dz,dx),d=Math.hypot(dx,dz),t=d/(m.r*(1+.06*Math.sin(a*3+1)+.04*Math.sin(a*5+2)));if(t>=1)return 0;
  return m.h*sstep(1,.2,t)+.45*Math.sin(a*7+d*.5)*sstep(.24,.5,t)*(1-sstep(.65,1,t));}
function hgt(x,z){
  const R=HG0?CUR.R0||CUR.R:CUR.R,r=islandR(x,z);
  let h=r<R?LAND:r<R+10?lerp(LAND,-.4,sstep(R,R+10,r)):lerp(-.4,-2.6,sstep(R+10,R+19,r));
  if(CUR.cone)h+=coneH(x,z);if(CUR.mt)h+=mtH(x,z);
  const rd=Math.min(CUR.river.length?riverD(x,z)-2:1e9,pondD(x,z)-(CUR.pond?CUR.pond.r:0));
  if(rd<1.3&&r<R+14)h=Math.min(h,lerp(-1.15,h,sstep(-.1,1.3,rd)));
  return h+terraD(x,z)+tileOff(x,z);
}
const onPier=(x,z)=>Math.abs(x)<1.6&&z>CUR.pier0&&z<CUR.pier1||typeof onHotelDock==='function'&&onHotelDock(x,z);
const onBridge=(x,z)=>!!bridgeAt(x,z);
const bridgeY=(x,z)=>bridgeYAt(x,z);
// 파도 높이: 셰이더와 같은 식이라 배가 물결을 따라 출렁여요
function waveH(x,z,t){return Math.sin(x*.35+t*1.3)*.5+Math.sin(z*.42-t*1.1)*.35+Math.sin((x+z)*.8+t*2.2)*.15;}
function waveAmp(x,z){const h=hgt(x,z);return islandR(x,z)<CUR.R?.02:.04+.24*sstep(-.3,-2.4,h);}
const onBoat=(x,z)=>{if(!IS.boatOn)return false;const dx=x-IS.boatPos.x,dz=z-IS.boatPos.z,a=-(IS.boatYaw||0);return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<1.05&&Math.abs(-dx*Math.sin(a)+dz*Math.cos(a))<2.6;};
// 동물 우리 울타리: 사람도 동물도 지나갈 수 없어요. 문이 열려 있을 때만 앞쪽 가운데로 드나들어요.
function fenceHit(x,z){if(typeof userFenceHit==='function'&&userFenceHit(x,z))return true;if(!CUR||!CUR.home||!S.penBuilt||true)return false;const P=PEN_POS,lx=x-P.x,lz=z-P.z,hw=P.w/2,hd=P.d/2,r=.32;
  if(Math.abs(lx)>hw+1||Math.abs(lz)>hd+1)return false;
  const segs=[[-hw,-hd,hw,-hd],[-hw,-hd,-hw,hd],[hw,-hd,hw,hd],[-hw,hd,-.9,hd],[.9,hd,hw,hd]];if(!IS.gateOpen)segs.push([-.9,hd,.9,hd]);
  return segs.some(s=>segD(lx,lz,...s)<r);}
const walkable=(x,z)=>onPier(x,z)||onBridge(x,z)||onBoat(x,z)||hgt(x,z)>-.18&&!fenceHit(x,z)&&!bridgeSide(x,z);
const isWater=(x,z)=>!onPier(x,z)&&!onBridge(x,z)&&!onBoat(x,z)&&hgt(x,z)<-.22;
const zoneAt=(x,z,boat)=>CUR.zone(x,z,boat);
// 민물(강 · 연못 · 섬 안쪽 물)인지: 바다와 확실히 나눠서 물고기를 골라요
function freshAt(x,z){if(CUR.pond&&pondD(x,z)<CUR.pond.r+.8)return true;if(CUR.river.length&&riverD(x,z)<3.4&&islandR(x,z)<CUR.R-.8)return true;
  return !!CUR.home&&islandR(x,z)<CUR.R-3&&!(Math.abs(x)<12&&z>CUR.pier0-6);}
const isFreshF=f=>f.fresh!=null?f.fresh:(f.loc==='river'||f.loc==='bloom');
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ================= 둥근 지평선 셰이더 ================= */
function curveMat(m){if(m.userData.curved)return m;m.userData.curved=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uCurve=CURVE_U;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uCurve;').replace('#include <project_vertex>',
`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
mvPosition.y -= mvPosition.z * mvPosition.z * uCurve;
gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',GRADE_GLSL+'\n#include <fog_fragment>');};
  m.needsUpdate=true;return m;}
// 자연스러운 색: 채도를 살짝 빼고, 따뜻하게, 그림자는 조금 들어 올려요 (안개 전에 적용해서 하늘색과 이어져요)
const GRADE_GLSL=`{float lg_=dot(gl_FragColor.rgb,vec3(.299,.587,.114));gl_FragColor.rgb=mix(vec3(lg_),gl_FragColor.rgb,.8)*vec3(1.025,1.0,.955);gl_FragColor.rgb=gl_FragColor.rgb*.95+.025;}`;
// 하늘 돔: 위는 깊은 하늘색, 수평선은 따뜻한 안개색
function makeSkyDome(){const m=new THREE.ShaderMaterial({uniforms:{uTop:{value:new THREE.Color(0x8fb6cc)},uHor:{value:new THREE.Color(0xe6e1cf)}},depthWrite:false,fog:false,side:THREE.BackSide,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 uTop;uniform vec3 uHor;varying vec3 vP;void main(){float h=normalize(vP).y;gl_FragColor=vec4(mix(uHor,uTop,smoothstep(-.05,.5,h)),1.0);}'});
  const d=new THREE.Mesh(new THREE.SphereGeometry(360,24,12),m);d.renderOrder=-10;d.frustumCulled=false;return d;}
function curveAll(o){o.traverse(n=>{if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(curveMat);});return o;}
// 물고기 그림자: 머리(+y)가 둥글고 꼬리(-y)가 갈라진 모양이라 어느 쪽을 향하는지 보여요
function fishShadowGeo(){const sh=new THREE.Shape();sh.moveTo(0,.5);
  sh.bezierCurveTo(.3,.48,.34,.1,.2,-.22);sh.lineTo(.07,-.32);sh.lineTo(.24,-.5);sh.lineTo(0,-.42);sh.lineTo(-.24,-.5);sh.lineTo(-.07,-.32);sh.lineTo(-.2,-.22);sh.bezierCurveTo(-.34,.1,-.3,.48,0,.5);
  const g=new THREE.ShapeGeometry(sh,10);g.scale(1.6,1,1);return g;}
const lam=(c,o={})=>curveMat(new THREE.MeshLambertMaterial(Object.assign({color:c},o)));
const basic=(c,o={})=>curveMat(new THREE.MeshBasicMaterial(Object.assign({color:c},o)));

/* ================= 섬 상태 ================= */
const IS={ready:false,mode:'out',keys:new Set(),joy:{x:0,y:0},yaw:0,dist:14,cur:null,tcur:null,objs:[],t:0,walk:0,hold:false,shakeT:0,labels:[],P3:[],rings:[],bugs:[],animals:[],npcs:[],anim:null};
const F={mode:'idle',t:0};
function glowMat(c,glow){const m=lam(c);m.userData.glow=glow;(IS.glowMats=IS.glowMats||[]).push(m);return m;}
function initIsland(){
  if(IS.ready||!window.THREE)return;
  const cv3=$('#cv3');
  const Q=gfxLevel(),dpr=window.devicePixelRatio||1;IS.gfx=Q;
  const R=new THREE.WebGLRenderer({canvas:cv3,antialias:Q!=='low',powerPreference:Q==='low'?'low-power':'default'});
  R.setPixelRatio(Q==='high'?Math.min(2,dpr):Q==='mid'?Math.min(1.5,dpr):1);
  R.shadowMap.enabled=Q!=='low';R.shadowMap.type=Q==='high'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0xb9d6e0);sc.fog=new THREE.Fog(0xe6e1cf,70,250);
  const cam=new THREE.PerspectiveCamera(42,16/9,.1,400);
  const hemi=new THREE.HemisphereLight(0xe8f0f4,0xa8b890,.6);sc.add(hemi);
  const amb=new THREE.AmbientLight(0xfff1dc,.16);sc.add(amb);
  const sun=new THREE.DirectionalLight(0xffe9cc,.74);sun.castShadow=Q!=='low';const sm=Q==='high'?2048:1024;sun.shadow.mapSize.set(sm,sm);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:120});sun.shadow.bias=-.0006;sc.add(sun);sc.add(sun.target);
  Object.assign(IS,{R,sc,cam,sun,hemi,amb,cv3});
  IS.M={trunk:lam(0x8a5a36),leaf:[lam(0x5cbd52),lam(0x6fca5c),lam(0x4fae4c)],blossom:lam(0xffb8d2),cedar:lam(0x3f9a5c),palmT:lam(0xd2ad74),palmL:lam(0x58b85a),
    fruit:Object.fromEntries([...FRUITS,'coconut'].map(k=>[k,lam(ITEMS[k].col)])),
    rock:lam(0xa4aaae),rock2:lam(0x92989d),ore:lam(0xf0963c,{emissive:0x3a1a00}),branch:lam(0xb07a44),stone:lam(0xb4b9bd),grass:lam(0x7cc65a),shell:lam(0xf6c3b2),
    herbS:lam(0x4fae4c),herb:lam(0xe08ae8),wood:lam(0xc89466),wood2:lam(0x9a6a42),white:lam(0xfff8ea),cream:lam(0xfff1d6),roof:lam(0xe8705c),door:lam(0x9a6a42),
    skin:lam(0xffd9bd),dark:lam(0x2a2220),cheek:lam(0xffa8a0),iron:lam(0xc9d1d6),stoneHead:lam(0x9aa0a4),gold:lam(0xf6c445),bob:lam(0xff5a48),
    hull:lam(0xe06a4c),netm:lam(0xffffff,{transparent:true,opacity:.45,side:THREE.DoubleSide}),lava:basic(0xff6a2a),rope:lam(0xd8c08a),bag:lam(0xc8a060),plane:lam(0xf4f0e6),planeT:lam(0x55b6e6)};
  IS.sky=makeSkyDome();sc.add(IS.sky);IS.stars=makeStars();sc.add(IS.stars);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.75,.95,32),basic(0xf8d24c,{transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.visible=false;ring.renderOrder=3;sc.add(ring);IS.ring=ring;
  IS.pl=makePlayer(IS.M,{});sc.add(IS.pl.g);applyOutfit(IS.pl);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(17*3),3));
  IS.line=new THREE.Line(lg,curveMat(new THREE.LineBasicMaterial({color:0x5a4632})));IS.line.frustumCulled=false;IS.line.visible=false;sc.add(IS.line);
  const bob=new THREE.Group();bob.visible=false;sc.add(bob);IS.bob=bob;
  const shadow=new THREE.Mesh(fishShadowGeo(),basic(0x123a4a,{transparent:true,opacity:.42,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.renderOrder=3;shadow.material.polygonOffset=true;shadow.material.polygonOffsetFactor=-4;shadow.visible=false;sc.add(shadow);IS.shadow=shadow;
  const lgeo=new THREE.BufferGeometry();lgeo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3));
  IS.leash=new THREE.Line(lgeo,curveMat(new THREE.LineBasicMaterial({color:0xb08a4a})));IS.leash.frustumCulled=false;IS.leash.visible=false;sc.add(IS.leash);
  IS.pGeo=new THREE.SphereGeometry(.08,6,4);IS.pMatW=basic(0xffffff);IS.pMatR=basic(0xff8a80);IS.pMatH=basic(0xff6a8a);IS.ringGeo=new THREE.RingGeometry(.3,.38,24);
  new ResizeObserver(sizeIsland).observe(cv3);
  bindIslandInput();
  IS.ready=true;
  buildWorld(S.island||'home');
  IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);IS.pl.g.rotation.y=Math.PI;
}
function addLabel(text,x,y,z){const el=document.createElement('div');el.className='lbl';el.textContent=text;$('#labels').appendChild(el);const L={el,x,y,z};IS.labels.push(L);return L;}
function wadd(o){IS.world.add(o);return o;}
function shadowAll(o,recv){o.traverse(n=>{if(n.isMesh){n.castShadow=true;if(recv)n.receiveShadow=true;}});return o;}

/* ================= 섬 만들기 ================= */
function clearWorld(){
  if(IS.world){IS.sc.remove(IS.world);IS.world.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  for(const L of IS.labels)L.el.remove();IS.labels=[];
  for(const b of IS.bugs)IS.sc.remove(b.mesh);for(const a of IS.animals)IS.sc.remove(a.g);for(const n of IS.npcs)IS.sc.remove(n.m.g);
  IS.objs=[];IS.bugs=[];IS.animals=[];IS.npcs=[];IS.lampLights=[];
}
function buildWorld(id){
  if(typeof removeBalloon==='function')removeBalloon();clearWorld();CUR=ISLANDS[id];S.island=id;applyLayout();IS.bridges=[];
  IS.world=new THREE.Group();IS.sc.add(IS.world);
  const M=IS.M,rnd=mulberry(CUR.seed);
  let cz=0;for(let z=0;z<120;z+=.25){if(hgt(0,z)<-.1&&islandR(0,z)>CUR.R-3){cz=z;break;}}
  CUR.pier0=cz-4.5;CUR.pier1=cz+32;// 부두를 길게 (호텔 부두가 중간에 붙어요)
  // 지형
  const SZ=Math.max(140,CUR.R*2+60),geo=new THREE.PlaneGeometry(SZ,SZ,Math.round(SZ*1.2),Math.round(SZ*1.2));geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,n=pos.count;IS.terType=new Uint8Array(n);IS.terAlt=new Uint8Array(n);
  for(let i=0;i<n;i++){const x=pos.getX(i),z=pos.getZ(i),h=hgt(x,z);pos.setY(i,h);
    const t=terTypeAt(x,z,h);
    IS.terType[i]=t;IS.terAlt[i]=Math.sin(x*.32+Math.sin(z*.21)*1.6)*Math.sin(z*.3+Math.sin(x*.17))>.15?0:1;}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));geo.computeVertexNormals();
  IS.ter=wadd(new THREE.Mesh(geo,lam(0xffffff,{vertexColors:true})));IS.ter.receiveShadow=true;
  // 물
  const wg=new THREE.PlaneGeometry(320,320,150,150);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position,wc=[],wa=[],wh=[];
  const shc=new THREE.Color(CUR.cone?0x4aa8a8:0x5fbcb4),dp=new THREE.Color(0x2f7894),fo=new THREE.Color(0xd8efe6);
  for(let i=0;i<wp.count;i++){const h=hgt(wp.getX(i),wp.getZ(i));wa.push(waveAmp(wp.getX(i),wp.getZ(i)));wh.push(islandR(wp.getX(i),wp.getZ(i))<CUR.R-1?-5:h);const c=shc.clone().lerp(dp,sstep(-.5,-2.4,h));if(h>-.4&&h<-.1)c.lerp(fo,.35);wc.push(c.r,c.g,c.b);}
  wg.setAttribute('color',new THREE.Float32BufferAttribute(wc,3));wg.setAttribute('aAmp',new THREE.Float32BufferAttribute(wa,1));wg.setAttribute('aH',new THREE.Float32BufferAttribute(wh,1));
  IS.water=wadd(new THREE.Mesh(wg,waveMat(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.9,shininess:90,specular:0x8fc8d0}))));IS.water.renderOrder=1;
  // 먼바다: 섬 바다 밖으로도 끝없이 이어지는 깊은 바다 (배를 따라다녀요)
  IS.ocean=wadd(new THREE.Mesh(new THREE.PlaneGeometry(1400,1400,80,80).rotateX(-Math.PI/2),lam(0x2f7894)));IS.ocean.position.y=-.14;
  if(CUR.cone){const lava=wadd(new THREE.Mesh(new THREE.CircleGeometry(CUR.cone.r*.14,20),M.lava));lava.rotation.x=-Math.PI/2;lava.position.set(CUR.cone.x,LAND+CUR.cone.h-1.05,CUR.cone.z);
    const smoke=wadd(new THREE.Group());for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(1+i*.3,10,8),lam(0xbfb8b0,{transparent:true,opacity:.5}));s.position.set(Math.sin(i)*.6,i*1.4,Math.cos(i)*.6);smoke.add(s);}
    smoke.position.set(CUR.cone.x,LAND+CUR.cone.h+1,CUR.cone.z);IS.smoke=smoke;}else IS.smoke=null;
  // 꽃
  const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,6,4),lam(0xffffff),CUR.home?1000:420);const fc=[0xffb8d2,0xffa8c8,0xf7c4d8,0xff9ec0,0xfcd0e0];// 땅에 떨어진 꽃잎은 모두 분홍빛
  const dm=new THREE.Object3D();let fi=0;const R0=CUR.R0||CUR.R;HG0=!!CUR.R0;
  const FN=CUR.home?1000:420;for(let k=0;k<8000&&fi<FN;k++){const x=(rnd()-.5)*R0*2.2,z=(rnd()-.5)*R0*2.2;if(hgt(x,z)<LAND-.01||hgt(x,z)>LAND+.05||islandR(x,z)>R0-1||Math.hypot(x,z)<6||Math.abs(x)<1.6&&z>5)continue;
    {const hide=CUR.mt&&(roadD(x,z)<.2||mtH1(x,z)>.02);dm.position.set(x,LAND+.05,z);dm.scale.set(hide?0:1,hide?0:.6,hide?0:1);}dm.updateMatrix();fl.setMatrixAt(fi,dm.matrix);fl.setColorAt(fi,new THREE.Color(fc[Math.floor(rnd()*fc.length)]));fi++;}
  HG0=false;fl.count=fi;IS.flowers=wadd(fl);
  // 부두
  const pier=wadd(new THREE.Group());
  for(let z=CUR.pier0;z<=CUR.pier1;z+=.95){const pl=new THREE.Mesh(new THREE.BoxGeometry(3.2,.2,.88),Math.round(z)%2?M.wood:M.wood2);pl.position.set(0,.9,z);pl.castShadow=pl.receiveShadow=true;pier.add(pl);}
  for(let z=CUR.pier0+2;z<=CUR.pier1;z+=4)for(const x of[-1.5,1.5]){const po=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,3.4,8),M.wood2);po.position.set(x,-.5,z);pier.add(po);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.12,8),M.white);cap.position.set(x,1.2,z);pier.add(cap);}
  buildBridges(M);
  // 탈것
  IS.boatPos={x:2.9,z:CUR.pier1-3.6};IS.boatYaw=0;IS.sailing=false;IS.planePos={x:-3.9,z:CUR.pier1-4.5};
  const arrived=IS.arrivedBy;
  // 다른 섬에서도 배 · 비행기는 늘 부두에 있어요 (다시 불러와도 돌아갈 수 있게)
  IS.boatOn=CUR.home?S.boat:(S.boat||arrived==='boat');IS.planeOn=true;
  IS.boat=wadd(makeBoat(M));IS.boat.position.set(IS.boatPos.x,0,IS.boatPos.z);IS.boat.visible=IS.boatOn;
  IS.plane=wadd(makePlane(M));IS.plane.position.set(IS.planePos.x,0,IS.planePos.z);IS.plane.visible=IS.planeOn;
  if(IS.boatOn){IS.objs.push({kind:'vehicle',v:'boat',x:IS.boatPos.x,z:IS.boatPos.z-2.2,y:.9,alive:true});IS.boatLabel=addLabel(CUR.home?'배 · 먼바다 낚시 · 섬 여행':'배 · 섬 여행',IS.boatPos.x,2.6,IS.boatPos.z);}
  if(IS.planeOn){IS.objs.push({kind:'vehicle',v:'plane',x:-1.2,z:IS.planePos.z,y:1,alive:true});addLabel('수상 비행기 · 섬 여행',IS.planePos.x,3,IS.planePos.z);}
  if(CUR.home)buildHomeVillage(M,rnd);
  // 자원
  let PR=R0;const place=(test,minD=2.4,tries=500)=>{for(let k=0;k<tries;k++){const x=(rnd()-.5)*PR*2.75,z=(rnd()-.5)*PR*2.75;if(!HG0&&CUR.mt&&(roadD(x,z)<1||keepClear(x,z)))continue;const h=hgt(x,z);if(!test(x,z,h))continue;
    if(CUR.home&&Math.hypot(x,z)<6.5||Math.abs(x)<2.6&&z>3)continue;if(IS.objs.some(o=>Math.hypot(o.x-x,o.z-z)<(o.col?o.col+minD:minD)))continue;return{x,z,h};}return null;};
  const land=(x,z,h)=>h>=LAND-.01&&h<LAND+.4&&islandR(x,z)<PR-1.5&&(!CUR.river.length||riverD(x,z)>4.5)&&pondD(x,z)>(CUR.pond?CUR.pond.r+3:0);
  const beach=(x,z,h)=>h>.1&&h<LAND-.05&&islandR(x,z)<CUR.R+7;
  HG0=!!CUR.R0;for(let i=0;i<CUR.trees;i++){const p=place(land,3.4);if(!p)continue;const r=rnd(),mx=CUR.mix;const kind=r<mx.hard?'hard':r<mx.hard+mx.cedar?'cedar':'blossom';
    const fruit=kind==='hard'&&CUR.fruitTypes.length&&rnd()<.6?CUR.fruitTypes[Math.floor(rnd()*CUR.fruitTypes.length)]:null;
    addTree(kind,p,rnd,fruit);}
  HG0=false;PR=CUR.R;if(CUR.mt)mtTrees();
  for(let i=0;i<CUR.palms;i++){const p=place((x,z,h)=>h>.35&&h<LAND+.02&&islandR(x,z)<CUR.R+6,3.2);if(!p)continue;addTree('palm',p,rnd,'coconut');}
  const rockOk=(x,z,h)=>(land(x,z,h)||CUR.cone&&h>LAND+.3&&coneH(x,z)<CUR.cone.h*.8&&islandR(x,z)<CUR.R-1);
  for(let i=0;i<CUR.rocks;i++){const p=place(rockOk,3);if(!p)continue;const ore=rnd()<CUR.ore;const g=wadd(makeRock(rnd,M,ore));g.position.set(p.x,p.h,p.z);
    IS.objs.push({kind:'rock',ore,mesh:g,x:p.x,z:p.z,y:p.h,alive:true,col:1,hits:0,shake:0,grow:1,respawn:0});}
  const addPick=(mat,n,test)=>{for(let i=0;i<n;i++){const p=place(test,1.8);if(!p)continue;const g=wadd(makePickup(mat,rnd,M));g.position.set(p.x,p.h,p.z);g.rotation.y=rnd()*6;
    IS.objs.push({kind:'pick',mat,mesh:g,x:p.x,z:p.z,y:p.h,alive:true,respawn:0,bend:'pick'});}};
  const sc=CUR.home?1.8:.6;
  addPick('branch',Math.round(24*sc),land);addPick('stone',Math.round(20*sc*(CUR.cone?2:1)),rockOk);addPick('fiber',Math.round(26*sc),land);addPick('herb',Math.round(14*sc),land);addPick('shell',Math.round(18*sc*(CUR.id==='tropical'?2:1)),beach);
  for(let i=0;i<(CUR.home?18:11);i++)spawnBug(rnd);
  spawnAnimals(rnd);buildSnowmen();for(const s of IS.swarms||[])IS.sc.remove(s.g);IS.swarms=[];for(const s of IS.spiders||[])IS.sc.remove(s.mesh);spawnSpiders();
  TIME.lastSeason=null;applySeason();refreshIslandWorld();
}
// 넓어진 섬: 길 · 바위산 위의 나무는 치우고, 새 땅과 산비탈에는 나무와 바위를 더 심어요
function mtH1(x,z){const g=HG0;HG0=false;const h=mtH(x,z);HG0=g;return h;}
function mtTrees(){
  for(let i=IS.objs.length-1;i>=0;i--){const o=IS.objs[i];if(o.kind!=='tree')continue;
    if(roadD(o.x,o.z)<1.1||mtH(o.x,o.z)>6||keepClear(o.x,o.z)){IS.world.remove(o.mesh);IS.objs.splice(i,1);continue;}o.y=hgt(o.x,o.z);o.mesh.position.y=o.y;}
  const r=mulberry(CUR.seed+77),free=(x,z,d)=>roadD(x,z)>1.4&&!keepClear(x,z)&&Math.abs(x)>3&&riverD(x,z)>4.5&&pondD(x,z)>CUR.pond.r+3&&!IS.objs.some(o=>Math.hypot(o.x-x,o.z-z)<(o.col?o.col+d:d));
  let n=0;for(let k=0;k<4000&&n<62;k++){const x=(r()-.5)*CUR.R*2.1,z=(r()-.5)*CUR.R*2.1,ir=islandR(x,z),m=mtH(x,z),h=hgt(x,z);if(h<LAND-.01||ir>CUR.R-2||m>6||!(ir>CUR.R0-3||m>.4)||m>.4&&n>40||!free(x,z,3.3))continue;
    const q=r(),kind=m>.4?(q<.85?'cedar':'hard'):q<.45?'hard':q<.75?'cedar':'blossom';addTree(kind,{x,z,h},r,kind==='hard'&&r()<.6?FRUITS[Math.floor(r()*FRUITS.length)]:null);n++;}
  n=0;for(let k=0;k<1500&&n<16;k++){const M=CUR.mt,a=r()*6.283,d=M.r*(.28+r()*.6),x=M.x+Math.cos(a)*d,z=M.z+Math.sin(a)*d,h=hgt(x,z);if(mtH(x,z)<1.5||h<LAND||!free(x,z,2.4))continue;
    const ore=r()<.55,g=wadd(makeRock(r,IS.M,ore));g.position.set(x,h-.12,z);IS.objs.push({kind:'rock',ore,mesh:g,x,z,y:h-.12,alive:true,col:1,hits:0,shake:0,grow:1,respawn:0});n++;}
}
function buildHomeVillage(M,rnd){
  // 우리 집
  const lv=S.house.lv,hs=1+lv*.18;
  const house=wadd(new THREE.Group());
  const wall=new THREE.Mesh(new THREE.BoxGeometry(3.4,2.3,3),M.cream);wall.position.y=1.15;house.add(wall);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(2.9,1.7,4),M.roof);roof.rotation.y=Math.PI/4;roof.position.y=3.15;house.add(roof);
  const door=new THREE.Mesh(new THREE.BoxGeometry(.9,1.4,.1),M.door);door.position.set(0,.7,1.52);house.add(door);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),M.gold);knob.position.set(.3,.7,1.58);house.add(knob);
  const win=glowMat(0x9fdcf2,0xffc86a);
  for(const x of[-1.1,1.1]){const w=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.08),win);w.position.set(x,1.4,1.52);house.add(w);}
  const chim=new THREE.Mesh(new THREE.BoxGeometry(.4,1,.4),M.wood2);chim.position.set(.9,3.4,-.6);house.add(chim);
  if(lv>=1){const ext=new THREE.Mesh(new THREE.BoxGeometry(2,1.8,2.4),M.cream);ext.position.set(2.5,.9,-.2);house.add(ext);const er=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.1,4),M.roof);er.rotation.y=Math.PI/4;er.position.set(2.5,2.35,-.2);house.add(er);}
  if(lv>=2){const up=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.3,2),M.cream);up.position.set(-.3,4.0,-.3);house.add(up);const ur=new THREE.Mesh(new THREE.ConeGeometry(1.8,1,4),M.roof);ur.rotation.y=Math.PI/4;ur.position.set(-.3,5.15,-.3);house.add(ur);
    const uw=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.08),win);uw.position.set(-.3,4.0,.72);house.add(uw);}
  for(let r=1;r<(S.house.rooms||1);r++){const ax=new THREE.Mesh(new THREE.BoxGeometry(2.6,2,2.4),M.cream);ax.position.set(-.4+(r%2?-1:1)*.6,1,-2.4*r-.4);house.add(ax);
    const ar=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.2,4),M.roof);ar.rotation.y=Math.PI/4;ar.position.set(ax.position.x,2.6,ax.position.z);house.add(ar);
    const aw=new THREE.Mesh(new THREE.BoxGeometry(.08,.5,.5),win);aw.position.set(ax.position.x-1.31,1.2,ax.position.z);house.add(aw);}
  house.scale.setScalar(hs);shadowAll(house,true);house.position.set(HOUSE_POS.x,LAND,HOUSE_POS.z);IS.houseMesh=house;
  IS.objs.push({kind:'deco',x:HOUSE_POS.x,z:HOUSE_POS.z-.3,col:2.2*hs,alive:true});
  if(lv>=1)IS.objs.push({kind:'deco',x:HOUSE_POS.x+2.5*hs,z:HOUSE_POS.z-.2*hs,col:1.3*hs,alive:true});
  for(let r=1;r<(S.house.rooms||1);r++)IS.objs.push({kind:'deco',x:HOUSE_POS.x-.4*hs,z:HOUSE_POS.z-(2.4*r+.4)*hs,col:1.4*hs,alive:true});
  IS.objs.push({kind:'door',x:HOUSE_POS.x,z:HOUSE_POS.z+1.55*hs+.9,y:LAND,alive:true});
  {const sg=makeSign('우리 집',1.5,.45,'#fff8ea','#c0503a');sg.position.set(0,1.98,1.57);house.add(sg);}
  const mail=wadd(new THREE.Group());const mp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,6),M.wood2);mp.position.y=.5;mail.add(mp);const mb=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.55),M.roof);mb.position.y=1.05;mail.add(mb);
  mail.position.set(HOUSE_POS.x+2.4*hs+.4,LAND,HOUSE_POS.z+2.3);shadowAll(mail);
  for(let i=0;i<14;i++){const tu=wadd(new THREE.Group());const c=[0xff7a8a,0xfff07a,0xffffff,0xff9a5a][i%4];const st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.4,4),M.herbS);st.position.y=.2;tu.add(st);
    const bl=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),lam(c));bl.scale.y=1.3;bl.position.y=.45;tu.add(bl);tu.position.set(HOUSE_POS.x-1.6+(i%7)*.5,LAND,HOUSE_POS.z+2.4*hs+Math.floor(i/7)*.45);}
  // 주민 집
  for(const [id,h] of Object.entries(RES_HOUSES)){const g=wadd(new THREE.Group());const w2=new THREE.Mesh(new THREE.BoxGeometry(2.8,2,2.6),M.cream);w2.position.y=1;g.add(w2);
    const r2=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.5,4),lam(h.roof));r2.rotation.y=Math.PI/4;r2.position.y=2.75;g.add(r2);
    const d2=new THREE.Mesh(new THREE.BoxGeometry(.8,1.3,.1),M.door);d2.position.set(0,.65,1.32);g.add(d2);
    const ww=glowMat(0x9fdcf2,0xffc86a);const w3=new THREE.Mesh(new THREE.BoxGeometry(.55,.55,.08),ww);w3.position.set(-.85,1.25,1.32);g.add(w3);
    shadowAll(g,true);g.position.set(h.x,LAND,h.z);g.rotation.y=Math.atan2(-h.x,-h.z);
    {const nm=(RESIDENTS[id]&&RESIDENTS[id].name)||'';const sg=makeSign(`${nm}네 집`,1.1,.34,'#fff8ea','#5a4632');sg.position.set(.55,1.62,1.36);g.add(sg);}
    IS.objs.push({kind:'deco',x:h.x,z:h.z,col:2,alive:true});h.door={x:h.x+Math.sin(g.rotation.y)*2.2,z:h.z+Math.cos(g.rotation.y)*2.2};h.ry=g.rotation.y;
    IS.objs.push({kind:'resdoor',id,x:h.x+Math.sin(g.rotation.y)*1.75,z:h.z+Math.cos(g.rotation.y)*1.75,y:LAND,alive:true});}
  addShopBuilding(M);addHallBuilding(M);
  // 가로등
  for(const [x,z] of[[2.6,4],[-2.6,-4.2],[2.2,24],[-2.2,9.6],[2.2,20.6],[8.2,1.5],[-11,-.5],[15.5,3],[-17,-9],[8,-11],[20,-8],[-19,3],[12,21],[-6,22],[4,-17],[-9,-16],[-26,-1],[26,4]]){const lp=wadd(new THREE.Group());const po=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,2.4,8),M.dark);po.position.y=1.2;lp.add(po);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),glowMat(0xfff4d0,0xffd070));bulb.position.y=2.5;lp.add(bulb);const cap=new THREE.Mesh(new THREE.ConeGeometry(.3,.2,8),M.dark);cap.position.y=2.75;lp.add(cap);
    shadowAll(lp);lp.position.set(x,LAND,z);IS.objs.push({kind:'deco',x,z,col:.3,alive:true,lamp:lp});}
  const ll=new THREE.PointLight(0xffc870,0,14);ll.position.set(0,LAND+3,0);wadd(ll);const ll2=new THREE.PointLight(0xffc870,0,12);ll2.position.set(HOUSE_POS.x,LAND+2.5,HOUSE_POS.z+3);wadd(ll2);IS.lampLights=[ll,ll2];
  // 작업대
  const site=wadd(new THREE.Group());for(const [dx,dz] of[[-1,-.7],[1,-.7],[-1,.7],[1,.7]]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.6,6),M.wood2);st.position.set(dx,.3,dz);site.add(st);}
  const rope=new THREE.Mesh(new THREE.TorusGeometry(1.25,.03,4,4),M.white);rope.rotation.set(Math.PI/2,0,Math.PI/4);rope.scale.set(1,.7,1);rope.position.y=.5;site.add(rope);
  site.position.set(BENCH_POS.x,LAND,BENCH_POS.z);
  const bench=wadd(new THREE.Group());
  const top=new THREE.Mesh(new THREE.BoxGeometry(2.4,.24,1.3),M.wood);top.position.y=1.0;bench.add(top);
  for(const [dx,dz] of[[-1,-.5],[1,-.5],[-1,.5],[1,.5]]){const lg=new THREE.Mesh(new THREE.BoxGeometry(.18,1,.18),M.wood2);lg.position.set(dx,.5,dz);bench.add(lg);}
  const shelf=new THREE.Mesh(new THREE.BoxGeometry(2.1,.08,1),M.wood2);shelf.position.y=.32;bench.add(shelf);
  const saw=new THREE.Mesh(new THREE.BoxGeometry(.8,.04,.25),M.iron);saw.position.set(-.5,1.15,.1);saw.rotation.y=.4;bench.add(saw);
  const ham=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.42),M.roof);ham.position.set(.6,1.2,-.1);bench.add(ham);
  const vise=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),M.gold);vise.position.set(1.05,1.25,.4);bench.add(vise);
  shadowAll(bench,true);bench.position.set(BENCH_POS.x,LAND,BENCH_POS.z);
  Object.assign(IS,{bench,site});
  IS.objs.push({kind:'bench',x:BENCH_POS.x,z:BENCH_POS.z,y:LAND,alive:true,col:1.4});
  IS.benchLabel=addLabel('작업대',BENCH_POS.x,LAND+2.2,BENCH_POS.z);IS.benchLabel.el.hidden=true;
  // 동물 우리는 없어졌어요 (길들인 동물은 아쿠아리움 동물관에 맡겨요)
  IS.penMesh=new THREE.Group();IS.penSite=new THREE.Group();IS.penLabel={el:{hidden:true,textContent:''}};
  if(false){const pen=wadd(new THREE.Group());const P=PEN_POS;
  const post=(x,z)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,1.1,6),M.wood2);p.position.set(x,.55,z);pen.add(p);};
  const rail=(x1,z1,x2,z2,y)=>{const len=Math.hypot(x2-x1,z2-z1);const r=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,len),M.wood);r.position.set((x1+x2)/2,y,(z1+z2)/2);r.rotation.y=Math.atan2(x2-x1,z2-z1);pen.add(r);};
  const hw=P.w/2,hd=P.d/2;
  for(let x=-hw;x<=hw+.01;x+=1.5){post(x,-hd);post(x,hd);}for(let z=-hd;z<=hd+.01;z+=1.25){post(-hw,z);post(hw,z);}
  for(const y of[.45,.85]){rail(-hw,-hd,hw,-hd,y);rail(-hw,-hd,-hw,hd,y);rail(hw,-hd,hw,hd,y);rail(-hw,hd,-.9,hd,y);rail(.9,hd,hw,hd,y);}
  const hay=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.7,12),lam(0xe8c860));hay.rotation.z=Math.PI/2;hay.position.set(hw-1,.35,-hd+.9);pen.add(hay);
  shadowAll(pen);pen.position.set(P.x,LAND,P.z);IS.penMesh=pen;
  const penSite=wadd(new THREE.Group());for(const [dx,dz] of[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.6,6),M.wood2);st.position.set(dx,.3,dz);penSite.add(st);}
  penSite.position.set(P.x,LAND,P.z);IS.penSite=penSite;
  // 여닫는 울타리 문 (왼쪽 경첩)
  {const gate=new THREE.Group();gate.position.set(-.9,0,hd);pen.add(gate);for(const y of[.45,.85]){const r=new THREE.Mesh(new THREE.BoxGeometry(1.8,.1,.08),M.wood);r.position.set(.9,y,0);gate.add(r);}
    for(const x of[.15,.9,1.65]){const s=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.06),M.wood2);s.position.set(x,.65,0);gate.add(s);}
    const lk=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),M.gold);lk.position.set(1.72,.65,.06);gate.add(lk);shadowAll(gate);IS.penGate=gate;IS.gateOpen=false;IS.gateA=0;}
  IS.objs.push({kind:'gate',x:P.x,z:P.z+hd+.35,y:LAND,alive:true});
  IS.objs.push({kind:'pen',x:P.x+2.1,z:P.z+hd+.9,y:LAND,alive:true});
  IS.penLabel=addLabel('동물 우리',P.x,LAND+2,P.z);IS.penLabel.el.hidden=true;}
  // 주민
  spawnResidents();
}
function addTree(kind,p,rnd,fruit){
  const g=wadd(makeTree(rnd,IS.M,kind,fruit));g.position.set(p.x,p.h,p.z);g.rotation.y=rnd()*6;
  const o={kind:'tree',palm:kind==='palm',mesh:g,x:p.x,z:p.z,y:p.h,alive:true,col:kind==='palm'?.5:.6,hits:0,shake:0,fall:0,grow:1,respawn:0,
    fruit,fruitN:fruit?g.userData.fruits.length:0,fruitT:0,shakeCd:0};
  IS.objs.push(o);return o;
}
function makeTree(r,M,kind,fruit){
  const g=new THREE.Group();const sh=o=>{o.castShadow=true;return o;};g.userData.fruits=[];
  const addFruit=(x,y,z,rad)=>{const f=new THREE.Mesh(new THREE.SphereGeometry(rad,10,8),M.fruit[fruit]);f.position.set(x,y,z);g.add(f);g.userData.fruits.push(f);};
  if(kind==='palm'){let y=0,x=0;for(let i=0;i<6;i++){const s=sh(new THREE.Mesh(new THREE.CylinderGeometry(.2-i*.015,.24-i*.015,.62,10),M.palmT));x+=.09*i*.4;s.position.set(x,y+.31,0);s.rotation.z=-.08*i;g.add(s);y+=.58;}
    for(let i=0;i<7;i++){const f=sh(new THREE.Mesh(new THREE.SphereGeometry(1,10,6),M.palmL));f.scale.set(.28,.06,1.3);const a=i/7*Math.PI*2;f.position.set(x+Math.cos(a)*1.0,y-.05,Math.sin(a)*1.0);f.rotation.y=-a+Math.PI/2;f.rotation.x=.35;g.add(f);}
    for(let i=0;i<5;i++)addFruit(x+Math.cos(i*1.26)*.28,y-.25-(i%2)*.08,Math.sin(i*1.26)*.28,.17);
    g.userData.s=1;return g;}
  const tr=sh(new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,1.5,10),M.trunk));tr.position.y=.75;g.add(tr);
  if(kind==='cedar'){if(!M.cedarSnow){M.cedarSnow=lam(0xf6fbff);M.cedarSnow.visible=seasonKey()==='wi';}for(let i=0;i<3;i++){const c=sh(new THREE.Mesh(new THREE.ConeGeometry(1.5-i*.38,1.7,14),M.cedar));c.position.y=2.0+i*.9;g.add(c);
    const cap=new THREE.Mesh(new THREE.ConeGeometry((1.5-i*.38)*.62,1.7*.45,14),M.cedarSnow);cap.position.y=2.0+i*.9+.5;g.add(cap);}}// 겨울엔 가지마다 눈이 소복이
  else{const m=kind==='blossom'?M.blossom:M.leaf[Math.floor(r()*3)];const a=sh(new THREE.Mesh(new THREE.SphereGeometry(1.45,16,12),m));a.position.y=2.6;a.scale.y=.92;g.add(a);
    for(let i=0;i<5;i++){const b=sh(new THREE.Mesh(new THREE.SphereGeometry(.75,12,10),m));const an=i/5*Math.PI*2;b.position.set(Math.cos(an)*1.1,2.25+(i%2)*.6,Math.sin(an)*1.1);g.add(b);}
    // 열매가 주렁주렁: 수관 둘레에 8개를 고르게
    if(fruit)for(let i=0;i<8;i++){const an=i/8*Math.PI*2+.3,y=1.95+(i%3)*.42,rr=Math.sqrt(Math.max(.4,2.3-(y-2.6)*(y-2.6)/.85))+.05;addFruit(Math.cos(an)*rr,y,Math.sin(an)*rr,.17);}}
  const s=.85+r()*.3;g.scale.setScalar(s);g.userData.s=s;return g;
}
function makeRock(r,M,ore){
  const g=new THREE.Group();const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),r()<.5?M.rock:M.rock2);m.scale.set(1.15+r()*.3,.72+r()*.2,1+r()*.2);m.position.y=.45;m.castShadow=m.receiveShadow=true;g.add(m);
  if(ore)for(let i=0;i<6;i++){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.2,0),M.ore);const a=i/6*Math.PI*2;o.position.set(Math.cos(a)*1.0,.5+Math.sin(i*2.1)*.3,Math.sin(a)*.85);o.rotation.set(i,i*2,0);g.add(o);}
  g.userData.s=1;return g;
}
function makePickup(mat,r,M){
  const g=new THREE.Group();
  if(mat==='branch'){const a=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,1.1,6),M.branch);a.rotation.z=Math.PI/2;a.position.y=.08;g.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.42,5),M.branch);b.rotation.z=Math.PI/2.6;b.position.set(.2,.15,.1);g.add(b);
    const lf=new THREE.Mesh(new THREE.SphereGeometry(.09,6,4),M.leaf[0]);lf.scale.set(1,.4,1.6);lf.position.set(.4,.2,.12);g.add(lf);}
  if(mat==='stone')for(let i=0;i<2;i++){const a=new THREE.Mesh(new THREE.IcosahedronGeometry(.2+i*.07,1),M.stone);a.scale.y=.7;a.position.set(i*.3,.13,i*.1);g.add(a);}
  if(mat==='fiber')for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.ConeGeometry(.08,.7,5),M.grass);a.position.set(Math.cos(i)*.14,.32,Math.sin(i*1.7)*.14);a.rotation.set(Math.sin(i)*.45,0,Math.cos(i*2)*.45);g.add(a);}
  if(mat==='herb'){const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.55,5),M.herbS);s.position.y=.27;g.add(s);for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),M.herb);p.position.set(Math.cos(i*1.26)*.12,.58,Math.sin(i*1.26)*.12);g.add(p);}
    const c=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),M.gold);c.position.y=.6;g.add(c);}
  if(mat==='ornament'){const c=[0xd82a2a,0xf2c43a,0x2a7ad8,0xe8e8f0,0xc83a8a][Math.floor(r()*5)],a=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),lam(c,{emissive:new THREE.Color(c).multiplyScalar(.2)}));a.position.y=.2;g.add(a);const cp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.08,8),lam(0xd8c070));cp.position.y=.43;g.add(cp);}
  if(mat==='shell'){const a=new THREE.Mesh(new THREE.SphereGeometry(.24,12,6,0,Math.PI*2,0,Math.PI/2),M.shell);a.scale.set(1,.45,1.1);g.add(a);
    for(let i=-2;i<=2;i++){const rb=new THREE.Mesh(new THREE.BoxGeometry(.02,.03,.44),M.white);rb.rotation.y=i*.3;rb.position.y=.09;g.add(rb);}}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;
}
// 흰색·빨간색 스피드보트: 뾰족한 뱃머리, 앞유리, 좌석, 뒤쪽 아치, 선외기 엔진
function makeBoat(M){
  const boat=new THREE.Group();
  const top=(sx,sz)=>{const sh=new THREE.Shape();sh.moveTo(-1.1*sx,-2.6*sz);sh.lineTo(1.1*sx,-2.6*sz);sh.lineTo(1.15*sx,.9*sz);
    sh.bezierCurveTo(1.12*sx,2.2*sz,.55*sx,3.1*sz,0,3.45*sz);sh.bezierCurveTo(-.55*sx,3.1*sz,-1.12*sx,2.2*sz,-1.15*sx,.9*sz);sh.lineTo(-1.1*sx,-2.6*sz);return sh;};
  const slab=(sx,sz,y0,h,col,o)=>{const g=new THREE.ExtrudeGeometry(top(sx,sz),{depth:h,bevelEnabled:false,curveSegments:14});g.rotateX(Math.PI/2);g.translate(0,y0+h,0);const m=new THREE.Mesh(g,lam(col,o));boat.add(m);return m;};
  slab(.86,.9,-.42,.3,0xc8202c);            // 아래 빨간 선체 (V자처럼 좁게)
  slab(.97,.98,-.14,.28,0xd8242e);          // 빨간 띠
  slab(1.0,1.0,.12,.05,0x1a2a4a);           // 남색 가는 줄
  slab(1.0,1.0,.17,.45,0xfbfaf6);           // 흰 윗선체
  slab(.9,.92,.58,.06,0xe9e4d8);            // 갑판
  const add=(geo,col,x,y,z,o)=>{const m=new THREE.Mesh(geo,lam(col,o));m.position.set(x,y,z);boat.add(m);return m;};
  // 뱃머리 덮개와 난간
  {const d=add(new THREE.CylinderGeometry(.01,1.0,1.6,4,1),0xfbfaf6,0,.72,2.35);d.rotation.x=Math.PI/2;d.rotation.y=Math.PI/4;d.scale.set(1,1,.14);}
  for(const sx of[-1,1]){const r=add(new THREE.CylinderGeometry(.025,.025,2.2,6),0xd8dde2,sx*.72,.95,2.0);r.rotation.x=Math.PI/2;r.rotation.z=sx*-.28;
    for(const z of[1.1,1.9,2.7])add(new THREE.CylinderGeometry(.02,.02,.32,5),0xd8dde2,sx*(z>2?.45:.8),.8,z);}
  // 앞유리와 계기판
  {const ws=add(new THREE.CylinderGeometry(1.05,1.05,.5,20,1,true,-Math.PI*.38,Math.PI*.76),0x9fd4ee,0,1.0,.15,{transparent:true,opacity:.55,side:THREE.DoubleSide});ws.rotation.x=-.25;
    const fr=add(new THREE.TorusGeometry(1.05,.03,6,20,Math.PI*.76),0x2a2a32,0,1.26,.2);fr.rotation.x=Math.PI/2-.25;fr.rotation.z=Math.PI*.12;}
  add(new THREE.BoxGeometry(1.7,.38,.45),0xfbfaf6,0,.83,.75);
  add(new THREE.BoxGeometry(.5,.05,.3),0x2a2a32,.45,1.03,.72);
  {const wh=add(new THREE.TorusGeometry(.15,.03,6,14),0x2a2a32,.45,1.12,.5);wh.rotation.x=-.6;}
  // 좌석
  for(const sx of[-1,1]){add(new THREE.BoxGeometry(.55,.22,.55),0xf6f2ea,sx*.62,.75,.05);add(new THREE.BoxGeometry(.55,.12,.5),0xd8242e,sx*.62,.92,.05);
    const bk=add(new THREE.BoxGeometry(.55,.55,.14),0xd8242e,sx*.62,1.15,-.24);bk.rotation.x=-.15;}
  // 뒤 벤치
  add(new THREE.BoxGeometry(2.0,.36,.6),0xf6f2ea,0,.8,-2.1);add(new THREE.BoxGeometry(1.9,.1,.55),0xd8242e,0,1.03,-2.1);add(new THREE.BoxGeometry(1.9,.45,.12),0xd8242e,0,1.25,-2.38);
  // 아치(타워)
  for(const sx of[-1,1]){const p=add(new THREE.CylinderGeometry(.05,.05,1.7,8),0xd8dde2,sx*1.0,1.45,-1.0);p.rotation.z=sx*.18;}
  add(new THREE.BoxGeometry(1.75,.12,.35),0xfbfaf6,0,2.27,-1.0);
  for(const sx of[-1,1]){const h=add(new THREE.CylinderGeometry(.03,.03,.5,6),0x2a2a32,sx*.5,2.5,-1.05);h.rotation.x=-.5;}
  // 선외기
  add(new THREE.BoxGeometry(.5,.75,.45),0x2a2a32,0,.55,-2.9);add(new THREE.BoxGeometry(.52,.28,.5),0xfbfaf6,0,1.02,-2.92);add(new THREE.BoxGeometry(.53,.07,.51),0xd8242e,0,.9,-2.92);
  add(new THREE.BoxGeometry(.14,.7,.22),0x3a3a42,0,-.1,-2.95);
  return shadowAll(boat);
}
// 물결치는 바다: 꼭짓점을 사인파로 움직이고, 기슭에는 밀려오는 하얀 거품 띠를 그려요
const WAVE_T={value:0};
function waveMat(m){m.userData.curved=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uCurve=CURVE_U;sh.uniforms.uTime=WAVE_T;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uCurve;uniform float uTime;attribute float aAmp;attribute float aH;varying float vH;varying float vCrest;')
      .replace('#include <beginnormal_vertex>',`vec4 wq=modelMatrix*vec4(position,1.0);
float wa_=sin(wq.x*.35+uTime*1.3),wb_=sin(wq.z*.42-uTime*1.1),wc_=sin((wq.x+wq.z)*.8+uTime*2.2);
float wdx=(cos(wq.x*.35+uTime*1.3)*.175+cos((wq.x+wq.z)*.8+uTime*2.2)*.12)*aAmp,wdz=(cos(wq.z*.42-uTime*1.1)*.147+cos((wq.x+wq.z)*.8+uTime*2.2)*.12)*aAmp;
vec3 objectNormal=normalize(vec3(-wdx*3.0,1.0,-wdz*3.0));
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`)
      .replace('#include <begin_vertex>',`vec3 transformed=vec3(position);float wv=wa_*.5+wb_*.35+wc_*.15;transformed.y+=wv*aAmp;vH=aH;vCrest=wv*step(.08,aAmp);`)
      .replace('#include <project_vertex>',`vec4 mvPosition=modelViewMatrix*vec4(transformed,1.0);mvPosition.y-=mvPosition.z*mvPosition.z*uCurve;gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime;varying float vH;varying float vCrest;')
      .replace('#include <fog_fragment>',GRADE_GLSL+'\n#include <fog_fragment>')
      .replace('#include <dithering_fragment>',`#include <dithering_fragment>
float shore=smoothstep(-1.3,-.25,vH)*(1.0-smoothstep(-.12,-.02,vH));
float band=smoothstep(.72,.97,sin(vH*11.0+uTime*1.7)*.5+.5);
float edge=smoothstep(-.42,-.16,vH)*(1.0-smoothstep(-.1,-.02,vH));
float foam=max(shore*band*.85,edge*(.55+.25*sin(uTime*2.3)));
foam=max(foam,smoothstep(.72,.98,vCrest)*.55);
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.0),clamp(foam,0.0,1.0)*.8);
gl_FragColor.a=max(gl_FragColor.a,foam*.9);`);};
  m.customProgramCacheKey=()=>'wave1';return m;}
// 마을 강을 건너는 둥근 나무다리
function makeBridge(M,b){
  const g=new THREE.Group();const n=Math.ceil(b.half*2/.5);
  for(let i=0;i<=n;i++){const z=b.z-b.half+i*(b.half*2/n),y=bridgeY(b.x,z);const pl=new THREE.Mesh(new THREE.BoxGeometry(2.8,.16,.46),i%2?M.wood:M.wood2);pl.position.set(b.x,y-.08,z);
    const t=(z-b.z)/b.half;pl.rotation.x=Math.sin(t*Math.PI/2)*.38;pl.castShadow=pl.receiveShadow=true;g.add(pl);}
  for(const sx of[-1,1]){const pts=[];for(let i=0;i<=16;i++){const z=b.z-b.half+i*(b.half*2/16);pts.push(new THREE.Vector3(b.x+sx*1.3,bridgeY(b.x,z)+.75,z));}
    const rail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.07,6,false),M.wood2);g.add(rail);
    for(let i=0;i<=8;i++){const z=b.z-b.half+i*(b.half*2/8),y=bridgeY(b.x,z);const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,.8,6),M.wood2);p.position.set(b.x+sx*1.3,y+.35,z);g.add(p);}
    for(const z of[b.z-b.half,b.z+b.half]){const cap=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),M.white);cap.position.set(b.x+sx*1.3,bridgeY(b.x,z)+.85,z);g.add(cap);}
    for(const z of[b.z-1.6,b.z+1.6]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,2.4,8),M.wood2);leg.position.set(b.x+sx*1.25,bridgeY(b.x,z)-1.3,z);g.add(leg);}}
  return shadowAll(g);
}
function makePlane(M){
  const p=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.45,.3,4,14),M.plane);body.rotation.x=Math.PI/2;body.position.y=1.5;p.add(body);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),M.planeT);nose.position.set(0,1.5,2);p.add(nose);
  const wing=new THREE.Mesh(new THREE.BoxGeometry(6,.1,1),M.planeT);wing.position.set(0,2,.4);p.add(wing);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(1.8,.08,.6),M.planeT);tail.position.set(0,1.6,-1.8);p.add(tail);
  const fin=new THREE.Mesh(new THREE.BoxGeometry(.08,.8,.6),M.roof);fin.position.set(0,2,-1.8);p.add(fin);
  const win=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.6),lam(0x8fd0f0));win.position.set(0,1.85,.9);p.add(win);
  for(const x of[-1.1,1.1]){const fl=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,3,10),M.white);fl.rotation.x=Math.PI/2;fl.position.set(x,.15,.2);p.add(fl);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.6,5),M.dark);st.position.set(x*.8,.9,.4);st.rotation.z=x>0?.3:-.3;p.add(st);}
  const prop=new THREE.Group();prop.position.set(0,1.5,2.45);// 날개 4개짜리 프로펠러
  for(let i=0;i<4;i++){const bl=new THREE.Mesh(new THREE.BoxGeometry(.8,.13,.035),M.dark);bl.geometry.translate(.42,0,0);bl.rotation.z=i*Math.PI/2;bl.rotation.x=.25;prop.add(bl);}
  const hub=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,12),M.white);hub.rotation.x=Math.PI/2;hub.position.z=.12;prop.add(hub);p.add(prop);p.userData.prop=prop;
  return shadowAll(p);
}
function refreshIslandWorld(){
  if(!IS.ready)return;
  if(CUR.home){IS.bench.visible=S.bench;IS.site.visible=!S.bench;IS.benchLabel.el.textContent=S.bench?'작업대':'작업대 터 (짓기)';
    IS.penMesh.visible=S.penBuilt;IS.penSite.visible=!S.penBuilt;IS.penLabel.el.textContent=S.penBuilt?`동물 우리 (${S.pen.length}/${PEN_CAP})`:'동물 우리 터';
    if(IS.boatOn!==S.boat){IS.boatOn=S.boat;IS.boat.visible=S.boat;if(S.boat&&!IS.objs.some(o=>o.v==='boat')){IS.objs.push({kind:'vehicle',v:'boat',x:IS.boatPos.x,z:IS.boatPos.z-2.2,y:.9,alive:true});IS.boatLabel=addLabel('배 · 먼바다 낚시 · 섬 여행',IS.boatPos.x,2.6,IS.boatPos.z);}}}
  refreshTools();
}
function sizeIsland(){if(!IS.ready)return;const r=IS.cv3.getBoundingClientRect();if(r.width<10)return;const h=r.height>10?r.height:r.width*9/16,a=r.width/h;IS.R.setSize(r.width,h,false);
  // 세로로 긴 화면에서는 시야를 넓혀서 주변이 너무 좁게 보이지 않게 해요
  const fz=c=>{if(!c)return;c.userData.fov0=c.userData.fov0||c.fov;c.aspect=a;c.fov=a<1.2?Math.min(75,c.userData.fov0*(1+(1.2-a)*.7)):c.userData.fov0;c.updateProjectionMatrix();};fz(IS.cam);fz(IS.icam);}

/* ================= 화면 효과 ================= */
const _p=window.THREE?new THREE.Vector3():null;
function toScreen(x,y,z){const cam=IS.mode==='interior'?IS.icam:IS.cam;_p.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);if(_p.z>-.3)return null;const depth=-_p.z;_p.y-=_p.z*_p.z*CURVE_U.value;_p.applyMatrix4(cam.projectionMatrix);
  const r=IS.cv3.getBoundingClientRect();return{x:(_p.x*.5+.5)*r.width,y:(-_p.y*.5+.5)*r.height,d:depth};}
function pop(text,col='#fff',wx,wy,wz,big){
  let s=null;if(IS.ready&&wx!=null)s=toScreen(wx,wy,wz);
  const d=document.createElement('div');d.className='pop'+(big?' big':'');d.textContent=text;d.style.color=col;
  const r=$('#stageWrap').getBoundingClientRect();d.style.left=`${s?s.x:r.width/2+rand(-30,30)}px`;d.style.top=`${s?s.y:r.height*.42}px`;
  $('#pops').appendChild(d);setTimeout(()=>d.remove(),1150);}
function splash3(x,z,n,red,pow=1,y=.05,mat){const sc=IS.mode==='interior'?IS.isc:IS.sc;for(let i=0;i<n;i++){const m=new THREE.Mesh(IS.pGeo,mat||(red?IS.pMatR:IS.pMatW));m.position.set(x+rand(-.25,.25),y,z+rand(-.25,.25));sc.add(m);
  IS.P3.push({m,sc,vx:rand(-1.6,1.6)*pow,vy:rand(2,4.5)*pow,vz:rand(-1.6,1.6)*pow,life:rand(.5,.9)});}}
function hearts(x,y,z,n=4){splash3(x,z,n,false,.5,y,IS.pMatH);}
function ripple(x,z,big){const m=new THREE.Mesh(IS.ringGeo,basic(0xffffff,{transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.04,z);m.renderOrder=2;IS.sc.add(m);IS.rings.push({m,t:0,big});}
function shakeCam(t){IS.shakeT=Math.max(IS.shakeT,t);}
function banner(html,cls='',ms=1600){const b=$('#banner');b.className=cls;b.innerHTML=html;b.hidden=false;clearTimeout(b._t);if(ms)b._t=setTimeout(()=>b.hidden=true,ms);}
function fade(fn,ms=500){const f=$('#fade');f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>f.classList.remove('on'),80);},ms);}

/* ================= 떨어진 물건 ================= */
function spawnDrop(k,x,z,d,n=1){
  const M=IS.M,g=new THREE.Group();const t=ITEMS[k].type;
  if(t==='fruit'){const f=new THREE.Mesh(new THREE.SphereGeometry(k==='cherry'?.14:.2,12,10),M.fruit[k]);f.position.y=.18;g.add(f);const lf=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),M.leaf[0]);lf.scale.set(1,.4,1.6);lf.position.set(.05,.38,0);g.add(lf);}
  else if(t==='mat')g.add(makePickup(k,Math.random,M));
  else if(k==='gold'){const b=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),M.bag);b.position.y=.25;b.scale.y=.85;g.add(b);}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(.45,.35,.45),lam(0xf0e0c0));b.position.y=.18;g.add(b);const rb=new THREE.Mesh(new THREE.BoxGeometry(.47,.08,.1),M.roof);rb.position.y=.36;g.add(rb);}
  shadowAll(g);const y=Math.max(onPier(x,z)?.99:onBridge(x,z)?bridgeY(x,z):hgt(x,z),.02);g.position.set(x,y,z);
  (IS.mode==='interior'?IS.isc:IS.world).add(g);
  const o={kind:'drop',k,d,n,mesh:g,x,z,y,alive:true,bend:'pick',t:0};IS.objs.push(o);return o;
}
