"""python3 -I plants5.py: reeds: a picture with holes, a clump, a long wall of them, and a low bed of rushes"""
import sys;src=open('/root/r32scripts/echo10/plants.py').read()
exec(compile(src.split('# wheat, 2 m')[0],'a','exec'));exec(compile('def card'+src.split('def card')[1].split("r=Room('wheat')")[0],'b','exec'))
shape.METRES.update(reed=1);rnd=random.Random(12)
W,H=2048,2048;I=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(I)
for i in range(150):
    k=i/150;x=rnd.uniform(20,W-20);h=H*rnd.uniform(.55,.93);l=rnd.uniform(-120,120);t=.5+.5*k*rnd.uniform(.85,1.1);green=rnd.random()<.42;C=lambda r,g,b:(min(255,int(r*t)),min(255,int(g*t)),min(255,int(b*t)),255)
    col=(128,142,78) if green else (196,172,112);P=[(x+l*v**2,H-h*v) for v in np.linspace(0,1,12)];d.line(P,fill=C(*col),width=11 if rnd.random()<.6 else 8)
    for q in range(rnd.randint(2,5)):
        v=rnd.uniform(.12,.8);px,py=x+l*v*v,H-h*v;s=rnd.choice((-1,1));L=rnd.uniform(150,330);d.polygon([(px,py+10),(px+s*L*.4,py-L*.62),(px+s*L,py-L*rnd.uniform(.1,.7)),(px+s*L*.36,py-L*.46)],fill=C(*((142,156,84) if green else (204,182,118))))
    if rnd.random()<.6:
        ex,ey=P[-1];s=1 if l>0 else -1
        for q in range(46): a=rnd.uniform(0,1);L=rnd.uniform(40,120)*(1.1-a*.6);X,Y=ex-l*.02*a*10,ey+a*230-40;d.line((X,Y,X+s*L*.75+rnd.uniform(-26,26),Y-L*.35+rnd.uniform(-10,30)),fill=C(*rnd.choice([(158,120,88),(186,150,112),(132,98,76)])),width=6)
save(I,'p-reed',(1024,1024),(150,138,88))
def reeds(name,n,wide,deep,high,seed):
    global rnd
    rnd=random.Random(seed);r=Room(name)
    for i in range(n):
        x=((i+.5)/n-.5)*wide+rnd.uniform(-.2,.2);z=rnd.uniform(-.5,.5)*deep;a=rnd.gauss(0,.5)+(pi/2 if i%4==3 else 0);w=rnd.uniform(1.7,2.3);t=rnd.uniform(.72,1.05);u=rnd.uniform(0,.3)
        card(r,'reed',(x,-.35,z),(w*np.cos(a),0,w*np.sin(a)),(rnd.uniform(-.12,.12),high*rnd.uniform(.8,1.1),0),(.3*np.sin(a),.8,.5),(t,t,t*.96),(u,u+.7))
    done(r)
reeds('reeds',7,2.0,1.6,2.5,3);reeds('reedwall',16,6.0,1.6,3.0,5);reeds('rushes',7,2.4,2.0,1.1,7)
