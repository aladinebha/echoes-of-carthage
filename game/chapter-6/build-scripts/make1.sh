# bash make1.sh <new folder> [lab]: the whole first chapter, checked
python3 -I /root/r32scripts/echo10/build1.py $1 /tmp/f8 ${2:-/tmp/lab1o} && cd /root/retro32 && node tools/src/retro32.ts check $1 2>&1 | tail -40 | cut -c1-600
