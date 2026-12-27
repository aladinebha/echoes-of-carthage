"""python3 -I fight.py <joined project> <evening project>: puts the first fight and the three at the steps into the scene `reflection`, in place."""
import json,shutil,sys,hashlib,copy,math,os
J,O=sys.argv[1:3];HERE=os.path.dirname(os.path.abspath(__file__));G='/home/user/meshy-work/g7/'
g=json.load(open(J+'/project.json'));o=json.load(open(O+'/project.json'));p=J+'/scenes/reflection.json';s=json.load(open(p));m=json.load(open(O+'/scenes/main.json'))['entities']
have={a['id'] for a in g['assets']};oa={a['id']:a for a in o['assets']}
for i in('bar','bar-image-0','silt','silt-image-0','silt-glow','slash','thud','clang','take','hurt','rush','grunt','wake','slam','stomp','growl','sink','toll','battle'):
    assert i not in have,i
    a=copy.deepcopy(oa[i]);g['assets'].append(a);f=o['files'].get(a['source'])
    if f: g['files'][a['source']]=f;e=os.path.splitext(a['source'])[1];shutil.copy(f'{O}/assets/{f}{e}',f'{J}/assets/{f}{e}')
for i in('fence','key'):
    b=open(G+i+'.glb','rb').read();h=hashlib.sha256(b).hexdigest()[:32];open(f'{J}/assets/{h}.glb','wb').write(b);g['files'][f'assets/{i}.glb']=h;g['assets'].append({'id':i,'kind':'mesh','source':f'assets/{i}.glb'})
g['assets'].append({'id':'silt-walks','kind':'script','source':'scripts/silt.ts'})
for f in('ref-walker','ref-eye','silt'): shutil.copy(f'{HERE}/game/{f}.ts',f'{J}/scripts/{f}.ts')
g['variables']+=[{'id':i,'type':t,'start':v,'label':l} for i,t,v,l in(('beat','number',0,'0 no bar, 1 bar, 2 it comes, 3 fight, 4 it is down, 5 key'),('hands','number',0,'The button: 0 look up, 1 pull the bar, 2 strike, 3 other'),('hurts','number',0,'How often he was hit'),('blow','number',0,'1 when somebody has hit him'),('struck','number',0,'The number of the creature that he has hit'),('chase','number',0,'1 when the three come after him on the square'),('tries','number',0,'How often he began again'),('safe','bool',False,'Nobody can hit him now'),('key','bool',False,'He has the house key'))]
g['texts'].update(ref_loose='E: pull the bar loose',ref_fight='E: strike     Shift: step aside',ref_key='E: take the key')
E=s['entities'];n=max(e['id'] for e in E)
def add(name,parent=None,**c):
    global n;n+=1;E.append({'id':n,'name':name,**({'parent':parent} if parent else {}),'components':c});return n
def by(es,name): return [e for e in es if e['name']==name][0]
def under(es,i):
    r=[i];k=0
    while k<len(r): r+=[e['id'] for e in es if e.get('parent')==r[k]];k+=1
    return set(r)
# Youssef: the moves of the evening, and the bar in his hand
hero,old=by(E,'Youssef'),by(m,'Youssef');clips,more=hero['components']['AnimationPlayer']['clips'],old['components']['AnimationPlayer']['clips']
for a,b in(('guard','idle'),('heavy','heavy'),('hit','hit'),('dodge','dodge'),('pick','pick')): clips[a]=more[b]
mine=under(E,hero['id']);hand=[e for e in E if e['id'] in mine and e['name']=='RightHand'][0]['id'];bar=copy.deepcopy(by(m,'Bar'));n+=1;bar.update(id=n,parent=hand);E.append(bar)
# the fence across the promenade, its middle panel with the loose bar
Z=383;half=math.sin(math.pi/4)
for i,(x,a) in enumerate(((-2.42,.03),(2.42,-.05))): add(f'Fence {i+1}',Transform3D={'position':[x,0,Z],'rotation':[0,math.sin(a/2),0,math.cos(a/2)]},MeshRenderer={'mesh':'fence','texture':'t-metal','tint':'#8d93a8'})
gate=add('Loose panel',Transform3D={'position':[0,0,Z]},AnimationPlayer={'clip':'stand','clips':{'stand':{'duration':1,'tracks':[{'target':'Panel','property':'rotation.x','keys':[[0,0]]}]},'fall':{'duration':1,'loop':False,'tracks':[{'target':'Panel','property':'rotation.x','keys':[[0,0],[.25,-.12],[.62,-1.5],[.74,-1.4],[.86,-1.5],[1,-1.5]]}]}}})
add('Panel',gate,Transform3D={'position':[0,.02,0]},MeshRenderer={'mesh':'fence','texture':'t-metal','tint':'#8d93a8'})
add('Bar in the fence',Transform3D={'position':[-.17,.25,Z+.03],'rotation':[-half,0,0,half]},MeshRenderer={'mesh':'bar','texture':'bar-image-0'})
add('Fence wall',Transform3D={'position':[0,1,Z]},Collider3D={'shape':'box','size':[7.6,2,.3]})
add('Light at the fence',Transform3D={'position':[.4,2.2,Z+1.4]},Light={'kind':'lamp','color':'#ffc58a','range':6,'intensity':.8})
# the four of them: one in the fight, three on the square
silt=by(m,'Siltbound');body=[e for e in m if e['id'] in under(m,silt['id'])]
for k,(x,z,pace) in enumerate(((-.6,373.5,1.05),(-12.5,311,1.5),(-11.5,298.5,1.6),(-1.8,313,1.75))):
    new={e['id']:n+1+i for i,e in enumerate(body)};n+=len(body)
    for e in body:
        e=copy.deepcopy(e);e['id']=new[e['id']]
        if e.get('parent') in new: e['parent']=new[e['parent']]
        if e['name']=='Siltbound': e['name']=f'Siltbound {k+1}';e['components']['Transform3D']['position']=[x,-3,z];e['components']['Script']={'script':'silt-walks','props':{'pace':pace,'number':k+1}}
        E.append(e)
for i in('Drops','Sparks'): e=copy.deepcopy(by(m,i));n+=1;e['id']=n;e['components']['Transform3D']['position']=[0,.1,300];E.append(e)
key=add('Key',Transform3D={'position':[0,-5,373],'scale':[1.6,1.6,1.6]},MeshRenderer={'mesh':'key','texture':'t-metal','tint':'#b9ad8c','glow':'t-metal','glowStrength':.1})
add('Light of the key',key,Transform3D={'position':[0,.2,.12]},Light={'kind':'lamp','color':'#ffcf80','range':2.6,'intensity':1.3})
add('After the fight',Transform3D={'position':[0,.06,372]})
json.dump(s,open(p,'w'),ensure_ascii=False)
c=json.load(open(J+'/cinematics/under.json'));c.pop('opens',None);json.dump(c,open(J+'/cinematics/under.json','w'))
json.dump(g,open(J+'/project.json','w'),ensure_ascii=False,indent=1)
print('entities',len(E),'scene',os.path.getsize(p)//1024,'KB')
