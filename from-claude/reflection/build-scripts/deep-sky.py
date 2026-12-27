"""python3 -I deep-sky.py out.png: what is between the two cities: black violet above, a cold pale mist where they meet"""
import sys, numpy as np
from PIL import Image, ImageFilter
w,h=2048,512; hh=int(h*90/97); r=np.random.default_rng(4)
el=np.linspace(90,0,hh)[:,None]*np.ones((1,w))
def noise(a,b,s):
    n=Image.fromarray((r.random((a,b))*255).astype('uint8')); n=np.concatenate([np.array(n),np.array(n)[:,:1]],1); return np.array(Image.fromarray(n).resize((w,hh),Image.BICUBIC),float)/255-.5
n=noise(6,24,0)*.6+noise(14,60,0)*.3+noise(40,160,0)*.12
top,mid,low=np.array([13,12,26.]),np.array([44,42,74.]),np.array([128,126,164.])
a=np.clip((el+n*16)/62,0,1)[...,None]; b=np.clip((el+n*10)/17,0,1)[...,None]
c=(mid*(1-a**.8)+top*a**.8); c=low*(1-b)**1.6+c*(1-(1-b)**1.6)
o=np.zeros((h,w,3)); o[:hh]=c; o[hh:]=c[-1:]
o+=r.normal(0,1.2,o.shape); Image.fromarray(np.clip(o,0,255).astype('uint8')).save(sys.argv[1])
