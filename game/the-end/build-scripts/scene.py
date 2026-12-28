"""Helpers of the builders: scenes as they are saved, figures, talks. Everything ends up in ordinary project files; `retro32 check` says whether they are right."""
import json,os,shutil,copy,math
def yaw(t): return [0,round(math.sin(t/2),5),0,round(math.cos(t/2),5)]
def thin(keys,tol):
    """leaves out the keys that a straight line between the others says as well"""
    if len(keys)<3: return keys
    keep={0,len(keys)-1};todo=[(0,len(keys)-1)]
    while todo:
        a,b=todo.pop()
        if b-a<2: continue
        (t0,v0),(t1,v1)=keys[a][:2],keys[b][:2];d=(v1-v0)/(t1-t0) if t1>t0 else 0;w,i=max((abs(keys[q][1]-v0-d*(keys[q][0]-t0)),q) for q in range(a+1,b))
        if w>tol: keep.add(i);todo+=[(a,i),(i,b)]
    return [keys[i] for i in sorted(keep)]
MAIN=('Youssef','Rania','Herald','Echo','Dancer','Perpetua','Writer','Father','Older','Boy','Siltbound','Oracle','Monica')
def lighter(entities,far=.028,close=.012):
    a=b=0;memo={}
    for e in entities:
        p=e['components'].get('AnimationPlayer')
        if not p: continue
        k=close if e['name'].startswith(MAIN) and 'in the water' not in e['name'] else far
        for n,c in p['clips'].items():
            out=[]
            for t in c['tracks']:
                q=t['keys'];a+=len(q)
                if len(q)>2 and all(len(x)==2 and isinstance(x[1],(int,float)) for x in q): t['keys']=[[min(round(x,3),c['duration']),round(y,3)] for x,y in thin(q,k if 'rotation' in t['property'] else k*.4)]
                b+=len(t['keys'])
                if len(t['keys'])==2 and t['keys'][0][1]==t['keys'][1][1]: t['keys']=t['keys'][:1]
    return a,b
class Scene:
    def __init__(s,id,name,environment,look,fade=1.4): s.d={'id':id,'name':name,'environment':environment,'look':look,'fade':{'seconds':fade,'color':'#05060c'},'entities':[]};s.n=0
    @classmethod
    def read(c,p): s=c.__new__(c);s.d=json.load(open(p));s.n=max(e['id'] for e in s.d['entities']);return s
    @property
    def all(s): return s.d['entities']
    def find(s,name,mesh=None): return next(e for e in s.all if e['name']==name)
    def add(s,name,parent=None,**c):
        s.n+=1;e={'id':s.n,'name':name}
        if parent: e['parent']=parent
        e['components']=c;s.all.append(e);return s.n
    def at(s,name,p): return s.add(name,Transform3D={'position':list(p)})
    def lamp(s,name,p,color,range,intensity): return s.add(name,Transform3D={'position':list(p)},Light={'kind':'lamp','color':color,'range':range,'intensity':intensity})
    def mesh(s,name,p,mesh,texture=None,turn=0,scale=None,parent=None,**m):
        t={'position':list(p)}
        if turn: t['rotation']=yaw(turn)
        if scale: t['scale']=[scale]*3 if isinstance(scale,(int,float)) else list(scale)
        return s.add(name,parent,Transform3D=t,MeshRenderer={'mesh':mesh,**({'texture':texture} if texture else {}),**m})
    def wall(s,name,p,size): return s.add(name,Transform3D={'position':list(p)},Collider3D={'shape':'box','size':list(size)})
    def script(s,name,script,p=(0,0,0),**props): return s.add(name,Transform3D={'position':list(p)},Script={'script':script,**({'props':props} if props else {})})
    def drop(s,want):
        """takes away what `want` says, and all that hangs on it"""
        gone=set()
        for e in s.all:
            if e.get('parent') in gone or (e.get('parent') is None and want(e)): gone.add(e['id'])
        s.d['entities']=[e for e in s.all if e['id'] not in gone];return len(gone)
    def take(s,src,name,new=None,p=None,turn=None,clips=None,moves=None,script=None,props=None,free=False,scale=None,body=None,parent=None):
        """copies a figure or a thing with all its parts out of another scene. `moves`: where its movements come from; `free`: without a body that bumps into things"""
        root=next(e for e in src.all if e['name']==name and e.get('parent') is None);ids={};out=[]
        for e in src.all:
            if e is root or e.get('parent') in ids:
                s.n+=1;ids[e['id']]=s.n;q=copy.deepcopy(e);q['id']=s.n
                if e is not root: q['parent']=ids[e['parent']]
                elif parent: q['parent']=parent
                out.append(q)
        r=out[0];c=r['components'];r['name']=new or name;t=c.get('Transform3D') or ({} if 'Transform2D' in c else c.setdefault('Transform3D',{'position':[0,0,0]}))
        if p is not None: t['position']=list(p)
        if turn is not None: t['rotation']=yaw(turn)
        if scale: t['scale']=[scale]*3
        if 'AnimationPlayer' in c:
            a=c['AnimationPlayer'];have=dict(moves or {}) if moves is not None else a['clips']
            if moves is not None: have={**a['clips'],**moves}
            if clips: a['clips']={k:copy.deepcopy(have[k]) for k in clips};a['clip']=clips[0]
        c.pop('Script',None)
        if script: c['Script']={'script':script,**({'props':props} if props else {})}
        if free: [c.pop(k,None) for k in('Collider3D','CharacterController3D','Tags')]
        if body:
            for q in out:
                if q['name']=='Body': q['components']['MeshRenderer'].update(body)
        s.d['entities']+=out;return r['id']
    def below(s,id,name):
        """the part of that name below a figure"""
        ids={id}
        for e in s.all:
            if e.get('parent') in ids:
                ids.add(e['id'])
                if e['name']==name: return e['id']
        raise KeyError(name)
    def camera(s,eye,offset,look,fov,near=.12,far=400,p=(0,2,5)): s.add('Camera',Transform3D={'position':list(p)},Camera3D={'follow':eye,'offset':list(offset),'lookOffset':list(look),'fovY':fov,'near':near,'far':far},Tags=['main-camera'])
    def line(s,name,y,script=None,tint='#ffffff'): s.add(name,Transform2D={'position':[480,y],'scale':[2,2]},Text2D={'atlas':'letters','text':' ','align':'center','valign':'middle','space':'screen','tint':tint,'shadow':'#0a0818'},**({'Script':{'script':script}} if script else {}))
    def talk(s,lab): s.take(lab,'Talk')
    def words(s,lab):
        """what the hint, the call and the talk are shown with"""
        s.talk(lab);s.line('Prompt',500,'prompt');s.line('Caption',70,'caption','#ffd8a0')
    def cue(s,name,p,says,once,**props): s.script('Cue '+name,'cue',p,says=says,once=once,**props)
    def save(s,out):
        for e in s.all:
            if e['name']=='Youssef' and e['components']['Transform3D']['position'][1]==0: e['components']['Transform3D']['position'][1]=.06  # his feet reach a little below him: at 0 he starts inside the floor and falls
        print(s.d['id'],'keys',*lighter(s.all),end=' · ');json.dump(s.d,open(f"{out}/scenes/{s.d['id']}.json",'w'),ensure_ascii=False)
class Game:
    def __init__(g,out,base,labs):
        shutil.copytree(base,out);g.out=out;g.gone=set();g.j=json.load(open(out+'/project.json'));os.makedirs(out+'/dialogues',exist_ok=True)
        for lab in labs:
            j=json.load(open(lab+'/project.json'));have={a['id'] for a in g.j['assets']}
            for a in j['assets']:
                if a['id'] in have or a['id'] in('youssef10','youssef10-image-0'): continue
                g.j['assets'].append(a);f=j['files'].get(a.get('source',''))
                if f: g.j['files'][a['source']]=f
            for d,_,fs in os.walk(lab+'/assets'):
                for f in fs:
                    q=os.path.join(d,f);t=out+q[len(lab):];os.makedirs(os.path.dirname(t),exist_ok=True)
                    if not os.path.exists(t) and 'youssef10' not in q: shutil.copy(q,t)
            v={w['id'] for w in g.j['variables']};g.j['variables']+=[w for w in j['variables'] if w['id'] not in v]
            if 'story' in g.j:
                for k,l in j['story'].items(): g.j['story'][k]+=[x for x in l if (x if isinstance(x,str) else x['id']) not in [(y if isinstance(y,str) else y['id']) for y in g.j['story'][k]]]
            else: g.j['story']=j['story']
            for f in os.listdir(lab+'/dialogues'): shutil.copy(lab+'/dialogues/'+f,out+'/dialogues/'+f)
    def script(g,id,path=None,text=None):
        s=text if text is not None else open(path).read();open(f'{g.out}/scripts/{id}.ts','w').write(s)
        if not any(a['id']==id for a in g.j['assets']): g.j['assets'].append({'id':id,'kind':'script','source':f'scripts/{id}.ts'})
    def swap(g,id,*prs):
        p=f'{g.out}/scripts/{id}.ts';s=open(p).read()
        for a,b in prs:
            assert a in s,(id,a[:90]);s=s.replace(a,b)
        open(p,'w').write(s)
    def variable(g,id,type,start,label): 
        if not any(v['id']==id for v in g.j['variables']): g.j['variables'].append({'id':id,'type':type,'start':start,'label':label})
    def look(g):
        """the box of the talks: dark glass with a thin line, in place of the plain one of the engine"""
        import hashlib;from PIL import Image,ImageDraw
        k='assets/dialogue-look.png';I=Image.new('RGBA',(456,81),(0,0,0,0));d=ImageDraw.Draw(I)
        for y in range(62): d.line((0,y,455,y),fill=(10,10,18,int(150+70*y/61)))
        d.line((0,0,455,0),fill=(226,190,130,200));d.rectangle((0,63,239,80),fill=(12,12,22,214));d.line((0,63,0,80),fill=(226,190,130,255));d.line((1,63,1,80),fill=(226,190,130,255))
        for i in range(5): d.line((241+i,63+i,249-i,63+i),fill=(226,190,130,230))
        t=g.out+'/x.png';I.save(t);b=open(t,'rb').read();h=hashlib.sha256(b).hexdigest()[:32];os.replace(t,f'{g.out}/assets/{h}.png');g.j['files'][k]=h
    def prune(g):
        """takes out what no scene, no script and no talk names"""
        import re;t=' '.join(open(f'{g.out}/{d}/{f}').read() for d in('scenes','scripts','dialogues') for f in os.listdir(f'{g.out}/{d}') if f.rsplit('.',1)[0] not in g.gone)
        names=set(re.findall(r"[A-Za-z0-9_-]+",t));keep=[a for a in g.j['assets'] if a['id'] in names|{'letters','motes','box','ball','plane','round','dialogue-look'}];n=len(g.j['assets']);g.j['assets']=keep
        src={a.get('source') for a in keep};g.j['files']={k:v for k,v in g.j['files'].items() if k in src or k.startswith('assets/dialogue')};have=set(g.j['files'].values())
        for d,_,fs in os.walk(g.out+'/assets'):
            for f in fs:
                if f.split('.')[0] not in have: os.remove(os.path.join(d,f))
        for f in os.listdir(g.out+'/scripts'):
            if 'scripts/'+f not in src: os.remove(f'{g.out}/scripts/{f}')
        g.j['variables']=[v for v in g.j['variables'] if v['id'] in names or v['id'][:5] in('fire_','toy_1','toy_2','toy_3')];g.j['texts']={k:v for k,v in g.j['texts'].items() if k in names}
        print('assets',n,'kept',len(keep),'files',len(have))
    def save(g): json.dump(g.j,open(g.out+'/project.json','w'),ensure_ascii=False,indent=1)
