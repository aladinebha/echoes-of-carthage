"""python3 -I hall.py: the forgotten chamber, in metres: a small copy of the round war harbour of Carthage. The middle of the ring is the middle of everything, and the platform is the island of the admiral. All round it a shed
for a ship between every two columns, as Appian tells it (The Punic Wars, 96), and over it a roof of planks and ribs like a ship turned upside down. The way in lies at +z (south), on a terrace 3.4 m up; the channels run in from the
north, the south-east and the south-west. East and west a terrace each with a sluice on it; a wheel that nobody turns any more in the north-east; the side room in the west, behind water. (hallpics.py draws the surfaces)"""
import sys,math
sys.path.insert(0,'/root/r32scripts/night')
from mould import *
R=23.0; H=8.6; TOP=15.5
METRES.update({'africanum':R*2*math.pi/36,'pavimentum':2.5,'gorge':1,'frieze':1,'planks':2,'stucco':2,'bronze':1,'shipeye':1,'rope':1,'boards':2})
SHEDS=(40,120,140,160,200,220,320,340); HALF=5.0; DOOR=4.4; IN=6.4  # where a ship stands, half as wide as its opening in degrees, how high, how deep
rad=math.radians
def ring(s,mat,r0,r1,y,a0=0,a1=360,uv=None,up=True,fine=1.3,**k):
    n=max(6,round(abs(a1-a0)/360*2*math.pi*r1/fine)); s.surf(mat,lambda u,v:[(r0+(r1-r0)*v)*np.sin(rad(a0)+u*rad(a1-a0)),np.full_like(u,y),(r0+(r1-r0)*v)*np.cos(rad(a0)+u*rad(a1-a0))],n,max(1,round((r1-r0)/fine)),to=(0,1e4 if up else -1e4,0),**k)
def band(s,mat,r,y0,y1,a0=0,a1=360,inside=True,fine=1.3,uvw=None,**k):
    """an upright band, seen from inside or from outside"""
    n=max(6,round(abs(a1-a0)/360*2*math.pi*r/fine)); m=METRES[mat]; f=lambda u,v:[r*np.sin(rad(a0)+u*rad(a1-a0)),y0+(y1-y0)*v,r*np.cos(rad(a0)+u*rad(a1-a0))]
    c=rad((a0+a1)/2); full=abs(a1-a0)>200; uv=(max(1,round(abs(a1-a0)/360*2*math.pi*r/m)),max(.05,abs(y1-y0)/m))
    if full:
        for q in range(4): band(s,mat,r,y0,y1,a0+(a1-a0)*q/4,a0+(a1-a0)*(q+1)/4,inside,fine,**k)
        return
    s.surf(mat,f,n,max(1,round((y1-y0)/fine)),uv=uv,**({'to':(0,(y0+y1)/2,0)} if inside else {'away':(0,(y0+y1)/2,0)}),**k)
def frame(a):
    """points seen from the middle: so far out along the direction a, so far to its side, so high"""
    d=np.array([math.sin(rad(a)),math.cos(rad(a))]); q=np.array([d[1],-d[0]]); return lambda on,off,y:(d[0]*on+q[0]*off,y,d[1]*on+q[1]*off)
def arc(s,mat,r,y0,y1,a0,a1,step=2.5,top=None,look=1,w=None,h=None,**k):
    """a piece of the round wall whose stones go on from one piece to the next. `top`: its upper edge has another radius. w and h: metres of the picture"""
    n=max(1,math.ceil(abs(a1-a0)/step)); r1=r if top is None else top; s.surf(mat,lambda u,v:[(r+(r1-r)*v)*np.sin(rad(a0)+u*rad(a1-a0)),y0+(y1-y0)*v,(r+(r1-r)*v)*np.cos(rad(a0)+u*rad(a1-a0))],n,max(1,round((y1-y0)/1.4)),**({'to':(0,(y0+y1)/2,0)} if look>0 else {'away':(0,(y0+y1)/2,0)}),**k)
    m,p,N,T,C,I,own=s.parts[-1]; W=w or METRES[mat]; b=np.tile(np.linspace(rad(a0),rad(a1),n+1),len(p)//(n+1)); s.parts[-1]=(m,p,N,np.stack([-b*R/W,(1-(p[:,1]-y0)/(y1-y0)) if h else -p[:,1]/W],1),C,I,own)
def shaft(s,mat,at,r0,r1,y0,y1,n=16,cuts=3,**k):
    """the shaft of a column with its hollows; it swells a little"""
    s.surf(mat,lambda u,v:[at[0]+(r0+(r1-r0)*v+.02*np.sin(v*np.pi))*(1-.055*np.abs(np.sin(u*np.pi*n))**.7)*np.sin(u*2*np.pi),y0+(y1-y0)*v,at[1]+(r0+(r1-r0)*v+.02*np.sin(v*np.pi))*(1-.055*np.abs(np.sin(u*np.pi*n))**.7)*np.cos(u*2*np.pi)],n*cuts,2,away=(at[0],(y0+y1)/2,at[1]),uv=(2,(y1-y0)/2),**k)
def column(s,a,on,foot,top,r=.46):
    """an Ionic column of sandstone under white plaster, its two rolls look at the middle"""
    P=frame(a); x,_,z=P(on,0,0); s.lathe('limestone',[(.78,0),(.78,.2)],(x,foot,z),16); s.lathe('stucco',[(.70,.2),(.72,.3),(.66,.38),(.56,.42),(.62,.5),(.60,.58),(r+.02,.64)],(x,foot,z),14); shaft(s,'stucco',(x,z),r,r*.84,foot+.62,top-.62)
    s.lathe('stucco',[(r*.84,-.64),(r*.94,-.60),(r*.88,-.55),(.60,-.36),(.60,-.30)],(x,top,z),14)
    for sg in(-1,1): # a roll on each side, and its spiral in front
        s.tube('stucco',[P(on-.56,sg*.50,top-.42),P(on,sg*.46,top-.42),P(on+.5,sg*.50,top-.42)],.20,8); s.tube('stucco',[P(on-.58,sg*(.50+(.27-.23*q)*math.cos(math.pi/2-q*4.2*math.pi)),top-.42+(.27-.23*q)*math.sin(math.pi/2-q*4.2*math.pi)) for q in np.linspace(0,1,19)],.04,4)
    s.tube('stucco',[P(on-.57,-.5,top-.15),P(on-.57,.5,top-.15)],.045,5); c=P(on,0,top-.06); s.turnbox('stucco',c,(1.36,.13,1.24),turn=a)
def pillar(s,x,z,top,r=.36):
    """a short one below a terrace"""
    s.lathe('limestone',[(.62,0),(.62,.16)],(x,0,z),14); s.lathe('stucco',[(.56,.16),(.58,.24),(.48,.34),(.50,.42),(r+.02,.48)],(x,0,z),14); shaft(s,'stucco',(x,z),r,r*.88,.46,top-.40,n=12); s.lathe('stucco',[(r*.88,-.42),(r*1.0,-.38),(r*.92,-.34),(.54,-.16)],(x,top,z),14); s.box('stucco',x-.58,x+.58,top-.16,top,z-.58,z+.58,'xXzZ',fine=1.3); s.wall(x-.42,x+.42,0,top,z-.42,z+.42)
def lay(s,since,at,turn,lean=90):
    """what was built upright lies on the ground"""
    a,b=rad(turn),rad(lean); Q=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])@np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]])
    for i in range(since,len(s.parts)): m,p,N,T,C,I,own=s.parts[i]; s.parts[i]=(m,p@Q.T+np.array(at,float),N@Q.T,T,C,I,own)
def hull(L=7.4,k=1.15):
    """the shape of a war ship from its middle to its nose. s runs along it (1 is the nose), v from the keel to the rail, sg is the side: (along, to the side, up)"""
    def f(s,v,sg):
        s,v=np.asarray(s,float),np.asarray(v,float); e=np.clip((s-.30)/.70,0,1); B=1.30*(1-e**2.6)**.85; K=.55+.75*np.clip((s-.74)/.26,0,1)**2.2; S=2.55+.95*np.clip((s-.45)/.55,0,1)**2.0; full=(1-(1-np.clip(v,0,1))**(2.6-1.0*e))**(.55+.42*e); nose=.62*np.exp(-((v-.20)/.20)**2)-.55*np.clip(v-.35,0,1)**1.3
        return k*(s*L+nose*np.clip((s-.70)/.30,0,1)**1.6),k*sg*B*full,k*(K+(S-K)*v)
    return f
def ship(name,built,seed,L=7.4):
    """a ship on its stocks, its nose towards +z, its middle still in the dark at z 0. Built as they were: first the skin, plank beside plank, and only then the ribs. built: how much of the skin is there"""
    s=Room(name,.16,1.8,.75); f=hull(L); r=np.random.RandomState(seed); top=lambda q: built if built<1 else 1.0; n=20
    for sg in(-1,1):
        def skin(a,b,lo,hi,inside=False):
            k=max(1,round((b-a)*n)); m=max(1,round((hi-lo)*9)); w=.05 if inside else 0
            s.surf('planks',lambda u,v:(lambda q:[q[1]*(1-w),q[2]+w*.4,q[0]])(f(a+(b-a)*u,lo+(hi-lo)*v,sg)),k,m,**({'to':(0,2.4,3)} if inside else {'away':(0,1.6,3)}),uv=((b-a)*L/2,(hi-lo)*3.2/2)); q=s.parts[-1]; T=q[3].copy(); T[:,0]+=a*L/2; T[:,1]-=lo*1.6; s.parts[-1]=(*q[:3],T,*q[4:])
        if built>=1: skin(0,1,0,1); skin(0,.9,.55,1,True)
        else: # the planks end where the work stopped
            for i in range(8):
                lo,hi=built*i/8,built*(i+1)/8; b=1.0 if i<4 else r.uniform(.45,.98); skin(0,b,lo,hi); skin(0,min(b,.95),lo,hi,True)
        if built>=1: s.tube('wood',[(lambda q:(q[1]*1.03,q[2]+.02,q[0]))([float(x) for x in f(t,1,sg)]) for t in np.linspace(0,1,15)],.085,6); s.tube('wood',[(lambda q:(q[1]*1.03,q[2],q[0]))([float(x) for x in f(t,.74,sg)]) for t in np.linspace(0,.985,15)],.06,5)
        else:
            for t in np.arange(.05,.93,.085): # ribs, put in when the skin was half up
                hi=min(1.0,built+r.uniform(.12,.5)); s.tube('wood',[(lambda q:(q[1]*.92,q[2]+.06,q[0]))([float(x) for x in f(t,v,sg)]) for v in np.linspace(.03,hi,8)],.05,5)
        for t in np.arange(.08,.8,.24): # props
            q=[float(x) for x in f(t,min(.62,built),sg)]; s.tube('wood',[(q[1],q[2],q[0]),(q[1]+sg*.75,0,q[0]+r.uniform(-.2,.2))],.06,5)
    keel=[(0,float(f(t,0,1)[2])-.06,float(f(t,0,1)[0])) for t in np.linspace(0,1,9)]; s.tube('wood',keel,.13,6)
    stem=[(0,float(f(1,v,1)[2]),float(f(1,v,1)[0])) for v in np.linspace(0,1,9)]; y,z=stem[-1][1:]; s.tube('wood',stem,.12,7)
    if built>=1: # the nose curls back like a fern, the ram of bronze has three blades, and the ship can see
        curl=[(0,y,z)]+[(0,y+.75+.46*(1-.72*q)*math.sin(-.9+q*4.6),z-.10-.46*(1-.72*q)*math.cos(-.9+q*4.6)+.25) for q in np.linspace(0,1,15)]; m=len(curl); [s.tube('wood',curl[i:i+4],.115*(1-.55*i/m),7,caps=i in(0,m-4)) for i in range(0,m-3,3)]
        ry,rz=float(f(1,.2,1)[2]),float(f(1,.2,1)[0]); s.tube('bronze',[(0,ry,rz-.9),(0,ry,rz+.30)],.15,8)
        for b in(-.15,0,.15): s.box('bronze',-.20,.20,ry+b-.022,ry+b+.022,rz-.25,rz+.52)
        s.box('bronze',-.03,.03,ry-.21,ry+.21,rz-.3,rz+.46)
        for sg in(-1,1): s.surf('shipeye',lambda u,v:(lambda q:[q[1]*1.012+sg*.012,q[2],q[0]])(f(.80+.13*u,.60+.24*v,sg)),8,4,away=(0,1.6,3),uv=(1,1))
    for t in(.05,.32,.6): z=t*L*1.15; s.box('wood',-.42,.42,0,float(f(t,0,1)[2])-.1,z-.14,z+.14)
    s.write()
if __name__=='__main__':
    # ---------------- the shell: floor, wall with half columns and arches, dome
    s=Room('hall',.34,5.0,.9)
    A=(55,180,305)  # where the channels come in
    # the floor, in pieces between the channels: the channels are 1.9 wide, their water stands to the brim
    def cut(c):
        o=np.zeros(len(c),bool)
        for a in A: d=np.array([math.sin(rad(a)),math.cos(rad(a))]); on=c[:,0]*d[0]+c[:,2]*d[1]; off=np.abs(c[:,0]*d[1]-c[:,2]*d[0]); o|=(on>0)&(off<.95)
        return o
    for a0 in range(0,360,45): ring(s,'pavimentum',7.2,R,0,a0,a0+45,fine=.8,cut=cut)
    for a in A:
        d=np.array([math.sin(rad(a)),math.cos(rad(a))]); q=np.array([d[1],-d[0]]); P=lambda on,off,y:(d[0]*on+q[0]*off,y,d[1]*on+q[1]*off)
        for sg in(-1,1):
            s.quad('black',P(7.1,sg*.8,.0),P(R,sg*.8,.0),P(R,sg*.8,-.5),P(7.1,sg*.8,-.5),to=P(15,0,-.2),fine=1.2); s.quad('limestone',P(7.1,sg*.8,.05),P(R,sg*.8,.05),P(R,sg*1.12,.05),P(7.1,sg*1.12,.05),to=(0,99,0),fine=.9); s.quad('limestone',P(7.1,sg*1.12,.05),P(R,sg*1.12,.05),P(R,sg*1.12,-.05),P(7.1,sg*1.12,-.05),away=P(15,0,0),fine=1.2)
        s.quad('black',P(7.1,-.8,-.5),P(R,-.8,-.5),P(R,.8,-.5),P(7.1,.8,-.5),to=(0,99,0),fine=1.2)
        # where the water comes in: a mouth in the wall, framed
        for sg in(-1,1): s.quad('limestone',P(R-1.2,sg*1.0,0),P(R+.1,sg*1.0,0),P(R+.1,sg*1.0,2.6),P(R-1.2,sg*1.0,2.6),to=P(15,0,1)); s.quad('limestone',P(R-1.2,sg*1.0,0),P(R-1.2,sg*1.7,0),P(R-1.2,sg*1.7,2.6),P(R-1.2,sg*1.0,2.6),to=P(0,0,1)); s.quad('limestone',P(R-1.2,sg*1.7,0),P(R+.1,sg*1.7,0),P(R+.1,sg*1.7,3.2),P(R-1.2,sg*1.7,3.2),away=P(R,0,1))
        s.quad('limestone',P(R-1.2,-1.7,2.6),P(R-1.2,1.7,2.6),P(R-1.2,1.7,3.2),P(R-1.2,-1.7,3.2),to=P(0,0,2)); s.quad('limestone',P(R-1.2,-1.0,2.6),P(R-1.2,1.0,2.6),P(R+.1,1.0,2.6),P(R+.1,-1.0,2.6),to=(0,-99,0)); s.quad('limestone',P(R-1.2,-1.7,3.2),P(R-1.2,1.7,3.2),P(R+.1,1.7,3.2),P(R+.1,-1.7,3.2),to=(0,99,0))
    # the platform: two low steps, a round floor, the ring in its middle
    ring(s,'limestone',6.6,7.2,.22,fine=.8); band(s,'limestone',7.2,-.5,.22,inside=False,fine=.8); ring(s,'limestone',6.0,6.6,.44,fine=.8); band(s,'limestone',6.6,.22,.44,inside=False,fine=.8)
    s.disc('round',(0,0),6.0,.44,uv=6.0,sides=60,rings=8,inner=1.55)
    s.lathe('limestone',[(2.3,0),(2.3,.34),(2.2,.42),(1.75,.42),(1.65,.36),(1.65,-.9)],(0,.44,0),40); s.disc('black',(0,0),1.66,-.4,uv=2,sides=30)
    # the wall: stones, and in it the sheds. The door in the west is left open, and so are the three mouths of the channels (they have frames of their own)
    cuts=sorted([(c-HALF,c+HALF,DOOR) for c in SHEDS]+[(235.6,242.6,2.8)]); at=0
    for c0,c1,y in cuts+[(360,360,0)]:
        if c0>at: arc(s,'africanum',R,0,DOOR,at,c0)
        if c1>c0 and y<DOOR: arc(s,'africanum',R,y,DOOR,c0,c1)
        at=c1
    arc(s,'africanum',R,DOOR,5.2,0,360); arc(s,'frieze',R-.03,5.2,6.2,0,360,w=2*math.pi*R/18,h=1,uv=(1,1)); arc(s,'africanum',R,6.2,7.0,0,360)
    for i in range(18):
        a=20*i+10
        if min(abs((a-b+180)%360-180) for b in A)<7 or abs(a-250)<9 or abs(a-230)<4: continue
        column(s,a,R-.85,0,6.72)
    # what lies on the columns: a beam, a round bar, and the hollow moulding that Carthage had from Egypt
    arc(s,'limestone',R-1.42,6.72,7.18,0,360); ring(s,'limestone',R-1.42,R,6.72,up=False,fine=2.2)
    n=144
    for q in range(4): s.surf('gorge',lambda u,v,q=q:(lambda t,y:[(R-1.42-t)*np.sin((q+u)*np.pi/2),y,(R-1.42-t)*np.cos((q+u)*np.pi/2)])(.08*np.sin(np.clip(v/.2,0,1)*np.pi)+.62*(1-np.cos(np.clip((v-.2)/.8,0,1)*np.pi/2)),7.18+1.05*v),n//4,9,to=(0,7.4,0),uv=(17,1))
    arc(s,'limestone',R-2.04,8.23,8.5,0,360); ring(s,'limestone',R-2.04,R,8.5,fine=2.2)
    # the roof: a ship turned upside down. Its planks run round, its ribs run up to the eye in the middle
    roof=lambda t,r=0:((R-.2-r)*math.cos(t*math.pi/2*.93),8.45+(TOP-r-8.45)*math.sin(t*math.pi/2*.93)/math.sin(math.pi/2*.93))
    for q in range(8): s.surf('boards',lambda u,v,q=q:[(R-.2)*np.cos(v*np.pi/2*.93)*np.sin((q+u)*np.pi/4),8.45+(TOP-8.45)*np.sin(v*np.pi/2*.93)/math.sin(math.pi/2*.93),(R-.2)*np.cos(v*np.pi/2*.93)*np.cos((q+u)*np.pi/4)],10,12,to=(0,2,0),uv=(7,12))
    for i in range(18):
        a=rad(20*i+10); s.tube('wood',[(roof(v,.25)[0]*math.sin(a),roof(v,.25)[1],roof(v,.25)[0]*math.cos(a)) for v in np.linspace(0,1,9)],.21,6)
    for v in(.2,.42,.64,.82): r,y=roof(v,.12); s.tube('wood',[(r*math.sin(b),y,r*math.cos(b)) for b in np.linspace(0,2*math.pi,37)],.11,5,caps=False)
    s.lathe('wood',[(2.75,0),(2.75,.3),(2.35,.3),(2.35,0),(2.75,0)],(0,TOP-.75,0),24); s.lathe('stone',[(2.4,.2),(2.4,5)],(0,TOP-.6,0),20)
    # the sheds: a ramp that rises into the dark, walls, beams above
    for a in SHEDS:
        P=frame(a); w=R*math.sin(rad(HALF)); o=R*math.cos(rad(HALF)); far=R+IN
        s.quad('paved',P(o,-w,.0),P(o,w,.0),P(far,w,.75),P(far,-w,.75),to=(0,99,0),fine=1.0); s.quad('black',P(far,-w,0),P(far,w,0),P(far,w,DOOR+.4),P(far,-w,DOOR+.4),to=(0,2,0),fine=1.6); s.quad('boards',P(o,-w,DOOR),P(o,w,DOOR),P(far,w,DOOR),P(far,-w,DOOR),to=(0,-99,0),fine=1.3)
        for sg in(-1,1):
            s.quad('africanum',P(o,sg*w,0),P(far,sg*w,0),P(far,sg*w,DOOR),P(o,sg*w,DOOR),to=P(R+2,0,2),fine=1.1)
            c=P(R-.06,sg*(w+.02),DOOR/2-.1); s.turnbox('limestone',c,(.44,DOOR+.2,.5),turn=a)
        c=P(R-.10,0,DOOR+.24); s.turnbox('limestone',c,(2*w+1.3,.52,.62),turn=a)
    # the avenue above: its concrete came through the dome one day
    for x,z,l,r in((-9.5,-7.5,6.4,.62),(-6.4,-10.6,4.9,.62),(11,3.5,5.2,.55)): y=H+(TOP-H)*math.sqrt(max(0,1-(x*x+z*z)/R/R)); s.tube('concrete',[(x,y+1,z),(x,y-l,z)],r,12); s.tube('iron',[(x-.2,y-l,z),(x-.26,y-l-.7,z+.05)],.025,5); s.tube('iron',[(x+.22,y-l,z+.1),(x+.3,y-l-.5,z+.2)],.025,5)
    # --- the terraces. South: where one comes in, 3.4 up, its stairs broken
    def terrace(x0,x1,z0,z1,y,open_,t=.5,pil=()):
        s.box('paved',x0,x1,y-t,y,z0,z1,'Y',fine=.8); s.box('limestone',x0,x1,y-t,y,z0,z1,'y',fine=1.2)
        for sd in open_: s.box('limestone',x0,x1,y-t,y,z0,z1,sd,fine=.8)
        s.wall(x0,x1,y-t,y,z0,z1)
        for x,z in pil: pillar(s,x,z,y-t)
    terrace(-6,6,17.2,23,3.4,'zxX',pil=((-5.2,17.9),(5.2,17.9),(0,17.9)))
    for i in range(4): s.box('limestone',6+i*.62,6.62+i*.62,3.4-.3*(i+1)-.35,3.4-.3*(i+1),18.4,21.0,'YXzZ',fine=.8); s.wall(6+i*.62,6.62+i*.62,3.4-.3*(i+1)-.35,3.4-.3*(i+1),18.4,21.0)
    s.turnbox('limestone',(10.0,.55,18.8),(1.8,1.1,2.4),turn=14); s.wall(9.1,10.9,0,1.1,17.7,19.9); s.turnbox('limestone',(9.4,.22,16.6),(1.2,.44,.9),turn=-30,lean=6)
    # a door in the south wall
    s.quad('black',(-1.3,3.4,22.93),(1.3,3.4,22.93),(1.3,6.4,22.93),(-1.3,6.4,22.93),to=(0,4,0)); 
    for q in(-1,1): s.box('limestone',min(q*1.3,q*1.75),max(q*1.3,q*1.75),3.4,6.4,22.3,23,'xXz')
    s.box('limestone',-1.75,1.75,6.4,6.95,22.3,23,'xXyYz')
    # east: 3.0 up; west: 4.2 up
    terrace(13.8,22,-8,6.2,3.0,'zxZ',pil=((14.6,-7.2),(14.6,5.4),(14.6,-.9)))
    terrace(-22,-13.6,-6.5,8,4.2,'zXZ',pil=((-14.4,-5.7),(-14.4,7.2),(-14.4,.8)))
    # the ways up: east over two blocks, west over a fallen column and a high block
    for x0,x1,y,z0,z1 in((11.6,13.7,1.25,3.2,5.8),(-12.9,-10.9,1.3,-5.9,-3.7),(-13.5,-11.6,2.75,-3.4,-1.2)): s.box('limestone',x0,x1,0,y,z0,z1,solid=True,fine=.7)
    k=len(s.parts); shaft(s,'stucco',(0,0),.46,.40,0,4.4); s.disc('limestone',(0,0),.42,4.4,uv=1,sides=16,rings=1); s.disc('limestone',(0,0),.46,.002,uv=1,sides=16,rings=1); lay(s,k,(-8.9,.40,12.4),-60); s.wall(-13.4,-8.8,0,.7,12.4,14.8)
    for x,y,z,a,l,w,h,d in((5.2,.2,-17.2,25,8,1.6,.5,1.1),(-6.8,.2,-16.4,-20,-5,1.3,.5,1.7),(15.8,.25,10.8,50,6,1.7,.6,1.1),(-16.9,.2,-13.4,65,5,1.4,.5,.9)): s.turnbox('limestone',(x,y,z),(w,h,d),turn=a,lean=l)
    # the consoles of the two sluices
    for x,y,z,look in((20.4,3.0,-1,-1),(-20.2,4.2,.8,1)): s.box('limestone',x-.45,x+.45,y,y+.75,z-.7,z+.7,solid=True); s.tube('iron',[(x,y+.75,z),(x,y+1.25,z)],.08); s.tube('pipe',[(x+.9*-look*-1,y+.02,z+1.1),(x+.9*-look*-1,y+3,z+1.1)],.16)
    # --- the side room behind its door in the west, on the ground
    s.quad('black',(-22.2,0,-13.0),(-22.2,0,-10.6),(-19.0,0,-10.6),(-19.0,0,-13.0),to=(0,99,0))
    X0,X1,Z0,Z1=-31,-23.4,-16.2,-8.4
    s.quad('paved',(X0,.01,Z0),(X1,.01,Z0),(X1,.01,Z1),(X0,.01,Z1),to=(0,99,0),fine=.7); s.quad('limestone',(X0,4.2,Z0),(X1,4.2,Z0),(X1,4.2,Z1),(X0,4.2,Z1),to=(0,-99,0),fine=.8)
    for a,b,c,d,to in(((X0,Z0),(X1,Z0),0,0,1),((X0,Z1),(X1,Z1),0,0,1),((X0,Z0),(X0,Z1),0,0,1)): s.quad('limestone',(a[0],0,a[1]),(b[0],0,b[1]),(b[0],4.2,b[1]),(a[0],4.2,a[1]),to=((X0+X1)/2,2,(Z0+Z1)/2),fine=.7)
    for z0,z1,y0,y1 in((Z0,-13,0,4.2),(-10.6,Z1,0,4.2),(-13,-10.6,2.8,4.2)): s.quad('limestone',(X1,y0,z0),(X1,y0,z1),(X1,y1,z1),(X1,y1,z0),to=(X0,2,-12),fine=.7)
    for z in(-13,-10.6): s.quad('limestone',(X1,0,z),(-18.6,0,z),(-18.6,2.8,z),(X1,2.8,z),to=(-21,1,-11.8)); 
    s.quad('limestone',(X1,2.8,-13),(-18.6,2.8,-13),(-18.6,2.8,-10.6),(X1,2.8,-10.6),to=(0,-99,0)); s.quad('paved',(X1,.012,-13),(-18.6,.012,-13),(-18.6,.012,-10.6),(X1,.012,-10.6),to=(0,99,0))
    for z0,z1 in((-13.7,-13),(-10.6,-9.9)): s.box('limestone',-19.1,-18.5,0,3.4,z0,z1,'XzZ')
    s.box('limestone',-19.1,-18.5,2.8,3.4,-13.7,-9.9,'XyY')
    # the basin: its rim is as high as a man's chest. Before it two hollows in the floor
    s.lathe('limestone',[(1.0,0),(1.0,.15),(.72,.3),(.66,.8),(1.15,1.12),(1.25,1.34),(1.18,1.38),(1.08,1.34),(1.0,1.12)],(-28.6,0,-12.3),26); s.disc('black',(-28.6,-12.3),1.04,1.14,uv=1.5,sides=24); s.wall(-29.6,-27.6,0,1.35,-13.3,-11.3)
    # what the shipwrights left: boards, jars for oil and water, a coil of rope, trestles
    r=np.random.RandomState(5)
    for a,on,off in((30,20.6,.2),(131,20.4,0),(150,20.2,-.4),(209,20.4,.3),(330,20.6,0)):
        P=frame(a); x,_,z=P(on,off,0)
        for i in range(5): c=P(on+r.uniform(-.1,.1),off+(i%3-1)*.27,.06+.1*(i//3)); s.turnbox('planks',c,(.24,.075,3.0+r.uniform(-.5,.4)),turn=a+90+r.uniform(-4,4))
    for a,on,off,k in((27,21.0,-.9,3),(109,20.6,1.6,2),(172,21.0,.6,3),(212,21.0,1.1,2),(231,21.1,.2,3),(327,21.0,1.2,2)):
        P=frame(a)
        for i in range(k): # the long jars of Carthage, two ears under the shoulder
            x,_,z=P(on-.05*i,off+.42*i,0); h=r.uniform(.92,1.12); s.lathe('clay',[(.02,0),(.10,.05),(.17,.25),(.20,.55),(.185,.80),(.13,.90),(.085,.94),(.10,1.0),(.115,1.02),(.07,1.0)],(x,0,z),12); [s.tube('clay',[(x+sg*.17,.80,z),(x+sg*.27,.76,z),(x+sg*.25,.62,z),(x+sg*.19,.60,z)],.022,5) for sg in(-1,1)]
        x,_,z=P(on-.1,off+.2*k,0); s.wall(x-.45,x+.45,0,1.1,z-.45,z+.45)
    for a in(30,150): P=frame(a); c=P(19.9,.5,0); [s.tube('rope',[(c[0]+(.34-.05*j)*math.cos(b),.05+.075*j,c[2]+(.34-.05*j)*math.sin(b)) for b in np.linspace(0,2*math.pi,15)],.045,5,caps=False) for j in range(3)]
    # --- walls: only for who walks; the view has a circle of its own
    step=1.0
    for i in range(46):
        z0=-23+i*step; z1=z0+step; zz=max(abs(z0),abs(z1)); x=math.sqrt(max(0,(R-1.45)**2-zz*zz)); 
        for sg in(-1,1):
            if sg<0 and z1>-13.01 and z0<-10.59:
                for a,b in((z0,min(z1,-13)),(max(z0,-10.6),z1)):
                    if b>a: s.solid.append([round(q,3) for q in(sg*(x+1.5),4.5,(a+b)/2,3,9,b-a)]); s.see.append(1)
                continue
            s.solid.append([round(q,3) for q in(sg*(x+1.5),4.5,(z0+z1)/2,3,9,z1-z0)])
    s.wall(-8,8,0,9,22.6,24); s.wall(-8,8,0,9,-24,-21.55)
    for a in SHEDS: # the noses of the ships
        P=frame(a)
        for on in(20.0,20.9): x,_,z=P(on,0,0); s.wall(x-.55,x+.55,0,3.4,z-.55,z+.55)
    s.wall(X0-.4,X0,0,4.4,Z0,Z1); s.wall(X0,X1+1.2,0,4.4,Z0-.4,Z0); s.wall(X0,X1+1.2,0,4.4,Z1,Z1+.4); s.wall(X1,X1+.8,0,4.4,Z0,-13); s.wall(X1,X1+.8,0,4.4,-10.6,Z1); s.wall(X0,-18.6,4.2,5,Z0,Z1); s.wall(X1,-18.6,2.8,5,-13,-10.6)
    for z0,z1 in((-14,-13),(-10.6,-9.6)): s.wall(-23,-18.5,0,4,z0,z1)
    s.wall(-34,26,-1,0,-26,26)
    for x in(7.4,11.6): s.wall(x-.6,x+.6,0,3.9,-15.3,-13.7)
    s.wall(8.7,10.3,0,8,-18.9,-10.1)
    # the platform, in strips
    for r,y in((7.2,.22),(6.6,.44)):
        k=round(2*r/.55)
        for i in range(k): z0=-r+2*r*i/k; z1=z0+2*r/k; zz=min(abs(z0),abs(z1)) if z0*z1>0 else 0; x=math.sqrt(max(.01,r*r-((z0+z1)/2)**2)); s.wall(-x,x,-.5,y,z0,z1)
    # the ring in the middle has no walls of its own: chamber.ts keeps everybody out of it who does not jump over it
    s.write()
    ship('ship',1.0,3); ship('halfship',.46,8)
    # ---------------- the wheel that has come off its beam: it turns when water runs again
    s=Room('bigwheel',.2,1.6,.7); r=4.3
    for x in(-.75,.75):
        for q in(r,r-.55): s.tube('wood',[(x,q*math.cos(a),q*math.sin(a)) for a in np.linspace(0,2*math.pi,33)],.11,6,caps=False)
        for i in range(8): a=2*math.pi*i/8; s.tube('wood',[(x,.3*math.cos(a),.3*math.sin(a)),(x,(r-.05)*math.cos(a),(r-.05)*math.sin(a))],.1,6)
    for i in range(24):
        if i in(3,4,11,17): continue
        a=2*math.pi*i/24; k=len(s.parts); s.box('wood',-.8,.8,r-.62,r+.18,-.04,.04); [None for _ in ()]
        ca,sa=math.cos(a),math.sin(a); M=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
        for j in range(k,len(s.parts)): m,p,N,T,C,I,own=s.parts[j]; s.parts[j]=(m,p@M.T,N@M.T,T,C,I,own)
    s.wheel('iron',(0,0,0),.34,1.9,'x',14); s.tube('wood',[(-2.4,0,0),(2.4,0,0)],.2,10); s.write()
    s=Room('wheelbed',.2,1.6,.8)
    for x in(-2.1,2.1): s.box('limestone',x-.55,x+.55,0,3.3,-.8,.8); s.box('limestone',x-.4,x+.4,3.3,3.9,-.55,.55)
    s.box('black',-1.5,1.5,-.02,.02,-4.6,4.6,'Y'); s.write()
    # ---------------- the shard: a piece of a fired cup, curved, its edge worn
    s=Room('shard',.02,.2,.3); f=lambda q:(lambda u,v:[(.13+q)*np.sin((u-.5)*1.5*(1-.35*np.abs(v-.4))),(v-.5)*.19+.012*np.sin(u*9),(.13+q)*np.cos((u-.5)*1.5*(1-.35*np.abs(v-.4)))-.12])
    s.surf('clay',f(.012),16,10,to=(0,0,9),uv=(1,1)); s.surf('brick',f(0),16,10,to=(0,0,-.12),uv=(1,1)); s.write()
    # ---------------- their mother's notebook, open, as wide as two hands
    s=Room('notebook',.03,.2,.3); s.box('dark',-.158,.158,0,.004,-.112,.112,fine=.1)
    s.surf('page',lambda u,v:[-.15+.3*u,.006+.012*np.abs(np.sin(np.clip(np.abs(u-.5)*2,0,1)*np.pi))**.7*(1-.55*np.abs(u-.5)*2),.105-.21*v],24,3,to=(0,9,0),uv=(1,1)); s.write()
    # ---------------- what holds the Herald: a knot of red light at the head of a channel
    s=Room('knot',.05,.4,.3)
    for i in range(3): s.tube('lamp',[(.42*math.cos(a)*(1 if i else .8),.42*math.sin(a),.16*math.sin(2*a+i*2.1)) if i==0 else ((.16*math.sin(2*a+i),.42*math.cos(a),.42*math.sin(a)) if i==1 else (.42*math.cos(a),.16*math.sin(2*a),.42*math.sin(a))) for a in np.linspace(0,2*math.pi,29)],.035,6,caps=False)
    s.write()
    # ---------------- the first basin, by the way in: it is low, and somebody speaks in it
    s=Room('basin',.08,.8,.6); s.lathe('limestone',[(.75,0),(.75,.12),(.5,.22),(.42,.55),(.78,.74),(.86,.88),(.8,.92),(.72,.88),(.66,.74)],(0,0,0),26); s.disc('black',(0,0),.7,.76,uv=1,sides=24); s.wall(-.7,.7,0,.9,-.7,.7); s.write()
    # ---------------- a wave that runs over the floor: a low wall of light, one metre in radius and one high
    s=Room('ripple',.5,1,0)
    for k in range(6): s.surf('light',lambda u,v,k=k:[np.sin((k+u)*np.pi/3)*(1+.06*v),v,np.cos((k+u)*np.pi/3)*(1+.06*v)],12,2,away=(0,.5,0),uv=(2,1))
    s.write()
    # ---------------- a house key on a blue ribbon
    s=Room('housekey',.02,.1,.3); s.tube('iron',[(.028*math.cos(a),.0,-.03+.028*math.sin(a)) for a in np.linspace(0,2*math.pi,17)],.006,8,caps=False); s.tube('iron',[(0,0,0),(0,0,.085)],.0055,8); s.box('iron',.002,.02,-.004,.004,.062,.069); s.box('iron',.002,.026,-.004,.004,.074,.083)
    s.surf('cable',lambda u,v:[-.03-.12*u+.01*np.sin(u*9),.004+.012*np.sin(u*7)**2,-.05+(v-.5)*.018-.05*u*u+.01*np.sin(u*6)],14,1,to=(0,1,0)); s.surf('cable',lambda u,v:[-.02-.10*u,.004+.01*np.sin(u*6+1)**2,-.055+(v-.5)*.018-.12*u*u],14,1,to=(0,1,0)); s.write()
    # ---------------- a heap of salt: what is left of it
    s=Room('heap',.2,.8,.4); r2=lambda a: 1+.18*np.sin(3*a)+.1*np.sin(7*a+1)
    for k in range(6): s.surf('salt',lambda u,v,k=k:[(1-v)*.95*r2((k+u)*np.pi/3)*np.sin((k+u)*np.pi/3),.34*np.sin(v*np.pi/2)**1.4+.02*np.sin(9*u+5*v),(1-v)*.95*r2((k+u)*np.pi/3)*np.cos((k+u)*np.pi/3)],6,6,to=(0,9,0),uv=(1,1))
    s.write()
