"""python3 -I sitefour.py: the works beside the cathedral, in the metres of the avenue: a pit that has filled with black water since the pump stands still, a fence round it, and a cable drum for a table, with the radio of the site"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
METRES.update({'mud':1.1,'planks':1.6,'boards':1.6,'flame':1,'tea':1}); R=np.random.RandomState(14); S=lambda a:math.sin(math.radians(a)); C=lambda a:math.cos(math.radians(a))
s=Room('sitefour',.12,1.3,.7)
def panel(x0,z0,x1,z1,bars=10,h=2.0,miss=(),bent=0):
    """a piece of fence on two feet of concrete. `bent`: how far its middle has been pushed out"""
    a,b=np.array([x0,z0],float),np.array([x1,z1],float); d=(b-a)/np.linalg.norm(b-a); n=np.array([d[1],-d[0]])
    at=lambda t,y:a+(b-a)*t+n*bent*math.sin(math.pi*t)*(.35+.65*y/h)
    for t in (0,1): p=at(t,0); s.tube('iron',[(p[0],0,p[1]),(p[0],h+.08,p[1])],.03,6); s.turnbox('concrete',(p[0],.07,p[1]),(.24,.14,.62),math.degrees(math.atan2(n[0],n[1])),fine=1)
    for y in (.16,h*.55,h): s.tube('iron',[(q[0],y,q[1]) for q in (at(t,y) for t in np.linspace(0,1,2 if not bent else 5))],.019,5,caps=False)
    for i in range(1,bars):
        if i in miss: continue
        p,q=at(i/bars,.1),at(i/bars,h); s.tube('iron',[(p[0],.1,p[1]),(q[0],h+.05,q[1])],.011,4,caps=False)
X0,X1,Z0,Z1=-31.3,-26.2,285.2,293.2
for i,z in enumerate((285.25,287.9,290.55)): panel(X1,z,X1,z+2.6,miss=(4,) if i==2 else (),bent=.0 if i!=1 else -.22); panel(X0,z,X0,z+2.6)
for i,x in enumerate((X0+.1,X0+2.65)): panel(x,Z1,x+2.4,Z1,bent=.14 if i else 0); panel(x,Z0,x+2.4,Z0)
s.wall(X1-.15,X1+.15,0,2.2,Z0-.1,Z1+.1); s.wall(X0-.15,X0+.15,0,2.2,Z0-.1,Z1+.1); s.wall(X0,X1,0,2.2,Z1-.15,Z1+.15); s.wall(X0,X1,0,2.2,Z0-.15,Z0+.15)
# red and white boards on the side of the avenue, and lamps on the corners
for z,y in ((286.55,.98),(291.85,.96)): s.quad('board',(X1+.05,y,z-.95),(X1+.05,y,z+.95),(X1+.05,y+.26,z+.95),(X1+.05,y+.26,z-.95),to=(9,y,z),fine=1,uv=(3.2,1)); s.quad('board',(X1+.03,y,z-.95),(X1+.03,y,z+.95),(X1+.03,y+.26,z+.95),(X1+.03,y+.26,z-.95),to=(-99,y,z),fine=1,uv=(3.2,1))
s.quad('board',(-29.75,1.0,Z1+.05),(-27.85,1.0,Z1+.05),(-27.85,1.26,Z1+.05),(-29.75,1.26,Z1+.05),to=(-29,1,999),fine=1,uv=(3.2,1)); s.quad('board',(-29.75,1.0,Z1+.03),(-27.85,1.0,Z1+.03),(-27.85,1.26,Z1+.03),(-29.75,1.26,Z1+.03),to=(-29,1,-99),fine=1,uv=(3.2,1))
for x,z in ((X1,Z0+.05),(X1,Z1)): s.box('cable',x-.06,x+.06,2.08,2.14,z-.06,z+.06,fine=1); s.lathe('flame',[(.055,2.14),(.06,2.2),(.045,2.27),(.0,2.29)],(x,0,z),10,uv=(1,1))
# the pit: planks driven in, a beam round them, the water up to the street, a ladder that goes down into it
a0,a1,b0,b1=-30.6,-28.2,288.0,291.2
def plank(x,z,turn): h=.44+R.uniform(-.07,.05); s.turnbox('planks',(x,h/2-.02,z),(.215,h,.045),turn+R.uniform(-2.5,2.5),R.uniform(-2.5,2.5),sides='xXYzZ',fine=1)
for i in range(11): plank(a0+.11+i*.225,b0,0); plank(a0+.11+i*.225,b1,0)
for i in range(14): plank(a0,b0+.14+i*.225,90); plank(a1,b0+.14+i*.225,90)
s.box('wood',a0-.14,a1+.14,.16,.28,b0-.14,b0-.03,fine=1); s.box('wood',a0-.14,a1+.14,.16,.28,b1+.03,b1+.14,fine=1); s.box('wood',a0-.14,a0-.03,.16,.28,b0-.1,b1+.1,fine=1); s.box('wood',a1+.03,a1+.14,.16,.28,b0-.1,b1+.1,fine=1)
s.quad('black',(a0,.1,b0),(a1,.1,b0),(a1,.1,b1),(a0,.1,b1),to=(-29,99,289),fine=1)
for x in (-29.95,-29.5): s.tube('yellow',[(x,-.4,288.62),(x,1.24,288.02)],.026,6)
for i in range(4): y=.16+i*.31; z=288.62-(y+.4)/1.64*.6; s.tube('yellow',[(-29.95,y,z),(-29.5,y,z)],.015,5,caps=False)
s.turnbox('planks',(-29.35,.47,290.3),(2.9,.045,.24),3,0,fine=1); s.turnbox('planks',(-29.2,.32,290.75),(2.3,.045,.22),-14,3,fine=1)
# what was dug out, with a shovel in it
def heap(cx,cz,r,h,k,seed): s.surf('mud',lambda u,v:[cx+r*v*(1+.13*np.sin(u*6*np.pi+k)+.06*np.sin(u*14*np.pi+k*2))*np.sin(u*2*np.pi),h*(.5+.5*np.cos(np.pi*np.minimum(v,1)))**1.15*(1+.12*np.sin(u*8*np.pi+v*5+k))-.02,cz+r*v*(1+.13*np.sin(u*6*np.pi+k)+.06*np.sin(u*14*np.pi+k*2))*np.cos(u*2*np.pi)],30,9,to=(cx,1e4,cz),rough=.05,seed=seed,uv=(6,2))
heap(-29.7,286.5,1.05,.82,1.0,3); heap(-28.4,286.75,.75,.46,2.4,5)
s.tube('wood',[(-29.2,.5,286.4),(-28.72,1.52,286.0)],.017,6); s.turnbox('iron',(-29.28,.36,286.47),(.22,.3,.02),30,20,fine=1)
# the pump on its two wheels: nothing turns any more; one hose hangs in the pit, one lies flat across the pavement to the gutter
px,pz=-27.25,289.5; s.box('red',px-.42,px+.42,.2,.32,pz-.95,pz+.95,fine=1); s.tube('red',[(px,.72,pz-.75),(px,.72,pz+.25)],.33,16); s.tube('iron',[(px,.72,pz+.25),(px,.72,pz+.82)],.24,14); s.flange('iron',(px,.72,pz+.28),.38,'z'); s.flange('iron',(px,.72,pz+.72),.33,'z'); s.box('dark',px-.2,px+.2,1.02,1.3,pz-.6,pz-.1,fine=1); s.tube('dark',[(px+.24,1.0,pz-.62),(px+.24,1.5,pz-.62),(px+.24,1.56,pz-.74)],.035,8)
for dx in (-.5,.5): s.wheel('dark',(px+dx,.26,pz-.1),.26,.13,'x',16); s.wheel('iron',(px+dx*1.12,.26,pz-.1),.12,.03,'x',10)
s.tube('iron',[(px,.24,pz-.95),(px,.3,pz-1.5),(px,.05,pz-1.62)],.03,6); s.tube('iron',[(px-.3,.9,pz+.86),(px-.3,.9,pz+.62)],.02,6); s.lathe('flame',[(.03,1.3),(.032,1.34),(.0,1.37)],(px,0,pz-.35),8,uv=(1,1))
s.tube('cable',[(px-.1,.72,pz+.8),(px-.2,.74,pz+1.05),(px-.75,.86,pz+1.15),(a1-.12,.62,pz+1.05),(a1-.42,.2,pz+.95),(a1-.5,-.3,pz+.9)],.062,9)
n=len(s.parts); s.tube('red',[(px+.2,.24,pz+.5),(px+.7,.12,pz+.62),(X1+.5,.09,pz+.9),(-24.2,.09,pz+.2),(-21.6,.09,pz-.5),(-18.8,.09,pz-.1),(-16.2,.09,pz-1.2)],.075,8)
for i in range(n,len(s.parts)): m,p,N,T,K,I,own=s.parts[i]; f=np.clip((p[:,0]-(px+.3))/.8,0,1); p=p.copy(); p[:,1]=p[:,1]*(1-f)+(.022+(p[:,1]-.09)*.3)*f; s.parts[i]=(m,p,N,T,K,I,own)
# slabs that were taken up, on two beams
for i in range(5):
    for j in range(2): s.turnbox('stone',(-27.35+R.uniform(-.02,.02),.13+.085*i,292.05+.46*j),(.78,.075,.42),R.uniform(-2.5,2.5),fine=1,tint=(.86,.84,.8))
for x in (-27.6,-27.1): s.box('wood',x-.05,x+.05,0,.09,291.8,292.75,fine=1)
# pipes along the socle of the church, between the fence and the table
for i,(dx,y) in enumerate(((0,.13),(.27,.13),(.135,.365))): s.tube('pipe',[(-31.22+dx,y,293.75+.05*i),(-31.22+dx,y,296.55-.04*i)],.13,14); s.tube('dark',[(-31.22+dx,y,293.76+.05*i),(-31.22+dx,y,293.80+.05*i)],.105,12)
s.wall(-31.5,-30.7,0,.6,293.6,296.7)
# --- the table: a drum of cable that lies on its side
tx,tz,ty=-29.8,297.5,.76
for y in (.03,ty-.03): s.wheel('wood',(tx,y,tz),.6,.06,'y',28)
s.disc('planks',(tx,tz),.597,ty+.002,1.6,28); s.wheel('cable',(tx,.38,tz),.3,.64,'y',12)
s.lathe('cable',[p for i in range(9) for p in ((.405,.09+.066*i),(.438,.123+.066*i))]+[(.405,.69)],(tx,0,tz),24,uv=(6,.2))
s.tube('cable',[(tx+.42,.2,tz-.05),(tx+.6,.05,tz-.35),(tx+.5,.03,tz-.9),(tx+.95,.03,tz-1.1)],.026,6)
s.wall(tx-.5,tx+.5,0,1.0,tz-.5,tz+.5)
def turned(parts,x,z,turn): s.move(parts,(x,ty,z),turn)
# the radio stands, its front to whoever comes from the avenue
n=len(s.parts); w,h,d=.041,.17,.024
s.box('yellow',-w,w,.004,h,-d,d,fine=1); s.box('cable',-w*.84,w*.84,.02,h*.93,-d-.004,-d+.002,sides='xXyYz',fine=1); s.box('cable',-w-.004,w+.004,0,.022,-d-.004,d+.004,fine=1)
for i in range(6): s.box('iron',-w*.6,w*.6,.034+.011*i,.038+.011*i,-d-.007,-d-.003,sides='yYz',fine=1)
s.box('lamp',-w*.55,w*.55,.116,.14,-d-.0065,-d-.003,sides='z',fine=1,uv=(1,1)); s.tube('cable',[(-w*.55,h,0),(-w*.55,h+.17,0)],.0075,7); s.tube('cable',[(-w*.55,h,0),(-w*.55,h+.03,0)],.011,8); s.wheel('iron',(w*.45,h+.011,0),.011,.022,'y',10); s.lathe('flame',[(.0055,h),(.006,h+.006),(0,h+.009)],(0,0,0),7,uv=(1,1)); s.box('red',-w-.006,-w,.1,.135,-.008,.008,fine=1)
turned(n,tx+.13,tz-.2,-35)
# a helmet, a pot of tea and two glasses, a drawing that hangs over the edge
n=len(s.parts); s.lathe('white',[(.15,0),(.152,.012),(.122,.016),(.12,.06),(.104,.1),(.066,.128),(.0,.138)],(0,0,0),24,uv=(.2,.02)); s.surf('white',lambda u,v:[.11*np.cos((u-.5)*2.2-np.pi/2)*(1+.75*v),.014-.012*v,.11*np.sin((u-.5)*2.2-np.pi/2)*(1+.75*v)],8,2,to=(0,99,0)); s.tube('white',[(0,.03,-.121),(0,.105,-.1),(0,.143,0),(0,.105,.1),(0,.03,.121)],.012,6,caps=False); turned(n,tx-.24,tz-.13,-50)
n=len(s.parts); s.lathe('iron',[(.05,0),(.072,.02),(.075,.06),(.055,.095),(.03,.105),(.028,.112),(.008,.12),(.009,.132),(0,.136)],(0,0,0),16,uv=(1,1)); s.tube('iron',[(.06,.045,0),(.105,.07,0),(.125,.108,0)],.01,7); s.tube('cable',[(-.055,.09,0),(-.12,.1,0),(-.125,.05,0),(-.07,.028,0)],.0065,6); turned(n,tx-.06,tz+.27,25)
for x,z in ((.17,.2),(.27,.05)): s.lathe('tea',[(.021,.0),(.024,.03),(.026,.052)],(tx+x,ty,tz+z),12,uv=(1,1)); s.disc('tea',(tx+x,tz+z),.025,ty+.044,.1,12)
n=len(s.parts); s.surf('page',lambda u,v:[-.3+.6*u,np.where(v<.55,.004+.002*np.sin(u*9),.004-.42*np.maximum(v-.55,0)**1.1),-.36*v],10,12,to=(0,99,-9),uv=(1,1)); s.tube('page',[(-.3,.02,.012),(.3,.02,.012)],.02,9); turned(n,tx-.33,tz-.3,62)
# a crate to sit on, a bucket, and the lamp of the works on its stand: it shines over the table to whoever comes
s.turnbox('planks',(-30.75,.21,297.0),(.44,.42,.36),20,fine=1); s.lathe('iron',[(.1,0),(.13,.26),(.137,.262),(.128,.255),(.098,.02)],(-28.95,0,298.35),14,uv=(2,1)); s.tube('iron',[(-29.08,.26,298.35),(-29.03,.34,298.2),(-28.93,.3,298.14),(-28.82,.26,298.35)],.005,5)
fx,fz=-30.75,298.45
for a in (20,140,260): s.tube('yellow',[(fx+.42*S(a),0,fz+.42*C(a)),(fx,.62,fz)],.016,6)
s.tube('yellow',[(fx,.55,fz),(fx,1.5,fz)],.02,8); s.turnbox('yellow',(fx,1.62,fz),(.34,.26,.1),-40,14,fine=1); s.turnbox('lamp',(fx+.036,1.607,fz-.043),(.28,.2,.012),-40,14,sides='z',fine=1,uv=(1,1)); s.tube('cable',[(fx,1.5,fz+.06),(fx-.1,.9,fz+.12),(fx-.05,.02,fz+.2),(fx+.8,.02,fz+.45),(tx+.3,.02,tz+.6)],.012,5)
s.move(0,(-tx,0,-tz)); s.write(); print('sitefour',len(s.parts),sum(len(p[5]) for p in s.parts))
