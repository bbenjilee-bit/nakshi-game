'use strict';
/* ================= 물고기 그리기 ================= */
function sinuous(L,R,t,amp,freq,speed,taperHead=true){
  const N=30,sp=[];
  for(let i=0;i<=N;i++){const u=i/N;const x=-L/2+u*L;const y=Math.sin(u*freq-t*speed)*amp*(1-u*.75);
    let r=R*(u<.82?(.18+.82*Math.pow(u/.82,.55)):(taperHead?1-(u-.82)/.18*.3:1));sp.push({x,y,r});}
  for(let i=0;i<=N;i++){const a=sp[Math.max(0,i-1)],b=sp[Math.min(N,i+1)];const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;sp[i].nx=-dy/l;sp[i].ny=dx/l;}
  return sp;
}
function fillSinuous(c,sp,k=1){c.beginPath();sp.forEach((p,i)=>{const x=p.x+p.nx*p.r*k,y=p.y+p.ny*p.r*k;i?c.lineTo(x,y):c.moveTo(x,y);});
  for(let i=sp.length-1;i>=0;i--){const p=sp[i];c.lineTo(p.x-p.nx*p.r*k,p.y-p.ny*p.r*k);}c.closePath();}

function drawFish(c,sp,x,y,L,dir=1,t=0,o={}){
  c.save();c.translate(x,y);c.scale(dir,1);
  const sil=o.sil;const col=sil?{b:sil,belly:sil,fin:sil}:sp.col;
  const shape=sp.shape||'basic';
  const ph=(sp.id.length*1.7)%6;
  const wag=Math.sin(t*(o.fast?16:7)+ph);
  if(sp.pat==='glow'&&!sil){c.shadowColor='#ffd34d';c.shadowBlur=L*.18;}
  if(shape==='puffer'){
    const R=L*.36;
    c.fillStyle=col.fin;c.beginPath();c.moveTo(-R*.85,0);c.lineTo(-R*1.35,-R*.4+wag*R*.15);c.lineTo(-R*1.35,R*.4+wag*R*.15);c.fill();
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2;c.beginPath();c.moveTo(Math.cos(a-.09)*R*.95,Math.sin(a-.09)*R*.95);c.lineTo(Math.cos(a)*R*1.18,Math.sin(a)*R*1.18);c.lineTo(Math.cos(a+.09)*R*.95,Math.sin(a+.09)*R*.95);c.fill();}
    const g=c.createLinearGradient(0,-R,0,R);g.addColorStop(0,col.b);g.addColorStop(.6,col.b);g.addColorStop(1,col.belly);
    c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.shadowBlur=0;
    if(!sil){c.fillStyle='rgba(60,40,10,.35)';for(let i=0;i<9;i++){c.beginPath();c.arc((hash(i)-.5)*R*1.3,(hash(i+9)-.7)*R*1.1,R*.08,0,7);c.fill();}
      c.fillStyle='#fff';c.beginPath();c.arc(R*.45,-R*.2,R*.2,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(R*.5,-R*.2,R*.1,0,7);c.fill();
      c.fillStyle='#e8d8a0';c.beginPath();c.ellipse(R*.98,R*.12,R*.12,R*.08,0,0,7);c.fill();}
    c.restore();return;
  }
  if(shape==='sunfish'){
    const R=L*.42;
    c.fillStyle=col.fin;
    c.beginPath();c.moveTo(-R*.1,-R*.75);c.quadraticCurveTo(-R*.2+wag*R*.1,-R*1.75,-R*.45,-R*1.7);c.lineTo(-R*.5,-R*.6);c.fill();
    c.beginPath();c.moveTo(-R*.1,R*.75);c.quadraticCurveTo(-R*.2-wag*R*.1,R*1.75,-R*.45,R*1.7);c.lineTo(-R*.5,R*.6);c.fill();
    c.beginPath();c.moveTo(-R*.75,-R*.6);c.quadraticCurveTo(-R*1.05,0,-R*.75,R*.6);c.fill();
    const g=c.createRadialGradient(R*.2,-R*.3,R*.1,0,0,R*1.1);g.addColorStop(0,col.belly);g.addColorStop(1,col.b);
    c.fillStyle=g;c.beginPath();c.ellipse(0,0,R*.85,R*.78,0,0,7);c.fill();c.shadowBlur=0;
    if(!sil){c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<10;i++){c.beginPath();c.arc((hash(i)-.5)*R*1.2,(hash(i+4)-.5)*R*1.1,R*.06,0,7);c.fill();}
      c.fillStyle='#fff';c.beginPath();c.arc(R*.5,-R*.15,R*.1,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(R*.52,-R*.15,R*.055,0,7);c.fill();
      c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.beginPath();c.arc(R*.7,R*.12,R*.05,0,Math.PI);c.stroke();}
    c.restore();return;
  }
  if(shape==='ribbon'){
    const s=sinuous(L,L*.045,t,L*.035,9,4,false);
    c.fillStyle=col.fin;c.beginPath();s.forEach((p,i)=>{const r=p.r*2.1;const xx=p.x+p.nx*r,yy=p.y+p.ny*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy);});for(let i=s.length-1;i>=0;i--)c.lineTo(s[i].x,s[i].y);c.fill();
    const g=c.createLinearGradient(0,-L*.05,0,L*.05);g.addColorStop(0,col.b);g.addColorStop(1,col.belly);c.fillStyle=g;fillSinuous(c,s);c.fill();c.shadowBlur=0;
    const hd=s[s.length-1];
    c.fillStyle=col.fin;for(let i=0;i<4;i++){c.beginPath();c.moveTo(hd.x-L*.02,hd.y-L*.03);c.quadraticCurveTo(hd.x-L*.04-i*L*.02,hd.y-L*.14-i*L*.02,hd.x-L*.1-i*L*.03,hd.y-L*.12+wag*L*.02);c.lineTo(hd.x-L*.03,hd.y-L*.03);c.fill();}
    if(!sil){c.fillStyle='#111';c.beginPath();c.arc(hd.x-L*.012,hd.y-L*.008,L*.008,0,7);c.fill();}
    c.restore();return;
  }
  const h=L/(sp.asp||2.6)*(shape==='flat'?1.15:1);
  const tx=-L*.42;
  c.fillStyle=col.fin;
  c.beginPath();
  if(shape==='tuna'||shape==='sword'){
    c.moveTo(tx+L*.03,0);c.quadraticCurveTo(tx-L*.06,-h*.15,tx-L*.15,-h*.85+wag*h*.15);c.quadraticCurveTo(tx-L*.07,0,tx-L*.15,h*.85+wag*h*.15);c.quadraticCurveTo(tx-L*.06,h*.15,tx+L*.03,0);
  }else{
    c.moveTo(tx+L*.05,0);c.lineTo(tx-L*.15,-h*.55+wag*h*.18);c.quadraticCurveTo(tx-L*.09,wag*h*.1,tx-L*.15,h*.55+wag*h*.18);c.closePath();
  }
  c.fill();
  if(shape==='flat'){
    c.beginPath();c.ellipse(0,0,L*.42,h*.62,0,0,7);c.fill();
  }else if(shape==='tuna'||shape==='sword'){
    c.beginPath();c.moveTo(-L*.02,-h*.42);c.lineTo(L*(shape==='sword'?.05:-.05),-h*(shape==='sword'?1.15:.85));c.lineTo(L*.1,-h*.42);c.fill();
    for(let i=0;i<4;i++){c.beginPath();const fx=-L*.2-i*L*.045;c.moveTo(fx,-h*.25+i*h*.04);c.lineTo(fx-L*.02,-h*.38+i*h*.05);c.lineTo(fx-L*.035,-h*.22+i*h*.04);c.fill();}
  }else{
    c.beginPath();c.moveTo(-L*.24,-h*.4);
    if(sp.pat==='leopard'||sp.id==='rockfish'||sp.id==='porgy'){for(let i=0;i<6;i++){c.lineTo(-L*.2+i*L*.065,-h*.9);c.lineTo(-L*.17+i*L*.065,-h*.45);}c.lineTo(L*.16,-h*.4);}
    else c.quadraticCurveTo(-L*.04,-h*1.0,L*.14,-h*.42);
    c.fill();
    c.beginPath();c.moveTo(-L*.18,h*.38);c.lineTo(-L*.26,h*.7);c.lineTo(-L*.05,h*.42);c.fill();
  }
  const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,col.b);g.addColorStop(.5,col.b);g.addColorStop(1,col.belly);
  c.fillStyle=g;
  c.beginPath();
  if(shape==='flat'){c.ellipse(0,0,L*.38,h*.5,0,0,7);}
  else{c.moveTo(L*.5,0);c.bezierCurveTo(L*.45,-h*.58,-L*.15,-h*.62,-L*.42,-h*.1);c.lineTo(-L*.42,h*.1);c.bezierCurveTo(-L*.15,h*.62,L*.45,h*.52,L*.5,0);c.closePath();}
  c.fill();c.shadowBlur=0;
  if(!sil){
    c.save();c.clip();
    const pat=sp.pat;
    if(pat==='spots'){c.fillStyle='rgba(30,20,10,.28)';for(let i=0;i<14;i++){c.beginPath();c.arc(-L*.38+hash(i)*L*.75,(hash(i+20)-.6)*h*.8,h*.06+hash(i+3)*h*.05,0,7);c.fill();}}
    if(pat==='bluespots'){c.fillStyle='rgba(120,210,255,.9)';for(let i=0;i<16;i++){c.beginPath();c.arc(-L*.35+hash(i)*L*.7,(hash(i+30)-.75)*h*.6,h*.035,0,7);c.fill();}}
    if(pat==='wavy'){c.strokeStyle='rgba(10,30,40,.6)';c.lineWidth=h*.06;for(let j=0;j<4;j++){c.beginPath();for(let xx=-L*.42;xx<L*.4;xx+=4){const yy=-h*.42+j*h*.1+Math.sin(xx*.12+j)*h*.06;xx===-L*.42?c.moveTo(xx,yy):c.lineTo(xx,yy);}c.stroke();}}
    if(pat==='line'){c.fillStyle=col.fin;c.globalAlpha=.8;c.fillRect(-L*.45,-h*.05,L*.92,h*.09);c.globalAlpha=1;}
    if(pat==='stripes'){c.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<4;i++)c.fillRect(-L*.28+i*L*.16,-h,L*.06,h*2);}
    if(pat==='bars'){c.fillStyle=col.fin;c.globalAlpha=.45;for(let i=0;i<7;i++)c.fillRect(-L*.36+i*L*.11,-h,L*.04,h*2);c.globalAlpha=1;}
    if(pat==='leopard'){for(let i=0;i<16;i++){const xx=-L*.36+hash(i)*L*.72,yy=(hash(i+5)-.55)*h*.9;c.fillStyle='rgba(60,40,10,.55)';c.beginPath();c.arc(xx,yy,h*.09,0,7);c.fill();c.fillStyle=col.b;c.beginPath();c.arc(xx,yy,h*.04,0,7);c.fill();}}
    if(pat==='glow'){c.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<20;i++){c.beginPath();c.arc(-L*.38+hash(i)*L*.75,(hash(i+40)-.5)*h*.8,h*.07,0,7);c.fill();}}
    c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.ellipse(L*.05,-h*.18,L*.3,h*.07,0,0,7);c.fill();
    c.restore();
    if(shape!=='flat'){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=Math.max(1,L*.012);c.beginPath();c.moveTo(L*.24,-h*.32);c.quadraticCurveTo(L*.18,0,L*.24,h*.3);c.stroke();}
    c.fillStyle=col.fin;c.globalAlpha=.85;c.beginPath();c.moveTo(L*.16,h*.08);c.lineTo(L*.02,h*.28+wag*h*.05);c.lineTo(L*.06,h*.05);c.fill();c.globalAlpha=1;
    const er=Math.max(1.8,h*.11),ex=shape==='flat'?L*.22:L*.34,ey=shape==='flat'?-h*.22:-h*.12;
    c.fillStyle='#f6f2e6';c.beginPath();c.arc(ex,ey,er,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(ex+er*.2,ey,er*.55,0,7);c.fill();
    if(shape==='flat'){c.fillStyle='#f6f2e6';c.beginPath();c.arc(ex-er*2.4,ey-er*.6,er,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(ex-er*2.2,ey-er*.6,er*.55,0,7);c.fill();}
  }
  c.strokeStyle=sil||col.fin;c.lineWidth=Math.max(1,L*.012);c.lineCap='round';
  if(sp.whisk){for(let i=0;i<2;i++){c.beginPath();c.moveTo(L*.47,h*.05+i*h*.06);c.quadraticCurveTo(L*.58,h*.15+i*h*.1,L*(sp.id==='catfish'?.62:.54)+wag*L*.01,h*(.35+i*.12));c.stroke();}}
  if(sp.beak){c.fillStyle=sil||'#e55b3c';c.beginPath();c.moveTo(L*.46,h*.04);c.lineTo(L*.72,h*.12);c.lineTo(L*.46,h*.16);c.fill();}
  if(shape==='sword'){c.fillStyle=col.b;c.beginPath();c.moveTo(L*.47,-h*.08);c.lineTo(L*.85,-h*.02);c.lineTo(L*.48,h*.06);c.fill();}
  c.restore();
}

/* ================= 괴물 그리기 ================= */
function teeth(c,x1,y1,x2,y2,n,sz,px,py,col){c.fillStyle=col;for(let i=0;i<n;i++){const ax=lerp(x1,x2,i/n),ay=lerp(y1,y2,i/n),bx=lerp(x1,x2,(i+1)/n),by=lerp(y1,y2,(i+1)/n);const s=sz*(.75+.5*hash(i+n));c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo((ax+bx)/2+px*s,(ay+by)/2+py*s);c.closePath();c.fill();}}
function mEye(c,x,y,r,col,brow=true){c.save();c.shadowColor=col;c.shadowBlur=r*3;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.shadowBlur=0;
  c.fillStyle='#120406';c.beginPath();c.ellipse(x+r*.1,y,r*.28,r*.85,0,0,7);c.fill();
  if(brow){c.strokeStyle='rgba(0,0,0,.65)';c.lineWidth=r*.55;c.lineCap='round';c.beginPath();c.moveTo(x-r*1.5,y-r*1.7);c.lineTo(x+r*1.4,y-r*.75);c.stroke();}c.restore();}

function drawMonster(c,m,x,y,L,t,o={}){
  c.save();c.translate(x,y);c.scale(o.dir||1,1);
  const k=o.sil?{b:o.sil,belly:o.sil,fin:o.sil,eye:o.sil,mouth:o.sil,teeth:o.sil,glow:null}:m.col;
  const open=o.open??(.25+.15*Math.sin(t*2.2));
  ({eel:mEel,shark:mShark,piranha:mPiranha,catfish:mCatfish,puffer:mPuffer,angler:mAngler,kraken:mKraken,crab:mCrab,jelly:mJelly})[m.kind](c,L,t,open,k,m,!!o.sil);
  c.restore();
}
function mCrab(c,L,t,open,k,m,sil){
  const R=L*.3;c.lineCap='round';
  c.strokeStyle=k.fin;c.lineWidth=R*.12;for(const sd of[-1,1])for(let i=0;i<3;i++){const bx=sd*R*(.5+i*.25),ph=Math.sin(t*6+i)*.1;c.beginPath();c.moveTo(bx*.8,R*.2);c.lineTo(bx+sd*R*.35,R*(.55+ph));c.lineTo(bx+sd*R*.55,R*(1+ph));c.stroke();}
  for(const sd of[-1,1]){c.strokeStyle=k.b;c.lineWidth=R*.18;c.beginPath();c.moveTo(sd*R*.6,-R*.1);c.lineTo(sd*R*1.05,-R*.55);c.stroke();
    c.fillStyle=k.b;c.beginPath();c.ellipse(sd*R*1.25,-R*.75,R*.34,R*.24,sd*.5,0,7);c.fill();
    c.fillStyle=k.mouth;c.beginPath();c.moveTo(sd*R*1.25,-R*.75);c.lineTo(sd*R*1.6,-R*(.85+open*.25));c.lineTo(sd*R*1.6,-R*.62);c.fill();}
  const g=c.createRadialGradient(0,-R*.2,R*.1,0,0,R*1.1);g.addColorStop(0,sil?k.b:k.belly);g.addColorStop(1,k.b);c.fillStyle=g;c.beginPath();c.ellipse(0,0,R,R*.62,0,0,7);c.fill();
  if(!sil){c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<7;i++){c.beginPath();c.arc((hash(i)-.5)*R*1.4,(hash(i+4)-.6)*R*.8,R*.07,0,7);c.fill();}}
  for(const sd of[-1,1]){c.strokeStyle=k.fin;c.lineWidth=R*.06;c.beginPath();c.moveTo(sd*R*.18,-R*.5);c.lineTo(sd*R*.24,-R*.85);c.stroke();mEye(c,sd*R*.24,-R*.9,R*.1,k.eye,false);}
}
function mJelly(c,L,t,open,k,m,sil){
  const R=L*.32;c.save();if(!sil){c.shadowColor=k.glow||k.b;c.shadowBlur=22;c.globalAlpha=.88;}
  c.strokeStyle=k.fin;c.lineCap='round';
  for(let i=0;i<9;i++){const x0=(i/8-.5)*R*1.5;c.lineWidth=R*(i%2?.05:.08);c.beginPath();c.moveTo(x0,0);for(let j=1;j<=10;j++){const v=j/10;c.lineTo(x0+Math.sin(t*2+i+v*5)*R*.18*v,v*R*1.9);}c.stroke();}
  const g=c.createRadialGradient(0,-R*.5,R*.1,0,-R*.2,R*1.1);g.addColorStop(0,k.belly);g.addColorStop(1,k.b);c.fillStyle=g;
  const pulse=1+Math.sin(t*3)*.05;c.beginPath();c.ellipse(0,0,R*pulse,R*.85/pulse,0,Math.PI,0);c.quadraticCurveTo(R*.5,R*.18,0,R*.1);c.quadraticCurveTo(-R*.5,R*.18,-R*pulse,0);c.fill();
  c.restore();if(!sil)for(const sd of[-1,1])mEye(c,sd*R*.3,-R*.35,R*.09,k.eye,false);
}
function mShark(c,L,t,open,k){
  const h=L*.26,w=Math.sin(t*4)*.08;
  c.fillStyle=k.fin;
  c.beginPath();c.moveTo(-L*.40,-h*.06);c.quadraticCurveTo(-L*.5,-h*.4,-L*.6,-h*1.25+w*L*.3);c.quadraticCurveTo(-L*.53,-h*.3,-L*.5,0);c.quadraticCurveTo(-L*.53,h*.3,-L*.57,h*.85+w*L*.3);c.quadraticCurveTo(-L*.48,h*.3,-L*.40,h*.06);c.closePath();c.fill();
  c.beginPath();c.moveTo(-L*.12,-h*.42);c.quadraticCurveTo(-L*.04,-h*.9,-L*.02,-h*1.45);c.quadraticCurveTo(L*.06,-h*.85,L*.14,-h*.44);c.closePath();c.fill();
  c.beginPath();c.moveTo(-L*.3,-h*.22);c.lineTo(-L*.34,-h*.55);c.lineTo(-L*.25,-h*.25);c.fill();
  c.beginPath();c.moveTo(L*.1,h*.3);c.quadraticCurveTo(L*.0,h*.8,-L*.07,h*1.05);c.quadraticCurveTo(L*.08,h*.7,L*.2,h*.3);c.fill();
  const g=c.createLinearGradient(0,-h*.6,0,h*.6);g.addColorStop(0,k.b);g.addColorStop(.52,k.b);g.addColorStop(.6,k.belly);g.addColorStop(1,k.belly);
  const jaw=open*h*.45;
  c.fillStyle=g;c.beginPath();c.moveTo(L*.52,-h*.02);c.bezierCurveTo(L*.46,-h*.55,L*.0,-h*.62,-L*.42,-h*.1);c.lineTo(-L*.42,h*.08);
  c.bezierCurveTo(-L*.1,h*.6,L*.2,h*.55+jaw*.3,L*.4,h*.3+jaw);c.lineTo(L*.25,h*.2+jaw*.4);c.lineTo(L*.46,h*.12);c.closePath();c.fill();
  c.fillStyle=k.mouth;c.beginPath();c.moveTo(L*.47,h*.1);c.lineTo(L*.24,h*.19+jaw*.4);c.lineTo(L*.41,h*.29+jaw);c.closePath();c.fill();
  teeth(c,L*.47,h*.1,L*.26,h*.18+jaw*.4,7,h*.12,0,1,k.teeth);
  teeth(c,L*.41,h*.28+jaw,L*.27,h*.2+jaw*.4,5,h*.1,0,-1,k.teeth);
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=L*.006;for(let i=0;i<4;i++){c.beginPath();c.moveTo(L*(.17-i*.03),-h*.18);c.quadraticCurveTo(L*(.15-i*.03),0,L*(.17-i*.03),h*.18);c.stroke();}
  c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=L*.005;c.beginPath();c.moveTo(-L*.05,-h*.3);c.lineTo(L*.05,-h*.1);c.moveTo(-L*.02,-h*.32);c.lineTo(L*.08,-h*.14);c.stroke();
  mEye(c,L*.35,-h*.17,h*.07,k.eye);
}
function mEel(c,L,t,open,k,m,sil){
  const R=L*.075;const s=sinuous(L*.86,R,t,L*.06,7,3);
  c.save();c.translate(-L*.07,0);
  if(m.electric&&!sil){c.shadowColor=k.glow;c.shadowBlur=20+Math.sin(t*20)*8;}
  c.fillStyle=k.fin;c.beginPath();s.forEach((p,i)=>{if(i<2||i>26)return;const r=p.r*1.45;const xx=p.x+p.nx*r,yy=p.y+p.ny*r;i===2?c.moveTo(xx,yy):c.lineTo(xx,yy);});for(let i=26;i>=2;i--)c.lineTo(s[i].x+s[i].nx*s[i].r*.5,s[i].y+s[i].ny*s[i].r*.5);c.fill();
  const g=c.createLinearGradient(0,-R,0,R);g.addColorStop(0,k.b);g.addColorStop(.55,k.b);g.addColorStop(1,k.belly);
  c.fillStyle=g;fillSinuous(c,s);c.fill();c.shadowBlur=0;
  if(!sil){c.fillStyle='rgba(0,0,0,.22)';for(let i=3;i<28;i+=2){const p=s[i];c.beginPath();c.arc(p.x+p.nx*p.r*.3*(hash(i)-.5),p.y-p.ny*p.r*(.2+hash(i+1)*.4),p.r*.28,0,7);c.fill();}}
  const hd=s[s.length-1],pv=s[s.length-3];const ang=Math.atan2(hd.y-pv.y,hd.x-pv.x);
  c.translate(hd.x,hd.y);c.rotate(ang);
  const hr=R*1.15,jaw=open*hr*.9;
  c.fillStyle=k.b;c.beginPath();c.moveTo(-hr*.5,-hr);c.quadraticCurveTo(hr*1.4,-hr*1.05,hr*2.3,-hr*.15);c.lineTo(hr*.6,hr*.05);c.lineTo(-hr*.5,hr*.4);c.closePath();c.fill();
  c.fillStyle=k.mouth;c.beginPath();c.moveTo(hr*2.25,-hr*.12);c.lineTo(hr*.5,hr*.08);c.lineTo(hr*2.0,hr*.35+jaw);c.closePath();c.fill();
  teeth(c,hr*2.2,-hr*.12,hr*.7,hr*.05,6,hr*.32,0,1,k.teeth);
  teeth(c,hr*2.0,hr*.32+jaw,hr*.7,hr*.12,5,hr*.28,0,-1,k.teeth);
  c.fillStyle=k.belly;c.beginPath();c.moveTo(hr*2.05,hr*.38+jaw);c.lineTo(hr*.5,hr*.12);c.lineTo(-hr*.5,hr*.6);c.quadraticCurveTo(hr*.8,hr*1.0+jaw*.5,hr*2.05,hr*.38+jaw);c.fill();
  mEye(c,hr*1.25,-hr*.55,hr*.2,k.eye);
  c.restore();
  if(m.electric&&!sil){c.strokeStyle='rgba(255,250,150,.9)';c.lineWidth=2;for(let n=0;n<3;n++){if(Math.random()<.5)continue;const p=s[Math.floor(Math.random()*s.length)];let xx=p.x-L*.07,yy=p.y;c.beginPath();c.moveTo(xx,yy);for(let j=0;j<5;j++){xx+=rand(-25,25);yy+=rand(-30,-5);c.lineTo(xx,yy);}c.stroke();}}
}
function mPiranha(c,L,t,open,k){
  const h=L*.62,w=Math.sin(t*7)*.1,o=open*h*.14;
  c.fillStyle=k.fin;
  c.beginPath();c.moveTo(-L*.36,0);c.lineTo(-L*.56,-h*.45+w*L*.3);c.lineTo(-L*.48,0);c.lineTo(-L*.56,h*.45+w*L*.3);c.closePath();c.fill();
  c.beginPath();c.moveTo(-L*.14,-h*.4);c.quadraticCurveTo(-L*.06,-h*.78,L*.08,-h*.44);c.fill();
  c.beginPath();c.moveTo(-L*.2,h*.36);c.lineTo(-L*.28,h*.62);c.lineTo(-L*.04,h*.42);c.fill();
  const g=c.createLinearGradient(0,-h*.5,0,h*.5);g.addColorStop(0,k.b);g.addColorStop(.45,k.b);g.addColorStop(.75,k.belly);g.addColorStop(1,k.belly);
  c.fillStyle=g;c.beginPath();c.moveTo(L*.46,-h*.06);c.bezierCurveTo(L*.4,-h*.62,-L*.1,-h*.62,-L*.38,-h*.08);c.lineTo(-L*.38,h*.08);c.bezierCurveTo(-L*.1,h*.62,L*.3,h*.62,L*.52,h*.22+o);c.lineTo(L*.32,h*.06);c.closePath();c.fill();
  c.fillStyle=k.mouth;c.beginPath();c.moveTo(L*.47,-h*.04);c.lineTo(L*.3,h*.06);c.lineTo(L*.52,h*.2+o);c.closePath();c.fill();
  teeth(c,L*.47,-h*.04,L*.32,h*.05,5,h*.07,.2,1,k.teeth);
  teeth(c,L*.52,h*.19+o,L*.32,h*.08,6,h*.09,0,-1,k.teeth);
  if(k.b!==k.eye){c.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<18;i++){c.beginPath();c.arc(-L*.3+hash(i)*L*.6,(hash(i+7)-.6)*h*.6,L*.008,0,7);c.fill();}}
  mEye(c,L*.28,-h*.17,h*.075,k.eye);
}
function mCatfish(c,L,t,open,k,m,sil){
  const h=L*.21,w=Math.sin(t*3);
  c.save();if(!sil){c.globalAlpha=.9;c.shadowColor=k.glow;c.shadowBlur=26;}
  c.fillStyle=k.fin;c.beginPath();c.moveTo(-L*.38,-h*.15);c.quadraticCurveTo(-L*.55,-h*.5+w*h*.3,-L*.62,w*h*.25);c.quadraticCurveTo(-L*.55,h*.5+w*h*.3,-L*.38,h*.15);c.fill();
  c.beginPath();c.moveTo(-L*.3,h*.35);c.quadraticCurveTo(-L*.1,h*.75,L*.1,h*.38);c.fill();
  c.beginPath();c.moveTo(-L*.02,-h*.45);c.lineTo(L*.03,-h*.85);c.lineTo(L*.1,-h*.45);c.fill();
  const g=c.createLinearGradient(0,-h*.6,0,h*.6);g.addColorStop(0,k.b);g.addColorStop(1,k.belly);
  c.fillStyle=g;c.beginPath();c.moveTo(L*.5,h*.05);c.bezierCurveTo(L*.5,-h*.75,L*.05,-h*.65,-L*.42,-h*.15);c.lineTo(-L*.42,h*.12);c.bezierCurveTo(L*.0,h*.6,L*.45,h*.65,L*.5,h*.05);c.fill();
  c.shadowBlur=0;
  c.fillStyle=k.mouth;c.beginPath();c.moveTo(L*.5,h*.05);c.quadraticCurveTo(L*.42,h*.1+open*h*.4,L*.34,h*.12);c.quadraticCurveTo(L*.42,h*.0,L*.5,h*.05);c.fill();
  c.strokeStyle=k.fin;c.lineCap='round';
  for(let i=0;i<4;i++){const sx=L*(.47-i*.02),sy=h*(.0+i*.08);c.lineWidth=L*(.012-i*.002);c.beginPath();c.moveTo(sx,sy);c.bezierCurveTo(sx+L*.12,sy+Math.sin(t*2+i)*L*.06,sx+L*.18,sy+L*.08+Math.cos(t*1.7+i)*L*.06,sx+L*(.2+i*.03),sy+L*(.12+i*.02)+Math.sin(t*1.3+i*2)*L*.05);c.stroke();}
  c.restore();
  if(!sil){c.fillStyle='rgba(160,255,240,.15)';for(let i=0;i<6;i++){const u=fract(t*.25+i/6);c.beginPath();c.arc(-L*.45-u*L*.3,Math.sin(i*2+t)*h*.5,h*(.25-u*.2),0,7);c.fill();}}
  c.save();c.shadowColor=k.eye;c.shadowBlur=18;c.fillStyle=k.eye;c.beginPath();c.ellipse(L*.36,-h*.24,h*.11,h*.07,-.3,0,7);c.fill();c.restore();
  c.fillStyle=sil?k.eye:'#002b2b';c.beginPath();c.arc(L*.37,-h*.24,h*.03,0,7);c.fill();
}
function mPuffer(c,L,t,open,k,m,sil){
  const R=L*.33*(1+Math.sin(t*3)*.03);
  c.fillStyle=k.fin;c.beginPath();c.moveTo(-R*.9,0);c.lineTo(-R*1.4,-R*.4+Math.sin(t*6)*R*.1);c.lineTo(-R*1.4,R*.4+Math.sin(t*6)*R*.1);c.fill();
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2,len=R*(1.3+.08*Math.sin(t*4+i));c.beginPath();c.moveTo(Math.cos(a-.08)*R*.93,Math.sin(a-.08)*R*.93);c.lineTo(Math.cos(a)*len,Math.sin(a)*len);c.lineTo(Math.cos(a+.08)*R*.93,Math.sin(a+.08)*R*.93);c.fill();}
  const g=c.createRadialGradient(-R*.3,-R*.4,R*.1,0,0,R);g.addColorStop(0,sil?k.b:'#e6cf7a');g.addColorStop(.6,k.b);g.addColorStop(1,k.fin);
  c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();
  c.fillStyle=k.belly;c.beginPath();c.ellipse(R*.1,R*.45,R*.75,R*.45,0,0,Math.PI);c.fill();
  if(!sil){c.fillStyle='rgba(50,30,5,.45)';for(let i=0;i<14;i++){c.beginPath();c.arc((hash(i)-.5)*R*1.4,(hash(i+3)-.75)*R*1.1,R*.07,0,7);c.fill();}}
  c.fillStyle=k.mouth;c.beginPath();c.ellipse(R*.95,R*.2,R*.13,R*.08+open*R*.08,0,0,7);c.fill();
  teeth(c,R*.85,R*.15,R*1.05,R*.15,3,R*.06,0,1,k.teeth);
  c.fillStyle=k.fin;c.beginPath();c.ellipse(R*.15,R*.1,R*.18,R*.08,.8+Math.sin(t*8)*.3,0,7);c.fill();
  mEye(c,R*.5,-R*.3,R*.15,k.eye);
}
function mAngler(c,L,t,open,k,m,sil){
  const R=L*.3,o=open*R*.3;
  c.fillStyle=k.fin;c.beginPath();c.moveTo(-R*1.05,0);c.lineTo(-R*1.5,-R*.5+Math.sin(t*4)*R*.1);c.lineTo(-R*1.5,R*.5+Math.sin(t*4)*R*.1);c.fill();
  c.beginPath();c.moveTo(-R*.2,R*.75);c.lineTo(-R*.5,R*1.15);c.lineTo(R*.1,R*.8);c.fill();
  const g=c.createRadialGradient(-R*.2,-R*.4,R*.1,0,0,R*1.3);g.addColorStop(0,k.belly);g.addColorStop(1,k.b);
  c.fillStyle=g;c.beginPath();c.moveTo(R*1.02,-R*.38);c.bezierCurveTo(R*.6,-R*1.12,-R*.9,-R*1.02,-R*1.15,-R*.1);c.bezierCurveTo(-R*1.0,R*.8,R*.2,R*.95,R*1.1,R*.45+o);c.lineTo(R*.15,R*.02);c.closePath();c.fill();
  c.fillStyle=k.mouth;c.beginPath();c.moveTo(R*1.02,-R*.36);c.lineTo(R*.15,R*.02);c.lineTo(R*1.1,R*.43+o);c.closePath();c.fill();
  c.fillStyle=k.teeth;
  for(let i=0;i<7;i++){const u=i/7;const ax=lerp(R*1.0,R*.25,u),ay=lerp(-R*.35,-R*.02,u);const ln=R*(.25+hash(i)*.25);c.beginPath();c.moveTo(ax-R*.03,ay);c.lineTo(ax+R*.03,ay);c.lineTo(ax+R*.01,ay+ln);c.fill();}
  for(let i=0;i<6;i++){const u=i/6;const ax=lerp(R*1.08,R*.3,u),ay=lerp(R*.43+o,R*.08,u);const ln=R*(.12+hash(i+9)*.14);c.beginPath();c.moveTo(ax-R*.03,ay);c.lineTo(ax+R*.03,ay);c.lineTo(ax,ay-ln);c.fill();}
  if(!sil){c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<10;i++){c.beginPath();c.arc((hash(i)-.6)*R*1.4,(hash(i+2)-.6)*R*1.2,R*.05,0,7);c.fill();}}
  const bx=R*1.35+Math.sin(t*1.5)*R*.08,by=-R*1.05+Math.cos(t*1.8)*R*.08;
  c.strokeStyle=k.fin;c.lineWidth=R*.05;c.lineCap='round';c.beginPath();c.moveTo(R*.05,-R*.92);c.bezierCurveTo(R*.3,-R*1.7,R*1.1,-R*1.75,bx,by);c.stroke();
  if(!sil){c.save();const pr=R*(.16+.04*Math.sin(t*5));const rg=c.createRadialGradient(bx,by,0,bx,by,pr*4);rg.addColorStop(0,'rgba(220,255,250,1)');rg.addColorStop(.25,k.glow);rg.addColorStop(1,'rgba(125,255,233,0)');c.fillStyle=rg;c.beginPath();c.arc(bx,by,pr*4,0,7);c.fill();c.restore();}
  else{c.fillStyle=k.b;c.beginPath();c.arc(bx,by,R*.15,0,7);c.fill();}
  mEye(c,R*.4,-R*.55,R*.09,k.eye,false);
}
function mKraken(c,L,t,open,k,m,sil){
  const S=L;
  const tent=(i,raised)=>{
    const bx=-S*.22+i*(S*.44/7),by=-S*.02;const pts=[];const side=i<4?-1:1;
    for(let j=0;j<=16;j++){const v=j/16;let x,y;
      if(raised){x=bx+side*(v*S*.38+Math.sin(v*3+t*1.6+i)*S*.04*v);y=by-v*S*.55-Math.sin(v*Math.PI)*S*.08+(v>.75?(v-.75)*S*.6:0);
        x+=side*(v>.75?-(v-.75)*S*.4:0);}
      else{x=bx+(i-3.5)*v*S*.13+Math.sin(v*5-t*2.4+i)*S*.07*v;y=by+v*S*.58;}
      pts.push({x,y,r:S*.06*(1-v*.88)});}
    for(let j=0;j<pts.length;j++){const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;pts[j].nx=-dy/l;pts[j].ny=dx/l;}
    c.fillStyle=k.fin;fillSinuous(c,pts);c.fill();
    if(!sil){c.fillStyle='#f0b3c2';for(let j=2;j<15;j+=2){const p=pts[j];c.beginPath();c.arc(p.x-p.nx*p.r*.55,p.y-p.ny*p.r*.55,p.r*.3,0,7);c.fill();}}
  };
  for(let i=0;i<8;i++)if(i!==1&&i!==6)tent(i,false);
  const g=c.createLinearGradient(0,-S*.9,0,0);g.addColorStop(0,k.b);g.addColorStop(1,k.belly);
  c.fillStyle=g;c.beginPath();c.moveTo(-S*.26,-S*.02);c.bezierCurveTo(-S*.34,-S*.52,-S*.14,-S*.9,0,-S*.92+Math.sin(t*1.2)*S*.02);c.bezierCurveTo(S*.14,-S*.9,S*.34,-S*.52,S*.26,-S*.02);c.closePath();c.fill();
  if(!sil){c.fillStyle='rgba(60,0,20,.3)';for(let i=0;i<14;i++){c.beginPath();c.arc((hash(i)-.5)*S*.4,-S*.2-hash(i+5)*S*.6,S*.02+hash(i+1)*S*.02,0,7);c.fill();}}
  tent(1,true);tent(6,true);
  for(const sx of[-1,1]){const ex=sx*S*.11,ey=-S*.14,r=S*.055;c.save();c.shadowColor=k.eye;c.shadowBlur=20;c.fillStyle=k.eye;c.beginPath();c.arc(ex,ey,r,0,7);c.fill();c.restore();
    c.fillStyle='#120406';c.beginPath();c.ellipse(ex,ey,r*.85,r*.22+open*r*.2,0,0,7);c.fill();
    c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=r*.5;c.lineCap='round';c.beginPath();c.moveTo(ex-sx*r*1.5,ey-r*1.9);c.lineTo(ex+sx*r*1.2,ey-r*1.0);c.stroke();}
}

