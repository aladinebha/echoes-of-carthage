python3 -I /root/r32scripts/echo10/build6.py $1 /tmp/c1z /tmp/lab2o ${2:-/tmp/lab6g} && cd /root/retro32 && node tools/src/retro32.ts check $1 2>&1 | tail -40 | cut -c1-600
