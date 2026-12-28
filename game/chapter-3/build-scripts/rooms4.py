"""python3 -I rooms4.py [names]: the places of chapter 3: the field, the House of the Cascade, the bridges, the camp, the hall, the harbour, and the small things"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
from PIL import Image,ImageDraw,ImageFilter
import random,json
pi=np.pi;rnd=random.Random(31);only=sys.argv[1:];want=lambda n:not only or n in only
AS=(1.02,.95,.82);G7='/home/user/meshy-work/g7/'
def column(r,x,z,h,R=.3,cap=False,y=0,tint=AS):
    r.lathe('limestone',[(R*1.35,y),(R*1.35,y+.16),(R*1.08,y+.28),(R,y+h*.5),(R*.88,y+h),(0,y+h+.01)],(x,0,z),20,tint=tint)
    if cap: r.lathe('limestone',[(R*.88,y+h),(R*1.35,y+h+.26),(R*1.5,y+h+.3),(R*1.5,y+h+.44),(0,y+h+.44)],(x,0,z),20,tint=tint)
    r.wall(x-R*1.1,x+R*1.1,y,y+max(h,1.2),z-R*1.1,z+R*1.1)
def blocks(r,x0,x1,z,hs,d=.5,tint=AS,solid=True):
    """a row of old stones of different heights along x"""
    x=x0;i=0
    while x<x1-.05: w=min(rnd.uniform(.7,1.3),x1-x);h=hs[i%len(hs)]*rnd.uniform(.85,1.1);r.box('limestone',x,x+w-.02,0,h,z-d/2,z+d/2,rough=.03,tint=tint,fine=.4);x+=w;i+=1
    if solid: r.wall(x0,x1,0,3,z-d/2,z+d/2)
if want('field'):
    r=Room('field')
    def land(u,v): x=-55+110*u;z=22-90*v;p=np.abs(x+.5*np.sin(z*.25));return [x,-.03+.05*np.sin(x*1.1)*np.sin(z*.8)*np.clip(p-1.6,0,1),z]
    r.surf('rock',land,96,80,to=(0,40,-20),uv=(26,21),rough=.02,tint=(.86,.7,.44))
    r.surf('rock',lambda u,v:[-1.25+2.5*u+.5*np.sin((14-52*v)*.25),.03+.025*np.sin(u*pi*2),14-52*v],6,60,to=(0,40,-20),uv=(1.2,24),rough=.02,tint=(1.15,1.0,.76));r.wall(-55,55,-.6,0,-70,22)
    # the gate, with the anchor that holds it
    for x in(-1.7,1.7): r.box('wood',x-.09,x+.09,0,1.55,-9.1,-8.92,fine=.6,tint=(.75,.62,.5))
    for i in range(14):
        for sd in(-1,1): x=sd*(3.4+i*1.9);r.box('wood',x-.05,x+.05,0,1.05,-9.05,-8.95,fine=1,tint=(.7,.6,.5))
    for sd in(-1,1):
        for h in(.45,.85): r.box('wood',min(sd*1.7,sd*29),max(sd*1.7,sd*29),h,h+.05,-9.02,-8.98,fine=3,tint=(.72,.62,.5))
        r.wall(min(sd*1.6,sd*40),max(sd*1.6,sd*40),0,2,-9.2,-8.8)
    # the trough and the shed of the farmer
    r.box('limestone',-6.2,-3.4,0,.5,-6.4,-5.6,tint=(1.1,1.06,1),solid=True);r.box('plaster',-12,-7.6,0,2.6,-9,-4.6,tint=(1.1,1.08,1.02),solid=True,sides='xXYzZ');r.box('wood',-7.62,-7.55,0,2,-7.4,-6.4,tint=(.3,.55,.85));r.box('limestone',-12.2,-7.4,2.6,2.75,-9.2,-4.4,tint=(1.05,.8,.62))
    # what is seen of the old house behind the trees
    for x0,x1,z in((-9,-2.2,-39),(2.2,9,-39)): blocks(r,x0,x1,z,[1.1,.7,1.5,.9])
    for x,h in((-2.4,2.9),(2.4,1.7),(-6,1.2),(6.5,2.4)): column(r,x,-39.2,h,.32)
    for x in(-26,26): r.wall(x-.5,x+.5,0,3,-45,12)
    r.write()
if want('wheat'):
    r=Room('wheat')
    for i in range(300):
        x,z=rnd.uniform(-1.3,1.3),rnd.uniform(-1.3,1.3);h=rnd.uniform(.62,.86);a=rnd.uniform(0,pi);c,s=np.cos(a),np.sin(a);l=rnd.uniform(-.07,.07);t=rnd.uniform(.8,1.1);w=.005;e=.011
        r.quad('plaster',(x-w*c,0,z-w*s),(x+w*c,0,z+w*s),(x+l+w*c,h,z+w*s),(x+l-w*c,h,z-w*s),to=(x,.4,z+9),fine=9,tint=(.86*t,.66*t,.28*t));r.quad('plaster',(x+l-e*c,h-.02,z-e*s),(x+l+e*c,h-.02,z+e*s),(x+l*1.5+e*c*.3,h+.15,z+e*s*.3),(x+l*1.5-e*c*.3,h+.15,z-e*s*.3),to=(x,.4,z+9),fine=9,tint=(1.0*t,.76*t,.32*t))
    r.write()
if want('anchor'):
    r=Room('anchor');r.box('metal',-.05,.05,.1,1.5,-.05,.05,fine=.5,tint=(.75,.42,.28));r.box('wood',-.5,.5,1.3,1.42,-.06,.06,fine=.5,tint=(.6,.5,.42))
    for sd in(-1,1): r.surf('metal',lambda u,v,sd=sd:[sd*(.62*np.sin(u*1.35)),.08+.55*(1-np.cos(u*1.35)),(-.06+.12*v)*(1-.4*u)],10,1,to=(0,2,0),tint=(.75,.42,.28));r.surf('metal',lambda u,v,sd=sd:[sd*(.62*np.sin(u*1.35)),.0+.55*(1-np.cos(u*1.35)),(-.06+.12*v)*(1-.4*u)],10,1,to=(0,-3,0),tint=(.6,.34,.24))
    r.write()
if want('mosaic'):
    # a floor of small stones: waves, a border and fish. 128 stones a side
    n=128;im=Image.new('RGB',(n*4,n*4),(196,206,196));d=ImageDraw.Draw(im);S=n*4
    for y in range(24,S-24,30):
        for x in range(24,S-24,46): o=(y//30%2)*23;d.arc((x+o,y,x+o+44,y+18),190,350,fill=(120,158,170),width=4)
    def fish(x,y,l,a,c,b):
        q=Image.new('RGBA',(S,S),(0,0,0,0));e=ImageDraw.Draw(q);h=l*.36
        e.polygon([(x-l*.35,y),(x-l*.62,y-h*.75),(x-l*.54,y),(x-l*.62,y+h*.75)],fill=c);e.ellipse((x-l*.45,y-h/2,x+l*.5,y+h/2),fill=c);e.chord((x-l*.42,y-h*.42,x+l*.46,y+h*.46),10,170,fill=b);e.polygon([(x-l*.1,y-h*.45),(x+l*.12,y-h*.9),(x+l*.2,y-h*.4)],fill=c)
        for k in range(4): e.arc((x-l*.3+k*l*.12,y-h*.4,x-l*.12+k*l*.12,y+h*.4),-70,70,fill=(60,60,70,255),width=4)
        e.ellipse((x+l*.27,y-h*.24,x+l*.38,y-h*.02),fill=(245,240,225));e.ellipse((x+l*.31,y-h*.19,x+l*.36,y-h*.06),fill=(20,20,24));e.arc((x+l*.24,y-h*.4,x+l*.42,y-h*.02),200,320,fill=(30,30,36),width=5)
        q=q.rotate(a,center=(x,y));im.paste(q,(0,0),q)
    fish(150,170,170,12,(196,92,54,255),(236,190,140,255));fish(362,240,180,-160,(66,106,150,255),(190,206,214,255));fish(196,376,176,-14,(150,120,56,255),(230,214,160,255));fish(392,412,96,40,(90,110,120,255),(200,206,206,255));fish(396,96,90,-30,(170,84,70,255),(230,200,170,255))
    for w,c in((22,(150,72,52)),(15,(228,222,204)),(8,(48,60,76))): d.rectangle((0,0,S-1,w),fill=c);d.rectangle((0,S-w,S-1,S-1),fill=c);d.rectangle((0,0,w,S-1),fill=c);d.rectangle((S-w,0,S-1,S-1),fill=c)
    a=np.array(im.resize((n,n),Image.BOX),float);g=np.random.default_rng(5);a=np.clip(a*(1+g.normal(0,.07,(n,n,1)))+g.normal(0,4,(n,n,3)),0,255);b=a.repeat(8,0).repeat(8,1);yy,xx=np.mgrid[0:n*8,0:n*8];ed=np.minimum(np.minimum(xx%8,7-xx%8),np.minimum(yy%8,7-yy%8));b*=np.where(ed==0,.62,np.where(ed==1,.95,1.03))[...,None]
    Image.fromarray(np.clip(b,0,255).astype('u1')).save(G7+'p-mosaic.png')
if want('house'):
    r=Room('house');M=(1.06,.98,.84)
    # the court around the pool; the pool is .4 deep
    for a,b,c,e in((-8,-3,8,-20),(3,8,8,-20),(-3,3,8,-4.2),(-3,3,-9.8,-20)): r.quad('slabs',(a,0,c),(b,0,c),(b,0,e),(a,0,e),to=(0,5,-8),fine=.9,tint=(1.02,.93,.8))
    for a,b,c,e,to in((-3,-3,-4.2,-9.8,(9,0,-7)),(3,3,-4.2,-9.8,(-9,0,-7)),(-3,3,-4.2,-4.2,(0,0,-30)),(-3,3,-9.8,-9.8,(0,0,9))): r.quad('limestone',(a,-.4,c),(b,-.4,e),(b,.02,e),(a,.02,c),to=to,tint=M)
    r.wall(-8.5,8.5,-1,0,-4.2,9);r.wall(-8.5,-3,-1,0,-21,-4);r.wall(3,8.5,-1,0,-21,-4);r.wall(-8.5,8.5,-1,0,-21,-9.8);r.wall(-3,3,-1,-.4,-9.8,-4.2)
    # a rim that one steps over at the front and that holds elsewhere
    for a,b,c,e in((-3.3,-3,-10.1,-3.9),(3,3.3,-10.1,-3.9),(-3.3,3.3,-10.1,-9.8),(-3.3,3.3,-4.2,-3.9)): r.box('limestone',a,b,0,.14,c,e,tint=M,sides='xXYzZ',fine=.5)
    r.wall(-3.05,3.05,0,1.4,-9.85,-4.15)
    # the cascade: seven steps with a groove, from a niche in the back wall
    for i in range(7): z=-13.6-i*.42;r.box('limestone',-1.7,1.7,0,.2*(i+1),z-.42,z,sides='xXYZ',tint=(.98,.95,.88),fine=.4,rough=.015)
    for i in range(7): r.box('plaster',-.34,.34,.2*(i+1),.2*(i+1)+.012,-13.6-i*.42-.42,-13.6-i*.42,sides='YZ',tint=(.5,.62,.68),fine=.4)
    r.wall(-1.8,1.8,0,2.2,-17,-13.5);blocks(r,-8,-1.9,-17,[2.6,2.1,3.0,2.4],.6,M);blocks(r,1.9,8,-17,[2.9,2.2,1.7,1.4],.6,M);r.box('limestone',-2,2,0,2.9,-17.4,-16.55,tint=M,sides='xXYZ',rough=.02);r.surf('dark',lambda u,v:[-.7+1.4*u,1.4+1.1*v*np.sin(pi*np.clip(u,.02,.98))**.4,-16.53+0*u],8,4,to=(0,2,9),tint=(.25,.22,.2))
    for sd in(-1,1):
        for i,z in enumerate((5,1.4,-2.4,-6.8,-11.2)): column(r,sd*5.1,z,[3.1,1.2,2.6,3.1,.9][(i+(sd>0)*2)%5],.27,[1,0,0,1,0][(i+(sd>0)*2)%5]==1,tint=M)
        x=sd*7.8;z=7.
        while z>-17: w=rnd.uniform(.9,1.6);h=rnd.uniform(.7,2.3);r.box('limestone',x-.3,x+.3,0,h,z-w,z-.02,rough=.03,tint=M,fine=.45);z-=w
        r.wall(x-.35,x+.35,0,3,-18,8)
    blocks(r,-8,-1.3,7.6,[1.1,.8,1.6],.5,M);blocks(r,1.3,8,7.6,[.9,1.7,1.2],.5,M);r.wall(-1.4,1.4,0,3,8,8.4)
    r.surf('rock',lambda u,v:[-50+100*u,-.08-.6*((np.abs(-50+100*u)<7.5)&(np.abs(26-90*v+6)<13)),26-90*v],60,60,to=(0,40,0),uv=(24,22),tint=(.86,.7,.44));r.write()
if want('fish'):
    r=Room('fish')
    for sd in(1,-1): r.surf('plaster',lambda u,v,sd=sd:[sd*.035*np.sin(pi*u)*np.sin(pi*v),(.085*np.sin(pi*np.clip(u,0,1))**.75)*(2*v-1),.2-.36*u],12,6,to=(sd*9,0,0),tint=(1,.98,.95))
    for sd in(1,-1): r.quad('plaster',(0,-.012,-.15),(0,.012,-.15),(0,.085,-.27),(0,-.085,-.27),to=(sd*9,0,-.2),fine=1,tint=(.95,.85,.75));r.quad('plaster',(0,.07,.05),(0,.075,-.05),(0,.12,-.09),(0,.115,-.02),to=(sd*9,0,0),fine=1,tint=(.95,.85,.75));r.box('dark',sd*.026-.004,sd*.026+.004,.01,.026,.125,.142,fine=1,tint=(.05,.05,.06))
    r.write()
if want('ways'):
    r=Room('ways');T=(.72,.7,.82)
    def quay(z0,z1,w=2.1,x=0):
        r.quad('slabs',(x-w,0,z0),(x+w,0,z0),(x+w,0,z1),(x-w,0,z1),to=(0,9,z1),tint=T,fine=.8);r.wall(x-w,x+w,-1,0,z1,z0)
        for a,b,c,e,to in((x-w,x-w,z0,z1,(-99,0,z0)),(x+w,x+w,z0,z1,(99,0,z0)),(x-w,x+w,z0,z0,(0,0,99)),(x-w,x+w,z1,z1,(0,0,-99))): r.quad('limestone',(a,-1.6,c),(b,-1.6,e),(b,0,e),(a,0,c),to=to,tint=T)
        for sd in(-1,1): r.wall(x+sd*(w+.12)-.12,x+sd*(w+.12)+.12,0,2,z1,z0)
    quay(8,-6);quay(-11.4,-21);quay(-29,-34.4,1.8);quay(-42.4,-62,7)
    for sd in(-1,1): r.wall(sd*1.5-.1+sd*.2,sd*1.5+.1+sd*.2,0,2,-42.4,-6)
    r.wall(-3,3,0,3,7.6,8.4)
    # the stumps of the bridges on both sides
    for a,b in((-6,-1),(-11.4,1),(-21,-1),(-29,1),(-34.4,-1),(-42.4,1)):
        for k in range(3): x=-1.1+k*.75;l=rnd.uniform(.35,.95);r.box('limestone',x,x+.7,-.4,-.01,min(a,a+b*l),max(a,a+b*l),tint=T,rough=.03,fine=.35)
    for x,z,h,c in((-1.6,3,3.4,1),(1.6,3,3.4,1),(-1.6,-2.5,1.4,0),(-1.6,-13,2.4,0),(1.6,-16.5,3.3,1),(-1.3,-33.2,1.1,0),(-5,-45,3.6,1),(5,-45,3.6,1),(-5,-51,2.1,0),(5,-51,3.6,1)): column(r,x,z,h,.24,c==1,tint=T)
    for x,z in((1.35,-4.7),(1.35,-19.4),(1.1,-31.4)): r.lathe('limestone',[(.3,0),(.3,.1),(.18,.2),(.18,.55),(.5,.78),(.58,.84),(.5,.84),(.25,.68),(0,.66)],(x,0,z),22,tint=(.95,.95,1.1));r.wall(x-.4,x+.4,0,1.3,z-.4,z+.4)
    for i in range(16): x=rnd.choice((-1,1))*rnd.uniform(5,16);z=rnd.uniform(-44,2);r.box('limestone',x-.8,x+.8,-1.4,rnd.uniform(-.3,1.8),z-.7,z+.7,tint=T,rough=.05,fine=.6)
    r.write()
if want('span'):
    # one bridge of a length of 1; it is drawn out to the length of its gap
    r=Room('span');T=(.95,.98,1.15)
    r.surf('slabs',lambda u,v:[-1.25+2.5*u,.0*u,-1*v],4,10,to=(0,9,0),uv=(2.5,5),tint=T);r.surf('limestone',lambda u,v:[-1.25+2.5*u,-.25-.9*(2*v-1)**2,-1*v],4,12,to=(0,-9,-.5),uv=(2.5,5),tint=T)
    for sd in(-1,1): r.surf('limestone',lambda u,v,sd=sd:[sd*1.25+0*u,(-.25-.9*(2*v-1)**2)*(1-u)+.0*u,-1*v],3,12,to=(sd*99,0,0),uv=(1,5),tint=T);r.box('limestone',sd*1.25-.1,sd*1.25+.1,0,.5,-1,0,tint=T,fine=.1,sides='xXY')
    r.write()
HUTS=[(-8,-4),(9,-6),(-20,-4),(20,-5),(-7,-18),(8,-19),(-22,-17),(23,-18),(-10,-34),(12,-36),(-24,-36),(25,-40),(-3,-37),(-14,-48),(13,-50),(-25,-52),(24,-54)]
if want('camp'):
    json.dump(HUTS,open(G7+'huts.json','w'));r=Room('camp')
    r.surf('rock',lambda u,v:[-60+120*u,-.03+.06*np.sin(u*41)*np.sin(v*37)+np.maximum(0,np.abs(-60+120*u)-31)**1.2*.07,14-74*v],80,60,to=(0,60,0),uv=(30,19),rough=.02,tint=(.92,.78,.56));r.wall(-60,60,-.6,0,-90,16)
    r.surf('rock',lambda u,v:[-60+120*u,-.03-2.4*np.sin(pi*v)**.7,-60-12*v],50,10,to=(0,60,-60),uv=(30,3),tint=(.8,.7,.55));r.surf('rock',lambda u,v:[-60+120*u,-.03+2.2*v**2+.4*np.sin(u*30)*v,-72-40*v],50,14,to=(0,60,-60),uv=(30,10),tint=(.8,.72,.5))
    for x,z in((-14,-13),(1,-28),(15,-13),(3.8,3)):
        for k in range(9): a=k*2*pi/9;r.lathe('rock',[(.2,-.05),(.17,.12),(0,.2)],(x+.75*np.cos(a),0,z+.75*np.sin(a)),7,tint=(.6,.56,.52))
        for k in range(4): a=k*.8;c,s=np.cos(a),np.sin(a);r.quad('wood',(x-.5*c-.05*s,.06+.06*k,z-.5*s+.05*c),(x+.5*c-.05*s,.06+.06*k,z+.5*s+.05*c),(x+.5*c+.05*s,.14+.06*k,z+.5*s-.05*c),(x-.5*c+.05*s,.14+.06*k,z-.5*s-.05*c),to=(x,9,z),fine=1,tint=(.3,.22,.18))
    # the three pens
    for x,z in((-17,-27),(3,-46),(18,-29)):
        for k in range(11): a=pi/2+.35+k*(2*pi-.7)/10;b=pi/2+.35+(k+1)*(2*pi-.7)/10;R=3.1;p=(x+R*np.cos(a),z+R*np.sin(a));r.lathe('wood',[(.06,0),(.05,1.25),(0,1.3)],(p[0],0,p[1]),7,tint=(.6,.5,.4)); \
            [r.quad('wood',(p[0],h,p[1]),(x+R*np.cos(b),h,z+R*np.sin(b)),(x+R*np.cos(b),h+.07,z+R*np.sin(b)),(p[0],h+.07,p[1]),to=(x+s*99*np.cos(a),h,z+s*99*np.sin(a)),fine=1,tint=(.6,.5,.4)) for h in(.5,1.0) for s in(1,-1) if k<10]
    for i in range(70): x,z=rnd.uniform(-29,29),rnd.uniform(-58,8);r.lathe('rock',[(rnd.uniform(.06,.2),-.03),(.07,rnd.uniform(.05,.14)),(0,.15)],(x,0,z),6,tint=(.75,.66,.55))
    r.write()
if want('hall'):
    r=Room('hall');W=4.2;Z=-16.2;P=(1.05,.9,.72);RED=(.62,.2,.15)
    r.quad('slabs',(-W,0,5),(W,0,5),(W,0,Z-3),(-W,0,Z-3),to=(0,3,-8),fine=.8,tint=(.98,.86,.72));r.wall(-6,6,-.6,0,Z-4,6)
    for sd in(-1,1):
        r.quad('plaster',(sd*W,1.15,5),(sd*W,1.15,Z-3),(sd*W,4.6,Z-3),(sd*W,4.6,5),to=(0,2,-8),fine=.7,tint=P);r.quad('plaster',(sd*W,0,5),(sd*W,0,Z-3),(sd*W,1.15,Z-3),(sd*W,1.15,5),to=(0,1,-8),fine=.7,tint=RED);r.box('plaster',sd*W-.02,sd*W+.02,1.13,1.2,Z-3,5,tint=(.1,.12,.2),sides='xX',fine=2);r.wall(sd*W-.1,sd*W+.4,0,4,Z-3,5) if sd>0 else r.wall(-W-.4,-W+.1,0,4,Z-3,5)
        for z in(2.4,-1.2,-4.8,-8.4,-12): column(r,sd*2.75,z,3.7,.2,True,tint=(.95,.45,.3))
        r.box('wood',sd*2.75-.16,sd*2.75+.16,4.14,4.42,Z,5,tint=(.55,.36,.26),fine=1.5)
    for i in range(17): z=4.6-i*1.25;r.box('wood',-W,W,4.42,4.6,z-.1,z+.1,tint=(.5,.34,.25),sides='yzZ',fine=1.5)
    r.quad('plaster',(-W,4.6,5),(W,4.6,5),(W,4.6,Z-3),(-W,4.6,Z-3),to=(0,0,-8),tint=(.75,.6,.46));r.quad('plaster',(-W,0,5),(W,0,5),(W,4.6,5),(-W,4.6,5),to=(0,2,-8),tint=P);r.wall(-5,5,0,4,4.7,5.2)
    # the wall with the curtain, and the small room behind it
    for a,b in((-W,-1.25),(1.25,W)): r.box('plaster',a,b,0,4.6,Z-.25,Z,tint=P,sides='xXzZ');r.wall(a,b,0,4,Z-.3,Z)
    r.box('plaster',-1.25,1.25,2.75,4.6,Z-.25,Z,tint=P,sides='yzZ')
    for sd in(-1,1): r.box('limestone',sd*1.33-.1,sd*1.33+.1,0,2.85,Z-.3,Z+.08,tint=(1.05,.98,.86),fine=.4)
    r.box('limestone',-1.55,1.55,2.75,2.98,Z-.3,Z+.1,tint=(1.05,.98,.86),fine=.4);r.wall(-1.3,1.3,0,3,Z-.3,Z+.1);r.quad('plaster',(-W,0,Z-3),(W,0,Z-3),(W,4.6,Z-3),(-W,4.6,Z-3),to=(0,2,0),tint=(.7,.45,.32))
    # the basin at the side, the table of the king, a step before the curtain
    r.lathe('limestone',[(.34,0),(.34,.1),(.2,.2),(.2,.55),(.58,.8),(.66,.86),(.58,.86),(.3,.68),(0,.66)],(3.35,0,-6.6),24,tint=(1.05,.98,.88));r.wall(2.9,3.8,0,1.3,-7.05,-6.15)
    r.box('limestone',-1.6,1.6,0,.14,Z+.1,Z+.9,tint=(1.05,.98,.86),fine=.5);r.box('wood',-3.7,-2.6,.66,.74,-4.4,-2.2,tint=(.7,.46,.34));[r.box('wood',x-.04,x+.04,0,.66,z-.04,z+.04,fine=1,tint=(.6,.4,.3)) for x in(-3.6,-2.7) for z in(-4.3,-2.3)];r.wall(-3.8,-2.55,0,1.2,-4.5,-2.1)
    r.write()
if want('curtain'):
    r=Room('curtain')
    for s in(1,-1): r.surf('plaster',lambda u,v:[1.3*u,2.75*(1-v),.055*np.sin(u*38+.8*np.sin(v*3))*(1-.35*v)],44,10,to=(.6,1,99*s),uv=(1.3,2.7),tint=(.22,.2,.46))
    r.write()
if want('harbour'):
    r=Room('harbour');T=(.78,.74,.8)
    r.quad('slabs',(-13,0,9),(13,0,9),(13,0,-22),(-13,0,-22),to=(0,9,0),fine=.95,tint=T);r.wall(-13,13,-1,0,-22,9)
    for a,b,c,e,to in((-13,-13,9,-22,(-99,0,0)),(13,13,9,-22,(99,0,0)),(-13,13,9,9,(0,0,99)),(-13,13,-22,-22,(0,0,-99))): r.quad('limestone',(a,-1.8,c),(b,-1.8,e),(b,0,e),(a,0,c),to=to,tint=T)
    for a,b,c,e in((-13.4,-12.6,-22,9),(12.6,13.4,-22,9),(-13,13,-22.4,-21.6),(-13,13,8.6,9.4)): r.wall(a,b,0,3,c,e)
    for sd in(-1,1):
        for z in(6,0,-6,-12,-18): r.lathe('limestone',[(.24,0),(.2,.5),(.3,.62),(.3,.74),(0,.78)],(sd*12.1,0,z),14,tint=T);r.wall(sd*12.1-.3,sd*12.1+.3,0,1.2,z-.3,z+.3)
        for i,z in enumerate((7.5,3)): column(r,sd*8,z,[4.2,2.4][(i+(sd>0))%2],.38,(i+(sd>0))%2==0,tint=T)
    for x,z in((-8.2,-6.5),(8.2,-6.5),(0,-19.2)): r.lathe('limestone',[(.4,0),(.4,.1),(.24,.2),(.24,.5),(.7,.74),(.8,.8),(.7,.8),(.36,.62),(0,.6)],(x,0,z),24,tint=(.95,.95,1.08));r.wall(x-.6,x+.6,0,1.3,z-.6,z+.6)
    # the Measure: a table with three hollows; on its front the signs of a jar, a wave and an ear of wheat
    r.box('limestone',-1.55,1.55,.72,.94,.55,1.45,tint=(1.0,.97,.92),fine=.35,rough=.008,sides='xXyzZY')
    for sd in(-1,1): r.box('limestone',sd*1.2-.16,sd*1.2+.16,0,.72,.7,1.3,tint=(.95,.92,.88),fine=.4)
    r.wall(-1.6,1.6,0,1.3,.5,1.5)
    for x in(-1,0,1): r.lathe('limestone',[(.36,.94),(.4,.965),(.34,.97),(.31,.945),(.3,.943),(0,.942)],(x,0,1.0),26,tint=(.55,.52,.5))
    D=(.16,.13,.12);f=1.455;q=lambda x0,x1,y0,y1:r.box('dark',x0,x1,y0,y1,f-.01,f+.008,fine=1,tint=D)
    q(-1.05,-.95,.76,.86);q(-1.08,-.92,.78,.83);q(-1.02,-.98,.86,.9)
    for k in range(3): q(-.13+.09*k,-.09+.09*k,.8,.83);q(-.09+.09*k,-.05+.09*k,.83,.86)
    q(.99,1.01,.75,.9)
    for k in range(3): q(.95,.985,.79+.035*k,.81+.035*k);q(1.015,1.05,.79+.035*k,.81+.035*k)
    r.write()
if want('tongue'):
    r=Room('tongue');r.box('limestone',-.05,.05,0,.85,-.05,.05,tint=(.95,.92,.88),fine=.3);r.box('metal',-.5,.5,.85,.9,-.03,.03,tint=(.9,.7,.4),fine=.3)
    r.write();r=Room('pan');r.lathe('metal',[(.02,-.24),(.14,-.2),(.13,-.18),(0,-.21)],(0,0,0),14,tint=(.9,.7,.4));r.box('metal',-.006,.006,-.2,0,-.006,.006,fine=1)
    r.write()
if want('claycup'):
    r=Room('claycup');r.lathe('limestone',[(.03,0),(.035,.008),(.022,.02),(.05,.045),(.062,.09),(.058,.09),(.044,.05),(0,.035)],(0,0,0),20,tint=(1.0,.5,.3));r.write()
if want('chair'):
    r=Room('chair');c=(.75,.5,.36)
    r.box('wood',-.18,.18,.3,.34,-.17,.17,tint=c,fine=1)
    for x in(-.15,.15):
        for z in(-.14,.14): r.box('wood',x-.02,x+.02,0,.3 if z>0 else .78,z-.02,z+.02,tint=c,fine=1)
    for h in(.5,.68): r.box('wood',-.16,.16,h,h+.06,-.15,-.13,tint=c,fine=1)
    r.write()
if want('staff'):
    r=Room('staff');r.lathe('wood',[(.0,0),(.018,.01),(.018,1.6),(0,1.62)],(0,0,0),9,tint=(.8,.55,.38));[r.lathe('metal',[(.022,.1+k*.14),(.022,.115+k*.14)],(0,0,0),9,tint=(1,.75,.4)) for k in range(11)];r.write()
if want('bucket'):
    r=Room('bucket');r.lathe('metal',[(0,.0),(.1,.0),(.135,.26),(.14,.26),(.13,.255),(.1,.03),(0,.03)],(0,0,0),18,tint=(.85,.88,.95));r.surf('metal',lambda u,v:[.135*np.cos(pi*u),.26+.14*np.sin(pi*u),-.004+.008*v],12,1,to=(0,9,0),tint=(.6,.6,.65));r.write()
