"""python3 -I site.py: the building site on the avenue in front of the theatre, and what stands in the street and can be struck"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
R=np.random.RandomState(4)
# --- the site itself, in the metres of the avenue: x 24 to 34.4, z 160.2 to 171
s=Room('site')
def panel(x0,z0,x1,z1,bars=11,h=2.0,miss=()):
    a,b=np.array([x0,z0]),np.array([x1,z1])
    for p in (a,b): s.tube('iron',[(p[0],0,p[1]),(p[0],h+.08,p[1])],.032,6)
    for y in (.16,h*.55,h): s.tube('iron',[(x0,y,z0),(x1,y,z1)],.02,5,caps=False)
    for i in range(1,bars):
        if i in miss: continue
        q=a+(b-a)*i/bars; s.tube('iron',[(q[0],.1,q[1]),(q[0],h+.05,q[1])],.0115,4,caps=False)
    for p in (a,b): s.box('concrete',p[0]-.3,p[0]+.3,0,.14,p[1]-.13,p[1]+.13,fine=1)
for i in range(4): panel(24,160.2+i*2.6,24,162.7+i*2.6)
for i in range(4):
    if i==1: continue
    panel(24.1+i*2.6,160.2,26.6+i*2.6,160.2,miss=(5,) if i==0 else ())
s.wall(23.8,24.2,0,3,160,171.4); s.wall(24,26.75,0,3,160,160.4); s.wall(29.25,34.8,0,3,160,160.4)
# the shaft: a rim of concrete, a hole, the way down
s.box('concrete',26.6,29.4,0,.32,164.0,164.3,fine=.5); s.box('concrete',26.6,29.4,0,.32,166.7,167.0,fine=.5); s.box('concrete',26.6,26.9,0,.32,164.3,166.7,fine=.5); s.box('concrete',29.1,29.4,0,.32,164.3,166.7,fine=.5)
for a,b,to in (((26.9,164.3),(29.1,164.3),(28,-2,165.5)),((29.1,164.3),(29.1,166.7),(28,-2,165.5)),((29.1,166.7),(26.9,166.7),(28,-2,165.5)),((26.9,166.7),(26.9,164.3),(28,-2,165.5))): s.quad('concrete',(a[0],-6,a[1]),(b[0],-6,b[1]),(b[0],.3,b[1]),(a[0],.3,a[1]),to=to,fine=.7,tint=(.55,.55,.6))
s.quad('dark',(26.9,-6,164.3),(29.1,-6,164.3),(29.1,-6,166.7),(26.9,-6,166.7),to=(28,1,165.5),tint=(.1,.1,.12))
for x in (27.75,28.25): s.tube('yellow',[(x,-5.5,164.45),(x,1.05,164.45),(x,1.05,163.9)],.025,6)
for i in range(16): s.tube('yellow',[(27.75,-5.2+i*.34,164.45),(28.25,-5.2+i*.34,164.45)],.016,5,caps=False)
# a tripod with a winch over it
top=(28,3.1,165.5)
for x,z in ((26.5,163.9),(29.5,163.9),(28,167.2)): s.tube('yellow',[(x,0,z),top],.045,7)
s.wheel('iron',(28,3.0,165.5),.16,.1,'x'); s.tube('iron',[(28,2.9,165.5),(28,.2,165.6)],.012,4,caps=False)
# the hut of the site
s.box('hut',29.9,34.3,.18,2.7,168.2,170.7,fine=.6); s.box('iron',29.85,34.35,2.7,2.78,168.15,170.75,fine=1); s.box('iron',29.9,34.3,.05,.2,168.2,170.7,fine=1)
s.box('iron',30.4,31.3,.2,2.25,168.13,168.2,sides='xXYz',fine=1); s.box('lamp',32.2,33.5,1.25,2.1,168.15,168.2,sides='z',fine=2,uv=(1,1)); s.box('iron',32.14,33.56,1.19,1.25,168.1,168.2,fine=2); s.box('iron',32.14,33.56,2.1,2.16,168.1,168.2,fine=2); s.box('iron',32.82,32.88,1.2,2.15,168.1,168.2,fine=2)
s.wall(29.7,34.6,0,3,168,171)
# the pump: a motor on a frame, its housing, and a hose into the shaft
s.box('red',30.6,32.6,.12,.3,163.2,164.3,fine=1); s.tube('red',[(30.8,.72,163.75),(31.9,.72,163.75)],.36,16); s.tube('iron',[(31.9,.72,163.75),(32.5,.72,163.75)],.27,14); s.flange('iron',(31.95,.72,163.75),.42,'x'); s.tube('iron',[(32.3,.95,163.75),(32.3,1.5,163.75),(31.0,1.5,164.9),(29.6,.5,165.4),(28.7,.25,165.6),(28.6,-3,165.7)],.085,8); s.box('iron',30.9,31.5,1.05,1.3,163.5,164.0,fine=1)
for x in (30.7,32.5): s.wheel('dark',(x,.18,163.15),.18,.1,'z',12); s.wheel('dark',(x,.18,164.35),.18,.1,'z',12)
s.wall(30.4,32.8,0,1.4,163,164.5)
# pipes that nobody has laid yet
for i,(z,y) in enumerate(((161.2,.2),(161.62,.2),(162.04,.2),(161.41,.56),(161.83,.56))): s.tube('pipe',[(29.6+.1*i,y,z),(33.9+.06*i,y,z)],.2,14)
s.wall(29.5,34.2,0,.9,160.9,162.3)
# what lies around: bags, a drum of cable, boards
for i in range(9): x,z=25.1+.72*(i%3)+R.rand()*.1,169.2+.45*(i//3 if i<6 else .5+R.rand()*.3); s.turnbox('plaster',(x,.11+.2*(i//6),z),(.62,.2,.4),R.uniform(-12,12),fine=.3,rough=.03,seed=i,tint=(.72,.68,.6))
s.wheel('wood',(25.2,.62,167.6),.6,.06,'x',18); s.wheel('wood',(25.9,.62,167.6),.6,.06,'x',18); s.wheel('cable',(25.55,.62,167.6),.36,.62,'x',16)
s.wall(24.9,26.2,0,1.3,166.9,168.3); s.wall(24.6,27.2,0,.7,169,170.6)
# the board of the company
s.box('iron',24.05,24.1,.2,2.3,164.2,164.26,fine=1)
s.write()
# --- a barrier on wheels: a red and white board, 1.9 metres wide, on a small carriage. The middle of its foot is the origin
b=Room('barrier',.08,1.0,.6)
for y in (.62,.98): b.quad('board',(-.95,y,-.03),(.95,y,-.03),(.95,y+.26,-.03),(-.95,y+.26,-.03),to=(0,y,-5),fine=1,uv=(3.2,1)); b.quad('board',(-.95,y,.03),(.95,y,.03),(.95,y+.26,.03),(-.95,y+.26,.03),to=(0,y,5),fine=1,uv=(3.2,1)); b.box('iron',-.95,.95,y,y+.26,-.03,.03,sides='xXyY',fine=1)
for x in (-.72,.72):
    b.tube('iron',[(x,.2,0),(x,1.3,0)],.028,6); b.tube('iron',[(x,.2,-.34),(x,.2,.34)],.028,6)
    for z in (-.32,.32): b.wheel('dark',(x,.1,z),.1,.06,'x',10); b.tube('iron',[(x,.2,z),(x,.75,0)],.016,5,caps=False)
b.tube('iron',[(-.72,.2,0),(.72,.2,0)],.024,6); b.box('concrete',-.45,.45,.2,.42,-.14,.14,fine=.4)
for x in (-.8,.8): b.wheel('lamp',(x,1.36,0),.085,.07,'z',12)
b.write()
# --- the mast with the floodlights: its foot is the origin, its lamps look to -z
m=Room('flood',.1,1.0,.6); m.box('yellow',-.55,.55,0,.16,-.55,.55,fine=.5); m.box('yellow',-.3,.3,.16,.75,-.25,.25,fine=.4)
for x,z in ((-.5,-.5),(.5,-.5),(-.5,.5),(.5,.5)): m.tube('iron',[(x,.05,z),(x*.1,1.1,z*.1)],.025,5)
m.tube('iron',[(0,.7,0),(0,3.4,0)],.07,10); m.tube('iron',[(0,3.3,0),(0,6.3,0)],.05,8); m.tube('iron',[(-.8,6.1,0),(.8,6.1,0)],.035,6); m.flange('iron',(0,3.4,0),.1,'y',.08)
for x in (-.62,.62):
    for y in (5.85,6.35): m.turnbox('iron',(x,y,-.1),(.5,.4,.2),0,14,fine=1); m.turnbox('lamp',(x,y-.024,-.21),(.42,.32,.012),0,14,sides='z',fine=1,uv=(1,1))
m.write()
# --- a cabinet full of current: its door hangs open, a cable runs out of it over the ground. It looks to -z
c=Room('cabinet',.06,.8,.6); c.box('iron',-.45,.45,.12,1.5,-.2,.2,fine=.3); c.box('concrete',-.5,.5,0,.12,-.26,.26,fine=.5); c.box('dark',-.38,.38,.2,1.42,-.22,-.2,sides='z',fine=1,tint=(.35,.35,.4)); c.turnbox('iron',(-.72,.82,-.42),(.78,1.28,.025),58,fine=.4)
for i in range(5): c.box('yellow' if i%2 else 'red',-.3+.13*i,-.21+.13*i,.95,1.15,-.27,-.22,sides='xXyYz',fine=1)
c.box('lamp',-.08,.08,1.24,1.32,-.24,-.22,sides='z',fine=1,uv=(1,1)); c.tube('cable',[(.2,.6,-.22),(.25,.3,-.4),(.3,.04,-.7),(.7,.03,-1.3),(.35,.03,-2.0),(-.3,.03,-2.5)],.028,6); c.tube('cable',[(-.1,.6,-.22),(-.15,.25,-.45),(-.5,.03,-.9),(-.3,.03,-1.7),(.1,.03,-2.3)],.022,6); c.write()
# --- the plate over the shaft, a separate thing: it is pushed aside
p=Room('lid',.1,1.0,.6); p.box('plate',-1.2,1.2,0,.03,-1.3,1.3,fine=.6); p.tube('iron',[(-.3,.03,-1.1),(-.3,.12,-1.1),(.3,.12,-1.1),(.3,.03,-1.1)],.014,5); p.write()
# --- the gate: a panel that turns on its left post
e=Room('gate',.12,1.0,.6); keep=s; s=e; panel(.03,0,2.5,0,bars=11); s=keep; e.write()
# --- what lies in the mud: a shoe, a pair of glasses, a tram ticket
q=Room('shoe',.03,.3,.5); q.surf('wood',lambda u,v:[.045*np.sin(np.pi*np.clip(v,0,1))**.45*np.cos(u*np.pi)*(1-.25*np.sin(v*np.pi*1.2)),.012+.075*np.sin(u*np.pi)*(1-.55*np.clip((v-.3)*1.6,0,1)),-.14+.28*v],14,16,away=(0,0,0),tint=(.35,.22,.16)); q.box('dark',-.045,.045,0,.014,-.14,.135,fine=.05); q.write()
g=Room('glasses',.02,.2,.4)
for x in (-.034,.034): g.tube('iron',[(x+.027*math.cos(a),.026+.024*math.sin(a),0) for a in np.linspace(0,2*math.pi,15)],.0022,5,caps=False)
g.tube('iron',[(-.008,.03,0),(.008,.03,0)],.002,4); g.tube('iron',[(-.061,.034,0),(-.064,.032,.11),(-.062,.014,.135)],.002,4); g.tube('iron',[(.061,.034,0),(.066,.03,.10),(.075,.012,.12)],.002,4); g.write()
# --- the crack: it runs over the road, black inside; its edges are broken stone, and light stands in it
k=Room('crack',.1,.8,.3); pts=[(9.2,141.5),(11.0,143.6),(12.1,143.2),(14.3,146.6),(15.4,146.2),(17.2,149.6),(18.9,149.9),(20.2,152.8),(21.9,153.4),(23.1,156.6),(24.6,157.4),(26.2,160.6),(27.3,163.2),(27.8,164.6)]; P=[]
for (x0,z0),(x1,z1) in zip(pts,pts[1:]):
    for t in np.linspace(0,1,7)[:-1]: P.append((x0+(x1-x0)*t+R.uniform(-.09,.09),z0+(z1-z0)*t+R.uniform(-.09,.09)))
P=np.array(P); L=len(P); wide=.05+.23*np.sin(np.linspace(0,1,L)*math.pi)**.6*R.uniform(.55,1.25,L); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.stack([-T[:,1],T[:,0]],1); a,b=P+N*wide[:,None],P-N*wide[:,None]*R.uniform(.7,1.2,(L,1))
def strip(mat,A,B,ya,yb,to,uv,tint=(1,1,1)):
    n=len(A); V=np.array([(x,y,z) for (x,z),y in zip(A,np.broadcast_to(ya,n))]+[(x,y,z) for (x,z),y in zip(B,np.broadcast_to(yb,n))],float); I=np.array([t for i in range(n-1) for t in ((i,i+1,n+i+1),(i,n+i+1,n+i))]); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); Nn=np.zeros_like(V); [np.add.at(Nn,I[:,q],f) for q in range(3)]; Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
    if (Nn*np.array(to,float)).sum(1).mean()<0: Nn=-Nn; I=I[:,::-1]
    U=np.array([(i*.16,0) for i in range(n)]+[(i*.16,uv) for i in range(n)],float); k.parts.append((mat,V,Nn,U,np.ones((2*n,3))*np.array(tint,float),I,False))
strip('white',a,b,.012,.012,(0,1,0),1,(.012,.02,.03))
for A,q in ((a,1),(b,-1)): out=A+N*q*R.uniform(.10,.34,(L,1)); strip('asphalt',A,out,R.uniform(.015,.075,L),.004,(0,1,0),.12,(.8,.8,.82))
k.write()
# the light that stands in the crack: a thin wall of light over its middle
w=Room('crackle',1,1,0); k=w; strip('light',P,P,.0,1.5,(1,0,0),1); m,V,Nn,U,C,I,o=w.parts[0]; U=np.stack([U[:,0]*.35,1-U[:,1]],1); shape.glb('crackle-light',V,Nn,U,C,I); json.dump({'made':['light'],'solid':[]},open(G8+'crackle.json','w'))
