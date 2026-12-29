"""python3 -I flagtex.py: the flag as the law of the country describes it (length 1: disc 1/3, crescent 1/4 and 1/5, star in a circle of 0.15, its centre 1/30 beside the middle)"""
import math; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
G8='/home/user/meshy-work/g8/'; W,H,S=600,400,4; I=Image.new('RGB',(W*S,H*S),(214,0,22)); d=ImageDraw.Draw(I); L=W*S; c=(L/2,H*S/2); disc=lambda x,y,q,f:d.ellipse((x-q*L/2,y-q*L/2,x+q*L/2,y+q*L/2),fill=f)
red,white=(214,0,22),(250,248,244); disc(*c,1/3,white); disc(*c,.25,red); disc(c[0]+L/30,c[1],.20,white)
x,y=c[0]+L/30,c[1]; r=.075*L; k=math.sin(math.radians(18))/math.sin(math.radians(54)); d.polygon([(x-math.cos(i*math.pi/5)*r*(k if i%2 else 1),y-math.sin(i*math.pi/5)*r*(k if i%2 else 1)) for i in range(10)],fill=red)
I=I.resize((W,H),Image.LANCZOS); q=np.random.RandomState(2); n=np.asarray(Image.fromarray((q.rand(H,W)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)),float)/255; a=np.asarray(I,float); yy,xx=np.mgrid[0:H,0:W]; weave=1-.05*((xx+yy)%4<2)-.10*(n-.5); a=a*weave[...,None]; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(G8+'n-flag.png',optimize=True)
