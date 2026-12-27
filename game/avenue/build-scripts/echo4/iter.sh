cd /root/r32scripts/echo1; node final.ts $1 2>&1 | cut -c1-1600 | tail -${2:-8}
