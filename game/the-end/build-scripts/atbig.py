"""python3 -I at.py <project> <scene> <new folder> [variable=value …] [Youssef=x,y,z]: a copy that begins there, for tests"""
import json,os,shutil,sys
p,s,o,*a=sys.argv[1:];p=os.path.abspath(p);shutil.copytree(p,o,copy_function=os.link);j=json.load(open(p+'/project.json'));j['entryScene']=s
for q in a:
    k,v=q.split('=')
    if k=='Youssef':
        f=f'{o}/scenes/{s}.json';d=json.load(open(f));at=[float(x) for x in v.split(',')]
        for e in d['entities']:
            if e['name'] in('Youssef','Eye') and not e.get('parent'): e['components']['Transform3D']['position']=at
        os.remove(f);json.dump(d,open(f,'w'));continue
    w=next(x for x in j['variables'] if x['id']==k);w['start']={'true':True,'false':False}.get(v,v if w['type']=='text' else (float(v) if v not in('true','false') else None))
j['settings']['render3d'].update(internalWidth=1280,internalHeight=720)
for f in os.listdir(o+'/scenes'):
    f=o+'/scenes/'+f;d=json.load(open(f));d['look']['lines']=720;os.remove(f);json.dump(d,open(f,'w'))
os.remove(o+'/project.json');json.dump(j,open(o+'/project.json','w'))
