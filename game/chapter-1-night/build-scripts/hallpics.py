"""python3 -I hallpics.py [name…]: the surfaces of the great hall, drawn by a program after real buildings of Carthage and Kerkouane: walls of tall stones with small ones between them (opus africanum) and what is left
of their white plaster; a floor of red mortar with white pieces of stone (pavimentum punicum); a moulding as the Egyptians had it, painted; a frieze with ships, palms and dolphins; planks out of the beams of houses.
The brightness is also the height: dark is deep. Everything but the frieze goes on without a seam."""
import sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
O='/home/user/meshy-work/g8'; ONLY=set(sys.argv[1:])
def noise(n,power=1.8,seed=0,low=1,high=None,stretch=(1,1)):
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f*stretch[0],f*stretch[1]); q=np.hypot(fx,fy); q[0,0]=1; a=q**-power; a[q<low]=0
    if high: a[q>high]=0
    z=np.fft.ifft2(np.fft.fft2(r.randn(n,n))*a).real; z-=z.min(); return z/z.max()
def level(z,lo=2,hi=98): a,b=np.percentile(z,[lo,hi]); return np.clip((z-a)/(b-a),0,1)
def mix(a,b,t): t=np.asarray(t)[...,None]; return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def save(a,name,mode='RGB'): Image.fromarray(np.clip(a,0,255).astype('uint8'),mode).save(f'{O}/{name}.png',optimize=True); print(name,a.shape)
def near(d,w): return np.exp(-(d/w)**2)
def wrap(d): return np.abs((d+.5)%1-.5)
def soft(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grid(n,m=None): y,x=np.mgrid[0:m or n,0:n]; return x/n,y/(m or n)
def picture(f): 
    if not ONLY or f.__name__ in ONLY: f()
    return f
def cells(x,y,nx,ny,jx,jy,seed,offset=True):
    """an uneven masonry that fits to itself: how far to the joint, and a number for each stone. x and y run from 0 to 1"""
    r=np.random.RandomState(seed); X=r.uniform(-jx,jx,(ny,nx)); Y=r.uniform(-jy,jy,(ny,nx)); K=r.rand(ny,nx); gx,gy=x*nx,y*ny; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); best=np.full(x.shape,9e9); second=np.full(x.shape,9e9); who=np.zeros(x.shape)
    for dy in(-1,0,1):
        for dx in(-2,-1,0,1,2):
            cy=iy+dy; o=.5*(cy%2) if offset else 0; cx=ix+dx; a,b=cy%ny,cx%nx; px=cx+.5+o+X[a,b]; py=cy+.5+Y[a,b]
            d=np.maximum(np.abs(gx-px)*.86,np.abs(gy-py))+.18*np.hypot(gx-px,gy-py); less=d<best; second=np.where(less,best,np.minimum(second,d)); who=np.where(less,K[a,b],who); best=np.where(less,d,best)
    return second-best,who
SAND=((136,112,78),(196,170,126)); LIME=((206,197,176),(236,229,210))
@picture
def africanum():
    """four metres by four. Every two metres a pillar: a tall stone, a long one across, a tall one. Small stones between them, and on top of it plaster that has come off here and there"""
    n=1024; x,y=grid(n); big,mid,fine,pits=level(noise(n,1.8,201)),level(noise(n,1.15,202,5)),level(noise(n,.4,203,30)),noise(n,.9,204,14); wx,wy=(noise(n,1.5,205,3)-.5)*.012,(noise(n,1.5,206,3)-.5)*.012; X,Y=x+wx,y+wy
    d,k=cells(X,Y,30,34,.24,.2,207); joint=soft(d,.02,.16); tone=.55*k+.3*mid+.15*big; c=mix((104,84,60),(188,158,114),tone); c=mix(c,(150,134,112),(k>.8)*.7); c*=(.46+.54*joint)[...,None]*(1+.10*near(d-.22,.08))[...,None]
    big_=np.zeros((n,n)); edge=np.full((n,n),-1.); idn=np.zeros((n,n)); r=np.random.RandomState(9)
    for p in range(2):
        for q in range(2):
            o=(q*.5+(.25 if p else 0)); cx=.25+p*.5
            for w,h,cy,j in((.128,.345,o+.175,0),(.29,.150,o+.4225,1)):
                w*=1+r.uniform(-.08,.08); dx,dy=w/2-wrap(X-cx),h/2-wrap(Y-cy); e=np.minimum(dx,dy); on=e>edge; edge=np.where(on,e,edge); idn=np.where(on,r.rand(),idn)
    on=edge>0; t=np.clip(.4*idn+.32*mid+.28*big,0,1); s=mix(*SAND,t); s*=(.72+.28*soft(edge,0,.007))[...,None]*(1+.10*near(edge-.012,.006))[...,None]; layer=level(noise(n,1.3,208,3,None,(.35,3.2))); s*=(.9+.16*layer)[...,None]; c=np.where(on[...,None],s,c*np.clip(.55+.45*soft(-edge,.0,.012),0,1)[...,None])
    hole=np.clip((pits-np.percentile(pits,92))*12,0,1); c*=(1-.34*hole)[...,None]; c*=(.84+.24*fine)[...,None]
    m=level(noise(n,1.55,209,1)); p=.58*m+.24*(1-y*0-np.abs(y-.62))+.18*mid; e=(p-.60)*18; on=soft(e,0,1); pl=mix(*LIME,.5*big+.5*mid)*(.93+.09*fine)[...,None]; crack=np.abs(noise(n,1.35,210,3)-.5); pl*=(1-.5*near(crack,.0022))[...,None]; pl=mix(pl,(150,120,92),np.clip(level(noise(n,1.4,211,1,None,(1,7)))*2.2-1.45,0,1)*.55)
    c=mix(c,pl,on); c*=(1-.5*near(e-.02,.32)*(e<.35))[...,None]; damp=np.clip(level(noise(n,1.6,212,1,None,(1,5)))*2.2-1.4,0,1); c=mix(c,(72,72,64),damp*.42); save(c,'n-africanum')
@picture
def pavimentum():
    """two metres and a half: red mortar with crushed pots in it, and white stones in slanting rows, as in the houses of Kerkouane"""
    n=1024; x,y=grid(n); big,mid,fine=level(noise(n,1.8,221)),level(noise(n,1.1,222,6)),level(noise(n,.35,223,40)); c=mix((112,58,44),(164,92,70),.5*big+.35*mid+.15*fine); r=np.random.RandomState(12)
    im=Image.fromarray(np.clip(c,0,255).astype('uint8')).resize((n*2,n*2)); d=ImageDraw.Draw(im); N=2*n
    def bit(cx,cy,s,a,col):
        q=[(cx+s*(math.cos(a)*u-math.sin(a)*v),cy+s*(math.sin(a)*u+math.cos(a)*v)) for u,v in((-1,-.9),(1.05,-1),(.95,1),(-1,.95))]
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                if -40<cx+ox<N+40 and -40<cy+oy<N+40: d.polygon([(a_+ox,b_+oy) for a_,b_ in q],fill=col)
    for i in range(3400): v=r.rand(); bit(r.rand()*N,r.rand()*N,r.uniform(2,6.5),r.rand()*6,tuple(int(q) for q in((196,120,88) if v<.45 else (92,46,38) if v<.75 else (188,150,118))))
    k=20
    for i in range(k):
        for j in range(k):
            if r.rand()<.09: continue
            cx,cy=((i+.5*(j%2)+.25)/k+r.normal(0,.0035))*N,((j+.5)/k+r.normal(0,.0035))*N; g=r.uniform(.82,1); bit(cx+3,cy+3,14.5,r.normal(.78,.16),(70,38,32)); bit(cx,cy,r.uniform(12,14.5),r.normal(.78,.16),(int(236*g),int(230*g),int(212*g)))
    c=np.asarray(im.resize((n,n),Image.LANCZOS),float); c*=(.86+.2*fine)[...,None]; wear=np.clip(level(noise(n,1.7,224))*3-2.1,0,1); c=mix(c,mix((104,96,84),(142,132,116),mid),wear*.75); crack=np.abs(noise(n,1.4,225,2)-.5); c*=(1-.62*near(crack,.0018))[...,None]; c=mix(c,(58,46,40),np.clip(level(noise(n,1.6,226))*2.3-1.6,0,1)*.45); save(c,'n-pavimentum')
@picture
def island():
    """the floor of the island in the middle, seen from above: rings of red mortar, white stones in circles, two dark bands with a line of waves, and twelve rays. The lines that shine lie where they lay (n-round-glow)"""
    n=1536; x,y=grid(n); x=x*2-1; y=y*2-1; r=np.hypot(x,y); an=(np.arctan2(y,x)/(2*np.pi))%1; big,mid,fine=level(noise(n,1.6,111)),level(noise(n,1.0,112,6)),level(noise(n,.35,113,40)); red=mix((108,56,42),(160,90,68),.5*big+.35*mid+.15*fine); red=mix(red,(198,126,94),np.clip((level(noise(n,.5,114,60))-.86)*9,0,1)*.6)
    stone=lambda k,o,a,b: mix(a,b,np.clip(.5*np.random.RandomState(o).rand(k+1)[np.floor((an*k)%k).astype(int)]+.3*mid+.2*big,0,1)); c=red.copy(); g=np.ones((n,n)); black,white=stone(160,3,(34,38,46),(66,70,78)),(226,218,198)
    for a,b in((.36,.50),(.74,.86)): m=(r>=a)&(r<b); c=np.where(m[...,None],black,c); [None for _ in()]; g*=1-.5*near(r-a,.003)-.5*near(r-b,.003)
    def ring(rad,k,w,l,col=white,o=0.,j=5): # one circle of white stones
        nonlocal c; q=(an*k+o)%k; i=np.floor(q).astype(int); s=np.random.RandomState(j+int(rad*999)); jr,ja,t=s.normal(0,.0012,k),s.normal(0,.05,k),s.uniform(.78,1,k); keep=s.rand(k)>.07; u=np.abs(q-i-.5-ja[i])/k*2*np.pi*np.maximum(r,.02); v=np.abs(r-rad-jr[i]); e=np.minimum(l/2-u,w/2-v); m=soft(e,-.0005,.0012)*keep[i]; g_=near(np.maximum(-e,0),.0022)*keep[i]*(e<0.0005); c=c*(1-.45*g_)[...,None]; c=mix(c,np.asarray(col,float)*t[i][...,None],m)
    for rad in np.arange(.295,.35,.026): ring(rad,int(rad*150),.0085,.0085,o=(rad*77)%1)
    for i,rad in enumerate(np.arange(.53,.735,.034)): ring(rad,int(rad*118),.0095,.0095,o=.5*(i%2))
    for i,rad in enumerate(np.arange(.89,.985,.03)): ring(rad,int(rad*118),.0095,.0095,o=.5*(i%2))
    for rad in(.362,.498,.742,.858): ring(rad,int(rad*430),.010,.0125,(214,204,182))
    for rad,am,k in((.43,.022,20),(.80,.018,36)): # the line of waves, out of white stones
        q=rad+am*np.sin(an*2*np.pi*k); st=wrap(an*rad*520/1.0); w=np.abs(r-q); m=soft(.0062-w,-.0008,.0012)*soft(st,.06,.16); c=mix(c,(232,226,208),m)
    q=wrap(an*12)/12*2*np.pi*r; ray=(r>.52)&(r<.735); m=soft(.0050-q,-.0008,.0012)*ray*soft(wrap(r*62),.06,.16); c=mix(c,(228,220,200),m)
    m=(r>.10)&(r<.28); g*=1-.5*near(np.where((r>.12)&(r<.34),q,9),.006); c*=g[...,None]*(.84+.22*fine)[...,None]; wear=np.clip(level(noise(n,1.7,117))*3-2.25,0,1); c=mix(c,mix((110,98,82),(156,142,120),mid),wear*.7); crack=np.abs(noise(n,1.4,118,2)-.5); c*=(1-.55*near(crack,.0014))[...,None]; c=mix(c,(48,42,38),np.clip(level(noise(n,1.6,116))*2.2-1.5,0,1)*.4); save(c,'n-round')
FADE=lambda c,n,m,seed,much=.5: (lambda a,b,f: mix(c*(.86+.2*f)[...,None],mix((176,150,112),(206,184,146),b),soft(.6*a+.4*b,much,much+.10)))(*(np.asarray(Image.fromarray((level(noise(max(n,m),p,seed+i,l))*255).astype('uint8')).crop((0,0,n,m)),float)/255 for i,(p,l) in enumerate(((1.5,2),(1.1,8),(.4,40)))))
@picture
def gorge():
    """the hollow moulding: standing leaves in four colours, a white line between them; below them a round bar with ribbons"""
    n,m=1024,256; S=3; im=Image.new('RGB',(n*S,m*S),(214,203,178)); d=ImageDraw.Draw(im); col=((150,54,40),(222,212,188),(52,88,112),(222,212,188),(188,138,58),(222,212,188),(74,104,78),(222,212,188)); w=n*S/32
    for i in range(32):
        x0=i*w+w*.07; x1=(i+1)*w-w*.07; y0=22*S; d.rounded_rectangle((x0,y0,x1,208*S),radius=w*.40,fill=(70,58,48)); d.rounded_rectangle((x0+w*.05,y0+w*.06,x1-w*.05,206*S),radius=w*.36,fill=col[i%8])
        if col[i%8][0]>200: d.rounded_rectangle((x0+w*.27,y0+w*.4,x1-w*.27,206*S),radius=w*.18,fill=(158,62,46))
    d.rectangle((0,206*S,n*S,m*S),fill=(196,180,148)); d.rectangle((0,206*S,n*S,210*S),fill=(66,54,44))
    for i in range(64): a=i*n*S/64; d.polygon([(a,212*S),(a+9*S,212*S),(a+1*S,m*S),(a-8*S,m*S)],fill=(150,54,40) if i%2 else (52,88,112))
    d.rectangle((0,0,n*S,16*S),fill=(206,192,162)); d.rectangle((0,15*S,n*S,19*S),fill=(80,66,52)); c=np.asarray(im.resize((n,m),Image.LANCZOS),float); save(FADE(c,n,m,241,.60),'n-gorge')
@picture
def frieze():
    """a painted band, sixteen metres long: warships with their oars out, palms, dolphins, and below them the running wave. Carthage had ships, palms and horses on its coins"""
    n,m=2048,256; S=3; W,H=n*S,m*S; im=Image.new('RGB',(W,H),(216,204,176)); d=ImageDraw.Draw(im); dark,blue,red,och=(58,44,40),(50,84,108),(150,56,42),(186,134,58)
    d.rectangle((0,0,W,9*S),fill=red); d.rectangle((0,13*S,W,16*S),fill=dark); d.rectangle((0,m*S-10*S,W,H),fill=red)
    y0=206*S; d.rectangle((0,y0,W,H-13*S),fill=blue); k=32
    for i in range(k): # the running wave
        cx=(i+.5)*W/k; cy=y0-2*S; R=17*S; pts=[]
        for q in range(60): a=math.pi*1.0+q/59*math.pi*2.6; rr=R*(1-q/59*.80); pts.append((cx+rr*math.cos(a),cy+rr*math.sin(a)*.95))
        d.line(pts,fill=blue,width=6*S,joint='curve'); d.polygon([(cx-W/k*.52,y0+3*S),(cx-R-3*S,cy),(cx-R+4*S,cy+2*S),(cx-R*.2,y0+4*S)],fill=blue)
    def ship(cx,s,flip):
        f=-1 if flip else 1; P=lambda pts:[(cx+f*a*s,(186+b)*S-0*s) if False else (cx+f*a*s,186*S+b*s) for a,b in pts]
        hull=[(-96,-34),(-90,-14),(-70,2),(60,6),(92,2),(112,4),(114,-3),(92,-8),(88,-20),(90,-40),(83,-42),(76,-22),(60,-16),(-60,-16),(-78,-24),(-84,-40)]; d.polygon(P(hull),fill=dark); d.polygon(P([(-82,-10),(76,-10),(76,-6),(-80,-6)]),fill=red); d.line(P([(-90,-32),(-100,-50),(-92,-66),(-78,-66),(-74,-56)]),fill=dark,width=round(7*s),joint='curve')
        for i in range(15): a=-62+i*8.6; d.line(P([(a,-6),(a-15,22)]),fill=dark,width=round(2.4*s))
        d.line(P([(6,-16),(6,-92)]),fill=dark,width=round(4*s)); d.polygon(P([(-34,-88),(46,-88),(42,-40),(6,-34),(-30,-40)]),fill=och); [d.line(P([(q,-87),(q*1.0,-39)]),fill=(150,104,44),width=round(1.6*s)) for q in(-18,6,28)]; e=P([(80,-13)])[0]; d.ellipse((e[0]-6*s,e[1]-4*s,e[0]+6*s,e[1]+4*s),fill=(226,218,196)); d.ellipse((e[0]-2.4*s,e[1]-3*s,e[0]+2.4*s,e[1]+3*s),fill=dark)
    def palm(cx,s):
        d.polygon([(cx-6*s,186*S+18*s),(cx+6*s,186*S+18*s),(cx+3.6*s,186*S-86*s),(cx-3.6*s,186*S-86*s)],fill=red); y=186*S-88*s
        for a in(-168,-140,-112,-90,-68,-40,-12):
            q=math.radians(a); p=[(cx+t*46*s*math.cos(q),y+t*40*s*math.sin(q)+t*t*(30 if abs(math.cos(q))>.3 else 8)*s) for t in np.linspace(0,1,9)]; d.line(p,fill=(62,88,64),width=round(7*s),joint='curve')
            for (a0,b0),(a1,b1) in zip(p[2:],p[3:]): d.line((a0,b0,a0+(a1-a0)*.6,b0+11*s),fill=(62,88,64),width=round(3*s))
        for sg in(-1,1): d.ellipse((cx+sg*9*s-6*s,y+2*s,cx+sg*9*s+6*s,y+20*s),fill=och)
    def dolphin(cx,cy,s,f):
        P=lambda pts:[(cx+f*a*s,cy+b*s) for a,b in pts]; d.polygon(P([(-40,10),(-26,-8),(-6,-18),(14,-16),(30,-4),(42,-2),(30,5),(12,2),(-6,2),(-22,12),(-34,24),(-46,30),(-42,18),(-54,10)]),fill=blue); d.polygon(P([(-4,-17),(4,-30),(12,-16)]),fill=blue); e=P([(24,-4)])[0]; d.ellipse((e[0]-2*s,e[1]-2*s,e[0]+2*s,e[1]+2*s),fill=(226,218,196))
    for i in range(4): c0=(i+.5)*W/4; ship(c0-W*.03,1.55*S,False); palm(c0+W*.085,1.35*S); dolphin(c0+W*.052 if i%2 else c0-W*.105,70*S,1.0*S,1)
    c=np.asarray(im.resize((n,m),Image.LANCZOS),float); save(FADE(c,n,m,251,.615),'n-frieze')
def planks(name='n-planks',painted=True,n=1024):
    """two metres by one: the planks of a ship, some of them out of the painted beams of houses. Pegs hold the joints, and the builders have painted a letter on a plank, so that everybody knew where it goes: aleph, beth, gimel, daleth"""
    x,y=grid(n); rows=8; r=np.random.RandomState(31); row=np.floor(y*rows).astype(int); fy=(y*rows)%1; at=r.uniform(0,1,rows)[row]; cell=((x+at)%1>.5).astype(int); fx=wrap((x+at)*2)/2; grain=np.zeros((n,n)); g1,g2,fine=level(noise(n,1.25,261,2,None,(3.2,.12))),level(noise(n,.9,262,4,None,(2.2,.06))),level(noise(n,.4,263,40))
    for q in range(rows): m=row==q; grain=np.where(m,np.roll(.6*g1+.4*g2,((q*137)%n,(q*211)%n),(1,0)),grain)
    tone=r.rand(rows,2)[row,cell]; c=mix((78,54,36),(146,108,72),np.clip(.62*grain+.38*tone,0,1)); paint=np.array([(150,60,44),(0,0,0),(58,94,114),(0,0,0),(0,0,0),(186,142,70),(0,0,0),(0,0,0),(92,112,84),(0,0,0),(0,0,0),(150,60,44),(0,0,0),(204,192,164),(0,0,0),(0,0,0)],float).reshape(rows,2,3)[row,cell]*.92; has=(paint.sum(-1)>0)&painted; rub=level(.5*level(noise(n,1.3,264,3,None,(1.5,.4)))+.5*grain); c=np.where(has[...,None],mix(c,paint*(.8+.3*grain)[...,None],soft(rub,.34,.5)*.9),c)
    e=np.minimum(np.minimum(fy,1-fy)/rows,fx); c*=(.30+.70*soft(e,.0010,.0052))[...,None]*(1+.10*near(e-.009,.004))[...,None]
    for q in range(rows*2): # two pegs beside each joint
        yy=(q//2+(.13 if q%2 else .87))/rows
        for k in range(8): d=np.hypot(wrap(x-(k+.5*(q//2%2)+.2)/8),wrap(y-yy)); c=mix(c,(168,132,92),soft(.0062-d,0,.0016)*.85); c*=(1-.5*near(d-.0070,.0016))[...,None]
    im=Image.new('L',(n*2,n*2)); d=ImageDraw.Draw(im); L={'aleph':[((.9,.05),(.1,.5),(.95,.72)),((.62,-.05),(.55,1.0))],'beth':[((.72,.98),(.60,.62),(.62,.06),(.28,.12),(.24,.42),(.62,.46)),((.72,.98),(.30,1.0))],'gimel':[((.72,1.0),(.62,.04),(.22,.40))],'daleth':[((.66,1.0),(.62,.04),(.18,.44),(.64,.50))]}
    for (_,ls),(cx,cy) in zip(L.items() if painted else (),((.80,.0+.5/8),(.42,2.5/8),(.66,4.5/8),(.30,6.5/8))):
        for l in ls: d.line([((cx+(a-.5)*.075)*2*n,(cy+(b-.5)*.088)*2*n) for a,b in l],fill=255,width=17,joint='curve')
    l=np.asarray(im.resize((n,n),Image.LANCZOS),float)/255; c=mix(c,(226,216,192),l*soft(rub,.18,.4)*.88); c*=(.86+.2*fine)[...,None]; save(c,name)
@picture
def ships(): planks()
@picture
def boards(): planks('n-boards',False,512)
@picture
def stucco():
    """white plaster on turned columns, and the yellow stone where it has come off"""
    n=512; x,y=grid(n); big,mid,fine=level(noise(n,1.7,271)),level(noise(n,1.1,272,5)),level(noise(n,.4,273,30)); p=mix(*LIME,.5*big+.5*mid); s=mix(*SAND,.6*mid+.4*fine)*.86; e=(level(noise(n,1.5,274,2))-.36)*16; c=mix(s,p,soft(e,0,1)); c*=(1-.42*near(e-.02,.3)*(e<.35))[...,None]*(.88+.16*fine)[...,None]; crack=np.abs(noise(n,1.35,275,3)-.5); c*=(1-.4*near(crack,.0024))[...,None]; c=mix(c,(128,104,80),np.clip(level(noise(n,1.4,276,1,None,(1,7)))*2.2-1.4,0,1)*.5); save(c,'n-stucco')
@picture
def bronze():
    n=512; a,b,f=level(noise(n,1.5,281)),level(noise(n,.8,282,6)),level(noise(n,.3,283,20)); c=mix((92,64,34),(178,130,66),.6*b+.4*f); green=mix((58,112,96),(128,176,150),.5*b+.5*f); t=soft(.62*a+.38*b,.40,.62); c=mix(c,green,t*.92); c*=(.86+.2*f)[...,None]; save(c,'n-bronze')
@picture
def shipeye():
    """the eye of a ship"""
    n,m=256,128; S=4; im=Image.new('RGBA',(n*S,m*S),(226,216,190,0)); d=ImageDraw.Draw(im); up=[(18+q*2.2*1.0,64-50*math.sin(math.pi*q/100)**.8) for q in range(101)]; lo=[(18+q*2.2,64+36*math.sin(math.pi*q/100)**1.1) for q in range(100,-1,-1)]; P=[(a*S,b*S) for a,b in up+lo]; d.polygon(P,fill=(230,222,200,255)); d.line(P+[P[0]],fill=(44,34,32,255),width=9*S,joint='curve')
    for r,c in((34,(44,34,32)),(29,(52,92,120)),(15,(30,26,28))): d.ellipse(((128-r)*S,(58-r)*S,(128+r)*S,(58+r)*S),fill=c+(255,))
    d.line([(a*S,(b-15)*S) for a,b in up[8:92]],fill=(150,54,40,255),width=6*S,joint='curve'); a=np.asarray(im.resize((n,m),Image.LANCZOS),float).copy(); w=np.asarray(Image.fromarray((level(noise(256,1.2,291,3))*255).astype('uint8')).crop((0,0,n,m)),float)/255; a[...,3]*=soft(w,.10,.26); a[...,:3]*=(.8+.25*w)[...,None]; save(a,'n-shipeye','RGBA')
@picture
def shaft():
    """light that falls through a round hole with rain in it: bright above, soft at both sides, in streaks"""
    n,m=256,512; y,x=np.mgrid[0:m,0:n]; u=(x/(n-1)-.5)*2; v=y/(m-1); w=.30+.20*v; side=np.clip(1-(np.abs(u)/w/1.55)**2,0,1)**1.6; r=np.random.RandomState(4); st=np.zeros(n)
    for _ in range(26): st+=r.uniform(.2,1)*near(np.linspace(-1,1,n)-r.uniform(-.5,.5),r.uniform(.01,.05))
    st=st/st.max(); a=side*(.62+.38*st[np.clip(((u/(w/.40))*.5+.5)*(n-1),0,n-1).astype(int)])*(1-.78*v**.8)*soft(v,-.02,.04)*soft(1-v,0,.12); save(np.dstack([a*255]*3),'n-shaft')
