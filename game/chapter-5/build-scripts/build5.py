"""python3 -I build5.py <new folder> <chapter 1> <lab of chapter 2> <lab>: chapter 5, The Last Memory, with its five scenes; the player is Rania, and in the last one Youssef"""
import sys,re
out,base,lab2,lab5=sys.argv[1:5];sys.argv=['build2.py',out,base,lab2]
s=open('/root/r32scripts/echo10/build2.py').read().split('# -- 1. ')[0].replace('Game(out,base,[lab])','Game(out,base,[lab,LAB5])').replace("('held','appears','signs','grave','beach','night','oracle','temple-eye','lane')","('held',)");LAB5=lab5
exec(compile(s,'kit','exec'))
SKIN.update(plank={'relief':.6,'gloss':.12},glass={'relief':0,'gloss':.9},photo={'relief':0,'gloss':.4},sheet={'relief':0,'gloss':.1},rust={'relief':.6,'gloss':.35,'metal':.25},mud={'relief':.8,'gloss':.55},hill={'relief':.6,'gloss':.05},reed={'relief':.1,'gloss':.1})
L5=Scene.read(lab5+'/scenes/main.json')
for i,f in {'lake-count':'count','lake-beast':'beast','night-hut':'hut','hall-names':'names','hollow-stag':'stag','lake-morning':'morning','held-photo':'held'}.items(): G.script(i,H+f'game5/{f}.ts')
CL=lambda n:L5.find(n)['components']['AnimationPlayer']['clips']
CL('rania5')['calm']=CL('rania5')['idle'];CL('youssef5')['calm']=CL('youssef5')['calm']
R={'z':[.70711,0,0,.70711],'x':[0,0,-.70711,.70711]};INV={'z':[-.70711,0,0,.70711],'x':[0,0,.70711,.70711]}
def person(s,who,name,p,turn=0,names=('idle','talk'),script=None,props=None,**k): return s.take(L5,who,name,p,turn,names,script=script,props=props,**k)
def she(s,p,turn=0,names=('calm','walk','run'),**props):
    h=s.take(DAY,'Rania','Rania',p,turn,names,moves=CL('rania5'),script='church-walker',props=props or None)
    c=next(e for e in s.all if e['id']==h)['components'];ref=CH.find('Youssef')['components']
    for k in('Collider3D','CharacterController3D','Tags'):
        if k in ref: c[k]=copy.deepcopy(ref[k])
    return h
def he(s,p,turn=0,names=('calm','walk','run'),script='church-walker',**props): return s.take(CH,'Youssef','Youssef',p,turn,names,moves=CL('youssef5'),script=script,props=props or None)
def follow(s,p,fov,far,**k):
    e=s.script('Eye','follow',p,**k);s.camera(e,(k.get('side',.5),k.get('high',1.4),k.get('back',3.6)),(.1,1.22,-1),fov,far=far);s.words(L5);s.save(out)
def reeds(s,L,tint='#ffffff',**m):
    for i,(kind,x,z,t,k) in enumerate(L): s.mesh(f'Reeds {i+1}',(x,-.45,z),kind+'-reed','t-reed',t,k,tint=tint,**{'sway':.35,'gloss':.1,'relief':.1,'glow':'t-reed','glowStrength':.16,**m})
rnd2=__import__('random').Random(8)
def shore(s,sun):
    """boards over the lake, its banks, reeds, the mountain behind"""
    day=sun=='day';room(s,'lakeshore');room(s,'jebel',False,tint='#d8dcec' if day else '#6c5c70')
    s.mesh('Far water',(0,-1.5,-160),'plane','water',scale=(1400,1,1400),textureScale=150,tint='#46686c' if day else '#74787c',relief=.5,gloss=.75);s.mesh('Lake near',(0,-.52,-24),'plane','water',scale=(150,1,130),textureScale=26,tint='#5c7c78' if day else '#5c6468',gloss=.8,relief=.6)
    L=[]
    for i in range(46):
        sd=-1 if i%2 else 1;z=9-1.25*i;x=sd*rnd2.uniform(2.2,3.0)
        if (sd>0 and (-20<z<-5.5 or -44<z<-25.5)) or (sd<0 and (-31<z<-15.5 or z<-33)): x=sd*rnd2.uniform(11,15)
        L.append(('reedwall' if abs(x)>9 or i%3==0 else 'reeds',x,z,rnd2.uniform(1.2,1.9),rnd2.uniform(.75,1.1)))
    for i in range(38): sd=-1 if i%2 else 1;L.append(('reedwall',sd*rnd2.uniform(15,34),14-1.9*i,rnd2.uniform(0,3.1),rnd2.uniform(.8,1.2)))
    for i in range(16): L.append(('reedwall',-38+5*i,-60-rnd2.uniform(0,9)-(8 if 4<i<11 else 0),rnd2.uniform(-.3,.3),1))
    for i in range(20): sd=-1 if i%2 else 1;L.append(('rushes',sd*rnd2.uniform(3.4,10),6-2.4*i,i*1.1,rnd2.uniform(.7,1.1)))
    reeds(s,[(a,x,z,t,k) for a,x,z,t,k in L if not(-6.6<x<4.4 and -41<z<-31) and not any(4.6<x*q<23 and abs(z-c)<2+.24*x*q+2*(a=='reedwall') for q,c in((1,-10),(-1,-20),(1,-30.5)))],'#ffffff' if day else '#e8c0b0')
    s.mesh('Boat at the reeds',(-3.6,-.78,-43),'blueboat-body','p-blueboat',1.9,.62,relief=.4,gloss=.3,tint='#c0b8a8')
    for i,(x,z) in enumerate(((.7,-36.3),(1.45,-36.3))): thing(s,'chair5',f'Chair {i+1}',(x,0,z),pi)
def flock(s,i,who,p,L):
    g=s.add(f'Flock {i}',Transform3D={'position':list(p)})
    for j,(x,z,t) in enumerate(L): s.take(L5,who,f'{who.capitalize()} {j+1}',(x,0,z),t,('feed','idle','walk'),script='lake-beast',props={'flock':i,'rank':j+i},free=True,parent=g)

# -- 1. the lake in the afternoon
f=Scene('lake','Lake Ichkeul',{'clearColor':'#a8cce8','fogColor':'#dcdcd0','fogNear':90,'fogFar':1250,'haze':.45},MODERN(glow=.5,glowThreshold=.9,vignette=.2))
sky(f,(0,-20,-20),'p-sky-day');SUN(f,[-.62,-.5,-.45],'#ffe2b4','#86a4cc','#b8a47c');shore(f,'day')
hf=she(f,(0,.06,5.6));f.take(CH,'Youssef','Youssef',(-.7,0,6.6),0,('idle','walk','run','look','talk') if False else ('calm','walk','run'),moves=CL('youssef5'),script='sister',props={'beside':.75,'room':.8},free=True)
person(f,'warden','Warden',(.62,0,-1.2),pi*.8,('idle','talk','look'),script='folk',props={'says':'ch5-s1-lake/warden','hint':'talk','near':2.4,'waits':'look'});thing(f,'spyglass','Spyglass',(.78,0,-2.5),-.6)
a=pi/2
flock(f,1,'flamingo',(26,-1.12,-13.5),((0,-1.6,a+.3),(-1.0,-.2,a-.2),(1.1,-.1,a),(2.05,-1.25,a+.1),(2.6,.7,a-.4),(.4,1.2,a+.5),(3.6,-2.4,a)))
flock(f,2,'buffalo',(-24,-.92,-24.5),((0,0,-a+.2),(-2.6,-1.7,-a-.3),(.6,-2.6,-a+.5)))
flock(f,3,'goose',(24,-.72,-33.4),((-.6,.5,a),(.3,-.7,a+.3),(1.3,.6,a-.3),(1.9,-1.3,a+.1),(2.8,.0,a-.1)))
f.script('Counting','lake-count');f.script('Into the hut','way',(-1.2,0,-37.55),to='hut',after='at_jetty',hint='go_in_5',wide=1.0,deep=.9)
f.mesh('Photograph of today',(0,-30,0),'box','t-two',0,(.5,.375,.006),unlit=True,fog=False);s_=f if 't-two'=='t-two' else v;s_.all[-1]['components']['Script']={'script':'held-photo','props':{'on':'photo','sound':'take','long':4.6}}
follow(f,(0,0,5.6),57,2600,back=3.6,high=1.5,side=.45,left=-4.0,right=4.0,first=8.6,air='air',music='day',loud=.2,echo=.3,wet=.03)

# -- 2. the hut at night
h=Scene('hut','The hut at the lake, night',{'clearColor':'#141a30','fogColor':'#1c2238','fogNear':20,'fogFar':120,'haze':.3},MODERN(glow=.7,glowThreshold=.8,vignette=.36,grain=.04))
sky(h,(0,-6,-20),'p-sky-deep');SUN(h,[.25,-.5,.75],'#6878b8','#4a5278','#342e38');room(h,'hut')
h.lamp('Lamp on the table',(2.35,1.25,-2.9),'#ffb868',9,1.6);thing(h,'oillamp','Oil lamp',(2.35,.77,-2.95),0,1.4);h.add('Flame of the lamp',Transform3D={'position':[2.35,.9,-2.82]},ParticleEmitter=fire(.01,.03,20));h.lamp('Moon through the window',(1.0,1.9,-1.2),'#90a8f0',6,.6);h.lamp('Light at his bed',(-1.2,1.7,.4),'#8c9cd8',4.5,.7);h.lamp('Moon through the door',(0,1.5,-4.2),'#a8c0ff',9,0)
d=h.add('Door',Transform3D={'position':[-.5,0,-3.6]});parts=[h.mesh(f'Door, {k}',(0,0,0),f'door-{k}','t-'+k,parent=d,**SKIN[k]) for k in('wood','metal')]
h.mesh('Boards outside',(0,-.05,-6),'box','t-plank',0,(3,.05,4.6),tint='#807468',relief=.6);h.wall('Under the boards outside',(0,-.25,-6),(3,.5,5));h.mesh('Water outside',(0,-.5,-60),'plane','water',scale=(300,1,110),textureScale=36,tint='#24345c',gloss=.8,relief=.6)
reeds(h,[('reedwall',x,z,t,1) for x,z,t in((-5,-8,1.3),(5,-9,1.7),(-9,-14,.3),(9,-15,.2),(-3,-20,.1),(4,-22,.1))],'#7080a8',glowStrength=.03)
h.take(CH,'Youssef','Youssef',(-2.1,.45,.2),0,('sleep',),moves=CL('youssef5'),free=True)
h.lamp('Glow of the stove',(-1.9,.6,-2.2),'#ff9850',3.5,.8);hh=she(h,(1.1,.06,1.7),pi/2,walk=1.05,hurry=2.6);thing(h,'letter','Letter',(1.95,-9,-2.75),.3,1.3);c=h.add('Tin cup',Transform3D={'position':[-1.42,-9,.72]});h.mesh('Tin cup, metal',(0,.0,0),'cup-metal','t-metal',0,1.4,c,relief=.3,gloss=.7,metal=.8)
j=h.add('Jacket over him',Transform3D={'position':[-2.1,-9,-.1]});h.mesh('Jacket',(0,.66,0),'ball','t-lime',0,(.78,.16,.8),j,tint='#58603c',relief=.4)
for i,(x,z) in enumerate(((.55,-.55),(-.6,1.55),(.2,-2.2))): h.mesh(f'Loose board {i+1}',(x,.012,z),'box','t-plank',0,(.17,.02,1.1),tint='#5c4c3c',relief=.7,gloss=.2)
h.script('Night','night-hut');follow(h,(1.1,0,1.7),62,2600,back=2.7,high=1.55,side=.35,left=-2.5,right=2.5,first=2.95,last=-2.4,air='air',music='deep',loud=.12,echo=.5,wet=.08)

# -- 3. the hall of the names, below the lake
k=Scene('hall','The hall of the names',{'clearColor':'#0c1a24','fogColor':'#1a3440','fogNear':10,'fogFar':90,'haze':.6,'wet':{'height':0,'strength':.55,'puddles':.2,'streaks':.4,'ripples':.03}},MODERN(glow=.9,glowThreshold=.7,glowSize=.05,vignette=.34,grain=.05))
SUN(k,[.12,-.96,-.2],'#7cb0c8','#2c4854','#1c2a30');room(k,'hall');k.mesh('Lake overhead',(0,9.6,-13),'plane','t-water',scale=(13,-1,60),textureScale=9,unlit=True,doubleSided=True,tint='#7cc4d8')
for i in range(6): sd=-1 if i%2 else 1;k.lamp(f'Light between the drawers {i+1}',(sd*3.6,3.4,4-6.6*i),'#90d0e0',9,.8)
for i in range(7): k.take(L5,'flamingo',f'Above {i+1}',(-2.6+1.3*i+.4*(i%2),8.35,-2.5-2.3*((i*3)%7)),i*1.3,('idle',),script='lake-beast',props={'rank':i},free=True,scale=1.7,body={'tint':'#a87880'})
k.lamp('Light on the Keeper',(-1.4,2.3,-8.9),'#a8d8e8',4,.6);k.lamp('Lamp of the Keeper',(1.0,2.3,-8.3),'#ffd090',6,.9);thing(k,'oillamp','Oil lamp of the Keeper',(1.45,.95,-8.6),0,1.5);k.add('Flame of the Keeper',Transform3D={'position':[1.45,1.09,-8.5]},ParticleEmitter=fire(.01,.035,24));thing(k,'book','The list',(.32,.95,-8.6),pi,1.0)
for n,q in(('shoe',1.5),('earring',1.6),('needle',1.4)): thing(k,n,n.capitalize(),(0,-9,0),.4,q)
for i,(x,z) in enumerate(((-4.95,-2.2),(4.95,-8.77),(-4.95,-17.2))): thing(k,'drawer',f'Drawer {i+1}',(x,.92,z),0 if x<0 else pi,1);k.lamp(f'Light of drawer {i+1}',(x*.86,1.5,z),'#ffd8a0',4,0)
thing(k,'drawer','Drawer 4',(4.95,.92,-22.2),pi,1);thing(k,'mask','Mask',(4.55,.98,-22.2),-pi/2,1.2);k.script('Drawer with the mask','folk',(4.2,0,-22.2),says='ch5-s3-hall/mask',hint='look_mask',near=1.7,until='saw_mask')
person(k,'keeper','Keeper',(0,0,-10.0),pi,('idle','talk'),script='folk',props={'says':'ch5-s3-hall/keeper','hint':'talk','near':3.4,'still':False,'until':'keeper_waits'})
g=k.add('Reed door',Transform3D={'position':[0,0,-34]})
for i in range(3): k.mesh(f'Reeds in the door {i+1}',(-.9+.9*i,0,.1*i),'reeds-reed','t-reed',.1*i,(1.3,1.75,1.3),g,tint='#a8c0b0',gloss=.1,sway=.2)
k.script('To the reeds','way',(0,0,-33.2),to='reeds',after='keeper_opens',wide=1.3,deep=1.0);k.wall('Before the door',(0,1,-36.5),(4,3,.5));drops(k)
hk=she(k,(0,.06,5.6));k.script('Names','hall-names')
follow(k,(0,0,5.6),60,400,back=3.7,high=1.55,side=.45,left=-3.7,right=3.7,first=7.2,air='air',music='under',loud=.3,echo=2.2,wet=.3)

# -- 4. the marsh of the stag
m=Scene('reeds','The Hollow Stag',{'clearColor':'#101828','fogColor':'#2c4054','fogNear':9,'fogFar':95,'haze':.75,'wet':{'height':0,'strength':.5,'puddles':.3,'streaks':.3,'ripples':.04}},MODERN(glow=.9,glowThreshold=.72,glowSize=.05,vignette=.34,grain=.05))
sky(m,(0,-6,-20),'p-sky-deep');SUN(m,[.3,-.62,.5],'#a8c0f0','#40587c','#28303c');room(m,'marsh')
m.mesh('Shallow water',(0,-.05,-28),'plane','water',scale=(80,1,100),textureScale=24,tint='#243844',gloss=.75,relief=.6)
L=[]
for i in range(68):
    sd=-1 if i%2 else 1;z=11-1.05*i
    if z<-50 and abs(z+55)<1.4: continue
    L.append(('reedwall' if i%4<2 else 'reeds',sd*rnd2.uniform(5.7,7.4),z,rnd2.uniform(1.1,2.0),rnd2.uniform(.95,1.3)))
for i in range(22): L.append(('reeds',rnd2.choice((-1,1))*rnd2.uniform(3.6,5),6-2.7*i,i*1.3,rnd2.uniform(.4,.6)))
for x in(-5.2,-3.9,-2.7,2.7,3.9,5.2): L.append(('reedwall',x,-55.2-.2*(abs(x)>3),pi/2+.2*x/5,1.25))
for i in range(9): L.append(('reedwall',-12+3*i,-68,.1*i,1.4))
reeds(m,L,'#90a8c0',glowStrength=.06)
for i,z in enumerate((-1,-15,-29,-43)): m.mesh(f'Light on the stone {i+1}',(-1.9,1.06,z),'ball',None,0,(.13,.16,.13),unlit=True,tint='#ffe0a8');m.lamp(f'Lamp on the stone {i+1}',(-1.8,1.4,z),'#ffcf90',6,1.1)
for q in json.load(open(G7+'lakeshore.json'))['made']:
    if q in('plank','rust'): m.mesh(f'Boards overhead {q}',(0,30,-8),'lakeshore-'+q,'t-'+q,0,(1.5,-1.5,1.5),unlit=True,fog=False,doubleSided=True,tint='#a87c5c')
for i in range(14): m.mesh(f'Reeds overhead {i+1}',((-1 if i%2 else 1)*rnd2.uniform(5,17),31,6-6*i),'reedwall-reed','t-reed',i*1.1,(1.6,-1.7,1.6),unlit=True,fog=False,tint='#8c6c58')
m.lamp('Light behind the reeds',(0,2.2,-58),'#a8e8ff',16,2.2)
for i in range(4): m.lamp(f'Moon on the way {i+1}',(1.5,6,-7-14*i),'#b0c8ff',13,.8)
st=person(m,'stag','Hollow Stag',(1.6,-.05,-13),.6,('graze','idle','look','walk','lower','charge'),script='hollow-stag',body={'glow':None} if False else None);m.lamp('Light in his chest',(0,1.75,.1),'#a8f0ff',7,.35);m.all[-1]['parent']=st
thing(m,'twoblades','Two blades',(1.25,.07,-43.6),.5,1.25)
hm=she(m,(0,.06,5.2),names=('calm','walk','run','hit'))
drops(m);follow(m,(0,0,5.2),58,500,back=4.2,high=1.7,side=.5,left=-4.2,right=4.2,first=7.4,air='air',music='deep',loud=.3,echo=1.6,wet=.18)

# -- 5. the morning after
v=Scene('morning','The morning after',{'clearColor':'#d8b8b0','fogColor':'#e0c4b4','fogNear':40,'fogFar':1300,'haze':.6,'wet':{'height':0,'strength':.25,'puddles':.1,'streaks':.2,'ripples':.01}},MODERN(glow=.7,glowThreshold=.82,vignette=.24))
sky(v,(0,-14,-20),'p-sky-evening');SUN(v,[.6,-.34,.4],'#ffc090','#8c8cb0','#a08478');shore(v,'morning')
hv=he(v,(-1.0,.06,-37.3),pi);thing(v,'letter','Letter',(-4.2,.475,-35.15),.4,1.3)
v.script('The letter','folk',(-4.1,0,-34.7),says='ch5-s5-morning/letter',hint='read_it',near=1.4,until='read_letter')
person(v,'warden','Warden',(2.1,0,-35.0),pi*.7,('idle','talk','look'),script='folk',props={'says':'ch5-s5-morning/warden','hint':'talk','near':2.4,'waits':'look','after':'read_letter'})
flock(v,1,'flamingo',(11,-1.12,-46),((0,-1.6,a+.3),(-1.0,-.2,a-.2),(1.1,-.1,a),(2.05,-1.25,a+.1),(2.6,.7,a-.4),(.4,1.2,a+.5),(3.6,-2.4,a)))
thing(v,'twoblades','Two blades',(.55,.02,-46.3),1.1,1.0)
for i in range(4): v.mesh(f'Ring {i+1}',(0,-9,-51.2),'ringfire-plaster',None,i,(.5,.02,.5),unlit=True,tint='#a8a4bc')
v.mesh('Photograph of yesterday',(0,-30,0),'box','t-one',0,(.5,.375,.006),unlit=True,fog=False);s_=f if 't-one'=='t-two' else v;s_.all[-1]['components']['Script']={'script':'held-photo','props':{'on':'picture','sound':'step','long':5.6}}
v.line('Title',250);v.script('The morning','lake-morning')
follow(v,(-1.0,0,-37.3),57,2600,back=3.6,high=1.5,side=.45,left=-3.8,right=3.6,first=8.6,air='air',music='deep',loud=.16,echo=.4,wet=.04)

for i in('follow','folk','way','sister'):
    p=f'{out}/scripts/{i}.ts';t=open(p).read();assert "world.find('Youssef')" in t,i;open(p,'w').write(t.replace("world.find('Youssef')","world.find(String(vars.get('player')))"))
G.swap('follow',('  aimZ = 0;\n','  aimZ = 0;\n  /** Metres behind him: with 6 as aim it goes beside him, so that he hides nothing. */\n  behind = 1.7;\n'),("      [this.aimX, this.aimZ] =","      this.behind = aim > 5 ? -0.1 : 1.7;\n      [this.aimX, this.aimZ] ="),('(dx / far) * 1.7','(dx / far) * this.behind'),('(dz / far) * 1.7','(dz / far) * this.behind'),('(talks && aim > 0 ? 1 : 0)','((talks || aim > 3) && aim > 0 ? 1 : 0)'))
G.swap('church-walker',("    body.enabled = false;\n","    body.enabled = false;\n    if (Number(vars.get('busy')) === 2) {\n      // Something else moves her just now.\n      [body.velocityX, body.velocityZ] = [0, 0];\n      return;\n    }\n"))
G.swap('sister',("    if (hero.x > 1.6)","    if (vars.get('alone') === true) return;\n    if (hero.x > 1.6)"),(": this.still > 5 ? 'look' : 'idle'",": 'calm'"))
J=G.j;J['scenes']=['lake','hut','hall','reeds','morning'];J['entryScene']='lake';J['cinematics']=[];J['name']='Echoes of Carthage, chapter 5'
J['publish'].update(key='echoesofcarthage5',next='../chapter-6/',about='A lake full of birds, a letter that promises nothing, a list with only kings on it, and a stag who lets nobody through. Chapter 5. The player is Rania.')
J['texts'].update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',nothing=' ',stand_still='Stand still.',they_come='They are coming nearer.',three_places='Three places along the boards. Stand still there.',to_warden='Saida is waiting at the hut.',to_jetty='To the jetty, behind the hut.',to_hut='Into the hut. It is getting dark.',go_in_5='E: go in',
 write_letter='E: write a letter',put_cup='E: put the cup beside him',put_jacket='E: put the jacket over him',three_things='Letter, cup, jacket. Slowly: the dark boards creak.',dont_move="Don't move.",to_door='To the door.',lift_door='E: lift the door',he_says_1='Youssef, asleep: Rania?',he_says_2='Youssef, asleep: Is it Saturday?',he_says_3='Youssef, asleep: The ball. Give him the ball.',he_woke='He sat up. She lay down again and waited.',
 take_shoe='E: take the shoe',take_earring='E: take the earring',take_needle='E: take the needle',take_thing='Take one of the three things from the table.',find_drawer='Find the drawer in which it belongs.',drawer_vault='Under the chapel, before 1892.     E: put it in',drawer_souk='Souk El Berka, 1612 to 1846.     E: put it in',drawer_port='The harbours.     E: put it in',to_keeper='Back to the Keeper.',behind_reeds='The door at the end of the hall.',look_mask='E: look into the drawer',
 be_a_reed='He is looking. Stand still.',he_grazes='He is grazing. Now, to the next light.',to_voices='Through the gap in the reeds.',
 find_letter='Something lies on the bench.',read_it='E: read it',ask_warden='Ask Saida where she is.',write_hand='E: write her name on your hand',to_water='To the end of the jetty.',say_name='E: say her name',chapter_over='End of chapter 5',go_on='E: go on')
used=set()
for u in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(u)[:-5] not in J['scenes']: os.remove(u);continue
    used|={e['components']['Script']['script'] for e in json.load(open(u))['entities'] if 'Script' in e['components']}
for u in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(u)[:-3] not in used: os.remove(u)
for u in [q for q in glob.glob(out+'/dialogues/*') if not os.path.basename(q).startswith(('ch5-','notebook5'))]+glob.glob(out+'/cinematics/*'): os.remove(u)
talks=' '.join(open(u).read() for u in glob.glob(out+'/dialogues/*'))
for a_,x in J['story'].items():
    if isinstance(x,list): J['story'][a_]=[u for u in x if not(isinstance(u,str) and re.match(r'ch[1-4]-|notebook[1-4]',u)) and not(isinstance(u,dict) and a_=='characters' and '"'+u['id']+'"' not in talks)]
J['assets']=[q for q in J['assets'] if q['kind']!='script' or q['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook
soundscape(G,{'lake':'air-field','hut':'air-field','hall':'air-cave','reeds':'air-under','morning':'air-field'});notebook(G,5,'lake=met_warden buffalo=buffalo_done geese=geese_done stag=took_photo leaving=wrote_letter kings=saw_mask one=stag_counted')
G.look();G.prune();G.save()
