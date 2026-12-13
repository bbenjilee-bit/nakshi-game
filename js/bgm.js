'use strict';
/* ================= 배경음악 =================
   직접 지은 잔잔한 곡을 WebAudio로 그 자리에서 연주해요 (파일 없음).
   아침 · 낮은 경쾌하게, 저녁은 포근하게, 밤은 느리고 조용하게, 괴물과 싸울 땐 긴장감 있게.
   건물 안에서는 작게, 물속에 잠수하면 먹먹하게 들려요. 메뉴의 🎵 버튼으로 끄고 켤 수 있어요. */
const BGM_SONGS={
  // 화음: [근음(미디), 종류]  · 종류 M=장3화음 m=단3화음 M7 m7 7
  morning:{bpm:100,key:65,scale:[0,2,4,7,9],prog:[[65,'M'],[62,'m7'],[70,'M7'],[72,'7'],[65,'M'],[69,'m7'],[70,'M'],[72,'M']],swing:.08,perc:1,vol:1},
  day:{bpm:92,key:67,scale:[0,2,4,7,9],prog:[[67,'M7'],[64,'m7'],[60,'M7'],[62,'7'],[67,'M'],[71,'m7'],[60,'M7'],[62,'M']],swing:.12,perc:1,vol:1},
  eve:{bpm:80,key:62,scale:[0,2,4,7,9],prog:[[62,'M7'],[67,'M7'],[59,'m7'],[64,'7'],[62,'M7'],[66,'m7'],[67,'M7'],[69,'7']],swing:.1,perc:.5,vol:.9},
  night:{bpm:66,key:63,scale:[0,2,3,7,10],prog:[[63,'M7'],[68,'M7'],[60,'m7'],[65,'m7']],swing:0,perc:0,vol:.8},
  battle:{bpm:138,key:62,scale:[0,3,5,7,10],prog:[[62,'m'],[58,'M'],[60,'M'],[62,'m'],[62,'m'],[65,'M'],[60,'M'],[57,'M']],swing:0,perc:2,vol:1.05}
};
const CHORD={M:[0,4,7],m:[0,3,7],M7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10]};
const mtof=m=>440*Math.pow(2,(m-69)/12);
let BGM=null;
function bgmOn(){return S.sound&&S.bgm!==false;}
function bgmInit(){
  if(BGM||!AC)return;
  try{const g=AC.createGain();g.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;lp.Q.value=.5;
    // 살짝 울리는 공간감 (짧은 메아리)
    const dl=AC.createDelay(1);dl.delayTime.value=.27;const fb=AC.createGain();fb.gain.value=.22;const wet=AC.createGain();wet.gain.value=.25;const dlp=AC.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2200;
    const bus=AC.createGain();bus.connect(lp);bus.connect(dl);dl.connect(dlp).connect(fb).connect(dl);dlp.connect(wet).connect(lp);lp.connect(g).connect(AC.destination);
    BGM={g,lp,bus,next:AC.currentTime+.3,bar:0,song:null,cur:null};}catch(e){BGM=null;}}
// 같은 마디 번호에서는 언제나 같은 가락이 나오게 (곡처럼 반복되도록) 씨앗을 고정해요
function bgmRng(n){let a=n*2654435761>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function bgmNote(type,f,t,dur,vol){
  const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;
  if(type==='keys'){// 부드러운 건반: 삼각파 + 살짝 맑은 배음
    o.type='triangle';const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.25;o2.connect(g2).connect(g);o2.start(t);o2.stop(t+dur+.05);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(vol*.35,t+.25);g.gain.exponentialRampToValueAtTime(.0005,t+dur);}
  else if(type==='pad'){o.type='sine';g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.3);g.gain.linearRampToValueAtTime(0,t+dur);}
  else if(type==='bass'){o.type='sine';g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0005,t+dur);}
  else if(type==='bell'){// 칼림바 같은 맑은 소리
    o.type='sine';const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=f*4.2;g2.gain.setValueAtTime(vol*.35,t);g2.gain.exponentialRampToValueAtTime(.0005,t+.18);o2.connect(g2).connect(BGM.bus);o2.start(t);o2.stop(t+.2);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+dur);}
  else if(type==='saw'){o.type='sawtooth';const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.setValueAtTime(2400,t);f2.frequency.exponentialRampToValueAtTime(500,t+dur);o.disconnect();o.connect(f2).connect(g);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+dur);}
  if(type!=='saw')o.connect(g);g.connect(BGM.bus);o.start(t);o.stop(t+dur+.05);}
function bgmHit(kind,t,vol){// 가벼운 타악기: 셰이커 · 북
  const len=kind==='kick'?.18:.06,b=AC.createBuffer(1,Math.ceil(AC.sampleRate*len),AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,kind==='kick'?3:2);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type=kind==='kick'?'lowpass':'highpass';f.frequency.value=kind==='kick'?160:6500;g.gain.value=vol;s.connect(f).connect(g).connect(BGM.bus);s.start(t);
  if(kind==='kick'){const o=AC.createOscillator(),og=AC.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.15);og.gain.setValueAtTime(vol*1.6,t);og.gain.exponentialRampToValueAtTime(.0005,t+.18);o.connect(og).connect(BGM.bus);o.start(t);o.stop(t+.2);}}
// 마디 하나(16칸)를 미리 예약해요
function bgmBar(song,bar,t0){
  const sp=60/song.bpm/4,ch=song.prog[bar%song.prog.length],root=ch[0],tones=CHORD[ch[1]],v=song.vol;
  const phrase=Math.floor(bar/2)%8,form=[0,0,1,0,2,2,1,3][phrase];// 가-가-나-가-다-다-나-라 짜임
  const rnd=bgmRng(form*97+(bar%2)*13+song.key);
  const at=i=>t0+i*sp+(i%2?song.swing*sp:0);
  const battle=song===BGM_SONGS.battle;
  // 베이스
  if(battle){for(let i=0;i<16;i+=2)bgmNote('bass',mtof(root-24+(i%8===6?7:0)),at(i),sp*1.8,.16*v);}
  else{bgmNote('bass',mtof(root-24),at(0),sp*7,.17*v);bgmNote('bass',mtof(root-24+7),at(8),sp*6,.12*v);if(song.perc)bgmNote('bass',mtof(root-24+12),at(14),sp*1.5,.07*v);}
  // 화음
  if(song===BGM_SONGS.night){for(const n of tones)bgmNote('pad',mtof(root-12+n),at(0),sp*16,.035*v);}
  else if(battle){for(const i of[0,3,6,10,12])for(const n of tones)bgmNote('saw',mtof(root-12+n),at(i),sp*1.6,.018*v);}
  else{for(const i of[0,6,10])for(const n of tones)bgmNote('keys',mtof(root-12+n),at(i),sp*(i===0?6:4),.026*v);}
  // 가락: 음계 안에서 가까운 음으로 움직이고, 센박에는 화음 음을 골라요
  const sc=[];for(let o=0;o<2;o++)for(const n of song.scale)sc.push(song.key+n+o*12);
  const pats=[[0,3,6,8,10,12],[0,2,4,8,11,14],[0,4,6,7,8,12],[0,6,8,10,12,14],[2,4,6,10,12]];
  const pat=battle?[0,2,3,4,6,8,10,11,12,14]:pats[Math.floor(rnd()*pats.length)];let idx=Math.floor(rnd()*4)+2;
  const rest=!battle&&bar%2===1&&rnd()<.35;// 가끔은 쉬어 가요
  pat.forEach((i,k)=>{if(rest&&i>8)return;
    idx=clamp(idx+Math.round((rnd()-.5)*3.2),0,sc.length-1);let m=sc[idx];
    if(i%8===0){let best=m,bd=99;for(let o=-12;o<=12;o+=12)for(const n of tones){const c=root+n+o;if(Math.abs(c-m)<bd&&c>=song.key-2&&c<=song.key+19){bd=Math.abs(c-m);best=c;}}m=best;}
    const nx=pat[k+1]??16,dur=Math.max(1,nx-i)*sp*(battle?.9:1.6);
    bgmNote(battle?'keys':'bell',mtof(m+(battle?0:12)),at(i),dur,(battle?.05:.055)*v*(i%4===0?1:.8));});
  // 타악기
  if(song.perc>=1)for(let i=0;i<16;i++){if(i%4===2)bgmHit('shake',at(i),.05*v);else if(i%2===1&&song.perc>1)bgmHit('shake',at(i),.03*v);}
  if(song.perc>=2)for(const i of[0,6,8,11])bgmHit('kick',at(i),.32*v);
  else if(song.perc>=1)for(const i of[0,8])bgmHit('kick',at(i),.12*v);
  return sp*16;}
function bgmPick(){
  if(typeof B!=='undefined'&&B)return'battle';
  const h=typeof hourNow==='function'?hourNow():12;
  return h>=20||h<5?'night':h<9?'morning':h<17.5?'day':'eve';}
function updBgm(dt){
  if(!AC||AC.state!=='running')return;bgmInit();if(!BGM)return;
  const on=bgmOn(),now=AC.currentTime,inside=IS.mode==='interior',under=!!(IS.swim&&IS.swim.dive);
  const want=bgmPick();
  // 음량: 끄면 서서히 작아지고, 건물 안에서는 조금 작게
  const vol=on?(inside?.42:.55)*(S.bgmVol??1):0;BGM.g.gain.setTargetAtTime(vol,now,on?.8:.3);
  BGM.lp.frequency.setTargetAtTime(under?520:inside?3800:9000,now,.25);// 잠수하면 먹먹하게
  if(!on){BGM.next=now+.3;return;}
  if(BGM.next<now-.5)BGM.next=now+.1;// 탭이 멈춰 있다 돌아오면 다시 맞춰요
  while(BGM.next<now+.35){
    // 곡은 마디가 끝날 때 바꿔요 (싸움은 바로)
    if(!BGM.song||BGM.cur!==want&&(want==='battle'||BGM.cur==='battle'||BGM.bar%4===0)){BGM.bar=0;BGM.cur=want;BGM.song=BGM_SONGS[want];}
    const len=bgmBar(BGM.song,BGM.bar,BGM.next);BGM.next+=len;BGM.bar++;}
}
// 메뉴: 🎵 음악 켜기/끄기
(function(){const list=document.getElementById('mMenuList');if(!list)return;const b=document.createElement('button');b.id='mBgm';
  const upd=()=>{b.textContent=S.bgm===false?'🎵 음악 켜기':'🎵 음악 끄기';};upd();
  b.onclick=()=>{S.bgm=S.bgm===false;if(S.bgm&&!S.sound){S.sound=true;const sb=document.getElementById('soundBtn');if(sb){sb.textContent='소리 끄기';sb.setAttribute('aria-pressed',true);}}save();upd();toast(S.bgm?'배경음악을 켰어요 🎵':'배경음악을 껐어요');};
  const ms=document.getElementById('mSound');if(ms)ms.after(b);else list.appendChild(b);})();
