'use strict';
/* ================= 3D 물고기 · 괴물 모델 ================= */
// 섬에서 보이는 물고기도 클로즈업과 같은 매끈한 모델(비늘 무늬 · 지느러미)을 써요. 실패하면 예전 단순 모델로.
const FISH_TEX=new Map();
function buildFish(sp,cm){
  if(typeof hqFish==='function'&&window.THREE){try{
    const tex=FISH_TEX.get(sp.id);const q=hqFish(sp,cm,{nu:48,nv:22,texK:.5,tex});if(!tex)FISH_TEX.set(sp.id,q.tex);
    const L=clamp(.4+cm/100*.85,.4,2.8),total=q.S.L+q.tailLen,g=new THREE.Group();q.inner.position.z=q.tailLen/2;g.add(q.inner);g.scale.setScalar(L/total);
    g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.hq=q;return g;}catch(e){}}
  return buildFishSimple(sp,cm);
}
function buildFishSimple(sp,cm){
  const g=new THREE.Group();const L=clamp(.4+cm/100*.85,.4,2.8);const k=sp.col;const mb=lam(k.b),mbe=lam(k.belly),mf=lam(k.fin);
  const sph=(m,sx,sy,sz,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);g.add(o);return o;};
  const fin=(m,w,h,x,y,z,rx=0)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(1,1,3),m);o.scale.set(.02*L+.01,h,w);o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o;};
  const eye=(z,y,r)=>{for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),IS.M.white);e.position.set(sx*L*.09,y,z);g.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(r*.55,8,6),IS.M.dark);p.position.set(sx*(L*.09+r*.5),y,z+r*.2);g.add(p);}};
  const sh=sp.shape||'basic',hh=L/(sp.asp||2.6);
  if(sh==='puffer'){const R=L*.35;sph(mb,R,R,R);sph(mbe,R*.9,R*.6,R*.9,0,-R*.35,0);for(let i=0;i<22;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/22);const s=new THREE.Mesh(new THREE.ConeGeometry(R*.08,R*.35,4),mf);
      s.position.set(Math.sin(b)*Math.cos(a)*R,Math.cos(b)*R,Math.sin(b)*Math.sin(a)*R);s.lookAt(s.position.clone().multiplyScalar(2));s.rotateX(Math.PI/2);g.add(s);}fin(mf,R*.4,R*.5,0,0,-R*1.15,Math.PI/2);eye(R*.75,R*.25,R*.17);}
  else if(sh==='sunfish'){sph(mb,L*.12,L*.42,L*.42);sph(mbe,L*.1,L*.3,L*.36,0,-L*.1,.05);fin(mf,L*.12,L*.45,0,L*.55,-L*.1);fin(mf,L*.12,L*.45,0,-L*.55,-L*.1,Math.PI);eye(L*.3,L*.08,L*.04);}
  else if(sh==='ribbon'){for(let i=0;i<12;i++){const s=sph(i%2?mb:mbe,L*.025,L*.05,L*.06,0,0,L*.45-i*L*.08);s.userData.seg=i;}fin(mf,L*.06,L*.12,0,L*.1,L*.42);eye(L*.47,L*.01,L*.015);}
  else{const flat=sh==='flat';sph(mb,flat?L*.32:L*.12,flat?hh*.25:hh*.5,L*.5);sph(mbe,flat?L*.3:L*.11,flat?hh*.2:hh*.36,L*.45,0,flat?-hh*.06:-hh*.15,0);
    fin(mf,L*.16,hh*.6,0,0,-L*.56,Math.PI/2);fin(mf,L*.18,hh*.35,0,hh*.5,-L*.05);
    if(sh==='sword'){const bl=new THREE.Mesh(new THREE.ConeGeometry(L*.03,L*.4,6),mb);bl.rotation.x=Math.PI/2;bl.position.z=L*.68;g.add(bl);}
    if(sp.beak){const bl=new THREE.Mesh(new THREE.ConeGeometry(L*.02,L*.25,5),lam(0xe55b3c));bl.rotation.x=Math.PI/2;bl.position.set(0,-hh*.1,L*.58);g.add(bl);}
    if(sp.whisk)for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,L*.25,4),mf);w.rotation.set(Math.PI/2.6,0,sx*.5);w.position.set(sx*L*.05,-hh*.2,L*.52);g.add(w);}
    eye(L*.36,hh*.12,Math.max(.03,hh*.1));}
  if(sp.pat==='glow')g.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.set(0x5a3a00);});
  return g;
}
function buildMonster(m){
  const g=new THREE.Group();const mats=[];const k=m.col;
  const L=(c,o)=>{const mm=lam(c,o);mats.push(mm);return mm;};
  const mb=L(k.b),mbe=L(k.belly),mf=L(k.fin),mt=L(0xfff8ea),mm=L(0x5a1018),me=L(k.eye,{emissive:new THREE.Color(k.eye)});
  const P={g,mats,jaw:null,segs:[],tents:[],whisk:[],kind:m.kind,light:null};
  const sph=(mat,sx,sy,sz,x=0,y=0,z=0,par=g,seg=16)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,seg,Math.round(seg*.75)),mat);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o;};
  const cone=(mat,r,h,x,y,z,par=g,seg=6)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);o.position.set(x,y,z);par.add(o);return o;};
  const teethRow=(par,n,w,y,z,dir,size)=>{for(let i=0;i<n;i++){const t=cone(mt,size*.35,size,-w/2+w*i/(n-1),y,z,par,4);t.rotation.x=dir>0?Math.PI:0;}};
  const eyes=(x,y,z,r)=>{for(const sx of[-1,1])sph(me,r,r,r,sx*x,y,z,g,10);};
  switch(m.kind){
    case 'shark':{sph(mb,1.05,1,3.2);sph(mbe,.95,.65,2.9,0,-.38,.1);const d=cone(mf,.9,1.9,0,1.55,-.3);d.scale.x=.25;d.rotation.x=-.25;
      const t1=cone(mf,.7,1.8,0,.7,-3.5);t1.scale.x=.2;t1.rotation.x=-.9;const t2=cone(mf,.5,1.2,0,-.5,-3.35);t2.scale.x=.2;t2.rotation.x=-2.3;
      for(const sx of[-1,1]){const p=cone(mf,.5,1.4,sx*1.1,-.5,.4);p.scale.z=.3;p.rotation.z=sx*1.9;}
      const TR=m.noteeth?()=>{}:teethRow;sph(mm,.7,.3,.8,0,-.35,2.45);TR(g,7,1.1,-.12,2.85,1,.32);
      const jaw=new THREE.Group();jaw.position.set(0,-.45,1.8);g.add(jaw);sph(mbe,.78,.25,1.1,0,0,.7,jaw);TR(jaw,6,1,.15,1.4,-1,.28);P.jaw=jaw;
      // 청새치 · 황새치: 창 주둥이 / 돛 지느러미 / 고래상어 점박이 / 철갑상어 갑옷 / 가아 긴 주둥이
      if(m.bill){const b=cone(mb,.16,3,0,.1,4.2,g,8);b.rotation.x=Math.PI/2;}
      if(m.sail){const sl=cone(mf,1.1,2.3,0,2,.2,g,8);sl.scale.x=.08;sl.scale.z=1.7;sl.rotation.x=-.3;}
      if(m.spots){const wm=L(0xf2f6f8);for(let i=0;i<60;i++){const z=-2.6+hash(i)*5.2,a=(hash(i+60)-.5)*2.4,rr=Math.sqrt(Math.max(0,1-(z/3.2)*(z/3.2)));if(rr<.2)continue;sph(wm,.09,.09,.09,Math.sin(a)*1.03*rr,Math.cos(a)*.98*rr,z,g,6);}
        for(let i=0;i<4;i++){const st=sph(wm,.04,.02,2.4,(i-1.5)*.35,.95,-.3,g,6);}}
      if(m.scutes){const sm=L(k.belly);for(let i=0;i<9;i++){const z=2-i*.6,rr=Math.sqrt(Math.max(0,1-(z/3.2)*(z/3.2)));const t=cone(sm,.16,.32,0,1*rr+.08,z,g,4);for(const sd of[-1,1]){const c=cone(sm,.12,.24,sd*.85*rr,.45*rr,z,g,4);c.rotation.z=-sd*1.1;}}
        for(let i=0;i<4;i++){const w=sph(mbe,.03,.03,.3,(i-1.5)*.15,-.55,2.95,g,5);w.rotation.x=.9;}}
      if(m.gar){sph(mb,.32,.24,1.6,0,-.05,3.9);sph(mbe,.28,.12,1.5,0,-.28,3.85);for(let i=0;i<10;i++)for(const sd of[-1,1]){const t=cone(mt,.04,.16,sd*.24,-.16,2.8+i*.24,g,4);t.rotation.x=Math.PI;}}
      eyes(.72,.35,2.25,.15);if(m.hammer){const hb=sph(mb,1.9,.28,.45,0,.15,2.7);for(const sx of[-1,1])sph(me,.16,.16,.16,sx*1.85,.2,2.75,g,10);}break;}
    case 'eel':{for(let i=0;i<13;i++){const r=lerp(.62,.16,i/12);const s=sph(i%2?mb:L(k.b),r,r*.95,r*1.3,0,0,2.4-i*.62);P.segs.push(s);}
      if(m.ribbon){for(const sg of P.segs){const r=sg.scale.x,c=cone(mf,.12,r*1.6+.2,0,r*.9+.3,0,sg.parent===g?g:g,4);c.scale.z=2.2;sg.userData.crest=c;}
        P.crest=P.segs.map(sg=>sg.userData.crest);}
      const hd=P.segs[0];const head=new THREE.Group();head.position.set(0,0,2.4);g.add(head);sph(mb,.6,.55,.9,0,.1,.5,head);sph(mm,.45,.2,.5,0,-.15,.9,head);teethRow(head,6,.6,-.02,1.25,1,.22);
      const jaw=new THREE.Group();jaw.position.set(0,-.25,.3);head.add(jaw);sph(mbe,.5,.18,.75,0,0,.6,jaw);teethRow(jaw,5,.55,.1,1.05,-1,.2);P.jaw=jaw;P.head=head;
      for(const sx of[-1,1])sph(me,.12,.12,.12,sx*.42,.38,.85,head,10);
      if(m.electric){mats.forEach(x=>x.emissive&&x!==me&&x.emissive.set(0x1a1400));const l=new THREE.PointLight(0xfff36b,.6,6);l.position.y=1;g.add(l);P.light=l;}
      break;}
    case 'piranha':{sph(mb,.85,1.45,1.7);sph(mbe,.8,.95,1.4,0,-.55,.25);const d=cone(mf,.5,1.1,0,1.5,-.4);d.scale.x=.25;const t=cone(mf,.9,1.2,0,0,-2.1);t.scale.x=.2;t.rotation.x=-Math.PI/2;
      sph(mm,.55,.4,.5,0,-.25,1.45);teethRow(g,5,.8,0,1.75,1,.25);const jaw=new THREE.Group();jaw.position.set(0,-.55,1.2);g.add(jaw);sph(mbe,.7,.3,.7,0,0,.45,jaw);teethRow(jaw,6,.9,.22,.95,-1,.3);P.jaw=jaw;
      eyes(.62,.45,1.15,.17);break;}
    case 'catfish':{const gm=L(k.b,{transparent:true,opacity:.82,emissive:new THREE.Color(0x0e3a36)});sph(gm,1.3,.7,3);sph(L(k.belly,{transparent:true,opacity:.8}),1.2,.5,2.7,0,-.25,.1);
      const t=cone(gm,.8,1.4,0,0,-3.6);t.scale.x=.25;t.rotation.x=-Math.PI/2;sph(mm,.9,.15,.4,0,-.25,2.75);
      for(let i=0;i<4;i++){const w=new THREE.Group();w.position.set((i<2?-1:1)*(.6+(i%2)*.25),-.2,2.6);g.add(w);for(let j=0;j<5;j++){const s=sph(gm,.05,.05,.25,0,0,j*.42,w,6);}P.whisk.push(w);}
      eyes(.75,.35,2.3,.16);const l=new THREE.PointLight(0x62fff0,.8,8);l.position.set(0,1,2);g.add(l);P.light=l;break;}
    case 'puffer':{sph(mb,1.5,1.5,1.5,0,0,0,g,20);sph(mbe,1.35,.9,1.35,0,-.6,.1);
      for(let i=0;i<46;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/46);const s=new THREE.Mesh(new THREE.ConeGeometry(.12,.7,5),mf);s.position.set(Math.sin(b)*Math.cos(a)*1.45,Math.cos(b)*1.45,Math.sin(b)*Math.sin(a)*1.45);
        s.lookAt(s.position.clone().multiplyScalar(2));s.rotateX(Math.PI/2);g.add(s);}
      const t=cone(mf,.6,.9,0,0,-1.8);t.scale.x=.2;t.rotation.x=-Math.PI/2;sph(mm,.3,.18,.2,0,-.25,1.45);teethRow(g,3,.35,-.15,1.6,1,.15);eyes(.65,.55,1.15,.25);break;}
    case 'angler':{sph(mb,1.6,1.4,1.7,0,0,0,g,18);sph(mbe,1.4,.8,1.5,0,-.6,.1);const t=cone(mf,.8,1.2,0,0,-2.1);t.scale.x=.2;t.rotation.x=-Math.PI/2;
      sph(mm,1.2,.55,.6,0,-.2,1.25);for(let i=0;i<8;i++){const th=cone(mt,.06,.55+hash(i)*.3,-1+i*.28,.15,1.55,g,4);th.rotation.x=Math.PI;}
      const jaw=new THREE.Group();jaw.position.set(0,-.7,.9);g.add(jaw);sph(mbe,1.25,.35,.9,0,0,.5,jaw);for(let i=0;i<7;i++){cone(mt,.06,.5+hash(i+9)*.3,-.9+i*.3,.35,1.15,jaw,4);}P.jaw=jaw;
      const stalk=new THREE.Group();stalk.position.set(0,1.3,.4);g.add(stalk);let y=0,z=0;for(let i=0;i<6;i++){y+=.3-i*.02;z+=.15+i*.06;sph(mf,.06,.06,.06,0,y,z,stalk,6);}
      const bulb=sph(L(0x7dffe9,{emissive:new THREE.Color(0x7dffe9)}),.25,.25,.25,0,y,z+.1,stalk,12);const l=new THREE.PointLight(0x7dffe9,1.4,10);l.position.copy(bulb.position);stalk.add(l);P.light=l;P.stalk=stalk;
      eyes(.9,.65,1.0,.12);break;}
    case 'crab':{const body=sph(mb,1.7,.85,1.3,0,.9,0,g,20);sph(mbe,1.5,.5,1.15,0,.55,0);
      for(let i=0;i<8;i++)sph(mf,.12,.08,.12,(hash(i)-.5)*2.2,1.55,(hash(i+3)-.5)*1.6,g,8);
      for(const sd of[-1,1]){for(let i=0;i<3;i++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.06,1.5,6),mf);lg.position.set(sd*(1.5+.15*i),.3,-.6+i*.55);lg.rotation.z=sd*.9;g.add(lg);P.tents.push({crabLeg:lg,ph:i+sd});}
        const arm=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,1.4,8),mb);arm.position.set(sd*1.4,1.2,1.2);arm.rotation.set(-.8,0,sd*.6);g.add(arm);
        const claw=new THREE.Group();claw.position.set(sd*1.9,1.8,1.9);g.add(claw);sph(mb,.55,.4,.7,0,0,0,claw,14);const pin=new THREE.Group();pin.position.set(0,.1,.5);claw.add(pin);sph(mbe,.18,.12,.6,0,0,.3,pin,10);P.whisk.push(pin);P.claws=(P.claws||[]).concat(claw);
        const st=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.5,6),mf);st.position.set(sd*.35,1.9,1);g.add(st);sph(me,.14,.14,.14,sd*.35,2.2,1,g,10);}
      P.crab=true;break;}
    case 'jelly':{const gm=L(k.b,{transparent:true,opacity:.75,emissive:new THREE.Color(k.glow||k.b).multiplyScalar(.35)});
      const bell=new THREE.Mesh(new THREE.SphereGeometry(1.7,24,14,0,Math.PI*2,0,Math.PI/2),gm);bell.position.y=1.6;g.add(bell);P.bell=bell;
      sph(L(k.belly,{transparent:true,opacity:.6,emissive:new THREE.Color(k.glow||k.b).multiplyScalar(.5)}),1.0,.6,1.0,0,1.9,0);
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const t=new THREE.Group();t.position.set(Math.cos(a)*1.3,1.6,Math.sin(a)*1.3);g.add(t);const segs=[];for(let j=0;j<9;j++)segs.push(sph(gm,.09,.09,.09,0,-j*.4,0,t,6));P.tents.push({t,segs,a,ph:i*.7,jelly:true});}
      for(const sx of[-1,1])sph(me,.16,.16,.16,sx*.55,2.1,1.35,g,10);
      const l=new THREE.PointLight(new THREE.Color(k.glow||k.b),.7,9);l.position.y=2;g.add(l);P.light=l;break;}
    case 'kraken':{sph(mb,1.6,2.2,1.6,0,2.2,0,g,20);sph(mbe,1.5,1.2,1.5,0,1.1,.1);for(let i=0;i<10;i++)sph(mf,.18,.18,.12,(hash(i)-.5)*2.2,1.8+hash(i+3)*2,1.3+hash(i+5)*.2,g,8);
      for(const sx of[-1,1]){sph(me,.36,.36,.25,sx*.65,1.4,1.35,g,12);sph(L(0x120406),.28,.07,.1,sx*.65,1.4,1.58,g,8);}
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const t=new THREE.Group();t.position.set(Math.cos(a)*1.1,.3,Math.sin(a)*1.1);t.rotation.y=-a+Math.PI/2;g.add(t);const segs=[];
        for(let j=0;j<10;j++){const r=lerp(.38,.08,j/9);segs.push(sph(j%2?mb:mf,r,r,r,0,0,0,t,10));}P.tents.push({t,segs,a,ph:i*.7,raised:i===1||i===6||i===3});}
      break;}
  }
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  P.size=1.4*(m.kind==='kraken'?1:m.kind==='shark'?1.25:m.kind==='puffer'||m.kind==='piranha'?1.1:1);g.scale.setScalar(P.size);if(m.long){g.scale.z=P.size*1.9;g.scale.y=P.size*.8;}if(m.ribbon){g.scale.z=P.size*1.6;}
  return P;
}
function animMonster(P,t,open){
  if(P.jaw)P.jaw.rotation.x=.12+open*.5;
  if(P.kind==='eel'){P.segs.forEach((s,i)=>{s.position.x=Math.sin(t*3-i*.55)*.45*(i/12+.2);s.position.y=Math.sin(t*2-i*.4)*.15;});if(P.crest)P.crest.forEach((c,i)=>{const s=P.segs[i];c.position.x=s.position.x;c.position.y=s.position.y+s.scale.y*.9+.3;c.position.z=s.position.z;c.rotation.z=Math.sin(t*6-i)*.15;});if(P.head){P.head.position.x=P.segs[0].position.x;P.head.rotation.y=Math.sin(t*3)*.15;}}
  for(const w of P.whisk)w.rotation.set(Math.sin(t*2+w.position.x)*.4+.4,Math.sin(t*1.6+w.position.x*3)*.4,0);
  for(const T of P.tents){if(T.crabLeg){T.crabLeg.rotation.x=Math.sin(t*4+T.ph)*.25;continue;}
    if(T.jelly){T.segs.forEach((s2,j)=>{const v=j/8;s2.position.set(Math.sin(t*2+T.ph+v*4)*.35*v,-j*.42,Math.cos(t*1.7+T.ph+v*3)*.25*v);});continue;}
    T.segs.forEach((s,j)=>{const v=j/9;if(T.raised){s.position.set(Math.sin(v*3+t*2+T.ph)*.4*v,v*4.2-Math.max(0,v-.7)*3,v*.8+Math.max(0,v-.7)*2.5);}
    else{s.position.set(Math.sin(v*4-t*2.4+T.ph)*.5*v,-v*1.2,v*3.4);}});}
  if(P.light&&P.kind==='eel')P.light.intensity=.3+Math.random()*.5;
  if(P.stalk)P.stalk.rotation.x=Math.sin(t*1.5)*.15;
  if(P.claws)P.claws.forEach((c,i)=>c.rotation.x=-.2-open*.4+Math.sin(t*3+i)*.1);
  if(P.bell){const s2=1+Math.sin(t*3)*.07;P.bell.scale.set(s2,1/s2,s2);}
}

