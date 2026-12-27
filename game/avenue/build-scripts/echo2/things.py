"""Trees with leaves, lamps, the clock tower, and the city behind the avenue from the map."""
import math,json,sys
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo2')
from houses import M,mul
import houses
def tube(m,pts,rs,tile,c,sides=9,per=1.0,cap=False):
    pts=[np.array(p,float) for p in pts];rings=[];up=np.array([.3,.1,.95])
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d)+1e-9;a=np.cross(d,up);a/=np.linalg.norm(a)+1e-9;b=np.cross(d,a)
        rings.append([(p+rs[i]*(math.cos(t)*a+math.sin(t)*b),math.cos(t)*a+math.sin(t)*b) for t in np.linspace(0,2*math.pi,sides+1)])
    v=0
    for i in range(len(pts)-1):
        l=np.linalg.norm(pts[i+1]-pts[i])/per
        for k in range(sides):
            A,B,C,D=rings[i][k+1],rings[i][k],rings[i+1][k],rings[i+1][k+1];v0=v%1;v1=min(1,v0+l);cc=c(i/(len(pts)-1)) if callable(c) else c
            m.quad([A[0],B[0],C[0],D[0]],tile,(k/sides,v0,(k+1)/sides,max(v1,v0+.02)),cc,n=[A[1],B[1],C[1],D[1]])
        v+=l
def lathe(m,prof,tile,c,sides=14,at=(0,0,0)):
    for (r0,y0),(r1,y1) in zip(prof,prof[1:]):
        s=math.hypot(r1-r0,y1-y0)+1e-9;nr,ny=(y1-y0)/s,(r0-r1)/s
        for k in range(sides):
            a,b=2*math.pi*k/sides,2*math.pi*(k+1)/sides;P=lambda r,y,t:(at[0]+r*math.sin(t),at[1]+y,at[2]+r*math.cos(t));Q=lambda t:np.array((nr*math.sin(t),ny,nr*math.cos(t)))
            m.quad([P(r0,y0,a),P(r0,y0,b),P(r1,y1,b),P(r1,y1,a)],tile,(k/sides,0,(k+1)/sides,1),c,n=[Q(a),Q(b),Q(b),Q(a)])
def tree(name,seed,cards,size,sides):
    m=M((1024,512),{'leaf':(0,0,500,512),'bark':(516,0,506,512)});r=np.random.default_rng(seed)
    bark=lambda t:mul((.95,.9,.82),1-.45*t);b=(r.uniform(-.18,.18),r.uniform(-.18,.18))
    trunk=[(0,-.1,0),(.02,.12,0),(b[0]*.5,.9,b[1]*.4),(b[0],1.8,b[1]),(b[0]*.8,2.55,b[1]*.9)]
    tube(m,trunk,[.36,.24,.185,.17,.18],'bark',bark,sides,1.6)
    for k in range(5):
        a=k*1.257+r.uniform(-.3,.3);o=np.array(trunk[-1]);e=(math.cos(a)*1.25,3.95,math.sin(a)*1.6);tube(m,[o-(0,.12,0),o+(math.cos(a)*.35,.55,math.sin(a)*.42),e],[.13,.1,.05],'bark',mul((.8,.76,.68),.75),max(5,sides-3),1.6)
    c0=np.array((0,5.15,0));H=np.array((1.95,1.85,2.62))
    # the dark inside, a rounded block
    def onbox(u,v,k,h):
        d=np.array((math.cos(v)*math.cos(u),math.sin(v),math.cos(v)*math.sin(u)));p=6.5;q=(np.abs(d/h)**p).sum()**(-1/p);return d*q
    nu,nv=14,8;kk=.84
    for i in range(nu):
        for j in range(nv):
            u0,u1=2*math.pi*i/nu,2*math.pi*(i+1)/nu;v0,v1=-math.pi/2+math.pi*j/nv,-math.pi/2+math.pi*(j+1)/nv
            q=[c0+onbox(u1,v0,0,H*kk),c0+onbox(u0,v0,0,H*kk),c0+onbox(u0,v1,0,H*kk),c0+onbox(u1,v1,0,H*kk)];n=[(z-c0)/np.linalg.norm(z-c0) for z in q]
            m.quad(q,'bark',(.4,.4,.5,.5),(.17,.25,.09),n=n)
    # leaves: pictures of twigs on the outside, each looks outwards but a little aslant
    for k in range(cards):
        y=1-2*(k+.5)/cards;v=math.asin(y);u=k*2.39996+r.uniform(-.2,.2);p=onbox(u,v,0,H)*r.uniform(.86,1.03);g=np.abs(p/H)**6*np.sign(p)/H;n=g/np.linalg.norm(g)
        soft=n*.65+p/np.linalg.norm(p)*.35;soft/=np.linalg.norm(soft);f=n+r.normal(0,.33,3);f/=np.linalg.norm(f);a=np.cross(f,(.13,.98,.1));a/=np.linalg.norm(a);b2=np.cross(f,a);t=r.uniform(0,6.28);a,b2=a*math.cos(t)+b2*math.sin(t),-a*math.sin(t)+b2*math.cos(t)
        s=size*r.uniform(.8,1.15);c=c0+p;hi=(p[1]/H[1]+1)/2;sh=(.5+.55*hi)*r.uniform(.82,1.12);col=(sh*1.04,sh,sh*.86)
        m.quad([c-a*s-b2*s,c+a*s-b2*s,c+a*s+b2*s,c-a*s+b2*s],'leaf',(0,0,1,1),col,n=[soft]*4)
    m.save(name,True)
def lantern():
    m=M((256,128),{'iron':(0,0,126,128),'light':(130,0,126,128)});I=(1,1,1)
    lathe(m,[(.3,0),(.3,.1),(.24,.14),(.24,.34),(.27,.38),(.2,.46),(.15,.62),(.17,.66),(.11,.74),(.085,.95),(.075,2.2),(.09,2.24),(.09,2.3),(.07,2.34),(.055,3.35),(.1,3.42),(.1,3.52),(.06,3.6),(.045,4.35),(.085,4.42),(.05,4.5),(.02,4.75),(0,4.8)],'iron',I,14)
    for k in range(4):
        a=k*math.pi/2+math.pi/4;d=np.array((math.sin(a),0,math.cos(a)));P=lambda r,y:d*r+(0,y,0)
        tube(m,[P(.05,3.5),P(.22,3.72),P(.3,4.05),P(.42,4.32),P(.62,4.4),P(.78,4.28),P(.8,4.12)],[.03,.03,.028,.028,.028,.026,.024],'iron',I,7)
        tube(m,[P(.06,4.15),P(.2,4.3),P(.36,4.26),P(.36,4.1),P(.26,4.08)],[.018]*5,'iron',I,6)
        c=P(.8,0);lathe(m,[(.03,4.14),(.06,4.1),(.07,4.02),(.13,3.94),(.2,3.8),(.27,3.76),(.27,3.73),(.17,3.72)][::-1],'iron',I,14,c)
        lathe(m,[(.215*math.sin(math.pi*j/8),3.545-.215*math.cos(math.pi*j/8)) for j in range(9)],'light',I,14,c)
    m.save('lamp4')
def clock():
    T={'net':(0,0,512,512),'face':(512,0,512,512),'stone':(1024,0,512,512)};m=M((1536,512),T);g=(1,.93,.78)
    lathe(m,[(9,0),(9,.35),(8.2,.35),(8.2,.7),(7.4,.7),(7.4,1.05),(0,1.05)],'stone',(1,1,1),40)
    def section(y0,y1,a,b,n,cols,tile='net',c=g):
        for s in range(4):
            t=s*math.pi/2;R=lambda x,y,z:(x*math.cos(t)+z*math.sin(t),y,-x*math.sin(t)+z*math.cos(t))
            for i in range(n):
                u0,u1=i/n,(i+1)/n;w0,w1=a+(b-a)*u0,a+(b-a)*u1;v0,v1=y0+(y1-y0)*u0,y0+(y1-y0)*u1
                for k in range(cols): x=lambda w,q:-w+2*w*q/cols;m.quad([R(x(w0,k),v0,w0),R(x(w0,k+1),v0,w0),R(x(w1,k+1),v1,w1),R(x(w1,k),v1,w1)],tile,c=c)
    def rim(y,h,w,out):
        for s in range(4):
            t=s*math.pi/2;R=lambda x,yy,z:(x*math.cos(t)+z*math.sin(t),yy,-x*math.sin(t)+z*math.cos(t));q=w+out
            m.quad([R(-q,y,q),R(q,y,q),R(q,y+h,q),R(-q,y+h,q)],'stone',(0,0,1,.1),(.95,.78,.46));m.quad([R(-q,y+h,q),R(q,y+h,q),R(w,y+h,w),R(-w,y+h,w)],'stone',(0,0,1,.1),(1,.85,.55));m.quad([R(-w,y,w),R(w,y,w),R(q,y,q),R(-q,y,q)],'stone',(0,0,1,.1),(.4,.32,.2))
    section(1.05,7,3.1,2.95,2,2);rim(7,.45,2.95,.22);section(7.4,27.5,2.9,2.3,7,2);rim(27.5,.45,2.3,.25);section(27.9,32.4,2.3,2.25,1,1,'face',(1,1,1));rim(32.4,.45,2.25,.25);section(32.8,36.5,2.2,1.5,1,1);section(36.5,38,1.5,0.02,1,1)
    for s in range(4):
        t=s*math.pi/2+math.pi/4
        for (y0,w0),(y1,w1) in (((1.05,3.1),(7,2.95)),((7.4,2.9),(27.5,2.3)),((27.9,2.3),(32.4,2.25)),((32.8,2.2),(36.5,1.5))):
            r=1.414;tube(m,[(math.sin(t)*w0*r,y0,math.cos(t)*w0*r),(math.sin(t)*w1*r,y1,math.cos(t)*w1*r)],[.17,.15],'stone',(.9,.72,.4),6,4)
    m.save('clocktower')
def ears(P):
    idx=list(range(len(P)));out=[]
    X=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);guard=0
    while len(idx)>3 and guard<4000:
        guard+=1;ok=False
        for k in range(len(idx)):
            i,j,l=idx[k-1],idx[k],idx[(k+1)%len(idx)];a,b,c=P[i],P[j],P[l]
            if X(a,b,c)<=1e-9: continue
            if any(X(a,b,P[q])>=0 and X(b,c,P[q])>=0 and X(c,a,P[q])>=0 for q in idx if q not in(i,j,l)): continue
            out.append((i,j,l));idx.pop(k);ok=True;break
        if not ok: break
    if len(idx)==3: out.append(tuple(idx))
    return out
def behind():
    sys.argv=['map'];import importlib.util;sp=importlib.util.spec_from_file_location('mp','/root/r32scripts/echo2/map.py');mp=importlib.util.module_from_spec(sp);sp.loader.exec_module(mp)
    r=np.random.default_rng(12);ch={};n=0
    tint=[(1,.98,.94),(1,.95,.86),(.98,.93,.86),(1,1,1),(.99,.9,.78),(.95,.93,.92)]
    for i,t,g in mp.W:
        if 'building' not in t or t.get('name') in('المسرح البلدي بتونس','كاتدرائية تونس','فندق الهناء تونس الدولي','فندق أفريقا زوالي'): continue
        P=[(-(y-4.5),604-x) for x,y in map(mp.f,g)]
        if P[0]==P[-1]: P.pop()
        if len(P)<3: continue
        side=1 if sum(p[0] for p in P)>0 else -1;zs=[p[1] for p in P];z=sum(zs)/len(P)
        if z>470 or z<-420: continue
        square=z<-230 # past the last houses of the row there is nothing before them
        lim=30 if square else 47.5
        P=[(side*max(lim,abs(p[0])) if p[0]*side>0 else side*lim,p[1]) for p in P];Q=[]
        for p in P:
            if not Q or math.hypot(p[0]-Q[-1][0],p[1]-Q[-1][1])>.6: Q.append(p)
        if len(Q)>2 and math.hypot(Q[0][0]-Q[-1][0],Q[0][1]-Q[-1][1])<=.6: Q.pop()
        if len(Q)<3: continue
        area=sum(Q[k-1][0]*Q[k][1]-Q[k][0]*Q[k-1][1] for k in range(len(Q)))/2
        if abs(area)<25: continue
        # in (x, -z) counter-clockwise seen from above
        P=[(p[0],-p[1]) for p in Q];area=-area
        if area<0: P=P[::-1]
        try: h=float(str(t.get('height','')).strip("' m"))
        except ValueError: h=float(r.choice([10,13.2,13.2,16.5,16.5,19.8]))
        m=ch.setdefault((side,int((z+420)//180)),M());fl=max(2,round(h/3.3));c=mul(tint[int(r.integers(len(tint)))],r.uniform(.9,1));n+=1
        for k in range(len(P)):
            a,b=P[k-1],P[k];l=math.hypot(b[0]-a[0],b[1]-a[1]);w=max(1,round(l/3.4))
            blind=l<2.5
            for u in range(w):
                p=(a[0]+(b[0]-a[0])*u/w,a[1]+(b[1]-a[1])*u/w);q=(a[0]+(b[0]-a[0])*(u+1)/w,a[1]+(b[1]-a[1])*(u+1)/w)
                for f in range(fl):
                    y0,y1=f*3.3,(f+1)*3.3;tl='plaster' if blind or (u+f*7)%9==4 else ('old1' if r.random()<.3 else 'old0')
                    if f==0 and r.random()<.35: tl=f'shop{int(r.integers(6))}'
                    m.quad([(p[0],y0,-p[1]),(q[0],y0,-q[1]),(q[0],y1,-q[1]),(p[0],y1,-p[1])],tl,c=(1,1,1) if tl[:4]=='shop' else mul(c,.86 if f==0 else 1))
            m.quad([(a[0],fl*3.3,-a[1]),(b[0],fl*3.3,-b[1]),(b[0],fl*3.3+.9,-b[1]),(a[0],fl*3.3+.9,-a[1])],'plaster',(0,0,1,.2),c)
            m.quad([(b[0],fl*3.3,-b[1]),(a[0],fl*3.3,-a[1]),(a[0],fl*3.3+.9,-a[1]),(b[0],fl*3.3+.9,-b[1])],'plaster',(0,0,1,.2),mul(c,.8))
        for A,B,C in ears(P):
            y=fl*3.3;p=[P[A],P[B],P[C]];(u0,v0),(u1,v1)=m.uv('roof');k=len(m.p)
            for j,(px,pz) in enumerate(p): m.p.append(np.array((px,y,-pz)));m.n.append((0,1,0));m.t.append([(u0,v0),(u1,v0),(u1,v1)][j]);m.c.append(c)
            m.i+=[k,k+1,k+2]
        cx,cz=sum(p[0] for p in P)/len(P),-sum(p[1] for p in P)/len(P)
        for _ in range(int(min(9,abs(area)/110))+1):
            x,zz=cx+r.uniform(-7,7),cz+r.uniform(-7,7);s=r.uniform(.5,1.6);m.box(x-s,x+s,fl*3.3,fl*3.3+r.uniform(1,2.6),zz-s,zz+s,c,sides='fblrt')
    names=[]
    for (s,k),m in ch.items():
        if len(m.p)<3: continue
        nme=f"city-{'s' if s>0 else 'n'}{k}";m.save(nme);names.append(nme)
    json.dump(names,open('/home/user/meshy-work/game3/city.json','w'));print('buildings behind',n)
tree('tree-a',1,300,.62,10);tree('tree-b',2,280,.64,10);tree('tree-far',3,90,1.05,6);lantern();clock();behind()
