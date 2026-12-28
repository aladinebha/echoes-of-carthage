# bash lab.sh: makes the lab anew (figures, rooms, sounds) after something has been modelled, and remembers where it is
N=/tmp/nl-$RANDOM$RANDOM; cd /root/r32scripts/night; node nightlab.ts $N lab1.json 2>&1 | tail -1 | cut -c1-120; echo $N > /tmp/lab.dir
