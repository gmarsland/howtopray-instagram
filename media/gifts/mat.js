// The mat. Striped like a bedroll. Mark 2:11, BSB.
async function draw(S,mode){const [W,H]=(mode||'3000x2000').split('x').map(Number);const [c,x]=mk(W,H,S);seed=3;
const u=W/3000;x.fillStyle='#ede2c6';x.fillRect(0,0,W,H);
// stripes run across, the pattern mirrored from the middle
const P=[[70,N],[18,G],[18,N],[120,'#ede2c6'],[14,GD],[14,'#ede2c6'],[14,GD],[90,'#ede2c6'],[150,N],[16,G],[60,'#24406f'],[16,G],[150,N],[80,'#ede2c6'],[10,N],[14,'#ede2c6'],[10,N],[14,'#ede2c6'],[10,N],[80,'#ede2c6'],[56,G],[10,N]];
let X=0;for(const[w,col]of P){const a=w*u;x.fillStyle=col;x.fillRect(X,0,a+.5,H);x.fillRect(W-X-a-.5,0,a+.5,H);
 if(w==60){const n=Math.round(H/(92*u)),s=H/n;for(let i=0;i<n;i++)for(const cx of[X+a/2,W-X-a/2]){x.fillStyle=GL;x.beginPath();x.moveTo(cx,i*s+8*u);x.lineTo(cx+22*u,(i+.5)*s);x.lineTo(cx,(i+1)*s-8*u);x.lineTo(cx-22*u,(i+.5)*s);x.fill()}}X+=a}
const mid=X;x.fillStyle=N;x.fillRect(mid,0,W-2*mid,H);
// woven grain over everything
for(let y=0;y<H;y+=6*u){x.fillStyle='rgba(12,24,48,.07)';x.fillRect(0,y,W,2.4*u)}for(let q=0;q<W;q+=6*u){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(q,0,2.2*u,H)}
const cy=H/2;ser(x,'“…get up,',W/2,cy-108*u,100*u,C);ser(x,'pick up your mat,',W/2,cy+12*u,100*u,GL);ser(x,'and go home.”',W/2,cy+132*u,100*u,C);caps(x,'MARK 2:11',W/2,cy+240*u,38*u,G,.32,'center',700);
return c}
