"""figures that stand still in the middle of their movements, to look at. Not a part of the game. POSES='herald two .46 1.0;herald wait 1.2' python3 build.py … poses"""
from base import *
def make(g,lab,OUT):
    V=g.variable; V('poses','text',os.environ.get('POSES','herald idle 0'),'Test: which figures, movements and moments')
    s=Stage('poses','Poses',{'clearColor':'#141a2a','fogColor':'#1c2438','fogNear':30,'fogFar':90},{'preset':'modern','output':'window','glow':1.0,'glowThreshold':.75,'glowSize':.05},.2)
    s.add('Sun',Light={'kind':'sun','direction':[.35,-.8,-.45],'color':'#c0ccf0','ambient':'#5c6480','ground':'#2c3040'},Tags=['light']); s.mesh('Ground',(0,0,0),'plane','p-asphalt',scale=[60,1,60],textureScale=5,relief=.7,gloss=.4)
    n=0; gap=float(os.environ.get('GAP','3.4'))
    for q in os.environ.get('POSES','herald idle 0').split(';'):
        fig,clip,*ts=q.split()
        for t in ts:
            n+=1; p=(((n-1)%8-3.5)*gap,0,-((n-1)//8)*5.5)
            if fig=='herald': s.herald(lab,f'Pose {n}',p,math.radians(180),[clip])
            elif fig=='youssef': s.take(lab,'youssef',f'Pose {n}',p=p,turn=math.radians(180),clips=[clip]); hand=s.below(s.last if hasattr(s,'last') else next(e['id'] for e in s.all if e['name']==f'Pose {n}'),'RightHand'); s.add(f'Bar {n}',hand,Transform3D={'position':[-0.0189,0.0905,-0.0142],'rotation':[-0.19257,-0.15538,-0.05691,0.96723]},MeshRenderer={'mesh':'bar','texture':'bar-image-0','doubleSided':True})
            else: s.take(lab,fig,f'Pose {n}',p=p,turn=math.radians(180),clips=[clip])
    s.at('Eye',(0,1.6,0)); s.camera(); s.script('Stage','poses'); s.save(OUT)
