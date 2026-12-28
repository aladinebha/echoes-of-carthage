"""python3 -I views.py <project> <scene> <out folder> 'ex,ey,ez,tx,ty,tz[,fov]' …: pictures of a scene from given places, without anybody playing"""
import json,os,shutil,sys,subprocess,random
p,s,o,*V=sys.argv[1:];c='/tmp/at/v%d'%random.randrange(10**9);os.makedirs('/tmp/at',exist_ok=True);shutil.copytree(p,c,copy_function=os.link);j=json.load(open(p+'/project.json'));j['entryScene']=s;j['settings']['render3d'].update(internalWidth=960,internalHeight=540)
f=f'{c}/scenes/{s}.json';d=json.load(open(f));d['look'].pop('lines',None);d['look']['output']='pixels';d['look']['lines']=540;cam=next(e for e in d['entities'] if 'Camera3D' in e['components']);T=[[float(q) for q in v.split(',')]+[56]*(v.count(',')<6) for v in V]
for e in d['entities']:
    if 'Script' in e['components']: del e['components']['Script']
NO=os.environ.get('LESS');d['entities']=[e for e in d['entities'] if not NO or not any(k in e['components'] for k in('AnimationPlayer',)) and not e.get('parent')];cam['components']['Camera3D'].pop('follow',None);n=max(e['id'] for e in d['entities'])+1;d['entities'].append({'id':n,'name':'Viewer','components':{'Transform3D':{'position':[0,0,0]},'Script':{'script':'viewer'}}});cam['components']['Camera3D'].update(follow=n,offset=[0,0,0],lookOffset=[0,0,0])
code="import { Behavior, vars, world } from 'retro32';\nconst V = "+json.dumps(T)+";\nexport default class Viewer extends Behavior {\n  t = 0;\n  onUpdate(dt: number): void {\n    vars.set('busy', 1);\n    this.t += dt;\n    const v = V[Math.min(V.length - 1, Math.floor(this.t))]!;\n    const [me, c] = [this.entity.transform3D, world.find('Camera')?.camera3D];\n    if (!me || !c) return;\n    [me.x, me.y, me.z] = [v[3]!, v[4]!, v[5]!];\n    [c.offsetX, c.offsetY, c.offsetZ] = [v[0]! - v[3]!, v[1]! - v[4]!, v[2]! - v[5]!];\n    c.fovY = v[6]! * 0.01745;\n  }\n}\n"
code=code.replace('Math.min(V.length - 1, Math.floor(this.t))','pick(this.t)').replace('export default','/** The view of this second. */\nfunction pick(t: number): number {\n  let i = 0;\n  while (i + 1 < V.length && t >= i + 1) i += 1;\n  return i;\n}\nexport default')
open(c+'/scripts/viewer.ts','w').write(code);j['assets'].append({'id':'viewer','kind':'script','source':'scripts/viewer.ts'})
j['cinematics']=[]
if not any(v['id']=='busy' for v in j['variables']): j['variables'].append({'id':'busy','type':'number','start':0,'label':'x'})
for q,w in((f,d),(c+'/project.json',j)): os.remove(q);json.dump(w,open(q,'w'))
os.makedirs(o,exist_ok=True);r=subprocess.run(['node','/root/r32scripts/echo10/views.ts',c,s,o,str(len(V))],capture_output=True,text=True,timeout=500);print(r.stdout[-900:],r.stderr[-600:])
shutil.rmtree(c)
subprocess.run(['python3','-I','/root/r32scripts/echo10/sheet.py',o+'.jpg','2']+[f'{o}/{s}-{i}.png' for i in range(len(V))])
