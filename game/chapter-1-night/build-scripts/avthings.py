"""python3 -I avthings.py [name …]: what stands in the real avenue: its lamps, the tables of the cafés, planters, the metro stop. Every foot is the origin, in metres"""
import sys; sys.path.insert(0,'/root/r32scripts/night')
from mould import *
METRES.update({'cloth':1,'leaf':1.4,'granite':1.2,'cast':1,'cane':.5,'pane':1,'poster':1,'steel':1,'sand':3,'green':1,'skin':1,'sign':1})
R=np.random.RandomState(11); WANT=sys.argv[1:]
def on(n): return not WANT or n in WANT
def lantern(s,at,k=1.0):
    x,y,z=at; s.lathe('lamp',[(.07*k,0),(.12*k,.27*k)],(x,y+.05*k,z),6,uv=(1,1)); s.lathe('cast',[(.02*k,-.02*k),(.085*k,.03*k),(.075*k,.055*k)],(x,y,z),6,uv=(1,1)); s.lathe('cast',[(.145*k,.31*k),(.06*k,.42*k),(.022*k,.44*k),(.018*k,.53*k)],(x,y,z),6,uv=(1,1))
    for i in range(6): a=i*math.pi/3; s.tube('cast',[(x+math.sin(a)*.072*k,y+.05*k,z+math.cos(a)*.072*k),(x+math.sin(a)*.124*k,y+.32*k,z+math.cos(a)*.124*k)],.006*k,3,caps=False)
if on('lamp5'):
    s=Room('lamp5',.12,1.0,.5)
    s.lathe('cast',[(.27,0),(.27,.1),(.2,.16),(.17,.62),(.2,.68),(.12,.78),(.075,1.0),(.06,2.3),(.09,2.36),(.055,2.44),(.045,3.35)],(0,0,0),12,uv=(1,1))
    for i in range(4):
        a=i*math.pi/2+math.pi/4; d=np.array([math.sin(a),0,math.cos(a)]); P=lambda r,y:tuple(d*r+np.array([0,y,0])); s.tube('cast',[P(.04,2.55),P(.34,2.62),P(.6,2.86),P(.6,3.02)],.02,5,caps=False); lantern(s,P(.6,3.02),1.1)
    lantern(s,(0,3.36,0),1.35); s.write()
if on('globe'):
    s=Room('globe',.12,1.0,.5); s.lathe('cast',[(.17,0),(.17,.08),(.1,.16),(.085,.55),(.05,.62),(.04,3.0),(.07,3.04),(.07,3.08)],(0,0,0),10,uv=(1,1)); s.lathe('lamp',[(.05,3.08),(.15,3.15),(.2,3.28),(.15,3.42),(.05,3.48),(.01,3.485)],(0,0,0),12,uv=(1,1)); s.write()
if on('parasol'):
    s=Room('parasol',.15,1.2,.55); r,e,t=1.5,2.28,2.86
    for i in range(4):
        a,b=i*math.pi/2+math.pi/4,(i+1)*math.pi/2+math.pi/4; q=math.sqrt(2); A,B=(math.sin(a)*r*q,e,math.cos(a)*r*q),(math.sin(b)*r*q,e,math.cos(b)*r*q); T1=(math.sin(a)*.08,t,math.cos(a)*.08); T2=(math.sin(b)*.08,t,math.cos(b)*.08)
        s.surf('cloth',lambda u,v,A=A,B=B,T1=T1,T2=T2:[(A[k]*(1-u)+B[k]*u)*(1-v)+(T1[k]*(1-u)+T2[k]*u)*v-(k==1)*.07*np.sin(np.pi*v)*np.sin(np.pi*u) for k in range(3)],6,4,to=(0,60,0),uv=(1,1))
        m=(A[0]+B[0],0,A[2]+B[2]); s.quad('cloth',A,B,(B[0],e-.22,B[2]),(A[0],e-.22,A[2]),to=(m[0]*9,e,m[2]*9),fine=3,uv=(1,.15)); s.tube('cane',[(math.sin(a)*.05,t-.1,math.cos(a)*.05),(A[0]*.98,e+.0,A[2]*.98)],.012,4,caps=False)
    s.tube('cane',[(0,.05,0),(0,t+.08,0)],.03,7); s.box('granite',-.3,.3,0,.09,-.3,.3,fine=1); s.write()
def chair(s,x,z,turn,**k):
    n=len(s.parts)
    for a,b in ((-.2,-.2),(.2,-.2),(-.2,.2),(.2,.2)): s.tube('cast',[(a*1.05,0,b*1.05),(a*.92,.44,b*.92)] if b<0 else [(a*1.05,0,b*1.12),(a*.95,.46,b*.95),(a*.95,.88,b*1.22)],.011,4,caps=False)
    s.box('cane',-.2,.2,.42,.46,-.2,.2,fine=1,uv=(1,1)); s.surf('cane',lambda u,v:[(u-.5)*.4,.55+v*.34,.215+v*.05-.05*np.sin(np.pi*u)+.02],4,1,to=(0,.7,-9),uv=(1,1)); s.surf('cane',lambda u,v:[(u-.5)*.4,.55+v*.34,.225+v*.05-.05*np.sin(np.pi*u)+.02],4,1,to=(0,.7,9),uv=(1,1)); s.move(n,(x,0,z),turn)
def table(s,x,z,things=True):
    n=len(s.parts); s.wheel('granite',(0,.735,0),.33,.03,'y',14); s.tube('cast',[(0,.02,0),(0,.72,0)],.025,6,caps=False); s.wheel('cast',(0,.015,0),.2,.03,'y',10)
    if things:
        s.lathe('lamp',[(.028,0),(.034,.07)],(.02,.75,.03),7,uv=(1,1))
        for a,b in ((.16,-.1),(-.17,.06)): s.lathe('pane',[(.022,0),(.03,.1)],(a,.75,b),7,uv=(1,1)); s.wheel('sand',(a+.02,.753,b+.09),.05,.008,'y',8)
    s.move(n,(x,0,z),0)
if on('cafe-a'): s=Room('cafe-a',.09,.8,.5); table(s,0,0); [chair(s,math.sin(a)*.62,math.cos(a)*.62,math.degrees(a)) for a in (.3,2.2,4.1)]; s.write()
if on('cafe-b'): s=Room('cafe-b',.09,.8,.5); table(s,0,0); [chair(s,math.sin(a)*.64,math.cos(a)*.64,math.degrees(a)+q) for a,q in ((.1,8),(1.75,-14),(3.2,5),(4.7,20))]; s.write()
if on('seat'): s=Room('seat',.07,.6,.5); chair(s,0,0,0); s.write()
if on('round-table'): s=Room('round-table',.07,.6,.5); table(s,0,0,False); s.write()
if on('hedge'): s=Room('hedge',.12,.9,.5); s.box('granite',-.75,.75,0,.42,-.22,.22,fine=.6); s.box('leaf',-.72,.72,.36,1.05,-.2,.2,sides='xXYzZ',fine=.16,rough=.045,seed=3); s.write()
if on('planter'): s=Room('planter',.14,1.0,.5); s.box('granite',-.8,.8,0,.62,-.45,.45,sides='xXzZ',fine=.8); [s.box('granite',a,b,.62,.66,c,d,fine=2) for a,b,c,d in ((-.84,.84,-.49,-.36),(-.84,.84,.36,.49),(-.84,-.7,-.36,.36),(.7,.84,-.36,.36))]; s.surf('leaf',lambda u,v:[(u-.5)*1.5,.6+.42*np.sin(np.pi*u)**.5*np.sin(np.pi*v)**.5,(v-.5)*.82],10,6,to=(0,60,0),rough=.09,seed=5,uv=(1.2,.7)); s.write()
if on('bollard'): s=Room('bollard',.08,.6,.5); s.lathe('granite',[(.17,0),(.16,.34),(.13,.45),(.06,.52),(.005,.53)],(0,0,0),12,uv=(1,.6)); s.write()
if on('column'):
    s=Room('column',.15,1.0,.5); s.lathe('green',[(.72,0),(.72,.3),(.62,.36),(.62,.5)],(0,0,0),20,uv=(3,1)); s.lathe('poster',[(.6,.5),(.6,2.5)],(0,0,0),20,uv=(3,1)); s.lathe('green',[(.62,2.5),(.72,2.58),(.86,2.62),(.86,2.74),(.62,2.8),(.5,3.05),(.24,3.25),(.06,3.34),(.03,3.62),(.004,3.64)],(0,0,0),20,uv=(3,1)); s.write()
if on('bedrail'):
    s=Room('bedrail',.08,.6,.5)
    for y in (.1,.46): s.tube('green',[(-1.5,y,0),(1.5,y,0)],.011,4,caps=False)
    for i in range(11): x=-1.5+i*.3; s.tube('green',[(x,0,0),(x,.5,0)],.009,4,caps=False)
    for i in range(10): x=-1.35+i*.3; s.tube('green',[(x-.13,.46,0),(x-.08,.56,0),(x+.08,.56,0),(x+.13,.46,0)],.008,3,caps=False)
    s.write()
if on('cone'): s=Room('cone',.06,.5,.5); s.box('red',-.18,.18,0,.03,-.18,.18,fine=1); s.lathe('red',[(.14,.03),(.105,.2)],(0,0,0),10,uv=(1,1)); s.lathe('white',[(.105,.2),(.075,.34)],(0,0,0),10,uv=(1,1)); s.lathe('red',[(.075,.34),(.03,.58),(.004,.585)],(0,0,0),10,uv=(1,1)); s.write()
if on('stop'):
    # the metro stop Ibn Rachiq: a platform of 34 metres, two shelters, lamps, the plan of the lines. x along the rails, the rails lie towards -z
    s=Room('stop',.2,2.2,.6); L=17
    s.box('granite',-L,L,0,.3,0,3.0,sides='xXYz',fine=1.2); s.box('white',-L,L,.301,.303,.42,.62,sides='Y',fine=4)
    for x in (-L,L): s.quad('granite',(x,.3,0),(x,.3,3),(x+np.sign(x)*2.6,.0,3),(x+np.sign(x)*2.6,.0,0),to=(x,50,1),fine=1.4)
    s.wall(-L,L,0,.3,0,3.0)
    s.write()
# what stands on it is made one by one, so that whatever comes between the camera and him can step aside. The middle of each is the origin; it is made at depth D and moved there
if on('shelter'):
    s=Room('shelter',.2,2.2,.6); c=0; x=0; n0=len(s.parts)
    for x in (-3,-1,1,3): s.tube('steel',[(c+x,.3,2.55),(c+x,2.75,2.55),(c+x,2.86,1.0)],.045,7); 
    s.box('steel',c-3.3,c+3.3,2.84,2.92,.75,2.75,fine=1.2); s.box('lamp',c-2.9,c+2.9,2.81,2.84,1.5,1.62,sides='y',fine=3,uv=(1,1))
    for x in (-2,0): s.quad('pane',(c+x-.93,.55,2.56),(c+x+.93,.55,2.56),(c+x+.93,2.55,2.56),(c+x-.93,2.55,2.56),to=(c,1,-20),fine=3,uv=(1,1))
    for y in (.52,2.58): s.tube('steel',[(c-3,y,2.55),(c+3,y,2.55)],.022,5,caps=False)
    for z in (2.02,2.18,2.34): s.box('wood',c-2.6,c+.5,.74,.78,z-.06,z+.06,fine=1)
    for x in (-2.3,.2): s.tube('steel',[(c+x,.3,2.2),(c+x,.74,2.2)],.03,6)
    s.box('steel',c+1.08,c+2.92,.62,2.5,2.42,2.52,fine=1); s.quad('poster',(c+2.84,.7,2.415),(c+1.16,.7,2.415),(c+1.16,2.42,2.415),(c+2.84,2.42,2.415),to=(c+2,1,-20),fine=4,uv=(1,1))
    s.wall(c-3.2,c+3.2,0,2.9,.65,1.0)
    s.move(n0,(0,0,-1.75),0); s.write()
if on('stoplamp'):
    s=Room('stoplamp',.2,2.2,.6); c=0; x=0; n0=len(s.parts)
    s.tube('steel',[(x,.3,2.8),(x,4.6,2.8),(x,4.75,1.9)],.05,7); s.box('lamp',x-.32,x+.32,4.68,4.72,1.55,2.0,sides='yzxX',fine=1,uv=(1,1)); s.box('steel',x-.34,x+.34,4.72,4.78,1.5,2.05,fine=1)
    s.move(n0,(0,0,-2.8),0); s.write()
if on('stopname'):
    s=Room('stopname',.2,2.2,.6); c=0; x=0; n0=len(s.parts)
    s.tube('steel',[(c-.9,.3,2.6),(c-.9,2.7,2.6)],.035,6); s.tube('steel',[(c+.9,.3,2.6),(c+.9,2.7,2.6)],.035,6); s.box('steel',c-1.0,c+1.0,1.95,2.65,2.56,2.62,fine=1); s.quad('sign',(c+.96,1.99,2.555),(c-.96,1.99,2.555),(c-.96,2.61,2.555),(c+.96,2.61,2.555),to=(c,2,-20),fine=4,uv=(1,1))
    s.move(n0,(0,0,-2.59),0); s.write()
def umbrella(s,x,z,fold=False):
    """a square parasol of three metres"""
    n=len(s.parts); r,e,t=1.5,2.28,2.82
    for i in range(4):
        a,b=i*math.pi/2+math.pi/4,(i+1)*math.pi/2+math.pi/4; q=math.sqrt(2); A,B=(math.sin(a)*r*q,e,math.cos(a)*r*q),(math.sin(b)*r*q,e,math.cos(b)*r*q); T1=(math.sin(a)*.08,t,math.cos(a)*.08); T2=(math.sin(b)*.08,t,math.cos(b)*.08)
        s.surf('cloth',lambda u,v,A=A,B=B,T1=T1,T2=T2:[(A[k]*(1-u)+B[k]*u)*(1-v)+(T1[k]*(1-u)+T2[k]*u)*v-(k==1)*.07*np.sin(np.pi*v)*np.sin(np.pi*u) for k in range(3)],4,3,to=(0,60,0),uv=(1,1))
        m=(A[0]+B[0],0,A[2]+B[2]); s.quad('cloth',A,B,(B[0],e-.22,B[2]),(A[0],e-.22,A[2]),to=(m[0]*9,e,m[2]*9),fine=3,uv=(1,.15))
    s.tube('cane',[(0,.05,0),(0,t+.08,0)],.03,5,caps=False); s.box('granite',-.3,.3,0,.09,-.3,.3,fine=1,sides='xXYzZ'); s.move(n,(x,0,z),0)
def easy(s,x,z,turn):
    """a chair of few pieces: many of them stand in a terrace"""
    n=len(s.parts)
    for a,b in ((-.19,-.19),(.19,-.19),(-.19,.2),(.19,.2)): s.quad('cast',(a-.014,0,b),(a+.014,0,b),(a*.95+.014,.44,b),(a*.95-.014,.44,b),to=(a,.2,b*99),fine=9); s.quad('cast',(a,0,b-.014),(a,0,b+.014),(a*.95,.44,b+.014),(a*.95,.44,b-.014),to=(a*99,.2,b),fine=9)
    s.box('cane',-.21,.21,.42,.46,-.21,.21,fine=1,uv=(1,1),sides='xXYz'); s.surf('cane',lambda u,v:[(u-.5)*.42,.46+v*.42,.2+v*.07-.05*np.sin(np.pi*u)],3,1,to=(0,.7,-9),uv=(1,1)); s.surf('cane',lambda u,v:[(u-.5)*.42,.46+v*.42,.215+v*.07-.05*np.sin(np.pi*u)],3,1,to=(0,.7,9),uv=(1,1)); s.move(n,(x,0,z),turn)
def little(s,x,z,r=.34):
    n=len(s.parts); s.lathe('granite',[(r,.715),(r,.745),(.004,.746)],(0,0,0),10,uv=(1,1)); s.tube('cast',[(0,.0,0),(0,.72,0)],.025,4,caps=False); s.lathe('cast',[(.2,0),(.03,.05)],(0,0,0),8,uv=(1,1)); s.lathe('lamp',[(.03,0),(.036,.08),(.002,.081)],(.04,.746,.03),6,uv=(1,1)); s.move(n,(x,0,z),0)
def terrace(name,L,W,seed,hedge=True):
    """a piece of a café terrace: L along the street, W deep. The street lies towards -z"""
    s=Room(name,.14,1.2,.55); q=np.random.RandomState(seed); k=max(1,round(L/3.4)); seats=[]
    for i in range(k): umbrella(s,-L/2+L*(i+.5)/k,0)
    m=max(2,round(L/1.9)); rows_=[-W/4,W/4] if W>3 else [0]
    for i in range(m):
        for z in rows_:
            x=-L/2+L*(i+.5)/m+q.uniform(-.12,.12); zz=z+q.uniform(-.1,.1); little(s,x,zz); a=q.uniform(0,360)
            for j in range(q.randint(2,4)): b=a+j*(120+q.uniform(-14,14)); w=b+q.uniform(-16,16); seats.append([round(x+math.sin(math.radians(b))*.62,3),round(zz+math.cos(math.radians(b))*.62,3),round(w,1)]); easy(s,x+math.sin(math.radians(b))*.62,zz+math.cos(math.radians(b))*.62,w)
    if hedge:
        for i in range(int(L//1.6)):
            x=-L/2+.8+i*1.6
            if i%4==2: continue
            s.box('granite',x-.72,x+.72,0,.4,-W/2-.2,-W/2+.2,fine=.8,sides='xXzZ'); s.box('leaf',x-.7,x+.7,.36,.98,-W/2-.19,-W/2+.19,sides='xXYzZ',fine=.24,rough=.04,seed=3+i)
    s.solid=[]; s.write(); json.dump(seats,open(G8+name+'.seats.json','w'))
if on('terrace-a'): terrace('terrace-a',10,4.6,5)
if on('terrace-b'): terrace('terrace-b',7,4.6,8)
if on('terrace-c'): terrace('terrace-c',6.8,2.6,12,False)
if on('flag'):
    # a pole with the flag of the country; it moves in the wind by itself
    s=Room('flag',.2,1,.2); s.lathe('steel',[(.16,0),(.16,.12),(.06,.2),(.045,9.6),(.09,9.66),(.09,9.76),(.01,9.84)],(0,0,0),9,uv=(1,1))
    for d in (1,-1): s.surf('flag',lambda u,v:[.06+u*2.7,7.5+v*1.8-.28*u*u,.10*np.sin(u*7.5+v*1.2)*u**.7+d*.004],14,5,to=(1.3,8.4,d*99),uv=(1,1))
    s.write()
if on('clockfence'):
    # the low wall and the iron fence around the water at the foot of the clock tower
    s=Room('clockfence',.25,1.4,.5); r0=20.4
    s.surf('granite',lambda u,v:[np.sin(u*2*np.pi)*r0,.0+v*.42,np.cos(u*2*np.pi)*r0],72,1,away=(0,.2,0),uv=(107,.35)); s.surf('granite',lambda u,v:[np.sin(u*2*np.pi)*(r0-.36*v),np.full_like(u,.42),np.cos(u*2*np.pi)*(r0-.36*v)],72,1,to=(0,99,0),uv=(107,.3))
    for i in range(144):
        a=i*2*math.pi/144; x,z=math.sin(a)*(r0-.18),math.cos(a)*(r0-.18); s.quad('cast',(x-.012*math.cos(a),.42,z+.012*math.sin(a)),(x+.012*math.cos(a),.42,z-.012*math.sin(a)),(x+.012*math.cos(a),1.42,z-.012*math.sin(a)),(x-.012*math.cos(a),1.42,z+.012*math.sin(a)),away=(0,1,0),fine=9)
    for y in (.6,1.25): s.surf('cast',lambda u,v:[np.sin(u*2*np.pi)*(r0-.17),y+v*.035,np.cos(u*2*np.pi)*(r0-.17)],72,1,away=(0,.2,0),uv=(9,1))
    s.write()
if on('riders'):
    # who sits and stands in the lit tram: dark shapes just in front of its windows, on both sides. x along the tram, 16 metres
    s=Room('riders',.3,1,.0); q=np.random.RandomState(4)
    for side in (1,-1):
        x=-6.6
        while x<6.6:
            sit=q.random_sample()<.55; h=1.98 if sit else 2.32; h+=q.uniform(-.06,.06); z=side*.965; n=len(s.parts); to=(x,1.5,side*99)
            s.surf('black',lambda u,v:[x+(u-.5)*(.44-.12*v**3),1.22+(h-.27-1.22)*v,np.full_like(u,z)],4,3,to=to,uv=(1,1)); s.surf('black',lambda u,v:[x+.03+.1*v*np.sin(u*2*np.pi),h-.13+.135*v*np.cos(u*2*np.pi),np.full_like(u,z)],10,1,to=to,uv=(1,1)); x+=q.uniform(.62,1.5)
    s.write()
