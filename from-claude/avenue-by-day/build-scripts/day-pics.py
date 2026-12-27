"""Pictures for the day: lighter plaster, blue doors, warmer stone. From g4/<name>.png to g4/day/<name>.png"""
import numpy as np
from PIL import Image
G='/home/user/meshy-work/g4/'
f=lambda n:np.asarray(Image.open(G+n+'.png').convert('RGB')).astype(np.float32)/255
def save(n,a):
    im=Image.open(G+n+'.png');out=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
    # what is seen through stays so: railings, arches
    if 'A' in im.getbands(): out.putalpha(im.getchannel('A'))
    out.save(G+'day/'+n+'.png')
def lum(a): return (a*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True)
def lighter(a,white,gamma,cream):
    """bright parts become lime-washed; dark ones, windows and joints, stay"""
    l=lum(a);k=np.clip((l-.2)/.35,0,1);k=k*k*(3-2*k);b=np.power(np.maximum(a,1e-4),gamma);c=lum(b)*np.array(cream,np.float32);return a*(1-k)+(b*(1-white)+c*white)*k
def blue(a):
    """green doors and shutters turn blue"""
    r,g,b=a[...,0],a[...,1],a[...,2];k=np.clip((g-np.maximum(r,b*.98))*14,0,1)[...,None];l=lum(a);return a*(1-k)+np.clip(l*np.array([.42,.95,1.9],np.float32),0,1)*k
save('houses',lighter(blue(f('houses')),0.6,.6,[1.03,1.,.93]))
save('walls',lighter(blue(f('walls')),0.6,.6,[1.03,1.,.93]))
save('bands',lighter(f('bands'),.4,.72,[1.02,1.,.94]))
save('cathedral',lighter(f('cathedral'),.3,.72,[1.05,1.,.88])); save('theatre',lighter(f('theatre'),.45,.68,[1.03,1.,.94]))
p=f('paving');save('paving',np.power(p,.88)*np.array([1.05,1.,.92],np.float32))
g=Image.open(G+'green.png');a=np.asarray(g.convert('RGBA')).astype(np.float32)/255;c=np.power(a[...,:3],.74)*np.array([1.0,1.03,.9],np.float32);Image.fromarray((np.clip(np.concatenate([c,a[...,3:]],-1),0,1)*255).astype(np.uint8)).save(G+'day/green.png')
