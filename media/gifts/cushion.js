// The seam and the curve of the pillow hide about 12 percent at every edge: all words sit inside 360 to 1600.
// The cushion from the boat. One side is the storm, the other is the calm. Mark 4:38-39, BSB.
async function draw(S,mode){const W=1900,H=1900;const [c,x]=mk(W,H,S);const calm=mode=='calm';seed=calm?5:21;
let g=x.createLinearGradient(0,0,0,H);if(calm){g.addColorStop(0,'#f5f0e4');g.addColorStop(.5,'#f3e7cb');g.addColorStop(1,'#e9d6a6')}else{g.addColorStop(0,'#0a1429');g.addColorStop(1,'#1c3158')}x.fillStyle=g;x.fillRect(0,0,W,H);
const line=(y0,a,col,lw,al)=>{x.strokeStyle=col;x.lineWidth=lw;x.globalAlpha=al;x.beginPath();for(let X=-20;X<=W+20;X+=6){const y=y0+a(X);X==-20?x.moveTo(X,y):x.lineTo(X,y)}x.stroke();x.globalAlpha=1};
if(calm){ // still water: level lines, and the sun coming up
 const hy=1030;x.save();x.beginPath();x.rect(0,0,W,hy);x.clip();x.fillStyle='#e3c27a';x.beginPath();x.arc(W/2,hy,212,0,7);x.fill();x.strokeStyle=GD;x.lineWidth=4;for(let i=0;i<37;i++){const a=Math.PI+i*Math.PI/36;x.beginPath();x.moveTo(W/2+Math.cos(a)*255,hy+Math.sin(a)*255);x.lineTo(W/2+Math.cos(a)*(i%2?316:374),hy+Math.sin(a)*(i%2?316:374));x.stroke()}x.restore();
 for(let i=0;i<34;i++){const y=hy+i*i*.62+i*7;if(y>1312)break;line(y,X=>0,i<2?GD:mix('#1f3a63','#a98431',i/60),i?2+i*.11:6,.85-.012*i);}
 for(let i=0;i<8;i++){const y=hy+24+i*28,w=196*(1-i/10);x.strokeStyle='#fff6dc';x.lineWidth=8;x.beginPath();x.moveTo(W/2-w,y);x.lineTo(W/2+w,y);x.stroke()}
 boat(x,W/2+430,hy+66,1.0,N,'#a98431',0);
 ser(x,'“Be still!”',W/2,560,176,N,false,'center',600);
 ser(x,'And the wind died down,',W/2,1408,80,N);ser(x,'and it was perfectly calm.',W/2,1508,80,N);caps(x,'MARK 4:39',W/2,1590,34,GD,.3,'center',700);
}else{
 // the storm: rows of breaking waves, drawn from the back to the front
 const rows=15;for(let i=0;i<rows;i++){const t=i/(rows-1),y=800+t*1040,A=50+t*88,L=300+t*260,ph=rr(0,6.3),sk=.55;
  const wave=X=>{const u=(X/L)*6.283+ph;return -A*Math.sin(u+sk*Math.sin(u))-A*.32*Math.sin(u*2.3+i)};
  x.beginPath();x.moveTo(-20,H+20);for(let X=-20;X<=W+20;X+=6)x.lineTo(X,y+wave(X));x.lineTo(W+20,H+20);x.closePath();x.fillStyle=mix('#0c1830','#25406f',.15+.75*t);x.fill();
  for(let k=0;k<6;k++)line(y+k*13,X=>wave(X)*(1-k*.09),k?mix(G,'#5d7199',.35+k*.1):(t>.5?GL:G),k?1.7:4.6,k?.62-.07*k:1);
  if(i==5)boat(x,985,y+wave(985)-2,1.7,C,G,-.2);
 }
 for(let i=0;i<230;i++){const X=rr(-100,W),Y=rr(0,1000),l=rr(30,95);x.strokeStyle='#9fb0d2';x.globalAlpha=rr(.12,.4);x.lineWidth=2.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+l*.55,Y+l);x.stroke()}x.globalAlpha=1;
 // the words
 ser(x,'But Jesus was in the stern,',W/2,448,92,C);ser(x,'sleeping on the cushion.',W/2,562,92,GL);caps(x,'MARK 4:38',W/2,642,34,G,.3,'center',700);
}return c}
function boat(x,X,Y,s,hull,gold,rot){x.save();x.translate(X,Y);x.rotate(rot);x.scale(s,s);x.fillStyle=hull;x.beginPath();x.moveTo(-175,-46);x.quadraticCurveTo(-120,48,-60,50);x.lineTo(88,50);x.quadraticCurveTo(150,46,186,-62);x.quadraticCurveTo(120,-14,0,-14);x.quadraticCurveTo(-110,-14,-175,-46);x.fill();
x.strokeStyle=gold;x.lineWidth=5;x.beginPath();x.moveTo(-150,-14);x.quadraticCurveTo(-100,12,0,14);x.quadraticCurveTo(110,14,164,-28);x.stroke();
x.lineWidth=8;x.strokeStyle=hull;x.beginPath();x.moveTo(-14,-14);x.lineTo(-14,-218);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(-98,-196);x.lineTo(74,-206);x.stroke();
// the cushion in the stern
x.fillStyle=gold;x.beginPath();x.moveTo(84,-24);x.quadraticCurveTo(80,-54,96,-55);x.quadraticCurveTo(122,-62,146,-60);x.quadraticCurveTo(160,-48,152,-38);x.quadraticCurveTo(120,-20,84,-24);x.fill();x.restore()}
