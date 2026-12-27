"""The other street: houses cut in two, arches of roots, trees without leaves, plates of road, the deep under them."""
import json,math,struct,sys
import numpy as np
from PIL import Image,ImageFilter
sys.path.insert(0,'/root/r32scripts/echo3')
from atlas import A
from kit import M,mul,WHITE,write,bake,OUT
from props import root
def read(name):
    b=open(OUT+name+'.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5121:'u1',5125:'<u4',5123:'<u2'}[a['componentType']]
        return np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0];t=p['attributes'];C=(acc(t['COLOR_0'])[:,:3]/255.)**(1/2.2) if 'COLOR_0' in t else np.ones((j['accessors'][t['POSITION']]['count'],3))
    return acc(t['POSITION']).astype(float),acc(t['NORMAL']).astype(float),acc(t['TEXCOORD_0']).astype(float),C.astype(float),acc(p['indices']).ravel().reshape(-1,3).astype(int)
def soup(P,N,T,C,I): return np.concatenate([P,N,T,C],1)[I]   # triangle, corner, 3+3+2+3 numbers
def put(name,S,double=False):
    """a soup of triangles as a mesh whose equal corners are one"""
    V=S.reshape(-1,11);K=np.round(V*np.array([1000]*3+[50]*3+[8192]*2+[128]*3)).astype(np.int64);_,first,back=np.unique(K,axis=0,return_index=True,return_inverse=True);V=V[first];I=back.reshape(-1,3)
    ok=(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2]);N=V[:,3:6];N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9);write(name,V[:,:3],N,V[:,6:8],V[:,8:11],I[ok],double)
def refine(S,value,band,longest):
    for _ in range(14):
        v=value(S[...,:3]);e=np.linalg.norm(S[:,[1,2,0],:3]-S[:,:,:3],axis=2);go=(np.abs(v).min(1)<band)&(e.max(1)>longest) | ((v.min(1)<0)&(v.max(1)>0)&(e.max(1)>longest))
        if not go.any(): break
        W=S[go];k=e[go].argmax(1);r=np.arange(len(W));a,b,c=W[r,k],W[r,(k+1)%3],W[r,(k+2)%3];m=(a+b)/2;S=np.concatenate([S[~go],np.stack([a,m,c],1),np.stack([m,b,c],1)])
    return S
def half(S,v):
    """what of the triangles lies where v is above 0"""
    n=(v>0).sum(1);out=[S[n==3]]
    for want in(1,2):
        W,w=S[n==want],v[n==want]
        if not len(W): continue
        k=((w>0) if want==1 else (w<=0)).argmax(1);r=np.arange(len(W));a,b,c=W[r,k],W[r,(k+1)%3],W[r,(k+2)%3];va,vb,vc=w[r,k],w[r,(k+1)%3],w[r,(k+2)%3]
        ab=a+(b-a)*(va/(va-vb))[:,None];ac=a+(c-a)*(va/(va-vc))[:,None]
        out+= [np.stack([a,ab,ac],1)] if want==1 else [np.stack([ab,b,c],1),np.stack([ab,c,ac],1)]
    return np.concatenate(out)
def rough(seed,n=6):
    r=np.random.default_rng(seed);k=[(r.uniform(.25,1.9),r.uniform(.25,1.9),r.uniform(0,6.3),1/(i*.55+1)) for i in range(n)]
    tri=lambda t:np.abs((t/math.pi)%2-1)*2-1
    return lambda a,b:sum(w*tri(a*f+b*g*.7+p) for f,g,p,w in k)/sum(w for *_,w in k)
def tile(name,u,v): # u and v in tiles, turned back at each end so that nothing jumps
    x,y,w,h=A[name];tri=lambda t:1-np.abs((t%2)-1);return np.stack([(x+4+(w-8)*tri(u))/2048,(y+4+(h-8)*tri(v))/2048],-1)
def grid(us,vs,fn,flip=False):
    """a sheet over two lists of numbers: fn gives position, picture place and colour"""
    U,V=np.meshgrid(us,vs);P,T,C=fn(U,V);w=len(us);gu=np.gradient(P,axis=1);gv=np.gradient(P,axis=0);N=np.cross(gu,gv);N=N/(np.linalg.norm(N,axis=-1,keepdims=True)+1e-9)*(-1 if flip else 1)
    a=(np.arange(len(vs)-1)[:,None]*w+np.arange(w-1)[None]).ravel();I=np.concatenate([np.stack([a,a+1,a+w+1],1),np.stack([a,a+w+1,a+w],1)]);I=I[:,::-1] if flip else I
    return np.concatenate([P.reshape(-1,3),N.reshape(-1,3),T.reshape(-1,2),C.reshape(-1,3)],1)[I]
def split(house,how,at,seed,g=4.8,f=3.6):
    """a house in two parts along a rough line, across it or from its roof to its foot, with open rooms where it is torn"""
    S=soup(*read(house));lo,hi=S[...,:3].min((0,1)),S[...,:3].max((0,1));rg=rough(seed);x0,x1=-0.5*W[house]+.02,0.5*W[house]-.02;z0,z1=-12.9,-.06
    if how=='across':
        line=lambda x,z:at+1.5*rg(x,z*.8);value=lambda P:P[...,1]-line(P[...,0],P[...,2]);S=refine(S,value,.02,1.0);v=value(S[...,:3]);xs=np.linspace(x0,x1,max(6,int((x1-x0)/.9)));zs=np.linspace(z1,z0,13)
        def floor(U,V):
            y=line(U,V)-.5*np.clip(np.minimum(np.minimum(U-x0,x1-U),np.minimum(V-z0,z1-V))/1.2,0,1)*(1+.6*rg(U*2.3,V*2.1));k=(.34+.22*rg(U*3.1,V*2.7))[...,None];return np.stack([U,y,V],-1),tile('rock',U/3.2,V/3.2),k*np.array([1.,.78,.76])
        def ceil(U,V):
            y=line(U,V)+.5*np.clip(np.minimum(np.minimum(U-x0,x1-U),np.minimum(V-z0,z1-V))/1.2,0,1)*(1+.6*rg(U*2.7,V*1.9));k=(.3+.2*rg(U*2.9,V*3.1))[...,None];return np.stack([U,y,V],-1),tile('rock',U/3.2,V/3.2),k*np.array([1.,.66,.64])
        put(f'x-{house}-a',np.concatenate([half(S,-v),grid(xs,zs,floor)]));put(f'x-{house}-b',np.concatenate([half(S,v),grid(xs,zs,ceil,True)]))
    else:
        top=lambda x,z:hi[1];line=lambda y,z:at+1.3*rg(y,z*.8)+(y-8)*.05;value=lambda P:P[...,0]-line(P[...,1],P[...,2]);S=refine(S,value,.02,1.0);v=value(S[...,:3]);roof=ROOF[house];ys=[0.]
        while ys[-1]<roof-.05:
            y=ys[-1];b=g if y<g-.01 else y+f;ys+= [q for q in(y+.02,y+.5*(b-y),b-.34,b-.32,b) if q<roof] or [roof]
        ys=np.array(sorted(set(np.round(np.minimum(ys,roof),3))));zs=np.linspace(z1,z0,12)
        for s,nm in((-1,'a'),(1,'b')):
            def rooms(U,V,s=s):
                fl=np.where(V<g,g-V,(f-((V-g)%f))%f);slab=(fl<.33)|(V<.01)|(V>roof-.02);edge=(U>z1-.4)|(U<z0+.4);deep=np.where(slab|edge,0.,2.1+.5*rg(U*3,np.floor(V/f)*7));x=line(V,U)+s*deep;k=np.where(slab|edge,.62,.2+.1*rg(U*2,V));C=k[...,None]*np.where((slab|edge)[...,None],np.array([1.,.9,.86]),np.array([1.,.42,.36]));return np.stack([x,V,U],-1),tile('old',U/9,V/9),C
            put(f'x-{house}-{nm}',np.concatenate([half(S,s*v),grid(zs,ys,rooms,s>0)]))
W={'house-a':24.4,'house-b':18.3,'house-c':21.4,'house-d':15.2,'house-r':20.2,'deco-a':26,'deco-b':20,'deco-c':30}
ROOF={}
def houses():
    for n in W: P=read(n)[0];ROOF[n]=float(np.percentile(P[:,1],93));print(n,'roof about',round(ROOF[n],1),'top',P[:,1].max().round(1))
    split('house-a','across',11.4,1);split('house-b','down',1.5,2);split('house-c','across',9.6,3);split('house-d','down',-1.2,4);split('house-r','across',11.2,5);split('deco-a','across',11.8,6,f=3.35);split('deco-b','down',2.2,7,f=3.35);split('deco-c','across',12.6,8,f=3.35)
def arch(name,seed,span=27.,high=23.):
    """two bundles of roots that rise at both sides and meet in a point high over the street, like the rib of a cathedral"""
    m=M(seed,(512,512),{'r':(0,0,512,512)});r=np.random.default_rng(seed);n=18
    def rib(t,s): # t from the foot to the point: a pointed arch, two parts of large circles
        R=span*1.18;c=R-span;a=t*math.acos(c/R);x=-(R*math.cos(a)-c);y=R*math.sin(a)*high/(math.sqrt(R*R-c*c));return np.array((s*x,y-2.2*(1-t)**3,0.))
    for s in(-1,1):
        for q in range(5):
            ph=q*1.2566+(0 if s<0 else .6);pts=[];rs=[];w=(.62 if q==0 else .4)*r.uniform(.85,1.15)
            for i in range(n+1):
                t=i/n;p=rib(min(1.,t*1.012),s);tw=ph+t*7.;off=(.0 if q==0 else 1.)*(1.15-.75*t);spread=1+1.7*max(0,.22-t)/.22;pts.append(p+np.array((math.cos(tw)*off*.55*spread,math.sin(tw)*off*.25,math.sin(tw)*off*spread))+r.normal(0,.05,3));rs.append(w*(1.25-.72*t))
            m.tube(pts,rs,'r',WHITE,7 if q==0 else 6,1.7,fine=9)
            for i in range(2,n-1): # thorns and thin roots that hang down
                if r.random()<.36: d=np.array((r.normal(0,.7),-1 if t>.4 else r.normal(0,.6),r.normal(0,.8)));root(m,pts[i],d/np.linalg.norm(d),r.uniform(1.2,3.6)*(.5+i/n),rs[i]*.45,r,up=-1,depth=1,ground=False,sides=5)
        for k in range(7): a=r.uniform(-1.3,1.3);root(m,rib(.02,s)+np.array((0,1.6,0)),(s*math.cos(a)*r.choice([-1,1]),-.1,math.sin(a)*2),r.uniform(3,6),r.uniform(.3,.5),r,sides=6)
    # the knot at the point, which holds a crystal
    for k in range(9): a=k*.698;root(m,(math.cos(a)*.5,high-.7,math.sin(a)*.5),(math.cos(a)*.6,-.8,math.sin(a)*.6),r.uniform(1.6,3.4),r.uniform(.14,.26),r,up=-1,depth=1,ground=False,sides=5)
    P,N,T,C,I,K=m.build();e=.5+.5*np.clip(N[:,1]*.5+.5,0,1);write(name,P,N,T,C*e[:,None],I)
def bare(name,seed,H=8.6,sides=(8,6,4,3)):
    """a tree without leaves: a twisted trunk that opens into claws"""
    m=M(seed,(512,512),{'r':(0,0,512,512)});r=np.random.default_rng(seed)
    def limb(p,d,L,r0,depth):
        n=6 if depth==0 else 5;pts=[np.array(p,float)];R=[r0];d=np.array(d,float)
        for i in range(n):
            d=d+r.normal(0,.2 if depth==0 else .3,3)+np.array((0,.12 if depth else .3,0));d/=np.linalg.norm(d);pts.append(pts[-1]+d*L/n);R.append(max(.012,r0*(1-.62*(i+1)/n) if depth<3 else r0*(1-(i+1)/n)+.01))
        m.tube(pts,R,'r',WHITE,sides[depth],1.6,fine=9)
        if depth<3:
            for k in range([5,4,3][depth]): i=n if k==0 else int(r.integers(max(1,n//2),n+1));a=r.uniform(0,6.28);o=np.array((math.cos(a),r.uniform(.1,.75),math.sin(a)));q=d*.45+o*.85;limb(pts[i],q/np.linalg.norm(q),L*r.uniform(.5,.8),R[i]*.74,depth+1)
    limb((0,-.3,0),(r.uniform(-.12,.12),1,r.uniform(-.12,.12)),H*.42,.36,0)
    for k in range(6): a=k*1.047+r.uniform(-.3,.3);root(m,(math.cos(a)*.2,.35,math.sin(a)*.2),(math.cos(a),-.1,math.sin(a)),r.uniform(1.3,2.6),r.uniform(.12,.2),r,sides=5)
    P,N,T,C,I,K=m.build();e=.45+.55*np.clip(P[:,1]/6,0,1);write(name,P,N,T,C*e[:,None],I)
def plates():
    """pieces of the street that fit together: three edges, one after the other, so that each piece ends as the next one begins"""
    def edges(w,seed,amp): r=np.random.default_rng(seed);xs=np.linspace(-w/2,w/2,max(5,int(w/.9)));return xs,[np.convolve(np.concatenate([[0],r.normal(0,amp,len(xs)-2),[0]]),[.2,.6,.2],'same')+amp*1.2*(np.abs(((xs*r.uniform(.25,.5)+r.uniform(0,2))%2)-1)-.5) for _ in range(3)]
    def make(kind,w,l,scale,deep,seed,amp,sidejag,ox):
        xs,E=edges(w,seed,amp);r=np.random.default_rng(seed+50);rg=rough(seed+9);nz=max(4,int(l/1.4))
        for k in range(3):
            a,b=E[k],E[(k+1)%3];z=lambda t:(-l/2+a)*(1-t)+(l/2+b)*t   # along the way
            ts=np.linspace(0,1,nz+1);sj=[r.normal(0,sidejag,nz+1),r.normal(0,sidejag,nz+1)]
            for q in sj: q[0]=q[-1]=0
            X=np.array([xs+np.interp(xs,[-w/2,w/2],[sj[0][i],sj[1][i]]) for i in range(nz+1)]);Zz=np.array([z(t) for t in ts])
            top=np.stack([X,np.zeros_like(X),Zz],-1);tone=.72+.22*rg(X*1.1+ox,Zz*.9);crack=np.minimum(np.minimum(np.arange(nz+1),np.arange(nz+1)[::-1])[:,None],np.minimum(np.arange(len(xs)),np.arange(len(xs))[::-1])[None]);tone=tone*np.where(crack==0,.45,1)
            S=[];w_=len(xs)
            def add(P,T,C,flip=False):
                gu=np.gradient(P,axis=1);gv=np.gradient(P,axis=0);N=np.cross(gv,gu);N=N/(np.linalg.norm(N,axis=-1,keepdims=True)+1e-9)*(-1 if flip else 1);nr,nc=P.shape[:2];q=(np.arange(nr-1)[:,None]*nc+np.arange(nc-1)[None]).ravel();I=np.concatenate([np.stack([q,q+nc+1,q+1],1),np.stack([q,q+nc,q+nc+1],1)]);I=I[:,::-1] if flip else I;S.append(np.concatenate([P.reshape(-1,3),N.reshape(-1,3),T.reshape(-1,2),C.reshape(-1,3)],1)[I])
            grey=lambda t,c=(1,1,1):t[...,None]*np.array(c)
            add(top,np.stack([(X+ox)/scale,Zz/scale],-1),grey(tone))
            # the broken sides go down and inwards, darker, red where the deep shines on them
            ring=np.concatenate([top[0],top[1:-1,-1],top[-1][::-1],top[1:-1,0][::-1],top[:1,0]]);rows=[ring];c0=ring.mean(0);m_=len(ring);ph=r.uniform(.6,1.25,m_);ph[-1]=ph[0];ph=np.convolve(np.concatenate([ph[-3:-1],ph,ph[1:3]]),[.2,.6,.2],'same')[2:-2]
            for d,inn in((.32,.005),(.36*deep,.05),(.8*deep,.2),(1.05*deep,.52)): q=ring+(c0-ring)*inn*ph[:,None];q=q.copy();q[:,1]=-d*(ph if d>.4 else 1);rows.append(q)
            R=np.array(rows);u=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(ring,axis=0),axis=1))])/scale;h=-R[...,1]/scale;shade=np.array([.62,.55,.42,.42,.55])[:,None]*np.ones(m_)[None];add(R,np.stack([np.broadcast_to(u,h.shape),h],-1),shade[...,None]*np.stack([np.ones(5),np.linspace(.95,.5,5),np.linspace(.92,.46,5)],-1)[:,None],True)
            under=R[-1];cn=under.mean(0);cn[1]=-1.35*deep;U=np.stack([np.broadcast_to(cn,under.shape),under]);add(U,np.stack([U[...,0]/scale,U[...,2]/scale],-1),np.full(U.shape,1.)*np.array([.6,.3,.27]),False)
            put(f'pl-{kind}-{k}',np.concatenate(S))
    make('road',7.0,15.,7.5,1.5,1,.5,.25,3.75);make('strip',4.6,13.2,4.4,1.3,2,.45,.3,2.2);make('way',18.,13.2,4.4,2.2,3,.6,.35,0);make('side',15.,26.4,4.4,2.6,4,.8,.5,0)
def stones(name,seed,n=16,size=(5,3,5)):
    m=M(seed);r=np.random.default_rng(seed)
    for _ in range(n):
        c=r.normal(0,.5,3)*np.array(size);s=r.uniform(.15,.62)**1.5*1.3;a=r.normal(0,1,(3,3));q,_x=np.linalg.qr(a);w=np.array([s*r.uniform(.7,1.3) for _ in range(3)]);cor=lambda x,y,z:c+q@(np.array((x,y,z))*w*(1+.0*r.random()))
        jit={k:r.uniform(.72,1.12) for k in range(8)};pt=lambda i:cor(*(np.array(((i&1)*2-1,(i>>1&1)*2-1,(i>>2&1)*2-1))*jit[i]))
        k=r.uniform(.5,.85);col=(k,k*.94,k*.92)
        for f in((4,5,7,6),(1,0,2,3),(5,1,3,7),(0,4,6,2),(6,7,3,2),(0,1,5,4)):
            Q=[pt(i) for i in f];nn=np.cross(Q[1]-Q[0],Q[3]-Q[0]);mid=sum(Q)/4-c
            if nn@mid<0: Q=Q[::-1]
            u=r.random()*.6;v=r.random()*.6;m.quad(Q,'old' if r.random()<.25 else 'rock' if r.random()<.5 else 'stone',(u,v,u+.38,v+.38),col,fine=9)
    P,N,T,C,I,K=m.build();write(name,P,N,T,C,I)
def geode(name,seed,n=15):
    """red shards over the whole tear of a house, most of them at its front"""
    from props import crystal
    import props
    parts=[]
    r=np.random.default_rng(seed)
    for k in range(n): x=-10.2+20.4*(k+.5)/n+r.uniform(-.5,.5);z=-r.uniform(.2,1.8) if k%3 else -r.uniform(3,10);S=soup(*read('crystal-a' if k%2 else 'crystal-b'));a=r.uniform(0,6.28);c,q=math.cos(a),math.sin(a);R=np.array(((c,0,q),(0,1,0),(-q,0,c)));f=r.uniform(.55,1.25);S=S.copy();S[...,:3]=S[...,:3]@R.T*np.array((f,f*r.uniform(.8,1.5),f))+np.array((x,-.25,z));S[...,3:6]=S[...,3:6]@R.T;parts.append(S)
    put(name,np.concatenate(parts))
def abyss():
    """black water with red light in it, seen from high above; it repeats without a seam"""
    n=512;r=np.random.default_rng(4);yy,xx=np.mgrid[0:n,0:n]/n*2*math.pi;F=np.zeros((n,n));wx=np.zeros((n,n));wy=np.zeros((n,n))
    def wave(k,a): f=r.integers(-k,k+1,2);p=r.uniform(0,6.28);return a*np.sin(f[0]*xx+f[1]*yy+p)
    for k,a in((1,.5),(2,.34),(3,.22),(4,.16)): wx+=sum(wave(k,a) for _ in range(3));wy+=sum(wave(k,a) for _ in range(3))
    for k,a in((2,.6),(3,.5),(5,.32),(9,.2),(15,.1)):
        for _ in range(4): f=r.integers(-k,k+1,2);p=r.uniform(0,6.28);F+=a*np.sin(f[0]*(xx+wx*.55)+f[1]*(yy+wy*.55)+p)
    vein=np.exp(-(F/.16)**2);wide=np.exp(-(F/.75)**2);G=(F-F.min())/(F.max()-F.min());c=np.stack([10+16*G,9+13*G,15+18*G],-1);c=c+wide[...,None]*np.array([70,6,8.])*.8+vein[...,None]*np.array([235,48,30.])*(.35+.65*np.clip(G*1.4,0,1))[...,None]
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(OUT+'abyss.png')
def deep():
    """the walls of the deep under the houses, and the water at its ground"""
    m=[];rg=rough(33);zs=np.arange(70,-352,-4.2);ys=np.array([-.2,-1.2,-3,-5.5,-8.5,-12,-16,-20.])
    for s in(-1,1):
        def wall(U,V,s=s): x=s*(30.4+np.clip(-V,0,20)*.12+1.7*rg(U*.5,V*.6)*np.clip((-V-.2)/2,0,1));k=(.62*np.exp(-np.clip(-V,0,20)/7.5)+.12+.14*rg(U,V))[...,None];red=np.clip((-V-4)/16,0,1)[...,None];return np.stack([x,V,U],-1),np.stack([U/5.,V/5.],-1),k*(np.array([1.,.92,.95])*(1-red)+np.array([1.6,.4,.36])*red)
        m.append(grid(zs,ys,wall,s>0))
    put('cliff',np.concatenate(m),True)
    X,Zz=np.meshgrid(np.array([-60,-34,-16,0,16,34,60.]),np.linspace(75,-355,20));P=np.stack([X,np.full(X.shape,-17.),Zz],-1);w=7;a=(np.arange(19)[:,None]*w+np.arange(6)[None]).ravel();I=np.concatenate([np.stack([a,a+1,a+w+1],1),np.stack([a,a+w+1,a+w],1)]);P=P.reshape(-1,3);write('deep',P,np.tile([0.,1,0],(len(P),1)),P[:,[0,2]]/34.,np.ones((len(P),3)),I,True)
def halves(lo=-344.,hi=46.):
    """the grounds in two: what breaks, and what stays"""
    for n,wide in(('ground-way',99),('ground-road',30.9),('ground-north',99),('ground-south',99),('marks',99),('ground-ring',99),('marks-ring',99)):
        S=soup(*read(n));z=S[...,2].mean(1);x=np.abs(S[...,0].mean(1));y=S[...,1].mean(1);inn=(z<hi)&(z>lo)&(x<wide)&(y>-.2) if n not in('ground-ring','marks-ring') else (z<hi)&(z>lo)&(x<30.9);print(n,inn.sum(),(~inn).sum())
        if inn.any(): put(n+'-in',S[inn])
        if (~inn).any(): put(n+'-out',S[~inn])
if __name__=='__main__':
    J={'houses':houses,'arch-a':lambda:arch('arch-a',3),'arch-b':lambda:arch('arch-b',8,27.,20.5),'bare-a':lambda:bare('bare-a',4),'bare-b':lambda:bare('bare-b',11,7.6),'plates':plates,'stones-a':lambda:stones('stones-a',2),'stones-b':lambda:stones('stones-b',5,22,(9,5,7)),'bare-far':lambda:bare('bare-far',21,8.4,(5,4,3,3)),'geode':lambda:geode('geode',3),'abyss':abyss,'deep':deep,'halves':halves}
    for n in(sys.argv[1:] or J): J[n]()
