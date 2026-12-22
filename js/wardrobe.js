'use strict';
/* ================= 옷 가게 · 옷장 ================= */
// 모자 · 윗옷 · 바지 · 소품을 사서 입어요. 산 옷은 옷장(S.wardrobe)에 남아 언제든 갈아입을 수 있어요.
const OUTFIT_SLOTS=[['hat','모자'],['top','윗옷'],['bottom','바지'],['acc','소품']];
const BASE_SHIRT=0x2fa89c,BASE_PANTS=0x3d5a8c;
const OUTFITS={
  straw:{slot:'hat',name:'밀짚모자',price:300,col:0xe8c66a,band:0xd0584a},
  cap:{slot:'hat',name:'야구 모자',price:450,col:0x4a7ad0},
  beanie:{slot:'hat',name:'털실 비니',price:500,col:0xd0584a,pom:0xf6f2ea},
  flower:{slot:'hat',name:'꽃 머리띠',price:650,col:0x7ac45a},
  frog:{slot:'hat',name:'개구리 모자',price:1200,col:0x7ac45a},
  captain:{slot:'hat',name:'선장 모자',price:1800,col:0xf6f2ea,band:0x2a3a5a},
  crown:{slot:'hat',name:'반짝 왕관',price:8000,col:0xf6c445},
  tee:{slot:'top',name:'민트 티셔츠',price:250,col:0x7ac7a8},
  stripe:{slot:'top',name:'바다 줄무늬 티',price:600,col:0xf6f2ea,stripe:0x3a6ab0},
  hoodie:{slot:'top',name:'노란 후드티',price:900,col:0xf2c94a,hood:true},
  aloha:{slot:'top',name:'알로하 셔츠',price:1100,col:0x4ab0c8,dots:0xf6a0c0},
  overall:{slot:'top',name:'멜빵 작업복',price:1300,col:0xf6f2ea,strap:0x4a6ab0},
  sweater:{slot:'top',name:'눈꽃 스웨터',price:1600,col:0xc04a4a,stripe:0xf6f2ea},
  jeans:{slot:'bottom',name:'청바지',price:300,col:0x3a5a8a,long:true},
  redshort:{slot:'bottom',name:'빨간 반바지',price:300,col:0xd0584a},
  khaki:{slot:'bottom',name:'카키 바지',price:400,col:0xa89060,long:true},
  black:{slot:'bottom',name:'검정 바지',price:600,col:0x2a2a32,long:true},
  glasses:{slot:'acc',name:'동그란 안경',price:700,col:0x3a2a1a},
  sunglass:{slot:'acc',name:'선글라스',price:900,col:0x1a1a22},
  scarf:{slot:'acc',name:'빨간 목도리',price:800,col:0xd0484a},
  backpack:{slot:'acc',name:'모험 배낭',price:1500,col:0xb07a4a},
  cape:{slot:'acc',name:'영웅 망토',price:4000,col:0xb03040},
};
// 몸통 둘레(높이별): 줄무늬 · 단추 같은 장식이 몸에 꼭 붙게
const bodyR=y=>{const T=[[-.02,.284],[.05,.283],[.14,.272],[.23,.255],[.31,.235],[.38,.2],[.43,.15]];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const u=clamp((y-T[i-1][0])/(T[i][0]-T[i-1][0]),0,1);return lerp(T[i-1][1],T[i][1],u);}return .15;};
function outfitParts(P,o){
  const out=[];const add=(geo,col,x,y,z,par,opt)=>{const m=new THREE.Mesh(geo,lam(col,opt));m.position.set(x,y,z);m.castShadow=true;par.add(m);out.push(m);return m;};
  const H=P.head,B=P.body;
  const hat=OUTFITS[o.hat],top=OUTFITS[o.top],bot=OUTFITS[o.bottom],acc=OUTFITS[o.acc];
  if(hat){const c=hat.col;
    switch(o.hat){
      case'straw':add(new THREE.CylinderGeometry(.78,.78,.04,24),c,0,.34,0,H);add(new THREE.CylinderGeometry(.36,.42,.3,18),c,0,.5,0,H);add(new THREE.CylinderGeometry(.43,.43,.08,18),hat.band,0,.4,0,H);break;
      case'cap':capParts((g,x,y,z)=>add(g,c,x,y,z,H));add(new THREE.SphereGeometry(.045,10,8),0xf6f2ea,0,.625,-.015,H);break;
      case'beanie':add(new THREE.SphereGeometry(.56,18,10,0,Math.PI*2,0,Math.PI*.5),c,0,.06,0,H);{const r=add(new THREE.TorusGeometry(.53,.07,8,24),c,0,.1,0,H);r.rotation.x=Math.PI/2;}add(new THREE.SphereGeometry(.13,10,8),hat.pom,0,.66,0,H);break;
      case'flower':{add(new THREE.TorusGeometry(.555,.03,8,36,Math.PI),c,0,.02,.03,H);
        [0xf29ac0,0xf6f2ea,0xf2c94a,0xb48ad8,0xf29ac0].forEach((fc,i)=>{const a=-.9+i*.45;add(new THREE.SphereGeometry(.09,8,6),fc,Math.sin(a)*.565,.02+Math.cos(a)*.565,.06,H);});break;}
      case'frog':add(new THREE.SphereGeometry(.57,18,10,0,Math.PI*2,0,Math.PI*.5),c,0,.06,0,H);
        for(const sx of[-1,1]){add(new THREE.SphereGeometry(.15,10,8),c,sx*.24,.58,.15,H);add(new THREE.SphereGeometry(.1,10,8),0xf6f2ea,sx*.24,.62,.25,H);add(new THREE.SphereGeometry(.05,8,6),0x1a1a1a,sx*.24,.63,.33,H);}break;
      case'captain':add(new THREE.CylinderGeometry(.5,.42,.26,20),c,0,.5,0,H);add(new THREE.CylinderGeometry(.43,.43,.1,20),hat.band,0,.4,0,H);{const v=add(new THREE.CylinderGeometry(.28,.28,.04,14,1,false,-Math.PI/2,Math.PI),0x1a1a22,0,.38,.3,H);v.scale.z=1.2;}add(new THREE.SphereGeometry(.06,8,6),0xf6c445,0,.45,.43,H);break;
      case'crown':{const opt={emissive:new THREE.Color(0x4a3a00)};add(new THREE.CylinderGeometry(.36,.33,.18,16,1,true),c,0,.5,0,H,Object.assign({side:THREE.DoubleSide},opt));
        for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(new THREE.ConeGeometry(.07,.18,5),c,Math.sin(a)*.34,.67,Math.cos(a)*.34,H,opt);add(new THREE.SphereGeometry(.035,6,5),[0xd04050,0x40a0d0][i%2],Math.sin(a)*.36,.5,Math.cos(a)*.36,H);}break;}
    }}
  if(P.tuft)P.tuft.visible=!hat;
  P.mats[1].color.set(top?top.col:BASE_SHIRT);
  if(top){
    if(top.stripe)for(const y of[.04,.15,.26]){add(new THREE.CylinderGeometry(bodyR(y+.026)+.006,bodyR(y-.026)+.006,.052,22,1,true),top.stripe,0,y,0,B);}
    if(top.hood){const h=add(new THREE.SphereGeometry(.26,14,10),top.col,0,.41,-.17,B);h.scale.set(1.05,.6,.75);for(const sx of[-1,1]){const s=add(new THREE.CylinderGeometry(.011,.011,.15,6),0xf6f2ea,sx*.06,.32,.236,B);s.rotation.x=-.28;};}
    if(top.dots)for(let i=0;i<9;i++){const a=i*2.4,y=.03+(i%3)*.11,r=bodyR(y);const d=add(new THREE.SphereGeometry(.045,8,6),top.dots,Math.sin(a)*r,y,Math.cos(a)*r,B);d.scale.set(1,1,.4);d.lookAt(Math.sin(a)*2,y,Math.cos(a)*2);}
    if(top.strap){// 멜빵: 가슴판은 몸통을 따라 휘고, 끈은 어깨를 넘어가요
      add(new THREE.CylinderGeometry(bodyR(.29)+.012,bodyR(.05)+.012,.24,12,1,true,-.55,1.1),top.strap,0,.17,0,B,{side:THREE.DoubleSide});add(new THREE.CylinderGeometry(bodyR(.09)+.01,.298,.1,24,1,true),top.strap,0,.04,0,B);
      for(const sx of[-1,1]){const cv=new THREE.CatmullRomCurve3([[.12,.28,.225],[.125,.37,.18],[.125,.435,.05],[.12,.42,-.1],[.1,.3,-.225],[.08,.08,-.285]].map(q=>new THREE.Vector3(sx*q[0],q[1],q[2])));
        add(new THREE.TubeGeometry(cv,20,.026,6),top.strap,0,0,0,B);add(new THREE.SphereGeometry(.026,10,8),0xf6c445,sx*.12,.27,.245,B);}}
    if(top.stripe||top.hood||top.strap)for(const A of[P.armL,P.armR])if(A.userData.in)add(new THREE.CylinderGeometry(.088,.068,.2,14),top.col,0,-.205,0,A.userData.in);
  }
  P.mats[2].color.set(bot?bot.col:(top&&top.strap)||BASE_PANTS);
  if(bot)for(const L of[P.legL,P.legR])add(new THREE.CylinderGeometry(.128,bot.long?.112:.142,bot.long?.29:.2,14),bot.col,0,bot.long?-.125:-.05,0,L);
  if(acc){const c=acc.col;
    switch(o.acc){
      case'glasses':for(const sx of[-1,1]){add(new THREE.TorusGeometry(.1,.018,6,16),c,sx*.17,-.02,.5,H);}add(new THREE.BoxGeometry(.13,.02,.02),c,0,0,.51,H);break;
      case'sunglass':for(const sx of[-1,1]){const g=add(new THREE.CylinderGeometry(.11,.11,.03,14),c,sx*.17,-.01,.5,H);g.rotation.x=Math.PI/2;}add(new THREE.BoxGeometry(.5,.03,.03),c,0,.06,.49,H);break;
      case'scarf':{const r=add(new THREE.TorusGeometry(.17,.07,10,24),c,0,.45,.01,B);r.rotation.x=Math.PI/2;const t=add(new THREE.BoxGeometry(.12,.27,.04),c,.1,.29,.245,B);t.rotation.set(-.2,.25,.1);const f=add(new THREE.BoxGeometry(.125,.035,.045),0xf6f2ea,.118,.19,.268,B);f.rotation.set(-.2,.25,.1);break;}
      case'backpack':{const b=add(new THREE.SphereGeometry(.25,18,14),c,0,.2,-.33,B);b.scale.set(.9,1,.62);const f=add(new THREE.SphereGeometry(.255,18,8,0,Math.PI*2,0,Math.PI*.42),0x8a5a32,0,.215,-.335,B);f.scale.set(.93,1,.66);const p=add(new THREE.SphereGeometry(.13,14,10),0x8a5a32,0,.09,-.45,B);p.scale.set(1,.7,.5);
        for(const sx of[-1,1]){const cv=new THREE.CatmullRomCurve3([[.13,.36,-.18],[.14,.43,-.03],[.15,.38,.14],[.165,.24,.215],[.2,.08,.18],[.24,.06,-.05],[.17,.06,-.24]].map(q=>new THREE.Vector3(sx*q[0],q[1],q[2])));add(new THREE.TubeGeometry(cv,24,.022,6),0x8a5a32,0,0,0,B);}break;}
      case'cape':{// 망토: 어깨를 감싸고 아래로 퍼지며 주름져요
        const g=new THREE.CylinderGeometry(.18,.42,.72,36,8,true,Math.PI-1.15,2.3),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),u=.5-y/.72,a=Math.atan2(x,-z),k=1+Math.cos(a*9)*.05*u;q.setX(i,x*k);q.setZ(i,z*k-.05*u);}g.computeVertexNormals();
        add(g,c,0,.08,-.03,B,{side:THREE.DoubleSide});const n=add(new THREE.TorusGeometry(.165,.035,8,24),0xf6c445,0,.445,0,B);n.rotation.x=Math.PI/2;break;}
    }}
  return out;
}
function applyOutfit(P=IS.pl,o=S.outfit){
  if(!P||!window.THREE)return;
  for(const m of P.ofit||[]){if(m.parent)m.parent.remove(m);m.geometry.dispose();}
  P.ofit=outfitParts(P,o||{});
}
function outfitThumb(id){
  const it=OUTFITS[id];const o={hat:null,top:null,bottom:null,acc:null};o[it.slot]=id;
  return thumb('outfit_'+id,()=>{const P=makePlayer(IS.M,{npc:true});outfitParts(P,o);return P.g;},{rot:[-.15,id==='backpack'||id==='cape'?Math.PI*.8:.35,0]});
}
function renderWardrobe(el){
  const T3=window.THREE&&IS.M;
  const head=document.createElement('div');head.className='wardhead';
  head.innerHTML=`<h3>옷 가게</h3><span class="hint">산 옷은 옷장에 남아요. 눌러서 입고 벗어요.</span>`;el.appendChild(head);
  for(const [slot,label] of OUTFIT_SLOTS){
    const row=document.createElement('div');row.className='wardrow';row.innerHTML=`<div class="wardlab">${label}</div>`;
    const grid=document.createElement('div');grid.className='wardgrid';row.appendChild(grid);
    for(const [id,it] of Object.entries(OUTFITS)){if(it.slot!==slot)continue;
      const own=S.wardrobe.includes(id),on=S.outfit[slot]===id;
      const b=document.createElement('button');b.className='ward'+(on?' on':'')+(own?' own':'');b.type='button';
      b.innerHTML=`${T3?`<img src="${outfitThumb(id)}" alt="">`:''}<span class="wn">${it.name}</span><span class="wp">${on?'입는 중':own?'입기':fmt(it.price)+' G'}</span>`;
      if(!own&&S.gold<it.price)b.classList.add('poor');
      b.onclick=()=>{
        if(!own){if(S.gold<it.price){toast('골드가 모자라요');return;}S.gold-=it.price;S.wardrobe.push(id);S.outfit[slot]=id;sfx('buy');toast(`${it.name} 샀어요! 바로 입었어요.`);}
        else{S.outfit[slot]=on?null:id;toast(on?`${it.name} 벗었어요`:`${it.name} 입었어요`);}
        applyOutfit();save();updHud();renderShop();};
      grid.appendChild(b);}
    el.appendChild(row);}
}

/* ================= 상점: 검 · 방패 · 무기 고르기 ================= */
function weaponCards(el,T3,lvBar){
  const mk=(title,cur,nx,line,img,btns)=>{const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="ihead">${img?`<img class="thumb" src="${img}" alt="">`:''}<div><h3>${title}</h3><div class="cur">${cur}</div></div></div>${nx?`<div class="nx">${nx}</div>`:''}${line?`<div class="stat-line">${line}</div>`:''}`;
    const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';for(const b of btns)row.appendChild(b);d.appendChild(row);el.appendChild(d);};
  const btn=(html,primary,dis,fn)=>{const b=document.createElement('button');b.className='btn'+(primary?' primary':'');b.style.flex='1';b.innerHTML=html;b.disabled=dis;b.onclick=fn;return b;};
  const after=()=>{sfx('buy');save();if(IS.pl)refreshTools();renderShop();updHud();};
  const buyBtn=(nx,label,fn)=>nx?btn(`${label} · <span class="price">${fmt(nx.price)} G</span>`,true,S.gold<nx.price,()=>{if(S.gold<nx.price)return;S.gold-=nx.price;fn();after();}):btn('최고 단계',true,true,()=>{});
  // 검
  {const has=S.sword>=0,c=has?SWORDS[S.sword]:null,nx=SWORDS[S.sword+1];
    mk('검',has?`${c.name} · ${lvBar(S.sword)}`:'아직 검이 없어요',nx?`${has?'다음':'첫 검'}: ${nx.name}${has&&Math.floor((S.sword+1)/5)>Math.floor(S.sword/5)?' · 새 재료로 모양이 바뀌어요!':''}`:'',
      `공격력 ${nx?nx.atk:c.atk} · 타이밍 판정이 작살보다 35% 넓어요`,T3?thumb('sword'+Math.max(0,S.sword),()=>buildSword(Math.max(0,S.sword),IS.M),{rot:[-.9,.6,0]}):'',
      [buyBtn(nx,has?'강화':'구매',()=>{S.sword++;if(!has)S.weapon='sword';toast(has?`${nx.name}로 강화했다!`:`${nx.name}을 샀어요! 전투에서 검을 써요.`);})]);}
  // 방패
  {const has=S.shield>=0,c=has?SHIELDS[S.shield]:null,nx=SHIELDS[S.shield+1];
    mk('방패',has?`${c.name} · ${lvBar(S.shield)}`:'아직 방패가 없어요',nx?`${has?'다음':'첫 방패'}: ${nx.name}`:'',
      `받는 피해 ${Math.round((nx?nx.block:c.block)*100)}% 감소 · 방어하면 85% 막고 반격 (검과 함께 써요)`,T3?thumb('shield'+Math.max(0,S.shield),()=>buildShield(Math.max(0,S.shield),IS.M),{rot:[-.2,.5,0]}):'',
      [buyBtn(nx,has?'강화':'구매',()=>{S.shield++;toast(has?`${nx.name}로 강화했다!`:`${nx.name}을 샀어요! 검을 들면 왼팔에 들어요.`);})]);}
  // 무기 고르기
  {const sw=useSword();
    mk('전투 무기 고르기',`지금: ${sw?`${SWORDS[S.sword].name}${S.shield>=0?' + '+SHIELDS[S.shield].name:''}`:HARPOONS[S.harpoon].name} · 공격력 ${atk()}`,'','작살은 두 손으로 던져요. 검은 방패와 함께 써요.','',
      [btn(`작살${sw?'':' ✓'}`,!sw,!sw,()=>{S.weapon='harpoon';toast('작살로 싸워요');after();}),btn(`검과 방패${sw?' ✓':''}`,sw,sw||S.sword<0,()=>{S.weapon='sword';toast('검과 방패로 싸워요');after();})]);}
}
