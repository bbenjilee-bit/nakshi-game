'use strict';
/* ================= 가구 ================= */
const FURN={
  chair:{name:'나무 의자',c:'#c89466',price:60,need:{log:1,branch:2}},
  table:{name:'나무 탁자',c:'#b07a44',price:90,need:{log:2,branch:1}},
  bed:{name:'침대',c:'#7ac0e8',price:150,need:{log:3,fiber:6},desc:'E로 자면 다음 날 아침이 돼요.'},
  shelf:{name:'책장',c:'#9a6a42',price:120,need:{log:3,branch:2}},
  lamp:{name:'조개 램프',c:'#f6d3b8',price:80,need:{shell:3,branch:1},glow:true},
  plant:{name:'화분',c:'#5fbd52',price:50,need:{herb:2,stone:1}},
  rug:{name:'둥근 러그',c:'#e8a0a8',price:60,need:{fiber:8},flat:true},
  stool:{name:'통나무 의자',c:'#8a5a32',price:30,need:{log:1}},
  radio:{name:'라디오',c:'#e8705c',price:200},teddy:{name:'곰 인형',c:'#c8905a',price:200},mirror:{name:'거울',c:'#bfe8f5',price:220},
  globe:{name:'지구본',c:'#55b6e6',price:220},fishpic:{name:'물고기 액자',c:'#f2d04a',price:200},anchor:{name:'닻 장식',c:'#6a7a86',price:240},
  clock:{name:'괘종시계',c:'#8a5a32',price:260},bugcase:{name:'곤충 표본함',c:'#d8c8a0',price:220},telescope:{name:'망원경',c:'#c9d1d6',price:300}
};
const FURN_RECIPES=Object.entries(FURN).filter(([,f])=>f.need).map(([id,f])=>({id:'f_'+id,name:f.name,desc:f.desc||'집 안에 놓을 수 있는 가구예요.',need:f.need,repeat:true,furn:id,make:()=>giveOrDrop('furn',1,{id},IS.pl.g.position.x,IS.pl.g.position.z)}));
const WALLS=[0xfff1d6,0xd8ecf6,0xf8d8d8,0xe0f0d0,0xe8dcf4],FLOORS=[[0xd8b483,0xc9a272],[0xe8e0d0,0xd8cfbe],[0x9ac8a8,0x8abb98],[0xd09aa0,0xc08a90],[0x8a6a4a,0x7a5a3a]];
const HOUSE_LV=[{n:6,price:0},{n:8,price:1500,need:{log:10,stone:10}},{n:10,price:5000,need:{log:20,ore:10}}];
const TILE=1.4;
// 방 여러 개: 방마다 벽지 · 바닥과 놓인 물건이 따로예요. 옆벽의 문으로 다음 방에 가요.
const ROOM_NAMES=['거실','침실','작업실','수족관 방','손님방'];
const ROOM_LV=[{price:0},{price:2500,need:{log:15,stone:10}},{price:6000,need:{log:25,ore:10}},{price:12000,need:{log:40,ore:20}},{price:20000,need:{log:60,ore:30,shell:20}}];
function roomStyle(r){S.house.styles=S.house.styles||[];if(!S.house.styles[r])S.house.styles[r]=r===0?{wall:S.house.wall,floor:S.house.floor}:{wall:r%WALLS.length,floor:(r*2)%FLOORS.length};return S.house.styles[r];}
const roomCount=()=>S.house.rooms||1;
const _jong=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return c<0||c>11171?0:c%28;};
const roomRo=w=>w+(_jong(w)&&_jong(w)!==8?'으로':'로'),roomIe=w=>w+(_jong(w)?'이에요':'예요');

function buildFurnMesh(it){
  const M=IS.M,g=new THREE.Group(),L=(c,o)=>lam(c,o);
  const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  const cyl=(r1,r2,h,m,x,y,z,s=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,y,z);g.add(o);return o;};
  const sph=(r,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.position.set(x,y,z);g.add(o);return o;};
  if(it.k==='fish'){const glass=L(0xbfeaf5,{transparent:true,opacity:.28});box(1.1,.08,.7,M.wood2,0,.04,0);box(1.05,.75,.65,glass,0,.45,0);box(1,.55,.6,L(0x55c8e0,{transparent:true,opacity:.35}),0,.36,0);
    const f=buildFish(FISHBY[it.d.sp],Math.min(it.d.cm,60));const sz=new THREE.Box3().setFromObject(f).getSize(new THREE.Vector3());const s=.8/Math.max(sz.x,sz.y,sz.z,.01);f.scale.multiplyScalar(s);f.position.y=.42;f.rotation.y=Math.PI/2;g.add(f);g.userData.swim=f;}
  else if(it.k==='bug'){box(.7,.06,.7,M.wood2,0,.03,0);box(.66,.6,.66,L(0xe0f4f8,{transparent:true,opacity:.3}),0,.36,0);const b=makeBugMesh(BUGBY[it.d.id]);b.position.y=.4;g.add(b);g.userData.flap=b;}
  else if(it.k==='fruit'){const f=sph(.22,M.fruit[it.k]||L(ITEMS[it.k].col),0,.22,0);}
  else{const id=it.d.id,c=new THREE.Color(FURN[id].c).getHex(),m=L(c);
    switch(id){
      case'chair':box(.7,.1,.7,m,0,.5,0);box(.7,.7,.1,m,0,.9,-.3);for(const [x,z] of[[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]])box(.08,.5,.08,M.wood2,x,.25,z);break;
      case'table':cyl(.6,.6,.1,m,0,.75,0,20);cyl(.08,.12,.7,M.wood2,0,.37,0);cyl(.35,.35,.05,M.wood2,0,.03,0);break;
      case'bed':box(1.2,.35,1.9,M.wood,0,.2,0);box(1.1,.2,1.8,M.white,0,.45,0);box(1.12,.12,1.2,m,0,.6,.3);box(.8,.15,.4,M.white,0,.62,-.65);box(1.2,.8,.1,M.wood2,0,.5,-.95);break;
      case'shelf':box(1.1,1.6,.4,m,0,.8,0);for(let i=0;i<3;i++){box(1,.04,.36,M.wood,0,.35+i*.45,.02);for(let k=0;k<4;k++)box(.12,.3,.25,L([0xe8705c,0x55b6e6,0xf2d04a,0x7ac7a8][(i+k)%4]),-.35+k*.2,.52+i*.45,.03);}break;
      case'lamp':{cyl(.18,.25,.1,M.wood2,0,.05,0);cyl(.04,.04,.7,M.wood2,0,.4,0);const sh=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10,0,Math.PI*2,0,Math.PI/2),glowMat(c,0xffd8a0));sh.position.y=.75;g.add(sh);g.userData.light=true;break;}
      case'plant':cyl(.25,.2,.4,L(0xd07a5a),0,.2,0);sph(.35,M.leaf[0],0,.65,0);sph(.22,M.leaf[1],.18,.85,.05);sph(.1,M.herb,-.15,.8,.2);break;
      case'rug':cyl(.65,.65,.03,m,0,.015,0,28);cyl(.45,.45,.035,L(0xfff1d6),0,.02,0,28);break;
      case'stool':cyl(.3,.32,.5,m,0,.25,0,14);cyl(.29,.29,.02,L(0xe8c890),0,.51,0,14);break;
      case'radio':box(.6,.4,.3,m,0,.2,0);cyl(.1,.1,.05,M.dark,-.15,.22,.16).rotation.x=Math.PI/2;box(.02,.4,.02,M.iron,.2,.55,0);break;
      case'teddy':sph(.25,m,0,.25,0);sph(.18,m,0,.58,0);sph(.07,m,-.14,.72,0);sph(.07,m,.14,.72,0);sph(.03,M.dark,-.06,.6,.16);sph(.03,M.dark,.06,.6,.16);break;
      case'mirror':box(.7,1.4,.08,M.wood2,0,.75,0);box(.6,1.2,.02,L(0xd8f2fa,{emissive:0x203038}),0,.78,.05);break;
      case'globe':cyl(.2,.25,.08,M.wood2,0,.04,0);cyl(.03,.03,.4,M.wood2,0,.25,0);sph(.28,m,0,.6,0);break;
      case'fishpic':box(.9,.7,.06,M.wood,0,.9,-.4);box(.8,.6,.02,L(0xbfeaf5),0,.9,-.36);{const f=buildFish(FISHBY.mackerel,40);f.scale.setScalar(.9);f.rotation.y=Math.PI/2;f.position.set(0,.9,-.33);g.add(f);}box(.1,.9,.1,M.wood2,0,.45,-.42);break;
      case'anchor':cyl(.05,.05,1,m,0,.6,0);box(.5,.06,.06,m,0,.95,0);{const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.05,6,16,Math.PI),m);t.rotation.z=Math.PI;t.position.y=.4;g.add(t);}break;
      case'clock':box(.5,1.6,.35,m,0,.8,0);cyl(.18,.18,.03,M.white,0,1.3,.19).rotation.x=Math.PI/2;box(.04,.4,.02,M.gold,0,.6,.19);break;
      case'bugcase':box(.9,.6,.12,M.wood,0,.8,-.35);box(.8,.5,.02,L(0xf8f4e8),0,.8,-.28);for(let k=0;k<3;k++)sph(.06,L([0xf6c445,0x3f8cff,0xe0482f][k]),-.25+k*.25,.8,-.26);box(.1,.5,.1,M.wood2,0,.25,-.35);break;
      case'telescope':for(let k=0;k<3;k++){const l=cyl(.03,.03,.8,M.wood2,Math.sin(k*2.1)*.2,.38,Math.cos(k*2.1)*.2);l.rotation.z=Math.sin(k*2.1)*.25;}{const t=cyl(.08,.12,.9,m,0,.85,0);t.rotation.x=-.8;}break;
      default:box(.6,.6,.6,m,0,.3,0);
    }}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}

/* ================= 집 안 ================= */
function buildInterior(){
  if(IS.isc){IS.isc.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x3a2f28);
  const cam=new THREE.PerspectiveCamera(40,16/9,.1,200);
  sc.add(new THREE.HemisphereLight(0xfff6e8,0x8a6a4a,.6));
  const dl=new THREE.DirectionalLight(0xfff0d8,.55);dl.position.set(6,12,10);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sc.add(dl);
  const warm=new THREE.PointLight(0xffd8a0,.5,20);warm.position.set(0,3.5,0);sc.add(warm);
  const N=HOUSE_LV[S.house.lv].n,half=N*TILE/2;
  const fg=new THREE.PlaneGeometry(N*TILE,N*TILE,N,N);fg.rotateX(-Math.PI/2);const RS=roomStyle(IS.room||0),fc=[],F2=FLOORS[RS.floor],pc=new THREE.Color();
  const fpos=fg.attributes.position;for(let i=0;i<fpos.count;i++)fc.push(0,0,0);fg.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));
  const nf=fg.toNonIndexed();const ca=nf.attributes.color;for(let i=0;i<ca.count/6;i++){const gx=i%N,gz=Math.floor(i/N);pc.setHex(F2[(gx+gz)%2]);for(let k=0;k<6;k++)ca.setXYZ(i*6+k,pc.r,pc.g,pc.b);}
  const floor=new THREE.Mesh(nf,new THREE.MeshLambertMaterial({vertexColors:true}));floor.receiveShadow=true;sc.add(floor);
  const wm=new THREE.MeshLambertMaterial({color:WALLS[RS.wall]}),trim=new THREE.MeshLambertMaterial({color:0xc89466});
  const wall=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,3.2,.2),wm);m.position.set(x,1.6,z);m.rotation.y=ry;m.receiveShadow=true;sc.add(m);const t=new THREE.Mesh(new THREE.BoxGeometry(w,.25,.24),trim);t.position.set(x,.12,z);t.rotation.y=ry;sc.add(t);};
  wall(N*TILE+.4,0,-half-.1,0);wall(N*TILE,-half-.1,0,Math.PI/2);wall(N*TILE,half+.1,0,Math.PI/2);
  const win=new THREE.Mesh(new THREE.BoxGeometry(1.4,1,.05),new THREE.MeshLambertMaterial({color:0x9fdcf2,emissive:0x203040}));win.position.set(-half*.4,1.9,-half+.02);sc.add(win);IS.iwin=win;
  const win2=win.clone();win2.position.x=half*.4;sc.add(win2);IS.iwin2=win2;
  const mat=new THREE.Mesh(new THREE.BoxGeometry(1.2,.03,.7),new THREE.MeshLambertMaterial({color:0x7ac0a0}));mat.position.set(0,.02,half-.4);sc.add(mat);
  Object.assign(IS,{isc:sc,icam:cam,ihalf:half,iN:N,iobjs:[],isolids:[]});sizeIsland();
  IS.iobjs.push({kind:'exit',x:0,z:half-.4,alive:true});
  const room=IS.room||0,dm=new THREE.MeshLambertMaterial({color:0x9a6a42}),dk=new THREE.MeshLambertMaterial({color:0xf6c445});
  for(const [sd,to] of[[-1,room-1],[1,room+1]]){if(to<0||to>=roomCount())continue;
    const d=new THREE.Mesh(new THREE.BoxGeometry(.12,2.2,1.1),dm);d.position.set(sd*(half-.02),1.1,0);sc.add(d);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),dk);kn.position.set(sd*(half-.1),1.1,.35);sc.add(kn);
    IS.iobjs.push({kind:'roomdoor',to,x:sd*(half-.5),z:0,alive:true});}
  for(const it of S.house.items)if((it.room||0)===room)addPlaced(it);
}
function tileCenter(gx,gz){const h=IS.ihalf;return{x:-h+TILE*(gx+.5),z:-h+TILE*(gz+.5)};}
function addPlaced(it){const m=buildFurnMesh(it);const c=tileCenter(it.gx,it.gz);m.position.set(c.x,0,c.z);m.rotation.y=(it.rot||0)*Math.PI/2;IS.isc.add(m);
  const flat=it.k==='furn'&&FURN[it.d.id].flat;IS.iobjs.push({kind:'placed',it,mesh:m,x:c.x,z:c.z,alive:true,col:flat?0:.55});}
const spaceItems=()=>IS.inHotel?hotelSpace(IS.hotelSi).items:S.house.items;
function placeFromPocket(i){
  const s=S.pocket[i];const P=IS.pl.g.position,a=IS.pl.g.rotation.y;const tx=P.x+Math.sin(a)*1.2,tz=P.z+Math.cos(a)*1.2;
  const gx=Math.floor((tx+IS.ihalf)/TILE),gz=Math.floor((tz+IS.ihalf)/TILE);
  if(gx<0||gz<0||gx>=IS.iN||gz>=IS.iN||gz===IS.iN-1&&Math.abs(gx-(IS.iN-1)/2)<1){toast('여기에는 놓을 수 없어요. 방 안쪽을 보고 서 주세요.');return false;}
  const isFlat=s.k==='furn'&&FURN[s.d.id].flat;
  if(spaceItems().some(o=>(IS.inHotel||(o.room||0)===(IS.room||0))&&o.gx===gx&&o.gz===gz&&!(isFlat||o.k==='furn'&&FURN[o.d.id].flat))){toast('그 자리에는 이미 뭔가 있어요');return false;}
  const it=slotTake(i,1);const rec={k:it.k,d:it.d,gx,gz,room:IS.room||0,rot:Math.round((a+Math.PI)/(Math.PI/2))%4};spaceItems().push(rec);addPlaced(rec);playAnim('pick');sfx('craft');
  toast(`${itemName(it)}${josa(itemName(it),'을','를').slice(-1)} 놓았어요`);return true;
}
function openPlaced(o){
  const it=o.it,name=itemName(it),isBed=it.k==='furn'&&it.d.id==='bed';
  openModal(`<h2>${name}</h2>${isBed?'<p>푹 자고 나면 다음 날 아침 6시가 되고 체력이 가득 차요.</p>':''}<div class="btns">${isBed?'<button class="btn primary" id="mSleep">자기</button>':''}<button class="btn" id="mRot">돌리기</button><button class="btn" id="mBack">주머니에 넣기</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mRot').onclick=()=>{it.rot=((it.rot||0)+1)%4;o.mesh.rotation.y=it.rot*Math.PI/2;save();closeModal();};
  $('#mBack').onclick=()=>{if(!freeSlots()){toast('주머니가 가득 찼어요');return;}invAdd(it.k,1,it.d);spaceItems().splice(spaceItems().indexOf(it),1);IS.isc.remove(o.mesh);IS.iobjs.splice(IS.iobjs.indexOf(o),1);save();renderPocket();closeModal();};
  if(isBed)$('#mSleep').onclick=()=>{closeModal();sleep();};
}
function sleep(){
  fade(()=>{const next=S.clock>=360;S.clock=360;if(next){S.day++;onNewDay();}S.hp=maxHp();save();updHud();toast('푹 잤다! 아침 6시예요. 체력이 가득 찼어요.');},700);
}
function enterHouse(){
  fade(()=>{
    IS.room=0;buildInterior();IS.mode='interior';CURVE_U.value=0;IS.outPos={x:IS.pl.g.position.x,z:IS.pl.g.position.z};
    IS.sc.remove(IS.pl.g);IS.isc.add(IS.pl.g);IS.pl.g.position.set(0,0,IS.ihalf-1);IS.pl.g.rotation.y=Math.PI;
    $('#labels').style.visibility='hidden';$('#interiorBar').hidden=false;renderPocket();
    toast('집 안이에요. 주머니의 가구 · 물고기 · 곤충을 “방에 배치하기”로 놓을 수 있어요.');
  },450);
}
function exitHouse(){
  fade(()=>{
    IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';CURVE_U.value=CURVE;
    const d=IS.objs.find(o=>o.kind==='door');IS.pl.g.position.set(d.x,LAND,d.z+.6);IS.pl.g.rotation.y=0;
    $('#labels').style.visibility='';$('#interiorBar').hidden=true;
    if(IS.needRebuild){IS.needRebuild=false;const p={...IS.pl.g.position};buildWorld('home');IS.pl.g.position.set(p.x,p.y,p.z);}
    renderPocket();
  },450);
}
function goRoom(to){
  fade(()=>{const from=IS.room||0;IS.isc.remove(IS.pl.g);IS.room=to;buildInterior();IS.isc.add(IS.pl.g);
    const sd=to>from?-1:1;IS.pl.g.position.set(sd*(IS.ihalf-1.2),0,0);IS.pl.g.rotation.y=sd<0?Math.PI/2:-Math.PI/2;
    toast(`${roomIe(ROOM_NAMES[to])} (${to+1}/${roomCount()}번째 방)`);renderPocket();},350);
}
function cycleRoom(kind){if(IS.inHotel){cycleHotel(kind);return;}const st=roomStyle(IS.room||0);if(kind==='wall')st.wall=(st.wall+1)%WALLS.length;else st.floor=(st.floor+1)%FLOORS.length;if((IS.room||0)===0){S.house.wall=st.wall;S.house.floor=st.floor;}save();
  const p={...IS.pl.g.position},r=IS.pl.g.rotation.y;IS.isc.remove(IS.pl.g);buildInterior();IS.isc.add(IS.pl.g);IS.pl.g.position.set(p.x,p.y,p.z);IS.pl.g.rotation.y=r;}
function updInterior(dt){
  const P=IS.pl.g.position,h=IS.ihalf;
  const hx=IS.inMuseum&&IS.ihx?IS.ihx:h;P.x=clamp(P.x,-hx+.4,hx-.4);P.z=clamp(P.z,-h+.4,h-.2);P.y=0;
  const glow=isNight()||hourNow()<6.5||hourNow()>18.5;
  IS.iwin.material.emissive.setHex(glow?0x101830:0x406070);IS.iwin.material.color.setHex(glow?0x283868:0x9fdcf2);
  for(const o of IS.iobjs){if(o.mesh&&o.mesh.userData.swim){const f=o.mesh.userData.swim;f.position.x=Math.sin(IS.t*.8+o.x)*.2;f.rotation.y=Math.PI/2+Math.cos(IS.t*.8+o.x)*.4;}
    if(o.mesh&&o.mesh.userData.flap){for(const w of o.mesh.userData.flap.userData.wings)w.rotation.z=w.userData.sd*Math.sin(IS.t*10+o.z)*.6;}}
  if(IS.inMuseum){updMuseum(dt);museumCam(dt);return;}
  const N=IS.iN;IS.icam.position.lerp(new THREE.Vector3(P.x*.4,N*1.15+2,h+N*.85+2),Math.min(1,dt*4));IS.icam.lookAt(P.x*.4,0,0);
}
