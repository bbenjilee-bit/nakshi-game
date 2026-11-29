'use strict';
/* ================= 섬 여행 ================= */
const PLANE_FARE=200;
const TRAVEL_INFO={
  home:{desc:'집과 작업대, 주민들이 있는 우리 섬.'},
  tropical:{desc:'1년 내내 여름. 야자수와 열대어, 비단날개나비, 거북이가 살아요.'},
  ice:{desc:'1년 내내 겨울. 빙어, 오로라 연어, 눈 덮인 숲과 여우가 있어요.'},
  bloom:{desc:'1년 내내 봄. 커다란 호수에 꽃잎 물고기, 벚꽃 연어가 살아요.'},
  volcano:{desc:'철광석이 잔뜩! 불꽃 도미, 불사조 잉어, 불꽃풍뎅이, 도마뱀이 살아요.'}
};
function openTravel(v){
  if(v==='boat'){
    openModal(`<h2>배</h2><p>직접 배를 몰고 바다를 다니며 낚시할 수 있어요. 섬에서 멀리 나갈수록 먼바다 물고기가 잡혀요. 다른 섬으로 떠날 수도 있어요.</p>
      <div class="recipes"><div class="rcp"><h3>배 몰기</h3><button class="btn primary" id="mSail">출항</button><p>WASD로 움직이고, 물을 보고 클릭하면 낚시. 뭍 가까이에서 E로 내려요.</p></div>${destRows('boat')}</div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);}
  else openModal(`<h2>${v==='boat'?'배':'수상 비행기'}</h2><p>${v==='plane'&&CUR.home?`어디로 날아갈까요? 한 번 타는 데 ${PLANE_FARE} G예요.`:'어디로 갈까요?'}</p>
      <div class="recipes">${destRows(v)}</div><div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;const ms=$('#mSail');if(ms)ms.onclick=startSail;
  $('#mcard').querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{closeModal();travel(b.dataset.dest,v);});
}
function destRows(v){
  return Object.keys(ISLANDS).filter(k=>k!==CUR.id).map(k=>{const fare=v==='plane'&&CUR.home?PLANE_FARE:0;const poor=S.gold<fare;
    return`<div class="rcp"><h3>${ISLANDS[k].name}</h3><button class="btn ${poor?'':'primary'}" data-dest="${k}" ${poor?'disabled':''}>${poor?'골드 부족':fare?`출발 · ${fare} G`:'출발'}</button><p>${TRAVEL_INFO[k].desc}</p></div>`;}).join('');
}
function travel(dest,v){
  if(F.mode!=='idle'||B)return;IS.sailing=false;
  if(v==='plane'&&CUR.home){if(S.gold<PLANE_FARE)return;S.gold-=PLANE_FARE;updHud();}
  closeTalk();sfx('cast');
  banner(v==='plane'?'부우웅— 이륙!':'뱃고동 소리와 함께 출발!','',1400);
  const f=$('#fade');f.classList.add('on','long');
  setTimeout(()=>{
    IS.arrivedBy=dest==='home'?null:v;
    buildWorld(dest);
    const vp=v==='boat'?IS.boatPos:IS.planePos;IS.pl.g.position.set(v==='boat'?0:0,.99,(v==='boat'?IS.boatPos.z:IS.planePos.z)-3);IS.pl.g.rotation.y=Math.PI;IS.yaw=0;
    if(IS.follower){IS.follower.x=IS.pl.g.position.x+.8;IS.follower.z=IS.pl.g.position.z+1;}
    save();renderPocket();
    setTimeout(()=>{f.classList.remove('on','long');banner(`${CUR.name}에 도착!`,'',1800);
      if(!CUR.home)setTimeout(()=>toast(`돌아갈 때는 부두 끝의 ${v==='boat'?'배':'비행기'}에서 E를 눌러요.`),1900);},300);
  },1400);
}
