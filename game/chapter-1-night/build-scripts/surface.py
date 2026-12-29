"""F: the avenue again, a few hours later. The reflection"""
from base import *
from town import *
from life import *
def turned(yaw_,pitch=0,roll=0):
    """a turn out of three, in degrees: first over the side, then up, then round"""
    a,b,c=(math.radians(v)/2 for v in(yaw_,pitch,roll)); mul=lambda p,q:[p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1],p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0],p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3],p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]]
    return [round(v,5) for v in mul(mul([0,math.sin(a),0,math.cos(a)],[math.sin(b),0,0,math.cos(b)]),[0,0,math.sin(c),math.cos(c)])]
BOOK=(12.843,.921,132.14); PUD=(.2,177.6)
def make(g,lab,OUT):
    ev=Scene.read(BASE+'/scenes/evening.json'); av=Scene.read(BASE+'/scenes/avenue.json'); kit=Scene.read(BASE+'/scenes/kitchen.json')
    s=Stage('surface','The avenue, after it',{'clearColor':'#0e1428','fogColor':'#161e38','fogNear':26,'fogFar':620,'haze':.6,'wet':{'height':0,'strength':.85,'puddles':.62,'streaks':.4,'ripples':.05}},{**NIGHT,'glow':1.1},1.2)
    s.add('Moon',Light={'kind':'sun','direction':[.36,-.46,.81],'color':'#5f74ac','ambient':'#2b3552','ground':'#1c1e2e'},Tags=['light'])
    t=Town(s,g); t.avenue(70,345,lamps=(70,262)); t.paris(); t.tram('Metro',60,93.9,0,riders=False); keep=len(s.all); L=Life(s,g,t); L.cars([('taxi3',13.4,131.0,64,0),('car3',29.6,130.6,-72,0),('car3',-11.6,144.8,180,0),('taxi3',-11.8,170.4,184,0),('car3',11.6,186,0,0),('taxi3',11.8,212.4,-4,0)])
    # --- the site as they have left it: the gate open, the plate beside the shaft, the mast on the ground, the current off
    s.built('Site',room='site',look={'lamp':{'tint':'#ffd9a0','glowStrength':1.5}}); s.built('Crack',room='crack')
    r=s.add('Lid',Transform3D={'position':[25.9,.32,165.5]}); s.built('Lid','lid',parent=r)
    r=s.add('Gate',Transform3D={'position':[26.72,0,160.2],'rotation':yaw(1.9)}); s.built('Gate','gate',parent=r)
    DARK={'tint':'#3a3630','glowStrength':0}
    r=s.add('Floodlight 1',Transform3D={'position':[22.4,.1,158.2],'rotation':turned(24,-86)}); s.built('Floodlight','flood',look={'lamp':DARK},parent=r)
    r=s.add('Cabinet 1',Transform3D={'position':[31.0,0,159.4]}); s.built('Cabinet','cabinet',look={'lamp':DARK},parent=r)
    for i,(x,z,t,l) in enumerate(((19.6,143.2,34,-90),(25.6,147.0,-70,0),(12.2,157.8,60,90))): r=s.add(f'Barrier {i+1}',Transform3D={'position':[x,.05 if l else 0,z],'rotation':turned(t,l)}); s.built(f'Barrier {i+1}','barrier',look={'lamp':{'tint':'#ff8a20','glowStrength':.35 if not l else 0}},parent=r)
    # --- light: the lamps of the avenue, and nothing in the crack
    for i,(x,z) in enumerate(((4.7,144.4),(4.7,166.8),(17,156),(17,129),(-4.7,155.6))): s.lamp(f'Lamp of the street {i+1}',(x,4.1 if abs(x)<6 else 6.6,z),'#ffb668',15 if abs(x)<6 else 19,1.5 if i!=3 else .6)
    for i,z in enumerate((143,152.5,162)): s.lamp(f'Light on the theatre {i+1}',(33.2,1.6,z),'#ffc27a',12,.6)
    s.lamp('Light of the hut',(32.8,1.8,166.6),'#ffc070',8,1.2)
    for i,(x,z) in enumerate(((4.7,189.2),(-4.7,178.0),(4.7,211.6))): s.lamp(f'Lamp of the walk {i+1}',(x,3.9,z),'#ffbe74',17,1.6)
    s.add('Film light',Transform3D={'position':[0,-60,0]},Light={'kind':'lamp','color':'#ffe6c8','range':7.5,'intensity':1.0})
    # --- on the bonnet of the taxi: the notebook, and what the Herald has left
    s.built('Notebook','notebook',at=(0,-70,0),look={'dark':{'tint':'#7a2f2a'},'page':{'tint':'#c4bcab'}})
    for m in('page','dark'): s.place(next(e['id'] for e in s.all if e['name']==f'Notebook {m}'))['rotation']=turned(-26,16.3)
    for m,k in(('clay',{'edge':.6,'glow':'n-clay-glow','glowStrength':0}),('brick',{})): i=s.mesh(f'Shard {m}',(0,-70,0),f'shard-{m}',LOOKS[m][0],scale=[.5,.5,.5],**{**LOOKS[m][1],**k}); s.place(i)['rotation']=turned(-26-9,16.3-90)
    # --- the puddle on the walk, and what stands in it: lamps and trees, the two of them, and somebody else
    s.mesh('Puddle',(PUD[0],.016,PUD[1]),'plane','water',scale=[6.4,1,6.4],textureScale=6.4,otherSide='window')
    n=0
    for e in list(s.all):
        m=e['components'].get('MeshRenderer'); p=e['components'].get('Transform3D',{}).get('position')
        if not m or e.get('parent') or m['mesh'] not in('lamp-one','ficus-a','ficus-b','ficus-far','cathedral','night-dome') or (m['mesh'] not in('cathedral','night-dome') and not (abs(p[0])<9 and 176<p[2]<250)): continue
        q=copy.deepcopy(e); q['components']['MeshRenderer'].update(otherSide='part',**({'mesh':'ficus-far'} if m['mesh'].startswith('ficus') else {})); s.n+=1; n+=1; q['id']=s.n; q['name']=f'In the puddle {n}'; s.all.append(q)
    for src,name,new,p,clips in((lab,'youssef','Youssef in the puddle',(-1.3,0,183.4),['walk','calm']),(av,'Rania','Rania in the puddle',(-.15,0,183.7),['idle','walk']),(kit,'Older Youssef','Older Youssef in the puddle',(.55,0,178.7),['idle'])):
        r=s.take(src,name,new,p=p,turn=0 if 'Older' in new else math.pi,clips=clips,free=True); b=next(q for q in s.all if q['id']==s.below(r,'Body'))['components']['MeshRenderer']; b['otherSide']='part'; b['visible']=False
        for k,c in next(e for e in s.all if e['id']==r)['components']['AnimationPlayer']['clips'].items(): c['loop']=True
    # --- where nobody can go, and where the camera cannot
    s.wall('Theatre wall',(36.0,6,152),(1,12,42)); s.fence('Street lamp',(17,2,156),(.5,4,.5)); s.wall('Floor',(0,-.5,150),(120,1,420))
    s.hero(lab,None,(28,.06,163.2),0); s.take(av,'Rania','Rania',p=(29.0,0,161.4),turn=.6,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    s.pools(); s.camera(far=1300); s.over(); s.page(); reflection(s,g); s.script('Stage','surface'); s.save(OUT); print('surface things',len(s.all),'of the town',keep,'in the puddle',n)
def reflection(s,g):
    """CIN-CH01-06. The shard and the page show the same sign; and in a puddle stands somebody who is not there"""
    Y,R,O='Youssef','Rania','Older Youssef in the puddle'; a=-.45; X,Z=PUD; inside=lambda n:next(e['id'] for e in s.all if e['id']==s.below(next(q['id'] for q in s.all if q['name']==n),'Body')); on=lambda x,y,z:(BOOK[0]+x*math.cos(math.radians(26))-z*math.sin(math.radians(26)),BOOK[1]+y-z*.28,BOOK[2]+x*math.sin(math.radians(26))*1+z*math.cos(math.radians(26)))
    lie=on(-.075,.012,.0); up=(lie[0]-.05,lie[1]+.5,lie[2]+.12); walk=lambda x,z0,z1:[(0,(x,0,z0),math.pi),(21.4,(x,0,z0),math.pi)]
    yy=[(0,(12.0,0,132.95),a),(21.38,(12.0,0,132.95),a),(21.4,(-1.3,0,183.2),math.pi),(30.4,(-1.3,0,191.6),math.pi),(31.0,(-1.3,0,191.9),math.pi),(31.9,(-1.3,0,191.9),.05),(40,(-1.3,0,191.9),-.1)]
    rr=[(0,(12.86,0,133.32),a),(21.38,(12.86,0,133.32),a),(21.4,(-.15,0,183.5),math.pi),(40,(-.15,0,200.0),math.pi)]
    s.cine(g,'cin-ch01-06','THE REFLECTION',40,[
        (0,[(0,(12.56,1.50,132.72),(12.85,.92,132.15),31),(5.2,(12.62,1.40,132.60),(12.85,.92,132.15),26)]),
        (5.2,[(0,(16.4,1.05,139.6),(12.7,1.35,131.6),46),(6.4,(15.6,1.15,138.4),(12.7,1.35,131.6),42)]),
        (11.6,[(0,(13.55,1.62,130.75),(12.42,1.5,133.1),44),(9.8,(13.35,1.62,131.05),(12.42,1.5,133.1),40)]),
        (21.4,[(0,(.05,1.06,173.7),(.1,0,176.9),56),(9.0,(.2,.98,174.2),(.25,0,177.0),51)]),
        (30.4,[(0,(-.95,1.62,189.2),(-1.3,1.52,191.9),36),(3.8,(-1.0,1.62,189.5),(-1.3,1.55,191.9),32)]),
        (34.2,[(0,(-.9,1.8,192.7),(X+.2,.3,Z+.5),44),(5.8,(-.8,1.65,191.6),(X+.2,.3,Z+.5),36)]),
    ],moves={Y:yy,R:rr,'Youssef in the puddle':yy,'Rania in the puddle':rr,
             'Metro':[(0,(38,0,93.9),0),(5.2,(30,0,93.9),0),(15,(-40,0,93.9),0),(40,(-70,0,93.9),0)],
             **{f'Notebook {m}':[(0,BOOK),(21.3,BOOK),(21.4,(0,-70,0))] for m in('page','dark')},
             **{f'Shard {m}':[(0,up),(.5,up),(1.35,lie),(21.3,lie),(21.4,(0,-70,0))] for m in('clay','brick')},
             'Film light':[(0,(9.6,4.6,135.4)),(5.18,(9.6,4.6,135.4)),(5.2,(13.6,2.9,135.0)),(11.58,(13.6,2.9,135.0)),(11.6,(13.7,2.6,131.6)),(21.38,(13.7,2.6,131.6)),(21.4,(0,-60,0)),(24.69,(0,-60,0)),(24.7,(.2,2.2,176.6)),(30.38,(.2,2.2,176.6)),(30.4,(.4,2.8,189.8)),(34.18,(.4,2.8,189.8)),(34.2,(0,-60,0)),(40,(0,-60,0))]},
    clips={Y:[(0,'calm',.8,0),(21.4,'walk',1.0,0),(30.6,'calm',.9,.4)],R:[(0,'look',.8,0),(12.4,'talk',.9,.3),(21.4,'walk',1.0,0)],'Youssef in the puddle':[(0,'walk',1.0,0),(30.6,'calm',.9,.4)],'Rania in the puddle':[(0,'walk',1.0,0)],O:[(0,'idle',.6,0)]},
    lines=[(6.6,1.8,'youssef','So... are we done?'),(9.0,1.1,'rania','No.'),(10.2,1.4,'youssef','I had a feeling.'),(12.2,2.0,'rania','We need to go to Carthage.'),(14.5,1.2,'youssef','Tomorrow?'),(16.0,2.0,'rania','Yes. You need sleep.'),(18.4,2.3,'youssef','Finally, something sensible.'),(27.2,2.8,'older-youssef',"Don't let her open it.")],
    sounds=[(1.25,'knock',{'volume':.35}),(1.6,'echo-step',{'volume':.35}),(3.2,'tram',{'volume':.5}),(24.6,'drop'),(24.7,'deep',{'volume':.4}),(30.3,'breath',{'volume':.5}),(35.4,'drum',{'volume':.25}),(35.75,'drum',{'volume':.25}),(36.1,'drum',{'volume':.25}),(36.7,'drum',{'volume':.5})],
    shows={**{inside(n):[(0,False),(21.4,True)] for n in('Youssef in the puddle','Rania in the puddle')},inside(O):[(0,False),(24.7,True),(30.4,False)]},
    looks=[(0,{'glow':1.1,'fade':0}),(1.4,{'glow':1.1}),(1.8,{'glow':1.5}),(4.4,{'glow':1.1}),(37.6,{'fade':0,'fadeColor':'#04060c'}),(38.6,{'fade':1}),(40,{'fade':1})],
    events=[(1.4,'shine-26'),(2.3,'shine-20'),(2.9,'shine-14'),(3.5,'shine-9'),(4.0,'shine-5'),(4.4,'shine-2'),(4.8,'shine-0')])
