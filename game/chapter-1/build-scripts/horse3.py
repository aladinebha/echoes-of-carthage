"""python3 -I horse3.py: gives the horse a skeleton of 17 bones and three moves (idle, walk, run); it looks towards +z like the other figures"""
import sys;sys.path.insert(0,'/root/r32scripts/echo10')
from props3 import *
pi=np.pi;P,N,U,I,im=read('steed');low=P[:,1].min()
X=.104
J=[('Trunk',None,(0,.1,-.1)),('Neck',0,(0,.25,.2)),('Head',1,(0,.65,.69)),('Tail',0,(0,.33,-.73)),('Tail2',3,(0,.02,-.86))]
LEG={'LF':(X,1),'RF':(-X,1),'LB':(X,0),'RB':(-X,0)}
for k,(x,f) in LEG.items():
    b=len(J);J+=[(k+' upper',0,(x,.12,.32) if f else (x,.15,-.55)),(k+' lower',b,(x,-.42,.24) if f else (x,-.33,-.69)),(k+' foot',b+1,(x,-.65,.235) if f else (x,-.65,-.66))]
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
x,y,z=P.T;w=np.zeros((len(P),len(J)))
neck=S(-.04,.16,(z-.2)*.77+(y-.25)*.63)*(z>.05);head=S(.58,.74,z*.92+(y-.65)*-.25+.0)*S(.1,.35,y)
tail=S(-.7,-.79,z)*(y<.42)
w[:,2]=neck*head;w[:,1]=neck*(1-head)
t2=S(.16,-.12,y);w[:,3]=tail*(1-t2);w[:,4]=tail*t2
rest=(1-neck)*(1-tail)
for k,(xx,f) in LEG.items():
    b=[n for n,_,_ in J].index(k+' upper');side=S(-.03,.03,x*np.sign(xx));ky=-.42 if f else -.33
    on=(S(.12,-.1,y) if f else S(.2,-.1,y))*(S(.0,.1,z) if f else S(-.3,-.42,z))*side*rest
    lo=S(ky+.05,ky-.05,y);ft=S(-.6,-.69,y);w[:,b]+=on*(1-lo);w[:,b+1]+=on*lo*(1-ft);w[:,b+2]+=on*lo*ft
w[:,0]=np.clip(1-w[:,1:].sum(1),0,1);o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
P[:,1]-=low;J=[(n,p,(a,b-low,c)) for n,p,(a,b,c) in J]
B=Bin();at={'POSITION':B.add(P.astype('<f4'),'VEC3',5126,True),'NORMAL':B.add(N.astype('<f4'),'VEC3',5126),'TEXCOORD_0':B.add(U,'VEC2',5126),'JOINTS_0':B.add(o.astype('u1'),'VEC4',5121),'WEIGHTS_0':B.add(ww.astype('<f4'),'VEC4',5126)}
i=B.add(I.ravel(),'SCALAR',5125);at0=np.array([p for _,_,p in J]);inv=np.tile(np.eye(4),(len(J),1,1));inv[:,:3,3]=-at0;ib=B.add(inv.transpose(0,2,1).reshape(-1,16).astype('<f4'),'MAT4',5126)
nodes=[{'name':n,'translation':(at0[k]-(at0[p] if p is not None else 0)).round(5).tolist(),'children':[c for c,(_,q,_) in enumerate(J) if q==k]} for k,(n,p,_) in enumerate(J)]
for n in nodes:
    if not n['children']: n.pop('children')
nodes+=[{'name':'steed','mesh':0,'skin':0},{'name':'Armature','children':[0,len(J)]}]
bi=io.BytesIO();im.resize((1024,1024),Image.LANCZOS).save(bi,'JPEG',quality=92)
def clip(name,T,A,phase,flex,body,neckA,tailA,run):
    n=33;t=np.linspace(0,T,n).astype('<f4');ti=B.add(t,'SCALAR',5126,True);ch=[];sa=[];u=np.linspace(0,1,n)
    def rot(b,a,axis=0): q=np.zeros((n,4));q[:,axis]=np.sin(a/2);q[:,3]=np.cos(a/2);put(b,'rotation',q,'VEC4')
    def put(b,path,v,ty): sa.append({'input':ti,'output':B.add(np.asarray(v,'<f4'),ty,5126),'interpolation':'LINEAR'});ch.append({'sampler':len(sa)-1,'target':{'node':b,'path':path}})
    s=2*pi*u;rot(0,body*np.sin(s+.6));put(0,'translation',np.stack([0*u,at0[0][1]+(.035 if run else .008)*np.sin(s*(1 if run else 2)),0*u+at0[0][2]],1),'VEC3')
    rot(1,neckA[0]+neckA[1]*np.sin(s*(1 if run or not A else 2)+1.4));rot(2,.05*np.sin(s+.4)-(.25 if run else 0));rot(3,tailA[0]+.06*np.sin(s*1),0);rot(4,tailA[1]*np.sin(s+1),2 if not run else 0)
    for k,(xx,f) in LEG.items():
        b=[q for q,_,_ in J].index(k+' upper');v=(u-phase[k])%1;sw=np.where(v>.5,np.sin(pi*(v-.5)*2)**2,0);rot(b,-A*np.cos(2*pi*v)*(1 if f else .9)-(.25*flex*sw if f else .35*flex*sw));rot(b+1,(1 if f else -.75)*flex*sw);rot(b+2,(.8 if f else 1.1)*flex*sw)
    return {'name':name,'channels':ch,'samplers':sa}
Z=dict(LF=0,RF=0,LB=0,RB=0)
an=[clip('idle',4,0,Z,0,.004,(.12,.07),(0,.12),False),clip('walk',1.15,.3,dict(LB=0,LF=.25,RB=.5,RF=.75),.75,.01,(.05,.05),(-.05,.1),False),clip('run',.52,.62,dict(LB=0,RB=.12,LF=.5,RF=.64),1.35,.07,(.32,.1),(.75,.12),True)]
bv=len(B.v)
while len(B.b)%4: B.b.append(0)
B.v.append({'buffer':0,'byteOffset':len(B.b),'byteLength':len(bi.getvalue())});B.b+=bi.getvalue()
pack(f'{W}/stand/steed-moves.glb',{'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[len(J)+1]}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':i,'material':0}]}],'skins':[{'joints':list(range(len(J))),'inverseBindMatrices':ib,'skeleton':0}],'animations':an,'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.7}}],'textures':[{'source':0}],'images':[{'bufferView':bv,'mimeType':'image/jpeg'}],'bufferViews':B.v,'accessors':B.a},B.b)
im.resize((1024,1024),Image.LANCZOS).save(f'{W}/game/steed.png');print('bones',len(J))
