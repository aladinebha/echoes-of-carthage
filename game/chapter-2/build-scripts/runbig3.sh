# bash run.sh <project> <name of the steps> <scene> [variables…]: plays one part and leaves its pictures in /tmp/k10/<name>
P=$1; N=$2; S=$3; shift 3; D=/tmp/at/$N-$RANDOM; mkdir -p /tmp/at; cd /root/r32scripts/echo10; python3 -I atbig.py $P $S $D "$@" && timeout ${T:-280} node play.ts $D $S t3/$N.txt /tmp/k10/$N > /tmp/k10-$N.txt 2>&1; tail -${L:-70} /tmp/k10-$N.txt
