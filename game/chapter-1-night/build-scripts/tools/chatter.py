"""chatter.py <first seed> <threads> [file with keys]: speaks the English lines with Chatterbox Turbo in the made-up voice of each person.
Recordings go to raw-en/ (48 kHz)."""
import sys,json,hashlib,os,time,numpy as np,onnxruntime as ort,soundfile as sf
from tokenizers import Tokenizer
from math import gcd
sys.path.insert(0,'/tmp/vox'); from f0 import f0
B='/tmp/cbt/'; seed,T=int(sys.argv[1]),int(sys.argv[2]); only=set(open(sys.argv[3]).read().split()) if len(sys.argv)>3 else None
R='/tmp/vox/raw-en'; os.makedirs(R,exist_ok=True)
so=ort.SessionOptions(); so.intra_op_num_threads=T
S=lambda n: ort.InferenceSession(B+'onnx/'+n+'.onnx',so,providers=['CPUExecutionProvider'])
tok=Tokenizer.from_file(B+'tokenizer.json'); enc,emb,lm,dec=S('speech_encoder_q4'),S('embed_tokens'),S('language_model_q4'),S('conditional_decoder')
def to(a,x,y):
    from scipy.signal import resample_poly; g=gcd(x,y); return resample_poly(a,y//g,x//g).astype(np.float32)
# how a name is written for the model, so that it says it right
SPELL={'Bab el Bhar':'Bab el Bahar'}
C={}; F={}
def voice(w):
    if w not in C:
        p=f'/tmp/vox/cast/{w}-en.wav'; a,r=sf.read(p,dtype='float32'); C[w]=enc.run(None,{'audio_values':to(a,r,24000)[None]}); F[w]=f0(p)[0]
    return C[w]
def say(w,x,rng,temp=.8,top_p=.95,top_k=1000,pen=1.2):
    cond,ptok,semb,sfeat=voice(w); ids=np.array([tok.encode(x).ids],np.int64); gen=[6561]
    kv={i.name:np.zeros([1,16,0,64],np.float32) for i in lm.get_inputs() if 'past_key_values' in i.name}; pos=None
    for n in range(int(40+len(x)*3.2)):
        e=emb.run(None,{'input_ids':ids})[0]
        if n==0:
            e=np.concatenate((cond,e),1); L=e.shape[1]; mask=np.ones((1,L),np.int64); pos=np.arange(L,dtype=np.int64)[None]
        out=lm.run(None,dict(inputs_embeds=e,attention_mask=mask,position_ids=pos,**kv)); l=out[0][0,-1].astype(np.float64)
        u=np.unique(gen); l[u]=np.where(l[u]<0,l[u]*pen,l[u]/pen); l/=temp; k=np.argsort(-l)[:top_k]; p=np.exp(l[k]-l[k[0]]); p/=p.sum(); c=np.cumsum(p); m=int(np.searchsorted(c,top_p))+1; p=p[:m]/p[:m].sum()
        t=int(rng.choice(k[:m],p=p)); 
        if t==6562: break
        gen.append(t); ids=np.array([[t]],np.int64); mask=np.ones((1,mask.shape[1]+1),np.int64); pos=pos[:,-1:]+1
        for j,q in enumerate(kv): kv[q]=out[1+j]
    s=np.concatenate([ptok,np.array([[g for g in gen[1:] if g<6561]+[4299]*3],np.int64)],1)
    return dec.run(None,dict(speech_tokens=s,speaker_embeddings=semb,speaker_features=sfeat))[0].squeeze()
if __name__=='__main__':
    WHO={'Youssef':'youssef','Rania':'rania','A passenger':'passenger','The radio':'radio','The Herald':'herald','The Keeper':'keeper','Voices':'keeper','The older Youssef':'youssef'}
    J=json.load(open('/root/r32scripts/night/tools/lines.json')); key=lambda o: hashlib.sha256(f"{o['who']}: {o['en']}".encode()).hexdigest()[:8]
    todo=[o for o in J if (key(o) in only if only else not os.path.exists(f'{R}/{key(o)}.wav'))]; print(len(todo),'lines',flush=True)
    for o in todo:
        w=WHO[o['who']]; x=o['en']; best=None
        for a,b in SPELL.items(): x=x.replace(a,b)
        t0=time.time()
        for k in range(4):
            a=say(w,x,np.random.default_rng(seed+k*17)); on=np.nonzero(np.abs(a)>.03*np.abs(a).max())[0]; a=to(a[max(0,on[0]-600):on[-1]+2400],24000,48000); sf.write('/tmp/cbt/t.wav',a,48000); p,_,top=f0('/tmp/cbt/t.wav'); s=len(a)/48000
            q=s/(.35+len(x)*.062); bad=abs(np.log(max(q,.01)))*(1 if q<1 else .8)+(abs(np.log2(p/F[w]))*(1. if '!' in x else 1.5) if p else .3)
            if best is None or bad<best[0]: best=(bad,a,s,p,k)
            if bad<.6: break
        sf.write(f'{R}/{key(o)}.wav',best[1],48000); print(key(o),o['who'],'|',x,'|',round(best[2],2),'s',int(best[3]),'Hz',round(best[0],2),'try',best[4]+1,round(time.time()-t0,1),flush=True)
    print('all done',flush=True)
