"""python3 -I trees.py (after leaves.py, which draws their picture): the ficus trees of the avenue for the new chapter: clipped crowns as on the real avenue, closed all around with leaves, and a few loose
twigs that break the outline. The ones of before were 170 cards with holes, ten of them behind each other: most of the work of a small graphics card went into leaves that nobody saw."""
import sys,math
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import write
OUT='/home/user/meshy-work/g8/'
TILE={'leaf':(0,0,512,512),'dense':(0,512,512,512),'bark':(512,0,256,512)}
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.T=[];s.C=[];s.I=[];s.k=0
    def grid(s,P,N,T,C,w):
        """rows of `w` corners each, seen from outside: to the right, then up"""
        P=np.asarray(P,float); n=len(P); s.P.append(P);s.N.append(np.asarray(N,float));s.T.append(np.asarray(T,float));s.C.append(np.asarray(C,float))
        for i in range(n//w-1):
            for j in range(w-1): a=s.k+i*w+j; s.I+= [(a,a+1,a+w+1),(a,a+w+1,a+w)]
        s.k+=n
    def write(s,name,double=True): write(name,np.concatenate(s.P),np.concatenate(s.N),np.concatenate(s.T),np.concatenate(s.C),np.array(s.I),double,OUT)
def at(tile,u,v):
    x,y,w,h=TILE[tile]; return ((x+4+u*(w-8))/1024,(y+4+v*(h-8))/1024)
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def tube(m,pts,rs,sides,shade):
    pts=[np.array(p,float) for p in pts]; P=[];N=[];T=[];C=[];v=0
    for i,p in enumerate(pts):
        d=unit(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); a=unit(np.cross(d,(.31,.12,.94))); b=np.cross(d,a)
        if i: v+=np.linalg.norm(pts[i]-pts[i-1])/2.4
        for k in range(sides+1): t=2*math.pi*k/sides; q=math.cos(t)*a-math.sin(t)*b; P.append(p+rs[i]*q);N.append(q);T.append(at('bark',k/sides,1-abs((v%2)-1)));C.append((shade[i],shade[i]*.98,shade[i]*.95))
    m.grid(P,N,T,C,sides+1)
def tree(name,seed,H,mid,n,cards,size,sides,limbs,tiles=2,rough=.1,back=.62,apart=False,p=2.8):
    """H: half the width, height and depth of the crown; n: pieces along a side of it; apart: the closed crown is a thing of its own, solid and seen from outside only, which costs least"""
    r=np.random.default_rng(seed); m,crown=Mesh(),Mesh(); H=np.array(H); lean=r.uniform(-.22,.22,2); c0=np.array((lean[0],mid,lean[1])); low=-.84
    fork=np.array((lean[0]*.7,2.15,lean[1]*.7)); bark=[1,.97,.88,.74]
    tube(m,[(0,-.1,0),(.02,.14,0),(lean[0]*.4,1.1,lean[1]*.3),fork if limbs else c0-(0,H[1]*.7,0)],[.42,.27,.2,.21],sides,bark)
    for k in range(limbs):
        a=k*2*math.pi/limbs+r.uniform(-.3,.3); e=c0+np.array((math.cos(a)*H[0]*.52,low*H[1]+.25,math.sin(a)*H[2]*.52)); tube(m,[fork-(0,.12,0),(fork*2+e)/3+(0,.05,0),e],[.18,.14,.09],max(4,sides-4),[.74,.55,.22])
    # lumps: a crown that is cut once a year swells between two cuts
    B=unit(r.normal(0,1,(30,3))); W=r.uniform(.45,1,30)
    def lump(d): return (np.exp(-((1-d@B.T)/.055))*W).max(-1)
    def out(d,k=1.0):
        q=(np.abs(d/H)**p).sum(-1)**(-1/p); s=d*(q*(1-rough+2.1*rough*lump(d)*np.clip(1.15+d[...,1],.4,1))*k)[...,None]; y=s[...,1]; s[...,1]=np.where(y<low*H[1],low*H[1]+(y-low*H[1])*.25,y); return s
    def light(d,s,l):
        hi=np.clip((s[...,1]/H[1]+1)/2,0,1); return back*(.36+.64*hi**.85)*(.66+.44*l)
    for f in range(6):
        ax=f//2; sg=1 if f%2 else -1; e=np.linspace(-1,1,n+1); e=np.sign(e)*(np.tan(np.abs(e)*math.pi/4)); U,V=np.meshgrid(e,e); d=np.zeros((n+1,n+1,3)); b,c=[(2,1),(0,2),(0,1)][ax]
        flip={(0,1):-1,(0,-1):1,(1,1):1,(1,-1):-1,(2,1):1,(2,-1):-1}[(ax,sg)]; d[...,ax]=sg; d[...,b]=U*flip; d[...,c]=V*(-1 if ax==1 else 1); d=unit(d); d=unit(d+r.normal(0,.05,d.shape)*((np.abs(U)<.99)&(np.abs(V)<.99))[...,None]); s=out(d); l=lump(d)
        h=.03; g1=unit(np.cross(d,(.3,.9,.2))); g2=np.cross(d,g1); q1=out(unit(d+g1*h))-out(unit(d-g1*h)); q2=out(unit(d+g2*h))-out(unit(d-g2*h)); nn=unit(np.cross(q1,q2)); nn*=np.sign((nn*d).sum(-1,keepdims=True)); nn=unit(nn*.75+d*.25+np.array((0,.22,0)))
        L=light(d,s,l); w=.05*np.sin(d[...,0]*7+d[...,2]*5+seed); C=np.stack([L*(1+w),L,L*(1-w)*.95],-1); q=np.linspace(0,tiles,n+1); T=np.stack(np.meshgrid(q,q),-1); T=T if f%2 else T[...,::-1]; T=T+r.uniform(0,1,2)
        if (np.cross(s[0,1]-s[0,0],s[1,0]-s[0,0])*d[0,0]).sum()<0: s,nn,T,C=(z[:,::-1] for z in(s,nn,T,C)) # always seen from outside
        if apart: crown.grid(*(z.reshape(-1,z.shape[-1]) for z in(c0+s,nn,T,C)),n+1); continue
        k=n//tiles; q=np.linspace(0,1,k+1)
        for i in range(tiles): # where both share a picture it cannot go on by itself, so that each tile of it is a grid of its own
            for j in range(tiles): S=np.s_[i*k:i*k+k+1,j*k:j*k+k+1]; m.grid((c0+s[S]).reshape(-1,3),nn[S].reshape(-1,3),[at('dense',*((u,1-v) if f%2 else (v,u))) for v in q for u in q],C[S].reshape(-1,3),k+1)
    for k in range(cards):
        y=1-2*(k+.5)/cards; u=k*2.39996+r.uniform(-.25,.25); d=np.array((math.sqrt(1-y*y)*math.cos(u),y,math.sqrt(1-y*y)*math.sin(u))); s=out(d)
        if s[1]<low*H[1]*.96: d[1]*=.72; d=unit(d); s=out(d)
        l=float(lump(d)); fin=k%5<3; f=unit(np.cross(d,r.normal(0,1,3))+d*r.uniform(-.25,.45)) if fin else unit(d+r.normal(0,.3,3)); a=unit(np.cross(f,d+r.normal(0,.05,3))); b=np.cross(f,a)
        if b@d<0: b=-b # upwards in its picture is away from the crown
        if not fin: t=r.uniform(0,6.28); a,b=a*math.cos(t)+b*math.sin(t),-a*math.sin(t)+b*math.cos(t)
        z=size*r.uniform(.8,1.2); c=c0+s*(r.uniform(.9,.98) if fin else r.uniform(1.0,1.05)); hi=np.clip((c[1]-c0[1])/H[1]*.45+.5,0,1); L=(.42+.68*hi**.8)*r.uniform(.78,1.14)*(.8+.3*l); w=r.uniform(-.07,.07); nn=unit(d*.8+np.array((0,.35,0))+r.normal(0,.14,3))
        m.grid([c-a*z-b*z,c+a*z-b*z,c-a*z+b*z,c+a*z+b*z],[nn]*4,[at('leaf',0,1),at('leaf',1,1),at('leaf',0,0),at('leaf',1,0)],[(L*(1+w),L,L*(1-w)*.95)]*4,2)
    m.write(name)
    if apart: crown.write(name+'-crown',False)
if __name__=='__main__':
    # cut flat like boxes, as the gardeners of the city do it: 5.6 metres from tree to tree, so that the crowns join into one long hedge over the heads
    A=dict(limbs=5,tiles=4,rough=.07,back=.86,p=6.5)
    tree('ficus-a',1,(2.25,1.72,2.86),4.72,8,64,.62,9,apart=True,**A); tree('ficus-b',2,(2.35,1.8,2.88),4.76,8,64,.64,9,apart=True,**A); tree('ficus-far',3,(2.3,1.76,2.86),4.74,4,22,.9,5,**{**A,'limbs':0,'tiles':2,'rough':.05})
