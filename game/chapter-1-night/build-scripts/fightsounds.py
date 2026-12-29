"""python3 -I fightsounds.py [names]: the sounds of the fight, computed from nothing: air, iron, wet earth, glass"""
import sys
src=open('/root/r32scripts/echo10/sounds.py').read().split('# ---- instruments')[0]; exec(src)
def sweep(s,f,q=.5,seed=5):
    """noise whose middle goes along f(0..1): air that is cut"""
    g=np.random.default_rng(seed); n=int(s*SR); x=g.standard_normal(n); out=np.zeros(n); w=1024; hop=256; win=np.hanning(w)
    for i in range(0,n-w,hop):
        c=f((i+w/2)/n); F=np.fft.rfft(x[i:i+w]*win); fr=np.fft.rfftfreq(w,1/SR)+1; F*=np.exp(-(np.log2(fr/c)/q)**2); out[i:i+w]+=np.fft.irfft(F,w)*win
    return out/(np.abs(out).max()+1e-9)
bell=lambda n,p: np.sin(pi*np.clip(np.arange(n)/n,0,1)**p)**2
def tone(s,f0,f1,k,d):
    t=T(s); f=f1+(f0-f1)*np.exp(-t/k); return np.sin(2*pi*np.cumsum(f)/SR)*np.exp(-t/d)
def metal(s,fs,d,seed=3):
    g=np.random.default_rng(seed); t=T(s); return sum(a*np.sin(2*pi*f*t+g.random()*6)*np.exp(-t/(d*(1-.55*i/len(fs)))) for i,(f,a) in enumerate(fs))
def add(n,*parts):
    x=np.zeros(int(n*SR))
    for at,g,p in parts: i=int(at*SR); m=min(len(p),len(x)-i); x[i:i+m]+=g*p[:m]
    return x
fade=lambda x,r=.02: x*np.minimum(1,np.arange(len(x))[::-1]/(r*SR))
if want('swing'):
    s=.26; x=sweep(s,lambda t:350+2300*np.sin(pi*t**.8)**2,.7); save('swing',fade(x*bell(len(x),.75)),.6,mono=True)
if want('swing-big'):
    s=.42; x=sweep(s,lambda t:160+1300*np.sin(pi*t**.7)**2,.8,6); save('swing-big',fade(x*bell(len(x),.7)+.35*tone(s,120,55,.1,.16)*bell(len(x),.7)),.75,mono=True)
if want('hit-light'):
    x=add(.3,(0,1.,tone(.2,210,74,.018,.055)),(0,.75,noise(.05,900,5200)*env(int(.05*SR),.0003,.008)),(.004,.55,noise(.16,240,1100)*env(int(.16*SR),.002,.035)),(0,.22,metal(.28,[(720,1),(1930,.7),(3380,.5)],.05))); save('hit-light',fade(x),.9,mono=True)
if want('hit-heavy'):
    x=add(.6,(0,1.2,tone(.5,170,42,.03,.14)),(0,.9,noise(.09,500,4200)*env(int(.09*SR),.0003,.016)),(.006,.8,noise(.3,120,900)*env(int(.3*SR),.002,.07)),(.03,.35,noise(.3,300,2200)*env(int(.3*SR),.01,.05)),(0,.3,metal(.55,[(410,1),(1130,.8),(2210,.5),(3570,.3)],.12))); save('hit-heavy',fade(np.tanh(x*1.4)),.95,mono=True)
def shards(s,n,lo,hi,seed,d=.05):
    g=np.random.default_rng(seed); x=np.zeros(int(s*SR))
    for i in range(n):
        at=g.random()**2*(s-.12); f=g.uniform(lo,hi); m=int(.11*SR); t=np.arange(m)/SR; i0=int(at*SR); x[i0:i0+m]+=g.uniform(.2,1)*np.sin(2*pi*f*t)*np.exp(-t/(d*g.uniform(.3,1)))*(1-at/s)
    return x/np.abs(x).max()
if want('hit-glass'):
    x=add(.45,(0,.7,tone(.15,260,90,.015,.04)),(0,.6,noise(.05,2500,9000)*env(int(.05*SR),.0002,.01)),(0,.7,metal(.42,[(2140,1),(3390,.8),(4720,.6),(6310,.4)],.09)),(.01,.5,shards(.4,26,2500,8200,4))); save('hit-glass',fade(x),.85,mono=True)
if want('shatter'):
    x=add(1.2,(0,.8,tone(.3,190,60,.03,.08)),(0,1.,noise(.12,1800,9500)*env(int(.12*SR),.0004,.03)),(0,1.,shards(1.1,95,1700,8800,8,.08))); save('shatter',hall(fade(x),1.1,.25,8000),.9)
if want('warn'):
    s=.34; t=T(s); f=1500+900*(t/s)**2; x=np.sin(2*pi*np.cumsum(f)/SR)*.6+.4*np.sin(2*pi*np.cumsum(f*1.503)/SR); x*=np.minimum(1,t/.12)**2*np.minimum(1,(s-t)/.05); save('warn',x+.12*noise(s,3000,9000)*(t/s)**2,.5,mono=True)
if want('warn-red'):
    s=.5; t=T(s); x=sum(a*np.sign(np.sin(2*pi*f*t))*.5+a*np.sin(2*pi*f*2.01*t) for f,a in((196,1),(207.6,.9),(293,.6))); x=band(x,150,2600)*np.minimum(1,t/.03)*np.minimum(1,(s-t)/.18); save('warn-red',hall(x/np.abs(x).max()+.4*np.sin(2*pi*2350*t)*np.minimum(1,t/.02)*np.exp(-t/.12),.8,.25),.72)
if want('stretch'):
    s=1.3; t=T(s); x=add(s,(0,.9,tone(s,240,38,.35,.5)),(0,.5,sweep(s,lambda u:4200*np.exp(-3.2*u)+180,.6,9)*np.exp(-t/.5)*np.minimum(1,t/.01)),(0,.25,metal(s,[(1320,1),(1980,.6),(2790,.4)],.5)*np.minimum(1,t/.02))); save('stretch',hall(fade(x,.1),1.6,.45),.8)
if want('echo-step'):
    s=.55; n=int(s*SR); t=T(s); r=sweep(.24,lambda u:500+5200*u**2,.7,12)*np.linspace(0,1,int(.24*SR))**2; x=add(s,(0,.9,r),(.2,.7,metal(.34,[(1760,1),(2640,.7),(3520,.5),(5280,.3)],.12)),(.2,.8,tone(.3,150,50,.04,.09)),(.21,.4,shards(.3,18,3000,8000,14))); save('echo-step',hall(fade(x),1.,.35,7000),.85)
if want('lock'): save('lock',tone(.07,2400,1900,.02,.018)+.4*tone(.07,3600,3100,.02,.01),.4,mono=True)
if want('rise'):
    s=1.1; t=T(s); b=noise(s,70,700)*(.5+.5*np.sin(2*pi*(9*t+4*t*t)))**2*np.minimum(1,t/.1)*np.exp(-t/.55); g=np.random.default_rng(2); x=b*1.1
    for k in range(16): at=g.uniform(.02,.8); x=x+add(s,(at,g.uniform(.2,.5),tone(.09,g.uniform(170,420),g.uniform(330,900),.03,.025)))
    save('rise',fade(x,.1),.75,mono=True)
if want('dodge'): s=.24; x=sweep(s,lambda t:900+900*np.sin(pi*t),.9,21); save('dodge',fade(x*bell(len(x),.55)),.5,mono=True)
if want('parry'):
    x=add(1.5,(0,.7,noise(.04,2000,9500)*env(int(.04*SR),.0002,.007)),(0,1.,metal(1.5,[(1174,1),(1768,.35),(2960,.8),(4570,.5),(6200,.35),(7900,.2)],.42)),(0,.5,tone(.2,300,110,.02,.05))); save('parry',hall(fade(x,.2),1.2,.25,9000),.85)
if want('charge'):
    s=1.1; t=T(s); f=300*2**(1.6*t/s); x=(np.sin(2*pi*np.cumsum(f)/SR)+.4*np.sin(2*pi*np.cumsum(f*2.02)/SR))*(t/s)**1.5*(.7+.3*np.sin(2*pi*(8*t+14*t*t))); save('charge',fade(x,.03),.5,mono=True)
if want('shot'): s=.4; x=add(s,(0,1.,sweep(s,lambda u:2600*np.exp(-2.6*u)+240,.6,31)*np.exp(-T(s)/.1)),(0,.6,tone(s,900,220,.05,.07))); save('shot',fade(x),.7,mono=True)
if want('splash'):
    s=.7; t=T(s); x=noise(s,500,6500)*np.minimum(1,t/.004)*np.exp(-t/.11)+.5*noise(s,150,900)*np.exp(-t/.16); g=np.random.default_rng(11)
    for k in range(9): x=x+add(s,(g.uniform(.05,.45),g.uniform(.1,.35),tone(.06,g.uniform(500,900),g.uniform(1200,2400),.02,.014)))
    save('splash',fade(x),.8,mono=True)
if want('sparks'):
    s=.9; t=T(s); g=np.random.default_rng(17); gate=(np.repeat(g.random(int(s*90)+1),int(SR/90))[:len(t)]>.45); x=(np.sign(np.sin(2*pi*50*t))*.3+noise(s,1500,9500))*gate*np.exp(-t/.3)+.4*np.sin(2*pi*100*t)*np.exp(-t/.4); save('sparks',fade(x,.05),.75,mono=True)
if want('crash'):
    x=add(1.8,(0,1.2,tone(.8,120,34,.05,.2)),(0,1.,noise(.6,200,5000)*env(int(.6*SR),.001,.11)),(.02,.7,metal(1.6,[(233,1),(389,.8),(611,.7),(1013,.6),(1670,.4),(2417,.3)],.4,5)),(.16,.6,metal(1.2,[(311,1),(733,.7),(1530,.5)],.25,6)),(.3,.4,shards(1.1,30,1500,6000,7))); save('crash',hall(fade(np.tanh(x),.2),1.2,.25),.95)
if want('heart'):
    x=add(.6,(0,1.,tone(.3,90,38,.04,.09)),(.17,.6,tone(.3,80,36,.04,.08))); save('heart',fade(x),.8,mono=True)
if want('tram'): # wheels in a rail, a motor under them, and the bell of the driver, twice
    s=7.5; t=T(s); near=np.exp(-((t-3.9)/1.9)**2); x=noise(s,60,420)*.8+.35*noise(s,900,2600)*(.6+.4*np.sin(2*pi*3.1*t)); hum=sum(a*np.sin(2*pi*f*t*(1+.004*np.sin(t))) for f,a in((92,.5),(184,.35),(276,.2),(611,.06))); x=(x+hum)*near
    for at in(2.2,2.62): x=x+add(s,(at,.42,metal(1.6,[(1046,1),(2093,.45),(2794,.5),(4186,.25)],.5)))
    save('tram',hall(fade(x,.4),.9,.2,6000),.55,mono=True)
if want('page-turn'): s=.5; t=T(s); x=noise(s,1800,8000)*(np.exp(-((t-.12)/.05)**2)+.7*np.exp(-((t-.3)/.07)**2)); save('page-turn',fade(x,.05),.35,mono=True)
