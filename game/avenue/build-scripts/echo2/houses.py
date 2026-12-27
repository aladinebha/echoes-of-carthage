"""Houses, trees, lamps and the city behind, made of straight walls and round mouldings: one GLB each, all with the same picture.
Fronts look to +z, the ground is y=0, the middle of the front is x=0,z=0 and the house goes back to -z."""
import json,struct,math,sys
import numpy as np
OUT='/home/user/meshy-work/av/glb/'
A={'tall0':(0,0,256,512),'tall1':(256,0,256,512),'tallL0':(512,0,256,512),'tallL1':(768,0,256,512),'wide0':(1024,0,512,256),'wide1':(1024,256,512,256),'wideL0':(1536,0,512,256),'wideL1':(1536,256,512,256),
 'shutter':(0,512,128,512),'door':(128,512,384,512),'rail':(512,512,512,256),'balus':(512,768,512,256),'cornice':(1024,512,1024,128),'frieze':(1024,640,1024,128),'plaster':(1024,768,512,512),'stone':(1536,768,512,512),
 'roof':(0,1024,512,512),'glass':(512,1024,256,512),'old0':(768,1024,256,256),'old1':(768,1280,256,256),
 'shop0':(1024,1280,512,384),'shop1':(1536,1280,512,384),'shop2':(1024,1664,512,384),'shop3':(1536,1664,512,384),'shop4':(0,1536,512,512),'shop5':(512,1536,512,512)}
class M:
    def __init__(s,size=(2048,2048),tiles=A): s.p=[];s.n=[];s.t=[];s.c=[];s.i=[];s.size=size;s.tiles=tiles;s.r=np.random.default_rng(3)
    def uv(s,name,part=(0,0,1,1),pad=2.5):
        x,y,w,h=s.tiles[name];x+=pad;y+=pad;w-=2*pad;h-=2*pad;a,b,c,d=part
        return [((x+a*w)/s.size[0],(y+b*h)/s.size[1]),((x+c*w)/s.size[0],(y+d*h)/s.size[1])]
    def quad(s,q,tile,part=(0,0,1,1),c=(1,1,1),n=None,shade=None):
        """corners: below left, below right, above right, above left, seen from outside"""
        q=np.array(q,float)
        if n is None:
            n=np.cross(q[1]-q[0],q[3]-q[0]);n=n/(np.linalg.norm(n)+1e-9);n=[n]*4
        (u0,v0),(u1,v1)=s.uv(tile,part);k=len(s.p);sh=shade or (1,1,1,1)
        for j,(u,v) in enumerate(((u0,v1),(u1,v1),(u1,v0),(u0,v0))): s.p.append(q[j]);s.n.append(n[j]);s.t.append((u,v));s.c.append([min(1,max(0,z*sh[j])) for z in c])
        s.i+=[k,k+1,k+2,k,k+2,k+3]
    def wall(s,x0,x1,y0,y1,z,c,tile='plaster',per=4.0,shade=None):
        """a piece of wall that looks to +z; a piece of the picture as large as it is there"""
        w=min(1,(x1-x0)/per);h=min(1,(y1-y0)/per);a=s.r.random()*(1-w);b=s.r.random()*(1-h) if tile!='stone' else 0
        s.quad([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],tile,(a,b,a+w,b+h),c,shade=shade)
    def box(s,x0,x1,y0,y1,z0,z1,c,tile='plaster',sides='fblrtu',per=4.0,front=None):
        w=lambda d:min(1,max(.02,d/per));t=tile
        dx,dy,dz=w(x1-x0),w(y1-y0),w(z1-z0);a=s.r.random()*(1-dx);b=s.r.random()*(1-dy)
        if 'f' in sides:
            f,part=front if front else (t,(a,b,a+dx,b+dy))
            s.quad([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],f,part,c)
        if 'b' in sides: s.quad([(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],t,(a,b,a+dx,b+dy),c)
        if 'l' in sides: s.quad([(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],t,(0,b,dz,b+dy),[k*.95 for k in c])
        if 'r' in sides: s.quad([(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],t,(0,b,dz,b+dy),[k*.95 for k in c])
        if 't' in sides: s.quad([(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],t,(a,0,a+dx,dz),c)
        if 'u' in sides: s.quad([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],t,(a,0,a+dx,dz),[k*.5 for k in c])
    def save(s,name,double=False):
        P=np.array(s.p,'<f4');N=np.array(s.n,'<f4');T=np.array(s.t,'<f4');C=np.clip(np.array(s.c)[:,:3],0,1)**2.2;C=np.concatenate([np.clip(C,0,1)*255+.5,np.full((len(C),1),255)],1).astype('u1');I=np.array(s.i,'<u4')
        b=b'';v=[];a=[]
        for d,ct,ty,more in((P,5126,'VEC3',{'min':P.min(0).tolist(),'max':P.max(0).tolist()}),(N,5126,'VEC3',{}),(T,5126,'VEC2',{}),(C,5121,'VEC4',{'normalized':True}),(I,5125,'SCALAR',{})):
            v.append({'buffer':0,'byteOffset':len(b),'byteLength':d.nbytes});a.append({'bufferView':len(a),'componentType':ct,'count':len(d),'type':ty,**more});b+=d.tobytes();b+=b'\0'*(-len(b)%4)
        j=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],'materials':[{'doubleSided':double,'pbrMetallicRoughness':{}}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2,'COLOR_0':3},'indices':4,'material':0}]}],'bufferViews':v,'accessors':a,'buffers':[{'byteLength':len(b)}]}).encode();j+=b' '*(-len(j)%4)
        open(OUT+name+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
        print(name,'triangles',len(I)//3,'size',P.min(0).round(1).tolist(),P.max(0).round(1).tolist())
W=(1,.985,.96)
mul=lambda c,k:tuple(q*k for q in c)
def opening(m,x0,x1,y0,y1,wx0,wx1,wy0,wy1,z,wall,win,deep=.32,frame=True):
    """a piece of wall with a hole in it, the sides of the hole, and the window at its back"""
    m.wall(x0,wx0,y0,y1,z,wall);m.wall(wx1,x1,y0,y1,z,wall)
    if wy0>y0+.01: m.wall(wx0,wx1,y0,wy0,z,wall)
    if y1>wy1+.01: m.wall(wx0,wx1,wy1,y1,z,wall)
    b=z-deep;d=mul(wall,.62)
    m.quad([(wx0,wy0,z),(wx0,wy0,b),(wx0,wy1,b),(wx0,wy1,z)],'plaster',(0,0,.08,.6),d);m.quad([(wx1,wy0,b),(wx1,wy0,z),(wx1,wy1,z),(wx1,wy1,b)],'plaster',(0,0,.08,.6),mul(wall,.8))
    m.quad([(wx0,wy1,b),(wx1,wy1,b),(wx1,wy1,z),(wx0,wy1,z)],'plaster',(0,0,.3,.08),mul(wall,.4));m.quad([(wx0,wy0,z),(wx1,wy0,z),(wx1,wy0,b),(wx0,wy0,b)],'plaster',(0,0,.3,.08),wall)
    m.quad([(wx0,wy0,b),(wx1,wy0,b),(wx1,wy1,b),(wx0,wy1,b)],win,c=(1,1,1),shade=(1,1,.8,.8))
    if frame:
        f=.16;o=z+.07;c=(1,1,1)
        m.box(wx0-f,wx0,wy0,wy1+f,z,o,c,sides='flr',per=2);m.box(wx1,wx1+f,wy0,wy1+f,z,o,c,sides='flr',per=2);m.box(wx0-f-.05,wx1+f+.05,wy1+f,wy1+f+.16,z,o+.13,c,sides='flrtu',per=3)
        m.box(wx0-f-.05,wx1+f+.05,wy0-.14,wy0,z,o+.09,c,sides='flrtu',per=3)
def balcony(m,x0,x1,y,z,out,c,rail='rail',per=2.0,high=1.02):
    m.box(x0,x1,y-.2,y,z,z+out,c,sides='flrtu')
    m.box(x0,x1,y-.32,y-.2,z,z+out-.12,mul(c,.85),sides='flru')
    n=max(1,round((x1-x0)/per))
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;m.quad([(a,y,z+out-.05),(b,y,z+out-.05),(b,y+high,z+out-.05),(a,y+high,z+out-.05)],rail,pad(rail))
    k=min(1,out/per)
    m.quad([(x0+.03,y,z),(x0+.03,y,z+out),(x0+.03,y+high,z+out),(x0+.03,y+high,z)],rail,(0,0,k,1));m.quad([(x1-.03,y,z+out),(x1-.03,y,z),(x1-.03,y+high,z),(x1-.03,y+high,z+out)],rail,(0,0,k,1))
def pad(r): return (0,0,1,1)
def bracket(m,x,y,z,out,c):
    m.box(x-.12,x+.12,y-.62,y-.32,z,z+out*.45,c,sides='flru',per=2);m.box(x-.12,x+.12,y-.42,y-.2,z,z+out*.8,c,sides='flru',per=2)
def band(m,x0,x1,y0,y1,z,out,tile,c,metres):
    n=max(1,round((x1-x0)/metres))
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;m.quad([(a,y0,z+out),(b,y0,z+out),(b,y1,z+out),(a,y1,z+out)],tile,c=c)
    m.box(x0,x1,y0,y1,z,z+out,c,sides='lrtu')
def awning(m,x0,x1,y,z,out,c):
    n=max(4,round((x1-x0)/.42));h=.62
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;k=c if i%2==0 else (1,.96,.86)
        m.quad([(a,y-h,z+out),(b,y-h,z+out),(b,y,z),(a,y,z)],'plaster',(.4,.05,.5,.25),k);m.quad([(a,y-h-.24,z+out),(b,y-h-.24,z+out),(b,y-h,z+out),(a,y-h,z+out)],'plaster',(.4,.05,.5,.1),mul(k,.86))
        m.quad([(b,y-h-.02,z+out),(a,y-h-.02,z+out),(a,y-.02,z),(b,y-.02,z)],'plaster',(.4,.05,.5,.25),mul(k,.5))
    for x in(x0,x1): m.quad([(x,y-h,z),(x,y-h,z+out),(x,y-h+.02,z+out),(x,y,z)] if x==x0 else [(x,y-h,z+out),(x,y-h,z),(x,y,z),(x,y-h+.02,z+out)],'plaster',(.4,.05,.5,.25),mul(c,.8))
AW=[(.78,.16,.12),(.1,.36,.24),(.13,.25,.52),(.9,.6,.14),(.62,.14,.3)]
def shell(m,w,h,deep,wall,floors):
    """sides, back and roof, with plain windows, so that nothing is missing from behind"""
    for side in(-1,1):
        n=max(1,round(deep/4));
        for f in range(floors):
            y0,y1=h*f/floors,h*(f+1)/floors
            for i in range(n):
                a,b=-deep*i/n,-deep*(i+1)/n;q=[(side*w/2,y0,b),(side*w/2,y0,a),(side*w/2,y1,a),(side*w/2,y1,b)]
                if side>0: q=[q[1],q[0],q[3],q[2]]
                m.quad(q,('old1' if m.r.random()<.25 else 'old0') if f>0 and i%2==0 else 'plaster',c=wall)
    n=max(1,round(w/4))
    for f in range(floors):
        for i in range(n):
            a,b=-w/2+w*i/n,-w/2+w*(i+1)/n;m.quad([(b,h*f/floors,-deep),(a,h*f/floors,-deep),(a,h*(f+1)/floors,-deep),(b,h*(f+1)/floors,-deep)],'old1' if m.r.random()<.3 else 'old0',c=wall)
    for i in range(3):
        for k in range(2): m.quad([(-w/2+w*i/3,h,-deep*k/2),(-w/2+w*(i+1)/3,h,-deep*k/2),(-w/2+w*(i+1)/3,h,-deep*(k+1)/2),(-w/2+w*i/3,h,-deep*(k+1)/2)],'roof')
    # what stands on roofs: a stair house, water tanks, an aerial
    x=m.r.uniform(-w*.25,w*.25);m.box(x-1.7,x+1.7,h,h+2.6,-deep*.7,-deep*.7+3.4,wall,sides='fblrt')
    for _ in range(3): x=m.r.uniform(-w*.4,w*.4);z=-m.r.uniform(.2,.8)*deep;m.box(x-.6,x+.6,h,h+1.3,z-.5,z+.5,(.93,.95,1),sides='fblrt',per=3)
def ground(m,w,bays,high,z,wall,arcade,r):
    each=w/bays;kinds=r.permutation(6)
    for i in range(bays):
        a=-w/2+each*i;b=a+each;pw=.42
        m.box(a-pw/2 if i else a,a+pw,0,high-.62,z-.6,z+.12,wall,'stone',sides='flr',per=4)
        if i==bays-1: m.box(b-pw,b,0,high-.62,z-.6,z+.12,wall,'stone',sides='flr',per=4)
        s=f'shop{kinds[i%6]}';door=(i==bays//2)
        back=z-(2.6 if arcade else .45)
        if door: m.quad([(a+pw,0,back),(b-pw,0,back),(b-pw,high-.62,back),(a+pw,high-.62,back)],'door')
        else: m.quad([(a+pw,0,back),(b-pw,0,back),(b-pw,high-.62,back),(a+pw,high-.62,back)],s)
        if arcade:
            # a round arch: the wall above it is cut along the circle
            c=(a+pw+b-pw)/2;R=(each-2*pw)/2;y=high-.62-R-.18;k=10
            for q in range(k):
                t0,t1=math.pi*(1-q/k),math.pi*(1-(q+1)/k);x0,x1=c+R*math.cos(t0),c+R*math.cos(t1);y0,y1=y+R*math.sin(t0),y+R*math.sin(t1)
                m.quad([(x0,y0,z),(x1,y1,z),(x1,high-.62,z),(x0,high-.62,z)],'plaster',(q*.05,.1,q*.05+.05,.3),wall);m.quad([(x0,y0,z-.5),(x1,y1,z-.5),(x1,y1,z),(x0,y0,z)],'plaster',(0,0,.1,.1),mul(wall,.55))
                m.quad([(x0*1+0,y0,z+.06),(x1,y1,z+.06),(c+(R+.2)*math.cos(t1),y+(R+.2)*math.sin(t1),z+.06),(c+(R+.2)*math.cos(t0),y+(R+.2)*math.sin(t0),z+.06)],'plaster',(0,0,.1,.1),(1,1,1))
            m.quad([(a+pw,high-.62,back),(b-pw,high-.62,back),(b-pw,high-.62,z),(a+pw,high-.62,z)],'plaster',(0,0,.8,.6),mul(wall,.5))
            m.quad([(a+pw,0,back),(a+pw,0,z-.6),(a+pw,high-.62,z-.6),(a+pw,high-.62,back)],'plaster',(0,0,.5,.8),mul(wall,.6));m.quad([(b-pw,0,z-.6),(b-pw,0,back),(b-pw,high-.62,back),(b-pw,high-.62,z-.6)],'plaster',(0,0,.5,.8),mul(wall,.6))
        elif not door: awning(m,a+.15,b-.15,high-.72,z+.12,1.5,AW[int(r.integers(5))])
    band(m,-w/2,w/2,high-.62,high,z,.2,'plaster',wall,4);band(m,-w/2,w/2,high-.12,high+.16,z,.38,'cornice',(1,1,1),3)
def colonial(name,w,floors,seed,shut,arcade,wall=W):
    """stucco, tall windows with shutters, iron balconies, carved cornice, stone railing on the roof"""
    m=M();r=m.r=np.random.default_rng(seed);g=4.7;f=3.55;bays=max(3,round(w/3.05));gb=max(2,round(w/4.6));each=w/bays;h=g+f*floors
    ground(m,w,gb,g,0,wall,arcade,r)
    mid=[bays//2] if bays%2 else [bays//2-1,bays//2]
    for q in range(floors):
        y=g+q*f
        for i in range(bays):
            a=-w/2+i*each;b=a+each;c=(a+b)/2;ww=.62;top=y+f-.72;bot=y+.12
            opening(m,a,b,y,y+f,c-ww,c+ww,bot,top,0,wall,['tall0','tall1','tallL0','tallL1'][int(r.choice(4,p=[.36,.28,.2,.16]))])
            st=r.random()
            for s in(-1,1):
                x=c+s*(ww+.16);d=.6
                if st<.78:  # open: flat on the wall
                    x0,x1=(x-d,x) if s<0 else (x,x+d);m.box(x0,x1,bot,top,.07,.13,shut,'shutter',sides='flr',front=('shutter',(0,0,1,1)))
                else: # half open: it stands out
                    x1=x;z=.62;m.quad([(x1,bot,.08),(x1+s*.12,bot,z),(x1+s*.12,top,z),(x1,top,.08)] if s<0 else [(x1+s*.12,bot,z),(x1,bot,.08),(x1,top,.08),(x1+s*.12,top,z)],'shutter',c=shut)
            if q==0 or q==floors-1: continue
            if (i in mid) or (i%2==q%2): balcony(m,c-1.25,c+1.25,y+.12,0,.75,(1,1,1),per=1.25);bracket(m,c-.95,y,0,.75,(1,1,1));bracket(m,c+.95,y,0,.75,(1,1,1))
        if q==0 or q==floors-1:
            balcony(m,-w/2+.25,w/2-.25,y+.12,0,1.0,(1,1,1),per=1.6)
            for i in range(bays+1): bracket(m,-w/2+.4+(w-.8)*i/bays,y,0,1.0,(1,1,1))
        elif q==1: band(m,-w/2,w/2,y-.42,y,0,.1,'frieze',(1,1,1),3.2)
    # corner stones
    for s in(-1,1): m.box(s*w/2-(.0 if s<0 else .7),s*w/2+(.7 if s<0 else .0),g+.2,h-.8,0,.09,wall,'stone',sides='flr',per=4)
    band(m,-w/2-.15,w/2+.15,h-.85,h-.35,0,.16,'frieze',(1,1,1),3.6);band(m,-w/2-.3,w/2+.3,h-.38,h+.3,0,.7,'cornice',(1,1,1),3.4)
    n=round(w/2)
    for i in range(n): a,b=-w/2+w*i/n,-w/2+w*(i+1)/n;m.quad([(a,h+.3,.3),(b,h+.3,.3),(b,h+1.35,.3),(a,h+1.35,.3)],'balus');m.quad([(b,h+.3,.1),(a,h+.3,.1),(a,h+1.35,.1),(b,h+1.35,.1)],'balus')
    m.quad([(-w/2,h+1.35,.32),(w/2,h+1.35,.32),(w/2,h+1.35,.08),(-w/2,h+1.35,.08)],'plaster',(0,0,1,.05))
    for i in range(0,n+1,4): x=-w/2+w*i/n;m.box(x-.22,x+.22,h+.3,h+1.6,0,.42,(1,1,1),sides='fblrt',per=3)
    shell(m,w,h,13,wall,floors+1);m.save(name)
def deco(name,w,floors,seed,wall=(1,.95,.84),line=(1,.99,.95)):
    """the thirties: long balconies with round ends, bands of windows, a stair tower with a glass strip"""
    m=M();r=m.r=np.random.default_rng(seed);g=4.8;f=3.3;h=g+f*floors;ground(m,w,max(2,round(w/4.4)),g,0,wall,False,r)
    tx=-w/2+w*(.28 if seed%2 else .72);tw=1.7;z=0
    parts=[(-w/2,tx-tw),(tx+tw,w/2)]
    for q in range(floors):
        y=g+q*f
        for a,b in parts:
            n=max(1,round((b-a)/3.7));e=(b-a)/n
            for i in range(n):
                x0=a+i*e;x1=x0+e;c=(x0+x1)/2;ww=min(1.35,e*.38);lit=r.random()<.34
                opening(m,x0,x1,y,y+f,c-ww,c+ww,y+.55,y+2.55,0,wall,('wideL' if lit else 'wide')+str(int(r.integers(2))),deep=.3,frame=False)
                m.box(c-ww-.1,c+ww+.1,y+2.55,y+2.72,0,.32,line,sides='flrtu',per=4);m.box(c-ww-.1,c+ww+.1,y+.43,y+.55,0,.2,line,sides='flrtu',per=4)
                if r.random()<.45: # an outer blind, half down
                    d=r.uniform(.3,1.1);m.quad([(c-ww,y+2.55-d,-.06),(c+ww,y+2.55-d,-.06),(c+ww,y+2.55,-.06),(c-ww,y+2.55,-.06)],'shutter',(.15,.08,.85,.42),(.8,.72,.6))
            # the balcony: a slab and a wall as high as a hip, round at the end
            L,Rr=a+.35,b-.35;out=1.25;R=.95;pts=[]
            for k in range(7): t=math.pi*.5*k/6;pts.append((L+R-R*math.cos(t),out-R+R*math.sin(t)))
            for k in range(7): t=math.pi*.5*(1-k/6);pts.append((Rr-R+R*math.cos(t),out-R+R*math.sin(t)))
            pts=[(L,0)]+pts+[(Rr,0)];s=0
            for (ax,az),(bx,bz) in zip(pts,pts[1:]):
                d=math.hypot(bx-ax,bz-az)
                if d<1e-4: continue
                pieces=max(1,round(d/2))
                for k in range(pieces):
                    p=lambda t:(ax+(bx-ax)*t,az+(bz-az)*t);(px,pz),(qx,qz)=p(k/pieces),p((k+1)/pieces);u=(s%1)*.5
                    m.quad([(px,y-.18,pz),(qx,y-.18,qz),(qx,y+.42,qz),(px,y+.42,pz)],'plaster',(u,.1,u+min(.45,d/pieces/4),.25),line);m.quad([(px,y+.42,pz),(qx,y+.42,qz),(qx,y+.95,qz),(px,y+.95,pz)],'rail',(0,0,min(1,d/pieces/1.4),.62),(.9,.9,1));s+=d/pieces/4
            k=len(m.p)
            for zz,sh in((y-.18,.45),(y+.02,1.)):
                for j in range(1,len(pts)-2): q=[(pts[0][0],zz,0),(pts[j][0],zz,pts[j][1]),(pts[j+1][0],zz,pts[j+1][1]),(pts[-1][0],zz,0)];m.quad(q if sh==1 else q[::-1],'plaster',(0,0,.3,.3),mul(line,sh))
    # stair tower
    H=h+3.2;m.box(tx-tw,tx+tw,g,H,-3,.55,line,sides='flrtb');yy=g+.5
    while yy<H-2.2: m.quad([(tx-.6,yy,.57),(tx+.6,yy,.57),(tx+.6,yy+2.4,.57),(tx-.6,yy+2.4,.57)],'tallL0' if r.random()<.6 else 'tall0');yy+=2.55
    for s in(-1,1): m.box(tx+s*.95-.13,tx+s*.95+.13,g,H+.7,.55,.9,line,sides='flrt',per=4)
    band(m,-w/2,w/2,h-.1,h+.35,0,.45,'plaster',line,4);band(m,-w/2,w/2,h+.35,h+1.15,-.1,.25,'plaster',wall,4);m.box(-w/2,w/2,h+.35,h+1.15,-.2,.1,wall,sides='bt')
    shell(m,w,h,13,wall,floors+1);m.save(name)
def modern(name,w,floors,deep,podium,rib,wall,glass):
    """the two high hotels: a lower part with shops and above it a grid of windows between ribs"""
    m=M();r=m.r=np.random.default_rng(9);g=5.2;f=3.15;h=g+3+f*floors
    ground(m,w+podium,round((w+podium)/5),g,0,wall,False,r);band(m,-(w+podium)/2,(w+podium)/2,g,g+2.4,0,.05,'plaster',wall,4)
    for i in range(3): m.quad([(-(w+podium)/2+(w+podium)*i/3,g+2.4,0),(-(w+podium)/2+(w+podium)*(i+1)/3,g+2.4,0),(-(w+podium)/2+(w+podium)*(i+1)/3,g+2.4,-deep-8),(-(w+podium)/2+(w+podium)*i/3,g+2.4,-deep-8)],'roof')
    for s in(-1,1):
        x=s*(w+podium)/2;q=[(x,0,-deep-8),(x,0,0),(x,g+2.4,0),(x,g+2.4,-deep-8)];m.quad(q if s<0 else [q[1],q[0],q[3],q[2]],'plaster',c=wall)
    z0=-5.
    def face(P,n,sides):
        for q in range(floors):
            y=g+3+q*f
            for i in range(n):
                a,b=P(i/n),P((i+1)/n);lit=r.random()<.33;t=(('wideL' if lit else 'wide')+str(int(r.integers(2)))) if not glass else 'glass'
                part=(0,0,1,1) if not glass else ((0,.0,.5,.25) if not lit else (.5,.5,1,.75)) if False else ((lambda k:(k%2*.5,(k//2)*.25,k%2*.5+.5,(k//2)*.25+.25))(int(r.integers(8))))
                o=.0
                m.quad([(a[0],y+(.75 if not glass else 0),a[1]),(b[0],y+(.75 if not glass else 0),b[1]),(b[0],y+f-.25*(not glass),b[1]),(a[0],y+f-.25*(not glass),a[1])],t,part if glass else (0,0,1,1))
                if not glass:
                    nx,nz=-(b[1]-a[1]),(b[0]-a[0]);L=math.hypot(nx,nz);nx,nz=-nx/L*-1,nz/L
                    e=lambda p,k:(p[0]+nx*k,p[1]+nz*k)
                    a2,b2=e(a,.35),e(b,.35);m.quad([(a2[0],y-.25,a2[1]),(b2[0],y-.25,b2[1]),(b2[0],y+.75,b2[1]),(a2[0],y+.75,a2[1])],'plaster',(.1,.1,.6,.35),wall)
                    m.quad([(a2[0],y+.75,a2[1]),(b2[0],y+.75,b2[1]),(b[0],y+.75,b[1]),(a[0],y+.75,a[1])],'plaster',(.1,.1,.6,.2),wall);m.quad([(a[0],y-.25,a[1]),(b[0],y-.25,b[1]),(b2[0],y-.25,b2[1]),(a2[0],y-.25,a2[1])],'plaster',(.1,.1,.6,.2),mul(wall,.45))
    n=round(w/3.1);d=max(2,round(deep/3.4))
    face(lambda t:(-w/2+w*t,z0),n,1);face(lambda t:(w/2,z0-deep*t),d,1);face(lambda t:(w/2-w*t,z0-deep),n,1);face(lambda t:(-w/2,z0-deep+deep*t),d,1)
    if rib:
        for i in range(n+1): x=-w/2+w*i/n;m.box(x-.13,x+.13,g+2.4,h+.6,z0,z0+.55,(1,1,1),sides='flr',per=8)
    m.quad([(-w/2,h,z0),(w/2,h,z0),(w/2,h,z0-deep),(-w/2,h,z0-deep)],'roof');m.box(-w/2-.3,w/2+.3,h-.25,h+1.1,z0-deep-.3,z0+.45,wall,sides='fblrt',per=4);m.box(-w*.2,w*.2,h+1,h+4.6,z0-deep*.8,z0-deep*.25,wall,sides='fblrt')
    m.save(name)
if __name__=='__main__':
    blue=(.36,.6,.74);green=(.3,.52,.42);grey=(.72,.76,.76);teal=(.3,.56,.6)
    colonial('house-a',24.4,4,21,blue,True);colonial('house-b',18.3,4,22,green,False,(1,.94,.8));colonial('house-c',21.4,3,24,teal,True,(1,.97,.93));colonial('house-d',15.2,5,25,grey,False,(.98,.9,.82))
    deco('deco-a',26,5,31);deco('deco-b',20,5,32,(1,.97,.9));deco('deco-c',30,4,33,(.99,.9,.76))
    modern('hotel-hana',62,11,14,4,False,(1,.95,.87),False);modern('hotel-africa',31,20,19,4,True,(.96,.95,.93),True)
