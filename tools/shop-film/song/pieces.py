import sys,soundfile as sf,librosa,torch,warnings,numpy as np; warnings.filterwarnings('ignore')
import transformers; transformers.logging.set_verbosity_error()
from transformers import WhisperForConditionalGeneration as WM,WhisperProcessor as WP
torch.set_num_threads(4); M='wlt'; pr=WP.from_pretrained(M); m=WM.from_pretrained(M,torch_dtype=torch.bfloat16).eval()
f,first,o=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); y,_=librosa.load(f,sr=16000); xs=[]; i=0
while True:
    a=first+(o+8*i)*.625-.06
    if a+4.5>len(y)/16000: break
    xs.append(y[int(a*16000):int((a+5)*16000)]); i+=1
q=pr(xs,sampling_rate=16000,return_tensors='pt').input_features.to(torch.bfloat16)
with torch.no_grad(): r=m.generate(q,language='en',task='transcribe',max_new_tokens=24)
for i,t in enumerate(pr.batch_decode(r,skip_special_tokens=True)): print(i,round(first+(o+8*i)*.625,2),t)
