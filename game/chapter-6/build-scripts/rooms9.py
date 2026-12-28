"""python3 -I rooms9.py [names]: the places of chapter 6: the temple above the spring of Zaghouan, its mountain, the gallery of the old water, the chamber of the spring, and the small things"""
import sys;mine=sys.argv[1:];sys.argv=['rooms3.py','none'];sys.path.insert(0,'/root/r32scripts/echo7')
exec(compile(open('/root/r32scripts/echo10/rooms3.py').read(),'rooms3','exec'))
shape.METRES.update(photo=1,rust=2,crag=34,mud=3,brick=2,plank=1,blue=1,rubble=2.6)
want=lambda n:not mine or n in mine
rnd=random.Random(33);HONEY=(.98,.93,.84);PALE=(1.08,1.02,.9);OLD=(.8,.84,.88)
def outline(a,c=1.55,R=1.75):
    """how far the rim of the basin is from its middle: two circles that touch each other, like an eight"""
    d=np.abs(np.cos(a))*c;return d+np.sqrt(np.maximum(R*R-(c*c-d*d),0))
def hose(r,P,w=.07,tint=(.25,.42,.8),mat='blue'):
    """a hose along points"""
    P=np.array(P,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(4,int(L[-1]/.35))
    q=lambda t:np.stack([np.interp(t*L[-1],L,P[:,k]) for k in range(3)],-1)
    t=np.linspace(0,1,n+1);C=q(t)
    for _ in range(2): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
    D=np.gradient(C,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9;S=np.cross(D,np.array([0,1.,0]));S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-9;U=np.cross(S,D)
    def f(u,v):
        i=np.clip((u*n).round().astype(int),0,n);a=2*pi*v;return [C[i][...,k]+w*np.cos(a)*S[i][...,k]+w*np.sin(a)*U[i][...,k] for k in range(3)]
    M=C.mean(0);r.surf(mat,f,n,8,to=(M[0],999,M[2]),tint=tint,uv=(L[-1]/1.0,.4))
    # its own normals, away from its middle line
    m,p,_,T,c,I,own=r.parts[-1];i=np.repeat(np.arange(n+1)[None],9,0).ravel();N=p-C[i];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;t=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);bad=np.sum(t*N[I[:,0]],1)<0;I[bad]=I[bad][:,::-1];r.parts[-1]=(m,p,N,T,c,I,own)
H=1.8;R=12.5;CZ=-6.0
def curve(s): return R*np.sin(s/R),CZ-R*np.cos(s/R)   # s=0: the middle of the back wall; along the wall
def inwards(s): return -np.sin(s/R),np.cos(s/R)
if want('watertemple'):
    r=Room('watertemple')
    # the lower court with the basin: the floor runs from its rim to the edges
    A=lambda u:2*pi*u
    def rect(a,x=12.,za=-3.6,zb=8.4):
        c,s=np.cos(a),np.sin(a);return np.minimum(x/np.maximum(np.abs(c),1e-6),np.where(s>0,zb,-za)/np.maximum(np.abs(s),1e-6))
    BZ=6.2
    def ring(k0,k1,y0,y1,mat='limestone',nu=72,nv=1,tint=PALE,to=None,uv=None):
        r.surf(mat,lambda u,v:[(outline(A(u))+k0+(k1-k0)*v)*np.cos(A(u)),y0+(y1-y0)*v,BZ+(outline(A(u))+k0+(k1-k0)*v)*np.sin(A(u))],nu,nv,to=to or (0,99,BZ),tint=tint,**({'uv':uv} if uv else {}))
    r.surf('slabs',lambda u,v:[(outline(A(u))+.32+(rect(A(u))-outline(A(u))-.32)*v)*np.cos(A(u)),0*u,BZ+(outline(A(u))+.32+(rect(A(u))-outline(A(u))-.32)*v)*np.sin(A(u))],96,9,to=(0,99,BZ),tint=(1,.94,.82))
    ring(.32,.32,0,.34,to=None,uv=(12,.2));r.parts.pop()
    r.surf('limestone',lambda u,v:[(outline(A(u))+.32)*np.cos(A(u)),.34*v,BZ+(outline(A(u))+.32)*np.sin(A(u))],72,1,away=(0,.17,BZ),tint=PALE,uv=(12,.2))
    ring(0,.32,.34,.34,uv=(12,.18))
    for k0,k1,y0,y1 in((0,0,.34,-.06),(-.3,-.3,-.06,-.42),(-.6,-.6,-.42,-1.5)): r.surf('limestone',lambda u,v:[np.maximum(outline(A(u))+k0,.12)*np.cos(A(u)),y1+(y0-y1)*v,BZ+np.maximum(outline(A(u))+k0,.12)*np.sin(A(u))],72,2,to=(0,y0,BZ),tint=(.86,.84,.7),uv=(12,.3))
    for a,b,y in((-.3,0,-.06),(-.6,-.3,-.42)): r.surf('limestone',lambda u,v:[np.maximum(outline(A(u))+a+(b-a)*v,.12)*np.cos(A(u)),y+0*u,BZ+np.maximum(outline(A(u))+a+(b-a)*v,.12)*np.sin(A(u))],72,1,to=(0,99,BZ),tint=(.9,.88,.74),uv=(12,.2))
    r.quad('rock',(-4,-1.5,BZ-2),(4,-1.5,BZ-2),(4,-1.5,BZ+2),(-4,-1.5,BZ+2),to=(0,99,BZ),tint=(.4,.46,.4))
    for x in(-1.55,1.55): r.wall(x-1.55,x+1.55,0,1.2,BZ-1.95,BZ+1.95);r.wall(x-1.95,x+1.95,0,1.2,BZ-1.5,BZ+1.5)
    # the wall of the terrace, and two flights of steps beside the basin
    Z=2.6
    for a,b in((-12.6,-6.8),(-4.4,4.4),(6.8,12.6)):
        r.quad('rubble',(a,0,Z),(b,0,Z),(b,H-.22,Z),(a,H-.22,Z),to=(0,1,99),tint=HONEY,rough=.03,fine=.5);r.box('limestone',a-.02,b+.02,H-.22,H+.02,Z-.5,Z+.1,sides='xXYZy',tint=PALE,fine=.7);r.wall(a,b,-1,H,Z-1,Z);r.wall(a,b,H,H+1.2,Z-.1,Z+.15)
        r.box('limestone',a,b,H,H+.5,Z-.28,Z+.02,tint=PALE,fine=.7)
    for s in(-1,1):
        x0,x1=sorted((s*4.4,s*6.8));n=10
        for i in range(n): y=H*(i+1)/n;z=6.2-.36*i;r.box('limestone',x0,x1,y-.18,y,z-.36,z,sides='YZ',tint=(lambda k_:tuple(q*k_ for q in PALE))(rnd.uniform(.9,1.04)),fine=.6);r.wall(x0,x1,-1,y,z-.36 if i<n-1 else Z-1,z)
        for e in(x0,x1):
            r.surf('rubble',lambda u,v:[e+0*u,(H+.5)*v*np.minimum(1,.28+u),6.3-3.7*u],8,3,to=(0 if abs(e)<5 else s*99,1,4),tint=HONEY);r.surf('rubble',lambda u,v:[e+(.3 if abs(e)>5 else -.3)*s+0*u,(H+.5)*v*np.minimum(1,.28+u),6.3-3.7*u],8,3,to=(s*99 if abs(e)>5 else 0,1,4),tint=HONEY)
            a,b=sorted((e,e+(.3 if abs(e)>5 else -.3)*s));r.surf('limestone',lambda u,v:[a+(b-a)*v,(H+.5)*np.minimum(1,.28+u),6.3-3.7*u],8,1,to=(e,99,4),tint=PALE);r.quad('limestone',(a,0,6.3),(b,0,6.3),(b,(H+.5)*.28,6.3),(a,(H+.5)*.28,6.3),to=(e,0,99),tint=PALE);r.wall(a-.05,b+.05,0,3.4,2.4,6.35)
    for s in(-1,1): r.quad('slabs',(s*4.4,H-.004,Z+.03),(s*6.8,H-.004,Z+.03),(s*6.8,H-.004,Z-.45),(s*4.4,H-.004,Z-.45),to=(0,99,0),tint=(1,.94,.82))
    # the terrace: straight sides, and then half a circle
    r.quad('slabs',(-R,H,Z-.4),(R,H,Z-.4),(R,H,CZ),(-R,H,CZ),to=(0,99,0),fine=1.2,tint=(1,.94,.82));r.surf('slabs',lambda u,v:[(R+.2)*v*np.cos(pi*u),H+0*u,CZ-(R+.2)*v*np.sin(pi*u)],40,10,to=(0,99,CZ),tint=(1,.94,.82));r.wall(-14,14,H-.5,H,-26,Z-.9)
    r.wall(-13,13,-.5,0,-1,15)
    # the back wall with twelve niches, and in its middle the open room
    top=5.6;W=pi*R/2;gap=1.75;bay=(W-gap)/6
    P=lambda s,y,d=0:[curve(s)[0]+inwards(s)[0]*d,H+y,curve(s)[1]+inwards(s)[1]*d]
    mid=lambda s:(P(s,1.5,9))
    for sd in(-1,1):
        for i in range(6):
            m=sd*(gap+bay*(i+.5));h=.72;sp=2.35;b0=.55;a0,a1=m-bay/2,m+bay/2;k_=rnd.uniform(.92,1.05);t=tuple(q*k_ for q in HONEY);T=top-(.0,.25,.9,.1,.7,.35)[i]-(.4 if sd>0 else 0)
            tp=lambda s:T+.14*np.sin(s*3.1)+.09*np.sin(s*7.7+sd)
            to=mid(m)
            r.surf('rubble',lambda u,v:P(m+h*np.cos(pi*(1-u)),(sp+h*np.sin(pi*u))*(1-v)+tp(m+h*np.cos(pi*(1-u)))*v),16,6,to=to,tint=t,rough=.03)
            for a,b in((a0,m-h),(m+h,a1)): r.surf('rubble',lambda u,v:P(a+(b-a)*u,tp(a+(b-a)*u)*v),3,9,to=to,tint=t,rough=.03)
            r.surf('rubble',lambda u,v:P(m-h+2*h*u,b0*v),4,2,to=to,tint=t)
            # the niche: half a round room with half a dome
            back=P(m,1.5,-.3)
            r.surf('lime',lambda u,v:P(m+h*np.cos(pi*(1-u)),b0+(sp-b0)*v,-.68*np.sin(pi*u)),14,4,to=P(m,1.5,2),tint=(.86,.78,.62));r.surf('lime',lambda u,v:P(m+h*np.cos(pi*(1-u))*np.cos(v*pi/2),sp+h*np.sin(v*pi/2),-.68*np.sin(pi*u)*np.cos(v*pi/2)),14,6,to=P(m,1,2),tint=(.84,.76,.6));r.surf('limestone',lambda u,v:P(m+h*np.cos(pi*(1-u))*v,b0,-.68*np.sin(pi*u)*v),14,1,to=P(m,9),tint=PALE)
            r.surf('limestone',lambda u,v:P(m+(h+.2*v)*np.cos(pi*(1-u)),sp+(h+.2*v)*np.sin(pi*u),.05),16,1,to=to,tint=PALE,uv=(4,.3))
            for e in(-1,1): r.surf('limestone',lambda u,v:P(m+e*(h+.2*u),b0+(sp-b0)*v,.05),1,3,to=to,tint=PALE,uv=(.2,1.4))
            # what is left of the gallery with its columns
            for q,(c,full) in enumerate(((a1 if sd>0 else a0,(i in(0,1,4) if sd<0 else i in(0,3))),)):
                x,_,z=P(c,0,2.6);r.box('limestone',x-.34,x+.34,H,H+.22,z-.34,z+.34,tint=PALE,fine=.5);hh=3.1 if full else (.5,1.3,.8,.4,1.7,.6)[i];r.lathe('limestone',[(.3,H+.22),(.31,H+.3),(.25,H+.36),(.22,H+.3+hh)]+([(.24,H+.34+hh),(.36,H+.62+hh),(.38,H+.75+hh),(0,H+.75+hh)] if full else [(.12,H+.34+hh),(0,H+.31+hh)]),(x,0,z),16,tint=PALE);r.wall(x-.35,x+.35,H,H+3,z-.35,z+.35)
        # the straight sides: low walls
        r.box('rubble',min(sd*R,sd*(R+.6)),max(sd*R,sd*(R+.6)),0,H+2.2-(.5 if sd<0 else 0),CZ,Z,tint=HONEY,fine=.7);r.wall(*sorted((sd*R,sd*(R+.6))),0,H+3,CZ,Z);r.box('limestone',min(sd*(R-.05),sd*(R+.65)),max(sd*(R-.05),sd*(R+.65)),H+2.2-(.5 if sd<0 else 0),H+2.36-(.5 if sd<0 else 0),CZ,Z,tint=PALE,fine=.7)
        r.quad('rubble',(sd*12,0,2.6),(sd*12,0,14.6),(sd*12,1.1,14.6),(sd*12,1.3,2.6),to=(0,1,8),tint=HONEY,rough=.03);r.box('limestone',min(sd*11.95,sd*12.5),max(sd*11.95,sd*12.5),1.1,1.3,2.6,14.6,tint=PALE,fine=.8);r.wall(*sorted((sd*11.9,sd*12.6)),0,3,2.6,15)
    # behind the wall it goes on as a slope, so that nothing is seen from behind
    for i in range(26):
        s=-W+2*W*(i+.5)/26
        if abs(s)<gap+.2: continue
        x,_,z=P(s,0,-.3);w_=.55 if abs(s)<3 else 1;x+=.45*np.sign(s)*(abs(s)<3);r.wall(x-w_,x+w_,H,H+4,z-.85,z+.45 if abs(s)<8 else z+.85)
    # the room of the spring god: an open front with an arch, a rounded end, and an altar before it
    zf=CZ-R+.12;zb=zf-5.2;w=1.55;hs=3.3
    r.surf('limestone',lambda u,v:[(w+.02)*np.cos(pi*(1-u))*(1-v)+(2.5*np.clip((2*u-1)*1.6,-1,1))*v,H+(hs+w*np.sin(pi*u))*(1-v)+6.6*v,zf+0*u],20,5,to=(0,3,99),tint=PALE)
    for s in(-1,1): r.quad('limestone',(s*w,H,zf),(s*2.5,H,zf),(s*2.5,H+6.6,zf),(s*w,H+hs,zf),to=(0,3,99),tint=PALE);r.quad('rubble',(s*w,H,zf),(s*w,H,zb),(s*w,H+hs,zb),(s*w,H+hs,zf),to=(0,3,zf-2),tint=HONEY,rough=.02);r.quad('rubble',(s*2.5,H,zf),(s*2.5,H,zb-1),(s*2.5,H+6.6,zb-1),(s*2.5,H+6.6,zf),to=(s*99,3,-20),tint=HONEY);r.wall(*sorted((s*w,s*(w+.9))),H,H+4,zb-1,zf+.1)
    r.box('limestone',-2.62,2.62,H+6.6,H+6.95,zb-1,zf+.12,tint=PALE,fine=.8)
    r.surf('rubble',lambda u,v:[w*np.cos(pi*(1-u)),H+hs+w*np.sin(pi*u),zf+(zb-zf)*v],16,6,to=(0,H+2,zf-2),tint=HONEY)
    r.surf('lime',lambda u,v:[w*np.cos(pi*(1-u)),H+hs*v,zb-1.2*np.sin(pi*u)],16,5,to=(0,H+1,zf),tint=(.8,.72,.56),cut=lambda c:(np.abs(c[:,0]-.0)<.62)&(c[:,1]<H+2.0));r.surf('lime',lambda u,v:[w*np.cos(pi*(1-u))*np.cos(v*pi/2),H+hs+w*np.sin(v*pi/2),zb-1.2*np.sin(pi*u)*np.cos(v*pi/2)],16,6,to=(0,H+1,zf),tint=(.78,.7,.54))
    r.quad('slabs',(-w,H+.01,zf),(w,H+.01,zf),(w,H+.01,zb-1.2),(-w,H+.01,zb-1.2),to=(0,99,zf),tint=(.8,.76,.66));r.box('dark',-.9,.9,H-.5,H+2.3,zb-1.9,zb-1.25,sides='Z',tint=(.12,.12,.12))
    r.box('limestone',-.62,.62,H,H+.16,zb+1.0,zb+1.7,tint=PALE);r.box('limestone',-.5,.5,H+.16,H+.86,zb+1.08,zb+1.62,tint=PALE);r.box('limestone',-.6,.6,H+.86,H+1.0,zb+1.0,zb+1.7,tint=PALE);r.wall(-.62,.62,H,H+1.2,zb+1.0,zb+1.7)
    r.wall(-2,2,H,H+3,zb-1.6,zb-1.0);r.wall(-12,12,0,3,14.4,15)
    # hoses: out of the basin, up both stairs, and into the open room
    hose(r,[(6.6,.55,10.2),(5.6,.08,9.6),(3.6,.08,8.9),(2.6,.42,7.9),(1.9,.3,7.2),(1.6,-1.2,6.6)]);hose(r,[(7.4,.5,9.6),(7.9,.08,8.2),(7.35,.08,6.8),(6.55,.62,5.4),(6.5,1.42,4.1),(6.45,1.98,3.0),(6.4,H+.1,2.2),(5.2,H+.08,-3),(3,H+.08,-11),(1.2,H+.08,-17.4),(1.2,H+.08,-22),(.4,H+.08,-24)]);hose(r,[(7.7,.5,9.9),(8.7,.08,8.4),(7.6,.08,7.0),(6.3,.55,5.6),(6.22,1.4,4.2),(6.16,1.98,3.0),(6.1,H+.1,2.1),(4.6,H+.08,-3.4),(2.5,H+.08,-11.4),(.95,H+.08,-17.2),(1.0,H+.08,-22),(.2,H+.08,-24)],tint=(.8,.3,.2))
    r.write()
if want('crag'):
    # the mountain of Zaghouan: a steep grey ridge straight behind the temple
    from PIL import Image
    r=Room('crag')
    def noise2(nu,nv,oct,seed,k0=3):
        g=np.random.default_rng(seed);Z=np.zeros((nv,nu))
        for o in range(oct): q=(g.random((k0*2**o+1,int(k0*2.4)*2**o+1))*255).astype('uint8');Z+=np.asarray(Image.fromarray(q).resize((nu,nv),Image.BICUBIC),float)/255/1.75**o
        return (Z-Z.min())/(Z.max()-Z.min())
    def ridge(cx,cz,Wd,D,h,seed,tint,nu=110,nv=34):
        N=noise2(nu+1,nv+1,6,seed);M=1-np.abs(2*noise2(nu+1,nv+1,5,seed+9)-1)
        def f(u,v):
            x=2*u-1;env=np.clip(1-np.abs(x)**2.6,0,1)*(.55+.3*np.exp(-((x-.12)/.22)**2)+.25*np.exp(-((x+.42)/.16)**2)+.2*np.exp(-((x-.6)/.15)**2));p=np.sin(np.clip(v,0,1)*pi)**.9;return [cx+Wd*(u-.5),-4+h*env*p*(.55+.45*M+.18*N),cz+D*(v-.5)-60*N]
        r.surf('crag',f,nu,nv,to=(cx,1e4,cz+400),tint=tint,uv=(Wd/110,D/110))
    ridge(0,-330,1000,420,360,3,(.98,.97,1.0));ridge(-560,-120,520,300,120,5,(.86,.9,.8),50,18);ridge(620,-100,520,300,110,8,(.86,.9,.8),50,18)
    # the slope just behind the wall, with the ground round it
    r.surf('crag',lambda u,v:[-130+260*u,-.4+26*np.clip((v-.1),0,1)**1.3+1.2*np.sin(u*31)*np.sin(v*17),np.where(np.abs(-130+260*u)<14,-26.5,-4-22*np.clip((np.abs(-130+260*u)-14)/-30+1,0,1))-130*v],60,16,to=(0,1e4,0),tint=(.9,.92,.8),uv=(6,4))
    r.shade=lambda *a,**k:None;r.write()
if want('gallery'):
    # the old channel under the hill: a vault, a groove with water, three round shafts with daylight, and an iron gate
    r=Room('gallery');X=1.35;HS=1.75;G=.42;Z0,Z1=7,-60;SH=(-12,-29,-46);SR=2.6
    def part(a,b):
        n=max(2,round((a-b)/1.2))
        for s in(-1,1):
            r.surf('brick',lambda u,v:[s*(X+.02*np.sin(9*u*(a-b)/6)),HS*v,a+(b-a)*u],n,4,to=(0,1,(a+b)/2),tint=(.74,.66,.54),rough=.02);r.quad('slabs',(s*G,0,a),(s*X,0,a),(s*X,0,b),(s*G,0,b),to=(0,99,(a+b)/2),tint=(.7,.68,.6),fine=.8);r.wall(*sorted((s*X,s*(X+.6))),0,3,b,a)
            r.quad('lime',(s*(X-.035),0,a),(s*(X-.035),0,b),(s*(X-.035),.5,b),(s*(X-.035),.5,a),to=(0,.2,(a+b)/2),tint=(.62,.66,.52),fine=1)
        r.surf('brick',lambda u,v:[X*np.cos(pi*v),HS+X*.92*np.sin(pi*v),a+(b-a)*u],n,14,to=(0,1,(a+b)/2),tint=(.7,.62,.5),rough=.02)
    cut=[Z0]+[q for z in SH for q in(z+SR,z-SR)]+[Z1]
    for a,b in zip(cut[::2],cut[1::2]): part(a,b)
    for s in(-1,1): r.quad('lime',(s*G,0,Z0),(s*G,0,Z1),(s*G,-.75,Z1),(s*G,-.75,Z0),to=(0,-.3,-20),tint=(.5,.56,.46),fine=1.5)
    r.quad('rock',(-G,-.75,Z0),(G,-.75,Z0),(G,-.75,Z1),(-G,-.75,Z1),to=(0,9,-20),tint=(.4,.42,.36),fine=1.5)
    for i,z in enumerate(SH):
        a0=math.asin(X/SR);top=9.
        for e in(-1,1):
            zi=lambda x:z+e*SR*np.cos(np.arcsin(np.clip(x/SR,-1,1)))
            for s in(-1,1): r.quad('brick',(s*X,0,zi(X)-e*.02),(s*X,0,z+e*(SR+.05)),(s*X,HS,z+e*(SR+.05)),(s*X,HS,zi(X)-e*.02),to=(0,1,z+e*SR),tint=(.74,.66,.54));r.quad('slabs',(s*G,-.004,zi(X)-e*.3),(s*X,-.004,zi(X)-e*.3),(s*X,-.004,z+e*(SR+.05)),(s*G,-.004,z+e*(SR+.05)),to=(0,99,z),tint=(.7,.68,.6))
            r.surf('brick',lambda u,v:[X*np.cos(pi*u),HS+X*.92*np.sin(pi*u),zi(X*np.cos(pi*u))*(1-v)+(z+e*(SR+.05))*v],16,1,to=(0,1,z+e*SR),tint=(.7,.62,.5))
        for s in(-1,1):
            r.surf('brick',lambda u,v:[s*SR*np.sin(a0+(pi-2*a0)*u),top*v,z+SR*np.cos(a0+(pi-2*a0)*u)],16,8,to=(0,2,z),tint=(.78,.7,.58),rough=.03,uv=(3.2,4.5))
            r.surf('slabs',lambda u,v:[s*(G+(np.maximum(SR*np.sin(a0*.3+(pi-.6*a0)*u),G)-G)*v),0*u,z+SR*np.cos(a0*.3+(pi-.6*a0)*u)],16,3,to=(0,99,z),tint=(.8,.78,.7))
            for k in range(5): q=-SR+SR*2*(k+.5)/5;xx=math.sqrt(max(SR*SR-q*q,.2));r.wall(*sorted((s*max(xx,X),s*(xx+.8))),0,3,z+q-SR/5,z+q+SR/5)
        for e in(-1,1): r.surf('brick',lambda u,v:[X*np.cos(pi*u),(HS+X*.92*np.sin(pi*u))*(1-v)+top*v,z+e*SR*np.cos(np.arcsin(np.clip(X*np.cos(pi*u)/SR,-1,1)))],14,6,to=(0,2,z),tint=(.78,.7,.58))
        r.lathe('limestone',[(SR+.02,top),(SR-.7,top),(SR-.7,top+.3),(SR,top+.3)],(0,0,z),24,tint=PALE)
        # small roots of green where light falls
    # the pipes on the wall
    hose(r,[(1.15,.5,6.8),(1.12,.5,-8),(1.18,.42,-9.6),(2.1,.42,-12),(1.18,.42,-14.6),(1.12,.5,-20),(1.18,.42,-26.6),(2.1,.42,-29),(1.18,.42,-31.6),(1.12,.5,-38),(1.18,.42,-43.6),(2.1,.42,-46),(1.18,.42,-48.6),(1.1,.5,-59.9)]);hose(r,[(1.18,.2,6.8),(1.2,.2,-9.2),(2.2,.12,-12),(1.2,.2,-14.8),(1.2,.2,-26.2),(2.2,.12,-29),(1.2,.2,-31.8),(1.2,.2,-43.2),(2.2,.12,-46),(1.2,.2,-48.8),(1.15,.2,-59.9)],tint=(.8,.3,.2))
    # the wheels stand in the shafts, on a thick pipe
    for z in SH: r.lathe('rust',[(.2,0),(.2,.08),(.11,.1),(.11,.95),(.17,.98),(.17,1.08),(0,1.1)],(-1.75,0,z),14,tint=(.7,.62,.6));r.wall(-2.1,-1.4,0,1.4,z-.32,z+.32);hose(r,[(-1.75,.35,z),(-1.2,.35,z),(-.3,.1,z),(0,-.5,z)],.09,(.7,.6,.55),'rust')
    # at its end it opens into the chamber
    r.wall(-3.2,3.2,-.5,0,-60,8);r.box('dark',-2,2,-1,4,-60.4,-60,sides='Z',tint=(.05,.05,.06));r.wall(-2,2,0,3,6.6,7.2)
    # the steps down from the temple
    for k in range(9): r.box('limestone',-1.33,1.33,.2*k,.2*(k+1),5.4+.32*k,5.75+.32*k,sides='zY',tint=(.8,.76,.66))
    r.write()
if want('chamber'):
    r=Room('chamber');RR=8.6;PR=4.3
    A=lambda u:2*pi*u
    r.surf('brick',lambda u,v:[RR*np.cos(A(u)),4.2*v,RR*np.sin(A(u))],168,14,to=(0,2,0),tint=(.8,.72,.6),rough=.02,uv=(27,2.1),cut=lambda c:(np.abs(c[:,0])<1.47)&(c[:,1]<2.86))
    r.surf('brick',lambda u,v:[RR*np.cos(A(u))*np.cos(v*1.38),4.2+RR*.62*np.sin(v*1.38),RR*np.sin(A(u))*np.cos(v*1.38)],72,12,to=(0,2,0),tint=(.72,.64,.54),rough=.02,uv=(27,4.4))
    for k in range(8):
        a=2*pi*(k+.5)/8;x,z=np.cos(a)*(RR-.35),np.sin(a)*(RR-.35);r.lathe('limestone',[(.42,0),(.42,.25),(.32,.34),(.28,3.6),(.4,3.85),(.44,4.2),(0,4.2)],(x,0,z),16,tint=PALE);r.wall(x-.4,x+.4,0,4,z-.4,z+.4)
    rn=lambda a,b,ya,yb,t,m='limestone',to=(0,99,0): r.surf(m,lambda u,v:[(a+(b-a)*v)*np.cos(A(u)),ya+(yb-ya)*v,(a+(b-a)*v)*np.sin(A(u))],64,max(1,round(abs(b-a))),to=to,tint=t)
    rn(PR,RR,0,0,(.94,.88,.78),'slabs');rn(PR-.02,PR+.45,.012,.012,PALE)
    for q,ya,yb in((PR,0,-.26),(PR-.5,-.26,-.55)): r.surf('limestone',lambda u,v:[q*np.cos(A(u)),yb+(ya-yb)*v,q*np.sin(A(u))],64,1,to=(0,ya,0),tint=(.86,.84,.74),uv=(14,.2))
    rn(PR-.5,PR,-.26,-.26,(.86,.86,.76));rn(0,PR-.5,-.55,-.55,(.42,.5,.5),'slabs')
    # what one stands on: strips across
    n=22
    for i in range(n):
        za=-RR+2*RR*i/n;zb=za+2*RR/n;m=(za+zb)/2;o=math.sqrt(max(0,PR**2-m*m));q=math.sqrt(max(0,(PR-.5)**2-m*m))
        if o<.1: r.wall(-9,9,-1,0,za,zb);continue
        r.wall(-9,-o,-1,0,za,zb);r.wall(o,9,-1,0,za,zb);r.wall(-o,o,-1,-.55,za,zb)
        if o-q>.05: r.wall(-o,-q,-1,-.26,za,zb);r.wall(q,o,-1,-.26,za,zb)
    for i in range(28):
        a=2*pi*(i+.5)/28;x,z=np.cos(a)*(RR+.45),np.sin(a)*(RR+.45);r.wall(x-.8,x+.8,0,4,z-.8,z+.8)
    # the way in, and the broken gate on the other side
    for zz,s in((RR-.1,1),(-RR+.1,-1)):
        for e in(-1,1): r.quad('brick',(e*1.37,0,zz-.3*s),(e*1.37,0,zz+5*s),(e*1.37,2.75,zz+5*s),(e*1.37,2.75,zz-.3*s),to=(0,1,zz+2*s),tint=(.6,.54,.46));r.box('limestone',min(e*1.3,e*1.62),max(e*1.3,e*1.62),0,2.75,zz-.45,zz+.2,tint=PALE)
        r.quad('brick',(-1.4,2.79,zz-.3*s),(1.4,2.79,zz-.3*s),(1.4,2.79,zz+5*s),(-1.4,2.79,zz+5*s),to=(0,0,zz+2*s),tint=(.5,.45,.4));r.box('limestone',-1.75,1.75,2.7,3.1,zz-.45,zz+.2,tint=PALE);r.quad('slabs',(-1.4,.004,zz-.6*s),(1.4,.004,zz-.6*s),(1.4,.004,zz+5*s),(-1.4,.004,zz+5*s),to=(0,99,zz),tint=(.7,.66,.6));r.box('dark',-1.6,1.6,0,3,zz+5*s-.02,zz+5*s+.02,sides='zZ',tint=(.04,.05,.06))
    for k in range(8): x=-1.1+.31*k;r.lathe('rust',[(.03,0),(.03,2.7)],(x,0,-RR-.1),7,tint=(.5,.42,.4))
    for y in(.3,1.4,2.2): r.box('rust',-1.3,1.3,y-.05,y+.05,-RR-.14,-RR-.06,tint=(.5,.42,.4))
    r.box('rust',-.32,.32,1.05,1.5,-RR-.05,-RR+.1,tint=(.62,.5,.46))
    # an opening in the vault, and the pipes that hang through it into the water
    r.lathe('limestone',[(1.6,9.35),(1.6,10.4),(1.9,10.4)],(0,0,0),24,tint=PALE)
    hose(r,[(.7,10,.2),(.8,6,.3),(1.6,2,.8),(2.3,.4,1.4),(2.6,-.45,1.6)],.1);hose(r,[(-.6,10,.3),(-.8,6,.4),(-1.7,2,1.0),(-2.4,.4,1.5),(-2.6,-.45,1.7)],.1,(.8,.3,.2));hose(r,[(0,10,-.6),(0,6,-.8),(.3,2,-1.8),(.5,.3,-2.5),(.6,-.45,-2.8)],.1)
    r.write()
if want('engine'):
    # a pump on two wheels: motor, tank, exhaust, a big switch
    r=Room('engine');B=(.22,.42,.62)
    r.box('rust',-1.0,1.0,.42,.52,-.45,.45,tint=(.5,.5,.52));r.box('blue',-.95,.1,.52,1.12,-.36,.36,tint=B);r.box('blue',-.9,.05,1.12,1.18,-.32,.32,tint=(.18,.34,.5))
    for k in range(7): r.box('dark',-.84+.12*k,-.79+.12*k,.62,1.02,.355,.37,sides='Z',tint=(.2,.2,.2));r.box('dark',-.84+.12*k,-.79+.12*k,.62,1.02,-.37,-.355,sides='z',tint=(.2,.2,.2))
    r.lathe('metal',[(.035,1.15),(.035,1.62),(.05,1.62),(.05,1.72),(0,1.72)],(-.2,0,-.2),10,tint=(.5,.46,.42))
    r.surf('rust',lambda u,v:[.42+.02*np.sin(9*u)+0*v+(-.12+.24*v),.86+.34*np.cos(2*pi*u),.34*np.sin(2*pi*u)],24,2,away=(.42,.86,0),tint=(.8,.36,.24));
    for x,s in((.3,-1),(.54,1)): r.surf('rust',lambda u,v:[x+0*u,.86+.34*v*np.cos(2*pi*u),.34*v*np.sin(2*pi*u)],24,2,to=(x+s*9,.86,0),tint=(.7,.32,.22))
    r.surf('metal',lambda u,v:[.54+.4*v,.86+.12*np.cos(2*pi*u),.12*np.sin(2*pi*u)],14,1,away=(.7,.86,0),tint=(.7,.7,.72));r.surf('metal',lambda u,v:[.94+0*u,.86+.18*v*np.cos(2*pi*u),.18*v*np.sin(2*pi*u)],14,1,to=(9,.86,0),tint=(.6,.6,.62))
    for z in(-.52,.52):
        r.surf('dark',lambda u,v:[-.25+.34*np.cos(2*pi*u),.34+.34*np.sin(2*pi*u),z-.08+.16*v],20,1,away=(-.25,.34,z),tint=(.3,.3,.3));s=1 if z>0 else -1;r.surf('dark',lambda u,v:[-.25+.34*v*np.cos(2*pi*u),.34+.34*v*np.sin(2*pi*u),z+.08*s+0*u],20,2,to=(-.25,.34,z+9*s),tint=(.26,.26,.26));r.surf('metal',lambda u,v:[-.25+.18*v*np.cos(2*pi*u),.34+.18*v*np.sin(2*pi*u),z+.09*s+0*u],16,1,to=(-.25,.34,z+9*s),tint=(.7,.7,.7))
    r.box('metal',-1.7,-1.0,.44,.5,-.03,.03,tint=(.5,.5,.52));r.box('rust',-1.0,-.97,.7,1.02,-.18,.18,tint=(.9,.75,.2));r.box('metal',.72,.8,0,.45,-.04,.04,tint=(.5,.5,.5));r.wall(-1.1,1.05,0,1.5,-.6,.6);r.write()
if want('wheel'):
    r=Room('wheel');t=(.85,.24,.18)
    r.surf('rust',lambda u,v:[(.26+.025*np.cos(2*pi*v))*np.cos(2*pi*u),.025*np.sin(2*pi*v),(.26+.025*np.cos(2*pi*v))*np.sin(2*pi*u)],28,8,to=(0,999,0),tint=t);m,p,_,T,c,I,own=r.parts[-1];q=p.copy();q[:,1]=0;q*=.26/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6);N=(p-q)/.025;tt=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);bad=np.sum(tt*N[I[:,0]],1)<0;I[bad]=I[bad][:,::-1];r.parts[-1]=(m,p,N,T,c,I,own)
    for k in range(5): a=2*pi*k/5;hose(r,[(0,0,0),(.13*np.cos(a),.012,.13*np.sin(a)),(.26*np.cos(a),0,.26*np.sin(a))],.016,t,'rust')
    r.lathe('rust',[(.05,-.05),(.05,.04),(0,.05)],(0,0,0),10,tint=t);r.write()
if want('jugs'):
    # things to carry water in: clay jugs and yellow cans
    r=Room('jug');r.lathe('limestone',[(.1,0),(.17,.1),(.2,.26),(.16,.42),(.075,.5),(.07,.58),(.1,.62),(.085,.62),(.06,.56),(0,.5)],(0,0,0),18,tint=(1.0,.56,.36));hose(r,[(.08,.56,0),(.2,.56,0),(.22,.44,0),(.17,.36,0)],.016,(1.0,.56,.36),'limestone');r.write()
    r=Room('can');Y=(.95,.74,.24);r.box('blue',-.1,.1,0,.36,-.17,.17,tint=Y);r.box('blue',-.08,.08,.36,.4,-.14,.14,tint=Y);r.lathe('blue',[(.035,.4),(.035,.46),(0,.46)],(0,0,.1),10,tint=(.9,.2,.15));hose(r,[(0,.4,-.11),(0,.47,-.09),(0,.47,.03),(0,.4,.05)],.018,Y);r.write()
if want('pictures'):
    from PIL import Image
    def noise(n,oct,seed,k0=4):
        g=np.random.default_rng(seed);A=np.zeros((n,n))
        for o in range(oct): k=k0*2**o;q=g.random((k,k));q=np.pad(q,((0,1),(0,1)),mode='wrap');A+=np.asarray(Image.fromarray((q*255).astype('uint8')).resize((n+n//k,n+n//k),Image.BICUBIC),float)[:n,:n]/255/1.6**o
        return (A-A.min())/(A.max()-A.min())
    G7='/home/user/meshy-work/g7/'
    # grey limestone with bushes in the cracks
    a,b,c=noise(1024,8,11),noise(1024,8,12),noise(1024,7,13,8);cr=np.clip(1-np.abs(b-.5)*14,0,1)[...,None];S=np.array([178,172,160])*(.62+.5*a[...,None])*(1-.45*cr);g=np.clip((c*.6+.4*(1-a)-.53)*7,0,1)[...,None];S=S*(1-g*.85)+np.array([92,98,70])*.85*(.55+.7*noise(1024,8,14)[...,None])*g;Image.fromarray(np.clip(S,0,255).astype('uint8')).save(G7+'p-crag.png')
    # rubble: small stones in old mortar
    n=1024;rg=np.random.default_rng(5);k=15;P=np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+rg.uniform(.12,.88,(k*k,2));P*=n/k;y,x=np.mgrid[0:n,0:n];d1=np.full((n,n),1e9);d2=d1.copy();ii=np.zeros((n,n),int)
    for i,(px,py) in enumerate(P):
        dx=np.abs(x-px);dx=np.minimum(dx,n-dx);dy=np.abs(y-py);dy=np.minimum(dy,n-dy);d=np.hypot(dx*.8,dy*1.2);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ii=np.where(m,i,ii);d1=np.where(m,d,d1)
    e=np.clip((d2-d1)/9,0,1)[...,None];tone=rg.uniform(.72,1.12,(k*k,1))*np.array([1,1,1])+rg.uniform(-.05,.05,(k*k,3));Q=np.array([196,176,142])*tone[ii]*(.78+.34*noise(n,8,3)[...,None]);M=np.array([150,134,110])*(.7+.4*noise(n,8,4)[...,None]);Image.fromarray(np.clip(Q*e+M*(1-e),0,255).astype('uint8')).save(G7+'p-rubble.png')
    # painted metal and cloth: nearly even, a little worn
    w=noise(512,7,6)[...,None];Image.fromarray(np.clip(np.array([214,214,214])*(.82+.26*w),0,255).astype('uint8')).save(G7+'p-blue.png')
