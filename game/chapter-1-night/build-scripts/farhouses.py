"""python3 -I farhouses.py: the houses of the avenue as one sees them from 70 metres away: their front as a picture, on a plain block"""
import sys,json,struct,math; sys.path.insert(0,'/root/r32scripts/night')
import numpy as np
from PIL import Image
G4='/home/user/meshy-work/g4/'; G8='/home/user/meshy-work/g8/'
def read(path):
    d=open(path,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[20+n+8:]; out=[]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0); w=np.dtype(T).itemsize*k
        if s and s!=w: q=np.stack([np.frombuffer(b,T,k,o+r*s) for r in range(a['count'])])
        else: q=np.frombuffer(b,T,a['count']*k,o).reshape(-1,k)
        q=q.astype(float); 
        if a.get('normalized'): q/=255 if T=='u1' else 65535
        return q
    for m in j['meshes']:
        for p in m['primitives']:
            A=p['attributes']; P=acc(A['POSITION']); out.append((P,acc(A['NORMAL']) if 'NORMAL' in A else None,acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((len(P),2)),acc(A['COLOR_0'])[:,:3] if 'COLOR_0' in A else np.ones((len(P),3)),acc(p['indices']).astype(int).reshape(-1,3) if 'indices' in p else np.arange(len(P)).reshape(-1,3)))
    return out
def front(path,colour,glow,ppm,side=None):
    """the front as it is seen from far away: what lies nearest to the street wins. side: 'left' or 'right' for the wall beside it instead"""
    parts=read(path)
    if side: parts=[(np.stack([-P[:,2],P[:,1],P[:,0]] if side=='right' else [P[:,2],P[:,1],-P[:,0]],1),*rest) for P,*rest in parts]
    P=np.concatenate([p[0] for p in parts]); lo,hi=P.min(0),P.max(0); W,H=round((hi[0]-lo[0])*ppm),round(hi[1]*ppm); Z=np.full((H,W),-1e9); C=np.zeros((H,W,3)); E=np.zeros((H,W,3)); th,tw=colour.shape[:2]; gh,gw=glow.shape[:2]
    for P,N,T,K,I in parts:
        x=(P[:,0]-lo[0])*ppm; y=(hi[1]-P[:,1])*ppm-(hi[1]*ppm-H); z=P[:,2]
        n=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); I=I[n[:,2]>0]
        for a,b,c in I:
            x0,x1=max(0,math.floor(min(x[a],x[b],x[c]))),min(W-1,math.ceil(max(x[a],x[b],x[c]))); y0,y1=max(0,math.floor(min(y[a],y[b],y[c]))),min(H-1,math.ceil(max(y[a],y[b],y[c])))
            if x1<x0 or y1<y0: continue
            X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); d=(y[b]-y[c])*(x[a]-x[c])+(x[c]-x[b])*(y[a]-y[c])
            if abs(d)<1e-9: continue
            u=((y[b]-y[c])*(X-x[c])+(x[c]-x[b])*(Y-y[c]))/d; v=((y[c]-y[a])*(X-x[c])+(x[a]-x[c])*(Y-y[c]))/d; w=1-u-v; q=z[a]*u+z[b]*v+z[c]*w; s=(u>-.001)&(v>-.001)&(w>-.001)&(q>Z[y0:y1+1,x0:x1+1])
            if not s.any(): continue
            t=T[a]*u[s][:,None]+T[b]*v[s][:,None]+T[c]*w[s][:,None]; k=K[a]*u[s][:,None]+K[b]*v[s][:,None]+K[c]*w[s][:,None]; Y2,X2=np.nonzero(s); Y2+=y0; X2+=x0; Z[Y2,X2]=q[s]
            C[Y2,X2]=colour[(t[:,1]%1*th).astype(int)%th,(t[:,0]%1*tw).astype(int)%tw]*np.clip(k,0,1)**(1/2.2); E[Y2,X2]=glow[(t[:,1]%1*gh).astype(int)%gh,(t[:,0]%1*gw).astype(int)%gw]
    return C,E,lo,hi
if __name__=='__main__':
    col=np.asarray(Image.open(G4+'p-houses.png' if __import__('os').path.exists(G4+'p-houses.png') else G4+'houses.png').convert('RGB'),float); gl=np.asarray(Image.open(G4+'houses-glow.png').convert('RGB'),float); names=['house-a','house-b','house-c','house-d','house-r','deco-a','deco-b','deco-c']; ppm=32; done=[]
    # the fronts; the side of the corner house, which has balconies too; and one plain side wall for all the others
    for n,file,side in [(n,n,None) for n in names]+[('corner','house-r','right'),('side','house-a','left')]:
        C,E,lo,hi=front(G4+file+'.glb',col,gl,ppm,side); print(n,C.shape,lo.round(2),hi.round(2),'empty',round(float((C.sum(2)==0).mean()),3)); done.append((n,Image.fromarray(np.clip(C,0,255).astype('uint8')).resize((C.shape[1]//2,C.shape[0]//2),Image.LANCZOS),Image.fromarray(np.clip(E,0,255).astype('uint8')).resize((C.shape[1]//2,C.shape[0]//2),Image.LANCZOS),lo.tolist(),hi.tolist()))
    W=H=0; 
    rows=[[],[]]; w=[0,0]
    for d in sorted(done,key=lambda d:-d[1].size[0]): i=int(w[1]<w[0]); rows[i].append(d); w[i]+=d[1].size[0]+4
    h=[max(d[1].size[1] for d in r)+4 for r in rows]; S=(max(w),sum(h)); print('sheet',S); A=Image.new('RGB',S,(120,112,100)); B=Image.new('RGB',S); where={}
    y=0
    for r,k in zip(rows,h):
        x=0
        for n,c,e,lo,hi in r: A.paste(c,(x+2,y+2)); B.paste(e,(x+2,y+2)); where[n]=[x+2,y+2,*c.size,lo,hi]; x+=c.size[0]+4
        y+=k
    A.save(G8+'n-fronts.png',optimize=True); B.resize((S[0]//2,S[1]//2),Image.LANCZOS).save(G8+'n-fronts-glow.png',optimize=True); json.dump({'size':S,'where':where},open(G8+'fronts.json','w')); print(where)
