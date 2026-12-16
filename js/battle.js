'use strict';
/* ================= 전투 ================= */
let B=null;
// 괴물 힘은 내 장비에 맞춰 커져요: 체력은 내 공격력(작살 · 레벨)에, 공격력은 내 최대 체력에 비례. 보상도 함께 커져요.
function monsterScale(){
  // 한 단계 낮춘 난이도: 이전보다 체력 약 20%, 공격력 약 20% 낮아요
  let hpMul=Math.max(1,atk()/14)*.82*(1+S.rod*.004);let atkMul=Math.max(1,maxHp()/100)*.8*(1+wTier()*.006);
  // 눈꽃 섬 괴물은 조금 약해요
  if(F.zone==='ice'){hpMul*=.72;atkMul*=.72;}
  return{hpMul,atkMul,lv:1+wTier()+Math.floor(S.level/2),reward:Math.sqrt(hpMul*atkMul)};
}
function startBattle(m,MP){
  const P=IS.pl.g.position,ms=monsterScale(),mhp=Math.round(m.hp*ms.hpMul);
  B={m,MP,ms,mx:F.monPos.x,mz:F.monPos.z,hp:mhp,maxHp:mhp,turn:'player',defend:false,stunned:false,blind:0,bindCd:0,charging:false,spikes:false,bound:false,
    mLunge:0,hurt:0,pHurt:0,open:.3,tim:{x:0,dir:1,t:0},proj:null,busy:false,sink:0};
  F.mode='battle';$('#vignette').classList.remove('on');
  $('#blog').innerHTML='';blog(`${josa(m.name,'이','가')} 덤벼든다! ${m.desc}`,'bad');
  $('#foeName').textContent=`Lv.${ms.lv} ${m.name}`;$('#bhp').hidden=false;document.body.classList.add('inbattle');$('#pIsland').hidden=true;$('#pBattle').hidden=false;$('#prompt').hidden=true;
  showTool(wKey());IS.pl.g.rotation.y=Math.atan2(B.mx-P.x,B.mz-P.z);lockTabs();renderActs();
}
const wKey=()=>useSword()?'sword':'harpoon';
function blog(t,cls=''){const li=document.createElement('li');li.textContent=t;if(cls)li.className=cls;const ul=$('#blog');ul.appendChild(li);while(ul.children.length>4)ul.removeChild(ul.firstChild);}
function renderActs(){
  const pt=B&&B.turn==='player'&&!B.busy;
  document.querySelectorAll('#acts .act').forEach(b=>{const a=b.dataset.act;let dis=!pt;if(a==='bind'&&B&&B.bindCd>0)dis=true;if(a==='potion'&&S.potions<=0)dis=true;b.disabled=dis;});
  $('#bindSub').textContent=B&&B.bindCd>0?`재사용까지 ${B.bindCd}턴`:'65% 확률로 묶기 · 2';$('#potLbl').textContent=`회복약 ×${S.potions}`;$('#defSub').textContent=shieldOn()?'피해 85% 감소 + 반격 · 3':'받는 피해 70% 감소 · 3';$('#atkLbl').textContent=useSword()?'검 베기':'작살 찌르기';
  const timing=B&&B.turn==='timing';$('#acts').hidden=timing;$('#strikeBtn').hidden=!timing;$('#timing').hidden=!timing;
}
const mPos=()=>({x:B.mx,y:1.6*B.MP.size,z:B.mz});
const pPos=()=>{const p=IS.pl.g.position;return{x:p.x,y:p.y+2.2,z:p.z};};
function act(a){
  if(!B||B.turn!=='player'||B.busy)return;
  if(a==='attack'){B.turn='timing';B.tim={x:0,dir:1,t:0};$('#timMsg').textContent=B.blind>0?'시야가 흐리다! 커서가 빨라졌다':(useSword()?'가운데에서 베기! 검은 판정이 넓어요 (Space · 클릭)':'가운데에서 찌르기! (Space · 클릭)');renderActs();return;}
  if(a==='bind'){if(B.bindCd>0)return;B.bindCd=3;const dmg=Math.round(atk()*.5*rand(.9,1.1));dealToMonster(dmg,false);
    if(Math.random()<.65){B.bound=true;B.charging=false;blog(`낚싯줄로 휘감았다! ${dmg} 피해. 다음 턴에 움직이지 못한다.`,'good');}else blog(`줄을 던졌지만 빠져나갔다… ${dmg} 피해.`);endPlayerTurn();return;}
  if(a==='defend'){B.defend=true;B.gotHit=false;blog(shieldOn()?'방패를 들었다! 막아내면 반격한다.':useSword()?'검을 세우고 방어 자세를 취했다.':'작살을 세우고 방어 자세를 취했다.');endPlayerTurn();return;}
  if(a==='potion'){if(S.potions<=0)return;S.potions--;const h=Math.min(45,maxHp()-S.hp);S.hp+=h;sfx('heal');const p=pPos();pop(`+${Math.round(h)}`,'#7be08f',p.x,p.y,p.z,true);blog(`회복약을 마셨다. 체력 +${Math.round(h)}`,'good');endPlayerTurn();return;}
  if(a==='flee'){if(Math.random()<.5){blog('간신히 줄을 끊고 도망쳤다!');B.busy=true;renderActs();B.sink=.001;setTimeout(()=>{endBattle();toast('무사히 도망쳤다. 체력을 회복하고 다시 도전해요.');},900);return;}
    blog('도망치려 했지만 실패했다!','bad');endPlayerTurn();return;}
}
function strike(){
  if(!B||B.turn!=='timing')return;
  const d=Math.abs(B.tim.x-.5)/(useSword()?1.35:1);let mult,label,col;
  if(d<.045){mult=2;label='완벽!';col='#ffe066';}else if(d<.12){mult=1.3;label='좋아!';col='#7be08f';}else if(d<.24){mult=.8;label='스침';col='#ffffff';}else{mult=0;label='빗나감';col='#e8e0d0';}
  B.turn='anim';B.busy=true;renderActs();
  const s=new THREE.Vector3();
  if(useSword()){IS.pl.tools.sword.getWorldPosition(s);// 검기: 초승달 모양 빛이 날아가요
    const h=new THREE.Group();const arc=new THREE.Mesh(new THREE.TorusGeometry(.7,.09,6,20,Math.PI),basic(S.sword>=10?0xfff6a0:0xe8f6ff,{transparent:true,opacity:.85}));arc.rotation.z=Math.PI/2;h.add(arc);
    IS.sc.add(h);const t=mPos();B.proj={m:h,sx:s.x,sy:s.y,sz:s.z,tx:t.x,ty:t.y,tz:t.z,tm:0,mult,label,col,slash:true};sfx('chop');return;}
  IS.pl.tools.harpoon.getWorldPosition(s);showTool(null);
  const h=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.8,6),IS.M.iron);sh.rotation.x=Math.PI/2;h.add(sh);const hd=new THREE.Mesh(new THREE.ConeGeometry(.1,.35,6),IS.M.iron);hd.rotation.x=Math.PI/2;hd.position.z=1;h.add(hd);
  IS.sc.add(h);const t=mPos();B.proj={m:h,sx:s.x,sy:s.y+.3,sz:s.z,tx:t.x,ty:t.y,tz:t.z,tm:0,mult,label,col};sfx('cast');
}
function flashMats(mats,col){for(const m of mats)if(m.emissive){m.userData.e0=m.userData.e0??m.emissive.getHex();m.emissive.set(col);}setTimeout(()=>{for(const m of mats)if(m.emissive&&m.userData.e0!=null)m.emissive.setHex(m.userData.e0);},160);}
function dealToMonster(dmg,crit){B.hp=Math.max(0,B.hp-dmg);B.hurt=.5;const p=mPos();pop(crit?`${dmg}!!`:`${dmg}`,crit?'#ffe066':'#fff',p.x,p.y+.6,p.z,true);
  if(!B.m.land)splash3(B.mx,B.mz,crit?24:12,true,1.2,.3);flashMats(B.MP.mats,0xffffff);sfx(crit?'crit':'hit');shakeCam(crit?.35:.15);}
function resolveProj(){
  const p=B.proj;IS.sc.remove(p.m);B.proj=null;showTool(wKey());const mp=mPos();
  if(p.mult===0){blog(useSword()?'검기가 빗나갔다!':'작살이 빗나갔다!');sfx('miss');pop('빗나감','#e8e0d0',mp.x,mp.y,mp.z);splash3(B.mx+rand(-1,1),B.mz+rand(-1,1),10);}
  else{const dmg=Math.round(atk()*p.mult*rand(.9,1.1));dealToMonster(dmg,p.mult>=2);pop(p.label,p.col,mp.x,mp.y+1.6,mp.z);
    blog(useSword()?`${p.label} 검기가 베어냈다. ${dmg} 피해!`:`${p.label} 작살이 꽂혔다. ${dmg} 피해!`,p.mult>=1.3?'good':'');
    if(B.spikes){const r=Math.round(dmg*.4);hurtPlayer(r);blog(`가시에 찔렸다! ${r} 반사 피해.`,'bad');}}
  if(B.blind>0)B.blind--;endPlayerTurn();
}
function endPlayerTurn(){B.spikes=false;B.busy=true;B.turn='anim';renderActs();
  if(B.hp<=0){B.sink=.001;setTimeout(winBattle,1100);return;}if(S.hp<=0){setTimeout(loseBattle,700);return;}setTimeout(monsterTurn,750);}
function hurtPlayer(d){if(B)B.gotHit=true;S.hp=Math.max(0,S.hp-d);B.pHurt=.5;const p=pPos();pop(`-${d}`,'#ff8a78',p.x,p.y,p.z,true);flashMats(IS.pl.mats||[],0xff4a3a);shakeCam(.3);sfx('hurt');updHud();}
function pickMove(){const m=B.m;let pool=m.moves.filter(mv=>!(mv.t==='heal'&&B.hp>B.maxHp*.6)&&!(mv.t==='charge'&&B.lastCharge));const tw=pool.reduce((a,b)=>a+b.w,0);let r=Math.random()*tw;for(const mv of pool){r-=mv.w;if(r<=0)return mv;}return pool[0];}
function monsterTurn(){
  if(!B)return;const m=B.m;
  if(B.bound){B.bound=false;blog(`${josa(m.name,'은','는')} 줄에 묶여 꼼짝 못 한다!`,'good');return setTimeout(playerTurnStart,600);}
  const lunge=()=>{B.mLunge=1;};const dmgOf=mult=>{let d=m.atk*B.ms.atkMul*mult*rand(.85,1.15)*(1-shieldBlock());if(B.defend)d*=shieldOn()?.15:.3;return Math.max(1,Math.round(d));};
  B.lastCharge=false;
  if(B.charging){B.charging=false;const mv=m.moves.find(x=>x.t==='charge');lunge();const d=dmgOf(2.6);setTimeout(()=>{hurtPlayer(d);blog(`${mv.big}! ${d} 피해${B.defend?' (방어 성공)':''}`,'bad');afterMonster();},300);return;}
  const mv=pickMove();
  if(mv.t==='hit'){lunge();const d=dmgOf(mv.m);setTimeout(()=>{hurtPlayer(d);blog(`${mv.n}! ${d} 피해`,'bad');afterMonster();},300);}
  else if(mv.t==='multi'){let total=0;for(let i=0;i<mv.hits;i++){const d=dmgOf(mv.m);total+=d;setTimeout(()=>{if(B){B.mLunge=1;setTimeout(()=>B&&hurtPlayer(d),150);}},i*330);}
    setTimeout(()=>{blog(`${mv.n}! ${mv.hits}연타로 총 ${total} 피해`,'bad');afterMonster();},mv.hits*330+250);}
  else if(mv.t==='stun'){lunge();const d=dmgOf(mv.m);setTimeout(()=>{hurtPlayer(d);if(!B.defend){B.stunned=true;blog(`${mv.n}! ${d} 피해. 몸이 마비됐다!`,'bad');}else blog(`${mv.n}! 방어해서 마비는 피했다. ${d} 피해`);afterMonster();},300);}
  else if(mv.t==='blind'){const d=dmgOf(mv.m);setTimeout(()=>{hurtPlayer(d);B.blind=2;blog(`${mv.n}! 눈앞이 흐려져 조준이 어려워진다. (${d} 피해)`,'bad');afterMonster();},250);}
  else if(mv.t==='charge'){B.charging=true;B.lastCharge=true;blog(`${josa(m.name,'이','가')} ${mv.n}… 다음 턴에 강력한 공격이 온다! 방어하거나 줄로 묶어요.`,'bad');shakeCam(.2);afterMonster();}
  else if(mv.t==='spikes'){B.spikes=true;blog(`${mv.n}! 이번 턴에 공격하면 가시에 찔린다.`,'bad');afterMonster();}
  else if(mv.t==='heal'){const h=Math.round(B.maxHp*mv.amt);B.hp=Math.min(B.maxHp,B.hp+h);const p=mPos();pop(`+${h}`,'#7be08f',p.x,p.y,p.z,true);blog(`${mv.n}! 체력을 ${h} 회복했다.`,'bad');afterMonster();}
}
function afterMonster(){if(!B)return;
  if(B.defend&&shieldOn()&&B.gotHit&&S.hp>0){const c=Math.max(1,Math.round(atk()*.4*rand(.9,1.1)));dealToMonster(c,false);blog(`방패로 막고 반격했다! ${c} 피해`,'good');
    if(B.hp<=0){B.defend=false;B.busy=true;B.turn='anim';renderActs();B.sink=.001;setTimeout(winBattle,1100);return;}}
  B.defend=false;if(S.hp<=0)return setTimeout(loseBattle,700);setTimeout(playerTurnStart,550);}
function playerTurnStart(){if(!B)return;if(B.bindCd>0)B.bindCd--;
  if(B.stunned){B.stunned=false;blog('마비되어 움직일 수 없다!','bad');B.turn='anim';renderActs();return setTimeout(monsterTurn,800);}
  B.turn='player';B.busy=false;renderActs();}
function winBattle(){
  if(!B)return;if(B.m.land)return lmWin();const m=B.m;sfx('win');const rg=Math.round(m.gold*B.ms.reward),rx=Math.round(m.xp*B.ms.reward);S.gold+=rg;const lv=gainXp(rx);S.mdex[m.id]=(S.mdex[m.id]||0)+1;save();const first=S.mdex[m.id]===1;
  openModal(`<h2>${josa(m.name,'을','를')} 쓰러뜨렸다!</h2><canvas id="mcv"></canvas>
    <div class="facts"><div><span>보상</span><b>+${fmt(rg)} G</b></div><div><span>경험치</span><b>+${rx}</b></div><div><span>전리품</span><b style="font-size:14px">${m.trophy}</b></div></div>
    ${first?'<span class="new">새로운 괴물을 도감에 기록했다.</span>':''}${lv?`<span class="new">레벨 업! Lv.${S.level} · 체력과 공격력이 올랐다.</span>`:''}
    ${muHasMon(m.id)?`<span class="new">괴물 물고기관 수조에 이미 ${MU_MON_MAX}마리가 있어요. 수조가 꽉 찼어요.</span>`:`<span class="new">기절한 괴물을 그물로 건졌다! 아쿠아리움 괴물 물고기관(${isRiverMon(m)?'강 괴물':'바다 괴물'})에 넣을 수 있어요. (지금 ${muMonN(m.id)}/${MU_MON_MAX}마리)</span>`}
    <div class="btns">${muHasMon(m.id)?'':`<button class="btn primary" id="mAq">🐙 아쿠아리움에 넣기 (${muMonN(m.id)+1}/${MU_MON_MAX})</button>`}<button class="btn${muHasMon(m.id)?' primary':''}" id="mOk">섬으로 돌아가기</button></div>`,'win');
  drawModalMonster(m);$('#mOk').onclick=()=>{closeModal();endBattle();};B.turn='end';
  const aq=$('#mAq');if(aq)aq.onclick=()=>{museum().mon[m.id]=Math.min(MU_MON_MAX,muMonN(m.id)+1);S.gold+=100;save();sfx('win');toast(`${josa(m.name,'이','가')} 아쿠아리움 괴물 물고기관으로 옮겨졌어요! (${muMonN(m.id)}/${MU_MON_MAX}) +100 G`);closeModal();endBattle();};
}
function loseBattle(){
  if(!B)return;if(B.m.land)return lmLose();const m=B.m;sfx('lose');const lost=0;S.hp=maxHp();save();
  openModal(`<h2>정신을 잃었다…</h2><p>${josa(m.name,'에게','에게')} 당해 물에 빠졌다. 정신을 차려 보니 집 앞이었다. 골드는 그대로다.</p>
    <div class="facts"><div><span>잃은 골드</span><b>없음</b></div><div><span>남은 체력</span><b>${S.hp}</b></div><div><span>조언</span><b style="font-size:13px">${useSword()?'검과 방패를':'작살을'} 강화해요</b></div></div>
    <div class="btns"><button class="btn primary" id="mOk">다시 일어서기</button></div>`);
  $('#mOk').onclick=()=>{closeModal();endBattle();IS.sailing=false;if(CUR.home)IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);else IS.pl.g.position.set(0,.99,CUR.pier0+1.5);};B.turn='end';
}
function endBattle(){
  if(B&&B.MP){const g=B.MP.g;IS.sc.remove(g);}
  B=null;$('#bhp').hidden=true;document.body.classList.remove('inbattle');$('#timing').hidden=true;$('#pBattle').hidden=true;$('#pIsland').hidden=view!=='island';endFishing();renderIslandPanel();updHud();
}
function updBattle(dt){
  if(!B)return;const P=IS.pl.g.position,g=B.MP.g;
  B.hurt=Math.max(0,B.hurt-dt);B.pHurt=Math.max(0,B.pHurt-dt);B.mLunge=Math.max(0,B.mLunge-dt*2.2);
  if(B.m.land)lmBattlePose(dt);else{
  const lu=Math.sin(B.mLunge*Math.PI),dx=P.x-B.mx,dz=P.z-B.mz,d=Math.hypot(dx,dz)||1;
  const sinkY=B.sink>0?(B.sink=Math.min(1,B.sink+dt*.8))*-5:0;
  let lk=.45;while(lk>.02&&hgt(B.mx+dx*lk*lu,B.mz+dz*lk*lu)>-.35)lk*=.6;/* 덤벼들어도 땅 위로 올라오지 않아요 */
  g.position.set(B.mx+dx/d*lu*d*lk,.2+Math.sin(IS.t*1.6)*.12+sinkY+({kraken:-.6,crab:-1.15,jelly:-1.1}[B.MP.kind]||0),B.mz+dz/d*lu*d*lk);g.lookAt(P.x,g.position.y,P.z);
  B.open=lerp(B.open,B.mLunge>0?1:.25+.15*Math.sin(IS.t*2),dt*6);animMonster(B.MP,IS.t,B.open);
  if(Math.random()<dt*3)ripple(g.position.x+rand(-1.5,1.5),g.position.z+rand(-1.5,1.5));}
  if(B.turn==='timing'){const sp=(1.25+B.m.atk*.012)*(B.blind>0?1.8:1);B.tim.x+=B.tim.dir*sp*dt;if(B.tim.x>1){B.tim.x=1;B.tim.dir=-1;}if(B.tim.x<0){B.tim.x=0;B.tim.dir=1;}B.tim.t+=dt;$('#timCur').style.left=`${B.tim.x*100}%`;if(B.tim.t>6){B.tim.x=0;strike();}}
  if(B.proj){const p=B.proj;p.tm+=dt*2.6;const u=clamp(p.tm,0,1);const x=lerp(p.sx,p.tx,u),y=lerp(p.sy,p.ty,u)+Math.sin(u*Math.PI)*1.5,z=lerp(p.sz,p.tz,u);if(p.slash){p.m.position.set(lerp(p.sx,p.tx,u),lerp(p.sy,p.ty,u),lerp(p.sz,p.tz,u));p.m.lookAt(p.tx,p.ty,p.tz);p.m.rotateZ(u*.6);p.m.scale.setScalar(1+u*.8);}else{p.m.lookAt(x+(p.tx-p.sx)*.1,y+(Math.cos(u*Math.PI)*.3),z+(p.tz-p.sz)*.1);p.m.position.set(x,y,z);}if(u>=1)resolveProj();}
  $('#hpMe').style.width=`${S.hp/maxHp()*100}%`;$('#hpMeTxt').textContent=`${Math.ceil(S.hp)} / ${maxHp()}`;$('#hpFoe').style.width=`${B.hp/B.maxHp*100}%`;$('#hpFoeTxt').textContent=`${Math.ceil(B.hp)} / ${B.maxHp}`;
  const tg=(arr)=>arr.filter(Boolean).map(t=>`<span>${t}</span>`).join('');
  $('#tagMe').innerHTML=tg([B.defend&&'방어 중',B.stunned&&'마비',B.blind>0&&`시야 흐림 ${B.blind}`]);$('#tagFoe').innerHTML=tg([B.charging&&'강공격 준비!',B.spikes&&'가시 갑옷',B.bound&&'묶임']);
}

