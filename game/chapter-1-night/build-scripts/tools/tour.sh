# bash tour.sh <built project> <name> <pictures> <steps between> [scene=…] [var=value …]: the test player plays a finished build, and a picture is taken every so many steps
P=$1; N=$2; C=$3; G=$4; shift 4; D=/tmp/gy/t-$N-$RANDOM; cp -rl $P $D; rm $D/project.json; cp $P/project.json $D/project.json
python3 -I - "$D" "${SIZE:-960x540}" "$@" <<'PY'
import json,sys
d,size,*v=sys.argv[1:]; p=d+'/project.json'; j=json.load(open(p)); w,h=map(int,size.split('x')); j['settings']['render3d'].update(internalWidth=w,internalHeight=h)
for q in v:
    k,x=q.split('=',1)
    if k=='scene': j['entryScene']=x; continue
    a=next(a for a in j['variables'] if a['id']==k); a['start']=float(x) if not isinstance(a['start'],(str,bool)) else x
json.dump(j,open(p,'w'))
import os
if os.environ.get('LINES'):
    for n in j['scenes']:
        f=f'{d}/scenes/{n}.json'; s=json.load(open(f)); s.setdefault('look',{}).update(output='pixels',lines=int(os.environ['LINES'])); os.remove(f); json.dump(s,open(f,'w'))
PY
S="${FIRST:-2}"; for i in $(seq -w 1 $C); do S="$S;$G;shot $N$i"; done
cd /root/r32scripts/night; O=/tmp/gy/out-$N; mkdir -p $O; rm -f $O/*.png; timeout ${T:-500} node fight.ts $D "$S" $O > /tmp/gy/$N.txt 2>&1; tail -n 2 /tmp/gy/$N.txt | cut -c1-300
python3 -I - $O $N ${COLS:-4} ${ROWS:-5} <<'PY'
import sys,glob
from PIL import Image,ImageDraw
o,n,c,r=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); F=sorted(glob.glob(o+'/*.png')); k=c*r
for s in range(0,len(F),k):
    w=1920//c; h=w*9//16; S=Image.new('RGB',(w*c,h*-(-len(F[s:s+k])//c)))
    for i,f in enumerate(F[s:s+k]):
        p=Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS); ImageDraw.Draw(p).text((4,2),f.split('/')[-1][:-4],fill=(255,255,0)); S.paste(p,(i%c*w,i//c*h))
    S.save(f'/tmp/gy/{n}-{s//k+1}.jpg',quality=86); print(f'/tmp/gy/{n}-{s//k+1}.jpg',len(F[s:s+k]))
PY
rm -r $D
