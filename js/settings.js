'use strict';
/* ================= 설정: 집으로 돌아가기 · 그래픽 품질 · 세이브 내보내기/불러오기 ================= */

/* ---------- 🏠 집으로 돌아가기: 어디에 갇혀도 집 앞으로 ---------- */
function goHomeNow(){
  if(!IS.ready)return;
  if(B){toast('전투 중에는 돌아갈 수 없어요');return;}
  try{closeModal();}catch(e){}try{closeTalk();}catch(e){}
  try{endPlace(true);}catch(e){}if(IS.build&&typeof setBuild==='function')setBuild(null);
  F.mode='idle';F.t=0;if(IS.line)IS.line.visible=false;if(IS.bob)IS.bob.visible=false;if(IS.shadow)IS.shadow.visible=false;
  const wasRide=!!IS.ride;
  fade(()=>{
    if(IS.mode==='interior'){if(IS.isc)IS.isc.remove(IS.pl.g);IS.sc.add(IS.pl.g);IS.mode='out';CURVE_U.value=CURVE;
      Object.assign(IS,{inShop:false,inHall:false,inHotel:false,inMuseum:false,inRes:null,inIgloo:false,hotelSi:-1,muRoom:-1});
      $('#interiorBar').hidden=true;$('#labels').style.visibility='';}
    IS.sailing=false;IS.boatSpd=0;IS.ride=null;leaveRides();IS.fainted=false;if(IS.sit)setSit(false);
    if(!CUR.home||IS.needRebuild){IS.needRebuild=false;IS.arrivedBy=null;buildWorld('home');}
    IS.pl.g.position.set(SPAWN.x,LAND,SPAWN.z);IS.pl.g.rotation.y=Math.PI;IS.yaw=0;
    if(IS.follower){IS.follower.x=SPAWN.x+.8;IS.follower.z=SPAWN.z+1;}
    if(wasRide&&typeof sendPresence==='function')sendPresence(true);
    save();renderPocket();updHud();toast('🏠 집 앞으로 돌아왔어요');
  },600);
}

/* ---------- 그래픽 품질 (바꾸면 새로고침해요) ---------- */
const GFX_NAME={low:'낮음',mid:'보통',high:'높음'};
function openGfx(){
  const cur=gfxLevel();
  openModal(`<h2>🎨 그래픽 품질</h2><p>휴대폰이 뜨겁거나 끊기면 낮춰 보세요. 바꾸면 저장하고 새로고침해요.</p>
    <div class="btns" style="flex-wrap:wrap">${['low','mid','high'].map(k=>`<button class="btn${k===cur?' primary':''}" data-g="${k}">${GFX_NAME[k]}${k===cur?' ✓':''}</button>`).join('')}</div>
    <p style="font-size:13px;opacity:.8">낮음: 그림자 끔 · 선명도 낮춤<br>보통: 가벼운 그림자 (휴대폰 기본)<br>높음: 부드러운 그림자 · 가장 선명하게</p>
    <div class="btns"><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#mcard').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;closeModal();if(g===cur)return;
    try{localStorage.setItem(GFX_KEY,g);}catch(e){}save();toast(`그래픽을 ${GFX_NAME[g]}(으)로 바꿨어요. 다시 불러올게요…`);setTimeout(()=>location.reload(),900);});
}

/* ---------- 💾 세이브 내보내기 · 불러오기 ---------- */
function saveText(){save();return JSON.stringify(S);}
function exportSave(){
  const txt=saveText(),d=new Date(),name=`심해낚시왕-세이브-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;
  openModal(`<h2>💾 세이브 내보내기</h2><p>파일로 받거나 글자를 복사해 두면, 다른 기기나 나중에 그대로 불러올 수 있어요.</p>
    <textarea id="svTxt" readonly style="width:100%;height:110px;font-size:11px;box-sizing:border-box">${txt.replace(/</g,'&lt;')}</textarea>
    <div class="btns" style="flex-wrap:wrap"><button class="btn primary" id="svDl">파일로 받기</button><button class="btn" id="svCp">복사하기</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#svDl').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);toast('세이브 파일을 받았어요');}catch(e){toast('파일로 받을 수 없어요. 복사하기를 써 주세요');}};
  $('#svCp').onclick=async()=>{const ta=$('#svTxt');try{await navigator.clipboard.writeText(txt);toast('복사했어요! 메모장 같은 곳에 붙여 넣어 두세요');}catch(e){ta.select();try{document.execCommand('copy');toast('복사했어요!');}catch(e2){toast('글자를 길게 눌러 직접 복사해 주세요');}}};
}
function importSave(){
  openModal(`<h2>📂 세이브 불러오기</h2><p>내보낸 파일을 고르거나 글자를 붙여 넣어요. <b>지금 진행 상황은 덮어써져요</b> (지금 것은 자동 백업에 남겨 둬요).</p>
    <input type="file" id="svFile" accept=".json,application/json,text/plain" style="margin:6px 0">
    <textarea id="svIn" placeholder="여기에 세이브 글자를 붙여 넣어요" style="width:100%;height:100px;font-size:11px;box-sizing:border-box"></textarea>
    <div class="btns"><button class="btn primary" id="svGo">불러오기</button><button class="btn" id="mClose">닫기</button></div>`);
  $('#mClose').onclick=closeModal;
  $('#svFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#svIn').value=r.result;};r.readAsText(f);};
  $('#svGo').onclick=()=>{let o;try{o=JSON.parse($('#svIn').value.trim());}catch(e){toast('세이브 글자가 올바르지 않아요');return;}
    if(!o||typeof o!=='object'||typeof o.gold!=='number'||!o.inv){toast('이 게임의 세이브가 아닌 것 같아요');return;}
    try{localStorage.setItem(SAVE_KEY+'-bak',JSON.stringify(S));localStorage.setItem(SAVE_KEY,JSON.stringify(o));}catch(e){toast('저장 공간이 부족해서 불러오지 못했어요');return;}
    closeModal();toast('세이브를 불러왔어요! 다시 시작할게요…');window.__noSaveOnUnload=true;setTimeout(()=>location.reload(),900);};
}

/* ---------- ☰ 메뉴 연결 ---------- */
(function(){
  const g=$('#mGfx');if(g){g.textContent=`🎨 그래픽: ${GFX_NAME[gfxLevel()]}`;g.onclick=openGfx;}
  const h=$('#mHome');if(h)h.onclick=goHomeNow;
  const ex=$('#mExport');if(ex)ex.onclick=exportSave;
  const im=$('#mImport');if(im)im.onclick=importSave;
  if(SAVE_NOTE)setTimeout(()=>toast(SAVE_NOTE),2500);
  // 마을의 동물 우리가 없어졌어요: 우리에 있던 동물은 아쿠아리움 동물관으로 옮겨요
  if(S.pen&&S.pen.length){S.museum=S.museum||{fish:{},bug:{},ani:{}};S.museum.ani=S.museum.ani||{};const n=S.pen.length;
    for(const p of S.pen)S.museum.ani[p.id]=true;S.pen=[];S.penBuilt=false;save();setTimeout(()=>toast(`동물 우리에 있던 동물 ${n}마리를 아쿠아리움 동물관으로 옮겼어요 🐾`),3200);}
  else if(S.penBuilt){S.penBuilt=false;save();}
})();
