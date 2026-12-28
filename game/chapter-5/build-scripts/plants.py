"""python3 -I plants.py: wheat, olive trees, cypresses, dry grass: pictures with holes on crossed cards"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
import shape;shape.METRES.update(ear=1,twig=1,straw=1);from shape import *
from PIL import Image,ImageDraw,ImageFilter
import random
O='/home/user/meshy-work/g7/';pi=np.pi;rnd=random.Random(5)
def save(I,n,size,under):
    """the colour goes on below the holes, so that no dark edge is seen"""
    I=I.resize(size,Image.LANCZOS);a=np.asarray(I).copy();al=a[...,3];b=np.zeros_like(a);b[...,:3]=under;b[...,3]=255;c=np.asarray(Image.alpha_composite(Image.fromarray(b),I)).copy();c[...,3]=np.where(al>105,255,0);Image.fromarray(c).save(O+n+'.png');print(n,size,round((al>105).mean(),2))
# wheat, 2 m by 1 m
W,H=2048,1024;I=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(I)
for i in range(230):
    k=i/230;x=rnd.uniform(-10,W+10);h=H*rnd.uniform(.62,.93);l=rnd.uniform(-55,55);t=.52+.5*k*rnd.uniform(.85,1.1);C=lambda r,g,b:(min(255,int(r*t)),min(255,int(g*t)),min(255,int(b*t)),255)
    P=[(x+l*(v**2),H-h*v) for v in np.linspace(0,1,9)];d.line(P,fill=C(196,158,78),width=7)
    if rnd.random()<.75:
        v=rnd.uniform(.25,.6);px,py=x+l*v*v,H-h*v;s=rnd.choice((-1,1));L=rnd.uniform(60,130);d.polygon([(px,py),(px+s*L*.5,py-L*.55),(px+s*L,py-L*.2),(px+s*L*.45,py-L*.42)],fill=C(184,152,74))
    ex,ey=P[-1];a=np.arctan2(P[-1][0]-P[-2][0],P[-2][1]-P[-1][1])*1.5;dx,dy=np.sin(a),-np.cos(a)
    for q in range(9):
        cx,cy=ex+dx*(q*9-10),ey+dy*(q*9-10)
        for s in(-1,1): d.ellipse((cx-dy*s*7-8,cy+dx*s*7-10,cx-dy*s*7+8,cy+dx*s*7+10),fill=C(226,180,92) if (q+s)%2 else C(204,156,72))
    for q in range(8): s=(q-3.5)/3.5;d.line((ex+dx*55,ey+dy*55,ex+dx*150+s*44*-dy,ey+dy*150+s*44*dx),fill=C(232,196,116),width=3)
save(I,'p-ear',(1024,512),(188,146,68))
# a branch of olive, 1 m: narrow leaves, silver below
W=H=1024;I=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(I)
for b in range(46):
    x,y=W/2+rnd.gauss(0,150),H/2+rnd.gauss(0,150);a=rnd.uniform(0,2*pi);n=13;t=.45+.62*b/46
    for q in range(n):
        x+=26*np.cos(a);y+=26*np.sin(a);a+=rnd.uniform(-.14,.14)
        for s in(-1,1):
            g=a+s*rnd.uniform(.5,.95);L=rnd.uniform(58,92);w=9;C=rnd.choice([(112,126,82),(128,140,98),(150,158,124),(92,108,66),(172,178,150)]);C=tuple(int(min(255,c*t)) for c in C)+(255,);ux,uy=np.cos(g),np.sin(g);d.polygon([(x,y),(x+ux*L*.45-uy*w,y+uy*L*.45+ux*w),(x+ux*L,y+uy*L),(x+ux*L*.45+uy*w,y+uy*L*.45-ux*w)],fill=C)
        d.line((x-26*np.cos(a),y-26*np.sin(a),x,y),fill=(92,80,58,255),width=5)
save(I,'p-twig',(512,512),(104,116,76))
# dry grass, 1 m by .5 m
W,H=1024,512;I=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(I)
for i in range(330):
    x=W/2+rnd.gauss(0,170);h=H*rnd.uniform(.3,.95)*max(.25,1-abs(x-W/2)/620);l=(x-W/2)*.35+rnd.uniform(-70,70);t=.55+.5*i/330;C=rnd.choice([(196,170,104),(170,152,90),(148,146,82),(210,186,124)]);C=tuple(int(min(255,c*t)) for c in C)+(255,);P=[(x+l*v**2,H-h*v) for v in np.linspace(0,1,7)]
    for j,(p,q) in enumerate(zip(P,P[1:])): d.line((*p,*q),fill=C,width=max(2,6-j))
save(I,'p-straw',(512,256),(168,146,88))
def card(r,mat,p,right,up,n,tint,uv=(0,1),bend=0):
    """one card with its middle foot at p; n is the light it takes"""
    p,right,up=(np.array(q,float) for q in(p,right,up));r.surf(mat,lambda u,v:[p[i]+right[i]*(u-.5)+up[i]*v for i in range(3)],1,1,to=p+np.cross(right,up)*9,uv=(1,1),tint=tint);m,P,N,T,C,I_,own=r.parts[-1];T=T.copy();T[:,0]=uv[0]+(uv[1]-uv[0])*T[:,0]
    n=np.array(n,float);N=np.tile(n/np.linalg.norm(n),(len(P),1));sh=np.clip(.62+.5*(T[:,1]<.5),0,1)[:,None];C=C*(sh if mat!='twig' else 1);r.parts[-1]=(m,P,N,T,C,np.concatenate([I_,I_[:,::-1]]),own)
def done(r): r.shade=lambda *a,**k:None;r.write()
r=Room('wheat')
for i in range(17):
    x,z=rnd.uniform(-1.05,1.05),(i-8)*.16+rnd.uniform(-.05,.05);a=rnd.gauss(0,.35)+(pi/2 if i%4==0 else 0);u=rnd.uniform(0,.5);w=1.35;card(r,'ear',(x if i%4 else 0,0,z if i%4 else rnd.uniform(-.3,.3)),(w*np.cos(a),0,w*np.sin(a)),(0,rnd.uniform(.86,1.02),0),(.25*np.sin(a),1,.35),(1,1,1),(u,u+.62) if u<.38 else (u-.3,u+.32))
done(r)
for name,seed in(('olive',3),('olive2',8)):
    rnd=random.Random(seed);r=Room(name)
    # an old trunk, twisted and split, and boughs
    for e in(-1,1):
        L=rnd.uniform(.5,.8)*e;r.surf('wood',lambda u,v:[(.27*(1-.6*v)+.05*np.sin(3*u*2*pi+v*5+e))*np.cos(2*pi*u)+e*.12+L*v**1.6,-.15+1.95*v,(.25*(1-.6*v)+.05*np.sin(4*u*2*pi+v*6))*np.sin(2*pi*u)+.25*np.sin(v*3+e)],14,10,away=(e*.3,1,0),tint=(.86,.86,.84),uv=(1.5,2))
    for b in range(7): a=b*.9+rnd.uniform(-.2,.2);q=(1.0+rnd.uniform(0,.4));r.surf('wood',lambda u,v:[.45*np.cos(a)*(1-v)+q*np.cos(a)*v+.05*(1-.7*v)*np.cos(2*pi*u),1.45+1.25*v**.8,.4*np.sin(a)*(1-v)+q*np.sin(a)*v+.05*(1-.7*v)*np.sin(2*pi*u)],6,3,away=(np.cos(a),2,np.sin(a)),tint=(.8,.8,.78),uv=(1,1))
    for i in range(150):
        q=(i+.5)/150;y=1-1.55*q;g=i*2.399963;s=np.sqrt(max(0,1-y*y));D=np.array([s*np.cos(g),y,s*np.sin(g)]);lump=.8+.2*np.sin(3*g+seed)*np.cos(4*y);p=np.array([0,2.55,0])+D*np.array([1.75,1.15,1.65])*lump*rnd.uniform(.72,1.0);t=rnd.uniform(.78,1.0)*(.62+.38*(y+.6)/1.6)
        a=rnd.uniform(0,2*pi);R=np.array([np.cos(a),rnd.uniform(-.5,.5),np.sin(a)]);U=np.cross(R,D+np.array([.01,.3,.02]));U/=np.linalg.norm(U)+1e-6;z=rnd.uniform(.95,1.25);card(r,'twig',p-U*z/2,R*z,U*z,D+np.array([0,.45,0]),(t,t,t))
    done(r)
r=Room('cypress');rnd=random.Random(2)
r.lathe('wood',[(.13,-.1),(.1,.9)],(0,0,0),8,tint=(.7,.65,.6))
for i in range(230):
    v=(i+.5)/230;g=i*2.399963;w=.62*np.sin(pi*min(1,v*.97+.07)**.72)*rnd.uniform(.7,1.05);D=np.array([np.cos(g),.35,np.sin(g)]);p=np.array([w*np.cos(g),.45+6.6*v,w*np.sin(g)]);z=.75*(1-.45*v);T_=np.array([-np.sin(g),0,np.cos(g)]);U=np.array([-.22*np.cos(g),1,-.22*np.sin(g)]);t=rnd.uniform(.42,.66);card(r,'twig',p-U*z*.5,T_*z,U*z*1.25,D,(t*.72,t*1.0,t*.72))
done(r)
r=Room('tuft')
for i in range(4): a=i*pi/4+.2;card(r,'straw',(.05*np.cos(a*3),-.02,.05*np.sin(a*3)),(.9*np.cos(a),0,.9*np.sin(a)),(0,.42,0),(.2*np.sin(a),1,.2),(1,1,1))
done(r)
