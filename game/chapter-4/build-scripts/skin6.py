"""python3 -I skin6.py: bricks of the vaults, dark cobbles, wall tiles, a painted door with black nails, white lime wash"""
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
O='/home/user/meshy-work/g7/';N=1024;rng=np.random.default_rng(21);pi=np.pi
def noise(lo,hi,p=1.,st=(1,1)):
    f=np.fft.fftfreq(N)*N;r=np.hypot(f[:,None]*st[0],f[None]*st[1]);a=np.where((r>=lo)&(r<=hi),1/np.maximum(r,1)**p,0);q=np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*a).real;return (q-q.mean())/q.std()
def save(n,a,s=1024): Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((s,s),Image.LANCZOS).save(O+n+'.png');print(n)
y,x=np.mgrid[0:N,0:N]/N;big,mid,fine=noise(1,6,1.2),noise(6,40,1.),noise(60,400,.4)
def rows(r,c,joint,wob=.0,shift=.5):
    Y=y*r+wob*noise(2,9,1.2);X=x*c+shift*(np.floor(Y).astype(int)%2)+wob*noise(2,9,1.2);i,j=np.floor(Y).astype(int)%r,np.floor(X).astype(int)%c;fx,fy=X%1,Y%1;d=np.minimum(np.minimum(fx,1-fx)/c,np.minimum(fy,1-fy)/r)+noise(20,120,.7)*joint*.22;return np.clip((d-joint*.4)/(joint*.9),0,1),(i*37+j*91+i*j)%97
R=rng.random(97)
# thin hard bricks laid on edge, uneven, from ochre to grey and red: 2 m
m,i=rows(24,7,.0055,.035);t=.80+.34*(R[i]-.5)+.07*big+.07*mid+.05*fine;C=np.array([(168,140,102),(152,126,94),(180,156,120),(148,108,84),(138,126,106)],float)[(R[(i*3+5)%97]*4.99).astype(int)]
save('p-brick',C*t[...,None]*(.42+.58*m)[...,None]+(1-m)[...,None]*np.array((58,50,40.)))
# worn dark cobbles, wet looking: 2.6 m
m,i=rows(7,5,.011,.07,.43);wear=np.clip(.5+.5*mid,0,1);t=.75+.45*(R[i]-.5)+.12*big+.10*fine+.25*wear*m;save('p-cobble',np.array((74,75,80.))[None,None]*t[...,None]*(.35+.65*m)[...,None]+(1-m)[...,None]*np.array((34,30,26.)))
# painted tiles, 4 by 4 to a picture, blue, green and ochre on white: 1.2 m
k=4;u,v=(x*k)%1-.5,(y*k)%1-.5;r=np.hypot(u,v);a=np.arctan2(v,u);W=np.array((232,230,220.));A=np.broadcast_to(W,(N,N,3)).copy()
def put(w,c): A[w]=c
B=(38,74,132);G=(70,128,104);Y_=(206,152,58)
put(np.abs(r-.46-.03*np.cos(8*a))<.018,B);put((r<.34+.05*np.cos(8*a))&(r>.27+.05*np.cos(8*a)),B);put(r<.17+.05*np.cos(8*a+pi),G);put(r<.07,Y_);cr=np.hypot(np.abs(u)-.5,np.abs(v)-.5);put(cr<.2+.03*np.cos(8*np.arctan2(np.abs(v)-.5,np.abs(u)-.5)),Y_);put(cr<.12,B);put(cr<.06,W)
j=np.minimum(.5-np.abs(u),.5-np.abs(v));g=np.random.default_rng(3).random((k,k))[(y*k).astype(int),(x*k).astype(int)];A=A*(.86+.12*g+.03*fine)[...,None];A[j<.012]=(150,142,126);save('p-tile',A,512)
# a painted door with two leaves: pale paint to be coloured, black nails in stars, crescents left out, circles and arches
I=Image.new('L',(N,N),226);d=ImageDraw.Draw(I);nail=lambda X,Y,q=7:(d.ellipse((X-q-2,Y-q+2,X+q+3,Y+q+5),fill=150),d.ellipse((X-q,Y-q,X+q,Y+q),fill=20))
for e in(0,1):
    c=N*(.25+.5*e);d.rectangle((e*512+14,14,e*512+497,1009),outline=176,width=5)
    for q in range(5): d.line((e*512+q*102+52,0,e*512+q*102+52,N),fill=206,width=3)
    for X in np.linspace(c-205,c+205,12): nail(X,46);nail(X,978)
    for Y in np.linspace(46,978,24): nail(c-205,Y);nail(c+205,Y)
    for Y,q in((215,120),(500,120),(790,120)):
        for h in range(26): nail(c+q*np.cos(h*pi/13),Y+q*np.sin(h*pi/13),6)
        for h in range(16): w=q*(.62 if h%2 else .34);nail(c+w*np.cos(h*pi/8),Y+w*np.sin(h*pi/8),6)
        nail(c,Y,9)
        for sx in(-1,1):
            for sy in(-1,1): [nail(c+sx*(110+22*h),Y+sy*(128-14*h),5) for h in range(4)]
d.line((512,0,512,N),fill=60,width=8);a=np.asarray(I,float)*(1+.04*mid+.02*fine)*(1-.10*np.clip(noise(3,120,.9,(.14,1))-.8,0,1));save('p-studs',np.stack([a,a,a],-1),512)
# white lime wash, thick and uneven: 3 m
save('p-lime',np.array((236,236,232.))[None,None]*(.965+.012*big+.010*mid+.010*fine-.05*np.clip(np.exp(-np.abs(noise(2,14,1.3))*30),0,1))[...,None],512)
# a lattice of turned wood, to be coloured: 1 m
k=14;u,v=(x*k)%1-.5,(y*k)%1-.5;d1=np.minimum(np.abs((x*k+y*k)%1-.5),np.abs((x*k-y*k)%1-.5));knob=np.hypot(u,v)<.27;bar=(d1<.13)|knob;q=np.where(bar,.92+.08*mid,.16)*np.where(knob,1.06,1.);fr=np.maximum(np.abs(x-.5),np.abs(y-.5))>.465;fr|=np.abs(x-.5)<.014;fr|=np.abs(y-.62)<.018;q=np.where(fr,1.0+.03*fine,q);save('p-lattice',np.stack([q*236]*3,-1),512)
# pale worn setts of the village street: 2.4 m
m,i=rows(8,7,.012,.05,.5);t=.86+.22*(R[i]-.5)+.06*big+.05*fine+.03*mid;save('p-setts',np.array((198,192,180.))[None,None]*t[...,None]*(.45+.55*m)[...,None]+(1-m)[...,None]*np.array((40,38,34.)))
