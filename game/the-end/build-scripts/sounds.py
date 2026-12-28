"""python3 -I sounds.py [names]: every sound and every piece of music of the game, computed from nothing. One tune in several states; its last note, the D, is missing in all of them."""
import sys,os,subprocess,wave
import numpy as np
O='/home/user/meshy-work/snd/';SR=44100;only=sys.argv[1:];rng=np.random.default_rng(7);pi=np.pi
T=lambda s:np.arange(int(s*SR))/SR
def band(x,lo,hi,soft=.25):
    """keeps what lies between lo and hi hertz, with soft edges"""
    n=len(x);F=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/SR)+1e-9;g=1/(1+(lo/f)**(2/soft*.5))/(1+(f/hi)**(2/soft*.5)) if lo>0 else 1/(1+(f/hi)**(2/soft*.5));return np.fft.irfft(F*g,n)
def noise(s,lo,hi): x=band(rng.standard_normal(int(s*SR)),lo,hi);return x/(np.abs(x).max()+1e-9)
def ring(s,lo,hi):
    """noise whose end fits its beginning"""
    n=int(s*SR);f=np.fft.rfftfreq(n,1/SR);F=np.exp(2j*pi*rng.random(len(f)))*(1/(1+(lo/(f+1e-9))**4)/(1+(f/hi)**4))/np.sqrt(np.maximum(f,20));x=np.fft.irfft(F,n);return x/np.abs(x).max()
def swell(s,rate,lo=.4):
    """a slow uneven rise and fall that fits at the seam"""
    n=int(s*SR);t=np.arange(n)/n;x=sum(np.sin(2*pi*(k*t+rng.random()))/k**.5 for k in range(1,max(2,int(s*rate))+1));x=(x-x.min())/np.ptp(x);return lo+(1-lo)*x
env=lambda n,a,r:np.minimum(1,np.arange(n)/(a*SR+1))*np.exp(-np.arange(n)/(r*SR))
def hall(x,s=2.,wet=.3,dark=5000,loop=False,seed=1):
    """the room: both ears get their own echo"""
    g=np.random.default_rng(seed);n=int(s*SR);out=[]
    x=np.atleast_2d(x);x=np.vstack([x,x]) if len(x)==1 else x
    for c in(0,1):
        h=band(g.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),120,dark);h[:int(.012*SR)]=0;h/=np.sqrt((h**2).sum());m=x.shape[1] if loop else x.shape[1]+n;m2=m if loop else 1<<int(np.ceil(np.log2(m)));H=h if n<=m else h[:m]
        out.append(np.fft.irfft(np.fft.rfft(x[c],m2)*np.fft.rfft(H,m2),m2)[:m])
    w=np.array(out);d=np.zeros_like(w);d[:,:x.shape[1]]=x;return d*(1-wet*.5)+w*wet
def put(buf,x,at,g=1.,pan=0.):
    """laid into a buffer that comes round again"""
    n=buf.shape[1];i=(int(at*SR)+np.arange(len(x)))%n
    if len(x)<=n: buf[0,i]+=x*g*np.cos((pan+1)*pi/4)*1.4;buf[1,i]+=x*g*np.sin((pan+1)*pi/4)*1.4
def save(name,x,peak=.86,rate='128k',mono=False):
    x=np.atleast_2d(x);x=x-x.mean(1,keepdims=True);x=np.tanh(x/np.abs(x).max()*1.15)/np.tanh(1.15)*peak
    if mono: x=x.mean(0,keepdims=True)
    p=O+name+'.wav';w=wave.open(p,'wb');w.setnchannels(len(x));w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).astype('<i2').tobytes());w.close()
    if x.shape[1]>SR*4: subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-c:a','libmp3lame','-b:a',rate if not mono else '80k','-map_metadata','-1',O+name+'.mp3'],check=True);os.remove(p)
    print(name,round(x.shape[1]/SR,1),'s',flush=True)
want=lambda n:not only or n in only
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n): b=n[1]=='b';return 440*2**((N[n[0]]+12*(int(n[-1])+1)-(1 if b else 0)-69)/12)
# ---- instruments
def oud(f,s=1.6,hard=.5):
    """a pair of gut strings: a delay line that loses its brightness"""
    out=0
    for k,d in enumerate((1.,1.0035)):
        p=SR/(f*d);n=int(p);y=np.zeros(int(s*SR*1.03)+n+2);ex=band(np.random.default_rng(int(f*10)+k).uniform(-1,1,n+2048),0,1200+2600*hard)[:n];ex-=ex.mean();c=int(n*.18);ex=ex-np.roll(ex,c);y[:n]=ex;L=.4985-.0009*(f/220);i=n
        # by whole periods at once, which is quick
        while i<len(y):
            e=min(n-1,len(y)-i);a=y[i-n:i-n+e];b=y[i-n-1:i-n-1+e] if i-n-1>=0 else np.r_[0,y[:e-1]];y[i:i+e]=L*(a+b);i+=e
        # a whole number of samples is a little out of tune: put right by reading it slightly faster or slower
        r=f*d*(n+.5)/SR;out=out+np.interp(np.arange(int(s*SR))*r,np.arange(len(y)),y,right=0)
    n=len(out);body=band(out,90,3800);body+=.5*band(out,95,240);return body/np.abs(body).max()*np.minimum(1,np.arange(n)[::-1]/(.08*SR))
def reed(f,s,vib=.006,breath=.05):
    """a clarinet in its low, warm part"""
    t=T(s);v=1+vib*np.sin(2*pi*5.1*t+1)*np.minimum(1,t/.5);ph=2*pi*np.cumsum(f*v)/SR;x=sum(a*np.sin(k*ph) for k,a in((1,1),(2,.06),(3,.42),(4,.05),(5,.2),(7,.09),(9,.04)));e=np.minimum(1,t/.07)*np.minimum(1,(s-t)/.12);return (x*.5+breath*noise(s,800,4000))*e*(.8+.2*np.sin(pi*t/s))
def flute(f,s,breath=.22):
    """a reed flute: more air than tone"""
    t=T(s);v=1+.007*np.sin(2*pi*4.6*t)*np.clip((t-.35)/.6,0,1)-.03*np.exp(-t/.05);ph=2*pi*np.cumsum(f*v)/SR;x=np.sin(ph)+.32*np.sin(2*ph+.4)+.12*np.sin(3*ph);a=band(rng.standard_normal(len(t)),f*.9,f*3.2);a/=np.abs(a).max();e=np.minimum(1,t/.16)*np.minimum(1,(s-t)/.3);return (x*.55+breath*a*(1+.8*np.exp(-t/.09)))*e
def strings(f,s,bright=900):
    t=T(s);x=0
    for k in range(5): d=1+(k-2)*.0021;ph=f*d*t+rng.random()+.0008*np.sin(2*pi*(.21+.05*k)*t)*f;x=x+2*(ph%1)-1
    x=band(x,f*.8,bright);e=np.minimum(1,t/min(1.1,s*.35))*np.minimum(1,(s-t)/min(1.2,s*.35));return x/np.abs(x).max()*e
def doum(g=1.): t=T(.55);return g*(np.sin(2*pi*(68*t+20*np.exp(-t/.03)*.06))*np.exp(-t/.16)+.25*noise(.55,60,500)*np.exp(-t/.03))
def tek(g=1.): t=T(.16);return g*(noise(.16,1400,6500)*np.exp(-t/.022)+.35*np.sin(2*pi*410*t)*np.exp(-t/.03))
def clap(g=1.):
    """iron clappers"""
    t=T(.3);return g*sum(np.sin(2*pi*f*t+f)*np.exp(-t/d) for f,d in((2210,.05),(3170,.04),(4390,.03),(5630,.022)))*.3+g*.3*noise(.3,3000,9000)*np.exp(-t/.012)
# ---- the tune, in eighths, eight bars of six. The D at the end is not there
TUNE=[('A4',2),('Bb4',1),('A4',1),('G4',2),('F4',2),('G4',1),('A4',3),('A4',2),('C5',1),('Bb4',1),('A4',2),('G4',2),('F4',1),('E4',3),('F4',2),('G4',1),('A4',2),('D5',1),('C5',2),('Bb4',1),('A4',3),('G4',2),('A4',1),('F4',1),('E4',2),('E4',2),('F4',1),('E4',3)]
assert sum(q for _,q in TUNE)==48
BASS=['D3','D3','F3','C3','D3','F3','G2','A2'];down=lambda n,k=1:n[:-1]+str(int(n[-1])-k)
if want('day'):
    e=.30;bar=6*e;L=48*e*5;b=np.zeros((2,int(L*SR)))
    for p in range(5):
        at=p*48*e
        for n,q in TUNE:
            j=rng.normal(0,.008)
            if p in(0,1,4): put(b,oud(hz(down(n)),min(1.9,q*e+.7),.55),at+j,.62,-.25)
            if p==1 or p==4:
                if q==3: put(b,oud(hz(down(n))*1.0,.5,.4),at+j+1.5*e,.26,-.25);put(b,oud(hz(down(n)),.5,.4),at+j+2.25*e,.24,-.25)
            if p in(2,3): put(b,reed(hz(down(n)) if p==2 else hz(n)*.5,q*e*.98),at+j,.40,.22)
            if p==3: put(b,oud(hz(down(n)),q*e+.4,.35),at+j+.01,.3,-.3)
            at+=q*e
        for k,n in enumerate(BASS):
            q=p*48*e+k*bar
            if p: put(b,oud(hz(n),2.0,.25),q,.5,-.1);put(b,oud(hz(n)*1.5,1.2,.2),q+3*e,.26,-.1)
            if p:
                g=.42 if p<4 else .3;put(b,doum(),q,g,.1);put(b,tek(.5),q+2*e,g,.15);put(b,doum(.6),q+3*e,g,.1);put(b,tek(.8),q+4*e,g,.15);put(b,tek(.35),q+5*e+rng.normal(0,.006),g,.15)
                if p==3 or p==1: [put(b,clap(.10*(1 if h%3==0 else .5)),q+h*e,1,.5) for h in range(6)]
    save('day',hall(b,1.3,.24,5200,True))
if want('under'):
    e=.66;L=48*e*3;b=np.zeros((2,int(L*SR)))
    for p in range(3):
        at=p*48*e
        for i,(n,q) in enumerate(TUNE):
            if p==0 and i%2==0: put(b,oud(hz(down(n)),3.2,.18),at,.5,-.2)
            if p==1: put(b,strings(hz(down(n)),q*e+1.2,1100),at,.30,.2)
            if p==2 and i%3==0: put(b,flute(hz(n),q*e+1.4,.3),at,.22,.35)
            at+=q*e
        for k,n in enumerate(BASS): put(b,strings(hz(down(n)),6*e+2.4,360),p*48*e+k*6*e,.5,(-.4,.4)[k%2]);put(b,strings(hz(n)*1.5,6*e+2.2,600),p*48*e+k*6*e+1,.14,(.5,-.5)[k%2])
    save('under',hall(b,5.5,.62,2600,True,3),.8)
if want('deep'):
    L=72;b=np.zeros((2,int(L*SR)));t=np.arange(b.shape[1])/SR
    for f,g,q in((36.7,.5,3),(55,.34,5),(73.4,.24,7),(110,.10,11)): b+=g*np.sin(2*pi*round(f*L)/L*t)*(.55+.45*np.sin(2*pi*q*t/L+q))[None]
    for c in(0,1): b[c]+=.16*ring(L,90,420)*swell(L,.25,.1)
    at=3
    for n,q in TUNE[:9]+TUNE[21:]: put(b,flute(hz(down(n)),q*.95+1.0,.34),at,.15,.3*np.sin(at));at+=q*1.24+.35
    for i in range(16): d=T(.5);put(b,np.sin(2*pi*(900+500*rng.random())*d*(1+.35*d))*np.exp(-d/.05),rng.uniform(0,L),.09,rng.uniform(-.9,.9))
    save('deep',hall(b,6.5,.6,3000,True,4),.76)
if want('boy'):
    e=.92;L=48*e+5;b=np.zeros((2,int(L*SR)));at=1.2
    for n,q in TUNE[:-1]: put(b,flute(hz(n)*.5 if False else hz(n),q*e*.97,.26),at,.4,.05);at+=q*e
    save('boy',hall(b,4.5,.5,3600,False,5)[:,:int((L+4)*SR)],.72)
if want('battle'):
    e=.176;bar=12*e;L=bar*32;b=np.zeros((2,int(L*SR)));PH=[('D3',0),('D3',3),('Eb3',5),('D3',6),('A2',8),('C3',10)];R=[0,0,3,1,0,0,-2,0]
    for k in range(32):
        q=k*bar;sh=2**(R[(k//2)%8]/12);full=k>=8
        for n,s in PH: put(b,np.tanh(3*strings(hz(down(n))*sh,e*2.6,1500))*np.minimum(1,np.linspace(8,0,int(e*2.6*SR))),q+s*e,.26,-.15);put(b,oud(hz(n)*sh,.6,.95),q+s*e,.42 if full else .3,.3)
        for s,g in((0,1),(3,.55),(6,.9),(8,.5),(10,.75)): put(b,doum(1.2),q+s*e,.62*g,0)
        for s,g in((2,.6),(4,.8),(5,.4),(7,.6),(9,.9),(11,.7)): put(b,tek(),q+s*e,.36*g*(1 if full else .6),.25)
        if full: [put(b,clap(.22 if s%3==0 else .12),q+s*e,1,-.5) for s in range(12)]
        if k%4==0: put(b,strings(hz('D2')*sh,bar*4,500),q,.42,0);d=T(2.4);put(b,np.sin(2*pi*(46*d+7*np.exp(-d/.1)*.1))*np.exp(-d/.7)+.4*noise(2.4,40,300)*np.exp(-d/.25),q,.8,0)
        if 16<=k<24 or k>=28:
            i=(k-16)%8;s0=sum(1 for _ in range(0));at=q
            seg=[];a=0
            for n,z in TUNE:
                if i*6<=a<i*6+6: seg.append((n,a-i*6,z))
                a+=z
            for n,a0,z in seg: put(b,np.tanh(1.6*strings(hz(n)*sh,z*2*e+.25,2600)),q+a0*2*e,.17,.35);put(b,reed(hz(n)*sh,z*2*e*.95,.011,.09),q+a0*2*e,.15,-.4)
    save('battle',hall(b,1.7,.26,4200,True,6),.9)
# ---- the air of the places, all loops
def murmur(L,n,g=1.,lo=260,hi=1900):
    """voices without words: buzzing tones through moving mouths"""
    b=np.zeros((2,int(L*SR)))
    for i in range(n):
        at=rng.uniform(0,L);f=rng.choice([105,118,130,190,205,225])*rng.uniform(.95,1.05);p=rng.uniform(-.9,.9);far=rng.uniform(.25,1)
        for w in range(rng.integers(3,9)):
            s=rng.uniform(.09,.26);t=T(s);ph=np.cumsum(f*(1+.10*np.sin(2*pi*rng.uniform(1,3)*t+rng.random()*6)+.06*rng.normal()))/SR;x=2*(ph%1)-1;F1,F2=rng.uniform(330,750),rng.uniform(900,1900);x=band(x,F1*.8,F1*1.25)*1.0+band(x,F2*.88,F2*1.12)*.55;x*=np.sin(pi*t/s)**.7;put(b,x/ (np.abs(x).max()+1e-9),at,.10*far*g,p);at+=s+rng.uniform(.01,.12)
            if rng.random()<.25: put(b,noise(.07,3000,7000)*np.hanning(int(.07*SR)),at-.05,.03*far*g,p)
    return b
def steps(b,L,n,g=.1,lo=300,hi=2600):
    for i in range(n):
        at=rng.uniform(0,L);p=rng.uniform(-.8,.8);r=rng.uniform(.48,.62);k=rng.uniform(.3,1)
        for j in range(rng.integers(4,10)): t=T(.09);put(b,noise(.09,lo,hi)*np.exp(-t/.016)+.5*np.sin(2*pi*95*t)*np.exp(-t/.02),at+j*r+rng.normal(0,.015),g*k*(1-abs(j-4)/9),p)
def sparrow(b,L,n,g=.06):
    for i in range(n):
        at=rng.uniform(0,L);p=rng.uniform(-1,1);k=rng.uniform(.3,1)
        for j in range(rng.integers(2,7)): s=rng.uniform(.04,.09);t=T(s);f=rng.uniform(3300,4700);put(b,np.sin(2*pi*(f*t+rng.uniform(-9000,9000)*t*t))*np.hanning(len(t)),at,g*k,p);at+=s+rng.uniform(.03,.12)
def cars(b,L,n,g=.2):
    for i in range(n):
        s=rng.uniform(5,9);t=T(s);x=noise(s,60,900)*np.exp(-((t-s/2)/(s*.17))**2)+.3*band(np.sign(np.sin(2*pi*(72*t+4*np.sin(t)))),50,400)*np.exp(-((t-s/2)/(s*.17))**2);d=rng.choice((-1,1));n_=len(x);pan=np.linspace(-d,d,n_)*.9;at=rng.uniform(0,L);i_=(int(at*SR)+np.arange(n_))%b.shape[1];b[0,i_]+=x*g*np.cos((pan+1)*pi/4);b[1,i_]+=x*g*np.sin((pan+1)*pi/4)
def two(L,lo,hi,g,rate=.3,least=.4): return np.stack([ring(L,lo,hi)*swell(L,rate,least) for _ in(0,1)])*g
if want('air-market'):
    L=26;b=two(L,90,700,.12)+murmur(L,46);steps(b,L,18)
    for at in(2.1,9.7,17.2):
        for j in range(7): t=T(.35);put(b,sum(np.sin(2*pi*f*t)*np.exp(-t/d) for f,d in((1480,.09),(2630,.06),(3890,.04)))*np.exp(-t/.08),at+j*.27+rng.normal(0,.01),.05,.7)
    save('air-market',hall(b,1.5,.36,3800,True,8),.62,mono=False,rate='96k')
if want('air-street'):
    L=28;b=two(L,60,500,.22)+murmur(L,14,.6);steps(b,L,10,.06);sparrow(b,L,16);cars(b,L,7)
    for at in(6.5,7.1): t=T(1.6);put(b,sum(a*np.sin(2*pi*f*t)*np.exp(-t/d) for f,a,d in((905,1,.5),(1810,.5,.3),(2487,.4,.2))),at,.035,-.6)
    save('air-street',hall(b,.8,.14,5000,True,9),.6,rate='96k')
if want('air-church'):
    L=26;b=two(L,40,260,.20)+two(L,300,1400,.02)
    for i in range(6): t=T(.3);put(b,noise(.3,200,1600)*np.exp(-t/.02),rng.uniform(0,L),.06,rng.uniform(-1,1))
    steps(b,L,2,.05);save('air-church',hall(b,6,.65,2600,True,10),.42,rate='96k')
if want('air-under'):
    L=28;b=two(L,30,150,.4,.15,.3)+two(L,240,700,.05,.3,.0);t=np.arange(b.shape[1])/SR
    for f,g in((146.8,.012),(220,.009),(233,.007)): b+=g*np.sin(2*pi*round(f*L)/L*t)*swell(L,.2,0)
    for i in range(7): d=T(.35);put(b,np.sin(2*pi*(420*d+900*d*d))*np.hanning(len(d)),rng.uniform(0,L),.05,rng.uniform(-1,1))
    save('air-under',hall(b,6,.6,1800,True,11),.55,rate='96k')
if want('air-sea'):
    L=30;b=two(L,60,420,.12)
    for i in range(6):
        s=9.;t=T(s);w=np.clip(t/3.2,0,1)**2*np.exp(-np.maximum(0,t-3.2)/1.5)
        for c in(-1,1): put(b,(noise(s,120,1200)*w+.55*noise(s,1500,7000)*np.clip((t-2.4)/1.0,0,1)*np.exp(-np.maximum(0,t-3.6)/1.9)),i*5+rng.uniform(-.5,.5),.3,c*.7)
    save('air-sea',b,.6,rate='96k')
if want('air-village'):
    L=28;b=two(L,150,1300,.10,.4,.15)+two(L,80,400,.05)+murmur(L,7,.4);sparrow(b,L,14,.05)
    for i in range(5):
        at=rng.uniform(0,L);p=rng.uniform(-1,1)
        for j in range(3): t=T(.42);f=1250-180*t/.42-260*(t/.42)**2;put(b,(np.sin(2*pi*np.cumsum(f)/SR)+.4*np.sin(4*pi*np.cumsum(f)/SR))*np.hanning(len(t)),at+j*.5,.03,p)
    save('air-village',hall(b,1.2,.2,4200,True,12),.5,rate='96k')
if want('air-field'):
    L=28;b=two(L,300,2600,.18,.45,.1)+two(L,80,300,.05);sparrow(b,L,8,.035);t=np.arange(b.shape[1])/SR
    for f,p in((4600,-.7),(5100,.6)): x=np.sin(2*pi*f*t)*(np.sin(2*pi*23*t)>.1)*swell(L,.6,0)**3;b[0]+=x*.012*(1-p);b[1]+=x*.012*(1+p)
    save('air-field',b,.45,rate='96k')
if want('air-fire'):
    L=26;b=two(L,40,300,.3,.8,.4)+two(L,500,2500,.05,1.,.2)
    for i in range(170): t=T(.05);put(b,noise(.05,900,7000)*np.exp(-t/rng.uniform(.002,.009)),rng.uniform(0,L),rng.uniform(.03,.22)**1.3,rng.uniform(-1,1))
    save('air-fire',b,.55,rate='96k')
if want('air-cave'):
    L=26;b=two(L,40,220,.2)+two(L,600,2600,.035,.6,.5)
    for i in range(26): d=T(.28);f=rng.uniform(700,1500);put(b,np.sin(2*pi*(f*d+f*1.4*d*d))*np.exp(-d/.035),rng.uniform(0,L),rng.uniform(.03,.16),rng.uniform(-1,1))
    save('air-cave',hall(b,4.5,.55,3600,True,13),.5,rate='96k')
# ---- single sounds
def one(name,x,room=0.,s=1.2,peak=.8):
    if want(name): save(name,(hall(x,s,room,4500) if room else np.atleast_2d(x)),peak,mono=True)
t=T(.16);one('step',noise(.16,250,2300)*np.exp(-t/.014)+.7*np.sin(2*pi*88*t)*np.exp(-t/.022)+.3*np.roll(noise(.16,600,3000)*np.exp(-t/.02),int(.045*SR)),.12,.5,.6)
def water(s,n,seed=3):
    """drops and bubbles of a small spring"""
    g=np.random.default_rng(seed);x=.35*noise(s,500,2600)*np.sin(pi*np.linspace(0,1,int(s*SR)))**.5
    for i in range(n): d=T(g.uniform(.03,.12));f=g.uniform(380,1500);y=np.sin(2*pi*(f*d+f*g.uniform(.6,2.8)*d*d))*np.exp(-d/.03);k=int(g.uniform(0,s-.13)*SR);x[k:k+len(y)]+=y*g.uniform(.2,.8)
    return x
one('spring',water(1.8,60),.3);d=T(.4);one('drop',np.sin(2*pi*(620*d+1500*d*d))*np.exp(-d/.045)+.4*np.roll(np.sin(2*pi*(980*d+2200*d*d))*np.exp(-d/.03),int(.07*SR)),.5,2.2,.7)
t=T(.9);gr=np.repeat(rng.uniform(.3,1,90),int(len(t)/90)+1)[:len(t)];one('scrape',band(noise(.9,140,1900)*gr,120,2500)*np.sin(pi*t/.9)**.4+.4*np.sin(2*pi*(128+14*np.sin(9*t))*t)*gr*np.sin(pi*t/.9),.4,2.5)
t=T(1.7);f=190+60*np.sin(3*t)+40*t;st=(np.sin(2*pi*np.cumsum(17+14*t)/SR)>.55);one('creak',band(np.sign(np.sin(2*pi*np.cumsum(f)/SR))*st,200,2600)*np.sin(pi*t/1.7)**.6+.5*noise(1.7,80,350)*np.exp(-((t-1.5)/.06)**2),.45,2.4)
x=np.zeros(int(.8*SR))
for k in(0,.23): t=T(.3);y=np.sin(2*pi*150*t)*np.exp(-t/.035)+.6*np.sin(2*pi*318*t)*np.exp(-t/.02)+.5*noise(.3,200,1800)*np.exp(-t/.008);i=int(k*SR);x[i:i+len(y)]+=y
one('knock',x,.35,1.8)
t=T(.6);one('spark',sum(np.sin(2*pi*f*t)*np.exp(-t/d)*a for f,d,a in((1760,.16,.7),(2637,.12,.5),(3520,.08,.3)))*np.minimum(1,t/.004),.5,1.8,.6)
t=T(.34);one('slash',noise(.34,700,6800)*np.exp(-((t-.10)/.055)**2)+.5*noise(.34,200,900)*np.exp(-((t-.13)/.06)**2),0,1,.62)
t=T(.6);one('thud',np.sin(2*pi*(62*t+4*np.exp(-t/.03)*.3))*np.exp(-t/.11)+.7*noise(.6,70,900)*np.exp(-t/.03)+.3*noise(.6,900,3500)*np.exp(-t/.09)*(rng.random(len(t))>.4),.12)
def iron(s,F,seed=1): t=T(s);g=np.random.default_rng(seed);return sum(np.sin(2*pi*f*t+g.random()*6)*np.exp(-t/dd)*a for f,dd,a in F)+.7*noise(s,1500,8000)*np.exp(-t/.006)
one('clang',iron(1.1,((523,.3,.5),(1187,.24,.8),(1890,.18,.7),(2744,.12,.5),(3911,.07,.4),(5230,.04,.3))),.25);one('take',iron(.8,((1046,.25,.6),(1571,.22,.5),(2349,.16,.4),(3140,.1,.2))),.35,1.6,.6)
t=T(.5);one('hurt',np.sin(2*pi*74*t)*np.exp(-t/.07)+.8*noise(.5,120,1400)*np.exp(-t/.03)+.35*band(2*((np.cumsum(170-150*t)/SR)%1)-1,350,1300)*np.exp(-((t-.12)/.07)**2))
t=T(1.1);one('rush',noise(1.1,180,2600)*np.exp(-((t-.45)/.22)**2)+.7*noise(1.1,50,260)*np.exp(-((t-.5)/.25)**2),.2)
def throat(s,f0,f1,F,rough=.5):
    t=T(s);f=np.linspace(f0,f1,len(t))*(1+.04*np.sin(2*pi*27*t));x=2*((np.cumsum(f)/SR)%1)-1;x=x*(1-rough+rough*(np.sin(2*pi*(f0*.5)*t)>0));y=sum(band(x,q*.8,q*1.22)*a for q,a in F);return y*np.sin(pi*np.minimum(1,t/s))**.6+.18*noise(s,300,2500)*np.sin(pi*t/s)
one('grunt',throat(.45,120,84,((420,1),(980,.5),(2100,.15))),.2);one('growl',throat(1.5,58,40,((210,1),(480,.8),(1100,.3)),.8),.45,2.2,.85)
t=T(2.2);x=noise(2.2,60,1500)*np.sin(pi*np.minimum(1,t/2.2))**.7*(.5+.5*np.sin(2*pi*9*t));y=np.zeros(len(t))
for i in range(26): k=int(rng.uniform(.1,1.9)*SR);z=iron(.2,((rng.uniform(500,2200),.04,.6),(rng.uniform(2300,4200),.02,.4)),i);y[k:k+len(z)]+=z*rng.uniform(.05,.22)
one('wake',x+y+.6*throat(2.2,46,66,((180,1),(420,.6)),.7),.4,2.4,.85)
t=T(1.6);one('slam',np.sin(2*pi*(44*t+9*np.exp(-t/.05)*.2))*np.exp(-t/.3)+noise(1.6,60,1200)*np.exp(-t/.08)+.35*noise(1.6,800,4200)*np.exp(-t/.35)*(rng.random(len(t))>.75),.35,2.,.92);t=T(.8);one('stomp',np.sin(2*pi*(52*t+3*np.exp(-t/.03)*.3))*np.exp(-t/.14)+.6*noise(.8,60,800)*np.exp(-t/.05),.25,1.5,.85)
t=T(1.8);one('sink',(noise(1.8,80,1100)*np.exp(-t/.7)+.5*water(1.8,40,9))*np.minimum(1,t/.05)*(1-t/1.8)+.4*np.sin(2*pi*(120*t-26*t*t))*np.exp(-t/.5),.35,2.)
def bell(s,f): t=T(s);return sum(a*np.sin(2*pi*f*k*t+k)*np.exp(-t/d) for k,a,d in((.5,.7,2.6),(1,.9,2.0),(1.19,.6,1.6),(1.5,.4,1.2),(2,.6,1.),(2.67,.3,.6),(3.01,.25,.5),(4.1,.15,.3)))+.5*noise(s,300,3000)*np.exp(-t/.012)
one('toll',bell(3.9,174.6)[:int(3.6*SR)],.25,1.5,.85);one('drum',np.r_[doum(1.2),np.zeros(1000)],.35,1.6,.85)
# many people breathe in at the same moment
t=T(1.9);x=np.zeros(len(t))
for i in range(22): q=rng.uniform(.05,.5);w=np.clip((t-q)/.8,0,1)**1.3*(t<q+.85);x+=noise(1.9,rng.uniform(500,1100),rng.uniform(2200,5200))*w*rng.uniform(.4,1)
one('breath',x*np.minimum(1,(1.9-t)/.05),.45,2.4,.7)
t=T(2.4);x=noise(2.4,70,2200)*np.exp(-t/.25)+np.sin(2*pi*41*t)*np.exp(-t/.4)
for i in range(40): k=int(rng.uniform(0,1.6)**1.0*SR);z=noise(.08,300,4500)*np.exp(-T(.08)/.012);x[k:k+len(z)]+=z*rng.uniform(.1,.6)
one('crack',x,.35,2.,.92)
# the watch: seven ticks where one expects eight
x=np.zeros(int(3.2*SR))
for i,k in enumerate((0,.4,.8,1.2,1.52,2.0,2.4)): t=T(.06);y=np.sin(2*pi*(3900 if i%2 else 3300)*t)*np.exp(-t/.005)+.7*noise(.06,2500,9000)*np.exp(-t/.003);j=int(k*SR);x[j:j+len(y)]+=y
one('ticks',x,.15,.6,.55)
def wings(): 
    x=np.zeros(int(1.6*SR))
    for i in range(5):
        k=rng.uniform(0,.5);r=rng.uniform(.055,.08)
        for j in range(12): y=noise(.05,300,2400)*np.hanning(int(.05*SR));q=int((k+j*r)*SR);x[q:q+len(y)]+=y*(1-j/14)*.5
    return x
b=np.zeros((2,int(1.6*SR)));sparrow(b,1.4,4,.5);one('birds',b.mean(0)*.6+wings()*.7,.12);x=np.zeros((2,int(1.6*SR)))
for i in range(40): t=T(.05);put(x,noise(.05,900,7000)*np.exp(-t/rng.uniform(.002,.009)),rng.uniform(0,1.4),rng.uniform(.1,.6))
t=T(1.6);one('burn',x.mean(0)+.7*noise(1.6,60,500)*np.sin(pi*t/1.6),.1);t=T(1.5);one('hiss',noise(1.5,2200,9000)*np.minimum(1,t/.02)*np.exp(-t/.4)+.3*noise(1.5,200,900)*np.exp(-t/.2),.2)
# the horn of a ship, two low reeds; a chain that runs out; a small bell on a quay
t=T(3.0);y=sum((2*((f*t)%1)-1)*a for f,a in((87.3,1),(88.1,.8),(130.8,.7),(131.6,.5)));one('horn',(band(y,70,900)+.25*noise(3.0,200,1600))*np.clip(t/.22,0,1)*np.clip((3.0-t)/.5,0,1),.4,2.6,.9)
x=np.zeros(int(1.5*SR))
for i in range(34): k=int((i*.032+rng.uniform(0,.012))*SR);z=iron(.16,((rng.uniform(700,1500),.03,.6),(rng.uniform(1900,3600),.018,.5)),i);x[k:k+len(z)]+=z*rng.uniform(.3,.8)
one('chain',x,.25,1.6,.8)
one('bell',bell(2.6,392.)[:int(2.5*SR)],.3,1.6,.75)
# a pencil on paper: short and long strokes, close to the ear; and the stag: breath through dry reeds, and his hoofs in shallow water
x=np.zeros(int(2.4*SR));k=.05
for i in range(17):
    d=float(rng.choice((.05,.07,.12,.19)));t=T(d);y=noise(d,1800,8500)*np.sin(pi*t/d)**.6*(1+.5*np.sin(2*pi*rng.uniform(50,90)*t));q=int(k*SR);x[q:q+len(y)]+=y[:len(x)-q]*rng.uniform(.5,1);k+=d+rng.uniform(.015,.07)+(.12 if i%6==5 else 0)
    if k>2.1: break
one('pencil',x,.08,.8,.6)
t=T(1.7);one('snort',(noise(1.7,250,1900)*np.exp(-((t-.25)/.13)**2)+.8*noise(1.7,180,1300)*np.exp(-((t-.75)/.2)**2)+.35*noise(1.7,2200,7500)*np.exp(-((t-.8)/.35)**2)*(rng.random(len(t))>.6)),.3,1.9,.8)
x=np.zeros(int(.9*SR))
for i,k in enumerate((0,.11,.3,.41)): y=noise(.22,90,900)*np.exp(-T(.22)/.05)+.6*noise(.22,900,5200)*np.exp(-T(.22)/.07);q=int(k*SR);x[q:q+len(y)]+=y*(.7+.3*(i%2))
one('hoofs',x,.2,1.4,.8)

# a diesel pump: one stroke, with the knock of the motor and the exhaust
t=T(.42);one('chug',.9*np.sin(2*pi*(58*t+3*np.exp(-t/.03)))*np.exp(-t/.07)+.5*noise(.42,90,700)*np.exp(-t/.05)+.22*noise(.42,900,4200)*np.exp(-((t-.05)/.03)**2),.12,.6,.7)
