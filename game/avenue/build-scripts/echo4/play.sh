# play.sh <project> <out> <what…>
cd /root/r32scripts/echo1; P=$1; O=$2; shift 2; for w in "$@"; do (timeout 280 node shots.ts $P $O $w > $O-$w.log 2>&1) & done; wait
for w in "$@"; do echo "== $w"; tail -n 14 $O-$w.log | cut -c1-900; done
cat > /tmp/sh2.py <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1])); im=[Image.open(x).convert('RGB').crop((0,60,640,420)) for x in f]; c=3
s=Image.new('RGB',(640*c,360*((len(im)+c-1)//c)))
for i,m in enumerate(im): s.paste(m,(i%c*640,i//c*360))
s.save(sys.argv[2],quality=85); print(len(f))
P
for w in "$@"; do ls $O/ | grep -q . || continue; k=$(echo $w | sed 's/film/f/;s/walk/w/;s/run/r/'); python3 /tmp/sh2.py "$O/$k-*.png" $O-$w.jpg; done
