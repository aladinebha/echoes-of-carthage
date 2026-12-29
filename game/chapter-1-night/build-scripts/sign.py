"""python3 -I sign.py: the sign on the first shard, three short strokes and a long one, like steps down to a line of water, and the page of the notebook on which somebody has drawn it"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=open('/root/r32scripts/night/texs.py').read().split('# --- concrete')[0]; exec(src)
def strokes(n,k=1.0,shake=0,seed=1):
    """the sign as lines, 0 to 1 over the picture: a ring that is open at one place, in it three short strokes and a long one below them, and under all that the line of water. (Not upright: four upright strokes, the last one tall, can be read as a holy word.)"""
    g=np.random.RandomState(seed); L=[]; w=lambda: g.randn()*shake
    a=np.radians(np.linspace(-62,242,60)); L.append([(.5+.33*np.cos(q)+w(),.47-.33*np.sin(q)*1.0+w()) for q in a])
    for y in(.245,.325,.405): L.append([(.435+w(),y+w()),(.565+w(),y+w())])
    L.append([(.315+w(),.49+w()),(.685+w(),.49+w())])
    L.append([(.27+.0575*i+w(),(.585 if i%2 else .645)+w()) for i in range(9)]); return L
def draw(n,lines,width,blur=0,over=4):
    im=Image.new('L',(n*over,n*over)); d=ImageDraw.Draw(im)
    for l in lines:
        p=[(x*n*over,y*n*over) for x,y in l]; d.line(p,fill=255,width=int(width*over),joint='curve')
        for x,y in(p[0],p[-1]): r=width*over/2; d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    im=im.resize((n,n),Image.LANCZOS); return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)) if blur else im)/255.
n=512; x,y=grid(n)
# --- fired clay, old, with the sign cut into it before it was fired
a,b,f=level(noise(n,1.7,71)),level(noise(n,1.0,72,5)),level(noise(n,.3,73,30)); c=mix((126,66,42),(186,112,74),.55*a+.45*b); c=mix(c,(206,170,132),np.clip(b*1.7-1.05,0,1)*.6); c*=(.86+.22*f)[...,None]
lines=strokes(n); cut=draw(n,lines,15,1.6); rim=np.clip(draw(n,lines,25,3)-cut,0,1); c=mix(c,(52,26,18),cut*.92); c=mix(c,(224,168,126),rim*.42)
edge=np.minimum.reduce([x,1-x,y,1-y]); c=mix(c,(92,52,38),np.clip(1-edge/.05,0,1)*.7); save(c,'n-clay')
q=draw(n,lines,11,2.2)+.45*draw(n,lines,24,12); Image.fromarray((np.clip(q,0,1)[...,None]*np.array([150,236,255])).astype('uint8')).save(O+'/n-clay-glow.png')
# --- two pages of a notebook: the left one empty, on the right one the shard, drawn with a pencil and measured. No writing: nobody can read this one yet
g=np.random.RandomState(9); w,h=1024,512; X,Y=np.meshgrid(np.arange(w)/w,np.arange(h)/h); big=np.concatenate([level(noise(512,1.8,81)),level(noise(512,1.8,82))],1); fine=np.concatenate([level(noise(512,.3,83,30)),level(noise(512,.3,84,30))],1)
p=mix((214,200,170),(240,232,212),.35+.65*big); p*=(.95+.07*fine)[...,None]
for i in range(18): t=np.exp(-((Y-(.075+.05*i))/.0016)**2); p=mix(p,(150,170,190),t*.5)
gut=np.abs(X-.5); p*=(1-.5*np.exp(-gut/.012)-.12*np.exp(-gut/.06))[...,None]; stain=np.exp(-((np.hypot((X-.16)*2,Y-.72)-.13)/.008)**2)*.5+np.exp(-(np.hypot((X-.16)*2,Y-.72)/.12)**4)*.12; p=mix(p,(150,112,74),stain*.8)
im=Image.new('L',(w*3,h*3)); d=ImageDraw.Draw(im); P=lambda x,y:((512+x*512)*3,y*512*3)
def pencil(pts,width=2.2,tone=200,times=2):
    for k in range(times): q=[P(x+g.randn()*.0022,y+g.randn()*.0022) for x,y in pts]; d.line(q,fill=int(tone*(1 if k==0 else .6)),width=int(width*3),joint='curve')
K=lambda l,s=.86,ox=.07,oy=.06: [(ox+x*s,oy+y*s) for x,y in l]
for l in strokes(n,shake=.0025,seed=4): pencil(K(l),3.4,235,3)
out=[(.5+(.42+.03*np.sin(5*q)+.02*np.sin(9*q+1))*np.cos(q),.5+(.43+.025*np.sin(4*q+2)+.018*np.sin(11*q))*np.sin(q)) for q in np.linspace(0,2*np.pi,90)]; pencil(K(out),2.0,190)
for i in range(26): # hatching along the lower right edge
    q=-.2+i*.05; a=(.5+.40*np.cos(q),.5+.41*np.sin(q)); pencil(K([a,(a[0]-.055,a[1]+.02)]),1.2,120,1)
for a,b in(((.05,.965),(.95,.965)),((.975,.08),(.975,.92))): # how wide, how high
    pencil([a,b],1.4,170,1); dx,dy=b[0]-a[0],b[1]-a[1]
    for s in(a,b): pencil([(s[0]-.012*(dy>0),s[1]-.012*(dx>0)),(s[0]+.012*(dy>0),s[1]+.012*(dx>0))],1.4,170,1)
# the left page: a coast, and along it six times the ring, each with a letter; the last one is struck out
Q=lambda x,y:(x-1.0,y); G={'H':[[(0,0),(0,1)],[(.7,0),(.7,1)],[(0,.5),(.7,.5)]],'L':[[(0,0),(0,1),(.6,1)]],'M':[[(0,1),(0,0),(.4,.55),(.8,0),(.8,1)]],'S':[[(.65,.12),(.35,0),(.05,.16),(.12,.4),(.55,.58),(.65,.82),(.35,1),(0,.88)]],'A':[[(0,1),(.35,0),(.7,1)],[(.14,.62),(.56,.62)]],'N':[[(0,1),(0,0),(.65,1),(.65,0)]]}
coast=[(.60,.05),(.55,.12),(.60,.2),(.70,.25),(.79,.22),(.76,.31),(.67,.36),(.63,.45),(.70,.54),(.78,.60),(.76,.69),(.67,.75),(.60,.84),(.64,.95)]; pencil([Q(*q) for q in coast],2.4,170)
for (cx,cy),l in(((.58,.30),'H'),((.82,.40),'L'),((.30,.44),'M'),((.86,.76),'S'),((.42,.68),'A'),((.24,.18),'N')):
    r=.052; pencil([Q(cx+r*np.cos(t),cy+r*np.sin(t)) for t in np.linspace(-.9,4.7,30)],2.6,225)
    for z in(-.022,-.004,.014): pencil([Q(cx-.016,cy+z),Q(cx+.016,cy+z)],1.6,190,1)
    pencil([Q(cx-.03,cy+.031),Q(cx+.03,cy+.031)],1.8,200,1)
    for part in G[l]: pencil([Q(cx+.075+a*.062,cy-.045+b*.085) for a,b in part],3.0,240,3)
    if l=='N': pencil([Q(cx-.075,cy+.065),Q(cx+.14,cy-.06)],3.2,240,3); pencil([Q(cx-.07,cy-.06),Q(cx+.13,cy+.06)],3.0,230,2)
ink=np.asarray(im.resize((w,h),Image.LANCZOS))/255.; p=mix(p,(62,60,66),ink*(.7+.3*fine)); save(p,'n-page')
Image.fromarray(np.concatenate([np.asarray(Image.open(O+'/n-clay.png')),np.asarray(Image.open(O+'/n-clay-glow.png')),np.asarray(Image.open(O+'/n-page.png'))],1)).save('/tmp/gy/sign.jpg')
