"""python3 -I build4.py <new folder> <chapter 1> <lab of chapter 2> <lab>: chapter 4, The World That Was Lost, with its five scenes"""
import sys
out,base,lab2,lab4=sys.argv[1:5];sys.argv=['build2.py',out,base,lab2]
s=open('/root/r32scripts/echo10/build2.py').read().split('# -- 1. ')[0].replace('Game(out,base,[lab])','Game(out,base,[lab,LAB4])').replace("('held','appears','signs','grave','beach','night','oracle','temple-eye','lane')","('held',)");LAB4=lab4
exec(compile(s,'kit','exec'))
SKIN.update(photo={'relief':0,'gloss':.4},rust={'relief':.6,'gloss':.35,'metal':.25},tile={'relief':.25,'gloss':.75},net={'relief':.2,'gloss':.1})
L4=Scene.read(lab4+'/scenes/main.json')
for f,i in dict(ropes='ropes',fountain='fountain',lock='lock',admiral='admiral-fights',bridge='bridge-evening').items(): G.script(i,H+f'game4/{f}.ts')
G.script('pier-eye',H+'game4/pier-eye.ts')
CL=lambda n:L4.find(n)['components']['AnimationPlayer']['clips']
def person(s,who,name,p,turn=0,names=('idle','talk'),script=None,props=None,**k): return s.take(L4,who,name,p,turn,names,script=script,props=props,**k)
def prop(s,n,name,p,turn=0,scale=None,parent=None,**m): return s.mesh(name,p,n+'-body','p-'+n,turn,scale,parent,**{'relief':.4,'gloss':.3,**m})
R={'z':[.70711,0,0,.70711],'x':[0,0,-.70711,.70711]};INV={'z':[-.70711,0,0,.70711],'x':[0,0,.70711,.70711]}
def tilting(s,name,p,axis,turn=0,parent=None):
    """a thing that a script can tilt round z or x; gives the entity below which its parts hang"""
    a=s.add(name,parent,Transform3D={'position':list(p),**({'rotation':yaw(turn)} if turn else {})});b=s.add(name+' frame',a,Transform3D={'position':[0,0,0],'rotation':R[axis]});c=s.add(name+' tilt',b,Transform3D={'position':[0,0,0]});return s.add(name+' itself',c,Transform3D={'position':[0,0,0],'rotation':INV[axis]})
def parts(s,name,parent,**m):
    for k in json.load(open(G7+name+'.json'))['made']: s.mesh(f'{name} {k}',(0,0,0),f'{name}-{k}','t-'+{'dark':'rock'}.get(k,k),parent=parent,**{**SKIN[k],**m})
def bowl(s,h):
    e=s.below(h,'RightHand');s.mesh('Bowl in his hand',(0,.1,.03),'bowl-wood','t-wood',0,1.1,e,relief=.4,gloss=.35);s.all[-1]['components']['Script']={'script':'held','props':{'is':6}}
def follow(s,p,fov,far,**k):
    e=s.script('Eye','follow',p,**k);s.camera(e,(k.get('side',.5),k.get('high',1.4),k.get('back',3.6)),(.1,1.22,-1),fov,far=far);s.words(L4);s.save(out)
def harbour(s,evening=False):
    T='#ffffff';room(s,'port');room(s,'across',False);sea(s,-1.3,'#215468' if not evening else '#3a4468',-160,0,900,gloss=.72,relief=.8)
    s.mesh('Harbour water',(18,-1.27,-32),'plane','t-water',scale=(34,1,90),textureScale=13,tint='#4a8ca8' if not evening else '#7a78a0',gloss=.85,relief=.35)
    s.mesh('Kiosk pump lime',(1.9,0,-32.4),'pump-lime','t-lime',pi*0,1,relief=.3,gloss=.4);s.mesh('Kiosk pump metal',(1.9,0,-32.4),'pump-metal','t-metal',0,1,**SKIN['metal']);s.mesh('Kiosk pump dark',(1.9,0,-32.4),'pump-dark','t-rock',0,1,**SKIN['dark']);s.wall('Around the pump',(1.9,1,-32.4),(2.6,2,1.8))
    for i,z in enumerate((-8,-15,-22)):
        b=tilting(s,f'Boat {i+1}',(5.35,-1.05,z),'z');prop(s,'blueboat',f'Blue boat {i+1}',(0,-.32,0),pi/2 if i%2 else -pi/2,1,b)
        r=tilting(s,f'Rope {i+1}',(3.12,.46,z),'z');s.mesh(f'Rope {i+1} line',(0,0,0),'rope-rust','t-rust',parent=r,relief=.3,gloss=.1);s.find(f'Rope {i+1} itself')['components']['Transform3D']['scale']=[1.2,.1,1]
    for i,(x,z,t,k) in enumerate(((5.5,2.5,.1,1),(8.4,-4,.3,.95),(9,-12.5,-.2,1.05),(8.6,-28,.15,1),(5.5,-38,0,1.05),(12,-34,.5,.9),(27.6,-5,pi/2,1),(27.8,-13,pi/2,1.1),(27.6,-21,pi/2,.95),(27.8,-30,pi/2,1.05),(27.7,3,pi/2,1),(14.5,-19,.9,.9))): prop(s,'blueboat',f'Moored boat {i+1}',(x,-1.35,z),t+pi/2,k,tint=('#ffffff','#fff0e0','#e8f4ff')[i%3])
    prop(s,'steamer','Old ship',(17,-3.2,-66),pi*.5,1)
    # the lifting bridge over the canal
    B=(64,-3,-205);t=.32
    for k in json.load(open(G7+'bridge.json'))['made']: s.mesh(f'Bridge {k}',B,f'bridge-{k}','t-'+k,t,1.15,**SKIN[k])
    for sd,n in((-1,'left'),(1,'right')):
        c,q=math.cos(t),math.sin(t);x=sd*26*1.15;L=tilting(s,f'Leaf {n}',(B[0]+c*x,B[1]+11*1.15,B[2]-q*x),'z',t if sd<0 else t+pi);s.mesh(f'Leaf {n} rust',(0,0,0),'leaf-rust','t-rust',0,1.15,L,**SKIN['rust'])
        if evening: s.find(f'Leaf {n} tilt')['components']['Transform3D']['rotation']=yaw(1.05)
    for i,(x,z,w,h) in enumerate(((-130,-340,210,44),(60,-420,240,34),(230,-300,150,26))): s.mesh(f'Far hill {i+1}',(x,-8,z),'ball',scale=(w,h,60),tint='#8fa0a8' if not evening else '#5c5878')
    for i,(x,z,t2) in enumerate(((-2,-96,0),(34,-104,.1),(66,-112,.2),(-36,-92,0))): s.mesh(f'Town behind {i+1}',(x,-2.5,z),('house-a','house-b')[i%2],'p-houses',t2,.62,relief=.6,tint='#fff4e0' if not evening else '#a890a8')

# -- 1. the old harbour in the afternoon
f=Scene('port','The old harbour of Bizerte',{'clearColor':'#8fc4ea','fogColor':'#d4e2e8','fogNear':60,'fogFar':900,'haze':.4},MODERN(glow=.5,glowThreshold=.9,vignette=.2))
sky(f,(0,-20,-20),'p-sky-day');SUN(f,[-.52,-.74,-.36],'#fff0d0','#8cacd8','#d0bc94');harbour(f)
hf=hero(f,(0,.06,5.4));jasmine(f,hf);rania(f,(-.95,0,5.0),props={'beside':1.0,'room':2.2})
person(f,'fisher','Fisherman',(2.05,0,-3.0),pi*.8,script='folk',props={'says':'ch4-s1-port/fisher','hint':'talk','near':2.5,'says2':'ch4-s1-port/boots','when2':'ropes_done','until':'has_note'})
thing(f,'boots','Boots',(2.68,.36,1.35),pi*.7,1.25)
person(f,'nader','Nader',(.25,0,-33.6),pi*.9,script='folk',props={'says':'ch4-s1-port/nader-early','hint':'talk','near':2.5,'says2':'ch4-s1-port/nader','when2':'has_note','until':'saw_boots'})
for i,(q,x,z,t,c) in enumerate((('Sitting 1',-3.4,1.72,pi,'sit'),('Sitting 3',-3.4,-14.55,0,'sit'),('Talking 1',-2.6,-11.2,.6,'talk'),('Listening 5',-2.9,-12.4,2.6,'idle'),('Talking 4',-3.1,-22.0,-.5,'talk'),('Listening 6',-2.7,-23.1,-2.9,'idle'),('Listening 3',1.6,-39.8,-pi/2,'idle'))):
    try: f.take(DAY,q,f'Somebody at the harbour {i+1}',(x,0,z),t,script='stay',props={'rank':i,'clip':c,'speed':.8+.08*i})
    except StopIteration: print('nobody called',q)
f.script('Ropes','ropes');f.script('To the house','way',(-.6,0,-45.6),to='keyhouse',after='has_note',shut='note_first',wide=1.6,deep=1.3,hint='go_in')
follow(f,(0,0,5.4),57,1600,back=3.6,high=1.45,side=.45,left=-3.6,right=3.1,first=8.0,air='air',music='day',loud=.24,echo=.4,wet=.04)

# -- 2. the house with the key
h=Scene('keyhouse','The house with the key',{'clearColor':'#8fc4ea','fogColor':'#d8e0e0','fogNear':40,'fogFar':700,'haze':.25},MODERN(glow=.5,glowThreshold=.9,vignette=.24))
sky(h,(0,-20,-20),'p-sky-day');SUN(h,[-.34,-.88,-.3],'#fff0d4','#98b0d4','#d8c4a0');room(h,'patio')
h.lamp('Light of the arcade',(-1.2,2.9,-5.4),'#ffdca8',5,.3);h.lamp('Light of the arcade 2',(1.8,2.9,-5.4),'#ffdca8',5,.3)
h.mesh('Water of the fountain',(0,.6,-.6),'round','t-water',scale=(2.5,.02,2.5),tint='#7fc4d4',gloss=.95);h.mesh('Evening in the water',(0,-3,-.6),'round','water',scale=(2.52,.02,2.52),textureScale=3,otherSide='window')
h.mesh('Sky below',(0,0,-20),'dome','p-sky-deep',unlit=True,doubleSided=True,fog=False,otherSide='part')
for i in range(3): prop(h,'steamer' if i%2==0 else 'blueboat',f'Ship below {i+1}',(-1.2+1.6*i,.2,-6-2*i),i*.8,.12 if i%2==0 else .3,otherSide='part',tint='#a8a0d0')
for i in range(4): h.mesh(f'Ring {i+1}',(0,-3,-.6),'ringfire-plaster',None,i,(.5,.02,.5),unlit=True,tint='#dfeeff80')
h.add('Jet',Transform3D={'position':[0,.72,-.6]},ParticleEmitter={'atlas':'motes','frame':0,'rate':42,'life':[.5,.75],'speed':[1.5,1.9],'direction':[0,1,0],'spread':9,'area':[.02,0,.02],'size':[.05,.03],'color':'#e8f6ffd0','colorEnd':'#e8f6ff40'})
hh=hero(h,(0,.06,3.0));jasmine(h,hh);rania(h,(.95,0,2.7),props={'beside':1.0,'room':3.6})
person(h,'keywoman','Woman of the House',(-1.0,0,-5.9),pi*.92,script='folk',props={'says':'ch4-s2-key/woman','hint':'talk','near':2.6})
h.script('Photograph on the wall','folk',(1.9,0,-6.4),says='ch4-s2-key/photo',hint='look_photo',near=1.9,until='saw_photo');h.script('The fountain','fountain');drops(h)
follow(h,(0,0,3.0),60,900,back=3.0,high=1.5,side=.45,first=4.3,last=-6.9,left=-4.2,right=4.2,air='air',music='day',loud=.14,echo=.8,wet=.1)

# -- 3. the harbour of the ships that never arrived
def night(id,name):
    s=Scene(id,name,{'clearColor':'#121226','fogColor':'#2c2a50','fogNear':22,'fogFar':360,'haze':.62,'wet':{'height':0,'strength':.5,'puddles':.14,'streaks':.45,'ripples':.03}},MODERN(glow=.9,glowThreshold=.72,glowSize=.05,vignette=.34,grain=.05))
    sky(s,(0,-6,-20),'p-sky-deep');SUN(s,[.35,-.66,-.45],'#8c9ae0','#48487a','#2c2a4c');sea(s,-1.4,'#181d3c',-160,0,800,gloss=.35,relief=.7);s.mesh('Lake near',(0,-1.33,-20),'plane','t-water',scale=(130,1,130),textureScale=26,tint='#3a4478',gloss=.75,relief=.35)
    for i in range(8): s.mesh(f'Town overhead {i+1}',(-48+32*(i%4),64,-20-44*(i//4)),('house-a','house-b')[i%2],'p-houses',0,(.9,-.9,.9),doubleSided=True,fog=False,unlit=True,tint='#a88470')
    s.lamp('Light overhead',(0,34,-18),'#ffb888',34,1.3);return s
FOLK=['Listening 1','Listening 3','Listening 5','Listening 6','Listening 2','Listening 4']
def ship(s,i,kind,x,z,t,k=1,people=0,glow=1.1):
    """a ship at rest, its lamps lit, its people at the rail"""
    if kind=='steamer': prop(s,'steamer',f'Ship {i}',(x,-3.0*k,z),t,k,tint='#b0a8c8');top=1.15*k
    elif kind=='sail': k*=1.15;thing(s,'felucca',f'Ship {i}',(x,-.95,z),t,k,tint='#b0a8c8');top=-.33*k
    else: prop(s,'blueboat',f'Ship {i}',(x,-1.5,z),t,1.5*k,tint='#a8a4c8');top=-.3
    s.lamp(f'Lamp of ship {i}',(x,top+2.6,z),'#ffb868',11,glow)
    c,q=math.cos(t),math.sin(t);g=s.add(f'On ship {i}',Transform3D={'position':[x,0,z]})
    for j in range(people):
        a=(-7.4 if kind=='steamer' else 0)*k+(j-(people-1)/2)*1.35;b=1.5*k if kind=='steamer' else 1.0;side=-1 if x>0 else 1;fx,fz=c*a+q*0,-q*a;nx=side*b if abs(q)>.7 else 0;nz=0 if abs(q)>.7 else b
        s.take(DAY,FOLK[(i+j)%len(FOLK)],f'Passenger {i}-{j+1}',(fx+nx,top,fz+nz),math.atan2(-side,-.25) if abs(q)>.7 else pi,('idle' if FOLK[(i+j)%len(FOLK)][0]=='L' else 'talk',),free=True,parent=g,body={'tint':'#8f8ab0'})
        thing(s,'case',f'Suitcase {i}-{j+1}',(fx+nx+.1,top,fz+nz+.42),1.3,1.1,g,tint='#a098b8')
q=night('quay','The ships that never arrived');room(q,'lock')
for i,a in enumerate((('steamer',9.6,-6,pi/2,1,3),('sail',-9.2,1,pi/2,1,2),('steamer',-10,-19,pi/2,.95,3),('blueboat',8,8,pi/2,1,0),('sail',9.5,-26,pi/2,1.1,2),('steamer',22,-22,pi/2,1.2,0),('sail',-21,-8,pi/2,1.2,0),('steamer',-24,-34,pi/2,1.3,0),('sail',18,-48,.4,1.3,0),('steamer',-13,-54,.2,1.2,0),('sail',34,-40,1.2,1.3,0),('steamer',4,-84,0,1.4,0))): ship(q,i+1,*a)
for n,x in(('left',-1.35),('right',1.35)):
    q.mesh(f'Water {n}',(x,1.05,-21.45),'box','t-water',scale=(1.98,.9,1.56),tint='#6fb8ff' if n=='left' else '#ffc890',gloss=.95);q.mesh(f'Float {n}',(x,3.7,-21.5),'ball',None,0,(.42,.42,.42),unlit=True,tint='#8fd0ff' if n=='left' else '#ffc070');q.mesh(f'Pole {n}',(x,3.4,-21.5),'box','t-wood',0,(.05,3.4,.05),tint='#50485c')
q.lamp('Light of the floats',(0,3.6,-19.6),'#c8d8ff',9,.6)
q.mesh('Glass of the lamp',(-2.9,2.34,-7),'ball',None,0,(.26,.36,.26),unlit=True,tint='#ffd890');q.lamp('Light of the lamp',(-2.9,2.4,-6.7),'#ffd080',10,0)
b=tilting(q,'Bell',(2.9,2.2,-11),'z');parts(q,'bell',b)
for i in range(5):
    w=q.add(f'Way {i+1}',Transform3D={'position':[0,-2.6,-25.1-3.78*i]});parts(q,'planks',w)
q.wall('Floor of the way',(0,-.5,-35),(3,1,20.4));q.wall('Rail left',(-1.7,1,-35.3),(.3,3,20));q.wall('Rail right',(1.7,1,-35.3),(.3,3,20))
person(q,'waiter','Man on the Quay',(2.3,0,-2.2),-pi*.55,('look','talk'),script='folk',props={'says':'ch4-s3-quay/waiter','hint':'talk','near':2.5,'waits':'look'})
hq=hero(q,(0,.06,6.2));jasmine(q,hq);q.script('Lock','lock');q.script('To the Admiral','way',(0,0,-42),to='pier',after='way_up',wide=2,deep=1.2);drops(q)
follow(q,(0,0,6.2),58,2000,back=3.7,high=1.5,side=.45,first=8.2,left=-4.2,right=4.2,air='air',music='deep',loud=.34,echo=2,wet=.24)

# -- 4. the pier on the lake
p=night('pier','The Abyssal Admiral');room(p,'pier')
for i,a in enumerate((('steamer',17.5,2,pi/2,1,3),('sail',-17,3,pi/2,1.1,2),('steamer',-19,-14,1.2,1,0),('sail',19,-16,1.9,1.1,2),('steamer',30,-30,1.1,1.2,0),('sail',-32,-26,.8,1.3,0),('steamer',-12,-44,.3,1.2,0),('sail',12,-42,.1,1.3,0),('steamer',44,-8,1.5,1.3,0),('sail',-44,-4,1.4,1.3,0),('steamer',0,-74,0,1.4,0),('sail',30,-66,.4,1.4,0))): ship(p,i+1,*a,glow=1.4)
for i,(x,z) in enumerate(((-6,-3.4),(6,-3.4),(0,-1.2))):
    thing(p,'bollard',f'Post {i+1}',(x,0,z));p.wall(f'Around post {i+1}',(x,.7,z),(1.15,1.4,1.15));t=p.add(f'Chain round post {i+1}',Transform3D={'position':[x,-9,z]})
    for k in range(9): a=k*2*pi/9;p.mesh(f'Loop {i+1}-{k+1}',(.5*math.cos(a),.42+.03*k,.5*math.sin(a)),'chain-rust','t-rust',-a,(1.5,1.5,.36),t,**SKIN['rust'])
o=person(p,'admiral','Abyssal Admiral',(0,-1.5,-14.5),pi,('idle','walk','throw','swing','hit','kneel','pull'),script='admiral-fights')
hd=p.below(o,'Head');p.lamp('Light of his head',(0,.12,.05),'#ffc860',14,2.2);p.all[-1]['parent']=hd;p.mesh('Flame of his head',(0,.13,.0),'ball',None,0,(.12,.17,.12),hd,unlit=True,tint='#ffd070')
for i in range(18):
    k=tilting(p,f'Link {i+1}',(0,-90,0),'x');p.mesh(f'Link {i+1} rust',(0,0,0),'chain-rust','t-rust',0,(1.6,1.6,1),k,**SKIN['rust'],tint='#d8d0d0')
p.mesh('Line of the chain',(0,-9,0),'box',None,0,(.16,.01,1),unlit=True,tint='#ffc070')
ln=p.add('Lane',Transform3D={'position':[0,-9,0]})
for i,q in enumerate((-1.4,1.4)): p.mesh(f'Edge of the lane {i+1}',(0,.03,q),'box',None,0,(21.4,.02,.09),ln,unlit=True,tint='#9ccaff')
for i in range(9): p.mesh(f'Mark in the lane {i+1}',(-9.6+2.4*i,.03,0),'box',None,0,(.7,.02,.09),ln,unlit=True,tint='#6c9cd8')
p.lamp('Light of the ship',(0,1.6,0),'#a8d0ff',8,1.6);p.all[-1]['parent']=ln['id'] if isinstance(ln,dict) else ln
w=p.add('Bow wave',Transform3D={'position':[0,-9,0]})
p.mesh('Wave water',(0,0,0),'wave-water','t-water',0,1,w,relief=.6,gloss=.8,doubleSided=True,tint='#b8dcff');p.mesh('Wave foam',(0,0,0),'wave-lime','t-lime',0,1,w,relief=.8,gloss=.2,tint='#ffffff')
p.add('Spray',w,Transform3D={'position':[-.2,1.5,0]},ParticleEmitter={'atlas':'motes','frame':0,'rate':170,'life':[.35,.9],'speed':[1,3],'direction':[0,1,0],'spread':50,'area':[.4,0,1.3],'size':[.2,.06],'color':'#e8f4ffc0','colorEnd':'#e8f4ff00'})
prop(p,'steamer','Ramming ship',(26,-60,0),0,1,tint='#b8b0d0')
p.add('Sparks',Transform3D={'position':[0,.1,300]},ParticleEmitter=copy.deepcopy(REF.find('Sparks')['components']['ParticleEmitter']))
person(p,'waiter','Man on the Quay',(-3.4,-60,5.6),0,('idle','talk'));person(p,'pilgrim','Pilgrim',(8.2,-60,2.6),pi/2,('idle','talk'))
hp=hero(p,(0,.06,5),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF);jasmine(p,hp);bowl(p,hp)
for e in p.all:
    if e['name']=='Bar': e['components']['MeshRenderer']['visible']=False
# below the water: a dark ball, a light above, and the one who reaches down
p.mesh('Dark water',(0,-80,0),'ball',None,0,(26,26,26),doubleSided=True,unlit=True,fog=False,tint='#0a1830');p.mesh('Light of the surface',(0,-75.4,0),'round','t-water',0,(9,.02,9),unlit=True,doubleSided=True,fog=False,tint='#6fa8d8');p.lamp('Light in the deep',(0,-76.6,1.2),'#8fc8ff',9,1.7)
yu=p.take(CH,'Youssef','Youssef under water',(0,-80,0),.4,('drift',),{**clips,'drift':pose(EVE.find('Youssef in the water')['components']['AnimationPlayer']['clips']['fall'],.5)},None,free=True)
up=tilting(p,'Somebody above',(.35,-50,.3),'z',.5);p.find('Somebody above tilt')['components']['Transform3D']['rotation']=yaw(pi*.93)
an=pose(DAY.find('Rania')['components']['AnimationPlayer']['clips']['idle'],.2);hg=EVE.find('Youssef in the water')['components']['AnimationPlayer']['clips']['hang'];q=[t for t in pose(hg,1.0)['tracks'] if t['property'].startswith('rotation') and any(b in t['target'] for b in('Shoulder','Arm','Hand'))]
an['tracks']=[t for t in an['tracks'] if not any(b in t['target'] for b in('Shoulder','Arm','Hand'))]+q
p.take(DAY,'Rania','Sister above',(0,0,0),0,('reach',),{'reach':an},None,free=True,body={'tint':'#7888a8'});p.all[p.all.index(p.find('Sister above'))]['parent']=up
for e in [e for e in p.all if e['name'].startswith('Jasmine') and 'MeshRenderer' in e['components']][2:]: p.d['entities'].remove(e)
drops(p);eye=p.script('Eye','pier-eye',(0,0,5));p.camera(eye,(.4,1.5,4.6),(0,1.3,-.5),56,.15,2000);p.line('Words',500);p.line('Caption',70,'caption','#ffd8a0');p.talk(L4);p.save(out)

# -- 5. the evening at the bridge
v=Scene('bridge','The evening at the bridge',{'clearColor':'#6c5c78','fogColor':'#a88890','fogNear':50,'fogFar':800,'haze':.55,'wet':{'height':0,'strength':.3,'puddles':.1,'streaks':.3,'ripples':.01}},MODERN(glow=.8,glowThreshold=.78,glowSize=.05,vignette=.28,grain=.04))
sky(v,(0,-14,-20),'p-sky-evening');SUN(v,[.62,-.36,-.5],'#e89058','#686c9c','#745c58');harbour(v,True)
for i,z in enumerate((-5,-19,-33)): v.lamp(f'Lamp of the quay {i+1}',(-1.6,3.3,z),'#ffcc88',9,1.5)
for i,(x,z) in enumerate(((30,-4),(30,-24),(31,-44),(4,-60))): v.lamp(f'Lamp across {i+1}',(x,3,z),'#ffb870',14,1.4)
prop(v,'steamer','Ship in the canal',(60,-3.4,-160),pi*.5,2.2,tint='#c8a8a0')
hv=hero(v,(0,.06,3.0));jasmine(v,hv);bowl(v,hv);rania(v,(.95,0,2.6),props={'beside':1.0,'room':2.2})
v.take(L4,'older','Older Youssef',(1.5,0,-6.2),pi*.35,('idle','walk','talk'))
for i,(n,x,z,t,c) in enumerate((('Talking 1',-2.6,-11.2,.6,'talk'),('Listening 5',-2.9,-12.4,2.6,'idle'),('Listening 6',2.4,-17,-.9,'idle'),('Listening 3',2.4,-26.4,-.8,'idle'))): v.take(DAY,n,f'Somebody waits for the bridge {i+1}',(x,0,z),t,script='stay',props={'rank':i,'clip':c,'speed':.8+.08*i})
v.line('Title',250);v.script('The evening','bridge-evening')
follow(v,(0,0,3.0),57,1600,back=3.7,high=1.45,side=.5,left=-3.6,right=3.1,first=8.0,air='air',music='deep',loud=.2,echo=.5,wet=.06)

G.swap('follow',("    if (!me || !hero || !camera) return;\n    const { back","    if (!me || !hero || !camera || Number(vars.get('busy')) === 1) return;\n    const { back"))
G.swap('folk',("    const { says = '', near","    const { near"),("still = false, after = '', until = '' } = this.props;","still = false, after = '', until = '', when2 = '' } = this.props;\n    const says = (when2 && vars.get(when2) === true ? this.props.says2 : this.props.says) ?? '';"),("  until?: string;\n}>","  until?: string;\n  /** Something else to say from the moment when another variable is true. */\n  says2?: string;\n  when2?: string;\n}>"))
G.swap('sister',("    if (hero.x > 1.6)","    if (vars.get('alone') === true) {\n      // She stays where she is, and looks after him.\n      this.turn(hero.x - me.x, hero.z - me.z, dt * 2);\n      me.yaw = this.yaw;\n      a.speed = 1;\n      a.play('idle');\n      return;\n    }\n    if (hero.x > 1.6)"))
G.swap('ref-walker',("'Siltbound 4', 'Herald'];","'Siltbound 4', 'Abyssal Admiral'];"),("hands === 2 ? 3.1","hands === 4 ? (input.down('faster') ? 3.9 : 2.9) : hands === 2 ? 3.1"),("} else if (!still && hands === 2 && input.pressed('faster')","} else if (!still && (hands === 2 || hands === 4) && input.pressed('faster')"),("if (!at || at.y < -0.2) continue;","if (!at || at.y < -2) continue;"))
J=G.j;J['scenes']=['port','keyhouse','quay','pier','bridge'];J['entryScene']='port';J['cinematics']=[];J['name']='Echoes of Carthage, chapter 4'
J['publish'].update(key='echoesofcarthage4',next='../chapter-5/',about='A pair of boots that nobody fetched, a key without a door, ships whose lamps are still lit, and an evening at the bridge. Chapter 4.')
J['texts'].update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',nothing=' ',note_first='Not yet. The fisherman still has the boots.',go_in='E: go in',rope_hangs='E: loosen the rope',rope_tight='The rope is tight. Wait for the high water.',rope_bites='Fisherman: Fingers! Wait until it hangs!',ropes_2='Fisherman: One! Now the next.',ropes_1='Fisherman: Two! She can breathe again.',ropes_0='Fisherman: All three. Come, I have something for you.',to_ropes='Three blue boats, three ropes, along the quay.',to_fisher='Back to the fisherman.',to_house_4='Through the arch, into the old quarter.',look_photo='E: look at the photograph',turn_tap='E: turn off the tap',find_tap='The water trembles. The tap is behind the lemon tree.',to_fountain='Not a ring on the water now.',dive='E: go in',
 sign_lamp='E: light the lamp',sign_bell='E: ring the bell',sign_horn='E: blow the horn',signs_wrong='The water sinks back. From the beginning: lamp, bell, horn.',next_lamp='When the blue water is low: the lamp.',next_bell='When both are level: the bell.',next_horn='When the blue water is high: the horn.',to_admiral='A pier has come up out of the water, behind the basins.',
 behind_post='Let the chain catch on a bollard: stand behind it.',chain_caught='The chain has caught! To the bollard!',lay_chain='E: lay it round',ship_comes='Rania: A ship! Out of the light!',no_step='He throws it to you.',chain_lies='The end of the chain lies before you.',take_chain='E: pick it up',to_last_post='To the bollard that is still free.',lay_last='E: lay it over the bollard',to_pilgrim='Somebody has come off a ship, on the right.',voice_calls='A voice: Youssef.',walk_away='Walk.',chapter_over='End of chapter 4',go_on='E: go on')
used=set()
for u in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(u)[:-5] not in J['scenes']: os.remove(u);continue
    used|={e['components']['Script']['script'] for e in json.load(open(u))['entities'] if 'Script' in e['components']}
for u in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(u)[:-3] not in used: os.remove(u)
for u in glob.glob(out+'/dialogues/ch1-*')+glob.glob(out+'/dialogues/ch2-*')+glob.glob(out+'/dialogues/notebook[123]*')+glob.glob(out+'/cinematics/*'): os.remove(u)
talks=' '.join(open(u).read() for u in glob.glob(out+'/dialogues/*'))
for a,x in J['story'].items():
    if isinstance(x,list): J['story'][a]=[u for u in x if not(isinstance(u,str) and (u[:4] in('ch1-','ch2-') or u in('notebook1','notebook2'))) and not(isinstance(u,dict) and a=='characters' and '"'+u['id']+'"' not in talks)]
J['assets']=[a for a in J['assets'] if a['kind']!='script' or a['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook,smaller
soundscape(G,{'port':'air-sea','keyhouse':'air-village','quay':'air-under','bridge':'air-sea'});notebook(G,4,'bridge=has_note keys=met_key clock=saw_photo waiter=met_waiter names=admiral_lands bowl=chapter_4')
G.look();G.prune();G.save()
