// A dog's bowl. A table edge in gold, and the crumbs that fall from it. Matthew 15:27, BSB. mode = WxH of the wrap in pixels.
async function draw(S,mode){const [W,H]=(mode||'5400x700').split('x').map(Number);const [c,x]=mk(W,H,S);seed=27;const u=W/5740,o=(H-700*u)/2; // o: spare navy above and below, for the shorter bowl
x.fillStyle=N;x.fillRect(0,0,W,H);
// the table edge
const ty=o+118*u;x.fillStyle=G;x.fillRect(0,ty,W,12*u);x.fillStyle=GD;x.fillRect(0,ty+20*u,W,4*u);
const text=[W*.25,W*.75]; // the maker fits the width; the longer bowl shows only the middle 700u of the height
// crumbs: many near the table, fewer below, none on the words
const near=(X,Y)=>text.some(cx=>Math.abs(X-cx)<1080*u&&Y>o+205*u&&Y<o+590*u);
for(let i=0;i<W/u/7;i++){const X=R()*W,q=R(),Y=ty+30*u+Math.pow(q,1.7)*(H-ty-60*u);if(near(X,Y))continue;const s=rr(4,13)*u*(1-.35*q);x.fillStyle=R()<.25?C:(R()<.5?GL:G);x.save();x.translate(X,Y);x.rotate(R()*3);x.beginPath();const n=6;for(let j=0;j<n;j++){const a=j/n*6.283,r=s*rr(.6,1.1);x[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.fill();x.restore()}
for(const cx of text){ser(x,'“…even the dogs eat the crumbs',cx,o+338*u,116*u,C,true,'center',600);ser(x,'that fall from their master’s table.”',cx,o+470*u,116*u,GL,true,'center',600);caps(x,'MATTHEW 15:27',cx,o+564*u,44*u,G,.3,'center',700)}
return c}
