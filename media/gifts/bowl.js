// A dog's bowl. A table edge in gold, and the crumbs that fall from it. Matthew 15:27, BSB. mode = WxH of the wrap in pixels.
async function draw(S,mode){const [W,H]=(mode||'5400x700').split('x').map(Number);const [c,x]=mk(W,H,S);seed=27;const u=H/700;
x.fillStyle=N;x.fillRect(0,0,W,H);
// the table edge
const ty=118*u;x.fillStyle=G;x.fillRect(0,ty,W,12*u);x.fillStyle=GD;x.fillRect(0,ty+20*u,W,4*u);
const text=[W/2-1250*u,W/2+1250*u]; // the two bowls have different lengths: both sayings fit the shorter one (4746u) too
// crumbs: many near the table, fewer below, none on the words
const near=(X,Y)=>text.some(cx=>Math.abs(X-cx)<960*u&&Y>205*u&&Y<590*u);
for(let i=0;i<W/u/7;i++){const X=R()*W,q=R(),Y=ty+30*u+Math.pow(q,1.7)*(H-ty-60*u);if(near(X,Y))continue;const s=rr(4,13)*u*(1-.35*q);x.fillStyle=R()<.25?C:(R()<.5?GL:G);x.save();x.translate(X,Y);x.rotate(R()*3);x.beginPath();const n=6;for(let j=0;j<n;j++){const a=j/n*6.283,r=s*rr(.6,1.1);x[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.fill();x.restore()}
for(const cx of text){ser(x,'“…even the dogs eat the crumbs',cx,345*u,102*u,C,true,'center',600);ser(x,'that fall from their master’s table.”',cx,465*u,102*u,GL,true,'center',600);caps(x,'MATTHEW 15:27',cx,560*u,44*u,G,.3,'center',700)}
return c}
