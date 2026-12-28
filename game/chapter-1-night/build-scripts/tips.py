"""python3 -I tips.py [figure clip…]: how fast the tip of the bar (or a hand) goes in each blow, how far out and how high it is"""
import sys
import numpy as np
sys.path.insert(0,'/root/r32scripts/act'); sys.path.insert(0,'/root/r32scripts/night')
from figs import Source
from clips import q2m
from speeds import world,W
def blade(M,grip=True):
    if not grip: return M[:,:3,3]
    q=np.array([[-0.19257,-0.15538,-0.05691,0.96723]]); B=np.eye(4); B[:3,:3]=q2m(q)[0]; B[:3,3]=[-0.0189,0.0905,-0.0142]
    return (M@B@np.array([0,0,.86,1.0]))[:,:3]
def show(fig,clip,parts):
    s=Source(f'{W}/{fig}-moves.glb'); t,P,M=world(s,clip,60); u=1.0
    for part,g in parts:
        p=blade(M[part],g)*u; v=np.linalg.norm(np.gradient(p,axis=0),axis=1)*60; hips=P['Hips']
        f=p-hips*np.array([1,0,1]); r=np.hypot(f[:,0],f[:,2]); a=np.degrees(np.arctan2(f[:,0],f[:,2]))
        pk=v.argmax(); print(f'{fig} {clip} {part} length {t[-1]:.2f} fastest at {t[pk]:.2f} ({v[pk]:.1f} m/s)')
        print('   '+' '.join(f'{t[i]:.2f}:{v[i]:.0f}/{r[i]:.1f}/{a[i]:.0f}/{p[i,1]:.1f}' for i in range(0,len(t),max(1,len(t)//24))))
if __name__=='__main__':
    print('time:speed/out/angle (left +)/height')
    if len(sys.argv)>1:
        for c in sys.argv[2:]: show(sys.argv[1],c,[('RightHand',sys.argv[1]=='youssef')]+([] if sys.argv[1]=='youssef' else [('LeftHand',False)]))
    else:
        for c in('l1','l2','l3','launch','sweep','chop','leap','thrust','air1','air2','plunge','finish','counter'): show('youssef',c,[('RightHand',True)])
