"""python3 -I texs.py: surfaces of the new chapter, drawn by a program: concrete of a service tunnel, painted iron, plates, boards of a building site, old stone, the floor of the hall. All of
them go on without a seam. The brightness is also the height: dark is deep."""
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
O='/home/user/meshy-work/g8'
def noise(n,power=1.8,seed=0,low=1,high=None,stretch=(1,1)):
    """noise that fits to itself at the edges, between 0 and 1"""
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f*stretch[0],f*stretch[1]); q=np.hypot(fx,fy); q[0,0]=1
    a=q**-power; a[q<low]=0
    if high: a[q>high]=0
    z=np.fft.ifft2(np.fft.fft2(r.randn(n,n))*a).real; z-=z.min(); return z/z.max()
def level(z,lo=2,hi=98): a,b=np.percentile(z,[lo,hi]); return np.clip((z-a)/(b-a),0,1)
def mix(a,b,t): t=t[...,None]; return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def save(a,name,q=None): Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGB').save(f'{O}/{name}.png'); print(name,a.shape)
def grid(n): y,x=np.mgrid[0:n,0:n]; return x/n,y/n
def near(d,w): return np.exp(-(d/w)**2)
def wrap(d): return np.abs((d+.5)%1-.5)
# --- concrete that was poured in boards, wet and old
n=1024; x,y=grid(n); big,mid,fine=level(noise(n,1.9,1)),level(noise(n,1.2,2,4)),level(noise(n,.35,3,30)); run=level(noise(n,1.4,4,1,None,(1,9)))
c=mix((92,94,94),(140,139,133),.55*big+.45*mid); c*= (.86+.2*fine)[...,None]
boards=np.minimum.reduce([wrap(y*4-.0)/4,np.ones_like(y)]); c*=(1-.38*near(boards,.0022))[...,None]; joint=wrap(x*2+.25)/2; c*=(1-.5*near(joint,.002))[...,None]
stain=np.clip(run*1.7-.75,0,1)*np.clip(1.2-((y*1)%1)*1.1,0,1); c=mix(c,(54,52,46),stain*.65); rust=np.clip(level(noise(n,1.6,5,1,None,(1,7)))*2.6-1.95,0,1); c=mix(c,(120,74,44),rust*.55)
pits=noise(n,.2,6,60); c*=(1-.45*(pits>np.percentile(pits,99.3)))[...,None]
for by in np.arange(8)/8+1/16: # the holes of the ties
    for bx in (0.125,.625): c*=(1-.6*near(np.hypot(wrap(x-bx),wrap(y-by)),.006))[...,None] if int(by*8)%3==0 else 1
save(c,'n-concrete')
# --- painted iron: paint over rust, rubbed at the edges
def iron(name,paint,seed,n=512,flake=.62,bands=0):
    x,y=grid(n); a,b,f=level(noise(n,1.5,seed)),level(noise(n,.8,seed+1,6)),level(noise(n,.3,seed+2,20)); r=mix((62,36,24),(132,78,42),b); p=mix(np.array(paint)*.72,np.array(paint)*1.12,.6*a+.4*f); t=1/(1+np.exp(-((.62*a+.38*b)-flake)*34)); c=mix(p,r,t)
    edge=np.clip(1-np.abs((.62*a+.38*b)-flake)*30,0,1); c=mix(c,(188,182,168),edge*.22); drip=level(noise(n,1.5,seed+3,1,None,(1,8))); c=mix(c,(58,40,30),np.clip(drip*2-1.2,0,1)*.5); c*=(.9+.16*f)[...,None]
    if bands:
        d=wrap(y*bands)/bands; c*=(1-.4*near(d,.004))[...,None]
    save(c,name)
iron('n-pipe',(66,104,98),11); iron('n-iron',(74,78,86),21,flake=.7); iron('n-red',(138,44,34),31,flake=.72); iron('n-yellow',(196,146,40),41,flake=.78)
# --- a steel plate with a tread
n=512; x,y=grid(n); a,f=level(noise(n,1.4,51)),level(noise(n,.3,52,20)); c=mix((58,62,68),(104,108,112),.6*a+.4*f); m=np.zeros((n,n))
for i in range(8):
    for j in range(8):
        cx,cy=(i+.5)/8,(j+.5)/8; s=1 if (i+j)%2 else -1; u,v=(x-cx),(y-cy); p,q=(u+s*v)*.7071,(u-s*v)*.7071; m=np.maximum(m,np.clip(1-((p/.046)**2+(q/.012)**2),0,1)**.5)
c*=(.82+.75*m)[...,None]; c=mix(c,(104,64,38),np.clip(level(noise(n,1.5,53))*2.4-1.7,0,1)*.6); save(c,'n-plate')
# --- corrugated walls of a site hut, and a fence
n=512; x,y=grid(n); a,f=level(noise(n,1.5,61)),level(noise(n,.3,62,20)); w=.5+.5*np.sin(x*2*np.pi*12); c=mix((44,84,104),(66,116,138),.6*a+.4*f)*(.62+.5*w)[...,None]; c=mix(c,(116,70,42),np.clip(level(noise(n,1.6,63,1,None,(1,6)))*2.4-1.65,0,1)*.7); save(c,'n-hut')
# --- the board of a barrier: red and white, dirty
h,w=128,512; y,x=np.mgrid[0:h,0:w]; s=((x+y*1.0)/64)%2<1; c=np.where(s[...,None],(188,40,30),(226,222,210)).astype(float); q=np.resize(level(noise(512,1.4,71))[:128],(h,w)); c*=(.7+.34*q)[...,None]; c=mix(c,(70,60,50),np.clip(np.resize(level(noise(512,1.2,72,3))[:128],(h,w))*2.2-1.6,0,1)*.7); save(c,'n-board')
# --- the old stone of the hall: large blocks, no two of the same colour, worn, with salt and damp
def blocks(name,rows,cols,a,b,seed,gap=.0035,n=1024,moss=0):
    x,y=grid(n); r=np.random.RandomState(seed); row=np.floor(y*rows).astype(int); off=np.where(row%2,.5,0); cx=np.floor((x*cols+off)%cols).astype(int); k=r.rand(rows,cols+1); tone=k[row,cx]
    u,v=np.minimum((x*cols+off)%1,1-(x*cols+off)%1)/cols,np.minimum((y*rows)%1,1-(y*rows)%1)/rows; warp=(noise(n,1.6,seed+1,2)-.5)*.010; d=np.minimum(u,v)+warp; big,mid,fine=level(noise(n,1.7,seed+2)),level(noise(n,1.1,seed+3,5)),level(noise(n,.35,seed+4,30))
    c=mix(a,b,np.clip(.45*tone+.3*mid+.25*big,0,1)); c*=(.8+.28*fine)[...,None]; c*=np.clip((d+.001)/gap,.28,1)[...,None]; c*=(1+.12*near(d-gap*1.8,gap*.9))[...,None]
    chips=noise(n,.8,seed+5,10); c*=(1-.4*np.clip((chips-np.percentile(chips,96))*14,0,1))[...,None]; salt=np.clip(level(noise(n,1.5,seed+6))*2.6-2.0,0,1); c=mix(c,(206,200,184),salt*.5); damp=np.clip(level(noise(n,1.6,seed+7,1,None,(1,4)))*2.2-1.35,0,1); c=mix(c,np.array(a)*.5,damp*.65)
    if moss: c=mix(c,(58,72,54),np.clip(level(noise(n,1.3,seed+8))*2.4-1.7,0,1)*moss)
    save(c,name)
blocks('n-stone',6,3,(108,98,84),(170,156,132),81); blocks('n-dark',5,3,(62,62,64),(106,102,96),91,moss=.4); blocks('n-paved',5,5,(92,86,78),(150,138,120),101,gap=.004)
# --- the round floor in the middle: rings of stone, the joints between them, and one line of waves. Seen from above, the middle is the middle
n=1536; x,y=grid(n); x=x*2-1; y=y*2-1; r=np.hypot(x,y); an=(np.arctan2(y,x)/(2*np.pi))%1; s=np.random.RandomState(7); c=np.zeros((n,n,3)); g=np.full((n,n),1.); edges=[0,.10,.22,.36,.50,.62,.74,.86,.97,1.6]
big,mid,fine=level(noise(n,1.6,111)),level(noise(n,1.0,112,6)),level(noise(n,.35,113,40))
for i,(a,b) in enumerate(zip(edges,edges[1:])):
    m=(r>=a)&(r<b); k=[1,6,10,16,22,28,34,40,46][i]; cell=np.floor((an*k+(i%2)*.5)%k).astype(int); tone=s.rand(k+1)[cell]; side=wrap(an*k+(i%2)*.5)/k*2*np.pi*np.maximum(r,.02); dd=np.minimum(np.minimum(r-a,b-r),side if k>1 else 9)
    base=mix((96,88,76),(158,144,120),np.clip(.5*tone+.3*mid+.2*big,0,1)) if i not in(3,7) else mix((56,60,66),(92,94,96),np.clip(.5*tone+.3*mid+.2*big,0,1)); c=np.where(m[...,None],base,c); g=np.where(m,np.clip(dd/.0042,.25,1),g)
wave=np.abs(r-(.43+.022*np.sin(an*2*np.pi*20))); c=mix(c,(196,178,140),near(wave,.0055)*.8); wave=np.abs(r-(.80+.018*np.sin(an*2*np.pi*36))); c=mix(c,(196,178,140),near(wave,.005)*.7)
for q in range(12): # twelve lines of light run from the middle outwards
    a=wrap(an*12)/12*2*np.pi*r
g*=1-.55*near(np.where((r>.12)&(r<.34),a,9),.006); c*=g[...,None]*(.8+.28*fine)[...,None]; chips=noise(n,.8,115,10); c*=(1-.4*np.clip((chips-np.percentile(chips,96))*14,0,1))[...,None]; c=mix(c,(44,42,40),np.clip(level(noise(n,1.6,116))*2.2-1.45,0,1)*.5); save(c,'n-round')
# --- the same rings, only what shines: the grooves in which the light runs
glow=near(np.where((r>.12)&(r<.34),a,9),.008)+near(np.abs(r-.36),.006)+near(np.abs(r-(.43+.022*np.sin(an*2*np.pi*20))),.006)*.9+near(np.abs(r-.86),.005)+near(np.abs(r-(.80+.018*np.sin(an*2*np.pi*36))),.005)*.7+near(np.abs(r-.10),.006)
soft=np.asarray(Image.fromarray((np.clip(glow,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)),float)/255; e=np.clip(glow+soft*1.3,0,1); save(np.dstack([e*120,e*225,e*255]),'n-round-glow')
# --- the night over the city: the clouds of the evening picture, in the colours of the night, with the light of the town below
im=Image.open('/tmp/sky-evening.png').convert('RGB') if __import__('os').path.exists('/tmp/sky-evening.png') else None
if im:
    a=np.asarray(im,float)/255; l=a.mean(2); h=np.linspace(0,1,a.shape[0])[:,None]; l=np.clip((l-l.min())/(np.percentile(l,99.5)-l.min()),0,1); tex=l-np.asarray(Image.fromarray((l*255).astype('uint8')).filter(ImageFilter.GaussianBlur(60)),float)/255
    base=mix((9,13,28),(27,36,62),np.broadcast_to(h**1.6,l.shape)); base=base*(1+1.9*np.clip(tex,-.35,.5))[...,None]; town=np.clip((h-.55)/.45,0,1)**2.2; base=base+np.broadcast_to(town,l.shape)[...,None]*np.array((52,34,24))*(1+1.2*np.clip(tex,-.4,.6))[...,None]; save(base,'n-sky')
