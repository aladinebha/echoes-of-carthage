"""python3 -I build3.py <new folder> <chapter 1> <lab of chapter 2> <lab>: chapter 3, The Man From Tomorrow, with its seven scenes"""
import sys
out,base,lab2,lab3=sys.argv[1:5];sys.argv=['build2.py',out,base,lab2]
s=open('/root/r32scripts/echo10/build2.py').read().split('# -- 1. ')[0].replace('Game(out,base,[lab])','Game(out,base,[lab,LAB3])').replace("('held','appears','signs','grave','beach','night','oracle','temple-eye','lane')","('held',)");LAB3=lab3
s=s.replace("out,base,lab=sys.argv[1:4]","out,base,lab=sys.argv[1:4]")
exec(compile(s,'kit','exec'))
L3=Scene.read(lab3+'/scenes/main.json');HUTS=json.load(open(G7+'huts.json'))
NAMES=dict(field='field-work',house='house-pour',bridges='bridges',ride='ride',hall='hall-cup',measure='measure-table',colossus='colossus-fights',older='older-fights')
for f,i in NAMES.items(): G.script(i,H+f'game3/{f}.ts')
G.script('harbour-eye',H+'game3/harbour-eye.ts');G.gone|=set()
CL=lambda n:L3.find(n)['components']['AnimationPlayer']['clips']
def clip(who,new,frm,at): CL(who)[new]=pose(CL(who)[frm],at)
clip('colossus','down','kneel',.2);clip('king','knelt','kneel',.2)
from aim import aim
def person(s,who,name,p,turn=0,names=('idle','talk'),script=None,props=None,**k): return s.take(L3,who,name,p,turn,names,script=script,props=props,**k)
def prop(s,n,name,p,turn=0,scale=None,**m): return s.mesh(name,p,n+'-body','p-'+n,turn,scale,**{'relief':.4,'gloss':.25,**m})
def tree(s,name,x,z,k=.55,turn=0,**_):
    """an olive tree: two kinds, turned and stretched"""
    m='olive' if int(turn*10)%2 else 'olive2'
    for q in('wood','twig'): s.mesh(name+(' ' if q=='wood' else ', leaves'),(x,-.05,z),f'{m}-{q}','t-'+q,turn,(k*2.1,k*1.9,k*2.1),gloss=.15,**({'sway':.3,'glow':'t-twig','glowStrength':.2} if q=='twig' else {'relief':.8}))
    s.wall('Around '+name,(x,1,z),(.7,2,.7))
def tufts(s,places):
    for i,(x,z) in enumerate(places): s.mesh(f'Dry grass {i+1}',(x,0,z),'tuft-straw','t-straw',i*2.4,.75+.5*((i*7)%5)/5,sway=.4)
def bucket(s,h):
    e=s.below(h,'RightHand');s.mesh('Bucket in his hand',(.0,.42,.0),'bucket-metal','t-metal',0,(1,-1,1),e,relief=.3,gloss=.6,metal=.6,doubleSided=True);s.all[-1]['components']['Script']={'script':'held','props':{'is':4}}
def clay(s,h):
    e=s.below(h,'RightHand');s.mesh('Clay cup in his hand',(0,.1,.03),'claycup-limestone','t-limestone',0,1.2,e,relief=.4,gloss=.2);s.all[-1]['components']['Script']={'script':'held','props':{'is':5}}
def follow(s,p,at,fov,far,**k):
    e=s.script('Eye','follow',p,**k);s.camera(e,(k.get('side',.5),k.get('high',1.4),k.get('back',3.6)),(.1,1.22,-1),fov,far=far);s.words(L3);s.save(out)

# -- 1. the field where the harbour was
f=Scene('field','The field of Utica',{'clearColor':'#9cc4e4','fogColor':'#dcd8c4','fogNear':50,'fogFar':700,'haze':.45},MODERN(glow=.5,glowThreshold=.9,vignette=.2))
sky(f,(0,-20,-20),'p-sky-day');SUN(f,[-.5,-.68,-.42],'#ffeac0','#8aa6d0','#c8ac78');room(f,'field')
for i in range(150):
    c,r=i%15,i//15;x=(c-7)*3.0+(1.2 if r%2 else 0);z=9-r*4.6
    if abs(x)<3.4 or (x<-3 and -11<z<-2.5) or (x>4 and x<16 and -24<z<-9.5) or z<-36: continue
    f.mesh(f'Wheat {i}',(x,-.03,z),'wheat-ear','t-ear',(i*3)%4*pi/2*(1 if i%2 else 1)+.12*math.sin(i*5.1),(1.4,1+.1*math.sin(i*3.7),1.75),sway=.4,gloss=.1,glow='t-ear',glowStrength=.26)
tufts(f,[(sd*(2.0+.5*((i*5)%4)/4),7-i*1.9) for i in range(20) for sd in(-1,1)]+[(-4.5-.9*i,-3.5-(i%3)) for i in range(6)])
for sd in(-1,1): f.mesh('Gate left' if sd<0 else 'Gate right',(sd*1.62,0,-9.0),'span-gate' if False else 'box','t-wood',0 if sd<0 else pi,(.01,.01,.01))
for i,(x,z,k) in enumerate(((-6.5,-32,.5),(-10.5,-36,.6),(6.8,-31.5,.55),(10.5,-35,.5),(-14.5,-31,.55),(15,-32,.6),(-20,-24,.5),(20.5,-20,.55),(-17,-2,.55),(19,1,.5),(3.9,-35.2,.42))): tree(f,f'Olive tree {i+1}',x,z,k,i*1.3)
for i,(x,z,w,h) in enumerate(((-120,-260,150,26),(40,-300,190,34),(190,-240,120,22))): f.mesh(f'Far hill {i+1}',(x,-6,z),'ball',scale=(w,h,50),tint='#8f9c86')
f.d['entities']=[e for e in f.all if e['name'] not in('Gate left','Gate right')]
for sd in(-1,1):
    g=f.add('Gate left' if sd<0 else 'Gate right',Transform3D={'position':[sd*1.62,0,-9.0],**({'rotation':yaw(pi)} if sd>0 else {})})
    for k in range(4): f.mesh(f'Board {sd} {k}',(.78,.34+.3*k,0),'box','t-wood',0,(1.5,.1,.04),g,relief=.5,tint='#c8b8a0')
    for x in(.1,1.46): f.mesh(f'Post {sd} {x}',(x,.78,.03),'box','t-wood',0,(.08,1.1,.05),g,relief=.5,tint='#b8a890')
thing(f,'anchor','Anchor',(.1,0,-8.75),0,.95)
prop(f,'drill','Drill',(9.8,0,-17.5),pi*.75);f.wall('Around the drill',(9.8,1,-17.5),(2.6,2,2.6));f.add('Mud from the drill',Transform3D={'position':[9,.2,-16.4]},ParticleEmitter={'atlas':'motes','frame':0,'rate':26,'life':[.5,1.1],'speed':[1,2.2],'direction':[-.4,1,.3],'spread':22,'area':[.2,0,.2],'size':[.1,.24],'color':'#b8a888a0','colorEnd':'#b8a88800'})
for i,(x,z) in enumerate(((7.6,-15.4),(6.6,-16.6))): thing(f,'bucket',f'Bucket {i+1}',(x,0,z),i,1.3)
hf=hero(f,(0,.06,4.4));jasmine(f,hf);bucket(f,hf);rania(f,(.95,0,4.1),props={'beside':1.0,'room':12})
person(f,'farmer','Farmer',(-2.9,0,-6.9),-pi*.75,script='folk',props={'says':'ch3-s1-field/farmer','hint':'talk','near':2.6})
person(f,'nader','Nader',(7.0,0,-14.6),pi*.9,script='folk',props={'says':'ch3-s1-field/nader','hint':'talk','near':2.7,'after':'met_farmer'})
f.script('The field','field-work',gate=-9,drillX=7.0,drillZ=-14.6);f.script('To the house','way',(0,0,-38.4),to='house',after='has_water',shut='water_first',wide=2.6,deep=1.0,hint='go_in')
follow(f,(0,0,4.4),None,56,1600,back=3.6,high=1.45,side=.5,first=8.4,left=-24,right=24,air='air',music='day',loud=.22,echo=.3,wet=.02)

# -- 2. the House of the Cascade
h=Scene('house','The House of the Cascade',{'clearColor':'#9cc4e4','fogColor':'#e0d6bc','fogNear':40,'fogFar':700,'haze':.45},MODERN(glow=.55,glowThreshold=.88,vignette=.24))
sky(h,(0,-20,-20),'p-sky-day');SUN(h,[-.46,-.7,-.45],'#ffe4b4','#8aa6d0','#c8ac78');room(h,'house')
h.mesh('Mosaic',(0,-.385,-7),'plane','p-mosaic',scale=(6,1,5.6),relief=.35,gloss=.55)
for i,(x,z,k) in enumerate(((-1.35,-5.25,2.3),(2.0,-7.1,2.1),(-1.5,-8.7,2.4))): h.mesh(f'Dust {i+1}',(x,-.372+.002*i,z),'round','t-rock',scale=(k,.01,k*.85),turn=i*1.7,tint='#cdb48c',relief=.6)
h.mesh('Water in the pool',(0,-.46,-7),'plane','t-water',scale=(6,1,5.6),textureScale=3,tint='#7fc4dc70',gloss=.95)
h.mesh('Sea below',(0,-30,-7),'plane','water',scale=(6,1,5.6),textureScale=6,otherSide='window');h.mesh('Evening below',(0,0,-20),'dome','p-sky-deep',unlit=True,doubleSided=True,fog=False,otherSide='part')
for i,(x,z,hh) in enumerate(((-1.6,-9.2,3.4),(1.8,-10.4,3.4),(-2.6,-12.5,2.2))): h.mesh(f'Column below {i+1}',(x,0,z),'column','p-column',i,otherSide='part')
for i in range(6): thing(h,'fish',f'Fish {i+1}',(0,-40,-7),0,1.0+.12*(i%3),tint=('#7fa8d8','#e89a60','#d8c070')[i%3])
for i,(x,z,k) in enumerate(((-12,-14,.6),(13,-10,.55),(-14,2,.5),(13,6,.6),(-6,-24,.55),(7,-23,.6))): tree(h,f'Olive tree {i+1}',x,z,k,i*1.7)
hh=hero(h,(0,.06,5.6));jasmine(h,hh);bucket(h,hh);rania(h,(.95,0,5.3),props={'beside':1.0,'room':7})
h.script('The pool','house-pour',places='-1.35,-5.25 2.0,-7.1 -1.5,-8.7');drops(h)
follow(h,(0,0,5.6),None,57,1600,back=3.5,high=1.55,side=.5,first=9.5,left=-7,right=7,air='air',music='day',loud=.14,echo=.5,wet=.05)

# -- 3. the bridges on the other side
w=Scene('ways','Utica on the other side',{'clearColor':'#131022','fogColor':'#2c2444','fogNear':14,'fogFar':260,'haze':.65,'wet':{'height':-1.13,'strength':.95,'puddles':0,'streaks':.5,'ripples':.12}},MODERN(glow=.8,glowThreshold=.74,glowSize=.05,vignette=.34,grain=.05))
sky(w,(0,-6,-20),'p-sky-deep');SUN(w,[.35,-.6,-.5],'#8c94dc','#443c6c','#2c2648');room(w,'ways');sea(w,-1.15,'#241c3c',-160,0,700,gloss=.95)
for i,(a,b) in enumerate(((-6,-11.4),(-21,-29),(-34.4,-42.4))):
    g=w.add(f'Bridge {i+1}',Transform3D={'position':[0,-40,a],'scale':[1,1,a-b]})
    for k in('slabs','limestone'): w.mesh(f'Bridge {i+1} {k}',(0,0,0),f'span-{k}','t-'+k,parent=g,relief=.5,gloss=.5,tint='#a8ccff')
    w.lamp(f'Light of bridge {i+1}',(0,1.5,(a+b)/2),'#7fb4ff',9,0);w.wall(f'Floor of bridge {i+1}',(0,-.25,(a+b)/2),(3.4,.5,a-b+.4))
for i,(x,z) in enumerate(((1.35,-4.7),(1.35,-19.4),(1.1,-31.4))): w.mesh(f'Water in basin {i+1}',(x,.8,z),'round','t-water',scale=(.98,.02,.98),tint='#9fd0ff',gloss=.95);w.lamp(f'Light of basin {i+1}',(x,1.4,z),'#8fc4ff',4,.9)
for i,(x,z,k,t) in enumerate(((-17,-14,.5,0),(18,-24,.55,1),(-20,-36,.6,2),(19,-46,.5,3),(-13,-58,.55,4),(26,-6,.6,5))): w.mesh(f'Drowned house {i+1}',(x,-5,z),('house-a','house-b')[i%2],'p-houses',t*1.57,k,relief=.6,tint='#6a6488')
for i in range(8): w.mesh(f'Town overhead {i+1}',(-34+22*(i%4),58,-10-40*(i//4)),('house-a','house-b')[i%2],'p-houses',0,(.9,-.9,.9),doubleSided=True,fog=False,unlit=True,tint='#a88470')
w.lamp('Light overhead',(0,34,-24),'#ffb888',30,1.5)
for i,(x,z) in enumerate(((-4.5,-55),(4.2,-57),(-2,-62))): prop(w,'reedhut',f'Hut in the distance {i+1}',(x,0,z-8),i);w.lamp(f'Fire in the distance {i+1}',(x+1,1.2,z-4.5),'#ff9a48',9,1.6)
hw=hero(w,(0,.06,5.6),names=('calm','walk','run'));jasmine(w,hw)
w.cue('huts',(0,0,-46),'ch3-s3-bridge/huts','heard_huts',wide=7);w.script('To the camp','way',(0,0,-57),to='camp',wide=7,deep=1.4,hint='to_fires');w.script('Bridges','bridges');drops(w)
follow(w,(0,0,5.6),None,57,2000,back=3.7,high=1.5,side=.45,first=9.4,air='air',music='deep',loud=.34,echo=2.2,wet=.26)

# -- 4. the camp of the riders
c=Scene('camp','The camp of the riders',{'clearColor':'#5c4a58','fogColor':'#a07c68','fogNear':30,'fogFar':600,'haze':.6},MODERN(glow=.9,glowThreshold=.76,glowSize=.055,vignette=.3,grain=.05))
sky(c,(0,-14,-20),'p-sky-evening');c.mesh('Sky at night',(0,-4000,-20),'dome','p-sky-deep',unlit=True,doubleSided=True,fog=False);SUN(c,[.72,-.34,-.5],'#ffa060','#7a80a8','#a07c60');room(c,'camp')
c.mesh('River',(0,-.42,-66),'plane','t-water',scale=(130,1,13),textureScale=11,tint='#7f93b8',gloss=.95,relief=.25)
for i,(x,z) in enumerate(HUTS):
    prop(c,'reedhut',f'Hut {i+1}',(x,-.03,z),i*2.3,1+.08*math.sin(i*5));c.wall(f'Around hut {i+1}',(x,1,z),(3.0,2,3.0))
    c.add(f'Fire of hut {i+1}',Transform3D={'position':[x,1.7,z]},ParticleEmitter=fire(2.4,.5,46,False))
for i,(x,z) in enumerate(((-14,-13),(1,-28),(15,-13),(3.8,3))): c.add(f'Campfire {i+1}',Transform3D={'position':[x,.15,z]},ParticleEmitter=fire(.4,.2,46));c.lamp(f'Light of campfire {i+1}',(x,1.1,z),'#ff9a48',9,1.5);c.wall(f'Around campfire {i+1}',(x,.5,z),(1.3,1,1.3))
for i,(x,z) in enumerate(((-8,-8),(8,-14),(-8,-28),(12,-32),(-14,-44),(16,-46))): c.lamp(f'Glow of the camp {i+1}',(x,3,z),'#ff6a28',17,0)
mare=person(c,'steed','Mare',(3,0,-1),0,('idle','walk','run'))
for i,(x,z) in enumerate(((-17,-27),(3,-46),(18,-29))):
    for k in range(2): person(c,'steed',f'Horse {i*2+k+1}',(x-.7+1.4*k,0,z-.3+.5*k),.4+k*1.9+i,('idle','run'),body={'tint':('#ffffff','#e8c8a0','#b8b0b0')[(i+k)%3]})
    c.mesh(f'Bar of pen {i+1}',(x,.9,z+3.05),'box','t-wood',0,(2.1,.09,.09),relief=.5,tint='#b89878')
person(c,'rider','Rider',(1.7,0,1.2),pi*.8,('idle','talk'),script='folk',props={'says':'ch3-s4-camp/rider','hint':'talk','near':2.6,'until':'may_ride'})
CL('rider')['fireside']=pose(CL('rider')['sit'],1.0)
for i,(x,z,t) in enumerate(((-15.3,-13,-pi/2),(15,-14.4,0),(2.4,-28.2,pi/2),(-13.4,-11.8,pi*.85))):
    person(c,'rider',f'Somebody at the fire {i+1}',(x,-.0,z),t,('fireside',),body={'tint':('#ffffff','#d8c8b8','#c8d0d8','#f0d8c0')[i]});c.mesh(f'Sack at the fire {i+1}',(x+.18*math.sin(t),.2,z+.18*math.cos(t)),'box','t-rock',t,(.55,.44,.45),relief=.6,tint='#b89870')
hc=hero(c,(0,.06,5.4));jasmine(c,hc)
yr=c.take(CH,'Youssef','Youssef on the horse',(3,0,-1),0,('ride',),{**clips,'ride':pose(clips['sit'],1.0)},None,free=True)
yb=next(e for e in c.all if e['name']=='Youssef on the horse');ya=yb['components']['AnimationPlayer']['clips']['ride'];LR=lambda n,x,y,z:{'Left'+n:(x,y,z),'Right'+n:(-x,y,z)}
aim(c.all,yb,ya,{'Spine02':(0,1,.12),'Spine01':(0,1,.16),'Spine':(0,1,.12),**LR('UpLeg',.6,-.5,.62),**LR('Leg',-.05,-.96,-.28),**LR('Foot',.12,-.5,.85),**LR('Arm',.24,-.86,.42),**LR('ForeArm',-.22,-.3,.92),**LR('Hand',-.1,-.35,.93)},hips=(0,1.62,.02),upright=(.06,0,0))
for e in [e for e in c.all if e['name'].startswith('Jasmine') and 'MeshRenderer' in e['components']][2:]: c.d['entities'].remove(e)
c.script('Riding','ride',huts=' '.join(f'{x},{z}' for x,z in HUTS));drops(c)
follow(c,(0,0,5.4),None,58,2000,back=3.7,high=1.45,side=.5,first=10,left=-30,right=30,air='air',music='deep',loud=.2,echo=.4,wet=.04)

# -- 5. the hall in Cirta
p=Scene('hall','The hall in Cirta',{'clearColor':'#1a1014','fogColor':'#3c2820','fogNear':12,'fogFar':90,'haze':.3},MODERN(glow=.8,glowThreshold=.78,glowSize=.05,vignette=.36,grain=.05))
SUN(p,[.3,-.7,-.4],'#6c6078','#5c4c5c','#54382c');room(p,'hall')
for i,(x,z) in enumerate(((-3.6,1.2),(3.6,-3),(-3.6,-9.6),(3.6,-12.6))): thing(p,'brazier',f'Brazier {i+1}',(x,0,z),i,1.05);p.add(f'Flame {i+1}',Transform3D={'position':[x,1.06,z]},ParticleEmitter=fire(.2,.14,40));p.lamp(f'Light of brazier {i+1}',(x*.9,1.9,z),'#ff9c50',9,1.35);p.wall(f'Around brazier {i+1}',(x,.6,z),(.7,1.2,.7))
p.mesh('Water in the basin of the hall',(3.35,.8,-6.6),'round','t-water',scale=(1.1,.02,1.1),tint='#8fb8d0',gloss=.95)
for sd in(-1,1): p.mesh('Curtain left' if sd<0 else 'Curtain right',(sd*1.26,.02,-16.12),'curtain-plaster','t-plaster',0 if sd<0 else pi,relief=.3,gloss=.15,doubleSided=True,sway=.12)
p.lamp('Lamp behind the curtain',(0,1.7,-17.6),'#ffc070',5,1.5)
person(p,'queen','Sophonisba',(0,-60,-16.55),pi);person(p,'king','Masinissa',(-1.5,0,-3.4),pi*.75,('idle','talk','knelt'),script='folk',props={'says':'ch3-s5-cup/king','hint':'talk','near':2.6,'until':'has_cup'})
thing(p,'claycup','Cup on the step',(0,-60,-15.6),0,1.3);p.mesh('Water on the floor',(0,-.2,-7),'plane','t-water',scale=(8.3,1,24),textureScale=8,tint='#6f9cc870',gloss=.95)
hp=hero(p,(0,.06,3.4));jasmine(p,hp);e=p.below(hp,'RightHand');p.mesh('Cup of the king',(0,.1,.03),'claycup-limestone','t-limestone',0,1.2,e,relief=.4,gloss=.2);p.all[-1]['components']['Script']={'script':'held','props':{'is':1}}
p.script('The cup','hall-cup',basinX=3.35,basinZ=-6.6,curtain=-16.1);drops(p)
follow(p,(0,0,3.4),None,58,200,back=3.4,high=1.45,side=.45,first=4.3,left=-3.6,right=3.6,air='air',music='deep',loud=.22,echo=1.3,wet=.14)

# -- 6. the Measure
RIM={'height':.0,'strength':.45,'puddles':.14,'streaks':.4,'ripples':.03}
def port(id,name):
    s=Scene(id,name,{'clearColor':'#141226','fogColor':'#30284a','fogNear':18,'fogFar':320,'haze':.6,'wet':RIM},MODERN(glow=.85,glowThreshold=.74,glowSize=.05,vignette=.34,grain=.05))
    sky(s,(0,-6,-20),'p-sky-deep');SUN(s,[.4,-.62,-.45],'#98a0e4','#4c4676','#30294e');room(s,'harbour');sea(s,-1.25,'#241e40',-160,0,700,gloss=.95)
    for i,(x,z) in enumerate(((-8.2,-6.5),(8.2,-6.5),(0,-19.2))): s.mesh(f'Water of basin {i+1}',(x,.76,z),'round','t-water',scale=(1.42,.02,1.42),tint='#9fd0ff',gloss=.95);s.lamp(f'Light of basin {i+1}',(x,1.4,z),'#8fc4ff',5,.9)
    for i,(x,z,t,k) in enumerate(((-19,-4,.2,1.6),(20,-12,2.9,1.7),(-21,-20,.1,1.5),(9,-31,1.7,1.6),(-10,-33,1.4,1.7))): thing(s,'sail',f'Ship {i+1}',(x,-1.3,z),t,k,tint='#8c88a8');s.lamp(f'Lamp of ship {i+1}',(x,2.4,z),'#ffb060',7,.9)
    for i,(x,z) in enumerate(((-34,-46),(0,-60),(34,-48))): s.mesh(f'House of the harbour {i+1}',(x,-3,z),('house-a','house-b')[i%2],'p-houses',i*1.2,.7,relief=.6,tint='#6a6488')
    for i in range(6): s.mesh(f'Town overhead {i+1}',(-30+30*(i%3),58,-14-40*(i//3)),('house-a','house-b')[i%2],'p-houses',0,(.9,-.9,.9),doubleSided=True,fog=False,unlit=True,tint='#a88470')
    s.lamp('Light overhead',(0,30,-8),'#ffb888',28,1.5);thing(s,'tongue','Scales',(2.45,0,1.0),.0,1.1)
    for sd in(-1,1): thing(s,'pan','Pan left' if sd<0 else 'Pan right',(2.45+sd*.52,.86,1.0),0,1.1)
    s.wall('Around the scales',(2.45,.6,1.0),(.5,1.2,.5));s.lamp('Light of the Measure',(0,2.5,2.2),'#ffd0a0',7,1.1);drops(s);return s
m=port('measure','The Measure')
for i,(x,t) in enumerate(((-1,'#e0b040'),(0,'#7fc0ff'),(1,'#e8c070'))): m.mesh(f'Filling {i+1}',(x,.93,1.0),'round',None if i==1 else 't-water' if i==0 else 't-rock',scale=(.001,.02,.001),tint=t,gloss=.9 if i<2 else .1)
person(m,'colossus','Heap of iron',(0,0,-14),pi,('down',));m.wall('Around the heap',(0,1.5,-14),(4,3,4))
hm=hero(m,(0,.06,6.2));jasmine(m,hm);m.script('Table','measure-table')
follow(m,(0,0,6.2),None,57,2000,back=3.6,high=1.5,side=.45,first=9,left=-12,right=12,air='air',music='deep',loud=.3,echo=2,wet=.22)

# -- 7. the Iron Colossus
k=port('colossus','The Iron Colossus');hk=hero(k,(0,.06,4.6),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF);jasmine(k,hk);clay(k,hk)
o=person(k,'colossus','Iron Colossus',(0,0,-14),pi,('idle','walk','slam','swing','hit','down'),script='colossus-fights')
sp=k.below(o,'Spine02');ch=k.add('Chest',sp,Transform3D={'position':[0,.1,.3]});k.lamp('Light of the chest',(0,.1,.35),'#8fc0ff',6,0);k.all[-1]['parent']=ch;thing(k,'chair','Chair in the chest',(0,-.12,.02),0,.5,ch)
ol=k.take(L3,'older','Older Youssef',(0,-60,-10),0,('idle','walk','talk','slash','dodge','hit'),script='older-fights')
bar=next(e for e in REF.all if e['name']=='Bar');q=copy.deepcopy(bar);Scene.n=getattr(Scene,'n',0);i=k.add('Bar of the older one',k.below(ol,'RightHand'),**{**q['components']});k.all[-1]['components']['MeshRenderer']['visible']=True;BIG=111.1;t_=k.all[-1]['components']['Transform3D'];t_['position']=[q*BIG for q in t_['position']];t_['scale']=[BIG]*3  # his bones are measured in centimetres
if not any(e['name']=='Sparks' for e in k.all): k.add('Sparks',Transform3D={'position':[0,.1,300]},ParticleEmitter=copy.deepcopy(REF.find('Sparks')['components']['ParticleEmitter']))
thing(k,'claycup','Cup of clay',(0,-60,0),0,1.5);thing(k,'staff','Measure Staff',(0,-60,0),0,1);staff=k.all[-3] if False else None;k.lamp('Light of the cup',(0,-60,0),'#ffd8a0',4,1.2)
k.mesh('Water of the Measure',(0,-30,-5.4),'plane','water',scale=(9,1,8),textureScale=8,otherSide='window');k.mesh('Evening at Zaghouan',(0,0,-20),'dome','p-sky-evening',unlit=True,doubleSided=True,fog=False,otherSide='part')
person(k,'hatem','Hatem',(-.62,-60,-6.6),pi*1.06,body={'otherSide':'part'});person(k,'leila','Leila',(.55,-60,-6.7),pi*.92,body={'otherSide':'part'})
for i,x in enumerate((-2.2,2.2,-3.6,3.6)): k.mesh(f'Column at Zaghouan {i+1}',(x,0,-9.2-.4*(i//2)),'column','p-column',i,otherSide='part')
eye=k.script('Eye','harbour-eye',(0,0,4.6));k.camera(eye,(.4,1.4,4.6),(0,1.3,-.5),56,.15,2000);k.line('Words',500);k.line('Caption',70,'caption','#ffd8a0');k.line('Title',250);k.talk(L3);k.save(out)

G.swap('follow',("    if (!me || !hero || !camera) return;\n    const { back","    if (!me || !hero || !camera || Number(vars.get('busy')) === 1) return;\n    const { back"))
G.swap('ref-walker',("'Siltbound 4', 'Herald'];","'Siltbound 4', 'Iron Colossus', 'Older Youssef'];"),("(foe.n === 5 ? 2.9 : 2.35)","(foe.n === 5 ? 3.9 : foe.n === 6 ? 2.7 : 2.35)"),("if (far < best.far) best","if (far < best.far || i === 5) best"))
J=G.j;J['scenes']=['field','house','ways','camp','hall','measure','colossus'];J['entryScene']='field';J['cinematics']=[];J['name']='Echoes of Carthage, chapter 3'
J['publish'].update(key='echoesofcarthage3',about='A harbour that has become a field, bridges that the water remembers, a horse without reins and an armour with nobody inside. Chapter 3.')
J['texts'].update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',gate_shut='The gate is held by an anchor. Ask the farmer.',to_drill='Water. From the man with the drill, on the right.',to_house='The house with the fish is behind the olive trees.',water_first='The bucket is empty. The fish would notice.',go_in='E: go in',pour_dust='E: pour water on the dust',find_dust='Pour it where the dust lies thick.',dive='E: go in',pool_front='The water is open. Go in at the front of the pool.',touch_water='E: put your hand into the water',forgot='It has forgotten. Touch the water, then run.',to_fires='E: go to the fires',mount='E: get on the mare',to_mare='The mare is waiting.',knees='She runs by herself.  Left, right: lean     Back: pull, and she stops',round_fires='Round the three fires',ride_back='Back to the rider',rider_pull="Rider: You're holding on to her! She thinks you're afraid!",fires_2='Two more fires.',fires_1='One more fire.',fires_0='That was all three. Back to the rider.',open_pen='E: let them out',to_pens='Three pens. The horses are tied up in there.',to_river='To the river',free_1="Rider: They're running! Leave the gate, go on!",free_2="Youssef: They don't look back.",free_3="Rider: That's all of them! Out, to the river!",pour_out='E: pour it out',call_her='E: go to the curtain',cup_or_basin='To the curtain at the end of the hall. Or to the basin.',to_curtain='The curtain, at the end of the hall.',to_king='He is still standing there.',more_oil='The jar     E: one measure of oil',more_water='The wave     E: one measure of water',more_grain='The ear of wheat     E: one measure of grain',weigh='E: let the scales decide',ask_again='E: ask her to read it again',at_measure='Three hollows. The scales are on the right, her voice on the left.',iron_sings='Iron. The bar only sings.',to_harbour_water='Water. In one of the three basins.',now_chest='It kneels. The chest!',duel_hint='He knows every blow. Wait until he has struck.',to_colossus='The Colossus has not moved. Go to it.',what_lies='The hand is open.',take_clay='E: take the cup',to_measure='The water of the Measure is moving.',look_water='E: look into the water',chapter_over='End of chapter 3',begin_again='E: begin again')
used=set()
for q in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(q)[:-5] not in J['scenes']: os.remove(q);continue
    used|={e['components']['Script']['script'] for e in json.load(open(q))['entities'] if 'Script' in e['components']}
for q in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(q)[:-3] not in used: os.remove(q)
for q in glob.glob(out+'/dialogues/ch1-*')+glob.glob(out+'/dialogues/ch2-*')+glob.glob(out+'/cinematics/*'): os.remove(q)
talks=' '.join(open(q).read() for q in glob.glob(out+'/dialogues/*'))
for a,x in J['story'].items():
    if isinstance(x,list): J['story'][a]=[q for q in x if not(isinstance(q,str) and q[:4] in('ch1-','ch2-')) and not(isinstance(q,dict) and a=='characters' and '"'+q['id']+'"' not in talks)]
J['assets']=[a for a in J['assets'] if a['kind']!='script' or a['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook
soundscape(G,{'field':'air-field','house':'air-field','ways':'air-under','camp':'air-fire','hall':'air-church','measure':'air-sea','colossus':'air-sea'});notebook(G,3,'utica=met_farmer fish=heard_huts riders=can_ride camp=night_ride queen=cup_done measure=at_table')
G.look();G.prune();G.save()
