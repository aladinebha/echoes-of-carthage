"""python3 -I glow.py <name>: what shines of a figure: its reddest and its brightest parts"""
import sys,numpy as np
from PIL import Image
n=sys.argv[1];a=np.asarray(Image.open(f'/home/user/meshy-work/game/{n}.png').convert('RGB').resize((512,512))).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
k=np.clip((r-1.5*np.maximum(g,b)-20)/60,0,1);o=a*k[...,None]*1.3;Image.fromarray(np.clip(o,0,255).astype('uint8')).save(f'/home/user/meshy-work/g7/{n}-glow.png');print(k.mean())
