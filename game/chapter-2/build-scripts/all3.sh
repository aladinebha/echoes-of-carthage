# bash all3.sh <project> <scene …>: plays the parts at the same time, at most three together
P=$1; shift; cd /root/r32scripts/echo10
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c 'bash run3.sh '$P' {} {} > /tmp/o-{}.txt 2>&1'
for a in "$@"; do echo "== $a"; grep -v "^   [a-z-]*: " /tmp/o-$a.txt | cut -c1-330; done
