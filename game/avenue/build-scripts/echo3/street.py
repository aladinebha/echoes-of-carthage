"""What stands in the street: fuller trees, flags, tubs with flowers, bins, a kiosk; and all signs as one thing."""
import math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import M,mul,WHITE,write,OUT
from props import green,metal,raw
def ficus(name,seed,cards,size,H,mid,trunk_h,sides,lobes=9,core=(12,7)):
    """a clipped ficus: a full crown of many heaps, dark inside, on a grey trunk that forks"""
    m=green(seed);r=np.random.default_rng(seed);H=np.array(H,float);lean=np.array((r.uniform(-.2,.2),0,r.uniform(-.2,.2)));c0=np.array((0,mid,0))+lean*.6;p=3.0
    fork=np.array((0,trunk_h*.62,0))+lean;grey=lambda t:(.86-.3*t,.84-.3*t,.82-.3*t);m.tube([(0,-.12,0),(.02,.12,0),tuple(fork*(.5,.5,.5)),tuple(fork)],[.46,.3,.23,.24],'bark',grey,sides,2.0)
    for k in range(5):
        a=k*1.2566+r.uniform(-.3,.3);e=c0+np.array((math.cos(a)*H[0]*.62,r.uniform(-.25,.3)*H[1],math.sin(a)*H[2]*.62));q=fork+(e-fork)*.45+np.array((math.cos(a)*.22,.12,math.sin(a)*.22));m.tube([tuple(fork-(0,.12,0)),tuple(q),tuple(e)],[.16,.11,.04],'bark',(.55,.53,.5),max(4,sides-3),2.0)
    def on(d,h): return d*(np.abs(d/h)**p).sum()**(-1/p)
    L=[(c0,H,p)]
    for k in range(lobes):
        y=.95-1.25*(k+.5)/lobes;a=k*2.39996+r.uniform(-.4,.4);d=np.array((math.cos(a)*math.sqrt(max(0,1-y*y)),y,math.sin(a)*math.sqrt(max(0,1-y*y))));R=r.uniform(.42,.62)*H.mean();L.append((c0+on(d,H)*r.uniform(.72,.86),np.array((R,R*.86,R)),2.2))
    inside=lambda q,skip:max([0.]+[1-(np.abs((q-c)/h)**pp).sum()**(1/pp) for i,(c,h,pp) in enumerate(L) if i!=skip])
    nu,nv=core;ball=lambda u,v:np.array((math.cos(v)*math.cos(u),math.sin(v),math.cos(v)*math.sin(u)))
    for i in range(nu):
        for j in range(nv):
            u0,u1=2*math.pi*i/nu,2*math.pi*(i+1)/nu;v0,v1=-math.pi/2+math.pi*j/nv,-math.pi/2+math.pi*(j+1)/nv;q=[c0+on(ball(u,v),H*.7) for u,v in((u1,v0),(u0,v0),(u0,v1),(u1,v1))];m.quad(q,'grass',(.3,.3,.5,.5),(.2,.25,.15),n=[(z-c0)/np.linalg.norm(z-c0) for z in q],fine=9)
    share=np.array([(h[0]*h[2]+h[0]*h[1]) for c,h,_ in L]);share[0]*=2.3;share=share/share.sum();n=0;tries=0
    while n<cards and tries<cards*6:
        tries+=1;i=int(r.choice(len(L),p=share));c,h,pp=L[i];y=r.uniform(-1,1);a=r.uniform(0,2*math.pi);d=np.array((math.cos(a)*math.sqrt(1-y*y),y,math.sin(a)*math.sqrt(1-y*y)))
        q=c+(d*(np.abs(d/h)**pp).sum()**(-1/pp))*r.uniform(.86,1.04)
        if inside(q,i)>(.16 if i else .34) or q[1]<c0[1]-H[1]*1.04: continue
        nn=(q-c)/h**2;nn/=np.linalg.norm(nn);out=(q-c0)/H**2;out/=np.linalg.norm(out);soft=out*.55+nn*.5+np.array((0,.22,0));soft/=np.linalg.norm(soft);f=nn+r.normal(0,.42,3);f/=np.linalg.norm(f);a=np.cross(f,(.13,.98,.1));a/=np.linalg.norm(a);b=np.cross(f,a);t=r.uniform(0,6.28);a,b=a*math.cos(t)+b*math.sin(t),-a*math.sin(t)+b*math.cos(t);s=size*r.uniform(.72,1.22)
        hi=(q[1]-c0[1])/H[1]*.5+.5;own=(q[1]-c[1])/h[1]*.5+.5;sh=(.34+.42*max(0,hi)**.9+.34*max(0,own)**1.1)*r.uniform(.72,1.12);w=r.uniform(-.07,.07);m.quad([q-a*s-b*s,q+a*s-b*s,q+a*s+b*s,q-a*s+b*s],'leaf' if n%2 else 'leaf2',c=(sh*(1.06+w),sh*.95,sh*(.94-w)),n=[soft]*4,fine=9);n+=1
    raw(m,name,True)
def flag(name):
    """a flag in the wind on its white pole: the cloth has its own picture"""
    nu,nv=10,5;P,N,T,C,I=[],[],[],[],[]
    f=lambda u,v:np.array((u*1.75,6.55+v*1.1-.16*u*u-.05*math.sin(u*7),.16*u*math.sin(u*6.2+v*.9)+.05*u*math.sin(u*13)))
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv;a=f(u+.01,v)-f(u-.01,v);b=f(u,v+.01)-f(u,v-.01);n=np.cross(a,b);n/=np.linalg.norm(n);P.append(f(u,v)+(.05,0,0));N.append(n);T.append((u,1-v));sh=.86+.3*n[0];C.append((sh,)*3)
    w=nu+1
    for j in range(nv):
        for i in range(nu): a=j*w+i;I+=[(a,a+1,a+w+1),(a,a+w+1,a+w)]
    write(name,np.array(P),np.array(N),np.array(T),np.clip(np.array(C),0,1),np.array(I),True)
def pole(name):
    m=metal(4);m.lathe([(.16,0),(.16,.25),(.07,.3),(.045,7.7),(.09,7.75),(.07,7.86),(0,7.9)],'conc',(1.2,1.18,1.12),8);raw(m,name)
def tub(name,seed):
    """a stone tub with a small bush and flowers"""
    m=green(seed);r=np.random.default_rng(seed)
    for k in range(26):
        a=k*2.39996;rr=.5*math.sqrt(r.random());q=np.array((math.cos(a)*rr,.62+r.uniform(0,.5)*(1-rr),math.sin(a)*rr));f=np.array((math.cos(a)*.6,.7,math.sin(a)*.6))+r.normal(0,.3,3);f/=np.linalg.norm(f);a_=np.cross(f,(.1,.9,.2));a_/=np.linalg.norm(a_);b=np.cross(f,a_);s=r.uniform(.2,.34);sh=r.uniform(.45,.95);col=(sh,sh*.95,sh*.9) if k%4 else (1.7,.42,.62);m.quad([q-a_*s-b*s,q+a_*s-b*s,q+a_*s+b*s,q-a_*s+b*s],'leaf' if k%2 else 'leaf2',c=col,n=[(f+np.array((0,.6,0)))/np.linalg.norm(f+np.array((0,.6,0)))]*4,fine=9)
    m.lathe([(.3,0),(.34,.06),(.3,.1),(.44,.5),(.52,.56),(.52,.66),(.44,.66),(.4,.58),(0,.56)],'bark',(1.25,1.2,1.12),12);raw(m,name,True)
def bed(name):
    """a round bed with grass and flowers for the statue"""
    m=green(11);r=np.random.default_rng(11)
    for (r0,h0),(r1,h1),sh in(((6.3,0),(6.3,.42),.8),((6.3,.42),(5.85,.42),1.05),((5.85,.42),(5.85,.2),.6)):
        for k in range(28):
            a0,a1=k*2*math.pi/28,(k+1)*2*math.pi/28;f=lambda R,y,a:(R*math.sin(a),y,R*math.cos(a));n=(0,1,0) if h0==h1 else ((1 if h1>h0 else -1)*math.sin((a0+a1)/2),0,(1 if h1>h0 else -1)*math.cos((a0+a1)/2));m.quad([f(r0,h0,a0),f(r0,h0,a1),f(r1,h1,a1),f(r1,h1,a0)],'bark',(.1,.1,.6,.35),(1.3*sh,1.26*sh,1.2*sh),n=[n]*4,fine=9)
    for k in range(28):
        for j,(q0,q1) in enumerate(((5.85,3.6),(3.6,1.4))): a0,a1=k*2*math.pi/28,(k+1)*2*math.pi/28;f=lambda R,a:(R*math.sin(a),.24+.05*j,R*math.cos(a));m.quad([f(q0,a0),f(q0,a1),f(q1,a1),f(q1,a0)],'grass',((k%4)/4+.01,.02+j*.5,(k%4)/4+.24,.48+j*.5),(1,1,1),n=[(0,1,0)]*4,fine=9)
    for k in range(150):
        a=k*2.39996;rr=(5.35+r.uniform(-.3,.3)) if k<96 else r.uniform(2.4,3.2);q=np.array((math.cos(a)*rr,.42+r.uniform(-.05,.14),math.sin(a)*rr));f=np.array((math.cos(a)*.5,.8,math.sin(a)*.5))+r.normal(0,.3,3);f/=np.linalg.norm(f);a_=np.cross(f,(.1,.9,.2));a_/=np.linalg.norm(a_);b=np.cross(f,a_);z=r.uniform(.24,.4);sh=r.uniform(.5,1);col=(sh,sh*.96,sh*.9) if k%3 else ((1.8,.3,.3) if k<96 else (1.9,1.5,.5));m.quad([q-a_*z-b*z,q+a_*z-b*z,q+a_*z+b*z,q-a_*z+b*z],'leaf' if k%2 else 'leaf2',c=col,n=[(f+np.array((0,.8,0)))/np.linalg.norm(f+np.array((0,.8,0)))]*4,fine=9)
    raw(m,name,True)
def bin_(name):
    m=metal(5);m.lathe([(.2,.12),(.23,.14),(.27,.86),(.3,.88),(.3,.94),(.24,.94),(.2,.6),(0,.58)],'iron',(1.1,1.25,1.1),12);[m.tube([(.0,0,s*.3),(0,1.0,s*.3)],[.025,.025],'iron',(1,1,1),5) for s in(-1,1)];raw(m,name)
def kiosk(name):
    """a round green kiosk for newspapers with a small dome"""
    m=metal(6);G=(.62,.95,.72);D=(1.1,1.5,1.2)
    m.lathe([(1.45,0),(1.45,.12),(1.3,.14),(1.3,.92),(1.36,.96),(1.36,1.02),(1.27,1.04)],'iron',G,8,rep=8);m.lathe([(1.22,1.02),(1.22,2.3)],'light',(.55,.5,.44),8,rep=8)
    for k in range(8): a=k*math.pi/4;m.tube([(1.3*math.sin(a),0,1.3*math.cos(a)),(1.3*math.sin(a),2.4,1.3*math.cos(a))],[.055,.055],'iron',D,5)
    m.lathe([(1.3,2.28),(1.3,2.62),(1.72,2.66),(1.74,2.74),(1.45,2.84),(1.2,3.05),(.95,3.5),(.55,3.86),(.16,4.0),(.12,4.12),(.2,4.24),(.12,4.4),(.03,4.55),(.02,4.9),(0,4.92)],'iron',D,8,rep=8);raw(m,name)
SIGNS=[('Café de Paris','مقهى باريس',(120,22,26),(250,226,176)),('Le Colisée','الكوليزي',(24,26,52),(255,120,104)),('Librairie Al Kitab','مكتبة الكتاب',(20,56,46),(238,228,200)),('Pharmacie','صيدلية',(14,62,34),(170,255,180)),('Pâtisserie','مرطبات',(94,44,74),(255,218,236)),('Théâtre Municipal','المسرح البلدي',(58,40,24),(250,214,140)),('Café de Tunis','مقهى تونس',(20,46,80),(244,226,180)),('Le Palace','قاعة البالاص',(66,14,40),(255,206,84)),
 ('Fleurs','زهور',(32,76,44),(246,210,226)),('Hôtel Africa','فندق أفريقا',(22,28,48),(240,240,236)),('Glaces','مثلجات',(18,92,104),(248,244,214)),('Journaux','جرائد',(92,56,20),(250,226,170)),('Chaussures','أحذية',(38,38,44),(250,180,96)),('Hôtel El Hana','فندق الهناء',(58,28,20),(250,216,150)),('Banque','بنك',(20,44,82),(214,230,250)),('Restaurant','مطعم',(104,26,18),(252,212,140))]
# which, side, metres on the map, how wide, how high, how far from the middle
PLACES=[(5,1,451.5,12,11.2,34.6),(0,-1,531,9,4.6,31.4),(15,-1,541.5,8,4.6,31.4),(14,-1,551,8,4.6,31.4),(1,-1,561.5,12,6.2,31.2),(4,-1,573,8,4.6,31.4),(2,-1,588.5,10,4.6,31.4),(12,-1,597,6.5,4.6,31.4),(10,-1,616,8,4.6,31.4),(3,-1,632,8,4.6,31.4),(13,-1,470,15,6.9,31.6),(6,1,522,10,4.6,30.4),(3,1,538,8,4.6,30.4),(11,1,549,7,4.6,30.4),(15,1,560,9,4.6,30.4),(4,1,571,8,4.6,30.4),(12,1,585,8,4.6,31.4),(7,1,616,13,6.4,31.2),(9,1,665,16,7.2,30.6),(14,1,484,9,4.6,33.4),(8,-1,645,7,4.6,31.4),(0,1,275,9,4.7,35.2),(14,1,300,9,4.7,35.2),(12,-1,345,8,4.7,30.2),(15,-1,372,9,4.7,30.2),(3,1,372,8,4.7,32.2),(4,1,398,8,4.7,32.2),(10,-1,400,8,4.7,30.2)]
def signs():
    """painted boards, a little rusty at their edges, with letters that stand out; Arabic and French"""
    W,H=512,128;c=Image.new('RGB',(1024,1024));g=Image.new('RGB',(1024,1024));r=np.random.default_rng(6);F='/usr/share/fonts/truetype/'
    import os;lat=[f for f in('crosextra/Caladea-Bold.ttf','dejavu/DejaVuSerif-Bold.ttf') if os.path.exists(F+f)][0];ar=F+'dejavu/DejaVuSans-Bold.ttf'
    pl=np.asarray(Image.open(OUT+'houses.png').convert('L').crop((0,1024,512,1536))).astype(np.float32);pl=pl/pl.mean()
    for i,(f,a,bg,fg) in enumerate(SIGNS):
        S=Image.new('RGB',(W*2,H*2),bg);d=ImageDraw.Draw(S);G=Image.new('RGB',(W*2,H*2),tuple(int(v*.18) for v in bg));e=ImageDraw.Draw(G);d.rectangle((8,8,W*2-9,H*2-9),outline=tuple(int(v*.62) for v in fg),width=7);d.rectangle((22,22,W*2-23,H*2-23),outline=tuple(int(v*.3) for v in fg),width=2)
        z=124
        while True:
            fl=ImageFont.truetype(F+lat if '/' in lat and not lat.startswith('/') else lat,z);fa=ImageFont.truetype(ar,int(z*.8));wl=d.textlength(f,font=fl);wa=d.textlength(a,font=fa,direction='rtl')
            if wl+wa+150<W*2: break
            z-=4
        for x,t,ft,an,kw in((54,f,fl,'lm',{}),(W*2-54,a,fa,'rm',{'direction':'rtl'})):
            d.text((x+5,H+6),t,font=ft,fill=tuple(int(v*.25) for v in bg),anchor=an,**kw);d.text((x,H),t,font=ft,fill=fg,anchor=an,**kw);e.text((x,H),t,font=ft,fill=fg,anchor=an,**kw)
        k=np.asarray(S).astype(np.float32);t=pl[(i*37)%200:(i*37)%200+H*2,:];t=np.concatenate([t,t[:,::-1]],1)[:,:W*2];k=k*(.62+.4*t[...,None]);yy,xx=np.mgrid[0:H*2,0:W*2];edge=np.minimum(np.minimum(xx,W*2-xx),np.minimum(yy,H*2-yy));no=np.asarray(Image.fromarray((r.random((16,64))*255).astype(np.uint8)).resize((W*2,H*2),Image.BICUBIC)).astype(np.float32)/255;rust=np.clip((no-.52)*4,0,1)*np.exp(-edge/26);k=k*(1-rust[...,None])+np.array([96,52,30.])*rust[...,None]*(.6+.6*no[...,None])
        x,y=(i%2)*512,(i//2)*128;c.paste(Image.fromarray(np.clip(k,0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS),(x,y));g.paste(G.resize((W,H),Image.LANCZOS),(x,y))
    c.save(OUT+'signs.png');g.resize((512,512),Image.LANCZOS).save(OUT+'signs-glow.png');c.save('/tmp/signs.jpg',quality=90)
    P,N,T,C,I=[],[],[],[],[]
    for w,s,mm,wide,y,front in PLACES:
        h=wide/4;z=604-mm;x0=s*front;x1=x0-s*.22;u0,v0=(w%2)*.5,(w//2)*.125
        q=lambda p,n,t,c:(P.extend(p),N.extend([n]*4),T.extend(t),C.extend([c]*4),I.extend([(len(P)-4,len(P)-3,len(P)-2),(len(P)-4,len(P)-2,len(P)-1)]))
        a,b=(z+wide/2,z-wide/2) if s<0 else (z-wide/2,z+wide/2) # left and right as one reads it
        q([(x1,y-h/2,a),(x1,y-h/2,b),(x1,y+h/2,b),(x1,y+h/2,a)],(-s,0,0),[(u0+.002,v0+.123),(u0+.498,v0+.123),(u0+.498,v0+.002),(u0+.002,v0+.002)],(1,1,1))
        e=[(u0+.004,v0+.02),(u0+.01,v0+.02),(u0+.01,v0+.03),(u0+.004,v0+.03)]
        q([(x1,y+h/2,a),(x1,y+h/2,b),(x0,y+h/2,b),(x0,y+h/2,a)],(0,1,0),e,(.8,.8,.8));q([(x0,y-h/2,a),(x0,y-h/2,b),(x1,y-h/2,b),(x1,y-h/2,a)],(0,-1,0),e,(.35,.35,.35))
        for p,sg in((a,1),(b,-1)):
            k=(-s*0,0,(1 if a>b else -1)*sg);qq=[(x0,y-h/2,p),(x1,y-h/2,p),(x1,y+h/2,p),(x0,y+h/2,p)];q(qq if (s<0)==(sg>0) else qq[::-1],k,e,(.6,.6,.6))
    write('signs',np.array(P,float),np.array(N,float),np.array(T,float),np.array(C,float),np.array(I),True)
if __name__=='__main__':
    J={'tree-a':lambda:ficus('tree-a',1,250,.8,(2.75,2.35,3.1),5.35,3.2,9),'tree-b':lambda:ficus('tree-b',7,240,.82,(2.95,2.5,2.9),5.5,3.3,9),'tree-far':lambda:ficus('tree-far',3,72,1.3,(2.8,2.4,3.1),5.4,3.2,5,lobes=5,core=(8,5)),'flag':lambda:flag('flag'),'pole':lambda:pole('pole'),'tub':lambda:tub('tub',4),'bin':lambda:bin_('bin'),'bed':lambda:bed('bed'),'kiosk':lambda:kiosk('kiosk'),'signs':signs}
    for n in sys.argv[1:] or J: J[n]()
