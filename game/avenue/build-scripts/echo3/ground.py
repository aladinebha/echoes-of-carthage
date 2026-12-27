"""The grounds from the map, the sky, and the city behind the first row. Game: z = 604 - metres eastwards, x = metres southwards."""
import math,sys,json
import numpy as np
from PIL import Image,ImageFilter
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import M,mul,WHITE,write,bake,OUT
Z=lambda m:604-m
# where houses stand on each side, from and to in metres on the map, and how far their front is from the middle
ROWS={-1:[(20,95,30),(104,166,30),(175,262,31),(318,433,31),(433,508,33),(524,601,32),(608,665,32),(669,741,32),(746,850,32),(855,884,30)],1:[(20,88,30),(97,165,30),(175,243,31),(261,334,36),(348,424,33),(430,470,36),(470,500,34),(515,577,31),(577,630,32),(634,648,32),(648,684,32),(684,748,32),(750,850,32),(888,939,52)]}
FREE=[(245,346)]  # the square before the cathedral: no trees, all of it road
CROSS=[(502,518),(88,97),(166,175),(602,608),(742,750),(852,890)] # side streets
def noise(seed,shape,s):
    r=np.random.default_rng(seed);return np.asarray(Image.fromarray((r.random((max(2,shape[0]//s),max(2,shape[1]//s)))*255).astype(np.uint8)).resize((shape[1],shape[0]),Image.BICUBIC)).astype(float)/255
def sheet(name,xs,zs,y,scale,shade,keep=None,warp=None):
    """a ground: corners at xs and zs, darker where shade says"""
    X,Zz=np.meshgrid(xs,zs);P=np.stack([X,np.broadcast_to(y,X.shape),Zz],-1).reshape(-1,3).astype(float);T=np.stack([X/scale,Zz/scale],-1).reshape(-1,2);w=len(xs);a=(np.arange(len(zs)-1)[:,None]*w+np.arange(w-1)[None]);cx=(np.array(xs)[1:]+np.array(xs)[:-1])/2;cz=(np.array(zs)[1:]+np.array(zs)[:-1])/2
    ok=np.ones(a.shape,bool) if keep is None else keep(*np.meshgrid(cx,cz));a=a[ok];I=np.stack([a,a+w+1,a+w,a,a+1,a+w+1],1).reshape(-1,3);C=np.repeat(shade(P[:,0],P[:,2])[:,None],3,1)
    use=np.unique(I);re=np.full(len(P),-1);re[use]=np.arange(len(use));T=T-np.floor(T[use].min(0));write(name,P[use],np.tile([0.,1,0],(len(use),1)),T[use],np.clip(C[use],0,1),re[I]);return P,I
def near(x,z,pts,r,k):
    s=np.ones(len(x))
    for a,b in pts: s=np.minimum(s,1-k*np.exp(-((x-a)**2+(z-b)**2)/r**2))
    return s
def front(side,z):
    m=604-z;f=np.full(len(z),60.)
    for a,b,d in ROWS[side]: f=np.where((m>=a)&(m<=b),d,f)
    return f
def feet(x,z): # darker along the foot of the houses
    d=np.where(x>0,front(1,z)-x,front(-1,z)+x);return 1-.5*np.exp(-np.maximum(d,0)/1.4)
def trees():
    out=[];m=20.
    inside=lambda m:any(a-1<m<b+1 for a,b in FREE+CROSS) or m>880
    t=0
    while m<880:
        if not inside(m):
            for x in(-6.6,6.6): out.append((x,Z(m)))
        m+=5.6
    return out
def side_trees():
    out=[];m=24.
    while m<850:
        if not any(a-2<m<b+2 for a,b in FREE+CROSS): out+= [(-18.6,Z(m))]+([(18.6,Z(m+4))] if not 429<m+4<501 else [])
        m+=11.2
    return out
def grounds():
    tr=np.array(trees());st=np.array(side_trees());ctr=np.array([0.,Z(944)])
    zs=np.concatenate([np.arange(620,280,-9.),np.arange(280,180,-4.),np.arange(180,-60,-1.7),np.arange(-60,-300,-5.),np.arange(-300,-420,-5),np.arange(-420,-981,-22)]);zs=np.round(zs,2)
    n1=noise(1,(400,400),14);n2=noise(2,(400,400),3);tone=lambda x,z:.8+.2*n1[((z+700)/3.2).astype(int)%400,((x+300)/3.2).astype(int)%400]+.12*(n2[((z+700)*1.3).astype(int)%400,((x+300)*1.3).astype(int)%400]-.5)
    def grid(x,z,P,r,k):
        s=np.ones(len(x));i=np.argsort(P[:,1]);pz=P[i,1];lo=np.searchsorted(pz,z-3*r);hi=np.searchsorted(pz,z+3*r)
        for q in range(len(x)):
            if hi[q]>lo[q]: g=P[i[lo[q]:hi[q]]];s[q]=1-k*np.exp(-((g[:,0]-x[q])**2+(g[:,1]-z[q])**2)/r**2).max()
        return s
    # the promenade and the wide pavements: paving
    xw=np.array([-9,-8.2,-7,-6,-4.6,-3,-1.2,1.2,3,4.6,6,7,8.2,9]);free=lambda z:np.any([(604-z>a)&(604-z<b) for a,b in FREE+CROSS],0)|(604-z>880)
    sheet('ground-way',xw,zs,0.0,4.4,lambda x,z:tone(x,z)*grid(x,z,tr,2.1,.42),keep=lambda x,z:~free(z))
    zq=np.arange(Z(262),Z(338)-.1,-1.9);sq=np.array([(-1.5+math.sin(k*.785)*9,Z(298.8)+math.cos(k*.785)*9) for k in range(8)]);sheet('ground-square',np.array([-13,-12.4,-10,-7.5,-5,-2.5,0,2.5,5,7.5,10,12.4,13]),zq,0.0,4.4,lambda x,z:tone(x,z)*np.where(np.abs(x)>12.7,.7,1)*(1-.3*np.exp(-np.maximum(np.hypot(x+1.5,z-Z(298.8))-6.3,0)/1.2)))
    for s,nm in((-1,'north'),(1,'south')):
        xp=np.sort(s*np.array([16.2,17.4,18.6,20,22.5,25.5,28,29.3,30.2,31,32,34,36.2]));inrow=lambda z:np.any([(604-z>a-.5)&(604-z<b+.5) for a,b,_ in ROWS[s] if b<880],0)&~np.any([(604-z>a)&(604-z<b) for a,b in FREE],0)
        sheet(f'ground-{nm}',xp,zs,0.0,4.4,lambda x,z:tone(x,z)*feet(x,z)*grid(x,z,st,2.2,.35),keep=lambda x,z:inrow(z))
    # everything else is road
    xr=np.array([-505,-360,-230,-120,-60,-50,-46,-40,-36,-32,-29,-24,-20,-16,-14.5,-12.5,-10.5,-9,-5,0,5,9,10.5,12.5,14.5,16,20,24,29,32,36,40,46,50,60,120,230,360,505])
    sheet('ground-road',xr,zs,np.where(np.abs(xr)[None]>47,-.45,-.03),7.5,lambda x,z:tone(x,z)*np.where(np.abs(x)<44,feet(x,z)*.4+.6,.85)*np.where((np.abs(x)>9)&(np.abs(x)<16),np.where(np.abs(np.abs(x)-12.5)<1,1.,.86),1))
def marks():
    """worn white paint: crossings, lines between the lanes; kerbs of stone"""
    from atlas import A
    m=M(8);r=m.r
    def stripe(x0,x1,z0,z1,c=(.86,.86,.84)):
        u=r.random()*.6;v=r.random()*.6;m.quad([(x0,.012,z1),(x1,.012,z1),(x1,.012,z0),(x0,.012,z0)],'plaster',(u,v,u+.35,v+.3),c,n=[(0,1,0)]*4,fine=9)
    for mm in(181,240,350,428,498,522,600,667,744,848): # zebra crossings over both roads
        for s in(-1,1):
            for k in range(7): a=s*(9.6+k*.95);stripe(min(a,a+s*.5),max(a,a+s*.5),Z(mm)-1.7,Z(mm)+1.7)
    for mm in(250,344):
        for k in range(16): stripe(-8.2+k*1.05,-7.65+k*1.05,Z(mm)-1.7,Z(mm)+1.7)
    mm=24
    while mm<878:
        if not any(a<mm+3 and mm<b for a,b in FREE+CROSS):
            for s in(-1,1): stripe(s*12.5-.07,s*12.5+.07,Z(mm+3),Z(mm),(.75,.75,.73))
        mm+=8.6
    def kerb(x0,x1,z0,z1,h=.13): m.box(x0,x1,-.05,h,z0,z1,(.78,.78,.8),'plaster','fblrt',per=6,fine=40)
    for x0,x1,z0,z1 in((-13.3,-13,Z(338),Z(262)),(13,13.3,Z(338),Z(262)),(-13.3,13.3,Z(262),Z(262)+.3),(-13.3,13.3,Z(338)-.3,Z(338))): kerb(x0,x1,z0,z1)
    for s in(-1,1):
        cut=sorted([(a,b) for a,b in FREE+CROSS]);p=20
        for a,b in cut+[(880,900)]:
            if a>p: kerb(*sorted((s*9,s*9.3)),Z(a),Z(p));kerb(*sorted((s*15.9,s*16.25)),Z(a),Z(p))
            p=max(p,b)
    P,N,T,C,I,K=m.build();write('marks',P,N,T,C,I)
def ring():
    """the great roundabout: stone corners between its four roads, and dashed lines round it"""
    from atlas import A
    cx,cz=2.5,Z(944.1);gaps=[(0,34),(90,24),(180,30),(270,22)] # towards the west, the south, the east, the north; half a width in degrees
    def arcs(r):
        out=[]
        for a in range(0,360,3):
            m=a+1.5
            if all(abs((m-g+180)%360-180)>h*31/r for g,h in gaps): out.append(a)
        return out
    P,T,C,I=[],[],[],[];f=lambda r,a:(cx+r*math.sin(math.radians(a)),cz+r*math.cos(math.radians(a)))
    radii=[31,34,38,43,48,54]
    for j in range(len(radii)-1):
        for a in arcs((radii[j]+radii[j+1])/2):
            k=len(P)
            for r,b in((radii[j],a),(radii[j+1],a),(radii[j+1],a+3),(radii[j],a+3)): x,z=f(r,b);P.append((x,.0,z));T.append((x/4.4,z/4.4));C.append(((.72 if r==31 else .95),)*3)
            I+=[(k,k+1,k+2),(k,k+2,k+3)]
    P=np.array(P,float);T=np.array(T);write('ground-ring',P,np.tile([0.,1,0],(len(P),1)),T-np.floor(T.min(0)),np.array(C),np.array(I))
    m=M(9);R=m.r
    def patch(r0,r1,a0,a1,y=.012,c=(.86,.86,.84)): (x0,z0),(x1,z1),(x2,z2),(x3,z3)=f(r0,a0),f(r1,a0),f(r1,a1),f(r0,a1);u=R.random()*.6;v=R.random()*.6;m.quad([(x0,y,z0),(x1,y,z1),(x2,y,z2),(x3,y,z3)],'plaster',(u,v,u+.2,v+.2),c,n=[(0,1,0)]*4,fine=9)
    for r in(19.5,25): [patch(r,r+.16,a,a+4.5 if r<20 else a+3.4) for a in range(0,360,9)]
    for a in range(0,360,3): patch(14.1,14.35,a,a+3)
    for a in arcs(31): # the kerb
        (x0,z0),(x1,z1),(x2,z2),(x3,z3)=f(30.75,a),f(31.05,a),f(31.05,a+3),f(30.75,a+3);h=.13;c=(.8,.8,.82);m.quad([(x0,h,z0),(x1,h,z1),(x2,h,z2),(x3,h,z3)],'plaster',(.1,.1,.4,.2),c,n=[(0,1,0)]*4,fine=9);n=(math.sin(math.radians(a+181.5)),0,math.cos(math.radians(a+181.5)));m.quad([(x3,-.05,z3),(x0,-.05,z0),(x0,h,z0),(x3,h,z3)],'plaster',(.1,.3,.4,.35),mul(c,.8),n=[n]*4,fine=9)
    for g,h in gaps: # zebra crossings over the four roads
        for q in range(-int(h*.78),int(h*.78)+1,3): patch(33,36.4,g+q-.62,g+q+.62)
    P,N,T,C,I,K=m.build();write('marks-ring',P,N,T,C,I)
def dome():
    """the sky as half a ball seen from inside, its picture only where one sees it: the west is in the middle"""
    P,N,T,C,I=[],[],[],[],[];nu,el=48,[-7,-3,0,3,7,12,18,26,36,48,62,76,90];w=nu+1
    for j,e in enumerate(el):
        for i in range(w): a=2*math.pi*(i/nu-.5);y=math.sin(math.radians(e));r=math.cos(math.radians(e));P.append((-r*math.sin(a),y,r*math.cos(a)));N.append((0,1,0));T.append((i/nu,1-(e+7)/97));C.append((1,1,1))
    for j in range(len(el)-1):
        for i in range(nu): a=j*w+i;I+=[(a,a+1,a+w+1),(a,a+w+1,a+w)]
    write('dome',np.array(P)*900,np.array(N,float),np.array(T),np.array(C,float),np.array(I),True)
def behind():
    import importlib.util;argv=sys.argv;sys.argv=['map'];sp=importlib.util.spec_from_file_location('mp','/root/r32scripts/echo2/map.py');mp=importlib.util.module_from_spec(sp);sp.loader.exec_module(mp);sys.argv=argv
    sys.path.insert(0,'/root/r32scripts/echo2');src=open('/root/r32scripts/echo2/things.py').read();ns={'math':math,'np':np};exec(src[src.index('def ears'):src.index('def behind')],ns);ears=ns['ears']
    r=np.random.default_rng(12);ch={};n=0;tint=[(1,.98,.94),(1,.95,.86),(.96,.92,.86),(1,1,1),(.97,.9,.8),(.93,.92,.92)]
    for i,t,g in mp.W:
        if 'building' not in t or t.get('name') in('المسرح البلدي بتونس','كاتدرائية تونس','فندق الهناء تونس الدولي','فندق أفريقا زوالي'): continue
        P=[(-(y-4.5),604-x) for x,y in map(mp.f,g)]
        if P[0]==P[-1]: P.pop()
        if len(P)<3: continue
        zs=[p[1] for p in P];z=sum(zs)/len(P);cxm=sum(p[0] for p in P)/len(P);side=1 if cxm>0 else -1;mm=604-z
        if z>600 or z<-560: continue
        if 1015<mm<1120 and -190<cxm<-140: continue # the hotel at the lake has its own model
        if math.hypot(cxm,z-Z(944))<40: continue
        lim=47.5 if mm<885 else 30
        if mm<885 and any(a-2<mm<b+2 and abs(cxm)<d+16 for a,b,d in ROWS[side]) and max(abs(p[0]) for p in P)<62: continue
        P=[(side*max(lim,abs(p[0])) if p[0]*side>0 else side*lim,p[1]) for p in P];Q=[]
        for p in P:
            if not Q or math.hypot(p[0]-Q[-1][0],p[1]-Q[-1][1])>.6: Q.append(p)
        if len(Q)>2 and math.hypot(Q[0][0]-Q[-1][0],Q[0][1]-Q[-1][1])<=.6: Q.pop()
        if len(Q)<3: continue
        area=sum(Q[k-1][0]*Q[k][1]-Q[k][0]*Q[k-1][1] for k in range(len(Q)))/2
        if abs(area)<25: continue
        P=[(p[0],-p[1]) for p in Q]
        if -area<0: P=P[::-1]
        try: h=float(str(t.get('height','')).strip("' m"))
        except ValueError: h=float(r.choice([13.6,13.6,17,17,20.4]))
        m=ch.setdefault((side,int((z+560)//195)),M(20));fl=max(2,round(h/3.4));c=mul(tint[int(r.integers(len(tint)))],r.uniform(.86,1));n+=1;H=fl*3.4
        for k in range(len(P)):
            a,b=P[k-1],P[k];l=math.hypot(b[0]-a[0],b[1]-a[1]);w=max(1,round(l/3.6));kind=r.random()
            for u in range(w):
                p=(a[0]+(b[0]-a[0])*u/w,a[1]+(b[1]-a[1])*u/w);q=(a[0]+(b[0]-a[0])*(u+1)/w,a[1]+(b[1]-a[1])*(u+1)/w);f=0
                while f<fl:
                    y0,y1=f*3.4-(.6 if f==0 else 0),(f+1)*3.4;j=2 if f==0 else (1 if f%2 else 0);kk=u%3;quad=lambda tl,pt,cc:m.quad([(p[0],y0,-p[1]),(q[0],y0,-q[1]),(q[0],y1,-q[1]),(p[0],y1,-p[1])],tl,pt,cc,fine=20)
                    if l<2.4: quad('plaster',(.1,.1,.3,.6),c)
                    elif f==0 and r.random()<.42: quad(['cafe','book','sweets','pharm','roller','roller','door'][int(r.integers(7))],(0,0,1,1),(.95,.95,.95))
                    elif f>0 and r.random()<.1: quad('wideL0' if r.random()<.5 else 'wideL1',(-.0,0,1,1),c)
                    else: quad('old',(kk/3+.004,j/3+.004,(kk+1)/3-.004,(j+1)/3-.004),c)
                    f+=1
            m.quad([(a[0],H,-a[1]),(b[0],H,-b[1]),(b[0],H+.9,-b[1]),(a[0],H+.9,-a[1])],'plaster',(0,0,1,.18),c,fine=20);m.quad([(b[0],H,-b[1]),(a[0],H,-a[1]),(a[0],H+.9,-a[1]),(b[0],H+.9,-b[1])],'plaster',(0,0,1,.18),mul(c,.75),fine=20)
        tile='tiles' if r.random()<.12 else 'roof'
        for A_,B_,C_ in ears(P): m.tri([(P[A_][0],H,-P[A_][1]),(P[B_][0],H,-P[B_][1]),(P[C_][0],H,-P[C_][1])],tile,mul(c,1.))
        cx,cz=sum(p[0] for p in P)/len(P),-sum(p[1] for p in P)/len(P)
        for _ in range(int(min(8,abs(area)/120))+1): x,zz=cx+r.uniform(-7,7),cz+r.uniform(-7,7);s=r.uniform(.6,1.7);m.box(x-s,x+s,H,H+r.uniform(1,2.7),zz-s,zz+s,c,'plaster','fblrt',fine=20)
    names=[]
    for(s,k),m in sorted(ch.items()):
        P,N,T,C,I,K=m.build()
        if len(P)<60: continue
        # darker towards the street, lighter roofs
        e=.62+.38*np.clip(P[:,1]/14,0,1);nme=f"city-{'s' if s>0 else 'n'}{k}";write(nme,P,N,T,C*e[:,None],I);names.append(nme)
    json.dump(names,open(OUT+'city.json','w'));print('buildings behind',n)
def sky(name,west,east,h=512,w=2048):
    """two pictures laid together: the west in the middle, the other half twice at both sides"""
    im=lambda n:np.asarray(Image.open(f'/home/user/meshy-work/tex/x-{n}.png').convert('RGB')).astype(np.float32)
    W_,E_=im(west),im(east)
    def lay(a,width): b=Image.fromarray(a.astype(np.uint8)).resize((width,int(width*a.shape[0]/a.shape[1])),Image.LANCZOS);return np.asarray(b).astype(np.float32)
    hh=int(h*90/97);cv=np.zeros((hh,w,3),np.float32);wt=np.zeros((hh,w,1),np.float32)
    def put(a,cx,width):
        b=lay(a,width);b=np.asarray(Image.fromarray(b.astype(np.uint8)).resize((width,hh),Image.LANCZOS)).astype(np.float32);t=np.clip(np.minimum(np.arange(width),np.arange(width)[::-1])/(width*.16),0,1)[None,:,None];t=t*t*(3-2*t)+1e-3
        for o in(-w,0,w):
            x0=cx-width//2+o;a0,a1=max(0,x0),min(w,x0+width)
            if a1>a0: cv[:,a0:a1]+=b[:,a0-x0:a1-x0]*t[:,a0-x0:a1-x0];wt[:,a0:a1]+=t[:,a0-x0:a1-x0]
    put(W_,w//2,int(w*.52));put(E_,int(w*.12),int(w*.44));put(E_[:,::-1],int(w*.88),int(w*.44));cv/=np.maximum(wt,1e-3)
    # the clouds of the zenith run together
    v=np.linspace(1,0,hh)[:,None,None];mean=cv[:hh//6].mean((0,1));k=np.clip((v-.72)/.28,0,1)**1.5;cv=cv*(1-k)+mean*k
    if name=='sky-evening': # a pale band over the horizon where the sun is not
        el=np.linspace(90,0,hh)[:,None];az=np.abs(np.linspace(-1,1,w))[None];k=np.exp(-((el-3)/6.5)**2)*np.clip((az-.36)/.3,0,1)*.62;cv=cv*(1-k[...,None])+np.array([222,168,150.])*k[...,None];k2=np.exp(-((el-13)/9)**2)*np.clip((az-.4)/.3,0,1)*.3;cv=cv*(1-k2[...,None])+np.array([150,138,160.])*k2[...,None]
    full=np.concatenate([cv,np.repeat(cv[-1:],h-hh,0)*np.linspace(.95,.6,h-hh)[:,None,None]],0);Image.fromarray(np.clip(full,0,255).astype(np.uint8)).save(OUT+name+'.png')
if __name__=='__main__':
    J={'grounds':grounds,'marks':marks,'dome':dome,'ring':ring,'behind':behind,'sky':lambda:sky('sky-evening','west','east'),'under':lambda:sky('sky-under','under','under')}
    for n in sys.argv[1:]: J[n]()
