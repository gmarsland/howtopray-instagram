"""voice, drums, bass and the rest of a finished song (HTDemucs, by its own maker).  venv/bin/python sep.py <song> <out folder>"""
import sys,json,os,torch,soundfile as sf,numpy as np,librosa
from fractions import Fraction
from demucs.htdemucs import HTDemucs
from demucs.apply import apply_model
from safetensors.torch import load_file
torch.set_num_threads(3)
J=json.load(open('dm/955717e8.json')); k=json.loads(J['kwargs']); k={a:(Fraction(b['numerator'],b['denominator']) if isinstance(b,dict) and b.get('_type')=='fraction' else b) for a,b in k.items()}
m=HTDemucs(**k); m.load_state_dict(load_file('dm/955717e8.safetensors')); m.eval()
y,sr=sf.read(sys.argv[1],always_2d=True); y=librosa.resample(y.T.astype(np.float32),orig_sr=sr,target_sr=44100); x=torch.tensor(y); r=x.mean(0); mu,sd=r.mean(),r.std()
with torch.no_grad(): o=apply_model(m,((x-mu)/sd)[None],shifts=1,overlap=.25,segment=7.8)[0]*sd+mu
os.makedirs(sys.argv[2],exist_ok=True)
for n,a in zip(m.sources,o): sf.write(f'{sys.argv[2]}/{n}.wav',librosa.resample(a.numpy(),orig_sr=44100,target_sr=48000).T,48000)
print('ok',{n:round(float(a.std()),4) for n,a in zip(m.sources,o)})
