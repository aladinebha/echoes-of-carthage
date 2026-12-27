# pics.sh <prefix> <title>...: small versions of photos, only to look at. Slowly, because the site limits how fast one asks.
cd /home/user/photos-tunis-1; P=$1; shift; i=0
for T in "$@"; do i=$((i+1)); U=$(python3 -I -c "
import hashlib,sys,urllib.parse
t=sys.argv[1].replace(' ','_');h=hashlib.md5(t.encode()).hexdigest();q=urllib.parse.quote(t)
print(f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/960px-{q}')" "$T")
curl -s -m 40 -A 'photo-reference-viewer/1.0' -o $P-$i.jpg -w "$P-$i %{http_code} %{size_download} $T\n" "$U"; sleep 3; done
