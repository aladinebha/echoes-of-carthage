"""The pictures of the street in the sizes that the project has room for."""
from PIL import Image
import os
G='/home/user/meshy-work/g4/'
for n,w in(('cathedral',1536),('theatre',1536),('theatre-glow',512),('citadis-glow',512),('concrete',512)):
    a=Image.open(G+n+'.png')
    if a.width>w: a.convert('RGB').resize((w,int(a.height*w/a.width)),Image.LANCZOS).save(G+n+'.png');print(n,w,os.path.getsize(G+n+'.png')//1024,'KB')
