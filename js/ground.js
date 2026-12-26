'use strict';
/* ================= 땅 경계 다듬기 ================= */
// 점(약 0.8m 간격)마다 색을 칠하면 잔디 · 모래 · 길 · 강둑의 경계가 톱니처럼 보여요.
// 경계까지의 거리를 땅에 실어 보내고, 셰이더가 픽셀마다 부드러운 선을 그려요.
// 삽으로 고친 땅 · 절벽 · 비탈길은 원래 칠한 색(정점 색)을 그대로 써요.
const GROUND={u:{gGrassA:{value:new THREE.Color()},gGrassB:{value:new THREE.Color()},gSand:{value:new THREE.Color()},gBank:{value:new THREE.Color()},gPath:{value:new THREE.Color()},gRock:{value:new THREE.Color()},gBed:{value:new THREE.Color(0xe8d9a8)},gMtn:{value:0}},mat:null};
function groundMat(own){// own: 멀리 보이는 섬이 따로 쓰는 색
  if(GROUND.mat&&!own)return GROUND.mat;
  const m=lam(0xffffff,{vertexColors:true}),prev=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{if(prev)prev(sh);Object.assign(sh.uniforms,own||GROUND.u);
    sh.vertexShader='attribute vec4 gEdge;attribute float gKeep;varying vec4 vEdge;varying float vKeep;varying vec3 vGp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEdge=gEdge;vKeep=gKeep;vGp=position;');
    sh.fragmentShader=`varying vec4 vEdge;varying float vKeep;varying vec3 vGp;
uniform vec3 gGrassA,gGrassB,gSand,gBank,gPath,gRock,gBed;uniform float gMtn;
float gH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1,0)),f.x),mix(gH(i+vec2(0,1)),gH(i+vec2(1,1)),f.x),f.y);}
`+sh.fragmentShader.replace('#include <color_fragment>',`
 {vec2 p=vGp.xz;float n=gN(p*.9)-.5,n2=gN(p*2.7)-.5,w=n*.5+n2*.22;
  float e=max(.07,length(fwidth(p))*.9);
  float alt=sin(p.x*.32+sin(p.y*.21)*1.6)*sin(p.y*.3+sin(p.x*.17));
  vec3 g=mix(gGrassB,gGrassA,smoothstep(.02,.28,alt+n2*.12));
  g=mix(g,gPath,1.-smoothstep(-e,e,vEdge.y+w*.45));
  vec3 sand=gSand*(1.-.035*n2)*mix(vec3(.86,.83,.8),vec3(1.),smoothstep(-.12,.34,vGp.y+n*.12));
  g=mix(g,sand,smoothstep(-e,e,vEdge.x+w));
  float inR=1.-smoothstep(10.,12.,vEdge.x);
  g=mix(g,gBank,(1.-smoothstep(-e,e,vEdge.z-1.22+w*.35))*inR);
  g=mix(g,gBed,(1.-smoothstep(-e,e,vEdge.z-.2))*inR);
  if(gMtn<.5)g=mix(g,gRock,smoothstep(.02,.34,vEdge.w+w*.2)*step(.02,vEdge.w));
  else if(vEdge.w>.05){float tr=1.-smoothstep(-e,e,vEdge.y+w*.45);
   vec3 rk=mix(vec3(.50,.49,.47),vec3(.64,.62,.58),smoothstep(-.3,.3,n+n2*.8));rk*=.93+.07*sin(vEdge.w*5.+n*4.);
   g=mix(g,mix(rk,gPath*.86,tr),smoothstep(3.6,5.4,vEdge.w+w*2.6));
   g=mix(g,mix(vec3(.95,.97,1.),gPath,tr*.75),smoothstep(9.3,10.1,vEdge.w+w*1.8));}
  diffuseColor.rgb*=mix(g,vColor,smoothstep(.25,.75,vKeep));}`);};
  m.extensions={derivatives:true};
  if(own)return m;return GROUND.mat=m;
}
/* 다듬은 경계가 원래 규칙(terTypeAt)과 다른 곳 = 사용자가 바꾼 땅 */
function groundKeep(x,z,h,t,e){
  if(t===4&&!(e[3]>.15))return 1;if(t===3&&e[1]>.02)return 1;if(t===2&&e[2]>1.4)return 1;if(t===1&&e[0]<-.05&&h>LAND-1.2)return 1;return 0;}
function groundEdges(x,z){return[islandR(x,z)-CUR.R,Math.min(CUR.home?Math.hypot(x,z)-5.2:99,CUR.mt?trailD(x,z):99,Math.max(Math.abs(x)-1.3,5-z,z-CUR.pier0-1)),
  ringLand(x,z)?99:Math.min(99,CUR.river.length?riverD(x,z)-2:99,pondD(x,z)-(CUR.pond?CUR.pond.r:0)),CUR.cone?coneH(x,z):CUR.mt?mtH(x,z):0];}
function groundColors(){GROUND.u.gMtn.value=CUR.mt?1:0;
  const sk=seasonKey(),L=SEASON_LOOK[sk],pal=CUR.palette||{},u=GROUND.u,g=pal.grass||L.grass;
  u.gGrassA.value.setHex(g[0]);u.gGrassB.value.setHex(g[1]);u.gSand.value.setHex(pal.sand||L.sand);u.gBank.value.setHex(pal.bank||0xc7a77a);
  u.gPath.value.setHex(sk==='wi'&&!pal.sand?0xdcd4c4:pal.path||0xe9d5a6);u.gRock.value.setHex(pal.rock||0x6a5a5a);}
function groundUpdate(cx,cz,R){
  const geo=IS.ter.geometry,pos=geo.attributes.position,n=pos.count;let E=geo.attributes.gEdge,K=geo.attributes.gKeep;const all=!E;
  if(all){E=new THREE.Float32BufferAttribute(new Float32Array(n*4),4);K=new THREE.Float32BufferAttribute(new Float32Array(n),1);geo.setAttribute('gEdge',E);geo.setAttribute('gKeep',K);if(IS.terC&&IS.terC.E){E.array.set(IS.terC.E);K.array.set(IS.terC.K);return;}}
  for(let i=0;i<n;i++){const x=pos.getX(i),z=pos.getZ(i);if(!all&&(Math.abs(x-cx)>R||Math.abs(z-cz)>R))continue;
    const e=groundEdges(x,z);E.setXYZW(i,...e);K.setX(i,groundKeep(x,z,pos.getY(i),IS.terType[i],e));}
  if(all&&RG.ter[CUR.id]&&!IS.terC)Object.assign(RG.ter[CUR.id],{E:E.array.slice(),K:K.array.slice()});
  E.needsUpdate=K.needsUpdate=true;}
{const _b=buildWorld;buildWorld=function(id){const r=_b(id);if(IS.ter){groundUpdate();groundColors();IS.ter.material=groundMat();}return r;};
 const _r=refreshTerrain;refreshTerrain=function(cx,cz,R){_r(cx,cz,R);if(IS.ter&&IS.ter.geometry.attributes.gEdge){groundUpdate(cx,cz,R);groundColors();}};
 const _s=applySeason;applySeason=function(){_s();if(IS.ready&&IS.ter)groundColors();};}
