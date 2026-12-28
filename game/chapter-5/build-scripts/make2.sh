# bash make2.sh <new folder> [lab]: the whole second chapter, checked
python3 -I /root/r32scripts/echo10/build2.py $1 /tmp/c1z ${2:-/tmp/lab2o} && cd /root/retro32 && node tools/src/retro32.ts check $1 2>&1 | tail -40 | cut -c1-600
