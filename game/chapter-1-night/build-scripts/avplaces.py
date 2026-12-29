"""python3 -I avplaces.py [name …]: Bab el Bhar and the arcades of Avenue de France, in their real size. Map data © OpenStreetMap contributors"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
METRES.update({'sand':3,'pale':3,'facade':3,'front':12,'shop':3,'grille':2.2,'slabs':4.8,'cast':1,'steel':1,'inside':3})
WANT=sys.argv[1:] if __name__=='__main__' else ['nothing']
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
    # Bab el Bhar: 15.3 metres wide and 8.7 deep on the map; its heights come out of a photograph from a roof across the square: wall 8.45, arch 5 wide and 6.1 high. The avenue lies towards -z. The middle of the passage is the origin
    s=Room('bhar',.3,3.6,.66); W,D,H=7.64,4.34,8.45; r,sp=2.5,3.6; SH=.30; F,FT=3.9,6.95 # half of the pale stone field round the arch, and its upper edge
    e=r*math.cos(SH/2); y0=sp-r*math.sin(SH/2)
    for z,q in ((-D,-1),(D,1)):
        to=(0,4,q*99); g=z+q*.035
        # the wall itself: plain golden sandstone from corner to corner
        for a,b in ((-W,-F),(F,W)): s.quad('sand',(a,0,z),(b,0,z),(b,H,z),(a,H,z),to=to,fine=.8)
        s.quad('sand',(-F,FT,z),(F,FT,z),(F,H,z),(-F,H,z),to=to,fine=.8)
        # the field round the arch: large smooth pale blocks, a finger before the wall
        arch(s,'pale',0,r,sp,FT,g,to,24,SH)
        for a,b in ((-F,-r),(r,F)): s.quad('pale',(a,0,g),(b,0,g),(b,FT,g),(a,FT,g),to=to,fine=.8)
        for a,b in ((-r,-e),(e,r)): s.quad('pale',(a,0,g),(b,0,g),(b,y0,g),(a,y0,g),to=to,fine=.8)
        for x,k in ((-F,-99),(F,99)): s.quad('pale',(x,0,z),(x,0,g),(x,FT,g),(x,FT,z),to=(x+k,1,z),fine=3)
        s.quad('pale',(-F,FT,z),(F,FT,z),(F,FT,g),(-F,FT,g),to=(0,99,z),fine=3)
        # the band round the arch, between two thin ribs, goes down to the ground on both sides
        for R0,R1,k in ((r,r+.07,.10),(r+.07,r+.50,.045),(r+.50,r+.60,.11)):
            zz=g+q*k; a0=math.pi+SH; an=lambda u:a0*(1-u)-SH/2; f=lambda R:(lambda u,v:[R*np.cos(an(u)),sp+R*np.sin(an(u)),np.full_like(u,zz)])
            s.surf('pale',lambda u,v:[(R0+(R1-R0)*v)*np.cos(an(u)),sp+(R0+(R1-R0)*v)*np.sin(an(u)),np.full_like(u,zz)],28,1,to=to,tint=(1,.98,.95))
            for R,away in ((R1,1),(R0,-1)): s.surf('pale',lambda u,v:[R*np.cos(an(u)),sp+R*np.sin(an(u)),g+(zz-g)*v],28,1,away=(0,sp,g) if away>0 else None,to=None if away>0 else (0,sp,g),tint=(1,.98,.95))
            for sg in (-1,1):
                xa,xb=sg*R0*math.cos(SH/2),sg*R1*math.cos(SH/2); ya=sp-R0*math.sin(SH/2); s.box('pale',min(xa,xb),max(xa,xb),0,ya+.02,min(g,zz),max(g,zz),sides='xXzZ',fine=1.4,tint=(1,.98,.95))
        # the plate over it
        s.box('pale',-1.52,1.52,7.13,8.08,min(z,z+q*.10),max(z,z+q*.10),sides='xXYyzZ',fine=1.2); s.box('pale',-1.36,1.36,7.28,7.93,min(z,z+q*.13),max(z,z+q*.13),sides='xXYyzZ',fine=1.2,tint=(.86,.83,.78))
    for x,q in ((-W,-1),(W,1)): s.quad('sand',(x,0,-D),(x,0,D),(x,H,D),(x,H,-D),to=(q*99,4,0),fine=.9)
    # the passage: side walls, the vault, and two arches a little lower where the doors once turned
    soffit(s,'sand',0,r,sp,-D-.03,D+.03,24,9,SH)
    for x,q in ((-e,9),(e,-9)): s.quad('sand',(x,0,-D-.03),(x,0,D+.03),(x,y0,D+.03),(x,y0,-D-.03),to=(x+q,1,0),fine=.7)
    for z in (-D+1.3,D-1.3): soffit(s,'pale',0,r-.14,sp,z-.35,z+.35,24,1,SH); [s.box('pale',a,b,0,y0+.05,z-.35,z+.35,sides='xXzZ',fine=1.2) for a,b in ((-e,-e+.14),(e-.14,e))]
    # a thin cornice, the roof with its two low vaults, and the battlements: small pillars with a pointed head, fifteen on each long side
    s.box('pale',-W-.16,W+.16,H,H+.24,-D-.16,D+.16,fine=1.4); s.quad('sand',(-W,H+.26,-D),(W,H+.26,-D),(W,H+.26,D),(-W,H+.26,D),to=(0,99,0),fine=1.6)
    for x in (-3.7,3.7): s.surf('sand',lambda u,v:[x+3.1*np.cos(np.pi*(1-u)),H+.24+.75*np.sin(np.pi*u)*(1-.9*np.abs(2*v-1)**6),-D+.7+(2*D-1.4)*v],12,8,to=(x,99,0))
    P=[(-.17,0),(.17,0),(.17,.40),(.25,.48),(.25,.66),(0,.97),(-.25,.66),(-.25,.48),(-.17,.40)]
    def merlon(x,z,turn):
        n=len(s.parts); k=.15; y=H+.24
        for q in (-1,1):
            for A,B,C2,D2 in ((P[0],P[1],P[2],P[8]),(P[8],P[2],P[3],P[7]),(P[7],P[3],P[4],P[6]),(P[6],P[4],P[5],P[5])): s.quad('pale',*[(a,y+b,q*k) for a,b in (A,B,C2,D2)],to=(0,y,q*99),fine=2)
        for A,B in zip(P[1:],P[2:]+P[:1]): m=((A[0]+B[0])/2,(A[1]+B[1])/2); s.quad('pale',(A[0],y+A[1],-k),(B[0],y+B[1],-k),(B[0],y+B[1],k),(A[0],y+A[1],k),away=(0,y+.45,0),fine=2)
        s.move(n,(x,0,z),turn)
    for i in range(15): x=-W+.12+i*(2*W-.24)/14; [merlon(x,z,0) for z in (-D+.02,D-.02) if not (i==7 and z<0)]
    for i in range(1,8): z=-D+.02+i*(2*D-.04)/8; [merlon(x,z,90) for x in (-W+.12,W-.12)]
    # the mast of the flag stands in the middle, on the side of the avenue; a floodlight on the wall
    for z,q in ((-D,-1),(D,1)):
        for x in ((-5.6,) if q>0 else (5.6,-5.6)): s.box('cast',x-.2,x+.2,7.25,7.5,min(z+q*.12,z+q*.36),max(z+q*.12,z+q*.36),fine=2); s.quad('lamp',(x-.17,7.24,z+q*.12),(x+.17,7.24,z+q*.12),(x+.17,7.24,z+q*.34),(x-.17,7.24,z+q*.34),to=(x,-99,z),fine=2,uv=(1,1)); s.box('cast',x-.03,x+.03,7.3,7.42,min(z,z+q*.14),max(z,z+q*.14),fine=2)
    for a,b in ((-W,-e),(e,W)): s.wall(a,b,0,6,-D,D)
    s.write()
