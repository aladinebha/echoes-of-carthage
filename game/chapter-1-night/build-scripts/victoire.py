"""python3 -I victoire.py [name …]: Place de la Victoire and the end of Avenue de France as they really are, after the map and after a photograph taken from a roof on the Medina side:
the white house of five floors at the corner in the south with its arcade, the lower one beside it, the house with the cut corner in the north, the houses of the Medina, the paving with the dark
pool, the strings of red lanterns. Map data © OpenStreetMap contributors"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
from PIL import Image,ImageDraw
from avplaces import arch,soffit
METRES.update({'sand':3,'facade':3,'ashlar':3,'shop':3,'grille':2.2,'inside':3,'panes':1,'rail':1,'cloth':1,'slabs':4.8,'band':3,'setts':2.4,'pool':4,'redlamp':1,'cable':1,'steel':1,'cast':1,'lamp':1,'dark':3,'cross':1,'kiosk':1,'asphalt':5,'pale':3,'granite':2})
WANT=sys.argv[1:]
def on(n): return not WANT or n in WANT
rad=math.radians
# ---------------- pictures
def panes():
    """eight windows in one picture, four across and two down, and what shines out of them"""
    S=2; w,h=256*S,512*S; im=Image.new('RGB',(4*w,2*h)); gl=Image.new('RGB',(4*w,2*h)); R=np.random.RandomState(4)
    def glass(d,g,x0,y0,x1,y1,lit):
        for y in range(int(y0),int(y1)):
            t=(y-y0)/(y1-y0)
            if lit: c=tuple(int(v*(.72+.5*t)*lit) for v in(228,158,84)); d.line([(x0,y),(x1,y)],fill=tuple(min(255,q) for q in c)); g.line([(x0,y),(x1,y)],fill=tuple(min(255,q) for q in c))
            else: d.line([(x0,y),(x1,y)],fill=(int(30+26*(1-t)),int(38+30*(1-t)),int(50+36*(1-t))))
    def draw(k,kind,lit=0,frame=(232,228,216)):
        x,y=k%4*w,k//4*h; d,g=ImageDraw.Draw(im),ImageDraw.Draw(gl); d.rectangle([x,y,x+w,y+h],fill=frame); b=20*S
        if kind in('door','small'):
            top=0 if kind=='small' else int(h*.2); m=x+w//2
            if top: glass(d,g,x+b,y+b,x+w-b,y+top-b//2,lit); d.line([(m,y+b),(m,y+top)],fill=frame,width=6*S)
            rows=2 if kind=='small' else 3; y0=y+(b if not top else top+b//2); foot=0 if kind=='small' else int(h*.14); y1=y+h-b-foot
            for a,e in((x+b,m-7*S),(m+7*S,x+w-b)):
                for r in range(rows): q=(y1-y0)/rows; glass(d,g,a+5*S,y0+r*q+4*S,e-5*S,y0+(r+1)*q-4*S,lit*(1-.12*r))
                if foot: d.rectangle([a+6*S,y1+10*S,e-6*S,y+h-b],outline=tuple(int(v*.72) for v in frame),width=4*S)
            if lit: # curtains
                for a,e in((x+b,m-7*S),(m+7*S,x+w-b)):
                    for q in range(5): u=a+(e-a)*(q+.5)/5+R.randint(-4,4)*S; d.line([(u,y0),(u,y1)],fill=(196,128,66),width=5*S); g.line([(u,y0),(u,y1)],fill=(150,92,40),width=5*S)
        if kind in('roller','half'):
            d.rectangle([x,y,x+w,y+34*S],fill=(196,188,172)); e=y+h-b if kind=='roller' else y+int(h*.46)
            if kind=='half': glass(d,g,x+b,e,x+w-b,y+h-b,lit); d.line([(x+w//2,e),(x+w//2,y+h-b)],fill=frame,width=9*S)
            for q in range(y+34*S,e,9*S): c=R.randint(-5,6); d.rectangle([x+b*.7,q,x+w-b*.7,q+6*S],fill=(146+c,134+c,118+c)); d.rectangle([x+b*.7,q+6*S,x+w-b*.7,q+9*S],fill=(92+c,84+c,74+c))
        if kind=='louvre':
            for a,e in((x+10*S,x+w//2-3*S),(x+w//2+3*S,x+w-10*S)):
                d.rectangle([a,y+8*S,e,y+h-8*S],fill=(146,166,178))
                for p0,p1 in((y+24*S,y+h//2-10*S),(y+h//2+10*S,y+h-26*S)):
                    for q in range(p0,p1,11*S): d.rectangle([a+14*S,q,e-14*S,q+7*S],fill=(164,184,194)); d.rectangle([a+14*S,q+7*S,e-14*S,q+11*S],fill=(88,104,116))
        d.rectangle([x,y,x+w-1,y+h-1],outline=tuple(int(v*.6) for v in frame),width=3*S)
    for k,(kind,lit) in enumerate((('door',0),('door',1.0),('roller',0),('louvre',0),('small',0),('small',.9),('half',.85),('half',0))): draw(k,kind,lit)
    f=lambda q:np.asarray(q.resize((1024,1024),Image.LANCZOS),float); a=f(im); n=np.asarray(Image.fromarray((R.rand(64,64)*255).astype('u1')).resize((1024,1024),Image.BICUBIC),float)/255; a*=(.9+.16*n)[...,None]
    Image.fromarray(np.clip(a,0,255).astype('u1')).save(G8+'n-panes.png'); Image.fromarray(np.clip(f(gl),0,255).astype('u1')).save(G8+'n-panes-glow.png')
def rail():
    """a railing of wrought iron, one metre by one"""
    S=4; n=256*S; im=Image.new('RGBA',(n,n),(34,34,38,0)); d=ImageDraw.Draw(im); c=(38,38,42,255); hi=(74,74,80,255)
    for i in range(9): x=(i+.5)*n/9; d.rectangle([x-3.4*S,0,x+3.4*S,n],fill=c); d.rectangle([x-3.4*S,0,x-1.4*S,n],fill=hi)
    d.rectangle([0,0,n,12*S],fill=c); d.rectangle([0,0,n,4*S],fill=hi); d.rectangle([0,n-20*S,n,n-10*S],fill=c); d.rectangle([0,40*S,n,45*S],fill=c)
    for i in range(9): x=(i+1)*n/9; d.ellipse([x-13*S,12*S,x+13*S,40*S],outline=c,width=4*S); d.ellipse([x-13*S,190*S,x+13*S,216*S],outline=c,width=4*S)
    im.resize((512,512),Image.LANCZOS).save(G8+'n-rail.png')
def lights():
    """one lantern of red paper, and a green cross"""
    n=128; y,x=np.mgrid[0:n,0:n]/(n-1)*2-1; r=np.hypot(x*.9,y); k=np.clip(1.15-r*.55,0,1); rib=.86+.14*np.cos(np.arcsin(np.clip(x,-1,1))*14); a=np.stack([235*k*rib,(44*k**3+8)*rib,(30*k**3+8)*rib],-1); Image.fromarray(np.clip(a,0,255).astype('u1')).save(G8+'n-redlamp.png')
    S=512; im=Image.new('RGBA',(S,S),(10,150,70,0)); d=ImageDraw.Draw(im)
    for g,c in ((0,(6,70,34,255)),(26,(40,235,120,255)),(64,(12,120,60,255)),(84,(70,255,150,255))): a,b=S*.34+g,S*.66-g; d.rectangle([a,8+g,b,S-8-g],fill=c) if b>a else None; d.rectangle([8+g,a,S-8-g,b],fill=c) if b>a else None
    im.resize((128,128),Image.LANCZOS).save(G8+'n-cross.png')
def pale():
    """large smooth blocks of pale limestone, three metres by three. What is bright stands out"""
    n=1024; R=np.random.RandomState(9); up=lambda k,s=n:np.asarray(Image.fromarray((R.rand(k,k)*255).astype('u1')).resize((s,s),Image.BICUBIC),float)/255
    a=np.full((n,n),.80)+.07*(up(9)-.5)+.06*(up(40)-.5)+.035*(up(256)-.5); t=np.zeros((n,n)); rows=6; h=n/rows
    for r in range(rows):
        y0,y1=round(r*h),round((r+1)*h); k=(3,4,3,3,4,3)[r]; off=R.uniform(0,1)/k; xs=[int(((i/k)+off)%1*n) for i in range(k)]; xs.sort()
        for i in range(k): x0=xs[i]; x1=xs[i+1] if i+1<k else xs[0]+n; q=np.arange(x0,x1)%n; a[y0:y1,q]+=R.uniform(-.045,.035); t[y0:y1,q]=R.uniform(-1,1)
        for x in xs: a[y0:y1,[(x+j)%n for j in range(-2,2)]]-=.20; a[y0:y1,[(x+j)%n for j in (-4,-3,2,3)]]-=.06
        a[[(y0+j)%n for j in range(-2,2)]]-=.20; a[[(y0+j)%n for j in (-4,-3,2,3)]]-=.06
    pits=up(400); a-=np.clip(pits-.86,0,1)*1.1; a=np.clip(a,.2,1); Image.fromarray(np.clip(np.stack([a*(246+4*t),a*(232+2*t),a*(206-6*t)],-1),0,255).astype('u1')).save(G8+'n-pale.png')
def clip(P,n,k,keep): # what of a convex piece lies on one side of a line
    out=[]
    for i in range(len(P)):
        a,b=np.array(P[i],float),np.array(P[(i+1)%len(P)],float); da,db=a@n-k,b@n-k
        if da*keep>=-1e-9: out.append(tuple(a))
        if da*db<-1e-12: out.append(tuple(a+(b-a)*da/(da-db)))
    return out
def less(P,H):
    """a convex piece without what lies in the convex piece H, as convex pieces"""
    out=[]; cur=P; m=np.mean(np.array(H,float),0)
    for a,b in zip(H,H[1:]+H[:1]):
        n=np.array((b[1]-a[1],a[0]-b[0]),float); n/=np.hypot(*n); k=n@np.array(a,float)
        if n@m>k: n,k=-n,-k
        o=clip(cur,n,k,1); cur=clip(cur,n,k,-1)
        if len(o)>2: out.append(o)
        if len(cur)<3: return out
    return out
def lay(s,mat,P,O=(0,0),y=0,tint=(1,1,1),shade=None,fine=2.1):
    """a flat convex piece of ground, its picture laid out in metres"""
    P=np.array([(a+O[0],b+O[1]) for a,b in P],float); m=P.mean(0); n0=len(s.parts)
    for Q in ([P] if len(P)==4 else [[P[0],P[i],P[i+1],P[i+1]] for i in range(1,len(P)-1)]): s.quad(mat,*[(q[0],y,q[1]) for q in Q],to=(m[0],99,m[1]),fine=fine,tint=tint)
    for i in range(n0,len(s.parts)): q,p,N,T,C,I,own=s.parts[i]; C=np.asarray(C)*(shade(p[:,0],p[:,2])[:,None] if shade else 1); s.parts[i]=(q,p,N,np.stack([p[:,0],p[:,2]],1)/METRES[mat],C,I,own)
A=math.radians(-14.4); AT=(-10.1,610.5) # how the gate stands on the map
def gate(x,z): # a place on the map in the metres of the gate: u to the south, v to the west
    dx,dz=x-AT[0],z-AT[1]; return (dx*math.cos(A)-dz*math.sin(A),dx*math.sin(A)+dz*math.cos(A))
# ---------------- walls with windows
CELL={'door':0,'lit':1,'roller':2,'louvre':3,'small':4,'smalllit':5,'half':6,'halfdark':7}
def pane(s,x0,x1,y0,y1,z,kind):
    s.quad('panes',(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),to=((x0+x1)/2,(y0+y1)/2,z-99),fine=9,uv=(1,1)); m,p,N,T,C,I,own=s.parts[-1]; k=CELL[kind]
    T=np.stack([(k%4+.02+.96*(p[:,0]-x0)/(x1-x0))/4,(k//4+.01+.98*(1-(p[:,1]-y0)/(y1-y0)))/2],1); s.parts[-1]=(m,p,N,T,C,I,own)
def rails(s,x0,x1,y,z0,z1,h=1.0,ends=True):
    """a balcony: its floor and the railing round it. z1 is the wall"""
    s.box('facade',x0,x1,y-.16,y,z0,z1,sides='xXYyz',fine=1.6); q=lambda a,b,to,w:(s.quad('rail',(*a[:1],y,a[1]),(*b[:1],y,b[1]),(*b[:1],y+h,b[1]),(*a[:1],y+h,a[1]),to=to,fine=9,uv=(1,1)),fix(w))
    def fix(w):
        m,p,N,T,C,I,own=s.parts[-1]; u=T[:,0]; T=np.stack([u*max(1,round(w)),1-(p[:,1]-y)/h],1); s.parts[-1]=(m,p,N,T,C,I,own)
    q((x0+.04,z0+.04),(x1-.04,z0+.04),((x0+x1)/2,y,z0-99),x1-x0)
    if ends:
        for x,g in((x0+.04,-99),(x1-.04,99)): q((x,z0+.04),(x,z1),(x+g,y,z0),z1-z0)
def front(s,p,q,floors,y0,bay=3.6,seed=1,wall='facade',depth=.26,pilasters=False,skip=()):
    """a wall from p to q (x,z), seen from its left side when one walks from p to q with z downwards. floors: (height, what, width, height of the window, its sill, share of lit ones, balcony)"""
    d=np.array(q,float)-np.array(p,float); L=float(np.hypot(*d)); n=len(s.parts); R=np.random.RandomState(seed); k=max(1,round(L/bay)); b=L/k; y=y0
    W=lambda x0,x1,a,c,z=0,**o: s.quad(wall,(x0,a,z),(x1,a,z),(x1,c,z),(x0,c,z),to=((x0+x1)/2,(a+c)/2,z-99),fine=1.9,**o)
    for h,kinds,w,wh,sill,lit,bal in floors:
        for i in range(k):
            c=(i+.5)*b; x0,x1=c-w/2,c+w/2; a,e=y+sill,y+sill+wh
            if (i in skip) or not kinds: W(i*b,i*b+b,y,y+h); continue
            W(i*b,x0,y,y+h); W(x1,i*b+b,y,y+h); W(x0,x1,e,y+h)
            if sill>.02: W(x0,x1,y,a)
            for x,g in((x0,99),(x1,-99)): s.quad(wall,(x,a,0),(x,a,depth),(x,e,depth),(x,e,0),to=(x+g,a,depth/2),fine=9)
            s.quad(wall,(x0,e,0),(x1,e,0),(x1,e,depth),(x0,e,depth),to=(c,-99,0),fine=9); s.quad(wall,(x0,a,0),(x1,a,0),(x1,a,depth),(x0,a,depth),to=(c,99,0),fine=9)
            kind=kinds[R.randint(len(kinds))]; kind={'door':'lit','small':'smalllit','halfdark':'half'}.get(kind,kind) if R.rand()<lit else kind; pane(s,x0,x1,a,e,depth-.02,kind)
            s.box(wall,x0-.12,x1+.12,e+.02,e+.16,-.12,0,sides='xXYyz',fine=9)
            if sill>.02: s.box(wall,x0-.1,x1+.1,a-.12,a,-.1,0,sides='xXYyz',fine=9)
            if bal=='each': rails(s,x0-.42,x1+.42,y+.02,-.72,0)
        if bal=='long': rails(s,.3,L-.3,y+.02,-.85,0,ends=True)
        if bal!='long': s.box(wall,0,L,y-.1,y+.1,-.1,0,sides='xXYyz',fine=3)
        y+=h
    if pilasters:
        for i in range(k+1): x=min(max(i*b,.3),L-.3); s.box(wall,x-.3,x+.3,y0+.1,y-.05,-.13,0,sides='xXz',fine=1.9)
    s.move(n,(p[0],0,p[1]),math.degrees(math.atan2(-d[1],d[0]))); return y
def crown(s,pts,y,out=.7,h=1.2,wall='facade'):
    """the cornice along a line of points: two steps that lean out, and the wall of the roof above"""
    for p,q in zip(pts,pts[1:]):
        d=np.array(q,float)-np.array(p,float); L=float(np.hypot(*d)); n=len(s.parts)
        s.box(wall,-.2,L+.2,y,y+h*.22,-out*.45,0,sides='xXyz',fine=3); s.box(wall,-.3,L+.3,y+h*.22,y+h*.42,-out,0,sides='xXyYz',fine=3); s.box(wall,0,L,y+h*.42,y+h,-.1,.3,sides='xXYzZ',fine=3)
        for i in range(int(L/.9)): x=(i+.5)*L/int(L/.9); s.box(wall,x-.11,x+.11,y-.28,y+.02,-out*.4,0,sides='xXyz',fine=9)
        s.move(n,(p[0],0,p[1]),math.degrees(math.atan2(-d[1],d[0])))
def roof(s,poly,y,mat='dark'):
    c=np.mean(np.array(poly,float),0)
    for a,b in zip(poly,poly[1:]+poly[:1]): s.quad(mat,(a[0],y,a[1]),(b[0],y,b[1]),(c[0],y,c[1]),(c[0],y,c[1]),to=(c[0],999,c[1]),fine=6)
def back(s,p,q,h,wall='facade'): s.quad(wall,(p[0],0,p[1]),(q[0],0,q[1]),(q[0],h,q[1]),(p[0],h,p[1]),to=((p[0]+q[0])/2+(q[1]-p[1])*99,h/2,(p[1]+q[1])/2-(q[0]-p[0])*99),fine=5)
def arcade(s,x0,L,bay,T=5.0,D=3.2,mat='ashlar',shops=('shop','grille','shop'),solid=True):
    """arches on the street, a way for people behind them, and shops behind that. The street lies towards -z"""
    k=max(1,round(L/bay)); b=L/k; r=b*.385; sp=T-1.0-r; e=b/2-r
    for i in range(k):
        c=x0+(i+.5)*b; arch(s,mat,c,r,sp,T,0,(c,3,-50),12); arch(s,mat,c,r,sp,T,.62,(c,3,50),10); soffit(s,mat,c,r,sp,0,.62,12,1)
        for a0,a1 in((c-b/2,c-r),(c+r,c+b/2)):
            s.quad(mat,(a0,0,0),(a1,0,0),(a1,T,0),(a0,T,0),to=(c,2,-50),fine=1.3); s.quad(mat,(a0,0,.62),(a1,0,.62),(a1,T,.62),(a0,T,.62),to=(c,2,50),fine=1.6)
        for x,g in((c-r,9),(c+r,-9)): s.quad(mat,(x,0,0),(x,0,.62),(x,sp,.62),(x,sp,0),to=(x+g,1,.3),fine=1.3)
        s.box(mat,c-b/2-.05,c-r+.07,sp-.12,sp+.06,-.07,.69,fine=2); s.box(mat,c+r-.07,c+b/2+.05,sp-.12,sp+.06,-.07,.69,fine=2)
        m=shops[i%len(shops)]; w=min(2.7,b-.5)/2; s.quad(m,(c-w,0,D),(c+w,0,D),(c+w,3.3,D),(c-w,3.3,D),to=(c,1,-50),fine=1.8,uv=(1,1)); s.quad('inside',(c-b/2,3.3,D),(c+b/2,3.3,D),(c+b/2,T,D),(c-b/2,T,D),to=(c,1,-50),fine=2)
        for a0,a1 in((c-b/2,c-w),(c+w,c+b/2)): s.quad('inside',(a0,0,D),(a1,0,D),(a1,3.3,D),(a0,3.3,D),to=(c,1,-50),fine=2)
        if solid: s.wall(c-b/2-e,c-b/2+e,0,3,0,.62)
        s.tube('steel',[(c,T-.35,1.9),(c,3.75,1.9)],.012,4,caps=False); s.lathe('lamp',[(.075,0),(.11,.3)],(c,3.4,1.9),6,uv=(1,1))
    s.quad('inside',(x0,T-.02,.62),(x0+L,T-.02,.62),(x0+L,T-.02,D),(x0,T-.02,D),to=(x0+L/2,0,2),fine=2)
    if solid: s.wall(x0,x0+L,0,5,D,D+1)
def shopfront(s,p,q,T,bay,mat='ashlar',seed=0,r=1.05,shops=('shop','grille','shop')):
    """a ground floor with closed arches: shops with their light on, and shutters"""
    d=np.array(q,float)-np.array(p,float); L=float(np.hypot(*d)); n=len(s.parts); k=max(1,round(L/bay)); b=L/k; sp=T-1.15-r
    for i in range(k):
        c=(i+.5)*b; arch(s,mat,c,r,sp,T,0,(c,3,-50),10); soffit(s,mat,c,r,sp,0,.35,10,1)
        for a0,a1 in((c-b/2,c-r),(c+r,c+b/2)): s.quad(mat,(a0,0,0),(a1,0,0),(a1,T,0),(a0,T,0),to=(c,2,-50),fine=1.6)
        for x,g in((c-r,9),(c+r,-9)): s.quad(mat,(x,0,0),(x,0,.35),(x,sp,.35),(x,sp,0),to=(x+g,1,.2),fine=2)
        m=shops[(i+seed)%len(shops)]; s.quad(m,(c-r,0,.33),(c+r,0,.33),(c+r,sp+r,.33),(c-r,sp+r,.33),to=(c,1,-50),fine=2,uv=(1,1)); s.box(mat,c-r-.16,c+r+.16,sp-.1,sp+.04,-.08,0,sides='xXYyz',fine=9)
    s.move(n,(p[0],0,p[1]),math.degrees(math.atan2(-d[1],d[0])))
def awning(s,x0,x1,y,out,drop=.62,mat='cloth',tint=(1,1,1)):
    s.quad(mat,(x0,y,-.04),(x1,y,-.04),(x1,y-drop,-out),(x0,y-drop,-out),to=((x0+x1)/2,99,-1),fine=2.2,tint=tint); s.quad(mat,(x0,y-drop,-out),(x1,y-drop,-out),(x1,y-drop-.28,-out),(x0,y-drop-.28,-out),to=((x0+x1)/2,y,-99),fine=2.2,tint=tuple(.9*t for t in tint))
    for i in range(int((x1-x0)/3)+1): x=x0+.05+(x1-x0-.1)*i/max(1,int((x1-x0)/3)); s.tube('steel',[(x,y-.9,-.05),(x,y-drop-.02,-out+.04)],.018,4,caps=False)
if __name__=='__main__':
    if on('pictures'): panes(); rail(); lights(); pale()
    TALL=lambda lit,bal='each':(3.8,('door','door','door','halfdark'),1.2,2.5,.04,lit,bal)
    if on('vic-south'):
        # the white house at the corner of the square: 21 metres high. x goes east along the avenue, the street lies towards -z, the corner is the origin; the square lies towards -x
        s=Room('vic-south',.4,3.4,.62); A,B,C=(0,0),(35.1,0),(-4.6,22.0); arcade(s,0,35.1,3.9,mat='ashlar',shops=('shop','shop','grille')); y=5.0
        for p,q,sd in((A,B,3),(C,A,5)): top=front(s,p,q,[(3.6,('small','small','halfdark'),1.0,1.7,1.0,.18,None),TALL(.16),TALL(.12),(3.6,('door','door','halfdark'),1.1,2.3,.04,.2,'each')],y,3.9 if q==B else 4.5,sd,pilasters=True)
        crown(s,[C,A,B],top,.85,1.3); s.box('ashlar',-.12,35.1,y-.05,y+.2,-.16,0,sides='xXYyz',fine=3)
        # towards the square: the end of the arcade is an arch, and there is a bank's machine and a shop
        d=np.array(A,float)-np.array(C,float); L=float(np.hypot(*d)); n=len(s.parts); T=5.0; r=1.18; c=L-.55-r; sp=3.0; arch(s,'ashlar',c,r,sp,T,0,(c,3,-50),12); soffit(s,'ashlar',c,r,sp,0,.6,12,1)
        for a0,a1 in((L-.55,L),(L-3.2,c-r)): s.quad('ashlar',(a0,0,0),(a1,0,0),(a1,T,0),(a0,T,0),to=(c,2,-50),fine=1.4)
        for x,g in((c-r,9),(c+r,-9)): s.quad('ashlar',(x,0,0),(x,0,.6),(x,sp,.6),(x,sp,0),to=(x+g,1,.3),fine=1.6)
        s.box('kiosk',L-8.1,L-6.1,0,2.7,-.35,0,sides='xXYz',fine=2); s.quad('shop',(L-7.9,.7,-.36),(L-6.3,.7,-.36),(L-6.3,2.1,-.36),(L-7.9,2.1,-.36),to=(L-7,1,-99),fine=2,uv=(1,1)); s.move(n,(C[0],0,C[1]),math.degrees(math.atan2(-d[1],d[0])))
        e=(A[0]+(C[0]-A[0])*3.2/L,A[1]+(C[1]-A[1])*3.2/L); shopfront(s,C,e,5.0,3.8,seed=1)
        awning(s,3.6,34.6,4.95,2.7); s.quad('cross',(1.6,4.0,-.95),(1.6,4.0,-.15),(1.6,4.8,-.15),(1.6,4.8,-.95),to=(-99,4,-.5),fine=2,uv=(1,1)); s.quad('cross',(1.62,4.0,-.95),(1.62,4.0,-.15),(1.62,4.8,-.15),(1.62,4.8,-.95),to=(99,4,-.5),fine=2,uv=(1,1))
        roof(s,[A,B,(35.1,24),(-4.6,24)],top+.5); back(s,(35.1,24),B,top+1.2); back(s,(-4.6,24),(35.1,24),top+1.2); s.write()
    if on('vic-south2'):
        # beside it, lower: 18 metres, with one long balcony on every floor and a gable in the middle
        s=Room('vic-south2',.4,3.4,.62); L=32.6; arcade(s,0,L,4.07,mat='ashlar',shops=('grille','shop','grille')); top=front(s,(0,0),(L,0),[(3.3,('small','roller','small'),1.0,1.5,1.0,.15,None),(3.8,('door','louvre','door'),1.2,2.5,.04,.2,'long'),(3.8,('door','louvre','halfdark'),1.2,2.5,.04,.1,'long')],5.0,4.07,8,pilasters=True); crown(s,[(0,0),(L,0)],top,.7,1.1); s.box('ashlar',0,L,4.95,5.2,-.16,0,sides='xXYyz',fine=3)
        s.surf('facade',lambda u,v:[L*.5+3.4*np.cos(np.pi*(1-u)),top+1.1+v*2.1*np.sin(np.pi*u),np.zeros_like(u)-.05],14,3,to=(L/2,top,-99)); s.surf('facade',lambda u,v:[L*.5+3.4*np.cos(np.pi*(1-u)),top+1.1+2.1*np.sin(np.pi*u),-.05+.5*v],14,1,to=(L/2,99,0))
        awning(s,.4,L-.4,4.95,2.5); front(s,(L,0),(L,24),[(3.3,('small',),1.0,1.4,1.0,.2,None),(3.8,('roller','small'),1.0,1.6,.9,.2,None),(3.8,('roller','small'),1.0,1.6,.9,.1,None)],5.0,5.5,4); back(s,(L,0),(L,24),5.0); roof(s,[(0,0),(L,0),(L,24),(0,24)],top+.5); back(s,(L,24),(0,24),top+1); s.write()
    if on('vic-north'):
        # the house with the cut corner on the other side: shutters that are rolled down, arches below. x goes west along the avenue, the street lies towards -z
        s=Room('vic-north',.45,3.4,.62); P=[(0,12),(0,0),(65.9,.65),(69.3,5.05),(54.4,31.65)]; G=4.3
        F=lambda lit:[(4.0,('roller','roller','halfdark','small'),1.15,1.9,.95,lit,None),(4.0,('roller','halfdark','roller'),1.15,1.9,.95,lit,None),(3.9,('roller','small','roller'),1.15,1.8,.95,lit,None)]
        for i,(p,q) in enumerate(zip(P,P[1:])): shopfront(s,p,q,G,3.3,'facade',seed=i,r=1.0,shops=('shop','grille','grille','shop')); top=front(s,p,q,F(.14),G,3.3,11+i)
        crown(s,P,top,.55,1.3); roof(s,P[1:]+[(0,31.65)],top+.6); n=len(s.parts); awning(s,1,4.6,3.5,1.5,.5,tint=(.55,.09,.1)); d=np.array(P[4])-np.array(P[3]); s.move(n,(P[3][0],0,P[3][1]),math.degrees(math.atan2(-d[1],d[0]))); s.wall(0,65.9,0,5,.1,1.2); s.write()
    if on('vic-west'):
        # the houses of the Medina side, in the metres of the gate: u to the south, v to the west. The street of the Zitouna goes off between them
        s=Room('vic-west',.45,3.2,.62); u=lambda *q:[(a,b) for a,b in q]; F2=lambda lit:[(3.7,('louvre','small','louvre'),1.05,1.8,.9,lit,None),(3.5,('louvre','small'),1.05,1.7,.9,lit,None)]
        def block(P,G,floors,bay,seed,cr=.5,deep=(0,9)):
            """walls along a line of points: whoever walks along it has the square on the left"""
            for i,(p,q) in enumerate(zip(P,P[1:])):
                shopfront(s,p,q,G,3.2,'facade',seed=seed+i,r=.98,shops=('shop','grille','shop','shop')); top=front(s,p,q,floors,G,bay,seed+i)
            crown(s,P,top,cr,1.0); roof(s,[*P,(P[-1][0]+deep[0],P[-1][1]+deep[1]),(P[0][0]+deep[0],P[0][1]+deep[1])],top+.5); return top
        block(u((12.2,34.6),(23.4,33.6)),4.2,[(3.9,('door','door','louvre'),1.1,2.4,.04,.3,'each'),(3.6,('door','louvre'),1.1,2.2,.04,.2,'each')],3.7,21); block(u((2.2,44),(2.2,34.0),(12.2,34.6)),4.0,F2(.25),3.4,31); block(u((-12.4,36.2),(-2.0,34.0),(-2.0,44)),4.4,F2(.3)+[(3.3,('small','louvre'),1.0,1.6,.9,.2,None)],3.4,41)
        block(u((-14.2,27.6),(-13.4,44.0)),4.6,[(4.2,('door','lit','door'),1.25,2.7,.04,.35,'each'),(4.0,('door','door'),1.25,2.5,.04,.2,'each')],4.1,51,.8,(-9,0)); block(u((-24.8,16.0),(-14.6,27.6)),4.2,F2(.3),3.4,61,.5,(-6.8,6)); block(u((-50,7.0),(-26,15.2)),4.4,F2(.25)+[(3.4,('small','roller'),1.0,1.6,.9,.15,None)],3.5,71)
        block(u((23.6,14),(23.6,-4),(34,-1.6)),4.4,[(4.0,('door','door','louvre'),1.15,2.4,.04,.3,'long'),(3.8,('door','louvre'),1.15,2.3,.04,.2,'long'),(3.4,('small',),1.0,1.6,.9,.2,None)],3.6,81,.7,(0,16)); block(u((23.6,32),(23.6,14)),4.2,F2(.3),3.4,91,.5,(9,0))
        s.write()
    if on('vic-floor'):
        # the paving: fields of pale slabs between dark bands on a net of 4.1 metres, in the middle of it a square of black water that lies in a circle of small stones. In the metres of the gate
        s=Room('vic-floor',.5,1.0,.3); c=4.1; O=(0,17.2); h=.25; Rr=4.3; half=2.76
        put=lambda mat,P:lay(s,mat,P,O)
        X0,X1,Z0,Z1=-6.4*c,5.7*c,4.36-O[1],33.4-O[1]; D=2*c; e=h*math.sqrt(2); area=[(X0,Z0),(X1,Z0),(X1,Z1),(X0,Z1)]; sq=lambda k:[(0,-k),(k,0),(0,k),(-k,0)]
        V=[(max(X0,i*c-h),min(X1,i*c+h)) for i in range(-6,6)]; H=[(max(Z0,i*c-h),min(Z1,i*c+h)) for i in range(-3,4)]
        for a,b in H:
            for q in less([(X0,a),(X1,a),(X1,b),(X0,b)],sq(D+e)): put('band',q)
        for a,b in V:
            Q=[[(a,Z0),(b,Z0),(b,Z1),(a,Z1)]]
            for c0,c1 in H: Q=[r for q in Q for r in less(q,[(X0,c0),(X1,c0),(X1,c1),(X0,c1)])]
            for q in Q:
                for r in less(q,sq(D+e)): put('band',r)
        xs=[X0,*[v for p in V for v in p],X1]; zs=[Z0,*[v for p in H for v in p],Z1]
        for a,b in zip(xs[::2],xs[1::2]):
            for c0,c1 in zip(zs[::2],zs[1::2]):
                if b-a<.05 or c1-c0<.05: continue
                for r in less([(a,c0),(b,c0),(b,c1),(a,c1)],sq(D+e)): put('slabs',r)
        for a,b in zip(sq(1),sq(1)[1:]+sq(1)[:1]): put('band',[(a[0]*(D+e),a[1]*(D+e)),(b[0]*(D+e),b[1]*(D+e)),(b[0]*(D-e),b[1]*(D-e)),(a[0]*(D-e),a[1]*(D-e))])
        # between the dark square and the circle, and between the circle and the water
        def ring(mat,f0,f1,n=48,m=4):
            s.surf(mat,lambda u,v:[O[0]+(f0(u)*(1-v)+f1(u)*v)*np.sin(u*2*np.pi),np.zeros_like(u),O[1]+(f0(u)*(1-v)+f1(u)*v)*np.cos(u*2*np.pi)],n,m,to=(0,99,17)); q,p,N,T,C,I,own=s.parts[-1]; s.parts[-1]=(q,p,N,np.stack([p[:,0],p[:,2]],1)/METRES[mat],C,I,own)
        dia=lambda k:(lambda u:k/(np.abs(np.sin(u*2*np.pi))+np.abs(np.cos(u*2*np.pi)))); cir=lambda k:(lambda u:np.full_like(u,k)); ring('slabs',cir(Rr),dia(D-e),48,3); ring('setts',dia(half+.2),cir(Rr),48,3); ring('band',dia(half),dia(half+.2),48,1)
        for a,b in zip(sq(half),sq(half)[1:]+sq(half)[:1]): s.quad('band',(a[0]+O[0],0,a[1]+O[1]),(b[0]+O[0],0,b[1]+O[1]),(b[0]+O[0],-.12,b[1]+O[1]),(a[0]+O[0],-.12,a[1]+O[1]),to=(O[0],0,O[1]),fine=3)
        n=len(s.parts); s.quad('pool',*[(a+O[0],-.05,b+O[1]) for a,b in sq(half)],to=(0,99,17),fine=2); s.write()
    if on('vic-ground'):
        # what lies round it: the road between the avenue and the gate, the pavement of the white house, the slabs of the square beyond the pattern. In the metres of the gate
        s=Room('vic-ground',.5,1.0,.3); W=lambda *q:[gate(*p) for p in q]; v0=4.36; up=np.array((0.,1.)); east=lambda P:clip(P,up,v0,-1); west=lambda P:clip(P,up,v0,1); G=[(-9.3,-6.3),(9.3,-6.3),(9.3,v0),(-9.3,v0)]
        lines=[((-7.64,-4.34),(7.64,-4.34)),((-7.64,-4.34),(-7.64,4.34)),((7.64,-4.34),(7.64,4.34)),(gate(13,560),gate(13,602.8)),(gate(9,602.8),gate(31.2,607.4)),(gate(-25,573),gate(-29,577)),(gate(-29,577),gate(-56,561.7)),((23.6,-4),(23.6,32)),((-26,15.2),(-50,7)),((-14.6,27.6),(-24.8,16)),((-13.4,44),(-14.2,27.6)),((-2,34),(-12.4,36.2)),((2.2,34),(23.4,33.6))]
        def foot(x,z): # dark at the foot of every wall
            d=np.full(len(x),99.)
            for a,b in lines: a,b=np.array(a),np.array(b); t=np.clip(((x-a[0])*(b-a)[0]+(z-a[1])*(b-a)[1])/((b-a)@(b-a)),0,1); d=np.minimum(d,np.hypot(x-a[0]-t*(b-a)[0],z-a[1]-t*(b-a)[1]))
            return .42+.58*np.clip(d/2.8,0,1)
        put=lambda mat,P,**k:[lay(s,mat,q,shade=foot,**k) for q in P if len(q)>2]; e=5.6
        put('asphalt',less(east(W((-24.4,577),(e,577),(e,640),(-24.4,640))),G)); put('asphalt',[east(W((e,604.6),(40,611.7),(40,640),(e,640)))]); put('asphalt',[east(W((-70,577),(-24.4,577),(-24.4,640),(-70,640))),W((-70,552.6),(-24.4,577),(-70,577))]); put('slabs',[G],fine=1.2)
        put('slabs',[W((e,577),(13,577),(13,603.6),(e,603.6)),W((e,603.6),(13,603.6),(40,609.2),(40,611.7),(e,604.6))],y=.004); n=(e-.14,e+.16); s.box('granite',0,.01,0,.01,0,.01,sides='Y') if False else None
        for a,b in (((e,577),(e,604.6)),((e,604.6),(40,611.7))): a,b=np.array(gate(*a)),np.array(gate(*b)); q=(b-a)/np.hypot(*(b-a)); q=np.array((-q[1],q[0]))*.15; lay(s,'granite',[tuple(a-q),tuple(b-q),tuple(b+q),tuple(a+q)],y=.01,fine=5)
        X0,X1,Z1=-6.4*4.1,5.7*4.1,33.4
        for x0,x1,z0,z1 in ((-62,X0,v0,62),(X1,44,v0,62),(X0,X1,Z1,62)): lay(s,'slabs',[(x0,z0),(x1,z0),(x1,z1),(x0,z1)],shade=foot)
        s.write()
    if on('vic-strings'):
        # two strings of small red lanterns, crossed over the water, from the lamps before the gate to the houses. In the metres of the gate
        s=Room('vic-strings',.5,1.0,.3)
        for a,b in(((-8.4,4.7,9.0),(9.6,4.9,26.6)),((8.4,4.7,9.0),(-9.6,4.9,26.6)),((-8.4,4.7,9.0),(-22.6,4.9,17.6)),((8.4,4.7,9.0),(23.2,4.9,17.0))):
            a,b=np.array(a),np.array(b); L=np.hypot(*(b-a)[[0,2]]); at=lambda t:a+(b-a)*t-np.array((0,1.35*4*t*(1-t)*min(1,L/24),0)); s.tube('cable',[at(t) for t in np.linspace(0,1,13)],.011,3,caps=False)
            for i in range(int(L/1.1)): p=at((i+.6)*1.1/L); s.lathe('redlamp',[(.03,0),(.115,-.07),(.125,-.14),(.085,-.23),(.03,-.26)],p,7,uv=(1,1))
        s.write()
