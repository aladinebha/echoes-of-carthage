"""The houses of the first row: French houses of 1900, houses of the thirties, a round corner house, and the two high hotels."""
import math,sys
import numpy as np
sys.path.insert(0,'/root/r32scripts/echo3')
from kit import M,mul,WHITE
CREAM=(1,.97,.91);SHOPS=['cafe','book','sweets','pharm','roller']
def reveal(m,x0,x1,y0,y1,z,deep,c,win,shade=(1,1,.85,.85)):
    b=z-deep
    m.quad([(x0,y0,z),(x0,y0,b),(x0,y1,b),(x0,y1,z)],'plaster',(0,.1,.07,.6),c);m.quad([(x1,y0,b),(x1,y0,z),(x1,y1,z),(x1,y1,b)],'plaster',(0,.1,.07,.6),c)
    m.quad([(x0,y1,b),(x1,y1,b),(x1,y1,z),(x0,y1,z)],'plaster',(0,0,.3,.07),c);m.quad([(x0,y0,z),(x1,y0,z),(x1,y0,b),(x0,y0,b)],'plaster',(0,0,.3,.07),c)
    m.quad([(x0,y0,b),(x1,y0,b),(x1,y1,b),(x0,y1,b)],win,shade=shade)
def hole(m,x0,x1,y0,y1,a0,a1,b0,b1,z,c):
    m.wall(x0,a0,y0,y1,z,c);m.wall(a1,x1,y0,y1,z,c);m.wall(a0,a1,y0,b0,z,c);m.wall(a0,a1,b1,y1,z,c)
def rail(m,x0,x1,y,z,out,high=1.0,per=1.9,tile='rail'):
    n=max(1,round((x1-x0)/per))
    for i in range(n): a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;m.quad([(a,y,z+out),(b,y,z+out),(b,y+high,z+out),(a,y+high,z+out)],tile)
    k=min(1,out/per)
    m.quad([(x0,y,z),(x0,y,z+out),(x0,y+high,z+out),(x0,y+high,z)],tile,(0,0,k,1));m.quad([(x1,y,z+out),(x1,y,z),(x1,y+high,z),(x1,y+high,z+out)],tile,(0,0,k,1))
    m.box(x0-.02,x1+.02,y+high-.03,y+high+.03,z+out-.03,z+out+.03,WHITE,'iron','ftb')
def console(m,x,y,z,out,c=WHITE):
    for w,d,h0,h1 in((.13,out*.86,.26,.02),(.12,out*.55,.52,.26),(.1,out*.3,.8,.52)): m.box(x-w,x+w,y-h0,y-h1,z,z+d,c,'sill','flru',per=4)
def balcony(m,x0,x1,y,z,out,c=WHITE,consoles=2):
    m.box(x0,x1,y-.2,y,z,z+out,c,'mould','flrtu',per=9);m.box(x0+.06,x1-.06,y-.3,y-.2,z,z+out-.1,c,'plaster','flru');rail(m,x0+.04,x1-.04,y,z,out-.05)
    for i in range(consoles): console(m,x0+.3+(x1-x0-.6)*(i/(consoles-1) if consoles>1 else .5),y-.28,z,out-.12,c)
def cornice(m,x0,x1,h,z=0,c=WHITE,scale=1.):
    s=scale;m.band(x0,x1,[(h-.75*s,z+.06,1),(h-.32*s,z+.14*s,.6),(h-.3*s,z+.2*s,.6),(h+.05*s,z+.62*s,.313),(h+.1*s,z+.66*s,.3),(h+.42*s,z+.86*s,.02)],'cornice',c,5.3*s)
    m.quad([(x0,h+.42*s,z+.86*s),(x1,h+.42*s,z+.86*s),(x1,h+.42*s,z-.3),(x0,h+.42*s,z-.3)],'plaster',(0,0,1,.2),c)
def parapet(m,x0,x1,y,z=.25,posts=4.,c=WHITE,urns=True):
    n=max(1,round((x1-x0)/3.3))
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;m.quad([(a,y,z),(b,y,z),(b,y+1.02,z),(a,y+1.02,z)],'balus',c=c);m.quad([(b,y,z-.22),(a,y,z-.22),(a,y+1.02,z-.22),(b,y+1.02,z-.22)],'balus',c=c)
    m.quad([(x0,y+1.02,z+.05),(x1,y+1.02,z+.05),(x1,y+1.02,z-.27),(x0,y+1.02,z-.27)],'plaster',(0,0,1,.05),c)
    k=max(1,round((x1-x0)/posts))
    for i in range(k+1):
        x=x0+(x1-x0)*i/k;m.box(x-.24,x+.24,y,y+1.16,z-.34,z+.12,c,'plaster','fblrt',per=3);m.box(x-.3,x+.3,y+1.16,y+1.26,z-.4,z+.18,c,'plaster','fblrtu',per=3)
        if urns and i%2==0: m.lathe([(.1,1.26),(.16,1.3),(.09,1.42),(.27,1.72),(.24,1.8),(.1,1.86),(.05,2.0),(0,2.06)],'plaster',c,9,(x,y,z-.11),rep=.3)
def awning(m,x0,x1,y,z,out,c,drop=.75):
    n=max(4,round((x1-x0)/.46))
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;k=c if i%2==0 else (1,.95,.84);p=(.1,.1,.4,.9)
        m.quad([(a,y-drop,z+out),(b,y-drop,z+out),(b,y,z),(a,y,z)],'cloth',p,k);m.quad([(a,y-drop-.26,z+out),(b,y-drop-.26,z+out),(b,y-drop,z+out),(a,y-drop,z+out)],'cloth',p,mul(k,.9));m.quad([(b,y-drop-.02,z+out),(a,y-drop-.02,z+out),(a,y-.02,z),(b,y-.02,z)],'cloth',p,mul(k,.8))
    for x in(x0,x1): m.tube([(x,y-drop-.05,z+out),(x,y-.9*drop-.5,z)],[.02,.02],'iron',WHITE,4)
AW=[(.62,.12,.1),(.1,.3,.22),(.12,.22,.42),(.75,.5,.14),(.45,.12,.2)]
def tanks(m,w,h,deep,c,n=3,room=True):
    if room: x=m.r.uniform(-w*.2,w*.2);m.box(x-1.7,x+1.7,h,h+2.7,-deep*.75,-deep*.75+3.6,c,sides='fblrt');m.box(x-1.9,x+1.9,h+2.7,h+2.86,-deep*.75-.2,-deep*.75+3.8,c,sides='fblrtu')
    for _ in range(n):
        x=m.r.uniform(-w*.42,w*.42);z=-m.r.uniform(.2,.85)*deep;m.lathe([(.62,.5),(.62,1.75),(.5,1.86),(0,1.9)],'plaster',(.86,.9,.95),10,(x,h,z),rep=.5)
        for a in(-.4,.4):
            for b in(-.4,.4): m.box(x+a-.05,x+a+.05,h,h+.5,z+b-.05,z+b+.05,(.5,.5,.52),sides='flr')
    for _ in range(2):
        x=m.r.uniform(-w*.4,w*.4);z=-m.r.uniform(.08,.5)*deep;t=m.r.uniform(2.2,3.6);m.tube([(x,h,z),(x,h+t,z)],[.035,.025],'iron',WHITE,4)
        for k in range(4): m.tube([(x-.55+k*.06,h+t-.15-k*.24,z),(x+.55-k*.06,h+t-.15-k*.24,z)],[.018,.018],'iron',WHITE,3)
def shell(m,w,h,deep,wall,lower=0):
    """sides and back like an old city house, and the roof"""
    f=max(1,round(h/3.4))
    def side(P,L):
        n=max(1,round(L/3.6))
        for q in range(f):
            for i in range(n):
                y0,y1=h*q/f,h*(q+1)/f
                if y1<lower: continue
                a,b=P(i/n),P((i+1)/n);k,j=int(m.r.integers(3)),(2 if q==0 else 1 if q%2 else 0);m.quad([(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1])],'old',(k/3+.004,j/3+.004,(k+1)/3-.004,(j+1)/3-.004),wall,fine=2.4)
    side(lambda t:(w/2,-deep*t),deep);side(lambda t:(w/2-w*t,-deep),w);side(lambda t:(-w/2,-deep+deep*t),deep)
    nx,nz=max(1,round(w/6)),max(1,round(deep/6))
    for i in range(nx):
        for k in range(nz): m.quad([(-w/2+w*i/nx,h,-deep*k/nz),(-w/2+w*(i+1)/nx,h,-deep*k/nz),(-w/2+w*(i+1)/nx,h,-deep*(k+1)/nz),(-w/2+w*i/nx,h,-deep*(k+1)/nz)],'roof',c=mul(wall,.95),fine=3)
    for a,b,c_,d in((-w/2,-w/2+.25,-deep,0),(w/2-.25,w/2,-deep,0),(-w/2,w/2,-deep,-deep+.25)): m.box(a,b,h,h+.75,c_,d,wall,sides='fblrt')
def ground(m,w,bays,g,z,wall,arcade,kinds,stone='stone',x0=None):
    x0=-w/2 if x0 is None else x0;e=w/bays;pw=.4
    for i in range(bays):
        a=x0+e*i;b=a+e;s=kinds[i%len(kinds)];top=g-.95;back=z-(2.7 if arcade else .5)
        m.box(a,a+pw,0,g-.8,z-.55,z+.14,wall,stone,'flr',per=4);m.box(b-pw,b,0,g-.8,z-.55,z+.14,wall,stone,'flr',per=4)
        for x in(a,b-pw): m.box(x-.05,x+pw+.05,0,.55,z,z+.22,wall,'plaster','flrt');m.box(x-.06,x+pw+.06,g-1.02,g-.8,z,z+.24,WHITE,'sill','flrtu',per=9)
        m.quad([(a+pw,0,back),(b-pw,0,back),(b-pw,top,back),(a+pw,top,back)],s,shade=(1,1,.9,.9))
        if s=='door': pass
        if arcade:
            m.quad([(a+pw,0,back),(a+pw,0,z-.5),(a+pw,top,z-.5),(a+pw,top,back)],'plaster',(0,0,.4,.8),wall);m.quad([(b-pw,0,z-.5),(b-pw,0,back),(b-pw,top,back),(b-pw,top,z-.5)],'plaster',(0,0,.4,.8),wall)
            m.quad([(a+pw,top,back),(b-pw,top,back),(b-pw,top,z),(a+pw,top,z)],'plaster',(0,0,.8,.6),wall);m.quad([(a,.02,z+.2),(b,.02,z+.2),(b,.02,back),(a,.02,back)],'roof',c=(1,.96,.9))
            c=(a+b)/2;R=(e-2*pw)/2;y=top-R*.62-.16;k=12
            for q in range(k):
                t0,t1=math.pi*(1-q/k),math.pi*(1-(q+1)/k);X=lambda t,r:(c+r*math.cos(t),y+r*.62*math.sin(t));p0,p1,o0,o1=X(t0,R),X(t1,R),X(t0,R+.26),X(t1,R+.26)
                m.quad([(p0[0],p0[1],z),(p1[0],p1[1],z),(p1[0],g-.8,z),(p0[0],g-.8,z)],'plaster',(q*.05,.1,q*.05+.05,.3),wall);m.quad([(p0[0],p0[1],z-.5),(p1[0],p1[1],z-.5),(p1[0],p1[1],z+.1),(p0[0],p0[1],z+.1)],'plaster',(q*.05,.4,q*.05+.05,.5),wall)
                m.quad([(p0[0],p0[1],z+.1),(p1[0],p1[1],z+.1),(o1[0],o1[1],z+.1),(o0[0],o0[1],z+.1)],'sill',(q*.05,.1,q*.05+.06,.9));m.quad([(o0[0],o0[1],z+.1),(o1[0],o1[1],z+.1),(o1[0],o1[1],z),(o0[0],o0[1],z)],'plaster',(0,0,.1,.05),wall)
        else:
            for x,s1 in((a+pw,1),(b-pw,-1)): m.quad([(x,0,back),(x,0,z),(x,top,z),(x,top,back)] if s1>0 else [(x,0,z),(x,0,back),(x,top,back),(x,top,z)],'plaster',(0,0,.1,.8),wall)
            m.wall(a+pw,b-pw,top,g-.8,z,wall);m.quad([(a+pw,top,back),(b-pw,top,back),(b-pw,top,z),(a+pw,top,z)],'plaster',(0,0,.8,.1),wall)
            if s in('cafe','sweets') or (s!='door' and m.r.random()<.35): awning(m,a+.3,b-.3,g-.9,z+.12,1.7,AW[int(m.r.integers(5))])
    m.band(x0,x0+w,[(g-.8,z+.05,1),(g-.45,z+.16,.5),(g-.42,z+.3,.45),(g-.12,z+.46,.05)],'mould',WHITE,8);m.quad([(x0,g-.12,z+.46),(x0+w,g-.12,z+.46),(x0+w,g,z),(x0,g,z)],'plaster',(0,0,1,.08),wall)
def colonial(name,w,floors,seed,style,shut,arcade,wall,kinds,warp=None,deep=13,x0=None,noshell=False,top=True,save=True,attic=False):
    """1900: tall windows, carved frames or shutters, iron balconies, garlands, a rich cornice, a stone railing and urns"""
    m=M(seed);r=m.r;g=4.8;f=3.6;bays=max(3,round(w/3.05));e=w/bays;h=g+f*floors;X0=-w/2 if x0 is None else x0;X1=X0+w
    ground(m,w,max(2,round(w/4.7)),g,0,wall,arcade,kinds,x0=X0);mid={bays//2,(bays-1)//2}
    for q in range(floors):
        y=g+q*f;last=q==floors-1;long=q==0 or (last and floors>3)
        for i in range(bays):
            a=X0+i*e;b=a+e;c=(a+b)/2;win=['tall0','tall1','tallL0','tallL1'][int(r.choice(4,p=[.34,.3,.2,.16]))]
            if style=='frame' and not last:
                hw,b0,b1=.62,y+.32,y+2.58;hole(m,a,b,y,y+f,c-hw,c+hw,b0,b1,0,wall);reveal(m,c-hw,c+hw,b0,b1,0,.34,wall,win);S=1.24/383;W2=686*S/2;Hh=(b1-b0)/680*1032;yb=b0-71/1032*Hh
                m.quad([(c-W2,yb,.05),(c+W2,yb,.05),(c+W2,yb+Hh,.05),(c-W2,yb+Hh,.05)],'frame',c=WHITE);m.box(c-W2+.02,c+W2-.02,yb+Hh-.2,yb+Hh+.02,0,.34,WHITE,'sill','flrtu',per=9);m.box(c-W2+.06,c+W2-.06,yb-.02,yb+.13,0,.2,WHITE,'sill','flrtu',per=9)
                for s in(-1,1): m.box(c+s*.86-.09,c+s*.86+.09,yb+Hh-.62,yb+Hh-.2,0,.26,WHITE,'sill','flru',per=4)
            else:
                hw,b0,b1=.6,y+.12,y+2.72;hole(m,a,b,y,y+f,c-hw,c+hw,b0,b1,0,wall);reveal(m,c-hw,c+hw,b0,b1,0,.3,wall,win);z=.09
                m.box(c-hw-.17,c-hw,b0,b1+.17,0,z,WHITE,'plaster','flr');m.box(c+hw,c+hw+.17,b0,b1+.17,0,z,WHITE,'plaster','flr');m.box(c-hw,c+hw,b1,b1+.17,0,z,WHITE,'plaster','fu');m.box(c-hw-.3,c+hw+.3,b1+.17,b1+.36,0,.27,WHITE,'sill','flrtu',per=9)
                st=r.random();d=.62
                for s in(-1,1):
                    x=c+s*(hw+.14)
                    if st<.3 and s<0 or st>=.86: # closed
                        m.box(min(c,c+s*hw),max(c,c+s*hw),b0,b1,-.12,-.05,shut,'shutter','f',front=('shutter',(0,0,1,1)))
                    else: # open against the wall, or half open
                        k=.12 if st<.72 else r.uniform(.35,1.2);dx,dz=math.cos(k)*d*s,math.sin(k)*d;p,q2=(x,z+.02),(x+dx,z+.02+dz);u=[(p[0],b0,p[1]),(q2[0],b0,q2[1]),(q2[0],b1,q2[1]),(p[0],b1,p[1])]
                        if s<0: u=[u[1],u[0],u[3],u[2]]
                        m.quad(u,'shutter',c=shut);m.quad([u[1],u[0],u[3],u[2]],'shutter',c=mul(shut,.9))
            if not long and ((i in mid) or (i%2==q%2)): balcony(m,c-1.2,c+1.2,y+.1,0,.8)
        if long: balcony(m,X0+.3,X1-.3,y+.1,0,1.05,consoles=bays+1)
        elif q>0 and not last: m.band(X0,X1,[(y-.1,.03,1),(y+.04,.12,.4),(y+.1,.12,0)],'mould',WHITE,7,ends=False)
    for s in(X0,X1): # corner stones
        k=0;y=g+.05
        while y<h-1.1: w2=.75 if k%2 else .5;a,b=(s,s+w2) if s==X0 else (s-w2,s);m.box(a,b,y,y+.5,0,.07,wall,'stone','flrtu',per=3);y+=.56;k+=1
    m.band(X0,X1,[(h-1.62,.04,1),(h-.78,.05,0)],'frieze',WHITE,4.6,ends=False);cornice(m,X0,X1,h)
    if top: parapet(m,X0+.1,X1-.1,h+.42,.3)
    if not noshell: shell(m,w,h+.3,deep,wall,g);tanks(m,w,h+.3,deep,wall)
    if save: m.save(name,warp=warp)
    return m,h
def deco(name,w,floors,seed,wall,line,kinds):
    """the thirties: long balconies with round ends, bands of windows, a stair tower with a glass strip"""
    m=M(seed);r=m.r;g=4.8;f=3.35;h=g+f*floors;ground(m,w,max(2,round(w/4.6)),g,0,wall,False,kinds,'plaster');tx=-w/2+w*(.27 if seed%2 else .73);tw=1.75
    for q in range(floors):
        y=g+q*f
        for a,b in((-w/2,tx-tw),(tx+tw,w/2)):
            n=max(1,round((b-a)/3.8));e=(b-a)/n
            for i in range(n):
                x0=a+i*e;x1=x0+e;c=(x0+x1)/2;ww=min(1.45,e*.4);hole(m,x0,x1,y,y+f,c-ww,c+ww,y+.7,y+2.62,0,wall);reveal(m,c-ww,c+ww,y+.7,y+2.62,0,.3,wall,['wide0','wide1','wideL0','wideL1'][int(r.choice(4,p=[.4,.28,.17,.15]))])
                m.box(c-ww-.25,c+ww+.25,y+2.68,y+2.84,0,.55,line,'mould','flrtu',per=9);m.box(c-ww-.12,c+ww+.12,y+.56,y+.7,0,.16,line,'plaster','flrtu')
            L,Rr=a+.35,b-.35;out=1.3;R=1.;pts=[(L,0)]
            for k in range(8): t=math.pi*.5*k/7;pts.append((L+R-R*math.cos(t),out-R+R*math.sin(t)))
            for k in range(8): t=math.pi*.5*(1-k/7);pts.append((Rr-R+R*math.cos(t),out-R+R*math.sin(t)))
            pts.append((Rr,0));s=0
            for(ax,az),(bx,bz)in zip(pts,pts[1:]):
                d=math.hypot(bx-ax,bz-az)
                if d<1e-4: continue
                k=max(1,round(d/1.9))
                for j in range(k):
                    p=lambda t:(ax+(bx-ax)*t,az+(bz-az)*t);(px,pz),(qx,qz)=p(j/k),p((j+1)/k);u=s%.7;dd=min(.3,d/k/5)
                    m.quad([(px,y-.2,pz),(qx,y-.2,qz),(qx,y+.5,qz),(px,y+.5,pz)],'plaster',(u,.1,u+dd,.24),line);m.quad([(qx,y,qz-.1 if qz>.2 else qz),(px,y,pz-.1 if pz>.2 else pz),(px,y+.5,pz-.1 if pz>.2 else pz),(qx,y+.5,qz-.1 if qz>.2 else qz)],'plaster',(u,.1,u+dd,.2),line);s+=dd
                    for hh in(.72,.94): m.box(min(px,qx),max(px,qx)+.001,y+hh-.02,y+hh+.02,min(pz,qz)-.04,max(pz,qz),WHITE,'iron','ft') if abs(pz-qz)<1e-6 else m.tube([(px,y+hh,pz),(qx,y+hh,qz)],[.025,.025],'iron',WHITE,4)
            for zz,up in((y-.2,False),(y+.02,True)):
                for j in range(1,len(pts)-2): q4=[(pts[0][0],zz,0),(pts[j][0],zz,pts[j][1]),(pts[j+1][0],zz,pts[j+1][1]),(pts[-1][0],zz,0)];m.quad(q4 if up else q4[::-1],'plaster',(0,0,.3,.3),line,n=[(0,1 if up else -1,0)]*4,fine=99)
    H=h+3.4;m.box(tx-tw,tx+tw,g-.1,H,-3,.6,line,'plaster','flrtb',per=6);yy=g+.6
    while yy<H-2.4: hb='tallL0' if r.random()<.6 else 'tall1';m.quad([(tx-.55,yy,.62),(tx+.55,yy,.62),(tx+.55,yy+2.3,.62),(tx-.55,yy+2.3,.62)],hb,(0,.04,1,.68));yy+=2.42
    for s in(-1,1):
        for k in(.75,1.15): m.box(tx+s*k-.09,tx+s*k+.09,g,H+.8,.6,.95,line,'plaster','flrt',per=6)
    m.tube([(tx,H,-1),(tx,H+5.5,-1)],[.08,.05],'iron',WHITE,6)
    m.box(-w/2,w/2,h-.1,h+.36,0,.62,line,'mould','flrtu',per=9);m.box(-w/2,w/2,h+.36,h+1.2,-.2,.2,wall,'plaster','fblrt');shell(m,w,h+.3,13,wall,g);tanks(m,w,h+.3,13,wall);m.save(name)
def corner(name,seed,wall,shut,kinds):
    """a house round a corner, bent out of a long one, with a small dome on it"""
    R=5.2;front=15.;side=13.;arc=R*math.pi/2;L=front+arc+side;m,h=colonial(name,L,4,seed,'frame',shut,False,wall,kinds,x0=-front/2-(0),noshell=True,save=False)
    X=front/2
    def warp(P,N):
        P=P.copy();N=N.copy();x,z=P[:,0].copy(),P[:,2].copy();t=np.clip((x-X)/R,0,math.pi/2);on=(x>X);s,c=np.sin(t),np.cos(t);past=np.maximum(0,x-X-arc)
        nx,nz=X+(R+z)*s,-R+(R+z)*c-past;P[:,0]=np.where(on,nx,x);P[:,2]=np.where(on,nz,z);a,b=N[:,0].copy(),N[:,2].copy();N[:,0]=np.where(on,a*c+b*s,a);N[:,2]=np.where(on,-a*s+b*c,b);return P,N
    for q in m.fine: pass
    m.fine=[min(f,.95) for f in m.fine];P,N,T,C,I,K=m.build(warp);b=M(seed+50)
    # the body behind: two blocks and a round one in the corner
    D=R+side;b.box(-front/2,X,0,h+.3,-D,-.36-.0,wall,'old','blt');b.box(X-.2,X+R-.4,0,h+.3,-D,-R,wall,'old','bt');b.lathe([(R-.45,0),(R-.45,h+.3),(0,h+.3)],'roof',wall,24,(X,0,-R))
    b.lathe([(3.1,.4),(3.1,1.3),(2.85,1.35),(2.85,3.7),(3.3,3.8),(3.3,4.1),(2.9,4.15)],'plaster',WHITE,20,(X+R*.36,h+.2,-R+R*.36),rep=2)
    for k in range(8): t=k*math.pi/4+.39;cx,cz=X+R*.36+2.9*math.sin(t),-R+R*.36+2.9*math.cos(t);a,c=math.cos(t)*.42,-math.sin(t)*.42;b.quad([(cx-a,h+1.7,cz-c),(cx+a,h+1.7,cz+c),(cx+a,h+3.7,cz+c),(cx-a,h+3.7,cz-c)],'tallL0' if k%3 else 'tall0',(0,.04,1,.68))
    b.lathe([(2.95*math.cos(t),4.15+3.4*math.sin(t)) for t in np.linspace(0,1.45,9)],'glass',(.62,.72,.74),20,(X+R*.36,h+.2,-R+R*.36),rep=4);b.lathe([(.36,7.5),(.3,7.7),(.5,8.0),(.3,8.4),(.1,8.8),(.05,10.4),(0,10.5)],'plaster',WHITE,10,(X+R*.36,h+.2,-R+R*.36));tanks(b,front*.8,h+.3,10,wall,3)
    P2,N2,T2,C2,I2,K2=b.build();n=len(P);P,N,T,C=[np.concatenate(z) for z in((P,P2),(N,N2),(T,T2),(C,C2))];I=np.concatenate([I,I2+n]);K=K+K2
    from kit import bake,write
    occ=m.points(P,I,K,.095);e=np.clip(bake(P,N,occ,150,cell=.14,street=16,bias=.18),.12,1)*(1-.2*np.exp(-np.maximum(P[:,1],0)/.9));write(name,P,N,T,C*e[:,None],I)
def bands(name):
    """El Hana: long rows of windows between parapets; the picture has eight floors and eight windows"""
    B={'b':(0,0,1024,1024)};m=M(9,(1024,1024),B);w,deep,floors,f,z0=62,14,11,3.15,0
    Y=lambda py:(py-48)/907;top0=.0
    def face(P,n,rev):
        for q in range(floors):
            y=8+q*f;r=(floors-1-q)%8;vw0,vw1,vp0,vp1=Y(105+107*r),Y(153+107*r),Y(155+107*r),Y(211+107*r)
            for i in range(n):
                a,b=P(i/n),P((i+1)/n);u0,u1=(i%2,(i+1)%2) if False else ((0,1) if i%2==0 else (1,0));d=np.array([b[1]-a[1],-(b[0]-a[0])])*-1;d=d/np.linalg.norm(d);o=d*.7
                ao,bo=(a[0]+o[0],a[1]+o[1]),(b[0]+o[0],b[1]+o[1]);m.quad([(a[0],y+1.35,a[1]),(b[0],y+1.35,b[1]),(b[0],y+f,b[1]),(a[0],y+f,a[1])],'b',(u0,vw0,u1,vw1),fine=3)
                m.quad([(ao[0],y-.1,ao[1]),(bo[0],y-.1,bo[1]),(bo[0],y+1.4,bo[1]),(ao[0],y+1.4,ao[1])],'b',(u0,vp0,u1,vp1),fine=3);m.quad([(ao[0],y+1.4,ao[1]),(bo[0],y+1.4,bo[1]),(b[0],y+1.4,b[1]),(a[0],y+1.4,a[1])],'b',(u0,vp0+.01,u1,vp0+.02),fine=9);m.quad([(a[0],y-.1,a[1]),(b[0],y-.1,b[1]),(bo[0],y-.1,bo[1]),(ao[0],y-.1,ao[1])],'b',(u0,vp0+.01,u1,vp0+.02),fine=9)
    face(lambda t:(-w/2+w*t,z0),3,0);face(lambda t:(w/2,z0-deep*t),1,0);face(lambda t:(w/2-w*t,z0-deep),3,0);face(lambda t:(-w/2,z0-deep+deep*t),1,0)
    h=8+floors*f;v=Y(60);m.box(-w/2-.7,w/2+.7,h-.1,h+1.3,z0-deep-.7,z0+.7,WHITE,'b','',per=1)
    for q4 in([(-w/2-.7,h-.1,z0+.7),(w/2+.7,h-.1,z0+.7),(w/2+.7,h+1.3,z0+.7),(-w/2-.7,h+1.3,z0+.7)],[(w/2+.7,h-.1,z0+.7),(w/2+.7,h-.1,z0-deep-.7),(w/2+.7,h+1.3,z0-deep-.7),(w/2+.7,h+1.3,z0+.7)],[(w/2+.7,h-.1,z0-deep-.7),(-w/2-.7,h-.1,z0-deep-.7),(-w/2-.7,h+1.3,z0-deep-.7),(w/2+.7,h+1.3,z0-deep-.7)],[(-w/2-.7,h-.1,z0-deep-.7),(-w/2-.7,h-.1,z0+.7),(-w/2-.7,h+1.3,z0+.7),(-w/2-.7,h+1.3,z0-deep-.7)]): m.quad(q4,'b',(0,.004,1,.06),fine=4)
    m.quad([(-w/2-.7,h+.4,z0+.7),(w/2+.7,h+.4,z0+.7),(w/2+.7,h+.4,z0-deep-.7),(-w/2-.7,h+.4,z0-deep-.7)],'b',(.1,.01,.5,.05),(.7,.68,.66));m.box(-9,9,h+.4,h+4.4,z0-deep+2,z0-4,WHITE,'b','',per=1)
    for q4 in([(-9,h+.4,z0-4),(9,h+.4,z0-4),(9,h+4.4,z0-4),(-9,h+4.4,z0-4)],[(9,h+.4,z0-4),(9,h+.4,z0-deep+2),(9,h+4.4,z0-deep+2),(9,h+4.4,z0-4)],[(-9,h+.4,z0-deep+2),(-9,h+.4,z0-4),(-9,h+4.4,z0-4),(-9,h+4.4,z0-deep+2)],[(-9,h+4.4,z0-4),(9,h+4.4,z0-4),(9,h+4.4,z0-deep+2),(-9,h+4.4,z0-deep+2)]): m.quad(q4,'b',(0,.004,.4,.06),fine=4)
    m.save(name,step=.16,street=14,dirs=110,dirt=False)
def foot(name,w,deep,z,wall,kinds,high=8.):
    m=M(7);ground(m,w,round(w/5.2),5.2,z,wall,False,kinds,'plaster');m.wall(-w/2,w/2,5.2,high,z,wall);m.box(-w/2,w/2,high-.2,high+.5,z,z+.7,WHITE,'mould','flrtu',per=9);m.quad([(-w/2,high+.3,z),(w/2,high+.3,z),(w/2,high+.3,z-deep),(-w/2,high+.3,z-deep)],'roof',c=wall)
    for s in(-1,1): q=[(s*w/2,0,z-deep),(s*w/2,0,z),(s*w/2,high,z),(s*w/2,high,z-deep)];m.quad(q if s<0 else [q[1],q[0],q[3],q[2]],'plaster',c=wall)
    m.save(name,step=.11,dirs=110)
def africa(name,w=31,deep=19,floors=20,f=3.15):
    m=M(9);r=m.r;z0=-5;h=8+floors*f
    def face(P,n):
        for q in range(floors):
            y=8+q*f
            for i in range(n):
                a,b=P(i/n),P((i+1)/n);k=r.random();t,p=('wideL0',(.02,.45,.98,.98)) if k<.2 else ('wideL1',(.02,.1,.98,.6)) if k<.3 else ('glass',(0,0,1,.5) if k<.65 else (0,.5,1,1))
                m.quad([(a[0],y+.7,a[1]),(b[0],y+.7,b[1]),(b[0],y+f,b[1]),(a[0],y+f,a[1])],t,p,fine=4);m.quad([(a[0],y,a[1]),(b[0],y,b[1]),(b[0],y+.7,b[1]),(a[0],y+.7,a[1])],'plaster',(.1,.1,.6,.2),(.6,.5,.42),fine=4)
    n,d=10,6;face(lambda t:(-w/2+w*t,z0),n);face(lambda t:(w/2,z0-deep*t),d);face(lambda t:(w/2-w*t,z0-deep),n);face(lambda t:(-w/2,z0-deep+deep*t),d)
    for i in range(n+1):
        x=-w/2+w*i/n
        for z,s in((z0,1),(z0-deep,-1)): m.box(x-.2,x+.2,7,h+.6,min(z,z+s*.8),max(z,z+s*.8),(1,.98,.95),'plaster','fblr',per=8,fine=4)
    for i in range(d+1):
        z=z0-deep*i/d
        for x,s in((w/2,1),(-w/2,-1)): m.box(min(x,x+s*.8),max(x,x+s*.8),7,h+.6,z-.2,z+.2,(1,.98,.95),'plaster','fblr',per=8,fine=4)
    m.box(-w/2-.9,w/2+.9,h,h+1.6,z0-deep-.9,z0+.9,(1,.98,.95),'plaster','fblrtu',per=8,fine=4);m.box(-6,6,h+1.6,h+5,z0-deep*.8,z0-deep*.3,WHITE,'plaster','fblrt',fine=4);m.save(name,step=.16,dirs=110,dirt=False)
if __name__=='__main__':
    grey=(.86,.88,.88);blue=(.5,.68,.78);green=(.42,.56,.48);brown=(.62,.5,.4);which=sys.argv[1:]
    jobs={'house-a':lambda:colonial('house-a',24.4,4,21,'frame',grey,True,CREAM,['cafe','book','sweets','door','roller']),'house-b':lambda:colonial('house-b',18.3,4,22,'shut',green,False,(1,.93,.82),['pharm','door','cafe','roller']),
     'house-c':lambda:colonial('house-c',21.4,3,24,'frame',blue,True,(.97,.96,.95),['sweets','cafe','door','book','cafe']),'house-d':lambda:colonial('house-d',15.2,5,25,'shut',brown,False,(.98,.88,.78),['book','door','roller']),
     'house-r':lambda:corner('house-r',27,(1,.96,.9),grey,['cafe','cafe','sweets','door','book','roller','pharm']),
     'deco-a':lambda:deco('deco-a',26,5,31,CREAM,(1,.99,.95),['cafe','sweets','door','book','cafe','roller']),'deco-b':lambda:deco('deco-b',20,5,32,(.98,.95,.9),(1,1,1),['pharm','door','cafe','book']),'deco-c':lambda:deco('deco-c',30,4,33,(1,.9,.76),(1,.97,.9),['sweets','roller','cafe','door','pharm','book']),
     'hana':lambda:bands('hana'),'hana-foot':lambda:foot('hana-foot',66,20,3,CREAM,['cafe','sweets','book','door','pharm','cafe','roller']),'africa':lambda:africa('africa'),'africa-foot':lambda:foot('africa-foot',35,26,0,(.95,.93,.9),['cafe','sweets','door','cafe','book'])}
    for n in(which or jobs): jobs[n]()
