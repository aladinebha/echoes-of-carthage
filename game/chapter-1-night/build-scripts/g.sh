# [SCENES='avenue'] bash g.sh <name> '<steps>' [var=value …]: builds the gym (or other scenes) anew, plays the steps, makes one sheet of the pictures
export PART=${PART:-1} # a test may lack Tunisian lines: they are heard in English
N=$1; ST=$2; shift 2; D=/tmp/gy/$N-$RANDOM$RANDOM; mkdir -p /tmp/gy; cd /root/r32scripts/night
python3 build.py $D ${LABP:-$(cat /tmp/lab.dir)} ${SCENES:-gym} > /tmp/gy/$N.build 2>&1 || { tail -5 /tmp/gy/$N.build; exit 1; }
python3 - "$D" "${SIZE:-640x360}" "$@" <<'PY'
import json,sys
d,size,*v=sys.argv[1:]; p=d+'/project.json'; j=json.load(open(p)); w,h=map(int,size.split('x')); j['settings']['render3d'].update(internalWidth=w,internalHeight=h)
for q in v:
    k,x=q.split('=',1); a=next(a for a in j['variables'] if a['id']==k); a['start']=float(x) if not isinstance(a['start'],(str,bool)) else x
json.dump(j,open(p,'w'))
PY
O=/tmp/gy/out-$N; mkdir -p $O; rm -f $O/*.png; timeout ${T:-280} node fight.ts $D "$ST" $O 2>&1 | tail -${L:-60}
ls $O/*.png > /dev/null 2>&1 && python3 -I sheet.py /tmp/gy/$N.jpg ${COLS:-4} $O/*.png; mv $D /tmp/gy/last-$N-$RANDOM 2>/dev/null; true
