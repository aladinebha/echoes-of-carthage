"""python3 -I rooms5.py [names]: the cathedral and the clock tower, after photographs of the real ones"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
from PIL import Image,ImageDraw,ImageFilter
pi=np.pi;want=lambda n:len(sys.argv)<2 or n in sys.argv
METRES.update(rust=3.4,fresco=1,face=1)
STONE=(.50,.53,.58);PALE=(.98,.97,.95);OCHRE=(1.1,.86,.45);FLOOR=(1.12,1.02,.9)
if want('nave'):
    r=Room('nave');Z0,Z1=5,-32;MID=(0,5,-14);R,S,TOP,T=1.55,5.4,12.4,.42;CR=-23.9
    r.quad('slabs',(-9.5,0,Z0),(9.5,0,Z0),(9.5,0,Z1),(-9.5,0,Z1),to=MID,fine=.8,tint=FLOOR);r.wall(-10,10,-.5,0,-32.4,6)
    r.quad('slabs',(-1.05,.006,Z0),(1.05,.006,Z0),(1.05,.006,-26),(-1.05,.006,-26),to=MID,fine=.8,tint=(1.25,1.12,.96))
    for i,(w,z) in enumerate(((3.9,-26),(3.6,-26.4),(3.3,-26.8))): r.box('slabs',-w,w,.15*i,.15*(i+1),-37,z,solid=True,sides='xXYZ',tint=(1.2,1.12,1.0))
    BAYS=[2-4*i for i in range(9)];a=lambda u:pi*(1-u)
    def shaft(x,z,y0,y1,q=.2,cap=True):
        """a slender column with a foot and a capital"""
        r.lathe('limestone',[(q*1.7,y0),(q*1.7,y0+.16),(q*1.35,y0+.3),(q,y0+.4),(q*.95,y1-.55)],(x,0,z),10,tint=STONE)
        if cap: r.lathe('limestone',[(q*.95,y1-.55),(q*1.15,y1-.5),(q*1.1,y1-.4),(q*1.9,y1-.1)],(x,0,z),10,tint=(.62,.64,.68));r.box('limestone',x-q*2,x+q*2,y1-.1,y1,z-q*2,z+q*2,sides='xXyYzZ',tint=(.62,.64,.68))
    for sd in(-1,1):
        for z in [b-2 for b in BAYS][:-1]+[4]:
            x=sd*5
            # the pier: a core of dark courses, a shaft to every side, and one that runs up to the gallery
            r.box('limestone',x-.62,x+.62,0,.42,z-.62,z+.62,tint=STONE);r.box('limestone',x-.42,x+.42,.42,S,z-.42,z+.42,tint=STONE,sides='xXzZ',fine=.5)
            shaft(x-sd*.5,z,.42,8.0,.17,False)
            for e in(-1,1): shaft(x,z+e*.36,.42,S,.15)
            shaft(x+sd*.48,z,.42,S,.15)
            r.box('limestone',x-.5,x+.5,S-.02,S+.12,z-.5,z+.5,sides='xXyYzZ',tint=(.62,.64,.68));r.wall(x-.55,x+.55,0,5,z-.55,z+.55)
            r.box('limestone',min(x-sd*(T+.0),x-sd*(T+.16)),max(x-sd*(T+.0),x-sd*(T+.16)),S+.1,TOP,z-.34,z+.34,tint=STONE,sides='xXzZ',fine=.5)
            # the round bracket under the gallery
            r.lathe('limestone',[(.12,6.5),(.2,6.62),(.17,6.75),(.34,7.05),(.3,7.15),(.52,7.5),(.5,7.6),(.78,7.95),(.8,8.1)],(x-sd*.5,0,z),14,tint=(.60,.62,.66))
        for zc in BAYS:
            for x,to in((sd*(5-T),0),(sd*(5+T),sd*20)):
                r.surf('plaster',lambda u,v:[x,(S+R*np.sin(a(u)))*(1-v)+TOP*v,zc+R*np.cos(a(u))],16,8,to=(to,6,zc),tint=PALE)
                for e in(-1,1): r.quad('plaster',(x,S,zc+e*R),(x,S,zc+e*2),(x,TOP,zc+e*2),(x,TOP,zc+e*R),to=(to,6,zc),tint=PALE)
            r.surf('limestone',lambda u,v:[sd*(5+T*(2*v-1)),S+R*np.sin(a(u)),zc+R*np.cos(a(u))],16,2,to=(sd*5,S,zc),uv=(3,.4),tint=STONE)
            for e in(-1,1): r.quad('limestone',(sd*(5-T),S,zc+e*R),(sd*(5+T),S,zc+e*R),(sd*(5+T),S,zc+e*2),(sd*(5-T),S,zc+e*2),to=(sd*5,0,zc),tint=STONE)
            # the ring of dark stones round the arch, on both sides, a little proud
            for f,to in((-1,0),(1,sd*20)):
                X=sd*(5+f*(T+.05));r.surf('limestone',lambda u,v:[X,S+(R+.42*v)*np.sin(a(u)),zc+(R+.42*v)*np.cos(a(u))],18,1,to=(to,6,zc),uv=(3,.24),tint=STONE)
                r.surf('limestone',lambda u,v:[X-sd*f*.06*v,S+(R+.42)*np.sin(a(u)),zc+(R+.42)*np.cos(a(u))],18,1,away=(X,S,zc),uv=(3,.04),tint=STONE)
            # the gallery: brackets, a slab, an iron railing
            if zc-2>CR-1:
                for k in range(8):
                    z=zc-1.75+.5*k
                    if abs(abs(z-zc)-2)<.5: continue
                    X=sorted((sd*(5-T),sd*(5-T-.62)));r.box('limestone',X[0],X[1],7.72,8.02,z-.1,z+.1,tint=STONE,sides='xXyzZ',fine=2);X=sorted((sd*(5-T),sd*(5-T-.36)));r.box('limestone',X[0],X[1],7.42,7.72,z-.1,z+.1,tint=STONE,sides='xXyzZ',fine=2)
                X=sorted((sd*(5-T),sd*(5-T-.82)));r.box('limestone',X[0],X[1],8.02,8.24,zc-2,zc+2,tint=(.62,.64,.68),sides='xXyY')
                X=sd*(5-T-.74)
                for h in(8.36,9.12): r.box('metal',X-.02,X+.02,h-.02,h+.02,zc-2,zc+2,tint=(.16,.16,.18),sides='xXyY',fine=3)
                for k in range(20): z=zc-1.9+.2*k;r.box('metal',X-.012,X+.012,8.24,9.12,z-.012,z+.012,tint=(.16,.16,.18),sides='xXzZ',fine=3)
                for k in range(10): z=zc-1.8+.4*k;r.surf('metal',lambda u,v:[X+.012*(2*v-1),8.62+.13*np.sin(2*pi*u),z+.13*np.cos(2*pi*u)],10,1,away=(X,8.62,z),tint=(.2,.18,.16))
            X=sd*(5-T-.03);r.quad('glass',(X,9.6,zc-.5),(X,9.6,zc+.5),(X,11.6,zc+.5),(X,11.6,zc-.5),to=(0,8,zc),fine=9,uv=(1,1))
            for z2 in(zc-.64,zc+.5): r.box('limestone',min(X,X-sd*.1),max(X,X-sd*.1),9.5,11.6,z2,z2+.14,tint=STONE)
            r.box('limestone',min(X,X-sd*.18),max(X,X-sd*.18),9.38,9.54,zc-.8,zc+.8,sides='xXyYzZ',tint=STONE)
            # the side nave: white walls, a narrow window, a vault over every bay
            X=sd*9.47;r.quad('glass',(X,2.9,zc-.42),(X,2.9,zc+.42),(X,5.2,zc+.42),(X,5.2,zc-.42),to=(0,4,zc),fine=9,uv=(1,1))
            for z2 in(zc-.54,zc+.42): r.box('limestone',min(X,X-sd*.1),max(X,X-sd*.1),2.8,5.2,z2,z2+.12,tint=(.8,.8,.82))
            r.box('limestone',min(X,X-sd*.2),max(X,X-sd*.2),2.64,2.82,zc-.7,zc+.7,sides='xXyYzZ',tint=(.7,.7,.74))
            xm,rx=7.44,2.06;h=lambda u,v:np.maximum(np.sqrt(np.clip(1-(2*u-1)**2,0,1)),np.sqrt(np.clip(1-(2*v-1)**2,0,1)))
            r.surf('plaster',lambda u,v:[sd*(xm-rx+2*rx*u),5.75+1.7*h(u,v),zc-2+4*v],14,14,to=(sd*xm,3,zc),tint=(1.0,1.0,1.02),uv=(1.4,1.4))
        for z in [b-2 for b in BAYS][:-1]:
            X=sd*9.4;shaft(X-sd*.06,z,.0,5.6,.16);r.box('limestone',min(X,X+sd*.1),max(X,X+sd*.1),0,5.7,z-.3,z+.3,tint=STONE,sides='xXzZ')
            r.surf('limestone',lambda u,v:[sd*(7.44+(2.06-.0)*np.cos(pi*u)),5.7+1.62*np.sin(pi*u),z-.22+.44*v],16,1,to=(sd*7.44,3,z),uv=(3,.22),tint=STONE)
            for e in(-1,1): r.surf('limestone',lambda u,v:[sd*(7.44+(2.06+.0*v)*np.cos(pi*u)),5.7+(1.62+.24*v)*np.sin(pi*u),z+e*.22],16,1,to=(sd*7.44,5,z+e*9),uv=(3,.1),tint=STONE)
        r.box('limestone',min(sd*(5-T),sd*(5+T)),max(sd*(5-T),sd*(5+T)),0,TOP,4,Z0,sides='xXz',solid=True,tint=STONE)
        r.quad('plaster',(sd*9.5,0,Z0),(sd*9.5,0,Z1),(sd*9.5,7.6,Z1),(sd*9.5,7.6,Z0),to=(0,3,-14),tint=PALE);r.box('limestone',min(sd*9.5,sd*9.4),max(sd*9.5,sd*9.4),0,.5,Z1,Z0,sides='xXY',tint=STONE)
        r.box('limestone',min(sd*(5-T),sd*(4.3-T)),max(sd*(5-T),sd*(4.3-T)),TOP-.25,TOP+.05,CR,Z0,sides='xXyY',tint=(.62,.64,.68))
        r.wall(min(sd*9.5,sd*10.5),max(sd*9.5,sd*10.5),0,4,-33,6)
    RV=5-T
    # the white barrel with yellow ribs
    r.surf('plaster',lambda u,v:[RV*np.cos(pi*u),TOP+RV*np.sin(pi*u),Z0+(CR-Z0)*v],24,36,to=(0,TOP,-14),uv=(5,9.6),tint=(1.05,1.04,1.02))
    def band(z,w,R0,R1,y,tint,mat='limestone',n=28):
        for z2,to in((z+w,(0,y,z+9)),(z-w,(0,y,z-9))): r.surf(mat,lambda u,v:[(R0+(R1-R0)*v)*np.cos(pi*u),y+(R0+(R1-R0)*v)*np.sin(pi*u),z2],n,1,to=to,uv=(6,.2),tint=tint)
        r.surf(mat,lambda u,v:[R0*np.cos(pi*u),y+R0*np.sin(pi*u),z-w+2*w*v],n,1,to=(0,y,z),uv=(6,.3),tint=tint)
    for z in [4-4*i for i in range(7)]: band(z,.26,RV-.24,RV,TOP,OCHRE)
    # the crossing: a wide arch on both sides, corners that lead up to a ring, columns with light between them, the dome
    CZ=(CR+Z1)/2;D=RV-.1;band(CR,.42,RV-.55,RV+.02,TOP,OCHRE);YR=TOP+RV+.05
    for sd in(-1,1):
        r.surf('plaster',lambda u,v:[sd*RV,(TOP+D*np.sin(pi*u))*(1-v)+(YR+.1)*v,CZ+D*np.cos(pi*u)*.88],24,4,to=(0,TOP,CZ),tint=PALE);r.surf('glass',lambda u,v:[sd*(RV+.3),TOP+(D*.9)*np.sin(pi*u)*v,CZ+D*.8*np.cos(pi*u)],20,3,to=(0,TOP,CZ),uv=(3,1.5))
    th=lambda u:2*pi*u
    r.surf('limestone',lambda u,v:[np.clip(np.cos(th(u))*D*(1.45-.45*v),-RV,RV),YR-1.9*(1-v)**1.4,CZ+np.clip(np.sin(th(u))*D*(1.3-.42*v),-4.05,4.05)],48,8,to=(0,8,CZ),uv=(9,1.5),tint=(.66,.67,.7),cut=lambda q:(np.abs(q[:,0])<RV*.72)&(q[:,1]<YR-.5)|(np.abs(q[:,2]-CZ)<2.9)&(q[:,1]<YR-.5))
    DD=3.95;ring=lambda y0,y1,q0,q1,tint,mat='limestone',n=44:r.surf(mat,lambda u,v:[(q0+(q1-q0)*v)*np.cos(th(u)),y0+(y1-y0)*v,CZ+(q0+(q1-q0)*v)*np.sin(th(u))],n,1,to=(0,(y0+y1)/2-(3 if q1<q0 else 0),CZ),uv=(12,max(.1,abs(y1-y0)/2)),tint=tint)
    ring(YR,YR+.4,DD-.25,DD-.25,(.7,.71,.74));ring(YR+.4,YR+.401,DD-.25,DD+.3,(.7,.7,.72));ring(YR+.4,YR+3.0,DD+.3,DD+.3,(1.2,1.12,1.0),'plaster');ring(YR+3.0,YR+3.35,DD-.2,DD-.2,OCHRE)
    for k in range(20):
        q=k*pi/10;shaft(DD*np.cos(q)*.985,CZ+DD*np.sin(q)*.985,YR+.4,YR+3.05,.13)
        q+=pi/20;c,s=np.cos(q),np.sin(q);X,Zc=(DD+.24)*c,CZ+(DD+.24)*s;r.quad('glass',(X-.32*s,YR+.9,Zc+.32*c),(X+.32*s,YR+.9,Zc-.32*c),(X+.32*s,YR+2.6,Zc-.32*c),(X-.32*s,YR+2.6,Zc+.32*c),to=(0,YR+1.5,CZ),fine=9,uv=(1,1))
    r.surf('plaster',lambda u,v:[(DD-.2)*np.cos(th(u))*np.cos(pi/2*v),YR+3.35+3.3*np.sin(pi/2*v),CZ+(DD-.2)*np.sin(th(u))*np.cos(pi/2*v)],40,12,to=(0,YR+1,CZ),tint=(1.04,1.02,.98))
    for k in range(10): q=k*pi/5;r.surf('limestone',lambda u,v:[(DD-.26)*np.cos(pi/2*v*.97)*np.cos(q+.05*(2*u-1)),YR+3.35+3.24*np.sin(pi/2*v*.97),CZ+(DD-.26)*np.cos(pi/2*v*.97)*np.sin(q+.05*(2*u-1))],1,14,to=(0,YR+1,CZ),uv=(.1,3),tint=OCHRE)
    # the wall with the door behind the player
    r.quad('plaster',(-9.5,0,Z0),(9.5,0,Z0),(9.5,TOP,Z0),(-9.5,TOP,Z0),to=MID,tint=PALE);r.surf('plaster',lambda u,v:[RV*(1-2*u),TOP+v*np.sqrt(np.maximum(0,1-(1-2*u)**2))*RV,Z0],16,6,to=MID,tint=PALE)
    r.box('limestone',-1.9,1.9,0,4.6,Z0-.12,Z0,sides='xXYZz',tint=STONE);r.box('wood',-1.5,1.5,0,4.2,Z0-.2,Z0-.1,sides='xXYz');r.wall(-10,10,0,4,Z0-.2,Z0+1)
    # the wall in front, open to the apse, and the low door in the left side nave
    A=4.0;SP=8.6;DX,DW,DH=-7.3,.85,2.2;TT=TOP+RV+1.2
    r.surf('plaster',lambda u,v:[A*np.cos(a(u)),(SP+A*np.sin(pi*u))*(1-v)+TT*v,Z1],24,8,to=MID,tint=PALE)
    for sd in(-1,1): r.quad('plaster',(sd*A,0,Z1),(sd*5.42,0,Z1),(sd*5.42,TT,Z1),(sd*A,TT,Z1),to=MID,tint=PALE);shaft(sd*(A+.32),Z1+.3,0,SP,.26);r.box('limestone',min(sd*A,sd*(A+.7)),max(sd*A,sd*(A+.7)),0,SP,Z1,Z1+.1,tint=STONE,sides='xXZ',fine=.5)
    r.surf('limestone',lambda u,v:[(A-.05+.65*v)*np.cos(pi*u),SP+(A-.05+.65*v)*np.sin(pi*u),Z1+.14],28,1,to=MID,uv=(7,.3),tint=OCHRE);r.surf('limestone',lambda u,v:[(A-.05)*np.cos(pi*u),SP+(A-.05)*np.sin(pi*u),Z1+.14-.5*v],28,1,to=(0,SP,Z1),uv=(7,.25),tint=OCHRE)
    r.quad('plaster',(5.42,0,Z1),(9.5,0,Z1),(9.5,7.6,Z1),(5.42,7.6,Z1),to=MID,tint=PALE)
    r.quad('plaster',(-9.5,0,Z1),(DX-DW,0,Z1),(DX-DW,7.6,Z1),(-9.5,7.6,Z1),to=MID,tint=PALE);r.quad('plaster',(DX+DW,0,Z1),(-5.42,0,Z1),(-5.42,7.6,Z1),(DX+DW,7.6,Z1),to=MID,tint=PALE)
    r.surf('plaster',lambda u,v:[DX+DW*np.cos(a(u)),(DH+DW*np.sin(pi*u))*(1-v)+7.6*v,Z1],14,8,to=MID,tint=PALE)
    r.surf('limestone',lambda u,v:[DX+(DW+.3*v)*np.cos(pi*u),DH+(DW+.3*v)*np.sin(pi*u),Z1+.08],14,1,to=MID,uv=(2,.15),tint=STONE);r.surf('limestone',lambda u,v:[DX+(DW+.3)*np.cos(pi*u),DH+(DW+.3)*np.sin(pi*u),Z1+.08*v],14,1,away=(DX,DH,Z1),uv=(2,.05),tint=STONE)
    for sd in(-1,1): x=sorted((DX+sd*DW,DX+sd*(DW+.3)));r.box('limestone',x[0],x[1],0,DH,Z1,Z1+.08,tint=STONE)
    r.wall(-10,DX-DW,0,4,-33,Z1);r.wall(DX+DW,-A,0,4,-33,Z1);r.wall(A,10,0,4,-33,Z1)
    for i in range(9): r.box('slabs',DX-DW,DX+DW,-.18*(i+1)-1,-.18*(i+1),Z1-.35-.3*(i+1),Z1-.35-.3*i,sides='Yz');r.wall(DX-DW,DX+DW,-.18*(i+1)-1,-.18*(i+1),Z1-.35-.3*(i+1),Z1-.35-.3*i)
    r.box('slabs',DX-DW,DX+DW,-.5,0,Z1-.35,Z1,sides='Y');r.wall(DX-DW,DX+DW,-.5,0,Z1-.35,Z1)
    for sd in(-1,1): X=DX+sd*DW;r.quad('limestone',(X,-3,Z1),(X,-3,Z1-3.4),(X,DH,Z1-3.4),(X,DH,Z1),to=(DX,0,-33));r.wall(min(X,X+sd*.4),max(X,X+sd*.4),-3,3,Z1-3.6,Z1)
    r.surf('limestone',lambda u,v:[DX+DW*np.cos(pi*u),DH+DW*np.sin(pi*u),Z1-3.4*v],12,6,to=(DX,DH,-33),uv=(1.4,1.7))
    # the apse: five open arches, a row of small ones above, and the painted half dome
    ap=lambda q,k=0.:((A-k)*np.cos(q),Z1-(A-k)*np.sin(q));N=5;W=pi/N
    r.surf('plaster',lambda u,v:[(A+1.1)*np.cos(pi*u),5.4*v,Z1-(A+1.1)*np.sin(pi*u)],24,6,to=(0,3,-32),tint=(1.15,.85,.55),uv=(6,2))
    for i in range(N):
        q=W*(i+.5);half=W*.36;H0,HR=3.0,.36*W*A
        r.surf('limestone',lambda u,v:[A*np.cos(q+half*np.cos(a(u))),(H0+HR*np.sin(pi*u))*(1-v)+5.4*v,Z1-A*np.sin(q+half*np.cos(a(u)))],12,4,to=(0,3,-32),uv=(1,.8),tint=STONE)
        for e in(-1,1): r.surf('limestone',lambda u,v:[A*np.cos(q+e*(half+(W/2-half)*u)),5.4*v,Z1-A*np.sin(q+e*(half+(W/2-half)*u))],2,6,to=(0,3,-32),uv=(.3,2.6),tint=STONE);x,z=ap(q+e*(half+.05),.1);shaft(x,z,0,H0,.11)
        r.surf('limestone',lambda u,v:[(A-.03)*np.cos(q+(half+.07*v)*np.cos(a(u))),H0+(HR+.24*v)*np.sin(pi*u),Z1-(A-.03)*np.sin(q+(half+.07*v)*np.cos(a(u)))],12,1,to=(0,3,-32),uv=(1.6,.12),tint=(.72,.73,.76))
        c,s=np.cos(q),np.sin(q);X,Zc=(A+1.04)*c,Z1-(A+1.04)*s;r.quad('glass',(X-.38*s,1.7,Zc-.38*c),(X+.38*s,1.7,Zc+.38*c),(X+.38*s,4.0,Zc+.38*c),(X-.38*s,4.0,Zc-.38*c),to=(0,3,-32),fine=9,uv=(1,1))
    r.surf('limestone',lambda u,v:[(A-.22+.22*v)*np.cos(pi*u),5.35+.0*v,Z1-(A-.22+.22*v)*np.sin(pi*u)],26,1,to=(0,3,-32),uv=(6,.1),tint=(.72,.73,.76));r.surf('limestone',lambda u,v:[(A-.22)*np.cos(pi*u),5.35+.28*v,Z1-(A-.22)*np.sin(pi*u)],26,1,to=(0,5.4,-32),uv=(6,.14),tint=(.72,.73,.76))
    r.surf('limestone',lambda u,v:[(A+.28)*np.cos(pi*u),5.6+(SP-5.6)*v,Z1-(A+.28)*np.sin(pi*u)],26,4,to=(0,6,-32),uv=(6,1.4),tint=(.42,.36,.34))
    for i in range(17):
        q=pi*(i+.5)/17;x,z=ap(q,.06);shaft(x,z,5.63,7.5,.085)
        if i<16:
            q0,q1=q,q+pi/17;r.surf('limestone',lambda u,v:[(A-.05)*np.cos(q0+(q1-q0)*u),(7.5+.3*np.sin(pi*u))*(1-v)+SP*v,Z1-(A-.05)*np.sin(q0+(q1-q0)*u)],6,3,to=(0,6,-32),uv=(.4,.5),tint=STONE)
    r.surf('limestone',lambda u,v:[(A-.24)*np.cos(pi*u),SP-.12+.26*v,Z1-(A-.24)*np.sin(pi*u)],26,1,to=(0,3,-32),uv=(6,.13),tint=OCHRE)
    r.surf('fresco',lambda u,v:[A*np.cos(pi*u)*np.cos(pi/2*v),SP+A*np.sin(pi/2*v),Z1-A*np.sin(pi*u)*np.cos(pi/2*v)],32,16,to=(0,SP,-32),uv=(1,1))
    r.wall(-5,5,0,4,-37.5,-36.1);r.wall(-5.2,-3.2,0,4,-37,-34.6);r.wall(3.2,5.2,0,4,-37,-34.6)
    r.box('limestone',-1.35,1.35,.45,1.38,-34.3,-33.4,solid=True,tint=(1.15,1.12,1.06));r.box('slabs',-1.5,1.5,1.38,1.48,-34.45,-33.25,sides='xXyYzZ',tint=(1.3,1.25,1.15))
    for i in range(5): X=-1.08+.54*i;r.surf('limestone',lambda u,v:[X+(.17+.04*v)*np.cos(pi*u),1.05+(.17+.04*v)*np.sin(pi*u),-33.38],8,1,to=(0,1,-20),uv=(.4,.04),tint=(.8,.75,.65))
    r.box('gold',-.05,.05,1.5,2.5,-34.4,-34.3,sides='xXYZz');r.box('gold',-.24,.24,2.12,2.21,-34.4,-34.3,sides='xXyYzZ')
    # benches in front, and rows of plain wooden chairs behind them
    for sd in(-1,1):
        for z in np.arange(-17.6,-24.8,-1.2):
            x=sorted((sd*1.25,sd*4.1));r.box('wood',x[0],x[1],.42,.47,z-.2,z+.2,sides='xXyYzZ',tint=(.62,.5,.46));r.box('wood',x[0],x[1],.55,.95,z+.2,z+.25,tint=(.62,.5,.46));[r.box('wood',q-.04,q+.04,0,.98,z-.24,z+.27,tint=(.62,.5,.46)) for q in x]
        rn=np.random.default_rng(4 if sd<0 else 9)
        for i,z in enumerate(np.arange(-8.4,-17,-1.02)):
            for k in range(5):
                x=sd*(1.42+.6*k)+rn.uniform(-.04,.04);zz=z+rn.uniform(-.06,.06);t=rn.uniform(-.09,.09);c,s=np.cos(t),np.sin(t);w=(1.25,.82,.5);j=rn.uniform(.85,1.1);w=tuple(q*j for q in w)
                f=lambda *b,sides='xXYzZ':chair(b,sides)
                def chair(b,sides):
                    m=len(r.parts);r.box('wood',*b,sides=sides,fine=9,tint=w)
                    for q in range(m,len(r.parts)): p=r.parts[q];P=p[1];X=P[:,0]*c+P[:,2]*s+x;Zz=-P[:,0]*s+P[:,2]*c+zz;NN=p[2].copy();NN[:,0],NN[:,2]=p[2][:,0]*c+p[2][:,2]*s,-p[2][:,0]*s+p[2][:,2]*c;r.parts[q]=(p[0],np.stack([X,P[:,1],Zz],1),NN,*p[3:])
                f(-.2,.2,.42,.455,-.2,.2,sides='xXyYzZ')
                for a0,b0,h in((-.2,-.2,.42),(.17,-.2,.42),(-.2,.17,.88),(.17,.17,.88)): f(a0,a0+.03,0,h,b0,b0+.03,sides='xXzZ' if h<.5 else 'xXYzZ')
                for y0,y1 in((.8,.87),(.64,.69)): f(-.17,.17,y0,y1,.175,.195,sides='yYzZ')
                f(-.19,.19,.2,.225,-.19,-.17,sides='yYzZ');f(-.19,.19,.2,.225,.17,.19,sides='yYzZ')
        x=sorted((sd*1.15,sd*4.15));r.wall(x[0],x[1],0,1,-24.6,-7.9)
        for z in(-6,-14,-22): r.box('wood',min(sd*9.42,sd*9.34),max(sd*9.42,sd*9.34),1.5,2.3,z-.24,z+.24,tint=(.7,.45,.3),sides='xXyYzZ')
    B=(0,0,-5.5);r.lathe('limestone',[(.62,0),(.62,.1),(.5,.16),(.3,.24),(.24,.5),(.34,.66),(.8,.86),(.92,.98),(.92,1.04),(.84,1.05),(.78,.98),(.6,.9),(0,.86)],B,30,tint=(1.15,1.12,1.06));r.wall(-.8,.8,0,1,-6.3,-4.7)
    for x,z in((-2.6,-28.6),(2.6,-28.6),(-1.0,-33.8),(1.0,-33.8)):
        y=.45 if z>-33 else 1.48;h=1.3 if z>-33 else .4;r.lathe('metal',[(.16,0),(.16,.04),(.03,.09),(.025,h),(.09,h+.03),(.09,h+.05)],(x,y,z),10);r.lathe('plaster',[(.035,h+.05),(.035,h+.3),(0,h+.3)],(x,y,z),8)
    r.write()
if want('fresco'):
    # an evening sky with light, clouds and a crowd in long robes far below: colours only, nobody can be recognised, and nobody stands in the middle
    n=1024;rng=np.random.default_rng(3);y,x=np.mgrid[0:n,0:n]/n
    def noise(lo,hi,p=1.2,st=(1,1)):
        f=np.fft.fftfreq(n)*n;q=np.hypot(f[:,None]*st[0],f[None]*st[1]);A_=np.where((q>=lo)&(q<=hi),1/np.maximum(q,1)**p,0);z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*A_).real;return (z-z.mean())/z.std()
    h=1-y;c=lambda *q:np.array(q,float);t=np.clip(h,0,1)[...,None];a=c(150,92,64)*(1-t)+c(206,176,132)*t
    cl=np.clip(.5+.45*noise(2,14,1.25,(1.8,1)),0,1)[...,None];a=a*(1-.6*cl)+c(214,186,160)*.6*cl;blue=np.clip(noise(2,7,1.2)-.3,0,1)[...,None]*np.clip((h-.25)*2,0,1)[...,None];a=a*(1-.6*blue)+c(104,120,150)*.6*blue
    glow=np.exp(-((x-.5)**2/.02+(h-.72)**2/.03))[...,None];a=a*(1-.75*glow)+c(255,226,160)*.75*glow
    im=Image.fromarray(np.clip(a,0,255).astype('uint8'));d=ImageDraw.Draw(im,'RGBA');C=[(150,48,40),(66,88,130),(176,128,60),(110,90,80),(90,110,80),(190,170,150),(120,50,70)]
    for row in range(5):
        for i in range(46):
            X=(i+rng.uniform(0,1))/46*n;H=.30-.055*row+.05*abs(X/n-.5)*2;Y=(1-H)*n;w=rng.uniform(13,20);l=rng.uniform(70,110);k=C[rng.integers(7)];s=rng.uniform(.65,1.05);k=tuple(int(q*s) for q in k)
            d.polygon([(X-w*.45,Y),(X+w*.45,Y),(X+w,Y+l),(X-w,Y+l)],fill=(*k,225));d.ellipse((X-w*.32,Y-w*.75,X+w*.32,Y+w*.05),fill=(172,126,96,235))
            for q in range(3): u=X+rng.uniform(-w*.6,w*.6);d.line((u*.3+X*.7,Y+4,u,Y+l),fill=(20,12,12,70),width=3)
    im=im.filter(ImageFilter.GaussianBlur(2.6));a=np.asarray(im,float)*(1+.05*noise(20,300,.4)[...,None]);cr=np.exp(-np.abs(noise(3,40,1.1))*22)[...,None];a*=1-.22*cr;Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'p-fresco.png')
if want('clock'):
    n=1024;s=2;I=Image.new('RGB',(n*s,n*s),(24,14,14));d=ImageDraw.Draw(I);K=n*s
    # rosettes in panels, cut out of iron: rings, stars and a mesh of small bows between them
    def ringat(cx,cy,R_,w,c): d.ellipse((cx-R_,cy-R_,cx+R_,cy+R_),outline=c,width=w)
    I1,I2,I3=(112,56,42),(136,72,50),(86,42,34)
    for i in range(33):
        for j in range(33): X,Y=i*K/32,j*K/32;ringat(X,Y,K/50,7,I3);ringat(X+K/64,Y+K/64,K/64,6,I3)
    for cx,cy,R_ in((K/2,K/2,K*.36),(0,0,K*.25),(K,0,K*.25),(0,K,K*.25),(K,K,K*.25)):
        d.ellipse((cx-R_,cy-R_,cx+R_,cy+R_),fill=(26,15,15))
        for q,w,c in((1,26,I2),(.86,12,I1),(.62,18,I2),(.3,16,I2),(.14,10,I1)): ringat(cx,cy,R_*q,w,c)
        for k in range(16):
            a0=k*pi/8
            for e in(3,5): b0=a0+e*pi/8;d.line((cx+R_*.86*np.cos(a0),cy+R_*.86*np.sin(a0),cx+R_*.86*np.cos(b0),cy+R_*.86*np.sin(b0)),fill=I1,width=10)
            d.line((cx+R_*.14*np.cos(a0),cy+R_*.14*np.sin(a0),cx+R_*np.cos(a0),cy+R_*np.sin(a0)),fill=I3,width=8);ringat(cx+R_*.74*np.cos(a0),cy+R_*.74*np.sin(a0),R_*.1,8,I2);ringat(cx+R_*.46*np.cos(a0+.2),cy+R_*.46*np.sin(a0+.2),R_*.07,7,I1)
    for q in(0,K): d.line((q,0,q,K),fill=I2,width=54);d.line((0,q,K,q),fill=I2,width=54)
    I=I.resize((n,n),Image.LANCZOS);rng=np.random.default_rng(8);f=np.fft.fftfreq(n)*n;q=np.hypot(f[:,None],f[None])
    nz=lambda lo,hi,p,sy=1.:(lambda z:(z-z.mean())/z.std())(np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*np.where((np.hypot(f[:,None]*sy,f[None])>=lo)&(np.hypot(f[:,None]*sy,f[None])<=hi),1/np.maximum(np.hypot(f[:,None]*sy,f[None]),1)**p,0)).real)
    a=np.asarray(I,float);b=np.clip(nz(2,30,1.),-1,2)[...,None];run=np.clip(nz(4,120,.8,.12)-.6,0,2)[...,None];fi=nz(60,400,.3)[...,None];on=(a.sum(-1,keepdims=True)>110)
    a=a*(1+.14*b+.09*fi)+on*run*np.array([44,16,2.])-(~on)*0;Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'p-rust.png')
    I=Image.new('RGB',(K,K),(226,224,216));d=ImageDraw.Draw(I);c=K/2;ringat(c,c,K*.47,30,(60,42,36));ringat(c,c,K*.36,18,(60,42,36));D_=(40,30,28)
    for k in range(12):
        a0=k*pi/6
        for e in ((-.045,0,.045) if k%3 else (-.07,-.024,.024,.07)): d.line((c+K*.375*np.cos(a0+e),c+K*.375*np.sin(a0+e),c+K*.455*np.cos(a0+e*.9),c+K*.455*np.sin(a0+e*.9)),fill=D_,width=26)
    for k in range(60): a0=k*pi/30;d.line((c+K*.335*np.cos(a0),c+K*.335*np.sin(a0),c+K*.355*np.cos(a0),c+K*.355*np.sin(a0)),fill=D_,width=12)
    for q,l,w in((-pi/2-2*pi*0+2*pi*(9+40/60)/12,.22,40),(-pi/2+2*pi*40/60,.33,26)): d.line((c-K*.05*np.cos(q),c-K*.05*np.sin(q),c+K*l*np.cos(q),c+K*l*np.sin(q)),fill=D_,width=w)
    d.ellipse((c-40,c-40,c+40,c+40),fill=D_);d.rectangle((0,0,K-1,K-1),outline=(96,54,42),width=44);I=I.resize((512,512),Image.LANCZOS);a=np.asarray(I,float);yy=np.mgrid[0:512,0:512][0]/512;st=np.clip(np.interp(np.arange(512),np.arange(0,512,8),np.random.default_rng(2).random(64))-.55,0,1)[None,:,None]*(.2+.8*yy[...,None]);a=a*(1-.35*st*np.array([.5,1,1.3]));Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'p-clockface.png')
    r=Room('clock');U=3.4
    r.box('limestone',-7.6,7.6,0,.5,-7.6,7.6,tint=(.9,.88,.86),sides='xXYzZ',fine=1.5)
    r.surf('limestone',lambda u,v:[0*u,0*u,0*u],1,1,to=(0,1,0)) if False else None
    def tier(h0,h1,y0,y1,mat,tint=(1,1,1),nu=3,m=None):
        for k in range(4):
            c,s=[(1,0),(0,1),(-1,0),(0,-1)][k];q=lambda u,v:h0+(h1-h0)*v
            r.surf(mat,lambda u,v:[c*(2*u-1)*q(u,v)+s*q(u,v),y0+(y1-y0)*v,-s*(2*u-1)*q(u,v)+c*q(u,v)],10,max(2,int((y1-y0)/1.2)),away=(0,(y0+y1)/2,0),uv=(nu,m if m else (y1-y0)/U),tint=tint)
    def edges(h0,h1,y0,y1,w,tint):
        """the angle irons along the corners"""
        for sx in(-1,1):
            for sz in(-1,1):
                f=lambda u,v:h0+(h1-h0)*v
                r.surf('metal',lambda u,v:[sx*(f(u,v)+.05-w*u),y0+(y1-y0)*v,sz*(f(u,v)+.05)],1,8,to=(0,y0,sz*99),tint=tint);r.surf('metal',lambda u,v:[sx*(f(u,v)+.05),y0+(y1-y0)*v,sz*(f(u,v)+.05-w*u)],1,8,to=(sx*99,y0,0),tint=tint)
    tier(6.6,5.3,.5,1.7,'limestone',(.95,.93,.9),6,.6)
    BR=(.55,.3,.26);tier(5.05,3.85,1.7,14.6,'rust',nu=3);edges(5.05,3.85,1.7,14.6,.28,BR);r.box('metal',-4.05,4.05,14.55,14.85,-4.05,4.05,tint=BR,sides='xXyYzZ',fine=1.5);r.box('metal',-5.2,5.2,1.6,1.85,-5.2,5.2,tint=BR,sides='xXYzZ',fine=1.5)
    for sx in(-1,1):
        for sz in(-1,1): r.lathe('metal',[(.16,14.85),(.1,15.0),(.2,15.25),(.05,15.5),(0,15.95)],(sx*3.85,0,sz*3.85),8,tint=BR)
    tier(3.25,2.95,14.85,29.6,'rust',nu=2);edges(3.25,2.95,14.85,29.6,.22,BR);r.box('metal',-3.12,3.12,29.5,29.8,-3.12,3.12,tint=BR,sides='xXyYzZ',fine=1.5)
    tier(3.0,3.0,29.8,35.6,'face',nu=1,m=1);r.box('metal',-3.14,3.14,35.55,35.95,-3.14,3.14,tint=BR,sides='xXyYzZ',fine=1.5);tier(3.05,.05,35.95,41.2,'gold',(1.1,1.0,.8),3,2.4)
    for k in range(4):
        c,s=[(1,0),(0,1),(-1,0),(0,-1)][k]
        for i in range(-6,7): e=i/6.5;q=lambda v:3.12*(1-v)*1.0+.05*v;r.surf('metal',lambda u,v:[c*(e*q(v)+.05*(2*u-1)*(1-v))+s*(q(v)+.03),35.95+5.25*v,-s*(e*q(v)+.05*(2*u-1)*(1-v))+c*(q(v)+.03)],1,2,away=(0,30,0),tint=(1.1,.8,.4))
    r.lathe('metal',[(.06,41.1),(.03,42.6),(0,42.7)],(0,0,0),6,tint=(1.1,.8,.4));r.write()
