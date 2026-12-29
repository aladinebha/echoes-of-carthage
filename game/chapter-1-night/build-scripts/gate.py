"""B, the second half: from the theatre past the cathedral, under the clipped trees of Avenue de France, to Bab el Bhar and the square of the pool. The square, its houses and the way the gate is turned
follow the map and a photograph taken from a roof on the Medina side. Map data © OpenStreetMap contributors"""
from base import *
from town import *
from life import *
from grounds import ROAD
BAB=(-10.1,610.5,-14.4); AX=math.radians(BAB[2])
LOOKS.update({'pale':('n-pale',{'relief':.35,'gloss':.4,'tint':'#fff6e4'}),'ashlar':('n-pale',{'relief':.45,'gloss':.4,'tint':'#fffaf0'}),'panes':('n-panes',{'gloss':.7,'relief':.15,'glow':'n-panes-glow','glowStrength':1.15}),'rail':('n-rail',{'doubleSided':True,'gloss':.4,'relief':0}),
 'band':('n-concrete',{'tint':'#5e5a5c','relief':.4,'gloss':.7}),'setts':('n-paved',{'tint':'#6a6462','relief':.8,'gloss':.7}),'pool':('white',{'tint':'#05070b','gloss':1,'relief':0}),'redlamp':('n-redlamp',{'glow':'n-redlamp','glowStrength':1.35,'gloss':.2}),'kiosk':('white',{'tint':'#2c7c48','gloss':.5}),
 'cross':('n-cross',{'glow':'n-cross','glowStrength':2.2,'doubleSided':True,'relief':0})})
WHITE={'facade':{'tint':'#fffefa','relief':.2},'inside':{'tint':'#f0e4cc'},'cloth':{'tint':'#f2ead8'},'lamp':{'to':130},'shop':{'glowStrength':.9}}
def place(u,v):
    """a place in the metres of the gate (u to the south, v to the west) on the map"""
    return BAB[0]+u*math.cos(AX)+v*math.sin(AX),BAB[1]-u*math.sin(AX)+v*math.cos(AX)
def clipped(t,places):
    """the ficus trees of the street, cut like one long hedge. They stand further apart than on the promenade, so that each is a little longer"""
    for n,(x,z) in enumerate(places):
        k='ficus-a' if n%2 else 'ficus-b'; c=[1.02,1+.02*(n*7%4),1.27]; turn=180*(n//2%2); tint=['#ffffff','#f2f6ea','#fafff2'][n%3]
        t.one(f'Clipped {n+1}',k,'n-green',x,z,turn,c,rng=(0,46),doubleSided=True); t.s.all[-1]['components']['Tags']=['thin']; t.one(f'Clipped {n+1} crown',k+'-crown','n-thicket',x,z,turn,c,rng=(0,46),tint=tint); t.one(f'Clipped {n+1} far','ficus-far','n-green',x,z,turn,c,rng=(46,430),doubleSided=True,tint=tint); t.s.fence(f'Clipped trunk {n+1}',(x,1.5,z),(.6,3,.6))
def parked(t,places):
    """cars that nobody has fetched. No light burns in them"""
    old={k:next(e for e in t.ev.all if e['components'].get('MeshRenderer',{}).get('mesh')==k)['components']['MeshRenderer'] for k in('taxi3','car3')}
    for i,(kind,x,z,turn) in enumerate(places):
        a=turn+90
        for w,mesh,rng in(('near',kind,[0,17]),('far','lite-'+kind,[17,220])): t.s.add(f'Left car {i+1} {w}',Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(a-180))},MeshRenderer={**copy.deepcopy(old[kind]),'mesh':mesh,'range':rng})
        q=abs(math.sin(math.radians(turn)))>.5; t.s.fence(f'Left car wall {i+1}',(x,.8,z),(4.2,1.6,1.9) if q else (1.9,1.6,4.2))
def france(t):
    """Avenue de France with its real width: arcades on both sides as far as Rue Amilcar, then the houses that really stand at the square"""
    s=t.s; t.grounds(['france','france-road','mouth']); t.room('Kerbs','gr-kerbs',0,0); tint=['#fff6e8','#f6ecd8','#fffaf2','#f2e6d2','#fdf0da']
    for i in range(13):
        z=348+i*12
        for side in(0,1):
            if side and 432<=z<444: continue # Rue Charles de Gaulle goes off here
            look={'facade':{'tint':tint[(i*3+side)%5]},'front':{'tint':tint[(i*3+side)%5],'glowStrength':.62},'shop':{'glowStrength':.6},'lamp':{'to':130}}
            t.room(f'Arcade {"south" if side else "north"} {i+1}','arcade',6.2 if side else -18.4,z+12 if side else z,90 if side else -90,look=look); t.solid(f'Arcade {i+1} {side}','arcade',6.2 if side else -18.4,z+12 if side else z,90 if side else -90)
    # where a side street goes off, the ends of the houses have arches and windows, too
    for n,x,z,a in(('France south',6.32,347.9,0),('France north',-30.32,347.9,0),('east',18.32,432.1,180),('west',6.32,443.9,0),('Amilcar',18.32,504.1,180),('Poste',-18.32,504.1,180)): t.room(f'Corner {n}','arcade',x,z,a,look={'facade':{'tint':'#f6ecd8'},'front':{'tint':'#f6ecd8','glowStrength':.62},'shop':{'glowStrength':.6}})
    # two rows of clipped trees: from Rue Amilcar on exactly where the map has them, before that in line with them. Where one is missing stands a lantern
    W,E=(lambda z:float(ROAD[0](z))-2.6),(lambda z:float(ROAD[1](z))+2.4); lamps=([367,397,427,457,487],[382,412,450,480]); T=[]
    for side,at in((0,W),(1,E)):
        z=352.
        while z<507:
            if min(abs(z-q) for q in lamps[side])>5 and not(side and 428<z<448): T.append((at(z),z))
            z+=7.5
    T+=[(-15.9+.25*(i%3-1),z) for i,z in enumerate((514.1,522.1,528.7,536.3,542.6,550,557.3,564.7))]+[(-.9+.3*(i%3-1),z) for i,z in enumerate((513.9,521.1,528.2,535.4,543.2,549.4,557.4,564.1,569.4))]; clipped(t,T)
    t.street_lamps([(W(z)+.5,z,5) for z in lamps[0]]+[(E(z)-.5,z,5) for z in lamps[1]]+[(-15.9,507.6,5),(-.8,507.4,5),(-16.6,571.4,5),(-1.2,576,5)],near=(0,80),much=.6)
    for i in range(7): z=360+i*24; s.lamp(f'Lamp under the arcade {i+1}',(-20,3.4,z) if i%2 else (7.9,3.4,z),'#ffb868',9,.6)
    # an empty plot between Rue Amilcar and the next house: a wall, and what grows behind it
    s.mesh('Plot wall',(7.1,1.35,521.2),'box','t-plaster',scale=[.3,2.7,27],tint='#e8dcc6',relief=.4); s.mesh('Plot wall top',(7.1,2.76,521.2),'box','n-concrete',scale=[.44,.12,27],tint='#cfc4b2'); s.wall('Plot',(7.1,2,521.2),(.3,4,27)); s.mesh('Plot wall north',(20,1.35,507.7),'box','t-plaster',scale=[26,2.7,.3],tint='#e8dcc6',relief=.4)
    for i,(x,z,k) in enumerate(((11,513,1.1),(15,522,1.25),(10.5,530,.95))): t.one(f'Plot tree {i+1}','ficus-far','n-green',x,z,40*i,[k,k,k],doubleSided=True,tint='#dfe8d0')
def bab(t):
    """the gate of the sea and the square around it, as they really are"""
    s=t.s; x,z,a=BAB; at=place; bh=dict(x=x,z=z,turn=a)
    t.room('Bab el Bhar','bhar',**bh,look={'sand':{'tint':'#f6dab0','relief':.8},'lamp':{'tint':'#ffc040','glowStrength':3.2}}); t.room('Mast','flag',*at(0,-3.55),a+20,y=8.6,look={'flag':{'to':400}},scale=[1,.62,1])
    for i,(u,v) in enumerate([(q*k,v) for q in(-1,1) for k in(3.55,6.3) for v in(-2.9,0,2.9)]): px,pz=at(u,v); s.wall(f'Gate wall {i+1}',(px,3,pz),(2.6,6,2.7))
    px,pz=at(0,0); s.wall('Gate over the arch',(px,8,pz),(11,3.4,7)) # the camera stays below it
    t.room('Victoire ground','vic-ground',**bh,look={'asphalt':{'relief':.7,'gloss':.4},'slabs':{'tint':'#d6cec4'}}); t.room('Victoire floor','vic-floor',**bh,look={'slabs':{'tint':'#cfc6be'}}); t.room('Victoire strings','vic-strings',**bh)
    # the white house at the corner, the lower one beside it, the one with the cut corner across the street, the houses of the Medina
    t.room('White house','vic-south',9.0,602.8,89.2,look=WHITE); t.solid('White house','vic-south',9.0,602.8,90); t.room('House beside it','vic-south2',9.4,567.7,90,look={**WHITE,'facade':{'tint':'#fbf1dc'}}); t.solid('House beside it','vic-south2',9.4,567.7,90)
    t.room('Corner house','vic-north',-23.7,507.3,-90,look={**WHITE,'facade':{'tint':'#f8ecd0'},'cloth':{'tint':'#ffffff'}}); t.solid('Corner house','vic-north',-23.7,507.3,-90); t.room('Medina','vic-west',**bh,look={'facade':{'tint':'#fffaf0'},'shop':{'glowStrength':1.0}})
    # behind them, and at the ends of the streets that go off
    for i,(k,u,v,q) in enumerate((('house-b',0,58,180),('house-c',-20,62,180),('house-a',22,60,180),('deco-b',-38,40,150),('house-d',44,30,-90),('house-b',46,6,-90))): t.house(f'Behind the square {i+1}',k,*at(u,v),a+q,near=False,windows=.8)
    t.row('Rue Mongi Slim',['house-c','house-b'],(566,1),-66,'z',1,near=False); t.row('Rue Al Jazira',['house-c','house-b'],(596,1),47,'z',-1,near=False)
    t.one('Palm at the gate','palm-a','n-green',1.9,597.4,30,[1,.92,1],rng=(0,420)); s.all[-1]['components']['Tags']=['thin']; s.fence('Palm trunk',(1.9,1.5,597.4),(.6,3,.6))
    for i,(px,pz,k) in enumerate(((-25.0,583.0,.62),(-21.6,584.4,.6))): t.one(f'Round tree {i+1}','ficus-b-crown','n-thicket',px,pz,70*i,[k,k*.95,k*.85],y=-1.05,doubleSided=False); t.room(f'Round tree {i+1} foot','planter',px,pz,0,60)
    # two lanterns on the square, west of the gate; two before it
    t.street_lamps([(*at(-8.7,9.0),5),(*at(8.7,9.0),5)],near=(0,120),much=.42); t.street_lamps([(-19.4,592.2,5),(4.6,585.4,5),(*at(-17.4,-1.5),5),(18.6,613.4,5)],near=(0,120),much=.8)
    parked(t,[('car3',*at(-11.2,-1.0),180-14),('car3',*at(11.6,-.6),-14),('car3',*at(5.6,6.9),186),('taxi3',*at(19.6,-4.4),60),('car3',-22.4,588.6,80),('car3',-23.6,594.4,92),('car3',-23.0,600.0,84),('taxi3',-24.8,605.8,75),*[('car3',float(ROAD[1](q))-1.05,q,0) for q in(511,517.2,529.6,541,553,559.4)]])
    s.mesh('Dark ground',(-10,-.35,560),'box','p-asphalt',scale=[420,.1,440],tint='#3a3438',relief=.3,gloss=.3)
    # what burns in the arch, and the floodlight on the golden stone
    for n,u,v,y,c,r,q in(('Red light of the gate',0,.6,2.4,'#ff3420',17,1.5),('Red light behind',0,6.4,2.0,'#ff2a1c',12,.8),('Red light before',.4,-6.4,1.0,'#ff4a28',12,.7),('Flood of the gate',-5.6,5.9,7.4,'#ffb840',7,.5),('Flood on the avenue 1',-5.6,-8.0,6.4,'#ffbe60',13,.5),('Flood on the avenue 2',5.6,-8.0,6.4,'#ffbe60',13,.5)): px,pz=at(u,v); s.lamp(n,(px,y,pz),c,r,q)
    px,pz=at(0,2.4); s.mesh('Red mist',(px,2.7,pz),'fx-card','soft',scale=[7,8,1],turn=AX,blend='light',tint='#ff301850',unlit=True,doubleSided=True,fog=False)
    px,pz=at(0,-1); s.add('Embers',Transform3D={'position':[px,.4,pz]},ParticleEmitter={'atlas':'bits','frame':1,'rate':30,'life':[1.6,4],'speed':[.4,1.8],'spread':50,'direction':[0,1,0],'pull':[.3,.5,-.4],'area':[2.2,.2,4],'size':[.12,.03],'color':'#ff8040c0','colorEnd':'#ff200000','blend':'additive'})
def make(g,lab,OUT):
    s=Stage('gate','Avenue de France and the gate of the sea',{'clearColor':'#160a14','fogColor':'#2a1420','fogNear':36,'fogFar':560,'haze':.62,'wet':{'height':0,'strength':.88,'puddles':.6,'streaks':.4,'ripples':.12}},{**NIGHT,'glow':.8},1.2)
    s.add('Moon',Light={'kind':'sun','direction':[.36,-.46,.81],'color':'#6a62a0','ambient':'#3a2c44','ground':'#3a1e1c'},Tags=['light'])
    t=Town(s,g); t.avenue(205,345,sky='n-sky-red',lamps=(205,262)); next(e for e in s.all if e['name']=='Sky')['components']['Transform3D']['position']=[0,0,420]; france(t); bab(t); L=Life(s,g,t)
    P=json.load(open('/home/user/meshy-work/g4/places.json'))
    for i,(x,z) in enumerate(P['trees']+P['side']):
        if 205<=z<=345: s.fence(f'Trunk {i+1}',(x,1.5,z),(.7,3,.7))
    C=[('taxi3',-11.4,226,180,0),('car3',11.6,240,8,0),('car3',-8.6,382,177,0),('taxi3',-3.3,408,-3,0),('taxi3',-9.6,534,182,0)]; L.cars(C)
    for i,(k,x,z,a,m) in enumerate(C): s.fence(f'Car wall {i+1}',(x,.8,z),(1.8,1.6,4.3))
    t.street_lamps([(x,z,5) for x,z in((-22,282),(-22,324),(15,282),(15,322))]); t.street_lamps([(x,z,1) for x,z in((-5,272),(5,284),(-8,316),(6,330))])
    for i,(x,z) in enumerate(((-33.6,292),(-33.6,300),(-33.6,311),(-33.6,319))): s.lamp(f'Light on the cathedral {i+1}',(x,1,z),'#ffb464',22,1.0)
    s.fence('Scholar wall',(-6,1.5,305),(4,3,4)); s.wall('Cathedral wall',(-74,6,305.5),(72,12,36))
    # the works beside the church, whose pump stands still: the radio is on the cable drum, and the only white light of the square shines on it
    near={'range':[0,95]}; s.built('Works','sitefour',look={k:{**near,**q} for k,q in {'iron':{},'concrete':{},'board':{},'cable':{'relief':.3},'flame':{'tint':'#ffa83c','glowStrength':.12},'planks':{'doubleSided':False},'wood':{},'black':{'relief':0,'gloss':.95,'tint':'#1a1c22'},'yellow':{},'mud':{'gloss':.7,'tint':'#6a5a4c'},'red':{},'dark':{},'stone':{},'pipe':{},'lamp':{'tint':'#e6f0ff','glowStrength':1.6},'white':{'tint':'#f4f4f0','gloss':.5},'tea':{'texture':'n-clay','gloss':.85,'tint':'#b05a20'},'page':{}}.items()},at=(-29.8,0,297.5),thin=True)
    s.lamp('Light of the works',(-29.9,1.75,296.7),'#dce8ff',6.5,.62); s.lamp('Warning light',(-26.2,2.3,293.2),'#ff9a30',3.2,.7); s.cones([(-25.3,284.7),(-25.0,293.7),(-27.4,294.1),(-24.6,288.9)])
    r=s.add('Barrier 1',Transform3D={'position':[-24.4,0,286.2],'rotation':yaw(math.radians(78))},Body3D={'shape':'box','size':[1.8,1.35,.3],'offset':[0,.7,0],'mass':22,'friction':.45,'bounce':.2}); s.built('Barrier 1','barrier',look={'lamp':{'tint':'#ffa83c','glowStrength':.12,'unlit':True}},parent=r)
    s.boxes([(x,y,z,w,a) for x,z,q in ((-17.2,447,1),(-17.4,462,-1),(-17.2,481,1),(5.0,455,1),(4.9,474,-1),(5.1,488,1)) for y,w,a,dx,dz in ((0,.62,8*q,0,0),(0,.55,-14*q,.05,.72),(.48,.5,22*q,.02,.1)) for x,z in [(x+dx,z+dz)]])
    T=((7.4,574.6),(7.2,579.4),(7.5,584.6),(7.3,590.2),(7.4,596.4)); s.tables(T); s.chairs([(x+math.sin(a)*.66,z+math.cos(a)*.66,math.degrees(a)+j) for i,(x,z) in enumerate(T) for a,j in ((.5+i,7),(2.7+i,-12),(4.6+i,4))])
    mouths(s,((-7.8,452,30),(-2.6,470,190),(-10.2,484,80)),1); curtains(s,'Water wall',((-6,436,33,0),(-6,498,33,0)))
    s.mesh('Broken paving',(-7.2,.05,597.5),'fx-flat','n-dark',scale=[5.2,1,5.2],tint='#050406',unlit=True,visible=False)
    s.hero(lab,None,(-1,.06,214),math.pi); s.take(t.av,'Rania','Rania',p=(.6,0,213.2),turn=math.pi,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    for i in range(6): s.built(f'Wave {i+1}','ripple',look={'light':{'texture':'wave','blend':'light','tint':'#ff503800','unlit':True,'doubleSided':True,'visible':False,'fog':False}},at=(0,-80,0))
    s.herald(lab,'The Crimson Herald',(0,-60,0),0); s.silts(lab,5); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera(far=1300); s.over(); s.page(); s.frame()
    s.wall('Floor',(0,-.5,440),(260,1,560)); s.script('Stage','gate')
    s.save(OUT); print('gate things',len(s.all))
