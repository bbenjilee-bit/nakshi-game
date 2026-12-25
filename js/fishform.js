'use strict';
/* ================= 물고기 생김새 =================
   종마다 몸매 · 머리 · 꼬리 · 지느러미 · 특징을 따로 정해요.
   잡았을 때(클로즈업) · 섬/수조(3D) · 도감 그림(2D)이 모두 이 표 하나를 써요.
   L 길이 · H 몸 높이(반) · W 몸 두께(반) · fr 머리가 끝나는 곳 · bk 꼬리로 좁아지기 시작하는 곳 · en 꼬리자루 굵기
   ns 주둥이 뾰족함(.5 둥글고 1.2 뾰족) · hump [위치,폭,세기] 등 솟음 · bel 배 불룩 · hw 머리 너비
   tail [모양,크기] · fins [[모양,가운데,반폭,높이,위1/아래-1]] · pec/pel 가슴 · 배지느러미 크기 · eye [크기,위치,높이] · x 특징 */
Object.assign(TAILS,{
  shallow:[[-.16,0],[-.4,.35],[-.72,.8],[-.62,.86],[-.3,.74],[0,.68],[.3,.74],[.64,.88],[.74,.82],[.42,.35],[.16,0]],
  trunc:[[-.16,0],[-.42,.35],[-.6,.8],[-.3,.84],[0,.82],[.3,.84],[.6,.8],[.42,.35],[.16,0]],
  fan:[[-.16,0],[-.55,.3],[-.95,.72],[-1.02,1.05],[-.7,1.3],[-.3,1.42],[0,1.45],[.3,1.42],[.7,1.3],[1.02,1.05],[.95,.72],[.55,.3],[.16,0]],
  veil:[[-.16,0],[-.6,.5],[-1.2,1.3],[-1.35,2.1],[-1,1.85],[-.7,1.45],[-.3,1.15],[0,.95],[.3,1.2],[.7,1.55],[1.05,1.95],[1.3,2],[1.1,1.2],[.55,.45],[.16,0]],
  lyre:[[-.14,0],[-.45,.4],[-.8,1],[-1.05,1.75],[-.72,1.2],[-.35,.72],[0,.55],[.35,.72],[.72,1.2],[1.05,1.75],[.8,1],[.45,.4],[.14,0]],
  heart:[[-.14,0],[-.55,.25],[-.95,.7],[-.98,1.1],[-.7,1.35],[-.35,1.25],[0,.85],[.35,1.25],[.7,1.35],[.98,1.1],[.95,.7],[.55,.25],[.14,0]],
  sickle:[[-.1,0],[-.4,.18],[-.95,.62],[-1.6,1.25],[-1.05,.95],[-.4,.45],[0,.28],[.4,.45],[1.05,.95],[1.6,1.25],[.95,.62],[.4,.18],[.1,0]],
  shark:[[-.12,0],[-.35,.25],[-.7,.6],[-.62,.75],[-.25,.5],[.05,.5],[.55,.95],[1.35,1.75],[1.5,1.72],[1.1,1],[.55,.35],[.14,0]],
  flame:[[-.16,0],[-.6,.4],[-1.1,1.5],[-.7,1.1],[-.6,1.9],[-.25,1.3],[0,2.3],[.25,1.3],[.6,1.9],[.7,1.1],[1.1,1.5],[.6,.4],[.16,0]],
  lobed:[[-.3,0],[-.6,.2],[-.75,.6],[-.55,.95],[-.2,1],[0,1.28],[.2,1],[.55,.95],[.75,.6],[.6,.2],[.3,0]]
});
Object.assign(DORSALS,{
  tiny:[[-.9,0],[-.4,.4],[.1,.35],[.9,0]],
  mid:[[-1,0],[-.75,.62],[-.45,.6],[.1,.34],[.7,.2],[1,0]],
  round:[[-1,0],[-.85,.4],[-.5,.62],[0,.68],[.5,.62],[.85,.4],[1,0]],
  full:[[-1,0],[-.96,.42],[-.7,.52],[-.3,.48],[.2,.42],[.7,.36],[.95,.22],[1,0]],
  sail:[[-1,0],[-.95,.9],[-.75,1.5],[-.45,1.6],[-.1,1.35],[.3,1],[.7,.62],[1,0]],
  hook:[[-1,0],[-.55,.75],[-.1,1.35],[.35,1.6],[.2,1],[.3,.5],[1,0]],
  sweep:[[-1,0],[-.5,.4],[.1,.75],[.75,1.1],[1.3,1.35],[1.15,.8],[1,.3],[.9,0]],
  thread:[[-1,0],[-.6,.7],[-.25,1.6],[.5,2.7],[1.7,3.4],[.7,1.9],[.35,.8],[.9,0]],
  spikes:[[-1,0],[-.95,.8],[-.78,.08],[-.7,.95],[-.5,.08],[-.42,1],[-.22,.08],[-.12,1],[.08,.08],[.18,.9],[.4,.08],[.5,.75],[.75,.06],[1,0]],
  quills:[[-1,0],[-1.05,1.7],[-.8,.25],[-.75,2],[-.52,.25],[-.42,2.1],[-.2,.25],[-.08,2],[.14,.25],[.26,1.8],[.5,.25],[.6,1.4],[1,0]],
  flames:[[-1,0],[-.85,.7],[-.65,.35],[-.45,1.1],[-.2,.45],[0,1.35],[.25,.5],[.5,1.05],[.7,.35],[.95,.7],[1,0]],
  fold:[[-1,0],[-.9,1],[-.6,1.3],[-.2,1.05],[.2,1.35],[.65,1.15],[1.1,1.35],[1.05,.5],[1,0]],
  petal:[[-1,0],[-1.05,.6],[-.75,.95],[-.45,.65],[-.3,1.1],[0,1.3],[.3,1.1],[.45,.65],[.75,.95],[1.05,.6],[1,0]]
});
const FARCH={
  goby:{L:3.9,H:.5,W:.52,fr:.15,bk:.2,en:.3,yo:.02,ns:.42,hw:.25,tail:['round',1],fins:[['mid',.36,.08,1,1],['full',.64,.17,.95,1],['full',.68,.15,.7,-1]],pec:1.45,pel:.9,eye:[1.3,.1,.22],lip:1.7},
  mack:{L:4.7,H:.5,W:.42,fr:.3,bk:.42,en:.09,ns:.8,tail:['fork',1.1],fins:[['mid',.36,.09,1,1],['mid',.62,.06,.7,1],['mid',.64,.06,.65,-1]],x:['finlets'],pec:.7,pel:.6,eye:[1.1,.1,.36],lip:.8},
  jack:{L:4.2,H:.66,W:.34,fr:.3,bk:.45,en:.1,ns:.62,tail:['fork',1.2],fins:[['mid',.36,.09,.9,1],['full',.64,.2,.6,1],['full',.66,.18,.55,-1]],x:['scutes'],pec:1.25,pel:.6,eye:[1.5,.11,.36]},
  rock:{L:3.8,H:.86,W:.6,fr:.24,bk:.36,en:.26,ns:.62,hw:.12,tail:['trunc',.95],fins:[['spikes',.42,.19,.95,1],['round',.7,.1,.85,1],['round',.71,.08,.8,-1]],pec:1.35,pel:1,eye:[1.55,.13,.26],lip:1.5},
  bream:{L:3.7,H:1.08,W:.44,fr:.3,bk:.42,en:.17,ns:.52,yo:-.2,hump:[.24,.16,.16],tail:['fork',1.15],fins:[['spiny',.5,.29,.9,1],['round',.72,.1,.65,-1]],pec:1.4,pel:.95,eye:[1.2,.15,.3],lip:1.1},
  bass:{L:4.5,H:.68,W:.5,fr:.3,bk:.42,en:.2,ns:.8,tail:['shallow',1.05],fins:[['spikes',.38,.12,.9,1],['mid',.62,.12,.95,1],['mid',.68,.08,.9,-1]],pec:.95,pel:.9,eye:[1,.12,.34],lip:1.5},
  grouper:{L:3.9,H:.92,W:.68,fr:.28,bk:.42,en:.28,ns:.7,hw:.14,tail:['round',1.15],fins:[['spikes',.4,.17,.6,1],['round',.68,.12,.95,1],['round',.7,.09,.95,-1]],pec:1.4,pel:1,eye:[.95,.12,.26],lip:2.1},
  minn:{L:4,H:.48,W:.38,fr:.26,bk:.42,en:.16,ns:.62,tail:['fork',1.05],fins:[['mid',.46,.08,.95,1],['mid',.68,.08,.8,-1]],pec:.75,pel:.7,eye:[1.35,.1,.36],lip:.8},
  crucian:{L:3.7,H:.98,W:.48,fr:.3,bk:.42,en:.2,ns:.6,hump:[.36,.2,.14],bel:.08,tail:['shallow',1],fins:[['full',.55,.22,1.05,1],['mid',.75,.07,.8,-1]],pec:.95,pel:.95,eye:[1.05,.11,.36],lip:1.1},
  carp:{L:4.3,H:.8,W:.6,fr:.27,bk:.42,en:.21,ns:.66,hump:[.34,.18,.08],bel:.06,tail:['fork',1.05],fins:[['full',.55,.21,.95,1],['mid',.75,.07,.9,-1]],pec:1.05,pel:1,eye:[.9,.12,.32],lip:1.7},
  koi:{L:4.4,H:.7,W:.62,fr:.24,bk:.38,en:.2,ns:.6,tail:['fan',.85],fins:[['full',.52,.2,1.2,1],['mid',.75,.07,1.1,-1]],pec:1.5,pel:1.1,eye:[.9,.11,.32],lip:1.5},
  cat:{L:4.6,H:.56,W:.62,fr:.13,bk:.2,en:.13,yo:.02,ns:.36,hw:.34,tail:['round',.75],fins:[['tiny',.27,.05,1.2,1],['full',.7,.24,.75,-1]],pec:1.1,pel:.6,eye:[.6,.07,.2],lip:2.4,x:['feelers'],sc:0},
  bagrid:{L:4,H:.54,W:.46,fr:.16,bk:.26,en:.15,ns:.46,hw:.24,tail:['fork',1.15],fins:[['hook',.32,.07,.95,1],['tiny',.66,.12,.7,1],['round',.68,.1,.8,-1]],pec:1.25,pel:.7,eye:[.9,.09,.24],lip:1.6,x:['feelers'],sc:0},
  perch:{L:4.1,H:.8,W:.48,fr:.34,bk:.45,en:.2,ns:1,hump:[.36,.16,.16],tail:['round',1],fins:[['spikes',.44,.18,.95,1],['round',.7,.1,1.05,1],['round',.73,.08,.95,-1]],pec:1.1,pel:1,eye:[1,.14,.28],lip:1.6},
  medaka:{L:3.4,H:.5,W:.36,fr:.2,bk:.5,en:.24,ns:.48,yo:.12,tail:['trunc',.9],fins:[['round',.78,.06,.95,1],['full',.7,.15,.85,-1]],pec:.95,pel:.5,eye:[2.1,.12,.32],lip:.8},
  loach:{L:5.6,H:.32,W:.3,fr:.07,bk:.6,en:.5,ns:.5,tail:['round',.62],fins:[['round',.56,.05,1.1,1],['round',.76,.04,.95,-1]],pec:1,pel:.8,eye:[.75,.05,.24],lip:1.2,x:['beard'],sc:0},
  eel:{L:7.4,H:.34,W:.3,fr:.05,bk:.55,en:.07,ns:.6,tail:['point',.62],fins:[['full',.62,.37,.85,1],['full',.72,.27,.75,-1]],pec:.85,pel:0,eye:[.8,.04,.28],lip:1,sc:0},
  ribbon:{L:8,H:.4,W:.13,fr:.07,bk:.45,en:.03,ns:1,tail:['point',.4],fins:[['full',.5,.47,.85,1]],pec:.65,pel:0,eye:[1.2,.035,.3],lip:.7,sc:0,x:['fang']},
  oar:{L:9,H:.46,W:.13,fr:.05,bk:.5,en:.06,ns:.48,tail:['point',.3],fins:[['full',.53,.46,.9,1]],pec:.4,pel:0,eye:[1.1,.03,.32],lip:.8,sc:0,x:['plume','oars']},
  trout:{L:4.4,H:.62,W:.48,fr:.3,bk:.42,en:.19,ns:.8,tail:['shallow',1],fins:[['mid',.47,.09,1,1],['tiny',.79,.035,.6,1],['mid',.73,.07,.85,-1]],pec:.85,pel:.85,eye:[1,.11,.36],lip:1.2},
  smelt:{L:4.6,H:.36,W:.3,fr:.26,bk:.46,en:.15,ns:.85,tail:['fork',.95],fins:[['mid',.5,.06,.85,1],['tiny',.8,.025,.5,1],['full',.72,.12,.7,-1]],pec:.7,pel:.6,eye:[1.6,.09,.36],lip:.8},
  snake:{L:5.2,H:.54,W:.52,fr:.17,bk:.5,en:.3,ns:.62,hw:.12,yo:.02,tail:['round',.95],fins:[['full',.6,.31,1.05,1],['full',.68,.22,.85,-1]],pec:1.2,pel:.6,eye:[.75,.08,.26],lip:1.9},
  bitter:{L:3.4,H:.88,W:.32,fr:.3,bk:.44,en:.17,ns:.7,hump:[.36,.2,.1],tail:['fork',1],fins:[['full',.56,.18,1.05,1],['full',.66,.17,1,-1]],pec:.7,pel:.7,eye:[1.5,.13,.34],lip:.8},
  barbel:{L:4.5,H:.56,W:.46,fr:.34,bk:.44,en:.17,ns:1.05,tail:['fork',1.15],fins:[['mid',.42,.09,1.25,1],['mid',.72,.06,.85,-1]],pec:.95,pel:.85,eye:[1.15,.17,.28],lip:1.5,x:['beard']},
  herr:{L:4.1,H:.58,W:.3,fr:.26,bk:.44,en:.12,ns:.75,bel:.16,tail:['fork',1.15],fins:[['mid',.48,.08,.85,1],['tiny',.78,.08,.5,-1]],pec:.65,pel:.5,eye:[1.5,.1,.36],lip:.8},
  tuna:{L:4.2,H:.8,W:.68,fr:.36,bk:.46,en:.05,ns:.8,tail:['sickle',.72],fins:[['mid',.4,.1,.9,1],['hook',.58,.04,.75,1],['hook',.62,.04,.75,-1]],x:['finlets'],pec:1.15,pel:.55,eye:[1,.12,.34],sc:.25},
  amber:{L:4.7,H:.66,W:.5,fr:.34,bk:.44,en:.08,ns:.9,tail:['crescent',.95],fins:[['tiny',.36,.07,.7,1],['mid',.62,.2,.95,1],['mid',.68,.13,.85,-1]],pec:.85,pel:.8,eye:[.95,.11,.34],sc:.4},
  bill:{L:4.7,H:.58,W:.44,fr:.34,bk:.4,en:.06,ns:.9,tail:['sickle',.72],fins:[['sail',.42,.24,1.05,1],['hook',.7,.04,.6,-1]],pec:.95,pel:.5,eye:[1.1,.11,.32],x:['bill'],sc:.2},
  halfb:{L:5.6,H:.3,W:.26,fr:.18,bk:.6,en:.2,ns:.7,tail:['fork',.75],fins:[['mid',.82,.07,.85,1],['mid',.82,.07,.85,-1]],pec:.8,pel:.45,eye:[1.6,.07,.3],lip:.6},
  pike:{L:5.4,H:.46,W:.38,fr:.38,bk:.6,en:.2,ns:1.25,tail:['fork',1.15],fins:[['mid',.42,.05,.9,1],['mid',.74,.06,1,1],['mid',.76,.06,1,-1]],pec:.65,pel:.6,eye:[1.2,.17,.28],lip:.8,x:['teeth']},
  disc:{L:3,H:1.18,W:.28,fr:.44,bk:.5,en:.17,ns:.85,tail:['trunc',.75],fins:[['full',.58,.29,.85,1],['full',.66,.22,.85,-1]],pec:.95,pel:.95,eye:[1.2,.2,.32],lip:.8},
  trig:{L:3.4,H:.98,W:.34,fr:.48,bk:.54,en:.16,ns:1.1,tail:['fan',.6],fins:[['full',.7,.16,1,1],['full',.72,.15,1,-1]],pec:.7,pel:0,eye:[1,.3,.24],lip:1.2,x:['spine'],sc:.5},
  cod:{L:4.7,H:.62,W:.52,fr:.26,bk:.36,en:.13,ns:.7,bel:.14,tail:['trunc',.95],fins:[['mid',.33,.08,.95,1],['mid',.54,.1,.8,1],['mid',.75,.08,.7,1],['mid',.58,.1,.7,-1],['mid',.76,.07,.65,-1]],pec:.95,pel:.7,eye:[1.3,.11,.3],lip:1.7,x:['chin']},
  flat:{L:3.8,H:1.05,W:.2,fr:.42,bk:.5,en:.2,ns:.7,yo:0,flat:1,tail:['trunc',.95],fins:[['fringe',.52,.42,1.15,1],['fringe',.56,.38,1.15,-1]],pec:.65,pel:0,eye:[1,.12,.24],lip:1.2,sc:.25},
  ray:{L:2.6,H:.24,W:1.6,ray:'round',en:.05,tail:['whip',1],fins:[],pec:0,pel:0,eye:[.8,.2,.1],sc:0},
  puff:{L:2.8,H:1.02,W:.95,fr:.5,bk:.5,en:.2,yo:0,ns:.5,tail:['round',.85],fins:[['round',.76,.05,1,1],['round',.78,.05,.95,-1]],pec:1.1,pel:0,eye:[1.55,.13,.3],lip:1.5,sc:0,x:['quill']},
  sun:{L:3,H:1.42,W:.42,fr:.45,bk:.55,en:.62,yo:0,ns:.6,tail:['clavus',1.42],fins:[['sun',.66,.15,1.15,1],['sun',.68,.15,1.1,-1]],pec:.75,pel:0,eye:[1.1,.12,.36],lip:1.4,sc:.2}
};
const FFORM={
  goby:['goby'],mackerel:['mack'],jack:['jack'],rockfish:['rock'],puffer:['puff'],porgy:['bream'],greenling:['bass',{H:.62,W:.46,tail:['trunc',1],fins:[['full',.52,.32,.95,1],['full',.68,.2,.8,-1]],eye:[1.1,.12,.3]}],
  darkrock:['rock',{L:3.6,H:.8,eye:[2.1,.14,.3],tail:['shallow',.95]}],scorpion:['rock',{H:.8,W:.7,hw:.3,pec:1.9,fins:[['spikes',.4,.22,1.3,1],['round',.7,.09,1,1],['round',.72,.08,.95,-1]],x:['horns']}],
  cutlass:['ribbon'],sardine:['herr'],anchovy:['smelt',{L:4.4,H:.34,x:['snub'],eye:[2,.08,.34],fins:[['mid',.5,.06,.9,1],['full',.7,.1,.7,-1]]}],
  conger:['eel',{H:.42,W:.4,L:6.8,pec:1.2,eye:[1,.05,.26]}],blackporgy:['bream',{H:1,ns:.46,hump:[.3,.2,.05],tail:['trunc',1.1],fins:[['full',.5,.28,.85,1],['round',.7,.11,.8,-1]]}],
  chub:['minn'],crucian:['crucian'],carp:['carp',{x:['beard']}],catfish:['cat'],mandarin:['perch'],goldcarp:['koi',{H:.84,tail:['veil',.62],fins:[['fold',.52,.21,1.05,1],['petal',.75,.08,1,-1]],pec:1.9,x:['beard']}],
  medaka:['medaka'],loach:['loach'],ayu:['trout',{H:.52,W:.36,tail:['fork',1.15],fins:[['sail',.48,.1,.75,1],['tiny',.79,.03,.6,1],['full',.72,.11,.9,-1]]}],snakehead:['snake'],eel:['eel'],
  minnow:['minn',{H:.44,W:.42,en:.24,tail:['shallow',.95],lip:1.2}],bitterling:['bitter'],stickleback:['minn',{L:3.6,H:.52,en:.07,bk:.36,tail:['fan',.5],fins:[['spikes',.42,.14,1.35,1],['mid',.68,.1,.9,1],['mid',.7,.09,.8,-1]],sc:.1}],
  kkeokji:['perch',{L:3.6,H:.84,W:.52,hump:null,ns:.7,tail:['round',1.15],x:['earspot']}],bagrid:['bagrid'],skygazer:['minn',{L:4.8,H:.6,W:.3,bel:.22,yo:.2,ns:.85,fins:[['mid',.6,.05,.95,1],['full',.76,.14,.85,-1]],x:['upjaw'],eye:[1.5,.1,.38]}],
  hemibarbus:['barbel'],shiri:['minn',{L:4.8,H:.38,W:.34,ns:1,en:.2,tail:['fork',1.2],fins:[['mid',.42,.09,1.3,1],['mid',.7,.07,1,-1]],pec:1.1}],lenok:['trout',{W:.52,H:.66,hump:[.3,.2,.06]}],
  eoreumchi:['barbel',{H:.66,fins:[['hook',.42,.09,1.15,1],['round',.72,.07,1.1,-1]]}],
  sturgeon:['pike',{L:5.6,H:.5,W:.5,ns:1.25,fr:.3,bk:.4,en:.12,tail:['shark',.72],fins:[['hook',.8,.04,.65,1],['hook',.82,.03,.55,-1]],pec:1.15,eye:[.7,.13,.3],lip:.4,x:['armor','beard2'],sc:0}],
  halfbeak:['halfb'],filefish:['trig',{x:['spine'],tail:['fan',.65],sc:0}],seabass:['bass'],flounder:['flat'],redbream:['bream',{hump:[.2,.16,.26],H:1.02}],oarfish:['oar'],
  yellowtail:['amber'],mahi:['trout',{L:4.9,H:.82,W:.36,fr:.12,bk:.14,en:.09,ns:.42,yo:.2,hump:[.13,.14,.2],tail:['lyre',.85],fins:[['full',.45,.4,1.25,1],['full',.68,.19,.6,-1]],pec:1,eye:[1,.1,.5],sc:.3}],
  tuna:['tuna'],marlin:['bill'],sunfish:['sun'],
  grouperred:['grouper',{H:.86}],gurnard:['goby',{L:4.2,H:.54,W:.5,fr:.2,ns:.75,en:.14,tail:['trunc',.9],fins:[['spikes',.36,.11,1.05,1],['full',.68,.2,.75,1],['full',.7,.19,.6,-1]],pec:.8,x:['wings','legs'],eye:[1.3,.15,.18]}],
  saury:['halfb',{L:5.4,H:.32,tail:['fork',1.05],x:['finlets','snoutS'],eye:[1.1,.1,.34],pec:.6}],pomfret:['disc',{L:3.2,H:1.06,fr:.36,ns:.55,en:.1,tail:['sickle',.72],fins:[['sweep',.55,.14,.95,1],['sweep',.57,.14,.95,-1]],pec:1.35,pel:0,eye:[1.1,.1,.38]}],
  monkfish:['goby',{L:3.6,H:.56,W:1.15,fr:.3,bk:.34,en:.13,ns:.42,hw:.45,tail:['round',.9],fins:[['tiny',.66,.12,.8,1],['tiny',.7,.08,.7,-1]],pec:1.7,eye:[.9,.15,.14],lip:0,x:['lure','maw'],sc:0}],
  swordfish:['bill',{fins:[['hook',.32,.06,1.35,1],['hook',.74,.035,.6,-1]],pel:0,tail:['sickle',.85],x:['bill2'],W:.5}],bigeye:['tuna',{H:.86,eye:[2.1,.13,.34],pec:2,fins:[['mid',.4,.1,.9,1],['hook',.58,.04,1.15,1],['hook',.62,.04,1.15,-1]]}],
  lanternfish:['smelt',{L:3.7,H:.5,W:.34,fr:.2,ns:.45,eye:[2.6,.1,.32],x:['lamps'],fins:[['mid',.46,.09,1,1],['tiny',.76,.03,.6,1],['full',.66,.13,.8,-1]],lip:1.4}],
  coelacanth:['grouper',{L:4.4,H:.78,W:.58,en:.42,bk:.55,hw:0,tail:['lobed',1.05],fins:[['spikes',.38,.08,1.05,1],['round',.68,.05,1.35,1],['round',.72,.05,1.35,-1]],pec:1.75,pel:1.6,lip:1.7,x:['stalks']}],
  mandarinfish:['goby',{L:3.1,H:.66,W:.56,hw:.2,tail:['fan',.72],fins:[['thread',.38,.07,.62,1],['fold',.66,.13,.95,1],['fold',.7,.12,.8,-1]],pec:1.7,pel:1.9,eye:[1.8,.14,.18]}],
  moorish:['disc',{L:2.8,H:1.2,ns:1.25,fr:.5,tail:['crescent',.55],fins:[['thread',.5,.24,1.15,1],['sweep',.62,.2,.95,-1]],x:['snout']}],
  picasso:['trig',{L:3.7,H:.88,tail:['trunc',.9],x:['spine','lipstripe']}],angelfish:['disc',{H:1.08,fr:.34,ns:.6,tail:['round',.95],fins:[['sweep',.6,.3,1.05,1],['sweep',.66,.24,1.05,-1]],x:['cheek']}],
  giantgrouper:['grouper',{H:1.08,W:.86,L:4.1,eye:[.65,.12,.24],lip:2.8,fins:[['spikes',.42,.18,.4,1],['round',.7,.11,.8,1],['round',.72,.09,.8,-1]]}],
  napoleon:['grouper',{H:1.08,W:.56,L:4.1,fr:.24,hw:0,hump:[.13,.1,.42],lip:2.9,tail:['fan',.72],fins:[['full',.55,.3,.75,1],['sweep',.7,.15,.75,-1]],eye:[.8,.17,.32]}],
  emberminnow:['minn',{tail:['lyre',.8],fins:[['flames',.48,.12,.8,1],['flames',.68,.1,.6,-1]]}],ashgoby:['goby',{H:.44,W:.6,hw:.4,eye:[1.8,.1,.12],fins:[['spikes',.36,.09,1.05,1],['full',.64,.17,.85,1],['full',.68,.15,.6,-1]]}],
  magmaray:['ray',{ray:'diamond',W:1.75,H:.22,x:['tailspikes']}],cinderkoi:['koi',{x:['beard']}],
  icefish:['smelt',{L:4.8,H:.3}],capelin:['smelt',{H:.44,tail:['fork',1.1],fins:[['mid',.5,.06,1.1,1],['tiny',.8,.025,.5,1],['full',.76,.13,1.15,-1]],pec:1.2}],pollock:['cod',{H:.5,W:.42,x:[],ns:.85,L:5,eye:[1.7,.1,.32]}],
  arcticchar:['trout',{H:.68,tail:['fork',1.05]}],halibut:['flat',{L:4.4,H:.82,tail:['crescent',.72],fins:[['sweep',.52,.36,.55,1],['sweep',.56,.33,.55,-1]]}],
  wolffish:['snake',{L:5,H:.68,W:.56,fr:.12,bk:.16,en:.1,ns:.4,hw:.2,yo:.05,tail:['round',.55],fins:[['full',.55,.4,1,1],['full',.68,.27,.65,-1]],pec:1.9,pel:0,eye:[.9,.09,.24],lip:2,x:['tusks'],sc:0}],
  glacierkoi:['koi',{H:.66,tail:['lyre',.9],fins:[['spikes',.5,.19,.95,1],['mid',.75,.07,1.1,-1]],x:['beard']}],aurora:['trout',{tail:['veil',.62],fins:[['fold',.5,.17,.95,1],['petal',.73,.09,.95,-1]],pec:1.5,pel:1.3}],
  petalfish:['medaka',{tail:['heart',.85],fins:[['petal',.68,.1,.8,1],['petal',.7,.11,.7,-1]],eye:[1.8,.12,.34]}],rosebitterling:['bitter',{H:.96,tail:['heart',.85],fins:[['petal',.56,.18,.85,1],['petal',.66,.17,.8,-1]]}],
  lotuscarp:['crucian',{H:1.02,tail:['fan',.75],fins:[['petal',.54,.23,1.05,1],['petal',.75,.09,.8,-1]]}],crowngold:['puff',{L:2.7,H:.94,W:.82,fr:.42,bk:.46,en:.24,tail:['veil',.68],fins:[['fold',.52,.18,.75,1],['petal',.8,.05,.9,-1]],pec:1.1,pel:1.1,eye:[1.5,.12,.34],x:['crown','twintail'],sc:.7}],
  butterflykoi:['koi',{H:.64,tail:['veil',.85],fins:[['fold',.52,.21,1.35,1],['fold',.75,.08,1.5,-1]],pec:2.7,pel:2,x:['beard']}],sakura:['trout',{H:.7,tail:['heart',.95],fins:[['petal',.47,.12,.95,1],['tiny',.79,.03,.6,1],['petal',.73,.08,.85,-1]],pec:1.2}],
  yamame:['trout',{L:4,H:.72,W:.46,ns:.65}],mullet:['bass',{L:4.6,H:.56,W:.52,ns:.45,fr:.2,hw:.1,tail:['fork',1],fins:[['spikes',.44,.06,.85,1],['mid',.68,.06,.9,1],['mid',.7,.07,.85,-1]],lip:1.1,eye:[1.1,.08,.34]}],
  knifejaw:['bream',{H:1.14,ns:.62,hump:[.3,.2,.06],tail:['trunc',1],fins:[['spikes',.42,.17,.65,1],['mid',.68,.12,1.05,1],['mid',.72,.1,1,-1]],x:['beakjaw']}],
  lionfish:['rock',{L:3.5,H:.76,tail:['fan',.75],fins:[['quills',.42,.2,.85,1],['fold',.7,.09,.95,1],['fold',.72,.08,.95,-1]],pec:.9,x:['mane','horns']}],stingray:['ray',{ray:'round'}],
  cod:['cod'],salmon:['trout',{L:4.6,H:.72,ns:.95,tail:['trunc',1.1],x:['kype'],hump:[.42,.22,.1]}],alfonsino:['bream',{L:3.5,H:.98,hump:null,ns:.45,yo:-.02,eye:[2.7,.14,.34],tail:['fork',1.4],fins:[['mid',.45,.14,1.1,1],['mid',.7,.14,.8,-1]]}],
  whaleshark:['tuna',{L:5,H:.62,W:.74,fr:.1,bk:.34,en:.08,ns:.35,hw:.3,yo:.04,tail:['shark',.95],fins:[['hook',.52,.07,.85,1],['tiny',.76,.03,.8,1],['tiny',.8,.03,.6,-1]],pec:1.7,pel:.6,x:['gills','widemouth','ridges'],eye:[.45,.05,.4],sc:0,lip:0}],
  clownfish:['grouper',{L:3.2,H:.78,W:.46,hw:0,ns:.5,lip:1,tail:['round',1.05],fins:[['round',.38,.14,.6,1],['round',.68,.12,1,1],['round',.72,.09,1,-1]],eye:[1.4,.13,.34],pec:1.5}],
  bluetang:['disc',{L:3.4,H:.96,fr:.34,ns:.6,en:.13,tail:['crescent',.85],fins:[['full',.56,.36,.6,1],['full',.62,.29,.55,-1]],x:['scalpel'],eye:[1.1,.14,.44]}],
  butterflyfish:['disc',{H:1.08,x:['snout','eyespot'],ns:1.15,fr:.46,fins:[['spiny',.55,.32,.75,1],['round',.68,.18,.85,-1]]}],
  parrotfish:['grouper',{L:4,H:.84,W:.5,hw:0,ns:.5,hump:[.12,.1,.12],lip:0,tail:['crescent',.8],fins:[['full',.52,.33,.65,1],['full',.68,.18,.55,-1]],x:['parrot'],eye:[.9,.13,.32]}],
  barracuda:['pike'],manta:['ray',{ray:'manta',W:2.35,H:.26,L:2.5,x:['cephalic'],eye:[.7,.1,.2],tk:.7}],
  flamebream:['bream',{tail:['flame',.72],fins:[['flames',.5,.3,1,1],['flames',.72,.12,.75,-1]]}],sulfurpuffer:['puff',{x:['vents'],H:.92,W:1.06}],
  obsidianeel:['eel',{H:.4,W:.34,fins:[['spikes',.52,.44,.75,1],['full',.72,.27,.5,-1]],x:['shards'],sc:0}],lavacat:['cat',{H:.62,W:.72,tail:['flame',.5],fins:[['flames',.32,.1,.8,1],['flames',.7,.24,.5,-1]],x:['feelers','emberwhisk']}],
  phoenix:['koi',{H:.78,tail:['flame',1],fins:[['flames',.48,.23,1.35,1],['flames',.75,.09,1,-1]],pec:2.3,x:['plume','beard']}],
  coconutpuffer:['puff',{H:1.06,W:1.06,L:2.7,x:['husk']}],sunsetfish:['disc',{H:1.12,tail:['lyre',.7],fins:[['sweep',.52,.27,.95,1],['fold',.66,.2,.85,-1]],ns:.7,fr:.38}],
  hulaeel:['eel',{H:.32,W:.2,L:7.8,fins:[['petal',.2,.12,1.35,1],['fold',.45,.13,.95,1],['fold',.72,.15,.95,1],['full',.7,.28,.8,-1]],tail:['fan',.42],x:['plume'],pec:1}],
  crystalfish:['pike',{L:4.5,H:.56,W:.42,ns:1.1,en:.16,tail:['shallow',1],fins:[['spikes',.36,.08,1.15,1],['full',.66,.2,.95,1],['full',.7,.19,.9,-1]],pec:2,pel:1.3,x:['shards']}],
  snowray:['ray',{ray:'flake',W:1.5}],penguingoby:['goby',{L:3.2,H:.66,W:.6,yo:.05,ns:.5,pec:1.8,tail:['trunc',.75],x:['bill3']}],
  honeyguppy:['medaka',{L:3,H:.44,bk:.34,en:.24,tail:['fan',1.15],fins:[['fold',.6,.1,.95,1],['round',.66,.05,.85,-1]],eye:[1.8,.13,.34]}],
  dandelionpuffer:['puff',{H:.86,W:.82,x:['fluff']}],petalray:['ray',{ray:'petal',W:1.55}],
  sparkfish:['medaka',{L:3.1,H:.58,tail:['flame',.55],fins:[['flames',.62,.15,.65,1],['flames',.7,.12,.5,-1]]}],
  magmasword:['bill',{H:.64,fins:[['flames',.42,.24,1.35,1],['hook',.7,.04,.7,-1]],tail:['flame',.62],x:['bill']}],
  basaltflounder:['flat',{L:3.4,H:1.2,fins:[['spikes',.52,.4,.42,1],['spikes',.56,.36,.42,-1]],tail:['round',1]}],
  fireflyloach:['loach',{L:5,H:.38,tail:['fan',.42],x:['beard','taillamp'],fins:[['round',.5,.07,1.25,1],['round',.74,.05,1,-1]]}],
  mirrormackerel:['mack',{H:.62,W:.32,tail:['sickle',.72],fins:[['sail',.38,.1,.65,1],['hook',.62,.045,.75,1],['hook',.64,.045,.75,-1]]}]
};
function fishForm(sp){
  if(sp._fm)return sp._fm;let e=FFORM[sp.id];
  if(!e){const s=sp.shape||'basic';e=[{tuna:'tuna',puffer:'puff',flat:'flat',ribbon:'eel',sword:'bill',sunfish:'sun'}[s]||(sp.whisk?'carp':(sp.asp||2.6)<2.5?'bream':(sp.asp||2.6)>4.5?'smelt':'trout')];}
  return sp._fm=Object.assign({x:[]},FARCH[e[0]],e[1]||{},{arch:e[0]});}
/* 가오리 날개 너비 (0 머리 → 1 꼬리) */
function rayWing(k,u){const s=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  if(k==='diamond')return Math.max(.05,(u<.42?u/.42:Math.pow(Math.max(0,(.97-u)/.55),1.05)));
  if(k==='manta')return Math.max(.05,.24*s(0,.06,u)*(1-s(.7,1,u))+.76*Math.pow(s(.1,.5,u)*(1-s(.5,.82,u)),.85));
  if(k==='petal')return Math.max(.05,Math.pow(Math.max(0,Math.sin(Math.min(1,u*1.04)*Math.PI)),.55)*(1+.16*Math.sin(u*Math.PI*5)));
  if(k==='flake')return Math.max(.05,Math.pow(Math.max(0,Math.sin(Math.min(1,u*1.03)*Math.PI)),.65)*(.86+.2*Math.abs(Math.cos(u*Math.PI*4))));
  return Math.max(.05,Math.pow(Math.max(0,Math.sin(Math.pow(Math.min(1,u*1.02),.85)*Math.PI)),.6));}

/* ---------- 특징 (3D) : 수염 · 부리 · 뿔 · 갑옷 · 초롱불 … ---------- */
function fishExtras(sp,S,k){
  const {inner,skin,body}=k,X=S.fm.x||[],col=c=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(c),roughness:.4,clearcoat:.3}),has=n=>X.includes(n);
  const finM=col(sp.col.fin),bM=col(sp.col.b),wM=()=>col('#f6f2e4'),dM=()=>col('#1c1a1c');
  const glow=(c,o=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c),transparent:o<1,opacity:o});
  const y0=k.y0,z0=k.z0,add=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);o.position.copy(p);if(r)o.rotation.set(...r);inner.add(o);return o;};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),tube=(pts,r,m)=>inner.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,r,6),m));
  const at=(u,th,len,rad,m,seg=5,tilt=0)=>{const p=cuSurf(S,u,th),n=cuSurfN(S,u,th);n.z-=tilt;n.normalize();const o=add(new THREE.ConeGeometry(rad,len,seg),m,p.clone().addScaledVector(n,len*.42));o.quaternion.setFromUnitVectors(V(0,1,0),n);return o;};
  const H=S.H0,W=S.W0;
  if(has('feelers')||has('emberwhisk')){for(const s of[-1,1]){const p=cuSurf(S,.035,s*Math.PI*.5);tube([p,V(p.x+s*.45,p.y+.12,p.z+.3),V(p.x+s*.95,p.y+.02,p.z-.15),V(p.x+s*1.15,p.y-.3,p.z-.95)],.028,skin);
      tube([V(s*W*.3,y0-H*.3,z0-.1),V(s*W*.6,y0-H*.75,z0+.05),V(s*W*.75,y0-H*1.15,z0-.25)],.018,skin);if(has('emberwhisk'))add(new THREE.SphereGeometry(.075,10,8),glow(0xffa030),V(p.x+s*1.15,p.y-.3,p.z-.95));}}
  if(has('beard')||has('beard2'))for(const s of[-1,1])for(const q of[0,1]){const b2=has('beard2')?.35:0;tube([V(s*(.07+q*.05),y0-.07-q*.03-b2*.3,z0-.04-q*.06-b2),V(s*(.16+q*.05),y0-.2-b2*.3,z0-.02-q*.08-b2),V(s*.22,y0-.4+q*.08-b2*.3,z0-.14-q*.12-b2)],.016,skin);}
  if(has('chin'))tube([V(0,y0-H*.3,z0-.22),V(0,y0-H*.62,z0-.18),V(0,y0-H*.85,z0-.3)],.022,skin);
  if(has('bill')||has('bill2')){const l=has('bill2')?1.9:1.25,b=add(new THREE.ConeGeometry(has('bill2')?.085:.065,l,10),body,V(0,y0+.02,z0+l*.42),[Math.PI/2,0,0]);if(has('bill2'))b.scale.set(1.7,1,.5);}
  if(has('snoutS')){const b=add(new THREE.ConeGeometry(.05,.34,8),col('#e8c040'),V(0,y0-.03,z0+.12),[Math.PI/2,0,0]);}
  if(has('snout')){const b=add(new THREE.CylinderGeometry(.075,.15,.5,12),bM,V(0,y0,z0+.12),[Math.PI/2,0,0]);add(new THREE.SphereGeometry(.078,10,8),dM(),V(0,y0,z0+.37));}
  if(has('snub'))add(new THREE.SphereGeometry(.13,12,9),bM,V(0,y0+.07,z0-.02)).scale.set(.9,.8,1.5);
  if(has('bill3')){const b=add(new THREE.ConeGeometry(.13,.42,8),col('#f0a030'),V(0,y0-.02,z0+.12),[Math.PI/2,0,0]);b.scale.set(1.2,1,.7);add(new THREE.SphereGeometry(W*.86,16,12),wM(),V(0,cuYc(S,.3)-H*.34,z0-S.L*.3)).scale.set(.88,.7,1.5);}
  if(has('kype')){const c=new THREE.CatmullRomCurve3([V(0,y0-.05,z0-.12),V(0,y0-.15,z0+.08),V(0,y0-.02,z0+.17)]);inner.add(new THREE.Mesh(new THREE.TubeGeometry(c,10,.045,8),skin));const c2=new THREE.CatmullRomCurve3([V(0,y0+.06,z0-.1),V(0,y0+.07,z0+.13),V(0,y0-.05,z0+.2)]);inner.add(new THREE.Mesh(new THREE.TubeGeometry(c2,10,.05,8),bM));}
  if(has('upjaw')){const c=new THREE.CatmullRomCurve3([V(0,y0-.16,z0-.3),V(0,y0-.09,z0+.02),V(0,y0+.12,z0+.1)]);inner.add(new THREE.Mesh(new THREE.TubeGeometry(c,10,.06,8),skin));}
  if(has('parrot')||has('beakjaw')){const m=has('parrot')?col('#f4efd8'):dM();for(const s of[1,-1]){const b=add(new THREE.SphereGeometry(.15,14,10,0,Math.PI*2,0,Math.PI/2),m,V(0,y0+s*.012,z0-.06));b.rotation.set(Math.PI/2+(s>0?-.35:.35),0,0);b.scale.set(.8,1.1,.7);}}
  if(has('fang')||has('teeth')){for(let i=0;i<5;i++)for(const s of[-1,1]){const u=.012+i*(has('teeth')?.022:.008),p=cuSurf(S,u,s*Math.PI*.6);add(new THREE.ConeGeometry(.016,.09,4),wM(),V(p.x,p.y-.02,p.z),[Math.PI,0,0]);}}
  if(has('tusks')){for(const s of[-1,1])for(const q of[0,1]){add(new THREE.ConeGeometry(.035,.2,6),wM(),V(s*(.09+q*.09),y0-.02,z0+.03-q*.07),[Math.PI-.2,0,0]);add(new THREE.ConeGeometry(.03,.15,6),wM(),V(s*(.05+q*.09),y0-.14,z0+.02-q*.07),[.2,0,0]);}}
  if(has('maw')){// 귀까지 찢어진 커다란 입
    const pts=[];for(let i=0;i<=18;i++){const a=(i/18-.5)*1.05*Math.PI,p=cuSurf(S,.03+Math.pow(Math.abs(i/9-1),2)*.12,Math.sign(a||1)*(Math.PI*.5));pts.push(V(p.x*Math.sin(Math.abs(a))||0,y0+.03,p.z+.02));}
    tube(pts,.075,dM());for(let i=1;i<18;i++){const p=pts[i];add(new THREE.ConeGeometry(.026,.16,5),wM(),V(p.x,p.y+.08,p.z+.03),[.35,0,0]);}
    for(let i=0;i<22;i++){const s=i%2?1:-1,u=.08+Math.floor(i/2)*.05,p=cuSurf(S,u,s*Math.PI*.53);add(new THREE.ConeGeometry(.045,.17,4),finM,p,[0,0,-s*1.5]);}}
  if(has('lure')){const p=cuSurf(S,.12,0);tube([p,V(0,p.y+.65,p.z+.12),V(0,p.y+.82,p.z+.6),V(0,p.y+.58,p.z+.9)],.02,skin);add(new THREE.SphereGeometry(.11,12,10),glow(0xfff0a0),V(0,p.y+.55,p.z+.9));add(new THREE.SphereGeometry(.2,12,10),glow(0xffe890,.28),V(0,p.y+.55,p.z+.9));}
  if(has('horns'))for(const [u,th] of[[.12,.13],[.17,.1],[.2,.28],[.06,.2]])for(const s of[-1,1])at(u,s*Math.PI*th,.26,.04,finM,5,-.2);
  if(has('spine')){const p=cuSurf(S,.36,0);const o=add(new THREE.ConeGeometry(.045,.85,6),finM,V(0,p.y+.34,p.z-.12),[-.32,0,0]);}
  if(has('armor'))for(let i=0;i<13;i++){const u=.26+i*.052;at(u,0,.2,.085,skin,4,.6);if(i%2===0)for(const s of[-1,1])at(u,s*Math.PI*.42,.13,.06,skin,4,.7);}
  if(has('scutes'))for(let i=0;i<9;i++)for(const s of[-1,1])at(.66+i*.036,s*Math.PI*.5,.07,.045,finM,4,1);
  if(has('shards')){const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(sp.loc==='ice'?'#dff6ff':'#3a3048'),roughness:.05,clearcoat:1,emissive:new THREE.Color(sp.loc==='ice'?'#2a5a70':'#50180a'),transparent:sp.loc==='ice',opacity:.85});
    for(let i=0;i<9;i++){const u=.1+i*(S.L>6?.065:.045);for(const s of[-1,1]){const o=at(u,s*Math.PI*(.16+.1*(i%2)),.2+.1*(i%3),.06,m,4,.6);}}}
  if(has('husk')){const m=col('#6a4422');for(let i=0;i<150;i++){const u=.08+rnd01(i)*.84,th=rnd01(i+70)*Math.PI*2;if(Math.abs(th-Math.PI)<.7&&u<.7)continue;at(u,th,.24+rnd01(i+9)*.2,.018,m,3,.8);}for(const [x,y] of[[-.2,.32],[.2,.32]]){const p=cuSurf(S,.09,Math.sign(x)*.35);add(new THREE.SphereGeometry(.07,8,6),dM(),p);}}
  if(has('fluff')){const st=col('#e8f0c0'),pf=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.88});for(let i=0;i<64;i++){const b=Math.acos(1-2*(i+.5)/64),a=i*2.4,u=.1+.8*b/Math.PI,p=cuSurf(S,u,a),n=cuSurfN(S,u,a);if(u<.18)continue;const l=.42,o=add(new THREE.CylinderGeometry(.007,.007,l,3),st,p.clone().addScaledVector(n,l/2));o.quaternion.setFromUnitVectors(V(0,1,0),n);add(new THREE.IcosahedronGeometry(.075,0),pf,p.clone().addScaledVector(n,l));}}
  if(has('vents'))for(let i=0;i<26;i++){const u=.14+rnd01(i)*.7,th=(rnd01(i+30)-.5)*Math.PI*1.3,p=cuSurf(S,u,th),n=cuSurfN(S,u,th),o=add(new THREE.CylinderGeometry(.05,.095,.17,8),finM,p.clone().addScaledVector(n,.06));o.quaternion.setFromUnitVectors(V(0,1,0),n);const c=add(new THREE.CircleGeometry(.036,8),glow(0xffa030),p.clone().addScaledVector(n,.15));c.lookAt(c.position.clone().add(n));}
  if(has('crown')){const g=col('#ffd040');const p=cuSurf(S,.2,0);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(new THREE.SphereGeometry(.13,10,8),bM,V(Math.cos(a)*.2,p.y+.02,p.z+Math.sin(a)*.2));const c=add(new THREE.ConeGeometry(.07,.26,5),g,V(Math.cos(a)*.2,p.y+.26,p.z+Math.sin(a)*.2));}add(new THREE.TorusGeometry(.2,.045,8,20),g,V(0,p.y+.15,p.z),[Math.PI/2,0,0]);}
  if(has('plume')){for(let i=0;i<5;i++){const p=cuSurf(S,.025+i*.012,0);tube([p,V((i-2)*.05,p.y+.6+i*.05,p.z+.05-i*.1),V((i-2)*.12,p.y+.95-i*.03,p.z-.45-i*.2)],.018,finM);add(new THREE.SphereGeometry(.05,8,6),finM,V((i-2)*.12,p.y+.95-i*.03,p.z-.45-i*.2));}}
  if(has('oars'))for(const s of[-1,1]){const p=cuSurf(S,.09,s*Math.PI*.85);tube([p,V(s*.15,p.y-.7,p.z-.25),V(s*.22,p.y-1.25,p.z-.75)],.013,finM);add(new THREE.SphereGeometry(.09,8,6),finM,V(s*.22,p.y-1.25,p.z-.75)).scale.set(.4,1.6,1);}
  if(has('legs'))for(const s of[-1,1])for(let q=0;q<3;q++){const p=cuSurf(S,.23+q*.02,s*Math.PI*.82);tube([p,V(p.x+s*.18,p.y-.25,p.z+.15-q*.12),V(p.x+s*.2,p.y-.5,p.z+.28-q*.2)],.022,skin);}
  if(has('lamps')){for(let i=0;i<11;i++)for(const s of[-1,1]){const p=cuSurf(S,.16+i*.07,s*Math.PI*(.72+(i%2)*.07)),n=cuSurfN(S,.16+i*.07,s*Math.PI*.74);add(new THREE.SphereGeometry(.036,8,6),glow(0x9af0ff),p.addScaledVector(n,.01));}}
  if(has('taillamp')){add(new THREE.SphereGeometry(.17,12,10),glow(0xe8ff7a),V(0,cuYc(S,.94),-S.L*.45));add(new THREE.SphereGeometry(.32,12,10),glow(0xd8ff6a,.25),V(0,cuYc(S,.94),-S.L*.45));}
  if(has('gills')){const m=dM();for(const s of[-1,1])for(let i=0;i<5;i++){const pts=[];for(let j=0;j<=5;j++){const th=s*Math.PI*(.38+j*.05);pts.push(cuSurf(S,.21+i*.017,th).multiplyScalar(1).addScaledVector(cuSurfN(S,.21+i*.017,th),.006));}tube(pts,.011,m);}}
  if(has('widemouth')){const pts=[];for(let i=0;i<=16;i++){const p=cuSurf(S,.012+.018*Math.pow(i/8-1,2),(i<8?-1:1)*Math.PI*.5);pts.push(V((i/8-1)*Math.abs(p.x)*1.02,y0-.03,p.z+.03));}tube(pts,.045,dM());}
  if(has('ridges')){for(const th of[.14,.27])for(const s of[-1,1]){const pts=[];for(let i=0;i<=8;i++)pts.push(cuSurf(S,.2+i*.085,s*Math.PI*th));tube(pts,.022,skin);}}
  if(has('cephalic'))for(const s of[-1,1]){const c=add(new THREE.ConeGeometry(.13,.62,8),bM,V(s*.42,y0-.06,z0+.18),[Math.PI/2+.25,0,s*.12]);c.scale.x=.45;}
  if(has('tailspikes'))for(let i=0;i<6;i++)add(new THREE.ConeGeometry(.05,.22,5),glow(0xff7a2a),V(0,.12,-S.L/2-.2-i*.3),[-.5,0,0]);
  if(S.ray&&S.ray!=='manta')for(let i=0;i<8;i++)at(.35+i*.07,0,.08,.03,finM,4,.8);
  if(has('scalpel'))for(const s of[-1,1])add(new THREE.ConeGeometry(.07,.32,6),col('#f2d040'),cuSurf(S,.93,s*Math.PI*.5),[Math.PI/2,0,s*.2]);
  const spot=(u,th,r,c,ring)=>{for(const s of[-1,1]){const p=cuSurf(S,u,s*Math.PI*th),n=cuSurfN(S,u,s*Math.PI*th);if(ring){const o=add(new THREE.CircleGeometry(r*1.4,20),new THREE.MeshBasicMaterial({color:new THREE.Color(ring)}),p.clone().addScaledVector(n,.014));o.lookAt(o.position.clone().add(n));}const o=add(new THREE.CircleGeometry(r,20),new THREE.MeshBasicMaterial({color:new THREE.Color(c)}),p.clone().addScaledVector(n,.02));o.lookAt(o.position.clone().add(n));}};
  if(has('eyespot'))spot(.78,.32,.15,'#1a1a22','#ffffff');if(has('earspot'))spot(.27,.4,.1,'#2a6a5a','#e8d060');if(has('lipstripe'))spot(.08,.5,.08,'#f0c030');
  if(has('cheek'))for(const s of[-1,1])at(.26,s*Math.PI*.62,.22,.04,finM,5,1.2);
}
const finletsOf=S=>(S.fm.x||[]).includes('finlets');

/* ---------- 도감 그림 (2D): 같은 생김새 표로 그려요 ---------- */
{const _df=drawFish;drawFish=function(c,sp,x,y,L,dir=1,t=0,o={}){
  if(typeof cuShape!=='function')return _df(c,sp,x,y,L,dir,t,o);
  const S=cuShape(sp),fm=S.fm,X=fm.x||[],has=n=>X.includes(n),sil=o.sil,col=sil?{b:sil,belly:sil,fin:sil}:sp.col,wag=Math.sin(t*(o.fast?16:7)+(sp.id.length*1.7)%6);
  const tail=S.tail==='whip'?S.L*.75*(fm.tk||1):Math.max(...TAILS[S.tail].map(p=>p[1]))*S.tk,nose=has('bill2')?1.9:has('bill')?1.25:sp.beak?.7:has('snout')?.4:0,tot=S.L+tail+nose;
  const ext=S.ray?S.W0*1.75:2.1*S.H0+(S.hump?S.H0*S.hump[2]:0)+[1,-1].reduce((a,d)=>a+Math.max(0,...S.fins2.filter(f=>f[4]===d).map(f=>f[3]*Math.max(...DORSALS[f[0]].map(p=>p[1]))*.85)),0);
  const k=Math.min(L*1.05/tot,L*.7/Math.max(ext,Math.max(...(S.ray?[0]:TAILS[S.tail].map(p=>Math.abs(p[0])*2*S.tk))))),ox=(tail-nose)/2;c.save();c.translate(x,y);c.scale(dir*k,k);c.translate(ox,0);
  const bend=u=>-Math.pow(clamp(u,0,1.25),1.6)*wag*(S.L>6?.5:.13)*Math.cos(S.L>6?u*5:0),X0=u=>S.L/2-u*S.L;
  const N=40,line=Math.max(.8/k,.02);
  const poly=(pts,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill();}};
  if(sp.pat==='glow'&&!sil){c.shadowColor=sp.col.fin;c.shadowBlur=L*.12;}
  const smooth=(pts,fill)=>{c.beginPath();for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if(i===0)c.moveTo(p[0],p[1]);else if(i===pts.length-1)c.lineTo(p[0],p[1]);else c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}c.closePath();c.fillStyle=fill;c.fill();};
  if(S.ray){// 가오리: 위에서 내려다본 모습
    c.scale(1,.86);const W=S.W0,pts=[];for(let i=0;i<=N;i++){const u=i/N;pts.push([X0(u),-W*rayWing(S.ray,u)*(1+.05*wag)]);}for(let i=N;i>=0;i--){const u=i/N;pts.push([X0(u),W*rayWing(S.ray,u)*(1-.05*wag)]);}
    c.strokeStyle=col.b;c.lineWidth=.1;c.lineCap='round';c.beginPath();c.moveTo(-S.L/2+.1,0);c.quadraticCurveTo(-S.L/2-tail*.5,wag*.25,-S.L/2-tail,wag*.1);c.stroke();
    if(S.ray==='manta')for(const s of[-1,1])poly([[S.L/2-.1,s*.5],[S.L/2+.5,s*.36],[S.L/2-.05,s*.24]],col.b);
    const g=c.createRadialGradient(.2,0,.1,0,0,W);g.addColorStop(0,col.b);g.addColorStop(.72,col.b);g.addColorStop(1,sil?col.b:S.ray==='manta'?col.b:col.fin);poly(pts,g);c.shadowBlur=0;
    if(!sil){c.save();poly(pts);c.clip();c.fillStyle=sp.pat==='bluespots'?'rgba(110,190,240,.9)':sp.pat==='glow'?'rgba(255,170,90,.75)':'rgba(40,25,10,.22)';
      if(S.ray==='diamond'){c.strokeStyle=col.fin;c.lineWidth=.06;for(let i=0;i<5;i++){c.beginPath();c.moveTo(.9-i*.4,0);c.lineTo(.6-i*.4,.4);c.lineTo(.75-i*.4,.75);c.lineTo(.35-i*.4,1.3);c.moveTo(.9-i*.4,0);c.lineTo(.6-i*.4,-.4);c.lineTo(.75-i*.4,-.75);c.lineTo(.35-i*.4,-1.3);c.stroke();}}
      else if(S.ray==='manta'){c.fillStyle='rgba(255,255,255,.75)';for(const s of[-1,1])poly([[.75,s*.25],[.55,s*1],[.25,s*.8],[.4,s*.2]],'rgba(255,255,255,.7)');}
      else for(let i=0;i<18;i++){c.beginPath();c.arc((hash(i)-.45)*S.L*.8,(hash(i+20)-.5)*W*1.5,.05+hash(i+4)*.05,0,7);c.fill();}
      c.restore();for(const s of[-1,1]){c.fillStyle='#fff';c.beginPath();c.arc(X0(.2),s*.26,.1,0,7);c.fill();c.fillStyle='#15151a';c.beginPath();c.arc(X0(.19),s*.27,.06,0,7);c.fill();}}
    c.restore();return;}
  const top=u=>-(cuYc(S,u)+cuSurf2(S,u,1)),bot=u=>-(cuYc(S,u)-cuSurf2(S,u,-1));
  const finP=(nm,uc,us,h,sd)=>DORSALS[nm].map(([a,b])=>{const u=clamp(uc+a*us,.01,1.05),yy=(sd>0?top(u):bot(u))+bend(u);return[X0(u)-b*h*.18,yy-sd*b*h*.95+(b<=0?sd*.05:0)];});
  // 꼬리
  const tp=TAILS[S.tail].map(([a,b])=>[-S.L/2-b*S.tk+.06,-cuYc(S,1)-a*S.tk+bend(1+b*.22)]);poly(tp,col.fin);
  if(!sil){c.save();poly(tp);c.clip();c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=line;for(let i=-5;i<=5;i++){c.beginPath();c.moveTo(-S.L/2+.1,bend(1)-cuYc(S,1));c.lineTo(-S.L/2-tail*1.1,bend(1.2)+i*.24*S.tk*1.2);c.stroke();}c.restore();}
  for(const [nm,uc,us,h,sd] of S.fins2){const p=finP(nm,uc,us,h,sd);poly(p,col.fin);if(!sil){c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=line;for(let i=1;i<6;i++){const u=uc-us+us*2*i/6,yy=(sd>0?top(u):bot(u))+bend(u);c.save();poly(p);c.clip();c.beginPath();c.moveTo(X0(u),yy);c.lineTo(X0(u)-h*.35,yy-sd*h*1.8);c.stroke();c.restore();}}}
  if(finletsOf(S))for(let i=0;i<5;i++)for(const s of[1,-1]){const u=.7+i*.05,yy=(s>0?top(u):bot(u))+bend(u);poly([[X0(u)+.05,yy],[X0(u)-.12,yy-s*.15],[X0(u)-.1,yy]],col.fin);}
  if(S.pel>0&&!sil){const u=.44,yy=bot(u)+bend(u)-.04,q=S.pel*S.sf*.55;poly([[X0(u)+.12,yy],[X0(u)-.05,yy+q],[X0(u)-.28,yy+q*.7],[X0(u)-.16,yy]],col.fin);}
  // 몸통
  const B=[];for(let i=0;i<=N;i++){const u=i/N;B.push([X0(u),top(u)+bend(u)]);}for(let i=N;i>=0;i--){const u=i/N;B.push([X0(u),bot(u)+bend(u)]);}
  const g=c.createLinearGradient(0,-S.H0,0,S.H0);g.addColorStop(0,sil||shade(sp.col.b,.86));g.addColorStop(.45,col.b);g.addColorStop(.78,col.belly);g.addColorStop(1,col.belly);poly(B,g);c.shadowBlur=0;
  if(!sil){c.save();poly(B);c.clip();const H=S.H0,P=sp.pat;
    if(P==='spots'){c.fillStyle='rgba(40,25,10,.32)';for(let i=0;i<24;i++){c.beginPath();c.arc(X0(.2+hash(i)*.75),(hash(i+20)-.68)*H*1.5,H*(.05+hash(i+3)*.06),0,7);c.fill();}}
    if(P==='bluespots'){c.fillStyle='rgba(130,215,255,.92)';for(let i=0;i<30;i++){c.beginPath();c.arc(X0(.14+hash(i)*.78),(hash(i+30)-.75)*H*1.4,H*.045,0,7);c.fill();}}
    if(P==='wavy'){c.strokeStyle='rgba(12,34,46,.6)';c.lineWidth=H*.1;for(let j=0;j<5;j++){c.beginPath();for(let i=0;i<=30;i++){const u=.18+i/30*.8,yy=-H*.85+j*H*.2+Math.sin(u*38+j*1.7)*H*.09;i?c.lineTo(X0(u),yy):c.moveTo(X0(u),yy);}c.stroke();}}
    if(P==='line'){c.strokeStyle=col.fin;c.globalAlpha=.85;c.lineWidth=H*.2;c.beginPath();for(let i=0;i<=12;i++){const u=i/12;i?c.lineTo(X0(u),bend(u)-H*.08):c.moveTo(X0(0),-H*.08);}c.stroke();c.globalAlpha=1;}
    if(P==='stripes'){c.fillStyle='rgba(0,0,0,.24)';for(let i=0;i<5;i++)c.fillRect(X0(.24+i*.15)-S.L*.03,-H*1.6,S.L*.055,H*3);}
    if(P==='bars'){c.fillStyle=col.fin;c.globalAlpha=.8;for(let i=0;i<6;i++)c.fillRect(X0(.2+i*.13)-S.L*.022,-H*1.6,S.L*.045,H*3.2);c.globalAlpha=1;}
    if(P==='leopard')for(let i=0;i<24;i++){const xx=X0(.16+hash(i)*.78),yy=(hash(i+5)-.62)*H*1.6;c.fillStyle='rgba(60,38,12,.6)';c.beginPath();c.arc(xx,yy,H*.13,0,7);c.fill();c.fillStyle=col.b;c.beginPath();c.arc(xx,yy,H*.055,0,7);c.fill();}
    if(P==='glow'){c.fillStyle='rgba(255,255,220,.4)';for(let i=0;i<26;i++){c.beginPath();c.arc(X0(.1+hash(i)*.85),(hash(i+40)-.55)*H*1.5,H*.05,0,7);c.fill();}}
    c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(X0(.42),-H*.42,S.L*.24,H*.1,0,0,7);c.fill();
    if(S.scales>.2){c.strokeStyle='rgba(0,0,0,.09)';c.lineWidth=line;const q=.24;for(let i=0;i<S.L*.75/q;i++)for(let j=-6;j<=6;j++){c.beginPath();c.arc(X0(.26)-i*q,j*q+(i%2?q/2:0),q*.52,Math.PI*.55,Math.PI*1.45);c.stroke();}}
    c.restore();
    if(!S.flat&&S.fr2>.04){c.strokeStyle='rgba(0,0,0,.24)';c.lineWidth=line*1.6;const u=Math.min(.24,S.front*.8+.04);c.beginPath();c.moveTo(X0(u),top(u)*.62);c.quadraticCurveTo(X0(u+.045),0,X0(u),bot(u)*.62);c.stroke();}
    // 가슴지느러미
    if(S.pec>0){const u=S.L>6?.1:.25,q=S.pec*S.sf*.62,yy=S.H0*.28+bend(u);c.globalAlpha=.9;poly([[X0(u)+.08,yy-.05],[X0(u)-q*.55,yy-.02+wag*.04],[X0(u)-q*.98,yy+q*.38+wag*.07],[X0(u)-q*.7,yy+q*.62],[X0(u)-.05,yy+.14]],col.fin);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=line;c.stroke();c.globalAlpha=1;
      if(has('wings')){const w=1.35;for(let i=0;i<7;i++){const a=.15+i*.2;c.fillStyle=i%2?'#4aa0d8':'#7ad0f0';c.beginPath();c.moveTo(X0(u),yy);c.arc(X0(u),yy,w,Math.PI-a-.2,Math.PI-a);c.fill();}}
      if(has('mane')){c.strokeStyle=col.fin;c.lineWidth=.06;for(let i=0;i<9;i++){const a=.1+i*.2;c.beginPath();c.moveTo(X0(u),yy);c.lineTo(X0(u)-Math.cos(a)*1.25,yy+Math.sin(a)*1.25);c.stroke();}}}}
  /* 입 · 눈 · 특징 */
  const yn=-cuYc(S,0);c.lineCap='round';
  const stroke=(w,cc,f)=>{c.strokeStyle=sil||cc;c.lineWidth=w;c.beginPath();f();c.stroke();};
  if(has('bill')||has('bill2')){const l=has('bill2')?1.9:1.25;poly([[S.L/2-.35,yn-.16],[S.L/2+l,yn-.02],[S.L/2-.35,yn+.12]],col.b);}
  if(sp.beak)poly([[S.L/2-.2,yn+.02],[S.L/2+.7,yn+.12],[S.L/2-.2,yn+.14]],sil||'#e55b3c');
  if(has('snout'))poly([[S.L/2-.25,yn-.17],[S.L/2+.38,yn-.07],[S.L/2+.38,yn+.07],[S.L/2-.25,yn+.17]],col.b);
  if(has('snoutS'))poly([[S.L/2-.15,yn-.07],[S.L/2+.3,yn+.02],[S.L/2-.15,yn+.08]],sil||'#e8c040');
  if(has('bill3'))poly([[S.L/2-.1,yn-.12],[S.L/2+.32,yn+.02],[S.L/2-.1,yn+.12]],sil||'#f0a030');
  if(has('parrot')||has('beakjaw')){c.fillStyle=sil||(has('parrot')?'#f4efd8':'#1c1a1c');c.beginPath();c.ellipse(S.L/2-.05,yn,.14,.17,0,0,7);c.fill();}
  if(has('kype'))stroke(.09,sp.col.b,()=>{c.moveTo(S.L/2-.15,yn+.1);c.quadraticCurveTo(S.L/2+.12,yn+.18,S.L/2+.14,yn-.02);});
  if(has('upjaw'))stroke(.1,sp.col.b,()=>{c.moveTo(S.L/2-.3,yn+.16);c.quadraticCurveTo(S.L/2+.02,yn+.1,S.L/2+.08,yn-.12);});
  if(has('feelers')||has('emberwhisk'))for(const s of[0,1])stroke(.035,sp.col.b,()=>{c.moveTo(S.L/2-.12,yn);c.quadraticCurveTo(S.L/2+.45,yn-.35+s*.7,S.L/2+.7-s*.25,yn+.1+s*.65+wag*.05);});
  if(has('beard')||has('beard2')||has('chin'))for(const s of has('chin')?[0]:[0,1])stroke(.035,sp.col.fin,()=>{const d=has('beard2')?.5:has('chin')?.25:.06;c.moveTo(S.L/2-d-s*.1,bot(Math.max(.02,(d+s*.1)/S.L))*.8);c.quadraticCurveTo(S.L/2-d+.12-s*.1,yn+.35,S.L/2-d+.02-s*.14,yn+.52);});
  if(has('lure')){stroke(.04,sp.col.fin,()=>{c.moveTo(X0(.12),top(.12));c.quadraticCurveTo(X0(.1),-1.5,X0(-.1),-1.05);});c.fillStyle=sil||'#fff0a0';c.beginPath();c.arc(X0(-.1),-1.02,.13,0,7);c.fill();}
  if(has('maw')){stroke(.12,'#1c1a1c',()=>{c.moveTo(X0(.01),-.12);c.quadraticCurveTo(X0(.1),.2,X0(.22),-.02);});if(!sil)for(let i=0;i<6;i++)poly([[X0(.03+i*.03),.02],[X0(.045+i*.03),-.14],[X0(.06+i*.03),.03]],'#fff');}
  if(has('spine'))stroke(.09,sp.col.fin,()=>{c.moveTo(X0(.36),top(.36)+.05);c.lineTo(X0(.42),top(.36)-.75);});
  if(has('plume'))for(let i=0;i<4;i++)stroke(.04,sp.col.fin,()=>{c.moveTo(X0(.03+i*.012),top(.03+i*.012)+.05);c.quadraticCurveTo(X0(.03),top(.05)-.7,X0(.1+i*.03),top(.06)-.85+i*.1);});
  if(has('crown')&&!sil)poly([[X0(.34),top(.3)+.06],[X0(.36),top(.3)-.32],[X0(.3),top(.28)-.1],[X0(.26),top(.26)-.4],[X0(.22),top(.24)-.08],[X0(.16),top(.2)-.28],[X0(.16),top(.18)+.06]],'#ffd040');
  if(has('armor'))for(let i=0;i<11;i++){const u=.27+i*.055;poly([[X0(u)+.1,top(u)+.03+bend(u)],[X0(u)-.04,top(u)-.15+bend(u)],[X0(u)-.1,top(u)+.03+bend(u)]],sil||sp.col.belly);if(!sil)poly([[X0(u)+.07,.02+bend(u)],[X0(u)-.05,-.07+bend(u)],[X0(u)-.05,.1+bend(u)]],sp.col.belly);}
  if((has('quill')||has('husk')||has('vents'))){for(let i=0;i<34;i++){const a=i/34*Math.PI*2,u=.5-Math.cos(a)*.46;if(u>.93||u<.05)continue;const yy=(Math.sin(a)<0?top(u):bot(u)),d=Math.sin(a)<0?-1:1,l=has('husk')?.26:has('vents')?.12:.22;stroke(has('husk')?.035:has('vents')?.13:.06,sp.col.fin,()=>{c.moveTo(X0(u),yy*.97);c.lineTo(X0(u)-Math.cos(a)*-l*.7,yy+d*l);});}}
  if(has('fluff')&&!sil)for(let i=0;i<26;i++){const a=i/26*Math.PI*2,u=.5-Math.cos(a)*.46;if(u>.93||u<.08)continue;const yy=(Math.sin(a)<0?top(u):bot(u)),d=Math.sin(a)<0?-1:1,x2=X0(u)+Math.cos(a)*.3,y2=yy+d*.38;stroke(.02,'#cfe0a0',()=>{c.moveTo(X0(u),yy);c.lineTo(x2,y2);});c.fillStyle='#fff';c.beginPath();c.arc(x2,y2,.08,0,7);c.fill();}
  if(!sil){
    if(has('horns'))for(let i=0;i<3;i++)poly([[X0(.08+i*.05),top(.1+i*.05)+.05],[X0(.1+i*.05),top(.1+i*.05)-.2],[X0(.12+i*.05),top(.12+i*.05)+.05]],sp.col.fin);
    if(has('lamps')){c.fillStyle='#9af0ff';for(let i=0;i<10;i++){c.beginPath();c.arc(X0(.2+i*.07),bot(.2+i*.07)*.72+bend(.2+i*.07),.045,0,7);c.fill();}}
    if(has('taillamp')){c.fillStyle='rgba(225,255,120,.9)';c.beginPath();c.arc(X0(.94),bend(.94),.2,0,7);c.fill();}
    if(has('gills'))for(let i=0;i<5;i++)stroke(.022,'rgba(0,0,0,.45)',()=>{c.moveTo(X0(.21+i*.018),-.2);c.lineTo(X0(.215+i*.018),.2);});
    if(has('eyespot')){c.fillStyle='#fff';c.beginPath();c.arc(X0(.78),-S.H0*.3,.2,0,7);c.fill();c.fillStyle='#1a1a22';c.beginPath();c.arc(X0(.78),-S.H0*.3,.14,0,7);c.fill();}
    if(has('earspot')){c.fillStyle='#2a6a5a';c.beginPath();c.arc(X0(.28),-S.H0*.1,.1,0,7);c.fill();}
    if(has('tusks')||has('teeth')||has('fang'))for(let i=0;i<4;i++)poly([[S.L/2-.06-i*.1,yn+.04],[S.L/2-.09-i*.1,yn+.2],[S.L/2-.12-i*.1,yn+.05]],'#fffdf0');
    if(has('bill3')){c.fillStyle='#f8f8f8';c.beginPath();c.ellipse(X0(.36),S.H0*.42,S.L*.2,S.H0*.36,0,0,7);c.fill();}
    if(!has('maw')&&!has('parrot')&&!has('beakjaw')&&!has('snout'))stroke(line*2,'rgba(0,0,0,.45)',()=>{const lp=Math.min(.3,.08+S.lip*.06);c.moveTo(S.L/2-.02,yn+.03);c.quadraticCurveTo(S.L/2-lp*.6,yn+.1,S.L/2-lp,yn+.08+S.H0*.05);});
    const er=S.er*1.12,u=S.eu,ey=-(cuYc(S,u)+cuSurf2(S,u,1)*Math.cos(S.eth*Math.PI)*1.05);const eye=(ex,ey,r)=>{c.fillStyle='#f8f4e8';c.beginPath();c.arc(ex,ey,r,0,7);c.fill();c.fillStyle='#14141a';c.beginPath();c.arc(ex+r*.12,ey,r*.62,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ex+r*.3,ey-r*.28,r*.2,0,7);c.fill();};
    eye(X0(u),ey,er);if(S.flat)eye(X0(u+.07),ey+er*2.6,er);}
  c.restore();};}
