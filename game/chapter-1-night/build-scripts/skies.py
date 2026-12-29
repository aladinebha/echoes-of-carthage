"""python3 -I skies.py: the night over Tunis as a program sees it. A layer of clouds at one height, looked at from the street: the moon shines through its thin places, the lamps of the town colour it from below,
and the lake to the east stays dark. n-sky is that; in n-sky-red something under Bab el Bhar has begun to light the clouds, too. West is in the middle, as in the dome"""
import numpy as np
from PIL import Image
def map_coordinates(f,at,order=1,mode=''):
    y,x=np.broadcast_arrays(*at); a,b=np.floor(y).astype(int),np.floor(x).astype(int); q,p=(y-a).astype('float32'),(x-b).astype('float32'); n=len(f); q,p=q*q*(3-2*q),p*p*(3-2*p); g=lambda i,j:f[i%n,j%n]
    return (g(a,b)*(1-p)+g(a,b+1)*p)*(1-q)+(g(a+1,b)*(1-p)+g(a+1,b+1)*p)*q
def gaussian_filter(a,r):
    k=np.exp(-.5*(np.arange(-3,4)/r)**2); k/=k.sum()
    for ax in(0,1): a=sum(w*np.roll(a,i-3,ax) for i,w in enumerate(k))
    return a
O='/home/user/meshy-work/g8'; W,H=4096,1024
def field(n,power,seed,low=1):
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f,f); q=np.hypot(fx,fy); q[0,0]=1; a=q**-power; a[q<low]=0; z=np.fft.ifft2(np.fft.fft2(r.randn(n,n))*a).real; z-=z.mean(); return (z/z.std()).astype('float32')
n=2048; big,fine,wa,wb,thin=field(n,1.75,3,3),field(n,1.25,5,24),field(n,2.1,7,2),field(n,2.1,8,2),field(n,1.5,9,4)
get=lambda f,x,y:map_coordinates(f,[(y*n)%n,(x*n)%n],order=1,mode='grid-wrap')
u=(np.arange(W)+.5)/W; v=(np.arange(H)+.5)/H; el=np.radians(90-97*v)[:,None]; az=2*np.pi*(u-.5)[None]
dx,dy,dz=-np.cos(el)*np.sin(az),np.sin(el)*np.ones_like(az),np.cos(el)*np.cos(az)
def way(x,y,z): q=np.array([x,y,z],float); return q/np.linalg.norm(q)
def around(d): return dx*d[0]+dy*d[1]+dz*d[2]
MOON=way(-.36,.46,-.81); s=1/(np.maximum(dy,0)+.115); px,pz=dx*s*.055,dz*s*.055 # the layer bends down to the horizon
def clouds(ox=0,oz=0,k=1.):
    x,z=px+ox,pz+oz; a=x+.018*get(wa,x*1.3,z*1.3); b=z+.018*get(wb,x*1.3,z*1.3); near=np.clip(1.25-s*.13,0.12,1) # far away the small parts melt into each other
    return .78*get(big,a*.9,b*1.25)+.42*near*k*get(fine,a*1.1,b*1.3)+.3*get(thin,a*2.2,b*.8)
smooth=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
d=clouds(); low=smooth(-.5,2.5,np.degrees(el)); dens=smooth(-.75,.75,d)*low; mx,mz=MOON[0],MOON[2]; toward=smooth(-.75,.75,clouds(mx*.006,mz*.006)); edge=np.clip(dens-toward,-.4,.6) # the side that is turned to the moon
def col(*c): return np.array(c,float)
def paint(name,red):
    up=np.clip(np.degrees(el)/90,0,1); far=np.exp(-np.maximum(np.degrees(el),0)/9.)
    sky=col(7,12,30)*(1-up[...,None])+col(4,7,20)*up[...,None]+far[...,None]*col(20,22,36); sky=np.broadcast_to(sky,(H,W,3)).copy()
    # stars, few of them: it is a city
    r=np.random.RandomState(4); st=np.zeros((H,W)); k=900; e=np.degrees(np.arcsin(r.rand(k)*.97+.03)); st[((90-e)/97*H).astype(int),r.randint(0,W,k)]=r.rand(k)**4*230+25; st=gaussian_filter(st,.75)*3.0; sky+=(st*np.clip(1-far*1.4,0,1))[...,None]*col(.9,.95,1)
    m=np.arccos(np.clip(around(MOON),-1,1)); R=np.radians(.95); disc=smooth(R*1.06,R*.95,m); sea=np.clip(.86+.16*get(thin,px*1.0+dx*3,pz+dy*3),.6,1); sky+=(disc*sea)[...,None]*col(250,244,226)
    halo=(np.exp(-m/.035)*.9+np.exp(-m/.16)*.42+np.exp(-m/.5)*.13); sky+=halo[...,None]*col(74,88,120)
    # the town below: strongest over its middle in the west, weakest over the lake in the east
    west=.5+.5*dz/np.maximum(np.cos(el),.05); town=(.42+.58*west)*(.30+.9*np.exp(-np.maximum(np.degrees(el),0)/24)); thick=smooth(-.2,2.1,d); lumps=smooth(-1.3,1.7,get(fine,px*1.9,pz*2.1)*.8+get(thin,px*3,pz*3)*.6); under=(.18+.82*thick)*(.35+.9*lumps)
    c=col(16,20,38)+town[...,None]*col(118,72,44)*(.12+1.45*under)[...,None]; c=c+(np.exp(-m/.33)*.9+.16)[...,None]*np.clip(.35+1.5*edge,0,1.4)[...,None]*col(120,134,168)*(1-.75*thick)[...,None]
    c+=np.exp(-m/.09)[...,None]*(1-dens)[...,None]*col(150,146,150)
    if red:
        g=np.arccos(np.clip(around(way(0,.10,1)),-1,1)); h=np.exp(-g/.62); near=np.exp(-g/.20); c=c*(1-.55*h[...,None])+h[...,None]*col(172,26,34)*(.08+1.7*under)[...,None]+near[...,None]*col(150,52,30)*(.15+1.5*under)[...,None]; c+=((1-h)*.5)[...,None]*col(34,8,30)*under[...,None]; sky+=h[...,None]*col(56,6,18)
    a=(dens*.97)[...,None]; out=sky*(1-a)+c*a
    haze=np.exp(-np.maximum(np.degrees(el)+1,0)/5.5)[...,None]; out=out*(1-haze*.6)+haze*.6*((col(74,52,42)*(.45+.55*west)[...,None]) if not red else (col(74,52,42)*(.45+.55*west)[...,None]*(1-h[...,None])+h[...,None]*col(160,34,30)))
    out=255*(1-np.exp(-out/215)); out+=np.random.RandomState(1).rand(H,W,1)*1.2-.6; im=Image.fromarray(np.clip(out,0,255).astype('uint8')); im.save(f'{O}/{name}.png'); im.resize((2048,512)).save(f'/tmp/gy/sky/{name}.jpg',quality=88)
paint('n-sky',False); paint('n-sky-red',True); print('moon',MOON)
# a picture may have 2048 x 2048 points: the west half lies above the east half, and the dome knows it
import sys,math
for name in('n-sky','n-sky-red'):
    a=Image.open(f'{O}/{name}.png'); b=Image.new('RGB',(2048,2048)); b.paste(a.crop((1024,0,3072,1024)),(0,0)); e=Image.new('RGB',(2048,1024)); e.paste(a.crop((3072,0,4096,1024)),(0,0)); e.paste(a.crop((0,0,1024,1024)),(1024,0)); b.paste(e,(0,1024)); b.save(f'{O}/{name}.png',optimize=True)
P,T,I=[],[],[]; el=[-7,-3,0,3,7,12,18,26,36,48,62,76,90]; nu=32
for half in(0,1):
    base=len(P)
    for e in el:
        for i in range(nu+1):
            a=(-.5+i/nu)*math.pi+half*math.pi; r=math.cos(math.radians(e)); P.append((-r*math.sin(a)*900,math.sin(math.radians(e))*900,r*math.cos(a)*900)); T.append((min(max(i/nu,.5/2048),1-.5/2048),half*.5+min(max((1-(e+7)/97)*.5,1/2048),.5-1/2048)))
    for j in range(len(el)-1):
        for i in range(nu): k=base+j*(nu+1)+i; I+=[k,k+1,k+nu+2,k,k+nu+2,k+nu+1]
sys.path.insert(0,'/root/r32scripts/echo7'); import shape; shape.O=O+'/'; P=np.array(P); shape.glb('night-dome',P,np.tile(np.array([0,1.,0]),(len(P),1)),np.array(T),np.ones((len(P),3)),np.array(I))
