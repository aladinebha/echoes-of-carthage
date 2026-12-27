"""python3 -I things.py: a panel of a building-site fence with one bar missing, and an old house key, each as one model"""
import sys,math;sys.path.insert(0,'/root/r32scripts/echo7')
import numpy as np,shape
from shape import Room,glb
def out(r,name):
    k=0;P,N,T,C,I=[],[],[],[],[]
    for _,p,n,t,c,i,_o in r.parts:
        P.append(p);N.append(n);T.append(t);C.append(c);I.append(i+k);k+=len(p)
    glb(name,*map(np.concatenate,(P,N,T,C,I)))
f=Room('fence');W=2.4
for x in(-W/2+.03,W/2-.03): f.lathe('metal',[(.024,0),(.024,1.62),(.0,1.63)],(x,0,0),sides=10,tint=(.8,.8,.85))
for y in(.16,1.02,1.52): f.box('metal',-W/2,W/2,y-.018,y+.018,-.018,.018,fine=3,tint=(.75,.75,.8))
xs=np.linspace(-W/2+.03,W/2-.03,15)[1:-1]
for i,x in enumerate(xs):
    if i!=6: f.lathe('metal',[(.0125,.16),(.0125,1.52)],(x,0,0),sides=7,tint=(.7,.62,.56) if i%3 else (.62,.5,.42))
for x in(-W/2+.03,W/2-.03): f.box('metal',x-.11,x+.11,0,.13,-.3,.3,fine=3,tint=(1.2,1.2,1.2))
out(f,'fence')
k=Room('key');t=(1,.86,.6)
# the ring, the shank and the bit; it stands upright in the mud, with the ring on top
n=14;R,r=.032,.008
k.surf('metal',lambda u,v:[-.075+(R+r*np.cos(v*2*np.pi))*np.cos(u*2*np.pi),.01+r*np.sin(v*2*np.pi),(R+r*np.cos(v*2*np.pi))*np.sin(u*2*np.pi)],18,8,away=(-.075,.01,0),tint=t)
P=k.parts[-1];ang=np.arctan2(P[1][:,2],P[1][:,0]+.075);c=np.stack([-.075+R*np.cos(ang),np.full_like(ang,.01),R*np.sin(ang)],1);N=P[1]-c;N/=np.linalg.norm(N,axis=1,keepdims=True);I=P[5];q=np.cross(P[1][I[:,1]]-P[1][I[:,0]],P[1][I[:,2]]-P[1][I[:,0]]);w=(q*N[I].mean(1)).sum(1)<0;I[w]=I[w][:,::-1];k.parts[-1]=(P[0],P[1],N,P[3],P[4],I,P[6])
k.box('metal',-.045,.085,.003,.017,-.007,.007,fine=1,tint=t)
for a,b,l in((.05,.06,.036),(.066,.085,.042)): k.box('metal',a,b,.005,.015,.006,l,fine=1,tint=t)
for i,(m,p,N,T,C,I,o) in enumerate(k.parts):
    turn=lambda v:np.stack([v[:,2],-v[:,0],v[:,1]],1)
    q=turn(p);q[:,1]+=.062;k.parts[i]=(m,q,turn(N),T,C,I[:,::-1] if np.linalg.det([[0,0,1],[-1,0,0],[0,1,0]])<0 else I,o)
out(k,'key')
