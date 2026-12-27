"""python3 -I phone.py: where a phone lies between Rania's hands while she types, as seen from the right hand's bone"""
import json, struct, numpy as np
b=open('/home/user/meshy-work/rania-moves.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); d=b[28+n:]
N=g['nodes']; par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
    return np.frombuffer(d,np.float32,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
an=next(a for a in g['animations'] if a['name']=='phone')
def world(t):
    P={i:[np.array(x.get('translation',[0,0,0]),float),np.array(x.get('rotation',[0,0,0,1]),float),np.array(x.get('scale',[1,1,1]),float)] for i,x in enumerate(N)}
    for c in an['channels']:
        s=an['samplers'][c['sampler']]; T=acc(s['input'])[:,0]; k=min(np.searchsorted(T,t),len(T)-1); P[c['target']['node']][{'translation':0,'rotation':1,'scale':2}[c['target']['path']]]=acc(s['output'])[k].astype(float)
    def M(i):
        p,q,s=P[i]; x,y,z,w=q; R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        m=np.eye(4); m[:3,:3]=R*s; m[:3,3]=p; return M(par[i])@m if i in par else m
    return {x.get('name'):M(i) for i,x in enumerate(N)}
for t in (0.2,1.0,1.7):
    w=world(t); r,l=w['RightHand'],w['LeftHand']; print(t,'R',r[:3,3].round(3),'L',l[:3,3].round(3),'scale',np.linalg.norm(r[:3,0]).round(4), 'R dir', r[:3,:3].round(2).tolist())
w=world(1.0); r,l=w['RightHand'],w['LeftHand']; head=w['Head'][:3,3]
k=lambda v:v/np.linalg.norm(v)
mid=(r[:3,3]+l[:3,3])/2; tipR=r[:3,3]+k(r[:3,1])*.1; tipL=l[:3,3]+k(l[:3,1])*.1; at=(tipR+tipL)/2+np.array([0,.03,0.0]); print('tips',tipR,tipL,'head',head)
z=k(head-at); x=k(np.cross([0,1,0],z)); y=np.cross(z,x); W=np.stack([x,y,z],1)
s=np.linalg.norm(r[:3,0]); R=r[:3,:3]/s; L=R.T@W; p=np.linalg.inv(r)@np.array([*at,1])
tr=np.trace(L); q=np.array([L[2,1]-L[1,2],L[0,2]-L[2,0],L[1,0]-L[0,1],1+tr]); q/=np.linalg.norm(q)
print(json.dumps({'at':(p[:3]).round(4).tolist(),'turn':q.round(5).tolist(),'boneScale':float(s)}))
