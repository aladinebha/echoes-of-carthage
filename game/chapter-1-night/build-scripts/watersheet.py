"""python3 -I watersheet.py: the picture of a wall of standing water: deep below, thin above, and its edge is torn like the edge of a wave. n-watersheet for a long wall, n-waterdoor for one between two posts."""
import numpy as np
from PIL import Image
G8='/home/user/meshy-work/g8/'
def line(n,m,seed):
    g=np.random.default_rng(seed); v=g.random(m); a=np.arange(n)*m/n; i=a.astype(int); f=a-i; f=f*f*(3-2*f); return v[i%m]*(1-f)+v[(i+1)%m]*f
def sheet(name,w,h,m,edge,seed):
    """`m`: how many tongues the edge has along the whole width. `edge`: how much of the height they take."""
    x=np.arange(w)/w; y=1-(np.arange(h)+.5)/h; Y=np.broadcast_to(y[:,None],(h,w))
    top=1-edge*(.55*line(w,m,seed)+.3*line(w,m*3,seed+1)+.15*line(w,m*9,seed+2)); d=top[None]-Y # how far below its edge
    s=.5*line(w,m*5,seed+3)+.3*line(w,m*13,seed+4)+.2*line(w,m*31,seed+5); wob=np.stack([np.roll(s,int(14*np.sin(j/h*5+seed)+j*.05)) for j in range(h)])
    a=np.clip(d/.045,0,1)*(.44+.3*(1-Y)**1.5+.16*(wob-.5)); foam=np.exp(-np.clip(d,0,9)/.022)*np.clip(d/.008,0,1); foot=np.exp(-Y/.05)
    a=np.clip(a+.42*foam*(.4+.6*wob)+.2*foot,0,.93)
    deep,clear,white=np.array([14,58,86.]),np.array([52,142,176.]),np.array([206,236,246.]); k=np.clip(.25+.55*Y+.5*(wob-.5),0,1)[...,None]
    c=deep*(1-k)+clear*k; q=np.clip(.75*foam*(.3+.7*wob)+.3*foot*wob,0,1)[...,None]; c=c*(1-q)+white*q
    Image.fromarray(np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8),'RGBA').save(G8+name+'.png',optimize=True)
sheet('n-watersheet',1024,256,13,.34,3); sheet('n-waterdoor',256,256,3,.12,9)
