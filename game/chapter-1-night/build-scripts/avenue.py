"""A and B: the avenue at night in front of the theatre. The invitation, and the first blood"""
from base import *
MID=(22,152)
def town(s,ev,cars=True):
    """the avenue itself, out of the evening of the first version: what is far is made of little, what nobody can see is left out"""
    keep=0
    for e in ev.all:
        m=e['components'].get('MeshRenderer')
        if not m or e.get('parent') or m.get('otherSide'): continue
        n=m['mesh']; p=e['components']['Transform3D']['position']; far=math.hypot(p[0]-MID[0],p[2]-MID[1])
        if n in('car3','taxi3','box','plane','bed','basin','lawn','round','tub','bin','terrace') or n.startswith(('jasmine','vendor','oldman','young','scholar','dancer','rania','youssef')) or e['name'].startswith('Dark house'): continue
        if n in('lantern','bench') and far>150: continue
        if n.startswith('house') and far>190: continue
        if n.startswith('deco') and far>120: continue
        q=copy.deepcopy(e); q['components']={k:v for k,v in q['components'].items() if k in('Transform3D','MeshRenderer')}; m=q['components']['MeshRenderer']; t=q['components']['Transform3D']
        if n in('tree-a','tree-b'):
            if far>75: m['mesh']='tree-far'; t['scale']=[1.0,1.12,1.0]
        if n=='mast' and far>170: continue
        if n=='dome': m.update(texture='n-sky',tint='#ffffff')
        if n=='theatre': m['glowStrength']=.55
        if n.startswith('clock'): m.update({k:'c'+m[k][1:] for k in('texture','glow') if m.get(k,'')[:2]=='t-'})
        if n=='kiosk': m['glowStrength']=.3
        s.n+=1; q['id']=s.n; s.all.append(q); keep+=1
    # --- cars: a few along the far side, two in the arena that nobody has moved in time
    cars=[('taxi3',13.4,131.0,64,'Taxi'),('car3',29.6,130.6,-72,'Car'),('car3',-14.9,144.8,-90,'Parked 1'),('taxi3',-14.9,157.6,-90,'Parked 2'),('car3',-14.9,170.4,-90,'Parked 3'),('car3',14.9,186,90,'Parked 4'),('taxi3',14.9,192.4,90,'Parked 5'),('car3',14.9,122,90,'Parked 6')]
    old={k:next(e for e in ev.all if e['components'].get('MeshRenderer',{}).get('mesh')==k)['components']['MeshRenderer'] for k in('taxi3','car3')}
    for m,x,z,turn,name in cars: s.add(name,Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(turn))},MeshRenderer=copy.deepcopy(old[m]))
    return keep
def make(g,lab,OUT):
    ev=Scene.read(BASE+'/scenes/evening.json'); av=Scene.read(BASE+'/scenes/avenue.json')
    s=Stage('avenue','The avenue, at night',{'clearColor':'#0c1224','fogColor':'#141c34','fogNear':26,'fogFar':620,'haze':.62,'wet':{'height':0,'strength':.8,'puddles':.5,'streaks':.4,'ripples':.12}},{**NIGHT,'glow':1.15},1.2)
    s.add('Moon',Light={'kind':'sun','direction':[.42,-.78,.34],'color':'#7c98dc','ambient':'#28324e','ground':'#1b1d2c'},Tags=['light'])
    keep=town(s,ev)
    # --- the building site, and what can be struck
    s.built('Site',room='site',look={'lamp':{'tint':'#ffd9a0','glowStrength':1.5}})
    s.built('Crack',room='crack'); s.mesh('Crack light',(0,0,0),'crackle-light','wave',blend='light',tint='#58c8ff88',doubleSided=True,unlit=True)
    # --- light: the lamps of the avenue, the theatre lit from below, the site, the crack
    for i,(x,z) in enumerate(((4.7,144.4),(4.7,166.8),(17,156),(17,129),(-4.7,155.6))): s.lamp(f'Lamp of the street {i+1}',(x,4.1 if abs(x)<6 else 6.6,z),'#ffb668',15 if abs(x)<6 else 19,1.5)
    for i,z in enumerate((143,152.5,162)): s.lamp(f'Light on the theatre {i+1}',(33.2,1.6,z),'#ffc27a',12,.6)
    s.lamp('Light of the site',(22.4,6,158.8),'#dfeaff',20,1.5); s.lamp('Light of the hut',(32.8,1.8,166.6),'#ffc070',6,1.0)
    for i,(x,z) in enumerate(((12.6,143.6),(17.9,149.9),(23.4,156.8))): s.lamp(f'Light in the crack {i+1}',(x,.35,z),'#5fd0ff',6.5,.45)
    for i,(x,z) in enumerate(((3.6,205),(-3.8,193),(3.8,180))): s.lamp(f'Lamp of the walk {i+1}',(x,3.9,z),'#ffbe74',17,1.7)
    # --- what can be struck
    for i,(x,z,t) in enumerate(((18.6,144.6,18),(26.6,148.8,-38),(13.2,160.6,82))): r=s.add(f'Barrier {i+1}',Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(t))}); s.built(f'Barrier {i+1}','barrier',look={'lamp':{'tint':'#ff8a20','glowStrength':.35}},parent=r)
    r=s.add('Floodlight 1',Transform3D={'position':[22.4,0,158.2],'rotation':yaw(math.radians(24))}); T=lambda keys,**k: {'duration':keys[-1][0],'loop':False,'interpolation':'smooth','tracks':[{'property':'rotation.x','keys':keys}],**k}
    m=s.add('Mast arm',r,Transform3D={'position':[0,0,0]},AnimationPlayer={'clip':'stands','clips':{'stands':T([[0,0],[1,0]]),'shakes':T([[0,0],[.12,-.09],[.3,.05],[.5,-.03],[.7,0]]),'falls':{'duration':1.6,'loop':False,'tracks':[{'property':'rotation.x','keys':[[0,0],[.25,-.05],[.5,-.22],[.75,-.62],[.92,-1.08],[1.05,-1.5],[1.15,-1.44],[1.28,-1.5],[1.6,-1.5]]}]}}}); s.built('Floodlight','flood',look={'lamp':{'tint':'#f2f6ff','glowStrength':2.4}},parent=m)
    s.mesh('Mast line',(22.4-math.sin(math.radians(24))*3.5,.05,158.2-math.cos(math.radians(24))*3.5),'fx-flat','soft',turn=math.radians(24),scale=[2.6,1,7.4],blend='light',tint='#ff6a4000',unlit=True,doubleSided=True,visible=False)
    r=s.add('Cabinet 1',Transform3D={'position':[31.0,0,159.4]}); s.built('Cabinet','cabinet',look={'lamp':{'tint':'#ff3a28','glowStrength':2}},parent=r); s.fence('Cabinet wall',(31,.8,159.4),(1.0,1.6,.5))
    s.mesh('Live puddle',(30.7,.045,155.9),'fx-flat','soft',scale=[7.4,1,7.4],blend='light',tint='#4fb8ff30',unlit=True,doubleSided=True); s.lamp('Light of the cabinet',(30.7,.7,155.9),'#7fd0ff',7,.6)
    s.mesh('Loose bar',(25.24,.95,159.98),'bar','bar-image-0',scale=1.0,glow='rim-hero',glowStrength=.35,edge=.6,doubleSided=True); s.place(s.n)['rotation']=[.68,.06,.05,.73]
    s.add('Gate',Transform3D={'position':[26.72,0,160.2]}); s.built('Gate','gate',parent=s.n); s.fence('Gate wall',(28,1.5,160.2),(2.5,3,.4))
    r=s.add('Lid',Transform3D={'position':[28,.32,165.5]}); s.built('Lid','lid',parent=r)
    for n,room,p,t in (('Lost shoe','shoe',(17.2,0,146.4),40),('Lost glasses','glasses',(21.4,0,150.4),-30)):
        d=json.load(open(f'{G8}/{room}.json'))['made']; tx,k=LOOKS[d[0]]; s.mesh(n,p,f'{room}-{d[0]}',tx,turn=math.radians(t),scale=1.35,visible=False,edge=.4,glow='rim-hero',glowStrength=.5,**k)
    s.mesh('Lost ticket',(24.6,.02,154.6),'fx-flat','t-plaster',turn=.5,scale=[.12,1,.07],visible=False,edge=.4,glow='rim-hero',glowStrength=.6,doubleSided=True)
    # --- walls of standing water, two sheets each: one is glass, one is light
    n=0
    for x,z,w,t in ((22,133.6,27,0),(22,172.0,27,0),(8.8,152.8,39,90)):
        for k,(mesh,tex,blend,off) in enumerate((('fx-curtain','white','glass',0),('fx-curtain','wave','light',.12),('fx-curtain','wave','light',-.25))):
            n+=1; a=math.radians(t); s.mesh(f'Water wall {n}',(x+math.sin(a)*off,-.05,z+math.cos(a)*off),mesh,tex,turn=a,scale=[w*(1 if k<2 else -1),(4.6,4.9,3.4)[k],1],blend=blend,tint='#16405a96' if k==0 else '#58b8f080',doubleSided=True,unlit=k>0,**({'gloss':.9,'edge':.5} if k==0 else {})); s.all[-1]['components']['Tags']=['sheet'] if k==0 else ['strand']
    for i,(x,z,a) in enumerate(((22,134.2,[13,.1,.5]),(22,171.4,[13,.1,.5]),(9.4,152.8,[.5,.1,19]))): s.add(f'Rising water {i+1}',Transform3D={'position':[x,.05,z]},ParticleEmitter={'atlas':'bits','frame':5,'rate':34,'life':[.8,1.9],'speed':[.5,1.6],'spread':12,'direction':[0,1,0],'pull':[0,2.4,0],'area':a,'size':[.22,.05],'color':'#a8dcf8b0','colorEnd':'#6fc0f000'})
    # --- drops that leave the ground, in the scene at the beginning
    for i,(x,z,a,rate,size) in enumerate(((15.2,152.4,3.2,170,.12),(18.6,155.2,1.3,46,.06))): s.add(f'Drops going up {i+1}',Transform3D={'position':[x,.03,z]},ParticleEmitter={'atlas':'bits','frame':7,'playing':False,'rate':rate,'life':[1.0,2.6],'speed':[.25,1.3],'spread':4,'direction':[0,1,0],'pull':[0,1.1,0],'area':[a,.02,a],'size':[size,size*.5],'color':'#dcf4ffff','colorEnd':'#9fe0ff00','blend':'additive'})
    # --- where nobody can go, and where the camera cannot
    for n,p,z in (('West',(9.9,1.5,152.8),(.4,3,40)),('North',(22,1.5,134.6),(27,3,.4)),('South',(16.6,1.5,171.0),(15,3,.4)),('East',(33.9,1.5,147),(.4,3,27))): s.fence(n,p,z)
    for n,p,z in (('West far',(8.6,4,152.8),(.4,8,42)),('North far',(22,4,133.2),(30,8,.4)),('South far',(22,4,172.4),(30,8,.4)),('Theatre',(36.0,6,152),(1,12,42))): s.wall(n,p,z)
    s.fence('Street lamp',(17,2,156),(.5,4,.5))
    s.hero(lab,None,(20,.06,154),0); s.take(av,'Rania','Rania',p=(30.2,0,162.9),turn=2.3,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    s.silts(lab,4); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera(); s.over(); s.page()
    s.wall('Floor',(0,-.5,150),(120,1,420))
    invitation(s,g); s.script('Stage','avenue')
    s.save(OUT); print('avenue things',len(s.all),'of the town',keep)
def rises(s):
    """the walls of water come up out of the ground, one after the other"""
    o={}
    for e in s.all:
        if e['name'].startswith('Water wall '): i=int(e['name'].split()[-1]); t=e['components']['Transform3D']; p,(w,h,d)=t['position'],t['scale']; k=26.2+(i-1)//3*.5; o[e['name']]=[(0,p,None,(w,.01,d)),(k,p,None,(w,.01,d)),(k+.5,p,None,(w,h*.6,d)),(k+1.1,p,None,(w,h*1.12,d)),(k+1.8,p,None,(w,h,d))]
    return o
def invitation(s,g):
    """CIN-CH01-01. She has called him to the avenue at night, and he is not happy about it"""
    Y,R='Youssef','Rania'
    s.cine(g,'cin-ch01-01','THE INVITATION',35,[
        (0,[(0,(.5,4.5,217),(0,2.7,150),46),(6.4,(.8,2.3,208),(-.1,2.4,150),44)]),
        (6.4,[(0,(1.9,1.62,184.2),(-.3,1.45,190.6),36),(6.6,(1.7,1.6,174.6),(-.4,1.45,181.2),34)]),
        (13,[(0,(24.6,1.75,157.2),(29.0,1.35,163.0),40),(5.4,(25.3,1.7,157.6),(28.9,1.35,163.0),34)]),
        (18.4,[(0,(20.8,.34,158.0),(13.2,.75,149.6),50),(4.0,(20.2,.5,157.2),(13.4,1.35,149.8),48)]),
        (22.4,[(0,(17.0,13,171.5),(21.5,0,154.5),50),(4.4,(17.6,10.5,169.5),(20.5,0,152),50)],{'shake':{'strength':.12,'speed':14}}),
        (26.8,[(0,(23.2,1.1,150.6),(20.6,1.1,155),46),(3.2,(23.8,1.4,149.8),(20.4,1.2,154.6),44)],{'shake':{'strength':.05,'speed':16}}),
        (30,[(0,(21.6,2.6,161),(19,1.6,146),52),(5,(21.2,2.3,159),(19.4,1.5,147),52)]),
    ],moves={Y:[(0,(.9,0,205),0),(13,(.9,0,182),0),(13.01,(23.2,.0,158.6),-2.2),(18.4,(23.2,0,158.6),-2.2),(18.41,(21.6,0,157),-2.0),(25,(20.6,0,155.2),-1.0),(27.2,(20,0,154),.45),(35,(20,.0,154),.46)],
             R:[(0,(-.5,0,203.6),0),(13,(-.5,0,180.6),0),(13.01,(28.9,0,162.95),.9),(18.4,(28.9,0,162.95),.9),(24,(29.4,0,162.9),.9),(35,(30.2,0,162.9),.9)],**rises(s)},
    clips={Y:[(0,'walk',1.25),(13.01,'calm',1,0),(25.3,'hurt',.9,.1),(27,'ready',1,.3)],R:[(0,'walk',1.28),(13.01,'phone',1,0),(18.6,'look',1),(26,'talk',1)]},
    lines=[(1.4,1.9,'youssef','You said ten minutes.'),(4.0,1.4,'rania','And?'),(6.6,1.7,'youssef',"It's been forty."),(8.5,2.0,'rania',"You're getting good at counting."),(10.7,2.2,'youssef',"I'm getting good at regretting things."),
           (13.6,2.4,'rania',"There. That was on Mum's paper."),(16.4,1.6,'youssef','What paper?'),(19.4,2.4,'youssef','Rania. The water is going up.'),(27.4,2.2,'rania',"Youssef! The gate won't open!"),(30.6,3.2,'youssef','No. No, no. Absolutely not.')],
    sounds=[(18.5,'spark'),(18.9,'spring'),(22.4,'drum'),(22.75,'drum'),(23.1,'drum'),(23.7,'drum',{'volume':1}),(23.8,'crack'),(25.2,'scrape'),(26.9,'splash')],
    shows={**{f'Crack {k}':[(0,False),(23.8,True)] for k in('light',*[m for m in json.load(open(G8+'/crack.json'))['made']])},'Loose bar':[(0,True)],**{f'Water wall {i}':[(0,False),(26.2,True)] for i in range(1,10)}},
    looks=[(0,{'fade':1,'fadeColor':'#04060c'}),(1.2,{'fade':0}),(18.4,{'glow':1.15}),(18.6,{'glow':.2}),(18.8,{'glow':1.4}),(19.0,{'glow':.3}),(19.3,{'glow':1.15})],
    events=[(18.7,'rise'),(23.8,'cracks'),(31,'fall')])
