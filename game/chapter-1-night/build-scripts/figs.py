"""python3 -I figs.py: puts the movements that chapter 1 uses into the figures that are there already, each cut to the part that is used. The way that the hips go
over the ground is taken out and written into roots.json (metres of the figure's own size, 30 for a second): the game moves the figure by it."""
import json,struct,sys,os
import numpy as np
sys.path.insert(0,'/root/r32scripts/act')
from clips import load,q2m
W='/home/user/meshy-work'
FPS=30
def acc(j,blob,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
    return np.frombuffer(blob,'<f4',a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k).copy()
class Source:
    """All movements of a file, as functions of the time."""
    def __init__(s,p):
        s.j,s.blob=load(p); s.names=[n.get('name') for n in s.j['nodes']]; s.moves={a.get('name'):a for a in s.j['animations']}
    def take(s,name,times):
        a=s.moves[name] if name else max(s.moves.values(),key=lambda a:max(s.j['accessors'][x['input']]['max'][0] for x in a['samplers']))
        out={}
        for c in a['channels']:
            sm=a['samplers'][c['sampler']]; t=acc(s.j,s.blob,sm['input'])[:,0]; v=acc(s.j,s.blob,sm['output']); path=c['target']['path']
            if path=='scale': continue
            if path=='rotation':
                for k in range(1,len(v)):
                    if (v[k]*v[k-1]).sum()<0: v[k]*=-1
            w=np.stack([np.interp(times,t,v[:,k]) for k in range(v.shape[1])],-1)
            if path=='rotation': w/=np.linalg.norm(w,axis=-1,keepdims=True)
            out[(s.names[c['target']['node']],path)]=w
        return out,max(s.j['accessors'][x['input']]['max'][0] for x in a['samplers'])
def smooth(y,k=2):
    p=np.pad(y,(k,k),mode='edge'); return np.convolve(p,np.ones(2*k+1)/(2*k+1),'valid')
def build(fig,base,clips,out,grip=None):
    j,blob=load(base); d=bytearray(blob[:j['buffers'][0]['byteLength']]); own=Source(base); names=own.names; index={n:i for i,n in enumerate(names)}
    arm=next(n for n in j['nodes'] if n.get('children') and index['Hips'] in n['children']); unit=(arm.get('scale') or [1,1,1])[0]
    finger=lambda n:any(x in n for x in ('Thumb','Pinky','Ring','Middle','Index')) or n.endswith('Hand_End')
    if grip:
        pose,_=own.take(grip,np.array([0.0]))
        for (n,path),v in pose.items():
            if path=='rotation' and finger(n): j['nodes'][index[n]]['rotation']=[float(x) for x in v[0]]
    def put(arr,typ):
        a=np.asarray(arr,'<f4')
        while len(d)%4: d.append(0)
        j['bufferViews'].append({'buffer':0,'byteOffset':len(d),'byteLength':a.nbytes}); d.extend(a.tobytes())
        q={'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(a),'type':typ}
        if typ=='SCALAR': q['min']=[float(a.min())]; q['max']=[float(a.max())]
        j['accessors'].append(q); return len(j['accessors'])-1
    anims=[]; roots={}; rises={}
    for name,(src,t0,t1,how) in clips.items():
        s,move=(own,src[4:]) if src.startswith('old:') else (Source(f'{W}/act/{src}.anim.glb'),None)
        _,end=s.take(move,np.array([0.0])); t1=min(end,t1 or end); n=max(1,round((t1-t0)*FPS)); times=np.linspace(t0,t1,n+1)
        v,_=s.take(move,times); hips=v[('Hips','translation')]; rest=np.array(j['nodes'][index['Hips']]['translation'])
        # hips of another file can lie in other units
        src_unit=(next((x for x in s.j['nodes'] if x.get('children') and s.names.index('Hips') in x['children']),{}).get('scale') or [1,1,1])[0]
        hips=hips*(src_unit/unit)
        x,z=smooth(hips[:,0]),smooth(hips[:,2])
        if 'root' in how: # it goes over the ground: the game does that
            roots[name]=[[round(float((a-x[0])*unit),3),round(float((b-z[0])*unit),3)] for a,b in zip(x,z)]
            hips[:,0]+=rest[0]-x; hips[:,2]+=rest[2]-z
        elif 'drift' in how: # a run that goes forward all the time: the same without it, so that it can go on for ever
            k=np.linspace(0,1,len(times)); roots[name]=[[0,0],[round(float((hips[-1,0]-hips[0,0])*unit),3),round(float((hips[-1,2]-hips[0,2])*unit),3)]]
            hips[:,0]-=k*(hips[-1,0]-hips[0,0]); hips[:,2]-=k*(hips[-1,2]-hips[0,2]); hips[:,0]+=rest[0]-hips[:,0].mean(); hips[:,2]+=rest[2]-hips[:,2].mean()
        else: hips[:,0]+=rest[0]-x.mean(); hips[:,2]+=rest[2]-z.mean()
        if 'lift' in how: # it climbs out of something: how high it already is, for the game
            y=smooth(hips[:,1],4); up=np.maximum.accumulate(np.clip(y-rest[1],0,None)); rises[name]=[round(float(a*unit),3) for a in up-up[-1]]; hips[:,1]-=up
        elif 'air' in how: # the game says how high it is
            y=smooth(hips[:,1],3); hips[:,1]+=rest[1]*.97-y
        elif 'level' in how: hips[:,1]=np.minimum(hips[:,1],rest[1]*1.02)
        v[('Hips','translation')]=hips; ti=put(times-times[0],'SCALAR'); S=[];C=[]
        for (nm,path),val in v.items():
            if nm not in index or (path=='translation' and nm!='Hips') or finger(nm) and grip: continue
            still=np.abs(val-val[0]).max()<1e-4
            S.append({'input':ti if not still else put([0.0],'SCALAR'),'interpolation':'LINEAR','output':put(val if not still else val[:1],'VEC4' if path=='rotation' else 'VEC3')})
            C.append({'sampler':len(S)-1,'target':{'node':index[nm],'path':path}})
        anims.append({'name':name,'samplers':S,'channels':C}); print(fig,name,f'{times[-1]-times[0]:.2f}s',len(C),'way',roots.get(name,[[0,0]])[-1])
    j['animations']=anims
    while len(d)%4: d.append(0)
    # what the old movements left behind goes
    used=set()
    for m in j['meshes']:
        for p in m['primitives']: used|=set(p['attributes'].values())|({p['indices']} if 'indices' in p else set())
    for s in j.get('skins',[]): used|={s['inverseBindMatrices']}
    for a in anims: used|={x[k] for x in a['samplers'] for k in('input','output')}
    views={j['accessors'][i]['bufferView'] for i in used}|{im['bufferView'] for im in j.get('images',[]) if 'bufferView' in im}
    nd=bytearray(); vm={}; nv=[]
    for i in sorted(views):
        w=dict(j['bufferViews'][i])
        while len(nd)%4: nd.append(0)
        o=len(nd); nd+=d[w.get('byteOffset',0):w.get('byteOffset',0)+w['byteLength']]; w['byteOffset']=o; vm[i]=len(nv); nv.append(w)
    am={}; na=[]
    for i in sorted(used): q=dict(j['accessors'][i]); q['bufferView']=vm[q['bufferView']]; am[i]=len(na); na.append(q)
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes']={k:am[v] for k,v in p['attributes'].items()}
            if 'indices' in p: p['indices']=am[p['indices']]
    for s in j.get('skins',[]): s['inverseBindMatrices']=am[s['inverseBindMatrices']]
    for a in anims:
        for x in a['samplers']: x['input']=am[x['input']]; x['output']=am[x['output']]
    for im in j.get('images',[]):
        if 'bufferView' in im: im['bufferView']=vm[im['bufferView']]
    while len(nd)%4: nd.append(0)
    j['accessors']=na; j['bufferViews']=nv; j['buffers'][0]['byteLength']=len(nd); t=json.dumps(j,separators=(',',':')).encode(); t+=b' '*(-len(t)%4)
    open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(nd))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(nd),0x004E4942)+bytes(nd)); print(out,len(anims),os.path.getsize(out)); RISES[fig]=rises; return roots
H='root'; RISES={}
HERO={
 'calm':('old:calm',0,None,''),'walk':('old:walk',0,None,''),'run':('old:run',0,None,''),
 'ready':('hero-89',0,None,''),'sprint':('hero-509',0,None,'drift'),
 'fore':('hero-21',0,None,''),'back':('hero-20',0,None,''),'left':('hero-9',0,None,''),'right':('hero-10',0,None,''),
 'l1':('hero-105',.37,1.2,H),'l2':('hero-105',1.13,1.95,H),'l3':('hero-105',1.9,3.3,H),
 'launch':('hero-92',.9,2.05,H),'sweep':('hero-242',.35,1.8,H),'chop':('hero-4',.3,2.3,H),'leap':('hero-238',.35,1.75,H),'thrust':('hero-240',.25,2.0,H),
 'air1':('hero-238',.43,1.15,H+' air'),'air2':('hero-202',1.9,2.8,H+' air'),'plunge':('hero-102',.62,1.75,H+' level'),'finish':('hero-102',.15,2.5,H),
 'counter':('hero-219',.15,1.25,H),'guard':('hero-147',.5,1.4,''),
 'roll':('hero-158',.2,1.83,H),'spin':('hero-384',0,1.17,H),'hop':('hero-162',0,.95,H),
 'jump':('hero-466',.28,.85,H+' air'),'fall':('hero-466',.8,1.1,H+' air'),'land':('hero-466',1.15,1.87,H),
 'hurt':('old:hit',0,1.1,H),'down':('hero-187',0,None,H),'up':('hero-100',3.6,6.6,H),'vault':('hero-428',0,None,H),
 'climb':('old:climb',0,None,''),'hang':('old:hang',0,None,''),'pick':('old:pick',0,3.6,''),'kneel':('old:kneel',0,None,''),
}
SILT={
 'idle':('old:idle',0,None,''),'walk':('old:walk',0,None,''),'drag':('silt-113',0,None,''),'run':('silt-16',0,None,''),
 'slam':('old:slam',0,None,H),'chop':('old:chop',0,None,H),'swipe':('silt-97',.3,2.0,H),'wild':('silt-99',.3,3.2,H),
 'hit':('old:hit',0,None,H),'flinch':('silt-156',0,None,H),'fall':('old:fall',0,None,H),'thrown':('silt-7',0,None,H+' air'),'down':('silt-187',0,None,H),'up':('silt-100',3.6,6.6,H),
 'climb':('silt-435',.55,3.3,H+' lift'),
 'scream':('silt-386',0,None,''),'shock':('silt-172',0,2.4,''),'hop':('silt-162',0,.95,H),
}
HERALD={
 'idle':('old:idle',0,None,''),'walk':('old:walk',0,None,''),'charge':('herald-510',0,None,'drift'),
 'two':('herald-92',.2,2.6,H),'wait':('herald-128',0,None,H),'wave':('old:slam',0,None,H),'leap':('herald-102',.2,2.6,H),'sweep':('old:sweep',0,None,H),'slash':('old:slash',0,None,H),'thrust':('herald-240',.2,2.2,H),'jump':('herald-238',.3,2.0,H),
 'call':('herald-125',0,None,''),'cast':('old:cast',0,None,''),'hit':('herald-179',0,None,H),'back':('herald-543',0,None,H),'pain':('herald-391',0,None,''),'shock':('herald-172',0,2.6,''),'down':('herald-187',0,None,H),'up':('herald-100',3.6,6.6,H),'fall':('old:fall',0,None,H),
}
if __name__=='__main__':
    o=f'{W}/night'; os.makedirs(o,exist_ok=True); R={}
    R['youssef']=build('youssef',f'{W}/stand/youssef7-moves.glb',HERO,f'{o}/youssef-moves.glb',grip='idle')
    R['silt']=build('silt',f'{W}/silt-moves.glb',SILT,f'{o}/silt-moves.glb')
    R['herald']=build('herald',f'{W}/stand/herald-moves.glb',HERALD,f'{o}/herald-moves.glb')
    json.dump(R,open(f'{o}/roots.json','w'))
    flat=lambda v:'[ '+', '.join(str(x) for p in v for x in (p if isinstance(p,list) else [p])).replace('-0.0,','0,')+' ]'
    t='''/**
 * The way of each movement over the ground, 30 times a second: to the side and ahead, in metres of the figure's own size. Written by figs.py out of
 * the movements themselves; the figures play them on the spot, and the game moves them by this.
 */
export const WAY: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> = {
'''
    for f,m in R.items(): t+=f'  {f}: {{\n'+''.join(f"    '{k}': {flat(v)},\n" for k,v in m.items())+'  },\n'
    t+='''};

/** How far below the ground somebody still is who climbs out of something, 30 times a second. */
export const RISE: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> = {
'''
    for f,m in RISES.items():
        if m: t+=f'  {f}: {{\n'+''.join(f"    '{k}': {flat(v)},\n" for k,v in m.items())+'  },\n'
    open('/root/r32scripts/night/roots.new.ts','w').write(t+'};\n')
