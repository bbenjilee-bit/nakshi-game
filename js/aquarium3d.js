'use strict';
/* ================= 3D 수조 ================= */
// 낚시 클로즈업과 같은 물고기 모델(가벼운 버전)이 유리 수조 안을 헤엄쳐요.
const AQ3={ready:false,fish:new Map(),texCache:new Map(),food:[],bubbles:[],weeds:[],t:0};
const AQB={x:8.2,yl:.6,yh:6.6,z:2.2};
function aq3Init(){
  if(AQ3.ready||!window.THREE)return;
  const cv=$('#aq3');const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0xf3e3c4);sc.fog=new THREE.FogExp2(0x2a7fa8,.012);
  const cam=new THREE.PerspectiveCamera(38,16/9,.1,100);cam.position.set(0,3.7,17.5);cam.lookAt(0,3.4,0);
  if(CU.ready&&CU.sc.environment)sc.environment=CU.sc.environment;else{cuInit();if(CU.sc)sc.environment=CU.sc.environment;}
  sc.add(new THREE.HemisphereLight(0xcfeeff,0x6a8a7a,.55));const top=new THREE.DirectionalLight(0xfff6e0,1.1);top.position.set(2,12,6);sc.add(top);
  const fill=new THREE.DirectionalLight(0x9fd8ff,.4);fill.position.set(-6,3,8);sc.add(fill);
  const L=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
  // 방 · 받침대
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(60,30),L(0xf1dfbd));wall.position.set(0,6,-6);sc.add(wall);
  // 수조 양옆 벽에 걸린 물고기 그림
  [['carp','goldcarp','#f6e7c8'],['tuna','clownfish','#d8eef2']].forEach(([a,b,bg],k)=>{
    const cv=document.createElement('canvas');cv.width=512;cv.height=384;const c=cv.getContext('2d');
    const gr=c.createLinearGradient(0,0,0,384);gr.addColorStop(0,bg);gr.addColorStop(1,k?'#9fd0e0':'#e8c890');c.fillStyle=gr;c.fillRect(0,0,512,384);
    c.globalAlpha=.25;c.fillStyle='#fff';for(let i=0;i<14;i++){c.beginPath();c.arc(40+Math.random()*440,40+Math.random()*300,4+Math.random()*10,0,7);c.fill();}c.globalAlpha=1;
    const spA=FISHBY[a]||FISH[3],spB=FISHBY[b]||FISH[10];
    try{drawFish(c,spA,k?300:210,k?160:150,k?250:230,k?-1:1,0);drawFish(c,spB,k?170:330,k?270:260,k?120:150,k?1:-1,1.2);}catch(e){}
    c.strokeStyle='rgba(60,90,110,.35)';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(20,330+i*14);for(let x=20;x<500;x+=20)c.lineTo(x,330+i*14+Math.sin(x*.05+i)*5);c.stroke();}
    const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;
    const g=new THREE.Group();const fr=new THREE.Mesh(new THREE.BoxGeometry(4.6,3.6,.18),L(0x8a5a32));g.add(fr);
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(4.1,3.1),new THREE.MeshBasicMaterial({map:tex}));pic.position.z=.1;g.add(pic);
    g.position.set((k?1:-1)*11.6,4.4,-5.85);g.rotation.z=(k?-1:1)*.02;sc.add(g);});
  const desk=new THREE.Mesh(new THREE.BoxGeometry(19.5,1.2,6),L(0x9a6a42));desk.position.set(0,-.35,0);sc.add(desk);
  // 물 · 바닥 · 뒷면
  const back=new THREE.Mesh(new THREE.PlaneGeometry(AQB.x*2,7.4),new THREE.MeshBasicMaterial({color:0x1d6f99}));back.position.set(0,3.5,-AQB.z-.01);sc.add(back);
  const bgG=new THREE.PlaneGeometry(AQB.x*2,7.4,1,8);const bc=[];for(let i=0;i<bgG.attributes.position.count;i++){const y=bgG.attributes.position.getY(i);const c=new THREE.Color(0x0e4d70).lerp(new THREE.Color(0x4fb8d8),(y+3.7)/7.4);bc.push(c.r,c.g,c.b);}
  bgG.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));const bgm=new THREE.Mesh(bgG,new THREE.MeshBasicMaterial({vertexColors:true}));bgm.position.set(0,3.5,-AQB.z);sc.add(bgm);
  const sandG=new THREE.PlaneGeometry(AQB.x*2,AQB.z*2,40,10);sandG.rotateX(-Math.PI/2);const sp=sandG.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),z=sp.getZ(i);sp.setY(i,.25+Math.sin(x*.7)*.12+Math.sin(z*1.3+x*.3)*.06+(z<-1?.3:0));}
  sandG.computeVertexNormals();const sand=new THREE.Mesh(sandG,L(0xe4cf9a));sc.add(sand);
  for(let i=0;i<40;i++){const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.08+Math.random()*.12,0),L([0xb8a27a,0xd8c8a0,0x8f7a56,0xe8b0a0][i%4]));p.position.set(rand(-AQB.x+.3,AQB.x-.3),.35,rand(-AQB.z+.2,AQB.z-.2));sc.add(p);}
  for(const [x,z,s,c] of[[-5,-1.2,1.3,0x8a949a],[-3.8,-1.5,.9,0x9aa4aa],[4.6,-1.3,1.1,0x7a6a5a],[6.5,-1,.7,0x8a949a]]){const r=new THREE.Mesh(new THREE.IcosahedronGeometry(s,1),L(c));r.scale.y=.6;r.position.set(x,.4,z);sc.add(r);}
  // 물풀
  const wm=L(0x3f9a52,{roughness:.6});
  for(let i=0;i<14;i++){const g=new THREE.Group();const n=8,h=1.6+Math.random()*3.2;const segs=[];
    for(let j=0;j<n;j++){const m=new THREE.Mesh(new THREE.SphereGeometry(.14-j*.008,8,6),j%2?wm:L(0x4fae5c,{roughness:.6}));m.scale.set(1,2.2,.55);g.add(m);segs.push(m);}
    g.position.set(rand(-AQB.x+.6,AQB.x-.6),.3,rand(-AQB.z+.2,-.2));sc.add(g);AQ3.weeds.push({segs,h,ph:Math.random()*9});}
  // 빛줄기
  for(let i=0;i<6;i++){const ray=new THREE.Mesh(new THREE.PlaneGeometry(1.4,9),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.06,depthWrite:false,side:THREE.DoubleSide}));
    ray.position.set(-7+i*2.8,3.8,-1);ray.rotation.z=.25;sc.add(ray);AQ3.weeds.push({ray,ph:i});}
  // 유리 · 테두리 · 수면
  const glass=new THREE.Mesh(new THREE.BoxGeometry(AQB.x*2+.1,7.5,AQB.z*2+.1),new THREE.MeshPhysicalMaterial({color:0xdff6ff,transparent:true,opacity:.1,roughness:.05,clearcoat:1,side:THREE.BackSide,depthWrite:false}));glass.position.y=3.6;sc.add(glass);
  const frameM=L(0x7a5a3c);for(const y of[-.05,7.35]){const f=new THREE.Mesh(new THREE.BoxGeometry(AQB.x*2+.5,.3,AQB.z*2+.5),frameM);f.position.y=y;sc.add(f);}
  for(const x of[-AQB.x-.1,AQB.x+.1])for(const z of[-AQB.z-.1,AQB.z+.1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.22,7.4,.22),frameM);p.position.set(x,3.6,z);sc.add(p);}
  const surf=new THREE.Mesh(new THREE.PlaneGeometry(AQB.x*2,AQB.z*2,24,6),new THREE.MeshPhysicalMaterial({color:0x9fe0f5,transparent:true,opacity:.35,roughness:.1,clearcoat:1,side:THREE.DoubleSide}));
  surf.rotation.x=-Math.PI/2;surf.position.y=6.9;sc.add(surf);AQ3.surf=surf;
  // 공기 방울 장치
  const pump=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,.4,10),L(0x6a6a72));pump.position.set(AQB.x-.7,.5,-1.2);sc.add(pump);
  AQ3.ring=new THREE.Mesh(new THREE.TorusGeometry(1,.04,6,32),new THREE.MeshBasicMaterial({color:0xf8d24c}));AQ3.ring.visible=false;sc.add(AQ3.ring);
  AQ3.bubGeo=new THREE.SphereGeometry(.06,8,6);AQ3.bubMat=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.45,roughness:0,clearcoat:1});
  AQ3.foodGeo=new THREE.SphereGeometry(.07,6,4);AQ3.foodMat=L(0xd98a3a);
  Object.assign(AQ3,{R,sc,cam,cv,ready:true});
  new ResizeObserver(aq3Fit).observe(cv);
  const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,cam);
    let hit=null,bd=1e9;for(const [id,a] of AQ3.fish){const d=ray.ray.distanceToPoint(a.g.position);if(d<a.len*.45&&d<bd){bd=d;hit=id;}}
    if(hit){AQ.sel=hit;renderAqPanel();}else{const p=new THREE.Vector3();ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),0),p);if(Math.abs(p.x)<AQB.x)aq3Feed(p.x);}});
}
function aq3Fit(){if(!AQ3.ready)return;const r=AQ3.cv.getBoundingClientRect();if(r.width<10)return;AQ3.R.setSize(r.width,r.width*9/16,false);AQ3.cam.aspect=16/9;AQ3.cam.updateProjectionMatrix();}
const aqLen=cm=>clamp(.75+Math.log2(Math.max(cm,4)/8)*.62,.6,3.4);
function aq3Sync(){
  if(!AQ3.ready)return;const ids=new Set(S.tank.map(f=>f.id));
  for(const [id,a] of AQ3.fish)if(!ids.has(id)){AQ3.sc.remove(a.g);a.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});AQ3.fish.delete(id);}
  for(const f of S.tank)if(!AQ3.fish.has(f.id)){
    const sp=FISHBY[f.sp];const key=sp.id;let tex=AQ3.texCache.get(key);
    const q=hqFish(sp,f.cm,{nu:56,nv:26,texK:.5,tex});if(!tex)AQ3.texCache.set(key,q.tex);
    const total=q.S.L+q.tailLen,len=aqLen(f.cm),k=len/total;
    const g=new THREE.Group();q.inner.position.z=(q.tailLen)/2;g.add(q.inner);g.scale.setScalar(k);AQ3.sc.add(g);
    const a={q,g,len,x:rand(-AQB.x+len,AQB.x-len),y:rand(AQB.yl+len*.3,AQB.yh-.4),z:rand(-AQB.z+.6,AQB.z-.6),tx:0,ty:0,tz:0,wait:0,spd:rand(.8,1.6),ph:Math.random()*9,yaw:Math.random()*6};
    a.tx=a.x;a.ty=a.y;a.tz=a.z;AQ3.fish.set(f.id,a);}
}
function aq3Feed(x){for(let i=0;i<6;i++)AQ3.food.push({m:(()=>{const m=new THREE.Mesh(AQ3.foodGeo,AQ3.foodMat);m.position.set(x+rand(-.8,.8),6.8,rand(-1,1));AQ3.sc.add(m);return m;})(),life:7});sfx('pop');}
function aq3Update(dt){
  if(!AQ3.ready)return;AQ3.t+=dt;const t=AQ3.t;
  for(const [id,a] of AQ3.fish){
    let tx=a.tx,ty=a.ty,tz=a.tz,spd=a.spd;
    if(AQ3.food.length){let best=null,bd=1e9;for(const p of AQ3.food){const d=a.g.position.distanceTo(p.m.position);if(d<bd){bd=d;best=p;}}tx=best.m.position.x;ty=best.m.position.y;tz=best.m.position.z;spd*=2.2;
      if(bd<a.len*.5){AQ3.sc.remove(best.m);AQ3.food.splice(AQ3.food.indexOf(best),1);}}
    else if(Math.hypot(a.tx-a.x,a.ty-a.y,a.tz-a.z)<.3){a.wait-=dt;if(a.wait<=0){a.tx=rand(-AQB.x+a.len*.7,AQB.x-a.len*.7);a.ty=rand(AQB.yl+a.len*.25,AQB.yh-.3);a.tz=rand(-AQB.z+.5,AQB.z-.5);a.wait=rand(.3,2.5);}}
    const dx=tx-a.x,dy=ty-a.y,dz=tz-a.z,d=Math.hypot(dx,dy,dz);let moving=0;
    if(d>.15){a.x+=dx/d*spd*dt;a.y+=dy/d*spd*dt*.6;a.z+=dz/d*spd*dt;moving=1;const want=Math.atan2(dx,dz);let dd=want-a.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));a.yaw+=dd*Math.min(1,dt*3);}
    a.g.position.set(a.x,a.y+Math.sin(t*1.3+a.ph)*.05,a.z);a.g.rotation.set(-dy/(d+.5)*.4,a.yaw,0);
    hqDeform(a.q,t+a.ph,(.05+.06*moving)*(a.q.S.L>5?1.5:1),4+3*moving*(spd/a.spd));
  }
  for(let i=AQ3.food.length-1;i>=0;i--){const p=AQ3.food[i];p.m.position.y=Math.max(.45,p.m.position.y-dt*.7);p.m.position.x+=Math.sin(t*2+i)*dt*.2;if(p.m.position.y<=.45){p.life-=dt;if(p.life<=0){AQ3.sc.remove(p.m);AQ3.food.splice(i,1);}}}
  if(Math.random()<dt*6){const m=new THREE.Mesh(AQ3.bubGeo,AQ3.bubMat);m.position.set(AQB.x-.7+rand(-.1,.1),.7,-1.2);m.scale.setScalar(.5+Math.random());AQ3.sc.add(m);AQ3.bubbles.push(m);}
  for(let i=AQ3.bubbles.length-1;i>=0;i--){const b=AQ3.bubbles[i];b.position.y+=dt*1.6;b.position.x+=Math.sin(t*3+i)*dt*.3;if(b.position.y>6.85){AQ3.sc.remove(b);AQ3.bubbles.splice(i,1);}}
  for(const w of AQ3.weeds){if(w.segs)w.segs.forEach((m,j)=>{const v=j/(w.segs.length-1);m.position.set(Math.sin(t*1.1+w.ph+v*2.5)*.35*v,v*w.h,0);m.rotation.z=Math.cos(t*1.1+w.ph+v*2.5)*.3*v;});
    else if(w.ray){w.ray.material.opacity=.04+.03*Math.sin(t*.7+w.ph);}}
  const sp=AQ3.surf.geometry.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,Math.sin(sp.getX(i)*1.2+t*1.5)*.05+Math.cos(sp.getY(i)*2+t)*.04);sp.needsUpdate=true;
  const sel=AQ.sel&&AQ3.fish.get(AQ.sel);AQ3.ring.visible=!!sel;if(sel){AQ3.ring.position.copy(sel.g.position);AQ3.ring.scale.setScalar(sel.len*.55);AQ3.ring.lookAt(AQ3.cam.position);}
  AQ3.cam.position.x=Math.sin(t*.12)*.6;AQ3.cam.lookAt(0,3.4,0);
}
function aq3Render(){if(AQ3.ready)AQ3.R.render(AQ3.sc,AQ3.cam);}
