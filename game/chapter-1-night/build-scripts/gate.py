"""B, the second half: from the theatre past the cathedral, through the arcades of Avenue de France, to Bab el Bhar"""
from base import *
from town import *
from life import *
BAB=(-9.6,610.6,14.5)
def france(t):
    """Avenue de France with its real width: arcades on both sides, twelve metres each, and the street in between"""
    s=t.s; t.grounds(['france','france-road','gate','mouth']); t.room('Kerbs','gr-kerbs',0,0); R=np.random.RandomState(8); tint=['#fff6e8','#f6ecd8','#fffaf2','#f2e6d2','#fdf0da']
    for i in range(21):
        z=348+i*12
        for side in(0,1):
            if side and 432<=z<444: continue # Rue Charles de Gaulle goes off here
            look={'facade':{'tint':tint[(i*3+side)%5]},'front':{'tint':tint[(i*3+side)%5],'glowStrength':.62},'shop':{'glowStrength':.6},'lamp':{'to':130}}
            t.room(f'Arcade {"south" if side else "north"} {i+1}','arcade',6.2 if side else -18.4,z+12 if side else z,90 if side else -90,look=look); t.solid(f'Arcade {i+1} {side}','arcade',6.2 if side else -18.4,z+12 if side else z,90 if side else -90)
    t.street_lamps([(x,z+(7 if x>0 else 0),5) for x in(-14.3,3.1) for z in range(362,600,28)],near=(0,80))
    for i in range(10): z=360+i*24; s.lamp(f'Lamp under the arcade {i+1}',(-20,3.4,z) if i%2 else (7.9,3.4,z),'#ffb868',9,1.1)
def bab(t):
    """the gate of the sea, where it stands on the map, and the square around it"""
    s=t.s; x,z,a=BAB; t.room('Bab el Bhar','bhar',x,z,a,look={'sand':{'tint':'#f4e2c4','relief':.8},'lamp':{'tint':'#ffb060'}})
    c,q=math.cos(math.radians(a)),math.sin(math.radians(a))
    for i,(u,v) in enumerate(((-5.2,-3),(-5.2,0),(-5.2,3),(5.2,-3),(5.2,0),(5.2,3))): s.wall(f'Gate wall {i+1}',(x+u*c+v*q,3,z-u*q+v*c),(4.4,6,2.9))
    s.wall('Gate over the arch',(x,8.6,z),(11,2.6,8)) # the camera stays below it
    t.row('Victoire back',['house-a','deco-a','house-c','house-b'],(-52,1),664,'x',-1); t.row('Victoire north',['house-c','house-d','house-a'],(603,1),-41,'z',1); t.row('Victoire south',['house-b','house-d','house-c'],(603,1),25,'z',-1)
    # what burns in the arch
    s.lamp('Red light of the gate',(x,2.4,z+1),'#ff3420',34,2.6); s.lamp('Red light behind',(x-1,3.6,z+9),'#ff2a1c',30,2.2); s.lamp('Red light before',(x+1.2,1.2,z-7),'#ff4a28',22,1.3)
    s.mesh('Red mist',(x,3.4,z+2.4),'fx-card','soft',scale=[11,11,1],blend='light',tint='#ff301860',unlit=True,doubleSided=True,fog=False)
    s.add('Embers',Transform3D={'position':[x,.4,z-1]},ParticleEmitter={'atlas':'bits','frame':1,'rate':34,'life':[1.6,4],'speed':[.4,1.8],'spread':50,'direction':[0,1,0],'pull':[.2,.5,-.4],'area':[5,.2,6],'size':[.12,.03],'color':'#ff8040c0','colorEnd':'#ff200000','blend':'additive'})
def make(g,lab,OUT):
    s=Stage('gate','Avenue de France and the gate of the sea',{'clearColor':'#160a14','fogColor':'#2a1420','fogNear':36,'fogFar':560,'haze':.62,'wet':{'height':0,'strength':.88,'puddles':.6,'streaks':.4,'ripples':.12}},{**NIGHT,'glow':1.25},1.2)
    s.add('Moon',Light={'kind':'sun','direction':[.36,-.46,.81],'color':'#6a62a0','ambient':'#3a2c44','ground':'#3a1e1c'},Tags=['light'])
    t=Town(s,g); t.avenue(205,345,sky='n-sky-red',lamps=(205,262)); france(t); bab(t); L=Life(s,g,t)
    P=json.load(open('/home/user/meshy-work/g4/places.json'))
    for i,(x,z) in enumerate(P['trees']+P['side']):
        if 205<=z<=345: s.fence(f'Trunk {i+1}',(x,1.5,z),(.7,3,.7))
    L.cars([('taxi3',-11.4,226,180,0),('car3',11.6,240,8,0),('car3',-11.8,382,176,0),('taxi3',.6,408,-6,0),('car3',.4,520,0,0),('taxi3',-11.6,566,184,0)])
    for i,(x,z,r) in enumerate(((-11.4,226,2.2),(11.6,240,2.2),(-11.8,382,2.2),(.6,408,2.2),(.4,520,2.2),(-11.6,566,2.2))): s.fence(f'Car wall {i+1}',(x,.8,z),(1.8,1.6,4.3))
    t.street_lamps([(x,z,5) for x,z in((-22,282),(-22,324),(15,282),(15,322))]); t.street_lamps([(x,z,1) for x,z in((-5,272),(5,284),(-8,316),(6,330))])
    for i,(x,z) in enumerate(((-33.6,292),(-33.6,300),(-33.6,311),(-33.6,319))): s.lamp(f'Light on the cathedral {i+1}',(x,1,z),'#ffb464',22,1.0)
    s.fence('Scholar wall',(-6,1.5,305),(4,3,4)); s.wall('Cathedral wall',(-74,6,305.5),(72,12,36))
    s.mesh('Radio',(-29.8,1.02,297.4),'box',None,scale=[.09,.24,.05],tint='#e0b02c',gloss=.5,edge=.6,glow='white',glowStrength=.12); s.mesh('Radio box',(-29.8,.45,297.5),'box','n-yellow',scale=[.8,.9,.5],relief=.3); s.fence('Radio wall',(-29.8,.5,297.5),(.9,1,.6))
    mouths(s,((-7.8,452,30),(-2.2,470,190),(-10.6,484,80)),1); curtains(s,'Water wall',((-6,436,33,0),(-6,498,33,0)))
    s.mesh('Broken paving',(BAB[0]+2.6,.05,BAB[1]-13),'fx-flat','n-dark',scale=[5.2,1,5.2],tint='#050406',unlit=True,visible=False)
    s.hero(lab,None,(-1,.06,214),math.pi); s.take(t.av,'Rania','Rania',p=(.6,0,213.2),turn=math.pi,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    for i in range(6): s.built(f'Wave {i+1}','ripple',look={'light':{'texture':'wave','blend':'light','tint':'#ff503800','unlit':True,'doubleSided':True,'visible':False,'fog':False}},at=(0,-80,0))
    s.herald(lab,'The Crimson Herald',(0,-60,0),0); s.silts(lab,5); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera(far=1300); s.over(); s.page(); s.frame()
    s.wall('Floor',(0,-.5,440),(260,1,560)); s.script('Stage','gate')
    s.save(OUT); print('gate things',len(s.all))
