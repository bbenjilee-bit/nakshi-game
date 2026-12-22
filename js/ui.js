'use strict';
/* ================= 수조 ================= */
const AQ={fish:new Map(),food:[],sel:null,bub:[]};
const TANK={x0:40,y0:50,x1:920,y1:440};
function fishPx(cm){return clamp(26+22*Math.log2(Math.max(cm,8)/10),26,150);}
function syncTank(){
  const ids=new Set(S.tank.map(f=>f.id));
  for(const id of [...AQ.fish.keys()])if(!ids.has(id))AQ.fish.delete(id);
  for(const f of S.tank)if(!AQ.fish.has(f.id)){const px=fishPx(f.cm);AQ.fish.set(f.id,{x:rand(TANK.x0+px,TANK.x1-px),y:rand(TANK.y0+40,TANK.y1-30),tx:0,ty:0,dir:1,spd:rand(25,55),px,ph:Math.random()*9,wait:0});}
  if(AQ.sel&&!ids.has(AQ.sel))AQ.sel=null;
}
function newTarget(a){a.tx=rand(TANK.x0+a.px*.6,TANK.x1-a.px*.6);a.ty=rand(TANK.y0+30,TANK.y1-25);}
function updAquarium(dt){
  for(const f of S.tank){const a=AQ.fish.get(f.id);if(!a)continue;
    let tx=a.tx,ty=a.ty,spd=a.spd;
    if(AQ.food.length){let best=null,bd=1e9;for(const p of AQ.food){const d=Math.hypot(p.x-a.x,p.y-a.y);if(d<bd){bd=d;best=p;}}tx=best.x;ty=best.y;spd=a.spd*2.2;
      if(bd<a.px*.4){AQ.food.splice(AQ.food.indexOf(best),1);bubbles(a.x+a.dir*a.px*.4,a.y,2);}}
    else if(!a.tx||Math.hypot(a.tx-a.x,a.ty-a.y)<8){a.wait-=dt;if(a.wait<=0){newTarget(a);a.wait=rand(.3,2.5);}tx=a.x;ty=a.y;}
    const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
    if(d>2){a.x+=dx/d*spd*dt;a.y+=dy/d*spd*dt*.7;if(Math.abs(dx)>4)a.dir=dx>0?1:-1;}
  }
  for(let i=AQ.food.length-1;i>=0;i--){const p=AQ.food[i];p.y=Math.min(TANK.y1+5,p.y+28*dt);p.x+=Math.sin(T*2+i)*6*dt;if(p.y>=TANK.y1+5){p.life-=dt;if(p.life<=0)AQ.food.splice(i,1);}}
  if(Math.random()<dt*5)AQ.bub.push({x:870+rand(-6,6),y:TANK.y1+20,r:rand(2,5)});
  for(let i=AQ.bub.length-1;i>=0;i--){const b=AQ.bub[i];b.y-=60*dt;b.x+=Math.sin(T*3+i)*10*dt;if(b.y<TANK.y0+10)AQ.bub.splice(i,1);}
}
function renderAquarium(c){
  c.fillStyle='#f6ead0';c.fillRect(0,0,W,H);
  const wg=c.createLinearGradient(0,0,0,H);wg.addColorStop(0,'#fbf1dc');wg.addColorStop(1,'#efdcb8');c.fillStyle=wg;c.fillRect(0,0,W,H);
  c.fillStyle='#c99a68';c.fillRect(0,488,W,52);c.fillStyle='#b98a5a';c.fillRect(0,488,W,6);
  c.fillStyle='#8a6440';rrect(c,TANK.x0-14,TANK.y0-26,TANK.x1-TANK.x0+28,TANK.y1-TANK.y0+82,10);c.fill();
  const x0=TANK.x0,y0=TANK.y0,x1=TANK.x1,y1=TANK.y1+40;
  const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#2b8fb3');g.addColorStop(1,'#0b3550');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
  c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
  for(let i=0;i<7;i++){const x=x0+fract(i*.17+T*.01)*(x1-x0);c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(x,y0);c.lineTo(x+60,y0);c.lineTo(x-40+Math.sin(T+i)*20,y1);c.lineTo(x-120+Math.sin(T+i)*20,y1);c.fill();}
  c.fillStyle='#c9b48a';c.beginPath();c.moveTo(x0,y1-30);for(let x=x0;x<=x1;x+=20)c.lineTo(x,y1-30-Math.sin(x*.02)*6-Math.sin(x*.07)*2);c.lineTo(x1,y1);c.lineTo(x0,y1);c.fill();
  for(let i=0;i<40;i++){c.fillStyle=['#a9926a','#d8c7a0','#8f7a56'][i%3];c.beginPath();c.arc(x0+hash(i)*(x1-x0),y1-12-hash(i+3)*16,2+hash(i+7)*3,0,7);c.fill();}
  c.fillStyle='#5a646b';c.beginPath();c.ellipse(220,y1-30,60,32,0,Math.PI,0);c.fill();c.fillStyle='#6f7a80';c.beginPath();c.ellipse(260,y1-30,36,22,0,Math.PI,0);c.fill();
  c.fillStyle='#6b5a4a';c.beginPath();c.ellipse(700,y1-28,48,22,0,Math.PI,0);c.fill();
  for(let i=0;i<9;i++){const bx=x0+40+hash(i+20)*(x1-x0-80),hh=80+hash(i+21)*120;c.strokeStyle=i%2?'#3f8f52':'#2f7a45';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(bx,y1-24);
    for(let j=1;j<=6;j++){const u=j/6;c.lineTo(bx+Math.sin(T*1.2+i+u*3)*12*u,y1-24-hh*u);}c.stroke();}
  for(const b of AQ.bub){c.strokeStyle='rgba(220,240,255,.6)';c.lineWidth=1.2;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.stroke();}
  c.fillStyle='#7b6a5a';c.fillRect(862,y1-34,16,14);
  for(const p of AQ.food){c.fillStyle='#d98a3a';c.beginPath();c.arc(p.x,p.y,3,0,7);c.fill();}
  const sorted=[...S.tank].sort((a,b)=>b.cm-a.cm);
  for(const f of sorted){const a=AQ.fish.get(f.id);if(!a)continue;const sp=FISHBY[f.sp];
    drawFish(c,sp,a.x,a.y,a.px,a.dir,T+a.ph);
    if(AQ.sel===f.id){c.strokeStyle='#f0b54a';c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.ellipse(a.x,a.y,a.px*.62,a.px*.38,0,0,7);c.stroke();c.setLineDash([]);
      c.font='16px Jua, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.6)';const tx=`${sp.name} ${f.cm}cm`;c.strokeText(tx,a.x,a.y-a.px*.45-6);c.fillStyle='#fff';c.fillText(tx,a.x,a.y-a.px*.45-6);}
  }
  if(!S.tank.length){c.font='24px Jua, sans-serif';c.textAlign='center';c.fillStyle='rgba(255,255,255,.85)';c.fillText('수조가 비어 있어요',W/2,H/2-20);c.font='15px "Noto Sans KR", sans-serif';c.fillStyle='rgba(220,240,240,.75)';c.fillText('섬 물가에서 물고기를 낚으면 여기에 넣을 수 있어요',W/2,H/2+10);}
  c.restore();
  c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=3;c.strokeRect(x0,y0,x1-x0,y1-y0);
  c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.moveTo(x0+20,y0);c.lineTo(x0+90,y0);c.lineTo(x0+30,y1);c.lineTo(x0-10+20,y1);c.fill();
  c.fillStyle='#8a6440';c.fillRect(x0-14,y0-26,x1-x0+28,18);c.fillStyle='#fff3c4';c.font='14px Jua, sans-serif';c.textAlign='left';c.fillText(`${TANKS[S.tankLv].name} · ${S.tank.length}/${TANKS[S.tankLv].cap}`,x0,y0-12);
}
function renderAqPanel(){
  syncTank();if(window.THREE&&AQ3.ready)aq3Sync();
  const cap=TANKS[S.tankLv].cap;
  $('#aqTitle').textContent=`${TANKS[S.tankLv].name} (${S.tank.length}/${cap})`;
  $('#aqIncome').textContent=S.tank.length?`관람 수익 분당 ${incomePerMin().toFixed(1)} G`:'물고기를 넣으면 관람 수익이 생겨요';
  const list=$('#aqList');list.innerHTML='';
  if(!S.tank.length){list.innerHTML='<p class="empty">아직 수조에 물고기가 없어요. 섬 물가에서 물고기를 낚은 뒤 “수조에 넣기”를 눌러요.</p>';return;}
  for(const f of S.tank){const sp=FISHBY[f.sp],r=RAR[sp.rar];
    const d=document.createElement('div');d.className='fcard'+(AQ.sel===f.id?' sel':'');
    d.innerHTML=`<div class="nm"><span>${sp.name}</span><span class="chip" style="color:${r.c}">${r.n}</span></div><div class="meta">${f.cm} cm · ${fmt(f.value)} G</div><div class="row"><button class="btn" data-a="see">보기</button><button class="btn" data-a="sell">팔기</button><button class="btn" data-a="free">풀어주기</button></div>`;
    d.querySelector('[data-a="see"]').onclick=()=>{AQ.sel=f.id;renderAqPanel();if(window.THREE)cuView(sp,f.cm);};
    d.querySelector('[data-a="free"]').onclick=()=>{S.tank=S.tank.filter(x=>x.id!==f.id);gainXp(3);toast(`${josa(sp.name,'을','를')} 바다로 돌려보냈다 (+3 XP)`);save();renderAqPanel();};
    d.querySelector('[data-a="sell"]').onclick=()=>{S.tank=S.tank.filter(x=>x.id!==f.id);S.gold+=f.value;sfx('buy');toast(`${josa(sp.name,'을','를')} ${fmt(f.value)} G에 팔았다`);save();renderAqPanel();updHud();};
    list.appendChild(d);}
}

/* ================= 상점 / 도감 ================= */
function renderShop(){
  $('#shopGold').textContent=`보유 ${fmt(S.gold)} G`;if($('#mShopGold'))$('#mShopGold').textContent=`보유 ${fmt(S.gold)} G`;
  const el=shopT('shop')||$('#shop');el.innerHTML='';
  const card=(title,cur,nx,line,price,onBuy,label,img)=>{
    const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="ihead">${img?`<img class="thumb" src="${img}" alt="">`:''}<div><h3>${title}</h3><div class="cur">${cur}</div></div></div>${nx?`<div class="nx">${nx}</div>`:''}${line?`<div class="stat-line">${line}</div>`:''}`;
    const b=document.createElement('button');b.className='btn primary';
    if(price==null){b.textContent=label||'최고 단계';b.disabled=true;}
    else{b.innerHTML=`${label||'구매'} · <span class="price">${fmt(price)} G</span>`;b.disabled=S.gold<price;b.onclick=()=>{if(S.gold<price)return;S.gold-=price;onBuy();sfx('buy');save();renderShop();updHud();refreshIslandWorld();renderHotbar();renderIslandPanel();};}
    d.appendChild(b);el.appendChild(d);
  };
  const T3=window.THREE&&IS.M;
  const lvBar=(n,mx=MAX_TIER)=>`<span class="lvbar" title="${n+1}/${mx}단계"><i style="width:${(n+1)/mx*100}%"></i></span> ${n+1}/${mx}단계`;
  const r=RODS[S.rod],rn=RODS[S.rod+1];
  card('낚싯대',S.tools.rod?`${r.name} · ${lvBar(S.rod,MAX_ROD)}`:'아직 낚싯대가 없어요. 작업대에서 나무 낚싯대를 먼저 만들어요',rn?`다음: ${rn.name}${Math.floor((S.rod+1)/5)>Math.floor(S.rod/5)?' · 새 재료로 모양이 바뀌어요!':''}`:'',
    rn?`감기 ×${rn.reel} · 내구 ×${rn.tough} · 희귀어 +${Math.round(rn.luck*100)}%`:'최고의 낚싯대를 쓰고 있어요',S.tools.rod?rn?.price:null,()=>{S.rod++;toast(`${rn.name}로 강화했다!`);},S.tools.rod?'강화':'작업대에서 먼저 만들기',
    T3?thumb('rod'+S.rod,()=>buildRod(S.rod,IS.M),{rot:[-.9,.6,0]}):'');
  const h=HARPOONS[S.harpoon],hn=HARPOONS[S.harpoon+1];
  card('작살',`${h.name} · ${lvBar(S.harpoon)}`,hn?`다음: ${hn.name}${Math.floor((S.harpoon+1)/5)>Math.floor(S.harpoon/5)?' · 새 재료로 모양이 바뀌어요!':''}`:'',hn?`기본 공격력 ${h.atk} → ${hn.atk} (지금 공격 ${atk()})`:'바다의 신도 탐낼 무기',hn?.price,()=>{S.harpoon++;toast(`${hn.name}로 강화했다!`);},'강화',
    T3?thumb('harp'+S.harpoon,()=>buildHarpoon(S.harpoon,IS.M),{rot:[-.9,.6,0]}):'');
  weaponCards(el,T3,lvBar);
  {const bi=BAG_LV.findIndex(b=>b.cap>S.pocketCap),bn=BAG_LV[bi];
    card('가방 넓히기',`지금 ${S.pocketCap}칸`,bn?`다음: ${bn.cap}칸`:'',bn?'물건을 더 많이 들고 다녀요':'가장 큰 가방이에요',bn?.price,()=>{S.pocketCap=bn.cap;ensurePocket();renderPocket();toast(`가방이 ${bn.cap}칸으로 넓어졌어요!`);},bn?'넓히기':'최대',T3?thumb('bag',makeBagModel,{rot:[-.3,.5,0]}):'');}
  const t=TANKS[S.tankLv],tn=TANKS[S.tankLv+1];
  card('수조',`현재: ${t.name} (${t.cap}칸)`,tn?`다음: ${tn.name}`:'',tn?`수용량 ${t.cap} → ${tn.cap}마리`:'더 넓힐 곳이 없어요',tn?.price,()=>{S.tankLv++;toast(`${tn.name}로 넓혔다!`);},'확장',T3?thumb('tank'+S.tankLv,()=>makeTankModel(S.tankLv),{rot:[-.25,.5,0]}):'');
  card('작은 어선',S.boat?'보유 중':'먼바다에 나가려면 배가 필요해요','',S.boat?'부두 끝의 배를 몰고 바다를 다녀요':'부두 끝에 배가 생겨요 · 직접 몰고 먼바다 낚시',S.boat?null:BOAT_PRICE,()=>{S.boat=true;toast('배를 샀다! 부두 끝의 배에서 E를 눌러 출항해요.');},S.boat?'보유 중':'구매',T3?thumb('boat',()=>makeBoat(IS.M),{rot:[.45,.8,0]}):'');
  card('회복약',`보유 ${S.potions}개`,'','전투 중 체력 +45',POTION_PRICE,()=>{S.potions++;},'1개 구매',T3?thumb('potion',makePotionModel,{rot:[-.2,.4,0]}):'');
  card('항구 의원',`체력 ${Math.ceil(S.hp)} / ${maxHp()}`,'','체력을 가득 회복해요',S.hp>=maxHp()?null:HEAL_PRICE,()=>{S.hp=maxHp();sfx('heal');},S.hp>=maxHp()?'체력 가득':'치료받기',T3?thumb('heal',makeHealModel,{rot:[-.2,.4,0]}):'');
  {const lv=S.house.lv,nx=HOUSE_LV[lv+1];const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="ihead">${window.THREE&&IS.M?`<img class="thumb" src="${thumb('house'+lv,()=>makeHouseModel(lv),{rot:[-.25,.6,0]})}" alt="">`:''}<div><h3>집 넓히기</h3><div class="cur">현재: 방 ${HOUSE_LV[lv].n}×${HOUSE_LV[lv].n}칸</div></div></div>${nx?`<div class="nx">다음: 방 ${nx.n}×${nx.n}칸 · 집이 커져요</div><div class="stat-line">재료: ${needTxt(nx.need)}</div>`:'<div class="stat-line">더 넓힐 수 없어요</div>'}`;
    const b=document.createElement('button');b.className='btn primary';
    if(!nx){b.textContent='최대 크기';b.disabled=true;}else{b.innerHTML=`넓히기 · <span class="price">${fmt(nx.price)} G</span>`;b.disabled=S.gold<nx.price||!canPay(nx.need);
      b.onclick=()=>{if(S.gold<nx.price||!canPay(nx.need))return;S.gold-=nx.price;pay(nx.need);S.house.lv++;sfx('win');save();updHud();
        if(IS.ready&&CUR.home){if(IS.mode==='interior')IS.needRebuild=true;else{const p={...IS.pl.g.position};buildWorld('home');IS.pl.g.position.set(p.x,p.y,p.z);}}
        toast(`집이 넓어졌어요! 방이 ${nx.n}×${nx.n}칸이 됐어요.`);renderShop();};}
    d.appendChild(b);el.appendChild(d);}
  {const n=roomCount(),nx=ROOM_LV[n];const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="ihead">${window.THREE&&IS.M?`<img class="thumb" src="${thumb('rooms'+n+'_'+S.house.lv,()=>makeHouseModel(S.house.lv,n),{rot:[-.25,.6,0]})}" alt="">`:''}<div><h3>방 추가하기</h3><div class="cur">지금 방 ${n}개 (${ROOM_NAMES.slice(0,n).join(' · ')})</div></div></div>${nx?`<div class="nx">다음: ${ROOM_NAMES[n]} · 옆벽 문으로 오가요</div><div class="stat-line">재료: ${needTxt(nx.need)}</div>`:'<div class="stat-line">방을 모두 만들었어요</div>'}`;
    const b=document.createElement('button');b.className='btn primary';
    if(!nx){b.textContent='최대';b.disabled=true;}else{b.innerHTML=`방 짓기 · <span class="price">${fmt(nx.price)} G</span>`;b.disabled=S.gold<nx.price||!canPay(nx.need);
      b.onclick=()=>{if(S.gold<nx.price||!canPay(nx.need))return;S.gold-=nx.price;pay(nx.need);S.house.rooms=n+1;sfx('win');save();updHud();
        if(IS.ready&&CUR.home){if(IS.inShop)IS.needRebuild=true;else if(IS.mode==='interior'){const p={...IS.pl.g.position};IS.isc.remove(IS.pl.g);buildInterior();IS.isc.add(IS.pl.g);IS.pl.g.position.set(p.x,0,p.z);IS.needRebuild=true;}else{const p={...IS.pl.g.position};buildWorld('home');IS.pl.g.position.set(p.x,p.y,p.z);}}
        toast(`${ROOM_NAMES[n]}${_jong(ROOM_NAMES[n])?'을':'를'} 지었어요! 집 안 옆벽의 문으로 갈 수 있어요.`);renderShop();};}
    d.appendChild(b);el.appendChild(d);}
  const d=document.createElement('div');d.className='item';
  d.innerHTML='<h3>처음부터 다시</h3><div class="cur">모든 기록과 수조, 장비가 사라져요.</div>';
  const b=document.createElement('button');b.className='btn danger';b.textContent='초기화';let armed=false;
  b.onclick=()=>{if(!armed){armed=true;b.textContent='정말 지울까요? 한 번 더 누르기';return;}S=structuredClone(DEF);S.last=Date.now();AQ.fish.clear();ensurePocket();save();if(IS.ready){if(IS.mode==='interior')exitHouse();IS.follower=null;IS.arrivedBy=null;buildWorld('home');IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);}renderShop();updHud();renderIslandPanel();toast('새 게임을 시작했어요');};
  d.appendChild(b);el.appendChild(d);
  const wd=shopT('ward')||$('#wardrobe');if(wd){wd.innerHTML='';renderWardrobe(wd);}
  renderSell();
}
function renderSell(){
  ensurePocket();const box=shopT('sell')||$('#sellList');const list=S.pocket.map((s,i)=>[s,i]).filter(([s])=>s);
  box.innerHTML=list.length?list.map(([s,i])=>`<div class="fcard"><div class="nm"><span><i class="dot" style="background:${itemColor(s)}"></i>${itemName(s)}</span><span class="meta">${s.n>1?'×'+s.n:''}</span></div><div class="meta">${fmt(itemPrice(s))} G${s.n>1?' / 개':''}</div><div class="row"><button class="btn" data-i="${i}">${s.n>1?`모두 팔기 +${fmt(itemPrice(s)*s.n)} G`:`팔기 +${fmt(itemPrice(s))} G`}</button></div></div>`).join(''):'<p class="empty">주머니가 비어 있어요.</p>';
  box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,s=S.pocket[i];if(!s)return;const g=itemPrice(s)*s.n;S.gold+=g;S.pocket[i]=null;sfx('buy');toast(`${itemName(s)} 팔아서 +${fmt(g)} G`);save();updHud();renderShop();});
}
function renderDex(){
  const wrap=$('#dexWrap');wrap.innerHTML='';
  const total=FISH.length+MONSTERS.length,found=FISH.filter(f=>S.dex[f.id]).length+MONSTERS.filter(m=>S.mdex[m.id]).length;
  const head=document.createElement('div');head.className='aqhead';head.innerHTML=`<h2>도감</h2><span class="hint">발견 ${found} / ${total} · 물고기 ${FISH.filter(f=>S.dex[f.id]).length}/${FISH.length}${S.goldRod?' · 🏆 황금 낚싯대 획득!':' · 물고기를 모두 모으면 황금 낚싯대!'}</span>`;wrap.appendChild(head);
  for(const lk of Object.keys(LOCS)){
    const sec=document.createElement('div');sec.className='sec';sec.innerHTML=`<span class="hint">${LOCS[lk].name} · ${LOCS[lk].desc}</span>`;
    const grid=document.createElement('div');grid.className='dex';
    for(const f of FISH.filter(x=>x.loc===lk)){const e=S.dex[f.id];const r=RAR[f.rar];
      const d=document.createElement('div');d.className='dcard';const cvs=document.createElement('canvas');d.appendChild(cvs);
      d.insertAdjacentHTML('beforeend',e?`<b>${f.name} <span class="chip" style="color:${r.c}">${r.n}</span></b><span>최대 ${e.best} cm · ${e.n}마리</span><span>${f.desc}</span>`:`<b>???</b><span>${r.n} · 아직 못 잡았어요</span>`);
      if(e&&window.THREE){d.classList.add('click');d.tabIndex=0;d.onclick=()=>cuView(f,e.best);}grid.appendChild(d);requestAnimationFrame(()=>miniDraw(cvs,c=>{const L=f.shape==='ribbon'?150:f.shape==='sunfish'?80:f.shape==='puffer'?90:110;drawFish(c,f,80,46,L,1,0,e?{}:{sil:'#3d6a7a'});}));}
    for(const m of MONSTERS.filter(x=>x.loc===lk)){const n=S.mdex[m.id];
      const d=document.createElement('div');d.className='dcard monster';const cvs=document.createElement('canvas');d.appendChild(cvs);
      d.insertAdjacentHTML('beforeend',n?`<b>${m.name} <span class="chip" style="color:#ff8a7a">괴물</span></b><span>처치 ${n}회 · ${m.trophy}</span><span>${m.desc}</span>`:`<b>??? <span class="chip" style="color:#ff8a7a">괴물</span></b><span>체력 ${m.hp} · 아직 쓰러뜨리지 못했어요</span>`);
      grid.appendChild(d);requestAnimationFrame(()=>miniDraw(cvs,c=>{const sc={kraken:.17,shark:.26,eel:.28,piranha:.38,puffer:.42,angler:.28,catfish:.3,crab:.36,jelly:.3}[m.kind];drawMonster(c,m,m.kind==='kraken'?80:76,m.kind==='kraken'?58:48,m.size*sc,1,{dir:-1,sil:n?null:'#8a4a48'});}));}
    sec.appendChild(grid);wrap.appendChild(sec);
  }  const bsec=document.createElement('div');bsec.className='sec';bsec.innerHTML='<span class="hint">곤충 · 섬에서 잠자리채로 잡아요</span>';
  const bg=document.createElement('div');bg.className='dex';
  for(const bu of BUGS){const n=(S.bugdex||{})[bu.id];const d=document.createElement('div');d.className='dcard bug';const cvs=document.createElement('canvas');d.appendChild(cvs);
    d.insertAdjacentHTML('beforeend',n?`<b>${bu.name}</b><span>잡은 수 ${n} · ${bu.price} G</span><span>${bu.desc}</span>`:`<b>???</b><span>아직 못 잡았어요</span>`);
    bg.appendChild(d);requestAnimationFrame(()=>miniDraw(cvs,c=>drawBug2d(c,bu,80,45,!n)));}
  bsec.appendChild(bg);wrap.appendChild(bsec);
  const asec=document.createElement('div');asec.className='sec';asec.innerHTML='<span class="hint">동물 · 올가미로 잡아 길들여요</span>';
  const ag=document.createElement('div');ag.className='dex';
  for(const [id,a] of Object.entries(ANIMALS)){const n=(S.animdex||{})[id];ag.insertAdjacentHTML('beforeend',`<div class="dcard bug"><b>${n?a.name:'???'}</b><span>${n?`길들인 수 ${n}`:'아직 길들이지 못했어요'}</span><span>${a.desc}</span></div>`);}
  asec.appendChild(ag);wrap.appendChild(asec);
  head.querySelector('.hint').textContent=`발견 ${found+BUGS.filter(b=>(S.bugdex||{})[b.id]).length} / ${total+BUGS.length}`;
}
function drawBug2d(c,b,x,y,sil){
  const hx=n=>'#'+n.toString(16).padStart(6,'0');const wc=sil?'#6f8a5a':hx(b.col),bc=sil?'#6f8a5a':hx(b.col2);
  c.save();c.translate(x,y);
  const K=b.kind;
  if(K==='ladybug'){c.fillStyle=wc;c.beginPath();c.arc(0,0,18,0,7);c.fill();c.fillStyle=bc;c.beginPath();c.arc(18,0,8,0,7);c.fill();if(!sil){c.fillRect(-18,-1,36,2);for(let i=0;i<7;i++){c.beginPath();c.arc(Math.cos(i)*10-2,Math.sin(i*1.7)*10,3,0,7);c.fill();}}}
  else if(K==='bee'){c.fillStyle=sil?wc:'rgba(225,240,250,.8)';for(const sy of[-1,1]){c.beginPath();c.ellipse(2,sy*12,9,13,sy*.3,0,7);c.fill();}c.fillStyle=wc;c.beginPath();c.ellipse(-4,0,16,10,0,0,7);c.fill();if(!sil){c.fillStyle=bc;c.fillRect(-10,-10,4,20);c.fillRect(-1,-10,4,20);}c.fillStyle=bc;c.beginPath();c.arc(14,0,7,0,7);c.fill();}
  else if(K==='stag'){c.fillStyle=wc;c.beginPath();c.ellipse(-4,0,22,13,0,0,7);c.fill();c.strokeStyle=wc;c.lineWidth=4;c.lineCap='round';for(const sy of[-1,1]){c.beginPath();c.moveTo(16,sy*4);c.quadraticCurveTo(34,sy*14,40,sy*2);c.stroke();}}
  else if(K==='cicada'){c.fillStyle=sil?wc:'rgba(220,235,240,.8)';for(const sy of[-1,1]){c.beginPath();c.ellipse(-6,sy*12,22,8,sy*.25,0,7);c.fill();}c.fillStyle=wc;c.beginPath();c.ellipse(0,0,18,9,0,0,7);c.fill();c.fillStyle=bc;c.beginPath();c.arc(16,0,7,0,7);c.fill();}
  else if(K==='hopper'){c.strokeStyle=bc;c.lineWidth=3;c.lineCap='round';for(const sy of[-1,1]){c.beginPath();c.moveTo(-6,sy*3);c.lineTo(-18,sy*14);c.lineTo(-30,sy*8);c.stroke();}c.fillStyle=wc;c.beginPath();c.ellipse(0,0,24,6,0,0,7);c.fill();c.beginPath();c.arc(24,0,6,0,7);c.fill();}
  else if(b.kind==='dragon'){c.fillStyle=sil?wc:'rgba(205,232,245,.75)';for(const sy of[-1,1])for(const k of[0,1]){c.beginPath();c.ellipse(-6+k*12,sy*16,5,17,0,0,7);c.fill();}
    c.fillStyle=wc;c.fillRect(-30,-2.5,62,5);c.beginPath();c.arc(32,0,5,0,7);c.fill();}
  else if(b.kind==='beetle'){c.fillStyle=wc;c.beginPath();c.ellipse(0,0,24,16,0,0,7);c.fill();c.fillStyle=bc;c.fillRect(-1,-16,2,32);c.beginPath();c.moveTo(22,-4);c.quadraticCurveTo(40,-10,40,-24);c.lineTo(36,-22);c.quadraticCurveTo(34,-10,22,4);c.fill();}
  else{c.fillStyle=wc;for(const sy of[-1,1]){c.beginPath();c.ellipse(4,sy*16,15,17,sy*.4,0,7);c.fill();c.beginPath();c.ellipse(-10,sy*13,10,12,-sy*.4,0,7);c.fill();}
    if(!sil){c.fillStyle=bc;for(const sy of[-1,1]){c.beginPath();c.arc(8,sy*22,3,0,7);c.fill();c.fillRect(-2,sy*6-1,16,2);}}
    c.fillStyle=bc;c.fillRect(-16,-2.5,32,5);}
  c.restore();
}
function miniDraw(cvs,fn){const r=cvs.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);cvs.width=Math.max(160,Math.round(r.width*d));cvs.height=Math.round(cvs.width*9/16);const c=cvs.getContext('2d');c.setTransform(cvs.width/160,0,0,cvs.height/90,0,0);fn(c);}

/* ================= 잡은 물고기 모달 ================= */
// 물고기 도감을 다 채우면 황금 낚싯대 (최고 단계 성능 + 희귀어 확률 보너스)
function giveGoldRod(){if(S.goldRod)return;S.goldRod=true;S.tools.rod=1;S.rod=MAX_ROD-1;save();if(IS.pl){IS.pl.tools.rod.userData.tier=-1;refreshGear();}renderHotbar&&renderHotbar();sfx('win');
  openModal(`<h2>🏆 물고기 도감 완성!</h2><p>${FISH.length}종의 물고기를 모두 모았어요! 섬 사람들이 모은 선물로 <b>황금 낚싯대</b>를 받았어요.</p><div class="facts"><div><span>성능</span><b>최고 단계</b></div><div><span>희귀어</span><b>+15%</b></div><div><span>모양</span><b>번쩍번쩍 황금</b></div></div><div class="btns"><button class="btn primary" id="mClose">고마워요!</button></div>`,'win');$('#mClose').onclick=closeModal;}
function showCatch(k){
  const sp=k.sp,r=RAR[sp.rar];
  const prev=S.dex[sp.id];const isNew=!prev,isRecord=prev&&k.cm>prev.best,prevBest=prev?.best;
  S.dex[sp.id]={n:(prev?.n||0)+1,best:Math.max(prev?.best||0,k.cm)};
  if(!S.goldRod&&FISH.every(f=>S.dex[f.id]))setTimeout(giveGoldRod,1200);
  const lv=gainXp(r.xp);save();updHud();if(typeof mpCatch==='function')mpCatch(sp,k.cm);
  const cap=TANKS[S.tankLv].cap,full=S.tank.length>=cap;
  const buttons=`<button class="btn primary" id="mTank" ${full?'disabled':''}>${full?`수조가 가득 (${cap}/${cap})`:`수조에 넣기 (${S.tank.length}/${cap})`}</button>
      <button class="btn" id="mPocket" ${freeSlots()?'':'disabled'}>${freeSlots()?'주머니에 넣기':'주머니 가득'}</button>
      <button class="btn" id="mSell">팔기 +${fmt(k.value)} G</button>
      <button class="btn" id="mFree">놓아주기 +3 XP</button>`;
  const info=cuInfoHtml(sp,k.cm,{title:`${josa(sp.name,'을','를')} 낚았다!`,isNew,isRecord,prevBest,value:k.value,buttons,extra:lv?`<span class="new">레벨 업! Lv.${S.level}</span>`:''});
  let done;
  if(window.THREE&&cuOpen(sp,k.cm,info))done=()=>{cuClose();endFishing();updHud();};
  else{openModal(info.replace('<div class="btns">','<canvas id="mcv"></canvas><div class="btns">'));drawModalFish(sp,k.cm);done=()=>{closeModal();endFishing();updHud();};}
  if(isNew){sfx('win');setTimeout(()=>sfx('catch'),450);vib([40,60,40,60,80]);const P=IS.pl&&IS.pl.g.position;if(P)pop('🆕 첫 발견!','#ffe066',P.x,P.y+2.8,P.z,true);toast(`🆕 처음 잡았다! ${sp.name} · 도감에 새로 등록했어요 (${FISH.filter(f=>S.dex[f.id]).length}/${FISH.length})`);}
  else if(isRecord)sfx('win');
  $('#mTank').onclick=()=>{if(S.tank.length>=cap)return;S.tank.push({id:S.uid++,sp:sp.id,cm:k.cm,value:k.value});sfx('buy');toast(`${josa(sp.name,'을','를')} 수조에 넣었다`);save();done();};
  $('#mPocket').onclick=()=>{if(!freeSlots())return;invAdd('fish',1,{sp:sp.id,cm:k.cm,value:k.value});sfx('pop');toast(`${josa(sp.name,'을','를')} 주머니에 넣었다`);save();done();renderPocket();};
  $('#mSell').onclick=()=>{S.gold+=k.value;sfx('buy');toast(`+${fmt(k.value)} G`);save();done();};
  $('#mFree').onclick=()=>{gainXp(3);toast(`${josa(sp.name,'이','가')} 고마워하며 헤엄쳐 갔다`);save();done();};
}
let modalAnim=null;
function drawModalFish(sp,cm){const cvs=$('#mcv');const L=sp.shape==='ribbon'?260:sp.shape==='sunfish'?150:clamp(110+cm*.4,120,230);
  const loop=()=>{if(!cvs.isConnected)return;miniDrawWide(cvs,c=>{drawFish(c,sp,165,82,L,1,performance.now()/1000);});modalAnim=requestAnimationFrame(loop);};loop();}
function drawModalMonster(m){const cvs=$('#mcv');const sc={kraken:.38,shark:.55,eel:.62,piranha:.8,puffer:.75,angler:.55,catfish:.62,crab:.7,jelly:.55}[m.kind];
  const loop=()=>{if(!cvs.isConnected)return;miniDrawWide(cvs,c=>{drawMonster(c,m,m.kind==='kraken'?160:165,m.kind==='kraken'?130:82,m.size*sc,performance.now()/1000,{dir:-1});});modalAnim=requestAnimationFrame(loop);};loop();}
function miniDrawWide(cvs,fn){const r=cvs.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);const w=Math.max(320,Math.round(r.width*d));if(cvs.width!==w){cvs.width=w;cvs.height=Math.round(w/2);}const c=cvs.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cvs.width,cvs.height);c.setTransform(cvs.width/320,0,0,cvs.height/160,0,0);fn(c);}
function openModal(html,cls=''){$('#mcard').className='mcard '+cls;$('#mcard').innerHTML=html;$('#modal').hidden=false;setTimeout(()=>{const b=$('#mcard .btn.primary:not(:disabled)')||$('#mcard .btn');b&&b.focus();},50);}
function closeModal(){$('#modal').hidden=true;$('#mcard').innerHTML='';if(modalAnim)cancelAnimationFrame(modalAnim);}
/* ================= 진행 / HUD ================= */
function gainXp(n){S.xp+=n;let up=false;while(S.xp>=needXp(S.level)){S.xp-=needXp(S.level);S.level++;up=true;}if(up){S.hp=maxHp();}updHud();return up;}
function updHud(){
  $('#sGold').textContent=fmt(S.gold);$('#sLv').textContent=S.level;$('#sXp').style.width=`${clamp(S.xp/needXp(S.level)*100,0,100)}%`;
  $('#sHp').textContent=`${Math.ceil(S.hp)}`;$('#sHpBar').style.width=`${clamp(S.hp/maxHp()*100,0,100)}%`;$('#sPot').textContent=S.potions;
  if($('#mGold')){$('#mGold').textContent=fmt(S.gold);$('#mHp').textContent=Math.ceil(S.hp);$('#mHpBar').style.width=`${clamp(S.hp/maxHp()*100,0,100)}%`;$('#mLv').textContent=S.level;}
}
let toastT=0;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),2800);}
function lockTabs(){const busy=!!B||F.mode!=='idle';document.querySelectorAll('button[data-view]').forEach(t=>t.disabled=busy&&t.dataset.view!=='island');}
function setView(v){
  if(v!=='island'&&(B||F.mode!=='idle'))return;
  view=v;document.body.dataset.view=v;
  document.querySelectorAll('button[data-view]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.view===v));
  $('#stageWrap').hidden=(v==='shop'||v==='dex');
  const aq3=v==='aquarium'&&!!window.THREE;cv.hidden=v!=='aquarium'||aq3;$('#aq3').hidden=!aq3;$('#cv3').hidden=v!=='island';
  $('#pIsland').hidden=v!=='island'||!!B;$('#pBattle').hidden=v!=='island'||!B;
  $('#pAquarium').hidden=v!=='aquarium';$('#pShop').hidden=v!=='shop';$('#pDex').hidden=v!=='dex';
  if(v!=='island'&&IS.talking)closeTalk();
  for(const id of['#mpBtn','#mpLog','#labels','#prompt','#joy','#reel','#bhp','#timing','#banner','#clock','#dialog','#hotbar','#bagBtn','#charge'])$(id).style.visibility=v==='island'?'':'hidden';
  if(IS.mode==='interior')$('#labels').style.visibility='hidden';
  if(v==='island'){initIsland();renderIslandPanel();renderHotbar();refreshIslandWorld();requestAnimationFrame(sizeIsland);}
  if(v==='aquarium'){if(aq3){aq3Init();requestAnimationFrame(aq3Fit);}renderAqPanel();requestAnimationFrame(fitCanvas);}
  if(v==='shop')renderShop();if(v==='dex')renderDex();
  lockTabs();updHud();
}

