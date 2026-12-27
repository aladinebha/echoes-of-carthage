"""The church: three naves, round arches, a barrel vault, an apse of gold. The door is behind z=5, the altar at z=-33, metres. python3 -I church.py"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
r=Room('church');pi=np.pi;Z0,Z1=5,-32;MID=(0,4,-14)
# floors
r.quad('floor',(-9.5,0,Z0),(9.5,0,Z0),(9.5,0,Z1),(-9.5,0,Z1),to=MID,fine=.8,cut=lambda c:(np.abs(c[:,0]+7.3)<.8)&(c[:,2]<-31.2)*0>0);r.wall(-10,10,-.5,0,-32.4,6)
for i,(w,z) in enumerate(((3.9,-26),(3.6,-26.4),(3.3,-26.8))): r.box('floor',-w,w,.15*i,.15*(i+1),-37,z,solid=True,sides='xXYZ')
# arcades
BAYS=[4-4*i for i in range(9)];R,S,TOP,T=1.6,5.0,10.5,.38
for sd in(-1,1):
    for z in [q-4 for q in BAYS][:-1]:
        at=(sd*5,0,z);r.box('limestone',at[0]-.5,at[0]+.5,0,.32,z-.5,z+.5);r.lathe('limestone',[(.48,.32),(.48,.44),(.4,.52),(.36,.6),(.33,4.2),(.36,4.26),(.36,4.34)],at,18,tint=(1,.96,.9))
        r.lathe('limestone',[(.36,4.34),(.44,4.56),(.56,4.76)],at,18);r.box('limestone',at[0]-.56,at[0]+.56,4.76,5.0,z-.56,z+.56,sides='xXyYzZ');r.wall(at[0]-.45,at[0]+.45,0,5,z-.45,z+.45)
    for zc in [b-2 for b in BAYS]:
        zc=min(zc,2) if zc>2 else zc;a=lambda u:pi*(1-u)
        for x,to in((sd*(5-T),0),(sd*(5+T),sd*20)):
            r.surf('plaster',lambda u,v:[x,(S+R*np.sin(a(u)))*(1-v)+TOP*v,zc+R*np.cos(a(u))],16,8,to=(to,6,zc))
            for e in(-1,1): r.quad('plaster',(x,S,zc+e*R),(x,S,zc+e*2),(x,TOP,zc+e*2),(x,TOP,zc+e*R),to=(to,6,zc))
        r.surf('limestone',lambda u,v:[sd*(5+T*(2*v-1)),S+R*np.sin(a(u)),zc+R*np.cos(a(u))],16,2,to=(sd*5,S,zc),uv=(3,.4))
        for e in(-1,1): r.quad('limestone',(sd*(5-T),S,zc+e*R),(sd*(5+T),S,zc+e*R),(sd*(5+T),S,zc+e*2),(sd*(5-T),S,zc+e*2),to=(sd*5,0,zc))
        # a lighter round the arch, and the window above
        for q0,q1 in((R,R+.22),): r.surf('limestone',lambda u,v:[sd*(5-T-.05),S+(q0+(q1-q0)*v)*np.sin(a(u)),zc+(q0+(q1-q0)*v)*np.cos(a(u))],16,1,to=(0,6,zc),uv=(3,.12))
        X=sd*(5-T-.03);r.quad('glass',(X,7.5,zc-.62),(X,7.5,zc+.62),(X,9.7,zc+.62),(X,9.7,zc-.62),to=(0,8,zc),fine=9,uv=(1,1))
        for z2 in(zc-.72,zc+.62): r.box('limestone',min(X,X-sd*.09),max(X,X-sd*.09),7.4,9.7,z2,z2+.1)
        r.box('limestone',min(X,X-sd*.16),max(X,X-sd*.16),7.28,7.42,zc-.85,zc+.85,sides='xXyYzZ')
        # the wall of the side nave
        X=sd*9.47;r.quad('glass',(X,2.6,zc-.75),(X,2.6,zc+.75),(X,5.6,zc+.75),(X,5.6,zc-.75),to=(0,4,zc),fine=9,uv=(1,1))
        for z2 in(zc-.87,zc+.75): r.box('limestone',min(X,X-sd*.1),max(X,X-sd*.1),2.5,5.6,z2,z2+.12)
        r.box('limestone',min(X,X-sd*.2),max(X,X-sd*.2),2.34,2.5,zc-1,zc+1,sides='xXyYzZ')
    r.box('limestone',min(sd*(5-T),sd*(5+T)),max(sd*(5-T),sd*(5+T)),0,TOP,4,Z0,sides='xXz',solid=True)
    r.box('limestone',min(sd*4.45,sd*4.62),max(sd*4.45,sd*4.62),6.95,7.12,Z1,Z0,sides='xXyY')
    r.quad('plaster',(sd*9.5,1.1,Z0),(sd*9.5,1.1,Z1),(sd*9.5,7.6,Z1),(sd*9.5,7.6,Z0),to=(0,3,-14));r.quad('limestone',(sd*9.46,0,Z0),(sd*9.46,0,Z1),(sd*9.46,1.1,Z1),(sd*9.46,1.1,Z0),to=(0,3,-14))
    r.box('limestone',min(sd*9.5,sd*9.38),max(sd*9.5,sd*9.38),1.06,1.18,Z1,Z0,sides='xXyY')
    r.quad('wood',(sd*5.38,7.6,Z0),(sd*9.5,7.6,Z0),(sd*9.5,7.6,Z1),(sd*5.38,7.6,Z1),to=(sd*7,0,-14),tint=(.8,.75,.7))
    for z in range(4,-32,-2): r.box('wood',min(sd*5.38,sd*9.5),max(sd*5.38,sd*9.5),7.3,7.6,z-.13,z+.13,sides='yzZ',tint=(.8,.75,.7))
    r.wall(min(sd*9.5,sd*10.5),max(sd*9.5,sd*10.5),0,4,-33,6)
# the vault, with a rib on every column
r.surf('plaster',lambda u,v:[4.62*np.cos(pi*u),TOP+4.62*np.sin(pi*u),Z0+(Z1-Z0)*v],22,46,to=(0,TOP,-14),uv=(5,12.3))
for z in [4-4*i for i in range(10)]:
    for z2,to in((z+.22,(0,TOP,z+9)),(z-.22,(0,TOP,z-9))): r.surf('limestone',lambda u,v:[(4.42+.2*v)*np.cos(pi*u),TOP+(4.42+.2*v)*np.sin(pi*u),z2],22,1,to=to,uv=(6,.1))
    r.surf('limestone',lambda u,v:[4.42*np.cos(pi*u),TOP+4.42*np.sin(pi*u),z-.22+.44*v],22,1,to=(0,TOP,z),uv=(6,.22))
    for sd in(-1,1): r.box('limestone',min(sd*4.62,sd*4.42),max(sd*4.62,sd*4.42),7.12,TOP,z-.22,z+.22)
r.box('limestone',-4.62,-4.5,TOP-.1,TOP+.08,Z1,Z0,sides='Xy');r.box('limestone',4.5,4.62,TOP-.1,TOP+.08,Z1,Z0,sides='xy')
# the wall with the door behind the player
r.quad('plaster',(-9.5,0,Z0),(9.5,0,Z0),(9.5,TOP,Z0),(-9.5,TOP,Z0),to=MID);r.surf('plaster',lambda u,v:[4.62*(1-2*u),TOP+v*np.sqrt(np.maximum(0,1-(1-2*u)**2))*4.62,Z0],16,6,to=MID)
r.box('limestone',-1.9,1.9,0,4.6,Z0-.12,Z0,sides='xXYZ'+'z');r.box('wood',-1.5,1.5,0,4.2,Z0-.2,Z0-.1,sides='xXYz');r.wall(-10,10,0,4,Z0-.2,Z0+1)
# the wall in front, open to the apse, and in the left side nave the low door that leads down
A=4.2;SP=6.2;DX,DW,DH=-7.3,.85,2.2
r.surf('plaster',lambda u,v:[A*np.cos(pi*(1-u)),(SP+A*np.sin(pi*u))*(1-v)+15.3*v,Z1],24,8,to=MID,cut=lambda c:np.hypot(c[:,0],np.maximum(c[:,1]-TOP,0))>4.62)
for sd in(-1,1): r.quad('plaster',(sd*A,0,Z1),(sd*5.2,0,Z1),(sd*5.2,TOP,Z1),(sd*A,TOP,Z1),to=MID)
r.surf('limestone',lambda u,v:[(A+.35*v)*np.cos(pi*u),SP+(A+.35*v)*np.sin(pi*u),Z1+.06],24,1,to=MID,uv=(7,.18))
r.quad('plaster',(5.2,0,Z1),(9.5,0,Z1),(9.5,7.6,Z1),(5.2,7.6,Z1),to=MID)
r.quad('plaster',(-9.5,0,Z1),(DX-DW,0,Z1),(DX-DW,7.6,Z1),(-9.5,7.6,Z1),to=MID);r.quad('plaster',(DX+DW,0,Z1),(-5.2,0,Z1),(-5.2,7.6,Z1),(DX+DW,7.6,Z1),to=MID)
r.surf('plaster',lambda u,v:[DX+DW*np.cos(pi*(1-u)),(DH+DW*np.sin(pi*u))*(1-v)+7.6*v,Z1],14,8,to=MID)
r.surf('limestone',lambda u,v:[DX+(DW+.3*v)*np.cos(pi*u),DH+(DW+.3*v)*np.sin(pi*u),Z1+.08],14,1,to=MID,uv=(2,.15));r.surf('limestone',lambda u,v:[DX+(DW+.3)*np.cos(pi*u),DH+(DW+.3)*np.sin(pi*u),Z1+.08*v],14,1,away=(DX,DH,Z1),uv=(2,.05))
for sd in(-1,1): x=sorted((DX+sd*DW,DX+sd*(DW+.3)));r.box('limestone',x[0],x[1],0,DH,Z1,Z1+.08)
r.wall(-10,DX-DW,0,4,-33,Z1);r.wall(DX+DW,-A,0,4,-33,Z1);r.wall(A,10,0,4,-33,Z1)
# behind it: a few steps, and the dark
for i in range(9): r.box('slabs',DX-DW,DX+DW,-.18*(i+1)-1,-.18*(i+1)+.0,Z1-.35-.3*(i+1),Z1-.35-.3*i,sides='Yz');r.wall(DX-DW,DX+DW,-.18*(i+1)-1,-.18*(i+1),Z1-.35-.3*(i+1),Z1-.35-.3*i)
r.box('slabs',DX-DW,DX+DW,-.5,0,Z1-.35,Z1,sides='Y');r.wall(DX-DW,DX+DW,-.5,0,Z1-.35,Z1)
for sd in(-1,1): X=DX+sd*DW;r.quad('limestone',(X,-3,Z1),(X,-3,Z1-3.4),(X,DH,Z1-3.4),(X,DH,Z1),to=(DX,0,-33));r.wall(min(X,X+sd*.4),max(X,X+sd*.4),-3,3,Z1-3.6,Z1)
r.surf('limestone',lambda u,v:[DX+DW*np.cos(pi*u),DH+DW*np.sin(pi*u),Z1-3.4*v],12,6,to=(DX,DH,-33),uv=(1.4,1.7))
# the apse
r.surf('limestone',lambda u,v:[A*np.cos(pi*u),SP*v,Z1-A*np.sin(pi*u)],24,10,to=(0,3,-32),uv=(6,3));r.surf('gold',lambda u,v:[A*np.cos(pi*u)*np.cos(pi/2*v),SP+A*np.sin(pi/2*v),Z1-A*np.sin(pi*u)*np.cos(pi/2*v)],28,14,to=(0,SP,-32),uv=(9,4.4))
r.surf('limestone',lambda u,v:[(A-.12)*np.cos(pi*u),SP-.1+.2*v,Z1-(A-.12)*np.sin(pi*u)],24,1,to=(0,3,-32),uv=(6,.1));r.wall(-5,5,0,4,-37.5,-36.1);r.wall(-5.2,-3.2,0,4,-37,-34.6);r.wall(3.2,5.2,0,4,-37,-34.6)
r.box('limestone',-1.25,1.25,.45,1.38,-34.3,-33.4,solid=True);r.box('floor',-1.4,1.4,1.38,1.48,-34.45,-33.25,sides='xXyYzZ')
r.box('wood',-.07,.07,3.0,5.4,-36.05,-35.95);r.box('wood',-.6,.6,4.4,4.54,-36.05,-35.95,sides='xXyYzZ')
# benches
for sd in(-1,1):
    for z in np.arange(-10,-25,-1.35):
        x=sorted((sd*1.25,sd*4.1));r.box('wood',x[0],x[1],.42,.47,z-.2,z+.2,sides='xXyYzZ');r.box('wood',x[0],x[1],.47,.95,z+.2,z+.25);[r.box('wood',q-.04,q+.04,0,.98,z-.24,z+.27) for q in x]
    x=sorted((sd*1.2,sd*4.15));r.wall(x[0],x[1],0,1,-24.4,-9.7)
# the basin at the door
B=(0,0,-5.5);r.lathe('limestone',[(.62,0),(.62,.1),(.5,.16),(.3,.24),(.24,.5),(.34,.66),(.8,.86),(.92,.98),(.92,1.04),(.84,1.05),(.78,.98),(.6,.9),(0,.86)],B,30,tint=(1.05,1,.95));r.wall(-.8,.8,0,1,-6.3,-4.7)
# stands for candles
for x,z in((-2.6,-28.6),(2.6,-28.6),(-1.0,-33.8),(1.0,-33.8)):
    y=.45 if z>-33 else 1.48;h=1.3 if z>-33 else .4;r.lathe('metal',[(.16,0),(.16,.04),(.03,.09),(.025,h),(.09,h+.03),(.09,h+.05)],(x,y,z),10);r.lathe('plaster',[(.035,h+.05),(.035,h+.3),(0,h+.3)],(x,y,z),8)
r.write()
