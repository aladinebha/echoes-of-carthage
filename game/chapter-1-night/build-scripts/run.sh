# bash run.sh <name> '<steps>' [var=value …]: like g.sh, for the avenue and the later places, without a copy left behind
N=$1; ST=$2; shift 2; D=/tmp/gy/p-$N-$RANDOM; cd /root/r32scripts/night
python3 build.py $D ${LABP:-$(cat /tmp/lab.dir)} ${SCENES:-avenue} > /tmp/gy/$N.build 2>&1 || { tail -5 /tmp/gy/$N.build; exit 1; }
python3 - "$D" "${SIZE:-640x360}" "$@" <<'PY'
import json,sys
d,size,*v=sys.argv[1:]; p=d+'/project.json'; j=json.load(open(p)); w,h=map(int,size.split('x')); j['settings']['render3d'].update(internalWidth=w,internalHeight=h)
for q in v:
    k,x=q.split('=',1); a=next(a for a in j['variables'] if a['id']==k); a['start']=float(x) if not isinstance(a['start'],(str,bool)) else x
json.dump(j,open(p,'w'))
PY
if [ -n "$BARE" ]; then python3 bare.py $D; fi
O=/tmp/gy/out-$N; mkdir -p $O; rm -f $O/*.png; timeout ${T:-280} node fight.ts $D "$ST" $O 2>&1 | tail -${L:-60}
ls $O/*.png > /dev/null 2>&1 && python3 -I sheet.py /tmp/gy/$N.jpg ${COLS:-4} $O/*.png
find $D -type f -delete; find $D -depth -type d -empty -delete; true
