"""python3 -I grounds.py: what one walks on in the real avenue: the promenade with its granite slabs, the pavements, Avenue de Paris with its double track, Avenue de France with its real width,
the square in front of the gate. The shade that was baked into the old grounds is kept. Map data © OpenStreetMap contributors"""
import sys,math; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
from farhouses import read
G4='/home/user/meshy-work/g4/'
def old(name,new,keep,uv=4.8,chunk=48,lift=0,turn=False):
    """an old ground in pieces along the avenue, its stones laid anew"""
    P,N,T,C,I=read(G4+name+'.glb')[0]; c=P[I].mean(1); k=np.floor((c[:,2]+1000)/chunk).astype(int); out=[]
    for q in np.unique(k):
        i=I[(k==q)&keep(c)]
        if not len(i): continue
        u=np.unique(i); m=np.zeros(len(P),int); m[u]=np.arange(len(u)); p=P[u].copy(); p[:,1]+=lift; z=p[:,2]/uv; x=p[:,0]/uv+.5; col=np.clip(C[u],0,1)**(1/2.2)
        shape.glb(f'{new}-{q}',p,N[u],np.stack([x,z] if not turn else [z,x],1),col,m[i]); out.append([f'{new}-{q}',float(p[:,2].min()),float(p[:,2].max())])
    return out
def land(name,cells,uv,shade=None,y=0.0,turn=0,step=1.6):
    """a ground of rectangles (x0,x1,z0,z1) in fine squares. shade(x,z) darkens it"""
    P,N,T,C,I=[],[],[],[],[]; k=0
    for x0,x1,z0,z1,*own in cells:
        f=[(q if callable(q) else (lambda z,q=q:np.full(np.shape(z),float(q)))) for q in (x0,x1)]; wide=max(float(f[1](np.array(z))-f[0](np.array(z))) for z in (z0,z1))
        a,b=max(1,math.ceil(wide/step)),max(1,math.ceil((z1-z0)/step)); X,Z=np.meshgrid(np.linspace(0,1,a+1),np.linspace(z0,z1,b+1)); X=f[0](Z)*(1-X)+f[1](Z)*X; p=np.stack([X.ravel(),np.full(X.size,y),Z.ravel()],1); i=(np.arange(b)[:,None]*(a+1)+np.arange(a)[None]).ravel(); t=np.stack([i,i+a+1,i+a+2,i,i+a+2,i+1],1)
        s=np.ones(len(p)) if shade is None and not own else (own[0] if own else shade)(p[:,0],p[:,2]); P.append(p); N.append(np.tile([0,1,0],(len(p),1))); T.append(np.stack([p[:,0]/uv+.5,p[:,2]/uv],1) if not turn else np.stack([p[:,2]/uv,p[:,0]/uv+.5],1)); C.append(np.stack([s]*3,1)); I.append(t+k); k+=len(p)
    shape.glb(name,*(np.concatenate(q).astype(float) if q is not I else np.concatenate(q) for q in (P,N,T,C,I)))
near=lambda v,a,w:1-np.clip(1-np.abs(v-a)/w,0,1) # 0 at a, 1 at a distance w from it
def rows(sides,w=2.6,low=.42):
    """dark at the foot of the houses"""
    return lambda x,z: np.min([low+(1-low)*near(x if ax=='x' else z,a,w) for ax,a in sides],0)
# both edges of the road in Avenue de France
ROAD=(lambda z:-10.4-3.2*(np.asarray(z,float)-348)/229,lambda z:-.8-2.8*(np.asarray(z,float)-348)/229)
if __name__=='__main__':
    made={}
    made['way']=old('ground-way','gr-way',lambda c:c[:,2]<345)
    made['north']=old('ground-north','gr-north',lambda c:(c[:,2]<345)&~((c[:,2]>76.5)&(c[:,2]<101)))
    made['south']=old('ground-south','gr-south',lambda c:c[:,2]<345)
    made['square']=old('ground-square','gr-square',lambda c:c[:,2]<9999)
    made['ring']=old('ground-ring','gr-ring',lambda c:c[:,2]<9999,chunk=2000)
    # Avenue de Paris: the fronts at z 83.5 and 100.5, two platforms, the double track between them (north is towards -x)
    W=-152; s=rows((('z',83.5),('z',100.5)),2.2)
    land('gr-paris',[(W,-16.2,83.5,88.6),(W,-16.2,95.9,100.5)],4.8,s,turn=1); land('gr-track',[(W,-16.2,88.6,95.9)],2.4,lambda x,z:np.full(len(x),.82),y=-.004)
    land('gr-corner',[(-36.2,-16.2,76.5,83.5)],4.8,None)
    # rails, let into the stone: along Avenue de Paris and over the avenue. The middle of the tracks is at z 90.6 and 93.9
    r=Room('gr-rails',.5,1,.3)
    for c in (90.6,93.9):
        for d in (-.72,.72): r.box('iron',W,262,-.02,.012,c+d-.05,c+d+.05,sides='Yz',fine=12); r.box('dark',W,262,-.02,.004,c+d+(.05 if d<0 else -.11),c+d+(.11 if d<0 else -.05),sides='Y',fine=12)
    r.write()
    # Avenue de France: the fronts are at x -18 (north) and x 6 (south); the arcades stand on the fronts and people walk below them. The road runs a little aslant, as on the map: it lies further north at the gate
    a,b=-21.6,9.4; west,east=ROAD; near2=lambda v,l,w:1-np.clip(1-np.abs(v-l)/w,0,1); foot=rows((('x',a),('x',b)),3.4,.35); foot2=rows((('x',-25.4),('x',13.0)),3.4,.35)
    land('gr-france',[(a,west,345,504,foot),(east,b,345,504,foot),(-25.6,west,504,577,foot2),(east,13.0,504,577,foot2)],4.8)
    land('gr-france-road',[(west,east,345,577)],5.0,lambda x,z:.8+.2*np.clip(np.abs(x-west(z))/1.2,0,1)*np.clip(np.abs(x-east(z))/1.2,0,1),y=-.012)
    land('gr-kerbs-granite',[(lambda z:west(z)-.16,lambda z:west(z)+.14,345,577),(lambda z:east(z)-.14,lambda z:east(z)+.16,345,577)],2,y=.006,step=6); json.dump({'made':['granite'],'solid':[]},open(G8+'gr-kerbs.json','w'))
    # the way in between the cathedral square and the street. (The ground round the gate is in victoire.py)
    land('gr-mouth',[(-36,a,300,360),(a,west,342,345),(east,b,342,345),(b,36,318,362)],4.8,None)
    json.dump(made,open(G8+'grounds.json','w')); print({k:len(v) for k,v in made.items()})
