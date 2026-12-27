"""List a category / search of Wikimedia Commons: title, licence, small picture."""
import json,sys,urllib.request,urllib.parse
def q(**p):
    p.update(action='query',format='json',prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth='960')
    r=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers={'User-Agent':'photo-reference-viewer/1.0'})
    return json.load(urllib.request.urlopen(r,timeout=40))
seen={}
import time
for a in sys.argv[1:]:
    time.sleep(4)
    d=q(generator='search',gsrsearch=a,gsrnamespace=6,gsrlimit=20)
    for p in sorted(d.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
        i=p['imageinfo'][0]
        if p['title'] in seen: continue
        m=i['extmetadata']; seen[p['title']]=i.get('thumburl')
        print(a[:14],'|',p['title'],'|',m.get('DateTimeOriginal',{}).get('value','')[:22].replace('\n',' '),'|',m.get('LicenseShortName',{}).get('value',''))
old={}
try: old=json.load(open('/home/user/photos-tunis-1/list.json'))
except Exception: pass
old.update(seen); json.dump(old,open('/home/user/photos-tunis-1/list.json','w'))
