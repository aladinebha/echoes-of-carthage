"""python3 -I build6.py <new folder> <chapter 1> <lab of chapter 2> <lab>: chapter 6, The Spring of Zaghouan, with its four scenes; the player is Youssef"""
import sys,re
out,base,lab2,lab6=sys.argv[1:5];sys.argv=['build2.py',out,base,lab2]
s=open('/root/r32scripts/echo10/build2.py').read().split('# -- 1. ')[0].replace('Game(out,base,[lab])','Game(out,base,[lab,LAB6])').replace("('held','appears','signs','grave','beach','night','oracle','temple-eye','lane')","('held',)");LAB6=lab6
exec(compile(s,'kit','exec'))
SKIN.update(rust={'relief':.6,'gloss':.35,'metal':.25},rubble={'relief':.65,'gloss':.12},crag={'relief':.7,'gloss':.04},blue={'relief':.2,'gloss':.5},brick={'relief':.8,'gloss':.2})
L6=Scene.read(lab6+'/scenes/main.json')
for i,f in {'name-on-hand':'hand','pump':'pump','temple-day':'temple','gallery-wheels':'gallery','chamber-eye':'chamber','older-calls':'calls','water-figure':'figure','temple-flood':'flood'}.items(): G.script(i,H+f'game6/{f}.ts')
CL=lambda n:L6.find(n)['components']['AnimationPlayer']['clips']
def person(s,who,name,p,turn=0,names=('idle','talk'),script=None,props=None,**k): return s.take(L6,who,name,p,turn,names,script=script,props=props,**k)
def he(s,p,turn=0,names=('calm','walk','run'),script='church-walker',**props): return s.take(CH,'Youssef','Youssef',p,turn,names,moves=CL('youssef5'),script=script,props=props or None)
def hand(s,**props):
    s.add('Hand',Transform2D={'position':[24,34],'scale':[2,2]},Text2D={'atlas':'letters','text':' ','align':'left','valign':'middle','space':'screen','tint':'#c8d8ff','shadow':'#0a0818'},Script={'script':'name-on-hand',**({'props':props} if props else {})})
def follow(s,p,fov,far,**k):
    e=s.script('Eye','follow',p,**k);s.camera(e,(k.get('side',.5),k.get('high',1.4),k.get('back',3.6)),(.1,1.22,-1),fov,far=far);s.words(L6);s.save(out)
rnd2=__import__('random').Random(6)
SMOKE={'atlas':'motes','frame':0,'playing':True,'rate':14,'life':[.8,1.8],'speed':[.5,1.0],'direction':[.15,1,0],'spread':16,'area':[.02,0,.02],'size':[.12,.5],'color':'#3c3a38a0','colorEnd':'#50505000','blend':'alpha'}
PUMPS=((7.9,0,10.3,0),(-9.4,0,11.0,.5),(-9.7,1.8,-1.4,pi/2),(9.7,1.8,-4.8,pi/2))
def temple(s,day):
    """the place itself: court, basin, terrace, wall, mountain, and the four pumps"""
    room(s,'watertemple');room(s,'crag',False,tint='#ffffff' if day else '#a88c90')
    s.mesh('Water in the basin',(0,-.22 if day else -.8,6.2),'plane','t-water',scale=(6.4,1,3.4),textureScale=2,tint='#7ca8a0' if day else '#5c7088',gloss=.95)
    for i,(x,y,z,t) in enumerate(PUMPS):
        p=thing(s,'engine',f'Pump {i+1}',(x,y,z),t,1.15 if i==0 else .92,tint='#ffffff' if day else '#d0b4b0');s.all[-1-0];next(e for e in s.all if e['id']==p)['components']['Script']={'script':'pump','props':{'n':i+1}}
        q=1.15 if i==0 else .92;c,w=math.cos(t),math.sin(t);s.add(f'Smoke {i+1}',Transform3D={'position':[x+(-.2*c-.2*w)*q,y+1.75*q,z+(.2*w-.2*c)*q]},ParticleEmitter=copy.deepcopy(SMOKE));s.wall(f'Pump {i+1}, body',(x,y+.6,z),(2.0,1.4,1.1) if t<1 else (1.1,1.4,2.0))
    # what people have brought to carry water home
    q=0
    for x,z,n in ((-6.2,10.6,5),(-7.4,8.4,4),(5.2,11.8,4),(-2.7,11.6,3)):
        for i in range(n):
            q+=1;a=rnd2.uniform(0,6.28);r=rnd2.uniform(.15,.62);thing(s,'jug' if (i+q)%2 else 'can',f'Vessel {q}',(x+r*math.cos(a),0,z+r*math.sin(a)),rnd2.uniform(0,6),rnd2.uniform(.85,1.15))

# -- 1. the temple by day
f=Scene('temple','The temple above the spring',{'clearColor':'#a4c8e8','fogColor':'#d8dce0','fogNear':80,'fogFar':1500,'haze':.4},MODERN(glow=.5,glowThreshold=.9,vignette=.2))
sky(f,(0,-20,-20),'p-sky-day');SUN(f,[-.5,-.62,-.52],'#ffe6bc','#88a4cc','#b89c74');temple(f,True)
hf=he(f,(0,.06,13.2));in_hand(f,hf)
person(f,'jugwoman','Woman with Jugs',(-4.6,0,8.2),-pi*.75,('idle','talk','give'),script='folk',props={'says':'ch6-s1-temple/woman','hint':'talk','near':2.4})
person(f,'nader','Nader',(5.7,0,9.9),2.1,script='folk',props={'says':'ch6-s1-temple/nader','hint':'talk','near':2.6,'after':'heard_basin'})
for i,(w,x,z,t) in enumerate((('farmer',-6.6,9.6,-.9),('keywoman',-5.7,11.5,-.5),('fisher',-8.0,9.3,-1.3),('fisher',9.4,12.9,.9),('keywoman',-3.4,12.6,-.1))): person(f,w,f'Waiting {i+1}',(x,0,z),t,('idle',),free=True,**({} if i<3 else {'body':{'tint':('#d8c0a8','#b8c4d8')[i-3]}}))
f.script('Temple','temple-day');hand(f,lasts=26)
follow(f,(0,0,13.2),57,2600,back=3.7,high=1.55,side=.45,left=-10.6,right=10.6,first=16.6,air='air',music='day',loud=.14,echo=.5,wet=.05)

# -- 2. the gallery of the old water
g=Scene('gallery','The gallery of the old water',{'clearColor':'#0c0e12','fogColor':'#1c2024','fogNear':8,'fogFar':70,'haze':.7,'wet':{'height':0,'strength':.4,'puddles':.15,'streaks':.4,'ripples':.02}},MODERN(glow=.8,glowThreshold=.75,glowSize=.05,vignette=.36,grain=.05))
SUN(g,[.18,-.95,-.25],'#a8b8c8','#30343a','#2c2824');room(g,'gallery')
for i,z in enumerate((-12,-29,-46)):
    g.lamp(f'Daylight in the shaft {i+1}',(.3,6.5,z),'#d4e4f0',11,2.2);g.lamp(f'Light on the wheel {i+1}',(-.9,2.2,z+.6),'#e8ecec',4,.7);g.mesh(f'Sky over the shaft {i+1}',(0,9.7,z),'round',None,scale=(2.6,.02,2.6),unlit=True,tint='#dcecf8',fog=False);thing(g,'wheel',f'Wheel {i+1}',(-1.75,1.13,z),0,1.25)
g.lamp('Light from the chamber',(0,1.6,-59),'#90c8d8',9,1.6)
for i,z in enumerate((2,-20,-38,-53)): g.lamp(f'Faint light {i+1}',(0,2.3,z),'#8898a8',8,.35)
g.mesh('Water in the groove',(0,-.9,-26.5),'plane','t-water',scale=(1.0,1,68),textureScale=40,tint='#7ca0a8',gloss=.95)
hg=he(g,(0.85,.06,1.4));in_hand(g,hg,True);g.script('Gallery','gallery-wheels');hand(g,lasts=11,thin='ch6-s2-gallery/thin');drops(g)
follow(g,(.85,0,1.4),62,400,back=2.9,high=1.5,side=.1,left=-.95,right=.95,first=5.2,air='air',music='deep',loud=.14,echo=2.6,wet=.34)

# -- 3. the chamber of the spring
c=Scene('chamber','The chamber of the spring',{'clearColor':'#0a1016','fogColor':'#182830','fogNear':9,'fogFar':60,'haze':.55,'wet':{'height':0,'strength':.5,'puddles':.2,'streaks':.4,'ripples':.03}},MODERN(glow=.85,glowThreshold=.74,glowSize=.05,vignette=.34,grain=.05))
SUN(c,[.1,-.97,-.2],'#c0d4e0','#36444e','#2c3030');room(c,'chamber')
c.mesh('Water in the pool',(0,-.42,0),'plane','t-water',scale=(8.5,1,8.5),textureScale=3,tint='#5c98a4',gloss=.95);c.mesh('Sky over the chamber',(0,10.45,0),'round',None,scale=(1.8,.02,1.8),unlit=True,tint='#d8ecf8',fog=False)
c.lamp('Daylight from above',(0,7,0),'#cfe4f0',14,2.4);c.lamp('Light in the pool',(0,.3,0),'#68c8d8',7,1.0);c.lamp('Light behind the gate',(0,1.3,-10.2),'#ffc888',5,1.3);c.lamp('Light on the way in',(0,2.2,9),'#8fa8c0',5,.7)
for i in range(4): a=2*pi*(i+.5)/4;c.lamp(f'Light at the wall {i+1}',(6.6*math.cos(a),2.6,6.6*math.sin(a)),'#88a4b0',6.5,.7)
hc=hero(c,(0,.06,7.0),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF);in_hand(c,hc,True)
ol=person(c,'older6','Older Youssef',(0,-60,9),0,('idle','walk','talk','slash','sit'),script='older-calls')
bar=copy.deepcopy(next(e for e in REF.all if e['name']=='Bar'));c.add('Bar of the older one',c.below(ol,'RightHand'),**bar['components']);c.all[-1]['components']['MeshRenderer']['visible']=True
BIG=111.1;t_=c.all[-1]['components']['Transform3D'];t_['position']=[q*BIG for q in t_['position']];t_['scale']=[BIG]*3  # his bones are measured in centimetres
hand(c);drops(c);e=c.script('Eye','chamber-eye',(0,0,7));c.camera(e,(.45,1.5,3.7),(0,1.2,-.5),58,.12,400);c.words(L6);c.save(out)

# -- 4. the same temple in the evening
v=Scene('flood','The temple in the evening',{'clearColor':'#c89c98','fogColor':'#c8a49c','fogNear':50,'fogFar':1300,'haze':.6,'wet':{'height':.3,'strength':.5,'puddles':.3,'streaks':.3,'ripples':.02}},MODERN(glow=.75,glowThreshold=.8,vignette=.28,grain=.03))
sky(v,(0,-14,-20),'p-sky-evening');SUN(v,[-.62,-.3,-.5],'#ffb078','#807898','#8c6c60');temple(v,False)
v.mesh('Water in the court',(0,-.12,6.3),'plane','t-water',scale=(24,1,16.6),textureScale=8,tint='#6c7c94',gloss=.95)
hv=he(v,(0,.06,12.6));in_hand(v,hv)
person(v,'nader','Nader',(9.3,0,8.2),pi*.35,script='folk',props={'says':'','near':1});person(v,'jugwoman','Woman with Jugs',(-5.0,0,11.6),-.6,script='folk',props={'says':'','near':1})
o=person(v,'older6','Older Youssef',(1.6,0,9.4),pi*.9,('idle','talk'),script='folk',props={'says':'','near':1})
e=v.below(o,'RightHand')
for k in json.load(open(G7+'claycup.json'))['made']: v.mesh('Cup of clay '+k,(0,.09*BIG,.03*BIG),'claycup-'+k,'t-'+k,0,1.5*BIG,e,**SKIN[k]);v.all[-1]['components']['Script']={'script':'held','props':{'is':6}};v.all[-1]['components']['Transform3D'].update(rotation=[1,0,0,0],position=[0,.19*BIG,.03*BIG])
F=((-1.2,0,5.0,0),(1.5,0,6.0,.4),(-2.2,0,7.3,-.5),(3.4,0,7.9,.9),(-3.9,0,9.2,.3),(-.6,0,10.6,2.8),(4.4,0,4.0,.2),(-8.9,0,6.4,-1),(8.6,0,5.6,1),(-3.6,0,4.2,-.2),(2.6,1.8,-3.5,.2),(-3.2,1.8,-5.5,-.3),(6.6,1.8,-9,.5),(-6.8,1.8,-10,-.6))
W=('pilgrim','rider','keywoman','farmer','jugwoman')
for i,(x,y,z,t) in enumerate(F): person(v,W[(i*3)%5],f'Out of the water {i+1}',(x,y,z),t+pi,('idle',),script='water-figure',props={'rank':i},free=True,body={'tint':('#304c5c','#2c4454','#385460')[i%3],'gloss':.95,'relief':.2})
v.line('Title',250);v.script('Flood','temple-flood');hand(v)
follow(v,(0,0,12.6),57,2600,back=3.8,high=1.6,side=.45,left=-10.6,right=10.6,first=16.4,air='air',music='deep',loud=.2,echo=.6,wet=.06)

G.swap('follow',('    if (!me || !hero || !camera) return;\n    const { back','    if (!me || !hero || !camera || Number(vars.get(\'busy\')) === 3) return;\n    const { back'))
for i in('follow','folk'):
    p=f'{out}/scripts/{i}.ts';t=open(p).read();assert "world.find('Youssef')" in t,i;open(p,'w').write(t.replace("world.find('Youssef')","world.find(String(vars.get('player')))"))
G.swap('ref-walker',("'Siltbound 4', 'Herald'];","'Siltbound 4', 'Older Youssef'];"),("(hands === 2 ? 'guard' : 'calm')","(hands === 4 ? 'guard' : 'calm')"),("const top = hands === 2 ?","const top = hands === 4 ?"),("hands === 2 && input.pressed('faster')","hands === 4 && input.pressed('faster')"),("hands === 2 && input.pressed('use')","hands === 2 && input.pressed('use')"))
J=G.j;J['scenes']=['temple','gallery','chamber','flood'];J['entryScene']='temple';J['cinematics']=[];J['name']='Echoes of Carthage, chapter 6'
J['publish'].update(key='echoesofcarthage6',next='../the-end/',about='A temple above a spring, a name that washes off a hand, two brothers who are the same one, and water that goes on rising. Chapter 6.')
J['texts'].update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',nothing=' ',say_her_name='E: say her name',she_answers='Youssef: Rania.     Rania: Here.',on_your_hand='On your hand:',
 to_basin='To the basin. She hears him where there is water.',call_her='E: call her',to_nader='The man with the pumps is on the right.',to_altar='Up the steps. The door is behind the altar.',go_down='E: go down',
 to_wheel='Along the hoses, to the next wheel.',shut_wheel='E: shut the wheel',wheel_open='It is dry here. A wheel is still open.',to_light='Towards the light.',
 to_gate='Round the water, to the gate.',look_gate='E: look at the gate',step_aside="Don't strike back.  Shift: step aside",stay_out="Stay out of the water.",to_the_rim='To the edge of the water. Not in.',say_at_rim='E: say her name',again_1='Older Youssef: Come in. She is down here.',again_2='Older Youssef: Shouting. That is all you do?',again_3='Older Youssef: Come in!',what_was_her_name='What was her name? R. A.',
 three_switches='Three switches: one in the court, two on the terrace.',switch_off='E: switch it off',to_older='To the older one, at the basin. Touch nobody.',give_clay='E: give him the cup of clay',chapter_over='End of chapter 6',go_on='E: go on')
used=set()
for u in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(u)[:-5] not in J['scenes']: os.remove(u);continue
    used|={e['components']['Script']['script'] for e in json.load(open(u))['entities'] if 'Script' in e['components']}
for u in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(u)[:-3] not in used: os.remove(u)
for u in [q for q in glob.glob(out+'/dialogues/*') if not os.path.basename(q).startswith(('ch6-','notebook6'))]+glob.glob(out+'/cinematics/*'): os.remove(u)
talks=' '.join(open(u).read() for u in glob.glob(out+'/dialogues/*'))
for a_,x in J['story'].items():
    if isinstance(x,list): J['story'][a_]=[u for u in x if not(isinstance(u,str) and re.match(r'ch[1-5]-|notebook[1-5]',u)) and not(isinstance(u,dict) and a_=='characters' and '"'+u['id']+'"' not in talks)]
J['assets']=[q for q in J['assets'] if q['kind']!='script' or q['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook
soundscape(G,{'temple':'air-field','gallery':'air-cave','chamber':'air-cave','flood':'air-field'});notebook(G,6,'temple=heard_basin repair=met_nader rain=met_woman dog=met_woman gate=saw_gate cup=duel_over')
G.look();G.prune();G.save()
