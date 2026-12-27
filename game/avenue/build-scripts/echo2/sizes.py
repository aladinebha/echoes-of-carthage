import json,sys,os,struct
f=sys.argv[1]; pj=json.load(open(f+'/project.json')) if os.path.exists(f+'/project.json') else None
import glob
tot=0;rows=[]
for p in glob.glob(f+'/**/*.png',recursive=True):
    b=open(p,'rb').read(32);w,h=struct.unpack('>II',b[16:24]);tot+=w*h;rows.append((w*h,os.path.getsize(p),w,h,os.path.relpath(p,f)))
rows.sort(reverse=True)
for r in rows[:int(sys.argv[2]) if len(sys.argv)>2 else 40]: print(r)
print('pictures',len(rows),'million pixels',round(tot/1e6,1),'bytes',sum(r[1] for r in rows))
g=[(os.path.getsize(p),os.path.relpath(p,f)) for p in glob.glob(f+'/**/*.glb',recursive=True)];g.sort(reverse=True);print('meshes',sum(x[0] for x in g));print(g[:14])
