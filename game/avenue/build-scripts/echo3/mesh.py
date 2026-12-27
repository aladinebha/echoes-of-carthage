"""Meshy's models in metres, front to +z, on the ground, with the light of the sky baked in. usage: mesh.py name ..."""
import json,struct,io,sys,math
import numpy as np
from PIL import Image,ImageFilter
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import bake,write,OUT
W='/home/user/meshy-work/'
def load(n,sub='hi'):
    p=open(W+f'av/{n}-project.txt').read().strip();p=p if p[0]=='/' else W+p
    b=open(f'{p}/{sub}/model.glb','rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);d=b[28+k:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];st=v.get('byteStride')
        assert not st or st==np.dtype(dt).itemsize*c;return np.frombuffer(d,dt,a['count']*c,o).reshape(a['count'],c)
    P,N,T,I=[],[],[],[];k0=0
    for m in j['meshes']:
        for q in m['primitives']: at=q['attributes'];p0=acc(at['POSITION']);P.append(p0);N.append(acc(at['NORMAL']));T.append(acc(at['TEXCOORD_0']));I.append(acc(q['indices']).reshape(-1,3).astype(np.int64)+k0);k0+=len(p0)
    print(n,'nodes',[{x:y for x,y in q.items() if x!='name'} for q in j['nodes']][:3],'materials',len(j['materials']))
    m=j['materials'][0]
    def img(ref): v=j['bufferViews'][j['images'][j['textures'][ref['index']]['source']]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(d[o:o+v['byteLength']])).convert('RGB')
    return np.concatenate(P),np.concatenate(N),np.concatenate(T),np.concatenate(I),img(m['pbrMetallicRoughness']['baseColorTexture'])
def points(P,I,step):
    r=np.random.default_rng(1);a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;n=np.maximum(1,(ar/step**2*1.25+r.random(len(ar))).astype(int));k=np.repeat(np.arange(len(I)),n);u=r.random(len(k));v=r.random(len(k));f=u+v>1;u[f]=1-u[f];v[f]=1-v[f];return a[k]+(b[k]-a[k])*u[:,None]+(c[k]-a[k])*v[:,None]
def make(n,out,high,turn=0,sub='hi',px=1024,step=.2,street=12,amount=.85,grade=None,wide=None,dirt=.15,paint=None,extra=None,skin=True):
    P,N,T,I,im=load(n,sub);t=math.radians(turn);R=np.array([[math.cos(t),0,math.sin(t)],[0,1,0],[-math.sin(t),0,math.cos(t)]]);P=P@R.T;N=N@R.T;lo,hi=P.min(0),P.max(0);s=high/(hi[1]-lo[1]);S=np.array([s,s,s]) if wide is None else np.array([wide/(hi[0]-lo[0]),s,s])
    P=(P-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]))*S
    e=np.clip(bake(P,N,points(P,I,step),140,cell=step*1.45,street=street,bias=step*2.2,lift=step*.7),.1,1);e=1-(1-e)*amount;e*=1-dirt*np.exp(-np.maximum(P[:,1],0)/1.2)
    a=im.resize((px,px),Image.LANCZOS)
    if grade: a=Image.fromarray(np.clip(grade(np.asarray(a).astype(np.float32)),0,255).astype(np.uint8))
    if skin: a.save(OUT+out+'.png')
    C=np.repeat(e[:,None],3,1)
    if paint: C=C*paint(P)
    if extra: P,N,T,C,I=extra(P,N,T,C,I)
    write(out,P,N,T,C,I)
if __name__=='__main__':
    def less(k,gain): return lambda a:(a.mean(2,keepdims=True)+(a-a.mean(2,keepdims=True))*k)*gain
    J={'cathedral':lambda:make('cath2','cathedral',55,sub='model',px=2048,step=.22,grade=less(.8,1.0)),
       'theatre':lambda:make('theatre','theatre',25,px=2048,step=.16,grade=less(.75,.98))}
    def yellow(P): # the body, not the wheels
        w=(P[:,1]<.66)&((np.abs(np.abs(P[:,0])-1.36)<.36)&(np.abs(P[:,2])>.62));c=np.tile([1.5,1.05,.16],(len(P),1));c[w]=1;return c
    def sign(P,N,T,C,I): # the lamp on the roof
        q=[];x,y0,y1,z=.11,1.47,1.63,.34;V=[(-x,y0,-z),(x,y0,-z),(x,y0,z),(-x,y0,z),(-x*.7,y1,-z),(x*.7,y1,-z),(x*.7,y1,z),(-x*.7,y1,z)]
        for f in((3,2,6,7),(1,0,4,5),(2,1,5,6),(0,3,7,4),(7,6,5,4)):
            k=len(P);p=np.array([V[i] for i in f],float);n=np.cross(p[1]-p[0],p[3]-p[0]);n/=np.linalg.norm(n);P=np.concatenate([P,p]);N=np.concatenate([N,np.tile(n,(4,1))]);T=np.concatenate([T,np.tile([[.09,.53]],(4,1))]);C=np.concatenate([C,np.tile([[1.6,1.5,1.2]],(4,1))]);I=np.concatenate([I,[[k,k+1,k+2],[k,k+2,k+3]]])
        return P,N,T,C,I
    g=lambda a:np.clip(a*1.18,0,255)
    J.update({'car':lambda:make('car','car',1.5,step=.03,px=1024,grade=g,dirt=.35),'taxi':lambda:make('car','taxi',1.5,step=.03,grade=g,dirt=.35,paint=yellow,extra=sign,skin=False),
      'car-light':lambda:make('car','car-light',1.5,sub='mid',step=.04,px=1024,grade=g,dirt=.35),'taxi-light':lambda:make('car','taxi-light',1.5,sub='mid',step=.04,grade=g,dirt=.35,paint=yellow,extra=sign,skin=False),'terrace-light':lambda:make('terrace','terrace',2.7,sub='light',step=.05,px=512,dirt=.3),
      'citadis':lambda:make('citadis','citadis',3.6,step=.09,px=1024,dirt=.3),'terrace':lambda:make('terrace','terrace',2.7,step=.04,px=512,dirt=.3),'scholar':lambda:make('scholar','scholar',3.4,sub='model',step=.05,px=512,dirt=.1)})
    bright=lambda a:255*(np.clip(a,0,255)/255)**.62
    J.update({'car3':lambda:make('car3','car3',1.5,sub='model',step=.035,px=1024,grade=bright,dirt=.3),'taxi3':lambda:make('taxi3','taxi3',1.6,sub='model',step=.035,px=1024,dirt=.3),'burst':lambda:make('burst','burst',2.9,sub='model',step=.06,px=1024,dirt=.2),
      'wallburst':lambda:make('wallburst','wallburst',4.2,sub='model',step=.08,px=1024,dirt=0),'rootpost':lambda:make('rootpost','rootpost',3.1,sub='model',step=.05,px=512,dirt=.1),'debris':lambda:make('debris','debris',.55,sub='model',step=.05,px=1024,dirt=.1)})
    for n in sys.argv[1:]:
        J[n]()
        if n in('burst','wallburst','rootpost'):
            a=np.asarray(Image.open(OUT+n+'.png').convert('RGB')).astype(np.float32);m=np.clip((a[...,0]-np.maximum(a[...,1],a[...,2])*1.25-26)/70,0,1)[...,None];g=np.asarray(Image.fromarray(np.clip(a*m*np.array([1.25,.8,.7]),0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS));Image.fromarray(g).save(OUT+n+'-glow.png')
