# bash whole.sh <name> [skill] [from=value …]: the test player plays the whole chapter, from the opening to the page at the end, and says where it is every 20 seconds of play
N=$1; B=${2:-0.7}; shift 2; S=""; for i in $(seq 1 ${K:-36}); do S="$S;1200;say state time falls struck found best check"; done
T=${T:-170} L=90 SCENES="${SCENES:-avenue beneath chamber surface}" bash /root/r32scripts/night/run.sh $N "2$S" bot=$B "$@" > /tmp/gy/$N.txt 2>&1; python3 - /tmp/gy/$N.txt <<'PY'
import sys,json
for l in open(sys.argv[1]):
    k=l.split(' ',1)
    try: d=json.loads(k[1]); print(k[0],d['state'][:78],'|',round(d['time']),'s, fell',d['falls'],'struck',d['struck'],'found',d['found'],'best',d['best'])
    except Exception: print(l[:700].rstrip())
    if len(k)>1 and '"check":"over"' in k[1]: print('--- over'); break
PY
