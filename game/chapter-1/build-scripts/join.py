"""python3 -I join.py <new folder> <avenue by day> <Reflection> <church>: one game out of the three projects. The three stay as they are."""
import json,os,shutil,sys,copy,math
out,*src=sys.argv[1:];KEYS=['day','ref','church'];SCENE={'day':{'main':'avenue'},'ref':{'main':'reflection'},'church':{'main':'church','below':'below'}}
J=[json.load(open(p+'/project.json')) for p in src];os.makedirs(out+'/scenes');os.makedirs(out+'/scripts');os.makedirs(out+'/assets')
game=copy.deepcopy(J[0]);game.update(id='echoes-of-carthage',name='Echoes of Carthage',assets=[],scenes=[],cinematics=[],variables=[],texts={},files={},entryScene='avenue')
game['publish']={'key':'echoesofcarthage','by':'returnzerohub','about':'A Saturday on the avenue in Tunis, and a puddle that should not be there. Chapter 1, unfinished. Map data © OpenStreetMap contributors.'}
have={}
def swap(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert a in s,(p,a[:80]);s=s.replace(a,b)
    open(p,'w').write(s)
for key,p,j in zip(KEYS,src,J):
    new={}
    for a in j['assets']:
        a=copy.deepcopy(a);file=j['files'].get(a.get('source','')) ;same=json.dumps({k:v for k,v in a.items() if k!='imported'},sort_keys=True)+str(file)
        if a['kind']=='script': same+=open(p+'/'+a['source']).read()
        if a['kind']=='sound' and a['id'] in have: continue
        if a['id'] in have and have[a['id']]!=same:
            old=a['id'];a['id']=f'{key}-{old}';new[old]=a['id'];source=a['source'];a['source']=source.replace('assets/',f'assets/{key}-').replace('scripts/',f'scripts/{key}-')
        else: source=a['source']
        if a['id'] in have: continue
        have[a['id']]=same;game['assets'].append(a)
        if a['kind']=='script': shutil.copy(p+'/'+source,out+'/'+a['source'])
        elif file: game['files'][a['source']]=file
    print(key,'renamed',new)
    for d,_,fs in os.walk(p+'/assets'):
        for f in fs: q=os.path.join(d,f);t=out+q[len(p):];os.makedirs(os.path.dirname(t),exist_ok=True);shutil.copy(q,t)
    game['variables']+=[v for v in j['variables'] if v['id'] not in [w['id'] for w in game['variables']]]
    for k,v in j['texts'].items(): game['texts'][f'{key}_{k}']=v
    def walk(o):
        if isinstance(o,dict): return {k:(new.get(v,v) if k in('mesh','texture','glow','atlas','script') and isinstance(v,str) else walk(v)) for k,v in o.items()}
        return [walk(v) for v in o] if isinstance(o,list) else o
    for s in j['scenes']:
        d=walk(json.load(open(f'{p}/scenes/{s}.json')));d['id']=SCENE[key][s];d['fade']={'seconds':1.4,'color':'#05060c'};game['scenes'].append(d['id']);json.dump(d,open(f"{out}/scenes/{d['id']}.json",'w'),ensure_ascii=False)
    for c in j.get('cinematics') or []:
        print('cinematic',c)
        game['cinematics'].append(c)
act=game['settings']['input']['actions'];act.pop('people',None);act['use']=J[2]['settings']['input']['actions']['use']
used={k:v for k,v in J[1]['settings']['input']['actions'].items() if k not in act and k!='overhead'};act.update(used);print('actions',{k:v for k,v in act.items()})
json.dump(game,open(out+'/project.json','w'),ensure_ascii=False,indent=1)
print(len(game['assets']),'assets',game['scenes'],[a['id'] for a in game['assets'] if a['kind']=='script'])
# -- the ways between them
os.makedirs(out+'/cinematics',exist_ok=True);c=json.load(open(src[1]+'/cinematics/under.json'));c['scene']='reflection';json.dump(c,open(out+'/cinematics/under.json','w'))
S=out+'/scripts/'
swap(S+'eye.ts',("import { audio, Behavior, input, math, texts, vars, world } from 'retro32';","import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';"),
("/** How many people there can be, for judging: the key C goes from one to the next. */\nconst CROWDS = [12, 24, 36, 0];\n","/** The puddle that should not be there: it has not rained since spring. */\nconst PUDDLE = { x: 0.9, z: 176 };\n"),
("  said = 0;\n","  /** Seconds since he has touched the water, or -1. */\n  gone = -1;\n  /** Where the camera's aim was at that moment. */\n  x = 0;\n  z = 0;\n"),("    this.said -= dt;\n",""),
("    audio.ambience('air'","    vars.set('crowd', 24);\n    vars.set('traffic', 6);\n    if (saves.exists && !world.entered) saves.forget();\n    audio.ambience('air'"),
("""    if (input.pressed('people')) {
      const now = CROWDS.indexOf(Number(vars.get('crowd')));
      vars.set('crowd', CROWDS[(now + 1) % CROWDS.length] ?? 24);
      this.said = 2.5;
    }
    const say = this.said > 0 ? texts.get('people', { n: Number(vars.get('crowd')) }) : this.since < 6 ? texts.get('walk') : this.since < 11 ? texts.get('more') : ' ';
""","""    const [dx, dz] = [hero.x - PUDDLE.x, hero.z - PUDDLE.z];
    const near = dx * dx + dz * dz < 21;
    const past = hero.z < PUDDLE.z - 9;
    if (near && this.gone < 0 && input.pressed('use')) {
      this.gone = 0;
      audio.play('drop');
      audio.play('spring', { volume: 0.8 });
      vars.set('busy', 1);
      [this.x, this.z] = [me.x, me.z];
    }
    if (this.gone >= 0) this.lean(dt, me);
    const say = this.gone >= 0 ? ' ' : near ? texts.get('day_look') : past ? texts.get('day_past') : this.since < 6 ? texts.get('day_walk') : this.since < 11 ? texts.get('day_more') : ' ';
"""),("  onUpdate(dt: number): void {\n","""  /** The camera goes over his shoulder and down to the water, until there is nothing else. */
  lean(dt: number, me: { x: number; y: number; z: number }): void {
    const camera = world.find('Camera')?.camera3D;
    const before = this.gone;
    this.gone += dt;
    const t = math.clamp(this.gone / 3, 0, 1);
    const u = t * t * (3 - 2 * t);
    // The aim lies 0.25 to the side, 1.25 above and 0.6 before this figure.
    [me.x, me.y, me.z] = [math.lerp(this.x, PUDDLE.x - 0.25, u), -1.25 * u, math.lerp(this.z, PUDDLE.z + 0.6, u)];
    if (camera) {
      const high = math.lerp(1.35, 0.5, u) + 1.7 * math.sin(math.PI * u);
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(0.55, 0.25, u), high - me.y, math.lerp(3.7, -0.35, u)];
    }
    if (before < 2.3 && this.gone >= 2.3) world.loadScene('reflection');
  }

  onUpdate(dt: number): void {
"""))
swap(S+'walker.ts',("audio, Behavior, input, math, world }","audio, Behavior, input, math, vars, world }"),("const stick = input.axis('move');","const stick = Number(vars.get('busy')) > 0 ? { x: 0, y: 0 } : input.axis('move');"),("    } else [body.velocityX, body.velocityZ] = [0, 0];","""    } else [body.velocityX, body.velocityZ] = [0, 0];
    const me = this.entity.transform3D;
    if (me && Number(vars.get('busy')) > 0) {
      // He turns to the water.
      const turn = math.atan2(me.x - PUDDLE.x, me.z - PUDDLE.z) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 4, dt * 4);
    }"""),("/** Youssef on the avenue","/** The dark puddle, as in `eye.ts`. */\nconst PUDDLE = { x: 0.9, z: 176 };\n\n/** Youssef on the avenue"))
swap(S+'ref-eye.ts',("import { audio, Behavior, input, math, texts, vars, world } from 'retro32';","import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';"),("  onStart(): void {\n","  onStart(): void {\n    vars.set('crowd', 40);\n    vars.set('busy', 0);\n    vars.set('traffic', 8);\n    saves.save();\n"),("texts.get('","texts.get('ref_"),
("    const say = this.since","    // The only lit door.\n    const door = hero.x < DOOR.x + 6.5 && hero.z > DOOR.z - 5 && hero.z < DOOR.z + 5;\n    if (door && input.pressed('use')) {\n      audio.play('creak');\n      world.loadScene('church');\n    }\n    const say = door ? texts.get('ref_enter') : this.since"),
("const goal = input.down('overhead') ? 1 : 0;","const goal = input.down('use') && !(hero.x < DOOR.x + 6.5) ? 1 : 0;"),("const HIGH = 1.3;","const HIGH = 1.3;\nconst DOOR = { x: -31.5, z: 305.5 };"))
swap(S+'ref-walker.ts',("input.down('overhead')","input.down('use')"))
swap(S+'church.ts',("math, texts, vars, world }","math, saves, texts, vars, world }"),("texts.get('","texts.get('church_"),("  onStart(): void {\n","  onStart(): void {\n    saves.save(world.entered || undefined);\n"))
swap(S+'below.ts',("math, texts, vars, world }","math, saves, texts, vars, world }"),("texts.get('","texts.get('church_"),("  onStart(): void {\n","  onStart(): void {\n    saves.save();\n"),("if (use) world.loadScene('main', 'At the low door');","if (use) {\n        saves.forget();\n        world.newGame();\n      }"),("world.loadScene('main'","world.loadScene('church'"))
g=json.load(open(out+'/project.json'));T=g['texts'];[T.pop(k,None) for k in('day_people',)];T.update(day_more='Shift: faster',day_look='E: look into the water',day_past='The dark puddle is behind you.',ref_up='Hold E: look up     Shift: faster',ref_enter='E: go in',church_end='The ladder comes later.     E: begin again');json.dump(g,open(out+'/project.json','w'),ensure_ascii=False,indent=1)
p=out+'/scenes/avenue.json';s=json.load(open(p));n=max(e['id'] for e in s['entities'])
def add(name,**c):
    global n;n+=1;s['entities'].append({'id':n,'name':name,'components':c})
X,Z=.9,176
add('The puddle',Transform3D={'position':[X,.014,Z],'scale':[4.2,1,4.2]},MeshRenderer={'mesh':'plane','texture':'water','textureScale':4.2,'otherSide':'window'})
add('Dark sky beyond',Transform3D={'position':[0,0,Z-60]},MeshRenderer={'mesh':'dome','tint':'#3a3266','unlit':True,'doubleSided':True,'fog':False,'otherSide':'part'})
for i,(x,z,t) in enumerate(((-7,-9,.3),(7.5,-13,2.9),(-7.5,-21,.1),(8,-27,3.2))): add(f'Dark house {i+1}',Transform3D={'position':[x,0,Z+z],'rotation':[0,round(math.sin(t/2),4),0,round(math.cos(t/2),4)]},MeshRenderer={'mesh':'house-a','texture':'p-houses','tint':'#4a4478','otherSide':'part'})
add('Light in the puddle',Transform3D={'position':[X,.5,Z]},Light={'kind':'lamp','color':'#8c7cff','range':5,'intensity':.7})
json.dump(s,open(p,'w'),ensure_ascii=False)
# The names that a saved game shows.
for k,n in {'avenue':'The avenue','reflection':'The Reflection','church':'The church','below':'Under the church'}.items():
    f=out+'/scenes/'+k+'.json';d=json.load(open(f));d['name']=n;json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
