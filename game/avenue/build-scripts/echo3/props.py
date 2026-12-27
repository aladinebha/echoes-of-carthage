"""Trees, palms, lamps, the clock tower with its basin, the hotel at the lake, benches, roots and crystals, the grounds."""
import math,sys,json
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import M,mul,WHITE,write,bake,OUT
GREEN={'leaf':(0,0,512,512),'leaf2':(0,512,512,512),'bark':(512,0,256,512),'palmbark':(768,0,256,512),'frond':(512,512,512,176),'grass':(512,768,512,256)}
METAL={'net':(0,0,512,512),'face':(512,0,512,512),'iron':(0,512,256,256),'light':(256,512,256,256),'stone':(512,512,512,256),'water':(0,768,256,256),'wood':(256,768,256,256),'conc':(512,768,512,256)}
green=lambda s:M(s,(1024,1024),GREEN);metal=lambda s:M(s,(1024,1024),METAL)
def raw(m,name,double=False,warp=None,shade=None):
    P,N,T,C,I,K=m.build(warp)
    if shade: C=C*shade(P,N)[:,None]
    write(name,P,N,T,C,I,double);return P,I,K
def tree(name,seed,cards,size,H,mid,trunk_h,sides,p=2.7,core=(12,7)):
    m=green(seed);r=np.random.default_rng(seed);lean=(r.uniform(-.25,.25),r.uniform(-.25,.25));H=np.array(H);c0=np.array((lean[0]*.7,mid,lean[1]*.7))
    bark=lambda t:mul(WHITE,.95-.45*t);t0=[(0,-.1,0),(.03,.1,0),(lean[0]*.45,trunk_h*.4,lean[1]*.3),(lean[0],trunk_h*.75,lean[1]),(lean[0]*.8,trunk_h+.35,lean[1]*.9)]
    m.tube(t0,[.42,.27,.2,.18,.2],'bark',bark,sides,2.2)
    for k in range(6):
        a=k*1.047+r.uniform(-.3,.3);o=np.array(t0[-1]);e=c0+np.array((math.cos(a)*H[0]*.6,r.uniform(-.2,.35)*H[1],math.sin(a)*H[2]*.6));q=(o+e)/2+np.array((math.cos(a)*.15,.3,math.sin(a)*.15));m.tube([o-(0,.15,0),q,e],[.14,.09,.03],'bark',(.55,.52,.48),max(4,sides-4),2.2)
    def on(u,v,h): d=np.array((math.cos(v)*math.cos(u),math.sin(v),math.cos(v)*math.sin(u)));return d*(np.abs(d/h)**p).sum()**(-1/p)
    nu,nv=core;kk=.7
    for i in range(nu):
        for j in range(nv):
            u0,u1=2*math.pi*i/nu,2*math.pi*(i+1)/nu;v0,v1=-math.pi/2+math.pi*j/nv,-math.pi/2+math.pi*(j+1)/nv;q=[c0+on(u,v,H*kk) for u,v in((u1,v0),(u0,v0),(u0,v1),(u1,v1))];m.quad(q,'grass',(.3,.3,.5,.5),(.12,.16,.1),n=[(z-c0)/np.linalg.norm(z-c0) for z in q],fine=9)
    for k in range(cards):
        y=1-2*(k+.5)/cards;v=math.asin(y);u=k*2.39996+r.uniform(-.25,.25);pt=on(u,v,H)*r.uniform(.74,1.06);n=pt/H**2;n/=np.linalg.norm(n);soft=n*.8+np.array((0,.35,0));soft/=np.linalg.norm(soft);f=n+r.normal(0,.36,3);f/=np.linalg.norm(f)
        a=np.cross(f,(.13,.98,.1));a/=np.linalg.norm(a);b=np.cross(f,a);t=r.uniform(0,6.28);a,b=a*math.cos(t)+b*math.sin(t),-a*math.sin(t)+b*math.cos(t);s=size*r.uniform(.8,1.2);c=c0+pt;hi=(pt[1]/H[1]+1)/2;sh=(.34+.66*hi**.8)*r.uniform(.78,1.1);w=r.uniform(-.06,.06)
        m.quad([c-a*s-b*s,c+a*s-b*s,c+a*s+b*s,c-a*s+b*s],'leaf' if k%2 else 'leaf2',c=(sh*(1+w),sh,sh*(1-w)*.95),n=[soft]*4,fine=9)
    raw(m,name,True)
def palm(name,seed,high,fronds=30):
    m=green(seed);r=np.random.default_rng(seed);b=r.uniform(-.5,.5,2);T=[(b[0]*(t**2),high*t,b[1]*(t**2)) for t in np.linspace(0,1,7)];m.tube([(0,-.1,0)]+T[1:],[.46,.3,.26,.25,.25,.27,.33],'palmbark',WHITE,9,1.8);o=np.array(T[-1])
    for k in range(fronds):
        a=k*2.39996;e=math.radians(78-112*(k/fronds)**.9+r.uniform(-6,6));L=r.uniform(2.9,3.6);d=np.array((math.cos(a),0,math.sin(a)));s=np.array((-math.sin(a),0,math.cos(a)));pts=[o];an=e
        for i in range(4): pts.append(pts[-1]+(d*math.cos(an)+np.array((0,math.sin(an),0)))*L/4);an-=.42
        for i in range(4):
            w0,w1=[.62*(1 if 0<z<4 else .8) for z in(i,i+1)];sh=.55+.45*(1-k/fronds)
            for g in(-1,1):
                dr=np.array((0,-.28,0));p0,p1=pts[i],pts[i+1];q=[p0,p1,p1+s*g*w1+dr*w1,p0+s*g*w0+dr*w0];u0,u1=1-i/4,1-(i+1)/4;y0,y1=(.5,1) if g>0 else (.5,0);n=np.cross(p1-p0,s*g);n=n/np.linalg.norm(n);n=n if n[1]>0 else -n
                (a0,b0),(a1,b1)=m.uv('frond',(min(u0,u1),0,max(u0,u1),1));m.q.append(np.array(q));m.n.append(np.array([n]*4));X=lambda u:m.uv('frond',(u,0,u,1))[0][0];Y=lambda v:m.uv('frond',(0,v,1,v))[0][1]
                m.t.append(np.array(((X(u0),Y(y0)),(X(u1),Y(y0)),(X(u1),Y(y1)),(X(u0),Y(y1)))));m.c.append(np.array([[sh,sh,sh*.95]]*4));m.kind.append('frond');m.fine.append(9)
    raw(m,name,True)
def lantern(name):
    """the old black lamp with one lantern"""
    m=metal(1);I=(1,1,1)
    m.lathe([(.34,0),(.34,.12),(.27,.16),(.25,.42),(.29,.47),(.21,.56),(.15,.86),(.18,.91),(.11,1.0),(.085,1.25),(.07,2.9),(.1,2.95),(.1,3.03),(.06,3.08),(.05,3.42),(.12,3.5),(.05,3.56)],'iron',I,12)
    for k in range(8):
        a=k*math.pi/4;m.tube([(.255*math.sin(a),.16,.255*math.cos(a)),(.235*math.sin(a),.42,.235*math.cos(a))],[.03,.03],'iron',I,4)
    m.tube([(-.42,3.2,0),(-.2,3.26,0),(.2,3.26,0),(.42,3.2,0)],[.022]*4,'iron',I,5)
    for s in range(4):
        t=s*math.pi/2;R=lambda x,y,z:(x*math.cos(t)+z*math.sin(t),y,-x*math.sin(t)+z*math.cos(t));m.quad([R(-.13,3.58,.13),R(.13,3.58,.13),R(.215,4.12,.215),R(-.215,4.12,.215)],'light');m.quad([R(-.3,4.12,.3),R(.3,4.12,.3),R(.08,4.42,.08),R(-.08,4.42,.08)],'iron');m.quad([R(.3,4.12,.3),R(-.3,4.12,.3),R(-.2,4.13,.2),R(.2,4.13,.2)],'iron');m.quad([R(-.15,3.52,.15),R(.15,3.52,.15),R(.13,3.6,.13),R(-.13,3.6,.13)],'iron')
        t2=t+math.pi/4;c=lambda w,y:(math.sin(t2)*w*1.414,y,math.cos(t2)*w*1.414);m.tube([c(.135,3.58),c(.22,4.13)],[.017,.017],'iron',I,4)
    m.lathe([(.1,4.42),(.06,4.5),(.09,4.55),(.03,4.62),(.02,4.8),(0,4.82)],'iron',I,8);raw(m,name)
def mast(name):
    """the high road lamp with a bent arm"""
    m=metal(2);I=(1,1,1);m.lathe([(.2,0),(.2,.5),(.13,.6),(.1,1.2),(.07,7.6)],'iron',I,10);a=[(0,7.5,0),(.05,8.3,0),(.35,8.95,0),(.9,9.25,0),(1.5,9.25,0),(1.9,9.05,0)];m.tube(a,[.06,.055,.05,.045,.045,.045],'iron',I,8);m.tube([(.03,7.9,0),(.4,8.3,0),(.75,8.8,0),(.9,9.2,0)],[.022]*4,'iron',I,5)
    m.lathe([(.05,9.1),(.12,9.02),(.24,8.92),(.27,8.84),(.2,8.84)],'iron',I,12,(1.95,0,0));m.lathe([(0,8.68),(.12,8.72),(.19,8.84)],'light',I,12,(1.95,0,0));raw(m,name)
def tower(name):
    """the clock tower: 38 metres, a net of stars one can see through, four clocks, a pointed roof"""
    m=metal(3);D=(.9,.86,.82)
    m.lathe([(8.6,0),(8.6,.4),(7.6,.4),(7.6,.85),(6.6,.85),(6.6,1.3),(0,1.3)],'stone',(.8,.8,.82),32,rep=8);m.lathe([(4.9,1.3),(4.5,2.0),(3.9,2.4),(0,2.4)],'stone',(.62,.62,.64),4,arc=(math.pi/4,math.pi/4+2*math.pi),rep=8)
    def sec(y0,y1,a,b,n,cols,tile='net',c=D):
        for s in range(4):
            t=s*math.pi/2;R=lambda x,y,z:(x*math.cos(t)+z*math.sin(t),y,-x*math.sin(t)+z*math.cos(t))
            for i in range(n):
                u0,u1=i/n,(i+1)/n;w0,w1=a+(b-a)*u0,a+(b-a)*u1;v0,v1=y0+(y1-y0)*u0,y0+(y1-y0)*u1
                for k in range(cols): x=lambda w,q:-w+2*w*q/cols;m.quad([R(x(w0,k),v0,w0),R(x(w0,k+1),v0,w0),R(x(w1,k+1),v1,w1),R(x(w1,k),v1,w1)],tile,c=c,fine=9)
    def rim(y,h,w,out,c=D):
        for s in range(4):
            t=s*math.pi/2;R=lambda x,yy,z:(x*math.cos(t)+z*math.sin(t),yy,-x*math.sin(t)+z*math.cos(t));q=w+out;m.quad([R(-q,y,q),R(q,y,q),R(q,y+h,q),R(-q,y+h,q)],'iron',c=(1.,.9,.75),fine=9);m.quad([R(-q,y+h,q),R(q,y+h,q),R(w-.2,y+h,w-.2),R(-w+.2,y+h,w-.2)],'iron',c=(1,.9,.75),fine=9);m.quad([R(-w+.2,y,w-.2),R(w-.2,y,w-.2),R(q,y,q),R(-q,y,q)],'iron',c=(.4,.36,.3),fine=9)
    sec(2.4,8,3.2,3.0,2,2);rim(8,.5,3.0,.3);sec(8.5,27,2.9,2.35,7,2);rim(27,.5,2.35,.35);sec(27.5,31.8,2.4,2.4,1,1,'face',WHITE);rim(31.8,.55,2.4,.45);sec(32.35,34.6,2.0,1.9,1,2);rim(34.6,.35,1.9,.3);sec(34.95,39,1.95,.12,4,1,'iron',(.8,.72,.66));m.tube([(0,38.8,0),(0,41,0)],[.09,.03],'iron',WHITE,6)
    for s in range(4):
        t=s*math.pi/2+math.pi/4;r=1.414
        for(y0,w0),(y1,w1)in(((2.4,3.2),(8,3.0)),((8.5,2.9),(27,2.35)),((27.5,2.42),(31.8,2.42)),((32.35,2.0),(34.6,1.9))): m.tube([(math.sin(t)*w0*r,y0,math.cos(t)*w0*r),(math.sin(t)*w1*r,y1,math.cos(t)*w1*r)],[.2,.17],'iron',(1,.92,.8),6,4)
    raw(m,name,True,shade=lambda P,N:.55+.45*np.clip(P[:,1]/12,0,1))
def basin(name):
    m=metal(4);n=56;m.lathe([(18.6,0),(18.6,.12),(17.6,.14),(17.6,.62),(16.9,.62),(16.9,.05)],'stone',(.92,.92,.95),n,rep=14);m.lathe([(16.95,.16),(8.0,.16)],'water',(.9,.95,1),n,rep=20);raw(m,name)
def lawn(name):
    m=green(4);m.lathe([(24.5,.0),(24.5,.18),(23.9,.2),(19.9,.2),(19.9,.02)],'grass',WHITE,56,rep=28);raw(m,name)
def bench(name):
    m=metal(5)
    for i in range(4): m.box(-.95,.95,.44,.475,-.2+i*.125,-.1+i*.125,(.8,.74,.7),'wood','fblrtu',per=2,fine=9)
    for i in range(3): m.box(-.95,.95,.56+i*.14,.66+i*.14,-.29-i*.03,-.255-i*.03,(.8,.74,.7),'wood','fblrtu',per=2,fine=9)
    for x in(-.8,.8): m.tube([(x,0,.24),(x,.42,.22),(x,.46,-.2),(x,.98,-.36)],[.028]*4,'iron',WHITE,5);m.tube([(x,.42,-.18),(x,0,-.32)],[.028]*2,'iron',WHITE,5);m.tube([(x,.44,.22),(x,.66,.24),(x,.68,-.24)],[.022]*3,'iron',WHITE,5)
    raw(m,name)
def lake_hotel(name):
    """ten floors, each longer than the one below, 85 metres at the top; stairs stand out at both ends"""
    m=M(6,(1024,1024),{'c':(0,0,1024,1024)});Z=7.;f=2.62;y=3.
    row=lambda r:(r/8+.004,(r+1)/8-.004);plain=(.112,.02,.121,.98)
    m.box(-17,17,0,3,-5,5,(.6,.6,.62),'c','',per=1)
    for s in(-1,1): m.quad([(-17,0,5*s),(17,0,5*s),(17,3,5*s),(-17,3,5*s)][::s] if False else ([(-17,0,5),(17,0,5),(17,3,5),(-17,3,5)] if s>0 else [(17,0,-5),(-17,0,-5),(-17,3,-5),(17,3,-5)]),'c',(0,.505,1,.62),(.5,.52,.55),fine=3)
    for i in range(10):
        L=21+i*2.4;y0=y+i*f;y1=y0+f;n=max(2,round(2*L/12.5))
        for k in range(n):
            a,b=-L+2*L*k/n,-L+2*L*(k+1)/n;v=row(int(m.r.integers(8)));h=(0,.5) if m.r.random()<.5 else (.5,1)
            m.quad([(a,y0,Z),(b,y0,Z),(b,y1,Z),(a,y1,Z)],'c',(h[0],v[0],h[1],v[1]),fine=3.2);v=row(int(m.r.integers(8)));m.quad([(b,y0,-Z),(a,y0,-Z),(a,y1,-Z),(b,y1,-Z)],'c',(h[0],v[0],h[1],v[1]),fine=3.2)
        for s in(-1,1):
            q=[(s*L,y0,Z),(s*L,y0,-Z),(s*L,y1,-Z),(s*L,y1,Z)];m.quad(q if s>0 else [q[1],q[0],q[3],q[2]],'c',plain,fine=3);p=L-2.4 if i else 17
            u=[(s*p,y0,-Z),(s*L,y0,-Z),(s*L,y0,Z),(s*p,y0,Z)];m.quad(u if s>0 else [u[1],u[0],u[3],u[2]],'c',plain,fine=2)
            # the stair: a flight that stands out from each floor to the next, with its wall
            for z0,z1 in((-2.6,2.6),):
                w=1.5;x0=s*(L+.0);x1=s*(L+2.6);m.box(min(x0,x1),max(x0,x1),y1-1.05,y1+.12,z0,z1,(.92,.92,.95),'c','',per=1)
                for q in([(x0,y1-1.05,z1),(x1,y1-.7,z1),(x1,y1+.3,z1),(x0,y1+.3,z1)],[(x1,y1-.7,z0),(x0,y1-1.05,z0),(x0,y1+.3,z0),(x1,y1+.3,z0)],[(x1,y1-.7,z1),(x1,y1-.7,z0),(x1,y1+.3,z0),(x1,y1+.3,z1)],[(x0,y1-1.05,z0),(x1,y1-.7,z0),(x1,y1-.7,z1),(x0,y1-1.05,z1)],[(x0,y1+.3,z1),(x1,y1+.3,z1),(x1,y1+.3,z0),(x0,y1+.3,z0)]): m.quad(q if s>0 else [q[1],q[0],q[3],q[2]],'c',plain,(.95,.95,.97),fine=9)
    L=21+9*2.4;t=y+10*f;m.quad([(-L,t,Z),(L,t,Z),(L,t,-Z),(-L,t,-Z)],'c',plain,(.9,.88,.86),fine=5)
    for a,b,c,d in((-L,L,Z-.3,Z),(-L,L,-Z,-Z+.3)):
        m.quad([(a,t,d),(b,t,d),(b,t+1.1,d),(a,t+1.1,d)],'c',plain,fine=5);m.quad([(b,t,c),(a,t,c),(a,t+1.1,c),(b,t+1.1,c)],'c',plain,fine=5);m.quad([(a,t+1.1,d),(b,t+1.1,d),(b,t+1.1,c),(a,t+1.1,c)],'c',plain,fine=9)
    for q in([(-6,t,2),(6,t,2),(6,t+3,2),(-6,t+3,2)],[(6,t,2),(6,t,-3),(6,t+3,-3),(6,t+3,2)],[(-6,t,-3),(-6,t,2),(-6,t+3,2),(-6,t+3,-3)],[(6,t,-3),(-6,t,-3),(-6,t+3,-3),(6,t+3,-3)],[(-6,t+3,2),(6,t+3,2),(6,t+3,-3),(-6,t+3,-3)]): m.quad(q,'c',plain,fine=5)
    m.save(name,step=.16,street=6,dirs=120,dirt=True,bounce=.35)
def crystal(name,seed,n,size):
    """a tuft of sharp red shards with their own picture: along a shard from its foot to its tip"""
    m=M(seed,(512,256),{'x':(0,0,512,256)});r=np.random.default_rng(seed)
    for k in range(n):
        a=k*2.39996+r.uniform(-.4,.4);t=(r.uniform(0,.12) if k==0 else r.uniform(.2,.98));L=size*(1 if k==0 else r.uniform(.3,.86));w=L*r.uniform(.085,.14);d=np.array((math.sin(t)*math.cos(a),math.cos(t),math.sin(t)*math.sin(a)));u=np.cross(d,(.2,.1,.97));u/=np.linalg.norm(u);v=np.cross(d,u);o=np.array((math.cos(a),0,math.sin(a)))*(0 if k==0 else size*r.uniform(.04,.24));sd=6;of=r.uniform(0,6);wob=[r.uniform(.78,1.2) for _ in range(sd)];cut=r.uniform(.6,.8);skew=(u*r.uniform(-.5,.5)+v*r.uniform(-.5,.5))*w
        ring=lambda h,q:[o+d*h+(u*math.cos(2*math.pi*i/sd+of)+v*math.sin(2*math.pi*i/sd+of))*q*wob[i%sd] for i in range(sd+1)];R0,R1,tip=ring(-.12*L,w*.72),ring(cut*L,w),o+d*L+skew
        for i in range(sd):
            x=((i*3+k)%8)/8;m.quad([R0[i+1],R0[i],R1[i],R1[i+1]],'x',(x+.004,1-cut,x+.121,1),(1,1,1),fine=9);m.quad([R1[i+1],R1[i],tip,tip],'x',(x+.004,.0,x+.121,1-cut),(1,1,1),fine=9)
    raw(m,name)
def crystal_picture():
    from PIL import Image,ImageFilter,ImageDraw
    r=np.random.default_rng(5);h,w=256,512;v=np.linspace(1,0,h)[:,None]  # 1 at the tip
    base=np.zeros((h,w,3),np.float32);lo,mid,hi=np.array([30,4,8.]),np.array([112,10,16.]),np.array([214,44,40.]);t=v[...,None];c=np.where(t<.55,lo+(mid-lo)*(t/.55),mid+(hi-mid)*((t-.55)/.45));base+=c
    for f in range(8): base[:,f*64:(f+1)*64]*=[1.,.62,1.22,.8,1.1,.55,.9,1.3][f]
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);dk=Image.new('L',(w,h),0);e=ImageDraw.Draw(dk)
    for _ in range(90): # cracks inside, light and dark
        f=int(r.integers(8))*64;x,y=f+r.uniform(4,60),r.uniform(0,h);P=[(x,y)]
        for _ in range(int(r.integers(2,5))): x=min(f+61,max(f+3,x+r.normal(0,12)));y+=r.uniform(6,34);P.append((x,y))
        (d if r.random()<.6 else e).line(P,fill=int(r.uniform(90,255)),width=1 if r.random()<.7 else 2)
    li=np.asarray(im.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)[...,None]/255;da=np.asarray(dk.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[...,None]/255;no=np.asarray(Image.fromarray((r.random((16,64))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)[...,None]/255
    c=base*(.72+.5*no)*(1-.6*da)+li*np.array([255,110,96.])*.4
    ex=(np.arange(w)%64);edge=np.exp(-np.minimum(ex,63-ex)/2.2)[None,:,None];c=c+edge*np.array([255,96,80.])*(.1+.34*t)
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(OUT+'crystal.png')
    g=np.clip((c-np.array([70,10,10.]))*np.array([.95,.62,.55]),0,255)*(.25+.75*t);Image.fromarray(np.clip(g,0,255).astype(np.uint8)).save(OUT+'crystal-glow.png')
def root(m,p,d,L,r0,r,up=.0,depth=0,ground=True,wall=None,sides=7):
    """a root that creeps from p in direction d and splits"""
    pts=[np.array(p,float)];R=[r0];n=max(4,int(L/.45));d=np.array(d,float)
    for i in range(n):
        d=d+r.normal(0,.28,3);d[1]=d[1]*.6+up*.4+(.25 if ground and pts[-1][1]<r0*.2 else -.25 if ground and pts[-1][1]>r0*1.2 else 0) if up==0 else d[1]
        if wall is not None: d[2]=(wall-pts[-1][2])*.9+r.normal(0,.25)
        d/=np.linalg.norm(d)+1e-9;pts.append(pts[-1]+d*L/n);R.append(r0*(1-(i+1)/n)**.75+.012)
        if depth<2 and i>0 and r.random()<(.34 if depth==0 else .22):
            a=d+r.normal(0,.75,3);root(m,pts[-1],a/np.linalg.norm(a),L*r.uniform(.3,.6)*(1-i/n*.6),R[-1]*.72,r,up,depth+1,ground,wall,max(4,sides-2))
    m.tube(pts,R,'r',WHITE,sides,1.1,fine=9)
def roots(name,seed,kind):
    m=M(seed,(512,512),{'r':(0,0,512,512)});r=np.random.default_rng(seed)
    if kind=='floor': # a knot in the ground with arms to all sides
        for k in range(9): a=k*.698+r.uniform(-.2,.2);root(m,(math.cos(a)*.3,.1,math.sin(a)*.3),(math.cos(a),.1,math.sin(a)),r.uniform(2.8,5.6),r.uniform(.22,.42),r)
    if kind=='wall': # up a wall that looks to +z
        for k in range(7): x=r.uniform(-1.6,1.6);root(m,(x,-.1,.45),(r.uniform(-.3,.3),1,-.2),r.uniform(6,12.5),r.uniform(.2,.42),r,up=1,ground=False,wall=.12)
        for k in range(6): a=r.uniform(-.2,math.pi+.2);root(m,(r.uniform(-1.5,1.5),.08,.4),(math.cos(a),.05,abs(math.sin(a))),r.uniform(2,4.2),r.uniform(.18,.32),r)
    if kind=='tower': # round the foot of the tower
        for k in range(16):
            a=k*.3927+r.uniform(-.12,.12);pts=[];R0=r.uniform(.34,.72);top=r.uniform(6,22)
            for i in range(16):
                t=i/15;h=max(0,t-.3)/.7*top;w=(7.8*(1-t/.3)+3.6*(t/.3)) if t<.3 else 3.45-.03*h;b=a+math.sin(t*5+k)*.22+t*.35;pts.append((math.sin(b)*w,.2+(1.6*math.sin(min(1,t/.3)*math.pi)) +h,math.cos(b)*w))
            m.tube(pts,[R0*(1-(i/15)**1.6)+.03 for i in range(16)],'r',WHITE,7,1.4,fine=9)
            for j in(6,9,12): q=pts[min(15,j)];root(m,q,(math.cos(a)*r.uniform(-1,1),.7,-math.sin(a)*r.uniform(-1,1)),r.uniform(1.2,3),.09,r,up=1,ground=False,depth=1)
    P,N,T,C,I,K=m.build();occ=m.points(P,I,K,.07);e=np.clip(bake(P,N,occ,90,cell=.1,bias=.14),.2,1);write(name,P,N,T,C*e[:,None],I)
if __name__=='__main__':
    J={'tree-a':lambda:tree('tree-a',1,170,.98,(2.35,2.0,2.55),4.75,2.7,9),'tree-b':lambda:tree('tree-b',2,160,1.02,(2.5,2.15,2.4),4.9,2.8,9),'tree-far':lambda:tree('tree-far',3,46,1.55,(2.4,2.05,2.5),4.8,2.7,5,core=(8,5)),
     'palm-a':lambda:palm('palm-a',5,8.2),'palm-b':lambda:palm('palm-b',6,6.4),'lantern':lambda:lantern('lantern'),'mast':lambda:mast('mast'),'clocktower':lambda:tower('clocktower'),'basin':lambda:basin('basin'),'lawn':lambda:lawn('lawn'),'bench':lambda:bench('bench'),'hotel-lac':lambda:lake_hotel('hotel-lac'),
     'crystal-a':lambda:crystal('crystal-a',1,11,1.7),'crystal-b':lambda:crystal('crystal-b',2,17,2.9),'crystal':crystal_picture,'root-floor':lambda:roots('root-floor',3,'floor'),'root-wall':lambda:roots('root-wall',4,'wall'),'root-wall-b':lambda:roots('root-wall-b',9,'wall'),'root-tower':lambda:roots('root-tower',5,'tower')}
    for n in(sys.argv[1:] or J): J[n]()
