"""Straight walls and round mouldings with one picture for all, light of the sky baked into the corners. Fronts look to +z, ground is y=0."""
import json,struct,math,sys
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo3')
from atlas import A
OUT='/home/user/meshy-work/g4/'
WHITE=(1,1,1)
mul=lambda c,k:tuple(q*k for q in c)
def sphere(n):
    i=np.arange(n)+.5;y=1-2*i/n;p=i*2.399963;r=np.sqrt(1-y*y);return np.stack([r*np.cos(p),y,r*np.sin(p)],1)
def bake(P,N,occ,dirs=150,cell=.12,street=None,bias=.16,bounce=.3,lift=.05):
    """how much of the sky each corner sees, and of the ground, which gives a little light back; 1 is an open wall"""
    P=P.astype(np.float32);N=N.astype(np.float32);occ=occ.astype(np.float32);E=np.zeros(len(P),np.float32);open_=0;Q=P+N*lift
    for d in sphere(dirs).astype(np.float32):
        el=math.degrees(math.asin(d[1]));L=bounce if d[1]<0 else (.8+.35*math.sin(math.radians(el)))
        if d[1]>0 and street and d[2]>0 and el<street*d[2]: L=.4
        open_+=max(0,d[2])*(bounce if d[1]<0 else (.4 if street and el<street*max(0,d[2]) else .8+.35*d[1]))
        nd=N@d;use=np.nonzero(nd>0)[0]
        if not len(use): continue
        a=np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0)).astype(np.float32);a/=np.linalg.norm(a);b=np.cross(d,a)
        u=np.floor(occ@a/cell).astype(np.int32);v=np.floor(occ@b/cell).astype(np.int32);u0,v0=u.min(),v.min();nu,nv=u.max()-u0+1,v.max()-v0+1
        g=np.full(nu*nv,-1e9,np.float32);np.maximum.at(g,(u-u0)*nv+(v-v0),occ@d)
        q=Q[use];uq=np.floor(q@a/cell).astype(np.int32)-u0;vq=np.floor(q@b/cell).astype(np.int32)-v0;ok=(uq>=0)&(uq<nu)&(vq>=0)&(vq<nv)
        vis=np.ones(len(use),np.float32);k=np.nonzero(ok)[0];vis[k]=(q[k]@d>=g[uq[k]*nv+vq[k]]-bias);E[use]+=nd[use]*L*vis
    return E/open_
def write(name,P,N,T,C,I,double=False,out=OUT):
    P=P.astype('<f4');N=N.astype('<f4');T=T.astype('<f4');C=np.clip(C[:,:3],0,1)**2.2;C=np.concatenate([C*255+.5,np.full((len(C),1),255.)],1).astype('u1');I=I.astype('<u4').ravel()
    b=b'';v=[];a=[]
    for d,ct,ty,more in((P,5126,'VEC3',{'min':P.min(0).tolist(),'max':P.max(0).tolist()}),(N,5126,'VEC3',{}),(T,5126,'VEC2',{}),(C,5121,'VEC4',{'normalized':True}),(I,5125,'SCALAR',{})):
        v.append({'buffer':0,'byteOffset':len(b),'byteLength':d.nbytes});a.append({'bufferView':len(a),'componentType':ct,'count':len(d),'type':ty,**more});b+=d.tobytes();b+=b'\0'*(-len(b)%4)
    j=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],'materials':[{'doubleSided':double,'pbrMetallicRoughness':{}}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2,'COLOR_0':3},'indices':4,'material':0}]}],'bufferViews':v,'accessors':a,'buffers':[{'byteLength':len(b)}]}).encode();j+=b' '*(-len(j)%4)
    open(out+name+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
    print(f'{name}: {len(I)//3} triangles, {len(P)} corners, {(28+len(j)+len(b))//1024} KB, {P.min(0).round(1).tolist()} to {P.max(0).round(1).tolist()}',flush=True)
class M:
    def __init__(s,seed=3,size=(2048,2048),tiles=A): s.q=[];s.n=[];s.t=[];s.c=[];s.kind=[];s.fine=[];s.size=size;s.tiles=tiles;s.r=np.random.default_rng(seed);s.tris=[]
    def uv(s,name,part=(0,0,1,1),pad=3):
        x,y,w,h=s.tiles[name];x+=pad;y+=pad;w-=2*pad;h-=2*pad;a,b,c,d=part
        return ((x+a*w)/s.size[0],(y+b*h)/s.size[1]),((x+c*w)/s.size[0],(y+d*h)/s.size[1])
    def quad(s,q,tile,part=(0,0,1,1),c=WHITE,n=None,shade=None,fine=1.3):
        """corners: below left, below right, above right, above left, seen from outside"""
        q=np.array(q,float)
        if n is None:
            m=np.cross(q[1]-q[0],q[3]-q[0]);l=np.linalg.norm(m)
            if l<1e-9: m=np.cross(q[2]-q[1],q[3]-q[1]);l=np.linalg.norm(m)+1e-9
            n=[m/l]*4
        (u0,v0),(u1,v1)=s.uv(tile,part);sh=shade or (1,1,1,1)
        s.q.append(q);s.n.append(np.array(n,float));s.t.append(np.array(((u0,v1),(u1,v1),(u1,v0),(u0,v0))));s.c.append(np.array([[z*k for z in c] for k in sh]));s.kind.append(tile);s.fine.append(fine)
    def wall(s,x0,x1,y0,y1,z,c,tile='plaster',per=5.0,shade=None):
        if x1-x0<.01 or y1-y0<.01: return
        w=min(1,(x1-x0)/per);h=min(1,(y1-y0)/per);a=s.r.random()*(1-w);b=s.r.random()*(1-h)
        s.quad([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],tile,(a,b,a+w,b+h),c,shade=shade)
    def box(s,x0,x1,y0,y1,z0,z1,c,tile='plaster',sides='fblrtu',per=5.0,front=None,fine=1.6):
        w=lambda d:min(1,max(.02,d/per));t=tile;dx,dy,dz=w(x1-x0),w(y1-y0),w(z1-z0);a=s.r.random()*(1-dx);b=s.r.random()*(1-dy)
        if 'f' in sides:
            f,part=front if front else (t,(a,b,a+dx,b+dy));s.quad([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],f,part,c,fine=fine)
        if 'b' in sides: s.quad([(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],t,(a,b,a+dx,b+dy),c,fine=fine)
        if 'l' in sides: s.quad([(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],t,(0,b,dz,b+dy),c,fine=fine)
        if 'r' in sides: s.quad([(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],t,(0,b,dz,b+dy),c,fine=fine)
        if 't' in sides: s.quad([(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],t,(a,0,a+dx,dz),c,fine=fine)
        if 'u' in sides: s.quad([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],t,(a,0,a+dx,dz),c,fine=fine)
    def band(s,x0,x1,prof,tile,c,metres,ends=True):
        """a moulding along x: profile is a list of (height, how far it stands out, place in the picture from above)"""
        n=max(1,round((x1-x0)/metres))
        for i in range(n):
            a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n
            for (y0,z0,v0),(y1,z1,v1) in zip(prof,prof[1:]): s.quad([(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1)],tile,(0,v1,1,v0),c)
        if ends:
            back=min(p[1] for p in prof)-.05
            for (y0,z0,v0),(y1,z1,v1) in zip(prof,prof[1:]):
                if y1-y0<.01: continue
                s.quad([(x0,y0,back),(x0,y0,z0),(x0,y1,z1),(x0,y1,back)],tile,(0,v1,.04,v0),c);s.quad([(x1,y0,z0),(x1,y0,back),(x1,y1,back),(x1,y1,z1)],tile,(0,v1,.04,v0),c)
    def tube(m,pts,rs,tile,c,sides=8,per=1.0,part=(0,0,1,1),fine=9):
        pts=[np.array(p,float) for p in pts];rings=[];up=np.array([.31,.12,.94])
        for i,p in enumerate(pts):
            d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d)+1e-9;a=np.cross(d,up);a/=np.linalg.norm(a)+1e-9;b=np.cross(d,a)
            rings.append([(p+rs[i]*(math.cos(t)*a+math.sin(t)*b),math.cos(t)*a+math.sin(t)*b) for t in np.linspace(0,2*math.pi,sides+1)])
        v=0;pw,ph=part[2]-part[0],part[3]-part[1]
        for i in range(len(pts)-1):
            l=np.linalg.norm(pts[i+1]-pts[i])/per
            for k in range(sides):
                a1,b1,c1,d1=rings[i][k+1],rings[i][k],rings[i+1][k],rings[i+1][k+1];v0=v%1;v1=min(1,v0+l);cc=c(i/(len(pts)-1)) if callable(c) else c
                m.quad([a1[0],b1[0],c1[0],d1[0]],tile,(part[0]+pw*k/sides,part[1]+ph*v0,part[0]+pw*(k+1)/sides,part[1]+ph*max(v1,v0+.02)),cc,n=[a1[1],b1[1],c1[1],d1[1]],fine=fine)
            v+=l
    def lathe(m,prof,tile,c,sides=14,at=(0,0,0),rep=1,arc=(0,2*math.pi),vs=None,fine=9):
        for j,((r0,y0),(r1,y1)) in enumerate(zip(prof,prof[1:])):
            l=math.hypot(r1-r0,y1-y0)+1e-9;nr,ny=(y1-y0)/l,(r0-r1)/l;v0,v1=(vs[j],vs[j+1]) if vs else (0,1)
            for k in range(sides):
                a,b=arc[0]+(arc[1]-arc[0])*k/sides,arc[0]+(arc[1]-arc[0])*(k+1)/sides;P=lambda r,y,t:(at[0]+r*math.sin(t),at[1]+y,at[2]+r*math.cos(t));Q=lambda t:np.array((nr*math.sin(t),ny,nr*math.cos(t)))
                u=k*rep/sides%1;m.quad([P(r0,y0,a),P(r0,y0,b),P(r1,y1,b),P(r1,y1,a)],tile,(u,min(v0,v1),min(1,u+rep/sides),max(v0,v1)),c,n=[Q(a),Q(b),Q(b),Q(a)],fine=fine)
    def tri(s,pts,tile,c,n=(0,1,0)): # a triangle, its picture laid on in metres
        s.tris.append((np.array(pts,float),tile,c,np.array(n,float)))
    def build(s,warp=None):
        P,N,T,C,K,I=[],[],[],[],[],[];k=0
        for q,n,t,c,kind,f in zip(s.q,s.n,s.t,s.c,s.kind,s.fine):
            nu=max(1,math.ceil(max(np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[2]-q[3]))/f-.05));nv=max(1,math.ceil(max(np.linalg.norm(q[3]-q[0]),np.linalg.norm(q[2]-q[1]))/f-.05))
            u,v=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1));w=np.stack([(1-u)*(1-v),u*(1-v),u*v,(1-u)*v],-1).reshape(-1,4)
            P.append(w@q);nn=w@n;N.append(nn/(np.linalg.norm(nn,axis=1,keepdims=True)+1e-9));T.append(w@t);C.append(w@c);K+= [kind]*len(w)
            a=(np.arange(nv)[:,None]*(nu+1)+np.arange(nu)[None]).ravel()+k;I.append(np.stack([a,a+1,a+nu+2,a,a+nu+2,a+nu+1],1).reshape(-1,3));k+=len(w)
        for p,tile,c,n in s.tris:
            (u0,v0),(u1,v1)=s.uv(tile);lo=p.min(0);sp=max(np.ptp(p[:,0]),np.ptp(p[:,2]),1e-6);uu=(p[:,0]-lo[0])/sp;vv=(p[:,2]-lo[2])/sp
            P.append(p);N.append(np.tile(n,(3,1)));T.append(np.stack([u0+(u1-u0)*uu,v0+(v1-v0)*vv],1));C.append(np.tile(np.array(c,float),(3,1)));K+=[tile]*3;I.append(np.array([[k,k+1,k+2]]));k+=3
        P,N,T,C,I=map(np.concatenate,(P,N,T,C,I))
        if warp: P,N=warp(P,N)
        return P,N,T,C,I,K
    def points(s,P,I,K,step=.085,thin=('rail','leaf'),skip=('frame',)):
        kd=np.array(K)[I[:,0]];ok=~np.isin(kd,skip);I=I[ok];kd=kd[ok];a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]];area=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2
        n=np.where(np.isin(kd,thin),area/step**2*.35,area/step**2*1.25);n=np.maximum(1,(n+s.r.random(len(n))).astype(int));k=np.repeat(np.arange(len(I)),n);u=s.r.random(len(k));v=s.r.random(len(k));f=u+v>1;u[f]=1-u[f];v[f]=1-v[f]
        return a[k]+(b[k]-a[k])*u[:,None]+(c[k]-a[k])*v[:,None]
    def save(s,name,double=False,warp=None,street=16,step=.085,dirs=150,dirt=True,amount=1.,more=None,bounce=.3,floor=.12):
        P,N,T,C,I,K=s.build(warp);occ=s.points(P,I,K,step)
        if more is not None: occ=np.concatenate([occ,more])
        e=bake(P,N,occ,dirs,cell=step*1.45,street=street,bias=step*1.9,bounce=bounce);e=np.clip(e,floor,1.);e=1-(1-e)*amount
        if dirt: e=e*(1-.2*np.exp(-np.maximum(P[:,1],0)/.9))
        write(name,P,N,T,C*e[:,None],I,double)
        return P,N,C*e[:,None],I
