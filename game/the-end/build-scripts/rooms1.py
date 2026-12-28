"""python3 -I rooms1.py: the lane of the medina, the kitchen and the shaft with the ladder"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
import random
pi=np.pi;rnd=random.Random(4)
WHITE=(1.12,1.14,1.16);BLUE=(.2,.46,.92);DARK=(.36,.33,.33)
def arch(r,mat,z0,z1,R,S,w,to,n=16,**k):
    """the inner side of an arch across the lane"""
    r.surf(mat,lambda u,v:[-R*np.cos(pi*u),S+R*np.sin(pi*u),z0+(z1-z0)*v],n,max(1,int(abs(z1-z0))),to=to,**k)
# -- the medina: covered from z=3 to -34, open to the gate at -58
r=Room('medina');W=2.5
r.quad('slabs',(-W-1.6,0,3),(W+1.6,0,3),(W+1.6,0,-64),(-W-1.6,0,-64),to=(0,3,-20),fine=1.2)
r.wall(-6,6,-.5,0,-66,4)
def front(sd,x,z0,z1,top,opening,mat,tint,base=True):
    """a wall along the lane between z0 and z1 with one opening (z, half width, height)"""
    t=(0,2,(z0+z1)/2)
    if opening is None: r.quad(mat,(x,0,z0),(x,0,z1),(x,top,z1),(x,top,z0),to=t,fine=.8,tint=tint);return
    c,h,H=opening
    for a,b in((z0,c+h),(c-h,z1)):
        if abs(a-b)>.02: r.quad(mat,(x,0,a),(x,0,b),(x,top,b),(x,top,a),to=t,fine=.7,tint=tint)
    r.quad(mat,(x,H,c+h),(x,H,c-h),(x,top,c-h),(x,top,c+h),to=t,fine=.7,tint=tint)
GOODS=[(1.1,.35,.25),(1.1,.8,.25),(.3,.7,.75),(.95,.6,.7),(.55,.75,.35),(1.1,1,.85),(.75,.35,.2),(.4,.35,.8)]
def shop(sd,z,kind):
    """a recess with a counter and shelves"""
    x0,x1=sd*W,sd*(W+1.5);h,H=1.25,2.5;mid=(sd*(W+.7),1.2,z);lo,hi=min(x0,x1),max(x0,x1)
    r.quad('plaster',(x1,0,z+h),(x1,0,z-h),(x1,H,z-h),(x1,H,z+h),to=mid,tint=(.75,.62,.5));r.quad('plaster',(x0,H,z+h),(x0,H,z-h),(x1,H,z-h),(x1,H,z+h),to=mid,tint=(.6,.5,.45))
    for e in(-1,1): r.quad('plaster',(x0,0,z+e*h),(x1,0,z+e*h),(x1,H,z+e*h),(x0,H,z+e*h),to=mid,tint=(.7,.58,.48))
    r.box('wood',min(x0-sd*.12,x0+sd*.45),max(x0-sd*.12,x0+sd*.45),0,.86,z-h+.05,z+h-.05,tint=(.9,.72,.6),sides='xXYzZ')
    for q in(1.15,1.62,2.08): r.box('wood',min(x1,x1-sd*.32),max(x1,x1-sd*.32),q,q+.03,z-h,z+h,sides='xXyY',tint=(.9,.75,.6))
    for q in(.86,1.18,1.65,2.11):
        k=z-h+.1
        while k<z+h-.12:
            w=rnd.uniform(.07,.2) if kind!='cloth' else rnd.uniform(.2,.32);a=rnd.uniform(.12,.34) if kind!='gold' else rnd.uniform(.06,.16);x=(x0+sd*rnd.uniform(.05,.3)) if q==.86 else x1-sd*.17;c=rnd.choice(GOODS) if kind=='cloth' else rnd.choice(GOODS[1:5]) if kind=='perfume' else (1.15,.85,.35) if kind=='gold' else rnd.choice([(.75,.6,.45),(1,.85,.6),(.5,.5,.55)])
            if kind=='perfume': r.lathe('gold' if rnd.random()<.3 else 'plaster',[(w*.4,q),(w*.42,q+a*.6),(w*.14,q+a*.75),(w*.14,q+a)],(x,0,k),7,tint=c)
            else: r.box('gold' if kind=='gold' else 'plaster',x-.08,x+.08,q,q+a,k-w/2,k+w/2,tint=c,fine=2,sides='xXYzZ')
            k+=w+rnd.uniform(.03,.14)
    # the leaves of the shutters, blue, laid back against the wall
    for e in(-1,1): r.box('wood',min(x0-sd*.06,x0),max(x0-sd*.06,x0),.1,H-.05,z+e*(h+.42)-.36,z+e*(h+.42)+.36,tint=BLUE,sides='xXyYzZ')
    r.box('limestone',min(x0-sd*.05,x0),max(x0-sd*.05,x0),H,H+.16,z-h-.12,z+h+.12,sides='xXyYzZ')
def door(sd,z,tint=BLUE):
    x=sd*W;R=.62;S=1.75
    r.box('limestone',min(x-sd*.07,x),max(x-sd*.07,x),0,S,z-R-.2,z-R,sides='xXyYzZ',tint=(1.05,1.02,.95));r.box('limestone',min(x-sd*.07,x),max(x-sd*.07,x),0,S,z+R,z+R+.2,sides='xXyYzZ',tint=(1.05,1.02,.95))
    r.surf('limestone',lambda u,v:[x-sd*.07,S+(R+.2*v)*np.sin(pi*u),z+(R+.2*v)*np.cos(pi*u)],14,1,to=(0,S,z),uv=(2,.2))
    r.surf('wood',lambda u,v:[x-sd*.03,(S+R*np.sin(pi*u))*v,z+R*np.cos(pi*u)],14,3,to=(0,1,z),uv=(1.2,2.2),tint=tint)
    for q in range(9): r.lathe('metal',[(.02,-.01),(.0,.02)],(x-sd*.05,.5+.3*(q//3),z-.3+.3*(q%3)),6,tint=(.2,.2,.2))
KIND=['clock','perfume','cloth','perfume','gold','gold','cloth','perfume']
for i in range(9):
    z1=3-4*i-0.0;z0=z1-4;c=(z0+z1)/2
    for sd in(-1,1):
        o=(sd==1 and i<8) or (sd==-1 and i in(1,2,3,5,6,7));front(sd,sd*W,z1,z0,3.1,(c,1.25,2.5) if o else None,'plaster',(1.05,1.02,.96))
        if o: shop(sd,c,KIND[i%8] if sd==1 else KIND[(i+3)%8])
        elif i in(0,4,8) : door(sd,c)
        # the rib
        r.box('limestone',min(sd*W,sd*(W-.22)),max(sd*W,sd*(W-.22)),0,3.1,z0-.18,z0+.18,sides='xXzZ')
    # the vault, with a hole for the light in every other bay
    hole=i%2==1;f=lambda u,v,z1=z1,z0=z0:[-W*np.cos(pi*u),3.1+W*.8*np.sin(pi*u),z1+(z0-z1)*v]
    r.surf('plaster',f,18,8,to=(0,2.5,c),tint=(1.04,1,.94),cut=(lambda q,c=c:(np.abs(q[:,0])<.75)&(np.abs(q[:,2]-c)<.8)) if hole else None)
    r.surf('limestone',lambda u,v,z0=z0:[-(W-.22)*np.cos(pi*u),3.1+(W*.8-.22)*np.sin(pi*u),z0-.18+.36*v],18,1,to=(0,3,z0),uv=(4,.3))
    for e in(-.18,.18): r.surf('limestone',lambda u,v,z0=z0,e=e:[-(W-.22*v)*np.cos(pi*u),3.1+(W*.8-.22*v)*np.sin(pi*u),z0+e],18,1,to=(0,3,z0+e*30),uv=(4,.2))
r.quad('plaster',(-W,0,3),(W,0,3),(W,5.2,3),(-W,5.2,3),to=(0,2,0),tint=(.8,.75,.7));r.wall(-3,3,0,4,2.9,3.4)
# the open lane: white houses, blue doors, small windows with a grille
z=-33
for i,l in enumerate((7,6,6,6)):
    for sd in(-1,1):
        top=[5.2,6.4,4.6,5.8][(i+(sd>0))%4];front(sd,sd*W,z,z-l,top,None,'plaster',WHITE);r.box('plaster',min(sd*W,sd*(W+.4)),max(sd*W,sd*(W+.4)),top,top+.25,z-l,z,sides='xXYzZ',tint=WHITE)
        r.quad('plaster',(sd*(W+.0),0,z-l),(sd*(W+3),0,z-l),(sd*(W+3),top,z-l),(sd*(W+0),top,z-l),to=(0,1,z-l-9),tint=WHITE);door(sd,z-l*(.32 if sd>0 else .66),BLUE if (i+sd)%3 else (.2,.55,.4))
        x=sd*W;q=z-l*(.72 if sd>0 else .28);r.quad('wood',(x-sd*.02,2.9,q-.45),(x-sd*.02,2.9,q+.45),(x-sd*.02,4,q+.45),(x-sd*.02,4,q-.45),to=(0,3,q),tint=BLUE)
        for k in range(6): r.box('metal',min(x-sd*.16,x-sd*.13),max(x-sd*.16,x-sd*.13),2.85,4.05,q-.45+k*.18-.012,q-.45+k*.18+.012,tint=(.1,.22,.5),fine=3)
        r.box('limestone',min(x-sd*.2,x),max(x-sd*.2,x),2.76,2.86,q-.55,q+.55,sides='xXyYzZ',tint=(1.1,1.1,1.05))
    z-=l
r.box('plaster',-W-.02,W+.02,5.2,5.9,-33.2,-32.8,sides='xXyYzZ',tint=WHITE)
r.quad('plaster',(-W,3.1,-33.02),(W,3.1,-33.02),(W,5.4,-33.02),(-W,5.4,-33.02),to=(0,3,-60),tint=WHITE,cut=lambda c:np.abs(c[:,0])**2/(W*W)+((c[:,1]-3.1)/(W*.8))**2<1)
# the gate
Z=-58;R=1.95;S=3.2
for e,to in((0,(0,3,0)),(-2.2,(0,3,-99))):
    for sd in(-1,1): r.quad('limestone',(sd*R,0,Z+e),(sd*9,0,Z+e),(sd*9,9,Z+e),(sd*R,9,Z+e),to=to)
    r.surf('limestone',lambda u,v:[-R*np.cos(pi*u),(S+R*np.sin(pi*u))*(1-v)+9*v,Z+e+0*u],18,6,to=to)
r.surf('limestone',lambda u,v:[-R*np.cos(pi*u),S+R*np.sin(pi*u),Z-2.2*v],18,3,to=(0,2,Z-1),uv=(4,1))
for sd in(-1,1): r.quad('limestone',(sd*R,0,Z),(sd*R,0,Z-2.2),(sd*R,S,Z-2.2),(sd*R,S,Z),to=(0,2,Z-1));r.wall(sd*2.45-.5+0,sd*2.45+.5,0,5,Z-2.4,Z)
for i in range(9): r.box('limestone',-8.6+i*2,-7.6+i*2,9,9.9,Z-1.4,Z,sides='xXYzZ')
for sd in(-1,1): r.wall(sd*(W+.35)-.45,sd*(W+.35)+.45,0,5,-58,3)
# cloth hung across the lane, and cables
for i,zz in enumerate((-37,-44,-51)): r.surf('plaster',lambda u,v,zz=zz:[-W+2*W*u,4.3-.45*np.sin(pi*u)+.0*v,zz-1.1+2.2*v],14,3,to=(0,9,zz),tint=[(1.1,.5,.3),(.95,.85,.6),(.4,.6,.9)][i]);r.surf('plaster',lambda u,v,zz=zz:[-W+2*W*u,4.29-.45*np.sin(pi*u)+.0*v,zz-1.1+2.2*v],14,3,to=(0,-9,zz),tint=[(1.1,.5,.3),(.95,.85,.6),(.4,.6,.9)][i])
r.write()
# -- the kitchen
k=Room('kitchen');X,Z0,Z1,H=2.5,2.3,-2.4,2.75;m=(0,1.3,0)
k.quad('floor',(-X,0,Z0),(X,0,Z0),(X,0,Z1),(-X,0,Z1),to=m,fine=.5);k.wall(-3,3,-.5,0,-3,3);k.quad('plaster',(-X,H,Z0),(X,H,Z0),(X,H,Z1),(-X,H,Z1),to=m,tint=WHITE)
C=(1.05,1.0,.86)
for sd in(-1,1): k.quad('plaster',(sd*X,0,Z0),(sd*X,0,Z1),(sd*X,H,Z1),(sd*X,H,Z0),to=m,tint=C);k.wall(sd*(X+.2)-.2,sd*(X+.2)+.2,0,3,-3,3)
k.quad('plaster',(-X,0,Z0),(X,0,Z0),(X,H,Z0),(-X,H,Z0),to=m,tint=C);k.wall(-3,3,0,3,Z0,Z0+.4);k.wall(-3,3,0,3,-2.3,-1.72)
w0,w1,y0,y1=-.75,.75,1.12,2.2
for a in((-X,0,w0,H),(w1,0,X,H),(w0,0,w1,y0),(w0,y1,w1,H)): k.quad('plaster',(a[0],a[1],Z1),(a[2],a[1],Z1),(a[2],a[3],Z1),(a[0],a[3],Z1),to=m,tint=C,fine=.4)
for x in(w0-.05,-.025,w1): k.box('wood',x,x+.05,y0,y1,Z1-.05,Z1+.02,tint=(.35,.6,1),fine=2)
k.box('limestone',w0-.12,w1+.12,y0-.05,y0,Z1-.1,Z1+.22,tint=(1.1,1.1,1.1),fine=1);k.box('wood',w0-.05,w1+.05,y1,y1+.05,Z1-.05,Z1+.02,tint=(.35,.6,1),fine=2)
# tiles behind the worktop, the worktop, doors, a sink, a stove
k.box('plaster',-X,X,0,.86,Z1,Z1+.58,tint=(.92,.95,.98),sides='XYZ',fine=.4);k.box('limestone',-X,X,.86,.9,Z1,Z1+.62,tint=(.8,.8,.82),sides='yYZ',fine=.4)
for i in range(6): x=-X+.06+i*.82;k.box('wood',x,x+.76,.1,.8,Z1+.58,Z1+.6,tint=(.32,.56,.95),sides='xXyYZ',fine=1);k.box('metal',x+.62,x+.65,.4,.55,Z1+.6,Z1+.63,fine=1)
k.box('metal',.35,.95,.895,.905,Z1+.1,Z1+.5,tint=(.75,.75,.8),fine=1);k.lathe('metal',[(.014,.9),(.014,1.14)],(.65,0,Z1+.09),8);k.box('metal',.636,.664,1.12,1.145,Z1+.08,Z1+.26,fine=1)
for x in(-1.7,-1.35): k.lathe('metal',[(.12,.905),(.12,.925),(.02,.925)],(x,0,Z1+.3),14,tint=(.18,.18,.2))
k.lathe('metal',[(.05,.925),(.075,.93),(.06,1.03),(.045,1.09),(.05,1.12)],(-1.7,0,Z1+.3),12,tint=(1.1,.8,.4))
# the table and two chairs, a shelf with jars, a fridge
k.lathe('wood',[(.0,.745),(.55,.745),(.56,.725),(.55,.7),(.05,.69)],(0,0,-.35),24,tint=(1,.9,.8));k.lathe('wood',[(.05,.7),(.05,.12),(.3,.03),(.31,0)][::-1],(0,0,-.35),12,tint=(.9,.8,.7));k.wall(-.5,.5,0,.75,-.85,.15)
def chair(x,z,s):
    for a in(-.19,.19):
        for b in(-.19,.19): k.box('wood',x+a-.018,x+a+.018,0,.45,z+b-.018,z+b+.018,fine=2,tint=(.8,.7,.6))
    k.box('wood',x-.22,x+.22,.44,.47,z-.22,z+.22,fine=1);q=x+s*.21
    for b in(-.19,.19): k.box('wood',q-.016,q+.016,.47,.95,z+b-.016,z+b+.016,fine=2)
    k.box('wood',q-.014,q+.014,.78,.93,z-.2,z+.2,fine=1);k.box('wood',q-.014,q+.014,.58,.66,z-.2,z+.2,fine=1)
chair(.85,-.35,1);chair(-.85,-.35,-1)
for y in(1.5,1.85): k.box('wood',-X,-X+.24,y,y+.03,-.9,.9,fine=.6,tint=(.9,.8,.7))
for i in range(9): z=-.78+i*.19;k.lathe('plaster' if i%3 else 'metal',[(.045,1.53+.35*(i%2)),(.05,1.6+.35*(i%2)),(.03,1.66+.35*(i%2))],(-X+.12,0,z),9,tint=rnd.choice(GOODS))
k.box('plaster',X-.68,X,0,1.75,.5,1.15,tint=(1.15,1.15,1.15),fine=.5,sides='xYzZ');k.wall(X-.7,X,0,1.8,.45,1.2);k.box('metal',X-.7,X-.68,1,1.35,.58,.61,fine=1)
# the photograph of their mother
k.box('wood',X-.03,X,1.4,1.82,-.62,-.28,fine=1,tint=(.6,.45,.35),sides='xyYzZ')
k.write()
# -- small things of their own: the cup, the pot with basil, an envelope, a photograph
# -- the shaft with the ladder of bronze
s=Room('shaft');H=30
s.surf('rock',lambda u,v:[(4.4+.5*np.sin(u*2*pi*3+v*9))*np.sin(u*2*pi),-1+(H+3)*v,2+(4.4+.4*np.sin(u*2*pi*4+v*7))*np.cos(u*2*pi)],40,44,to=(0,12,2),uv=(7,9),rough=.55,seed=3)
s.quad('rock',(-6,0,8),(6,0,8),(6,0,-5),(-6,0,-5),to=(0,5,2),rough=.05);s.wall(-6,6,-.5,0,-5,8)
for sd in(-1,1): s.box('metal',sd*1.15-.05,sd*1.15+.05,0,H,-.06,.06,fine=1.5,tint=(1.15,.78,.42))
for i in range(int(H/.42)): s.box('metal',-1.12,1.12,.42*i+.36,.42*i+.41,-.028,.028,fine=1.2,tint=(1.1,.74,.4))
s.write()
b=Room('blades')
# one row of blades that reaches from the left rail to the middle; turned round it comes from the right
for i,(y,l,t) in enumerate(((0,1.25,.1),(.16,1.05,-.12),(-.15,1.1,.18))):
    b.surf('metal',lambda u,v,y=y,l=l,t=t:[-1.5+l*u,y+t*u+(.055*(1-u**3))*(v*2-1),.14+.0*v],8,2,to=(0,y,9),tint=(.9,.9,1));b.surf('metal',lambda u,v,y=y,l=l,t=t:[-1.5+l*u,y+t*u+(.055*(1-u**3))*(v*2-1),.13+.0*v],8,2,to=(0,y,-9),tint=(.9,.9,1))
b.box('metal',-1.62,-1.42,-.22,.22,.06,.2,tint=(.5,.38,.3),fine=1);b.write()
v=Room('serpent')
def tube(u,w):
    a=u*2.6*pi;R=1.5-.35*u;c=np.stack([R*np.cos(a),.16+.2*np.maximum(0,u-.75)*4*.6+0*a,1.7+R*.75*np.sin(a)],0);d=.17*(np.minimum(1,u*7)**.7)*(1-.35*np.maximum(0,u-.9)*10*.5)
    n=np.stack([np.cos(a),0*a,np.sin(a)*.9]);return [c[0]+d*(n[0]*np.cos(2*pi*w)),np.maximum(.01,c[1]+d*np.sin(2*pi*w)),c[2]+d*n[2]*np.cos(2*pi*w)]
v.surf('rock',tube,110,12,away=(0,-3,1.7),uv=(22,1),tint=(.42,.62,.5));P=np.array([float(q) for q in np.array(tube(np.array(1.),np.array(0.)))])
v.lathe('rock',[(.02,-.02),(.2,.03),(.27,.12),(.22,.24),(.0,.29)],(0,0,.55),14,tint=(.45,.66,.52));v.write()
o=Room('cup');o.lathe('metal',[(.0,0),(.03,.002),(.034,.01),(.042,.085),(.045,.09),(.041,.088),(.031,.014),(.0,.012)],(0,0,0),20,tint=(1,1,1.02));o.write()
q=Room('basil');q.lathe('limestone',[(.0,0),(.07,0),(.095,.14),(.1,.15),(.085,.14),(.0,.13)],(0,0,0),16,tint=(1.1,.55,.35))
for i in range(130):
    a,h,R=rnd.uniform(0,2*pi),rnd.uniform(.17,.36),rnd.uniform(.0,.12);c=np.array([R*np.cos(a),h,R*np.sin(a)]);d=np.array([np.cos(a+.6),rnd.uniform(-.2,.5),np.sin(a+.6)])*.035;e=np.array([-d[2],0,d[0]])*.6
    q.quad('plaster',c-e,c+d,c+e,c-d,to=c+np.array([0,1,0]),tint=(.2,rnd.uniform(.42,.62),.16),fine=1);q.quad('plaster',c-e,c+d,c+e,c-d,to=c-np.array([0,1,0]),tint=(.14,.34,.12),fine=1)
q.write()
