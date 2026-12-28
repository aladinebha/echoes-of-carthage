"""python3 -I speeds.py: how fast the ground goes by under the feet in each movement that stays in its place (metres a second at the figure's own size)"""
import sys,json
import numpy as np
sys.path.insert(0,'/root/r32scripts/act'); sys.path.insert(0,'/root/r32scripts/night')
from figs import Source
from clips import q2m
W='/home/user/meshy-work/night'
def world(s,name,fps=60):
    _,end=s.take(name,np.array([0.0])); t=np.arange(0,int(end*fps))/fps; v,_=s.take(name,t); N=s.names; par=[-1]*len(N)
    for i,n in enumerate(s.j['nodes']):
        for c in n.get('children',[]): par[c]=i
    L=[]
    for i,n in enumerate(s.j['nodes']):
        tr=v.get((N[i],'translation'),np.tile(np.array(n.get('translation',[0,0,0]),float),(len(t),1))); ro=v.get((N[i],'rotation'),np.tile(np.array(n.get('rotation',[0,0,0,1]),float),(len(t),1))); sc=np.array(n.get('scale',[1,1,1]),float)
        if len(tr)==1: tr=np.repeat(tr,len(t),0)
        M=np.zeros((len(t),4,4)); M[:,3,3]=1; M[:,:3,:3]=q2m(ro)*sc[None,None,:]; M[:,:3,3]=tr; L.append(M)
    out={}
    def go(i):
        if i in out: return out[i]
        out[i]=(go(par[i])@L[i]) if par[i]>=0 else L[i]; return out[i]
    for i in range(len(N)): go(i)
    return t,{N[i]:out[i][:,:3,3] for i in out},{N[i]:out[i] for i in out}
if __name__=='__main__':
    for fig,clips in (('youssef',('walk','run','sprint','fore','back','left','right')),('silt',('walk','drag','run')),('herald',('walk','charge'))):
        s=Source(f'{W}/{fig}-moves.glb'); t,P,_=world(s,'ready' if fig=='youssef' else 'idle'); top=P['head_end'][0][1]; 
        for c in clips:
            t,P,_=world(s,c); a,b=P['LeftToeBase'],P['RightToeBase']; va,vb=np.gradient(a,axis=0)*60,np.gradient(b,axis=0)*60
            low=np.minimum(a[:,1],b[:,1]).min(); on=[]
            for foot,vel in((a,va),(b,vb)):
                k=foot[:,1]<low+.035; on.append(vel[k][:,[0,2]])
            v=np.concatenate(on); m=np.median(v,axis=0); print(fig,c,'top',round(float(top),2),'ground goes',np.round(m,2),'speed',round(float(np.hypot(*m)),2),len(v))
