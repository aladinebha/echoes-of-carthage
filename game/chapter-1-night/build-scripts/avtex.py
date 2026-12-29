"""python3 -I avtex.py [name …]: surfaces of the real avenue: its granite slabs, the sandstone of the old gate, cane, the plan of the metro, the name of the stop"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
WANT=sys.argv[1:]; sys.argv=sys.argv[:1]
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
O='/home/user/meshy-work/g8'
def noise(n,power=1.8,seed=0,low=1,high=None,stretch=(1,1)):
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f*stretch[0],f*stretch[1]); q=np.hypot(fx,fy); q[0,0]=1; a=q**-power; a[q<low]=0
    if high: a[q>high]=0
    z=np.fft.ifft2(np.fft.fft2(r.randn(n,n))*a).real; z-=z.min(); return z/z.max()
def level(z,lo=2,hi=98): a,b=np.percentile(z,[lo,hi]); return np.clip((z-a)/(b-a),0,1)
def mix(a,b,t): t=np.asarray(t)[...,None]; return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def save(a,name): Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGB').save(f'{O}/{name}.png',optimize=True); print(name,a.shape)
def grid(n): y,x=np.mgrid[0:n,0:n]; return (x+.5)/n,(y+.5)/n
def near(d,w): return np.exp(-(d/w)**2)
def on(n): return not WANT or n in WANT
F='/usr/share/fonts/truetype/dejavu/'
if on('n-slabs'):
    # 4.8 metres of the promenade: slabs of pale granite, 80 by 60 centimetres, and every 2.4 metres a line of small black stones
    n=1024; x,y=grid(n); M=4.8; X,Y=x*M,y*M; r=np.random.RandomState(5); band=.12
    v=Y%2.4; line=v<band; v2=(v-band)/(2.4-band)*4; row=np.floor(v2).astype(int)+4*np.floor(Y/2.4).astype(int); fy=(v2%1)*(2.4-band)/4; hy=(2.4-band)/4; off=(row%2)*.4; col=np.floor((X+off)/.8).astype(int)%6; fx=(X+off)%.8; d=np.minimum(np.minimum(fx,.8-fx),np.minimum(fy,hy-fy))
    tone=r.rand(8,6)[row%8,col]; warm=r.rand(8,6)[row%8,(col+2)%6]; big,mid,fine,grain=level(noise(n,1.8,1)),level(noise(n,1.1,2,5)),level(noise(n,.35,3,40)),noise(n,.05,4,160)
    c=mix((128,127,125),(184,181,175),.62*tone+.2*mid+.18*big); c*=mix((1,1,1),(1.03,.985,.93),warm); c*=(.88+.17*fine)[...,None]; speck=level(grain,1,99); c*=(1-.16*(speck>.82)+.08*(speck<.16))[...,None]
    c*=np.clip(.34+.66*(d/.007),.34,1)[...,None]; c*=(1+.06*near(d-.016,.008))[...,None]
    cx=np.floor(X/.12).astype(int); s=np.minimum(np.minimum(X%.12,.12-X%.12),np.minimum(v,band-v)); k=r.rand(41)[cx%41]; b=mix((44,45,48),(78,78,80),.7*k+.3*fine); b*=np.clip(.3+.7*(s/.010),.3,1)[...,None]; c=np.where(line[...,None],b,c)
    dirt=np.clip(level(noise(n,1.5,6))*2.2-1.35,0,1); c=mix(c,(74,70,64),dirt*.34); gum=noise(n,.9,7,14); c*=(1-.26*np.clip((gum-np.percentile(gum,98.6))*26,0,1))[...,None]; save(c,'n-slabs')
if on('n-sand'):
    # the sandstone of Bab el Bhar: blocks of 60 by 33 centimetres, 3 metres to a picture
    n=1024; x,y=grid(n); r=np.random.RandomState(9); rows,cols=9,5; row=np.floor(y*rows).astype(int); off=np.where(row%2,.5,0); cx=np.floor((x*cols+off)%cols).astype(int); tone=r.rand(rows,cols+1)[row,cx]; hue=r.rand(rows,cols+1)[(row+3)%rows,cx]
    u,v=np.minimum((x*cols+off)%1,1-(x*cols+off)%1)/cols,np.minimum((y*rows)%1,1-(y*rows)%1)/rows; warp=(noise(n,1.6,2,2)-.5)*.006; d=np.minimum(u,v)+warp; big,mid,fine=level(noise(n,1.7,3)),level(noise(n,1.1,4,5)),level(noise(n,.35,5,30))
    c=mix((158,128,88),(214,188,142),.5*tone+.3*mid+.2*big); c*=mix((1.02,.97,.9),(.98,1.0,1.03),hue); c*=(.84+.22*fine)[...,None]; c*=np.clip((d+.0006)/.0026,.5,1)[...,None]; pits=noise(n,.7,6,12); c*=(1-.42*np.clip((pits-np.percentile(pits,95))*16,0,1))[...,None]; run=np.clip(level(noise(n,1.5,7,1,None,(1,8)))*2.1-1.25,0,1); c=mix(c,(92,80,62),run*.5); save(c,'n-sand')
if on('n-cane'):
    n=256; x,y=grid(n); k=16; a=np.sin(x*2*np.pi*k); b=np.sin(y*2*np.pi*k); over=(np.floor(x*k)+np.floor(y*k))%2<1; h=np.where(over,np.abs(a),np.abs(b)); f=level(noise(n,.6,1,6)); c=mix((92,62,34),(206,158,98),.25+.6*h+.15*f); hole=(np.abs(a)<.22)&(np.abs(b)<.22); c*=np.where(hole,.3,1)[...,None]; save(c,'n-cane')
if on('n-cloth'):
    n=256; x,y=grid(n); f=level(noise(n,.4,1,20)); g=level(noise(n,1.6,2)); c=np.full((n,n,3),232.)*(.9+.08*f+.06*g)[...,None]; c*=(1-.1*near(np.minimum(x,1-x),.012))[...,None]; save(c,'n-cloth')
if on('n-plan'):
    # what hangs in the shelter: the name of the stop, its lines, and the stops before and after it, as they are on the map
    W=H=768; I=Image.new('RGB',(W,H),(236,240,236)); d=ImageDraw.Draw(I); b=lambda s:ImageFont.truetype(F+'DejaVuSans-Bold.ttf',s); t=lambda s:ImageFont.truetype(F+'DejaVuSans.ttf',s); G=(18,104,70)
    d.rectangle((0,0,W,196),fill=G); d.text((W-44,58),'ابن رشيق',font=b(72),fill='white',anchor='rm',direction='rtl'); d.text((44,140),'Ibn Rachiq',font=b(62),fill='white',anchor='lm')
    for i,(n,c) in enumerate(((2,(206,40,48)),(3,(232,140,24)),(4,(40,92,176)),(5,(120,60,140)))): x=96+i*112; d.ellipse((x-44,236,x+44,324),fill=c); d.text((x,280),str(n),font=b(54),fill='white',anchor='mm')
    y=470; d.line((84,y,W-84,y),fill=G,width=16); S=((84,'برشلونة','Barcelone'),(W/2,'ابن رشيق','Ibn Rachiq'),(W-84,'الجمهورية','République'))
    for i,(x,a,f) in enumerate(S):
        k=26 if i==1 else 18; d.ellipse((x-k,y-k,x+k,y+k),fill='white',outline=G,width=9); A='l' if i==0 else 'm' if i==1 else 'r'; X=x-34 if i==0 else x if i==1 else x+34; d.text((X,y-58),a,font=b(34),fill=(20,30,26),anchor=A+'m',direction='rtl'); d.text((X,y+60),f,font=(b if i==1 else t)(27),fill=(20,30,26),anchor=A+'m')
    d.rectangle((44,590,W-44,592),fill=(150,160,152)); d.text((W-44,632),'المترو الخفيف',font=b(40),fill=G,anchor='rm',direction='rtl'); d.text((44,632),'Métro léger',font=b(36),fill=G,anchor='lm'); d.text((44,700),'Tunis',font=t(34),fill=(60,70,64),anchor='lm'); d.text((W-44,700),'تونس',font=t(38),fill=(60,70,64),anchor='rm',direction='rtl')
    I.resize((512,512),Image.LANCZOS).save(O+'/n-plan.png',optimize=True); print('n-plan')
if on('n-stopname'):
    W,H=1024,332; I=Image.new('RGB',(W,H),(14,92,62)); d=ImageDraw.Draw(I); b=lambda s:ImageFont.truetype(F+'DejaVuSans-Bold.ttf',s); d.rectangle((14,14,W-15,H-15),outline=(232,240,232),width=6); d.text((W/2,104),'ابن رشيق',font=b(112),fill='white',anchor='mm',direction='rtl'); d.text((W/2,238),'Ibn Rachiq',font=b(92),fill='white',anchor='mm'); I.resize((512,166),Image.LANCZOS).save(O+'/n-stopname.png',optimize=True); print('n-stopname')
if on('n-front'):
    # the fronts of Avenue de France above its arcades: 12 metres wide, three floors of 3.6 metres and a cornice, with tall windows, shutters and iron balconies; twice: by day light, and what shines
    n=1024; r=np.random.RandomState(21); W,H=n,n; I=Image.new('RGB',(W,H),(214,208,196)); g=Image.new('RGB',(W,H),(0,0,0)); d,q=ImageDraw.Draw(I),ImageDraw.Draw(g); P=W/12; fl=3.6*P
    lit={(0,1),(1,3),(2,0)}
    for k in range(3):
        top=H-(k+1)*fl
        for i in range(4):
            x=(i+.5)*3*P; w,h=1.25*P,2.45*P; y1=H-k*fl-.35*P; y0=y1-h; d.rectangle((x-w/2-.16*P,y0-.2*P,x+w/2+.16*P,y1),fill=(232,227,216)); d.rectangle((x-w/2-.26*P,y0-.34*P,x+w/2+.26*P,y0-.2*P),fill=(240,236,226))
            on_=(k,i) in lit; d.rectangle((x-w/2,y0,x+w/2,y1),fill=(74,60,40) if on_ else (26,32,44))
            if on_: q.rectangle((x-w/2,y0,x+w/2,y1),fill=(255,186,98)); [q.rectangle((x-w/2+a*w-2,y0,x-w/2+a*w+2,y1),fill=(60,36,14)) for a in(.5,)]; q.rectangle((x-w/2,y0+h*.3-2,x+w/2,y0+h*.3+2),fill=(60,36,14))
            d.rectangle((x-2,y0,x+2,y1),fill=(206,200,186)); d.rectangle((x-w/2,y0+h*.3-2,x+w/2,y0+h*.3+2),fill=(206,200,186))
            for s in(-1,1): # shutters, blue as in the street
                a=x+s*(w/2+.32*P); shut=r.rand()<.25
                if not on_ or True:
                    d.rectangle((a-.29*P,y0,a+.29*P,y1),fill=(56,92,128)); [d.line((a-.24*P,y0+j*7,a+.24*P,y0+j*7),fill=(40,68,98),width=2) for j in range(2,int(h/7)-1)]
            d.rectangle((x-1.05*P,y1,x+1.05*P,y1+.16*P),fill=(226,220,208)); d.rectangle((x-1.05*P,y1+.16*P,x+1.05*P,y1+.2*P),fill=(120,114,104))
            for j in range(15): bx=x-1.0*P+j*2.0*P/14; d.line((bx,y1-.95*P,bx,y1),fill=(24,26,30),width=3)
            for yy in(y1-.95*P,y1-.5*P): d.line((x-1.02*P,yy,x+1.02*P,yy),fill=(24,26,30),width=4)
        d.rectangle((0,top-.1*P,W,top+.02*P),fill=(236,231,220)); d.rectangle((0,top+.02*P,W,top+.06*P),fill=(132,126,114))
    a=np.asarray(I,float); f=level(noise(n,.4,1,20)); big=level(noise(n,1.6,2)); run=np.clip(level(noise(n,1.5,3,1,None,(1,9)))*2-1.15,0,1); a*=(.86+.08*f+.1*big)[...,None]; a=mix(a,(108,100,88),run*.42); save(a,'n-front'); gl=np.asarray(g,float); gl+=np.asarray(g.filter(ImageFilter.GaussianBlur(14)),float)*.35; save(gl,'n-front-glow')
if on('n-shop'):
    # a shop at night: a door and a window with shelves, light behind them. Nothing is written on it
    W,H=384,512; r=np.random.RandomState(3); I=Image.new('RGB',(W,H),(52,36,26)); g=Image.new('RGB',(W,H),0); d,q=ImageDraw.Draw(I),ImageDraw.Draw(g)
    def pane(x0,y0,x1,y1,k):
        for y in range(y0,y1): t=(y-y0)/(y1-y0); c=(int(255*k),int((196-46*t)*k),int((118-54*t)*k)); q.line((x0,y,x1,y),fill=c); d.line((x0,y,x1,y),fill=(int(120*k),int(86*k),int(50*k)))
    pane(20,96,246,404,.85); pane(20,24,246,84,.6); pane(268,96,364,470,.62); pane(268,24,364,84,.5)
    for y in (196,276,356): [z.rectangle((26,y,240,y+5),fill=f) for z,f in((q,(70,40,18)),(d,(60,40,24)))]
    for y in (196,276,356):
        x=32
        while x<230:
            w,h=r.randint(8,22),r.randint(20,58); c=[(150,60,40),(70,110,120),(190,150,80),(90,120,70),(210,190,160)][r.randint(5)]; k=.5+.5*r.rand(); q.rectangle((x,y-h,x+w,y),fill=tuple(int(v*k*.75) for v in c)); d.rectangle((x,y-h,x+w,y),fill=tuple(int(v*.6) for v in c)); x+=w+r.randint(3,12)
    q.rectangle((314,96,318,470),fill=0); d.rectangle((314,96,318,470),fill=(52,36,26)); q.ellipse((330,290,340,300),fill=(255,220,150)); a=np.asarray(I,float)*(.85+.2*np.resize(level(noise(512,1.2,4)),(H,512))[:,:W])[...,None]; save(a,'n-shop'); G=np.asarray(g,float)+np.asarray(g.filter(ImageFilter.GaussianBlur(10)),float)*.25; save(G,'n-shop-glow')
if on('n-grille'):
    n=256; x,y=grid(n); w=.5+.5*np.cos(y*2*np.pi*22); f=level(noise(n,.4,1,16)); b=level(noise(n,1.6,2)); c=mix((78,82,86),(128,132,134),.5*b+.4*f)*(.5+.6*w)[...,None]; c=mix(c,(104,70,46),np.clip(level(noise(n,1.5,3,1,None,(1,6)))*2.2-1.5,0,1)*.6); c*=np.where((y<.06)|(np.minimum(x,1-x)<.025),.45,1)[...,None]; save(c,'n-grille')
