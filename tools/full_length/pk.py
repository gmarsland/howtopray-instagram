import sherpa_onnx, soundfile as sf, numpy as np, json, sys, subprocess, time
D='sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',joiner=D+'joiner.int8.onnx',tokens=D+'tokens.txt',num_threads=2,model_type='nemo_transducer')
SR=16000
def words(toks,ts,off):
    out=[]
    for t,s in zip(toks,ts):
        if t.startswith(' ') or t.startswith('▁') or not out: out.append([round(off+s,2),round(off+s,2),t.strip(' ▁')])
        else: out[-1][2]+=t; out[-1][1]=round(off+s,2)
    return out
for n in map(int,sys.argv[1:]):
    t0=time.time()
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'/home/user/podcast-src/media/audio/episode-{n:02d}.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,np.float32)
    # cut at quietest 0.2s within 22..30s windows
    e=np.convolve(a**2,np.ones(3200)/3200,'same')
    cuts=[0]
    while len(a)-cuts[-1]>30*SR:
        lo=cuts[-1]+20*SR; hi=cuts[-1]+30*SR
        cuts.append(lo+int(np.argmin(e[lo:hi])))
    cuts.append(len(a)); W=[]
    for i in range(0,len(cuts)-1,4):
        ss=[]
        for c0,c1 in list(zip(cuts,cuts[1:]))[i:i+4]:
            s=r.create_stream(); s.accept_waveform(SR,a[c0:c1]); ss.append((c0,s))
        r.decode_streams([s for _,s in ss])
        for c0,s in ss: W+=words(s.result.tokens,s.result.timestamps,c0/SR)
    json.dump({'duration':len(a)/SR,'words':W},open(f'pk/ep{n:02d}.json','w'),ensure_ascii=False)
    print(n,len(W),round(time.time()-t0),flush=True)
