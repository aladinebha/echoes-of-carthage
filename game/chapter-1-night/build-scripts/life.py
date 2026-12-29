"""Who and what moves in the city at night: people who walk, people in the cafés, cars, a metro; and what comes out of the ground"""
import numpy as np
from base import *
KINDS={'young':('Walker 1','Sitting 5','Listening 5'),'mother':('Walker 2','Sitting 4',None),'clerk':('Walker 3','Sitting 3',None),'friend':('Walker 4','Sitting 9','Listening 3'),'student':('Walker 5','Sitting 6','Listening 1'),'oldman':('Walker 6','Sitting 1','Listening 2'),'vendor':('Walker 7','Sitting 7','Listening 4')}
class Life:
    def __init__(t,s,g,town): t.s,t.g,t.av,t.R=s,g,town.av,np.random.RandomState(23); t.many=0; t.ev=town.ev
    def person(t,kind,name,x,z,turn,clips,y=0,to=70):
        """somebody out of the first version of the avenue, with fewer triangles. clips: which of walk, sit, idle"""
        src={'walk':KINDS[kind][0],'sit':KINDS[kind][1],'idle':KINDS[kind][2] or KINDS[kind][0]}; moves={}
        for c in clips:
            a=next(e for e in t.av.all if e['name']==src[c])['components']['AnimationPlayer']['clips']; k=c if c in a else 'walk'; moves[c]=copy.deepcopy(a[k])
        r=t.s.take(t.av,src[clips[0]],name,p=(x,y,z),turn=math.radians(turn),clips=list(clips),moves=moves,free=True); t.many+=1
        have={a['id']:a for a in t.g.j['assets']}
        for q in t.s.all:
            if q.get('parent')!=r or 'MeshRenderer' not in q['components']: continue
            m=q['components']['MeshRenderer']; lite='lite-'+kind
            if q['name']=='Body':
                if 'joints' not in have[lite]: have[lite].update({k:v for k,v in have[m['mesh']].items() if k in('joints',)})
                m.update(mesh=lite,range=[0,to],edge=.35,gloss=.25,tint={'vendor':'#8f8a84','oldman':'#b8b4ae'}.get(kind,'#d4d0ca'))
        e=next(e for e in t.s.all if e['id']==r); [c.update(loop=True) for c in e['components']['AnimationPlayer']['clips'].values()]; e['components']['AnimationPlayer']['blend']=.3; return r
    def crowd(t,n):
        ks=list(KINDS); lanes=(3.1,-3.1,1.4,-1.7,19.2,-19.2,-19.9,20.0)
        for i in range(n): x=lanes[i%len(lanes)]; t.person(ks[i%7],f'Passer {i+1}',x+t.R.uniform(-.4,.4),-232+i*(440/n)+t.R.uniform(-6,6),180 if i%2 else 0,['walk'])
    def waiting(t):
        """at the stop"""
        for i,(k,x,z,turn) in enumerate((('student',-117.2,87.2,180),('friend',-118.3,86.9,-120),('clerk',-128.4,96.9,0),('oldman',-113.4,97.2,20))): t.person(k,f'Waiting {i+1}',x,z,turn,['idle','walk'],y=.28)
        for i,k in enumerate(('young','student','clerk')): t.person(k,f'Passenger {i+1}',-108,90.6-60*i,0,['walk'],y=-40)
    def guests(t,terraces,want=26):
        """people in the cafés, on chairs that are there"""
        seats=[]
        for x,z,turn,kind,_ in terraces:
            a=math.radians(turn)
            for u,v,w in json.load(open(f'{G8}/terrace-{kind}.seats.json')): seats.append((x+u*math.cos(a)+v*math.sin(a),z-u*math.sin(a)+v*math.cos(a),turn+w))
        ks=list(KINDS); pick=t.R.permutation(len(seats))[:want]
        for i,q in enumerate(pick): x,z,w=seats[q]; t.person(ks[i%7],f'Guest {i+1}',x,z,w,['sit'],to=45)
    def cars(t,places):
        old={k:next(e for e in t.ev.all if e['components'].get('MeshRenderer',{}).get('mesh')==k)['components']['MeshRenderer'] for k in('taxi3','car3')}
        for i,(kind,x,z,turn,moving) in enumerate(places):
            m=copy.deepcopy(old[kind]); m['range']=[0,26]; n=f'{"Car" if moving else "Parked"} {i+1}'; r=t.s.add(n,Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(turn))}); along=yaw(-math.pi/2) # the models lie along x, with the front at -x: it has to look where the car drives and where its white lamps are (-z)
            t.s.add('Near',r,Transform3D={'position':[0,0,0],'rotation':along},MeshRenderer=m)
            t.s.add('Far',r,Transform3D={'position':[0,0,0],'rotation':along},MeshRenderer={**copy.deepcopy(m),'mesh':'lite-'+kind,'range':[26,240]})
            for q,(c,zz) in enumerate((('#fff0d0',-1.72),('#ff3020',1.72))):
                for sx in(-.56,.56): t.s.add('Lit',r,Transform3D={'position':[sx,.66,zz],'scale':[.3,.16,.05]},MeshRenderer={'mesh':'box','tint':c,'unlit':True,**({'glow':'white','glowStrength':2.6} if zz<0 else {}),'range':[0,260]})
def mouths(s,places,first=1):
    """broken ground, an arm of mud, a lamp of Carthage. They wait below the street"""
    for i,(x,z,turn) in enumerate(places):
        n=f'Mouth {first+i}'; r=s.add(n,Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(turn))}); s.built(n+' ground','mouth',look={'black':{'texture':'white','tint':'#020203','unlit':True,'relief':0,'gloss':0}},parent=r)
        s.mesh('Arm',(0,0,0),'mouth-arm-mud','t-rock',parent=r,relief=.9,gloss=.9,tint='#4a4038',edge=.5,glow='rim-herald',glowStrength=.4); s.mesh('Lamp',(.16,1.27,0),'punic-lamp-clay','n-clay',parent=r,relief=.5,gloss=.3,tint='#d8a078',doubleSided=True); s.mesh('Flame',(.16,1.27,0),'mouth-flame-flame','white',parent=r,tint='#ffb050',unlit=True,glow='white',glowStrength=3,fog=False)
        s.add('Mouth light',r,Transform3D={'position':[.16,1.75,-.1]},Light={'kind':'lamp','color':'#ff5a24','range':10,'intensity':0})
        s.add('Mouth smoke',r,Transform3D={'position':[.16,1.5,-.12]},ParticleEmitter={'atlas':'bits','playing':False,'frame':1,'rate':16,'life':[.4,1.1],'speed':[.4,1.3],'spread':22,'direction':[0,1,0],'pull':[0,.6,0],'area':[.12,.02,.05],'size':[.16,.03],'color':'#ffb060c0','colorEnd':'#ff401000','blend':'additive'})
def curtains(s,name,walls):
    """walls of standing water, two sheets each: one is glass, two are light"""
    n=0
    for x,z,w,t in walls:
        for k,(tex,blend,off) in enumerate((('white','glass',0),('wave','light',.12),('wave','light',-.25))):
            n+=1; a=math.radians(t); s.mesh(f'{name} {n}',(x+math.sin(a)*off,-.05,z+math.cos(a)*off),'fx-curtain',tex,turn=a,scale=[w*(1 if k<2 else -1),(4.6,4.9,3.4)[k],1],blend=blend,tint='#16405a96' if k==0 else '#58b8f080',doubleSided=True,unlit=k>0,visible=False,**({'gloss':.9,'edge':.5} if k==0 else {})); s.all[-1]['components']['Tags']=['sheet'] if k==0 else ['strand']
