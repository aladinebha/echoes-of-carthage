"""The rest of the city: every block between the real streets filled with houses, seen from above and at the end of side streets."""
import sys,math,json
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'/root/r32scripts/echo3')
import importlib.util
argv=sys.argv;sys.argv=['map'];sp=importlib.util.spec_from_file_location('mp','/root/r32scripts/echo2/map.py');mp=importlib.util.module_from_spec(sp);sp.loader.exec_module(mp);sys.argv=argv
S=2.0 # metres a cell
X0,X1,Y0,Y1=-420,1760,-560,560
w,h=int((X1-X0)/S),int((Y1-Y0)/S)
px=lambda p:((p[0]-X0)/S,(p[1]-Y0)/S)
im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);st=Image.new('L',(w,h),0);ds=ImageDraw.Draw(st)
wide={'primary':16,'secondary':14,'tertiary':12,'residential':9,'unclassified':9,'pedestrian':9,'living_street':7,'service':5,'primary_link':8,'secondary_link':8,'trunk':22,'trunk_link':10,'motorway':24,'motorway_link':12,'footway':0,'steps':0,'path':0,'cycleway':0}
for i,t,g in mp.W:
    k=t.get('highway')
    if k is None or not wide.get(k,0): continue
    q=[px(mp.f(p)) for p in g]
    if len(q)>1: ds.line(q,fill=255,width=max(2,round((wide[k]+3)/S)),joint='curve')
for i,t,g in mp.W:
    if t.get('railway') in('rail','light_rail','tram','subway'): 
        q=[px(mp.f(p)) for p in g]
        if len(q)>1: ds.line(q,fill=255,width=4)
b=Image.new('L',(w,h),0);db=ImageDraw.Draw(b);o=Image.new('L',(w,h),0);do=ImageDraw.Draw(o)
for i,t,g in mp.W:
    q=[px(mp.f(p)) for p in g]
    if 'building' in t and len(q)>2: db.polygon(q,fill=255)
    if (t.get('leisure') in('park','garden','pitch') or t.get('natural')=='water' or t.get('amenity') in('parking','grave_yard') or t.get('landuse') in('railway','grass','construction','brownfield')) and len(q)>2: do.polygon(q,fill=255)
if __name__=='__main__':
    v=Image.merge('RGB',(st,b,o));v=v.transpose(Image.FLIP_TOP_BOTTOM);v.save('/tmp/fill.png');print(v.size)
def lots(mask,sizes,seed,min_side=4):
    """rectangles as large as fit, at most as large as `sizes` says, until nothing is left"""
    r=np.random.default_rng(seed);m=mask.copy();H_,W_=m.shape;out=[]
    # an integral picture for quick tests
    for y in range(0,H_):
        x=0
        while x<W_:
            if not m[y,x]: x+=1;continue
            mw,mh=sizes(x,y,r);wd=1
            while wd<mw and x+wd<W_ and m[y,x+wd]: wd+=1
            # do not leave a sliver behind
            e=x+wd;rest=0
            while e<W_ and rest<4 and m[y,e]: e+=1;rest+=1
            if rest<4: wd+=rest
            ht=1
            while ht<mh and y+ht<H_ and m[y+ht,x:x+wd].all(): ht+=1
            k=0
            while k<3 and y+ht<H_ and m[y+ht,x:x+wd].all() and not (y+ht+3<H_ and m[y+ht+3,x:x+wd].all()): ht+=1;k+=1
            if wd>=min_side and ht>=min_side: out.append((x,y,wd,ht))
            m[y:y+ht,x:x+wd]=False;x+=wd
    return out
def make():
    from kit import M,write,mul,OUT
    street=np.asarray(st)>0;known=np.asarray(b.resize((w,h)))>0;other=np.asarray(o)>0
    grow=lambda a,n:np.asarray(Image.fromarray((a*255).astype(np.uint8)).filter(__import__('PIL.ImageFilter',fromlist=['x']).MaxFilter(2*n+1)))>0
    ys,xs=np.mgrid[0:h,0:w];X=X0+(xs+.5)*S;Y=Y0+(ys+.5)*S
    free=~grow(street,0)&~grow(known,1)&~other
    # nothing on the avenue itself, on the first row and what is known behind it
    free&=~((np.abs(Y)<62)&(X>-20)&(X<905));free&=~((np.abs(Y)<44)&(X>=905)&(X<1560));free&=~(np.hypot(X-944,Y-4)<62);free&=~((X>-40)&(X<20)&(np.abs(Y)<60))
    free&=~((X>1000)&(X<1130)&(Y>140)&(Y<200)) # the hotel at the lake
    # the lake
    free&=~((X>1230)&(Y<-250))&~((X>1560));free&=(np.abs(Y)<500)&(X>-330)
    # outside of the map there are no streets: a grid of them
    out=np.abs(Y)>352;free&=~(out&((((X+30)%96)<9)|(((Y+20)%74)<9)))
    med=(X<60)|((X<120)&(np.abs(Y)>150))
    size=lambda x,y,r:((int(r.integers(18,30)),int(r.integers(16,28))) if out[y,x] else (int(r.integers(7,12)),int(r.integers(7,12))) if X[y,x]<62 else (int(r.integers(11,20)),int(r.integers(10,17))))
    L=lots(free,size,5);print('lots',len(L))
    r=np.random.default_rng(9);walls=M(31);roofs=M(32);TW,TH=21.6,20.4
    def quad(m,p,n,uv,c): m.q.append(np.array(p,float));m.n.append(np.array([n]*4,float));m.t.append(np.array(uv,float));m.c.append(np.array([list(c)]*4,float));m.kind.append('x');m.fine.append(99)
    tint=[(1,.98,.94),(1,.95,.86),(.95,.91,.85),(1,1,1),(.98,.9,.8),(.92,.92,.93),(.9,.84,.76)]
    for x,y,wd,ht in L:
        a0,a1=X0+x*S,X0+(x+wd)*S;b0,b1=Y0+y*S,Y0+(y+ht)*S;old=a0<62;g=.0 if old else .0
        far=max(0,abs((b0+b1)/2)-350)/220
        fl=int(r.integers(2,4)) if old else int(r.choice([3,4,4,5,5,6,7] if not far else [3,3,4,4,5]));H=fl*3.4;c=mul(tint[int(r.integers(len(tint)))],r.uniform(.78,.98));c=(1.0*r.uniform(.9,1),.98*r.uniform(.9,1),.95*r.uniform(.88,1)) if old else c
        # game: x = -(y-4.5), z = 604 - x
        gx0,gx1=-(b1-4.5),-(b0-4.5);gz0,gz1=604-a1,604-a0;B=-.6
        for (p,q,n) in (((gx0,gz1),(gx1,gz1),(0,0,1)),((gx1,gz0),(gx0,gz0),(0,0,-1)),((gx1,gz1),(gx1,gz0),(1,0,0)),((gx0,gz0),(gx0,gz1),(-1,0,0))):
            l=math.hypot(p[0]-q[0],p[1]-q[1]);k=max(1,round(l/3.6))/6;u=int(r.integers(6))/6;v=int(r.integers(6))/6;d=(.62,.62,.62);t0,t1=mul(c,.55),c
            walls.q.append(np.array([(p[0],B,p[1]),(q[0],B,q[1]),(q[0],H+.8,q[1]),(p[0],H+.8,p[1])],float));walls.n.append(np.array([n]*4,float));walls.t.append(np.array([(u,1-v),(u+k,1-v),(u+k,1-v-(H+.8-B)/TH),(u,1-v-(H+.8-B)/TH)],float));walls.c.append(np.array([t0,t0,t1,t1],float));walls.kind.append('x');walls.fine.append(99)
        s=8.;quad(roofs,[(gx0,H,gz1),(gx1,H,gz1),(gx1,H,gz0),(gx0,H,gz0)],(0,1,0),[(gx0/s,gz1/s),(gx1/s,gz1/s),(gx1/s,gz0/s),(gx0/s,gz0/s)],mul((1,1,1),r.uniform(.7,1)))
        # inside of the parapet
        near=abs((b0+b1)/2)<150 and not old
        for (p,q,n) in () if not near else (((gx1,gz1),(gx0,gz1),(0,0,-1)),((gx0,gz0),(gx1,gz0),(0,0,1)),((gx1,gz0),(gx1,gz1),(-1,0,0)),((gx0,gz1),(gx0,gz0),(1,0,0))): quad(roofs,[(p[0],H,p[1]),(q[0],H,q[1]),(q[0],H+.8,q[1]),(p[0],H+.8,p[1])],n,[(0,.1),(2,.1),(2,0),(0,0)],mul(c,.8))
        for _ in range(int(r.integers(1,4)) if near else 1):
            w2,d2=r.uniform(1,3),r.uniform(1,3)
            if gx1-gx0<2*w2+2 or gz1-gz0<2*d2+2: continue
            ax,az=r.uniform(gx0+w2+.6,gx1-w2-.6),r.uniform(gz0+d2+.6,gz1-d2-.6);hh=H+r.uniform(1,3);cc=mul(c,r.uniform(.8,1))
            for (p,q,n) in (((ax-w2,az+d2),(ax+w2,az+d2),(0,0,1)),((ax+w2,az-d2),(ax-w2,az-d2),(0,0,-1)),((ax+w2,az+d2),(ax+w2,az-d2),(1,0,0)),((ax-w2,az-d2),(ax-w2,az+d2),(-1,0,0))): quad(roofs,[(p[0],H,p[1]),(q[0],H,q[1]),(q[0],hh,q[1]),(p[0],hh,p[1])],n,[(0,.3),(.5,.3),(.5,0),(0,0)],cc)
            quad(roofs,[(ax-w2,hh,az+d2),(ax+w2,hh,az+d2),(ax+w2,hh,az-d2),(ax-w2,hh,az-d2)],(0,1,0),[(0,0),(.6,0),(.6,.6),(0,.6)],mul(cc,.9))
    for m,nm in((walls,'fill-walls'),(roofs,'fill-roofs')):
        P=np.concatenate(m.q);N=np.concatenate(m.n);T=np.concatenate(m.t);C=np.concatenate(m.c);k=np.arange(len(m.q))[:,None]*4;I=np.concatenate([k+[0,1,2],k+[0,2,3]],1).reshape(-1,3);write(nm,P,N,T,C,I)
def pictures():
    """six by six old windows that repeat, some with light in them"""
    from atlas import A
    sys.path.insert(0,'/root/r32scripts/echo3');at=Image.open('/home/user/meshy-work/g4/houses.png').convert('RGB');W=at.width;x0,y0,ww,hh=A['old'];q=W/2048
    t=at.crop((int(x0*q),int(y0*q),int((x0+ww)*q),int((y0+hh)*q))).resize((384,384),Image.LANCZOS);r=np.random.default_rng(4);c=Image.new('RGB',(768,768));g=Image.new('RGB',(768,768));cells=[(i,j) for i in range(3) for j in range(2)]
    for i in range(6):
        for j in range(6):
            a=(i%3,j%3) if j<5 else (i%3,2);u=t.crop((a[0]*128,a[1]*128,a[0]*128+128,a[1]*128+128));f=np.asarray(u).astype(float)*r.uniform(.93,1.03);c.paste(Image.fromarray(np.clip(f,0,255).astype('uint8')),(i*128,j*128))
            if r.random()<.17:
                m=np.zeros((128,128));m[34:100,46:84]=1;m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(3)))/255.;lum=f.mean(2);dark=np.clip((120-lum)/60,0,1);col=np.array([255,186,104]) if r.random()<.8 else np.array([190,214,255]);g.paste(Image.fromarray(np.clip((m*dark)[...,None]*col*r.uniform(.5,1),0,255).astype('uint8')),(i*128,j*128))
    c.save('/home/user/meshy-work/g4/walls.png');g.resize((384,384),Image.LANCZOS).save('/home/user/meshy-work/g4/walls-glow.png');s=Image.new('RGB',(1536,768));s.paste(c,(0,0));s.paste(g,(768,0));s.save('/tmp/walls.jpg',quality=90)
if __name__=='__main__': make();pictures()
