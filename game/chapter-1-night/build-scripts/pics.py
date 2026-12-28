"""python3 -I pics.py: the pictures of the new chapter that are drawn by a program: light for blows, what lies over the picture, the edges of the figures"""
import json,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
O='/home/user/meshy-work/g8'; W='/home/user/meshy-work'
def save(a,name): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{O}/{name}.png')
def rgba(a): # white, as solid as `a` says
    a=np.clip(a,0,1); return np.dstack([np.full(a.shape,255.)]*3+[a*255])
def grid(n): y,x=np.mgrid[0:n,0:n]; return (x+.5)/n*2-1,(y+.5)/n*2-1
x,y=grid(256); r=np.hypot(x,y); an=np.arctan2(y,x)
# light is laid on: black is nothing, so the colour itself is what is seen
def light(v,name): v=np.clip(v,0,1); save(np.dstack([v*255]*3+[np.full(v.shape,255.)]),name)
ring=np.exp(-((r-.86)/.045)**2)+.45*np.clip((r-.45)/.41,0,1)**2*(r<.86)+.25*np.exp(-((r-.7)/.02)**2)*(np.sin(an*9)>.2)
light(ring*(r<.99),'ring')
star=np.exp(-(r/.12)**2)*1.2+.9*np.exp(-np.abs(y)/.018)*np.clip(1-np.abs(x),0,1)**2+.6*np.exp(-np.abs(x)/.014)*np.clip(1-np.abs(y)*1.5,0,1)**2+.35*np.exp(-np.abs(x-y)/.02)*np.clip(1-r*1.5,0,1)**2+.35*np.exp(-np.abs(x+y)/.02)*np.clip(1-r*1.5,0,1)**2
light(star,'star')
light(np.clip(1-r,0,1)**2,'soft')
# the light that runs over a wall of water or a wave: strong below, nothing above, with strands
h,w=256,512; yy,xx=np.mgrid[0:h,0:w]; u,v=xx/w,1-yy/h; rnd=np.random.RandomState(3); s=np.zeros((h,w))
for k in range(26):
    c,wd,ph,am=rnd.rand(),rnd.uniform(.004,.02),rnd.rand()*6,rnd.uniform(.2,1); d=np.abs((u-c+.02*np.sin(v*7+ph)+.5)%1-.5); s+=am*np.exp(-(d/wd)**2)*np.clip(1-v*rnd.uniform(.7,1.3),0,1)
light((np.clip(1-v,0,1)**2.2*.55+s*.3)*np.clip(v/.02,0,1),'wave')
light(np.clip(1-v,0,1)**1.6*(.5+.5*np.clip(s,0,1)),'beam')
arc=np.zeros((64,256)); yy,xx=np.mgrid[0:64,0:256]; u,v=xx/255,yy/63; light(np.clip(np.sin(math.pi*u),0,1)**1.5*np.exp(-((v-.25)/.22)**2)*np.clip(u*1.4,0,1),'arc')
# what shines at the edge of the figures
def flat(name,c): save(np.dstack([np.full((8,8),float(q)) for q in c]+[np.full((8,8),255.)]),name)
flat('rim-hero',(150,214,255)); flat('rim-pale',(200,226,255)); flat('rim-red',(255,60,40)); flat('white',(255,255,255)); flat('rim-echo',(120,230,255))
for src,out,c in(('game/silt-glow.png','rim-silt',(110,150,190)),('g7/herald-glow.png','rim-herald',(190,46,36))):
    a=np.asarray(Image.open(f'{W}/{src}').convert('RGB').resize((512,512)),float); a=np.maximum(a,np.array(c)[None,None]); save(np.dstack([a,np.full(a.shape[:2],255.)]),out)
# --- what lies over the picture: drawn three times as large as it is shown
S=3; sheet=Image.new('RGBA',(1024,1024),(255,255,255,0)); rects=[]; piv=[]; names=[]
def put(im,name,pivot,at=[2,2,0]):
    if at[0]+im.width>1022: at[0]=2; at[1]+=at[2]+4; at[2]=0
    sheet.paste(im,(at[0],at[1])); rects.append([at[0],at[1],im.width,im.height]); piv.append([round(pivot[0]*im.width),round(pivot[1]*im.height)]); names.append(name); at[0]+=im.width+4; at[2]=max(at[2],im.height)
def alpha(a): return Image.fromarray(np.dstack([np.full(a.shape,255,'uint8')]*3+[np.clip(a*255,0,255).astype('uint8')]))
def shape(w,h,draw,k=4):
    m=Image.new('L',(w*k,h*k),0); draw(ImageDraw.Draw(m),k); return alpha(np.asarray(m.resize((w,h),Image.LANCZOS),float)/255)
# the bar of the hero: 210 x 9, cut slantwise at the end
bw,bh=210*S,9*S
put(shape(bw,bh,lambda d,k:d.polygon([(0,0),(bw*k,0),((bw-bh)*k,bh*k),(0,bh*k)],fill=255)),'bar',(0,0))
def frame(d,k):
    p=[(2,2),(bw+16,2),(bw+16-bh-10,bh+13),(2,bh+13)]; d.line([(a*k,b*k) for a,b in p+[p[0]]],fill=255,width=int(1.6*k)); d.line([(2*k,(bh+18)*k),(int(bw*.42)*k,(bh+18)*k)],fill=170,width=k)
put(shape(bw+20,bh+22,frame),'frame',(0,0))
# a drop: one Echo Step
def drop(d,k):
    c,r=18*k,11*k; d.ellipse((c-r,22*k-r,c+r,22*k+r),fill=255); d.polygon([(c,2*k),(c-r*.93,18*k),(c+r*.93,18*k)],fill=255)
put(shape(36,36,drop),'drop',(.5,.5))
# the bar of a boss: 420 x 7
lw,lh=300*S,7*S
put(shape(lw,lh,lambda d,k:d.rectangle((0,0,lw*k,lh*k),fill=255)),'long',(0,0))
put(shape(lw+24,lh+24,lambda d,k:(d.line([(2*k,12*k),(10*k,4*k),((lw+14)*k,4*k),((lw+22)*k,12*k),((lw+14)*k,(lh+20)*k),(10*k,(lh+20)*k),(2*k,12*k)],fill=230,width=int(1.6*k)))),'long frame',(0,0))
# a soft dark ground for words: 512 x 64
yy,xx=np.mgrid[0:96,0:640]; put(alpha(np.clip(np.sin(np.pi*(xx+.5)/640),0,1)**.8*np.clip(np.sin(np.pi*(yy+.5)/96),0,1)**.6),'ground',(.5,.5))
# somebody outside the picture: an arrow of light at the side
yy,xx=np.mgrid[0:240,0:72]; f=np.clip(1-xx/71,0,1)**2*np.clip(np.sin(np.pi*(yy+.5)/240),0,1)**1.5; tip=np.exp(-((np.abs(yy-120)*.32+xx-46)/5.)**2)*(np.abs(yy-120)<90); put(alpha(np.clip(f*.7+tip,0,1)),'side left',(0,.5)); put(alpha(np.clip(f*.7+tip,0,1)[:,::-1]),'side right',(1,.5))
put(alpha(np.ones((12,12))),'dot',(0,0))
sheet.save(O+'/hud.png'); json.dump({'rects':rects,'pivots':piv,'names':names},open(O+'/hud.json','w')); print(list(zip(names,rects)))
# pain: red at the edges
xx,yy=np.meshgrid(np.linspace(-1,1,320),np.linspace(-1,1,180)); a=np.clip((np.abs(xx)**3+np.abs(yy)**3)**(1/3.)-.62,0,1)/.6; alpha(np.clip(a,0,1)**1.6).save(O+'/pain.png')
# --- small pictures that fly: eight of 128 pixels
def cloud(n,seed,pw=1.6):
    g=np.random.RandomState(seed); f=np.fft.fft2(g.randn(n,n)); k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)); k[0,0]=1; c=np.real(np.fft.ifft2(f/k**pw)); return (c-c.min())/np.ptp(c)
N=128; X,Y=grid(N); R=np.hypot(X,Y); AN=np.arctan2(Y,X); bits=[]
bits.append(np.clip(1-R,0,1)**2)                                                      # 0 soft dot
bits.append(np.clip(np.exp(-(Y/.07)**2)*np.clip(1-np.abs(X),0,1)**.7+np.exp(-(R/.16)**2),0,1))   # 1 streak of a spark
tri=lambda a:np.clip((.72-np.max([X*math.cos(a+q)+Y*math.sin(a+q)*s for q,s in((0,1),(2.0,1.3),(4.3,.8))],0))/.03,0,1); bits.append(tri(.5)*(.55+.45*cloud(N,4))) # 2 splinter
c=cloud(N,7,1.5); bits.append(np.clip(1-R*1.05,0,1)**1.1*np.clip(c*1.7-.35,0,1))       # 3 smoke
def blot(seed,k=7,deep=.22):
    g=np.random.RandomState(seed); r=.5+sum(g.uniform(-deep,deep)/(i**.7)*np.cos(i*AN+g.uniform(0,6)) for i in range(2,k)); b=np.clip((r-R)/.05,0,1)
    for q in range(7): a,d,s=g.uniform(0,6.3),g.uniform(.55,.88),g.uniform(.03,.1); b=np.maximum(b,np.clip((s-np.hypot(X-d*math.cos(a),Y-d*math.sin(a)))/.03,0,1))
    return b
bits.append(blot(3)*(.7+.3*cloud(N,9))); bits.append(blot(12,9,.3)*(.7+.3*cloud(N,10)))   # 4, 5 mud
bits.append(np.clip(np.exp(-((R-.55)/.1)**2)*(.4+.6*(np.sin(AN*7+2*cloud(N,2)*9)>.1)),0,1))   # 6 splash
bits.append(np.clip(np.exp(-(R/.22)**2)+.5*np.clip(1-R,0,1)**3,0,1))                      # 7 ember
b=np.concatenate(bits,1); alpha(np.clip(b,0,1)).save(O+'/bits.png')
