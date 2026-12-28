# bash make2.sh <new folder> [lab]: the whole second chapter, checked
python3 -I /root/r32scripts/echo10/build2.py $1 /tmp/c1p ${2:-/tmp/lab2c} && cd /root/retro32 && node tools/src/retro32.ts check $1 2>&1 | tail -40 | cut -c1-600
