"""Speaks every line of the chapter beforehand: python -I voices.py <project with the films> <new folder>. The voices are made by a computer: the model Kokoro-82M (Apache-2.0)
through ONNX Runtime (MIT), with the sounds of the words from misaki (MIT). Nobody's voice is imitated. Out come <hash>.mp3 and voices.json: who, words, seconds."""
import sys,json,hashlib,re,os,subprocess,numpy as np,onnxruntime as ort,soundfile as sf,glob
sys.path.insert(0,'/root/r32scripts/night/tools')
from lines import lines
from misaki import en
V=json.load(open(glob.glob('/tmp/tts/v/lib/*/site-packages/kokoro_onnx/config.json')[0]))['vocab']; B=np.load('/tmp/tts/m/voices.bin')
o=ort.SessionOptions(); o.intra_op_num_threads=4; S=ort.InferenceSession('/tmp/tts/m/k.onnx',o); MISS=[]; G=en.G2P(trf=False,british=False,fallback=lambda t:(MISS.append(t.text),('',0))[1]); R=24000
# names, as they are said in Tunis as far as the sounds of the model go
SAID={'theatre':'θˈiətəɹ','Youssef':'jˈusɛf','Rania':'ɹˈɑnjə','Nader':'nˈɑdɛɹ',"Hatem's":'hˈɑtɛmz','Bab':'bˈæb','el':'ɛl','Bhar':'bəhˈɑɹ','Ibn':'ˈɪbən','Khaldun':'hɑldˈun','Punic':'pjˈunɪk','Tunis':'tˈunɪs','crawlway':'kɹˈɔlwˌA','Avenue de France':'ˌavənˈu də fɹˈɑns','learnt':'lˈɜɹnt'}
WORDS={'H. B. S. ':'Aitch. Bee. Ess. ','October 2016':'October, twenty sixteen','in 1332':'in thirteen thirty-two','is an H.':'is an aitch.','…Who':'Who','H. B':'Aitch. Bee','ON you':'[on](/ˈɔn/) you','those things are…':'those things are...',"Wait, don't":"Wait! Don't"}
def mix(**k): return sum(B[n]*w for n,w in k.items())
#            voice                                              how fast, pitch in half tones, what it sounds like
CAST={'Youssef':(mix(am_puck=.6,am_fenrir=.4),1.04,0,''),'Rania':(mix(af_heart=.7,ff_siwis=.3),1.06,0,''),'A passenger':(mix(af_nova=1),1.15,0,''),
 'The radio':(mix(bm_george=.6,am_onyx=.4),1.0,0,'highpass=f=420,lowpass=f=2700,acompressor=threshold=.05:ratio=8:makeup=4,acrusher=bits=9:mix=.35:mode=log:aa=1'),
 'The Herald':(mix(am_onyx=.6,bm_george=.4),.84,-3.5,'bass=g=4:f=150,aecho=.9:.7:70|190:.22|.14'),
 'The Keeper':(mix(bf_emma=.6,bf_isabella=.4),.86,-1.5,'lowpass=f=5200,chorus=.6:.9:38|52:.35|.3:.28|.4:1.6|2.1,aecho=.8:.7:90|210|430:.4|.3|.2'),
 'Voices':(mix(bf_emma=.5,am_michael=.5),.78,-1,'chorus=.8:.9:24|37:.35|.3:.25|.4:1.4|1.8,aecho=.9:.7:140|310:.25|.16'),
 'The older Youssef':(mix(am_puck=.6,am_fenrir=.4),.86,-2.5,'lowpass=f=2600,chorus=.7:.9:45|60:.3|.25:.25|.4:2|2.3,aecho=.8:.7:110|260:.35|.25')}
def sounds(text):
    for a,b in WORDS.items(): text=text.replace(a,b)
    for a,b in SAID.items(): text=re.sub(r"(?<![\w\[/])"+re.escape(a)+r"(?!\w)",f'[{a}](/{b}/)',text)
    MISS.clear(); ps,tk=G(text); miss=[t for t in MISS if any(c.isalnum() for c in t)]
    if miss: raise SystemExit(f'not known how to say {miss} in {text!r}')
    return ps
def speak(ps,voice,speed):
    t=[V[c] for c in ps if c in V]; st=voice[max(len(t),24)].astype(np.float32).reshape(1,256)
    return S.run(None,{'tokens':np.array([[0,*t,0]],np.int64),'style':st,'speed':np.array([speed],np.float32)})[0].squeeze()
def trim(a):
    n=240; e=np.sqrt(np.convolve(a*a,np.ones(n)/n,'same')); on=np.nonzero(e>.012*max(1e-6,e.max())/.3)[0]; i,j=max(0,on[0]-480),min(len(a),on[-1]+1900); a=a[i:j].copy(); a[:120]*=np.linspace(0,1,120); a[-600:]*=np.linspace(1,0,600); return a
def main(project,out):
    os.makedirs(out); L=lines(project); names={h(w,x):(w,x) for w,x in L}; assert len(names)==len(L); R_={}
    for k,(w,x) in names.items():
        voice,speed,half,filt=CAST[w]; loud='!' in x and w!='The radio'
        ps=sounds(x); how=speed*(1.07 if loud else 1)*2**(-half/12); raw='/tmp/tts/raw/'+hashlib.sha256(f'{ps}{how}{voice.sum():.4f}'.encode()).hexdigest()[:16]+'.npy'; os.makedirs('/tmp/tts/raw',exist_ok=True)
        if not os.path.exists(raw): np.save(raw,speak(ps,voice,how))
        a=trim(np.load(raw)); wav=f'{out}/{k}.wav'; sf.write(wav,a,R)
        rate=int(R*2**(half/12)); chain=[f'asetrate={rate}',f'aresample={R}'] if half else []
        if filt: chain+=['apad=pad_dur=0.9' if 'aecho' in filt else 'anull',filt]
        mp=f'{out}/{k}.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af',','.join(chain+['anull']),f'{out}/{k}.2.wav'],check=True)
        b,_=sf.read(f'{out}/{k}.2.wav'); act=np.sqrt(np.mean(np.sort(b*b)[len(b)//2:])); b=b*((.17 if loud else .135)/act); m=np.abs(b).max(); b=np.tanh(b*1.0)*.97 if m>.95 else b
        sf.write(f'{out}/{k}.2.wav',b,R); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{out}/{k}.2.wav','-ac','1','-b:a','64k','-codec:a','libmp3lame',mp],check=True)
        os.remove(wav); os.remove(f'{out}/{k}.2.wav'); R_[k]={'who':w,'text':x,'seconds':round(len(b)/R,3),'talk':round(len(a)/R/(2**(half/12)),3)}
    json.dump(R_,open(f'{out}/voices.json','w'),ensure_ascii=False,indent=0); print(len(R_),round(sum(v['seconds'] for v in R_.values())),'s',sum(os.path.getsize(f'{out}/{k}.mp3') for k in R_)//1024,'KB')
def h(w,x): return 'say-'+hashlib.sha256(f'{w}: {x}'.encode()).hexdigest()[:8]
if __name__=='__main__':
    if sys.argv[1]=='words':
        for w,x in lines(sys.argv[2]):
            try: print(w,'|',x,'|',sounds(x))
            except SystemExit as e: print(e)
    else: main(*sys.argv[1:3])
