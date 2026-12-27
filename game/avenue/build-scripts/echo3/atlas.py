"""One picture for all houses, from photo-like pictures: windows, shutter, carved frame, iron, stone railing, cornice, walls, shops. And what shines of it."""
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
import numpy as np
T='/home/user/meshy-work/tex/';O='/home/user/meshy-work/g4/'
A={'tall0':(0,0,256,512),'tall1':(256,0,256,512),'tallL0':(512,0,256,512),'tallL1':(768,0,256,512),'wide0':(1024,0,384,256),'wide1':(1024,256,384,256),'wideL0':(1408,0,384,256),'wideL1':(1408,256,384,256),'door':(1792,0,256,512),
 'shutter':(0,512,192,512),'frame':(192,512,352,512),'rail':(544,512,512,256),'balus':(544,768,512,160),'iron':(544,928,256,96),'cloth':(800,928,256,96),'cornice':(1056,512,992,180),'frieze':(1056,692,992,188),'mould':(1056,880,992,64),'sill':(1056,944,992,80),
 'plaster':(0,1024,512,512),'stone':(512,1024,512,512),'old':(1024,1024,512,512),'tiles':(1536,1024,256,256),'glass':(1792,1024,256,256),'roof':(1536,1280,256,256),'rock':(1792,1280,256,256),
 'cafe':(0,1536,448,512),'book':(448,1536,384,512),'sweets':(832,1536,432,512),'pharm':(1264,1536,448,512),'roller':(1712,1536,336,512)}
if __name__=='__main__':
    C=Image.new('RGBA',(2048,2048),(150,140,125,255));G=Image.new('RGB',(2048,2048),(0,0,0));P=lambda n:Image.open(T+f'x-{n}.png').convert('RGB')
    def paste(name,im,mode=None):
        x,y,w,h=A[name];im=im.resize((w,h),Image.LANCZOS);C.paste(im.convert('RGBA'),(x,y))
        if im.mode=='RGBA': C.paste(im,(x,y))
    def shine(name,im):
        x,y,w,h=A[name];G.paste(im.resize((w,h),Image.LANCZOS),(x,y))
    F=lambda im:np.asarray(im).astype(np.float32)
    I=lambda a:Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    warm=lambda a,lo=14,hi=70:np.clip((a[...,0]-a[...,2]-lo)/(hi-lo),0,1)
    # tall windows
    dark=P('window');lit=P('windowlit');a=F(dark);l=F(lit);paste('tall0',dark)
    m=warm(l);m=F(I(m*255).filter(ImageFilter.GaussianBlur(3)))/255
    # the same window with the lamp off: curtains in bluish dusk
    g=l.mean(2,keepdims=True)*np.array([.36,.4,.5])*(.55+.45*np.linspace(1,.6,l.shape[0])[:,None,None]);off=l*(1-m[...,None])+g*m[...,None];paste('tall1',I(off))
    paste('tallL0',lit);shine('tallL0',I(l*m[...,None]*1.1))
    l2=l[:,::-1];m2=m[:,::-1];l3=l2*(1-m2[...,None])+(l2*np.array([1.05,.86,.62]))*m2[...,None];paste('tallL1',I(l3));shine('tallL1',I(l3*m2[...,None]*.8))
    # wide windows of the thirties
    d=P('deco').crop((306,264,892,664));da=F(d);H,W=da.shape[:2];paste('wide0',d)
    gl=(da.max(2)<112)&(np.arange(H)[:,None]>190);gl=F(I(gl*255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)))/255
    sky=F(P('window').crop((70,330,330,560)).resize((W,H)))*1.1
    b=da*(1-gl[...,None])+sky*gl[...,None];up=b.copy();up[8:186]=np.array(I(b[190:400]).resize((W,178)));paste('wide1',I(up))
    room=F(P('windowlit').crop((72,60,330,960)).resize((W,H)).filter(ImageFilter.GaussianBlur(6)))*np.array([1.1,1,.9]);e=da*(1-gl[...,None])+room*gl[...,None];paste('wideL0',I(e));shine('wideL0',I(room*gl[...,None]))
    gu=gl.copy();gu[8:186]=np.array(I(gl[190:400]*255).resize((W,178)))/255.;eu=up*(1-gu[...,None])+room[:,::-1]*.92*gu[...,None];paste('wideL1',I(eu));shine('wideL1',I(room[:,::-1]*.8*gu[...,None]))
    paste('door',P('shopsb').crop((512,52,858,760)))
    # shutter in grey-white, coloured by the house
    s=P('shutter').crop((136,50,630,1330));q=F(s);k=q.mean(2,keepdims=True);q=k+(q-k)*.55;paste('shutter',I(q*1.22))
    # the carved frame: only the stone, the wall round it is cut away
    f=P('surround');mask=Image.new('L',f.size,0);dr=ImageDraw.Draw(mask)
    for r in((106,104,790,168),(140,150,756,180),(176,165,728,1000),(150,436,755,545),(134,905,762,1010),(134,1004,762,1080),(112,1074,786,1130)): dr.rectangle(r,fill=255)
    dr.rectangle((258,381,641,1061),fill=0);fr=f.convert('RGBA');fr.putalpha(mask);x,y,w,h=A['frame'];fr=fr.crop((106,100,792,1132)).resize((w,h),Image.LANCZOS)
    C.paste(Image.new('RGBA',(w,h),(196,180,152,0)),(x,y));arr=np.array(fr);arr[arr[...,3]<128,:3]=(196,180,152);C.paste(Image.fromarray(arr),(x,y))
    # iron, seen through
    r=P('rail').crop((0,8,1376,758));x,y,w,h=A['rail'];r=F(r.resize((w,h),Image.LANCZOS)).mean(2);al=np.clip((235-r)/120,0,1);al=np.array(I(al*255).filter(ImageFilter.GaussianBlur(.6)))
    col=np.stack([26+r*.18,25+r*.17,29+r*.17],2);col[al<40]=(30,29,33);C.paste(Image.fromarray(np.dstack([np.clip(col,0,255).astype(np.uint8),np.clip(al*1.35,0,255).astype(np.uint8)])),(x,y))
    # stone railing out of the green
    u=F(P('balus').crop((0,200,1300,600)));green=(u[...,1]>u[...,0]*1.5)&(u[...,1]>u[...,2]*1.5)&(u[...,1]>150);green=np.array(Image.fromarray((green*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)))>0
    k=u.mean(2,keepdims=True);u=k+(u-k)*.55+np.array([10,2,-4]);u[green]=(150,140,122);x,y,w,h=A['balus'];im=np.dstack([np.clip(u*1.18,0,255),np.where(green,0,255)]).astype(np.uint8);C.paste(Image.fromarray(im).resize((w,h),Image.LANCZOS),(x,y))
    # cornice, garlands, mouldings; less black than they came
    co=P('cornice')
    def stone(box,gain=1.0,grey=.35):
        z=F(co.crop(box));low=F(I(z).filter(ImageFilter.GaussianBlur(60))).mean(2,keepdims=True);z=z*(1+(150/np.maximum(low,40)-1)*.72);k=z.mean(2,keepdims=True);return I((k+(z-k)*(1-grey))*gain)
    paste('cornice',stone((92,128,1302,358),1.12));paste('frieze',stone((108,412,1284,642),1.12));paste('mould',stone((60,128,1330,200),1.15));paste('sill',stone((92,268,1302,336),1.1))
    # walls
    def even(im,s=90,amt=.75,gain=1.):
        z=F(im);low=F(im.resize((256,256)).filter(ImageFilter.GaussianBlur(s/4)).resize(im.size));return z*(1+(low.mean((0,1))/np.maximum(low,20)-1)*amt)*gain
    paste('plaster',I(even(P('plaster'),amt=.4,gain=1.06)));z=even(P('stone'),amt=.5,gain=.98);k=z.mean(2,keepdims=True);paste('stone',I(k+(z-k)*.72))
    o=P('old').crop((104,103,919,921));paste('old',o)
    # roof tiles, drawn: rows of half rounds
    n=256;yy,xx=np.mgrid[0:n,0:n];cx=(xx%32-16)/16;row=(yy%43)/43;rng=np.random.default_rng(4);tone=rng.uniform(.78,1.12,(6,8))[(yy//43)%6,xx//32];sh=np.sqrt(np.clip(1-cx*cx,0,1))*.75+.3;sh*=np.where(row<.12,.45,1)*(1-.25*row)
    ti=np.array([172,84,58])[None,None]*(sh*tone)[...,None]+rng.normal(0,7,(n,n,1));paste('tiles',I(ti))
    paste('glass',P('window').crop((70,75,330,560)).resize((256,256)))
    ro=F(P('asphalt').resize((256,256)))*np.array([1.35,1.28,1.18]);paste('roof',I(ro));paste('rock',I(F(P('stone').crop((0,0,512,512)))*.9))
    rng=np.random.default_rng(5);paste('iron',I(np.array([44,42,46])[None,None]+rng.normal(0,6,(96,256,1))+np.cumsum(rng.normal(0,1.2,(96,256,1)),0)));cl=np.full((96,256,3),(216,206,188.))*(.9+.1*np.sin(np.arange(256)/9.))[None,:,None]+rng.normal(0,5,(96,256,1));paste('cloth',I(cl))
    # shops
    sa,sb=P('shopsa'),P('shopsb')
    for name,im,box,panes in(('cafe',sa,(30,186,506,656),[(108,274,212,546),(224,274,330,546),(342,274,446,546)]),('book',sa,(530,186,910,656),[(576,282,686,322),(586,352,676,518),(718,278,868,542)]),('sweets',sb,(22,250,458,762),[(56,298,288,634),(312,386,434,736),(316,318,440,352)]),('pharm',sb,(900,250,1356,764),[(930,284,1036,348),(1068,284,1174,348),(1206,284,1312,348),(930,378,1036,624),(1068,380,1174,622),(1206,378,1312,624)]),('roller',sa,(944,200,1296,656),[])):
        c=F(im);k=np.zeros(c.shape[:2],np.float32)
        for(a0,b0,a1,b1)in panes:k[b0:b1,a0:a1]=1
        k=F(I(k*255).filter(ImageFilter.GaussianBlur(2)))/255;lum=c.mean(2)/255;gain=1.35 if name!='pharm' else 1.1;c2=c*(1+(gain-1)*k[...,None]) if panes else c
        gg=c2*k[...,None]*np.clip((lum-.12)/.5,0,1)[...,None]*(1 if name!='pharm' else .75);paste(name,I(c2).crop(box));
        if panes: shine(name,I(gg*1.15).crop(box))
    C.save(O+'houses.png');G.resize((1024,1024),Image.LANCZOS).save(O+'houses-glow.png');v=Image.new('RGB',(2048,1024));bg=Image.new('RGBA',C.size,(200,60,160,255));bg.alpha_composite(C);v.paste(bg.convert('RGB').resize((1024,1024)),(0,0));v.paste(G.resize((1024,1024)),(1024,0));v.save('/tmp/at.jpg',quality=88)
