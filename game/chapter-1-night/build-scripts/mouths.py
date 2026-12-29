"""python3 -I mouths.py: where they come out of the ground. `mouth` is the broken hole, with the slabs that were pushed up round it; `mouth-arm` an arm of mud that holds something up; `punic-lamp` a lamp as they were made in
Carthage: a saucer of clay, pinched together so that there are two spouts, black with soot at the spouts; `mouth-flame` its light"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
R=np.random.RandomState(5); METRES.update({'mud':1.1,'flame':1,'blueglass':1,'rust':1,'oil':1})
s=Room('mouth',.12,1.0,.6)
s.disc('black',(0,0),.98,.035,rings=1,sides=20)
s.surf('mud',lambda u,v:[(.70+.75*v)*(1+.14*np.sin(u*6*np.pi+1)+.08*np.sin(u*14*np.pi))*np.sin(u*2*np.pi),.03+.17*np.sin(np.pi*np.clip(v*1.05,0,1))**.8*(1+.5*np.sin(u*10*np.pi+2)),(.70+.75*v)*(1+.14*np.sin(u*6*np.pi+1)+.08*np.sin(u*14*np.pi))*np.cos(u*2*np.pi)],40,5,to=(0,1e4,0),rough=.03,seed=3,uv=(6,1))
for i in range(15): # slabs, broken, leaning outwards
    a=i*2*math.pi/15+R.uniform(-.14,.14); r=R.uniform(.98,1.42); w,d=R.uniform(.34,.62),R.uniform(.3,.55); s.turnbox('slabs' if i%4 else 'granite',(math.sin(a)*r,.10+R.uniform(0,.12),math.cos(a)*r),(w,.09,d),math.degrees(a)+R.uniform(-25,25),-R.uniform(14,52),fine=.4)
for i in range(22): a=R.uniform(0,6.28); r=R.uniform(1.2,2.1); q=R.uniform(.07,.17); s.turnbox('slabs',(math.sin(a)*r,q*.35,math.cos(a)*r),(q*1.4,q,q),R.uniform(0,90),R.uniform(0,60),fine=.4)
s.write()
s=Room('mouth-arm',.1,.8,.4) # stands in the middle, 1.34 m high; the hand is at (.16,1.3,0)
def limb(P,r0,r1,n,seed,sides=9):
    P=np.array(P,float); L=np.linspace(0,1,len(P)); at=lambda v,k:np.interp(v,L,P[:,k])
    s.surf('mud',lambda u,v:[at(v,0)+(r0+(r1-r0)*v)*(1+.16*np.sin(u*6*np.pi+v*9+seed))*np.sin(u*2*np.pi),at(v,1),at(v,2)+(r0+(r1-r0)*v)*(1+.16*np.sin(u*4*np.pi-v*7+seed))*np.cos(u*2*np.pi)],sides,n,away=(at(.5,0),at(.5,1),at(.5,2)),rough=.012,seed=seed,uv=(1,1.4))
limb([(-.10,0,.02),(-.14,.35,.03),(-.09,.68,.0),(.02,.98,-.01),(.13,1.17,0)],.15,.062,12,1); limb([(-.2,0,.1),(-.24,.25,.1),(-.17,.5,.05)],.07,.03,4,3,6); limb([(.05,0,-.1),(.0,.3,-.09),(-.06,.55,-.03)],.06,.03,4,5,6)
for i in range(5):
    a=-1.9+i*.95; d=np.array([math.sin(a),0,math.cos(a)]); c=np.array([.15,1.2,0]); s.tube('mud',[c,c+d*.09+np.array([0,.03,0]),c+d*.135+np.array([0,.12,0])],.017,5)
s.surf('mud',lambda u,v:[.15+.085*np.sin(v*np.pi)*np.sin(u*2*np.pi),1.13+.1*v,.085*np.sin(v*np.pi)*np.cos(u*2*np.pi)],9,5,away=(.15,1.18,0),uv=(1,1))
s.write()
s=Room('punic-lamp',.05,.3,.3); k=1.55 # the pinch: the rim comes in at two places
def rim(u,v):
    a=u*2*np.pi; pin=.36*np.exp(-((np.abs(a-np.pi*.72))/.20)**2)+.36*np.exp(-((np.abs(a-np.pi*1.28))/.20)**2); r=.085*k*np.sin(np.clip(v,0,1)*np.pi/2)**.8*(1-pin*v**2)*(1+.10*v**2*np.exp(-((a-np.pi)/.22)**2)); return a,r
def cup(o):
    def f(u,v): a,r=rim(u,v); return [r*np.sin(a),(.045*k*v**2.2)+o,r*np.cos(a)]
    return f
s.surf('clay',cup(0),36,8,to=(0,-1e4,0),uv=(2,.5)); s.surf('clay',cup(.007),36,8,to=(0,1e4,0),uv=(2,.5)); s.disc('oil',(0,0),.05*k,.022*k,rings=1,sides=14) if 'oil' in METRES else None
s.write()
s=Room('mouth-flame',.1,.3,0)
for x in (-.047*1.55,.047*1.55):
    s.lathe('flame',[(.0,0),(.022,.03),(.019,.07),(.0,.16)],(x,.075,-.105),8,uv=(1,1))
s.write()
s=Room('old-key',.05,.3,.3); s.tube('rust',[(0,.02,-.09),(0,.02,.07)],.009,7); s.tube('rust',[(math.sin(a)*.032,.02,.10+math.cos(a)*.032) for a in np.linspace(0,2*np.pi,13)],.007,5,caps=False)
for z in (-.085,-.06): s.box('rust',0,.04,.012,.028,z-.007,z+.007,fine=1)
s.write()
s=Room('bead',.05,.3,.2); s.lathe('blueglass',[(.006,0),(.026,.008),(.034,.026),(.026,.046),(.006,.054)],(0,.0,0),14,uv=(1,1)) # a small face of glass, as people wore them
for x in (-.012,.012): s.lathe('white',[(.0,0),(.008,.003),(.0,.006)],(x,.03,-.034),8,uv=(1,1))
s.write()
