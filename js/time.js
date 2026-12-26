'use strict';
/* ================= 시간 · 계절 ================= */
// 실제 1초 = 게임 2분 → 하루 12분. 계절은 3일마다 바뀌어요. 침대에서 자면 다음 날 아침으로 넘어가요.
const SEASONS=[{k:'sp',n:'봄'},{k:'su',n:'여름'},{k:'au',n:'가을'},{k:'wi',n:'겨울'}];
const DAYS_PER_SEASON=3,GAME_MIN_PER_SEC=2;
const seasonIdx=()=>Math.floor(S.day/DAYS_PER_SEASON)%4;
const seasonKey=()=>CUR&&CUR.fixedSeason||SEASONS[seasonIdx()].k;
const hourNow=()=>S.clock/60;
const isNight=()=>{const h=hourNow();return h<5.5||h>=19.5;};
function clockText(){const h=Math.floor(S.clock/60),m=Math.floor(S.clock%60);const ap=h<12?'오전':'오후';const hh=h%12===0?12:h%12;
  const sn=CUR&&CUR.fixedSeason?`${CUR.name}`:SEASONS[seasonIdx()].n;return`${sn} · ${S.day%DAYS_PER_SEASON+1}일째 · ${ap} ${hh}:${String(m).padStart(2,'0')}${IS.wx==='rain'?' · ☔ 비':IS.wx==='snow'?' · ❄ 눈':IS.wx==='blizzard'?' · 🌨 폭설':''}`;}
function advanceClock(dt){
  S.clock+=dt*GAME_MIN_PER_SEC;
  if(S.clock>=1440){S.clock-=1440;S.day++;onNewDay();}
}
function onNewDay(){
  if(typeof hotelNight==='function')hotelNight();
  if(S.stings){S.stings=0;setSwell(false);}setTimeout(()=>morningBroadcast(),1500);
  meltSnowmen();
  for(const id in S.res)if(S.res[id])S.res[id].gift=false;
  if(TIME.lastSeason!==seasonKey())applySeason();
  toast(`${clockText().split(' · ')[0]} ${S.day%DAYS_PER_SEASON+1}일째 아침이에요`);
}
// 하늘색 키프레임 (시각, 하늘, 햇빛 세기, 반구광 세기)
const SKY=[[0,0x141c34,.06,.22],[4.5,0x1e2648,.08,.24],[6,0xe8b49a,.38,.42],[7.5,0xb9d6e0,.74,.6],[17,0xb9d6e0,.74,.6],[18.5,0xe3a184,.42,.44],[20,0x222848,.1,.26],[24,0x141c34,.06,.22]];
const TIME={lastSeason:null,col:window.THREE?new THREE.Color():null,c2:window.THREE?new THREE.Color():null};
function skyAt(h){for(let i=0;i<SKY.length-1;i++){const a=SKY[i],b=SKY[i+1];if(h>=a[0]&&h<=b[0]){const u=(h-a[0])/(b[0]-a[0]);
  TIME.col.setHex(a[1]).lerp(TIME.c2.setHex(b[1]),u);return{col:TIME.col,sun:lerp(a[2],b[2],u),hemi:lerp(a[3],b[3],u)};}}return{col:TIME.col.setHex(0x101a38),sun:.06,hemi:.22};}
function updTime(dt){
  if(!IS.ready)return;
  const h=hourNow(),k=skyAt(h);
  if(IS.mode!=='interior'){IS.sc.background.copy(k.col);IS.sc.fog.color.copy(k.col);}
  const night=isNight();
  IS.sun.intensity=k.sun;IS.hemi.intensity=k.hemi;IS.amb.intensity=night?.28:.18;IS.amb.color.setHex(night?0x6070b0:0xfff4e0);
  const sa=(h-6)/12*Math.PI;IS.sunDir={x:Math.cos(sa)*25,y:Math.max(8,Math.sin(sa)*34),z:18};
  IS.sun.color.setHex(h<7.5||h>17?0xffc8a0:night?0x9fb0ff:0xffe9cc);
  if(IS.stars){IS.stars.visible=night||h<6||h>19;IS.stars.material.opacity=clamp(1-k.sun*2.5,0,1);IS.stars.position.copy(IS.cam.position);}
  const glow=night||h<6.5||h>18.5;
  for(const m of IS.glowMats||[])m.emissive.setHex(glow?m.userData.glow:0x000000);
  for(const l of IS.lampLights||[])l.intensity=glow?.9:0;
  // 비 · 눈: 하늘을 흐리게
  const wx=wxNow();if(wx!==IS.wx){IS.wx=wx;setPrecip(wx);if(wx&&IS.ready)toast(wx==='rain'?'비가 내리기 시작했어요. 비 올 때는 물고기가 더 잘 물어요!':wx==='blizzard'?'눈이 펑펑 쏟아져요! 땅에서 E를 눌러 눈을 뭉치고 눈사람을 만들어 봐요 ☃️':'눈이 내리기 시작했어요. E로 눈을 뭉쳐 눈사람을 만들 수 있어요.');}
  {const bz=wx==='blizzard',g=TIME.c2.setHex(wx==='rain'?0x7a8894:bz?0xe4e8ee:0xd4dce4),K=[!wx?0:wx==='rain'?.55:bz?.7:.4,!wx?1:wx==='rain'?.45:bz?.55:.7,!wx?1:wx==='rain'?.82:.95];
    if(!TIME.wk){TIME.wk=K;TIME.wc=g.clone();}else{const u=Math.min(1,dt*.9);TIME.wk=TIME.wk.map((v,i)=>lerp(v,K[i],u));if(wx)TIME.wc.lerp(g,u);}// 날씨는 서서히 바뀌어요
    if(TIME.wk[0]>.002&&IS.mode!=='interior'){IS.sc.background.lerp(TIME.wc,TIME.wk[0]);IS.sc.fog.color.copy(IS.sc.background);IS.sun.intensity*=TIME.wk[1];IS.hemi.intensity*=TIME.wk[2];}}
  // 하늘 돔과 안개: 낮엔 수평선이 따뜻한 안개색으로 바래요
  if(IS.sky&&IS.mode!=='interior'){const day=clamp(IS.sun.intensity/.74,0,1),bg=IS.sc.background,u=IS.sky.material.uniforms;
    u.uTop.value.copy(bg).lerp(TIME.c2.setHex(0x7fa6c0),.35*day);u.uHor.value.copy(bg).lerp(TIME.c2.setHex(0xeee4cc),.55*day);
    IS.sc.fog.color.copy(u.uHor.value);IS.sky.position.copy(IS.cam.position);}
  if(IS.sc.fog){IS.sc.fog.near=lerp(IS.sc.fog.near,wx==='blizzard'?14:75,Math.min(1,dt*.8));IS.sc.fog.far=lerp(IS.sc.fog.far,wx==='blizzard'?62:260,Math.min(1,dt*.8));}
  updWeather(dt);updPrecip(dt);
  if(TIME.lastSeason!==seasonKey())applySeason();
}
/* 계절 색 */
const SEASON_LOOK={
  sp:{grass:[0x86cc66,0x7bc35e],sand:0xf3e2b0,leaf:[0x5fbd52,0x70c85c,0x52b04c],blossom:0xffb8d2,cedar:0x4aa463,flowers:true,water:0x4fd0cc},
  su:{grass:[0x6cc04f,0x61b546],sand:0xf3e2b0,leaf:[0x4fb04a,0x5fbd4f,0x45a243],blossom:0x58b84e,cedar:0x3f9a5c,flowers:true,water:0x45ccd0},
  au:{grass:[0xc8b95e,0xbcaa52],sand:0xf0dcab,leaf:[0xf08a3a,0xe8c040,0xd8582e],blossom:0xe86a3a,cedar:0x5a8a4a,flowers:false,water:0x4fc4c4},
  wi:{grass:[0xf2f6f8,0xe6eef3],sand:0xeae6dc,leaf:[0xf4f7fa,0xe8eef4,0xf0f4f8],blossom:0xf4f7fa,cedar:0x5a8a6a,flowers:false,water:0x7cc8d8}
};
function applySeason(){
  if(!IS.ready||!IS.ter)return;
  const sk=seasonKey();TIME.lastSeason=sk;const L=SEASON_LOOK[sk],pal=CUR.palette||{};
  const ca=IS.ter.geometry.attributes.color,cc=new THREE.Color();
  for(let i=0;i<IS.terType.length;i++){const t=IS.terType[i];
    if(t===0)cc.setHex(pal.grass?pal.grass[IS.terAlt[i]]:L.grass[IS.terAlt[i]]);
    else if(t===1)cc.setHex(pal.sand||L.sand);else if(t===2)cc.setHex(pal.bank||0xc7a77a);else if(t===3)cc.setHex(sk==='wi'&&!pal.sand?0xdcd4c4:pal.path||0xe9d5a6);
    else if(t===4)cc.setHex(pal.rock||0x6a5a5a);else cc.setHex(0xe8d9a8);
    ca.setXYZ(i,cc.r,cc.g,cc.b);}
  ca.needsUpdate=true;
  const M=IS.M;const lv=CUR.fixedSeason?SEASON_LOOK[CUR.fixedSeason]:L;
  lv.leaf.forEach((c,i)=>M.leaf[i].color.setHex(c));M.blossom.color.setHex(lv.blossom);M.cedar.color.setHex(lv.cedar);if(M.cedarSnow)M.cedarSnow.visible=sk==='wi';
  M.palmL.color.setHex(sk==='wi'&&!CUR.fixedSeason?0x8ab88a:0x58b85a);
  if(IS.flowers)IS.flowers.visible=lv.flowers;
  setWeather(sk);
}
/* 비 · 눈: 하루를 세 구간(새벽 · 낮 · 밤)으로 나눠 섬과 계절에 따라 정해져요 */
function wxNow(){if(!IS.ready||!CUR)return null;return wxFor(S.day,Math.floor(hourNow()/8));}
function wxFor(day,seg){
  if(!CUR||CUR.id==='volcano')return null;
  const x=Math.sin((day*3+seg)*12.9898+(CUR.seed%997)*78.233)*43758.5453,r=x-Math.floor(x);
  if(CUR.id==='ice')return r<.2?'blizzard':'snow';// 눈꽃 섬엔 늘 눈이 와요
  if(CUR.home&&typeof isXmas==='function'&&isXmas())return r<.08?'blizzard':r<.5?'snow':null;// 12월엔 눈이 자주 와요
  if(seasonKey()==='wi')return r<.16?'blizzard':r<.45?'snow':null;
  return r<(CUR.id==='tropical'?.35:.27)?'rain':null;
}
/* 둥근 눈송이 텍스처 (점 입자가 네모로 보이지 않게) */
let _dotTex=null;
function dotTex(){if(_dotTex)return _dotTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,31);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.95)');g.addColorStop(.75,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.beginPath();x.arc(32,32,31,0,Math.PI*2);x.fill();_dotTex=new THREE.CanvasTexture(c);return _dotTex;}
/* 눈·꽃잎 전용 셰이더: 항상 동그랗게, 너무 작아져서 네모로 보이지 않도록 최소 크기 보장 */
function roundPtsMat(color,size,opacity,minPx){
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{uColor:{value:new THREE.Color(color)},uSize:{value:size},uOp:{value:opacity},uMin:{value:minPx},uScale:{value:300},uCurve:CURVE_U},
    vertexShader:`uniform float uSize,uMin,uScale,uCurve;varying float vA;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);mv.y-=mv.z*mv.z*uCurve;gl_Position=projectionMatrix*mv;
float ps=uSize*uScale/max(-mv.z,.1);vA=clamp(ps/uMin,.55,1.);gl_PointSize=max(ps,uMin);}`,
    fragmentShader:`uniform vec3 uColor;uniform float uOp;varying float vA;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;float a=1.-smoothstep(.55,1.,d);gl_FragColor=vec4(uColor+(1.-d)*.08,a*uOp*vA);}`});
  m.userData.minPx=minPx;return m;
}
/* 캔버스 해상도에 맞춰 크기 보정 (화면 크기·픽셀 밀도가 바뀌어도 동그랗게) */
function fitPts(p){if(!p||!p.material.uniforms)return;const c=document.getElementById('cv3');if(!c)return;const h=c.height||innerHeight,k=h/(c.clientHeight||h);
  p.material.uniforms.uScale.value=h*.5;p.material.uniforms.uMin.value=p.material.userData.minPx*k;}
function setPrecip(wx){
  if(IS.precip){ptsOut(IS.precip,updPrecip1);IS.precip=null;}
  if(!wx)return;const n=wx==='rain'?900:wx==='blizzard'?2600:800,g=new THREE.BufferGeometry();
  if(wx==='rain'){const pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rand(-26,26),y=rand(0,18),z=rand(-26,26);pos.set([x,y,z,x+.08,y+.75,z+.05],i*6);}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));IS.precip=new THREE.LineSegments(g,curveMat(new THREE.LineBasicMaterial({color:0xcfe0f0,transparent:true,opacity:.55,depthWrite:false})));}
  else{const pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([rand(-26,26),rand(0,18),rand(-26,26)],i*3);
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));IS.precip=new THREE.Points(g,roundPtsMat(0xffffff,wx==='blizzard'?.42:.34,.95,5));}
  IS.precip.frustumCulled=false;IS.precip.userData.wx=wx;ptsIn(IS.precip);IS.sc.add(IS.precip);
}
// 비 · 눈 · 꽃잎은 서서히 나타나고 서서히 사라져요
const PTS_OUT=[];
const ptsOp=(p,k)=>{const m=p.material;if(m.userData.op0==null)m.userData.op0=m.uniforms?m.uniforms.uOp.value:m.opacity;const v=m.userData.op0*k;if(m.uniforms)m.uniforms.uOp.value=v;else m.opacity=v;};
function ptsIn(p){p.fk=0;ptsOp(p,0);}
function ptsOut(p,f){PTS_OUT.push({p,f});}
function updPts(dt){for(const p of[IS.precip,IS.weather])if(p&&p.fk<1){p.fk=Math.min(1,p.fk+dt*.7);ptsOp(p,p.fk);}
  for(let i=PTS_OUT.length-1;i>=0;i--){const o=PTS_OUT[i];o.p.fk=Math.min(o.p.fk==null?1:o.p.fk,1)-dt*.7;if(o.p.fk<=0||IS.mode==='interior'){IS.sc.remove(o.p);o.p.geometry.dispose();o.p.material.dispose();PTS_OUT.splice(i,1);continue;}o.f(o.p,dt);ptsOp(o.p,o.p.fk);}}
function shiftPts(dx,dz){for(const p of[IS.precip,IS.weather,...PTS_OUT.map(o=>o.p)]){if(!p)continue;const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){a.setX(i,a.getX(i)+dx);a.setZ(i,a.getZ(i)+dz);}a.needsUpdate=true;}}
function updPrecip(dt){updPts(dt);updPrecip1(IS.precip,dt);}
function updPrecip1(p,dt){
  if(!p)return;if(IS.mode==='interior'){p.visible=false;return;}p.visible=true;fitPts(p);
  const P=IS.pl.g.position,a=p.geometry.attributes.position,rain=p.userData.wx==='rain',t=IS.t;
  if(rain){for(let i=0;i<a.count;i+=2){let x=a.getX(i),y=a.getY(i)-22*dt,z=a.getZ(i);x+=dt*1.2;
      if(y<-.3||Math.abs(x-P.x)>26||Math.abs(z-P.z)>26){if(y<-.3&&Math.random()<.04&&isWater(x,z)&&Math.hypot(x-P.x,z-P.z)<14)ripple(x,z);x=P.x+rand(-26,26);z=P.z+rand(-26,26);y=rand(10,18);}
      a.setXYZ(i,x,y,z);a.setXYZ(i+1,x+.08,y+.75,z+.05);}}
  else{const bz=p.userData.wx==='blizzard',fall=bz?3.4:1.7,wind=bz?3.2:0;for(let i=0;i<a.count;i++){let x=a.getX(i)+Math.sin(t*.9+i)*dt*.7+wind*dt,y=a.getY(i)-fall*dt*(.8+(i%5)*.1),z=a.getZ(i)+Math.cos(t*.7+i*1.3)*dt*.4;
      if(y<0||Math.abs(x-P.x)>26||Math.abs(z-P.z)>26){x=P.x+rand(-26,26);z=P.z+rand(-26,26);y=rand(10,18);}a.setXYZ(i,x,y,z);}}
  a.needsUpdate=true;
}
/* 날씨 입자: 봄 꽃잎 · 가을 낙엽 · 겨울 눈 */
function setWeather(sk){
  if(IS.weather){ptsOut(IS.weather,updWeather1);IS.weather=null;}
  const cfg={sp:{c:0xffb8d2,n:160,s:.22,fall:.8},au:{c:0xe8883a,n:110,s:.24,fall:1.1},wi:{c:0xffffff,n:420,s:.26,fall:1.6}}[sk];
  if(!cfg||CUR.fixedSeason)return;
  const g=new THREE.BufferGeometry(),pos=new Float32Array(cfg.n*3);for(let i=0;i<cfg.n;i++){pos[i*3]=rand(-30,30);pos[i*3+1]=rand(0,16);pos[i*3+2]=rand(-30,30);}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const p=new THREE.Points(g,roundPtsMat(cfg.c,cfg.s*1.35,.9,4.5));p.frustumCulled=false;p.userData=cfg;
  ptsIn(p);IS.sc.add(p);IS.weather=p;
}
function updWeather(dt){updWeather1(IS.weather,dt);}
function updWeather1(w,dt){
  if(!w||IS.mode==='interior'){if(w)w.visible=false;return;}w.visible=true;fitPts(w);
  const P=IS.pl.g.position,a=w.geometry.attributes.position,cfg=w.userData,t=IS.t;
  for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);y-=cfg.fall*dt;x+=Math.sin(t+i)*dt*.6;
    if(y<0||Math.abs(x-P.x)>30||Math.abs(z-P.z)>30){x=P.x+rand(-30,30);z=P.z+rand(-30,30);y=rand(8,16);}a.setXYZ(i,x,y,z);}
  a.needsUpdate=true;
}
function makeStars(){
  const g=new THREE.BufferGeometry(),n=500,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){const th=Math.random()*Math.PI*2,ph=Math.random()*Math.PI*.45;pos[i*3]=Math.cos(th)*Math.sin(ph)*150;pos[i*3+1]=Math.cos(ph)*150;pos[i*3+2]=Math.sin(th)*Math.sin(ph)*150;}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,map:dotTex(),size:2.4,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));s.frustumCulled=false;return s;
}
/* 계절 · 시간에 맞는 생물 */
const fishOk=f=>(!f.seasons||f.seasons.includes(seasonKey()))&&(!f.time||(f.time==='night')===isNight());
const bugSeasonOk=b=>(!b.seasons||b.seasons.includes(seasonKey()))&&(!b.time||(b.time==='night')===isNight());
