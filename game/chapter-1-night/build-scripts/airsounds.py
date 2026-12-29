"""python3 -I airsounds.py [names]: the sounds of the air, computed from nothing: rain, all of it at once, starlings, a drop in a vault. They go into sounds/ , and build.py takes everything that is there."""
import sys,os
src=open('/root/r32scripts/echo10/sounds.py').read().split('# ---- instruments')[0]; exec(src)
HERE=os.path.dirname(os.path.abspath(__file__)); O=HERE+'/sounds/'
def tone(s,f0,f1,k,d):
    t=T(s); f=f1+(f0-f1)*np.exp(-t/k); return np.sin(2*pi*np.cumsum(f)/SR)*np.exp(-t/d)
def put(x,at,p,g,pan=0):
    """into two ears"""
    i=int(at*SR); m=min(p.shape[-1],x.shape[1]-i)
    if m>0: x[0,i:i+m]+=p[:m]*g*np.sqrt(.5-.5*pan); x[1,i:i+m]+=p[:m]*g*np.sqrt(.5+.5*pan)
def ticks(x,n,when,seed,lo=1500,hi=5600,g=.5):
    r=np.random.default_rng(seed)
    for _ in range(n):
        f=np.exp(r.uniform(np.log(lo),np.log(hi))); d=r.uniform(.002,.009); put(x,when(r),tone(.05,f*1.25,f,.004,d),g*r.uniform(.15,1)**2,r.uniform(-1,1))
def loop(x,s):
    """the end goes over into the beginning"""
    n=int(s*SR); a=x[:,:-n].copy(); w=np.linspace(0,1,n); a[:,:n]=a[:,:n]*np.sqrt(w)+x[:,-n:]*np.sqrt(1-w); return a
if want('rain'):
    s=11.; t=T(s); x=np.stack([.62*noise(s,1500,8200)+.42*noise(s,260,1300),.62*noise(s,1500,8200)+.42*noise(s,260,1300)]); x/=np.abs(x).max(); x*=.55*(1+.12*np.sin(2*pi*t/5.1)+.07*np.sin(2*pi*t/2.3+1)); ticks(x,430,lambda r:r.uniform(0,s-.06),3); save('rain',loop(x,1.),.5,rate='96k')
if want('rain-falls'):
    s=2.4; t=T(s); e=np.exp(-((t-.52)/.17)**2)+.55*np.exp(-np.clip(t-.52,0,9)/.42)*(t>.52); x=np.stack([noise(s,700,8000)+.6*noise(s,120,700),noise(s,700,8000)+.6*noise(s,120,700)]); x=x/np.abs(x).max()*e*1.1; ticks(x,420,lambda r:np.clip(r.normal(.62,.22),.2,2.2),5,900,5200,.6); save('rain-falls',x*np.minimum(1,(s-t)/.5),.85)
if want('flock'):
    s=5.; t=T(s); x=np.zeros((2,len(t))); r=np.random.default_rng(8)
    for k in range(34):
        at=r.uniform(0,.7)**1.2; L=r.uniform(1.4,3.6); q=T(L); beat=r.uniform(11,17); f=noise(L,350+r.uniform(0,300),2600+r.uniform(0,1500)); w=(np.clip(np.sin(2*pi*beat*q+r.uniform(0,6)),0,1)**1.6)*np.minimum(1,q/.05)*np.exp(-q/(L*.42)); put(x,at,f/np.abs(f).max()*w,.32,r.uniform(-1,1)*np.minimum(1,1))
    for k in range(150):
        f=r.uniform(2300,5200); L=r.uniform(.03,.09); q=T(L); c=np.sin(2*pi*np.cumsum(f*(1+r.uniform(-.35,.25)*q/L)+260*np.sin(2*pi*r.uniform(30,70)*q))/SR)*np.sin(pi*np.clip(q/L,0,1)); put(x,np.clip(r.exponential(.9),0,4.6),c,r.uniform(.03,.13),r.uniform(-1,1))
    save('flock',x*np.minimum(1,(s-t)/1.2),.8,rate='112k')
if want('drip'):
    x=np.zeros(int(1.6*SR)); p=tone(.16,620,1750,.03,.022); x[:len(p)]+=p; q=tone(.09,1500,2700,.012,.012); i=int(.052*SR); x[i:i+len(q)]+=.45*q; save('drip',hall(x,1.5,.5,5200),.62,mono=True)
for n in ('rain-falls','drip'): # short ones, smaller
    if os.path.exists(O+n+'.wav'): subprocess.run(['ffmpeg','-v','error','-y','-i',O+n+'.wav','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',O+n+'.mp3'],check=True); os.remove(O+n+'.wav')
