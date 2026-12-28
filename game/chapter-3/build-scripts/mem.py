"""python3 -I mem.py <project>: how much each scene needs: pictures (with their smaller copies) and meshes"""
import json,sys,os,struct
p=sys.argv[1];j=json.load(open(p+'/project.json'));A={a['id']:a for a in j['assets']};F=j['files'];size={}
def cost(id):
    if id in size: return size[id]
    a=A.get(id);f=a and F.get(a.get('source',''));c=(0,0)
    if f:
        q=f'{p}/assets/{f}.';ext=a['source'].rsplit('.')[-1];b=open(q+ext,'rb').read()
        if ext=='png': w,h=struct.unpack('>II',b[16:24]);c=(w*h*4*4/3/1e6,0)
        else: c=(0,len(b)/1e6)
    size[id]=c;return c
for s in j['scenes']:
    d=json.load(open(f'{p}/scenes/{s}.json'));ids=set()
    def walk(o):
        if isinstance(o,dict):
            for k,v in o.items():
                if k in('mesh','texture','glow','atlas') and isinstance(v,str): ids.add(v)
                else: walk(v)
        elif isinstance(o,list): [walk(v) for v in o]
    walk([e['components'] for e in d['entities']]);t=sum(cost(i)[0] for i in ids);m=sum(cost(i)[1] for i in ids);print(s,'pictures',round(t),'meshes',round(m),len(d['entities']),'things')
    if len(sys.argv)>2 and sys.argv[2]==s: print(sorted([(round(cost(i)[0]),i) for i in ids if cost(i)[0]>1],reverse=True))
