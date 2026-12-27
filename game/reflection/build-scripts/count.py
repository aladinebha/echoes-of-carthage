import json,struct,sys,collections,re
p=sys.argv[1];pr=json.load(open(p+'/project.json'));src={a['id']:a.get('source') for a in pr['assets'] if a['kind']=='mesh'};T={}
def tri(m):
    if m not in T:
        s=src.get(m) or ''
        if s.startswith('builtin') or not s: T[m]=12;return 12
        f,_,idx=s.partition('#');import os;q=[x for x in (f'/home/user/meshy-work/g4/{m}.glb',f'/home/user/meshy-work/g4/under/{m}.glb') if os.path.exists(x)]
        if not q: T[m]=9000;return 9000
        b=open(q[0],'rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);T[m]=sum(j['accessors'][q['indices']]['count']//3 for me in j['meshes'] for q in me['primitives'])
    return T[m]
s=json.load(open(p+'/scenes/main.json'));by={e['id']:e for e in s['entities']};c=collections.Counter();n=collections.Counter();over=[e['id'] for e in s['entities'] if e.get('name')=='The real city']
for e in s['entities']:
    m=e['components'].get('MeshRenderer')
    if not m: continue
    up=e
    while up.get('parent') in by: up=by[up['parent']]
    k=('over ' if up['id'] in over else 'part ' if m.get('otherSide')=='part' else 'below ')+m['mesh'];c[k]+=tri(m['mesh']);n[k]+=1
for w in('over','below','part'): print(w,sum(v for k,v in c.items() if k.startswith(w)),sum(v for k,v in n.items() if k.startswith(w)))
print([(k,v,n[k]) for k,v in c.most_common(22)])
