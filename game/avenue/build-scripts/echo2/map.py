"""The avenue of the map in metres: x along it (west 0 to east), y across it (north +)."""
import xml.etree.ElementTree as E,math,json,sys
r=E.parse('/home/user/photos-tunis-1/osm-main.xml').getroot()
N={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in r.iter('node')}
tags=lambda e:{t.get('k'):t.get('v') for t in e.findall('tag')}
W=[(w.get('id'),tags(w),[N[x.get('ref')] for x in w.findall('nd') if x.get('ref') in N]) for w in r.iter('way')]
av=[p for i,t,g in W if ('ourguiba' in ' '.join(t.values()) or 'بورقيبة' in ' '.join(t.values())) and 'highway' in t for p in g]
la0=sum(p[0] for p in av)/len(av); kx=111320*math.cos(math.radians(la0)); ky=110950
lo0=min(p[1] for p in av)
P=[((p[1]-lo0)*kx,(p[0]-la0)*ky) for p in av]
mx=sum(p[0] for p in P)/len(P);my=sum(p[1] for p in P)/len(P)
a=.5*math.atan2(2*sum((x-mx)*(y-my) for x,y in P),sum((x-mx)**2-(y-my)**2 for x,y in P))
def f(p):
    x=(p[1]-lo0)*kx-mx;y=(p[0]-la0)*ky-my
    return (round(x*math.cos(a)+y*math.sin(a)+mx,1),round(-x*math.sin(a)+y*math.cos(a),1))
print('angle',math.degrees(a),'points',len(P))
def box(g):
    q=[f(p) for p in g];return min(x for x,_ in q),max(x for x,_ in q),min(y for _,y in q),max(y for _,y in q)
if __name__=='__main__':
    for i,t,g in W:
        b=box(g)
        if ('ourguiba' in ' '.join(t.values()) or 'بورقيبة' in ' '.join(t.values())) or 'railway' in t: print('LINE',t.get('railway') or t.get('highway'),t.get('name'),t.get('ref'),t.get('oneway'),t.get('lanes'),b)
    rows=[]
    for i,t,g in W:
        b=box(g)
        if ('building' in t or 'leisure' in t or 'historic' in t or t.get('highway')=='pedestrian') and b[2]<60 and b[3]>-60: rows.append((b,'way',{k:v for k,v in t.items() if k in('name','building','building:levels','height','amenity','shop','tourism','leisure','historic','highway')}))
    for n in r.iter('node'):
        t=tags(n)
        if not t: continue
        x,y=f(N[n.get('id')])
        if abs(y)<48 and any(k in t for k in('shop','amenity','tourism','historic','railway','natural','office','name')): rows.append(((x,x,y,y),'node',{k:v for k,v in t.items() if k in('name','name:fr','amenity','shop','tourism','historic','railway','natural','office','cuisine')}))
    for b,k,t in sorted(rows,key=lambda r:r[0][0]):
        if t.get('natural')!='tree': print(k,b,json.dumps(t,ensure_ascii=False))
    print('trees',sorted(b[::2] for b,k,t in rows if t.get('natural')=='tree')[:80])
