python3 -I /root/r32scripts/echo10/build3.py $1 /tmp/c1p /tmp/lab2h ${2:-/tmp/lab3e} && cd /root/retro32 && node tools/src/retro32.ts check $1 2>&1 | tail -40 | cut -c1-600
