'use strict';
/* ================= 기본 유틸 ================= */
const W=960,H=540;
const $=s=>document.querySelector(s);
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const fract=x=>x-Math.floor(x);
const hash=i=>fract(Math.sin(i*127.1+311.7)*43758.5453);
function josa(w,a,b){const ch=w.charCodeAt(w.length-1);if(ch<0xAC00||ch>0xD7A3)return w+b;return w+(((ch-0xAC00)%28)?a:b);}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
const fmt=n=>Math.floor(n).toLocaleString('ko-KR');

/* ================= 데이터 ================= */
const RAR={
  common:{n:'흔함',w:60,c:'#7f9296',xp:5},
  uncommon:{n:'보통',w:28,c:'#2f9a62',xp:10},
  rare:{n:'희귀',w:10,c:'#2f7fd6',xp:25},
  legendary:{n:'전설',w:2.2,c:'#c98a00',xp:70}
};
const LOCS={
  dock:{name:'부두',desc:'남쪽 나무 부두 위에서',monster:.24,waterY:320,waterB:H,px:300,py:292,shore:{x:385,y:330},
    land:p=>({x:440+p*440,y:338+p*22}),mY:338},
  river:{name:'강·연못',desc:'섬을 가로지르는 강과 연못',monster:.27,waterY:278,waterB:470,px:170,py:490,shore:{x:240,y:462},
    land:p=>({x:330+p*430,y:445-p*150}),mY:345},
  sea:{name:'바다',desc:'모래사장 어디서나',monster:.31,waterY:300,waterB:H,px:225,py:356,shore:{x:330,y:340},
    land:p=>({x:390+p*480,y:322+p*24}),mY:322},
  deep:{name:'먼바다',desc:'부두 끝에 묶은 배 위에서',monster:.42,waterY:300,waterB:H,px:236,py:286,shore:{x:372,y:306},
    land:p=>({x:420+p*470,y:318+p*26}),mY:322,needBoat:true},
  tropical:{name:'야자 섬',desc:'따뜻한 산호 바다',monster:.33},
  ice:{name:'눈꽃 섬',desc:'얼음이 둥둥 뜬 차가운 바다',monster:.25},
  bloom:{name:'꽃잎 섬',desc:'꽃잎이 떠다니는 맑은 호수',monster:.22},
  volcano:{name:'불꽃 섬',desc:'뜨거운 화산 바다',monster:.4}
};
const FISH=[
  {id:'goby',name:'망둥어',loc:'dock',rar:'common',price:8,min:12,max:25,str:.6,asp:3.6,col:{b:'#8a7a5a',belly:'#ddd3b6',fin:'#6e6044'},pat:'spots',desc:'부두 어디에나 있는 개구쟁이.'},
  {id:'mackerel',name:'고등어',loc:'dock',rar:'common',price:14,min:25,max:42,str:.8,asp:4,shape:'tuna',col:{b:'#2f6f7a',belly:'#e4ecef',fin:'#2a525a'},pat:'wavy',desc:'등의 물결무늬가 자랑.'},
  {id:'jack',name:'전갱이',loc:'dock',rar:'common',price:12,min:18,max:35,str:.7,asp:3.3,col:{b:'#8fa7a8',belly:'#efe9c8',fin:'#c9b45a'},pat:'line',desc:'떼로 몰려다니는 은빛 물고기.'},
  {id:'rockfish',name:'우럭',loc:'dock',rar:'uncommon',price:35,min:25,max:48,str:1,asp:2.6,col:{b:'#4b4740',belly:'#a49b8a',fin:'#3a3630'},pat:'stripes',desc:'부두 기둥 틈에 숨어 산다.'},
  {id:'puffer',name:'복어',loc:'dock',rar:'uncommon',price:45,min:15,max:32,str:.8,shape:'puffer',col:{b:'#c9b03a',belly:'#f4ecc4',fin:'#a38d24'},pat:'spots',desc:'화나면 빵빵하게 부푼다.'},
  {id:'porgy',name:'감성돔',loc:'dock',rar:'rare',price:95,min:30,max:58,str:1.3,asp:2.3,col:{b:'#525b63',belly:'#c3ccd1',fin:'#373f46'},pat:'stripes',desc:'바다 낚시꾼들의 로망.'},
  {id:'chub',name:'피라미',loc:'river',rar:'common',price:5,min:8,max:16,str:.5,asp:3.8,col:{b:'#9fb4c0',belly:'#f1f1f1',fin:'#e58aa0'},pat:'bars',desc:'분홍 띠가 생기면 산란기.'},
  {id:'crucian',name:'붕어',loc:'river',rar:'common',price:8,min:12,max:30,str:.6,asp:2.3,col:{b:'#8c8a3e',belly:'#e3d79a',fin:'#6c6a2c'},desc:'강낚시의 기본 중 기본.'},
  {id:'carp',name:'잉어',loc:'river',rar:'uncommon',price:30,min:40,max:85,str:1.1,asp:2.8,col:{b:'#a07a35',belly:'#e8c98a',fin:'#8a5f25'},whisk:true,desc:'힘이 좋아 손맛이 묵직하다.'},
  {id:'catfish',name:'메기',loc:'river',rar:'uncommon',price:40,min:40,max:95,str:1.2,asp:4.4,col:{b:'#4a4a42',belly:'#bdb8a5',fin:'#3a3a33'},whisk:true,desc:'수염으로 먹이를 찾는다.'},
  {id:'mandarin',name:'쏘가리',loc:'river',rar:'rare',price:110,min:25,max:52,str:1.3,asp:3,col:{b:'#c8a845',belly:'#f1e2a4',fin:'#8e7429'},pat:'leopard',desc:'표범 무늬의 강의 제왕.'},
  {id:'goldcarp',name:'황금 잉어',loc:'river',rar:'legendary',price:420,min:60,max:105,str:1.6,asp:2.8,col:{b:'#f4b41a',belly:'#ffe58a',fin:'#ff8a1f'},pat:'glow',whisk:true,desc:'보면 행운이 온다는 전설.'},
  {id:'halfbeak',name:'학꽁치',loc:'sea',rar:'common',price:10,min:20,max:38,str:.6,asp:7,col:{b:'#5f8fa0',belly:'#eef3f4',fin:'#4b7180'},beak:true,desc:'아래턱이 바늘처럼 길다.'},
  {id:'filefish',name:'쥐치',loc:'sea',rar:'common',price:12,min:15,max:28,str:.7,asp:1.9,col:{b:'#9c8f72',belly:'#d8ceb4',fin:'#7c6f52'},pat:'spots',desc:'미끼 도둑으로 악명 높다.'},
  {id:'seabass',name:'농어',loc:'sea',rar:'common',price:25,min:40,max:85,str:1,asp:3.6,col:{b:'#6c7d86',belly:'#eaf0f2',fin:'#56656d'},desc:'파도 치는 갯바위의 단골.'},
  {id:'flounder',name:'광어',loc:'sea',rar:'uncommon',price:55,min:35,max:75,str:1,asp:2.1,shape:'flat',col:{b:'#7a6a4f',belly:'#d6c8a8',fin:'#63553d'},pat:'spots',desc:'모래 속에 납작 숨는다.'},
  {id:'redbream',name:'참돔',loc:'sea',rar:'rare',price:120,min:35,max:75,str:1.4,asp:2.3,col:{b:'#e0707a',belly:'#fbd7d5',fin:'#c4525e'},pat:'bluespots',desc:'푸른 점이 박힌 바다의 여왕.'},
  {id:'oarfish',name:'산갈치',loc:'sea',rar:'legendary',price:650,min:250,max:480,str:1.5,shape:'ribbon',col:{b:'#cfd8e0',belly:'#f4f7fa',fin:'#e5404a'},desc:'심해에서 올라온 은빛 리본.'},
  {id:'yellowtail',name:'방어',loc:'deep',rar:'common',price:50,min:60,max:105,str:1.3,asp:3.8,shape:'tuna',col:{b:'#3c5f86',belly:'#eef2f2',fin:'#d9c341'},pat:'line',desc:'겨울 먼바다의 기름진 손님.'},
  {id:'mahi',name:'만새기',loc:'deep',rar:'common',price:60,min:60,max:120,str:1.4,asp:3.4,col:{b:'#3f9e5a',belly:'#f2df5a',fin:'#2f7db8'},pat:'spots',desc:'초록과 금빛이 번쩍인다.'},
  {id:'tuna',name:'참다랑어',loc:'deep',rar:'rare',price:320,min:120,max:260,str:1.9,asp:3.4,shape:'tuna',col:{b:'#1f3050',belly:'#dfe6ea',fin:'#e7c34a'},desc:'바다의 미사일. 체력 싸움.'},
  {id:'marlin',name:'청새치',loc:'deep',rar:'rare',price:380,min:150,max:320,str:2,asp:4.5,shape:'sword',col:{b:'#22477a',belly:'#e8eef3',fin:'#1b3560'},pat:'bars',desc:'창 같은 주둥이의 사냥꾼.'},
  {id:'sunfish',name:'개복치',loc:'deep',rar:'legendary',price:850,min:150,max:300,str:1.3,shape:'sunfish',col:{b:'#8d9aa3',belly:'#dfe5e8',fin:'#6f7c85'},desc:'느긋하게 떠다니는 거대한 원반.'},
  {id:'greenling',name:'노래미',loc:'dock',rar:'common',price:18,min:15,max:35,str:.7,asp:3.4,col:{b:'#7a6a3a',belly:'#d8c89a',fin:'#5a4a2a'},pat:'spots',desc:'갈색 얼룩이 귀여운 부두 단골.'},
  {id:'darkrock',name:'볼락',loc:'dock',rar:'uncommon',price:40,min:15,max:30,str:.9,asp:2.7,col:{b:'#3a3a44',belly:'#a0a0a8',fin:'#2a2a30'},pat:'stripes',time:'night',desc:'밤이 되면 수면 가까이 올라온다.'},
  {id:'scorpion',name:'쏨뱅이',loc:'dock',rar:'uncommon',price:50,min:15,max:30,str:.9,asp:2.6,col:{b:'#c8503a',belly:'#f0c0a0',fin:'#a83a2a'},pat:'spots',desc:'가시가 뾰족하니 조심해서 잡아요.'},
  {id:'cutlass',name:'갈치',loc:'dock',rar:'rare',price:160,min:80,max:140,str:1.3,shape:'ribbon',col:{b:'#e6edf2',belly:'#ffffff',fin:'#c8d4dc'},time:'night',seasons:['au','wi'],desc:'은빛 칼처럼 번쩍이는 가을 밤의 손님.'},
  {id:'medaka',name:'송사리',loc:'river',rar:'common',price:3,min:3,max:5,str:.4,asp:3.6,col:{b:'#c8c0a0',belly:'#f4efe0',fin:'#a8a080'},desc:'작고 투명한 강의 막내.'},
  {id:'loach',name:'미꾸라지',loc:'river',rar:'common',price:10,min:10,max:20,str:.6,shape:'ribbon',col:{b:'#8a7a4a',belly:'#d8c89a',fin:'#6a5a3a'},seasons:['su','au'],desc:'진흙 속을 미끌미끌 헤엄친다.'},
  {id:'ayu',name:'은어',loc:'river',rar:'uncommon',price:60,min:15,max:30,str:.9,asp:4,col:{b:'#9aa88a',belly:'#f4f0dc',fin:'#e8c84a'},seasons:['su'],desc:'수박 향이 난다는 여름 강의 보석.'},
  {id:'snakehead',name:'가물치',loc:'river',rar:'uncommon',price:70,min:50,max:90,str:1.3,asp:4.4,col:{b:'#4a5a3a',belly:'#c8c8a0',fin:'#3a4a2a'},pat:'leopard',desc:'연못의 무법자. 힘이 엄청나다.'},
  {id:'eel',name:'뱀장어',loc:'river',rar:'rare',price:180,min:40,max:100,str:1.4,shape:'ribbon',col:{b:'#3a3a2a',belly:'#c8c0a0',fin:'#2a2a1a'},time:'night',desc:'밤에만 강바닥에서 기어 나온다.'},
  // 강에서만 나오는 물고기
  {id:'minnow',name:'버들치',loc:'river',rar:'common',price:6,min:7,max:15,str:.5,asp:4.2,col:{b:'#8a8a6a',belly:'#e8e4cc',fin:'#7a7a5a'},pat:'spots',desc:'맑은 개울 어디서나 만나는 친구.'},
  {id:'bitterling',name:'납자루',loc:'river',rar:'common',price:9,min:5,max:10,str:.45,asp:2.6,col:{b:'#a8b4c8',belly:'#f4eef0',fin:'#e86a8a'},pat:'line',desc:'조개 속에 알을 낳는 작은 무지개.'},
  {id:'stickleback',name:'가시고기',loc:'river',rar:'common',price:12,min:4,max:8,str:.5,asp:4,col:{b:'#6a8a5a',belly:'#e86a4a',fin:'#5a7a4a'},seasons:['sp','su'],desc:'아빠 물고기가 둥지를 지킨다.'},
  {id:'kkeokji',name:'꺽지',loc:'river',rar:'uncommon',price:35,min:12,max:25,str:.9,asp:2.8,col:{b:'#6a5a3a',belly:'#d8c8a0',fin:'#4a3a2a'},pat:'bars',desc:'바위틈에 숨어 사는 강의 파수꾼.'},
  {id:'bagrid',name:'동자개',loc:'river',rar:'uncommon',price:40,min:15,max:30,str:1,asp:4.2,col:{b:'#c8a040',belly:'#f0e0a0',fin:'#8a6a2a'},pat:'bars',whisk:true,time:'night',desc:'잡히면 "빠가빠가" 소리를 낸다.'},
  {id:'skygazer',name:'강준치',loc:'river',rar:'uncommon',price:45,min:40,max:80,str:1.1,asp:4.6,col:{b:'#a8b8c0',belly:'#f6f6f2',fin:'#8a9aa0'},desc:'턱이 위로 들린 은빛 사냥꾼.'},
  {id:'hemibarbus',name:'누치',loc:'river',rar:'uncommon',price:38,min:30,max:55,str:1,asp:4,col:{b:'#9a9a8a',belly:'#eeeae0',fin:'#7a7a6a'},pat:'spots',desc:'모래 바닥을 훑으며 다닌다.'},
  {id:'shiri',name:'쉬리',loc:'river',rar:'rare',price:140,min:8,max:14,str:.8,asp:4.6,col:{b:'#3a4a7a',belly:'#f6e8a0',fin:'#e8a040'},pat:'line',desc:'맑은 여울에서만 사는 우리나라 고유종.'},
  {id:'lenok',name:'열목어',loc:'river',rar:'rare',price:190,min:30,max:70,str:1.3,asp:3.8,col:{b:'#8a6a5a',belly:'#f0d8c8',fin:'#c86a5a'},pat:'spots',seasons:['sp','au','wi'],desc:'차가운 계곡을 좋아하는 눈 붉은 물고기.'},
  {id:'eoreumchi',name:'어름치',loc:'river',rar:'rare',price:220,min:20,max:40,str:1.1,asp:3.8,col:{b:'#a0a8b0',belly:'#f6f4ec',fin:'#c8a040'},pat:'spots',desc:'돌탑 둥지를 쌓는 천연기념물.'},
  {id:'sturgeon',name:'철갑상어',loc:'river',rar:'legendary',price:520,min:100,max:220,str:1.8,asp:6,shape:'sword',col:{b:'#5a6a6a',belly:'#d8dcd0',fin:'#4a5a5a'},pat:'bars',whisk:true,desc:'공룡 시대부터 살아온 강의 거인.'},
  {id:'sardine',name:'정어리',loc:'dock',rar:'common',price:6,min:10,max:20,str:0.5,asp:4.2,col:{b:'#4a7a9a',belly:'#eef2f4',fin:'#3a5a7a'},pat:'spots',desc:'반짝이는 은빛 떼로 몰려다닌다.'},
  {id:'anchovy',name:'멸치',loc:'dock',rar:'common',price:4,min:5,max:12,str:0.4,asp:5,col:{b:'#7a9ab0',belly:'#f4f6f8',fin:'#5a7a90'},desc:'작아도 바다 생태계의 주인공.'},
  {id:'conger',name:'붕장어',loc:'dock',rar:'uncommon',price:45,min:40,max:90,str:1.1,asp:8,col:{b:'#6a5a4a',belly:'#d8ccb8',fin:'#4a3a2a'},pat:'spots',shape:'ribbon',time:'night',desc:'밤 부두 기둥 사이를 누빈다.'},
  {id:'blackporgy',name:'벵에돔',loc:'dock',rar:'rare',price:120,min:25,max:50,str:1.2,asp:2.4,col:{b:'#2a3a3a',belly:'#5a6a6a',fin:'#1a2a2a'},desc:'갯바위 낚시꾼들의 꿈.'},
  {id:'grouperred',name:'붉바리',loc:'sea',rar:'rare',price:150,min:30,max:50,str:1.2,asp:2.8,col:{b:'#c84a3a',belly:'#f0c0a0',fin:'#a83a2a'},pat:'spots',desc:'붉은 점박이 고급 물고기.'},
  {id:'gurnard',name:'성대',loc:'sea',rar:'uncommon',price:50,min:25,max:40,str:0.9,asp:3.8,col:{b:'#c86a4a',belly:'#f4e0d0',fin:'#4aa0d8'},desc:'파란 가슴지느러미를 날개처럼 편다.'},
  {id:'saury',name:'꽁치',loc:'sea',rar:'common',price:10,min:25,max:35,str:0.6,asp:6,col:{b:'#3a5a8a',belly:'#eef0f4',fin:'#2a4a6a'},pat:'line',seasons:['au'],desc:'가을 바다의 은빛 칼.'},
  {id:'pomfret',name:'병어',loc:'sea',rar:'uncommon',price:40,min:20,max:35,str:0.7,asp:1.6,col:{b:'#c8ccd4',belly:'#f4f4f6',fin:'#a8acb4'},desc:'납작하고 둥근 은빛 몸.'},
  {id:'monkfish',name:'아귀',loc:'sea',rar:'rare',price:130,min:40,max:90,str:1.2,asp:2,col:{b:'#6a5a4a',belly:'#c8b8a0',fin:'#4a3a2a'},pat:'spots',shape:'flat',desc:'커다란 입으로 무엇이든 삼킨다.'},
  {id:'swordfish',name:'황새치',loc:'deep',rar:'rare',price:300,min:150,max:300,str:1.7,asp:5,col:{b:'#3a4a6a',belly:'#d8dce4',fin:'#2a3a5a'},shape:'sword',desc:'칼 같은 주둥이로 바다를 가른다.'},
  {id:'bigeye',name:'눈다랑어',loc:'deep',rar:'uncommon',price:160,min:80,max:180,str:1.5,asp:3.6,col:{b:'#2a3a6a',belly:'#dce0e8',fin:'#e8c840'},shape:'tuna',desc:'커다란 눈으로 깊은 곳을 본다.'},
  {id:'lanternfish',name:'샛비늘치',loc:'deep',rar:'uncommon',price:70,min:5,max:12,str:0.6,asp:4,col:{b:'#2a3a5a',belly:'#8a9ab0',fin:'#4a6aa0'},pat:'glow',time:'night',desc:'몸에서 푸른 빛이 난다.'},
  {id:'coelacanth',name:'실러캔스',loc:'deep',rar:'legendary',price:900,min:120,max:190,str:1.8,asp:3.4,col:{b:'#3a4a6a',belly:'#9aa4b8',fin:'#2a3a5a'},pat:'spots',desc:'살아 있는 화석. 4억 년 전 모습 그대로.'},
  {id:'mandarinfish',name:'만다린피쉬',loc:'tropical',rar:'rare',price:200,min:5,max:8,str:0.6,asp:2.4,col:{b:'#2a8ad8',belly:'#f08a2a',fin:'#f0c040'},pat:'wavy',desc:'물감을 쏟은 듯한 화려한 무늬.'},
  {id:'moorish',name:'깃대돔',loc:'tropical',rar:'uncommon',price:80,min:15,max:22,str:0.7,asp:1.3,col:{b:'#f6f2e0',belly:'#f6f2e0',fin:'#f0c840'},pat:'bars',desc:'깃발 같은 긴 등지느러미.'},
  {id:'picasso',name:'피카소 쥐치',loc:'tropical',rar:'uncommon',price:90,min:20,max:30,str:0.8,asp:2.2,col:{b:'#c8b080',belly:'#f4ecd8',fin:'#2a6ad8'},pat:'stripes',desc:'화가가 그린 것 같은 무늬.'},
  {id:'angelfish',name:'엔젤피쉬',loc:'tropical',rar:'common',price:40,min:10,max:25,str:0.6,asp:1.6,col:{b:'#2a5ad8',belly:'#f0d040',fin:'#f0d040'},pat:'stripes',desc:'산호 사이를 우아하게 헤엄친다.'},
  {id:'giantgrouper',name:'자이언트 그루퍼',loc:'tropical',rar:'rare',price:280,min:100,max:220,str:1.6,asp:2.6,col:{b:'#7a6a4a',belly:'#c8b890',fin:'#5a4a3a'},pat:'spots',desc:'동굴을 집 삼는 거대한 바리.'},
  {id:'napoleon',name:'나폴레옹 피쉬',loc:'tropical',rar:'legendary',price:700,min:120,max:200,str:1.7,asp:2.4,col:{b:'#3aa88a',belly:'#a8e0c8',fin:'#2a8a6a'},pat:'wavy',desc:'이마가 불룩 솟은 산호초의 황제.'},
  {id:'emberminnow',fresh:true,name:'잉걸 피라미',loc:'volcano',rar:'common',price:60,min:8,max:14,str:0.6,asp:4,col:{b:'#e8582a',belly:'#ffc08a',fin:'#c8381a'},pat:'glow',desc:'불씨처럼 반짝이는 작은 물고기.'},
  {id:'ashgoby',name:'화산재 망둥어',loc:'volcano',rar:'common',price:70,min:10,max:20,str:0.6,asp:3.6,col:{b:'#5a5a5a',belly:'#a8a0a0',fin:'#3a3a3a'},pat:'spots',desc:'재로 뒤덮인 바닥에 숨는다.'},
  {id:'magmaray',name:'마그마 가오리',loc:'volcano',rar:'rare',price:400,min:80,max:160,str:1.5,asp:1.2,col:{b:'#3a1a1a',belly:'#e8582a',fin:'#ff7a2a'},pat:'glow',shape:'flat',desc:'용암 빛 무늬가 일렁인다.'},
  {id:'cinderkoi',fresh:true,name:'잿불 비단잉어',loc:'volcano',rar:'rare',price:380,min:40,max:70,str:1.3,asp:2.8,col:{b:'#f0f0f0',belly:'#ff8a3a',fin:'#ff5a2a'},pat:'spots',whisk:true,desc:'뜨거운 물을 좋아하는 비단잉어.'},
  {id:'icefish',fresh:true,name:'빙어',loc:'ice',rar:'common',price:30,min:8,max:15,str:0.5,asp:5,col:{b:'#c8d8e8',belly:'#f4f8fc',fin:'#a8c0d8'},desc:'얼음 구멍 아래 은빛 무리.'},
  {id:'capelin',name:'열빙어',loc:'ice',rar:'common',price:35,min:12,max:20,str:0.5,asp:5,col:{b:'#7a9ab8',belly:'#eef4f8',fin:'#5a7a98'},desc:'차가운 바다를 떼 지어 다닌다.'},
  {id:'pollock',name:'명태',loc:'ice',rar:'common',price:40,min:30,max:60,str:0.8,asp:4.4,col:{b:'#8a8a7a',belly:'#eeeae0',fin:'#6a6a5a'},pat:'spots',desc:'겨울 바다의 대표 물고기.'},
  {id:'arcticchar',fresh:true,name:'북극곤들매기',loc:'ice',rar:'uncommon',price:120,min:30,max:70,str:1.1,asp:3.6,col:{b:'#5a6a7a',belly:'#f08a6a',fin:'#e86a4a'},pat:'spots',desc:'붉은 배가 눈 속에서 빛난다.'},
  {id:'halibut',name:'넙치가자미',loc:'ice',rar:'uncommon',price:140,min:60,max:150,str:1.3,asp:2,col:{b:'#6a6a5a',belly:'#f4f4f0',fin:'#5a5a4a'},pat:'spots',shape:'flat',desc:'바닥에 납작 엎드린 거인.'},
  {id:'wolffish',name:'늑대고기',loc:'ice',rar:'rare',price:260,min:60,max:120,str:1.4,asp:4.4,col:{b:'#6a7a8a',belly:'#c8d0d8',fin:'#4a5a6a'},pat:'bars',desc:'송곳니로 조개를 깨 먹는다.'},
  {id:'glacierkoi',fresh:true,name:'빙하 비단잉어',loc:'ice',rar:'rare',price:320,min:40,max:70,str:1.3,asp:2.8,col:{b:'#e8f4ff',belly:'#ffffff',fin:'#9fd4ff'},pat:'glow',whisk:true,desc:'얼음처럼 투명하게 빛난다.'},
  {id:'aurora',name:'오로라 연어',loc:'ice',rar:'legendary',price:950,min:70,max:120,str:1.8,asp:4,col:{b:'#5ad8c8',belly:'#e8f8ff',fin:'#b48ad8'},pat:'glow',time:'night',desc:'오로라가 뜨는 밤에만 나타난다.'},
  {id:'petalfish',name:'꽃잎 송사리',loc:'bloom',rar:'common',price:25,min:4,max:8,str:0.4,asp:3.6,col:{b:'#f8c8d8',belly:'#fff4f8',fin:'#f08ab0'},desc:'꽃잎 사이로 숨바꼭질한다.'},
  {id:'rosebitterling',name:'장미 납자루',loc:'bloom',rar:'common',price:30,min:6,max:11,str:0.5,asp:2.6,col:{b:'#c8a8d8',belly:'#fff0f6',fin:'#e86a9a'},pat:'line',desc:'장미색 지느러미가 예쁘다.'},
  {id:'lotuscarp',name:'연꽃 붕어',loc:'bloom',rar:'uncommon',price:90,min:20,max:40,str:0.8,asp:2.3,col:{b:'#f0a8c0',belly:'#fff0e8',fin:'#e88aa8'},pat:'spots',desc:'연잎 아래에서 낮잠을 잔다.'},
  {id:'crowngold',name:'왕관 금붕어',loc:'bloom',rar:'uncommon',price:110,min:10,max:25,str:0.7,asp:1.8,col:{b:'#ff8a2a',belly:'#ffd08a',fin:'#ff6a2a'},shape:'puffer',desc:'머리에 왕관 같은 혹이 있다.'},
  {id:'butterflykoi',name:'나비 비단잉어',loc:'bloom',rar:'rare',price:260,min:40,max:80,str:1.2,asp:3,col:{b:'#ffffff',belly:'#ffe8f0',fin:'#ff8ab0'},pat:'spots',whisk:true,desc:'지느러미가 나비 날개처럼 길다.'},
  {id:'sakura',fresh:false,name:'벚꽃 연어',loc:'bloom',rar:'legendary',price:880,min:60,max:110,str:1.7,asp:4,col:{b:'#ffb8d2',belly:'#fff4f8',fin:'#ff8ab0'},pat:'glow',desc:'봄의 정령이 깃들었다는 분홍 연어.'},
  {id:'yamame',name:'산천어',loc:'river',rar:'rare',price:150,min:20,max:40,str:1.1,asp:3.2,col:{b:'#9aa0b0',belly:'#f6e8e8',fin:'#e07a8a'},pat:'spots',seasons:['sp','au'],desc:'맑은 계곡에 사는 봄·가을의 미녀.'},
  {id:'mullet',name:'숭어',loc:'sea',rar:'common',price:20,min:30,max:60,str:.9,asp:3.8,col:{b:'#8a9aa6',belly:'#eef2f4',fin:'#6a7a86'},desc:'물 위로 펄쩍 뛰어오르기 선수.'},
  {id:'knifejaw',name:'돌돔',loc:'sea',rar:'rare',price:200,min:30,max:60,str:1.5,asp:2.2,col:{b:'#e8e2c8',belly:'#f6f2e0',fin:'#2a2a2a'},pat:'bars',desc:'검은 줄무늬의 갯바위 왕.'},
  {id:'lionfish',name:'쏠배감펭',loc:'sea',rar:'uncommon',price:90,min:20,max:35,str:.9,asp:2.4,col:{b:'#e8b0a0',belly:'#f8e0d8',fin:'#a83a2a'},pat:'bars',seasons:['su'],desc:'화려한 지느러미에 독이 있다.'},
  {id:'stingray',name:'노랑가오리',loc:'sea',rar:'uncommon',price:80,min:60,max:120,str:1.2,shape:'flat',col:{b:'#c8a050',belly:'#f4e8c8',fin:'#a88030'},desc:'모래 위를 미끄러지는 납작한 그림자.'},
  {id:'cod',name:'대구',loc:'deep',rar:'common',price:70,min:50,max:100,str:1.3,asp:3.4,col:{b:'#8a7a5a',belly:'#eee6d6',fin:'#6a5a3a'},pat:'spots',seasons:['au','wi'],desc:'입이 커서 대구. 겨울 별미.'},
  {id:'salmon',name:'연어',loc:'deep',rar:'uncommon',price:120,min:60,max:100,str:1.5,asp:3.6,col:{b:'#8a9aa8',belly:'#f0c8c0',fin:'#6a7a88'},pat:'spots',seasons:['au'],desc:'고향 강으로 돌아가는 가을의 여행자.'},
  {id:'alfonsino',name:'금눈돔',loc:'deep',rar:'rare',price:260,min:25,max:45,str:1.3,asp:2.4,col:{b:'#e04a3a',belly:'#f8b0a0',fin:'#c8302a'},time:'night',desc:'금빛 눈이 어둠 속에서 빛난다.'},
  {id:'whaleshark',name:'고래상어',loc:'deep',rar:'legendary',price:1500,min:400,max:1000,str:2.2,asp:4,shape:'tuna',col:{b:'#3a4a6a',belly:'#e8eef2',fin:'#2a3a5a'},pat:'bluespots',seasons:['su'],desc:'세상에서 가장 큰 물고기. 순하다.'},
  {id:'clownfish',name:'흰동가리',loc:'tropical',rar:'common',price:40,min:6,max:11,str:.5,asp:2.4,col:{b:'#f07a2a',belly:'#f8a060',fin:'#ffffff'},pat:'bars',desc:'말미잘 속에 사는 주황 줄무늬.'},
  {id:'bluetang',name:'블루탱',loc:'tropical',rar:'common',price:50,min:15,max:30,str:.8,asp:2,col:{b:'#2f6fe0',belly:'#3f80f0',fin:'#f2d040'},desc:'새파란 몸에 노란 꼬리.'},
  {id:'butterflyfish',name:'나비고기',loc:'tropical',rar:'uncommon',price:80,min:10,max:20,str:.7,asp:1.6,col:{b:'#f6e050',belly:'#fff4b0',fin:'#2a2a2a'},pat:'stripes',desc:'산호 사이를 나비처럼 팔랑.'},
  {id:'parrotfish',name:'앵무고기',loc:'tropical',rar:'uncommon',price:110,min:30,max:60,str:1.1,asp:2.6,col:{b:'#3fc0a0',belly:'#a0f0d8',fin:'#e070b0'},desc:'산호를 갉아 하얀 모래를 만든다.'},
  {id:'barracuda',name:'바라쿠다',loc:'tropical',rar:'rare',price:220,min:60,max:150,str:1.7,asp:6,col:{b:'#9aa8b0',belly:'#eef2f4',fin:'#5a6870'},pat:'bars',desc:'날카로운 이빨의 열대 사냥꾼.'},
  {id:'manta',name:'쥐가오리',loc:'tropical',rar:'legendary',price:1200,min:300,max:600,str:1.8,shape:'flat',col:{b:'#2a2a3a',belly:'#f0f0f0',fin:'#1a1a2a'},desc:'바다를 나는 거대한 날개.'},
  {id:'flamebream',name:'불꽃 도미',loc:'volcano',rar:'common',price:70,min:25,max:50,str:1,asp:2.3,col:{b:'#ff6a2a',belly:'#ffc08a',fin:'#c83a1a'},pat:'spots',desc:'따뜻한 바다에서 붉게 달아올랐다.'},
  {id:'sulfurpuffer',name:'유황 복어',loc:'volcano',rar:'uncommon',price:120,min:15,max:30,str:.9,shape:'puffer',col:{b:'#e8d84a',belly:'#fff8c0',fin:'#a89820'},pat:'spots',desc:'유황 냄새가 솔솔 난다.'},
  {id:'obsidianeel',name:'흑요석 장어',loc:'volcano',rar:'uncommon',price:150,min:60,max:120,str:1.3,shape:'ribbon',col:{b:'#2a2230',belly:'#5a4a60',fin:'#ff5a2a'},desc:'검게 빛나는 비늘이 단단하다.'},
  {id:'lavacat',fresh:true,name:'용암 메기',loc:'volcano',rar:'rare',price:300,min:60,max:120,str:1.6,asp:4.2,col:{b:'#4a2a20',belly:'#c86a3a',fin:'#ff7a2a'},pat:'glow',whisk:true,desc:'수염 끝이 용암처럼 빛난다.'},
  {id:'phoenix',fresh:true,name:'불사조 잉어',loc:'volcano',rar:'legendary',price:1600,min:80,max:140,str:1.9,asp:2.8,col:{b:'#ff4a2a',belly:'#ffd04a',fin:'#ffb02a'},pat:'glow',whisk:true,desc:'불 속에서 다시 태어난다는 전설.'},
  /* ---- 섬마다 신기한 물고기 ---- */
  {id:'coconutpuffer',name:'코코넛 복어',loc:'tropical',rar:'uncommon',price:130,min:15,max:28,str:.8,shape:'puffer',col:{b:'#8a5a32',belly:'#f6ecd8',fin:'#5a3a1e'},pat:'spots',desc:'야자열매처럼 털이 보송한 복어. 놀라면 코코넛처럼 동그래진다.'},
  {id:'sunsetfish',name:'노을 나비고기',loc:'tropical',rar:'rare',price:320,min:12,max:22,str:.9,asp:1.6,col:{b:'#ff8a4a',belly:'#ffd27a',fin:'#b05ad8'},pat:'glow',desc:'해 질 녘이면 온몸이 노을빛으로 물든다.'},
  {id:'hulaeel',name:'훌라 리본장어',loc:'tropical',rar:'uncommon',price:150,min:60,max:110,str:1.1,shape:'ribbon',col:{b:'#2ad0b0',belly:'#fff07a',fin:'#ff6a9a'},pat:'bars',desc:'파도에 맞춰 훌라춤을 추듯 몸을 흔든다.'},
  {id:'crystalfish',name:'수정 얼음고기',loc:'ice',rar:'rare',price:360,min:20,max:40,str:1,asp:3.2,col:{b:'#dff4ff',belly:'#ffffff',fin:'#9ad8ff'},pat:'glow',desc:'몸이 얼음처럼 투명해서 뼈가 비쳐 보인다.'},
  {id:'snowray',name:'눈송이 가오리',loc:'ice',rar:'uncommon',price:160,min:30,max:60,str:1,shape:'flat',col:{b:'#eaf4fb',belly:'#ffffff',fin:'#bcd8ea'},pat:'bluespots',desc:'등에 눈송이 무늬가 콕콕 찍힌 작은 가오리.'},
  {id:'penguingoby',name:'펭귄 망둥어',loc:'ice',rar:'common',price:45,min:10,max:18,str:.5,asp:3,col:{b:'#22262e',belly:'#f8f8f8',fin:'#f0a030'},pat:'line',desc:'노란 지느러미로 얼음 위를 뒤뚱뒤뚱 걷는다.'},
  {id:'honeyguppy',name:'꿀벌 구피',loc:'bloom',rar:'common',price:40,min:4,max:7,str:.4,asp:3,col:{b:'#f6c445',belly:'#fff4c0',fin:'#2a2a2a'},pat:'bars',desc:'꽃향기를 따라 윙윙 헤엄치는 꿀빛 구피.'},
  {id:'dandelionpuffer',fresh:false,name:'민들레 복어',loc:'bloom',rar:'uncommon',price:140,min:10,max:20,str:.7,shape:'puffer',col:{b:'#ffe25a',belly:'#fffbe8',fin:'#9acc5a'},pat:'spots',desc:'후— 불면 가시가 민들레 씨앗처럼 날아갈 것 같다.'},
  {id:'petalray',fresh:false,name:'꽃잎 가오리',loc:'bloom',rar:'rare',price:340,min:25,max:50,str:1.1,shape:'flat',col:{b:'#ffb8d2',belly:'#fff0f6',fin:'#ff8ab0'},pat:'glow',desc:'물 위에 떨어진 꽃잎인 척 둥둥 떠다닌다.'},
  {id:'sparkfish',fresh:true,name:'불똥 송사리',loc:'volcano',rar:'common',price:75,min:5,max:9,str:.5,asp:3.6,col:{b:'#ff7a2a',belly:'#ffe08a',fin:'#ffd040'},pat:'glow',time:'night',desc:'밤이면 불똥처럼 반짝이며 물 위로 튀어 오른다.'},
  {id:'magmasword',name:'용암 황새치',loc:'volcano',rar:'rare',price:420,min:120,max:240,str:1.7,shape:'sword',col:{b:'#3a1a1a',belly:'#ff8a3a',fin:'#ff4a1a'},pat:'stripes',desc:'뾰족한 주둥이가 시뻘겋게 달궈져 있다.'},
  {id:'basaltflounder',name:'현무암 가자미',loc:'volcano',rar:'uncommon',price:160,min:30,max:60,str:1,shape:'flat',col:{b:'#3a3636',belly:'#d8d0c8',fin:'#5a4a44'},pat:'leopard',desc:'굳은 용암 바닥과 똑같은 무늬로 숨어 있다.'},
  {id:'fireflyloach',name:'반딧불 미꾸라지',loc:'river',rar:'rare',price:280,min:10,max:20,str:.8,shape:'ribbon',col:{b:'#5a6a3a',belly:'#d8ff6a',fin:'#4a5a2a'},pat:'glow',time:'night',desc:'여름밤 강가에서 꼬리 끝이 반딧불처럼 깜빡인다.'},
  {id:'mirrormackerel',name:'거울 고등어',loc:'sea',rar:'uncommon',price:120,min:30,max:50,str:1,shape:'tuna',col:{b:'#c8dce8',belly:'#ffffff',fin:'#8aa8bc'},pat:'line',desc:'비늘이 거울 같아서 하늘과 구름이 비쳐 보인다.'}
];
const FISHBY=Object.fromEntries(FISH.map(f=>[f.id,f]));
const MONSTERS=[
  {id:'moray',name:'부두의 식인 곰치',loc:'dock',kind:'eel',size:430,hp:95,atk:11,gold:180,xp:60,reel:1.3,w:1,trophy:'곰치의 송곳니',
    col:{b:'#4e5a26',belly:'#b8b26a',fin:'#3c461b',eye:'#ffd23a',mouth:'#2a0a0a',teeth:'#efe9d6'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:5},{t:'multi',n:'연속 물기',hits:2,m:.6,w:3},{t:'charge',n:'몸을 둥글게 감는다',big:'조이기',w:2}],desc:'부두 기둥 사이에 숨어 사는 사람 다리만 한 곰치.'},
  {id:'piranha',name:'피의 피라냐 왕',loc:'river',kind:'piranha',size:270,hp:85,atk:12,gold:170,xp:60,reel:1.2,w:1,trophy:'피라냐 왕의 턱뼈',
    col:{b:'#5b6470',belly:'#d8342f',fin:'#3a414a',eye:'#ffcc33',mouth:'#2a0507',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:5},{t:'multi',n:'광란의 물어뜯기',hits:3,m:.45,w:4},{t:'heal',n:'피 냄새에 흥분',amt:.15,w:1}],desc:'강을 붉게 물들이는 피라냐 무리의 우두머리.'},
  {id:'ghostcat',name:'늪의 망령메기',loc:'river',kind:'catfish',size:400,hp:130,atk:12,gold:230,xp:80,reel:1.4,w:.7,trophy:'망령의 수염',
    col:{b:'#9fc9c4',belly:'#e2f2ee',fin:'#7fb1ab',eye:'#62fff0',glow:'#62fff0',mouth:'#0d2a2a',teeth:'#e8fffb'},
    moves:[{t:'hit',n:'수염 채찍',m:1,w:5},{t:'blind',n:'저주의 안개',m:.4,w:3},{t:'heal',n:'어둠 흡수',amt:.15,w:2}],desc:'달 없는 밤에만 떠오른다는 창백한 메기.'},
  {id:'volt',name:'전기뱀장어 볼트',loc:'sea',kind:'eel',electric:true,size:440,hp:135,atk:15,gold:300,xp:110,reel:1.6,w:1,trophy:'번개 비늘',
    col:{b:'#2c4f7a',belly:'#f2d34a',fin:'#1d3658',eye:'#fff36b',glow:'#fff36b',mouth:'#140a02',teeth:'#fffbe0'},
    moves:[{t:'hit',n:'몸통 박치기',m:1,w:4},{t:'stun',n:'전기 충격',m:.7,w:3},{t:'multi',n:'방전 연쇄',hits:3,m:.4,w:2}],desc:'몸에서 수백 볼트를 뿜는 바다의 번개.'},
  {id:'spiny',name:'가시복 폭군',loc:'sea',kind:'puffer',size:260,hp:150,atk:14,gold:320,xp:110,reel:1.5,w:.9,trophy:'폭군의 가시',
    col:{b:'#b3913c',belly:'#efe1a8',fin:'#6d5420',eye:'#ff4a3a',mouth:'#2a0a0a',teeth:'#f7f4ea'},
    moves:[{t:'hit',n:'몸통 돌진',m:1,w:4},{t:'spikes',n:'가시 부풀리기',w:3},{t:'multi',n:'가시 발사',hits:3,m:.42,w:3}],desc:'성나면 가시가 칼날처럼 곤두선다.'},
  {id:'angler',name:'심해의 아귀',loc:'deep',kind:'angler',size:330,hp:190,atk:19,gold:600,xp:200,reel:1.9,w:1,trophy:'심해의 등불',
    col:{b:'#2a2238',belly:'#4a3a52',fin:'#1b1626',eye:'#d8fff6',glow:'#7dffe9',mouth:'#0d0208',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:4},{t:'blind',n:'유혹의 빛',m:.5,w:3},{t:'charge',n:'입을 쩍 벌린다',big:'통째로 삼키기',w:2}],desc:'빛나는 미끼로 먹잇감을 꾀어내는 심해의 함정.'},
  {id:'megalodon',name:'메갈로돈',loc:'deep',kind:'shark',size:480,hp:250,atk:23,gold:900,xp:300,reel:2.2,w:.8,trophy:'메갈로돈의 이빨',
    col:{b:'#4f5b66',belly:'#dfe3e3',fin:'#3f4a54',eye:'#ff2a2a',mouth:'#3a0b10',teeth:'#f4efe2'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:4},{t:'multi',n:'광폭 연타',hits:2,m:.7,w:3},{t:'charge',n:'멀리 물러나 속도를 올린다',big:'돌진 이빨',w:2}],desc:'멸종했다던 고대의 상어. 배보다 크다.'},
  {id:'kraken',name:'크라켄',loc:'deep',kind:'kraken',size:330,hp:380,atk:25,gold:2000,xp:600,reel:2.4,w:.35,boss:true,trophy:'크라켄의 눈',
    col:{b:'#8a2f4f',belly:'#d46a7f',fin:'#5e1c36',eye:'#ffd23a',mouth:'#1a0508',teeth:'#f6f2e6'},
    moves:[{t:'multi',n:'촉수 연타',hits:4,m:.4,w:4},{t:'blind',n:'먹물 분사',m:.3,w:2},{t:'stun',n:'촉수 휘감기',m:.6,w:2},{t:'charge',n:'촉수를 높이 치켜든다',big:'대해일 내려치기',w:2}],desc:'배를 통째로 삼킨다는 먼바다의 주인.'},
  {id:'rustshark',name:'녹슨 이빨 상어',loc:'dock',kind:'shark',size:400,hp:120,atk:13,gold:240,xp:80,reel:1.4,w:.8,trophy:'녹슨 상어 이빨',
    col:{b:'#7a5a44',belly:'#e8d8c0',fin:'#5a4030',eye:'#ffb020',mouth:'#3a0b10',teeth:'#e8d0a0'},
    moves:[{t:'hit',n:'녹슨 이빨',m:1,w:5},{t:'blind',n:'녹물 뿜기',m:.4,w:2},{t:'charge',n:'부두 기둥을 박차고 물러난다',big:'기둥 박치기',w:2}],desc:'부두 밑에서 쇳조각을 먹고 자란 상어. 이빨이 녹슬어 붉다.'},
  {id:'kingcrab',name:'바위집게 대왕',loc:'river',kind:'crab',size:300,hp:150,atk:13,gold:260,xp:90,reel:1.5,w:.8,trophy:'대왕 집게발',
    col:{b:'#8a5a3a',belly:'#e8c8a0',fin:'#6a3a20',eye:'#202020',mouth:'#3a1a10',teeth:'#f0e0c0'},
    moves:[{t:'hit',n:'집게 내려찍기',m:1.1,w:5},{t:'spikes',n:'등껍질 웅크리기',w:3},{t:'charge',n:'양 집게를 번쩍 든다',big:'양 집게 협공',w:2}],desc:'강바닥 바위를 집처럼 지고 다니는 거대한 게.'},
  {id:'poisonjelly',name:'독해파리 여왕',loc:'sea',kind:'jelly',size:300,hp:125,atk:14,gold:300,xp:110,reel:1.4,w:.9,trophy:'독침 촉수',
    col:{b:'#c88ae8',belly:'#f0d0ff',fin:'#a060d0',eye:'#ff6ab0',glow:'#ff9ae0',mouth:'#40104a',teeth:'#ffffff'},
    moves:[{t:'stun',n:'독침 마비',m:.6,w:3},{t:'multi',n:'촉수 채찍',hits:3,m:.42,w:4},{t:'heal',n:'몸을 나눠 재생',amt:.18,w:2}],desc:'빛나는 갓 아래 수백 개의 독침 촉수가 흔들린다.'},
  {id:'hammer',name:'망치머리 상어',loc:'sea',kind:'shark',hammer:true,size:420,hp:165,atk:16,gold:340,xp:120,reel:1.7,w:.8,trophy:'망치 머리뼈',
    col:{b:'#5a6a74',belly:'#e8ecec',fin:'#46545c',eye:'#ffd23a',mouth:'#3a0b10',teeth:'#f4efe2'},
    moves:[{t:'hit',n:'망치 박치기',m:1.1,w:5},{t:'multi',n:'좌우 물기',hits:2,m:.6,w:3},{t:'stun',n:'머리로 들이받기',m:.7,w:2}],desc:'머리가 망치처럼 넓적한 상어. 눈이 양 끝에 달렸다.'},
  {id:'abysseel',name:'심연의 장어 군주',loc:'deep',kind:'eel',electric:true,size:520,hp:240,atk:21,gold:800,xp:260,reel:2.1,w:.7,trophy:'군주의 전기 비늘',
    col:{b:'#1a1a3a',belly:'#6a6aff',fin:'#101028',eye:'#9af0ff',glow:'#6ae0ff',mouth:'#05050f',teeth:'#e8f8ff'},
    moves:[{t:'stun',n:'심연 방전',m:.8,w:3},{t:'multi',n:'휘감아 조이기',hits:3,m:.5,w:3},{t:'charge',n:'몸에 푸른 번개를 모은다',big:'천둥 폭발',w:2}],desc:'빛이 닿지 않는 바다 밑바닥을 다스리는 거대한 장어.'},
  {id:'ghostjelly',name:'유령 해파리',loc:'deep',kind:'jelly',size:380,hp:210,atk:18,gold:700,xp:230,reel:1.9,w:.7,trophy:'투명한 갓',
    col:{b:'#bfe8ff',belly:'#ffffff',fin:'#8fd0f0',eye:'#6affff',glow:'#9affff',mouth:'#204060',teeth:'#ffffff'},
    moves:[{t:'blind',n:'유령 빛 번쩍',m:.4,w:3},{t:'stun',n:'얼어붙는 촉수',m:.6,w:3},{t:'multi',n:'촉수 폭풍',hits:4,m:.38,w:3}],desc:'밤바다에 하얗게 떠오르는 거대한 해파리. 몸이 거의 투명하다.'},
  {id:'coralcrab',name:'산호 집게 기사',loc:'tropical',kind:'crab',size:320,hp:175,atk:17,gold:450,xp:150,reel:1.7,w:1,trophy:'산호 갑옷 조각',
    col:{b:'#ff7a6a',belly:'#ffd8c8',fin:'#e0503a',eye:'#202020',mouth:'#4a1010',teeth:'#fff4e8'},
    moves:[{t:'hit',n:'산호 집게',m:1,w:5},{t:'spikes',n:'산호 방패',w:3},{t:'multi',n:'집게 연타',hits:3,m:.45,w:3}],desc:'등에 산호를 키우는 기사 같은 게. 산호 방패가 단단하다.'},
  {id:'lionking',name:'독가시 군주',loc:'tropical',kind:'puffer',size:300,hp:185,atk:17,gold:480,xp:160,reel:1.8,w:.9,trophy:'군주의 독가시',
    col:{b:'#e86a4a',belly:'#ffe0c8',fin:'#8a2a1a',eye:'#ffe040',mouth:'#2a0a0a',teeth:'#f7f4ea'},
    moves:[{t:'spikes',n:'독가시 세우기',w:3},{t:'multi',n:'독가시 소나기',hits:4,m:.38,w:3},{t:'blind',n:'독 연기',m:.4,w:2}],desc:'화려한 줄무늬 가시마다 독이 가득한 산호초의 폭군.'},
  {id:'lavaeel',name:'용암 장어',loc:'volcano',kind:'eel',size:480,hp:225,atk:22,gold:750,xp:250,reel:2,w:1,trophy:'불타는 비늘',
    col:{b:'#3a1a14',belly:'#ff8a2a',fin:'#2a0a08',eye:'#ffe060',glow:'#ff6a2a',mouth:'#1a0505',teeth:'#ffe8c0'},
    moves:[{t:'hit',n:'불꽃 물기',m:1.1,w:4},{t:'blind',n:'화산재 뿜기',m:.4,w:3},{t:'charge',n:'몸이 시뻘겋게 달아오른다',big:'용암 분출',w:2}],desc:'용암이 흘러드는 바다에 사는 뜨거운 장어.'},
  {id:'magmacrab',name:'마그마 게',loc:'volcano',kind:'crab',size:360,hp:270,atk:22,gold:900,xp:300,reel:2.2,w:.8,trophy:'흑요석 집게',
    col:{b:'#3a2a2a',belly:'#ff7a2a',fin:'#1a1010',eye:'#ffcf40',mouth:'#1a0505',teeth:'#ffd8a0'},
    moves:[{t:'hit',n:'흑요석 집게',m:1.1,w:4},{t:'spikes',n:'용암 껍질',w:3},{t:'charge',n:'집게에 열을 모은다',big:'마그마 강타',w:2}],desc:'등껍질 틈으로 마그마가 흐르는 거대한 게.'},
  {id:'barnaclepuffer',name:'따개비 복어',loc:'dock',kind:'puffer',size:250,hp:110,atk:12,gold:220,xp:75,reel:1.3,w:.9,trophy:'따개비 가시',
    col:{b:'#8a8a78',belly:'#e8e4d0',fin:'#5a5a48',eye:'#ff8a3a',mouth:'#2a0a0a',teeth:'#f7f4ea'},
    moves:[{t:'spikes',n:'따개비 갑옷',w:3},{t:'hit',n:'몸통 박치기',m:1,w:4},{t:'multi',n:'따개비 발사',hits:3,m:.4,w:3}],desc:'몸 전체에 따개비가 붙어 돌덩이처럼 단단해진 복어.'},
  {id:'pierjelly',name:'부두 전기해파리',loc:'dock',kind:'jelly',size:260,hp:100,atk:13,gold:230,xp:80,reel:1.3,w:.9,trophy:'찌릿한 촉수',
    col:{b:'#9ad8ff',belly:'#e8f8ff',fin:'#5ab0e8',eye:'#fff36b',glow:'#fff36b',mouth:'#10304a',teeth:'#ffffff'},
    moves:[{t:'stun',n:'전기 촉수',m:.6,w:3},{t:'multi',n:'찌릿찌릿',hits:3,m:.4,w:3},{t:'heal',n:'플랑크톤 흡수',amt:.15,w:1}],desc:'부두 불빛에 모여드는 전기 해파리. 닿으면 찌릿하다.'},
  {id:'rivercat',name:'강바닥 왕메기',loc:'river',kind:'catfish',size:440,hp:150,atk:14,gold:280,xp:95,reel:1.6,w:.8,trophy:'왕메기 수염',
    col:{b:'#5a4a3a',belly:'#c8b898',fin:'#3a2e22',eye:'#ffd060',glow:'#ffb040',mouth:'#1a0e08',teeth:'#e8dcc0'},
    moves:[{t:'hit',n:'통째로 들이받기',m:1.1,w:4},{t:'blind',n:'진흙 휘젓기',m:.4,w:3},{t:'charge',n:'입을 크게 벌린다',big:'한입에 삼키기',w:2}],desc:'사람보다 큰 강바닥의 왕. 진흙을 휘저어 숨는다.'},
  {id:'snaptooth',name:'톱니이빨 잉어',loc:'river',kind:'piranha',size:280,hp:120,atk:15,gold:260,xp:90,reel:1.5,w:.8,trophy:'톱니 이빨',
    col:{b:'#a07a35',belly:'#f0c060',fin:'#7a5520',eye:'#ff3030',mouth:'#2a0507',teeth:'#ffffff'},
    moves:[{t:'multi',n:'톱니 물기',hits:3,m:.45,w:4},{t:'hit',n:'꼬리치기',m:1,w:4},{t:'heal',n:'흥분',amt:.12,w:1}],desc:'잉어인 척하다가 톱니 이빨을 드러내는 사나운 녀석.'},
  {id:'seaserpent',name:'바다뱀 왕',loc:'sea',kind:'eel',size:520,hp:180,atk:17,gold:420,xp:140,reel:1.8,w:.8,trophy:'바다뱀 비늘',
    col:{b:'#2a6a5a',belly:'#e8d870',fin:'#1a4a3a',eye:'#ff6a3a',mouth:'#100505',teeth:'#f4efe2'},
    moves:[{t:'multi',n:'휘감아 물기',hits:2,m:.65,w:4},{t:'stun',n:'독니',m:.7,w:3},{t:'charge',n:'머리를 높이 쳐든다',big:'내려찍기',w:2}],desc:'노란 배를 가진 거대한 바다뱀. 독니가 길다.'},
  {id:'hermitgiant',name:'소라게 거인',loc:'sea',kind:'crab',size:330,hp:200,atk:15,gold:440,xp:150,reel:1.8,w:.8,trophy:'거인의 소라껍데기',
    col:{b:'#e8a080',belly:'#fff0e0',fin:'#b06048',eye:'#202020',mouth:'#4a1a10',teeth:'#fff4e8'},
    moves:[{t:'spikes',n:'소라 속에 숨기',w:4},{t:'hit',n:'집게 찌르기',m:1.1,w:4},{t:'heal',n:'껍데기 다듬기',amt:.15,w:1}],desc:'배만 한 소라껍데기를 짊어진 거대한 소라게.'},
  {id:'shadowshark',name:'그림자 상어',loc:'deep',kind:'shark',size:460,hp:230,atk:22,gold:780,xp:250,reel:2.1,w:.8,trophy:'그림자 지느러미',
    col:{b:'#1a1e2a',belly:'#4a5060',fin:'#0e1018',eye:'#b06aff',mouth:'#20041a',teeth:'#e8e0ff'},
    moves:[{t:'blind',n:'어둠 속으로 사라짐',m:.5,w:3},{t:'multi',n:'그림자 연타',hits:3,m:.5,w:3},{t:'charge',n:'깊이 잠수한다',big:'아래에서 솟구치기',w:2}],desc:'빛을 먹는 검은 상어. 그림자처럼 소리 없이 다가온다.'},
  {id:'twinlantern',name:'쌍등불 아귀',loc:'deep',kind:'angler',size:360,hp:210,atk:20,gold:720,xp:240,reel:2,w:.8,trophy:'쌍둥이 등불',
    col:{b:'#3a1a3a',belly:'#6a3a5a',fin:'#20101e',eye:'#ffe8f8',glow:'#ff6ae8',mouth:'#0d0208',teeth:'#f6f2e6'},
    moves:[{t:'blind',n:'분홍 섬광',m:.5,w:3},{t:'hit',n:'물어뜯기',m:1,w:4},{t:'charge',n:'등불 두 개가 밝아진다',big:'빛의 덫',w:2}],desc:'분홍빛 등불 두 개로 먹잇감을 홀리는 아귀.'},
  {id:'colossal',name:'대왕오징어',loc:'deep',kind:'kraken',size:300,hp:330,atk:23,gold:1500,xp:450,reel:2.3,w:.35,boss:true,trophy:'대왕오징어 빨판',
    col:{b:'#c8503a',belly:'#f0a080',fin:'#8a2a1a',eye:'#e8f8ff',mouth:'#1a0508',teeth:'#f6f2e6'},
    moves:[{t:'multi',n:'다리 휘감기',hits:4,m:.38,w:4},{t:'blind',n:'먹물 폭탄',m:.35,w:2},{t:'charge',n:'긴 다리 두 개를 뻗는다',big:'촉완 강타',w:2}],desc:'크라켄의 사촌. 접시만 한 눈으로 배를 노려본다.'},
  {id:'reefshark',name:'산호초 상어',loc:'tropical',kind:'shark',size:400,hp:170,atk:18,gold:460,xp:150,reel:1.8,w:1,trophy:'산호초 상어 이빨',
    col:{b:'#7a8a9a',belly:'#f4f8f8',fin:'#3a4a5a',eye:'#ffd23a',mouth:'#3a0b10',teeth:'#f4efe2'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:5},{t:'multi',n:'떼로 덤비기',hits:3,m:.45,w:3},{t:'heal',n:'산호에 몸 비비기',amt:.12,w:1}],desc:'지느러미 끝이 검은 산호초의 사냥꾼.'},
  {id:'boxjelly',name:'상자해파리',loc:'tropical',kind:'jelly',size:290,hp:150,atk:19,gold:480,xp:160,reel:1.6,w:.9,trophy:'네모난 갓',
    col:{b:'#e8f4ff',belly:'#ffffff',fin:'#a0c8e8',eye:'#3a8aff',glow:'#9ad0ff',mouth:'#204060',teeth:'#ffffff'},
    moves:[{t:'stun',n:'맹독 촉수',m:.8,w:3},{t:'multi',n:'촉수 채찍',hits:3,m:.45,w:3},{t:'blind',n:'투명해지기',m:.3,w:2}],desc:'거의 보이지 않는 맹독 해파리. 열대 바다에서 가장 위험하다.'},
  {id:'ashangler',name:'잿빛 아귀',loc:'volcano',kind:'angler',size:350,hp:240,atk:23,gold:820,xp:270,reel:2.1,w:.9,trophy:'잿빛 등불',
    col:{b:'#4a4446',belly:'#7a6a66',fin:'#2a2426',eye:'#ffb040',glow:'#ff8a2a',mouth:'#0d0208',teeth:'#f6e8d6'},
    moves:[{t:'blind',n:'화산재 뿜기',m:.5,w:3},{t:'hit',n:'불씨 물기',m:1.1,w:4},{t:'charge',n:'등불이 시뻘겋게 달아오른다',big:'용암 삼키기',w:2}],desc:'화산재 속에 숨어 불씨 등불로 사냥한다.'},
  {id:'infernokraken',name:'지옥불 크라켄',loc:'volcano',kind:'kraken',size:340,hp:420,atk:27,gold:2600,xp:700,reel:2.5,w:.3,boss:true,trophy:'지옥불 빨판',
    col:{b:'#3a0a0a',belly:'#ff5a1a',fin:'#1a0505',eye:'#ffe040',mouth:'#1a0508',teeth:'#ffd8a0'},
    moves:[{t:'multi',n:'불꽃 촉수 연타',hits:4,m:.42,w:4},{t:'blind',n:'화산재 폭풍',m:.35,w:2},{t:'stun',n:'달궈진 촉수 휘감기',m:.6,w:2},{t:'charge',n:'촉수에 용암이 맺힌다',big:'분화',w:2}],desc:'화산 바다 밑바닥에서 깨어난 불꽃의 크라켄. 불꽃 섬 최강의 괴물.'},
  // ---- 새 괴물 물고기 ----
  {id:'greatwhite',name:'백상아리',loc:'sea',kind:'shark',size:600,hp:210,atk:20,gold:700,xp:230,reel:2.0,w:.7,trophy:'백상아리의 톱니 이빨',
    col:{b:'#6f7f8c',belly:'#f2f4f2',fin:'#5f6e7a',eye:'#151515',mouth:'#6a1a22',teeth:'#fbf6ea'},
    moves:[{t:'hit',n:'물어뜯기',m:1,w:4},{t:'multi',n:'연속 물기',hits:2,m:.7,w:3},{t:'charge',n:'수면 아래로 사라진다…',big:'수직 기습',w:2}],desc:'바다의 제왕. 물 밖으로 솟구쳐 먹이를 덮친다.'},
  {id:'oarfish',name:'산갈치',loc:'deep',kind:'eel',ribbon:true,size:800,hp:200,atk:17,gold:650,xp:220,reel:1.9,w:.7,trophy:'은빛 리본 지느러미',
    col:{b:'#d8dde6',belly:'#f4f6fa',fin:'#e0303a',eye:'#1a2a4a',mouth:'#3a1a2a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'몸통 휘감기',m:1,w:4},{t:'blind',n:'은빛 번쩍임',m:.4,w:3},{t:'stun',n:'긴 몸으로 조이기',m:.6,w:2}],desc:'지진을 알린다는 전설의 은빛 리본 물고기. 몸길이가 배보다 길다.'},
  {id:'bighammer',name:'대왕 망치상어',loc:'tropical',kind:'shark',hammer:true,size:520,hp:170,atk:17,gold:520,xp:170,reel:1.8,w:.8,trophy:'망치머리 뼈',
    col:{b:'#8a8f7a',belly:'#ecebe0',fin:'#6e735e',eye:'#ffcc33',mouth:'#5a1a1a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'망치 박치기',m:1,w:4},{t:'stun',n:'머리로 들이받기',m:.7,w:3},{t:'multi',n:'떼로 몰아치기',hits:3,m:.4,w:2}],desc:'넓은 머리로 바닷속 전기를 읽는 사냥꾼.'},
  {id:'marlin',name:'청새치 왕',loc:'sea',kind:'shark',bill:true,sail:true,noteeth:true,size:450,hp:160,atk:18,gold:480,xp:160,reel:2.0,w:.8,trophy:'청새치의 창',
    col:{b:'#1d3f8a',belly:'#eef2f6',fin:'#2a5ad0',eye:'#111111',mouth:'#3a1a22',teeth:'#f6f2e6'},
    moves:[{t:'multi',n:'창 찌르기 연타',hits:3,m:.45,w:4},{t:'hit',n:'꼬리 치기',m:1,w:3},{t:'charge',n:'멀리서 속도를 올린다',big:'창 돌진',w:2}],desc:'바다에서 가장 빠른 물고기. 등지느러미를 돛처럼 펼친다.'},
  {id:'swordfish',name:'심해 황새치',loc:'deep',kind:'shark',bill:true,noteeth:true,size:440,hp:175,atk:19,gold:520,xp:180,reel:2.0,w:.8,trophy:'황새치의 검',
    col:{b:'#3a3f52',belly:'#d8dce2',fin:'#2a2e3e',eye:'#7ad8ff',mouth:'#1a1a22',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'검 베기',m:1.1,w:4},{t:'multi',n:'좌우 베기',hits:2,m:.65,w:3},{t:'charge',n:'칼끝을 겨눈다',big:'심해 돌격',w:2}],desc:'칼 같은 주둥이로 먹이를 베어 버린다.'},
  {id:'whaleshark',name:'고래상어',loc:'tropical',kind:'shark',spots:true,noteeth:true,size:1200,hp:300,atk:14,gold:800,xp:260,reel:2.3,w:.5,trophy:'고래상어의 점박이 비늘',
    col:{b:'#3a5a7a',belly:'#e8eef2',fin:'#2e4a66',eye:'#222222',mouth:'#2a1a22',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'몸통 밀치기',m:1,w:4},{t:'heal',n:'플랑크톤 들이마시기',amt:.12,w:2},{t:'charge',n:'커다란 입을 벌린다',big:'통째로 삼키기',w:2}],desc:'세상에서 가장 큰 물고기. 점박이 무늬가 별처럼 빛난다.'},
  {id:'arapaima',name:'피라루쿠',loc:'river',kind:'piranha',long:true,size:450,hp:140,atk:14,gold:280,xp:100,reel:1.6,w:.8,trophy:'붉은 갑옷 비늘',
    col:{b:'#4a5a4a',belly:'#c84a3a',fin:'#8a2a2a',eye:'#ffcc33',mouth:'#2a0a0a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'꼬리 치기',m:1,w:4},{t:'multi',n:'물보라 돌진',hits:2,m:.65,w:3},{t:'heal',n:'수면에서 숨 쉬기',amt:.12,w:2}],desc:'숨을 쉬러 수면에 떠오르는 강의 거인. 비늘이 갑옷처럼 단단하다.'},
  {id:'snakehead',name:'가물치 대왕',loc:'river',kind:'eel',size:380,hp:110,atk:13,gold:220,xp:80,reel:1.4,w:.9,trophy:'가물치의 얼룩 비늘',
    col:{b:'#3a3a2a',belly:'#b8b08a',fin:'#2a2a1e',eye:'#ffcc33',mouth:'#1a0a0a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'덥석 물기',m:1,w:5},{t:'multi',n:'물풀 사이 기습',hits:2,m:.6,w:3},{t:'blind',n:'흙탕물 일으키기',m:.4,w:2}],desc:'물풀 사이에 숨어 있다가 덥석 무는 강의 폭군.'},
  {id:'gar',name:'악어 가아',loc:'river',kind:'shark',gar:true,size:520,hp:160,atk:16,gold:320,xp:120,reel:1.7,w:.7,trophy:'가아의 악어 주둥이',
    col:{b:'#6a6a4a',belly:'#d0c8a0',fin:'#4a4a30',eye:'#ffaa22',mouth:'#3a1a0a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'긴 주둥이 물기',m:1,w:4},{t:'multi',n:'톱니 이빨 연타',hits:3,m:.42,w:3},{t:'charge',n:'통나무처럼 가만히 떠 있다',big:'악어 덮치기',w:2}],desc:'악어 같은 주둥이와 이빨을 가진 아주 오래된 물고기.'},
  {id:'sturgeon',name:'철갑상어 대왕',loc:'river',kind:'shark',scutes:true,noteeth:true,size:600,hp:180,atk:15,gold:380,xp:140,reel:1.8,w:.6,trophy:'철갑 비늘판',
    col:{b:'#5a5f62',belly:'#dcd8cc',fin:'#45494c',eye:'#222222',mouth:'#3a2a2a',teeth:'#f6f2e6'},
    moves:[{t:'hit',n:'갑옷 박치기',m:1,w:4},{t:'heal',n:'강바닥 진흙 속 휴식',amt:.15,w:2},{t:'multi',n:'꼬리 연타',hits:2,m:.6,w:3}],desc:'공룡 시대부터 살아온 강의 노인. 등에 뼈 갑옷이 줄지어 있다.'},
];
const MONBY=Object.fromEntries(MONSTERS.map(m=>[m.id,m]));
// 낚싯대와 무기는 30단계. 5단계마다 재료(모양)가 바뀌고, 사이 단계는 +1~+4 강화예요.
const ROD_BASE=['나무','대나무','철','용골','산호','별빛'],HARP_BASE=['녹슨 작살','강철 작살','번개 작살','해신의 삼지창','산호 작살','별빛 창'];
const MAX_TIER=30,MAX_ROD=30;
const tierPrice=(base,t)=>Math.round(base*Math.pow(1.36,Math.min(t,19))*Math.pow(1.15,Math.max(0,t-19))/10)*10;// 21단계부터는 값이 완만하게 올라요
const tierName=(base,t)=>base+(t%5?` +${t%5}`:'');
const RODS=Array.from({length:MAX_ROD},(_,t)=>({name:tierName(ROD_BASE[Math.floor(t/5)]+' 낚싯대',t),price:t?tierPrice(120,t):0,
  reel:+(1+t*.06).toFixed(2),tough:+(1+t*.05).toFixed(2),luck:+(t*.012).toFixed(3)}));
// 물고기 판매가 배율: 낚싯대 강화 비용에 맞춰 넉넉하게
const FISH_PAY=3;
const SWORD_BASE=['나무 검','강철 검','번개 검','해신의 검','산호 검','별빛 검'],SHIELD_BASE=['나무 방패','강철 방패','산호 방패','해신의 방패','진주 방패','별빛 방패'];
// 검: 작살과 공격력은 같지만 타이밍 판정이 넓어요. 방패: 받는 피해를 줄이고, 방어하면 반격해요.
const SWORDS=Array.from({length:MAX_TIER},(_,t)=>({name:tierName(SWORD_BASE[Math.floor(t/5)],t),price:t?tierPrice(160,t):300,atk:Math.round(12+t*2.2)}));
const SHIELDS=Array.from({length:MAX_TIER},(_,t)=>({name:tierName(SHIELD_BASE[Math.floor(t/5)],t),price:t?tierPrice(140,t):250,block:+(.1+t*.012).toFixed(3)}));
const HARPOONS=Array.from({length:MAX_TIER},(_,t)=>({name:tierName(HARP_BASE[Math.floor(t/5)],t),price:t?tierPrice(150,t):0,atk:Math.round(12+t*2.2)}));
const BAG_LV=[{cap:20},{cap:30,price:600},{cap:40,price:1500},{cap:50,price:3500},{cap:60,price:8000}];
const TANKS=[
  {name:'작은 어항',price:0,cap:5},
  {name:'중형 수조',price:400,cap:9},
  {name:'대형 수조',price:1500,cap:15},
  {name:'아쿠아리움',price:5000,cap:24}
];
const BOAT_PRICE=600, POTION_PRICE=40, HEAL_PRICE=30;

/* ================= 저장 ================= */
const SAVE_KEY='simhae-fishing-v1';
const DEF={gold:120,xp:0,level:1,hp:100,potions:2,rod:0,harpoon:0,tankLv:0,boat:true,tank:[],dex:{},mdex:{},loc:'dock',sound:false,last:Date.now(),uid:1,
  inv:{branch:0,stone:0,fiber:0,log:0,ore:0,shell:0,herb:0},tools:{rod:0,axe:0,pick:0,net:0,rope:0,sling:0,shovel:1},bugs:{},bugdex:{},bench:false,
  pocket:null,pocketCap:20,bobber:'basic',bobbers:['basic'],power:0,day:0,clock:480,pen:[],penBuilt:false,house:{lv:0,wall:0,floor:0,items:[]},res:{},animdex:{},island:'home',outfit:{hat:null,top:null,bottom:null,acc:null},wardrobe:[],weapon:'harpoon',sword:-1,shield:-1};
let S=structuredClone(DEF);
let hadRod=false;
// 세이브가 깨졌으면 지우지 않고 따로 보관한 뒤, 자동 백업에서 되살려요
let SAVE_NOTE=null;
try{const raw=localStorage.getItem(SAVE_KEY);if(raw){let o=null;
  try{o=JSON.parse(raw);if(!o||typeof o!=='object')throw 0;}catch(pe){o=null;
    try{localStorage.setItem(SAVE_KEY+'-broken',raw);}catch(e){}
    try{const bk=localStorage.getItem(SAVE_KEY+'-bak');if(bk){o=JSON.parse(bk);SAVE_NOTE='세이브 파일이 깨져서 자동 백업에서 되살렸어요. 깨진 파일은 따로 보관해 뒀어요.';}}catch(e){o=null;}
    if(!o)SAVE_NOTE='세이브 파일이 깨져서 새로 시작해요. 깨진 파일은 지우지 않고 따로 보관해 뒀어요.';}
  if(o){hadRod=!!(o.dex&&Object.keys(o.dex).length)&&!(o.tools&&o.tools.rod!=null);S=Object.assign(structuredClone(DEF),o);}}}catch(e){}
S.inv=Object.assign({},DEF.inv,S.inv);S.outfit=Object.assign({},DEF.outfit,S.outfit);S.wardrobe=S.wardrobe||[];S.tools=Object.assign({},DEF.tools,S.tools);if(hadRod)S.tools.rod=1;S.bugs=S.bugs||{};S.bugdex=S.bugdex||{};
let saveFailed=false,lastBak=0;
function compactSave(){if(S.terra)for(const id in S.terra){const m=S.terra[id];for(const k in m){if(!m[k]||Math.abs(m[k])<.01)delete m[k];else m[k]=Math.round(m[k]*100)/100;}if(!Object.keys(m).length)delete S.terra[id];}}
function save(){if(window.__noSaveOnUnload)return;S.last=Date.now();
  try{compactSave();const j=JSON.stringify(S);localStorage.setItem(SAVE_KEY,j);
    // 5분마다 자동 백업 한 벌
    if(Date.now()-lastBak>300000){lastBak=Date.now();try{localStorage.setItem(SAVE_KEY+'-bak',j);}catch(e){try{localStorage.removeItem(SAVE_KEY+'-bak');}catch(e2){}}}
    if(saveFailed){saveFailed=false;if(typeof toast==='function')toast('저장이 다시 잘 되고 있어요 ✅');}}
  catch(e){if(!saveFailed){saveFailed=true;if(typeof toast==='function')toast('⚠ 저장에 실패했어요! 기기 저장 공간이 꽉 찼을 수 있어요. ☰ 메뉴 → 💾 내보내기로 따로 보관해 두세요.');}}}
/* 그래픽 품질: 이 기기에만 저장돼요 (낮음 · 보통 · 높음) */
const GFX_KEY='simhae-gfx';
const isPhone=()=>matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<560;
function gfxLevel(){let v=null;try{v=localStorage.getItem(GFX_KEY);}catch(e){}return v==='low'||v==='mid'||v==='high'?v:(isPhone()?'mid':'high');}
const maxHp=()=>80+S.level*20;
const useSword=()=>S.weapon==='sword'&&S.sword>=0;
const shieldOn=()=>useSword()&&S.shield>=0;
const shieldBlock=()=>shieldOn()?SHIELDS[S.shield].block:0;
const wTier=()=>useSword()?S.sword:S.harpoon;
const atk=()=>(useSword()?SWORDS[S.sword].atk:HARPOONS[S.harpoon].atk)+S.level*2;
const needXp=l=>30+l*l*20;
const incomePerMin=()=>S.tank.reduce((a,f)=>a+f.value,0)*.025;
S.boat=true;// 배는 처음부터 부두에 묶여 있어요
if(!LOCS[S.loc]||(LOCS[S.loc].needBoat&&!S.boat))S.loc='dock';
S.hp=clamp(S.hp,1,maxHp());S.house=Object.assign(structuredClone(DEF.house),S.house);S.bobbers=S.bobbers||['basic'];if(!S.gearV){S.rod=[0,5,10,15][S.rod]??S.rod;S.harpoon=[0,5,10,15][S.harpoon]??S.harpoon;S.gearV=2;}if(S.goldRod&&!S.rod30){S.rod=MAX_ROD-1;}S.rod30=1;S.rod=clamp(S.rod,0,MAX_ROD-1);S.harpoon=clamp(S.harpoon,0,MAX_TIER-1);S.equip=S.equip||null;S.bobber=S.bobber||'basic';S.island='home';
const MONZONE={tropical:['spiny','volt','piranha'],volcano:['angler','megalodon','spiny'],ice:['megalodon','ghostjelly','seaserpent','abysseel'],bloom:['kingcrab','pierjelly','snaptooth','rivercat']};

/* ================= 소리 ================= */
let AC=null;
// 휴대폰 진동 (지원하는 기기에서만, 소리를 끄면 같이 꺼져요)
function vib(p){try{if(S.sound&&S.vib!==false&&isPhone()&&navigator.vibrate)navigator.vibrate(p);}catch(e){}}
// 첫 클릭/키 입력 때 소리를 켜 둬요 (브라우저 정책)
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{try{if(!S.sound)return;if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}},{passive:true}));
/* 파도 소리: 끊김 없이 반복되는 잡음을 낮은 음으로 걸러서, 밀려왔다 빠지는 너울처럼 크기와 음색을 바꿔요.
   바닷가에 가까울수록 크고, 섬 안쪽으로 들어가면 작아지고, 건물 안에서는 아주 작게 들려요. */
let WAVE=null,waveT=0;
function updWaves(dt,P,inside){
  if(!AC||AC.state!=='running'){return;}
  if(!WAVE){try{const len=4,b=AC.createBuffer(2,AC.sampleRate*len,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.Q.value=.4;f.frequency.value=500;
    const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=2400;const g=AC.createGain();g.gain.value=0;s.connect(f).connect(f2).connect(g).connect(AC.destination);s.start();WAVE={s,f,g};}catch(e){return;}}
  waveT+=dt;let vol=0;
  if(S.sound&&P){if(inside)vol=.012;else{const d=Math.abs(islandR(P.x,P.z)-CUR.R);vol=IS.sailing?.09+.05*(1-sstep(10,60,d)):.17*(1-sstep(5,45,d))+.015;}}
  // 두 개의 느린 너울이 겹쳐서 매번 조금씩 다른 파도가 쳐요
  const a=Math.pow(.5+.5*Math.sin(waveT*.85),2.2),b=Math.pow(.5+.5*Math.sin(waveT*.53+1.7),3),sw=.35+.65*Math.max(a,b*.9);
  const now=AC.currentTime;WAVE.g.gain.setTargetAtTime(vol*sw,now,.12);WAVE.f.frequency.setTargetAtTime(260+900*sw*sw,now,.15);}

function sfx(kind,o={}){
  if(!S.sound)return;
  try{
    if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
    const t=AC.currentTime;
    const tone=(f1,f2,dur,type='sine',vol=.15,delay=0)=>{
      const o=AC.createOscillator(),g=AC.createGain();o.type=type;
      o.frequency.setValueAtTime(f1,t+delay);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+delay+dur);
      g.gain.setValueAtTime(vol,t+delay);g.gain.exponentialRampToValueAtTime(.001,t+delay+dur);
      o.connect(g).connect(AC.destination);o.start(t+delay);o.stop(t+delay+dur+.02);
    };
    const noise=(dur,vol=.2,freq=900)=>{
      const b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
      const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
      s.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(AC.destination);s.start(t);
    };
    switch(kind){
      case 'cast':tone(600,200,.25,'triangle',.08);break;
      case 'plop':noise(.25,.25,1200);tone(300,120,.12,'sine',.1);break;
      case 'nibble':tone(700,500,.06,'sine',.05);break;
      case 'bite':tone(880,1320,.12,'square',.08);tone(1320,1760,.12,'square',.06,.12);break;
      case 'catch':[523,659,784,1046].forEach((f,i)=>tone(f,f,.16,'triangle',.1,i*.09));break;
      case 'snap':noise(.15,.3,3000);tone(400,80,.3,'sawtooth',.08);break;
      case 'monster':tone(110,55,1.2,'sawtooth',.18);tone(116,58,1.2,'square',.08);noise(.8,.3,500);break;
      case 'hit':noise(.12,.35,2200);tone(220,90,.15,'square',.1);break;
      case 'crit':noise(.18,.4,4000);tone(880,220,.25,'sawtooth',.12);break;
      case 'hurt':tone(160,60,.3,'sawtooth',.14);noise(.2,.25,700);break;
      case 'miss':tone(300,250,.15,'sine',.06);break;
      case 'win':[392,523,659,784,1046].forEach((f,i)=>tone(f,f*1.01,.22,'triangle',.11,i*.11));break;
      case 'lose':[392,330,262,196].forEach((f,i)=>tone(f,f*.98,.3,'triangle',.1,i*.18));break;
      case 'buy':tone(988,1318,.12,'square',.06);break;
      case 'chop':noise(.12,.4,1400);tone(200,110,.12,'square',.07);break;
      case 'mine':tone(1400,900,.08,'square',.06);noise(.1,.35,3500);break;
      case 'pop':tone(620,980,.09,'sine',.09);break;
      case 'door':tone(520,700,.05,'sine',.05);tone(300,420,.5,'sawtooth',.025,.08);tone(330,260,.45,'triangle',.04,.12);noise(.15,.1,600);break;// 철컥 + 끼익
      case 'whoosh':{// 슝~ : 바람 소리가 높아졌다 낮아져요
        const dur=1.1,b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
        const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.6;
        f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(1900,t+dur*.45);f.frequency.exponentialRampToValueAtTime(420,t+dur);
        g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.32,t+dur*.42);g.gain.exponentialRampToValueAtTime(.001,t+dur);
        s.connect(f).connect(g).connect(AC.destination);s.start(t);tone(700,1100,.35,'sine',.03,dur*.3);break;}
      case 'craft':[523,659,784].forEach((f,i)=>tone(f,f,.12,'square',.06,i*.07));noise(.1,.2,2000);break;
      case 'step':{// 발소리: 바닥 재질마다 달라요 (뛰면 조금 더 크게)
        const v=(o.run?1.45:1)*(.85+Math.random()*.3),f=1+(Math.random()-.5)*.25;
        if(o.s==='wood'){tone(190*f,120*f,.06,'triangle',.05*v);noise(.05,.06*v,1100*f);}
        else if(o.s==='floor'){tone(260*f,170*f,.04,'sine',.035*v);noise(.035,.05*v,2600*f);}
        else if(o.s==='sand'){noise(.11,.07*v,1700*f);}
        else if(o.s==='snow'){noise(.13,.06*v,2400*f);tone(120,90,.05,'sine',.02*v);}
        else{noise(.08,.065*v,750*f);}// 풀 · 흙
        break;}
      case 'reel':{const k=clamp((o.tn||0)/100,0,1);tone(1500+k*900,1300+k*700,.025,'square',.022);noise(.02,.05,5200);break;}// 릴 딸깍 (장력이 높을수록 높은 소리)
      case 'reelOn':tone(900,1300,.05,'square',.03);break;
      case 'slack':{// 줄이 스르륵 풀려요
        const dur=.35,b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
        const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(700,t+dur);
        g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(AC.destination);s.start(t);break;}
      case 'drag':tone(2600,2200,.018,'square',.02);tone(170,140,.05,'sawtooth',.025);break;// 드르륵 (줄이 끌려 나가요)
      case 'strain':tone(240,190,.16,'sawtooth',.035);noise(.08,.06,1800);break;// 끼익 (줄이 팽팽해요)
      case 'thrash':noise(.18,.18,1400);tone(160,90,.12,'sine',.06);break;// 첨벙
      case 'jingle':[[659,0],[659,.16],[659,.32],[659,.6],[659,.76],[659,.92],[659,1.2],[784,1.36],[523,1.52],[587,1.68],[659,1.84]].forEach(([f,d])=>{tone(f,f,.2,'triangle',.09,d);tone(f*2,f*2,.08,'sine',.03,d);});break;// 징글벨
      case 'wade':{// 얕은 물을 걸을 때 찰박찰박
        const v=(o.run?1.4:1)*(.85+Math.random()*.3),f=1+(Math.random()-.5)*.3;noise(.16,.11*v,1500*f);tone(420*f,180*f,.07,'sine',.035*v);tone(900*f,1500*f,.04,'sine',.015*v,.03);break;}
      case 'swim':{// 헤엄칠 때 첨벙: 물 튀는 소리 + 물방울
        const v=(o.run?1.35:1)*(.8+Math.random()*.4),f=1+(Math.random()-.5)*.3;noise(.28,.16*v,1100*f);noise(.12,.07*v,3200*f);tone(300*f,130*f,.12,'sine',.05*v);
        for(let i=0;i<3;i++){const ff=(600+Math.random()*900)*f;tone(ff,ff*1.8,.05,'sine',.018*v,.06+i*.05+Math.random()*.04);}break;}
      case 'jumpin':noise(.5,.32,900);noise(.25,.14,3000);tone(220,70,.35,'sine',.12);for(let i=0;i<5;i++){const ff=500+Math.random()*1000;tone(ff,ff*1.7,.06,'sine',.03,.15+i*.06);}break;// 풍덩!
      case 'dive':noise(.35,.18,700);tone(380,120,.3,'sine',.07);for(let i=0;i<6;i++){const ff=300+Math.random()*700;tone(ff,ff*1.6,.07,'sine',.035,.1+i*.07);}break;// 꼬르륵 잠수
      case 'bubble':{const ff=400+Math.random()*600;tone(ff,ff*1.9,.06,'sine',.03);break;}
      case 'surface':noise(.22,.16,1600);tone(200,420,.18,'sine',.06);break;// 푸하! 물 위로
      case 'heal':[523,784].forEach((f,i)=>tone(f,f*1.5,.2,'sine',.09,i*.1));break;
    }
  }catch(e){}
}

/* ================= 캔버스 ================= */
const cv=$('#cv'),ctx=cv.getContext('2d');
function fitCanvas(){const r=cv.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);const w=Math.max(320,Math.round(r.width*d));if(cv.width!==w){cv.width=w;cv.height=Math.round(w*9/16);}}
new ResizeObserver(fitCanvas).observe(cv);fitCanvas();

let T=0,shake=0,flash=0,flashCol='255,60,40',view='island',boatBob=0;
const parts=[],floats=[];
function splash(x,y,n,col='rgba(220,240,255,.9)',pow=1){for(let i=0;i<n;i++)parts.push({x,y,vx:rand(-90,90)*pow,vy:rand(-220,-60)*pow,g:520,life:rand(.4,.8),max:.8,r:rand(1.5,3.5),col});}
function bubbles(x,y,n,col='rgba(200,230,255,.6)'){for(let i=0;i<n;i++)parts.push({x:x+rand(-20,20),y:y+rand(-8,8),vx:rand(-10,10),vy:rand(-60,-20),g:-20,life:rand(.6,1.2),max:1.2,r:rand(2,5),col,ring:true});}
function floatText(x,y,text,col='#fff',size=26){floats.push({x,y,text,col,size,life:1.1});}
function updParts(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue;}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=dt;f.y-=40*dt;if(f.life<=0)floats.splice(i,1);}
}
function drawParts(c){
  for(const p of parts){c.globalAlpha=clamp(p.life/p.max,0,1);if(p.ring){c.strokeStyle=p.col;c.lineWidth=1.2;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke();}else{c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}}
  c.globalAlpha=1;
  for(const f of floats){c.globalAlpha=clamp(f.life*1.5,0,1);c.font=`${f.size}px Jua, sans-serif`;c.textAlign='center';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(f.text,f.x,f.y);c.fillStyle=f.col;c.fillText(f.text,f.x,f.y);}
  c.globalAlpha=1;
}

