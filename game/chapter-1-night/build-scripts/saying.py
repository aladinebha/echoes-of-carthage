"""The spoken lines of the project (tools/voices.py has made them): one list for each scene in game/voices-<scene>.ts, the recordings as sounds, and the words of the films with their voice."""
import sys,json,os,re,glob,hashlib,shutil
sys.path.insert(0,'/root/r32scripts/night/tools')
from lines import lines,FILM
HERE='/root/r32scripts/night'; MADE=HERE+'/voices'; SCENES=('avenue','gate','beneath','chamber','surface')
key=lambda w,x: 'say-'+hashlib.sha256(f'{w}: {x}'.encode()).hexdigest()[:8]
def lists():
    """Before the scripts are copied: which line of a scene has which recording, and how long that is."""
    V=json.load(open(MADE+'/voices.json'))
    for n in SCENES:
        t=f"/** Made by saying.py out of the recordings: whose words these are, the sound, and its seconds. */\nexport const VOICES: Readonly<Record<string, readonly [sound: string, seconds: number]>> = {{\n"
        for w,x in lines(None,HERE+'/game',(n,)):
            k=key(w,x)
            if k not in V: raise SystemExit(f'nobody has spoken: {w}: {x}')
            t+=f"  {json.dumps(f'{w}: {x}',ensure_ascii=False)}: ['{k}', {V[k]['talk']:.2f}],\n"
        open(f'{HERE}/game/voices-{n}.ts','w').write(t+'};\n')
def put(OUT):
    V=json.load(open(MADE+'/voices.json')); j=json.load(open(OUT+'/project.json')); used=set()
    for n in j['scenes']:
        if n in SCENES: used|={key(w,x) for w,x in lines(None,HERE+'/game',(n,))}
    for f in sorted(glob.glob(OUT+'/cinematics/*.json')):
        d=json.load(open(f)); T=d['tracks']; words=next((t for t in T if t['id']=='words'),None)
        if not words: continue
        S=next((t for t in T if t['type']=='sound'),None)
        if not S: S={'id':'sounds','type':'sound','items':[]}; T.append(S)
        I=words['items']
        for a,b in zip(I,I[1:]+[None]):
            k=key(FILM[a['who']],a['text']); used.add(k); need=V[k]['talk']+.15; a['seconds']=round(max(a['seconds'],need),2); S['items'].append({'time':a['time'],'sound':k})
            if b and a['time']+a['seconds']>b['time']-.03: a['seconds']=round(b['time']-.03-a['time'],2)
            if b and a['time']+need>b['time']+.2: print(f"{d['id']}: {a['text']!r} takes {need:.1f} s and the next one begins after {b['time']-a['time']:.1f}")
        S['items'].sort(key=lambda i:i['time']); json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
    for k in sorted(used):
        b=open(f'{MADE}/{k}.mp3','rb').read(); h=hashlib.sha256(b).hexdigest()[:32]; open(f'{OUT}/assets/{h}.mp3','wb').write(b); j['files'][f'assets/{k}.mp3']=h
        j['assets'].append({'id':k,'kind':'sound','source':f'assets/{k}.mp3','group':'voice','seconds':V[k]['seconds']})
    json.dump(j,open(OUT+'/project.json','w'),ensure_ascii=False,indent=1); print(len(used),'spoken lines')
