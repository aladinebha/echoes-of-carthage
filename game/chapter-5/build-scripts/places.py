"""What stands in several chapters, after photographs of the real things: used by build1.py, build2.py and build3.py once every scene is saved."""
import json,os
G7='/home/user/meshy-work/g7/'
SKIN={'limestone':{'relief':.7,'gloss':.3},'rust':{'relief':.6,'gloss':.35,'metal':.25},'metal':{'relief':.3,'gloss':.5,'metal':.4},'face':{'relief':.1,'gloss':.4},'gold':{'relief':.4,'gloss':.75,'metal':.6}}
def clock_tower(out):
    """the iron tower in place of the golden one"""
    for f in sorted(os.listdir(out+'/scenes')):
        p=f'{out}/scenes/{f}';d=json.load(open(p));old=[e for e in d['entities'] if e['components'].get('MeshRenderer',{}).get('mesh')=='clocktower']
        if not old: continue
        n=max(e['id'] for e in d['entities'])
        for e in old:
            m=e['components']['MeshRenderer'];night='glow' in m;i=d['entities'].index(e);new=[]
            for k in json.load(open(G7+'clock.json'))['made']:
                n+=1;r={'mesh':'clock-'+k,'texture':'t-'+k,'tint':m.get('tint','#ffffff'),**SKIN[k]}
                if night and k in('face','gold','rust'): r.update(glow='t-'+k,glowStrength={'face':.62,'gold':.35,'rust':.22}[k])
                new.append({**e,'id':n,'name':'Clock tower '+k,'components':{'Transform3D':{**e['components']['Transform3D'],'scale':[.98,.98,.98]},'MeshRenderer':r}})
            d['entities'][i:i+1]=new
        json.dump(d,open(p,'w'),ensure_ascii=False);print('clock tower in',d['id'])
def smaller(g,sizes):
    """pictures that are seen small are kept small: there is room for 67 million pixels"""
    import hashlib;from PIL import Image
    for a in g.j['assets']:
        s=sizes.get(a['id'])
        if not s: continue
        h=g.j['files'][a['source']];I=Image.open(f'{g.out}/assets/{h}.png')
        if I.width<=s: continue
        t=g.out+'/x.png';I.resize((s,s*I.height//I.width),Image.LANCZOS).save(t);b=open(t,'rb').read();n=hashlib.sha256(b).hexdigest()[:32];os.replace(t,f'{g.out}/assets/{n}.png');g.j['files'][a['source']]=n

def soundscape(g,airs,changes=(),lab='/tmp/labs2'):
    """our own sounds and music in place of the simple tones; every place gets its own air"""
    import shutil
    j=json.load(open(lab+'/project.json'));new={a['id']:a for a in j['assets'] if a['kind']=='sound'}
    for id,a in new.items():
        group='music' if id in('day','under','deep','battle','boy') else 'ambience' if id.startswith('air-') else None;old=next((q for q in g.j['assets'] if q['id']==id),{})
        a.update({k:v for k,v in old.items() if k in('vary',)});a.update(volume={'music':.62,'ambience':.8}.get(group,old.get('volume',.8)));group and a.update(group=group)
        g.j['assets']=[q for q in g.j['assets'] if q['id']!=id]+[a];h=j['files'][a['source']];g.j['files'][a['source']]=h;f=next(x for x in os.listdir(lab+'/assets') if x.startswith(h));shutil.copy(lab+'/assets/'+f,g.out+'/assets/'+f)
    for s,air in airs.items():
        p=f'{g.out}/scenes/{s}.json';d=json.load(open(p));e=next(e for e in d['entities'] if e['name']=='Eye')['components']['Script'];code=f"{g.out}/scripts/{e['script']}.ts";t=open(code).read()
        if "audio.ambience('air'" in t: open(code,'w').write(t.replace("audio.ambience('air'",f"audio.ambience('{air}'"))
        elif e.get('props',{}).get('air'): e['props']['air']=air;json.dump(d,open(p,'w'),ensure_ascii=False)
        else: raise SystemExit('no air in '+s)
    for id,*pairs in changes: g.swap(id,*pairs)
def notebook(g,n,pages):
    g.script('notes','/root/r32scripts/echo10/gamex/notes.ts');g.variable('pages_read','text','','Which pages of the notebook have been read')
    g.j['settings']['input']['actions']['notebook']={'keys':['KeyN'],'gamepad':['Y']};g.j['texts']['notes_new']="N: a new page in Rania's notebook"
    for f in sorted(os.listdir(g.out+'/scenes')):
        p=f'{g.out}/scenes/{f}';d=json.load(open(p))
        if d['id'] not in g.j['scenes']: continue
        d['entities'].append({'id':max(e['id'] for e in d['entities'])+1,'name':'Notebook','components':{'Script':{'script':'notes','props':{'book':f'notebook{n}','pages':pages}}}});json.dump(d,open(p,'w'),ensure_ascii=False)
