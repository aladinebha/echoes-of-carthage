"""python3 -I farmesh.py: a block for each house with the picture of its front (farhouses.py); and the upper floors of the two houses with arcades, for Avenue de France"""
import sys,json,math; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
from farhouses import read
from PIL import Image
F=json.load(open(G8+'fronts.json')); SW,SH=F['size']; pic=np.asarray(Image.open(G8+'n-fronts.png').convert('RGB'),float); lit=pic.sum(2)
def mean(n):
    x,y,w,h,lo,hi=F['where'][n]; a=pic[y:y+h,x:x+w].reshape(-1,3); return a[a.sum(1)>150].mean(0)
def at(n,x,y):
    """where a place of a front lies in the picture; x, y in metres"""
    X,Y,w,h,lo,hi=F['where'][n]; return ((X+min(w-1.5,max(1.5,(x-lo[0])/(hi[0]-lo[0])*w)))/SW,(Y+min(h-1.5,max(1.5,(1-y/hi[1])*h)))/SH)
SIDE=dict(low=3.3,plain=3.8,top=19.9,back=-13.,front=1.) # the plain side wall: from its lowest line to its upper edge; below that line there is nothing in the picture
for n,(x,y,w,h,lo,hi) in F['where'].items():
    if n in ('side','corner'): continue
    a=lit[y:y+h,x:x+w]; step=8; tops=[]
    for i in range(0,w,step):
        c=(a[:,i:min(w,i+step)]>6).mean(1)>.5; k=np.nonzero(c)[0]; tops.append(int(k[0]) if len(k) else h)
    P,N,T,C,I=[],[],[],[],[]
    def quad(p,q,uv,shade=(1,1,1)):
        k=len(P); P.extend(p); N.extend([q]*4); T.extend(uv); C.extend([shade]*4); t=np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0])); I.extend([(k,k+1,k+2),(k,k+2,k+3)] if np.dot(t,q)>0 else [(k,k+2,k+1),(k,k+3,k+2)])
    X=lambda i:lo[0]+(hi[0]-lo[0])*i/w; Y=lambda j:hi[1]*(1-j/h); U=lambda i:(x+i)/SW; V=lambda j:(y+j)/SH; z=1.0; i=0
    med=sorted(tops)[len(tops)*2//3]; H=Y(med)-.6
    if n=='house-r': tops=[max(t,med) if X(k*step)>5.4 else t for k,t in enumerate(tops)] # its dome is round, see below
    while i<len(tops):
        k=i
        while k+1<len(tops) and abs(tops[k+1]-tops[i])<4: k+=1
        a0,a1,t=i*step,min(w,(k+1)*step),tops[i]
        if t<h-4: quad([(X(a0),0,z),(X(a1),0,z),(X(a1),Y(t),z),(X(a0),Y(t),z)],(0,0,1),[(U(a0+.5),V(h-.5)),(U(a1-.5),V(h-.5)),(U(a1-.5),V(t)),(U(a0+.5),V(t))])
        i=k+1
    back=-12.; u=tuple(np.clip(mean(n)/mean('side'),0,1)) if n in ('house-b','house-d','deco-c') else (1,1,1); plain=at('side',-6,3.55)
    if n=='house-r': back=-18.2
    quad([(lo[0],H,z),(hi[0],H,z),(hi[0],H,back),(lo[0],H,back)],(0,1,0),[plain]*4,(.45,.45,.45))
    for sx,q in ((lo[0],-1),(hi[0],1)):
        if n=='house-r' and q>0: # the other street of the corner house: its balconies go round
            top=H+1.3; quad([(sx,0,z),(sx,0,back),(sx,top,back),(sx,top,z)],(q,0,0),[at('corner',-z,0),at('corner',-back,0),at('corner',-back,top),at('corner',-z,top)]); continue
        A,B,L=SIDE['back'],SIDE['front'],SIDE['low']
        quad([(sx,L,z),(sx,L,back),(sx,H,back),(sx,H,z)],(q,0,0),[at('side',B,L),at('side',A,L),at('side',A,SIDE['top']),at('side',B,SIDE['top'])],u)
        quad([(sx,0,z),(sx,0,back),(sx,L,back),(sx,L,z)],(q,0,0),[at('side',B-.5,L),at('side',A,L),at('side',A,SIDE['plain']),at('side',B-.5,SIDE['plain'])],tuple(.9*v for v in u))
    if n=='house-r': # the dome over its corner, with the colours of the picture seen from the front
        cx,cz,M=9.37,-3.33,10; rings=[(H-.2,2.85),(23.1,2.85),(23.15,3.3),(23.5,3.3),(24.2,2.9),(25.3,2.55),(26.2,1.85),(26.8,.9),(27.2,.3),(29.9,.03)]
        for (y0,r0),(y1,r1) in zip(rings,rings[1:]):
            for j in range(M):
                a0,a1=j*2*math.pi/M,(j+1)*2*math.pi/M; e=lambda r,a,y:(cx+r*math.sin(a),y,cz+r*math.cos(a)); p=[e(r0,a0,y0),e(r0,a1,y0),e(r1,a1,y1),e(r1,a0,y1)]; am=(a0+a1)/2; dy,dr=y1-y0,r0-r1; l=math.hypot(dy,dr); q=(math.sin(am)*dy/l,dr/l,math.cos(am)*dy/l)
                quad(p,q,[at('house-r',cx+(px-cx)*.96,py) for px,py,_ in p])
    shape.glb('far-'+n,np.array(P,float),np.array(N,float),np.array(T,float),np.array(C,float),np.array(I)); print(n,len(I),'triangles, height',round(H,1))
for n,cut in (('house-a',5.35),('house-c',5.35)):
    out=[]; k=0; P,N,T,C,I=[],[],[],[],[]
    for p,nn,t,c,i in read('/home/user/meshy-work/g4/'+n+'.glb'):
        keep=i[p[i][:,:,1].min(1)>=cut-.02]; use=np.unique(keep); m=np.full(len(p),-1); m[use]=np.arange(len(use))+k; P.append(p[use]); N.append(nn[use]); T.append(t[use]); C.append(np.clip(c[use],0,1)**(1/2.2)); I.append(m[keep]); k+=len(use)
    P,N,T,C,I=map(np.concatenate,(P,N,T,C,I)); shape.glb(n+'-up',P,N,T,C,I); allp=np.concatenate([q[0] for q in read('/home/user/meshy-work/g4/'+n+'.glb')]); ys=np.sort(np.unique(allp[:,1].round(2))); print(n,'heights',ys[(ys>3)&(ys<7)][:40])
