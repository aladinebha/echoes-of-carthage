"""python3 -I avplaces.py [name …]: Bab el Bhar and the arcades of Avenue de France, in their real size. Map data © OpenStreetMap contributors"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
METRES.update({'sand':3,'facade':3,'front':12,'shop':3,'grille':2.2,'slabs':4.8,'cast':1,'steel':1,'inside':3})
WANT=sys.argv[1:]
def on(n): return not WANT or n in WANT
def arch(s,mat,cx,r,spring,top,z,to,n=14,shut=0.0,**k):
    """the wall over an arch, from its curve up to `top`; `shut` lets the curve close a little below its middle, like a horseshoe"""
    a0=math.pi+shut; f=lambda u:(cx+r*np.cos(a0*(1-u)-shut/2),spring+r*np.sin(np.clip(a0*(1-u)-shut/2,-.2,math.pi+.2)))
    s.surf(mat,lambda u,v:[f(u)[0],f(u)[1]*(1-v)+top*v,np.full_like(u,z)],n,3,to=to,**k)
def soffit(s,mat,cx,r,spring,z0,z1,n=14,m=3,shut=0.0,**k):
    a0=math.pi+shut; f=lambda u:(cx+r*np.cos(a0*(1-u)-shut/2),spring+r*np.sin(a0*(1-u)-shut/2)); s.surf(mat,lambda u,v:[f(u)[0],f(u)[1],z0+(z1-z0)*v],n,m,to=(cx,spring-.5,(z0+z1)/2),**k)
if on('arcade'):
    # 12 metres: four arches of 3 metres. The street lies towards -z, people walk under it, the shops are at z 3.2
    s=Room('arcade',.22,3.0,.72); T=5.0; D=3.2
    for i in range(4):
        c=1.5+i*3; r=1.18; sp=3.05
        arch(s,'facade',c,r,sp,T,0,(c,3,-50),12); arch(s,'facade',c,r,sp,T,.62,(c,3,50),12); soffit(s,'facade',c,r,sp,0,.62,12,1)
        for x0,x1 in ((c-1.5,c-r),(c+r,c+1.5)):
            s.quad('facade',(x0,0,0),(x1,0,0),(x1,T,0),(x0,T,0),to=(c,2,-50),fine=1.3); s.quad('facade',(x0,0,.62),(x1,0,.62),(x1,T,.62),(x0,T,.62),to=(c,2,50),fine=1.3)
        for x,q in ((c-r,9),(c+r,-9)): s.quad('facade',(x,0,0),(x,0,.62),(x,sp,.62),(x,sp,0),to=(x+q,1,.3),fine=1.3)
        s.box('facade',c-1.62,c-r+.06,sp-.1,sp+.06,-.07,.69,fine=2); s.box('facade',c+r-.06,c+1.62,sp-.1,sp+.06,-.07,.69,fine=2)
        s.tube('steel',[(c,4.62,1.9),(c,3.75,1.9)],.012,4,caps=False)
        for a in range(6): b=a*math.pi/3; s.tube('steel',[(c+math.sin(b)*.09,3.4,1.9+math.cos(b)*.09),(c+math.sin(b)*.12,3.7,1.9+math.cos(b)*.12)],.007,3,caps=False)
        s.lathe('lamp',[(.075,0),(.11,.3)],(c,3.4,1.9),6,uv=(1,1))
    s.box('facade',0,12,T,T+.32,-.28,0,sides='xXYyz',fine=2); s.quad('front',(0,T+.32,0),(12,T+.32,0),(12,T+.32+10.8,0),(0,T+.32+10.8,0),to=(6,6,-99),fine=3,uv=(1,1)); s.box('facade',0,12,T+11.12,T+11.6,-.45,.1,sides='xXYyz',fine=2); s.box('facade',0,12,T+11.6,T+12.4,-.12,.1,sides='xXYzZ',fine=2)
    s.quad('facade',(0,T-.02,.62),(12,T-.02,.62),(12,T-.02,D),(0,T-.02,D),to=(6,0,2),fine=1.2)
    for x in (0,12): s.quad('facade',(x,T+.32,0),(x,T+.32,8),(x,T+12.4,8),(x,T+12.4,0),to=(x+np.sign(x-1)*50,9,4),fine=3)
    s.quad('dark',(0,T+11.7,.1),(12,T+11.7,.1),(12,T+11.7,8),(0,T+11.7,8),to=(6,99,4),fine=4)
    for i in range(4):
        x=i*3; m='shop' if i in(0,2) else 'grille'; s.quad(m,(x+.25,.0,D),(x+2.75,0,D),(x+2.75,3.3,D),(x+.25,3.3,D),to=(6,1,-50),fine=1.6,uv=(1,1)); s.quad('inside',(x,3.3,D),(x+3,3.3,D),(x+3,T,D),(x,T,D),to=(6,1,-50),fine=1.6); [s.quad('inside',(a,0,D),(b,0,D),(b,3.3,D),(a,3.3,D),to=(6,1,-50),fine=1.6) for a,b in((x,x+.25),(x+2.75,x+3))]
    for i in range(5): s.wall(i*3-.32,i*3+.32,0,3,0,.62)
    s.wall(0,12,0,5,D,D+1); s.write()
if on('bhar'):
    # Bab el Bhar: 15.3 metres wide, 8.7 deep on the map. The avenue lies towards -z. The middle of the passage is the origin
    s=Room('bhar',.3,4.2,.7); W,D,H=7.65,4.35,9.6; r,sp=2.75,4.2; SH=.32
    for z,q in ((-D,-1),(D,1)):
        to=(0,4,q*99); arch(s,'sand',0,r,sp,8.3,z,to,22,SH,fine=None) if False else arch(s,'sand',0,r,sp,8.3,z,to,22,SH)
        e=r*math.cos(SH/2); y0=sp-r*math.sin(SH/2)
        for a,b in ((-W,-r),(r,W)): s.quad('sand',(a,0,z),(b,0,z),(b,8.3,z),(a,8.3,z),to=to,fine=.8)
        for a,b in ((-r,-e),(e,r)): s.quad('sand',(a,0,z),(b,0,z),(b,y0,z),(a,y0,z),to=to,fine=.8); 
        for a,b in ((-r,-e),(e,r)): s.quad('sand',(a,y0,z),(b,y0,z),(b,8.3,z),(a,8.3,z),to=to,fine=.8) if abs(b-a)>.3 else None
        # a flat frame round the arch, two flat pillars at the corners, a band below the battlements
        for a,b in ((-4.35,-3.75),(3.75,4.35)): s.box('sand',a,b,0,8.05,z+min(0,q*.14),z+max(0,q*.14),fine=.9)
        s.box('sand',-4.35,4.35,7.6,8.05,z+min(0,q*.14),z+max(0,q*.14),fine=.9)
        for a,b in ((-W-.12,-W+.95),(W-.95,W+.12)): s.box('sand',a,b,0,8.3,z+min(0,q*.22),z+max(0,q*.22),fine=.9)
        # the stones of the arch stand out a little
        for i in range(17):
            a0,a1=math.pi*(i)/17,math.pi*(i+1)/17; g=.012; p=lambda a,R:(R*math.cos(a),sp+R*math.sin(a)); k=.09 if i%2 else .05
            A,B,C,E=p(a0+g,r+.02),p(a1-g,r+.02),p(a1-g,r+.62),p(a0+g,r+.62); zz=z+q*k; s.quad('sand',(*A,zz),(*B,zz),(*C,zz),(*E,zz),to=to,fine=2,tint=(1.0,.97,.92)); m=((A[0]+C[0])/2,(A[1]+C[1])/2,z)
            for P,Q in ((A,B),(B,C),(C,E),(E,A)): s.quad('sand',(*P,z),(*Q,z),(*Q,zz),(*P,zz),away=m,fine=3)
    for x,q in ((-W,-1),(W,1)): s.quad('sand',(x,0,-D),(x,0,D),(x,8.3,D),(x,8.3,-D),to=(q*99,4,0),fine=.9)
    # the passage: side walls, the vault, and in the middle a wider chamber where the doors once turned
    e=r*math.cos(SH/2); y0=sp-r*math.sin(SH/2); soffit(s,'sand',0,r,sp,-D,D,22,9,SH)
    for x,q in ((-e,9),(e,-9)): s.quad('sand',(x,0,-D),(x,0,D),(x,y0,D),(x,y0,-D),to=(x+q,1,0),fine=.7)
    for z in (-D+1.1,D-1.1): soffit(s,'sand',0,r-.16,sp,z-.35,z+.35,22,1,SH); [s.box('sand',a,b,0,y0+.05,z-.35,z+.35,sides='xXzZ',fine=1.2) for a,b in ((-e,-e+.16),(e-.16,e))]
    # cornice and battlements
    s.box('sand',-W-.32,W+.32,8.3,8.62,-D-.32,D+.32,fine=1.4); s.box('sand',-W-.05,W+.05,8.62,H,-D-.05,D+.05,sides='xXzZY',fine=1.4)
    def merlon(x,z,turn):
        n=len(s.parts); s.box('sand',-.42,.42,H,H+.62,-.24,.24,fine=1.2); s.box('sand',-.27,.27,H+.62,H+.95,-.22,.22,fine=1.2); s.quad('sand',(-.27,H+.95,-.22),(.27,H+.95,-.22),(0,H+1.28,0),(0,H+1.28,0),to=(0,H+2,-9),fine=2); s.quad('sand',(-.27,H+.95,.22),(.27,H+.95,.22),(0,H+1.28,0),(0,H+1.28,0),to=(0,H+2,9),fine=2); [s.quad('sand',(q*.27,H+.95,-.22),(q*.27,H+.95,.22),(0,H+1.28,0),(0,H+1.28,0),to=(q*9,H+2,0),fine=2) for q in (-1,1)]; s.move(n,(x,0,z),turn)
    for i in range(12): x=-W+.48+i*(2*W-.96)/11; [merlon(x,z,0) for z in (-D+.2,D-.2)]
    for i in range(1,6): z=-D+.2+i*(2*D-.4)/6; [merlon(x,z,90) for x in (-W+.2,W-.2)]
    # lamps on the wall, left and right of the arch, as they hang there
    for z,q in ((-D,-1),(D,1)):
        for x in (-5.35,5.35):
            s.tube('cast',[(x,3.4,z),(x,3.55,z+q*.3),(x,3.42,z+q*.55)],.022,5,caps=False); s.lathe('cast',[(.02,.42),(.15,.3),(.13,.28)],(x,2.98,z+q*.55),6,uv=(1,1)); s.lathe('lamp',[(.07,0),(.12,.28)],(x,2.98,z+q*.55),6,uv=(1,1)); s.lathe('cast',[(.02,-.03),(.08,0)],(x,2.98,z+q*.55),6,uv=(1,1))
    for a,b in ((-W,-e),(e,W)): s.wall(a,b,0,6,-D,D)
    s.write()
