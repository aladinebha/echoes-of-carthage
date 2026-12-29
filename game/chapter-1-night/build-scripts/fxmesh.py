"""python3 -I fxmesh.py: small meshes for what is seen when something lands: a card, a flat square, a wall without an inside, a ring, a drop, a crescent"""
import json,struct,math
import numpy as np
O='/home/user/meshy-work/g8'
import sys; sys.path.insert(0,'/root/r32scripts/echo7'); import shape; shape.O=O+'/'
def glb(name,P,N,T,I): P=np.asarray(P,float); shape.glb('fx-'+name,P,np.asarray(N,float),np.asarray(T,float),np.ones((len(P),3)),np.asarray(I)); return name
def surf(name,f,nu,nv,n=None):
    """a surface over u and v; its normal is worked out unless it is given"""
    P=[];T=[];N=[]
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv; p=np.array(f(u,v),float); P.append(p); T.append((u,1-v)); e=1e-3
            if n: N.append(n(u,v)); continue
            a=np.array(f(min(1,u+e),v),float)-np.array(f(max(0,u-e),v),float); c=np.array(f(u,min(1,v+e)),float)-np.array(f(u,max(0,v-e)),float); m=np.cross(a,c); N.append(m/(np.linalg.norm(m)+1e-12))
    I=[]
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; I+=[a,a+1,a+nu+2,a,a+nu+2,a+nu+1]
    return glb(name,P,N,T,I)
t2=2*math.pi
def shard(name,pts,t=.011):
    """a splinter: a flat piece with sharp corners"""
    P=[];N=[];T=[];I=[]; n=len(pts); c=np.mean(pts,0)
    for z,s in((t,1),(-t,-1)):
        b=len(P); P+=[(x-c[0],y-c[1],z) for x,y in pts]; N+=[(0,0,s)]*n; T+=[(x*2+.5,.5-y*2) for x,y in pts]; I+=[(b,b+i,b+i+1) if s>0 else (b,b+i+1,b+i) for i in range(1,n-1)]
    for i in range(n):
        a,q=np.subtract(pts[i],c),np.subtract(pts[(i+1)%n],c); d=q-a; m=np.array([d[1],-d[0],0])/np.hypot(*d); b=len(P); P+=[(*a,t),(*a,-t),(*q,-t),(*q,t)]; N+=[tuple(m)]*4; T+=[(0,0),(0,1),(1,1),(1,0)]; I+=[(b,b+1,b+2),(b,b+2,b+3)]
    return glb(name,P,N,T,I)
def lump(name,seed,r,flat):
    """a lump of mud"""
    q=np.random.RandomState(seed); K=[(q.normal(size=3),q.uniform(0,t2),q.uniform(.05,.12)) for _ in range(9)]
    def f(u,v):
        d=np.array([math.sin(math.pi*v)*math.cos(t2*u),-math.cos(math.pi*v),-math.sin(math.pi*v)*math.sin(t2*u)]); k=1+sum(a*math.sin(2.1*float(w@d)+o) for w,o,a in K); return d*r*k*np.array([1,flat,1])
    def n(u,v): p=np.array(f(u,v))/np.array([1,flat*flat,1]); return p/np.linalg.norm(p)
    return surf(name,f,14,9,n)
made=[
 surf('card',lambda u,v:(u-.5,v-.5,0),1,1,lambda u,v:(0,0,1)),
 surf('flat',lambda u,v:(u-.5,0,.5-v),1,1,lambda u,v:(0,1,0)),
 surf('shell',lambda u,v:(math.cos(t2*u),v,-math.sin(t2*u)),48,1,lambda u,v:(math.cos(t2*u),0,-math.sin(t2*u))),
 surf('beam',lambda u,v:(.5*math.cos(t2*u),v,-.5*math.sin(t2*u)),20,1,lambda u,v:(math.cos(t2*u),0,-math.sin(t2*u))),
 surf('drop',lambda u,v:(.5*math.sin(math.pi*v)*math.cos(t2*u),-.5*math.cos(math.pi*v),-.5*math.sin(math.pi*v)*math.sin(t2*u)),20,12,lambda u,v:(math.sin(math.pi*v)*math.cos(t2*u),-math.cos(math.pi*v),-math.sin(math.pi*v)*math.sin(t2*u))),
 surf('tear',lambda u,v:(.42*math.sin(math.pi*v)*(1-v)**.55*1.25*math.cos(t2*u),-.38+1.15*v,-.42*math.sin(math.pi*v)*(1-v)**.55*1.25*math.sin(t2*u)),20,16),
 surf('arc',lambda u,v:((.55+.95*v)*math.sin((u-.5)*3.6),0,-(.55+.95*v)*math.cos((u-.5)*3.6)),24,2,lambda u,v:(0,1,0)),
 shard('shard-1',[(-.13,-.2),(.09,-.24),(.17,.02),(.02,.27),(-.1,.1)]),
 shard('shard-2',[(-.09,-.12),(.13,-.1),(.05,.2)]),
 shard('shard-3',[(-.05,-.26),(.07,-.18),(.1,.12),(-.02,.3)]),
 lump('lump-1',3,.16,.8), lump('lump-2',8,.115,.86), lump('lump-3',14,.2,.72),
 surf('curtain',lambda u,v:(u-.5,v,.0),24,10,lambda u,v:(0,0,1)),
]
json.dump({'made':made},open(O+'/fx.json','w')); print(made)
