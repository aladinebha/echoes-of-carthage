"""The spoken lines of the project (tools/voices.py has made them): one list for each scene in game/voices-<scene>.ts, the recordings as sounds, and the words of the films with their voice."""
import sys,json,os,re,glob,hashlib,shutil
sys.path.insert(0,'/root/r32scripts/night/tools')
from lines import lines,FILM
HERE='/root/r32scripts/night'; MADE=HERE+'/voices'; SCENES=('avenue','gate','beneath','chamber','surface')
key=lambda w,x: 'say-'+hashlib.sha256(f'{w}: {x}'.encode()).hexdigest()[:8]
ANY='say-66a11b95' # stands in for whatever is not recorded yet, while something is tried out (DRAFT=1)
def spoken(v,l):
    """Which recording a line has in a language, and its length: English stands in as long as there is no Tunisian one (PART=1 allows that)."""
    if l=='tn' and 'tnseconds' in v[1]: return v[0].replace('say-','tn-'),v[1].get('tntalk',1)
    if 'seconds' not in v[1] and os.environ.get('DRAFT'): return ANY,.6
    if l=='tn' and not os.environ.get('PART') and not os.environ.get('DRAFT'): raise SystemExit(f'no Tunisian recording: '+v[1]['text'])
    if 'seconds' not in v[1]: raise SystemExit(f'no English recording: '+v[1]['text'])
    return v[0],v[1].get('talk',1)
def share():
    """How many lines there are in Tunisian, and how many lines there are"""
    V=json.load(open(MADE+'/voices.json')); return sum('tnseconds' in v for v in V.values()),len(V)
def lists():
    """Before the scripts are copied: which line of a scene has which recording, and how long that is."""
    V=json.load(open(MADE+'/voices.json'))
    for n in SCENES:
        t=f"import type {{ Spoken }} from './stage';\n\n/** Made by saying.py out of the recordings: whose words these are, the sound and its seconds, in English and in Tunisian. */\nexport const VOICES: Readonly<Record<string, Spoken>> = {{\n"
        for w,x in lines(None,HERE+'/game',(n,)):
            k=key(w,x)
            if k not in V: raise SystemExit(f'nobody has spoken: {w}: {x}')
            (a,b),(c,d)=spoken((k,V[k]),'say'),spoken((k,V[k]),'tn'); t+=f"  {json.dumps(f'{w}: {x}',ensure_ascii=False)}: ['{a}', {b:.2f}, '{c}', {d:.2f}],\n"
        open(f'{HERE}/game/voices-{n}.ts','w').write(t+'};\n')
def put(OUT):
    V=json.load(open(MADE+'/voices.json')); j=json.load(open(OUT+'/project.json')); used=set()
    for n in j['scenes']:
        if n in SCENES: used|={key(w,x) for w,x in lines(None,HERE+'/game',(n,))}
    for f in sorted(glob.glob(OUT+'/cinematics/*.json')):
        first=json.load(open(f))
        for l in ('say','tn'): # once with English voices, once with Tunisian ones
            d=json.loads(json.dumps(first)); T=d['tracks']; words=next((t for t in T if t['id']=='words'),None); g=f
            if l=='tn': d['id']+='-tn'; d['name']=d.get('name',d['id'])+', Tunisian'; g=f[:-5]+'-tn.json'; j['cinematics'].append(d['id'])
            if words:
                S=next((t for t in T if t['type']=='sound'),None)
                if not S: S={'id':'sounds','type':'sound','items':[]}; T.append(S)
                I=words['items']
                for a,b in zip(I,I[1:]+[None]):
                    k=key(FILM[a['who']],a['text']); used.add(k); n,need=spoken((k,V[k]),l); need+=.15; a['seconds']=round(max(a['seconds'],need),2); S['items'].append({'time':a['time'],'sound':n})
                    if b and a['time']+a['seconds']>b['time']-.03: a['seconds']=round(b['time']-.03-a['time'],2)
                    if b and a['time']+need>b['time']+.2: print(f"{d['id']}: {a['text']!r} takes {need:.1f} s and the next one begins after {b['time']-a['time']:.1f}")
                S['items'].sort(key=lambda i:i['time'])
            json.dump(d,open(g,'w'),ensure_ascii=False,indent=1)
    if os.environ.get('DRAFT'): used.add(ANY)
    for k in sorted(used):
        for n,sec in ((k,'seconds'),(k.replace('say-','tn-'),'tnseconds')):
            if sec not in V[k]: continue
            b=open(f'{MADE}/{n}.mp3','rb').read()
            h=hashlib.sha256(b).hexdigest()[:32]; open(f'{OUT}/assets/{h}.mp3','wb').write(b); j['files'][f'assets/{n}.mp3']=h
            j['assets'].append({'id':n,'kind':'sound','source':f'assets/{n}.mp3','group':'voice','seconds':V[k][sec]})
    json.dump(j,open(OUT+'/project.json','w'),ensure_ascii=False,indent=1); print(len(used),'spoken lines in two languages')
