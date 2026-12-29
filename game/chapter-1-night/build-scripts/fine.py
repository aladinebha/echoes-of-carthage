"""python3 -I fine.py: the fine pictures that are laid over the large ones where somebody comes close (`detail` of a texture): plaster, stone, cut stone in courses, ground.
Grey, without large marks, and they go on without a seam. The brightness is also the height."""
import numpy as np
from PIL import Image
O='/home/user/meshy-work/g8'
def noise(n,power,seed,low=1,high=None,stretch=(1,1),turn=0):
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f,f); c,s=np.cos(turn),np.sin(turn); q=np.hypot((fx*c+fy*s)*stretch[0],(fy*c-fx*s)*stretch[1]); q[0,0]=1
    a=q**-power; a[q<low]=0
    if high: a[q>high]=0
    z=np.fft.ifft2(np.fft.fft2(r.randn(n,n))*a).real; return z/z.std()
def grid(n): y,x=np.mgrid[0:n,0:n]; return (x+.5)/n,(y+.5)/n
def wrap(d): return np.abs((d+.5)%1-.5)
def save(z,name,middle=.6,levels=48):
    """around its middle, in few steps, so that the file stays small"""
    z=np.clip(z-z.mean()+middle,.02,.98); g=np.round(z*(levels-1))/(levels-1)*255; Image.fromarray(g.astype('uint8'),'L').save(f'{O}/{name}.png',optimize=True); import os; print(name,g.shape,os.path.getsize(f'{O}/{name}.png')//1024,'KB','middle',round(g.mean()/255,2),'spread',round(g.std()/255,3))
def dots(n,count,seed,r,much):
    """small round hollows"""
    R=np.random.RandomState(seed); x,y=grid(n); z=np.zeros((n,n))
    for _ in range(count):
        a,b,q=R.rand(),R.rand(),R.uniform(*r)/n; w=int(q*n*3)+2; i=(np.arange(-w,w+1)+int(b*n))%n; j=(np.arange(-w,w+1)+int(a*n))%n; I,J=np.ix_(i,j); d=np.hypot(wrap(x[I,J]-a),wrap(y[I,J]-b)); z[I,J]=np.maximum(z[I,J],np.clip(1.35-d/q,0,1)*R.uniform(.5,1))
    return z*much
def crack(n,seed,steps,much,wide=.9):
    R=np.random.RandomState(seed); x,y=R.rand()*n,R.rand()*n; a=R.rand()*6.28; z=np.zeros((n,n))
    for k in range(steps):
        a+=R.normal(0,.22); x+=np.cos(a); y+=np.sin(a); q=wide*min(1,8*min(k,steps-k)/steps)
        for dx in (-1,0,1):
            for dy in (-1,0,1): i,j=int(y+dy)%n,int(x+dx)%n; z[i,j]=max(z[i,j],np.clip(1.2-np.hypot(int(x+dx)-x+.0,int(y+dy)-y+.0)/max(q,.3),0,1))
    return z*much
# --- plaster: the strokes of the float, grain, a few pits and hair cracks. 1.3 metres
n=512; z=.05*noise(n,.3,1,30)+.02*noise(n,.9,4,9,50)+sum(.02*noise(n,.7,60+i,14,110,(1,4),a) for i,a in enumerate((.3,-.5,1.1,-1.3,.8,-.1)))
z-=dots(n,260,5,(1.0,2.6),.28)+crack(n,6,420,.2)+crack(n,8,240,.2); save(z,'n-fine-plaster')
# --- stone that was worked with a chisel: strokes, grain, pores. 1.2 metres
z=.05*noise(n,.35,11,24)+.05*noise(n,.7,12,16,120,(1,7),.9)+.035*noise(n,1.1,13,4,30); p=noise(n,.8,14,22,110); z-=.26*np.clip((p-1.5)*1.2,0,1)+dots(n,120,15,(1.2,3.4),.25); save(z,'n-fine-stone')
# --- cut stone in courses of 30 centimetres, laid without much of a joint; every block has its own strokes and its own shade. 2.4 metres
n=1024; R=np.random.RandomState(21); x,y=grid(n); z=np.zeros((n,n)); way=[.028*noise(n,.6,30+i,20,240,(1,7),t) for i,t in enumerate((.5,-.6,1.1,-1.2,.1))]; grain=.045*noise(n,.35,40,40)+.028*noise(n,1.1,41,5,40); pores=noise(n,.8,42,40,220); edge=.0011*noise(n,1.0,43,8,80)
for row in range(8):
    cuts=np.cumsum(R.uniform(.62,1.35,5 if row%2 else 4)); cuts=(cuts/cuts[-1]+R.rand())%1; cuts.sort(); band=(y*8).astype(int)==row; dy=np.minimum(y*8-row,row+1-y*8)/8+edge
    k=np.searchsorted(cuts,x)%len(cuts); dx=np.min([wrap(x-c) for c in cuts],0)+edge
    d=np.minimum(dx,dy); shade=R.uniform(-.075,.075,len(cuts)); w=R.randint(0,5,len(cuts)); s=np.choose(w[k],way); rim=np.clip(1-(d-.0022)/.0052,0,1)*.09; joint=np.clip(1.6-d/.0017,0,1)
    z=np.where(band,(shade[k]+s+grain+rim*(d>.0022))*(1-joint)-.36*joint,z)
z-=.24*np.clip((pores-1.6)*1.3,0,1); save(z,'n-fine-ashlar')
# --- ground: small stones that are held together by something dark. 0.9 metres
n=512; x,y=grid(n); q=np.random.RandomState(52).rand(5200,2).astype('f4'); r=np.random.RandomState(51).uniform(.007,.017,len(q)); keep=np.ones(len(q),bool)
for i in range(len(q)):
    if keep[i]: far=np.hypot(wrap(q[i+1:,0]-q[i,0]),wrap(q[i+1:,1]-q[i,1])); keep[i+1:]&=far>r[i]
q=q[keep]; D=np.zeros((n*n,2),'f4'); I=np.zeros(n*n,int); X,Y=x.ravel().astype('f4'),y.ravel().astype('f4')
for a in range(0,n*n,8192): d=np.hypot(wrap(X[a:a+8192,None]-q[None,:,0]),wrap(Y[a:a+8192,None]-q[None,:,1])); I[a:a+8192]=d.argmin(1); D[a:a+8192]=np.partition(d,1,1)[:,:2]
gap=(D[:,1]-D[:,0]).reshape(n,n); own=np.random.RandomState(53).normal(0,.085,len(q))[I].reshape(n,n)
z=own+.04*noise(n,.3,54,40)-.2*np.clip(1-gap/.0042,0,1)+.02*noise(n,1.1,55,3,20); save(z,'n-fine-ground')
