"""C: the road beneath. The shaft, the tunnel, the jets, the broken well, the hall of the pumps with its three valves, and the room with the still water (under.py has modelled it)"""
from base import *
def letters(path):
    """the plate of an engineer: three letters and a year, cut into iron. No font: every letter is a few lines"""
    from PIL import Image,ImageDraw,ImageFilter
    G={'H':[(0,0,0,1),(.7,0,.7,1),(0,.5,.7,.5)],'B':[(0,0,0,1),(0,0,.5,0),(.5,0,.68,.14),(.68,.14,.68,.36),(.68,.36,.5,.5),(0,.5,.5,.5),(.5,.5,.72,.64),(.72,.64,.72,.86),(.72,.86,.5,1),(.5,1,0,1)],'S':[(.7,.1,.5,0),(.5,0,.2,0),(.2,0,0,.14),(0,.14,0,.34),(0,.34,.2,.48),(.2,.48,.5,.52),(.5,.52,.7,.66),(.7,.66,.7,.86),(.7,.86,.5,1),(.5,1,.2,1),(.2,1,0,.9)],'.':[(0,.96,.06,.96)],
       '2':[(0,.14,.2,0),(.2,0,.5,0),(.5,0,.66,.14),(.66,.14,.66,.36),(.66,.36,0,1),(0,1,.68,1)],'0':[(.2,0,.5,0),(.5,0,.66,.16),(.66,.16,.66,.84),(.66,.84,.5,1),(.5,1,.2,1),(.2,1,.04,.84),(.04,.84,.04,.16),(.04,.16,.2,0)],'6':[(.6,.06,.4,0),(.4,0,.2,.04),(.2,.04,.04,.3),(.04,.3,.04,.84),(.04,.84,.2,1),(.2,1,.5,1),(.5,1,.66,.84),(.66,.84,.66,.6),(.66,.6,.5,.46),(.5,.46,.2,.46),(.2,.46,.04,.6)],
       '1':[(.1,.18,.36,0),(.36,0,.36,1)],'9':[(.66,.4,.5,.52),(.5,.52,.2,.52),(.2,.52,.04,.4),(.04,.4,.04,.14),(.04,.14,.2,0),(.2,0,.5,0),(.5,0,.66,.14),(.66,.14,.66,.7),(.66,.7,.5,1),(.5,1,.2,1)],'8':[(.2,0,.5,0),(.5,0,.64,.12),(.64,.12,.64,.36),(.64,.36,.5,.48),(.5,.48,.2,.48),(.2,.48,.06,.36),(.06,.36,.06,.12),(.06,.12,.2,0),(.5,.48,.7,.62),(.7,.62,.7,.86),(.7,.86,.5,1),(.5,1,.2,1),(.2,1,0,.86),(0,.86,0,.62),(0,.62,.2,.48)]}
    im=Image.open(G8+'/n-iron.png').convert('RGB').resize((512,512)).crop((0,0,512,341)); m=Image.new('L',(1536,1023),0); d=ImageDraw.Draw(m)
    def word(w,x,y,h,s):
        for c in w:
            for a,b,e,f in G.get(c,[]): d.line((x+a*h,y+b*h,x+e*h,y+f*h),fill=255,width=s); [d.ellipse((x+p*h-s/2,y+q*h-s/2,x+p*h+s/2,y+q*h+s/2),fill=255) for p,q in((a,b),(e,f))]
            x+=h*(.34 if c=='.' else .98)
    word('H.B.S.',250,190,330,40); word('2016',470,640,190,24); d.rectangle((60,60,1475,962),outline=200,width=10)
    m=m.resize((512,341),Image.LANCZOS); lit=m.filter(ImageFilter.GaussianBlur(1)); im=Image.composite(Image.new('RGB',im.size,(196,178,140)),im,m); im.save(path)
def dial(path):
    """the face of a gauge, from green to red"""
    from PIL import Image,ImageDraw
    n=512; im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im); d.ellipse((8,8,n-8,n-8),fill=(58,60,64,255)); d.ellipse((34,34,n-34,n-34),fill=(222,214,190,255))
    for a0,a1,c in((-210,-70,(58,140,92)),(-70,-28,(214,160,44)),(-28,30,(190,44,32))): d.arc((70,70,n-70,n-70),a0,a1,fill=c+(255,),width=34)
    for i in range(11): a=math.radians(-210+24*i); r0,r1=(150,196); d.line((n/2+r0*math.cos(a),n/2+r0*math.sin(a),n/2+r1*math.cos(a),n/2+r1*math.sin(a)),fill=(30,28,26,255),width=8)
    im.resize((128,128),Image.LANCZOS).save(path)
def make(g,lab,OUT):
    P=json.load(open(G8+'/under-places.json')); X0,X1,Z0,Z1,CX=P['still']; SX,SE,D0,D1=P['stairs']; av=Scene.read(BASE+'/scenes/avenue.json'); kit=Scene.read(BASE+'/scenes/kitchen.json')
    s=Stage('beneath','The road beneath',{'clearColor':'#05070c','fogColor':'#0b1018','fogNear':10,'fogFar':70,'haze':.5,'wet':{'height':0,'strength':.8,'puddles':.55,'streaks':.4,'ripples':.12}},{**NIGHT,'glow':1.1,'vignette':.4},1.0)
    s.add('Dark',Light={'kind':'sun','direction':[.2,-.95,.24],'color':'#2a3242','ambient':'#262d3b','ground':'#1a1a20'},Tags=['light'])
    for n in('way','well','pumps','still'): s.built(n.capitalize(),n)
    dial(G8+'/dial.png'); g.picture('dial',G8+'/dial.png'); letters(G8+'/plate-hbs.png'); g.picture('plate-hbs',G8+'/plate-hbs.png')
    s.built('Plate of the engineer','nameplate',at=(-4.95,1.72,-13.7),turn=math.radians(90)); s.mesh('Letters',(-4.92,1.72,-13.7),'fx-card','plate-hbs',turn=math.radians(90),scale=[.7,.46,1],relief=.4,gloss=.5,metal=.6,glow='rim-hero',glowStrength=.12)
    s.lamp('Hanging lamp',(-3,5.7,-65.5),'#ffd9a0',10,1.0)
    # --- lamps
    C={'red':('#ff4630',8.5,1.15),'cold':('#c4e4ff',9.5,.8)}
    for i,(k,x,y,z) in enumerate(P['lamps']):
        c,r,n=C[k]; s.lamp(f'Lamp {i+1}',(x,y,z),c,r,n); side=1 if (x>0 if abs(x)<20 else False) else -1
        s.mesh(f'Bulb {i+1}',(x+side*.41,y,z),'fx-drop','white',scale=[.13,.2,.13],unlit=True,tint={'red':'#ff6a50','cold':'#e8f6ff'}[k],glow='white',glowStrength=1.6)
    s.lamp('Light of the box',(-1.5,1.5,-7.7),'#ffc98a',5,1.1); s.lamp('Light of the shaft',(0,6,0),'#8fb0ff',9,1.0); s.lamp('Light in the niche',(-4.2,2.1,-13.6),'#ffd9a0',4.5,.9)
    # --- water: in the gutter it runs the wrong way; on the floor of the well; on the stairs
    for i in range(2): s.mesh(f'Gutter {i+1}',(1.55,-.1-i*.02,-20.2),'plane','wave' if i==0 else 'water',scale=[.78,1,38],textureScale=6,**({'blend':'light','tint':'#5fb8e040','unlit':True} if i==0 else {'gloss':.9,'tint':'#3a5868'}))
    s.mesh('Water in the well',(0,-2.45,-46),'plane','water',scale=[11.2,1,14],textureScale=3,gloss=.95,blend='glass',tint='#2c5468b0',edge=.3); s.mesh('Light in the well',(0,-2.42,-46),'plane','wave',scale=[11.2,1,14],textureScale=4,blend='light',tint='#3f9cc830',unlit=True)
    s.mesh('Water on the stairs',((SX+SE)/2+.6,2.34,(D0+D1)/2),'plane','water',scale=[SE-SX+1.4,1,D1-D0],textureScale=2.4,gloss=.95,blend='glass',tint='#2c5468d0',edge=.3); s.mesh('Light on the stairs',((SX+SE)/2+.6,2.37,(D0+D1)/2),'plane','wave',scale=[SE-SX+1.4,1,D1-D0],textureScale=2.5,blend='light',tint='#3f9cc850',unlit=True); s.fence('Too deep',(SX+.35,3.6,(D0+D1)/2),(.3,3,D1-D0))
    # --- the jets
    for i,z in enumerate((-28,-32,-36)):
        s.add(f'Jet {i+1}',Transform3D={'position':[-1.5,1.05,z]},ParticleEmitter={'atlas':'bits','frame':3,'rate':90,'playing':False,'life':[.28,.5],'speed':[8,11],'spread':7,'direction':[1,.03,0],'pull':[0,1.2,0],'area':[.05,.05,.05],'size':[.22,1.15],'color':'#dfeefaa0','colorEnd':'#a8c4d800','spin':[-160,160]})
        s.mesh(f'Jet light {i+1}',(.35,1.05,z),'fx-flat','soft',scale=[4.2,1,1.3],blend='light',tint='#bfe0f000',unlit=True,doubleSided=True,visible=False)
    # --- the valves: wheel, needle, lamp and steam of each
    roll=lambda a,b,sec: {'duration':sec,'loop':False,'tracks':[{'property':'rotation.z','keys':[[sec*i/8,a+(b-a)*i/8] for i in range(9)]}]}
    for i,x in enumerate((-4.6,0,4.6)):
        r=s.add(f'Valve {i+1}',Transform3D={'position':[x,3.65,-74.98]},AnimationPlayer={'clip':'turns','clips':{'turns':{**roll(0,-math.pi*2,1.6),'loop':True}}}); s.built(f'Wheel {i+1}','turner',parent=r)
        s.mesh(f'Dial {i+1}',(x+.62,4.35,-75.45),'fx-card','dial',scale=[.4,.4,1],gloss=.5); r=s.add(f'Needle {i+1}',Transform3D={'position':[x+.62,4.35,-75.43]},AnimationPlayer={'clip':'shows','clips':{'shows':roll(2.1,-2.1,1)}}); s.built(f'Needle of {i+1}','needle',parent=r)
        s.lamp(f'Signal {i+1}',(x,5.3,-74.9),'#5fffc0',5.5,0); s.mesh(f'Signal bulb {i+1}',(x,5.25,-75.2),'fx-drop','white',scale=[.16,.22,.16],unlit=True,tint='#5fffc0',glow='white',glowStrength=1.4)
        s.add(f'Steam {i+1}',Transform3D={'position':[x,4.9,-75.1]},ParticleEmitter={'atlas':'bits','frame':3,'rate':34,'playing':False,'life':[.35,.8],'speed':[2.2,5],'spread':26,'direction':[0,.25,1],'pull':[0,1.5,0],'area':[.25,.1,.05],'size':[.18,1.1],'color':'#dfeefa90','colorEnd':'#a8c4d800','spin':[-160,160]})
    # --- the still water, and what stands in it: the same room when somebody still lit its lamps
    s.mesh('Still water',(CX+.2,.014,-70),'plane','water',scale=[9.6,1,9.6],textureScale=9.6,otherSide='window')
    s.lamp('Light on the water',(CX,2.4,-70),'#7fc8ff',9,1.0); s.lamp('Light of the way on',(X1+2,2.2,-70),'#ffd9a0',7,1.0)
    d=json.load(open(G8+'/still.json'))
    for m in ('limestone',): t,k=LOOKS[m]; s.mesh(f'Whole {m}',(0,0,0),f'still-{m}',t,otherSide='part',**{**k,'tint':'#ffe2b4'})
    for i,(x,z) in enumerate(((CX-4,-66.2),(CX+4,-66.2),(CX-4,-73.8),(CX+4,-73.8),(CX,-64),(CX,-76))): s.mesh(f'Lit lamp {i+1}',(x,2.5,z+(.5 if z<-70 else -.5)*(1 if abs(x-CX)>1 else -1)),'fx-drop','white',scale=[.2,.3,.2],otherSide='part',unlit=True,tint='#ffd890',glow='white',glowStrength=2.4)
    # --- who is here
    s.hero(lab,None,(0,.06,0),0); s.take(av,'Rania','Rania',p=(.5,0,.9),turn=0,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    ys=lab; r=s.take(ys,'youssef','Youssef in the water',p=(CX+2.6,0,-71.2),turn=2.2,clips=['calm','ready']); q=next(e for e in s.all if e['id']==r); q['components']['AnimationPlayer']['clips']['calm']['loop']=True; next(q for q in s.all if q['id']==s.below(r,'Body'))['components']['MeshRenderer']['otherSide']='part'
    r=s.take(av,'Rania','Rania in the water',p=(CX+1.2,0,-69),turn=2,clips=['idle','bend'],free=True); next(q for q in s.all if q['id']==s.below(r,'Body'))['components']['MeshRenderer']['otherSide']='part'
    r=s.take(kit,'Older Youssef','Older Youssef in the water',p=(CX+3.7,0,-72.5),turn=2.4,clips=['idle'],free=True); next(q for q in s.all if q['id']==s.below(r,'Body'))['components']['MeshRenderer'].update(otherSide='part',tint='#8c96a4')
    s.silts(lab,3); s.glasses(lab,1); s.wisps(2); s.pools(); s.camera(120); s.over()
    s.script('Stage','beneath'); echo(s,g,CX); s.save(OUT); print('beneath things',len(s.all))
def echo(s,g,CX):
    """CIN-CH01-02. She kneels at the water, and in it stands the same room, whole"""
    Y,R='Youssef','Rania'
    s.cine(g,'cin-ch01-02','THE FIRST ECHO',26,[
        (0,[(0,(CX+7.5,2.2,-66.6),(CX+.5,.8,-70.4),46),(6,(CX+6.4,1.9,-67.2),(CX+.4,.7,-70.2),42)]),
        (6,[(0,(CX+3.6,1.5,-70.2),(CX-.6,-.8,-70.4),44),(6.5,(CX+3.2,1.35,-70.3),(CX-1.2,-1.2,-70.4),38)]),
        (12.5,[(0,(CX-.4,1.5,-72.6),(CX+2.0,1.25,-70.2),36),(5.5,(CX-.2,1.45,-72.4),(CX+2.1,1.3,-70.2),32)]),
        (18,[(0,(CX+4.4,1.7,-69.4),(CX-1.0,-1.3,-71),40),(4,(CX+4.2,1.6,-69.5),(CX-1.2,-1.4,-71),34)]),
        (22,[(0,(CX+.4,1.6,-73.4),(CX+2.8,1.2,-70.6),42),(4,(CX+.2,1.65,-73.8),(CX+2.9,1.2,-70.6),46)]),
    ],moves={Y:[(0,(CX+2.6,0,-71.2),1.15),(22.2,(CX+2.6,0,-71.2),1.15),(22.8,(CX+2.6,0,-71.2),-1.9),(26,(CX+2.6,0,-71.2),-1.9)],R:[(0,(CX+1.9,0,-69.2),1.6),(26,(CX+1.9,0,-69.2),1.6)]},
    clips={Y:[(0,'calm',1),(22.2,'ready',1,.2)],R:[(0,'bend',1),(12.4,'look',1)]},
    lines=[(3.2,2.4,'rania',"It's the same room. Before it was ruined."),(8.4,3.0,'youssef','How many people do you see in there?'),(13.4,1.8,'rania','Two. Why?'),(18.6,2.4,'youssef','I see three.')],
    sounds=[(.4,'drop'),(6.2,'spring',{'volume':.5}),(18.4,'deep',{'volume':.6}),(22.3,'swing')],
    looks=[(0,{'fade':.0}),(6,{'glow':1.1}),(9,{'glow':1.35}),(22,{'glow':1.1})])
