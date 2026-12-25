'use strict';
/* ================= 아이템 · 주머니 ================= */
// 재료(mat) · 열매(fruit)는 겹쳐 담기고, 물고기 · 곤충 · 가구는 한 칸에 하나씩.
const ITEMS={
  branch:{n:'나뭇가지',c:'#b07a44',type:'mat',stack:30,price:2},
  stone:{n:'돌멩이',c:'#a3a9ae',type:'mat',stack:30,price:2},
  fiber:{n:'섬유',c:'#7cc65a',type:'mat',stack:30,price:2},
  log:{n:'통나무',c:'#8a5a32',type:'mat',stack:30,price:6},
  ore:{n:'철광석',c:'#e08a3c',type:'mat',stack:30,price:15},
  ornament:{n:'크리스마스 오너먼트',c:'#d82a2a',type:'mat',stack:30,price:25},
  shell:{n:'조개껍데기',c:'#f2b8a8',type:'mat',stack:30,price:8},
  herb:{n:'약초',c:'#d77be0',type:'mat',stack:30,price:6},
  snowball:{n:'눈덩이',c:'#e8f2fa',type:'mat',stack:10,price:1},
  apple:{n:'사과',c:'#e8483a',type:'fruit',stack:10,price:20,col:0xe8483a},
  orange:{n:'오렌지',c:'#f59a3a',type:'fruit',stack:10,price:20,col:0xf59a3a},
  peach:{n:'복숭아',c:'#f7a8a0',type:'fruit',stack:10,price:20,col:0xf7a8a0},
  cherry:{n:'체리',c:'#b8203a',type:'fruit',stack:10,price:20,col:0xb8203a},
  coconut:{n:'코코넛',c:'#7a5230',type:'fruit',stack:10,price:35,col:0x7a5230},
  fish:{n:'물고기',c:'#55b6e6',type:'fish',stack:1},
  bug:{n:'곤충',c:'#8fcf6a',type:'bug',stack:1},
  furn:{n:'가구',c:'#c89466',type:'furn',stack:1},
  gold:{n:'돈 주머니',c:'#f6c445',type:'gold',stack:1}
};
const MATS=Object.fromEntries(Object.entries(ITEMS).filter(([,v])=>v.type==='mat'));
const FRUITS=['apple','orange','peach','cherry'];
function itemName(it){if(!it)return'';if(it.k==='fish')return FISHBY[it.d.sp].name;if(it.k==='bug')return BUGBY[it.d.id].name;if(it.k==='furn')return FURN[it.d.id].name;return ITEMS[it.k].n;}
function itemColor(it){if(it.k==='fish')return FISHBY[it.d.sp].col.b;if(it.k==='bug')return'#'+BUGBY[it.d.id].col.toString(16).padStart(6,'0');if(it.k==='furn')return FURN[it.d.id].c||ITEMS.furn.c;return ITEMS[it.k].c;}
function itemPrice(it){if(it.k==='fish')return it.d.value;if(it.k==='bug')return BUGBY[it.d.id].price;if(it.k==='furn')return Math.round((FURN[it.d.id].price||40)*.5);return ITEMS[it.k].price;}
function ensurePocket(){
  if(!Array.isArray(S.pocket)){S.pocket=[];
    for(const [k,n] of Object.entries(S.inv||{}))for(let left=n;left>0;left-=30)S.pocket.push({k,n:Math.min(30,left)});
    for(const [id,n] of Object.entries(S.bugs||{}))for(let i=0;i<n;i++)S.pocket.push({k:'bug',n:1,d:{id}});
    S.inv={};S.bugs={};}
  while(S.pocket.length<S.pocketCap)S.pocket.push(null);
}
const invCount=k=>S.pocket.reduce((a,s)=>a+(s&&s.k===k?s.n:0),0);
const freeSlots=()=>S.pocket.filter(s=>!s).length;
function invAdd(k,n=1,d=null){
  const st=ITEMS[k].stack;let left=n;
  if(st>1)for(const s of S.pocket){if(left<=0)break;if(s&&s.k===k&&s.n<st){const a=Math.min(st-s.n,left);s.n+=a;left-=a;}}
  for(let i=0;i<S.pocket.length&&left>0;i++){if(!S.pocket[i]){const a=Math.min(st,left);S.pocket[i]={k,n:a,d:d?structuredClone(d):undefined};left-=a;}}
  return n-left;
}
function invRemove(k,n){let left=n;for(let i=S.pocket.length-1;i>=0&&left>0;i--){const s=S.pocket[i];if(s&&s.k===k){const a=Math.min(s.n,left);s.n-=a;left-=a;if(!s.n)S.pocket[i]=null;}}return n-left;}
function slotTake(i,n=1){const s=S.pocket[i];if(!s)return null;const it={k:s.k,n:Math.min(n,s.n),d:s.d};s.n-=it.n;if(s.n<=0)S.pocket[i]=null;return it;}
const canPay=need=>Object.entries(need).every(([k,v])=>invCount(k)>=v);
const pay=need=>{for(const [k,v] of Object.entries(need))invRemove(k,v);};
function needTxt(need){return Object.entries(need).map(([k,v])=>`${ITEMS[k].n} ${invCount(k)}/${v}`).join(' · ');}
function giveOrDrop(k,n,d,x,z){const got=invAdd(k,n,d);if(got<n){for(let i=0;i<n-got;i++)spawnDrop(k,x+rand(-.6,.6),z+rand(-.6,.6),d);toast('주머니가 가득 차서 바닥에 떨어뜨렸어요');}return got;}

/* ================= 주머니 화면 ================= */
let pocketSel=-1;
function renderPocket(){
  ensurePocket();
  const el=$('#pocket');if(!el)return;
  el.innerHTML=S.pocket.map((s,i)=>{if(!s)return`<button class="slot empty" data-i="${i}" aria-label="빈 칸"></button>`;
    const fresh=s.k==='fish'?`${s.d.cm}cm`:'';
    return`<button class="slot ${i===pocketSel?'sel':''}" data-i="${i}"><i style="background:${itemColor(s)}"></i><span>${itemName(s)}</span><b>${s.n>1?'×'+s.n:fresh}</b></button>`;}).join('');
  el.querySelectorAll('.slot').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;pocketSel=S.pocket[i]?(pocketSel===i?-1:i):-1;renderPocket();});
  const used=S.pocket.filter(Boolean).length;$('#pocketHead').textContent=`주머니 ${used}/${S.pocketCap}칸`;$('#bagCount').textContent=`${used}/${S.pocketCap}`;$('#bagBtn').classList.toggle('full',used>=S.pocketCap);
  renderPocketActs();
}
function renderPocketActs(){
  const box=$('#pocketActs');const s=S.pocket[pocketSel];
  if(!s){box.innerHTML='<span class="hint">물건을 누르면 먹기 · 풀어주기 · 배치하기 같은 일을 할 수 있어요.</span>';return;}
  const t=ITEMS[s.k].type,acts=[];
  if(t==='fruit')acts.push(['eat','먹기 (체력 +20 · 힘 충전)']);
  if(t==='fish'||t==='bug'||t==='sea')acts.push(['release','풀어주기']);
  if(t==='fish')acts.push(['tank','수조에 넣기']);
  if(t==='tree'&&IS.mode!=='interior')acts.push(['plant','앞에 심기']);
  if(IS.mode==='interior'&&!IS.inShop&&(t==='furn'||t==='fish'||t==='bug'||t==='fruit'))acts.push(['place','방에 배치하기']);
  if(IS.follower&&t==='fruit'||IS.follower&&s.k==='fiber')acts.push(['feed',`${IS.follower.def.name}에게 먹이 주기`]);
  acts.push(['drop','바닥에 내려놓기']);
  box.innerHTML=`<b>${itemName(s)}${s.n>1?' ×'+s.n:''}</b>`+acts.map(([a,l])=>`<button class="btn ${a==='eat'||a==='place'||a==='plant'?'primary':''}" data-a="${a}">${l}</button>`).join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>pocketAct(b.dataset.a));
}
function pocketAct(a){
  const i=pocketSel,s=S.pocket[i];if(!s)return;const P=IS.pl.g.position;
  if(a==='eat'){slotTake(i,1);S.hp=Math.min(maxHp(),S.hp+20);S.power=Math.min(9,(S.power||0)+1);playAnim('eat');sfx('heal');
    pop(`냠냠! 힘 ${S.power}`,'#fff',P.x,P.y+2.6,P.z);toast(S.power===1?'힘이 넘쳐요! 다음 도끼질 · 곡괭이질은 한 방에 끝나요.':`힘이 ${S.power}번 남았어요.`);}
  else if(a==='release'){const it=slotTake(i,1);releaseCreature(it);}
  else if(a==='tank'){if(S.tank.length>=TANKS[S.tankLv].cap){toast('수조가 가득 찼어요. 상점에서 넓힐 수 있어요.');return;}const it=slotTake(i,1);S.tank.push({id:S.uid++,sp:it.d.sp,cm:it.d.cm,value:it.d.value});toast(`${josa(FISHBY[it.d.sp].name,'을','를')} 수조에 넣었다`);}
  else if(a==='place'){if(!placeFromPocket(i))return;}
  else if(a==='feed'){feedFollower(i);}
  else if(a==='plant'){if(!plantSapling(i))return;}
  else if(a==='drop'){const it=slotTake(i,s.n);const fx=Math.sin(IS.pl.g.rotation.y),fz=Math.cos(IS.pl.g.rotation.y);
    if(IS.mode==='interior'){invAdd(it.k,it.n,it.d);toast('집 안에서는 “방에 배치하기”를 써요');return;}
    for(let k=0;k<Math.min(it.n,6);k++)spawnDrop(it.k,P.x+fx*1.1+rand(-.3,.3),P.z+fz*1.1+rand(-.3,.3),it.d,it.n>6&&k===0?it.n-5:1);playAnim('pick');}
  if(!S.pocket[i])pocketSel=-1;save();renderPocket();updHud();
}
function releaseCreature(it){
  const P=IS.pl.g.position;playAnim('pick');
  if(it.k==='fish'){const sp=FISHBY[it.d.sp];const w=findCast();if(w){splash3(w.x,w.z,10);ripple(w.x,w.z);}gainXp(3);toast(`${josa(sp.name,'이','가')} 고마워하며 헤엄쳐 갔다 (+3 XP)`);}
  else if(it.k==='bug'){const b=BUGBY[it.d.id];if(IS.mode!=='interior')spawnBug(Math.random,b,P.x,P.z);gainXp(2);toast(`${josa(b.name,'이','가')} 하늘로 날아갔다 (+2 XP)`);}
  sfx('pop');
}
