"""python3 build.py <new folder> <lab> [gym]: the new chapter 1, put together out of the old one's places, the figures with their new movements, and the scripts in game/"""
import sys,json,os,shutil,hashlib,copy,glob
sys.path.insert(0,'/root/r32scripts/echo10')
from scene import *
from scene import Game as Old
OUT,LAB=sys.argv[1:3]; GYM='gym' in sys.argv
BASE='/root/echoes-of-carthage/game/chapter-1/project'; G8='/home/user/meshy-work/g8'; HERE='/root/r32scripts/night'
LOOPS={'calm','walk','run','ready','sprint','fore','back','left','right','guard','fall','hang','idle','drag','charge'}
class Game(Old):
    def picture(g,id,path,kind='texture',**more):
        b=open(path,'rb').read(); h=hashlib.sha256(b).hexdigest()[:32]; shutil.copy(path,f'{g.out}/assets/{h}.png'); g.j['files'][f'assets/{id}.png']=h
        g.j['assets']=[a for a in g.j['assets'] if a['id']!=id]+[{'id':id,'kind':kind,'source':f'assets/{id}.png',**more}]
class Stage(Scene):
    """a place of the new chapter with everything that a fight needs"""
    def figure(s,src,name,new,p,turn,clips,body,radius,tall,tags=None,speed=5.9):
        r=s.take(src,name,new,p=p,turn=turn,clips=clips); e=next(e for e in s.all if e['id']==r); c=e['components']
        for k,v in c['AnimationPlayer']['clips'].items(): v['loop']=k in LOOPS
        c['Collider3D']={'shape':'box','size':[radius*2,tall,radius*2],'offset':[0,tall/2+.02,0],'layer':1,'mask':1}
        c['CharacterController3D']={'speed':speed,'acceleration':0,'gravity':0,'jumpSpeed':0,'maxFallSpeed':60,'stepHeight':.36}
        if tags: c['Tags']=tags
        b=next(q for q in s.all if q['id']==s.below(r,'Body')); b['components']['MeshRenderer'].update(body); return r
    def hero(s,lab,old,p,turn):
        r=s.figure(lab,'youssef','Youssef',p,turn,None,{'edge':.8,'glow':'rim-hero','glowStrength':0},.3,1.76,['player'])
        hand=s.below(r,'RightHand'); s.add('Bar',hand,Transform3D={'position':[-0.0189,0.0905,-0.0142],'rotation':[-0.19257,-0.15538,-0.05691,0.96723]},MeshRenderer={'mesh':'bar','texture':'bar-image-0','doubleSided':True,'edge':.35,'glow':'rim-hero','glowStrength':0},Trail={'from':[0,0,.38],'to':[0,0,.88],'seconds':.16,'color':'#cfe6ff','playing':False})
        g=s.take(lab,'youssef','Echo of Youssef',p=(0,-80,0),turn=0); q=next(e for e in s.all if e['id']==g)
        for k,v in q['components']['AnimationPlayer']['clips'].items(): v['loop']=k in LOOPS
        b=next(q for q in s.all if q['id']==s.below(g,'Body')); b['components']['MeshRenderer']={'mesh':'youssef','texture':'rim-echo','blend':'glass','tint':'#8fe4ff90','edge':1,'glow':'rim-echo','glowStrength':1.6,'visible':False}
        return r
    def silts(s,lab,n,glass=0):
        clips=['idle','walk','slam','swipe','wild','hit','flinch','thrown','down','up']
        for i in range(n): s.figure(lab,'silt',f'Siltbound {i+1}',(i*2,-60,0),0,clips,{'edge':.3,'glow':'rim-silt','glowStrength':.15,'gloss':.5,'relief':.5},.3,1.7)
    def glasses(s,lab,n):
        for i in range(n):
            r=s.figure(lab,'youssef',f'Glass Echo {i+1}',(i*2,-62,4),0,['ready','run','walk','thrust','l1','hurt','fall','down','up','hop'],{},.3,1.7)
            b=next(q for q in s.all if q['id']==s.below(r,'Body')); b['components']['MeshRenderer']={'mesh':'youssef','texture':'white','blend':'glass','tint':'#9fe6ffa8','edge':1,'glow':'rim-pale','glowStrength':1.1}
    def wisps(s,n):
        for i in range(n):
            r=s.mesh(f'Echo Wisp {i+1}',(i*2,-64,8),'fx-tear','white',blend='glass',tint='#9fe6ff90',edge=1,glow='rim-echo',glowStrength=1.2); s.add('Light',r,Transform3D={'position':[0,.1,0]},Light={'kind':'lamp','color':'#8fe4ff','range':6,'intensity':0})
            s.add('Body',r,Transform3D={'position':[0,-.02,.05],'scale':[.8,.8,.8]},MeshRenderer={'mesh':'fx-card','texture':'soft','blend':'light','tint':'#e8fbffff','unlit':True,'doubleSided':True,'fog':False})
            s.add('Halo',r,Transform3D={'position':[0,.02,-.1],'scale':[2.6,2.6,2.6]},MeshRenderer={'mesh':'fx-card','texture':'soft','blend':'light','tint':'#5fc8ff70','unlit':True,'doubleSided':True,'fog':False})
        for i in range(n*2):
            r=s.add(f'Shot {i+1}',Transform3D={'position':[0,-90,0],'scale':[.34,.34,.34]},MeshRenderer={'mesh':'fx-drop','texture':'white','blend':'glass','tint':'#c8f4ffc0','edge':1,'glow':'rim-echo','glowStrength':2},Trail={'from':[0,-.4,0],'to':[0,.4,0],'seconds':.22,'color':'#8fe4ff','playing':False})
            s.add('Halo',r,Transform3D={'position':[0,0,0],'scale':[3.4,3.4,3.4]},MeshRenderer={'mesh':'fx-card','texture':'soft','blend':'light','tint':'#aef0ffff','unlit':True,'doubleSided':True,'fog':False})
    def pools(s):
        P=lambda name,n,**k: [s.add(f'{name} {i+1}',Transform3D={'position':[0,-80,0]},ParticleEmitter={'atlas':'bits','playing':False,**k}) for i in range(n)]
        P('Spark',4,frame=1,life=[.1,.34],speed=[4,12],spread=180,pull=[0,-16,0],size=[.34,.05],color='#ffe9b8',colorEnd='#ff7a2000',spin=[-900,900],blend='additive')
        P('Silt',5,frame=4,frames=2,life=[.32,.8],speed=[1.6,5.4],spread=80,direction=[0,1,0],pull=[0,-14,0],area=[.35,.35,.35],size=[.5,.14],color='#343c42',colorEnd='#1c222600',spin=[-300,300])
        P('Glass',4,frame=2,life=[.3,.9],speed=[2,7],spread=180,pull=[0,-9,0],area=[.35,.6,.35],size=[.26,.06],color='#c8f6ffd0',colorEnd='#4ac8ff00',spin=[-700,700],blend='additive')
        P('Dust',4,frame=3,life=[.4,.95],speed=[.6,2.4],spread=85,direction=[0,1,0],pull=[0,-.4,0],area=[.6,.05,.6],size=[.5,1.6],color='#8a92a066',colorEnd='#8a92a000',spin=[-60,60])
        P('Water',3,frame=5,life=[.35,.85],speed=[2,6.5],spread=40,direction=[0,1,0],pull=[0,-15,0],area=[.4,.1,.4],size=[.3,.08],color='#a8d8f0c0',colorEnd='#8fc8ff00',spin=[-300,300])
        for i in range(5): s.mesh(f'Ring {i+1}',(0,-80,0),'fx-flat','ring',blend='light',tint='#ffffff00',fog=False,doubleSided=True,unlit=True)
        for i in range(5): s.mesh(f'Star {i+1}',(0,-80,0),'fx-card','star',blend='light',tint='#ffffff00',fog=False,doubleSided=True,unlit=True)
        for i in range(2): s.lamp(f'Flash {i+1}',(0,-80,0),'#ffffff',7,0)
        s.add('Streak',Transform3D={'position':[0,-80,0]},Trail={'from':[0,.15,0],'to':[0,1.65,0],'seconds':.28,'color':'#7fdcff','playing':False})
        s.mesh('Lock mark',(0,-80,0),'gem',None,scale=[.075,.11,.075],unlit=True,fog=False,visible=False,blend='light')
        s.script('Eye','none') if False else s.at('Eye',(0,1.5,0))
    def picture2(s,name,p,frame,scale=1/3,order=0,layer=20,tint='#ffffff',**k): s.add(name,Transform2D={'position':list(p),'scale':[scale,scale] if isinstance(scale,(int,float)) else list(scale)},SpriteRenderer={'atlas':'hud','frame':HUD.index(frame),'space':'screen','layer':layer,'order':order,'tint':tint,'visible':False,**k})
    def words2(s,name,p,face,scale,align='left',valign='top',width=0,layer=22): s.add(name,Transform2D={'position':list(p),'scale':[scale,scale]},Text2D={'atlas':face,'text':' ','align':align,'valign':valign,'space':'screen','layer':layer,'tint':'#ffffff','shadow':'#05060c','visible':False,**({'width':width} if width else {})})
    def over(s):
        """what lies over the picture"""
        q=s.picture2
        s.add('Pain',Transform2D={'position':[480,270],'scale':[3.02,3.02]},SpriteRenderer={'atlas':'pain','frame':0,'space':'screen','layer':18,'tint':'#ff302000','visible':False})
        q('Life frame',(34,28),'frame'); q('Life loss',(37,31),'bar',order=1); q('Life',(37,31),'bar',order=2); q('Echo 1',(46,58),'drop'); q('Echo 2',(62,58),'drop')
        q('Style back',(812,186),'ground',scale=(.5,1.3)); s.words2('Style',(812,150),'serif',.62,'center','middle'); q('Style bar',(757,176),'dot',scale=(110/12,.25)); s.words2('Style said',(812,190),'sans',.24,'center','top')
        q('Boss frame',(326,474),'long frame'); q('Boss loss',(330,478),'long',order=1); q('Boss life',(330,478),'long',order=2); q('Boss daze',(330,487),'dot',scale=(25,.16),order=2); s.words2('Boss name',(480,456),'serif',.26,'center','middle')
        q('Words back',(480,424),'ground',scale=(1.15,.72)); s.words2('Speaker',(480,402),'bold',.24,'center','middle'); s.words2('Words',(480,424),'sans',.36,'center','middle')
        q('Hint back',(480,96),'ground',scale=(.95,.5)); s.words2('Hint',(480,96),'sans',.3,'center','middle')
        s.words2('Task',(34,84),'sans',.27)
        q('Prompt back',(480,336),'ground',scale=(.6,.42)); s.words2('Prompt',(480,336),'bold',.28,'center','middle')
        q('Aim left',(0,270),'side left',scale=.8); q('Aim right',(960,270),'side right',scale=.8)
    def camera(s,far=700): s.add('Camera',Transform3D={'position':[0,2,5]},Camera3D={'follow':next(e['id'] for e in s.all if e['name']=='Eye'),'offset':[0,1.2,4.4],'lookOffset':[0,0,0],'fovY':52,'near':.12,'far':far},Tags=['main-camera'])
_j=json.load(open(LAB+'/project.json'))
if 'story' not in _j or 'variables' not in _j: _j.setdefault('variables',[]); _j.setdefault('story',{'characters':[],'dialogues':[]}); json.dump(_j,open(LAB+'/project.json','w')); os.makedirs(LAB+'/dialogues',exist_ok=True)
hj=json.load(open(G8+'/hud.json')); HUD=hj['names']
g=Game(OUT,BASE,[LAB]); lab=Scene.read(LAB+'/scenes/main.json'); old=Scene.read(BASE+'/scenes/herald.json')
for d in('scenes','scripts','dialogues','cinematics'):
    for f in glob.glob(f'{OUT}/{d}/*'): os.remove(f)
g.j['assets']=[a for a in g.j['assets'] if a['kind']!='script']; g.j['cinematics']=[]; g.j['story']={'characters':[c for c in g.j['story']['characters'] if c['id'] in('youssef','rania','herald','older-youssef')],'dialogues':[]}; g.j['texts']={}; g.j['variables']=[]
for id in('ring','star','soft','wave','beam','arc','rim-hero','rim-pale','rim-red','rim-echo','rim-silt','rim-herald','white'): g.picture(id,f'{G8}/{id}.png')
g.picture('hud',G8+'/hud.png','atlas',rects=hj['rects'],frameData=[{'frame':i,'pivot':p} for i,p in enumerate(hj['pivots'])]); g.picture('bits',G8+'/bits.png','atlas',grid={'cell':[128,128],'columns':8,'frames':8},pivot=[64,64]); g.picture('pain',G8+'/pain.png','atlas',grid={'cell':[320,180],'columns':1,'frames':1},pivot=[160,90])
g.j['assets'].append({'id':'gem','kind':'mesh','source':'builtin:gem'})
S=g.j['settings']; S['render3d'].update(internalWidth=1280,internalHeight=720); S['look']={'preset':'modern','output':'window'}
A=lambda keys,pad=None,mouse=None: {'keys':keys,**({'gamepad':pad} if pad else {}),**({'mouse':mouse} if mouse else {})}
S['input']={'actions':{
 'move':{'axis':{'left':['ArrowLeft','KeyA'],'right':['ArrowRight','KeyD'],'up':['ArrowUp','KeyW'],'down':['ArrowDown','KeyS']},'gamepad':['LeftStick','DPad']},
 'look':{'mouse':True,'gamepad':['RightStick']},
 'light':A(['KeyJ'],['X'],['Left']),'heavy':A(['KeyK'],['Y'],['Right']),'jump':A(['Space'],['A']),'dodge':A(['ShiftLeft','KeyL'],['B']),
 'echo':A(['KeyR','KeyO'],['RT']),'guard':A(['KeyF','KeyI'],['LB']),'lock':A(['KeyQ','KeyU'],['RB'],['Middle']),'use':A(['KeyE','Enter'],['LT']),
 'next':A(['Tab'],['RightStick'],['WheelUp','WheelDown']),'pause':A(['Escape'],['Start'])}}
V=g.variable
V('check','text','','Where the player goes on'); V('health','number',100,'What is left of him'); V('tries','number',0,'How often he has died here')
if GYM:
    V('kind','text','silt','Test: who comes: silt, glass, wisp or all'); V('many','number',1,'Test: how many of them'); V('won','number',0,'Test: how often they were beaten'); V('state','text','','Test: what he does'); V('foe','text','','Test: what the first of them does')
    s=Stage('gym','Gym',{'clearColor':'#141a2a','fogColor':'#1c2438','fogNear':20,'fogFar':90,'haze':.5,'wet':{'height':0,'strength':.6,'puddles':.4,'streaks':.4,'ripples':.05}},{'preset':'modern','output':'window','glow':1.0,'glowThreshold':.75,'glowSize':.05,'grain':.03,'vignette':.3},.2)
    s.add('Sun',Light={'kind':'sun','direction':[.35,-.8,.45],'color':'#7f9ad8','ambient':'#3c4460','ground':'#1c2030'},Tags=['light'])
    s.hero(lab,old,(0,.06,0),0); s.silts(lab,4); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera()
    s.mesh('Ground',(0,0,0),'plane','p-asphalt',scale=[60,1,60],textureScale=5,relief=.7,gloss=.4); s.wall('Floor',(0,-.5,0),(60,1,60))
    for i,(x,z,c) in enumerate(((-6,-6,'#ffb870'),(6,-5,'#ffb870'),(0,7,'#8fb4ff'))): s.lamp(f'Lamp {i+1}',(x,4,z),c,12,1.0)
    for i,(x,z) in enumerate(((-9,-9),(9,-9),(-9,9),(9,9),(0,-14))): s.mesh(f'Block {i+1}',(x,1.5,z),'box','p-concrete',scale=[2,3,2],textureScale=2); s.wall(f'Block wall {i+1}',(x,1.5,z),(2,3,2))
    s.over(); s.script('Stage','gym'); s.save(OUT); g.j['scenes']=['gym']; g.j['entryScene']='gym'
used={'gym'} if GYM else set()
for f in sorted(glob.glob(HERE+'/game/*.ts')):
    n=os.path.basename(f)[:-3]
    if n=='gym' and not GYM: continue
    shutil.copy(f,f'{OUT}/scripts/{n}.ts')
    if 'export default class' in open(f).read(): g.j['assets'].append({'id':n,'kind':'script','source':f'scripts/{n}.ts'})
g.prune()
for f in glob.glob(HERE+'/game/*.ts'):
    if GYM or not f.endswith('/gym.ts'): shutil.copy(f,f'{OUT}/scripts/') # the shared ones are no assets, and the clean-up takes them for leftovers
json.dump(g.j,open(OUT+'/project.json','w'),ensure_ascii=False,indent=1)
