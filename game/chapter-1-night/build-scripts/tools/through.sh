# bash through.sh <built project> <name> [scene=…] [var=value …]: the test player plays a build that is there already, from the opening (or from this scene) to the last page
P=$1; N=$2; shift 2; D=/tmp/gy/t-$N-$RANDOM; cp -rl $P $D; rm $D/project.json; cp $P/project.json $D/project.json
python3 -I - "$D" "$@" <<'PY'
import json,sys
d,*v=sys.argv[1:]; p=d+'/project.json'; j=json.load(open(p))
for q in v:
    k,x=q.split('=',1)
    if k=='scene': j['entryScene']=x; continue
    a=next(a for a in j['variables'] if a['id']==k); a['start']=float(x) if not isinstance(a['start'],(str,bool)) else x
json.dump(j,open(p,'w'))
PY
S="2"; for i in $(seq 1 ${K:-40}); do S="$S;1200;say view state time falls struck found best check"; done
cd /root/r32scripts/night; mkdir -p /tmp/gy/out-$N; timeout ${T:-500} node fight.ts $D "$S" /tmp/gy/out-$N > /tmp/gy/$N.txt 2>&1
python3 -I - /tmp/gy/$N.txt <<'PY'
import sys,json
for l in open(sys.argv[1]):
    k=l.split(' ',1)
    try: d=json.loads(k[1]); print(k[0],d['state'][:84],'|',round(d['time']),'s, fell',d['falls'],'struck',d['struck'],'found',d['found'],'best',d['best'],'|',d['view'].split(',')[0])
    except Exception: print(l[:700].rstrip())
    if len(k)>1 and '"check":"over"' in k[1]: print('--- over'); break
PY
rm -r $D
