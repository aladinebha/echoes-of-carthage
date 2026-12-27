"""Pictures for the church and what lies below, all computed: python3 -I skin.py"""
import numpy as np
from PIL import Image
O='/home/user/meshy-work/g7/';N=1024;rng=np.random.default_rng(5)
def noise(low,high,power=1.0,n=N,stretch=(1,1)):
    """repeats without a seam; waves between low and high times across"""
    f=np.fft.fftfreq(n)*n;r=np.hypot(f[:,None]*stretch[0],f[None]*stretch[1]);a=np.where((r>=low)&(r<=high),1/np.maximum(r,1)**power,0);q=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*a).real;return (q-q.mean())/q.std()
def save(name,a,size=1024): Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((size,size),Image.LANCZOS).save(O+name+'.png');print(name)
col=lambda c,k:np.array(c,float)[None,None]*k[...,None]
y,x=np.mgrid[0:N,0:N]/N
def blocks(rows,cols,joint,shift=.5,jitter=.0):
    """0 in the joints, 1 on the stones, and a number for each stone"""
    r=np.floor(y*rows).astype(int);cx=x*cols+shift*(r%2);c=np.floor(cx).astype(int)%cols;fy=y*rows-r;fx=cx-np.floor(cx)
    d=np.minimum(np.minimum(fx,1-fx)/cols,np.minimum(fy,1-fy)/rows);d=d+noise(8,60,.8)*joint*.18;return np.clip((d-joint*.4)/(joint*.8),0,1),(r*37+c*91)%64
rnd=rng.random(64)
big,mid,fine=noise(1,6,1.2),noise(6,40,1),noise(60,400,.4)
# pale limestone in courses, 2 m
m,i=blocks(5,2,.007);t=.93+.10*(rnd[i]-.5)+.035*big+.03*mid+.022*fine;t=t*(.62+.38*m);warm=(rnd[(i+9)%64]-.5)
a=col((222,205,174),t);a[...,2]*=1+.06*warm;save('limestone',a)
# plaster, 3 m
save('plaster',col((226,214,192),.94+.04*big+.02*mid+.012*fine))
# floor of the church, 2 m: pale and grey-green squares on their corners, with a dark band
u,v=(x+y)*2,(x-y)*2;chk=((np.floor(u)+np.floor(v)).astype(int)%2).astype(float);du=np.minimum(np.minimum(u%1,1-u%1),np.minimum(v%1,1-v%1));vein=np.exp(-np.abs(noise(2,24,1.3))*9)
a=col((226,217,200),.93+.03*big+.02*fine-.10*vein)*chk[...,None]+col((104,112,104),.95+.05*big+.03*fine+.12*vein)*(1-chk[...,None]);a*=(.6+.4*np.clip(du/.014,0,1))[...,None];save('floor',a)
# slabs of the vaults, 2.4 m
m,i=blocks(3,2,.008,.37);t=.9+.14*(rnd[i]-.5)+.06*big+.05*mid+.04*fine;save('slabs',col((178,165,141),t*(.5+.5*m)))
# rock of the caves, 4 m: layers and cracks
wave=noise(1,5,1.3);lay=np.sin(2*np.pi*(6*y+.35*wave))*.5+np.sin(2*np.pi*(17*y+.6*wave+.2*mid))*.3;crack=np.exp(-np.abs(noise(3,30,1.2)+.3*mid)*14)
save('rock',col((190,168,134),.80+.07*lay+.08*big+.07*mid+.05*fine-.15*crack))
# wood, 1 m: planks along the picture
p=np.floor(x*5).astype(int);j=np.minimum(x*5%1,1-x*5%1);g=noise(4,300,.9,stretch=(6,1));save('wood',col((116,78,48),(.85+.2*(rnd[p]-.5)+.12*g)*(.5+.5*np.clip(j/.03,0,1))),512)
# gold in small stones, 1.5 m
c=40;ix,iy=np.floor(x*c).astype(int),np.floor(y*c).astype(int);r2=rng.random((c,c));q=r2[iy,ix];d=np.minimum(np.minimum(x*c%1,1-x*c%1),np.minimum(y*c%1,1-y*c%1));e=np.clip(d/.1,0,1)
star=((ix%8==4)&(iy%8==4))|((ix%8==3)&(iy%8==4))|((ix%8==5)&(iy%8==4))|((ix%8==4)&(iy%8==3))|((ix%8==4)&(iy%8==5))
a=col((206,160,78),.8+.35*q);a[star]=(np.array((58,84,120.))*(.8+.35*q[star])[:,None]);save('gold',a*(.45+.55*e)[...,None],512)
# windows: leaded panes, one window for the whole picture. No figures, only pattern
def window():
    gx,gy=x*4,y*7;dx=np.abs((gx%1)-.5)+np.abs((gy%1)-.5);k=(np.floor(gx)+2*np.floor(gy)).astype(int);C=np.array([(70,96,170),(120,70,150),(196,150,70),(60,130,140)],float)
    inner=dx<.42;a=np.where(inner[...,None],C[k%4],C[(k+1)%4]*.62);lead=(np.abs(dx-.42)<.035)|(np.abs((gx%1)-.5)>.47)|(np.abs((gy%1)-.5)>.475);a=a*(.86+.12*mid)[...,None];a[lead]=(10,10,14)
    dome=np.where(y<.25,np.hypot((x-.5)*2,(y-.25)/.25)>.97,np.abs(x-.5)>.485)|(y>.985);a[dome]=(10,10,14);return a
save('glass',window(),512)
# a wall that carries names: lines cut into plaques. They are strokes, no letters of anybody
a=col((214,200,172),.93+.04*big+.02*fine);ink=np.zeros((N,N));k=0
for r in range(4):
    for s in range(3):
        x0,y0=s/3+.03,r/4+.035;w,h=1/3-.06,1/4-.07;on=(x>x0)&(x<x0+w)&(y>y0)&(y<y0+h);edge=on&~((x>x0+.006)&(x<x0+w-.006)&(y>y0+.006)&(y<y0+h-.006));a[on]*=1.05;ink=np.maximum(ink,edge*.6)
        for l in range(3+(k%2)):
            yy=y0+.04+l*.034;xx=x0+.03
            while xx<x0+w*(.62+.3*rng.random()):
                lw=.006+.006*rng.random();kind=rng.integers(3);sl=(rng.random()-.5)*.9
                stroke=(np.abs((x-xx)-sl*(y-yy)*(kind!=0))<.0016)&(np.abs(y-yy)<.011);ink=np.maximum(ink,stroke*1.);xx+=lw+(.012 if rng.random()<.15 else .004)
        k+=1
save('names',a*(1-.55*ink)[...,None])
save('metal',col((150,112,66),.85+.12*noise(3,200,.8)),256)
# light in water, 2 m: bright lines that meet
def lines(a,b): return np.exp(-np.abs(noise(a,b,1.1))*3.2)
w=lines(2,6)*.6+lines(3,9)*.5;w=(w-w.min())/np.ptp(w);save('water',np.array((18,74,92.))[None,None]*(.55+.45*w[...,None])+np.array((150,205,190.))[None,None]*(w[...,None]**2.2),512)
# the round water of the basin, soft at its edge
d=np.hypot(x-.5,y-.5);al=np.clip((.47-d)/.05,0,1);Image.fromarray(np.dstack([np.full((N,N,3),255.),al*255]).astype('uint8')).resize((512,512),Image.LANCZOS).save(O+'pool.png')
