"""python3 -I day-sky.py out.png: a warm day in September: blue above, pale over the houses, a few high thin clouds. The west is in the middle, as in the dome."""
import sys, numpy as np
from PIL import Image
w,h=2048,512; hh=int(h*90/97); r=np.random.default_rng(9)
el=np.linspace(90,0,hh)[:,None]; az=np.linspace(-180,180,w,endpoint=False)[None]
def noise(sx,sy,seed):
    """soft noise that goes round without a seam"""
    q=np.random.default_rng(seed).random((sy,sx)).astype(np.float32); q=np.concatenate([q]*3,1)
    return np.asarray(Image.fromarray(q).resize((w*3,hh),Image.BICUBIC))[:,w:2*w]
top,mid,low=np.array([46,104,176.]),np.array([112,164,214.]),np.array([222,224,216.])
t=np.clip(el/90,0,1); a=np.clip(t/.32,0,1)**.62; b=np.clip((t-.25)/.75,0,1)**.8
sky=low*(1-a[...,None])+mid*a[...,None]; sky=sky*(1-b[...,None])+top*b[...,None]; sky=np.repeat(sky,w,1)
# thin clouds, drawn long by the wind, denser towards the west
n=sum(noise(9*2**k,14*2**k,k+3)*.55**k for k in range(6))/sum(.55**k for k in range(6))
m=sum(noise(5*2**k,3*2**k,k+30)*.5**k for k in range(4))/sum(.5**k for k in range(4))
c=np.clip((n-.5)*4.2,0,1)*np.clip((m-.46)*5,0,1)*np.exp(-((el-30)/24)**2)
# small heaps low over the city
p=sum(noise(26*2**k,20*2**k,k+60)*.55**k for k in range(5))/sum(.55**k for k in range(5)); g=np.clip((p-.53)*7,0,1)*np.exp(-((el-9)/5)**2)*np.clip((noise(7,2,91)-.45)*4,0,1)
k=np.clip(c*.7+g*.8,0,1)[...,None]; light=np.array([255,250,240.])*(.93+.07*np.clip(p[...,None]*1.6,0,1)); sky=sky*(1-k)+light*k
# the glare round the sun: south-west, 52 degrees up. The middle of the picture is the west, south lies to one side of it
sa,se=float(sys.argv[2]) if len(sys.argv)>2 else 42.,52.
d=np.degrees(np.arccos(np.clip(np.sin(np.radians(el))*np.sin(np.radians(se))+np.cos(np.radians(el))*np.cos(np.radians(se))*np.cos(np.radians(az-sa)),-1,1)))
s=(np.exp(-(d/1.6)**2)*1.0+np.exp(-d/9)*.55+np.exp(-d/34)*.18)[...,None]; sky=sky+(np.array([255,250,232.])-sky)*np.clip(s,0,1)
full=np.concatenate([sky,np.repeat(sky[-1:],h-hh,0)*np.linspace(.97,.7,h-hh)[:,None,None]],0)+r.random((h,w,1))*1.4-.7
Image.fromarray(np.clip(full,0,255).astype(np.uint8)).save(sys.argv[1])
