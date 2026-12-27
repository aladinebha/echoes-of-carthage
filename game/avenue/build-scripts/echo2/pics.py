"""pics.py <prefix> <title>...: small versions of photos, only to look at; as slowly as the site asks."""
import hashlib,sys,urllib.parse,urllib.request,urllib.error,time
t0=time.time()
for i,t in enumerate(sys.argv[2:],1):
    t=t.replace(' ','_');h=hashlib.md5(t.encode()).hexdigest();q=urllib.parse.quote(t)
    u=f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/960px-{q}'
    for k in range(5):
        if time.time()-t0>105: print('time over at',t);sys.exit()
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'photo-reference-viewer/1.0'}),timeout=30).read();open(f'/home/user/photos-tunis-1/{sys.argv[1]}-{i}.jpg','wb').write(b);print(i,len(b),t);break
        except urllib.error.HTTPError as e:
            if e.code!=429: print(i,e.code,t);break
            time.sleep(min(20,max(4,int(e.headers.get('retry-after') or 0))))
    else: print(i,'refused',t)
    time.sleep(2)
