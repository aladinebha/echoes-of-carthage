"""python3 -I hold.py <clip…>: where Youssef's hands, feet and hips are in a movement, in metres (forward is -z), for climbing and hanging"""
import sys
import numpy as np
sys.path.insert(0,'/root/r32scripts/act'); sys.path.insert(0,'/root/r32scripts/night')
from figs import Source
from speeds import world,W
for c in sys.argv[1:]:
    s=Source(f'{W}/youssef-moves.glb'); t,P,M=world(s,c,60); print(c,t[-1])
    for i in range(0,len(t),max(1,len(t)//16)): print(f'  {t[i]:.2f}',' '.join(f"{k} {P[k][i,0]:+.2f} {P[k][i,1]:+.2f} {P[k][i,2]:+.2f} |" for k in('Hips','LeftHand','RightHand','LeftToeBase','RightToeBase','Head')))
