"""python3 -I tramdoor.py: the second car of the metro with a real opening where a door was painted, the two leaves of that door, and what is seen behind it. In the metres of the model (the train is shown 1.3 times larger)"""
import sys,json,struct,math; sys.path.insert(0,'/root/r32scripts/night')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from fxmesh import shape
G8='/home/user/meshy-work/g8/'; shape.O=G8
def read(path):
    g=open(path,'rb').read(); n=struct.unpack('<I',g[12:16])[0]; J=json.loads(g[20:20+n]); b=g[28+n:]; pr=J['meshes'][0]['primitives'][0]
    def get(i):
        a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        q=np.frombuffer(b,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c); return q/255. if a.get('normalized') else q
    A=pr['attributes']; return [get(A[k]).astype(float) for k in('POSITION','NORMAL','TEXCOORD_0','COLOR_0')]+[get(pr['indices']).reshape(-1,3).astype(int)]
P,N,T,C,I=read(sys.argv[1]); X0,X1,Y0,Y1=2.775,3.545,.232,1.748
V=np.concatenate([P,N,T,C[:,:3]],1); out=[]
def cut(poly,axis,at,keep):
    """the piece of a polygon on one side of a plane, and the rest"""
    def side(sign):
        r=[]
        for a,b in zip(poly,poly[1:]+poly[:1]):
            da,db=sign*(a[axis]-at),sign*(b[axis]-at)
            if da>=0: r.append(a)
            if (da>0)!=(db>0) and da!=db: r.append(a+(b-a)*(da/(da-db)))
        return r if len(r)>2 else []
    return side(keep),side(-keep)
keep=[]; hit=0
for t in I:
    p=[V[k] for k in t]; c=V[t]
    if not (c[:,2].mean()<-.6 and c[:,0].max()>X0 and c[:,0].min()<X1 and c[:,1].max()>Y0 and c[:,1].min()<Y1): keep.append(p); continue
    hit+=1
    for axis,at,q in ((0,X0,1),(0,X1,-1),(1,Y0,1),(1,Y1,-1)):
        p,rest=cut(p,axis,at,q)
        if rest: keep+=[[rest[0],rest[k],rest[k+1]] for k in range(1,len(rest)-1)]
        if not p: break
A=np.array(keep).reshape(-1,11); U,inv=np.unique(A.round(5),axis=0,return_inverse=True); print(hit,'triangles of the hull are cut')
n=U[:,3:6]/np.maximum(1e-6,np.linalg.norm(U[:,3:6],axis=1,keepdims=True)); shape.glb('citadis-open',U[:,:3],n,U[:,6:8],np.clip(U[:,8:11],0,1)**(1/2.2),inv.reshape(-1,3))
class Bits:
    def __init__(s): s.P,s.N,s.T,s.C,s.I=[],[],[],[],[]
    def quad(s,p,n,col=(1,1,1),uv=((0,1),(1,1),(1,0),(0,0))):
        k=len(s.P); s.P+=p; s.N+=[n]*4; s.T+=uv; s.C+=[col]*4 if not isinstance(col,list) else col; f=np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0])); s.I+=[(k,k+1,k+2),(k,k+2,k+3)] if f@np.array(n)>0 else [(k,k+2,k+1),(k,k+3,k+2)]
    def box(s,a,b,col,sides='xXyYzZ'):
        for ax,ch in enumerate('xyz'):
            for sg,c in((0,ch),(1,ch.upper())):
                if c not in sides: continue
                u,v=[k for k in range(3) if k!=ax]; q=[]
                for i,j in((0,0),(1,0),(1,1),(0,1)): p=[0,0,0]; p[ax]=(a,b)[sg][ax]; p[u]=(a,b)[i][u]; p[v]=(a,b)[j][v]; q.append(tuple(p))
                n=[0,0,0]; n[ax]=1 if sg else -1; s.quad(q,tuple(n),tuple(k*{0:.8,1:1.,2:.9}[ax] for k in col))
    def write(s,name): shape.glb(name,*map(np.array,(s.P,s.N,s.T,s.C,s.I)))
mid=(X0+X1)/2
for name,a,b in(('a',X0,mid),('b',mid,X1)):
    s=Bits(); z0,z1=-.925,-.9; s.box((a,Y0,z0),(b,Y1,z1),(.12,.12,.13),'xXyYZ'); s.quad([(b,Y0,z0),(a,Y0,z0),(a,Y1,z0),(b,Y1,z0)],(0,0,-1)); s.write('tram-leaf-'+name)
# what is seen through the opening: floor, a lit wall with dark windows, two rows of seats, poles
s=Bits(); x0,x1,y0,y1,z0,z1=1.9,3.72,Y0,1.93,-.86,.8; warm=(1,.9,.7); cream=(.86,.78,.6)
L=lambda c,k: tuple(q*k for q in c)
s.quad([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],(0,1,0),(.2,.17,.15)); s.quad([(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)],(0,-1,0),L(warm,.9))
s.quad([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],(0,0,-1),[L(cream,.42),L(cream,.42),L(cream,.8),L(cream,.8)])
for x,n in((x0,1),(x1,-1)): s.quad([(x,y0,z0),(x,y0,z1),(x,y1,z1),(x,y1,z0)],(n,0,0),[L(cream,.35),L(cream,.35),L(cream,.7),L(cream,.7)])
for a,b in((2.0,2.72),(2.86,3.6)): s.quad([(a,.98,z1-.01),(b,.98,z1-.01),(b,1.62,z1-.01),(a,1.62,z1-.01)],(0,0,-1),(.05,.07,.11)); s.box((a-.03,.94,z1-.03),(b+.03,.98,z1),(.1,.1,.1)); s.box((a-.03,1.62,z1-.03),(b+.03,1.66,z1),(.1,.1,.1))
s.box((x0,1.86,-.12),(x1,1.9,.12),(1.6,1.5,1.25)) # the lamp under the ceiling
for x in(2.06,2.42,3.0,3.36): s.box((x,y0+.28,.36),(x+.32,y0+.34,.74),(.1,.34,.18)); s.box((x,y0+.34,.7),(x+.32,y0+.78,.76),(.12,.4,.22)); s.box((x+.12,y0,.5),(x+.2,y0+.28,.6),(.25,.25,.25))
def pole(x,z,r=.014):
    for k in range(6):
        a,b=k*math.pi/3,(k+1)*math.pi/3; f=lambda q,y:(x+r*math.sin(q),y,z+r*math.cos(q)); s.quad([f(a,y0),f(b,y0),f(b,y1),f(a,y1)],(math.sin((a+b)/2),0,math.cos((a+b)/2)),(.95,.72,.12))
pole(2.62,-.35); pole(3.62,-.35); pole(mid,.1)
s.box((X0-.03,Y0-.02,-.9),(X1+.03,Y0+.012,-.78),(.55,.5,.12),'Yz')
for a,b in((X0-.03,X0),(X1,X1+.03)): s.box((a,Y0,-.905),(b,Y1,-.74),(.06,.06,.06),'xXz')
s.box((X0-.03,Y1,-.905),(X1+.03,Y1+.03,-.72),(.06,.06,.06),'yz')
s.write('tram-room')
# one leaf: a black frame, a tall window with the light of the car behind it, a dark one below, the rubber at the edge, a handle
W,H=256,1024; im=Image.new('RGB',(W,H),(17,18,19)); d=ImageDraw.Draw(im); gl=Image.new('RGB',(W,H)); e=ImageDraw.Draw(gl)
def pane(y0,y1,top,low,shine):
    for y in range(y0,y1):
        k=(y-y0)/(y1-y0); c=tuple(int(a+(b-a)*k) for a,b in zip(top,low)); d.line([(40,y),(W-41,y)],fill=c); e.line([(40,y),(W-41,y)],fill=tuple(int(v*shine) for v in c))
    for q in(d,): q.rectangle([36,y0-4,W-37,y1+3],outline=(5,5,6),width=5)
pane(46,680,(250,222,166),(176,134,90),.8); pane(742,950,(120,92,66),(70,52,40),.35)
for q in(d,e): q.polygon([(120,390),(150,372),(182,390),(196,470),(196,679),(108,679),(108,470)],fill=(92,68,48) if q is d else (40,28,18)); q.ellipse([128,318,176,378],fill=(92,68,48) if q is d else (40,28,18))
d.rectangle([0,0,7,H],fill=(6,6,7)); d.rectangle([W-8,0,W,H],fill=(6,6,7)); d.rectangle([14,500,24,640],fill=(190,190,186)); d.rectangle([44,700,W-45,712],fill=(214,180,30))
im.filter(ImageFilter.GaussianBlur(.8)).save(G8+'n-tramdoor.png'); gl.filter(ImageFilter.GaussianBlur(1)).save(G8+'n-tramdoor-glow.png')
