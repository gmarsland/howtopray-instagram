const {chromium}=require('playwright'),{spawn}=require('child_process');(async()=>{const[,,s,a,b,o]=process.argv;
const br=await chromium.launch({args:['--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:800,height:600}});await p.goto('file:///home/user/bk/ad.html?s='+s);await p.waitForFunction('window.ready');
const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',o]);
for(let i=+a;i<+b;i++){const d=await p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},i/30);if(!f.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r));await br.close()})()
