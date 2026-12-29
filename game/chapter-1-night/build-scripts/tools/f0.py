import sys,numpy as np,soundfile as sf
def f0(p):
    a,r=sf.read(p); a=a if a.ndim==1 else a.mean(1); q=r//8000; a=np.convolve(a,np.ones(q)/q,'same')[::q]; r=r/q; n=int(.04*r); out=[]
    for i in range(0,len(a)-n*2,n//2):
        w=a[i:i+n*2]-a[i:i+n*2].mean()
        if np.sqrt((w*w).mean())<.02: continue
        c=np.correlate(w,w,'full')[len(w)-1:]; lo,hi=int(r/420),int(r/55); k=lo+int(np.argmax(c[lo:hi]))
        if c[k]>.45*c[0]: out.append(r/k)
    return (np.median(out) if out else 0),len(a)/r,np.abs(a).max()
if __name__=='__main__':
    for p in sys.argv[1:]: print(p.split('/')[-1],*[round(float(x),2) for x in f0(p)])
