import sys,os,json,time
sys.path.insert(0,'/home/user/dl/ace/ACE-Step-1.5-main')
os.environ.setdefault('ACESTEP_CHECKPOINTS_DIR','/home/user/ace/ck')
import torch; torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
job=json.load(open(sys.argv[1])); t=time.time()
d=AceStepHandler(); print(d.initialize_service(project_root='/home/user/ace',config_path=job.get('dit','acestep-v15-turbo'),device='cpu')); print('dit ready',time.time()-t,next(d.model.parameters()).dtype,flush=True)
l=LLMHandler()
if job.get('think',True): print(l.initialize(checkpoint_dir='/home/user/ace/ck',lm_model_path='acestep-5Hz-lm-1.7B',backend='pt',device='cpu')); print('lm ready',time.time()-t,flush=True)
for k in job['jobs']:
    t=time.time(); p=dict(job['base']); p.update({a:b for a,b in k.items() if a not in('name','seeds')})
    r=generate_music(d,l,GenerationParams(**p),GenerationConfig(batch_size=len(k['seeds']),use_random_seed=False,seeds=k['seeds'],audio_format='flac'),save_dir='/home/user/ace/song/'+k['name'])
    print(k['name'],r.success,r.error,[a['path'] for a in r.audios],'took',round(time.time()-t),flush=True)
