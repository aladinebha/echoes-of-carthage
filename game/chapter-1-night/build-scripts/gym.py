"""a floor and some of them, to try the fight. Not a part of the game"""
from base import *
def make(g,lab,OUT):
    V=g.variable
    V('kind','text','silt','Test: who comes: silt, glass, wisp or all'); V('many','number',1,'Test: how many of them'); V('won','number',0,'Test: how often they were beaten'); V('foe','text','','Test: what the first of them does')
    s=Stage('gym','Gym',{'clearColor':'#141a2a','fogColor':'#1c2438','fogNear':20,'fogFar':90,'haze':.5,'wet':{'height':0,'strength':.6,'puddles':.4,'streaks':.4,'ripples':.05}},{'preset':'modern','output':'window','glow':1.0,'glowThreshold':.75,'glowSize':.05,'grain':.03,'vignette':.3},.2)
    s.add('Sun',Light={'kind':'sun','direction':[.35,-.8,.45],'color':'#7f9ad8','ambient':'#3c4460','ground':'#1c2030'},Tags=['light'])
    s.hero(lab,None,(0,.06,0),0); s.silts(lab,4); s.glasses(lab,2); s.wisps(2); s.pools(); s.camera()
    s.mesh('Ground',(0,0,0),'plane','p-asphalt',scale=[60,1,60],textureScale=5,relief=.7,gloss=.4); s.wall('Floor',(0,-.5,0),(60,1,60))
    for i,(x,z,c) in enumerate(((-6,-6,'#ffb870'),(6,-5,'#ffb870'),(0,7,'#8fb4ff'))): s.lamp(f'Lamp {i+1}',(x,4,z),c,12,1.0)
    for i,(x,z) in enumerate(((-9,-9),(9,-9),(-9,9),(9,9),(0,-14))): s.mesh(f'Block {i+1}',(x,1.5,z),'box','p-concrete',scale=[2,3,2],textureScale=2); s.wall(f'Block wall {i+1}',(x,1.5,z),(2,3,2))
    s.over(); s.script('Stage','gym'); s.save(OUT)
