"""python3 -I build7.py <new folder> <chapter 1> <lab of chapter 2> <lab>: the end, with its three scenes: three cups, the basin of the first night, January"""
import sys,re
out,base,lab2,lab7=sys.argv[1:5]
s=open('/root/r32scripts/echo10/build6.py').read().split('# -- 1. the temple by day')[0].replace("sys.argv[1:5]","(out,base,lab2,lab7)").replace("for i,f in {'name-on-hand':'hand','pump':'pump','temple-day':'temple','gallery-wheels':'gallery','chamber-eye':'chamber','older-calls':'calls','water-figure':'figure','temple-flood':'flood'}.items(): G.script(i,H+f'game6/{f}.ts')","G.script('pump',H+'game6/pump.ts')").replace("CL('youssef5')","CL('youssef7')")
exec(compile(s,'kit6','exec'))
for i,f in {'three-cups':'cups','waits-between':'waits','the-rim':'rim','january-day':'january'}.items(): G.script(i,H+f'game7/{f}.ts')
BE,AV=Scene.read(f'{base}/scenes/below.json'),DAY
SKIN.update(plaster={'relief':.25,'gloss':.15});BIG=111.1
def clay(s,o):
    e=s.below(o,'RightHand')
    for k in json.load(open(G7+'claycup.json'))['made']: s.mesh('Cup of clay '+k,(0,.19*BIG,.03*BIG),'claycup-'+k,'t-'+k,0,1.05*BIG,e,**{**SKIN[k],'tint':'#8c8478','gloss':.15});s.all[-1]['components']['Transform3D']['rotation']=[1,0,0,0]
def titles(s,y=240): s.line('Title',y);s.line('Under the title',y+42)

# -- 1. three cups from one spring
v=Scene('cups','The spring in the evening',{'clearColor':'#8c7890','fogColor':'#94808e','fogNear':36,'fogFar':900,'haze':.7,'wet':{'height':.3,'strength':.5,'puddles':.3,'streaks':.3,'ripples':.02}},MODERN(glow=.8,glowThreshold=.78,vignette=.32,grain=.03))
sky(v,(0,-14,-20),'p-sky-evening');SUN(v,[-.62,-.3,-.5],'#e8a08c','#6c6c94','#745c60');temple(v,False)
for e in v.all:
    if e['components'].get('Script',{}).get('script')=='pump': del e['components']['Script']
    if e['name'].startswith('Smoke '): e['components']['ParticleEmitter']['playing']=False
    if e['name']=='Water in the basin': e['components'].update(Transform3D={'position':[-1.55,.27,6.2],'scale':[3.44,.02,3.44]});e['components']['MeshRenderer']['mesh']='round'
v.mesh('Spring on this side',(1.55,.28,6.2),'round','t-water',scale=(3.44,.02,3.44),textureScale=2,gloss=.95,tint='#7c98b8',otherSide='window')
v.mesh('Evening beyond the water',(0,0,-20),'dome','p-sky-evening',unlit=True,doubleSided=True,fog=False,otherSide='part',tint='#8898c8')
v.mesh('Water in the court',(0,.13,6.3),'plane','t-water',scale=(24,1,16.6),textureScale=8,tint='#5c6c84',gloss=.95)
v.lamp('Light of the spring',(1.55,1.2,7.0),'#78d0e0',4.5,.7)
hv=hero(v,(0,.06,12.2),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF);in_hand(v,hv)
person(v,'rania7','Rania in the water',(1.35,.3,5.5),pi,('idle',),free=True,body={'otherSide':'part','tint':'#ffe6cc'})
o=person(v,'older6','Older Youssef',(3.35,0,8.6),-.4,('idle','talk'),script='waits-between',free=True);clay(v,o)
for n,(x,z) in {'closes':(0,0),'waits':(0,0)}.items(): v.mesh('Ring that '+n,(1.55,-20,6.6),'ripple-plaster',None,scale=1,unlit=True,tint='#d8fbff' if n=='closes' else '#ffd890')
W=('pilgrim','rider','keywoman','farmer','fisher')
for i,(x,y,z,t) in enumerate(((2.6,1.8,-3.5,.2),(-3.2,1.8,-5.5,-.3),(6.6,1.8,-9,.5),(-6.8,1.8,-10,-.6),(-1.0,1.8,1.4,.1),(5.6,1.8,.6,.1),(-7.4,1.8,.4,-.2),(8.8,1.8,-3,.4))): v.take(L6,W[(i*3)%5],f'Somebody who waits {i+1}',(x,y,z),t+pi,('idle',),script='stay',props={'rank':i,'clip':'idle','speed':.55},free=True,body={'tint':('#304c5c','#2c4454','#385460')[i%3],'gloss':.95,'relief':.2})
for n,(x,z) in {1:(-3.6,10.6),2:(5.4,11.4),3:(-6.4,8.2),4:(2.2,13.4)}.items():
    q=v.take(REF,f'Siltbound {n}',p=(x,-3,z),script='silt-rises',props={'pace':1.0+.12*n,'number':n})
    next(e for e in v.all if e['name']=='Mask light' and e.get('parent')==q)['components']['Light']['range']=2.6
for n in('Drops','Sparks'): v.take(REF,n,p=(0,-9,0))
drops(v);v.wall('Before the steps left',(-5.6,1,6.6),(3,3,.2));v.wall('Before the steps right',(5.6,1,6.6),(3,3,.2))
v.script('Three cups','three-cups')
follow(v,(0,0,12.2),57,2600,back=3.9,high=1.65,side=.4,left=-10.6,right=10.6,first=16.4,air='air',music='deep',loud=.2,echo=.6,wet=.06)

# -- 2. the basin of the first night
r=Scene('rim','The basin of the first night',{**BE.d['environment'],'fogFar':52},{**BE.d['look'],'vignette':.36})
FY,PX,PZ=-8.67,4.6,-82.54
for e in BE.all:
    n=e['name'];z=(e['components'].get('Transform3D') or {}).get('position',[0,0,0])[2]
    if e.get('parent') or 'AnimationPlayer' in e['components'] or n.startswith('Cue') or not(n in('Sun','Light of the pool','Light over the pool','Mist over the pool','Water of the pool','Rim that rises','Light of her face','Jasmine on the rim plaster','Jasmine on the rim wood') or n.startswith('Caves ') or n.startswith('caves wall') and z<-69 or n=='Faint light at the ladder'): continue
    c=copy.deepcopy(e['components']);c.pop('Script',None);r.add(n,**c)
    if n=='Water of the pool': r.all[-1]['components']['MeshRenderer'].update(otherSide='window')
    if n=='Light of her face': r.all[-1]['components']['Transform3D']['position']=[6.2,FY+1.9,-80.4];r.all[-1]['components']['Light'].update(range=5.5,intensity=.7)
    if n=='Faint light at the ladder': r.all[-1]['components']['Light']['intensity']=.4
r.wall('The way in is behind him',(PX,FY+1.2,-72.0),(3.2,3,.3));r.mesh('Dark of the way in',(PX,FY+1.3,-70.6),'box',None,scale=(3,3,.1),unlit=True,tint='#020304')
r.lamp('Light at the entrance',(PX,FY+2.5,-73.6),'#88a8b0',5.5,.8);r.lamp('Light at the end',(PX,FY+2.2,-87.8),'#ffe0b0',8,0)
by=r.take(BE,'Boy',free=True);r.find('Boy')['components'].pop('Script',None)
hr=r.take(CH,'Youssef','Youssef',(PX+.1,FY+.06,-73.6),0,('calm','walk','run','kneel'),moves=CL('youssef7'),script='church-walker')
for e in [e for e in r.all if e['name'].startswith('Jasmine ') and e.get('parent')]: r.all.remove(e)
in_hand(r,hr)
o=person(r,'older6','Older Youssef',(1.5,FY,-75.6),.5,('idle','talk','walk'),free=True);clay(r,o)
person(r,'rania7','Rania',(PX,-60,-80),0,('idle','walk','talk'),free=True)
r.add('Cup on the ground',Transform3D={'position':[4.74,-60,-77.62]});c=r.n;r.mesh('Cup on the ground, metal',(0,0,0),'cup-metal','t-metal',0,1.25,c,relief=.3,gloss=.7,metal=.8);r.mesh('Water in the cup',(0,.085,0),'round','t-water',scale=(.075,.004,.075),parent=c,tint='#9fe8f0',gloss=.95,glow='t-water',glowStrength=.8)
for f,n,x,z in(('farmer','Stonemason',8.6,-76.4),('keywoman','Woman from Bizerte',.3,-79.2),('fisher','Net Mender',9.7,-80.4)):
    person(r,f,n,(x,-60,z),math.atan2(x-4.7,z+77),names=('idle','talk'),free=True);r.lamp('Light on the '+n,(x+(.5 if x<4 else -.5),FY+2.4,z+.7),'#ffc890',4.2,0)
for f,n,x,t in(('leila','Leila in the water',5.0,pi*.96),('hatem','Hatem in the water',4.25,pi*1.04)): person(r,f,n,(x,-60,-81.6),t,('idle',),free=True,body={'otherSide':'part','tint':'#ffffff'})
r.script('The rim','the-rim');titles(r,104)
follow(r,(PX,FY,-73.6),58,300,back=3.3,high=1.55,side=.5,left=-3.9,right=13.0,first=-72.7,last=-91,air='air',music='deep',loud=.26,echo=2.2,wet=.3)

# -- 3. January
j_=Scene('january','January',{**AV.d['environment'],'clearColor':'#b8c8d8','fogColor':'#d4dce2','fogNear':40,'fogFar':1100,'haze':.42},{**AV.d['look'],'glow':.5,'glowThreshold':.86,'vignette':.2})
OUT=('Youssef','Rania','Dancer','Eye','Camera','Hud','Sun','Talk','Words','Prompt','Caption','Notebook','Tells','Ball','Metro')
gone=set();ids={};TX,TZ=2.55,219.2
for e in AV.all:
    n=e['name'];t=(e['components'].get('Transform3D') or {}).get('position');s_=e['components'].get('Script',{}).get('script')
    if e.get('parent') in gone or ('AnimationPlayer' in e['components'] and not e.get('parent') and t and not 178<t[2]<240) or (e.get('parent') is None and (n in OUT or n.startswith(('Cue','Choice')) or n in('Fence of the pump 1','Fence of the pump 2') or (t and 'AnimationPlayer' in e['components'] and abs(t[0]-TX)<1.6 and abs(t[2]-TZ)<4) or (s_=='stroll' and t and abs(t[0])<4 and not e['components']['Script']['props'].get('car') and (int(re.search(r'\d+',n)[0])%3==0 or .8<e['components']['Script']['props']['lane']<4.3)))): gone.add(e['id']);continue
    j_.n+=1;ids[e['id']]=j_.n;q=copy.deepcopy(e);q['id']=j_.n
    if q.get('parent'): q['parent']=ids[q['parent']]
    j_.all.append(q)
SUN(j_,[-.62,-.46,-.5],'#ffe4c4','#d4dcea','#c8c0b4')
ta=copy.deepcopy(AV.find('Café table 1')['components']);ta['Transform3D']={'position':[TX,0,TZ],'rotation':yaw(.5)};j_.add('Their table',**ta);j_.wall('Their table, body',(TX,.5,TZ),(1.3,1,1.3))
j_.mesh('Light of the winter sun',(26,17,197),'ball',None,scale=(4,4,4),unlit=True,tint='#fff4dc',fog=False)
hj=j_.take(CH,'Youssef','Youssef',(.2,.06,224.4),0,('calm','walk','run'),moves=CL('youssef7'),script='church-walker')
for e in [e for e in j_.all if e['name'].startswith('Jasmine ') and e.get('parent')]: j_.all.remove(e)
person(j_,'rania7','Rania at the table',(TX+.55,0,TZ-.55),pi*.8,('sit','idle','talk'),free=True);person(j_,'rania7','Rania',(TX,-30,TZ),0,('idle','walk'),free=True)
thing(j_,'suitcase','Suitcase',(TX-.95,0,TZ-.2),1.2)
for q_ in(('Coffee 1',.22,.1),('Coffee 2',-.2,-.12)): j_.mesh(q_[0],(TX+q_[1],.745,TZ+q_[2]),'round','t-plaster',scale=(.075,.07,.075),tint='#f4f0e8',gloss=.6)
j_.take(AV,'Dancer',p=(-4.75,0,216.2),turn=-pi*.6,script='folk',props={'says':'end-s3-january/dancer','hint':'talk','near':3.0,'waits':'dance'});j_.at('Drum that is heard',(-7.5,1,214))
j_.mesh('Ball',(8,-9,216),'ball',scale=.22,tint='#e8483c',gloss=.6)
for e in j_.all:
    if e['name'].startswith('Suitcase, ') and not e['name'].endswith('wood') or e['name'].startswith('Coffee'): e['components']['MeshRenderer'].pop('texture',None);e['components']['MeshRenderer'].pop('relief',None)
j_.script('January','january-day');titles(j_,96)
follow(j_,(.2,0,224.4),56,1800,back=3.8,high=1.5,side=.45,air='air',music='day',loud=.16,echo=.7,wet=.05)

G.script('silt-rises',H+'game7/silt.ts')
G.swap('follow',('    if (!me || !hero || !camera) return;\n    const { back','    if (!me || !hero || !camera || Number(vars.get(\'busy\')) === 3) return;\n    const { back'))
for i in('follow','folk'):
    p=f'{out}/scripts/{i}.ts';t=open(p).read();assert "world.find('Youssef')" in t,i;open(p,'w').write(t.replace("world.find('Youssef')","world.find(String(vars.get('player')))"))
G.swap('church-walker',("    // He stands still while he does something","    if (Number(vars.get('kneels')) > 0) {\n      [body.velocityX, body.velocityZ] = [0, 0];\n      return;\n    }\n    // He stands still while he does something"))
J=G.j;J['scenes']=['cups','rim','january'];J['entryScene']='cups';J['cinematics']=[];J['name']='Echoes of Carthage, the end'
J['publish'].pop('next',None);J['publish'].update(key='echoesofcarthage7',about='Three cups from one spring, a boy who has waited for a very long time, and a Saturday in January. The end of the story.')
J['texts'].update(talk='E: talk',day_walk='Arrow keys, WASD or stick: walk     Shift: faster',nothing=' ',
 to_spring='To the basin, to the light in the water.',hold_cup='E: hold the cup into the spring',fill_now='E: now, when the rings meet',count_1='Rania: One.',count_2='Rania: Two. It stays in.',count_3='Rania: Three!',too_early='Rania: Too early. Mine is still empty.',too_late='Rania: Too late. Once more.',
 strike='E: strike',strike_or_not='E: strike     Or stop.',more_1='Rania: When you hit one, I hear two.',more_2="Older Youssef: I've been doing that for seventeen years.",more_3='Rania: Youssef. Put it down.',
 i_can_wait="Boy: It's all right. I can wait.",his_place='E: stand in his place',kneel_down='E: kneel down',call_rania='E: call Rania',put_cup='E: put the cup on the ground',ask_him='E: ask him',ask_name='E: ask',to_next='Somebody stands in the light. Go and ask.',to_the_water='The next one is in the water.',say_her_name='E: say her name',to_his_place='To the place where the boy has stood.',
 end_call='She never left the water.',end_stay='Somebody stands at the basin. He is polite, and he waits.',back_to_basin='E: back to the basin',
 to_table='Rania is sitting at the table on the right.',to_dancer='Somebody is dancing on the left.',back_to_table='Back to the table. It is time.',say_goodbye='E: say goodbye',look_up='E: look up',the_title='ECHOES OF CARTHAGE',the_end='The end',begin_again='E: begin again')
used=set()
for u in glob.glob(out+'/scenes/*.json'):
    if os.path.basename(u)[:-5] not in J['scenes']: os.remove(u);continue
    used|={e['components']['Script']['script'] for e in json.load(open(u))['entities'] if 'Script' in e['components']}
for u in glob.glob(out+'/scripts/*.ts'):
    if os.path.basename(u)[:-3] not in used: os.remove(u)
for u in [q for q in glob.glob(out+'/dialogues/*') if not os.path.basename(q).startswith(('end-','notebook7'))]+glob.glob(out+'/cinematics/*'): os.remove(u)
talks=' '.join(open(u).read() for u in glob.glob(out+'/dialogues/*'))
for a_,x in J['story'].items():
    if isinstance(x,list): J['story'][a_]=[u for u in x if not(isinstance(u,str) and re.match(r'ch[1-6]-|notebook[1-6]',u)) and not(isinstance(u,dict) and a_=='characters' and '"'+u['id']+'"' not in talks)]
J['assets']=[q for q in J['assets'] if q['kind']!='script' or q['id'] in used]
sys.path.insert(0,'/root/r32scripts/echo10');from places import soundscape,notebook,smaller
smaller(G,{'p-theatre':1024,'p-cathedral':1024,'p-scholar':512})
soundscape(G,{'cups':'air-field','rim':'air-cave','january':'air-street'});notebook(G,7,'spring=cups_filled rim=stopped names=names_known january=had_coffee')
G.look();G.prune();G.save()
