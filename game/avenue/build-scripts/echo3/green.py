"""Pictures for what grows and what is of iron: leaves, bark, palm; lattice of the tower, its clock, lamps. And the grounds, root, concrete, long windows, sky."""
from PIL import Image,ImageFilter,ImageDraw,ImageFont
import numpy as np,math
T='/home/user/meshy-work/tex/';O='/home/user/meshy-work/g4/'
F=lambda im:np.asarray(im).astype(np.float32);I=lambda a:Image.fromarray(np.clip(a,0,255).astype(np.uint8));P=lambda n:Image.open(T+f'x-{n}.png').convert('RGB')
def cut(im,lo=150,hi=205):
    a=F(im);sat=a.max(2)-a.min(2);v=a.min(2);al=np.clip((hi-v)/(hi-lo),0,1);al=np.maximum(al,np.clip((sat-26)/20,0,1));return np.dstack([a,al*255])
def fill(rgba): # colour of the leaves also beside them, so that no white edge is seen
    c=rgba[...,:3];m=(rgba[...,3:]>200).astype(np.float32);x=c*m
    for s in(2,4,8,16,32):
        n=F(I(x).filter(ImageFilter.GaussianBlur(s)));w=np.asarray(Image.fromarray((m[...,0]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)[...,None]/255;x=np.where(m>0,x,n/np.maximum(w,.02)*(w>.02));m=np.maximum(m,(w>.02).astype(np.float32))
    return np.dstack([np.clip(x,0,255),rgba[...,3]])
if __name__=='__main__':
    leaf=I(fill(cut(P('leaf'))));leaf=leaf.crop(leaf.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
    S=1024;c=Image.new('RGBA',(S,S),(30,52,26,0));r=np.random.default_rng(2)
    for k in range(92):
        a=k*2.4+r.uniform(-.3,.3);sc=r.uniform(.2,.3);l=leaf.resize((int(leaf.width*sc),int(leaf.height*sc)),Image.LANCZOS)
        if r.random()<.5:l=l.transpose(Image.FLIP_LEFT_RIGHT)
        l=l.rotate(math.degrees(a)+r.uniform(-25,25),expand=True,resample=Image.BICUBIC);d=math.sqrt(r.random())*(.40-.24*k/92)*S;g=F(l);gm=g[...,:3].mean(2,keepdims=True);g[...,:3]=(gm+(g[...,:3]-gm)*.74)*(.42+.62*k/92)*np.array([1.05,1.,.88]);l=I(g);c.alpha_composite(l,(int(S/2+math.sin(a)*d-l.width/2) if S/2+math.sin(a)*d-l.width/2>0 else 0,int(S/2+math.cos(a)*d-l.height/2) if S/2+math.cos(a)*d-l.height/2>0 else 0))
    yy,xx=np.mgrid[0:S,0:S]-S/2;rr=np.hypot(xx,yy)/(S/2);a=F(c);a[...,3]*=np.clip((1.0-rr)/.06,0,1);k=fill(a);k[...,:3]=k[...,:3]*1.12+4
    # x 0..512 leaves, 512..768 bark, below the palm
    G=Image.new('RGBA',(1024,1024),(40,60,36,0));q=I(k).resize((512,512),Image.LANCZOS);v=np.asarray(q).copy();v[...,3]=np.clip(v[...,3].astype(int)*1.35,0,255);G.paste(Image.fromarray(v),(0,0));q2=q.rotate(118,resample=Image.BICUBIC);v=np.asarray(q2).copy();v[...,3]=np.clip(v[...,3].astype(int)*1.35,0,255);v[...,:3]=np.where(v[...,3:]==0,(34,52,28),v[...,:3]);G.paste(Image.fromarray(v),(0,512))
    b=F(P('bark').resize((512,512)));m=b.mean(2,keepdims=True);b=(m+(b-m)*.6)*np.array([1.12,1.04,.95]);G.paste(I(b).crop((0,0,300,512)).resize((256,512)).convert('RGBA'),(512,0))
    f=fill(cut(P('frond').crop((30,150,1360,610)),120,175));f=I(f).resize((512,176),Image.LANCZOS);v=np.asarray(f).copy();v[...,3]=np.clip(v[...,3].astype(int)*1.7,0,255);v[...,:3]=np.clip(v[...,:3]*np.array([.82,.95,.72]),0,255);G.paste(Image.fromarray(v),(512,512))
    pb=b[:,300:]*np.array([.72,.62,.52]);row=(np.arange(512)%64)/64;pb=pb*(.55+.6*row)[:,None,None];G.paste(I(pb).resize((256,512)).convert('RGBA'),(768,0))
    gr=np.random.default_rng(3);g=np.zeros((256,512,3),np.float32)+np.array([52,66,34]);n=F(I(gr.integers(0,255,(256,512))).filter(ImageFilter.GaussianBlur(1)))[...,None];n2=F(I(gr.integers(0,255,(32,64))).resize((512,256),Image.BICUBIC))[...,None];g=g*(.45+n/255*1.1)*(.7+n2/255*.6);G.paste(I(g).convert('RGBA'),(512,768))
    G.save(O+'green.png')
    # ---- iron: a lattice of stars that one sees through, the clock, plain iron, lamp glass
    N=1024;L=Image.new('L',(N,N),0);d=ImageDraw.Draw(L);H=Image.new('L',(N,N),0);e=ImageDraw.Draw(H)
    def star(cx,cy,R):
        for q in range(2):
            z=[(cx+R*math.cos(i*3*math.pi/4+q*math.pi/8*0+math.pi/8*q),cy+R*math.sin(i*3*math.pi/4+math.pi/8*q)) for i in range(9)];d.line(z,fill=255,width=30,joint='curve');e.line(z,fill=255,width=9)
        d.ellipse((cx-R*.4,cy-R*.4,cx+R*.4,cy+R*.4),outline=255,width=26);e.ellipse((cx-R*.38,cy-R*.38,cx+R*.38,cy+R*.38),outline=255,width=8)
    for cx in(0,512,1024):
        for cy in(0,512,1024): star(cx,cy,262)
    for cx in(256,768):
        for cy in(256,768): star(cx,cy,205)
    l=F(L.resize((512,512),Image.LANCZOS));h=F(H.resize((512,512),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8)));rg=np.random.default_rng(7);no=rg.normal(0,1,(512,512,1));br=np.array([66,56,48.]);col=br*(1+.12*no)+h[...,None]*np.array([.36,.3,.22]);col=np.where(l[...,None]>10,col,br*.7)
    M=Image.new('RGBA',(1024,1024),(40,36,34,255));E=Image.new('RGB',(1024,1024),(0,0,0));M.paste(I(np.dstack([col,np.clip(l*1.2,0,255)])),(0,0))
    C=Image.new('RGB',(1024,1024),(58,50,44));d=ImageDraw.Draw(C);K=Image.new('RGB',(1024,1024),(0,0,0));k=ImageDraw.Draw(K)
    d.rectangle((0,0,1023,1023),outline=(96,80,62),width=46);d.rectangle((46,46,977,977),outline=(30,26,24),width=14);d.ellipse((90,90,934,934),fill=(120,98,66));d.ellipse((130,130,894,894),fill=(236,226,204));k.ellipse((130,130,894,894),fill=(214,190,150))
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',74)
    for i,t in enumerate('XII I II III IV V VI VII VIII IX X XI'.split()):
        a=i*math.pi/6;x,y=512+312*math.sin(a),512-312*math.cos(a)
        for dr,cc in((d,(40,30,28)),(k,(20,14,10))):
            dr.text((x,y),t,font=font,fill=cc,anchor='mm')
    for i in range(60):
        a=i*math.pi/30;r0=366 if i%5 else 352
        for dr,cc in((d,(50,38,32)),(k,(26,18,12))): dr.line([(512+r0*math.sin(a),512-r0*math.cos(a)),(512+376*math.sin(a),512-376*math.cos(a))],fill=cc,width=5 if i%5 else 12)
    for dr,cc in((d,(26,20,22)),(k,(8,5,4))):
        for a,ln,w in((math.radians(200),210,26),(math.radians(246),300,18)): dr.line([(512-ln*.18*math.sin(a),512+ln*.18*math.cos(a)),(512+ln*math.sin(a),512-ln*math.cos(a))],fill=cc,width=w)
        dr.ellipse((484,484,540,540),fill=cc)
    M.paste(C.resize((512,512),Image.LANCZOS),(512,0));E.paste(K.resize((512,512),Image.LANCZOS),(512,0))
    ir=np.array([46,43,45.])[None,None]+rg.normal(0,5,(256,256,1))+F(I(rg.integers(0,255,(16,16))).resize((256,256),Image.BICUBIC))[...,None]*.09;M.paste(I(ir).convert('RGBA'),(0,512))  # iron 0,512,256
    gl=np.zeros((256,256,3),np.float32)+np.array([255,226,176]);y=np.linspace(-1,1,256)[:,None,None];gl*=1-.25*np.abs(y);M.paste(I(gl).convert('RGBA'),(256,512));E.paste(I(gl),(256,512))  # lamp glass 256,512,256
    ru=P('stone').resize((512,512));M.paste(ru.crop((0,0,512,256)).convert('RGBA'),(512,512))  # stone 512,512,512x256
    wa=np.zeros((256,256,3),np.float32)+np.array([46,58,66.]);wa+=F(I(rg.integers(0,255,(20,20))).resize((256,256),Image.BICUBIC))[...,None]*.12;M.paste(I(wa).convert('RGBA'),(0,768))  # water 0,768
    wd=F(P('bark').resize((256,256)).rotate(90))*np.array([.86,.62,.44]);M.paste(I(wd).convert('RGBA'),(256,768))  # wood 256,768
    ce=F(P('concrete').crop((60,0,1024,60)).resize((512,256)))*1.05;M.paste(I(ce).convert('RGBA'),(512,768))
    M.save(O+'metal.png');E.resize((512,512),Image.LANCZOS).save(O+'metal-glow.png')
    # ---- what repeats without a seam: grounds and root
    def seamless(im,n=1024,w=150):
        a=F(im.resize((n+w,n+w),Image.LANCZOS));t=np.linspace(0,1,w)[:,None,None];t=t*t*(3-2*t);b=a[:n+w,:n].copy();b[:,:w]=a[:,:w]*t.transpose(1,0,2)+a[:,n:n+w]*(1-t.transpose(1,0,2));c=b[:n].copy();c[:w]=b[:w]*t+b[n:n+w]*(1-t);return c
    def even(a,amt=.6): low=F(I(a).resize((64,64),Image.BOX).filter(ImageFilter.GaussianBlur(6)).resize((a.shape[1],a.shape[0]),Image.BICUBIC));return a*(1+(low.mean((0,1))/np.maximum(low,10)-1)*amt)
    asp=even(seamless(P('asphalt')),.7);I(asp*np.array([1.34,1.32,1.34])+6).save(O+'asphalt.png')
    # the two large holes would be seen again and again: smooth places are laid over them
    q=F(Image.open(O+'asphalt.png'));lum=q.mean(2);yy,xx=np.mgrid[0:1024,0:1024];holes=[(760,270,128),(175,858,128)];small=(907,570,70);R=124;best=[]
    for cy in range(R,1024-R,16):
        for cx in range(R,1024-R,16):
            if any(math.hypot(cx-a,cy-b)<R+r0 for a,b,r0 in holes+[small]): continue
            best.append((lum[cy-R:cy+R,cx-R:cx+R].std(),cx,cy))
    best.sort();picks=[best[0]];picks.append(next(b for b in best if math.hypot(b[1]-picks[0][1],b[2]-picks[0][2])>90))
    for (hx,hy,r0),(_,cx,cy) in zip(holes,picks):
        src=q[cy-R:cy+R,cx-R:cx+R][::-1,::-1].copy();d=np.hypot(*(np.mgrid[-R:R,-R:R]+.5));t=np.clip((R-d)/34,0,1);t=(t*t*(3-2*t))[...,None];y0,x0=hy-R,hx-R;ay=(np.arange(2*R)+y0)%1024;ax=(np.arange(2*R)+x0)%1024;old=q[np.ix_(ay,ax)];ring=(d>R-20)&(d<R);src+=(old[ring].mean(0)-src[ring].mean(0));q[np.ix_(ay,ax)]=old*(1-t)+src*t
    I(q).save(O+'asphalt.png')
    p=F(P('paving'));m=p.mean(2,keepdims=True);red=np.clip((p[...,:1]-p[...,2:]-8)/30,0,1);p=m+(p-m)*(1-.62*red);I(even(p,.35)*np.array([1.,.985,.96])).save(O+'paving.png')
    ro=seamless(P('root'),512,120);hot=np.clip((ro[...,0]-ro[...,1]*1.6-22)/50,0,1)[...,None];I(ro*1.25).save(O+'root.png');I(np.dstack([hot*255,hot*34,hot*22])).save(O+'root-glow.png')
    P('concrete').save(O+'concrete.png');ba=P('bands').crop((62,48,940,955)).resize((1024,1024),Image.LANCZOS);ba.save(O+'bands.png');z=F(ba);hot=np.clip((z[...,0]-z[...,2]-62)/60,0,1)*np.clip((z.mean(2)-70)/50,0,1);hot=F(I(hot*255).filter(ImageFilter.GaussianBlur(1)))[...,None]/255;I(z*hot*1.3).resize((512,512),Image.LANCZOS).save(O+'bands-glow.png')
    s=Image.new('RGB',(2000,1500),(150,60,150));bg=Image.new('RGBA',(1024,1024),(170,70,170,255));b1=bg.copy();b1.alpha_composite(G);b2=bg.copy();b2.alpha_composite(M);s.paste(b1.convert('RGB').resize((1000,1000)),(0,0));s.paste(b2.convert('RGB').resize((1000,1000)),(1000,0))
    for i,n in enumerate(['asphalt','paving','root','root-glow']): t=Image.open(O+n+'.png').convert('RGB').resize((250,250));[s.paste(t,(i*500+a,1000+b)) for a in(0,250) for b in(0,250)]
    s.save('/tmp/gr.jpg',quality=88)
