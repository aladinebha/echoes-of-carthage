"""What every scene of the new chapter is made with: the project itself, figures, light, what lies over the picture, scenes that play by themselves"""
import sys,json,os,shutil,hashlib,copy,glob,math
sys.path.insert(0,'/root/r32scripts/echo10')
from scene import *
from scene import Game as Old
BASE='/root/echoes-of-carthage/game/chapter-1/project'; G8='/home/user/meshy-work/g8'; HERE='/root/r32scripts/night'
LOOPS={'calm','walk','run','ready','sprint','fore','back','left','right','guard','fall','hang','idle','drag','charge','talk','look','phone','bend','kneel'}
HUD=json.load(open(G8+'/hud.json'))['names']
NIGHT={'preset':'modern','output':'window','glow':1.0,'glowThreshold':.75,'glowSize':.05,'grain':.03,'vignette':.32}
class Game(Old):
    def prune(g):
        """the clean-up of before looks into scenes, scripts and talks: it has to see what the scenes that play by themselves name, too"""
        t=g.out+'/dialogues/zz-names.json'; open(t,'w').write(' '.join(open(f).read() for f in glob.glob(g.out+'/cinematics/*.json'))); super().prune(); os.remove(t)
    def picture(g,id,path,kind='texture',**more):
        b=open(path,'rb').read(); h=hashlib.sha256(b).hexdigest()[:32]; shutil.copy(path,f'{g.out}/assets/{h}.png'); g.j['files'][f'assets/{id}.png']=h
        g.j['assets']=[a for a in g.j['assets'] if a['id']!=id]+[{'id':id,'kind':kind,'source':f'assets/{id}.png',**more}]
    def model(g,id,path):
        "a mesh that a script has made"
        b=open(path,'rb').read(); h=hashlib.sha256(b).hexdigest()[:32]; shutil.copy(path,f'{g.out}/assets/{h}.glb'); g.j['files'][f'assets/{id}/mesh.glb']=h
        g.j['assets']=[a for a in g.j['assets'] if a['id']!=id]+[{'id':id,'kind':'mesh','source':f'assets/{id}/mesh.glb'}]
    def small(g,id,side,new=None):
        """the same picture with fewer points: for what stands far away, or shines softly"""
        from PIL import Image; a=next(a for a in g.j['assets'] if a['id']==id); I=Image.open(f"{g.out}/assets/{g.j['files'][a['source']]}.png"); w,h=I.size; t=g.out+'/small.png'; I.resize((side,round(h*side/w)),Image.LANCZOS).save(t,optimize=True); g.picture(new or id,t); os.remove(t)
class Stage(Scene):
    """a place of the new chapter with everything that a fight needs"""
    def figure(s,src,name,new,p,turn,clips,body,radius,tall,tags=None,speed=5.9):
        r=s.take(src,name,new,p=p,turn=turn,clips=clips); e=next(e for e in s.all if e['id']==r); c=e['components']
        for k,v in c['AnimationPlayer']['clips'].items(): v['loop']=k in LOOPS
        c['Collider3D']={'shape':'box','size':[radius*2,tall,radius*2],'offset':[0,tall/2+.02,0],'layer':1,'mask':5}
        c['CharacterController3D']={'speed':speed,'acceleration':0,'gravity':0,'jumpSpeed':0,'maxFallSpeed':60,'stepHeight':.36}
        if tags: c['Tags']=tags
        b=next(q for q in s.all if q['id']==s.below(r,'Body')); b['components']['MeshRenderer'].update(body); return r
    def hero(s,lab,old,p,turn):
        r=s.figure(lab,'youssef','Youssef',p,turn,None,{'edge':.8,'glow':'rim-hero','glowStrength':0},.3,1.76,['player'])
        hand=s.below(r,'RightHand'); s.add('Bar',hand,Transform3D={'position':[-0.0189,0.0905,-0.0142],'rotation':[-0.19257,-0.15538,-0.05691,0.96723]},MeshRenderer={'mesh':'bar','texture':'bar-image-0','doubleSided':True,'edge':.35,'glow':'rim-hero','glowStrength':0},Trail={'from':[0,0,.38],'to':[0,0,.88],'seconds':.15,'color':'#cfe6ff70','playing':False})
        g=s.take(lab,'youssef','Echo of Youssef',p=(0,-80,0),turn=0); q=next(e for e in s.all if e['id']==g)
        for k,v in q['components']['AnimationPlayer']['clips'].items(): v['loop']=k in LOOPS
        b=next(q for q in s.all if q['id']==s.below(g,'Body')); b['components']['MeshRenderer']={'mesh':'youssef','texture':'rim-echo','blend':'glass','tint':'#8fe4ff90','edge':1,'glow':'rim-echo','glowStrength':1.6,'visible':False}
        return r
    def herald(s,lab,name,p,turn,clips=None):
        """the Crimson Herald with what it carries. The bones of this figure are measured in centimetres"""
        r=s.figure(lab,'herald',name,p,turn,clips,{'edge':.7,'glow':'rim-herald','glowStrength':.35,'gloss':.4,'relief':.5},.55,2.6); hand=s.below(r,'RightHand')
        w=s.add(name+' holds',hand,Transform3D={'position':[-2.4,12.5,-1.2],'rotation':[-0.19257,-0.15538,-0.05691,0.96723],'scale':[100,100,100]},Trail={'from':[0,-.1,1.05],'to':[0,.45,2.1],'seconds':.2,'color':'#ff5a40','playing':False}); s.built(name+' sluice','sluice',look={'lamp':{'tint':'#ff4a30','glowStrength':2.2},'iron':{'edge':.4}},parent=w); return r
    def silts(s,lab,n,glass=0):
        s.pieces()
        clips=['idle','walk','slam','swipe','wild','hit','flinch','thrown','down','up','climb']
        for i in range(n): s.figure(lab,'silt',f'Siltbound {i+1}',(i*2,-60,0),0,clips,{'edge':.75,'glow':'rim-silt','glowStrength':.4,'gloss':.45,'relief':.5,'tint':'#e4ecf4'},.3,1.7)
    def glasses(s,lab,n):
        for i in range(n):
            r=s.figure(lab,'youssef',f'Glass Echo {i+1}',(i*2,-62,4),0,['ready','run','walk','thrust','l1','hurt','fall','down','up','hop'],{},.3,1.7)
            b=next(q for q in s.all if q['id']==s.below(r,'Body')); b['components']['MeshRenderer']={'mesh':'youssef','texture':'white','blend':'glass','tint':'#9fe6ffa8','edge':1,'glow':'rim-pale','glowStrength':1.1}
    def pieces(s):
        """what the enemies become: splinters of glass and lumps of mud. They lie below the street until they are needed"""
        for i in range(36): m=1+i%3; w,h=((.3,.5),(.22,.32),(.15,.56))[m-1]; s.mesh(f'Splinter {i+1}',(i%6,-80,i//6),f'fx-shard-{m}','white',blend='glass',tint='#9fe6ffc8',edge=1,gloss=.9,glow='rim-pale',glowStrength=1.3); s.loose(Body3D={'shape':'box','size':[w*.8,h*.8,.03],'mass':1.2,'friction':.35,'bounce':.32})
        for i in range(40): m=1+i%3; r=(.15,.11,.18)[m-1]; s.mesh(f'Lump {i+1}',(i%8,-84,i//8),f'fx-lump-{m}','t-rock',tint='#3a3633',relief=1,gloss=.95); s.loose(Body3D={'shape':'sphere','radius':r*.86,'mass':4,'friction':1.1,'bounce':.05})
    def loose(s,**k): s.all[-1]['components'].update(k)
    def chairs(s,places,first=1):
        """(x, z, turn): chairs that anybody can knock over"""
        for i,(x,z,a) in enumerate(places):
            r=s.add(f'Chair {first+i}',Transform3D={'position':[x,.01,z],'rotation':yaw(math.radians(a))},Body3D={'shape':'box','size':[.42,.88,.46],'offset':[0,.44,.03],'mass':4,'friction':.5,'bounce':.15}); s.built('Chair','seat',parent=r)
    def tables(s,places,first=1):
        for i,(x,z) in enumerate(places): r=s.add(f'Table {first+i}',Transform3D={'position':[x,.01,z]},Body3D={'shape':'cylinder','radius':.3,'height':.74,'offset':[0,.38,0],'mass':12,'friction':.6}); s.built('Table','round-table',parent=r)
    def cones(s,places,first=1):
        for i,(x,z) in enumerate(places): r=s.add(f'Cone {first+i}',Transform3D={'position':[x,.01,z],'rotation':yaw(i*1.3)},Body3D={'shape':'cylinder','radius':.15,'height':.56,'offset':[0,.28,0],'mass':2,'bounce':.2}); s.built('Cone','cone',parent=r)
    def boxes(s,places,first=1):
        """(x, y, z, size, turn): the goods of the sellers under the arcades"""
        for i,(x,y,z,w,a) in enumerate(places): s.mesh(f'Box {first+i}',(x,y+w*.39+.01,z),'box','n-cloth',turn=math.radians(a),scale=[w,w*.76,w*.8],tint=['#b08a5c','#a47c50','#c09a6a'][i%3],relief=.25); s.loose(Body3D={'shape':'box','size':[w,w*.76,w*.8],'mass':3,'friction':.6,'bounce':.05})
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
        P('Silt',5,frame=4,frames=2,life=[.32,.8],speed=[1.6,5.4],spread=80,direction=[0,1,0],pull=[0,-14,0],area=[.35,.35,.35],size=[.3,.09],color='#3a3632',colorEnd='#1c222600',spin=[-300,300])
        P('Glass',4,frame=2,life=[.3,.9],speed=[2,7],spread=180,pull=[0,-9,0],area=[.35,.6,.35],size=[.26,.06],color='#c8f6ffd0',colorEnd='#4ac8ff00',spin=[-700,700],blend='additive')
        P('Dust',4,frame=3,life=[.4,.95],speed=[.6,2.4],spread=85,direction=[0,1,0],pull=[0,-.4,0],area=[.6,.05,.6],size=[.5,1.6],color='#8a92a066',colorEnd='#8a92a000',spin=[-60,60])
        P('Water',3,frame=5,life=[.35,.85],speed=[2,6.5],spread=40,direction=[0,1,0],pull=[0,-15,0],area=[.4,.1,.4],size=[.3,.08],color='#a8d8f0c0',colorEnd='#8fc8ff00',spin=[-300,300])
        for i in range(5): s.mesh(f'Ring {i+1}',(0,-80,0),'fx-flat','ring',blend='light',tint='#ffffff00',fog=False,doubleSided=True,unlit=True)
        for i in range(5): s.mesh(f'Star {i+1}',(0,-80,0),'fx-card','star',blend='light',tint='#ffffff00',fog=False,doubleSided=True,unlit=True)
        for i in range(2): s.lamp(f'Flash {i+1}',(0,-80,0),'#ffffff',7,0)
        s.add('Streak',Transform3D={'position':[0,-80,0]},Trail={'from':[0,.15,0],'to':[0,1.65,0],'seconds':.28,'color':'#7fdcff','playing':False})
        s.mesh('Lock mark',(0,-80,0),'gem',None,scale=[.075,.11,.075],unlit=True,fog=False,visible=False,blend='light')
        s.mesh('Goal light',(0,-80,0),'fx-beam','beam',scale=[1.1,5,1.1],blend='light',tint='#ffd89a00',doubleSided=True,unlit=True,fog=False,visible=False)
        s.mesh('Goal ring',(0,-80,0),'fx-flat','ring',scale=[1.6,1,1.6],blend='light',tint='#ffd89a00',doubleSided=True,unlit=True,fog=False,visible=False)
        s.at('Eye',(0,1.5,0)); s.add('Light of the eye',Transform3D={'position':[0,2,0]},Light={'kind':'lamp','color':'#dfe8ff','range':9,'intensity':.55})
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
        s.words2('Task',(34,120),'sans',.32)
        q('Goal mark',(480,270),'dot',scale=(1.15,1.15),order=3); s.all[-1]['components']['Transform2D']['rotation']=math.pi/4; s.words2('Goal far',(480,290),'bold',.24,'center','middle')
        q('Prompt back',(480,336),'ground',scale=(.6,.42)); s.words2('Prompt',(480,336),'bold',.28,'center','middle')
        s.words2('Scene label',(480,516),'sans',.22,'center','middle'); s.words2('Skip hint',(930,516),'sans',.26,'right','middle'); s.all[-1]['components']['Text2D'].update(text='Press again to skip the scene',tint='#ffe2b0')
        q('Aim left',(0,270),'side left',scale=.8); q('Aim right',(960,270),'side right',scale=.8)
    def page(s):
        """the page before the chapter and after it: a name, what was reached, what can be chosen"""
        s.picture2('Night',(0,0),'dot',scale=(82,46),layer=19); s.words2('Mark',(480,384),'serif',.62,'center','middle'); s.words2('Title',(480,146),'serif',.78,'center','middle'); s.words2('Title below',(480,196),'sans',.38,'center','middle')
        s.words2('Rows',(468,234),'sans',.38,'right','top'); s.words2('Values',(492,234),'bold',.38,'left','top'); s.picture2('Chosen',(480,300),'ground',scale=(.9,.32),layer=21)
        s.words2('Note text',(480,262),'sans',.42,'center','top')
        for i in range(10): s.words2(f'Choice {i+1}',(480,300+27*i),'sans',.36,'center','middle')
    def frame(s):
        """the white edge of a postcard"""
        for i,(x,y,w,h) in enumerate(((0,0,960,26),(0,478,960,62),(0,0,26,540),(934,0,26,540))): s.picture2(f'Card edge {i+1}',(x,y),'dot',scale=(w/12,h/12),layer=19,tint='#f6f1e6')
        s.words2('Card name',(40,508),'serif',.4,'left','middle'); s.words2('Card where',(920,508),'sans',.24,'right','middle')
    def place(s,id): return next(e for e in s.all if e['id']==id)['components']['Transform3D']
    def built(s,name,room,look={},at=None,turn=0,parent=None,thin=False):
        """everything that a script has modelled, one thing for each material; its walls too"""
        d=json.load(open(f'{G8}/{room}.json')); ids=[]
        for m in d['made']:
            t,k=LOOKS.get(m,(None,{})); k={**k,**look.get(m,{})}; t=k.pop('texture',t); ids.append(s.mesh(f'{name} {m}',at or (0,0,0),f'{room}-{m}',t,turn=turn,parent=parent,**k))
        for i,(x,y,z,w,h,l) in enumerate(d['solid']): (s.fence if thin else s.wall)(f'{name} wall {i+1}',(x,y,z),(w,h,l))
        return ids
    def fence(s,name,p,size):
        """stops whoever walks, not the camera"""
        s.add(name,Transform3D={'position':list(p)},Collider3D={'shape':'box','size':list(size),'layer':2})
    def cine(s,g,id,name,seconds,shots,moves={},clips={},lines=(),sounds=(),shows=(),looks=(),events=(),back=.8,label=True,**more):
        """a scene that plays by itself. shots: (time, [(time,eye,target,fov)…], {blend, shake, follow}); moves: thing: [(time,(x,y,z),turn)…]; clips: thing: [(time,clip,speed)…]; lines: (time,seconds,who,words)"""
        ID=lambda n:n if isinstance(n,int) else next(e['id'] for e in s.all if e['name']==n and not e.get('parent')); T=[]
        T.append({'id':'camera','type':'camera','view':'3d','back':back,'shots':[{'time':t,**(m[0] if m else {}),'keys':[{'time':k[0],'eye':list(k[1]),'target':list(k[2]),**({'fovY':k[3]} if len(k)>3 else {}),**({'roll':k[4]} if len(k)>4 else {})} for k in keys]} for t,keys,*m in shots]})
        for i,(n,keys) in enumerate(moves.items()): T.append({'id':f'move-{i+1}','name':f'{n} goes','type':'move','entity':ID(n),**({'interpolation':'linear'} if len(keys)>2 else {}),'keys':[{'time':k[0],'position':list(k[1]),**({'rotation':[0,k[2],0]} if len(k)>2 and k[2] is not None else {}),**({'scale':list(k[3])} if len(k)>3 else {})} for k in keys]})
        for i,(n,items) in enumerate(clips.items()): T.append({'id':f'clip-{i+1}','name':f'{n} acts','type':'clip','entity':ID(n),'items':[{'time':t,'clip':c,**({'speed':q[0]} if q else {}),'blend':q[1] if len(q)>1 else .25} for t,c,*q in items]})
        if lines: T.append({'id':'words','type':'text','entity':ID('Words'),'speaker':ID('Speaker'),'items':[{'time':t,'seconds':n,**({'who':w} if w else {}),'text':x} for t,n,w,x in lines]})
        if label: T.append({'id':'label','type':'text','entity':ID('Scene label'),'items':[{'time':0,'seconds':seconds,'text':f'{id.upper()}  {name}  ·  placeholder'}]})
        if sounds: T.append({'id':'sounds','type':'sound','items':[{'time':t,**({'sound':n} if n else {}),**(q[0] if q else {})} for t,n,*q in sounds]})
        for i,(n,items) in enumerate(dict(shows).items()): T.append({'id':f'show-{i+1}','type':'show','entity':ID(n),'items':[{'time':t,'visible':v} for t,v in items]})
        if looks: T.append({'id':'look','type':'look','keys':[{'time':t,**k} for t,k in looks]})
        if events: T.append({'id':'events','type':'event','items':[{'time':t,'type':'event','name':n} for t,n in events]})
        d={'id':id,'name':name,'scene':s.d['id'],'seconds':seconds,'skippable':True,'skipHint':ID('Skip hint'),'bars':.11,'tracks':T,**more}
        json.dump(d,open(f'{g.out}/cinematics/{id}.json','w'),ensure_ascii=False,indent=1); g.j['cinematics'].append(id)
    def camera(s,far=700): s.add('Camera',Transform3D={'position':[0,2,5]},Camera3D={'follow':next(e['id'] for e in s.all if e['name']=='Eye'),'offset':[0,1.2,4.4],'lookOffset':[0,0,0],'fovY':52,'near':.12,'far':far},Tags=['main-camera'])
LOOKS={'clay':('n-clay',{'relief':.8,'gloss':.25,'doubleSided':True}),'page':('n-page',{'relief':.15,'gloss':.1,'doubleSided':True}),'rust':('t-rust',{'relief':.4,'gloss':.45,'metal':.6,'doubleSided':True}),'floor':('p-asphalt',{'relief':.6,'gloss':.45,'tint':'#c8c2b8'}),'concrete':('n-concrete',{'relief':.5,'gloss':.35}),'iron':('n-iron',{'relief':.3,'gloss':.45,'metal':.5}),'pipe':('n-pipe',{'relief':.3,'gloss':.5,'metal':.35}),'red':('n-red',{'relief':.3,'gloss':.5,'metal':.2}),'yellow':('n-yellow',{'relief':.3,'gloss':.5,'metal':.2}),
 'plate':('n-plate',{'relief':.6,'gloss':.5,'metal':.6}),'hut':('n-hut',{'relief':.5,'gloss':.4,'metal':.2}),'board':('n-board',{'gloss':.4}),'dark':('n-iron',{'tint':'#3a3c42','gloss':.4}),'cable':('n-iron',{'tint':'#26262a','gloss':.5}),'lamp':('white',{'glow':'white','glowStrength':1.7}),'plaster':('t-plaster',{'relief':.3}),'wood':('t-wood',{'relief':.4,'gloss':.2}),
 'white':('white',{'unlit':True}),'asphalt':('p-asphalt',{'relief':.8,'gloss':.3}),'light':('wave',{'blend':'light','doubleSided':True,'unlit':True}),'stone':('n-stone',{'relief':.7,'gloss':.4}),'paved':('n-paved',{'relief':.7,'gloss':.5}),'black':('n-dark',{'relief':.7,'gloss':.5}),'round':('n-round',{'relief':.6,'gloss':.5}),'rock':('t-rock',{'relief':.6,'gloss':.3}),'brick':('t-brick',{'relief':.5,'gloss':.3}),'limestone':('t-limestone',{'relief':.5,'gloss':.3}),'salt':('p-salt',{'relief':.6,'gloss':.4}),
 'africanum':('n-africanum',{'relief':.85,'gloss':.3}),'pavimentum':('n-pavimentum',{'relief':.5,'gloss':.55}),'gorge':('n-gorge',{'relief':.4,'gloss':.25}),'frieze':('n-frieze',{'relief':.2,'gloss':.25}),'planks':('n-planks',{'relief':.7,'gloss':.25,'doubleSided':True}),'boards':('n-boards',{'relief':.6,'gloss':.2}),'stucco':('n-stucco',{'relief':.5,'gloss':.3}),'bronze':('n-bronze',{'relief':.5,'gloss':.6,'metal':.5}),'shipeye':('n-shipeye',{'gloss':.3,'doubleSided':True}),'rope':('t-wood',{'relief':.5,'tint':'#d8c49a'})}
