"""python3 -I build2.py <new folder> <chapter 1> <lab>: chapter 2, The Blood Remembers, with its six scenes"""
import sys;sys.path.insert(0,'/root/r32scripts/echo10')
from scene import *
import glob
out,base,lab=sys.argv[1:4];pi=math.pi;G=Game(out,base,[lab]);H='/root/r32scripts/echo10/';L=Scene.read(lab+'/scenes/main.json')
DAY,EVE,REF,CH,ME,HE,KI=(Scene.read(f'{base}/scenes/{k}.json') for k in('avenue','evening','reflection','church','medina','herald','kitchen'))
G7='/home/user/meshy-work/g7/'
for f in('folk','cue','way','prompt','follow','caption'): G.script(f,H+'game/'+f+'.ts')
for f in('held','appears','signs','grave','beach','night','oracle','temple-eye','lane'): G.script({'signs':'lid-signs','grave':'grave-water','night':'night-shore','oracle':'oracle-fights','lane':'lane-night','beach':'beach-lamp'}.get(f,f),H+'game2/'+f+'.ts')
clips=L.find('youssef10')['components']['AnimationPlayer']['clips']
SKIN={'limestone':{'relief':.7,'gloss':.3},'plaster':{'relief':.25,'gloss':.15},'slabs':{'relief':.8,'gloss':.4},'rock':{'relief':.6,'gloss':.25},'wood':{'relief':.5,'gloss':.45},'gold':{'relief':.5,'gloss':.8,'metal':.8},'metal':{'relief':.3,'gloss':.7,'metal':.8},'dark':{'relief':.3,'gloss':.1},'lime':{'relief':.35,'gloss':.12},'studs':{'relief':.5,'gloss':.35},'lattice':{'relief':.4,'gloss':.3},'setts':{'relief':.9,'gloss':.35}}
def room(s,name,solid=True,p=(0,0,0),turn=0,called=None,parent=None,scale=None,**m):
    r=json.load(open(G7+name+'.json'));ids=[s.mesh(f'{called or name.capitalize()} {k}',p,f'{name}-{k}',None if k=='plaster' and name in('village','grave') else 't-'+{'dark':'rock'}.get(k,k),turn,scale,parent,**{**({'gloss':.12} if k=='plaster' and name in('village','grave') else SKIN[k]),**m}) for k in r['made']]
    if solid:
        for i,(x,y,z,a,b,c) in enumerate(r['solid']): s.wall(f'{name} wall {i+1}',(x,y,z),(a,b,c))
    return ids
def thing(s,name,called,p,turn=0,scale=None,parent=None,**m):
    """a small thing as one entity with its parts below it"""
    i=s.add(called,parent,Transform3D={'position':list(p),**({'rotation':yaw(turn)} if turn else {}),**({'scale':[scale]*3} if scale else {})})
    for k in json.load(open(G7+name+'.json'))['made']: s.mesh(f'{called}, {k}',(0,0,0),f'{name}-{k}','t-'+{'dark':'rock'}.get(k,k),parent=i,**{**SKIN[k],**m})
    return i
def jasmine(s,h):
    e=s.below(h,'Head')
    for k in('plaster','wood'): s.mesh('Jasmine '+k,(-.085,.085,.03),f'jasmine-{k}',None,1.9,1.15,e)
def in_hand(s,h,flame=False):
    e=s.below(h,'RightHand');s.mesh('Cup in his hand',(.0,.09,.03),'cup-metal','t-metal',0,1.25,e,relief=.3,gloss=.7,metal=.8);s.all[-1]['components']['Script']={'script':'held','props':{'is':1}}
    if flame:
        s.mesh('Lamp in his hand',(.0,.09,.02),'oillamp-limestone','t-limestone',0,1.3,e,relief=.4,gloss=.3);s.all[-1]['components']['Script']={'script':'held','props':{'is':2}}
        s.add('Flame in his hand',e,Transform3D={'position':[0,.14,.1]},ParticleEmitter=fire(.05,.035,22),Light={'kind':'lamp','color':'#ffb25c','range':6,'intensity':0},Script={'script':'held','props':{'is':2}})
def hero(s,p,turn=0,script='church-walker',names=('calm','walk','run'),src=CH,**props):
    h=s.take(src,'Youssef',p=p,turn=turn,clips=names,moves=clips if src is CH else None,script=script,props=props or None)
    for e in [e for e in s.all if e['name'].startswith('Jasmine') and 'MeshRenderer' in e['components']]: s.d['entities'].remove(e)
    return h
SUN=lambda s,d,c,a,g:s.add('Sun',Light={'kind':'sun','direction':d,'color':c,'ambient':a,'ground':g},Tags=['light'])
sky=lambda s,p,tex,**m:s.mesh('Sky',p,'dome',tex,unlit=True,doubleSided=True,fog=False,**m)
rania=lambda s,p,script='sister',props=None,names=('idle','walk','run','look','bend','talk'),turn=0,new='Rania':s.take(DAY,'Rania',new=new,p=p,turn=turn,clips=names,script=script,props=props)
MODERN=lambda **k:{'preset':'modern','output':'pixels','lines':720,'fog':True,'glow':.35,'glowThreshold':.92,'glowSize':.04,'grain':.03,'vignette':.16,**k}
def pose(clip,at,name=None):
    """one moment of a movement, held; the back and the head breathe a little"""
    c=copy.deepcopy(clip);c['duration']=4.0
    for t in c['tracks']:
        k=t['keys'];q=next((i for i in range(len(k)-1) if k[i+1][0]>=at),len(k)-2) if len(k)>1 else 0;v=k[0][1] if len(k)==1 else k[q][1]+(k[q+1][1]-k[q][1])*min(1,max(0,(at-k[q][0])/max(1e-6,k[q+1][0]-k[q][0])))
        t['keys']=[[0,round(v,4)]] if t['target'] not in('Spine01','neck') or not t['property'].endswith('.x') else [[0,round(v,4)],[2,round(v+.03,4)],[4,round(v,4)]]
    c.pop('loop',None);return c
KT=min((v,t) for q in L.find('monica')['components']['AnimationPlayer']['clips']['kneel']['tracks'] if q['target']=='Hips' and q['property']=='position.y' for t,v in q['keys'])[1];print('kneels at',KT)
KNEEL=pose(L.find('monica')['components']['AnimationPlayer']['clips']['kneel'],KT)
L.find('monica')['components']['AnimationPlayer']['clips']['pray']=KNEEL
def fire(area,size,rate,playing=True): return {'atlas':'motes','frame':0,'playing':playing,'rate':rate,'life':[.35,.95],'speed':[.5*size/.12,1.5*size/.12],'direction':[0,1,0],'spread':14,'area':[area,0,area],'size':[size,size*.25],'color':'#ffb040','colorEnd':'#ff301000','blend':'additive'}
def drops(s): s.add('Splash',Transform3D={'position':[0,-9,0]},ParticleEmitter={**copy.deepcopy(REF.find('Drops')['components']['ParticleEmitter']),'size':[.035,.015],'speed':[.6,1.6],'area':[.1,0,.1]})
def sea(s,y,tint,z=-160,x=0,size=700,**m): s.mesh('Sea',(x,y,z),'plane','water',scale=(size,1,size),textureScale=size/9,tint=tint,**{'relief':.5,'gloss':.9,**m})
def coast(s,p,turn=0,k=1,tint='#7f8f9c'):
    for i,(x,z,w,h) in enumerate(((0,0,150,34),(90,-14,120,22),(-95,-10,110,16),(170,6,90,12))): c,q=math.cos(turn),math.sin(turn);s.mesh(f'Mountain across the gulf {i+1}',(p[0]+c*x*k+q*z*k,p[1],p[2]-q*x*k+c*z*k),'ball',scale=(w*k,h*k,30*k),turn=turn,tint=tint)
wall=lambda s,n,p,q:s.wall(n,p,q)

# -- 1. the white village
v=Scene('village','The white village',{'clearColor':'#8fbfe8','fogColor':'#cfe0ea','fogNear':40,'fogFar':900,'haze':.35},MODERN(glow=.5,glowThreshold=.9,vignette=.2))
sky(v,(0,-20,-20),'p-sky-day');SUN(v,[-.44,-.8,-.34],'#fff0d2','#8fb0dc','#d8c8a8');room(v,'village');sea(v,-34,'#2f8fc4',-420,0,900);coast(v,(-40,-36,-560),0,1.5)
hv=hero(v,(0,.06,2.6));jasmine(v,hv);rania(v,(.9,0,2.2),props={'beside':.95,'room':1.75})
v.take(ME,'Mahrez','Salah',(-1.75,0,-5.0),-pi*.6,None,script='folk',props={'says':'ch2-s1-village/seller','hint':'talk','near':2.5,'talks':'idle'})
for n,x,z in(('fish',-2.2,-17),('hand',2.2,-26)): v.script(f'Door with the {n}','folk',(x,0,z),says=f'ch2-s1-village/{n}',hint='look_nails',near=1.7)
v.script('Door with the bird','folk',(-2.2,0,-35),says='ch2-s1-village/bird',hint='look_nails',near=1.7,until='bird_door');v.script('Up to the grave','way',(-2.2,0,-35),to='grave',after='bird_door',hint='go_through',wide=1.9,deep=1.1,sound='creak')
v.take(L,'keeperwoman','Woman with the Keys',(-2.1,0,-36.5),-pi*.75,('idle',),script='appears',props={'when':'knocked'})
for i,(q,x,z,t,c) in enumerate((('Talking 1',1.7,-11.2,.6,'talk'),('Listening 5',1.5,-12.6,2.6,'idle'),('Talking 4',-1.8,-28.4,-.5,'talk'),('Listening 6',-1.6,-29.8,-2.6,'idle'),('Listening 3',-4.6,-49.8,.3,'idle'))): v.take(DAY,q,f'Somebody in the lane {i+1}',(x,0,z),t,script='stay',props={'rank':i,'clip':c,'speed':.8+.08*i})
v.take(DAY,'Sitting 1','Somebody on the bench',(2.12,0,-23.2),pi/2,script='stay',props={'rank':1,'clip':'sit'});v.take(DAY,'Listening 1','Somebody at the sea',(1.9,0,-49.6),0,script='stay',props={'rank':1,'clip':'idle'})
v.cue('sea',(0,0,-47),'ch2-s1-village/sea','heard_sea',wide=9);v.script('The lid','lid-signs')
eye=v.script('Eye','follow',(0,0,2.6),back=3.1,high=1.45,side=.4,left=-2.05,right=2.05,first=3.3,air='air',music='day',loud=.24,echo=.6,wet=.07);v.camera(eye,(.4,1.45,3.1),(.1,1.25,-1),58,far=1600);v.words(L);v.save(out)

# -- 2. the grave above the sea
g=Scene('grave','Above the sea',{'clearColor':'#a8cbe6','fogColor':'#d8e2e4','fogNear':40,'fogFar':1000,'haze':.4},MODERN(glow=.55,glowThreshold=.88,vignette=.22))
sky(g,(0,-20,-20),'p-sky-day');SUN(g,[-.62,-.5,-.6],'#ffe6bc','#90a8cc','#c8b48c');room(g,'grave')
for i,(x,z,k) in enumerate(((-9.9,7.7,1.05),(-9.8,-9,.88),(9.8,-7.5,1.1),(9.9,7.9,.92),(-9.9,-15.6,.8),(9.8,-15.8,.96))):
    for q in('wood','twig'): g.mesh(f'Cypress {i+1} {q}',(x,0,z),'cypress-'+q,'t-'+q,i*1.7,(1,k,1),gloss=.12,sway=.2 if q=='twig' else 0)
for i in range(70):
    x=((i*37)%211)/10-10.5;z=((i*53)%277)/10-19
    if abs(x)>1.1 and not(abs(x-6.4)<1.5 and abs(z-.2)<1.4): g.mesh(f'Dry grass {i+1}',(x,0,z),'tuft-straw','t-straw',i*2.4,.55+.5*((i*7)%5)/5,sway=.4)
g.d;sea(g,-38,'#2f86b8',-430,0,900);coast(g,(-70,-40,-560),0,1.5)
hg=hero(g,(0,.06,7.2));jasmine(g,hg);in_hand(g,hg);rania(g,(1.0,0,6.9),props={'beside':1.15,'room':9})
g.mesh('Water in the basin',(0,.3,-10.13),'round','t-water',scale=(.4,.012,.4),tint='#8fd0e8',gloss=.95)
thing(g,'cup','Cup on the ground',(.62,-9,-9.62))
for i,(x,z) in enumerate(((0,0),(0,0),(0,0),(2.3,-8.2))): thing(g,'bird',f'Bird {i+1}',(x,.02 if i==3 else 40,z),0,1.25 if i<3 else 1.1)
g.cue('grave',(0,0,-7.2),'ch2-s2-grave/arrive','heard_grave',wide=4,deep=1.4);g.script('Water for the grave','grave-water');g.script('Down to the beach','way',(0,0,-16.6),to='beach',after='grave_done',hint='down_beach',shut='basin_first',wide=1.6,deep=1.3);drops(g)
eye=g.script('Eye','follow',(0,0,7.2),back=3.6,high=1.5,side=.5,first=8.2,left=-10.2,right=10.2,air='air',music='day',loud=.13,echo=.3,wet=.02);g.camera(eye,(.5,1.5,3.6),(.1,1.2,-1),56,far=1600);g.words(L);g.save(out)

# -- 3. the shore in the evening
PX,PZ=-3.0,-9.0
def beach(id,name,env,look):
    s=Scene(id,name,env,look);room(s,'shore');return s
WET={'height':.0,'strength':.5,'puddles':.12,'streaks':.35,'ripples':.03}
b=beach('beach','The shore of Carthage',{'clearColor':'#6a6274','fogColor':'#b09a98','fogNear':30,'fogFar':1000,'haze':.5,'wet':WET},MODERN(glow=.8,glowThreshold=.78,glowSize=.05,vignette=.28,grain=.045))
sky(b,(0,-6,-20),'p-sky-evening');SUN(b,[.75,-.3,-.55],'#ffa868','#8c96bc','#b08c74');sea(b,-.14,'#5a7a94',-160,-250,800);coast(b,(-60,-3,-420),0,1,'#6a6478')
b.wall('Not further along',(4,1,-15.2),(18,3,.4))
hb=hero(b,(6.2,.06,4.6),turn=pi*.1);jasmine(b,hb);rania(b,(7.1,0,4.2),props={'beside':1.05,'room':8.4})
b.mesh('Still water',(PX,.02,PZ),'plane','water',scale=(6.5,1,6.5),textureScale=6.5,otherSide='window');b.mesh('Night beyond the water',(0,0,-20),'dome','p-sky-deep',unlit=True,doubleSided=True,fog=False,otherSide='part')
b.take(L,'monica','Monica in the water',(PX+.2,0,PZ-.9),pi*.8,('pray',),body={'otherSide':'part','tint':'#ffe0c0'});b.mesh('Lamp in the water',(PX+.9,.12,PZ-.4),'ball',scale=.16,tint='#ffca78',unlit=True,otherSide='part');b.lamp('Light of the lamp in the water',(PX+.8,.5,PZ-.4),'#ffb868',5,1.2)
b.cue('flat',(5,0,1.2),'ch2-s3-beach/flat','heard_flat',wide=9);b.cue('light',(PX+2,0,PZ+.4),'ch2-s3-beach/light','heard_light',wide=3.4,deep=3,who='Still water');b.script('Into the water','beach-lamp',(0,0,0),x=PX+.7,z=PZ+.5)
eye=b.script('Eye','follow',(6.2,0,4.6),back=3.7,high=1.4,side=.5,first=8.6,left=-2.6,right=9.3,air='air',music='deep',loud=.12,echo=.3,wet=.02);b.camera(eye,(.5,1.4,3.7),(.1,1.2,-1),56,far=1800);b.words(L);b.save(out)

# -- 4. the night in which Monica prays
n=beach('night','The night on the shore',{'clearColor':'#0c1024','fogColor':'#1c2440','fogNear':16,'fogFar':420,'haze':.6,'wet':{**WET,'strength':.65,'streaks':.4}},MODERN(glow=1.0,glowThreshold=.7,glowSize=.06,vignette=.36,grain=.055))
sky(n,(0,-6,-20),'p-sky-deep');SUN(n,[.3,-.7,-.5],'#7c90d8','#38446c','#2a2c48');sea(n,-.14,'#2c3c5c',-160,-250,800)
hn=hero(n,(1.4,.06,-2.2),turn=0);jasmine(n,hn);in_hand(n,hn,True)
n.take(L,'monica','Monica',(5.6,0,-7.6),pi*.62,('pray','talk','idle'),script='folk',props={'says':'ch2-s4-night/monica','hint':'talk','near':2.6,'waits':'pray','until':'met_monica'})
thing(n,'oillamp','Lamp of Monica',(4.75,.34,-7.1),2,1.6);n.mesh('Stone under the lamp',(4.75,.16,-7.1),'box','t-limestone',.4,(.5,.34,.42),relief=.7);n.add('Flame of Monica',Transform3D={'position':[4.72,.46,-7.0]},ParticleEmitter=fire(.03,.05,26));n.lamp('Light of Monica',(4.7,1.0,-6.9),'#ffb25c',7,1.0)
for i,(x,z) in enumerate(((5.2,-18.6),(4.4,-30.6),(3.6,-42.2))):
    thing(n,'brazier',f'Brazier {i+1}',(x,0,z),i,1.35);n.wall(f'Around brazier {i+1}',(x,.6,z),(.9,1.2,.9));n.add(f'Fire {i+1}',Transform3D={'position':[x,1.36,z]},ParticleEmitter=fire(.3,.2,60,False));n.lamp(f'Light of fire {i+1}',(x,2.1,z),'#ff9a48',12,0)
n.mesh('Wave',(-12,.012,-22),'plane','water',scale=(18,1,70),textureScale=9,tint='#3a5078',gloss=.95);n.mesh('Foam',(-3,.02,-22),'box','t-plaster',scale=(.09,.02,70),tint='#a8bce0',relief=.8)
thing(n,'sail','Ship',(-46,-.2,-52),.9,1.5);n.mesh('Lamp of the ship',(-44,3,-51),'ball',scale=.5,tint='#ffca78',unlit=True)
# the same shore overhead, in the evening from which he comes
for k in('plaster','limestone','rock'): n.mesh(f'Shore overhead {k}',(4,60,-10),f'shore-{k}','t-'+k,0,(1.6,-1.6,1.6),doubleSided=True,fog=False,unlit=True,tint='#b08a78')
n.lamp('Light overhead',(4,40,-14),'#ffb080',26,1.6)
n.lamp('Glow on the hill',(6,4,8),'#ff6a30',16,0);n.add('Fire on the hill',Transform3D={'position':[3.5,1,12]},ParticleEmitter=fire(9,.5,90,False))
n.script('Night on the shore','night-shore');drops(n)
eye=n.script('Eye','follow',(1.4,0,-2.2),back=3.8,high=1.45,side=.5,first=8.4,left=-2.4,right=9.3,air='air',music='deep',loud=.3,echo=1.4,wet=.12);n.camera(eye,(.5,1.45,3.8),(.1,1.2,-1),56,far=2000);n.words(L);n.save(out)

# -- 5. the burning temple
t=Scene('temple','The burning temple',{'clearColor':'#1c0c0a','fogColor':'#4a2418','fogNear':14,'fogFar':240,'haze':.6},MODERN(glow=.9,glowThreshold=.74,glowSize=.055,vignette=.38,grain=.06))
sky(t,(0,-4,-20),'p-sky-deep',tint='#ff9068');SUN(t,[.25,-.55,.75],'#ffb088','#5c5064','#8a4630');room(t,'temple')
t.mesh('Hill',(0,-2.4,-10),'box','t-rock',scale=(120,.4,120),relief=.6,tint='#5a4a48')
for i,(x,z,k) in enumerate(((-34,-30,1.4),(33,-36,1.7),(-26,-52,1.3),(24,-60,1.5),(-46,0,1.4),(44,4,1.6))): t.mesh(f'Burnt house {i+1}',(x,-3,z),('house-a','house-b')[i%2],'p-houses',i*1.7,.55*k,relief=.6,tint='#5a4440');t.add(f'Fire of the town {i+1}',Transform3D={'position':[x*.8,0,z*.9]},ParticleEmitter=fire(8,.7,16))
hh=hero(t,(0,.06,4.0),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF);jasmine(t,hh);in_hand(t,hh)
o=t.take(L,'oracle','Oracle',(0,0,-9),pi,('idle','walk','cast','cast2','slam','hit'),script='oracle-fights',body={'glow':'oracle-image-0','glowStrength':.25});t.add('Light of the Oracle',o,Transform3D={'position':[0,1.7,-.5]},Light={'kind':'lamp','color':'#ff7a38','range':6,'intensity':1.1})
t.mesh('Water in the basin of the temple',(-3.4,.8,1.0),'round','t-water',scale=(1.1,.02,1.1),tint='#9fd8f0',gloss=.95);t.lamp('Light of the water',(-3.4,1.5,1.0),'#9fd0ff',4.5,.7)
for i,(x,z,toy) in enumerate(((-7.4,-9.5,'horse'),(7.4,-10.5,'ship'),(0,-18.6,'top'))):
    t.mesh(f'Stone under fire {i+1}',(x,.45,z),'box','t-limestone',.3*i,(1.0,.9,1.0),relief=.7,tint='#8a7c78');t.wall(f'Around fire {i+1}',(x,.6,z),(1.0,1.2,1.0));thing(t,toy,f'Toy {toy}',(x,.88,z),.8*i,1.3);t.add(f'Fire {i+1}',Transform3D={'position':[x,1.0,z]},ParticleEmitter=fire(.42,.24,70));t.lamp(f'Light of fire {i+1}',(x,2.1,z),'#ff8a3c',11,1.9)
for i in range(4): t.add(f'Ember {i+1}',Transform3D={'position':[0,-9,0]},ParticleEmitter={**fire(.9,.3,220,False),'speed':[2.5,6]},Light={'kind':'lamp','color':'#ff6a28','range':5,'intensity':0});t.mesh(f'Glow {i+1}',(0,-9,0),'spot-plaster',None,tint='#ff7a30',unlit=True)
t.mesh('Ring of fire',(0,-9,0),'ringfire-plaster',None,tint='#ff8a38',unlit=True,doubleSided=True)
for i,(x,z) in enumerate(((-10.2,-21),(10.2,-21),(0,-24),(-11.2,-4.5),(11.2,-7))): t.add(f'Fire in the temple {i+1}',Transform3D={'position':[x,.2,z]},ParticleEmitter=fire(1.4,.5,46))
for i,(x,z) in enumerate(((-9,-20),(9,-20),(0,-25))): t.lamp(f'Glow of the temple {i+1}',(x,3,z),'#ff5a28',13,1.3)
t.add('Ash of her',Transform3D={'position':[0,.8,-9]},ParticleEmitter={'atlas':'motes','frame':0,'playing':False,'rate':90,'life':[2,4.5],'speed':[.3,1.1],'direction':[0,1,0],'spread':30,'area':[.6,1.2,.6],'size':[.05,.015],'color':'#d8c8c0c0','colorEnd':'#d8c8c000'})
t.add('Ash in the air',Transform3D={'position':[0,3.5,-8]},ParticleEmitter={'atlas':'motes','frame':0,'rate':16,'life':[5,9],'speed':[.05,.3],'direction':[.3,-1,0],'spread':180,'area':[22,5,24],'size':[.045,.02],'color':'#ffc0a090','colorEnd':'#ffc0a000'})
thing(t,'edge','Witness Edge',(0,-60,-9),0,1.1);t.add('Sparks',Transform3D={'position':[0,.1,0]},ParticleEmitter=copy.deepcopy(REF.find('Sparks')['components']['ParticleEmitter']));drops(t)
eye=t.script('Eye','temple-eye',(0,0,4));t.camera(eye,(.4,1.35,4.6),(0,1.2,-.5),56,.15,2000);t.line('Words',500);t.line('Caption',70,'caption','#ffd8a0');t.talk(L);t.save(out)
G.swap('ref-walker',("'Siltbound 4', 'Herald'];","'Siltbound 4', 'Herald', 'Oracle'];"),("(foe.n === 5 ? 2.9 : 2.35)","(foe.n >= 5 ? 2.9 : 2.35)"))

# -- 6. the lane at night
QX,QZ=.35,-28.5
l=Scene('lane','The village at night',{'clearColor':'#12162a','fogColor':'#28304c','fogNear':14,'fogFar':300,'haze':.55,'wet':{'height':0,'strength':.75,'puddles':.5,'streaks':.4,'ripples':.03}},MODERN(glow=1.0,glowThreshold=.72,glowSize=.055,vignette=.36,grain=.05))
sky(l,(0,-20,-20),'p-sky-evening',tint='#5a6ca8');SUN(l,[.3,-.75,.4],'#8ca0e0','#46547e','#3a3c58');room(l,'village');sea(l,-34,'#26385c',-420,0,900)
for i,(x,z) in enumerate(((-2.3,-3),(2.3,-14),(-2.3,-24),(2.3,-31),(-2.3,-41))): l.mesh(f'Lantern {i+1}',(x,3.0,z),'ball',scale=(.2,.3,.2),tint='#ffd898',unlit=True);l.lamp(f'Light of a lantern {i+1}',(x*.85,2.8,z),'#ffb868',8.5,1.6)
hl=hero(l,(0,.06,2.4));jasmine(l,hl);rania(l,(.9,0,2.0),props={'beside':.95,'room':1.75})
l.mesh('The puddle',(QX,.014,QZ),'plane','water',scale=(3.2,1,3.2),textureScale=3.2,otherSide='window');l.mesh('Evening beyond the water',(0,0,-20),'dome','p-sky-evening',unlit=True,doubleSided=True,fog=False,otherSide='part')
rania(l,(QX,-60,QZ-.75),None,names=('bend',),turn=pi,new='Rania in the puddle')
for e in l.all:
    if e.get('parent')==l.find('Rania in the puddle')['id'] and e['name']=='Body': e['components']['MeshRenderer'].update(otherSide='part',tint='#fff0dc')
ol=l.take(KI,'Older Youssef',p=(QX,-60,QZ+1.2),turn=0)
l.cue('walk',(0,0,-8),'ch2-s6-lane/walk','heard_walk');l.cue('shoe',(0,0,QZ+1.4),'ch2-s6-lane/shoe','heard_shoe');l.script('The lane','lane-night',(0,0,0),x=QX,z=QZ);l.wall('End of the lane',(0,1,-33),(8,2,.4))
l.mesh('Black room',(0,-300,0),'ball',scale=(-60,60,60),tint='#05060a',unlit=True,doubleSided=True,fog=False)
eye=l.script('Eye','follow',(0,0,2.4),back=3.1,high=1.45,side=.4,left=-2.05,right=2.05,first=3.3,air='air',music='day',loud=.14,echo=.7,wet=.09);l.camera(eye,(.4,1.45,3.1),(.1,1.25,-1),58,far=1600);l.words(L);l.line('Words',500);l.line('Title',250);l.save(out)
G.swap('follow',("    if (!me || !hero || !camera) return;\n    const { back","    if (!me || !hero || !camera || Number(vars.get('busy')) === 1) return;\n    const { back"))

# -- the whole
J=G.j;J['scenes']=['village','grave','beach','night','temple','lane'];J['entryScene']='village';J['cinematics']=[];J['name']='Echoes of Carthage, chapter 2'
J['publish'].update(key='echoesofcarthage2',next='../chapter-3/',about='The white village above the sea, a basin for the birds, a night on the shore and a temple that burns. Chapter 2.')
T=J['texts'];T.update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',find_bird='The bird from the lid is on one of the blue doors.',look_nails='E: look at the nails',go_through='E: go through the door',fill='E: fill the cup',pour='E: pour it into the basin',to_well='The well is on the right, near the gate.',again_well='It is not full yet. The well is near the gate.',carry='Carry it to the grave. Whoever runs spills it.',spills='Rania: Slowly. It is water, not a train.',cup_down='E: put the cup on the ground',basin_first='The basin first.',down_beach='E: go down to the beach',dive='E: go in',take_flame='E: take a flame from it',no_flame='A flame. From her lamp, or from a fire that burns.',to_fire='Carry it to the next fire. Mind the waves, and don\'t run.',light_fire='E: light the fire',flame_low='It gets small. Walk.',flame_out='The flame is out.',flame_wet='The water has taken the flame.',to_monica='All three burn. Go back to her.',to_water='Something is speaking in the water.',to_hill='It burns on the hill, behind the house.',up_hill='E: go up to the fire',to_basin='Water. In the basin near the steps.',to_small_fire='Carry it to one of the small fires.',pour_fire='E: pour it on the fire',dazed='She holds her head. Now!',fill_again='The cup is empty. The basin is near the steps.',bring_cup='Bring her the cup.',give_cup='E: give her the cup',take_edge='E: take what she has left',hear_her='Rania is calling. At the basin.',to_her='E: follow her voice',chapter_over='End of chapter 2',go_on='E: go on')
used=set()
for k in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(k)[:-5] not in J['scenes']: os.remove(k);continue
    used|={e['components']['Script']['script'] for e in json.load(open(k))['entities'] if 'Script' in e['components']}
for k in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(k)[:-3] not in used: os.remove(k)
for k in glob.glob(out+'/dialogues/ch1-*')+glob.glob(out+'/cinematics/*'): os.remove(k)
for k,x in J['story'].items():
    if isinstance(x,list): J['story'][k]=[q for q in x if not(isinstance(q,str) and q.startswith('ch1-')) and not(isinstance(q,dict) and k=='characters' and q['id'] in('watchmaker','perfume-seller','mahrez','dancer','writer','perpetua','father','boy','herald','neighbour'))]
J['assets']=[a for a in J['assets'] if a['kind']!='script' or a['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook
soundscape(G,{'village':'air-village','grave':'air-field','beach':'air-sea','night':'air-sea','temple':'air-fire','lane':'air-church'});notebook(G,2,'signs=heard_lid grave=grave_done monica=monica_done mother=heard_mother temple=heard_walk salt=heard_walk')
G.look();G.prune();G.save()
