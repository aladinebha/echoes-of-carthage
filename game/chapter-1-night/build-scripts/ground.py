"""python3 -I ground.py <project> <scene> <z> : how high the ground is along x at a z, by mesh; and the bounds of the big things"""
import json,struct,sys
import numpy as np
P,S,Z=sys.argv[1],sys.argv[2],float(sys.argv[3])
j=json.load(open(P+'/project.json')); src={a['id']:a.get('source') for a in j['assets']}; F=j['files']
def load(id):
    s=src[id]; b=open(f"{P}/assets/{F[s]}.glb",'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); blob=b[28+n:]
    V=[];I=[]; off=0
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; t={5123:'<u2',5125:'<u4',5126:'<f4',5121:'u1'}[a['componentType']]
        return np.frombuffer(blob,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    for m in g['meshes']:
        for p in m['primitives']:
            v=acc(p['attributes']['POSITION']); i=acc(p['indices'])[:,0]; V.append(v); I.append(i+off); off+=len(v)
    return np.concatenate(V),np.concatenate(I).reshape(-1,3)
d=json.load(open(f'{P}/scenes/{S}.json'))
def world(e,v):
    t=e['components']['Transform3D']; q=t.get('rotation',[0,0,0,1]); s=t.get('scale',[1,1,1]); v=v*np.array(s); x,y,z,w=q
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); return v@R.T+np.array(t['position'])
xs=np.arange(-36,40,1.0); 
for e in d['entities']:
    m=e['components'].get('MeshRenderer',{}).get('mesh','')
    if not m or e.get('parent') or src.get(m,'').startswith('builtin'): continue
    if m.startswith(('ground','marks')):
        v,i=load(m); v=world(e,v); T=v[i]; out=[]
        T=T[(T[:,:,2].min(1)<=Z)&(T[:,:,2].max(1)>=Z)]
        for x in xs:
            c=T[(T[:,:,0].min(1)<=x)&(T[:,:,0].max(1)>=x)]; best=None
            for t in c:
                a,b,cc=t; M=np.array([[b[0]-a[0],cc[0]-a[0]],[b[2]-a[2],cc[2]-a[2]]]); D=np.linalg.det(M)
                if abs(D)<1e-9: continue
                u,w=np.linalg.solve(M,np.array([x-a[0],Z-a[2]]))
                if u>=-1e-6 and w>=-1e-6 and u+w<=1+1e-6:
                    y=a[1]+u*(b[1]-a[1])+w*(cc[1]-a[1]); best=y if best is None else max(best,y)
            out.append((int(x),None if best is None else round(float(best),2)))
        print(m,[o for o in out if o[1] is not None])
    elif m in('theatre','hana','hana-foot','hall','africa','cathedral','citadis','kiosk','terrace'): 
        v,_=load(m); w=world(e,v); print(m,w.min(0).round(1),w.max(0).round(1)) if m!='terrace' else None
