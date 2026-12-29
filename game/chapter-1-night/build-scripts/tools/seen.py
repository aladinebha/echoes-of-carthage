"""python3 -I seen.py <output of `say view state` lines>: is the player in the picture, and how near is the camera?"""
import json,sys
n=out=near=0
for l in open(sys.argv[1]):
    k=l.split(' ',1)
    try: d=json.loads(k[1])
    except Exception: print(l[:300].rstrip()); continue
    v=d['view'].replace(',','').split()
    if len(v)<10: print(k[0],d); continue
    far=float(v[0]); hx,hy,hd,fx,fy,fd=(int(float(v[i])) for i in(3,4,5,7,8,9)); bad=not(0<hx<960 and 0<hy<540 and hd>0); n+=1; out+=bad; near+=far<2.2
    if bad or far<2.2 or '-v' in sys.argv: print(k[0],d['view'],'|',d['state'][:100],'<<<' if bad else '')
print(n,'moments; head out of the picture:',out,'; nearer than 2.2 m:',near)
