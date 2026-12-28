"""python3 -I under.py: the road beneath the avenue, in metres. The hero comes down at (0,0,0) and goes along -z:
the shaft, the tunnel with its pipes and the niche, the jets, the broken well (its floor lies at -2.6, its far side at 2.4), a short way, the hall of the pumps, stairs, the room with the still water."""
import sys,math
sys.path.insert(0,'/root/r32scripts/night')
from mould import *
R=math.radians
def vault(s,mat,x0,x1,y,rise,z0,z1,fine=.5,**k):
    """a ceiling like a flat arch over a way that goes along z"""
    c=(x0+x1)/2; w=(x1-x0)/2; s.surf(mat,lambda u,v:[c-w*np.cos(u*np.pi),y+rise*np.sin(u*np.pi),z0+(z1-z0)*v],14,max(1,round(abs(z1-z0)/fine)),to=(c,y-1,(z0+z1)/2),uv=(max(1,round((2*w+rise)/METRES[mat])),max(.2,abs(z1-z0)/METRES[mat])),**k)
def rib(s,z,x0,x1,y,rise,w=.36,t=.2,mat='concrete'):
    """a band of concrete round the way"""
    c=(x0+x1)/2; h=(x1-x0)/2
    s.box(mat,x0-.02,x0+t,0+BASE_Y[0],y,z-w/2,z+w/2,'XzZ'); s.box(mat,x1-t,x1+.02,0+BASE_Y[0],y,z-w/2,z+w/2,'xzZ')
    f=lambda r:(lambda u,v:[c-(h-r)*np.cos(u*np.pi),y+(rise-r)*np.sin(u*np.pi),z-w/2+w*v]); s.surf(mat,f(t),14,1,to=(c,y-1,z),uv=(4,.15))
    for q in(-1,1): s.surf(mat,lambda u,v,q=q:[c-(h-t*v)*np.cos(u*np.pi),y+(rise-t*v)*np.sin(u*np.pi),np.full_like(u,z+q*w/2)],14,1,to=(c,y,z+q*9),uv=(4,.1))
BASE_Y=[0.]
def way(s,z0,z1,x0=-2.3,x1=2.3,y=0.,high=2.15,rise=1.15,gutter=None,wallmat='stone',left=True,right=True,ribs=5.0):
    """a piece of tunnel from z0 down to z1 (z1 < z0)"""
    BASE_Y[0]=y; f=.7
    if gutter: a,b=gutter; s.quad('floor',(x0,y,z0),(a,y,z0),(a,y,z1),(x0,y,z1),to=(0,99,z0),fine=f); s.quad('floor',(b,y,z0),(x1,y,z0),(x1,y,z1),(b,y,z1),to=(0,99,z0),fine=f); s.quad('stone',(a,y,z0),(a,y,z1),(a,y-.3,z1),(a,y-.3,z0),to=(b,y,(z0+z1)/2),fine=f); s.quad('stone',(b,y,z0),(b,y,z1),(b,y-.3,z1),(b,y-.3,z0),to=(a,y,(z0+z1)/2),fine=f); s.quad('stone',(a,y-.3,z0),(b,y-.3,z0),(b,y-.3,z1),(a,y-.3,z1),to=(0,99,z0),fine=f); s.wall(x0,a,y-1,y,z1,z0); s.wall(b,x1,y-1,y,z1,z0); s.wall(a,b,y-1.3,y-.3,z1,z0)
    else: s.quad('floor',(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),to=(0,99,z0),fine=f); s.wall(x0,x1,y-1,y,z1,z0)
    if left: s.quad(wallmat,(x0,y,z0),(x0,y,z1),(x0,y+high,z1),(x0,y+high,z0),to=(99,y,(z0+z1)/2),fine=f); s.wall(x0-.4,x0,y-1,y+high+rise,z1,z0)
    if right: s.quad(wallmat,(x1,y,z0),(x1,y,z1),(x1,y+high,z1),(x1,y+high,z0),to=(-99,y,(z0+z1)/2),fine=f); s.wall(x1,x1+.4,y-1,y+high+rise,z1,z0)
    vault(s,'brick',x0,x1,y+high,rise,z0,z1); w=x1-x0; s.wall(x0+w*.22,x1-w*.22,y+high+rise*.9,y+high+rise+1,z1,z0); s.wall(x0,x0+w*.22,y+high+rise*.5,y+high+rise+1,z1,z0); s.wall(x1-w*.22,x1,y+high+rise*.5,y+high+rise+1,z1,z0)
    n=int((z0-z1)//ribs)
    for i in range(1,n+1): rib(s,z0-(z0-z1)/(n+1)*i,x0,x1,y+high,rise)
def face(s,mat,z,x0,x1,y0,y1,look,hole=None,tunnel=None,fine=.6):
    """a wall across, with a door in it (x0,x1,y1) or the mouth of a tunnel (x0,x1,y of the floor, high, rise)"""
    to=(0,y0,z+look*50); H=hole or tunnel
    if not H: s.quad(mat,(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),to=to,fine=fine); return
    a,b=H[0],H[1]; low=H[2] if tunnel else (H[3] if len(H)>3 else y0); top=H[2]+H[3]+H[4] if tunnel else H[2]
    if a>x0: s.quad(mat,(x0,y0,z),(a,y0,z),(a,y1,z),(x0,y1,z),to=to,fine=fine)
    if b<x1: s.quad(mat,(b,y0,z),(x1,y0,z),(x1,y1,z),(b,y1,z),to=to,fine=fine)
    if y1>top: s.quad(mat,(a,top,z),(b,top,z),(b,y1,z),(a,y1,z),to=to,fine=fine)
    if low>y0: s.quad(mat,(a,y0,z),(b,y0,z),(b,low,z),(a,low,z),to=to,fine=fine)
    if tunnel:
        _,_,fy,hi,ri=tunnel; c,w=(a+b)/2,(b-a)/2
        for sg in(-1,1): s.surf(mat,lambda u,v,sg=sg:[c+sg*w*np.cos(u*np.pi/2)*(1-v)+sg*w*v,fy+hi+ri*np.sin(u*np.pi/2)*(1-v)+ri*v,np.full_like(u,z)],10,1,to=to,uv=(1.2,.4))
def pipes(s,pts_r):
    for mat,pts,r in pts_r: s.tube(mat,pts,r)
def clamp(s,x,y,z,r,side): s.box('iron',min(x,x+side*(r+.12)),max(x,x+side*(r+.12)),y-.03,y+.03,z-.04,z+.04)
def lampbox(s,x,y,z,side,mat='iron'):
    """a lamp behind bars on a wall; what shines in it is its own thing"""
    s.box(mat,x-.02 if side>0 else x-.1,x+.1 if side>0 else x+.02,y-.16,y+.16,z-.1,z+.1)
    for q in(-.07,.07): s.tube(mat,[(x+side*.1,y-.13,z+q),(x+side*.2,y-.1,z+q),(x+side*.2,y+.1,z+q),(x+side*.1,y+.13,z+q)],.009,5)
    s.lathe('red',[(.055,-.1),(.07,0),(.055,.1),(0,.12)],(x+side*.13,y,z),10)
LAMPS=[]
def lamp(s,x,y,z,side,kind='red'): lampbox(s,x,y,z,side); LAMPS.append((kind,round(x+side*.55,2),round(y,2),round(z,2)))
if __name__=='__main__':
    # ---------------- the shaft and the first piece of the way
    s=Room('way',.18,2.4,.85)
    for k in range(1):
        s.surf('stone',lambda u,v:[1.75*np.sin(np.pi*.22+u*np.pi*1.56),9*v,1.75*np.cos(np.pi*.22+u*np.pi*1.56)*-1],26,14,to=(0,4,0),uv=(4,3))
        s.surf('stone',lambda u,v:[1.75*np.sin(-np.pi*.22+u*np.pi*.44),2.9+6.1*v,-1.75*np.cos(-np.pi*.22+u*np.pi*.44)],8,10,to=(0,4,0),uv=(1,2))
        s.disc('floor',(0,0),1.76,0,uv=3,sides=30,rings=3)
    for q in range(28): s.tube('iron',[(-.24,.35+q*.3,1.56),(.24,.35+q*.3,1.56)],.017,6)
    for q in(-.26,.26): s.tube('iron',[(q,0,1.56),(q,9,1.56)],.026,7)
    s.wall(-2.3,-1.35,0,9,-1.2,2); s.wall(1.35,2.3,0,9,-1.2,2); s.wall(-2,2,0,9,1.45,2.2)
    s.wall(-2,2,-1,0,-1.35,2.2); s.wall(-5.4,-2.3,-1,0,-15.8,-11.6)
    G=(1.15,1.95); face(s,'stone',-1.35,-2.3,2.3,0,3.4,-1,tunnel=(-1.15,1.15,0,1.9,.75)); s.box('stone',-1.15,1.15,-.02,0,-1.6,-.9,'Y')
    way(s,-1.35,-12,gutter=G); way(s,-12,-15.4,gutter=G,left=False,ribs=9); way(s,-15.4,-39,gutter=G)
    # the niche on the left, behind what has fallen down
    s.quad('floor',(-5,0,-12),(-2.3,0,-12),(-2.3,0,-15.4),(-5,0,-15.4),to=(0,99,-13),fine=.6); s.quad('stone',(-5,0,-12),(-2.3,0,-12),(-2.3,2.9,-12),(-5,2.9,-12),to=(-3,1,-14)); s.quad('stone',(-5,0,-15.4),(-2.3,0,-15.4),(-2.3,2.9,-15.4),(-5,2.9,-15.4),to=(-3,1,-13)); s.quad('stone',(-5,0,-12),(-5,0,-15.4),(-5,2.9,-15.4),(-5,2.9,-12),to=(9,1,-13)); s.quad('concrete',(-5,2.9,-12),(-2.3,2.9,-12),(-2.3,2.9,-15.4),(-5,2.9,-15.4),to=(0,-99,-13)); s.quad('stone',(-2.3,2.66,-12),(-2.3,2.66,-15.4),(-2.3,3.3,-15.4),(-2.3,3.3,-12),to=(9,2,-13))
    s.wall(-5.4,-2.3,2.9,4,-15.8,-11.6); s.wall(-2.6,-2.3,2.6,4,-15.4,-12); s.wall(-5.4,-5,-1,3.3,-15.8,-11.6); s.wall(-5.4,-2.3,-1,3.3,-12,-11.6); s.wall(-5.4,-2.3,-1,3.3,-15.8,-15.4)
    s.turnbox('concrete',(-2.45,.36,-12.95),(.9,.74,1.7),turn=8); s.turnbox('concrete',(-2.5,.33,-14.6),(.8,.68,1.5),turn=-11); s.turnbox('stone',(-2.75,.66,-13.2),(.6,.26,.9),turn=30,lean=7); s.tube('pipe',[(-3.0,.98,-12.2),(-2.2,.72,-15.1)],.1); s.wall(-2.95,-2.0,0,.76,-15.4,-12)
    s.box('wood',-4.9,-4.35,0,.85,-15.2,-14.2); s.box('wood',-4.9,-4.5,0,1.7,-13.3,-12.3)
    # what runs along the walls
    pipes(s,[('pipe',[(-2.02,1.9,-1.6),(-2.02,1.9,-11.4),(-1.86,2.62,-11.8),(-1.86,2.62,-15.7),(-2.02,1.9,-16.1),(-2.02,1.9,-38.8)],.15),('red',[(-2.1,2.28,-1.6),(-2.1,2.28,-11.2),(-1.66,2.84,-11.7),(-1.66,2.84,-15.8),(-2.1,2.28,-16.3),(-2.1,2.28,-38.8)],.075),('cable',[(2.16,2.1,-1.6),(2.16,2.06,-10),(2.16,2.1,-20),(2.16,2.05,-30),(2.16,2.1,-38.8)],.045),('cable',[(2.2,1.98,-1.6),(2.2,2.0,-12),(2.2,1.96,-26),(2.2,1.98,-38.8)],.03)])
    for z in range(3,39,3):
        if not 11<z<16: clamp(s,-2.02,1.9,-z,.15,-1); clamp(s,-2.1,2.28,-z,.075,-1)
    for z in(-6.5,-19.5,-35): s.flange('pipe',(-2.02,1.9,z),.21,'z',.07)
    # grates over the gutter, some of them missing
    for z in(-3,-4,-5,-8,-9,-17,-18,-22,-24,-27,-29,-31,-34,-35,-37): s.box('plate',G[0]-.06,G[1]+.06,-.01,.03,z-.46,z+.46,'YxXzZ')
    # the box of the workers with the radio, a helmet lamp and what else they have left
    s.box('wood',-2.0,-1.25,0,.62,-8.3,-7.3,solid=True); s.box('yellow',-1.8,-1.4,.62,.92,-7.95,-7.62); s.tube('iron',[(-1.78,.92,-7.65),(-1.78,1.32,-7.6)],.008,5); s.lathe('yellow',[(.13,0),(.13,.05),(.1,.12),(0,.15)],(-1.6,.62,-8.13),12)
    s.tube('cable',[(1.0,.03,-6.2),(.6,.03,-7.4),(.9,.03,-9),(.5,.03,-10.4)],.03)
    for z,side,k in((-4.2,1,'red'),(-10.4,1,'red'),(-18.6,-1,'cold'),(-24.6,1,'red'),(-31.8,1,'red'),(-37.4,1,'red')): lamp(s,2.3*side,1.72 if side>0 else 1.35,z,-side,k)
    # the three jets: a branch, a valve and a mouth each
    for z in(-28,-32,-36): s.tube('pipe',[(-2.02,1.9,z),(-1.9,1.9,z),(-1.9,1.05,z),(-1.55,1.05,z)],.1); s.flange('iron',(-1.6,1.05,z),.17,'x',.08); s.flange('red',(-1.9,1.5,z),.15,'y',.06); s.box('yellow',-2.29,-2.26,.55,.95,z+.45,z+.85,'X')
    s.write()
    # ---------------- the broken well: x -5.5..5.5, z -39..-53, floor -2.6
    s=Room('well',.22,3.2,.9); B=-2.6; T=5.4; X=5.6; Z0,Z1=-39,-53
    face(s,'stone',Z0,-X,X,B,T,-1,tunnel=(-2.3,2.3,0,2.15,1.15)); face(s,'stone',Z1,-X,X,B,T,1,tunnel=(1.2,4.4,2.4,1.7,.9))
    for q in(-1,1): s.quad('stone',(q*X,B,Z0),(q*X,B,Z1),(q*X,T,Z1),(q*X,T,Z0),to=(0,0,-46),fine=.7)
    s.quad('stone',(-X,B,Z0),(X,B,Z0),(X,B,Z1),(-X,B,Z1),to=(0,99,-46),fine=.6,rough=.09)
    s.quad('concrete',(-X,T,Z0),(X,T,Z0),(X,T,Z1),(-X,T,Z1),to=(0,-99,-46),fine=.9)
    s.wall(-X-.4,-X,B-1,T,Z1,Z0); s.wall(X,X+.4,B-1,T,Z1,Z0); s.wall(-X,-2.3,B-1,T,Z0,Z0+.4); s.wall(2.3,X,B-1,T,Z0,Z0+.4); s.wall(-2.3,2.3,B-1,-.02,Z0,Z0+.4); s.wall(-X,1.2,B-1,T,Z1-.4,Z1); s.wall(4.4,X,B-1,T,Z1-.4,Z1); s.wall(1.2,4.4,B-1,2.38,Z1-.4,Z1); s.wall(-X,X,B-1,B,Z1,Z0); s.wall(-2.3,2.3,3.3,T,Z0,Z0+.4); s.wall(1.2,4.4,5.0,T,Z1-.4,Z1); s.wall(-X,X,T,T+1,Z1,Z0)
    # the piece of the old way that still hangs there
    def slab(x0,x1,y,z0,z1,t=.42,mat='concrete'): s.box(mat,x0,x1,y-t,y,z1,z0,solid=True,fine=.5)
    slab(-2.3,2.3,0,-39,-41.4); s.tube('iron',[(-1.6,-.1,-41.3),(-1.55,-.35,-41.9),(-1.7,-.7,-42.1)],.02,5); s.tube('iron',[(.4,-.1,-41.3),(.5,-.2,-41.8),(.35,-.5,-42.0)],.02,5); s.tube('iron',[(1.7,-.1,-41.3),(1.72,-.3,-41.7)],.02,5)
    # what one climbs on: a block, a pipe bed, a walk along the left wall, a piece in the middle
    slab(-5.2,-3.2,-1.15,-42.4,-44.6,1.45); slab(-5.4,-3.6,.55,-45.2,-47.2,3.15,'stone'); slab(-1.1,.9,-.25,-45.4,-47.4,2.35); slab(1.0,3.4,1.2,-47.6,-49.2,.4); slab(-5.6,-3.4,2.4,-49.2,-51.4,.36); slab(-3.4,-1.4,2.4,-50.2,-51.4,.36,'plate'); slab(1.2,4.4,2.4,-51.2,-53,.42)
    for x,z in((1.3,-47.9),(3.1,-47.9),(1.3,-48.9),(3.1,-48.9)): s.tube('iron',[(x,B,z),(x,.8,z)],.07)
    for z in(-49.5,-51.1): s.box('concrete',-3.75,-3.45,B,2.04,z-.15,z+.15)
    # broken pieces, the pipe that goes over the gap, the big pipe with water
    for x,y,z,a,l,w,h,d in((2.8,-2.35,-42.8,20,9,1.6,.5,1.1),(4.3,-2.3,-44.6,-35,-6,1.3,.6,1.2),(3.9,-2.4,-41,60,4,1,.4,.8),(-1.8,-2.42,-51,10,5,1.4,.36,1)): s.turnbox('concrete',(x,y,z),(w,h,d),turn=a,lean=l)
    s.tube('pipe',[(-2.02,1.9,-39),(-2.02,1.9,-40.4),(-2.6,1.9,-41),(-5.2,1.9,-41.4),(-5.2,3.9,-41.6),(-5.2,3.9,-52.9)],.15); s.tube('pipe',[(5.1,B,-51.5),(5.1,3.2,-51.5),(5.1,3.2,-40)],.34); s.flange('pipe',(5.1,.3,-51.5),.45,'y',.1); s.tube('red',[(4.9,4.4,-39.1),(4.9,4.4,-52.9)],.09)
    s.wall(4.7,5.5,B,5,-51.9,-51.1)
    # the old wall behind the new one: a piece of the hall that is yet to come looks through
    s.box('limestone',-5.62,-5.4,-2.6,-1.0,-52.6,-50.0,'X'); 
    for x,y,z,side,k in((X,1.2,-43,-1,'red'),(-X,1.9,-46.6,1,'cold'),(X,2.2,-50.2,-1,'red'),(-X,3.4,-51.2,1,'red')): lamp(s,x,y,z,side,k)
    s.write()
    # ---------------- a short way, then the hall of the pumps: x -8..8, z -60..-76, floor 2.4
    s=Room('pumps',.22,3.0,.88); Y=2.4; way(s,-53,-60,1.2,4.4,Y,1.7,.9,ribs=9); X=8; T=Y+5.6; Z0,Z1=-60,-76
    face(s,'stone',Z0,-X,X,Y,T,-1,tunnel=(1.2,4.4,Y,1.7,.9)); face(s,'stone',Z1,-X,X,Y,T,1)
    s.quad('stone',(-X,Y,Z0),(-X,Y,Z1),(-X,T,Z1),(-X,T,Z0),to=(0,Y,-68),fine=.7); D=(-71.4,-68.6); face_z=lambda a,b,y0,y1: s.quad('stone',(X,y0,a),(X,y0,b),(X,y1,b),(X,y1,a),to=(0,Y,-68),fine=.7)
    face_z(Z0,D[1],Y,T); face_z(D[0],Z1,Y,T); face_z(D[1],D[0],Y+2.6,T)
    s.quad('floor',(-X,Y,Z0),(X,Y,Z0),(X,Y,Z1),(-X,Y,Z1),to=(0,99,-68),fine=.6); s.quad('concrete',(-X,T,Z0),(X,T,Z0),(X,T,Z1),(-X,T,Z1),to=(0,-99,-68),fine=.9)
    for x in(-4,4): s.box('concrete',x-.3,x+.3,T-.5,T,Z1,Z0,'xXy')
    for z in(-65,-71): s.box('concrete',-X,X,T-.8,T-.5,z-.25,z+.25,'zZy')
    s.wall(-X,X,T-.1,T+1,Z1,Z0)
    s.wall(-X-.4,-X,Y-1,T,Z1,Z0); s.wall(X,X+.4,Y-1,T,D[1],Z0); s.wall(X,X+.4,Y-1,T,Z1,D[0]); s.wall(X,X+.4,Y+2.6,T,D[0],D[1]); s.wall(-X,1.2,Y-1,T,Z0,Z0+.4); s.wall(4.4,X,Y-1,T,Z0,Z0+.4); s.wall(1.2,4.4,Y+2.6,T,Z0,Z0+.4); s.wall(-X,X,Y-1,T,Z1-.4,Z1); s.wall(-X,X,Y-1,Y,Z1,Z0); s.wall(1.2,4.4,Y-1,Y,-60,-53)
    # two pumps, dead since years, with their pipes
    for x,z,t in((-7.05,-65.6,90),(7.05,-64.2,-90)):
        k=len(s.parts); s.box('concrete',-1.3,1.3,0,.35,-.75,.75); s.wheel('red',(0,.95,0),.56,1.3,'x',18); s.wheel('iron',(-.75,.95,0),.66,.16,'x',18); s.wheel('iron',(.75,.95,0),.66,.16,'x',18); s.wheel('iron',(1.05,.95,0),.2,.5,'x',12); s.tube('pipe',[(-.3,1.45,0),(-.3,2.6,0),(-.3,2.6,-1.4)],.17); s.flange('pipe',(-.3,1.6,0),.26,'y',.08); s.box('hut',.55,1.1,.35,1.3,.75,1.0); s.move(k,(x,Y,z),t); s.wall(x-.85,x+.85,Y,Y+1.55,z-1.3,z+1.3)
    for q,(x,z,t) in enumerate(((-7.0,-61.6,0),(-6.1,-61.2,40),(6.9,-75,15),(-7.1,-62.6,10))): s.lathe('red' if q%2 else 'yellow',[(.29,0),(.3,.02),(.3,.28),(.31,.3),(.3,.32),(.3,.58),(.31,.6),(.3,.62),(.3,.86),(.27,.88),(0,.87)],(x,Y,z),16)
    s.wall(-7.4,-5.8,Y,Y+.88,-62.9,-60.9)
    for x in(-6.6,-2.2,2.2,6.6): s.tube('pipe',[(x,T-1.25,-60.05),(x,T-1.25,-75.4)],.13)
    s.tube('red',[(-7.6,T-1.7,-60.1),(-7.6,T-1.7,-68),(-7.6,Y+.4,-68)],.08); s.tube('red',[(7.7,T-1.6,-60.1),(7.7,T-1.6,-67.6),(7.7,Y+3,-67.9)],.08); s.tube('cable',[(-3,T-.6,-65),(-2.9,T-1.5,-65.4),(-3,T-1.9,-65.5)],.02); s.lathe('iron',[(.2,0),(.16,.1),(.04,.16),(0,.17)],(-3,T-2.05,-65.5),14)
    for x,y,z,a in((-3.4,Y+.02,-70.6,20),(3.2,Y+.02,-67.4,-35),(5.0,Y+.02,-72.2,70)): s.turnbox('plate',(x,y,z),(1.3,.03,.9),turn=a)
    # the wall with the three valves
    for i,x in enumerate((-4.6,0,4.6)):
        s.tube('pipe',[(x,Y,-75.55),(x,T-.9,-75.55)],.3,12); s.flange('iron',(x,Y+.12,-75.55),.44,'y',.14,14); s.flange('iron',(x,Y+2.7,-75.55),.42,'y',.12,14); s.flange('red',(x,Y+1.25,-75.22),.17,'z',.36,12); s.box('plate',x-.8,x+.8,Y,Y+.03,-75.2,-73.7,'YxXZ')
        s.lathe('iron',[(.19,-.03),(.2,.03),(0,.04)],(x+.62,Y+1.95,-75.5),14); s.box('iron',x+.3,x+.6,Y+1.92,Y+1.98,-75.56,-75.5)
    s.tube('pipe',[(-7.6,T-1.0,-75.5),(7.6,T-1.0,-75.5)],.34,12); s.wall(-7.8,7.8,Y,Y+3,-76,-75.25)
    s.box('hut',-7.95,-7.4,Y,Y+1.9,-71.5,-69.7); s.wall(-8,-7.4,Y,Y+1.9,-71.5,-69.7); s.box('wood',-7.9,-6.9,Y,Y+.8,-74.6,-73.4,solid=True); s.tube('cable',[(-7.5,Y+1.9,-70),(-7.6,T-.7,-70),(-6,T-.6,-65.1),(6,T-.62,-65.1)],.04)
    # stairs down: they stand under water until the pressure is gone. 12 steps of .2 to the floor of the next room (0)
    n=12
    for i in range(0,n,2): s.wall(X+i*.42,X+(i+2)*.42,Y+2.5-.2*i,Y+4,D[0],D[1])
    for i in range(n): s.box('stone',X+i*.42,X+(i+1)*.42+.02,Y-.2*(i+1)-.4,Y-.2*(i+1),D[0],D[1],'YX',fine=.7); s.wall(X+i*.42,X+(i+1)*.42,Y-.2*(i+1)-1,Y-.2*(i+1),D[0],D[1])
    E=X+n*.42
    for z,q in((D[0],1),(D[1],-1)): s.quad('stone',(X,-.1,z),(E+1.4,-.1,z),(E+1.4,Y+2.6,z),(X,Y+2.6,z),to=(X+2,Y,-70)); s.wall(X,E+1.4,-1,Y+2.6,min(z,z-q*.4),max(z,z-q*.4))
    s.surf('brick',lambda u,v:[X+(E+1.4-X)*v,(Y+2.6)-2.4*np.clip((v*(E+1.4-X)-.4)/(n*.42),0,1)+0*u,D[0]+(D[1]-D[0])*u],4,10,to=(X+2,-9,-70),uv=(1.4,3)); s.box('stone',E-.02,E+1.4,-.4,0,D[0],D[1],'Y'); s.wall(E,E+1.4,-1,0,D[0],D[1])
    for x,y,z,side,k in((-X,Y+2.3,-62,1,'red'),(X,Y+2.3,-66.4,-1,'cold'),(-X,Y+2.3,-67.6,1,'cold'),(X,Y+2.3,-73.8,-1,'red')): lamp(s,x,y,z,side,k)
    s.write()
    # ---------------- the room with the still water: x 14.5..27.5, z -64..-76, floor 0; older than everything above it
    s=Room('still',.2,3.0,.9); X0,X1,Z0,Z1,T=E+1.4,E+15.4,-63.5,-76.5,4.6; print('still room x',X0,X1)
    s.quad('paved',(X0,0,Z0),(X1,0,Z0),(X1,0,Z1),(X0,0,Z1),to=(0,99,-70),fine=.6); s.quad('limestone',(X0,T,Z0),(X1,T,Z0),(X1,T,Z1),(X0,T,Z1),to=(20,-99,-70),fine=.9)
    def side(x,look,d0,d1,top):
        to=(x+look*50,1,-70)
        for a,b,y0,y1 in((Z0,d1,0,T),(d0,Z1,0,T),(d1,d0,top,T)): s.quad('limestone',(x,y0,a),(x,y0,b),(x,y1,b),(x,y1,a),to=to,fine=.6)
    side(X0,1,D[0],D[1],2.6); side(X1,-1,-71.3,-68.7,3.0)
    for z,l in((Z0,-1),(Z1,1)): s.quad('limestone',(X0,0,z),(X1,0,z),(X1,T,z),(X0,T,z),to=(20,1,z+l*50),fine=.6)
    s.wall(X0,X1,T,T+1,Z1,Z0); s.wall(X1,X1+3,3,4,-71.3,-68.7); s.wall(X0,X1,-1,0,Z1,Z0); s.wall(X0,X1,-1,T,Z0,Z0+.4); s.wall(X0,X1,-1,T,Z1-.4,Z1); s.wall(X0-.4,X0,-1,T,D[1],Z0); s.wall(X0-.4,X0,-1,T,Z1,D[0]); s.wall(X1,X1+.4,-1,T,-68.7,Z0); s.wall(X1,X1+.4,-1,T,Z1,-71.3)
    cx=(X0+X1)/2
    for x in(cx-4,cx+4):
        for z in(-66.2,-73.8): s.lathe('limestone',[(.46,0),(.46,.18),(.36,.3),(.34,3.6),(.46,3.8),(.52,4.0),(.52,4.6)],(x,0,z),18); s.wall(x-.36,x+.36,0,4.6,z-.36,z+.36)
    # one has fallen
    s.turnbox('limestone',(cx-1.2,.28,-74.9),(3.2,.55,.6),turn=14); s.wall(cx-2.8,cx+.4,0,.55,-75.4,-74.4)
    # the way on
    s.box('limestone',X1,X1+3,-.4,0,-71.3,-68.7,'Y'); s.wall(X1,X1+3,-1,0,-71.3,-68.7)
    for z in(-71.3,-68.7): s.quad('limestone',(X1,0,z),(X1+3,0,z),(X1+3,3,z),(X1,3,z),to=(X1+1,1,-70)); s.wall(X1,X1+3,0,3,min(z,z+(.4 if z>-70 else -.4)),max(z,z+(.4 if z>-70 else -.4)))
    s.quad('limestone',(X1,3,-71.3),(X1+3,3,-71.3),(X1+3,3,-68.7),(X1,3,-68.7),to=(X1+1,-9,-70))
    s.write(); json.dump({'lamps':LAMPS,'still':[X0,X1,Z0,Z1,cx],'stairs':[X,E,D[0],D[1]]},open(G8+'under-places.json','w')); print(LAMPS)
    # ---------------- things that move: the wheel of a valve, the plate with the name, the needle of a gauge
    s=Room('turner',.08,.5,.5); 
    P=[(.3*math.cos(a*math.pi/8),.3*math.sin(a*math.pi/8),0) for a in range(17)]; s.tube('red',P,.026,8,caps=False)
    for a in range(0,16,4): s.tube('red',[(0,0,0),(.29*math.cos(a*math.pi/8),.29*math.sin(a*math.pi/8),0)],.016,6)
    s.wheel('iron',(0,0,.02),.06,.14,'z',12); s.write()
    s=Room('needle',.05,.3,.2); s.box('red',-.008,.008,-.02,.13,-.006,.006); s.write()
    s=Room('nameplate',.1,.6,.4); s.box('iron',-.36,.36,-.24,.24,-.02,.02); s.write()
    # ---------------- what the Herald carries: the plate of an old sluice on the pole that lifted it, worn thin. No cross, no sign on it. The hand holds it at 0, it points to +z
    s=Room('sluice',.12,.9,.6); s.tube('iron',[(0,0,-1.15),(0,0,1.95)],.034,10); s.wheel('iron',(0,0,-1.12),.05,.1,'z',10); s.wheel('iron',(0,0,1.0),.055,.12,'z',10); s.wheel('iron',(0,0,1.86),.055,.1,'z',10)
    out=[(1.02,.05),(1.12,.40),(1.30,.62),(1.62,.72),(1.96,.62),(2.12,.34),(2.05,.02),(1.9,-.16),(1.5,-.2),(1.1,-.12)]; c=(1.55,.24); P=np.array([[0,y,z] for z,y in out]); n=len(P)
    for sg in(-1,1):
        V=np.concatenate([P*np.array([1,1,1])+np.array([sg*.006,0,0]),(P-np.array([0,c[1],c[0]]))*.72+np.array([sg*.026,c[1],c[0]]),[[sg*.03,c[1],c[0]]]]); I=[(i,(i+1)%n,n+(i+1)%n) for i in range(n)]+[(i,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)]
        I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); I[f[:,0]*sg<0]=I[f[:,0]*sg<0][:,::-1]; s.parts.append(('rust',V,np.tile([sg*1.,0,0],(len(V),1)),V[:,[2,1]]/.9,np.ones((len(V),3)),I,False))
    s.tube('lamp',[(0,y*1.004,z) for z,y in out[1:8]],.011,5)
    for z,y in((1.3,.2),(1.8,.2),(1.3,.45),(1.75,.5)): s.wheel('iron',(0,y,z),.03,.08,'x',8)
    for z in(1.2,1.8): s.box('iron',-.045,.045,-.07,.12,z-.05,z+.05)
    s.write()
