"""What the new places are made of: the surfaces of shape.py, and pipes, wheels, fences on top of them. Files go to g8/."""
import sys,math,json
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo7')
import shape
from shape import Room as Base,METRES
G8='/home/user/meshy-work/g8/'; shape.O=G8
METRES.update({'black':3,'clay':1,'page':1,'concrete':3,'pipe':1.2,'iron':1,'red':1,'yellow':1,'plate':1.2,'hut':2.2,'board':1,'stone':3,'dark':3,'paved':2.4,'round':1,'asphalt':5,'lamp':1,'cable':1,'brick':2,'rust':1,'white':1,'salt':3,'cloth':1,'leaf':1.4,'granite':1.2,'cast':1,'cane':.5,'pane':1,'poster':1,'steel':1,'sand':3,'green':1,'sign':1,'facade':3,'front':12,'shop':3,'grille':2.2,'slabs':4.8,'inside':3,'flag':1,'soil':1.5})
class Room(Base):
    def __init__(s,name,cell=.2,far=2.6,depth=.8): super().__init__(name); s.cell,s.reach,s.deep=cell,far,depth
    def shade(s,**k): super().shade(cell=s.cell,far=s.reach,depth=s.deep)
    def tube(s,mat,points,r,sides=8,caps=True,**k):
        """a pipe along points; its corners are rounded by a few steps"""
        P=[np.array(p,float) for p in points]; Q=[P[0]]
        for a,b,c in zip(P,P[1:],P[2:]):
            u,v=(a-b),(c-b); lu,lv=np.linalg.norm(u),np.linalg.norm(v); d=min(r*2.2,lu*.45,lv*.45); u,v=u/lu,v/lv
            if abs(np.dot(u,v))>.995: Q.append(b); continue
            for t in (0,.33,.67,1): Q.append((1-t)**2*(b+u*d)+2*t*(1-t)*b+t*t*(b+v*d))
        Q.append(P[-1]); Q=np.array(Q); T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; up=np.array([0,1,0.]) if abs(T[0][1])<.9 else np.array([1,0,0.]); F=[]
        for t in T:
            x=np.cross(up,t); x/=np.linalg.norm(x)+1e-12; y=np.cross(t,x); up=y if abs(np.dot(y,up))>.2 else up; F.append((x,y))
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; m=METRES[mat]; n=len(Q); V=[];N=[];U=[];I=[]
        for i in range(n):
            for k2 in range(sides+1):
                a=2*math.pi*k2/sides; d=F[i][0]*math.cos(a)+F[i][1]*math.sin(a); V.append(Q[i]+d*r); N.append(d); U.append((L[i]/m,k2/sides*max(.25,round(2*math.pi*r/m*4)/4)))
        for i in range(n-1):
            for k2 in range(sides): a=i*(sides+1)+k2; b=a+sides+1; I+=[(a,b,b+1),(a,b+1,a+1)]
        if caps:
            for i,sg in ((0,-1),(n-1,1)):
                c=len(V); V.append(Q[i]); N.append(T[i]*sg); U.append((.5,.5))
                for k2 in range(sides+1): a=2*math.pi*k2/sides; d=F[i][0]*math.cos(a)+F[i][1]*math.sin(a); V.append(Q[i]+d*r); N.append(T[i]*sg); U.append((.5+.1*math.cos(a),.5+.1*math.sin(a)))
                for k2 in range(sides): I.append((c,c+1+k2,c+2+k2))
        V,N,U,I=np.array(V),np.array(N),np.array(U),np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); bad=(f*N[I].mean(1)).sum(1)<0; I[bad]=I[bad][:,::-1]
        s.parts.append((mat,V,N,U,np.ones((len(V),3))*np.array(k.get('tint',(1,1,1))),I,False))
    def wheel(s,mat,c,r,w,axis='x',sides=14,**k):
        d={'x':(w/2,0,0),'y':(0,w/2,0),'z':(0,0,w/2)}[axis]; c=np.array(c,float); s.tube(mat,[c-d,c+d],r,sides,**k)
    def flange(s,mat,p,r,axis,w=.05,sides=12,**k): s.wheel(mat,p,r,w,axis,sides,**k)
    def disc(s,mat,c,r,y,uv=1,sides=48,inner=0,**k):
        s.surf(mat,lambda u,v:[c[0]+(inner+(r-inner)*v)*np.sin(u*2*np.pi),np.full_like(u,y),c[1]+(inner+(r-inner)*v)*np.cos(u*2*np.pi)],sides,k.pop('rings',4),to=(c[0],1e4,c[1]),**k); m,p,n,T,C,I,own=s.parts[-1]
        T=np.stack([.5+(p[:,0]-c[0])/(2*uv),.5+(p[:,2]-c[1])/(2*uv)],1); s.parts[-1]=(m,p,n,T,C,I,own)
    def turnbox(s,mat,c,size,turn=0,lean=0,**k):
        """a box of a size around a point, turned about y and leaning about its own x"""
        n=len(s.parts); w,h,d=(q/2 for q in size); s.box(mat,-w,w,-h,h,-d,d,**k); a,b=math.radians(turn),math.radians(lean); R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])@np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]])
        for i in range(n,len(s.parts)): m,p,N,T,C,I,own=s.parts[i]; s.parts[i]=(m,p@R.T+np.array(c,float),N@R.T,T,C,I,own)
    def move(s,since,by=(0,0,0),turn=0):
        a=math.radians(turn); R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
        for i in range(since,len(s.parts)): m,p,N,T,C,I,own=s.parts[i]; s.parts[i]=(m,p@R.T+np.array(by,float),N@R.T,T,C,I,own)
