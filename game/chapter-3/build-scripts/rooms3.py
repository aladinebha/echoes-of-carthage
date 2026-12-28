"""python3 -I rooms3.py: the places of chapter 2: the white village, the grave above the sea, the shore, the temple, and the small things"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
import shape;shape.METRES.update(lime=3,studs=1,lattice=1,setts=2.4)
from shape import *
import random
pi=np.pi;rnd=random.Random(9);only=sys.argv[1:]
WHITE=(1.14,1.15,1.17);BLUE=(.12,.42,.86);SEA=(.1,.3,.45);PINK=[(1.25,.25,.75),(1.2,.35,.85),(1.1,.2,.55)]
want=lambda n:not only or n in only
def leaves(r,c,R,n,colors,size=.09):
    """a hanging cloud of small leaves"""
    for i in range(n):
        d=np.array([rnd.gauss(0,1) for _ in range(3)]);d/=np.linalg.norm(d)+1e-9;p=np.array(c)+d*np.array(R)*rnd.uniform(.55,1);a=rnd.uniform(0,6.3);u=np.array([np.cos(a),rnd.uniform(-.5,.5),np.sin(a)])*size*rnd.uniform(.7,1.4);w=np.array([-u[2],rnd.uniform(-.3,.3)*size,u[0]])
        for s in(1,-1): r.quad('plaster',p-u,p-w,p+u,p+w,to=p+d*s*9,fine=1,tint=rnd.choice(colors))
FISH=[(-.34,.0),(-.24,.1),(-.1,.16),(.05,.14),(.17,.05),(.28,.14),(.28,0),(.28,-.14),(.17,-.05),(.05,-.14),(-.1,-.16),(-.24,-.1),(-.2,.02)]
HAND=[(-.1,-.24),(0,-.26),(.1,-.24),(-.15,-.14),(.15,-.14),(-.26,-.02),(-.31,.07),(-.15,.0),(-.14,.12),(-.13,.24),(-.05,.05),(-.05,.18),(-.05,.31),(.04,.05),(.04,.17),(.04,.29),(.13,.0),(.13,.11),(.13,.21),(.24,-.04),(.28,.04),(0,-.1)]
BIRD=[(-.36,.12),(-.27,.17),(-.18,.17),(-.1,.1),(-.0,.06),(.12,.05),(.24,.09),(.36,.16),(.3,.02),(.18,-.05),(.06,-.1),(-.08,-.1),(-.17,-.02),(-.02,.16),(.06,.24),(-.02,-.19),(.04,-.19)]+[(-.4+.1*i,-.3) for i in range(9)]
def big_door(r,x,sd,z,tint,dots,W=.72,S=1.7):
    """a studded door in a frame of stone; sd is the side of the lane on which it stands"""
    f=x-sd*.05
    for e in(-1,1): r.box('limestone',min(f,x),max(f,x),0,S,z+e*(W+.12)-.12,z+e*(W+.12)+.12,sides='xXyYzZ',tint=(1.1,1.02,.86))
    r.surf('limestone',lambda u,v:[x-sd*.05,S+(W+.24*v)*np.sin(pi*u),z+(W+.24*v)*np.cos(pi*u)],18,1,to=(0,S,z),uv=(3,.24),tint=(1.1,1.02,.86))
    r.surf('lime' if dots else 'studs',lambda u,v:[x-sd*.03,(S+W*np.sin(pi*u))*v,z+W*np.cos(pi*u)],18,6,to=(0,1,z),uv=(1,1),tint=tint)
    for k in(range(22) if dots else ()): g=pi*k/21;r.lathe('metal',[(.02,-.02),(.02,.0),(0,.018)],(x-sd*.04,S+(W-.07)*np.sin(g),z+(W-.07)*np.cos(g)),6,tint=(.06,.06,.07))
    for k in(range(16) if dots else ()): r.lathe('metal',[(.02,-.02),(.02,.0),(0,.018)],(x-sd*.04,.12+(k//2)*.21,z+(W-.07)*(1 if k%2 else -1)),6,tint=(.06,.06,.07))
    r.box('lime',min(x-sd*.055,x-sd*.03),max(x-sd*.055,x-sd*.03),0,S+W-.03,z-.02,z+.02,sides='xXyYzZ',tint=tuple(.6*q for q in tint),fine=2)
    for(a,b) in dots:
        # seen from the lane: right is right
        r.lathe('metal',[(.03,-.03),(.03,.0),(.015,.025),(0,.03)],(x-sd*.045,1.42+b*1.25,z+a*1.25*(-1 if sd<0 else 1)),7,tint=(.06,.06,.07))
    for e in(-1,1): r.lathe('metal',[(.045,-.05),(.05,.0),(.0,.04)],(x-sd*.06,.98,z+e*.12),8,tint=(.9,.65,.3))
def window(r,x,sd,z,y=2.6):
    """a bay of blue lattice that stands out of the wall, on a belly of boards, with a small roof"""
    w,h,d=.52,1.35,.46;o=x-sd*d;m=(x-sd*.2,y+.6,z)
    r.quad('lattice',(o,y,z-w),(o,y,z+w),(o,y+h,z+w),(o,y+h,z-w),to=(0,y+.6,z),uv=(1,1),tint=BLUE)
    for e in(-1,1): r.quad('lattice',(x,y,z+e*w),(o,y,z+e*w),(o,y+h,z+e*w),(x,y+h,z+e*w),away=m,uv=(.45,1),tint=BLUE)
    r.surf('lime',lambda u,v:[x-sd*d*np.sin(pi/2*v),y-.42+.42*(1-np.cos(pi/2*v)),z-w+2*w*u],2,6,to=(0,0,z),tint=BLUE)
    for e in(-1,1): r.surf('lime',lambda u,v:[x-sd*d*u*np.sin(pi/2*v),y-.42+.42*(1-np.cos(pi/2*v)),z+e*w],3,6,to=(x,y,z+e*9),tint=BLUE)
    for q in(y-.02,y+h-.03): r.box('lime',min(o-sd*.04,x),max(o-sd*.04,x),q,q+.07,z-w-.05,z+w+.05,sides='xXyYzZ',tint=(.16,.46,.9))
    r.surf('lime',lambda u,v:[x-sd*(d+.1)*(1-v),y+h+.04+.28*v,z-(w+.1)*(1-.0*v)+2*(w+.1)*u],2,2,to=(0,9,z),tint=(.18,.5,.42))
    for e in(-1,1): r.surf('lime',lambda u,v:[x-sd*(d+.1)*(1-v)*u,y+h+.04+.28*v,z+e*(w+.1)],2,2,to=(x,y+h,z+e*9),tint=(.9,.9,.9))
def cage(r,x,y,z,s=1.):
    """a white cage of wire with a dome, as they hang before the shops there"""
    for k in range(12):
        g=k*pi/6;f=lambda v:np.where(v<.6,1.,np.cos((v-.6)/.4*pi/2));q=lambda u,v:.15*s*f(v)
        r.surf('lime',lambda u,v:[x+q(u,v)*np.cos(g)+.004*(2*u-1)*np.sin(g),y+s*.46*np.where(v<.6,v,.6+.4*np.sin((v-.6)/.4*pi/2)),z+q(u,v)*np.sin(g)-.004*(2*u-1)*np.cos(g)],1,9,away=(x,y+.1,z),tint=(1,1,1))
    for h in(0,.14,.28): r.lathe('lime',[(.152*s,h*s-.006),(.156*s,h*s+.006)],(x,y,z),14,tint=(.25,.5,.9))
    r.lathe('lime',[(.0,-.03),(.15*s,-.03),(.16*s,.0)],(x,y,z),14,tint=(.25,.5,.9));r.box('metal',x-.005,x+.005,y+.46*s,y+.46*s+.35,z-.005,z+.005,fine=3)
if want('village'):
    r=Room('village');W=2.6;L=-46
    r.quad('setts',(-W-.5,0,4),(W+.5,0,4),(W+.5,0,L),(-W-.5,0,L),to=(0,3,-20),fine=1.0,tint=(1,.98,.94));r.wall(-8,8,-.5,0,L-6,5)
    z=4.
    for i,l in enumerate((9,8,8,8,9,8)):
        for sd in(-1,1):
            x=sd*(W+(.0 if (i+(sd>0))%2 else .25));top=[5.6,4.4,6.4,4.9,5.2,3.9][(i*2+(sd>0)*3)%6];r.quad('lime',(x,0,z),(x,0,z-l),(x,top,z-l),(x,top,z),to=(0,2,z-l/2),fine=.7,tint=(1,1,1))
            r.box('lime',min(x-sd*.06,x+sd*.4),max(x-sd*.06,x+sd*.4),top,top+.22,z-l,z,sides='xXyYzZ',tint=(1,1,1))
            for e,to in((z,20),(z-l,-90)): r.quad('lime',(x,0,e),(x+sd*4,0,e),(x+sd*4,top,e),(x,top,e),to=(x,1,to),tint=(1,1,1))
            # the lower band is blue-washed or bare
            r.box('lime',min(x-sd*.02,x),max(x-sd*.02,x),0,.42,z-l,z,sides='xXY',tint=(.62,.78,.98) if (i+sd)%2 else (.98,.95,.9))
            for q in(.22,.78): window(r,x,sd,z-l*q,2.75+.3*(i%2))
        z-=l
    X=lambda sd,i:sd*(W+(.0 if (i+(sd>0))%2 else .25))
    big_door(r,X(-1,2),-1,-17,BLUE,FISH);big_door(r,X(1,3),1,-26,(.95,.74,.22),HAND);big_door(r,X(-1,4),-1,-35,BLUE,BIRD);big_door(r,X(1,1),1,-9.6,BLUE,());big_door(r,X(-1,0),-1,-1.2,(.25,.62,.5),());big_door(r,X(1,5),1,-42.5,BLUE,())
    for sd,z,y in((-1,-12.8,3.9),(1,-20.5,4.3),(-1,-30.8,4.1),(1,-38.2,3.7)):
        x=sd*(W-.12);leaves(r,(x,y,z),(.34,.75,1.4),1100,PINK+[(.25,.55,.2),(.2,.45,.18)],.05);r.lathe('wood',[(.05,0),(.035,y-.4)],(sd*(W-.1),0,z+.5),6,tint=(.6,.5,.4))
    # an arch across the lane with a room above it, buttresses, cages at the wall
    for za,zb in((-19.4,-22.0),(-36.8,-38.0)):
        w=W+.25;top=5.2 if za>-30 else 4.3;S=2.2;A=lambda u:pi*(1-u);H=lambda u:S+1.05*np.sin(pi*u)**.8
        for q,to in((za,20),(zb,-90)): r.surf('lime',lambda u,v:[w*np.cos(A(u)),H(u)*(1-v)+top*v,q+0*u],24,6,to=(0,2,to),tint=(1,1,1))
        r.surf('lime',lambda u,v:[w*np.cos(A(u)),H(u),za+(zb-za)*v],24,4,to=(0,0,(za+zb)/2),tint=(1,1,1));r.box('lime',-w-.3,w+.3,top,top+.2,zb-.08,za+.08,tint=(1,1,1),sides='xXyYzZ')
        for sd in(-1,1): r.box('limestone',min(sd*w,sd*(w-.3)),max(sd*w,sd*(w-.3)),0,S,zb,za,tint=(1,.95,.82),sides='xXYzZ')
        if za>-30:
            for e in(-1,1): r.box('lattice',-.5+e*1.1,.5+e*1.1,3.75,4.75,za-.02,za+.03,sides='xXyYZ',tint=BLUE,fine=1);r.box('lattice',-.5+e*1.1,.5+e*1.1,3.75,4.75,zb-.03,zb+.02,sides='xXyYz',tint=BLUE,fine=1)
    for i,(x,y,z,q) in enumerate(((-2.2,2.15,-8.6,1),(-2.2,2.3,-9.2,.8),(-2.2,2.05,-9.8,1.2),(2.2,2.2,-28.6,1),(2.2,2.35,-29.2,1.25),(2.2,2.15,-29.9,.9))): cage(r,x,y,z,q);r.box('metal',min(x,x*1.2),max(x,x*1.2),y+.46*q+.33,y+.46*q+.35,z-.008,z+.008,fine=3)
    # the cart with the hot pan
    r.box('wood',-2.35,-1.35,.35,.92,-7.7,-5.9,tint=(.4,.65,1.1));r.box('metal',-2.4,-1.3,.92,.95,-7.75,-5.85,tint=(.9,.9,.95));r.lathe('metal',[(.28,.95),(.4,1.08),(.38,1.08),(.27,.99),(0,.99)],(-1.85,0,-6.4),18,tint=(.35,.3,.3));r.wall(-2.6,-1.3,0,1.2,-7.8,-5.8)
    for i in range(12): a=rnd.uniform(0,6.3);r.lathe('gold',[(.055,.0),(.075,.02),(.055,.04),(.03,.02)],(-1.95+.09*(i%4),.955+.04*(i//4),-7.4+.1*(i%3)),10,tint=(1.1,.75,.35))
    for a in(-7.6,-6.0): r.box('wood',-2.38,-2.32,.95,2.5,a-.03,a+.03,fine=2);r.box('wood',-1.38,-1.32,.95,2.5,a-.03,a+.03,fine=2)
    for k in range(6): r.quad('lime',(-2.5,2.6,-7.9+k*.37),(-2.5,2.6,-7.53+k*.37),(-1.1,2.35,-7.53+k*.37),(-1.1,2.35,-7.9+k*.37),to=(-1.8,9,-6.8),tint=(1.2,1.2,1.2) if k%2 else (.2,.45,1),fine=.5);r.quad('lime',(-2.5,2.59,-7.9+k*.37),(-2.5,2.59,-7.53+k*.37),(-1.1,2.34,-7.53+k*.37),(-1.1,2.34,-7.9+k*.37),to=(-1.8,-9,-6.8),tint=(.8,.8,.85),fine=.5)
    # pots, a bench, a cat's place on the sill
    for i,(x,z) in enumerate(((2.25,-4),(2.2,-13.4),(-2.25,-22.5),(2.3,-31),(-2.3,-39.5),(2.25,-45))): r.lathe('limestone',[(0,0),(.17,0),(.24,.3),(.2,.42),(.23,.46),(.18,.44),(0,.4)],(x,0,z),14,tint=(1.15,.62,.4));leaves(r,(x,.72,z),(.28,.32,.28),170,[(.2,.5,.2),(.3,.6,.25),(1.2,.3,.3) if i%2 else (.25,.5,.2)],.055);r.wall(x-.25,x+.25,0,1,z-.25,z+.25)
    r.box('limestone',1.75,2.55,.0,.45,-24,-22.4,tint=(1.15,1.15,1.15),solid=True)
    # the terrace at the end, with a balustrade above the sea
    r.quad('slabs',(-9,0,L),(9,0,L),(9,0,L-6),(-9,0,L-6),to=(0,3,-50),tint=(1,.98,.94));r.box('lime',-9,9,0,.25,L-6.2,L-5.9,tint=(1,1,1));r.box('lime',-9,9,.95,1.06,L-6.22,L-5.88,tint=(1,1,1))
    for i in range(46): r.lathe('lime',[(.05,.25),(.085,.45),(.04,.7),(.07,.95)],(-8.8+i*.39,0,L-6.05),8,tint=(1,1,1))
    r.wall(-9,9,0,1.2,L-6.3,L-5.6)
    for sd in(-1,1): r.wall(sd*(W+.35)-.45,sd*(W+.35)+.45,0,5,L,5);r.box('lime',min(sd*9,sd*9.3),max(sd*9,sd*9.3),0,1.1,L-6,L,tint=(1,1,1))
    r.quad('lime',(-W-3,0,4),(W+3,0,4),(W+3,5,4),(-W-3,5,4),to=(0,2,0),tint=(1,1,1));r.wall(-3,3,0,4,3.6,4.4);r.write()
if want('grave'):
    g=Room('grave')
    def land(u,v):
        x=-24+48*u;z=12-46*v;edge=np.maximum(0,-z-17);return [x,-.02-(edge*.9)**1.25+.25*np.maximum(0,np.abs(x)-11)*np.sin(z*.4+x)*.25,z]
    g.surf('rock',land,60,56,to=(0,30,0),uv=(9,9),rough=.03,tint=(.92,.82,.52));g.wall(-14,14,-.5,0,-19,12)
    for i in range(15): z=8-i*1.75;x=.25*np.sin(i*1.7);g.box('slabs',x-.62,x+.62,-.02,.035+.01*(i%3),z-.75,z+.75,sides='xXYzZ',tint=(1.05,1,.92),fine=.7)
    def tomb(x,z,w=.42,l=.92,h=.34,c=WHITE,y=0):
        g.box('plaster',x-w-.14,x+w+.14,0,.12,z-l-.14,z+l+.14,tint=c,sides='xXYzZ');g.box('plaster',x-w,x+w,.12,h,z-l,z+l,tint=c,sides='xXYzZ',fine=.5)
        g.box('plaster',x-w*.8,x+w*.8,.1,h+.55,z-l-.1,z-l+.02,tint=c,sides='xXYzZ',fine=.4);g.surf('plaster',lambda u,v:[x-w*.8*np.cos(pi*u)*(1-0*v),h+.55+.3*np.sin(pi*u)*v,z-l+.02+0*u],14,3,to=(x,h,z+9),tint=c);g.surf('plaster',lambda u,v:[x-w*.8*np.cos(pi*u),h+.55+.3*np.sin(pi*u),z-l-.1+.12*v],14,1,away=(x,h,z-l),tint=c);g.surf('plaster',lambda u,v:[x-w*.8*np.cos(pi*u),h+.55+.3*np.sin(pi*u)*v,z-l-.1+0*u],14,3,to=(x,h,z-9),tint=c)
        g.wall(x-w-.14,x+w+.14,0,1.2,z-l-.14,z+l+.14)
    for i in range(24):
        x=[-8.6,-6.2,-3.8,3.8,6.2,8.6][i%6]+rnd.uniform(-.25,.25);z=[5,-.2,-5.4,-15.4][i//6]+rnd.uniform(-.35,.35)
        if i in(9,10,11,3): continue
        tomb(x,z,rnd.uniform(.36,.46),rnd.uniform(.8,.98),rnd.uniform(.26,.4),rnd.choice([WHITE,(1.1,1.08,1.02),(.95,1.05,1.15)]))
    tomb(0,-11.6,.46,.95,.34)
    # the small basin at the foot, low down
    g.box('limestone',-.3,.3,0,.3,-10.4,-9.86,tint=(1.1,1.08,1.02),fine=.3);g.lathe('limestone',[(.24,.3),(.25,.36),(.22,.365),(.17,.31),(0,.305)],(0,0,-10.13),20,tint=(1.15,1.12,1.05));g.wall(-.36,.36,0,1,-10.5,-9.8)
    # the well
    g.lathe('limestone',[(.75,0),(.75,.72),(.8,.74),(.8,.82),(.58,.82),(.56,.1)],(6.4,0,.2),24,tint=(1.1,1.06,.98));g.wall(5.6,7.2,0,1.5,-.6,1.0)
    for a in(-.7,.7): g.box('wood',6.4+a-.05,6.4+a+.05,.8,2.2,.15,.25,fine=1,tint=(.7,.6,.5))
    g.box('wood',5.6,7.2,2.2,2.3,.14,.26,fine=1,tint=(.7,.6,.5));g.lathe('metal',[(.09,2.0),(.12,2.05),(.09,2.1)],(6.4,0,.2),12);g.box('wood',6.39,6.41,.5,2.05,.19,.21,fine=2,tint=(.8,.7,.5));g.lathe('metal',[(.1,.86),(.14,1.1),(.12,1.1),(.09,.88)],(6.98,0,-.1),12,tint=(.8,.8,.85))
    # the low white wall, open towards the sea
    for a,b in(((-11,9),(11,9)),((-11,9),(-11,-17)),((11,9),(11,-17))):
        x0,x1,z0,z1=min(a[0],b[0]),max(a[0],b[0]),min(a[1],b[1]),max(a[1],b[1]);g.box('plaster',x0-.18,x1+.18,0,1.05,z0-.18,z1+.18,tint=WHITE,sides='xXYzZ');g.wall(x0-.2,x1+.2,0,3,z0-.2,z1+.2)
    g.box('plaster',-11,-1.6,0,.7,-17.3,-16.95,tint=WHITE,sides='xXYzZ');g.box('plaster',1.6,11,0,.7,-17.3,-16.95,tint=WHITE,sides='xXYzZ');g.wall(-11,-1.6,0,3,-17.4,-16.9);g.wall(1.6,11,0,3,-17.4,-16.9);g.wall(-2,2,0,3,-18.6,-18.2)
    for x,z,h in((-9.9,7.7,7.5),(-9.8,-9,6.2),(9.8,-7.5,7.8),(9.9,7.9,6.5),(-9.9,-15.6,5.6),(9.8,-15.8,6.8)):
        g.wall(x-.3,x+.3,0,2,z-.3,z+.3)
    g.write()
if want('shore'):
    s=Room('shore')
    def sand(u,v): x=-14+34*u;z=9-66*v;return [x,np.where(x<-2.2,(x+2.2)*.085,np.maximum(0,x-8.5)**1.35*.24)-.015+.02*np.sin(z*.9+x*.6)*(x>1),z]
    s.surf('plaster',sand,68,100,to=(0,50,-20),uv=(14,26),tint=(.98,.83,.6),rough=.012);s.wall(-9,12,-.5,0,-57,9)
    def block(x,z,w,h,l,t=0,tint=(1.02,.93,.78)): s.box('limestone',x-w/2,x+w/2,-.1,h,z-l/2,z+l/2,tint=tint,fine=.5,rough=.03)
    # old walls that run down to the water: there one has to pass below them, where the waves come
    for z0 in(-13.5,-25.5,-37.5):
        x=9.6
        while x>2.5: w=rnd.uniform(.9,1.6);w=x-2.42 if x-w<3.2 else w;block(x-w/2,z0+rnd.uniform(-.1,.1),w,rnd.uniform(.9,2.3)*(1 if x>5 else .8),rnd.uniform(.7,1.0));x-=w+.04
        s.wall(2.75,12,0,3,z0-.5,z0+.5);block(1.0,z0-.9,.7,.32,.6);block(-3.6,z0+.5,1,.35,.8)
    for i,(x,z,h) in enumerate(((7.4,-19,4.6),(9.2,-19.4,2.2),(7.6,-31.5,3.4),(9.3,-31,5.2),(8.6,-43.5,4.9),(6.2,-46.5,1.6),(8.4,3.5,3.1))):
        s.lathe('limestone',[(.55,0),(.55,.18),(.44,.26),(.4,h*.5),(.36,h),(0,h+.02)],(x,0,z),18,tint=(1.05,.97,.84));s.wall(x-.5,x+.5,0,3,z-.5,z+.5)
        if i in(0,3): s.lathe('limestone',[(.36,h),(.56,h+.3),(.6,h+.45),(0,h+.45)],(x,0,z),18,tint=(1.05,.97,.84))
    # a fallen column
    s.surf('limestone',lambda u,v:[4.6+2.6*v,.36+.38*np.sin(u*2*pi),-20.5+1.0*v+.38*np.cos(u*2*pi)],16,8,away=(5.9,.36,-20),tint=(1,.92,.8),uv=(1.2,1.4));s.wall(4.4,7.4,0,1.2,-21,-19)
    for i in range(26):
        x,z=rnd.choice([rnd.uniform(-9,-3.2),rnd.uniform(9,13)]),rnd.uniform(-54,7);R=rnd.uniform(.25,1.1);s.surf('rock',lambda u,v,x=x,z=z,R=R:[x+R*np.sin(pi*v)*np.cos(2*pi*u),-.1+R*.62*np.cos(pi*v)+(.0 if x<0 else .3),z+R*.9*np.sin(pi*v)*np.sin(2*pi*u)],12,8,away=(x,-.1,z),rough=.16,seed=i,uv=(1.5,1),tint=(.5,.47,.44))
    # the small house of stone behind her, with a lamp in it
    s.box('limestone',7.2,10.2,0,2.6,-9.5,-6.4,tint=(1.06,.98,.85),solid=True);s.box('limestone',7,10.4,2.6,2.8,-9.7,-6.2,tint=(1.02,.94,.82));s.box('dark',7.17,7.2,.0,1.9,-8.5,-7.5,sides='x',tint=(.3,.2,.12))
    s.wall(-3.4,-3,0,3,-57,9);s.wall(9.7,10.2,0,3,-57,9);s.wall(-9,12,0,3,6.5,7);s.wall(-9,12,0,3,-52,-51.5);s.write()
if want('temple'):
    t=Room('temple');AS=(.62,.57,.56)
    t.quad('slabs',(-12,0,6),(12,0,6),(12,0,-22),(-12,0,-22),to=(0,3,-8),fine=.9,tint=(.75,.7,.68));t.wall(-13,13,-.5,0,-23,7)
    for i in range(7): t.box('limestone',-12-.45*(i+1),12+.45*(i+1),-.3*(i+1),-.3*i-.0,6,6+.45*(i+1),sides='xXYZ',tint=AS)
    for z in(-1.5,-7.5,-13.5,-19.5):
        for sd in(-1,1):
            h=[7.5,7.5,4.2,7.5,2.6,7.5,7.5,5.4][int((-z-1.5)//6)*2+(sd>0)];x=sd*10.4
            t.lathe('limestone',[(.85,0),(.85,.22),(.68,.36),(.62,h*.5),(.56,h),(0,h+.02)],(x,0,z),22,tint=AS);t.wall(x-.75,x+.75,0,5,z-.75,z+.75)
            if h>7: t.lathe('limestone',[(.56,h),(.8,h+.4),(.95,h+.5),(.95,h+.72),(0,h+.72)],(x,0,z),22,tint=AS)
    for sd,a,b in((-1,-19.5,-13.5),(1,-19.5,-7.5)): t.box('limestone',sd*10.4-.7,sd*10.4+.7,8.22,9.3,a-.9,b+.9,tint=AS)
    # the back wall with the high gate, and the glow behind it
    for a,b in((-12,-2.2),(2.2,12)): t.box('limestone',a,b,0,8.6,-22.6,-21.8,tint=AS,rough=.02)
    t.box('limestone',-2.2,2.2,5.6,8.6,-22.6,-21.8,tint=AS);t.box('limestone',-12.4,12.4,8.6,9.5,-22.8,-21.6,tint=AS);t.wall(-12,12,0,6,-22.6,-21.4)
    for sd in(-1,1): t.box('limestone',sd*2.45-.25,sd*2.45+.25,0,5.9,-21.9,-21.5,tint=(.7,.64,.6))
    for i,(x,z,w,h,l) in enumerate(((-6.2,-3.2,1.5,.7,.9),(6.8,-4.2,1.2,1.0,1.1),(-4.6,-18.6,1.8,.8,1.0),(5.2,-18.2,1.1,.6,1.4))): t.box('limestone',x-w/2,x+w/2,0,h,z-l/2,z+l/2,tint=AS,rough=.04,solid=True,fine=.4)
    # the basin near the steps
    t.lathe('limestone',[(.35,0),(.35,.1),(.2,.2),(.2,.55),(.62,.8),(.7,.86),(.62,.86),(.3,.68),(0,.66)],(-3.4,0,1.0),26,tint=(.9,.85,.8));t.wall(-4.0,-2.8,0,1.3,.4,1.6)
    t.wall(-12.4,12.4,0,3,4.6,5.2)
    for sd in(-1,1): t.wall(sd*11.6-.3,sd*11.6+.3,0,3,-22,6)
    t.write()
if want('small'):
    b=Room('brazier')
    b.lathe('metal',[(.1,.78),(.3,.88),(.36,1.02),(.33,1.02),(.26,.92),(0,.9)],(0,0,0),18,tint=(.45,.36,.3))
    for k in range(3): a=k*2*pi/3;b.quad('metal',(.34*np.cos(a)-.02,0,.34*np.sin(a)),(.34*np.cos(a)+.02,0,.34*np.sin(a)),(.14*np.cos(a)+.02,.86,.14*np.sin(a)),(.14*np.cos(a)-.02,.86,.14*np.sin(a)),to=(9*np.cos(a),0,9*np.sin(a)),tint=(.5,.4,.32));b.quad('metal',(.34*np.cos(a)-.02,0,.34*np.sin(a)),(.34*np.cos(a)+.02,0,.34*np.sin(a)),(.14*np.cos(a)+.02,.86,.14*np.sin(a)),(.14*np.cos(a)-.02,.86,.14*np.sin(a)),to=(-9*np.cos(a),0,-9*np.sin(a)),tint=(.5,.4,.32))
    for i in range(5): a=i*1.3;b.box('wood',-.22+.05*i,-.17+.05*i,.96+.02*(i%2),1.02+.02*(i%2),-.2,.2,fine=1,tint=(.3,.22,.18))
    b.write()
    l=Room('oillamp');l.lathe('limestone',[(0,0),(.05,0),(.075,.03),(.05,.06),(.02,.062)],(0,0,0),14,tint=(1.1,.6,.38));l.box('limestone',-.02,.02,.025,.05,.05,.12,tint=(1.1,.6,.38),fine=1);l.write()
    h=Room('horse');h.box('wood',-.05,.05,.12,.2,-.12,.12,fine=1);h.box('wood',-.035,.035,.18,.32,-.17,-.09,fine=1);h.box('wood',-.03,.03,.27,.33,-.24,-.12,fine=1);h.box('wood',-.07,.07,.02,.04,-.15,.15,fine=1,tint=(1.2,.4,.3))
    for x in(-.035,.035):
        for z in(-.09,.09): h.box('wood',x-.012,x+.012,.03,.13,z-.012,z+.012,fine=1)
    h.write()
    k=Room('ship');k.surf('wood',lambda u,v:[(.07*np.sin(pi*np.clip(u,0,1))**.6)*(2*v-1),.02+.05*(2*v-1)**2+.05*(2*u-1)**4,-.2+.4*u],14,6,to=(0,-9,0));k.surf('wood',lambda u,v:[(.07*np.sin(pi*np.clip(u,0,1))**.6)*(2*v-1),.025+.05*(2*v-1)**2+.05*(2*u-1)**4,-.2+.4*u],14,6,to=(0,9,0));k.box('wood',-.006,.006,.03,.3,-.006,.006,fine=1);k.quad('plaster',(-.09,.1,.01),(.09,.1,.01),(.09,.27,.01),(-.09,.27,.01),to=(0,0,9),tint=(1.1,.95,.7),fine=1);k.quad('plaster',(-.09,.1,.005),(.09,.1,.005),(.09,.27,.005),(-.09,.27,.005),to=(0,0,-9),tint=(1.1,.95,.7),fine=1);k.write()
    o=Room('top');o.lathe('wood',[(0,0),(.09,.1),(.1,.13),(.02,.17),(.015,.24),(0,.24)],(0,0,0),16,tint=(1.1,.7,.4));o.write()
    e=Room('edge')
    for s in(1,-1): e.quad('metal',(-.035,.0,0),(.0,.0,.006*s),(.0,.92,.004*s),(-.028,.8,0),to=(-.3,.4,s*9),tint=(.55,.6,.7),fine=.3);e.quad('metal',(.035,.0,0),(.0,.0,.006*s),(.0,.92,.004*s),(.028,.8,0),to=(.3,.4,s*9),tint=(.55,.6,.7),fine=.3)
    e.box('gold',-.1,.1,-.025,.0,-.015,.015,fine=1);e.box('wood',-.014,.014,-.18,-.025,-.012,.012,fine=1,tint=(.4,.3,.25));e.lathe('gold',[(0,-.225),(.025,-.2),(0,-.175)],(0,0,0),10);e.write()
    q=Room('ringfire');q.surf('plaster',lambda u,v:[(1-.09*v)*np.cos(2*pi*u),.55*np.sin(pi*v)*(.7+.3*np.sin(u*2*pi*17)),(1-.09*v)*np.sin(2*pi*u)],96,5,away=(0,-9,0));q.write()
    q=Room('spot');q.surf('plaster',lambda u,v:[1.2*v*np.cos(2*pi*u),0*u,1.2*v*np.sin(2*pi*u)],28,4,to=(0,9,0));q.write()
    d=Room('bird');d.lathe('plaster',[(0,.03),(.03,.035),(.042,.06),(.034,.085),(0,.1)],(0,0,0),12,tint=(.62,.5,.4));d.lathe('plaster',[(0,.09),(.022,.1),(.024,.115),(0,.135)],(0,0,-.03),10,tint=(.55,.42,.35));d.box('wood',-.004,.004,.108,.114,-.075,-.05,fine=1,tint=(1.1,.7,.2));d.box('plaster',-.014,.014,.06,.066,.03,.1,fine=1,tint=(.4,.32,.28))
    for x in(-.012,.012): d.box('wood',x-.002,x+.002,0,.04,-.002,.002,fine=1,tint=(.6,.4,.3))
    d.write()
    w=Room('sail');w.surf('plaster',lambda u,v:[-3+6*u,1.4+6.5*v,.9*np.sin(pi*u)*np.sin(pi*v)],10,8,to=(0,4,99),tint=(1.1,.98,.8));w.surf('plaster',lambda u,v:[-3+6*u,1.4+6.5*v,.9*np.sin(pi*u)*np.sin(pi*v)-.03],10,8,to=(0,4,-99),tint=(1.1,.98,.8));w.box('wood',-.1,.1,0,8.6,-.1,.1)
    w.surf('wood',lambda u,v:[-6+12*u,.1+1.3*v+1.3*(2*u-1)**4,1.7*np.sin(pi*np.clip(u,.02,.98))**.5*(.45+.55*v)],16,4,to=(0,0,99),tint=(.6,.45,.35));w.surf('wood',lambda u,v:[-6+12*u,.1+1.3*v+1.3*(2*u-1)**4,-1.7*np.sin(pi*np.clip(u,.02,.98))**.5*(.45+.55*v)],16,4,to=(0,0,-99),tint=(.6,.45,.35));w.write()
