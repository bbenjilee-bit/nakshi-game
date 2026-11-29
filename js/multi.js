'use strict';
/* ================= 함께 놀기 (같은 링크를 연 사람들) ================= */
// claude.ai의 room 기능으로 지금 이 게임을 열어 둔 사람끼리 서로의 캐릭터를 보고, 말풍선 채팅과 이모티콘을 나눠요.
// 모든 정보는 각자의 presence(내 상태 한 덩어리)로만 오가요. 저장되지 않고, 나가면 사라져요.
const MP={room:null,user:null,ghosts:new Map(),last:'',lastSend:0,names:{},log:[],seenSay:new Map(),seenCatch:new Map(),seenEmo:new Map(),open:false,peers:[]};
const EMOS=['👋','😄','❤️','🎉','🐟','😮'];
const clip=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,n);
// claude.ai 밖(GitHub Pages, 받은 HTML 파일)에서는 P2P로 직접 연결해요: 계정도 서버도 필요 없어요.
// 서로를 찾을 때만 공개 nostr 중계소를 쓰고, 게임 정보는 브라우저끼리 직접(WebRTC) 주고받아요.
const P2P_APP='simhae-nakshi-p2p-v1';
function p2pRoom(code){
  const T=window.TrysteroP2P;if(!T)return null;
  let room;try{room=T.joinRoom({appId:P2P_APP},'isl-'+(code||'all'));}catch(e){return null;}
  const st=room.makeAction('st');const peers=new Map(),subs=[];let my={},snap=null;
  const self={peer:'me',by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,updatedAt:Date.now()};
  const list=()=>snap||(snap=Object.freeze([Object.freeze({...self,presence:my}),...peers.values()]));
  const fire=(joined,left)=>{snap=null;const all=list();for(const f of subs)f({peers:all,joined,left,updated:[]});};
  room.onPeerJoin=id=>{st.send(my,{target:id}).catch(()=>{});};
  room.onPeerLeave=id=>{const p=peers.get(id);peers.delete(id);if(p)fire([],[p]);};
  st.onMessage=(data,ctx)=>{if(!data||typeof data!=='object'||Array.isArray(data))return;const id=String(ctx.peerId);const had=peers.has(id);
    const p=Object.freeze({peer:id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:Object.freeze(data),updatedAt:Date.now()});peers.set(id,p);fire(had?[]:[p],[]);};
  const hb=setInterval(()=>{st.send(my).catch(()=>{});const now=Date.now();for(const [id,p] of peers)if(now-p.updatedAt>15000){peers.delete(id);fire([],[p]);}},3000);
  return{p2p:true,presence:async patch=>{my={...my,...patch};for(const k in my)if(my[k]===null)delete my[k];snap=null;st.send(my).catch(()=>{});},
    peers:list,onPeers:fn=>{subs.push(fn);setTimeout(()=>fn({peers:list(),joined:list(),left:[],updated:[]}),0);return()=>{};},
    leave:()=>{clearInterval(hb);subs.length=0;room.leave().catch(()=>{});}};
}
function startP2P(){
  if(MP.room&&MP.room.leave)MP.room.leave();for(const k of[...MP.ghosts.keys()])dropGhost(k);MP.seenSay.clear();MP.seenEmo.clear();MP.seenCatch.clear();
  const r=p2pRoom(S.p2pRoom);if(!r){setStatus('함께 놀기에 연결할 수 없어요 (이 브라우저는 P2P를 지원하지 않아요).');return null;}
  MP.room=r;MP.mode='p2p';MP.last='';setStatus(`P2P로 연결했어요 · ${S.p2pRoom?`방 코드 “${S.p2pRoom}”`:'모두가 함께하는 방'} · 같은 방의 사람을 찾는 중…`);
  r.onPeers(onPeersChange);$('#mpRoomRow').hidden=false;sendPresence(true);return r;
}
function setStatus(t){const el=$('#mpStatus');if(el)el.textContent=t;}
function onPeersChange(ch){MP.peers=ch.peers;
  for(const p of ch.joined)if(!p.sameTab&&!p.isMe&&MP.started)setTimeout(()=>toast(`${peerName(p)}님이 들어왔어요!`),600);
  for(const p of ch.left){const g=MP.ghosts.get(p.peer);if(g)dropGhost(p.peer);if(!p.isMe)toast(`${peerName(p)}님이 나갔어요`);}
  if(MP.mode==='p2p'){const n=MP.peers.filter(p=>!p.isMe).length;setStatus(`P2P로 연결했어요 · ${S.p2pRoom?`방 코드 “${S.p2pRoom}”`:'모두가 함께하는 방'} · ${n?`${n}명과 연결됨`:'같은 방의 사람을 찾는 중…'}`);}
  resolveNames();renderMpList();}
async function initMulti(){
  let room=null;
  if(window.claude&&typeof window.claude.use==='function'){try{MP.user=await window.claude.use('user');}catch(e){}try{room=await window.claude.use('room');}catch(e){}}
  $('#mpBtn').hidden=false;setTimeout(()=>{MP.started=true;},2500);
  if(!room){startP2P();return;}
  MP.room=room;MP.mode='claude';setStatus('claude.ai로 연결했어요 · 이 게임에 초대된 사람과 함께해요');
  try{const me=MP.user?await MP.user.me():null;if(me){MP.myColor=me.color;if(!S.nick&&me.name)S.nick=clip(me.name,12);}}catch(e){}
  room.onPeers(onPeersChange,()=>{});
  sendPresence(true);
}
function peerName(p){const pr=p.presence||{};return clip(pr.nick,12)||(p.by&&MP.names[p.by])||'친구';}
async function resolveNames(){if(!MP.user)return;const ids=[...new Set(MP.peers.map(p=>p.by).filter(Boolean))];if(!ids.length)return;
  try{const ps=await MP.user.profiles(ids);for(const id of ids)MP.names[id]=clip(ps[id]&&ps[id].name,12);}catch(e){}}
function myPresence(){
  const P=IS.pl.g.position;const best=Object.entries(S.dex).sort((a,b)=>b[1].best-a[1].best)[0];
  return{isl:CUR.id,x:+P.x.toFixed(2),z:+P.z.toFixed(2),ry:+IS.pl.g.rotation.y.toFixed(2),mv:!!IS.moving,in:IS.mode==='interior',
    sail:!!IS.sailing,bx:IS.sailing?+IS.boatPos.x.toFixed(2):0,bz:IS.sailing?+IS.boatPos.z.toFixed(2):0,by:IS.sailing?+IS.boatYaw.toFixed(2):0,
    fish:F.mode!=='idle'&&!!F.to,tool:IS.toolShown||'',out:{h:S.outfit.hat,t:S.outfit.top,b:S.outfit.bottom,a:S.outfit.acc},
    nick:clip(S.nick,12),lv:S.level,dex:Object.keys(S.dex).length,best:best?{n:(FISH.find(f=>f.id===best[0])||{}).name||'',cm:best[1].best}:null,
    say:MP.say||null,emo:MP.emo||null,cat:MP.cat||null,battle:!!B};
}
function sendPresence(force){
  if(!MP.room||!IS.ready)return;const now=performance.now();if(!force&&now-MP.lastSend<160)return;
  const p=myPresence(),s=JSON.stringify(p);if(!force&&s===MP.last)return;MP.last=s;MP.lastSend=now;MP.room.presence(p).catch(()=>{});
}
function mpSay(text){text=clip(text,80).trim();if(!text||!MP.room)return;MP.say={t:text,ts:Date.now()};sendPresence(true);addLog('나',text,true);showBubble(null,text);}
function mpEmo(e){if(!MP.room)return;MP.emo={e,ts:Date.now()};sendPresence(true);const P=IS.pl.g.position;pop(e,'#fff',P.x,P.y+2.6,P.z,true);}
// 물고기를 잡으면 다른 사람에게 알려요 (희귀 이상)
function mpCatch(sp,cm){if(!MP.room||!sp||(sp.rar!=='rare'&&sp.rar!=='legendary'))return;MP.cat={n:sp.name,cm,r:sp.rar,ts:Date.now()};sendPresence(true);}
function addLog(who,text,me){MP.log.push({who,text,me,ts:Date.now()});if(MP.log.length>7)MP.log.shift();renderLog();}
function renderLog(){const el=$('#mpLog');if(!el)return;el.innerHTML='';
  for(const m of MP.log){const d=document.createElement('div');d.className='mpl'+(m.me?' me':'');const b=document.createElement('b');b.textContent=m.who;const s=document.createElement('span');s.textContent=' '+m.text;d.append(b,s);el.appendChild(d);}
  el.hidden=!MP.log.length;el.classList.remove('fade');clearTimeout(MP.logT);MP.logT=setTimeout(()=>el.classList.add('fade'),14000);}
function showBubble(peer,text){const g=peer?MP.ghosts.get(peer):null;const el=document.createElement('div');el.className='say';el.textContent=text;$('#labels').appendChild(el);
  const b={el,peer,until:performance.now()+5500};(MP.bubbles=MP.bubbles||[]).push(b);}
function makeGhost(p){
  const P=makePlayer(IS.M,{npc:true});curveAll(P.g);IS.sc.add(P.g);
  const el=document.createElement('div');el.className='lbl peerlbl';$('#labels').appendChild(el);
  const g={P,el,boat:null,outKey:'',parts:[],tx:0,tz:0,ry:0,walk:0,isl:null};MP.ghosts.set(p.peer,g);return g;
}
function dropGhost(peer){const g=MP.ghosts.get(peer);if(!g)return;IS.sc.remove(g.P.g);if(g.boat)IS.sc.remove(g.boat);g.el.remove();MP.ghosts.delete(peer);}
function updMulti(dt){
  if(!MP.room||!IS.ready)return;sendPresence(false);
  const peers=MP.room.peers(),seen=new Set();
  for(const p of peers){if(p.isMe||p.kind!=='viewer')continue;const pr=p.presence||{};
    // 말풍선 · 이모티콘 · 대어 알림은 바뀐 순간에 한 번만
    if(pr.say&&pr.say.ts&&MP.seenSay.get(p.peer)!==pr.say.ts){const first=!MP.seenSay.has(p.peer);MP.seenSay.set(p.peer,pr.say.ts);if(!first||Date.now()-pr.say.ts<8000){addLog(peerName(p),clip(pr.say.t,80));if(pr.isl===CUR.id)showBubble(p.peer,clip(pr.say.t,80));}}
    if(pr.cat&&pr.cat.ts&&MP.seenCatch.get(p.peer)!==pr.cat.ts){const first=!MP.seenCatch.has(p.peer);MP.seenCatch.set(p.peer,pr.cat.ts);if(!first)toast(`${peerName(p)}님이 ${clip(pr.cat.n,20)} ${Number(pr.cat.cm)||0} cm를 낚았어요!${pr.cat.r==='legendary'?' (전설!)':''}`);}
    const visible=pr.isl===CUR.id&&!pr.in&&IS.mode!=='interior'&&typeof pr.x==='number';
    if(!visible){const g=MP.ghosts.get(p.peer);if(g){g.P.g.visible=false;g.el.style.display='none';if(g.boat)g.boat.visible=false;}continue;}
    seen.add(p.peer);let g=MP.ghosts.get(p.peer);const fresh=!g;if(!g)g=makeGhost(p);
    if(pr.emo&&pr.emo.ts&&MP.seenEmo.get(p.peer)!==pr.emo.ts){const first=!MP.seenEmo.has(p.peer);MP.seenEmo.set(p.peer,pr.emo.ts);if(!first&&EMOS.includes(pr.emo.e))pop(pr.emo.e,'#fff',g.P.g.position.x,2.8,g.P.g.position.z,true);}
    g.P.g.visible=true;
    const ok=JSON.stringify(pr.out||{});if(ok!==g.outKey){g.outKey=ok;for(const m of g.parts){if(m.parent)m.parent.remove(m);}const o=pr.out||{};
      g.parts=outfitParts(g.P,{hat:OUTFITS[o.h]?o.h:null,top:OUTFITS[o.t]?o.t:null,bottom:OUTFITS[o.b]?o.b:null,acc:OUTFITS[o.a]?o.a:null});curveAll(g.P.g);}
    const x=clamp(+pr.x,-150,150),z=clamp(+pr.z,-150,150);
    if(pr.sail){if(!g.boat){g.boat=makeBoat(IS.M);curveAll(g.boat);IS.sc.add(g.boat);}g.boat.visible=true;const bx=+pr.bx,bz=+pr.bz;
      g.boat.position.x=lerp(g.boat.position.x||bx,bx,Math.min(1,dt*6));g.boat.position.z=lerp(g.boat.position.z||bz,bz,Math.min(1,dt*6));g.boat.rotation.y=+pr.by||0;g.boat.position.y=waveH(bx,bz,IS.t)*waveAmp(bx,bz)*.8;}
    else if(g.boat)g.boat.visible=false;
    const G=g.P.g;if(fresh){G.position.set(x,1,z);}
    G.position.x=lerp(G.position.x,x,Math.min(1,dt*8));G.position.z=lerp(G.position.z,z,Math.min(1,dt*8));
    const gy=pr.sail?.66+(g.boat?g.boat.position.y:0):onPier(G.position.x,G.position.z)?1:onBridge(G.position.x,G.position.z)?bridgeY(G.position.x,G.position.z):Math.max(hgt(G.position.x,G.position.z),-.2);
    G.position.y=lerp(G.position.y,gy,Math.min(1,dt*10));
    let d=(+pr.ry||0)-G.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));G.rotation.y+=d*Math.min(1,dt*10);
    g.walk+=pr.mv?dt*10:0;const sw=pr.mv?Math.sin(g.walk)*.6:0;g.P.legL.rotation.x=sw;g.P.legR.rotation.x=-sw;g.P.armL.rotation.x=-sw*.7;g.P.armR.rotation.x=pr.fish?-1.15:sw*.7;
    g.el.textContent=`${peerName(p)} · Lv.${Number(pr.lv)||1}${pr.fish?' 🎣':''}${pr.battle?' ⚔️':''}`;
    const s=toScreen(G.position.x,G.position.y+2.5,G.position.z);if(!s||s.d>60){g.el.style.display='none';}else{g.el.style.display='';g.el.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;}
  }
  for(const [peer,g] of MP.ghosts)if(!seen.has(peer)){g.P.g.visible=false;g.el.style.display='none';if(g.boat)g.boat.visible=false;}
  // 말풍선 위치
  const now=performance.now();MP.bubbles=(MP.bubbles||[]).filter(b=>{if(now>b.until||IS.mode==='interior'){b.el.remove();return false;}
    let pos;if(!b.peer){const P=IS.pl.g.position;pos=[P.x,P.y+3.1,P.z];}else{const g=MP.ghosts.get(b.peer);if(!g||!g.P.g.visible){b.el.style.display='none';return true;}const P=g.P.g.position;pos=[P.x,P.y+3.4,P.z];}
    const s=toScreen(...pos);if(!s){b.el.style.display='none';return true;}b.el.style.display='';b.el.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;return true;});
}
function renderMpList(){
  const el=$('#mpList');if(!el)return;const others=MP.peers.filter(p=>!p.isMe&&p.kind==='viewer');
  $('#mpCount').textContent=others.length?`${others.length+1}`:'';
  if(!MP.open)return;el.innerHTML='';
  const h=document.createElement('div');h.className='mph';h.textContent=others.length?`지금 함께하는 사람 ${others.length+1}명`:'아직 나 혼자예요. 링크를 친구에게 보내 봐요!';el.appendChild(h);
  const row=(name,pr,isMe,p)=>{const d=document.createElement('div');d.className='mpr';const n=document.createElement('b');n.textContent=name+(isMe?' (나)':'');
    const isl=ISLANDS[pr.isl]?ISLANDS[pr.isl].name:'?';const m=document.createElement('span');m.textContent=`Lv.${Number(pr.lv)||1} · ${isl} · 도감 ${Number(pr.dex)||0}종${pr.best&&pr.best.n?` · 최대어 ${clip(pr.best.n,16)} ${Number(pr.best.cm)||0}cm`:''}`;d.append(n,m);
    if(!isMe&&ISLANDS[pr.isl]&&pr.isl!==CUR.id){const b=document.createElement('button');b.className='btn';b.textContent=`${isl}으로 가기`;b.onclick=()=>{MP.open=false;$('#mpPanel').hidden=true;openTravel('plane');};d.appendChild(b);}
    el.appendChild(d);};
  if(IS.ready)row(S.nick||'나',myPresence(),true);for(const p of others)row(peerName(p),p.presence||{},false,p);
}
function bindMultiUI(){
  const rc=$('#mpRoom');rc.value=S.p2pRoom||'';rc.onchange=()=>{S.p2pRoom=clip(rc.value,20).trim().toLowerCase().replace(/[^a-z0-9가-힣_-]/g,'');rc.value=S.p2pRoom;save();if(MP.mode==='p2p')startP2P();};
  rc.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')rc.blur();});
  const nick=$('#mpNick');nick.value=S.nick||'';nick.onchange=()=>{S.nick=clip(nick.value,12).trim();save();sendPresence(true);renderMpList();};
  const toggle=()=>{MP.open=!MP.open;$('#mpPanel').hidden=!MP.open;nick.value=S.nick||'';renderMpList();if(MP.open)IS.keys.clear();};
  $('#mpBtn').onclick=toggle;if($('#mpBtn2'))$('#mpBtn2').onclick=toggle;$('#mpClose').onclick=toggle;
  const inp=$('#mpInput');
  const send=()=>{mpSay(inp.value);inp.value='';};
  $('#mpSend').onclick=send;
  for(const el of[inp,nick])el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&el===inp){send();}if(e.key==='Escape')el.blur();});
  $('#mpEmos').innerHTML='';for(const e of EMOS){const b=document.createElement('button');b.className='emo';b.textContent=e;b.onclick=()=>mpEmo(e);$('#mpEmos').appendChild(b);}
}
// 게임 스크립트가 모두 실행된 다음 연결해요
window.addEventListener('load',()=>{bindMultiUI();initMulti();});
