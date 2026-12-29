"""A and B: the walk along the real avenue at night, the metro stop Ibn Rachiq, and the steps of the theatre"""
from base import *
from town import *
from life import *
TRAM_X=-93.65 # where the metro comes to a stop (game/avenue.ts, TRAM)
BARRIER=(1.8,1.35,.3,0,.7,0)
TERRACES=((-23,-212,-90,'a',0),(-23,-201,-90,'b',0),(23,-186,90,'a',3),(23,-174,90,'b',3),(-23,-128,-90,'b',2),(-23,-118,-90,'a',2),(23,-96,90,'a',1),(-23,-40,-90,'a',4),(-23,-29,-90,'a',4),(23,4,90,'b',5),(23,14,90,'a',5),(-23,36,-90,'a',3),(-23,47,-90,'a',3),(-23,58,-90,'b',3),(23,52,90,'a',1),(23,63,90,'a',1),(23,74,90,'b',1),(-22,118,-90,'a',0),(-22,129,-90,'b',0))
def make(g,lab,OUT):
    s=Stage('avenue','The avenue, at night',{'clearColor':'#0c1020','fogColor':'#1a1c30','fogNear':40,'fogFar':640,'haze':.6,'wet':{'height':0,'strength':.85,'puddles':.55,'streaks':.4,'ripples':.1}},{**NIGHT,'glow':1.2},1.2)
    s.add('Moon',Light={'kind':'sun','direction':[.36,-.46,.81],'color':'#5f74ac','ambient':'#32344e','ground':'#33261e'},Tags=['light'])
    t=Town(s,g); t.avenue(-250,215); t.paris(); t.clock(); L=Life(s,g,t)
    for i,(x,z,turn,k,c) in enumerate(TERRACES): t.terrace(f'Terrace {i+1}',x,z,turn,k,c)
    for i,(x,z) in enumerate(((-8.1,-160),(8.1,-62),(-8.1,30),(8.1,118))): t.room(f'Column {i+1}','column',x,z,0,150); s.fence(f'Column wall {i+1}',(x,1.5,z),(1.4,3,1.4))
    P=json.load(open('/home/user/meshy-work/g4/places.json'))
    for i,(x,z) in enumerate(P['trees']+P['side']):
        if -250<=z<=215 and not (88<z<97 and abs(x)>12): s.fence(f'Trunk {i+1}',(x,1.5,z),(.7,3,.7))
    L.crowd(42); L.waiting(); L.guests(TERRACES,24)
    L.cars([('taxi3',-11.4,-200,180,1),('car3',-13.8,-140,180,1),('car3',-11.4,-70,180,1),('taxi3',-13.8,20,180,1),('car3',11.4,140,0,1),('taxi3',13.8,60,0,1),('car3',11.4,-10,0,1),('taxi3',11.4,-120,0,1)]+[('car3' if i%3 else 'taxi3',sx*15.3,z,180 if sx<0 else 0,0) for i,(sx,z) in enumerate(((-1,-168),(-1,-161),(1,-140),(1,-133.5),(-1,-90),(1,-44),(1,-37),(-1,0),(-1,7),(1,30),(-1,144.8),(-1,157.6),(-1,170.4),(1,186),(1,192.4),(1,122)))])
    # --- the stop: a metro that passes, and the one that does not get any further; the iron that moves the points; what stands there afterwards
    t.tram('Metro',-460,93.9,0); t.tram('Tram',TRAM_X,90.6,0,opens=True); s.wall('Tram wall',(TRAM_X,1.55,90.6),(41.9,3.1,2.42)); s.lamp('Tram light',(TRAM_X-14.55,1.9,92.3),'#ffdca0',5,0)
    s.mesh('Points iron',(-113.2,.42,96.05),'bar','bar-image-0',scale=1.0,glow='rim-hero',glowStrength=.35,edge=.6,doubleSided=True); s.place(s.n)['rotation']=[.68,.06,.05,.73]
    mouths(s,((-124,92.2,20),(-134.5,95.6,-40),(-138,88.6,80)),1)
    curtains(s,'Metro water',((-99.6,92.1,17,90),(-146.4,92.1,17,90)))
    # --- the site in front of the theatre, from which the water is pumped out of the cellars; three places at which it has broken the ground
    s.built('Site',room='site',look={'lamp':{'tint':'#ffd9a0','glowStrength':1.5}}); mouths(s,((13.4,143.8,10),(18.4,150.9,130),(24.2,144.6,-70)),4)
    s.lamp('Light of the site',(22.4,6,158.8),'#dfeaff',20,1.2); s.lamp('Light of the hut',(32.8,1.8,166.6),'#ffc070',6,1.0)
    for i,z in enumerate((143,152.5,162)): s.lamp(f'Light on the theatre {i+1}',(30.4,.7,z),'#ffb060',13,.75)
    for i,(x,z,a) in enumerate(((14.6,160.6,18),(28.6,148.8,-38),(13.2,155.6,82))): r=s.add(f'Barrier {i+1}',Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(a))},Body3D={'shape':'box','size':BARRIER[:3],'offset':BARRIER[3:],'mass':22,'friction':.45,'bounce':.2}); s.built(f'Barrier {i+1}','barrier',look={'lamp':{'tint':'#ff8a20','glowStrength':.35}},parent=r)
    s.tables(((14.2,137.2),(17.8,136.6),(12.4,168.6),(15.6,169.2)),1); s.chairs([(x+math.sin(a)*.66,z+math.cos(a)*.66,math.degrees(a)+j) for x,z,q in ((14.2,137.2,(.4,2.4,4.3)),(17.8,136.6,(1.2,3.4)),(12.4,168.6,(.2,2.1,4.4)),(15.6,169.2,(1.7,3.9))) for a,j in zip(q,(8,-11,5))]); s.cones(((18.6,157.4),(17.2,154.2),(24.6,152.6),(26.4,157.0)))
    r=s.add('Floodlight 1',Transform3D={'position':[22.4,0,158.2],'rotation':yaw(math.radians(24))}); T=lambda keys,**k: {'duration':keys[-1][0],'loop':False,'interpolation':'smooth','tracks':[{'property':'rotation.x','keys':keys}],**k}
    m=s.add('Mast arm',r,Transform3D={'position':[0,0,0]},AnimationPlayer={'clip':'stands','clips':{'stands':T([[0,0],[1,0]]),'shakes':T([[0,0],[.12,-.09],[.3,.05],[.5,-.03],[.7,0]]),'falls':{'duration':1.6,'loop':False,'tracks':[{'property':'rotation.x','keys':[[0,0],[.25,-.05],[.5,-.22],[.75,-.62],[.92,-1.08],[1.05,-1.5],[1.15,-1.44],[1.28,-1.5],[1.6,-1.5]]}]}}}); s.built('Floodlight','flood',look={'lamp':{'tint':'#f2f6ff','glowStrength':2.4}},parent=m)
    s.mesh('Mast line',(22.4-math.sin(math.radians(24))*3.5,.05,158.2-math.cos(math.radians(24))*3.5),'fx-flat','soft',turn=math.radians(24),scale=[2.6,1,7.4],blend='light',tint='#ff6a4000',unlit=True,doubleSided=True,visible=False)
    r=s.add('Cabinet 1',Transform3D={'position':[31.0,0,159.4]}); s.built('Cabinet','cabinet',look={'lamp':{'tint':'#ff3a28','glowStrength':2}},parent=r); s.fence('Cabinet wall',(31,.8,159.4),(1.0,1.6,.5))
    s.mesh('Live puddle',(30.7,.045,155.9),'fx-flat','soft',scale=[7.4,1,7.4],blend='light',tint='#4fb8ff30',unlit=True,doubleSided=True); s.lamp('Light of the cabinet',(30.7,.7,155.9),'#7fd0ff',7,.6)
    s.add('Gate',Transform3D={'position':[26.72,0,160.2]}); s.built('Gate','gate',parent=s.n); s.fence('Gate wall',(28,1.5,160.2),(2.5,3,.4)); r=s.add('Lid',Transform3D={'position':[28,.32,165.5]}); s.built('Lid','lid',parent=r)
    s.mesh('Lost bead',(16.4,.03,147.6),'bead-blueglass','white',scale=2.2,tint='#3c78d0',gloss=.9,edge=.6,visible=False,glow='rim-hero',glowStrength=.5); s.mesh('Lost key',(21.6,.03,148.4),'old-key-rust','t-rust',scale=1.7,relief=.6,metal=.5,edge=.5,visible=False,glow='rim-hero',glowStrength=.5)
    curtains(s,'Water wall',((22,133.6,27,0),(22,172.0,27,0),(8.8,152.8,39,90)))
    s.hero(lab,None,(-.9,.06,-240),0); s.take(t.av,'Rania','Rania',p=(.95,0,-240.4),turn=0,clips=['idle','walk','run','look','talk','phone','bend'],free=True)
    for e in s.all:
        if e['name']=='Rania': a=e['components']['AnimationPlayer']; a['blend']=.25; [c.update(loop=k not in('bend',)) for k,c in a['clips'].items()]
    s.silts(lab,5); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera(far=1300); s.over(); s.page(); s.frame()
    s.wall('Floor',(0,-.5,0),(460,1,900)); s.script('Stage','avenue')
    s.save(OUT); print('avenue things',len(s.all),'people',L.many)
