"""python3 -I rooms7.py [names]: the places of chapter 4: the old harbour of Bizerte, the lifting bridge, the house of the family with the key, the harbour of the ships that never arrived, the pier on the lake, and the small things"""
import sys;mine=sys.argv[1:];sys.argv=['rooms3.py','none'];sys.path.insert(0,'/root/r32scripts/echo7')
exec(compile(open('/root/r32scripts/echo10/rooms3.py').read(),'rooms3','exec'))
shape.METRES.update(photo=1,rust=2,brick=2,tile=.9,net=.8)
want=lambda n:not mine or n in mine
from PIL import Image,ImageDraw,ImageFilter
SAND=(1.0,.87,.68);rnd=random.Random(4)
def arch_wall(r,mat,x0,x1,z,top,mid,half,spring,to,tint):
    """a wall across, with a pointed-round opening"""
    A=lambda u:pi*(1-u);r.surf(mat,lambda u,v:[mid+half*np.cos(A(u)),(spring+half*np.sin(pi*u))*(1-v)+top*v,z+0*u],20,5,to=(mid,1,to),tint=tint)
    for a,b in((x0,mid-half),(mid+half,x1)):
        if b-a>.02: r.quad(mat,(a,0,z),(b,0,z),(b,top,z),(a,top,z),to=(mid,1,to),fine=.8,tint=tint)
def house(r,x,z0,z1,top,sd,tint,door,wins,depth=5):
    """a house whose front looks at the water; sd=1: front looks to +x"""
    r.quad('lime',(x,0,z0),(x,0,z1),(x,top,z1),(x,top,z0),to=(x+sd*50,2,(z0+z1)/2),fine=.8,tint=tint)
    for z,to in((z0,99),(z1,-99)): r.quad('lime',(x,0,z),(x-sd*depth,0,z),(x-sd*depth,top,z),(x,top,z),to=(x,1,to),fine=1.2,tint=tint)
    r.box('lime',min(x+sd*.08,x-sd*depth),max(x+sd*.08,x-sd*depth),top,top+.25,z1,z0,tint=tint,sides='xXyYzZ',fine=1.2);r.box('lime',min(x,x+sd*.02),max(x,x+sd*.02),0,.5,z1,z0,sides='xXY',tint=(.6,.78,1.0),fine=1.2)
    if door is not None: big_door(r,x,-sd,door[0],door[1],())
    for z,y in wins: window(r,x,-sd,z,y)
if want('port'):
    r=Room('port');W=3.6
    r.quad('setts',(-4.4,0,9),(W,0,9),(W,0,-46),(-4.4,0,-46),to=(0,9,0),fine=1.1,tint=(.8,.77,.72));r.wall(-9,9,-.5,0,-52,10)
    r.quad('limestone',(W,-2.6,9),(W,-2.6,-46),(W,.0,-46),(W,.0,9),to=(99,0,-20),fine=.8,tint=(.9,.86,.74),rough=.02);r.box('limestone',W-.5,W+.06,0,.1,-46,9,tint=(1.1,1.04,.9),sides='xXYzZ',fine=.8)
    r.wall(W-.05,W+.5,0,2,-46,9);r.wall(-4.8,-4.1,0,4,-46,9);r.wall(-5,5,0,4,8.4,9)
    z=9.
    T=[(1,1,1),(1.02,.97,.86),(1,1,1),(.96,1,1.04),(1.05,.96,.8),(1,1,1),(1,.98,.93)]
    for i,(l,top,dc) in enumerate(((8,5.2,BLUE),(7.5,6.6,(.25,.62,.5)),(8,4.6,(.95,.74,.22)),(7,7.0,BLUE),(8.5,5.0,(.25,.62,.5)),(7.5,6.2,BLUE),(8.5,5.4,(.8,.3,.2)))):
        m=z-l/2;house(r,-4.4,z,z-l,top,1,T[i],(m+(-1.7 if i%2 else 1.9),dc),[(m+q,2.9+.2*(i%3)) for q in(-2.3,2.3)]+([(m,5.0)] if top>6.5 else []));z-=l
    # striped awnings, tables, crates, nets
    for za,zb,c in((3.2,-.4,(.2,.45,1)),(-14.5,-18.6,(1.1,.35,.3))):
        n=10
        for k in range(n):
            a,b=za+(zb-za)*k/n,za+(zb-za)*(k+1)/n;t=c if k%2 else (1.15,1.15,1.12)
            for e in(9,-9): r.quad('plaster',(-4.36,2.75,a),(-4.36,2.75,b),(-2.7,2.3,b),(-2.7,2.3,a),to=(-3.5,2.5+e,a),tint=t,fine=1)
            r.quad('plaster',(-2.7,2.3,a),(-2.7,2.3,b),(-2.7,2.05,b),(-2.7,2.05,a),to=(9,2,a),tint=t,fine=1)
        for q in(za-.1,zb+.1): r.box('metal',-2.74,-2.7,0,2.32,q-.02,q+.02,fine=2,tint=(.5,.5,.55))
    for z in(2.2,.6,-15.4,-17.4):
        r.lathe('metal',[(.2,0),(.03,.03),(.03,.7),(.0,.7)],(-3.4,0,z),10,tint=(.4,.4,.45));r.lathe('lime',[(0,.7),(.36,.7),(.36,.73),(0,.73)],(-3.4,0,z),16,tint=(1,1,1));r.wall(-3.8,-3.0,0,1,z-.4,z+.4)
        for e in(-1,1): r.box('wood',-3.58,-3.22,.42,.46,z+e*.62-.18,z+e*.62+.18,tint=(.2,.5,1),fine=1);[r.box('wood',-3.4+q*.15-.015,-3.4+q*.15+.015,0,.42 if w*e<0 else .86,z+e*.62+w*.15-.015,z+e*.62+w*.15+.015,tint=(.2,.5,1),fine=1) for q in(-1,1) for w in(-1,1)];r.box('wood',-3.56,-3.24,.66,.84,z+e*.79-.012,z+e*.79+.012,tint=(.2,.5,1),fine=1)
    for i,(x,z) in enumerate(((2.6,1.8),(2.9,.9),(2.65,1.35),(-3.6,-8.2),(-3.5,-9.1),(2.8,-24.6),(2.7,-25.6),(-3.6,-36))):
        y=.36 if i==2 else 0
        for a in(-.3,.3): r.box('wood',x-.42,x+.42,y+.02,y+.34,z+a-.012,z+a+.012,tint=(.8,.62,.45),fine=1)
        for a in(-.41,.41): r.box('wood',x+a-.012,x+a+.012,y+.02,y+.34,z-.3,z+.3,tint=(.8,.62,.45),fine=1)
        r.box('wood',x-.4,x+.4,y+.02,y+.04,z-.29,z+.29,tint=(.6,.45,.34),fine=1)
        if i in(0,2,3,5):
            for k in range(26): a=rnd.uniform(0,6.3);px,pz=x+rnd.uniform(-.32,.32),z+rnd.uniform(-.2,.2);c,s=np.cos(a)*.1,np.sin(a)*.1;r.surf('metal',lambda u,v:[px+c*(2*u-1)-s*.28*np.sin(pi*u)*(2*v-1),y+.26+.012*(k%4)+.03*np.cos(pi*(v-.5)),pz+s*(2*u-1)+c*.28*np.sin(pi*u)*(2*v-1)],5,2,to=(px,9,pz),tint=(1.2,1.25,1.35),uv=(.3,.1))
        r.wall(x-.45,x+.45,0,.8,z-.33,z+.33)
    for x,z,R in((2.5,-6.0,.8),(2.35,-30.5,.95),(-3.4,-26.5,.8)):
        r.surf('net',lambda u,v:[x+R*np.cos(2*pi*u)*(1-v)*(1+.1*np.sin(9*u)),.48*np.sin(v*pi/2)*(1+.12*np.sin(u*25)),z+R*np.sin(2*pi*u)*(1-v)],26,7,away=(x,-1,z),uv=(6,1.4),tint=(.75,.42,.3),rough=.07);r.wall(x-R*.7,x+R*.7,0,.8,z-R*.7,z+R*.7)
        for k in range(9): a=k*.7;r.lathe('lime',[(0,-.045),(.05,0),(0,.045)],(x+R*.75*np.cos(a),.2,z+R*.75*np.sin(a)),8,tint=(1.2,.55,.12))
    for z in(3.8,-1.5,-8,-15,-22,-29,-36,-42): r.lathe('metal',[(.17,0),(.13,.08),(.11,.36),(.2,.42),(.2,.5),(0,.54)],(3.12,0,z),14,tint=(.25,.27,.32));r.wall(2.95,3.3,0,.6,z-.17,z+.17)
    # lamps of the quay
    for z in(-5,-19,-33): r.lathe('metal',[(.13,0),(.07,.2),(.045,.4),(.04,3.1),(0,3.1)],(-1.6,0,z),10,tint=(.12,.2,.2));r.lathe('metal',[(.05,3.1),(.16,3.18),(.19,3.55),(.05,3.75),(0,3.8)],(-1.6,0,z),8,tint=(1.3,1.2,.9));r.wall(-1.75,-1.45,0,2,z-.15,z+.15)
    # the arch into the quarter
    for q,to in((-46,99),(-47.2,-99)): arch_wall(r,'lime',-6,7,q,6.2,-.6,1.5,2.0,to,(1,.99,.95))
    r.surf('lime',lambda u,v:[-.6+1.5*np.cos(pi*(1-u)),2+1.5*np.sin(pi*u),-46-1.2*v],20,2,to=(-.6,0,-46.6),tint=(1,.99,.95))
    for e in(-1,1): r.box('limestone',-.6+e*1.62-.14,-.6+e*1.62+.14,0,2.05,-46.1,-45.9,tint=SAND,fine=.6)
    r.surf('limestone',lambda u,v:[-.6+(1.5+.28*v)*np.cos(pi*(1-u)),2.05+(1.5+.28*v)*np.sin(pi*u),-45.94+0*u],20,1,to=(-.6,1,99),tint=SAND,uv=(4,.3));r.box('lime',-6,7,6.2,6.45,-47.3,-45.9,tint=(1,1,1),fine=1.2);r.quad('setts',(-4,0,-46),(4,0,-46),(4,0,-52),(-4,0,-52),to=(0,9,-48),tint=(.9,.86,.8));r.wall(-6,-2.05,0,4,-47,-46);r.wall(.85,7,0,4,-47,-46);r.quad('lime',(-4,0,-51),(4,0,-51),(4,5,-51),(-4,5,-51),to=(0,1,0),tint=(.8,.82,.9));r.wall(-4,4,0,3,-51,-50)
    r.write()
if want('across'):
    # the other side of the old harbour: the wall of the kasbah, white and yellow houses, a minaret of eight sides
    r=Room('across');X=31
    r.quad('limestone',(X,-2.6,30),(X,-2.6,-90),(X,.9,-90),(X,.9,30),to=(-99,0,-20),fine=3,tint=(.9,.86,.74));r.quad('setts',(X,.9,30),(X,.9,-90),(X+9,.9,-90),(X+9,.9,30),to=(0,99,0),fine=4)
    z=26
    for i in range(9):
        l=[7,9,6,8,7,9,8,6,8][i];top=[6.5,8.2,5.4,7.6,9,6.2,7.2,8.6,6][i];t=[(1,1,1),(1.08,.95,.72),(1,1,1),(1.05,.85,.72),(1,1,1),(.92,1,1.06),(1,1,1),(1.08,.95,.72),(1,1,1)][i];x=X+3.4;y0=.9
        r.quad('lime',(x,y0,z),(x,y0,z-l),(x,top,z-l),(x,top,z),to=(-99,2,z-l/2),fine=2,tint=t);r.box('lime',x-.12,x+6,top,top+.3,z-l,z,tint=t,fine=3);r.quad('lime',(x,y0,z),(x+6,y0,z),(x+6,top,z),(x,top,z),to=(x,1,99),fine=3,tint=t)
        for w in range(int(l//2.4)):
            for y in(2.0,4.6):
                if y+1.4<top: q=z-1.5-w*2.4;r.quad('lattice',(x-.03,y,q+.4),(x-.03,y,q-.4),(x-.03,y+1.25,q-.4),(x-.03,y+1.25,q+.4),to=(-99,2,q),uv=(1,1),tint=BLUE if i%3 else (.2,.5,.4),fine=3)
        z-=l
    x=X+2;z0,z1=-42,-86
    r.quad('limestone',(x,-.5,z0),(x,-.5,z1),(x,10.5,z1),(x,10.5,z0),to=(-99,3,-60),fine=2,tint=SAND,rough=.06);r.quad('limestone',(x,-.5,z0),(x+14,-.5,z0),(x+14,10.5,z0),(x,10.5,z0),to=(x,1,99),fine=2,tint=SAND)
    for k in range(22): r.box('limestone',x-.1,x+.8,10.5,11.7,z0-1.3-k*2,z0-k*2-.2,tint=SAND,fine=2)
    for z in(z0,z0-22,z1): r.lathe('limestone',[(3.6,-.5),(3.2,3),(3.0,12),(3.3,12.3),(3.3,13.4),(0,13.4)],(x+.6,0,z),20,tint=SAND)
    r.lathe('lime',[(1.9,0),(1.9,15),(2.4,15.4),(2.4,16.4),(1.9,16.4),(1.2,16.4),(1.2,19),(1.5,19.2),(0,21.6)],(X+12,0,-22),8,tint=(1.04,1.0,.88));r.lathe('gold',[(.05,21.5),(.05,22.6),(.2,22.8),(0,23)],(X+12,0,-22),8)
    r.write()
if want('bridge'):
    # the lifting bridge over the canal, seen from far: piers, side spans; `leaf` is one half that lifts, its hinge at 0
    r=Room('bridge');G=(.62,.68,.74)
    for x in(-26,26): r.box('limestone',x-3.2,x+3.2,-3,11,-4.5,4.5,tint=(.95,.93,.88),fine=3);r.box('lime',x-2.2,x+2.2,11,16.5,-2,2,tint=(1,1,1),fine=3);r.box('lattice',x-2.23,x+2.23,13.4,15.4,-2.03,2.03,tint=(.2,.35,.5),fine=3)
    for sd in(-1,1):
        for k in range(4): x=sd*(47+22*k);r.box('limestone',x-1.1,x+1.1,-3,9.6,-3.6,3.6,tint=(.95,.93,.88),fine=3)
        a,b=sorted((sd*29,sd*122));r.box('rust',a,b,9.6,11,-4,4,tint=G,fine=4);r.box('rust',a,b,11.9,12,-4,-3.9,tint=G,fine=4);r.box('rust',a,b,11.9,12,3.9,4,tint=G,fine=4)
        for k in range(31): x=sd*(30+3*k);[r.box('rust',x-.07,x+.07,11,12,z-.05,z+.05,tint=G,fine=4,sides='xXzZ') for z in(-3.95,3.95)]
    r.write();r=Room('leaf');G=(.66,.72,.78)
    r.surf('rust',lambda u,v:[25.6*u,-1.6+1.1*u**2,-4+8*v],8,3,to=(12,-99,0),tint=G);r.quad('rust',(0,0,-4),(25.6,0,-4),(25.6,0,4),(0,0,4),to=(12,99,0),tint=(.4,.42,.45),fine=4)
    for z in(-4,4): r.surf('rust',lambda u,v:[25.6*u,(-1.6+1.1*u**2)*(1-v),z+0*u],8,2,to=(12,0,z*99),tint=G);r.box('rust',0,25.6,.95,1.06,z-.05,z+.05,tint=G,fine=4);[r.box('rust',x-.06,x+.06,0,1,z-.05,z+.05,tint=G,fine=4,sides='xXzZ') for x in range(1,26,2)]
    r.quad('rust',(25.6,-.5,-4),(25.6,-.5,4),(25.6,0,4),(25.6,0,-4),to=(99,0,0),tint=G);r.write()
if want('patio'):
    r=Room('patio');A=4.6;S=2.3;CR=(1.06,1.02,.92)
    r.quad('slabs',(-7.4,0,7.4),(7.4,0,7.4),(7.4,0,-7.4),(-7.4,0,-7.4),to=(0,9,0),fine=.8,tint=(1.12,1.1,1.02));r.wall(-8,8,-.5,0,-8,9)
    for sd in(-1,1):
        for ax in('x','z'):
            P=(lambda a,y,b:(sd*a,y,b)) if ax=='x' else (lambda a,y,b:(b,y,sd*a))
            # outer walls: tiles below, white above
            r.quad('tile',P(7.2,0,-7.2),P(7.2,0,7.2),P(7.2,1.45,7.2),P(7.2,1.45,-7.2),to=(0,1,0),fine=.8,tint=(1,1,1));r.quad('lime',P(7.2,1.45,-7.2),P(7.2,1.45,7.2),P(7.2,3.7,7.2),P(7.2,3.7,-7.2),to=(0,1,0),fine=.8,tint=(1,1,1));r.wall(*sorted((P(7.1,0,0)[0]-(0 if ax=='x' else 7.6),P(7.6,0,0)[0]+(0 if ax=='x' else 7.6))),0,4,*sorted((P(7.1,0,0)[2]-(0 if ax=='z' else 7.6),P(7.6,0,0)[2]+(0 if ax=='z' else 7.6))))
            # the arcade: three arches on four columns, striped
            for k in range(3):
                c=(k-1)*3.05;h=1.32
                for a in(A,A+.32):
                    f=lambda u,v:P(a+0*u,(S+h*np.sin(pi*u)**.9)*(1-v)+4.35*v,c+h*np.cos(pi*(1-u)));to=P(0 if a==A else 99,2,c);r.surf('lime',f,20,5,to=to,tint=(1,1,1))
                r.surf('limestone',lambda u,v:P(A+.32*v,S+h*np.sin(pi*u)**.9,c+h*np.cos(pi*(1-u))),20,2,to=P(A,1,c),tint=(1.05,1,.9))
                n=11
                for q in range(n): r.surf('limestone',lambda u,v,q=q:P(A-.015+0*u,S+(h+.02+.22*v)*np.sin(pi*(q+u)/n)**.9,c+(h+.02+.22*v)*np.cos(pi*(1-(q+u)/n))),3,1,to=P(0,1,c),tint=(.32,.28,.27) if q%2 else CR,uv=(.3,.2))
            for k in range(4):
                c=(k-1.5)*3.05
                if ax=='z' and k in(0,3): continue
                x,_,z=P(A+.16,0,c);r.lathe('limestone',[(.2,0),(.2,.12),(.13,.2),(.12,1.95),(.17,2.02),(.21,2.28),(.21,2.36),(0,2.36)],(x,0,z),16,tint=(1.08,1.04,.96));r.wall(x-.2,x+.2,0,3,z-.2,z+.2)
            for c in(-4.575,-1.525,1.525,4.575): w=.21 if abs(c)<4 else .33;a,_,e=P(A,0,c-w);a2,_,e2=P(A+.32,0,c+w);r.box('lime',min(a,a2),max(a,a2),S,4.35,min(e,e2),max(e,e2),tint=(1,1,1),fine=.6)
            r.box('lime',*sorted((P(A-.1,0,0)[0]-(0 if ax=='x' else 4.7),P(A+.4,0,0)[0]+(0 if ax=='x' else 4.7))),4.35,4.6,*sorted((P(A-.1,0,0)[2]-(0 if ax=='z' else 4.7),P(A+.4,0,0)[2]+(0 if ax=='z' else 4.7))),tint=(.2,.52,.42),fine=1)
            # upper floor with blue windows, green tiles on the edge
            r.quad('lime',P(A+.1,4.6,-4.8),P(A+.1,4.6,4.8),P(A+.1,7.2,4.8),P(A+.1,7.2,-4.8),to=(0,5,0),fine=.8,tint=(1,1,1))
            for c in(-2.4,0,2.4): r.quad('lattice',P(A+.07,5.1,c-.45),P(A+.07,5.1,c+.45),P(A+.07,6.5,c+.45),P(A+.07,6.5,c-.45),to=(0,5,0),uv=(1,1),tint=BLUE)
            r.box('lime',*sorted((P(A-.15,0,0)[0]-(0 if ax=='x' else 4.8),P(A+.3,0,0)[0]+(0 if ax=='x' else 4.8))),7.2,7.42,*sorted((P(A-.15,0,0)[2]-(0 if ax=='z' else 4.8),P(A+.3,0,0)[2]+(0 if ax=='z' else 4.8))),tint=(.2,.52,.42),fine=1)
            r.quad('wood',P(A+.32,3.7,-7.2),P(A+.32,3.7,7.2),P(7.2,3.7,7.2),P(7.2,3.7,-7.2),to=(0,-9,0),fine=1.2,tint=(.6,.46,.36))
    big_door(r,0,-1,0,BLUE,()) if False else None
    # doors, looking inwards
    big_door(r,-7.15,-1,-3.0,BLUE,());big_door(r,-7.15,-1,3.0,(.25,.62,.5),());big_door(r,7.15,1,3.2,BLUE,())
    # the fountain: eight sides, two steps, a small bowl in the middle
    r.lathe('limestone',[(1.75,0),(1.75,.12),(1.5,.12),(1.5,.55),(1.56,.58),(1.56,.68),(1.3,.68),(1.28,.2),(0,.2)],(0,0,-.6),8,tint=(1.1,1.07,1.0));r.lathe('tile',[(1.51,.13),(1.51,.54)],(0,0,-.6),8,tint=(1,1,1));r.wall(-1.55,1.55,0,1.1,-2.15,.95)
    r.box('wood',-5.9,-5.1,.42,.47,-6.9,-5.0,tint=(.7,.5,.38),fine=1);[r.box('wood',x-.03,x+.03,0,.42,z-.03,z+.03,tint=(.6,.42,.3),fine=1) for x in(-5.85,-5.15) for z in(-6.8,-5.1)];r.wall(-6,-5,0,1,-7,-4.9)
    r.lathe('gold',[(.06,.47),(.09,.55),(.05,.7),(.035,.76),(0,.8)],(-5.5,0,-6.0),12);[r.lathe('lime',[(.02,.47),(.04,.54),(.035,.54),(0,.49)],(-5.4+.2*k,0,-5.5),10,tint=(1.1,1.1,1.15)) for k in(-1,0,1)]
    # the lemon tree in its square of earth, pots
    r.box('limestone',2.5,3.9,0,.3,-3.9,-2.5,tint=(1.1,1.07,1.0),fine=.7);r.quad('rock',(2.6,.31,-2.6),(3.8,.31,-2.6),(3.8,.31,-3.8),(2.6,.31,-3.8),to=(3,9,-3),tint=(.5,.38,.28));r.wall(2.5,3.9,0,2,-3.9,-2.5);r.lathe('wood',[(.09,.3),(.06,1.2),(.04,1.9),(0,2)],(3.2,0,-3.2),8,tint=(.6,.5,.4));leaves(r,(3.2,2.5,-3.2),(.85,.75,.85),900,[(.16,.36,.12),(.2,.45,.15),(.12,.3,.1)],.075)
    for k in range(17): d=np.array([rnd.gauss(0,1) for _ in range(3)]);d/=np.linalg.norm(d);r.lathe('lime',[(0,-.05),(.04,-.02),(.042,.02),(0,.055)],(3.2+.84*d[0],2.45+.7*d[1],-3.2+.84*d[2]),8,tint=(1.25,1.05,.2))
    r.lathe('metal',[(.025,0),(.025,.85),(0,.86)],(2.25,0,-3.6),8,tint=(.9,.7,.4));r.box('metal',2.22,2.28,.7,.75,-3.6,-3.42,tint=(.9,.7,.4),fine=1);r.wall(2.1,2.4,0,1,-3.75,-3.45)
    for i,(x,z) in enumerate(((-3.7,3.7),(3.8,3.8),(-3.8,-3.8),(5.6,-6.6),(-6.6,.2))): r.lathe('limestone',[(0,0),(.19,0),(.27,.34),(.22,.46),(.26,.5),(.2,.47),(0,.44)],(x,0,z),14,tint=(1.15,.62,.4));leaves(r,(x,.8,z),(.32,.36,.32),200,[(.2,.5,.2),(.3,.6,.25),(1.2,.3,.3) if i%2 else (.95,.9,.95)],.055);r.wall(x-.27,x+.27,0,1,z-.27,z+.27)
    # the key on the wall over a small shelf
    x0=-1.6;Z=-7.17
    r.surf('gold',lambda u,v:[x0-.42+(.09+.018*np.cos(2*pi*v))*np.cos(2*pi*u),2.05+(.09+.018*np.cos(2*pi*v))*np.sin(2*pi*u),Z+.03+.018*np.sin(2*pi*v)],22,7,away=(x0-.42,2.05,Z-.0),tint=(.55,.42,.3));r.box('gold',x0-.33,x0+.36,2.033,2.067,Z+.015,Z+.045,tint=(.55,.42,.3),fine=1)
    for a,b in((.2,.09),(.27,.13),(.33,.09)): r.box('gold',x0+a,x0+a+.035,2.05-b,2.05,Z+.015,Z+.045,tint=(.55,.42,.3),fine=1)
    r.box('wood',x0-.6,x0+.6,1.55,1.59,Z,Z+.2,tint=(.6,.42,.3),fine=1);r.box('wood',.95,2.45,1.5,2.62,Z,Z+.03,tint=(.4,.28,.2),fine=1);r.quad('photo',(1.02,1.57,Z+.034),(2.38,1.57,Z+.034),(2.38,2.55,Z+.034),(1.02,2.55,Z+.034),to=(1.7,2,9),fine=9,uv=(1,1));r.write()
if want('lock'):
    r=Room('lock');T=(.8,.78,.92)
    r.quad('slabs',(-5,0,9),(5,0,9),(5,0,-25),(-5,0,-25),to=(0,9,0),fine=.95,tint=T);r.wall(-6,6,-1,0,-25,9)
    for sd in(-1,1): r.quad('limestone',(sd*5,-3,9),(sd*5,-3,-25),(sd*5,0,-25),(sd*5,0,9),to=(sd*99,0,0),tint=T);r.box('limestone',sd*4.75-.25,sd*4.75+.25,0,.12,-25,9,tint=T,sides='xXYzZ');r.wall(sd*5-.3,sd*5+.3,0,3,-25,9)
    r.quad('limestone',(-5,-3,-25),(5,-3,-25),(5,0,-25),(-5,0,-25),to=(0,0,-99),tint=T);r.wall(-5,5,0,3,8.6,9.2)
    for z in(6,1,-4,-9,-14,-19):
        for sd in(-1,1): r.lathe('limestone',[(.22,0),(.18,.4),(.27,.52),(.27,.64),(0,.68)],(sd*4.35,0,z),14,tint=T);r.wall(sd*4.35-.25,sd*4.35+.25,0,1.2,z-.25,z+.25)
    # the lamp, the bell, the horn
    r.lathe('metal',[(.2,0),(.08,.2),(.05,.5),(.045,2.1),(0,2.1)],(-2.9,0,-7),12,tint=(.35,.4,.42));r.box('metal',-3.1,-2.7,2.1,2.14,-7.2,-6.8,tint=(.6,.5,.35),fine=1);r.box('metal',-3.1,-2.7,2.55,2.59,-7.2,-6.8,tint=(.6,.5,.35),fine=1);r.lathe('metal',[(.2,2.59),(.05,2.75),(0,2.78)],(-2.9,0,-7),8,tint=(.6,.5,.35))
    for a in(-1,1):
        for b in(-1,1): r.box('metal',-2.9+a*.17-.012,-2.9+a*.17+.012,2.14,2.55,-7+b*.17-.012,-7+b*.17+.012,tint=(.6,.5,.35),fine=1)
    r.wall(-3.1,-2.7,0,2,-7.2,-6.8)
    for a in(-.55,.55): r.box('wood',2.9+a-.06,2.9+a+.06,0,2.2,-11.06,-10.94,tint=(.55,.42,.34),fine=1)
    r.box('wood',2.2,3.6,2.2,2.32,-11.08,-10.92,tint=(.55,.42,.34),fine=1);r.wall(2.3,3.5,0,2,-11.15,-10.85)
    r.box('limestone',-3.3,-2.5,0,.9,-15.35,-14.65,tint=T,fine=.5);r.surf('gold',lambda u,v:[-2.9+(.05+.02*v+.2*v**5)*np.cos(2*pi*u),1.22+(.05+.02*v+.2*v**5)*np.sin(2*pi*u),-14.6-1.15*v],18,12,away=(-2.9,1.22,-15.2),tint=(.9,.7,.45));r.surf('gold',lambda u,v:[-2.9+(.045+.02*v+.2*v**5)*np.cos(2*pi*u),1.22+(.045+.02*v+.2*v**5)*np.sin(2*pi*u),-14.6-1.15*v],18,12,to=(-2.9,1.22,-15.2),tint=(.4,.3,.2));r.box('metal',-2.95,-2.85,.9,1.2,-15.1,-14.95,tint=(.5,.45,.4),fine=1);r.wall(-3.3,-2.5,0,1.5,-15.6,-14.5)
    # two basins side by side, open to the front, with marks on their backs
    for x in(-1.35,1.35):
        for a,b in((-1.15,-1.0),(1.0,1.15)): r.box('limestone',x+a,x+b,0,1.9,-22.4,-20.6,tint=T,fine=.5)
        r.box('limestone',x-1.0,x+1.0,0,.42,-20.75,-20.6,tint=T,fine=.5);r.box('limestone',x-1.0,x+1.0,0,2.1,-22.4,-22.25,tint=T,fine=.5)
        for k in range(6): r.box('dark',x-.95,x-.95+(.4 if k%2 else .22),.45+.25*k,.47+.25*k,-22.25,-22.235,fine=2,tint=(.1,.08,.12))
    r.wall(-2.6,2.6,0,2,-22.5,-20.5);r.write()
    r=Room('bell');r.lathe('gold',[(.3,-.5),(.27,-.44),(.2,-.2),(.16,-.05),(0,0)],(0,0,0),20,tint=(.85,.68,.45));r.lathe('gold',[(.0,-.05),(.15,-.07),(.25,-.44),(.29,-.5)][::-1],(0,0,0),20,tint=(.3,.22,.15));r.lathe('metal',[(.01,-.55),(.045,-.5),(.01,-.42),(0,-.1)],(0,0,0),8,tint=(.3,.3,.3));r.write()
    r=Room('planks')
    for k in range(9): r.box('wood',-1.5,1.5,-.12,0,-k*.42-.38,-k*.42,tint=(.5+.05*(k%3),.46,.52),fine=.8,rough=.006)
    for sd in(-1,1): r.box('wood',sd*1.3-.09,sd*1.3+.09,-1.6,.55,-2.0,-1.82,tint=(.4,.36,.42),fine=.8)
    r.write()
if want('pier'):
    r=Room('pier');T=(.72,.72,.86);r.quad('slabs',(-11,0,8),(11,0,8),(11,0,-9),(-11,0,-9),to=(0,9,0),fine=.95,tint=T);r.wall(-12,12,-1,0,-9,8)
    for a,b,c,e,to in((-11,-11,8,-9,(-99,0,0)),(11,11,8,-9,(99,0,0)),(-11,11,8,8,(0,0,99)),(-11,11,-9,-9,(0,0,-99))): r.quad('limestone',(a,-3,c),(b,-3,e),(b,0,e),(a,0,c),to=to,tint=T)
    for a,b,c,e in((-11.6,-10.7,-9.5,8.5),(10.7,11.6,-9.5,8.5),(-11.6,11.6,-9.5,-8.7),(-11.6,11.6,7.7,8.5)): r.wall(a,b,0,3,c,e)
    r.box('limestone',-11,11,0,.13,-9,-8.6,tint=T,sides='xXYzZ')
    r.write();r=Room('bollard');r.lathe('metal',[(.6,0),(.6,.1),(.42,.16),(.38,1.0),(.62,1.12),(.66,1.3),(.5,1.42),(0,1.46)],(0,0,0),22,tint=(.35,.38,.46));r.write()
    r=Room('chain')
    # one metre of chain along -z: links, every second one turned
    for k in range(4):
        f=k%2;c=-.125-.25*k
        r.surf('rust',lambda u,v:[((.075+.028*np.cos(2*pi*v))*np.cos(2*pi*u) if not f else .028*np.sin(2*pi*v)),((.075+.028*np.cos(2*pi*v))*np.cos(2*pi*u) if f else .028*np.sin(2*pi*v)),c+(.145+.028*np.cos(2*pi*v))*np.sin(2*pi*u)],14,6,away=(0,0,c),tint=(.8,.75,.75),uv=(1,.2))
    r.write()
if want('bowl'):
    r=Room('bowl');r.lathe('wood',[(.0,0),(.05,.0),(.1,.03),(.135,.08),(.125,.08),(.09,.04),(0,.02)],(0,0,0),20,tint=(.95,.62,.4));r.write()
    r=Room('boots')
    for x,t in((-.1,.12),(.1,-.05)):
        r.lathe('dark',[(.05,.06),(.062,.1),(.06,.2),(.07,.34),(.075,.36),(.06,.34),(0,.16)],(x,0,.05),12,tint=(.22,.23,.27));r.surf('dark',lambda u,v:[x+.052*np.cos(2*pi*u)*(1-.25*v)+t*.1*v,.055+.05*np.sin(2*pi*u)*(1-.35*v),.08-.24*v],12,6,away=(x,.05,0),tint=(.22,.23,.27));r.surf('dark',lambda u,v:[x+.039*np.cos(2*pi*u)*(1-v)+t*.1,.055+.033*np.sin(2*pi*u)*(1-v),-.16-.03*v],12,2,to=(x,.05,-9),tint=(.22,.23,.27))
    r.write();r=Room('case');r.box('wood',-.26,.26,0,.38,-.09,.09,tint=(.55,.34,.22),fine=.3);[r.box('dark',x-.02,x+.02,-.002,.384,-.094,.094,tint=(.2,.14,.1),fine=1) for x in(-.16,.16)];r.box('dark',-.06,.06,.4,.42,-.012,.012,tint=(.2,.14,.1),fine=1);r.write()
if want('pictures'):
    g=np.random.default_rng(5);N=1024
    # an old photograph: a square tower with a clock whose figures run the other way
    P=Image.new('L',(N,N*3//4),205);d=ImageDraw.Draw(P);H=P.height
    for y in range(H): d.line((0,y,N,y),fill=int(214-46*y/H))
    d.rectangle((0,560,N,H),fill=128);[d.rectangle((x,470+(x*7)%60,x+118,640),fill=150+(x*13)%50) for x in range(-20,N,120)]
    d.rectangle((420,120,640,650),fill=178);d.rectangle((560,120,640,650),fill=140);d.rectangle((405,105,655,128),fill=150);d.polygon([(530,18),(470,106),(590,106)],fill=120)
    for x in range(430,560,26): d.rectangle((x,560,x+12,600),fill=110)
    cx,cy,R=492,250,62;d.ellipse((cx-R-8,cy-R-8,cx+R+8,cy+R+8),fill=96);d.ellipse((cx-R,cy-R,cx+R,cy+R),fill=236)
    from PIL import ImageFont
    f=ImageFont.load_default(20)
    for k in range(1,13): a=pi/2+k*pi/6;d.text((cx+50*np.cos(a),cy-50*np.sin(a)),str(k),fill=30,font=f,anchor='mm')
    d.line((cx,cy,cx-26,cy-20),fill=20,width=6);d.line((cx,cy,cx+12,cy-44),fill=20,width=4)
    a=np.asarray(P.filter(ImageFilter.GaussianBlur(1.6)),float);yy,xx=np.mgrid[0:H,0:N];v=1-.45*(((xx/N-.5)*2)**2+((yy/H-.5)*2)**2)/2;a=a*v+g.normal(0,7,a.shape);C=np.stack([a*1.02,a*.9,a*.7],-1);im=Image.fromarray(np.clip(C,0,255).astype('u1'));Q=Image.new('RGB',(N,H),(226,214,190));Q.paste(im.resize((N-70,H-70)),(35,35));Q.resize((1024,768)).save(O+'p-testour.png')
    # netting with holes
    n=512;y,x=np.mgrid[0:n,0:n]/n*8;q=np.minimum(np.abs((x+y)%1-.5),np.abs((x-y)%1-.5));m=(q<.11);A=np.zeros((n,n,4),'u1');A[...,:3]=(np.array([200,150,120])*(.8+.2*g.random((n,n,1)))).astype('u1');A[...,3]=np.where(m|(g.random((n,n))<.25),255,0);Image.fromarray(A).save(O+'p-net.png');print('pictures')
if want('rope'):
    # a rope of one metre along +x that hangs one metre deep: it is drawn to its length and made as slack as it has to be
    r=Room('rope');r.surf('rust',lambda u,v:[u,-4*u*(1-u)+.03*np.cos(2*pi*v),.03*np.sin(2*pi*v)],18,5,away=(.5,-.6,0),uv=(1,.1),tint=(1.5,1.35,1.0));r.write()
if want('pump'):
    r=Room('pump');B=(.34,.46,.56)
    r.box('lime',-1.1,1.1,.25,1.5,-.6,.6,tint=B,fine=.5);r.box('metal',-1.25,1.25,.1,.25,-.75,.75,tint=(.4,.4,.42),fine=.8);r.box('lime',-.95,.95,1.5,1.62,-.45,.45,tint=(.95,.95,.95),fine=1);r.lathe('metal',[(.07,1.6),(.07,2.3),(.1,2.32),(.1,2.4),(0,2.42)],(-.7,0,0),10,tint=(.4,.4,.42))
    for x in(-.8,.8):
        for z in(-.78,.78): r.surf('dark',lambda u,v:[x+.24*np.cos(2*pi*u)*np.where(v<.5,1,2-2*v),.24+.24*np.sin(2*pi*u)*np.where(v<.5,1,2-2*v),z+(np.sign(z)*.08)*np.minimum(1,2*v)],14,4,away=(x,.24,0),tint=(.2,.2,.22))
    # two thick pipes over the edge into the water
    for z in(-.3,.3): r.surf('lime',lambda u,v:[1.1+2.2*v,.8+.55*np.sin(pi*np.minimum(1,v*1.05))-1.8*np.maximum(0,v-.62)**1.2*4*.55+.13*np.sin(2*pi*u),z+.13*np.cos(2*pi*u)],10,16,away=(2.2,.6,z),tint=(.2,.27,.4))
    r.wall(-1.3,1.3,0,2,-.9,.9);r.write()

if want('felucca'):
    # an old trading ship, 13 m: hull with a deck, two masts, long slanting yards with the sails rolled up
    r=Room('felucca');W=(.5,.38,.3);H=lambda u:.0+1.35+1.0*np.abs(2*u-1)**2.6;B=lambda u:2.0*np.maximum(0,1-np.abs(2*u-1)**2.6)**.7
    for sd in(-1,1):
        r.surf('wood',lambda u,v:[-6.5+13*u+.5*(2*u-1)*v,-1.1+(H(u)+1.1)*v,sd*B(u)*np.sin(pi/2*np.minimum(1,.12+v))**.8],22,7,to=(0,0,sd*99),tint=W);r.surf('wood',lambda u,v:[-6.5+13*u+.5*(2*u-1)*v,.5+(H(u)-.5)*v,sd*(B(u)-.07)],22,3,to=(0,0,-sd*99),tint=(.6,.46,.36))
        r.surf('wood',lambda u,v:[-7.0+14*u,H(u)-.02+.1*np.sin(pi*v),sd*(B(u)-.12+.2*v)],22,2,to=(0,99,0),tint=(.8,.3,.22));r.surf('lime',lambda u,v:[-6.9+13.8*u,H(u)-.34+.16*v,sd*(B(u)+.015)],22,1,to=(0,0,sd*99),tint=(.75,.7,.55))
    r.surf('wood',lambda u,v:[-6.4+12.8*u,.62+.5*np.abs(2*u-1)**3,(2*v-1)*(B(u)-.05)],22,4,to=(0,99,0),tint=(.7,.56,.44))
    for x,h in((1.6,8.2),(-3.2,6.4)):
        r.lathe('wood',[(.15,.5),(.12,h*.6),(.07,h),(0,h)],(x,0,0),9,tint=(.6,.46,.36));L=h*.62;a=.62
        r.surf('wood',lambda u,v:[x+(2*u-1)*L*np.cos(a)-.06*np.cos(2*pi*v)*np.sin(a),h*.8+(2*u-1)*L*np.sin(a)+.06*np.cos(2*pi*v)*np.cos(a),.2+.06*np.sin(2*pi*v)],12,6,away=(x,h*.8,.2),tint=(.55,.42,.32))
        q=lambda u:(.1+.17*np.sin(pi*u))*(1+.16*np.sin(u*34));r.surf('plaster',lambda u,v:[x+(2*u-1)*L*.94*np.cos(a)-(q(u)*np.cos(2*pi*v)-.17)*np.sin(a),h*.8+(2*u-1)*L*.94*np.sin(a)+(q(u)*np.cos(2*pi*v)-.17)*np.cos(a),.2+q(u)*np.sin(2*pi*v)],34,9,away=(x,h*.8-.17,.2),tint=(.92,.84,.7))
        for e in(-1,1):
            for d in(-1.1,1.1): r.box('dark',0,0,0,0,0,0) if False else r.surf('rust',lambda u,v:[x+d*(1-u)+.012*np.cos(2*pi*v),H(.5)+(h*.93-H(.5))*u,e*1.85*(1-u)+.012*np.sin(2*pi*v)],2,4,away=(x+d/2,h/2,e*.9),tint=(.5,.42,.36),uv=(4,.1))
    r.box('wood',-6.0,-4.4,.8,2.0,-.95,.95,tint=(.55,.42,.34),fine=.8);r.box('wood',-6.15,-4.25,2.0,2.1,-1.1,1.1,tint=(.4,.3,.25),fine=.8);r.write()

if want('wave'):
    # the bow wave of a ship: a long back, a crest that falls over towards -x, foam on its head and at its foot
    r=Room('wave');PX=[2.6,1.7,.9,.3,-.15,-.52,-.72,-.62,-.3,-.12,-.2,-.5,-.95];PY=[0,.3,.85,1.4,1.66,1.62,1.38,1.2,1.12,.75,.4,.14,0];K=np.linspace(0,1,len(PX));T=lambda u:np.maximum(0,1-np.abs(2*u-1)**3.2)**.6;W=lambda u:1+.09*np.sin(u*17)+.06*np.sin(u*41+1)
    X=lambda u,v:np.interp(v,K,PX)*(.55+.45*T(u))+.14*np.sin(u*13)+.5*np.abs(2*u-1)**2;Y=lambda u,v:np.interp(v,K,PY)*T(u)*W(u)
    r.surf('water',lambda u,v:[X(u,v),Y(u,v),1.55*(2*u-1)],26,30,to=(0,99,0),tint=(.5,.75,.95),uv=(1.6,2.4))
    for a,b,s0 in((.34,.6,.05),(.86,1.0,.07)):
        q=lambda u,v:a+(b-a)*v+.03*np.sin(u*37)*(v-.5)
        r.surf('lime',lambda u,v:[X(u,q(u,v))-(.05+s0*np.sin(u*53)*np.sin(v*9))*(1 if a>.8 or 1 else 0)*np.sin(pi*v),Y(u,q(u,v))+(.05+s0*(np.sin(u*47+v*5)**2))*np.sin(pi*v),1.5*(2*u-1)],60,8,to=(-1,99,0) if a<.8 else (-3,99,0),tint=(1.25,1.3,1.35),rough=.03,seed=3)
    r.write()
