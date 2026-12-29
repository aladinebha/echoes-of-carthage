"""python3 fxlab.py <out.jpg> [effect …]: every effect in a dark, wet street, at five moments"""
import sys,json,os,shutil,subprocess,random
sys.path.insert(0,'/root/r32scripts/night'); import efk
out,*want=sys.argv[1:]; want=want or list(efk.EFFECTS); c='/tmp/at/fx%d'%random.randrange(10**9)
os.makedirs(c+'/scripts'); os.makedirs(c+'/scenes'); os.makedirs(c+'/assets')
E,T=efk.assets(); A=[{'id':'code','kind':'script','source':'scripts/code.ts'},{'id':'box','kind':'mesh','source':'builtin:cube'}]+E+efk.atlases(T,c)
ents=[('Camera',dict(Transform3D={'position':[0,1.7,5.2],'rotation':[-.05,0,0,.9987]},Camera3D={'fovY':50})),
 ('Sun',dict(Transform3D={},Light={'kind':'sun','color':'#606c88'})),('Lamp',dict(Transform3D={'position':[2,3.4,-1.5]},Light={'kind':'lamp','color':'#ffc890','range':12,'intensity':1.6})),
 ('Floor',dict(Transform3D={'position':[0,-.5,0],'scale':[40,1,40]},MeshRenderer={'mesh':'box','tint':'#4a4a50'})),
 ('Man',dict(Transform3D={'position':[-1.6,.88,-.6],'scale':[.5,1.76,.35]},MeshRenderer={'mesh':'box','tint':'#7a6a5c'})),
 ('Wall',dict(Transform3D={'position':[0,2,-7],'scale':[30,5,1]},MeshRenderer={'mesh':'box','tint':'#5a5048'})),('Script',dict(Transform3D={},Script={'script':'code'}))]
at={k:[0,.02,0] for k in ('fall-apart','echo-step','mouth','quake','ember','climb','splash','kick-up','awakens')}
COL={'hit-light':'#ffe0b0','hit-heavy':'#ffd8a8'}
code="import { Behavior, world } from 'retro32';\nconst W: [string, number, string][] = "+json.dumps([['fx-'+k,at.get(k,[0,1.2,0])[1],COL.get(k,'#ffffff')] for k in want])+";\nexport default class Lab extends Behavior {\n  t = -1;\n  override onUpdate(): void {\n    this.t++;\n    const e = W[this.t / 130];\n    if (e) world.effect(e[0], { x: 0, y: e[1], z: 0 }, { color: e[2] });\n  }\n}\n"
open(c+'/scripts/code.ts','w').write(code)
json.dump({'id':'a','name':'A','environment':{'clearColor':'#0c1020','fogColor':'#1a1c30','fogNear':10,'fogFar':90,'wet':{'height':0,'strength':.8,'puddles':.5,'streaks':.3,'ripples':.1}},'entities':[{'id':i+1,'name':n,'components':k} for i,(n,k) in enumerate(ents)]},open(c+'/scenes/a.json','w'))
json.dump({'schemaVersion':2,'engineVersion':'0.1.0','id':'fxlab','name':'Effects','kind':'3d','settings':{'simulation':{'fixedStepHz':60,'seed':1},'render3d':{'internalWidth':640,'internalHeight':400},'look':{'preset':'modern','output':'pixels','lines':400,'glow':1.0,'glowThreshold':.75,'glowSize':.05}},'assets':A,'files':efk.files,'entryScene':'a','scenes':['a']},open(c+'/project.json','w'))
r=subprocess.run(['node','/root/r32scripts/night/tools/fxlab.ts',c,c+'/pics',str(len(want))],capture_output=True,text=True,timeout=500); print((r.stdout+r.stderr)[-1500:])
from PIL import Image
P=[[Image.open(f'{c}/pics/{i}-{m}.png').convert('RGB') for m in (3,8,16,28,46)] for i in range(len(want))]; w,h=P[0][0].size; c0=(int(w*.25),int(h*.23),int(w*.75),int(h*.78)); print(w,h); w,h=(c0[2]-c0[0])*5//8,(c0[3]-c0[1])*5//8
S=Image.new('RGB',(w*5,h*len(P)))
for y,row in enumerate(P):
    for x,p in enumerate(row): S.paste(p.crop(c0).resize((w,h),Image.LANCZOS),(x*w,y*h))
S.save(out,quality=88); print(out,S.size)
