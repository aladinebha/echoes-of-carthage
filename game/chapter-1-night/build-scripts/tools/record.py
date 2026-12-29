"""record.py <en|tn> <first seed> [file with keys]: speaks every line that has no recording yet. Raw recordings go to raw-<language>/"""
import sys,json,hashlib,time,numpy as np; sys.path.insert(0,'/tmp/vox'); from speak import *; from f0 import f0
L,seed=sys.argv[1],int(sys.argv[2]); only=set(open(sys.argv[3]).read().split()) if len(sys.argv)>3 else None
R=f'/tmp/vox/raw-{L}'; os.makedirs(R,exist_ok=True); WHO={'Youssef':'youssef','Rania':'rania','A passenger':'passenger','The radio':'radio','The Herald':'herald','The Keeper':'keeper','Voices':'keeper','The older Youssef':'youssef'}
J=json.load(open('/root/r32scripts/night/tools/lines.json')); key=lambda o: hashlib.sha256(f"{o['who']}: {o['en']}".encode()).hexdigest()[:8]
todo=[o for o in J if (key(o) in only if only else not os.path.exists(f'{R}/{key(o)}.wav'))]; print(len(todo),'lines',flush=True)
m=load('/tmp/vox/base' if L=='en' else '/tmp/vox/tn'); C={}; F={}
with torch.inference_mode():
    for o in todo:
        w=WHO[o['who']]; ref=f"/tmp/vox/cast/{w}-{'en' if L=='en' else 'ar'}.wav"
        if w not in C: C[w]=m.build_prompt_cache(prompt_text=None,prompt_wav_path=None,reference_wav_path=ref); F[w]=f0(ref)[0]
        x=o[L]; t=('(urgent, raised voice)' if '!' in x and w not in('radio','herald') else '')+x if L=='en' else '(Tunisian Dialect) '+x
        best=None
        for k in range(3):
            torch.manual_seed(seed+k*17); a=m.generate_with_prompt_cache(prompt_cache=C[w],target_text=t,max_len=int(14+len(x)*.9),inference_timesteps=6,cfg_value=2.0); a=(a[0] if isinstance(a,tuple) else a).squeeze().float().numpy()
            on=np.nonzero(np.abs(a)>.03*np.abs(a).max())[0]; a=a[max(0,on[0]-1200):on[-1]+4800]; sf.write('/tmp/vox/t.wav',a,48000); p,_,top=f0('/tmp/vox/t.wav'); s=len(a)/48000; q=s/(.35+len(x)*.062); bad=abs(np.log(max(q,.01)))*(1 if q<1 else .8)+(abs(np.log2(p/F[w]))*(1. if '!' in x else 1.5) if p else .3)+(1 if top<.03 else 0)
            if best is None or bad<best[0]: best=(bad,a,s,p,k)
            if bad<.75: break
        sf.write(f'{R}/{key(o)}.wav',best[1],48000); print(key(o),o['who'],'|',x,'|',round(best[2],2),'s',int(best[3]),'Hz',round(best[0],2),'try',best[4]+1,flush=True)
print('all done',flush=True)
