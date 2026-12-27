"""Turns the models of round three into meshes with pictures for the street: cars, crystals out of the ground and the wall, roots round a post, debris."""
import json,struct,io,sys
import numpy as np
from PIL import Image
sys.path.insert(0,'/root/r32scripts/echo3')
exec(open('/root/r32scripts/echo3/mesh.py').read().split("if __name__")[0]) if False else None
def glb(p):
    d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];return j,b
for n in 'car3 taxi3 burst wallburst rootpost debris'.split():
    p=open(f'/home/user/meshy-work/av/{n}-project.txt').read().strip()+'/model/model.glb';j,b=glb(p)
    print(n,[ (m.get('name'),{k:v for k,v in m.items() if k!='name'}) for m in j['materials']][:1],[ (i.get('mimeType')) for i in j['images']]);print([(a['count'],a.get('min'),a.get('max')) for a in j['accessors']][:5], j.get('nodes'))
