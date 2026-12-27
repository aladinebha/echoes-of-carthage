"""Lit windows: some of the windows of a skin, chosen by chance, shine warm."""
import numpy as np
from PIL import Image
class N:
    @staticmethod
    def binary_closing(m,iterations=1):
        from PIL import ImageFilter as F
        return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(F.MaxFilter(3)).filter(F.MinFilter(3)))>0
    @staticmethod
    def label(m):
        h,w=m.shape;f=m.ravel().tolist();l=[0]*len(f);k=0
        for i in np.flatnonzero(m).tolist():
            if l[i]: continue
            k+=1;l[i]=k;st=[i]
            while st:
                q=st.pop()
                for o in (q-1,q+1,q-w,q+w):
                    if 0<=o<len(f) and f[o] and not l[o]: l[o]=k;st.append(o)
        return np.array(l).reshape(h,w),k
    @staticmethod
    def sum(m,l,r): return np.bincount(l.ravel(),weights=m.ravel(),minlength=len(r)).astype(float)
W='/home/user/meshy-work/game2/';r=np.random.default_rng(5)
def make(n,mask,share,low,high,color):
    a=np.asarray(Image.open(W+n+'.png').convert('RGB')).astype(float);m=N.binary_closing(mask(a),iterations=1);l,k=N.label(m);s=N.sum(m,l,range(k+1));ok=(s>low)&(s<high)&(r.random(k+1)<share);on=ok[l]
    g=np.zeros_like(a);g[on]=np.array(color)*(.55+.45*r.random(k+1)[l[on]])[:,None]
    e=a.copy();e[on]=e[on]*.25+g[on]*.75
    Image.fromarray(g.astype('uint8')).quantize(32).save(W+n+'-glow.png');Image.fromarray(e.astype('uint8')).quantize(256,dither=1).save(W+n+'.png');print(n,k,ok.sum(),round(on.mean(),3))
dark=lambda a:(a.max(-1)<105)
make('deco',lambda a:dark(a)&(a[...,2]>=a[...,0]-6),.35,14,300,(255,190,105))
make('colonial',lambda a:(a[...,2]>a[...,0]+18)&(a.max(-1)<150),.33,18,700,(255,196,120))
make('theatre',lambda a:(a[...,0]>a[...,2]+25)&(a.max(-1)<150),1,30,9000,(255,170,80))
