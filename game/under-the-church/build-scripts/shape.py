"""Surfaces in metres with the shade of corners baked in, one model for each material: used by church.py and below.py"""
import json,struct,math
import numpy as np
O='/home/user/meshy-work/g7/'
METRES={'limestone':2,'plaster':3,'floor':2,'slabs':2.4,'rock':4,'wood':1,'gold':1.5,'names':3,'glass':1,'water':2,'dark':4,'metal':1}
def wobble(P,a,seed=0,f=1.0):
    """a soft uneven field, the same at the same place, so that neighbours fit"""
    x,y,z=(P*f).T;s=seed*1.7;return a*(np.sin(1.1*x+1.7*z+s)*.35+np.sin(2.3*y-1.3*x+2*s)*.27+np.sin(2.9*z+1.9*y+s)*.22+np.sin(5.1*x+3.7*z-4.3*y)*.13+np.sin(7.3*y+6.1*z+s)*.09)
class Room:
    def __init__(s,name): s.name=name;s.parts=[];s.solid=[];s.see=[]
    def surf(s,mat,f,nu,nv,to=None,away=None,uv=None,tint=(1,1,1),rough=0,seed=0,cut=None,own=False):
        """f(u,v) gives points; it looks towards `to`, or away from `away`"""
        nu,nv=max(1,int(nu)),max(1,int(nv));u,v=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1));P=np.stack([np.broadcast_to(np.asarray(q,float),u.shape) for q in f(u,v)],-1)
        i=(np.arange(nv)[:,None]*(nu+1)+np.arange(nu)[None]).ravel();I=np.stack([i,i+1,i+nu+2,i,i+nu+2,i+nu+1],1).reshape(-1,3)
        def normals(P):
            p=P.reshape(-1,3);t=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);n=np.zeros_like(p);[np.add.at(n,I[:,k],t) for k in range(3)];return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
        n=normals(P);p=P.reshape(-1,3);ref=np.array(to if to is not None else away,float);side=np.sign(np.sum(n*(ref-p)))*(1 if to is not None else -1)
        if rough: p=p+n*side*wobble(p,rough,seed)[:,None];n=normals(p.reshape(P.shape))
        if side<0: I=I[:,::-1];n=-n
        if uv is None:
            m=METRES[mat];w=np.abs(n).mean(0);k=int(np.argmax(w));a=[(2,1),(0,2),(0,1)][k];T=np.stack([p[:,a[0]]/m,-p[:,a[1]]/m],1)
        else: T=np.stack([u.ravel()*uv[0],(1-v.ravel())*uv[1]],1)
        if cut is not None: c=p[I].mean(1);I=I[~cut(c)]
        s.parts.append((mat,p,n,T,np.tile(np.array(tint,float),(len(p),1)),I,own))
    def quad(s,mat,a,b,c,d,to=None,away=None,fine=.6,**k):
        a,b,c,d=(np.array(q,float) for q in(a,b,c,d));nu=math.ceil(max(np.linalg.norm(b-a),np.linalg.norm(c-d))/fine);nv=math.ceil(max(np.linalg.norm(d-a),np.linalg.norm(c-b))/fine)
        s.surf(mat,lambda u,v:[a[i]*(1-u)*(1-v)+b[i]*u*(1-v)+c[i]*u*v+d[i]*(1-u)*v for i in range(3)],nu,nv,to,away,**k)
    def box(s,mat,x0,x1,y0,y1,z0,z1,sides='xXYzZ',solid=False,fine=.8,**k):
        m=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);q=lambda *p:s.quad(mat,*p,away=m,fine=fine,**k)
        if 'x' in sides: q((x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0))
        if 'X' in sides: q((x1,y0,z0),(x1,y0,z1),(x1,y1,z1),(x1,y1,z0))
        if 'y' in sides: q((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1))
        if 'Y' in sides: q((x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1))
        if 'z' in sides: q((x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0))
        if 'Z' in sides: q((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1))
        if solid: s.wall(x0,x1,y0,y1,z0,z1)
    def wall(s,x0,x1,y0,y1,z0,z1): s.solid.append([round(q,3) for q in((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)])
    def lathe(s,mat,prof,at,sides=20,uv=None,**k):
        """a turned thing: (radius, height) from below to above, or inwards again"""
        pr=np.array(prof,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))]
        for a,b,l in zip(pr,pr[1:],np.diff(L)):
            m=(a+b)/2;d=b-a;n=np.array([d[1],-d[0]]);c=at[0],at[1]+m[1]-n[1]/(np.linalg.norm(n)+1e-9)*.01,at[2]
            f=lambda u,v,a=a,b=b:[at[0]+(a[0]+(b[0]-a[0])*v)*np.sin(u*2*np.pi),at[1]+a[1]+(b[1]-a[1])*v,at[2]+(a[0]+(b[0]-a[0])*v)*np.cos(u*2*np.pi)]
            P0=np.array([float(q) for q in f(np.array(0.),np.array(.5))]);to=P0+np.array([0,n[1],n[0]])/(np.linalg.norm(n)+1e-9)
            s._turned(mat,f,sides,max(1,round(l/.5)),at,n,uv or (max(1,round(2*math.pi*max(a[0],b[0])/METRES[mat])),max(.05,l/METRES[mat])),k)
    def _turned(s,mat,f,nu,nv,at,n,uv,k):
        s.surf(mat,f,nu,nv,to=(at[0],1e4 if n[1]>=0 else -1e4,at[2]),uv=uv,**k)
        # the turned side needs its own normals: outwards as the profile says
        m,p,_,T,C,I,own=s.parts[-1];r=p-np.array([at[0],0,at[2]]);r[:,1]=0;l=np.linalg.norm(r,axis=1,keepdims=True);r=r/np.maximum(l,1e-6);q=n/(np.linalg.norm(n)+1e-9);N=r*q[0]+np.array([0,q[1],0]);
        t=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);
        if np.sum(t*N[I].mean(1))<0: I=I[:,::-1]
        s.parts[-1]=(m,p,N,T,C,I,own)
    def shade(s,cell=.2,far=2.6,dirs=40,depth=.8):
        """how much is open around each corner, by short rays through small cells"""
        A=[p for p in s.parts if p[0] not in('water','glass')];pts=[]
        for mat,p,n,T,C,I,own in A:
            a,b,c=p[I[:,0]],p[I[:,1]],p[I[:,2]];k=np.maximum(1,np.ceil(np.maximum(np.linalg.norm(b-a,axis=1),np.maximum(np.linalg.norm(c-a,axis=1),np.linalg.norm(c-b,axis=1)))/(cell*.7))).astype(int)
            for q in np.unique(k):
                w=k==q;g=[(i/q,j/q) for i in range(q+1) for j in range(q+1-i)]
                for i,j in g: pts.append(a[w]*(1-i-j)+b[w]*i+c[w]*j)
        Q=np.concatenate(pts);lo=Q.min(0)-far-1;size=np.ceil((Q.max(0)+far+1-lo)/cell).astype(int);G=np.zeros(size,bool);G[tuple(np.floor((Q-lo)/cell).astype(int).T)]=True
        i=np.arange(dirs)+.5;yy=1-2*i/dirs;ph=i*2.399963;D=np.stack([np.sqrt(1-yy*yy)*np.cos(ph),yy,np.sqrt(1-yy*yy)*np.sin(ph)],1);out=[]
        for part in s.parts:
            mat,p,n,T,C,I,own=part
            if mat in('water','glass'): out.append(part);continue
            e=np.zeros(len(p));t=np.zeros(len(p));q0=p+n*cell*1.6
            for d in D:
                w=np.maximum(0,n@d);live=w>0;hit=np.zeros(len(p))
                for st in np.arange(cell*.6,far,cell*.9):
                    g=G[tuple(np.floor((q0+d*st-lo)/cell).astype(int).T)]&live;hit[g]=1-(st/far)**1.2;live&=~g
                e+=w*(1-hit);t+=w
            C=C*(1-depth*(1-e/np.maximum(t,1e-6)))[:,None];out.append((mat,p,n,T,C,I,own))
        s.parts=out
    def write(s):
        s.shade();mats=dict.fromkeys(p[0] for p in s.parts);made=[]
        for mat in mats:
            ps=[p for p in s.parts if p[0]==mat];k=0;P,N,T,C,I=[],[],[],[],[]
            for _,p,n,t,c,i,_o in ps: P.append(p);N.append(n);T.append(t);C.append(c);I.append(i+k);k+=len(p)
            P,N,T,C,I=map(np.concatenate,(P,N,T,C,I));glb(f'{s.name}-{mat}',P,N,T,C,I);made.append(mat)
        json.dump({'made':made,'solid':s.solid},open(f'{O}{s.name}.json','w'));print(s.name,made,len(s.solid),'walls')
def glb(name,P,N,T,C,I):
    P,N,T=(q.astype('<f4') for q in(P,N,T));C=np.concatenate([np.clip(C,0,1)**2.2*255+.5,np.full((len(C),1),255.)],1).astype('u1');I=I.astype('<u4').ravel();b=b'';v=[];a=[]
    for d,ct,ty,more in((P,5126,'VEC3',{'min':P.min(0).tolist(),'max':P.max(0).tolist()}),(N,5126,'VEC3',{}),(T,5126,'VEC2',{}),(C,5121,'VEC4',{'normalized':True}),(I,5125,'SCALAR',{})):
        v.append({'buffer':0,'byteOffset':len(b),'byteLength':d.nbytes});a.append({'bufferView':len(a),'componentType':ct,'count':len(d),'type':ty,**more});b+=d.tobytes()
    j=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],'materials':[{'pbrMetallicRoughness':{}}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2,'COLOR_0':3},'indices':4,'material':0}]}],'bufferViews':v,'accessors':a,'buffers':[{'byteLength':len(b)}]}).encode();j+=b' '*(-len(j)%4)
    open(O+name+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b);print(' ',name,len(I)//3,'triangles',(28+len(j)+len(b))//1024,'KB',P.min(0).round(1).tolist(),P.max(0).round(1).tolist())
