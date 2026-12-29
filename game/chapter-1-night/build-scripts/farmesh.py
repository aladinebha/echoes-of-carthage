"""python3 -I farmesh.py: a block for each house with the picture of its front (farhouses.py); and the upper floors of the two houses with arcades, for Avenue de France"""
import sys,json,math; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
from farhouses import read
from PIL import Image
F=json.load(open(G8+'fronts.json')); SW,SH=F['size']; pic=np.asarray(Image.open(G8+'n-fronts.png').convert('RGB'),float).sum(2)
for n,(x,y,w,h,lo,hi) in F['where'].items():
    a=pic[y:y+h,x:x+w]; step=8; tops=[]
    for i in range(0,w,step):
        c=(a[:,i:min(w,i+step)]>6).mean(1)>.5; k=np.nonzero(c)[0]; tops.append(int(k[0]) if len(k) else h)
    P,N,T,C,I=[],[],[],[],[]
    def quad(p,q,uv,shade=(1,1,1)):
        k=len(P); P.extend(p); N.extend([q]*4); T.extend(uv); C.extend([shade]*4); t=np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0])); I.extend([(k,k+1,k+2),(k,k+2,k+3)] if np.dot(t,q)>0 else [(k,k+2,k+1),(k,k+3,k+2)])
    X=lambda i:lo[0]+(hi[0]-lo[0])*i/w; Y=lambda j:hi[1]*(1-j/h); U=lambda i:(x+i)/SW; V=lambda j:(y+j)/SH; z=1.0; i=0
    while i<len(tops):
        k=i
        while k+1<len(tops) and abs(tops[k+1]-tops[i])<4: k+=1
        a0,a1,t=i*step,min(w,(k+1)*step),tops[i]
        if t<h-4: quad([(X(a0),0,z),(X(a1),0,z),(X(a1),Y(t),z),(X(a0),Y(t),z)],(0,0,1),[(U(a0+.5),V(h-.5)),(U(a1-.5),V(h-.5)),(U(a1-.5),V(t)),(U(a0+.5),V(t))])
        i=k+1
    med=sorted(tops)[len(tops)*2//3]; H=Y(med); back=-12.; u0,v0=U(w*.5),V(med+6)
    quad([(lo[0],H-.6,z),(hi[0],H-.6,z),(hi[0],H-.6,back),(lo[0],H-.6,back)],(0,1,0),[(u0,v0)]*4,(.5,.5,.5))
    for sx,q in ((lo[0],-1),(hi[0],1)): quad([(sx,0,z),(sx,0,back),(sx,H-.6,back),(sx,H-.6,z)],(q,0,0),[(u0,v0)]*4,(.62,.62,.62))
    shape.glb('far-'+n,np.array(P,float),np.array(N,float),np.array(T,float),np.array(C,float),np.array(I))
for n,cut in (('house-a',5.35),('house-c',5.35)):
    out=[]; k=0; P,N,T,C,I=[],[],[],[],[]
    for p,nn,t,c,i in read('/home/user/meshy-work/g4/'+n+'.glb'):
        keep=i[p[i][:,:,1].min(1)>=cut-.02]; use=np.unique(keep); m=np.full(len(p),-1); m[use]=np.arange(len(use))+k; P.append(p[use]); N.append(nn[use]); T.append(t[use]); C.append(np.clip(c[use],0,1)**(1/2.2)); I.append(m[keep]); k+=len(use)
    P,N,T,C,I=map(np.concatenate,(P,N,T,C,I)); shape.glb(n+'-up',P,N,T,C,I); allp=np.concatenate([q[0] for q in read('/home/user/meshy-work/g4/'+n+'.glb')]); ys=np.sort(np.unique(allp[:,1].round(2))); print(n,'heights',ys[(ys>3)&(ys<7)][:40])
