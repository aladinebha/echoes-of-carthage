"""python3 -I rooms8.py [names]: the places of chapter 5: the shore of Lake Ichkeul, its mountain, the hut, the hall of the names, the marsh of the stag, and the small things"""
import sys;mine=sys.argv[1:];sys.argv=['rooms3.py','none'];sys.path.insert(0,'/root/r32scripts/echo7')
exec(compile(open('/root/r32scripts/echo10/rooms3.py').read(),'rooms3','exec'))
shape.METRES.update(photo=1,rust=2,hill=60,mud=3,sheet=1,empty=1,plank=1)
want=lambda n:not mine or n in mine
rnd=random.Random(21);PLANK=(1.0,1.08,1.16);OLD=(.8,.84,.88)
def wave(x,z,s=0): return .5*np.sin(x*.31+s)+.3*np.sin(z*.43+x*.17+2*s)+.2*np.sin(x*.83-z*.61+s)
def deck(r,x0,x1,z0,z1,along='x',w=.2,y=0,legs=1.8):
    """boards laid across (along='x': each board runs along x), with posts below"""
    L=z1-z0 if along=='x' else x1-x0;n=max(1,round(L/w))
    for i in range(n):
        a,b=i*L/n,(i+1)*L/n-.014;t=rnd.uniform(.72,1.05);c=tuple(t*q for q in PLANK);h=y+rnd.uniform(-.006,.006);e=rnd.uniform(0,.05)
        if along=='x': r.box('plank',x0-e,x1+rnd.uniform(0,.05),h-.05,h,z0+a,z0+b,sides='xXYzZ',tint=c,fine=9)
        else: r.box('plank',x0+a,x0+b,h-.05,h,z0-e,z1+rnd.uniform(0,.05),sides='xXYzZ',tint=c,fine=9)
    for e in(x0+.1,x1-.1):
        r.box('plank',e-.06,e+.06,y-.2,y-.05,z0,z1,sides='xXzZ',tint=OLD,fine=2)
        for k in range(max(2,round((z1-z0)/legs)+1)): z=z0+.12+(z1-z0-.24)*k/max(1,round((z1-z0)/legs));r.lathe('plank',[(.075,-1.6),(.07,y-.05)],(e,0,z),7,tint=OLD)
def rail(r,a,b,y=0,h=.95):
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=max(1,round(L/1.7));D=(b-a)/L
    for i in range(n+1): p=a+(b-a)*i/n;r.lathe('plank',[(.055,y-.3),(.05,y+h),(0,y+h+.02)],(p[0],0,p[1]),7,tint=OLD)
    for q in(.5,h-.04): r.surf('plank',lambda u,v:[a[0]+(b[0]-a[0])*u+.04*np.cos(2*pi*v)*D[1],y+q+.04*np.sin(2*pi*v)+.012*np.sin(u*9),a[1]+(b[1]-a[1])*u-.04*np.cos(2*pi*v)*D[0]],max(2,round(L)),6,away=((a[0]+b[0])/2,y+q,(a[1]+b[1])/2),tint=tuple(1.15*k for k in OLD),uv=(L/1.5,.2))
# the boards: a long way, three places to count, a terrace with the hut, and a jetty
if want('lakeshore'):
    r=Room('lakeshore')
    deck(r,-1.2,1.2,-34,8);deck(r,1.22,4.6,-9.6,-6.4,'z');deck(r,-4.6,-1.22,-19.6,-16.4,'z');deck(r,1.22,4.6,-29.6,-26.4,'z');deck(r,-5.6,3.2,-39.5,-34.02);deck(r,-.9,.9,-47,-39.52)
    for s in(-1,1):
        cuts=[8,-6.4,-9.6,-34] if s>0 else [8,-16.4,-19.6,-34]
        if s>0: seg=[(8,-6.4),(-9.6,-26.4),(-29.6,-34)]
        else: seg=[(8,-16.4),(-19.6,-34)]
        for a,b in seg: rail(r,(s*1.16,a),(s*1.16,b));r.wall(s*1.2-.1,s*1.2+.1,0,2,b,a)
    for x,z in((3,-8),(-3,-18),(3,-28)):
        s=1 if x>0 else -1;rail(r,(s*4.5,z-1.55),(s*4.5,z+1.55));rail(r,(s*1.25,z+1.55),(s*4.5,z+1.55));rail(r,(s*1.25,z-1.55),(s*4.5,z-1.55))
        r.wall(*sorted((s*4.45,s*4.8)),0,2,z-1.6,z+1.6);r.wall(*sorted((s*1.2,s*4.6)),0,2,z+1.5,z+1.8);r.wall(*sorted((s*1.2,s*4.6)),0,2,z-1.8,z-1.5)
    rail(r,(3.1,-34.1),(3.1,-39.4));rail(r,(1.25,-34.1),(3.1,-34.1));rail(r,(1,-39.4),(3.1,-39.4));rail(r,(-1.6,-39.4),(-.95,-39.4))
    r.wall(3.05,3.4,0,2,-39.6,-34);r.wall(1.2,3.2,0,2,-34.1,-33.9);r.wall(.85,3.2,0,2,-39.7,-39.35);r.wall(-1.7,-.85,0,2,-39.7,-39.35);r.wall(-6,-1.2,0,2,-34.1,-33.9)
    for s in(-1,1): r.wall(s*.95-.08,s*.95+.08,0,2,-47,-39.5)
    r.wall(-1,1,0,2,-47.3,-46.95);r.wall(-2,2,0,2,8,8.4);r.wall(-9,9,-.5,0,-48,9)
    for z in(-41,-43.5,-46.8):
        for s in(-1,1): r.lathe('plank',[(.08,-1.6),(.075,.55),(0,.6)],(s*.95,0,z),8,tint=OLD)
    # the hut at the back of the terrace
    X0,X1,Z0,Z1,H=-5.5,-1.7,-39.4,-35.6,2.35
    n=19
    for i in range(n):
        a=Z0+(Z1-Z0)*i/n;b=a+(Z1-Z0)/n-.012;t=rnd.uniform(.8,1.05);c=(.42*t,.62*t,.7*t)
        if not(-38.1<(a+b)/2<-37.0): r.box('plank',X1-.05,X1,0,H,a,b,sides='XzZ',tint=c,fine=2)
        else: r.box('plank',X1-.05,X1,2.05,H,a,b,sides='XyzZ',tint=c,fine=2)
        r.box('plank',X0,X0+.05,0,H,a,b,sides='xzZ',tint=c,fine=2)
    for i in range(n):
        a=X0+(X1-X0)*i/n;b=a+(X1-X0)/n-.012;t=rnd.uniform(.8,1.05);c=(.42*t,.62*t,.7*t);win=-3.3<(a+b)/2<-2.3
        for z,sd in((Z1,'Z'),(Z0,'z')):
            for y0,y1 in(((0,1.0),(1.75,H)) if win and sd=='Z' else ((0,H),)): r.box('plank',a,b,y0,y1,z-.05 if sd=='Z' else z,z if sd=='Z' else z+.05,sides='xX'+sd,tint=c,fine=2)
    r.box('plank',-3.35,-2.25,.96,1.0,Z1-.02,Z1+.06,tint=OLD);r.box('plank',-3.35,-2.25,1.75,1.8,Z1-.02,Z1+.05,tint=OLD);r.box('plank',-2.82,-2.78,1,1.75,Z1-.03,Z1,tint=OLD);r.box('dark',-3.3,-2.3,1,1.75,Z1-.4,Z1-.12,tint=(.3,.26,.2))
    r.box('plank',X1-.04,X1+.05,0,2.1,-38.12,-38.02,tint=OLD);r.box('plank',X1-.04,X1+.05,0,2.1,-37.08,-36.98,tint=OLD);r.box('dark',X1-.8,X1-.3,0,2.05,-38.1,-37.0,tint=(.2,.18,.15))
    for k,(za,zb) in enumerate(((Z1+.5,(Z0+Z1)/2),((Z0+Z1)/2,Z0-.5))):
        r.surf('rust',lambda u,v:[X0-.35+(X1-X0+.75)*u,(H-.05+.62*v if k==0 else H+.57-.62*v)+.022*np.sin(u*150),za+(zb-za)*v],90,3,to=(-3.5,99,-37.5),tint=(1.0,.92,.9),uv=(2.4,1.2));r.surf('rust',lambda u,v:[X0-.35+(X1-X0+.75)*u,(H-.07+.62*v if k==0 else H+.55-.62*v)+.022*np.sin(u*150),za+(zb-za)*v],90,3,to=(-3.5,-99,-37.5),tint=(.5,.42,.4),uv=(2.4,1.2))
    for x in(X0,X1-.03): r.surf('plank',lambda u,v:[x+0*u,H-.02+v*(.6*(1-np.abs(2*u-1))),Z0+(Z1-Z0)*u],8,2,to=(99 if x>-3 else -99,2,-37.5),tint=(.4,.58,.66))
    r.wall(X0,X1,0,3,Z0,Z1)
    # a bench at the wall, a rack with nets of the counters
    r.box('plank',-4.9,-3.6,.42,.47,-35.35,-34.98,tint=PLANK);[r.box('plank',x,x+.07,0,.42,-35.3,-35.03,tint=OLD) for x in(-4.8,-3.75)]
    # mud: wet banks beside the boards
    r.surf('mud',lambda u,v:[-16+34*u,-.76+.2*wave(-16+34*u,12-64*v)-.45*np.clip((-19+34*u)/7,-.25,1),12-64*v],44,64,to=(0,99,0),tint=(.8,.72,.6))
    r.write()
if want('jebel'):
    # the mountain of Ichkeul and the hills round the lake, far away; units of metres
    r=Room('jebel')
    def hill(cx,cz,W,D,h,s,tint,mat='hill'):
        f=lambda u,v:[cx+W*(u-.5),-6+h*np.clip(1-((2*u-1)**2+(2*v-1)**2),0,1)**.8*(.72+.16*np.sin(u*11+s)+.12*np.sin(u*23+v*9+2*s))+h*.05*np.sin(u*47+s)*np.sin(v*31)*np.clip(1-((2*u-1)**2+(2*v-1)**2),0,1),cz+D*(v-.5)]
        r.surf(mat,f,46,14,to=(cx,1e4,cz),tint=tint,uv=(W/90,D/90))
    hill(-330,-560,760,340,170,1,(.62,.66,.44));hill(240,-720,560,240,62,3,(1.0,.88,.62));hill(560,-420,420,260,48,5,(1.0,.9,.66));hill(-640,-60,380,460,70,2,(.9,.84,.6));r.shade=lambda *a,**k:None;r.write()
if want('hut'):
    r=Room('hut');X,Z0,Z1,H=3.0,-3.6,3.2,2.5
    n=34
    for i in range(n): a=-X+2*X*i/n;t=rnd.uniform(.7,1);r.box('plank',a,a+2*X/n-.012,-.05,rnd.uniform(-.004,.004),Z0,Z1,sides='xXYzZ',tint=(.8*t,.68*t,.55*t),fine=3)
    for i in range(36):
        a=Z0+(Z1-Z0)*i/36;b=a+(Z1-Z0)/36-.01;t=rnd.uniform(.8,1.02);c=(.62*t,.54*t,.44*t)
        r.box('plank',-X-.05,-X,0,H+.52,a,b,sides='XzZ',tint=c,fine=2);r.box('plank',X,X+.05,0,H+.52,a,b,sides='xzZ',tint=c,fine=2)
    for i in range(32):
        a=-X+2*X*i/32;b=a+2*X/32-.01;t=rnd.uniform(.8,1.02);c=(.62*t,.54*t,.44*t);m=(a+b)/2
        for y0,y1 in(((2.02,H+.52),) if -.52<m<.52 else ((0,1.0),(1.75,H+.52)) if 1.2<m<2.3 else ((0,H+.52),)): r.box('plank',a,b,y0,y1,Z0-.05,Z0,sides='ZxXyY',tint=c,fine=2)
        r.box('plank',a,b,0,H+.52,Z1,Z1+.05,sides='zxX',tint=c,fine=2)
    for z in(-2.4,0,2.2): r.box('plank',-X,X,H-.02,H+.14,z-.08,z+.08,sides='yzZ',tint=(.5,.42,.34))
    r.surf('rust',lambda u,v:[-X+2*X*u,H+.5+.0*v+.02*np.sin(u*140),Z0+(Z1-Z0)*v],70,4,to=(0,-9,0),tint=(.5,.46,.44),uv=(3,3))
    for a,b in((-.62,-.52),(.52,.62)): r.box('plank',a,b,0,2.1,Z0-.06,Z0+.05,tint=OLD)
    r.box('plank',-.62,.62,2.02,2.12,Z0-.06,Z0+.05,tint=OLD);r.box('plank',1.15,2.35,.95,1.0,Z0-.04,Z0+.12,tint=OLD);r.box('plank',1.72,1.78,1,1.75,Z0-.03,Z0,tint=OLD)
    # two camp beds
    for x,z in((-2.1,.2),(2.1,1.5)):
        for a in(-.42,.38): r.box('metal',x+a,x+a+.04,.3,.34,z-1.02,z+1.02,tint=(.4,.42,.42));
        for a in(-.42,.38):
            for q in(-1,.96): r.box('metal',x+a,x+a+.04,0,.62 if q<0 else .5,z+q,z+q+.04,tint=(.4,.42,.42))
        r.surf('plaster',lambda u,v:[x-.4+.8*u,.36+.1*np.sin(pi*np.clip(u*1.0,0,1))**.3+.012*np.sin(v*22+u*4),z-.98+1.96*v],10,20,to=(x,9,z),tint=(.42,.5,.62));r.surf('plaster',lambda u,v:[x-.3+.6*u,.47+.09*np.sin(pi*u)**.5*np.sin(pi*v)**.5,z-.95+.36*v],10,8,to=(x,9,z),tint=(1.05,1.02,.95))
        r.wall(x-.45,x+.45,0,1,z-1.05,z+1.05)
    # table with the lamp, a small stove, a shelf with folders
    r.box('plank',1.3,2.9,.72,.77,-3.3,-2.45,tint=PLANK,fine=.6)
    for a in(1.38,2.76):
        for q in(-3.22,-2.6): r.box('plank',a,a+.07,0,.72,q,q+.07,tint=OLD)
    r.wall(1.25,2.95,0,1,-3.35,-2.4)
    r.lathe('dark',[(.0,.2),(.24,.2),(.26,.25),(.26,.78),(.2,.84),(0,.84)],(-2.45,0,-2.75),16,tint=(.3,.28,.28));r.lathe('dark',[(.06,.84),(.06,2.5)],(-2.45,0,-2.75),10,tint=(.3,.28,.28));[r.box('dark',-2.45+a-.02,-2.45+a+.02,0,.22,-2.75+q-.02,-2.75+q+.02,tint=(.3,.3,.3)) for a in(-.15,.15) for q in(-.15,.15)];r.wall(-2.8,-2.1,0,1,-3.1,-2.4)
    for y in(1.45,1.85): r.box('plank',-3,-2.72,y,y+.03,-1.9,-1.15,tint=OLD)
    for i in range(9): t=rnd.uniform(.5,1);r.box('plaster',-2.98,-2.76,1.48,1.48+rnd.uniform(.24,.3),-1.86+.075*i,-1.8+.075*i,tint=rnd.choice([(.3*t,.5*t,.4*t),(.8*t,.7*t,.5*t),(.5*t,.3*t,.25*t)]))
    r.quad('sheet',(-.72,1.05,Z1-.02),(-1.92,1.05,Z1-.02),(-1.92,1.95,Z1-.02),(-.72,1.95,Z1-.02),to=(0,1.4,0),uv=(1,1),fine=9)
    r.wall(-X-.3,-X,0,3,Z0,Z1);r.wall(X,X+.3,0,3,Z0,Z1);r.wall(-X,X,0,3,Z1,Z1+.3);r.wall(-X,-.5,0,3,Z0-.3,Z0);r.wall(.5,X,0,3,Z0-.3,Z0);r.wall(-X,X,-.5,0,Z0-1,Z1+1);r.write()
if want('door'):
    r=Room('door');[r.box('wood',.0+.17*i,.0+.17*i+.16,0,2.0,-.02,.02,tint=tuple(t*q for q in(.45,.64,.72))) for i,t in enumerate((.9,1,.85,1.02,.94,.98))];[r.box('wood',.02,1.0,y,y+.12,.02,.05,tint=(.4,.56,.62)) for y in(.3,1.6)];r.lathe('metal',[(.025,0),(.025,.06),(0,.07)],(.92,1.0,.05),8);r.write()
if want('hall'):
    r=Room('hall');W,Z0,Z1,H=5.0,-34.,8.,9.6
    r.quad('slabs',(-W,0,Z1),(W,0,Z1),(W,0,Z0),(-W,0,Z0),to=(0,9,0),fine=1.2,tint=(.6,.66,.68))
    BR=(.58,.44,.33);bay=3.0;ROW=.46
    for sd in(-1,1):
        x=sd*W;r.quad('wood',(x,0,Z1),(x,0,Z0),(x,H,Z0),(x,H,Z1),to=(0,3,-10),fine=2.5,tint=(.3,.24,.2))
        for i in range(14):
            z=Z1-bay*i;r.box('limestone',*sorted((x,x-sd*.34)),0,H,z-.22,z+.22,sides='xXzZ',fine=1.4,tint=(.8,.8,.76));r.box('limestone',*sorted((x,x-sd*.44)),0,.35,z-.3,z+.3,fine=1,tint=(.8,.8,.76))
            for k in range(19):
                y=.4+k*ROW
                for c in range(4):
                    a=z-.3-(bay-.6)*c/4;b=a-(bay-.6)/4+.04;t=rnd.uniform(.62,1.05)*(1.1-.035*k);out=rnd.choice((.0,.0,.0,.03,.1)) if k<12 else 0
                    if k in(1,2) and (sd,i,c) in((-1,3,1),(1,5,2),(-1,8,1)): continue
                    f=x-sd*(.05+out)
                    r.quad('wood',(f,y,a),(f,y,b),(f,y+ROW-.05,b),(f,y+ROW-.05,a),to=(0,y,(a+b)/2),fine=9,tint=tuple(t*q for q in BR))
                    if out: r.quad('wood',(f,y+ROW-.05,a),(f,y+ROW-.05,b),(x,y+ROW-.05,b),(x,y+ROW-.05,a),to=(x,99,a),fine=9,tint=(.3,.24,.2))
                    if k<13: m=(a+b)/2;r.quad('gold' if (i*7+k*3+c)%11==0 else 'metal',(f-sd*.02,y+.17,m-.06),(f-sd*.02,y+.17,m+.06),(f-sd*.02,y+.25,m+.06),(f-sd*.02,y+.25,m-.06),to=(0,y,m),fine=9)
    for z,to in((Z1,-99),(Z0,99)):
        for k in range(20): r.box('wood',-W,W,.0+k*.48,.45+k*.48,z-.03,z+.03,sides='z' if to<0 else 'Z',fine=2,tint=(.36*(.8+.2*(k%2)),.29,.23)) if to<0 else r.box('wood',-W if k<8 else -W,-1.3 if k<8 else W,k*.48,.45+k*.48,z-.03,z+.03,sides='ZX',fine=2,tint=(.4,.32,.25))
        if to>0: [r.box('wood',1.3,W,k*.48,.45+k*.48,z-.03,z+.03,sides='Zx',fine=2,tint=(.4,.32,.25)) for k in range(8)]
    # the long table of the Keeper
    r.box('wood',-1.7,1.7,.86,.95,-9.0,-8.0,tint=(.7,.52,.38),fine=.5)
    for a in(-1.6,1.42): r.box('wood',a,a+.18,0,.86,-8.9,-8.1,tint=(.5,.38,.28))
    r.wall(-1.75,1.75,0,1.2,-9.05,-7.95);r.wall(-W-.5,-W+.5,0,4,Z0,Z1);r.wall(W-.5,W+.5,0,4,Z0,Z1);r.wall(-W,W,0,4,Z1-.2,Z1+.4);r.wall(-W,-1.2,0,4,Z0-.3,Z0+.3);r.wall(1.2,W,0,4,Z0-.3,Z0+.3);r.wall(-W,W,-.5,0,Z0-6,Z1+1);r.write()
if want('drawer'):
    # an empty drawer, pulled out; its front looks to +x
    r=Room('drawer');T=(.75,.56,.4);r.box('wood',.5,.54,0,.82,-.28,.28,tint=T);r.box('wood',0,.5,0,.03,-.26,.26,tint=(.4,.32,.26));[r.box('wood',0,.5,0,.6,a,a+.03,tint=(.6,.46,.34)) for a in(-.28,.25)];r.box('gold',.54,.55,.3,.52,-.14,.14);r.write()
if want('marsh'):
    r=Room('marsh')
    r.surf('mud',lambda u,v:[-14+28*u,-.13+.05*wave(-14+28*u,12-78*v)+.0*u+.5*np.clip(np.abs(-14+28*u)/6-1,0,1),12-78*v],30,78,to=(0,99,0),tint=(.5,.5,.56))
    for z in(-1,-15,-29,-43):
        for q in range(9): a=q*2.4;d=.5+.28*q**.8;x,y=(d*np.cos(a)*1.3,z+d*np.sin(a));s=rnd.uniform(.5,.8);r.surf('limestone',lambda u,v:[x+s*(u-.5)*1.3,.045+.02*np.sin(q)-.1*np.clip(np.maximum(np.abs(2*u-1),np.abs(2*v-1))-.85,0,1)*6,y+s*(v-.5)],8,8,to=(x,99,y),tint=(.62,.64,.7))
        r.lathe('limestone',[(.2,-.1),(.16,.9),(.19,.95),(.0,1.0)],(-1.9,0,z),9,tint=(.6,.62,.7))
    r.wall(-14,14,-.5,0,-70,12);r.wall(-6,-5,0,3,-66,10);r.wall(5,6,0,3,-66,10);r.wall(-6,6,0,3,7.6,8.2);r.wall(-6,-1.5,0,3,-55.4,-54.6);r.wall(1.5,6,0,3,-55.4,-54.6);r.write()
if want('spyglass'):
    r=Room('spyglass')
    for a in(0,2.1,4.2): r.surf('metal',lambda u,v:[(.42*v)*np.cos(a)+.015*np.cos(2*pi*u),1.25-1.25*v,.42*v*np.sin(a)+.015*np.sin(2*pi*u)],6,2,away=(.2*np.cos(a),.6,.2*np.sin(a)),tint=(.4,.4,.42))
    r.surf('metal',lambda u,v:[(.05+.02*(v>.6))*np.cos(2*pi*u),1.34+(.05+.02*(v>.6))*np.sin(2*pi*u),.3-.7*v],14,6,away=(0,1.34,0),tint=(.3,.34,.3));r.box('metal',-.04,.04,1.22,1.32,-.05,.05,tint=(.3,.3,.3));r.write()
if want('chair5'):
    r=Room('chair5');r.box('wood',-.21,.21,.43,.46,-.2,.2,tint=(.5,.66,.74))
    for x in(-.2,.16):
        for z in(-.19,.15): r.box('wood',x,x+.04,0,.93 if z>0 else .43,z,z+.04,tint=(.46,.6,.68))
    for y in(.62,.8): r.box('wood',-.2,.2,y,y+.08,.155,.18,tint=(.5,.66,.74))
    r.write()
if want('twoblades'):
    # two curved blades, side by side, joined by a cord
    r=Room('twoblades')
    for sd in(-1,1):
        X=lambda u:sd*(.07+.10*np.sin(pi*u));Z=lambda u:-.1-.62*u;w=lambda u:.034*(1-u**2.5)+.002
        for e in(-1,1): r.surf('metal',lambda u,v:[X(u)+e*w(u)*v,.012+.012*(1-v),Z(u)],18,2,to=(0,9,0),tint=(1.0,1.1,1.25))
        r.surf('gold',lambda u,v:[sd*.07+.018*np.cos(2*pi*v),.02+.018*np.sin(2*pi*v),.12-.23*u],4,8,away=(sd*.07,.02,0),uv=(1,.3));r.box('gold',sd*.07-.05,sd*.07+.05,.005,.035,-.12,-.1)
    r.surf('rust',lambda u,v:[.09*np.cos(pi*u)+.008*np.cos(2*pi*v),.012+.008*np.sin(2*pi*v),.12+.12*np.sin(pi*u)],14,6,away=(0,.012,.15),tint=(1.3,1.1,.8));r.write()
if want('things'):
    for n,make in dict(shoe=1,earring=1,needle=1,mask=1,book=1,letter=1).items():
        r=Room(n)
        if n=='shoe': r.surf('dark',lambda u,v:[.045*np.cos(2*pi*u)*(1-.35*v)*(1+.25*np.sin(pi*u)),.0+.07*v,.095*np.sin(2*pi*u)*(1-.35*v)-.01+.03*v],14,5,away=(0,.02,0),tint=(.55,.32,.2));r.surf('dark',lambda u,v:[.03*np.cos(2*pi*u)*v,.07-.02*(1-v),.055*np.sin(2*pi*u)*v+.02],12,2,to=(0,9,0),tint=(.12,.08,.06));[r.box('plaster',-.025,.025,.066,.072,-.05+.02*i,-.044+.02*i,tint=(.9,.85,.7)) for i in range(3)]
        if n=='earring': r.surf('gold',lambda u,v:[(.05+.007*np.cos(2*pi*v))*np.cos(2*pi*u),.055+(.05+.007*np.cos(2*pi*v))*np.sin(2*pi*u),.007*np.sin(2*pi*v)],24,7,to=(0,.055,9),uv=(2,.3));r.lathe('glass',[(0,-.03),(.012,-.015),(0,.0)],(0,.0,0),8,tint=(1.2,.3,.25))
        if n=='needle': r.box('wood',-.018,.018,0,.012,-.13,.09,tint=(.95,.75,.5));r.surf('wood',lambda u,v:[.018*(2*u-1)*(1-v),.006+0*u,.09+.06*v],2,3,to=(0,9,0),tint=(.95,.75,.5));r.surf('rust',lambda u,v:[.024*np.cos(2*pi*u),.006+.012*np.sin(2*pi*u),-.1+.12*v],10,8,away=(0,.006,0),tint=(.6,.9,1.0))
        if n=='mask':
            r.surf('dark',lambda u,v:[.13*np.sin(pi*(u-.5)*1.1)*(1-.3*np.abs(2*v-1)**2),.3*v,.07*np.cos(pi*(u-.5))],12,10,to=(0,.15,9),tint=(.4,.26,.18))
            for i in range(16): a=(i/15-.5)*2.4;r.surf('plaster',lambda u,v:[.14*np.sin(a)+.012*(2*u-1)+.05*np.sin(a)*v,.29+.13*v*np.cos(a),.04+0*u],1,2,to=(0,.2,9),tint=rnd.choice([(1,.3,.2),(.95,.8,.3),(.9,.9,.85)]))
            for x in(-.05,.05): r.lathe('gold',[(.022,0),(.016,.012),(0,.012)],(x,.18,.075),9)
        if n=='book':
            for sd in(-1,1): r.surf('plaster',lambda u,v:[sd*.27*u,.05+.03*np.sin(pi*u)-.02*u,-.19+.38*v],8,2,to=(0,9,0),tint=(1.0,.94,.8))
            for sd in(-1,1):
                for i in range(11): r.box('dark',*sorted((sd*.05,sd*(.13+.1*rnd.random()))),.082-.012*0,.084,-.16+.03*i,-.153+.03*i,sides='Y',tint=(.2,.15,.12),fine=2)
            r.box('dark',-.29,.29,.0,.04,-.21,.21,tint=(.3,.18,.12),fine=2)
        if n=='letter': r.box('plaster',-.075,.075,0,.004,-.1,.1,sides='xXYzZ',tint=(1.1,1.06,.95));[r.box('dark',-.055,.03+.02*(i%2),.004,.0055,-.07+.03*i,-.062+.03*i,sides='Y',tint=(.2,.2,.35)) for i in range(4)]
        r.write()
if want('pictures'):
    from PIL import Image,ImageDraw,ImageFilter
    import math
    # the sheet on the wall of the hut: birds and strokes, no letters
    I=Image.new('RGB',(1024,768),(226,216,190));d=ImageDraw.Draw(I)
    for r_ in range(7):
        y=70+r_*98;d.line((40,y+44,984,y+44),fill=(150,140,120),width=3);X=95
        if r_==3: P=[(X-30,y+30),(X-26,y-6),(X+16,y-8),(X+26,y-34),(X+34,y-28),(X+24,y+2),(X+20,y+30)];d.line(P,fill=(60,50,40),width=5);[d.line((X+28,y-32,X+28+a,y-62),fill=(60,50,40),width=4) for a in(-16,-4,14)]
        elif r_==5: d.ellipse((X-34,y-14,X+26,y+22),fill=(70,62,56));d.line((X-28,y+14,X-28,y+34),fill=(60,50,40),width=6);d.line((X+16,y+14,X+16,y+34),fill=(60,50,40),width=6);d.arc((X+10,y-30,X+44,y),20,200,fill=(60,50,40),width=4)
        else: d.ellipse((X-26,y-6,X+16,y+18),fill=[(210,130,130),(110,110,112),(60,70,80),0,(130,112,90),0,(84,100,90)][r_]);d.line((X+10,y,X+22,y-26-8*(r_==0),X+34,y-24),fill=(80,70,66),width=5);d.line((X-4,y+16,X-4,y+36),fill=(90,70,60),width=3)
        if r_!=3:
            for i in range(rnd.randint(9,34)):
                x=190+i*20+(i//5)*12
                if x<960: d.line((x+rnd.uniform(-2,2),y-20,x+rnd.uniform(-3,3),y+24) if i%5<4 else (x-88,y+16,x-6,y-16),fill=(60,66,110),width=4)
        else: d.ellipse((196,y-14,222,y+20),outline=(60,66,110),width=4)
    I=I.filter(ImageFilter.GaussianBlur(.8));I.save('/home/user/meshy-work/g7/p-sheet.png')
    # mud and the slopes of the mountain
    import numpy as np
    def noise(n,oct,seed):
        g=np.random.default_rng(seed);A=np.zeros((n,n))
        for o in range(oct): k=4*2**o;q=g.random((k,k));q=np.pad(q,((0,1),(0,1)),mode='wrap');A+=np.asarray(Image.fromarray((q*255).astype('uint8')).resize((n+n//k,n+n//k),Image.BICUBIC),float)[:n,:n]/255/1.7**o
        return (A-A.min())/(A.max()-A.min())
    a,b,c=noise(1024,7,1),noise(1024,8,2),noise(1024,5,3);wet=np.clip((c-.45)*4,0,1)[...,None];C=np.array([148,126,98])*(.62+.5*a[...,None]);C=C*(1-.42*wet)+np.array([60,70,60])*.25*wet;crack=np.clip(1-np.abs(b-.5)*26,0,1)[...,None]*(1-wet);C*=1-.35*crack;Image.fromarray(np.clip(C,0,255).astype('uint8')).save('/home/user/meshy-work/g7/p-mud.png')
    G=np.clip((noise(1024,9,5)*.55+.45*b-.3)*3,0,1)[...,None];C=np.array([150,146,112])*(.75+.35*a[...,None])*(1-G)+np.array([82,96,64])*(.6+.6*b[...,None])*G;Image.fromarray(np.clip(C,0,255).astype('uint8')).save('/home/user/meshy-work/g7/p-hill.png')
    # boards that stood in sun and rain: the same wood, grey
    W=np.asarray(Image.open('/home/user/meshy-work/g7/wood.png').convert('RGB').resize((1024,1024)),float);g=W.mean(-1);g=(g-g.mean())/(g.std()+1e-6);w=np.clip(150+26*g,40,235)[...,None]*np.array([1.0,.955,.88]);w=w*.88+(W/W.mean((0,1))*140)*.12;Image.fromarray(np.clip(w,0,255).astype('uint8')).save('/home/user/meshy-work/g7/p-plank.png')
