"""The speech model on a processor. load(folder, int8) and say(model, text, …)"""
import sys,time,os
sys.path.insert(0,'/tmp/vox/src')
os.environ['TQDM_DISABLE']='1'
import torch,soundfile as sf
torch.set_num_threads(int(os.environ.get('THREADS','4')))
from voxcpm.model.voxcpm2 import VoxCPM2Model
def load(path,int8=()):
    m=VoxCPM2Model.from_local(path,optimize=False,device='cpu')
    if int8:
        import torch.ao.quantization as q
        for k in int8: setattr(m,k,q.quantize_dynamic(getattr(m,k),{torch.nn.Linear},dtype=torch.qint8))
    return m
@torch.inference_mode()
def say(m,text,ref=None,prompt=None,steps=10,cfg=2.0,seed=1,longest=260):
    torch.manual_seed(seed)
    k=dict(target_text=text,max_len=longest,inference_timesteps=steps,cfg_value=cfg)
    c=m.build_prompt_cache(prompt_text=prompt[0] if prompt else None,prompt_wav_path=prompt[1] if prompt else None,reference_wav_path=ref) if (ref or prompt) else None
    w=m.generate_with_prompt_cache(prompt_cache=c,**k); w=w[0] if isinstance(w,tuple) else w
    return w.squeeze().float().numpy()
