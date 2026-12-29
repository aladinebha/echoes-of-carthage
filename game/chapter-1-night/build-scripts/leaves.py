"""python3 -I leaves.py <picture of before> <new picture>: the leaves of the ficus trees, drawn one by one: small, oval, pointed, with a bright middle line, on twigs in layers that
darken what lies below them. Two tiles: a bunch that hangs loose (parts of it are cut out) and a thicket without gaps that goes on at its edges."""
import sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=2 # drawn twice as large and made smaller
def leaf(d,x,y,a,l,c,r):
    """from its foot at (x, y) towards the angle a, l long: the two halves catch the light differently"""
    w=l*r.uniform(.2,.27); ca,sa=math.cos(a),math.sin(a); P=lambda t,s:(x+ca*l*t-sa*s,y+sa*l*t+ca*s); prof=[(0,.0),(.12,.5),(.32,.95),(.52,1),(.74,.72),(.9,.32),(1,.0)]; bend=r.uniform(-.05,.05)*l; mid=[P(t,bend*4*t*(1-t)) for t,_ in prof]
    for side,k in((1,1.12),(-1,.82)): d.polygon([P(t,side*w*q+bend*4*t*(1-t)) for t,q in prof]+mid[::-1],fill=tuple(int(min(255,z*k)) for z in c)+(255,))
    d.line(mid,fill=tuple(int(min(255,z*1.45)) for z in c)+(255,),width=max(1,S//2))
def twig(d,x,y,a,n,l,bright,r,wrap):
    """a stem with leaves to its left and right"""
    g=np.array([122,156,88],float); h=r.uniform(-1,1); g=g*(1+np.array([.2,.03,-.2])*h*.42)*bright; pts=[(x,y)]; step=l*.36
    for i in range(n): a+=r.uniform(-.14,.14); pts.append((pts[-1][0]+math.cos(a)*step,pts[-1][1]+math.sin(a)*step))
    for ox,oy in wrap:
        d.line([(px+ox,py+oy) for px,py in pts],fill=(int(70*bright),int(60*bright),int(38*bright),255),width=S)
    for i,(px,py) in enumerate(pts):
        for side in((1,-1) if i<n else (0,)):
            c=g*r.uniform(.78,1.2)*(1.22 if r.random()<.1 else 1); b=a+side*r.uniform(.55,1.05); L=l*r.uniform(.8,1.12)*(1-.25*(i/n)**2); st=r.bit_generator.state
            for ox,oy in wrap: r.bit_generator.state=st; leaf(d,px+ox,py+oy,b,L,c,r)
def layered(side,layers,wrapped,base=None):
    N=side*S; acc=np.zeros((N,N,4),np.float32)
    if base is not None: acc[...,:3]=base; acc[...,3]=255
    for draw in layers:
        I=Image.new('RGBA',(N,N),(0,0,0,0)); draw(ImageDraw.Draw(I)); A=I.getchannel('A')
        if wrapped: big=Image.new('L',(N*3,N*3)); [big.paste(A,(N*i,N*j)) for i in range(3) for j in range(3)]; sh=big.filter(ImageFilter.GaussianBlur(9*S)).crop((N-3*S,N-5*S,2*N-3*S,2*N-5*S))
        else: sh=Image.new('L',(N,N)); sh.paste(A.filter(ImageFilter.GaussianBlur(9*S)),(3*S,5*S))
        q=np.asarray(I,np.float32); m=q[...,3:]/255; acc[...,:3]*=1-.62*np.asarray(sh,np.float32)[...,None]/255*(1-m); acc[...,:3]=acc[...,:3]*(1-m)+q[...,:3]*m; acc[...,3:]=np.maximum(acc[...,3:],q[...,3:])
    if base is None:
        a=acc[...,3:]/255; mean=(acc[...,:3]*a).sum((0,1))/a.sum(); acc[...,:3]=np.where(a>.02,acc[...,:3],mean)
    return Image.fromarray(np.clip(acc,0,255).astype(np.uint8),'RGBA').resize((side,side),Image.LANCZOS)
def bunch(seed=4,side=512,l=30):
    r=np.random.default_rng(seed); N=side*S; L=l*S
    def layer(k,n,far,bright,count):
        def draw(d):
            for i in range(n):
                q=2*math.pi*(i+r.uniform(-.35,.35))/n+k*1.7; e=np.array((math.cos(q),math.sin(q))); o=N*.5*far*r.uniform(.72,1.0)*(1-.1*math.cos(2*q+k)); a=q+r.uniform(-.7,.7); twig(d,N/2+e[0]*o,N/2+e[1]*o,a,count,L*r.uniform(.85,1.1),bright*r.uniform(.88,1.12),r,((0,0),))
        return draw
    return layered(side,[layer(0,17,.6,.48,6),layer(0,9,.2,.5,7),layer(1,17,.64,.6,6),layer(2,16,.55,.7,6),layer(3,14,.42,.82,6),layer(4,10,.24,.93,6),layer(5,7,.08,1.04,6)],False)
def thicket(seed=9,side=512,l=30):
    r=np.random.default_rng(seed); N=side*S; L=l*S; W=[(i*N,j*N) for i in(-1,0,1) for j in(-1,0,1)]
    def layer(n,bright):
        def draw(d):
            for i in range(n): x,y=r.uniform(0,N,2); twig(d,x,y,r.uniform(0,6.28),5,L*r.uniform(.85,1.12),bright*r.uniform(.86,1.14),r,W)
        return draw
    return layered(side,[layer(60,.42),layer(56,.55),layer(48,.68),layer(40,.8),layer(30,.92),layer(18,1.05)],True,base=np.array([28,36,21],np.float32))
if __name__=='__main__':
    old,new=sys.argv[1:3]; G=Image.open(old).convert('RGBA'); a=bunch(); b=thicket(); q=np.asarray(a,float); print('of the card is leaf:',round(float((q[...,3]>127).mean()),2),'light',q[q[...,3]>127][:,:3].mean(0).round().tolist(),'thicket',np.asarray(b,float)[...,:3].mean((0,1)).round().tolist()); G.paste(a,(0,0)); G.paste(b,(0,512)); G.save(new,optimize=True); b.convert('RGB').save(new.replace('green','thicket'),optimize=True)
