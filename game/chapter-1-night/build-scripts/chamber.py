"""D and E: the forgotten chamber under the avenue, and who waits in it (hall.py has modelled it)"""
from base import *
from hall import SHEDS,R as ROUND
WAYS=(55,180,305)  # where the three channels come in, in degrees: south-east, north, south-west
SPIN=lambda axis,a,b,sec,loop=False: {'duration':sec,'loop':loop,'tracks':[{'property':f'rotation.{axis}','keys':[[sec*i/8,a+(b-a)*i/8] for i in range(9)]}]}
def make(g,lab,OUT):
    av=Scene.read(BASE+'/scenes/avenue.json')
    s=Stage('chamber','The forgotten chamber',{'clearColor':'#04060a','fogColor':'#0a121c','fogNear':14,'fogFar':90,'haze':.3,'wet':{'height':0,'strength':.85,'puddles':.66,'streaks':.4,'ripples':.14}},{**NIGHT,'glow':1.15,'vignette':.36},1.0)
    s.add('Dark',Light={'kind':'sun','direction':[.18,-.96,.22],'color':'#4a5f8c','ambient':'#56606e','ground':'#453832'},Tags=['light'])
    # --- the hall. Its round wall stops whoever walks, and not the camera: that one stays inside a circle
    d=json.load(open(G8+'/hall.json')); solid=d['solid']; look={'round':{'glow':'n-round-glow','glowStrength':0}}
    for m in d['made']:
        t,k=LOOKS.get(m,(None,{})); k={**k,**look.get(m,{})}; t=k.pop('texture',t); s.mesh(f'Hall {m}',(0,0,0),f'hall-{m}',t,**k)
    for i,(x,y,z,w,h,l) in enumerate(solid): (s.fence if h>=8 else s.wall)(f'Hall wall {i+1}',(x,y,z),(w,h,l))
    # --- the ships in their sheds: half of them ready, half of them as the work stopped. Behind them it is not quite dark
    for i,a in enumerate(SHEDS):
        r=math.radians(a); P=lambda on,y=0:(on*math.sin(r),y,on*math.cos(r)); s.built(f'Ship {i+1}','ship' if i%2==0 else 'halfship',at=P(ROUND+5.9),turn=r+math.pi)
        s.mesh(f'Shed light {i+1}',P(ROUND+5.6,-.3),'fx-curtain','soft',turn=r,scale=[6.4,5.6,1],blend='light',tint=('#2f9c9c70','#c8783070')[i%2],unlit=True,doubleSided=True,fog=False)
    # --- the eye of the roof: rain falls through it, and what light there is above
    s.lamp('Light from the roof',(0,10.5,0),'#b4ccff',24,1.05); [s.mesh(f'Shaft of light {i+1}',(0,.4,0),'fx-curtain','n-shaft',turn=i*math.pi/3+.2,scale=[7.5,14.2,1],blend='light',tint='#9fc0ff24',unlit=True,doubleSided=True,fog=False) for i in range(3)] # three sheets, so that it is there from every side
    # --- water in the three channels; one of them runs from the beginning
    for i,a in enumerate(WAYS):
        r=math.radians(a); x,z=15.05*math.sin(r),15.05*math.cos(r)
        s.mesh(f'Channel {i+1}',(x,-.42,z),'plane','water',turn=r,scale=[1.62,1,15.9],textureScale=2.4,gloss=.95,edge=.3,blend='glass',tint='#2c5468c8')
        s.mesh(f'Channel light {i+1}',(x,-.39,z),'plane','wave',turn=r,scale=[1.62,1,15.9],textureScale=3.2,blend='light',tint='#3f9cc800',unlit=True)
        s.lamp(f'Channel lamp {i+1}',(12.5*math.sin(r),1.3,12.5*math.cos(r)),'#5fc0ff',8,0)
        x,z=21.6*math.sin(r),21.6*math.cos(r); h=s.add(f'Knot {i+1}',Transform3D={'position':[x,1.55,z],'rotation':[0,math.sin(r/2),0,math.cos(r/2)]},AnimationPlayer={'clip':'turns','clips':{'turns':SPIN('z',0,math.pi*2,3,True)}}); s.built(f'Knot of {i+1}','knot',look={'lamp':{'tint':'#ff4028','unlit':True,'glow':'rim-red','glowStrength':1.2,'visible':False}},parent=h)
        s.mesh(f'Tie {i+1}',(0,-80,0),'fx-beam','beam',scale=[.5,1,.5],blend='light',tint='#ff3a2400',doubleSided=True,unlit=True,fog=False,visible=False)
    # --- the ring in the middle, and what lies in it
    s.mesh('Ring water',(0,.12,0),'plane','water',scale=[3.2,1,3.2],textureScale=2.4,gloss=.95,edge=.4,blend='glass',tint='#2c5468d0'); s.mesh('Ring glow',(0,.16,0),'plane','wave',scale=[3.2,1,3.2],textureScale=3,blend='light',tint='#5fd0ff30',unlit=True)
    s.lamp('Light of the ring',(0,1.9,0),'#7fd8ff',10,.65)
    h=s.add('Shard',Transform3D={'position':[0,1.02,0]},AnimationPlayer={'clip':'turns','clips':{'turns':{'duration':6,'loop':True,'tracks':[{'property':'rotation.y','keys':[[6*i/8,math.pi*2*i/8] for i in range(9)]},{'property':'position.y','keys':[[0,1.0],[1.5,1.06],[3,1.0],[4.5,.95],[6,1.0]],}]}}}); s.built('Shard of','shard',look={'clay':{'edge':.8,'glow':'n-clay-glow','glowStrength':1.4}},parent=h)
    # --- the wheel that nobody turns, the first basin, the consoles
    s.built('Bed of the wheel','wheelbed',at=(9.5,0,-14.5)); h=s.add('Great wheel',Transform3D={'position':[9.5,3.62,-14.5]},AnimationPlayer={'clip':'turns','clips':{'turns':SPIN('x',0,-math.pi*2,14,True)}}); s.built('Great wheel of','bigwheel',parent=h)
    s.built('First basin','basin',at=(-4.6,0,13.4)); s.wall('First basin wall',(-4.6,.45,13.4),(1.4,.9,1.4)); s.mesh('Water of the basin',(-4.6,.8,13.4),'fx-flat','soft',scale=[1.5,1,1.5],blend='light',tint='#7fffd860',unlit=True,doubleSided=True); s.lamp('Light of the basin',(-4.6,1.9,13.4),'#8ff0d8',5.5,.45)
    for i,(x,y,z,q) in enumerate(((20.4,3.0,-1,-1),(-20.2,4.2,.8,1))):
        h=s.add(f'Sluice {i+1}',Transform3D={'position':[x+.62*q,y+1.0,z],'rotation':[0,math.sin(q*math.pi/4),0,math.cos(q*math.pi/4)]}); t=s.add(f'Sluice turn {i+1}',h,AnimationPlayer={'clip':'turns','clips':{'turns':SPIN('z',0,-math.pi*2,1.2,True),'shakes':{'duration':.4,'loop':False,'tracks':[{'property':'rotation.z','keys':[[0,0],[.06,-.16],[.14,.1],[.22,-.05],[.4,0]]}]}}},Transform3D={'position':[0,0,0],'scale':[1.35,1.35,1.35]}); s.built(f'Sluice wheel {i+1}','turner',parent=t); s.lamp(f'Light of the sluice {i+1}',(x+q*1.4,y+2.3,z),'#ffc98a',6.5,1.0)
    # --- walls of water: one before the side room, eight around the platform
    def curtain(name,x,z,w,t,h=3.0,n=0):
        a=math.radians(t)
        s.mesh(f'{name} {n+1}',(x,0,z),'fx-curtain','n-waterdoor',turn=a,scale=[w,h,1],blend='glass',tint='#ffffff',doubleSided=True,gloss=.9,edge=.5)
    curtain('Side water',-19.6,-11.8,2.4,90,2.85);
    for i in range(8): a=45*i+22.5; r=math.radians(a); curtain('Round water',7.0*math.sin(r),7.0*math.cos(r),5.9,a,4.4,i)
    # --- the side room: a basin with a high rim, and two small hollows before it
    s.lamp('Light of the side room',(-27.4,3.2,-12.2),'#ffd9a0',8.5,1.15); s.mesh('Water of the high basin',(-28.6,1.2,-12.3),'fx-flat','soft',scale=[2,1,2],blend='light',tint='#7fd8ff60',unlit=True,doubleSided=True)
    for i,z in enumerate((-12.52,-12.12)): s.mesh(f'Hollow {i+1}',(-27.05,.03,z),'fx-flat','soft',scale=[.3,1,.2],tint='#000000c0',blend='glass',unlit=True,doubleSided=True)
    # --- lamps: somebody has been here, a long time ago and yesterday
    for i,(x,y,z,c,r,n) in enumerate(((0,6.4,18.6,'#ffd0a0',13,1.3),(17.4,6.6,3.6,'#ffb878',16,1.6),(-17.6,7.6,5.2,'#ffb878',16,1.6),(11.5,6.4,-13.5,'#a4ccff',16,1.6),(-11.5,6.6,-13.5,'#ffc890',16,1.5))): s.lamp(f'Lamp {i+1}',(x,y,z),c,r,n)
    # --- a wave that runs over the floor
    for i in range(6): s.built(f'Wave {i+1}','ripple',look={'light':{'texture':'wave','blend':'light','tint':'#ff503800','unlit':True,'doubleSided':True,'visible':False,'fog':False}},at=(0,-80,0))
    s.hero(lab,None,(0,3.46,21),0); s.take(av,'Rania','Rania',p=(1.0,3.4,21.6),turn=0,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    s.herald(lab,'The Crimson Herald',(0,-60,0),0)
    s.silts(lab,4); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera(130); s.over(); s.page()
    # --- the bar, when it has broken: the half in his hand, and the echo of the other half
    y=next(e['id'] for e in s.all if e['name']=='Youssef' and not e.get('parent')); hand=s.below(y,'RightHand'); T={'position':[-0.0189,0.0905,-0.0142],'rotation':[-0.19257,-0.15538,-0.05691,0.96723]}
    s.add('Half bar',hand,Transform3D=dict(T),MeshRenderer={'mesh':'half-bar','texture':'bar-image-0','doubleSided':True,'edge':.35,'visible':False}); s.add('Echo of the bar',hand,Transform3D=dict(T),MeshRenderer={'mesh':'half-gone','texture':'rim-echo','blend':'glass','tint':'#8fe4ffc0','edge':1,'glow':'rim-echo','glowStrength':2.4,'visible':False})
    s.mesh('Broken off',(0,-70,0),'half-gone','bar-image-0',doubleSided=True,edge=.35); s.add('Red light',Transform3D={'position':[0,-60,0]},Light={'kind':'lamp','color':'#ff4a30','range':12,'intensity':1.5})
    s.add('Film light',Transform3D={'position':[0,-60,0]},Light={'kind':'lamp','color':'#ffe6c8','range':7.5,'intensity':.55}); s.built('Heap','heap',at=(0,-70,0),look={'salt':{'texture':'t-plaster','tint':'#dfe8ee','relief':.7,'gloss':.5}}); s.built('House key','housekey',at=(0,-70,0),look={'iron':{'edge':.6,'glow':'rim-hero','glowStrength':.4},'cable':{'texture':'white','tint':'#2f6fd0'}}); s.mesh('Bright shard',(0,-70,0),'shard-clay','n-clay',edge=.9,glow='n-clay-glow',glowStrength=2.2,relief=.8,doubleSided=True)
    scenes(s,g,{'bar':s.below(y,'Bar'),'half':s.below(y,'Half bar'),'echo':s.below(y,'Echo of the bar')}); s.script('Stage','chamber'); s.save(OUT); print('chamber things',len(s.all))
def scenes(s,g,B):
    """CIN-CH01-03, 04 and 05"""
    Y,R,H='Youssef','Rania','The Crimson Herald'; P=.46
    s.cine(g,'cin-ch01-03','THE HERALD AWAKENS',22.5,[
        (0,[(0,(1.5,1.5,8.6),(-.2,1.1,0),44),(4.4,(1.2,1.35,7.9),(-.1,1.1,0),42)],{'shake':{'strength':.03,'speed':12}}),
        (4.4,[(0,(2.9,1.3,3.7),(0,.7,0),46),(2.0,(3.0,1.1,3.8),(0,1.7,0),46),(4.4,(2.7,1.0,3.5),(0,2.3,0),44)],{'shake':{'strength':.08,'speed':14}}),
        (8.8,[(0,(-1.5,2.35,3.3),(-.05,2.85,0),36),(4.2,(-1.2,2.3,2.8),(-.05,2.9,0),31)]),
        (13.0,[(0,(.75,1.95,3.0),(0,1.95,5.2),34),(4.0,(.6,1.95,3.2),(0,2.0,5.2),31)]),
        (17.0,[(0,(3.4,1.0,1.4),(-.1,1.6,-3.2),46),(3.0,(2.4,1.3,4.4),(0,1.6,-3.2),46)],{'shake':{'strength':.04,'speed':14}}),
        (20.0,[(0,(.9,3.0,10.2),(.1,1.7,-1.5),50),(2.5,(.7,2.8,9.6),(.1,1.7,-1.5),51)]),
    ],moves={Y:[(0,(0,P,5.2),0),(22.5,(0,P,5.2),0)],R:[(0,(1.9,P,6.0),.1),(16.9,(1.9,P,6.0),.1),(17,(6.4,0,12.4),.4),(22.5,(6.4,0,12.4),.4)],
             H:[(0,(0,-3.2,0),math.pi),(4.5,(0,-3.2,0),math.pi),(7.8,(0,.42,0),math.pi),(16.98,(0,.42,0),math.pi),(17,(0,P,-3.4),math.pi),(22.5,(0,P,-3.4),math.pi)],
             'Film light':[(0,(3.4,2.8,8.0)),(4.38,(3.4,2.8,8.0)),(4.4,(3,3,4)),(8.78,(3,3,4)),(8.8,(-4.2,4.6,3.8)),(12.98,(-4.2,4.6,3.8)),(13,(3.9,3.6,2.2)),(16.98,(3.9,3.6,2.2)),(17,(2.6,3.2,3.0)),(22.4,(2.6,3.2,3.0)),(22.5,(0,-60,0))],'Red light':[(0,(0,-60,0)),(3.4,(0,-60,0)),(3.41,(0,.4,0)),(6,(0,1.2,1.2)),(16.98,(0,2.6,1.6)),(17,(0,2.4,-1.6)),(22.4,(0,2.4,-1.6)),(22.5,(0,-60,0))]},
    clips={Y:[(0,'ready',1),(13,'calm',.8,.3),(17,'ready',1.1,.2)],R:[(0,'look',1),(17,'idle',1,0)],H:[(0,'cast',.4),(5,'cast',.55,.2),(8.8,'idle',1,.5),(17,'wave',1,0),(20.2,'idle',1,.4)]},
    lines=[(.7,1.8,'rania',"Youssef... don't."),(2.8,1.6,'youssef',"I wasn't planning to."),(9.3,3.2,'herald','The Hinge has awakened.'),(13.4,3.3,'youssef','I really need people to stop calling me that.')],
    sounds=[(.2,'drum'),(.6,'drum'),(1.0,'drum'),(1.6,'drum'),(3.4,'deep'),(4.6,'rush'),(7.4,'splash'),(8.9,'growl'),(17.3,'drum'),(17.7,'drum'),(18.1,'drum'),(18.66,'slam')],
    looks=[(0,{'glow':1.15}),(4.4,{'glow':1.3}),(18.6,{'glow':1.3}),(18.7,{'glow':1.7}),(19.4,{'glow':1.15})],
    events=[(.2,'beat'),(.6,'beat'),(1.0,'beat'),(1.6,'long'),(3.4,'red'),(4.8,'bursts'),(6.2,'bursts'),(7.6,'bursts'),(18.66,'slams')])
    s.cine(g,'cin-ch01-04','THE BROKEN WEAPON',21,[
        (0,[(0,(4.6,1.7,2.4),(0,1.75,1.3),48),(1.5,(4.0,1.6,2.2),(0,1.7,1.5),44),(1.56,(4.0,1.6,2.2),(0,1.7,1.5),40),(3.2,(4.3,1.5,2.9),(0,1.3,2.4),44)],{'shake':{'strength':.05,'speed':15}}),
        (3.2,[(0,(1.9,1.9,3.1),(-.1,1.55,5.6),42),(3.4,(1.6,1.95,3.5),(.05,1.75,5.6),36)]),
        (6.6,[(0,(4.4,1.65,10.2),(6.6,1.35,12.5),40),(2.4,(4.6,1.6,10.5),(6.6,1.4,12.5),36)]),
        (9.0,[(0,(1.0,2.05,3.7),(.05,1.95,5.6),34),(1.9,(.9,2.05,3.8),(.05,1.95,5.6),32)]),
        (10.9,[(0,(3.7,1.9,14.2),(6.8,1.2,11.6),46),(2.6,(3.3,2.1,13.6),(8.6,1.1,2.0),48)]),
        (13.5,[(0,(1.1,2.05,3.6),(.05,1.95,5.6),36),(1.9,(1.0,2.05,3.7),(.05,1.95,5.6),34)]),
        (15.4,[(0,(6.8,5.6,14.6),(0,1.6,0),52),(5.6,(4.4,3.4,13.4),(0,1.9,0),52)],{'shake':{'strength':.05,'speed':12}}),
    ],moves={Y:[(0,(0,P,3.1),0),(1.55,(0,P,3.1),0),(2.4,(0,P,5.2),0),(3.2,(0,P,5.6),0),(15.38,(0,P,5.6),0),(15.4,(4,0,9.6),.39),(21,(4,0,9.6),.39)],
             R:[(0,(6.4,0,12.4),.4),(10.9,(6.4,0,12.4),.4),(11.4,(6.6,0,11.4),-.25),(15.3,(9.8,0,-5),-.2),(15.4,(6.4,0,-13.6),-2.0),(21,(6.4,0,-13.6),-2.0)],
             H:[(0,(0,P,.0),math.pi),(15.38,(0,P,0),math.pi),(16.2,(0,.7,0),math.pi),(18.4,(0,.95,0),math.pi),(21,(0,.95,0),math.pi)],
             'Film light':[(0,(2.6,3.2,3.6)),(3.18,(2.6,3.2,3.6)),(3.2,(2.2,3.0,3.2)),(6.58,(2.2,3.0,3.2)),(6.6,(4.4,2.6,11.0)),(8.98,(4.4,2.6,11.0)),(9,(2.2,3.0,3.4)),(10.88,(2.2,3.0,3.4)),(10.9,(5.4,2.8,12.2)),(12.4,(7.4,2.8,5.0)),(13.48,(8.4,2.8,1.0)),(13.5,(2.2,3.0,3.4)),(15.38,(2.2,3.0,3.4)),(15.4,(0,-60,0)),(21,(0,-60,0))],
             'Broken off':[(0,(0,-70,0),0),(1.54,(0,-70,0),0),(1.56,(.1,2.0,2.4),.4),(1.9,(1.2,2.6,1.9),3.2),(2.3,(2.4,2.2,1.4),6.0),(2.75,(3.4,.5,1.1),8.4),(3.1,(3.9,.47,1.0),9),(21,(3.9,.47,1.0),9)],
             'Red light':[(0,(0,-60,0)),(15.38,(0,-60,0)),(15.4,(0,1.4,0)),(21,(0,2.4,0))]},
    clips={Y:[(0,'guard',1),(1.55,'hurt',.9,.05),(3.2,'ready',.7,.3),(9,'calm',1,.3),(15.4,'ready',1,0)],R:[(0,'look',1),(6.6,'talk',1),(10.9,'run',1.05,.1),(15.4,'bend',1,0),(18,'look',1)],H:[(0,'wait',1),(2.2,'idle',1,.5),(15.4,'cast',.45,.1),(20,'cast',.3,.3)]},
    lines=[(6.8,2.1,'rania',"The chamber! It's reacting to it!"),(9.2,1.6,'youssef','What does that mean?'),(11.0,2.2,'rania','I need to reach the controls!'),(13.6,1.8,'youssef','Of course you do!')],
    sounds=[(.5,'growl'),(1.5,'clang'),(1.55,'crash'),(2.9,'clang',{'volume':.5}),(4.8,'echo-step'),(15.4,'creak'),(16,'rush'),(17.2,'drum'),(17.6,'drum'),(18,'drum'),(18.6,'drum')],
    shows={B['bar']:[(0,True),(1.55,False)],B['half']:[(0,False),(1.55,True)],B['echo']:[(0,False),(4.8,True)]},
    looks=[(0,{'glow':1.15}),(1.54,{'glow':1.15}),(1.57,{'glow':2.0}),(2.1,{'glow':1.15})],
    events=[(1.55,'breaks'),(4.8,'lights'),(16.2,'ties'),(17.2,'beat'),(17.6,'beat'),(18,'beat'),(18.6,'long')])
    s.cine(g,'cin-ch01-05','THE HERALD DEFEATED',29,[
        (0,[(0,(1.7,2.7,8.4),(0,1.9,3.6),42),(5,(1.3,2.5,7.8),(0,2.0,3.6),37)]),
        (5,[(0,(-1.3,2.2,6.2),(0,2.45,3.4),36),(3.4,(-1.1,2.2,5.8),(0,2.5,3.4),31)]),
        (8.4,[(0,(4.2,2.1,4.7),(0,2.0,4.6),44),(4.8,(3.8,2.15,4.7),(0,2.1,4.6),39)]),
        (13.2,[(0,(3.6,1.6,-5.2),(4.6,1.35,-8.6),36),(2.6,(3.7,1.6,-5.6),(4.6,1.4,-8.6),31)]),
        (15.8,[(0,(3.0,1.7,6.6),(0,1.4,3.6),46),(3.0,(2.6,1.7,6.2),(0,.9,3.6),42)],{'shake':{'strength':.03,'speed':12}}),
        (18.8,[(0,(.75,1.5,4.9),(0,.9,3.7),30),(3.6,(.6,1.4,4.7),(0,.9,3.7),24)]),
        (22.4,[(0,(-1.9,2.0,3.9),(.3,1.65,5.5),42),(6.6,(-2.1,2.05,3.5),(.7,1.7,5.4),37)]),
    ],moves={Y:[(0,(0,P,5.6),0),(29,(0,P,5.6),0)],R:[(0,(4.6,0,-8.6),3.3),(18.7,(4.6,0,-8.6),3.3),(18.8,(1.5,P,5.0),1.2),(29,(1.5,P,5.0),1.2)],
             'Film light':[(0,(2.4,3.6,6.4)),(8.38,(2.4,3.6,6.4)),(8.4,(2.6,3.2,5.2)),(13.18,(2.6,3.2,5.2)),(13.2,(3.4,2.6,-6.2)),(15.78,(3.4,2.6,-6.2)),(15.8,(1.6,2.6,5.4)),(22.38,(1.6,2.6,5.4)),(22.4,(-1.6,3.0,3.8)),(28.9,(-1.6,3.0,3.8)),(29,(0,-60,0))],
             H:[(0,(0,P,3.4),math.pi),(15.8,(0,P,3.4),math.pi,(1,1,1)),(17.6,(0,P-.1,3.4),math.pi,(1.2,.02,1.2)),(17.7,(0,-60,0),math.pi,(1,1,1)),(29,(0,-60,0),math.pi,(1,1,1))],
             'Heap salt':[(0,(0,-70,0)),(16.3,(0,-70,0),None,(.2,.05,.2)),(16.32,(0,P,3.6),None,(.2,.05,.2)),(17.8,(0,P,3.6),None,(.8,.8,.8)),(29,(0,P,3.6),None,(.8,.8,.8))],
             **{f'House key {q}':[(0,(0,-70,0),.5,(2,2,2)),(17.9,(0,-70,0),.5,(2,2,2)),(17.92,(.12,P+.3,3.86),.5,(2,2,2)),(24.2,(.12,P+.3,3.86),.5,(2,2,2)),(24.22,(0,-70,0),.5,(2,2,2)),(29,(0,-70,0),.5,(2,2,2))] for q in('iron','cable')},
             'Bright shard':[(0,(0,-70,0)),(17.9,(0,-70,0)),(17.92,(-.16,P+.36,3.78),.3),(24.2,(-.16,P+.36,3.78),.3),(24.22,(0,-70,0),.3),(29,(0,-70,0),.3)]},
    clips={Y:[(0,'ready',.9),(5,'calm',.7,.4),(22.8,'pick',1.2,.2),(26,'calm',.8,.4)],R:[(0,'look',1),(22,'look',1,.3)],H:[(0,'pain',.45),(8.4,'cast',.32,.5)]},
    lines=[(5.6,3.0,'herald','You came back too early.'),(10.2,1.5,'youssef','What?'),(25.2,2.0,'youssef','A key. He gave it to me.')],
    sounds=[(.6,'crack'),(2.8,'crack'),(8.6,'breath'),(15.9,'sink'),(16.2,'hit-glass'),(20,'drop'),(24.2,'take')],
    looks=[(0,{'glow':1.15}),(5,{'glow':1.35}),(16,{'glow':1.5}),(18,{'glow':1.1})],
    events=[(.6,'cracks'),(2.8,'cracks'),(8.6,'cracks'),(15.7,'dissolves'),(16.1,'falls'),(16.8,'falls')])
