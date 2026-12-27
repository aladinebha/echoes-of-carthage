import json,urllib.request,urllib.parse
q='''[out:json][timeout:60];(way(36.7975,10.1735,36.8025,10.1925)[building];relation(36.7975,10.1735,36.8025,10.1925)[building];way(36.7975,10.1735,36.8025,10.1925)[highway];way(36.7975,10.1735,36.8025,10.1925)[railway];node(36.7975,10.1735,36.8025,10.1925)[~"^(shop|amenity|tourism|railway|historic|natural|leisure|office|name)$"~"."];way(36.7975,10.1735,36.8025,10.1925)[~"^(leisure|landuse|tourism|amenity|historic|natural)$"~"."];);out tags geom;'''
r=urllib.request.Request('https://overpass-api.de/api/interpreter',data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'map-reader/1.0'})
b=urllib.request.urlopen(r,timeout=90).read(); open('/home/user/photos-tunis-1/osm.json','wb').write(b)
d=json.loads(b)['elements'];print(len(d))
from collections import Counter
print(Counter((e['type'],next((k for k in('building','highway','railway','shop','amenity','natural','tourism') if k in e.get('tags',{})),'?')) for e in d))
for e in d:
    t=e.get('tags',{})
    if e['type']=='way' and ('railway' in t or 'Bourguiba' in t.get('name','')): print(t.get('railway'),t.get('name'),t.get('highway'),t.get('ref'),[(round(p['lat'],5),round(p['lon'],5)) for p in (e['geometry'][0],e['geometry'][-1])])
