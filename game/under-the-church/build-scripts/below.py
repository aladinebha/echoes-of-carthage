"""Under the church: stairs, the vaults, a broken wall, and the caves with the spring, the cell and the pool. Everything goes towards -z, metres. python3 -I below.py"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
r=Room('vaults');pi=np.pi
def stairs(r,mat,x,w,z,y,n,rise=.17,run=.3,solid=True):
    for i in range(n):
        y1=y-rise*(i+1);r.box(mat,x-w,x+w,y1-.5,y1,z-run*(i+1),z-run*i,sides='Yz');r.wall(x-w-.2,x+w+.2,y1-.6,y1,z-run*(i+1),z-run*i)
# 1. the stairs from the church: from y 0 to y -4.08
W=1.05;H=2.3;N1=24;ZE=-.3*N1
r.quad('slabs',(-W,0,2.2),(W,0,2.2),(W,0,0),(-W,0,0),to=(0,2,0));r.wall(-2,2,-.6,0,0,2.4)
stairs(r,'slabs',0,W,0,0,N1);Y=-.17*N1
low=lambda z:np.where(z>0,0,np.maximum(z*.17/.3,Y))
for sd in(-1,1):
    r.surf('limestone',lambda u,v:[sd*W,low(2.2+(ZE-2.2)*u)-.3+(H+.3)*v,2.2+(ZE-2.2)*u],32,5,to=(0,-1.5,-3));r.wall(min(sd*W,sd*(W+.5)),max(sd*W,sd*(W+.5)),-5,3,ZE,2.4)
r.surf('limestone',lambda u,v:[W*np.cos(pi*u),low(2.2+(ZE-2.2)*v)+H+W*.8*np.sin(pi*u),2.2+(ZE-2.2)*v],12,32,to=(0,-1.5,-3),uv=(1.4,5));r.quad('limestone',(-W,0,2.2),(W,0,2.2),(W,3.2,2.2),(-W,3.2,2.2),to=(0,1,0));r.wall(-2,2,0,3,2.2,2.6)
# 2. the vaults: three low naves between thick pillars
Z0,Z1=ZE,ZE-21;HW=5.4;SP=Y+1.7;MID=(0,Y+1.5,(Z0+Z1)/2);C=Z0-3
r.quad('slabs',(-HW,Y,Z0),(HW,Y,Z0),(HW,Y,Z1),(-HW,Y,Z1),to=MID);r.wall(-HW-1,HW+1,Y-.6,Y,Z1,Z0)
PX=1.9;PW=.42;ZS=[Z0-.0-3.5*i for i in range(7)]
for x0,x1 in((-HW,-PX-PW),(-PX+PW,PX-PW),(PX+PW,HW)):
    m=(x0+x1)/2;a=(x1-x0)/2;h=1.45
    r.surf('plaster',lambda u,v:[m+a*np.cos(pi*u),SP+h*np.sin(pi*u),Z0+(Z1-Z0)*v],14,34,to=(m,SP-.5,MID[2]),uv=(1.6,7),tint=(.95,.9,.84))
    for z in(Z0,Z1): r.surf('limestone',lambda u,v:[m+a*np.cos(pi*(1-u)),(Y*(1-v)+(SP+h*np.sin(pi*u))*v),z+0*u],14,6,to=MID,cut=lambda c:(np.abs(c[:,0])<1.06)&(c[:,1]<Y+(H+.45 if z==Z0 else 2.5)))
# arches between the naves: piers with openings that run along
for sd in(-1,1):
    for i,z in enumerate(ZS):
        z0,z1=min(Z0,z+.5),max(Z1,z-.5);r.box('limestone',sd*PX-PW,sd*PX+PW,Y,SP+.02,z1,z0,solid=True);r.box('limestone',sd*PX-PW-.07,sd*PX+PW+.07,SP-.14,SP+.02,z1-.07,z0+.07,sides='xXyzZ')
    for z in ZS[:-1]:
        c=z-1.75;ra=1.25
        for x in(sd*PX-PW,sd*PX+PW):
            r.surf('plaster',lambda u,v:[x,(SP+ra*.95*np.sin(pi*u))*(1-v)+(SP+1.3)*v,c+ra*np.cos(pi*u)],12,1,to=(x+(1 if x>sd*PX else -1),SP,c),tint=(.95,.9,.84))
        r.surf('limestone',lambda u,v:[sd*PX-PW+2*PW*v,SP+ra*.95*np.sin(pi*u),c+ra*np.cos(pi*u)],12,2,to=(sd*PX,SP-.3,c),uv=(2,.4))
# right: a wall that carries names. Left: the same wall, with nothing on it, and graves of two sizes in the floor before it
for i in range(6):
    c=Z0-1.75-3.5*i;r.box('limestone',HW-.06,HW,Y+.02,Y+2.2,c-1.72,c-1.62);r.quad('names',(HW-.03,Y+.35,c-1.4),(HW-.03,Y+.35,c+1.4),(HW-.03,Y+1.95,c+1.4),(HW-.03,Y+1.95,c-1.4),to=MID,uv=(1,.62))
    for k,(w,l) in enumerate(((.42,.95),(.42,.95),(.3,.55))):
        zc=c+1.05-.98*k;r.box('limestone',-HW+.25,-HW+.25+l*1.9,Y,Y+.09,zc-w,zc+w,sides='XYzZ',tint=(.9,.88,.84),fine=.4)
        r.box('limestone',HW-.25-l*1.9,HW-.25,Y,Y+.09,zc-w,zc+w,sides='xYzZ',fine=.4)
for sd,mat in((1,'limestone'),(-1,'plaster')): r.quad(mat,(sd*HW,Y,Z0),(sd*HW,Y,Z1),(sd*HW,SP+.02,Z1),(sd*HW,SP+.02,Z0),to=MID);r.wall(min(sd*HW,sd*(HW+.6)),max(sd*HW,sd*(HW+.6)),Y,Y+4,Z1,Z0)
r.wall(-HW,-1.05,Y,Y+3,Z0-.02,Z0+.4);r.wall(1.05,HW,Y,Y+3,Z0-.02,Z0+.4);r.wall(-HW,-1.05,Y,Y+3,Z1-.5,Z1);r.wall(1.05,HW,Y,Y+3,Z1-.5,Z1)
r.write();places={'vaults':[0,Y,Z0],'vaultsEnd':[0,Y,Z1]}
# 3. the caves. Rock that is cut out of the hill
r=Room('caves')
def tunnel(x,w,h,z0,z1,y0,y1,n=0,seed=1,floor=True):
    """rock over a way that falls from y0 to y1"""
    L=abs(z1-z0);fl=lambda z:y0+(y1-y0)*np.clip((z0-z)/L,0,1);m=(x,(y0+y1)/2+h*.55,(z0+z1)/2)
    def f(u,v): z=z0+(z1-z0)*v;t=pi*u;return [x+w*np.sign(np.cos(t))*np.abs(np.cos(t))**.55,fl(z)-.35+(h+.35)*np.sin(t)**.6,z]
    r.surf('rock',f,22,max(4,L/.4),to=m,rough=.17,seed=seed,uv=((2*h+2*w)/4,L/4))
    if n: stairs(r,'rock',x,w+.2,z0,y0,n,(y0-y1)/n,L/n)
    elif floor: r.quad('rock',(x-w-.2,y0,z0),(x+w+.2,y0,z0),(x+w+.2,y1,z1),(x-w-.2,y1,z1),to=m,fine=.5);r.wall(x-w-.5,x+w+.5,y0-.6,y0,z1,z0)
    for sd in(-1,1): r.wall(min(x+sd*w,x+sd*(w+.6)),max(x+sd*w,x+sd*(w+.6)),min(y0,y1),max(y0,y1)+2.5,z1,z0)
def cave(x0,x1,z0,z1,y,h,doors,seed,blocks=((0,0,1,1),)):
    """a rounded hall; doors are (x, half width, height, z of its wall)"""
    cx,cz,a,b=(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z0-z1)/2;m=(cx,y+h*.4,cz);e=.42
    sq=lambda c:np.sign(c)*np.abs(c)**e
    cut=lambda c:np.any([(np.abs(c[:,0]-dx)<dw)&(np.abs(c[:,2]-dz)<1.8)&(c[:,1]<y+dh) for dx,dw,dh,dz in doors],0)
    r.surf('rock',lambda u,v:[cx+a*sq(np.cos(2*pi*u))*np.cos(v*pi/2)**.45,y-.2+(h+.2)*np.sin(v*pi/2)**.85,cz+b*sq(np.sin(2*pi*u))*np.cos(v*pi/2)**.45],72,20,to=m,rough=.34,seed=seed,cut=cut,uv=(round((a+b)*3.5/4),(h+min(a,b))/4))
    r.quad('rock',(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),to=m,fine=.5,cut=None);r.wall(x0-1,x1+1,y-.6,y,z1-.3,z0+.3);r.wall(x0-1,x0+.35,y,y+4,z1,z0);r.wall(x1-.35,x1+1,y,y+4,z1,z0)
    for z,sg in((z0,1),(z1,-1)):
        q=sorted([d for d in doors if abs(d[3]-z)<.1]);at=x0-1
        for dx,dw,dh,dz in q: r.wall(at,dx-dw+.1,y,y+4,min(z-sg*.35,z+sg*.4),max(z-sg*.35,z+sg*.4));at=dx+dw-.1
        r.wall(at,x1+1,y,y+4,min(z-sg*.35,z+sg*.4),max(z-sg*.35,z+sg*.4))
G0=Z1;Y2=Y-.17*27;A0=G0-1.2-27*.32
tunnel(0,1.15,2.35,G0+.15,G0-1.2,Y,Y,seed=1);tunnel(0,1.15,2.35,G0-1.2,A0,Y,Y2,27,seed=1);tunnel(0,1.15,2.35,A0,A0-1.4,Y2,Y2,seed=1)
# the hall of the spring
S0=A0-1.1;S1=S0-17;EX=4.6;cave(-7.5,7.5,S0,S1,Y2,6.2,[(0,1.2,2.3,S0),(EX,1.0,2.2,S1)],2)
SZ=S1+3.4;cut=[]
# the spring itself: a basin on a step of rock, against the wall
r.lathe('limestone',[(1.5,0),(1.42,.3),(1.36,.78),(1.42,.86),(1.42,.94),(1.18,.95),(1.12,.8),(0,.74)],(0,Y2,SZ),28);r.wall(-1.35,1.35,Y2,Y2+1,SZ-1.35,SZ+1.35)
r.box('limestone',-.55,.55,Y2,Y2+2.5,S1+.35,S1+2.05,sides='xXYZ',fine=.4);r.box('dark',-.2,.2,Y2+1.62,Y2+1.98,S1+2.05,S1+2.06,sides='Z',tint=(.05,.05,.05));r.wall(-.6,.6,Y2,Y2+3,S1,S1+2.05)
# three channels in the floor, their bowls, and the posts of their gates
def channel(x0,x1,z0,z1):
    lo=.12
    if abs(x1-x0)<.01: a=[(x0-.42,x0-.24,z1,z0),(x0+.24,x0+.42,z1,z0)]
    else: q=sorted((x0,x1));a=[(q[0],q[1],z0-.42,z0-.24),(q[0],q[1],z0+.24,z0+.42)]
    for p in a: r.box('limestone',p[0],p[1],Y2,Y2+lo,p[2],p[3],fine=.5)
ZL=SZ+2.1;ZB=S0-4.4
r.box('limestone',-3.92,3.92,Y2,Y2+.12,ZL-.42,ZL-.24);[r.box('limestone',q0,q1,Y2,Y2+.12,ZL+.24,ZL+.42) for q0,q1 in((-3.08,-.42),(.42,3.08))];[r.box('limestone',min(q,q+s*.18),max(q,q+s*.18),Y2,Y2+.12,ZL-.24,ZL+.42) for q,s in((-3.92,1),(3.92,-1))]
for x in(-3.5,0,3.5):
    channel(x,x,ZL-(.42 if abs(x)<1 else -.42)+.0,ZB-.85);r.lathe('limestone',[(.95,0),(.95,.3),(1.0,.36),(1.0,.44),(.84,.45),(.8,.3),(0,.22)],(x,Y2,ZB),24);r.wall(x-.8,x+.8,Y2,Y2+.45,ZB-.8,ZB+.8)
    for sd in(-1,1): r.box('limestone',x+sd*.52-.11,x+sd*.52+.11,Y2,Y2+1.25,ZL+1.35,ZL+1.6);r.wall(x+sd*.52-.11,x+sd*.52+.11,Y2,Y2+1.25,ZL+1.35,ZL+1.6)
    r.box('wood',x-.7,x+.7,Y2+1.25,Y2+1.38,ZL+1.36,ZL+1.59,sides='xXyYzZ')
# the way on, and a frame for its stone
F=lambda x,z,w,h:[r.box('limestone',x+sd*w-.16,x+sd*w+.16,Y2,Y2+h,z-.35,z+.35) for sd in(-1,1)]+[r.box('limestone',x-w-.3,x+w+.3,Y2+h,Y2+h+.36,z-.4,z+.4,sides='xXyYzZ')]
F(EX,S1+.3,.98,2.2);tunnel(EX,1.0,2.3,S1+.2,S1-3.96,Y2,Y2,seed=3)
# the cell: a small room cut square, a bed of stone, a table, a jug
P0=S1-4;P1=P0-8;x0,x1=EX-2.7,EX+2.7;m=(EX,Y2+1.2,(P0+P1)/2);hh=2.9
r.quad('slabs',(x0,Y2,P0),(x1,Y2,P0),(x1,Y2,P1),(x0,Y2,P1),to=m);r.quad('limestone',(x0,Y2+hh,P0),(x1,Y2+hh,P0),(x1,Y2+hh,P1),(x0,Y2+hh,P1),to=m,rough=.05)
for x in(x0,x1): r.quad('limestone',(x,Y2,P0),(x,Y2,P1),(x,Y2+hh,P1),(x,Y2+hh,P0),to=m,rough=.05);r.wall(min(x,x*2-EX),max(x,x*2-EX),Y2,Y2+3,P1,P0)
for z in(P0,P1): r.quad('limestone',(x0,Y2,z),(x1,Y2,z),(x1,Y2+hh,z),(x0,Y2+hh,z),to=m,fine=.3,cut=lambda c:(np.abs(c[:,0]-EX)<.95)&(c[:,1]<Y2+2.15));F(EX,z,.98,2.1);[r.wall(a,b,Y2,Y2+3,z-.3,z+.3) for a,b in((x0,EX-.95),(EX+.95,x1))]
r.quad('limestone',(EX-1.8,Y2,P0+.03),(EX+1.8,Y2,P0+.03),(EX+1.8,Y2+3.2,P0+.03),(EX-1.8,Y2+3.2,P0+.03),to=(EX,Y2+1,P0+5),fine=.3,cut=lambda c:(np.abs(c[:,0]-EX)<.95)&(c[:,1]<Y2+2.15));r.wall(x0-1,x1+1,Y2-.6,Y2,P1,P0);r.box('limestone',x0,x0+.85,Y2,Y2+.45,P1+.9,P1+3.2,sides='XYzZ',solid=True);r.box('wood',x0+.05,x0+.8,Y2+.45,Y2+.52,P1+.95,P1+3.15,sides='XYzZ')
r.box('wood',x1-1.0,x1-.2,Y2+.68,Y2+.74,P1+3.3,P1+4.9,sides='xXyYzZ');[r.box('wood',a,a+.07,Y2,Y2+.68,b,b+.07) for a in(x1-.97,x1-.3) for b in(P1+3.33,P1+4.8)];r.wall(x1-1,x1,Y2,Y2+.75,P1+3.3,P1+4.9);r.box('wood',x1-1.55,x1-1.15,Y2+.4,Y2+.46,P1+3.9,P1+4.3,sides='xXyYzZ');[r.box('wood',a,a+.05,Y2,Y2+.4,b,b+.05) for a in(x1-1.54,x1-1.21) for b in(P1+3.91,P1+4.24)]
r.lathe('names',[(.07,0),(.15,.09),(.17,.2),(.13,.32),(.06,.4),(.07,.47),(.085,.5),(.06,.5),(.05,.42)],(x1-.55,Y2+.74,P1+4.5),14,tint=(.85,.55,.38),uv=(.05,.02))
tunnel(EX,1.0,2.3,P1+.1,P1-4.2,Y2,Y2,seed=4)
# the pool: a rim as high as a man's chest
Q0=P1-4;Q1=Q0-20;cave(EX-9.5,EX+9.5,Q0,Q1,Y2,9.5,[(EX,1.1,2.2,Q0)],5);QZ=(Q0+Q1)/2-.4;RIM=1.32
r.lathe('limestone',[(3.7,0),(3.7,.14),(3.42,.2),(3.36,RIM-.16),(3.46,RIM-.1),(3.46,RIM),(3.0,RIM),(3.0,RIM-.5)],(EX,Y2,QZ),44);[r.wall(EX-3.4*c,EX+3.4*c,Y2,Y2+RIM,QZ-3.4*s,QZ+3.4*s) for c,s in((.38,.92),(.71,.71),(.92,.38))]
# the ladder of bronze goes up into the dark
LX,LZ=EX+5.4,Q1+3.2
for sd in(-1,1): r.box('metal',LX+sd*.42-.045,LX+sd*.42+.045,Y2,Y2+9,LZ-.04,LZ+.04,fine=1)
for i in range(22): r.box('metal',LX-.4,LX+.4,Y2+.35+.4*i,Y2+.4+.4*i,LZ-.025,LZ+.025,sides='yYzZ')
r.wall(LX-.5,LX+.5,Y2,Y2+3,LZ-.15,LZ+.15)
# stones that have fallen
g=np.random.default_rng(4)
for x,z,q in((-6,S0-4,.9),(6.1,S0-3,.7),(-6.2,S1+3,.8),(6.6,S1+7,.6),(-5.6,S1+8.5,.5),(EX-7.6,Q0-5,1.1),(EX+7.7,Q0-4,.8),(EX-7.2,Q1+4,1.2),(EX-5.4,Q1+2.6,.7),(EX+8,Q1+7,.7),(5.7,S0-9,.45)):
    r.surf('rock',lambda u,v:[x+q*np.sin(2*pi*u)*np.sin(pi*v),Y2+q*.15-q*.7*np.cos(pi*v),z+q*np.cos(2*pi*u)*np.sin(pi*v)],12,8,away=(x,Y2,z),rough=.16*q,seed=x)
r.write()
json.dump({**places,'Y':Y,'Y2':Y2,'cavesStart':G0,'stairEnd':A0,'S0':S0,'S1':S1,'SZ':SZ,'ZL':ZL,'ZB':ZB,'EX':EX,'P0':P0,'P1':P1,'Q0':Q0,'Q1':Q1,'QZ':QZ,'RIM':RIM,'LX':LX,'LZ':LZ},open(O+'places.json','w'));print(open(O+'places.json').read())
