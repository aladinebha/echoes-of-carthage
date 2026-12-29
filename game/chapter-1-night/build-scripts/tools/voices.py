"""tools/voices.py: the recordings as the game plays them. tools/record.py speaks the lines (tools/lines.json) into raw-en/ and raw-tn/ ; here each person gets a room round the voice, all get the same loudness, and voices/ is filled:
say-<key>.mp3 in English, tn-<key>.mp3 in Tunisian, voices.json with the seconds. `python3 -I tools/voices.py [folder with raw-en and raw-tn]`"""
import sys,json,os,subprocess,hashlib
from concurrent.futures import ThreadPoolExecutor
H='/root/r32scripts/night'; RAW=sys.argv[1] if len(sys.argv)>1 else '/tmp/vox'; OUT=H+'/voices'; B='highpass=f=70,'
# (half tones, effect, how much longer it rings)
FX={'The radio':(0,'highpass=f=420,lowpass=f=2900,acompressor=threshold=.05:ratio=8:makeup=4,acrusher=bits=9:mix=.3:mode=log:aa=1',0),
 'The Herald':(-1.5,'bass=g=4:f=130,aecho=.9:.7:70|190:.22|.14',0.9),
 'The Keeper':(-1,B+'lowpass=f=6500,chorus=.6:.9:38|52:.3|.25:.28|.4:1.6|2.1,aecho=.8:.7:90|210|430:.35|.25|.18',0.9),
 'Voices':(-3,B+'chorus=.8:.9:24|37:.4|.35:.25|.4:1.4|1.8,aecho=.9:.7:140|310:.25|.16',0.9),
 'The older Youssef':(-2.5,B+'lowpass=f=3200,chorus=.7:.9:45|60:.3|.25:.25|.4:2|2.3,aecho=.8:.7:110|260:.3|.22',0.9)}
def seconds(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def one(job):
    o,l=job; k=hashlib.sha256(f"{o['who']}: {o['en']}".encode()).hexdigest()[:8]; raw=f'{RAW}/raw-{l}/{k}.wav'
    if not os.path.exists(raw): return o,l,k,None
    half,fx,ring=FX.get(o['who'],(0,B+'acompressor=threshold=.12:ratio=2.5:attack=8:release=120:makeup=1.3',0)); q=2**(half/12); loud='!' in o['en'] and o['who']!='The radio'
    chain=([f'asetrate={int(48000*q)}','aresample=48000'] if half else [])+([f'apad=pad_dur={ring}'] if ring else [])+[fx,f'loudnorm=I={-17 if loud else -19}:TP=-1.5:LRA=11','aresample=44100','afade=t=in:d=0.006']
    f=f"{OUT}/{'say' if l=='en' else 'tn'}-{k}.mp3"; subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',','.join(chain),'-ac','1','-b:a','80k','-codec:a','libmp3lame',f],check=True)
    return o,l,k,(round(seconds(f),3),round(max(.3,seconds(raw)/q-.08),3))
J=json.load(open(H+'/tools/lines.json')); V={}; miss=[]
with ThreadPoolExecutor(3) as P:
    for o,l,k,r in P.map(one,[(o,l) for o in J for l in('en','tn')]):
        v=V.setdefault('say-'+k,{'who':o['who'],'text':o['en'],'tn':o['tn']})
        if r is None: miss.append((l,k)); continue
        v['seconds' if l=='en' else 'tnseconds'],v['talk' if l=='en' else 'tntalk']=r
json.dump(V,open(OUT+'/voices.json','w'),ensure_ascii=False,indent=0); print(len(V),'lines; without a recording:',len(miss)); print({l:round(sum(v.get(k,0) for v in V.values())) for l,k in(('en','talk'),('tn','tntalk'))},'s')
