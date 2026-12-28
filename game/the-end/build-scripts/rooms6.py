"""python3 -I rooms6.py: the market lane after photographs: vaults of brick, dark cobbles, a café with painted doors and tiles, dresses, plates, lanterns; then the white lane to the gate"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
import shape;shape.METRES.update(brick=2,cobble=2.6,tile=1.2,studs=1,lime=3)
T=open('/root/r32scripts/echo10/rooms1.py').read();a,b,c=T.index('# -- the medina: covered'),T.index("KIND=["),T.index('# the open lane:');e=T.index('# -- the kitchen')
REST=T[c:e];head=T[:b].replace("r=Room('medina')","r=Room('souk')").replace("r.quad('slabs'","r.quad('cobble'").replace("""r.surf('wood',lambda u,v:[x-sd*.03""","""r.surf('studs',lambda u,v:[x-sd*.03""").replace("uv=(1.2,2.2),tint=tint)","uv=(1,1),tint=tint)")
head=head.replace("    for q in range(9): r.lathe('metal',[(.02,-.01),(.0,.02)],(x-sd*.05,.5+.3*(q//3),z-.3+.3*(q%3)),6,tint=(.2,.2,.2))\n","    for q in(-1,1): r.lathe('metal',[(.035,-.02),(.05,0),(.02,.03)],(x-sd*.07,1.02,z+q*.09),8,tint=(.9,.75,.4))\n")
exec(head)
BLUE=(.22,.5,.86);OCHRE=(.93,.72,.30);W=2.5
def cloth(x,y,z,c,h=1.05,w=.24,turn=0.,arms=True,trim=(1.0,.8,.35)):
    """a dress on its hanger: a folded tube, two sleeves and an embroidered front. It looks along +x turned by `turn`"""
    C,S=np.cos(turn),np.sin(turn);P=lambda a,b,d:[x+a*C+b*S,y+d,z-a*S+b*C]
    f=lambda v:np.interp(v,[0,.06,.12,.34,.5,1],[.18,.62,.86,.72,.72,1.25])*w
    r.surf('plaster',lambda u,v:P((.36*f(v)+.018*np.sin(u*2*pi*7+x)*v)*np.sin(2*pi*u),(f(v)+.03*np.sin(u*2*pi*7+z)*v)*np.cos(2*pi*u),-h*v),18,7,away=(x,y-h/2,z),tint=c)
    if arms:
        for s in(-1,1): r.surf('plaster',lambda u,v:P(.05*np.sin(2*pi*u),s*(.8*w+.30*w*v+.055*np.cos(2*pi*u)),-.09-.46*v+.05*np.cos(2*pi*u)*s),7,3,away=(x+s*w*S,y-.3,z+s*w*C),tint=c)
    r.surf('gold',lambda u,v:P(.37*f(.1+.35*v)+.012,(.05+.05*(1-v))*(2*u-1),-h*(.05+.36*v)),2,5,to=P(9,0,0),tint=trim)
    r.box('metal',x-.006,x+.006,y,y+.12,z-.006,z+.006,fine=3,tint=(.5,.5,.5))
def plate(x,y,z,q,c,c2,n):
    """a painted plate against a wall: n is the way it looks (x)"""
    for a0,a1,d,k in((1,.72,.0,c),(.72,.4,-.012,c2),(.4,0,-.014,c)): r.surf('plaster',lambda u,v:[x+n*(.03+d),y+q*(a0+(a1-a0)*v)*np.sin(2*pi*u),z+q*(a0+(a1-a0)*v)*np.cos(2*pi*u)],14,1,to=(x+n*9,y,z),tint=k)
DRESS=[(.92,.12,.16),(.98,.96,.92),(.86,.1,.46),(.15,.45,.62),(.96,.55,.2),(.42,.16,.5),(.12,.5,.36),(.98,.8,.62),(.98,.95,.88),(.65,.08,.14),(.25,.62,.72)]
POT=[((.95,.68,.14),(.2,.3,.5)),((.16,.36,.66),(.95,.93,.86)),((.94,.93,.88),(.18,.36,.62)),((.75,.22,.12),(.95,.75,.25)),((.2,.55,.5),(.95,.8,.3))]
def lamp(x,y,z,s=1.,long=.4):
    """a lantern of iron and yellow glass"""
    for k in range(6):
        g=k*pi/3
        r.surf('metal',lambda u,v:[x+s*(.075+.062*v)*np.cos(g)+.008*(2*u-1),y+s*.34*v,z+s*(.075+.062*v)*np.sin(g)],1,2,away=(x,y+.1,z),tint=(.12,.12,.12))
    r.lathe('metal',[(.02,-.06),(.09,-.01),(.085,.01)],(x,y,z),8,tint=(.12,.12,.12));r.lathe('metal',[(.15*s,.34*s),(.17*s,.37*s),(.1*s,.46*s),(.02,.52*s)],(x,y,z),10,tint=(.12,.12,.12));r.box('metal',x-.01,x+.01,y+.5*s,y+.5*s+long,z-.01,z+.01,tint=(.1,.1,.1),fine=3)
def cable(P,q=.018):
    """a black cable from point to point, hanging a little"""
    for A,B in zip(P,P[1:]):
        A,B=np.array(A,float),np.array(B,float);n=8;d=(B-A)/np.linalg.norm(B-A);s=np.cross(d,(0,1,0) if abs(d[1])<.8 else (1,0,0));s/=np.linalg.norm(s);t=np.cross(d,s);g=.06*np.linalg.norm(B-A)*(abs(d[1])<.7)
        r.surf('metal',lambda u,v:[A[i]+(B[i]-A[i])*v+q*(s[i]*np.cos(2*pi*u)+t[i]*np.sin(2*pi*u))-(g*np.sin(pi*v) if i==1 else 0) for i in range(3)],5,n,away=tuple((A+B)/2-(0,g,0)),tint=(.05,.05,.06))
def cafe(z0,z1):
    """a wall of painted ashlar with arched doors, marble feet, tiles"""
    x=-W;L=z0-z1;r.quad('lime',(x,2.95,z0),(x,2.95,z1),(x,3.3,z1),(x,3.3,z0),to=(0,3,z0-L/2),tint=OCHRE)
    zc=(z0+z1)/2;R=.78;S=1.75
    r.surf('lime',lambda u,v:[x,(S+R*np.sin(pi*u))*(1-v)+2.95*v,zc+R*np.cos(pi*u)],16,3,to=(0,2,zc),tint=OCHRE)
    r.surf('studs',lambda u,v:[x-.16,(S+(R)*np.sin(pi*u))*v,zc+R*np.cos(pi*u)],16,3,to=(0,1,zc),uv=(1,1),tint=(.95,.76,.32));r.surf('lime',lambda u,v:[x-.16*v,S+R*np.sin(pi*u),zc+R*np.cos(pi*u)],16,1,to=(x,S,zc),tint=OCHRE)
    for s in(-1,1):
        r.quad('lime',(x,0,zc+s*R),(x-.16,0,zc+s*R),(x-.16,S,zc+s*R),(x,S,zc+s*R),to=(x,1,zc),tint=OCHRE);e=z0 if s>0 else z1
        r.quad('lime',(x,1.0,zc+s*R),(x,1.0,e),(x,2.95,e),(x,2.95,zc+s*R),to=(0,1.5,zc),tint=OCHRE);r.box('limestone',x,x+.05,0,1.0,min(zc+s*R,zc+s*(R+.42)),max(zc+s*R,zc+s*(R+.42)),sides='XYzZ',tint=(.86,.88,.92))
        r.quad('tile',(x,.0,zc+s*(R+.42)),(x,.0,e),(x,1.0,e),(x,1.0,zc+s*(R+.42)),to=(0,.5,zc),fine=.5);r.quad('tile',(x+.012,1.0,zc+s*(R+.52)),(x+.012,1.0,e),(x+.012,2.0,e),(x+.012,2.0,zc+s*(R+.52)),to=(0,.5,zc),fine=.5)
        for k in range(9):
            g=pi/2+s*(-pi/2+pi/2*k/8.5);A0,A1=R+.02,R+.3;r.surf('metal',lambda u,v:[x+.008,S+(A0+(A1-A0)*v)*np.sin(g)+.008*(2*u-1),zc+(A0+(A1-A0)*v)*np.cos(g)],1,2,to=(0,S,zc),tint=(.12,.08,.03))
def table(x,z,t=0.):
    r.box('lime',x-.36,x+.36,.72,.75,z-.55,z+.55,sides='xXyYzZ',tint=(.95,.94,.92));[r.box('metal',x+a*.3-.014,x+a*.3+.014,0,.72,z+b*.46-.014,z+b*.46+.014,tint=(.3,.3,.32),fine=3) for a in(-1,1) for b in(-1,1)]
    r.lathe('plaster',[(.03,.75),(.035,.83),(.03,.83)],(x+.1,0,z+.2),8,tint=(.6,.3,.1));r.lathe('gold',[(.05,.75),(.07,.79),(.055,.88),(.02,.9)],(x-.05,0,z-.1),10)
def seat(x,z,g):
    """a bent metal chair with a round white seat"""
    C,S=np.cos(g),np.sin(g);M=(.32,.32,.35)
    r.lathe('lime',[(.19,.44),(.2,.46),(.18,.48),(0,.485)],(x,0,z),14,tint=(.92,.92,.9));P=lambda a,b:(x+a*C+b*S,z-a*S+b*C)
    for a in(-.15,.15):
        for b in(-.14,.14): X,Z=P(a,b);r.box('metal',X-.01,X+.01,0,.45,Z-.01,Z+.01,tint=M,fine=3)
    for w,h in((.17,.42),(.09,.32)): r.surf('metal',lambda u,v:[x+(w*np.cos(pi*u))*C+(-.17)*S+.011*(2*v-1)*S,.48+h*np.sin(pi*u)**.6,z-(w*np.cos(pi*u))*S-.17*C+.011*(2*v-1)*C],14,1,to=(x,9,z),tint=M);r.surf('metal',lambda u,v:[x+(w*np.cos(pi*u))*C-.17*S,.48+(h-.022*v)*np.sin(pi*u)**.6,z-(w*np.cos(pi*u))*S-.17*C],14,1,to=(x+S*9,.6,z+C*9),tint=M)
KIND=['clock','perfume','cloth','perfume','gold','gold','cloth','perfume'];SPR,RV=3.1,2.35
for i in range(9):
    z1=3-4*i;z0=z1-4;c=(z0+z1)/2
    for sd in(-1,1):
        eat=sd==-1 and i in(1,2,5);o=(sd==1 and i<8) or (sd==-1 and i in(3,6,7))
        if eat: cafe(z1,z0)
        else: front(sd,sd*W,z1,z0,SPR,(c,1.25,2.5) if o else None,'lime',(1,1,1))
        if o:
            kind=KIND[i%8] if sd==1 else KIND[(i+3)%8];shop(sd,c,kind);x=sd*W
            # the green iron frame with its scalloped board, and what hangs from it
            r.surf('lime',lambda u,v:[x-sd*(.03+.62*v),2.86-.12*v,c-1.45+2.9*u],6,2,to=(x,9,c),tint=(1,1,1));r.surf('lime',lambda u,v:[x-sd*(.03+.62*v),2.85-.12*v,c-1.45+2.9*u],6,2,to=(x,-9,c),tint=(.6,.66,.6));r.surf('lime',lambda u,v:[x-sd*.655,2.74-(.10+.07*np.abs(np.sin(pi*10*u)))*v,c-1.45+2.9*u],60,1,to=(0,2.7,c),tint=(1,1,1))
            for e in(-1.4,1.4): r.box('metal',min(x,x-sd*.62),max(x,x-sd*.62),2.42,2.45,c+e-.02,c+e+.02,tint=(.08,.3,.22),fine=2)
            r.box('metal',x-sd*.62-.015,x-sd*.62+.015,2.42,2.45,c-1.4,c+1.4,tint=(.08,.3,.22),fine=2,sides='xXyYzZ')
            if kind=='cloth':
                for k in range(8): cloth(x-sd*.6,2.36,c-1.2+k*.34,rnd.choice(DRESS),rnd.uniform(.95,1.25),.23,pi/2+rnd.uniform(-.25,.25))
            elif kind in('perfume','clock'):
                for e in(-1,1):
                    for k in range(8 if kind=='perfume' else 0):
                        q=rnd.uniform(.12,.17);p=rnd.choice(POT);plate(x,.62+.36*(k//2)+.02*e,c+e*(1.45+.32*(k%2)) ,q,p[0],p[1],-sd)
                for k in range(3): lamp(x-sd*.6,1.98,c-.9+.9*k,.6,.12)
        elif not eat: door(sd,c)
        # clothes on rails along the right side, before the pier between two shops
        if sd==1 and i in(2,4,5,6,7):
            x=sd*(W-.35)
            for k in range(3): cloth(x,2.0+.35*(k%2),z0-.52+.42*k,rnd.choice(DRESS),1.15,.22,pi+rnd.uniform(-.2,.2))
        x=sd*W;r.box('brick',min(x,x-sd*.24),max(x,x-sd*.24),0,SPR,z0-.2,z0+.2,sides='xXzZ')
    # the vault of brick, broad ribs, in every fourth bay a hole for the light
    hole=i in(3,7);r.surf('brick',lambda u,v:[-W*np.cos(pi*u),SPR+RV*np.sin(pi*u)+.05*np.sin(9*u+3*v+i),z1-4*v],20,8,to=(0,2.5,c),uv=(4,2),cut=(lambda q:(np.abs(q[:,0])<.775)&(np.abs(q[:,2]-c)<.5)) if hole else None)
    r.surf('brick',lambda u,v:[-(W-.24)*np.cos(pi*u),SPR+(RV-.24)*np.sin(pi*u),z0-.2+.4*v],20,1,to=(0,3,z0),uv=(4,.2))
    for e in(-.2,.2): r.surf('brick',lambda u,v:[-(W-.24*v)*np.cos(pi*u),SPR+(RV-.24*v)*np.sin(pi*u),z0+e],20,1,to=(0,3,z0+e*30),uv=(4,.12),tint=(1.15,1.1,1.0))
r.quad('lime',(-W,0,3),(W,0,3),(W,5.6,3),(-W,5.6,3),to=(0,2,0),tint=(.85,.82,.78));r.wall(-3,3,0,4,2.9,3.4)
r.surf('studs',lambda u,v:[1.1*np.cos(pi*u),(1.9+1.1*np.sin(pi*u))*v,2.98],14,3,to=(0,1,0),uv=(1,1),tint=BLUE)
# the café: tables along the left wall, and a strip on the ground left free for whoever walks
for z in(-2.0,-3.9,-6.2,-8.0,-18.2,-20.2): table(-2.02,z);seat(-1.95,z+.78,pi);seat(-1.95,z-.78,0.)
for a,b in((-1.2,-8.9),(-17.4,-21.1)): r.wall(-2.5,-1.62,0,1,b,a)
for i,z in enumerate((-5,-13,-21,-29)): lamp(0,3.55,z,1.5,1.3)
cable([(-2.42,3.2,2.5),(-2.3,3.75,-2),(-2.42,3.25,-5),(-2.35,3.3,-12),(-2.4,3.5,-17),(-2.38,3.2,-24),(-2.3,3.4,-32)]);cable([(2.42,3.15,1),(2.3,3.6,-6),(2.4,3.2,-13),(2.36,3.5,-22),(2.4,3.2,-32)],.014);cable([(-2.35,3.75,-2),(0,5.1,-5),(2.3,3.6,-6)],.01)
r.box('lime',-2.5,-2.05,2.95,3.5,-10.6,-9.7,sides='XyYzZ',tint=(.9,.9,.88));r.box('metal',-2.05,-2.04,3.0,3.45,-10.5,-9.95,sides='X',tint=(.25,.25,.27))
# a string of small red flags with a white disc
for k in range(26):
    z=1.6-.42*k;y=2.93-.05*np.sin(k*.9);h=np.sin(k*1.7)*.05;r.surf('plaster',lambda u,v:[-2.36+h*v,y-.24*v,z-.15+.3*u],3,2,to=(0,2.6,z),tint=(.82,.05,.08));r.surf('plaster',lambda u,v:[-2.35+h*.5,y-.12+.07*v*np.sin(2*pi*u),z+.07*v*np.cos(2*pi*u)],10,1,to=(0,2.6,z),tint=(1,1,1))
rest=REST.replace("'plaster',WHITE)","'lime',(1,1,1))").replace("r.box('plaster'","r.box('lime'").replace("r.quad('plaster'","r.quad('lime'").replace('tint=WHITE','tint=(1,1,1)').replace("(.2,.55,.4)","(.25,.55,.42)")
rest=rest.replace("r.write()","""PINK=[(.85,.12,.5),(.92,.2,.6),(.75,.08,.42),(.3,.5,.2)]
for sd,z in((1,-35.6),(-1,-43),(1,-49.4),(-1,-55)):
    # a climbing plant with flowers over a corner of the wall
    for k in range(520):
        q=rnd.gauss(0,.55);h=4.5-abs(rnd.gauss(0,.6))-.5*q*q;x=sd*(W-.04-abs(rnd.gauss(0,.13)));s=rnd.uniform(.035,.06);g=rnd.uniform(0,6.28);t=rnd.choice(PINK)
        r.surf('plaster',lambda u,v:[x-sd*s*.7*(u-v)*np.cos(g),h+s*(u+v-1),z+q+s*(u-v)*np.sin(g+.6)+s*.4*(u+v-1)],1,1,to=(0,h+1,z+q),tint=t)
for sd,z in((1,-41.5),(-1,-37),(-1,-50.5),(1,-55.5)):
    x=sd*(W-.3);r.lathe('limestone',[(.13,0),(.2,.3),(.22,.38),(.19,.38),(.0,.35)],(x,0,z),12,tint=(1,.55,.35));r.wall(x-.2,x+.2,0,.5,z-.2,z+.2)
    for k in range(90): g=rnd.uniform(0,6.28);h=rnd.uniform(.4,.95);q=rnd.uniform(.02,.26);X,Z=x+q*np.cos(g),z+q*np.sin(g);r.surf('plaster',lambda u,v:[X+.07*(u-.5)*(1-v)*np.cos(g+1.5)+.1*v*np.cos(g),.36+(h-.36)*v+.0*u,Z+.07*(u-.5)*(1-v)*np.sin(g+1.5)+.1*v*np.sin(g)],1,2,away=(x,.3,z),tint=(.2,.42,.16) if k%4 else (.9,.2,.3))
r.write()""",1)
exec(rest)
