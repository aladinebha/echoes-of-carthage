"""python3 -I build1.py <new folder> <the joined game> <lab>: chapter 1 with all its nine scenes"""
import sys;sys.path.insert(0,'/root/r32scripts/echo10')
from scene import *
import math,random
out,base,lab=sys.argv[1:4];pi=math.pi;G=Game(out,base,[lab]);H='/root/r32scripts/echo10/game/';L=Scene.read(lab+'/scenes/main.json');S={k:Scene.read(f'{base}/scenes/{k}.json') for k in('avenue','reflection','church','below')};DAY,REF,CH,BE=S['avenue'],S['reflection'],S['church'],S['below']
G7='/home/user/meshy-work/g7/';P=json.load(open(G7+'places.json'));Y2,EX,QZ,RIM,LX,LZ,P1=(P[k] for k in('Y2','EX','QZ','RIM','LX','LZ','P1'))
for f in('folk','cue','way','prompt','follow','ball','tells','worn','caption','evening','dry','cell','pool','herald','herald-eye','climb','kitchen'): G.script({'ball':'ball-rolls','pool':'pool-boy','herald':'herald-fights'}.get(f,f),H+f+'.ts')
clips=L.find('youssef10')['components']['AnimationPlayer']['clips']
SKIN={'limestone':{'relief':.7,'gloss':.3},'plaster':{'relief':.25,'gloss':.15},'floor':{'relief':.15,'gloss':.8},'slabs':{'relief':.8,'gloss':.4},'rock':{'relief':.6,'gloss':.4},'wood':{'relief':.5,'gloss':.45},'gold':{'relief':.5,'gloss':.8,'metal':.8},'metal':{'relief':.3,'gloss':.7,'metal':.8},'brick':{'relief':.9,'gloss':.2},'cobble':{'relief':1,'gloss':.65},'tile':{'relief':.15,'gloss':.75},'studs':{'relief':.5,'gloss':.35},'lime':{'relief':.35,'gloss':.12},'fresco':{'relief':.1,'gloss':.15},'glass':{'glow':'t-glass','glowStrength':1.1}}
def room(s,name,solid=True,p=(0,0,0),turn=0,called=None,parent=None,scale=None,**m):
    r=json.load(open(G7+name+'.json'));ids=[s.mesh(f'{called or name.capitalize()} {k}',p,f'{name}-{k}','t-'+k,turn,scale,parent,**{**SKIN[k],**m}) for k in r['made']]
    if solid:
        for i,(x,y,z,a,b,c) in enumerate(r['solid']): s.wall(f'{name} wall {i+1}',(x,y,z),(a,b,c))
    return ids
def jasmine(s,hero,when='jasmine'):
    """behind his ear"""
    h=s.below(hero,'Head')
    for k in('plaster','wood'):
        s.mesh('Jasmine '+k,(-.085,.085,.03),f'jasmine-{k}',None,1.9,1.15,h);s.all[-1]['components'].update(Script={'script':'worn','props':{'when':when}}) if when else None
def hero(s,p,turn=0,script='church-walker',names=('calm','walk','run'),src=CH,**k):
    h=s.take(src,'Youssef',p=p,turn=turn,clips=names,moves=clips if src is CH else None,script=script,props={'walkSpeed':1.4519,'runSpeed':4.2521} if script else None,**k);jasmine(s,h);return h
SUN=lambda s,d,c,a,g:s.add('Sun',Light={'kind':'sun','direction':d,'color':c,'ambient':a,'ground':g},Tags=['light'])
sky=lambda s,p,tex,**m:s.mesh('Sky',p,'dome',tex,unlit=True,doubleSided=True,fog=False,**m)
rania=lambda s,p,script='sister',props=None,names=('idle','walk','run','look','bend','talk'),turn=0,new='Rania':s.take(DAY,'Rania',new=new,p=p,turn=turn,clips=names,script=script,props=props)
MODERN=lambda **k:{'preset':'modern','output':'pixels','lines':720,'fog':True,'glow':.35,'glowThreshold':.92,'glowSize':.04,'grain':.03,'vignette':.16,**k}
G.swap('sister',("  beside?: number;\n","  beside?: number;\n  /** How far to the sides there is room. @min 0 @max 9 */\n  room?: number;\n"),("this.props.beside ?? 1.1) * this.side, -3.3, 3.3)","this.props.beside ?? 1.1) * this.side, -(this.props.room ?? 3.3), this.props.room ?? 3.3)"),("import { Behavior, math, world }","import { Behavior, math, vars, world }"),("    if (!me || !hero || !a) return;\n    if (hero.x","    if (!me || !hero || !a || Number(vars.get('busy')) > 0) return;\n    if (hero.x"))
G.swap('stroll',("    const [me, hero, a] =","    // Whoever walks stands still while the two talk, if they stand before him.\n    const [me, hero, a] =")) if False else None
for q in('aim','aim_x','aim_z'): G.variable(q,'number',0,'Where the camera looks while somebody speaks')
G.variable('kicked','bool',False,'He has kicked the ball back')

# -- 1. the medina, and the avenue by day
m=Scene('medina','The medina',{'clearColor':'#a8c4dc','fogColor':'#c8c4b4','fogNear':18,'fogFar':420,'haze':.5},MODERN(glow=.6,glowThreshold=.85,vignette=.26,grain=.035))
sky(m,(0,0,-40),'p-sky-day');SUN(m,[-.34,-.86,-.38],'#ffeccb','#8fa0bc','#c8a87e');room(m,'souk',called='Medina')
m.mesh('Ground before the gate',(0,-.03,-82),'box','p-paving',scale=(60,.06,44),relief=.8,gloss=.5,tint='#fff2dc')
for i,(q,x,z,t) in enumerate((('house-a',-13,-88,pi/2),('house-b',14,-86,-pi/2),('house-c',-4,-108,0),('house-d',18,-108,0))): m.mesh(f'House beyond {i+1}',(x,0,z),q,'p-houses',t,relief=.55,gloss=.3,tint='#fff4e4')
for i,(x,z) in enumerate(((-6,-72),(7,-74),(-3,-90))): m.mesh(f'Palm beyond {i+1}',(x,0,z),'palm-b','p-green',i,gloss=.35,sway=.5,doubleSided=True)
for i,z in enumerate((1,-3,-11,-15,-23,-31)): m.lamp(f'Lamp of a shop {i+1}',(3.0 if i%2==0 or i==1 else -3.0,2.1,z),'#ffb865',5.2,1.25)
for i,z in enumerate((-5,-13,-21,-29)): m.lamp(f'Lamp in the lane {i+1}',(0,3.5,z),'#ffc88a',7,.7);m.mesh(f'Lantern in the lane {i+1}',(0,3.8,z),'ball',scale=(.16,.44,.16),tint='#ffc760',unlit=True)
for i,(x,z) in enumerate(((2.05,-9.7),(2.05,-17.4),(2.05,-25.5),(-2.05,-15.6))): m.mesh(f'Bulb {i+1}',(x,2.5,z),'ball',scale=.11,tint='#ffffff',unlit=True);m.lamp(f'Light of a bulb {i+1}',(x*.85,2.35,z),'#e8f0ff',4.2,.9)
h=hero(m,(0,.06,1.7));rania(m,(.9,0,1.2),props={'beside':.95,'room':1.75})
m.take(DAY,'Listening 2','Watchmaker',(3.15,0,1.0),pi/2,None,script='folk',props={'says':'ch1-s1-saturday/watchmaker','hint':'talk_watch','near':2.7,'talks':'idle'})
m.take(DAY,'Listening 4','Perfume Seller',(3.15,0,-3.0),pi/2,None,script='folk',props={'says':'ch1-s1-saturday/perfume','hint':'talk_perfume','near':2.7,'talks':'idle'})
m.take(DAY,'Listening 3','Mahrez',(-1.7,0,-45.6),pi*.8,None,script='folk',props={'says':'ch1-s1-saturday/jasmine','hint':'talk','near':2.0,'talks':'idle'})
for i in range(9): m.mesh(f'Jasmine in his basket {i+1}',(-1.35+.05*(i%3),.98+.012*(i%2),-45.1+.06*(i//3)),'jasmine-plaster','t-plaster',i,1.6)
m.mesh('Basket',(-1.3,.93,-45.05),'round','t-wood',scale=(.34,.1,.34))
for i,(q,lane,pace,z) in enumerate((('Walker 2',.7,1.05,-9),('Walker 3',-1.0,-1.2,-20),('Walker 4',-.8,1.2,-30),('Walker 6',1.0,-.85,-38),('Walker 5',.9,-1.25,-50))): m.take(DAY,q,f'Walker {i+1}',(lane,0,z),script='stroll',props={'rank':i,'pace':pace,'lane':lane})
m.take(DAY,'Talking 5','Somebody at the gold',(1.55,0,-15.4),-pi/2,script='stay',props={'rank':1,'clip':'call','speed':.9});m.take(DAY,'Listening 1','Somebody else at the gold',(1.5,0,-16.4),-pi/2,script='stay',props={'rank':1,'clip':'idle'})
m.cue('gold',(0,0,-16.5),'ch1-s1-saturday/goldsmiths','heard_gold');m.cue('jasmine',(0,0,-43.5),'ch1-s1-saturday/jasmine','heard_jasmine',who='Mahrez');m.script('Tells','tells',first='day_walk')
m.script('To the avenue','way',(0,0,-59.6),to='avenue',after='met_watchmaker',shut='watch_first',wide=3,deep=1.4);m.wall('End of the lane',(0,1,-61.4),(8,2,.4))
eye=m.script('Eye','follow',(0,0,1.7),back=3.1,high=1.45,side=.4,left=-2.0,right=2.0,first=2.6,air='air',music='day',loud=.22,echo=1.1,wet=.16);m.camera(eye,(.4,1.45,3.1),(.1,1.25,-1),58,far=1400);m.words(L);m.save(out)

a=DAY;day=copy.deepcopy(a.d);a.drop(lambda e:e['name'].startswith(('The puddle','Dark ','Light in the puddle')) or e['name'] in('Words','Sitting 2'))
jasmine(a,a.find('Youssef')['id'])
a.take(L,'dancer','Dancer',(-4.75,0,223.2),-pi*.62,('dance','talk','breath','idle'),script='folk',props={'says':'ch1-s1-saturday/dancer','hint':'talk','near':3.2,'waits':'dance'})
for i,(q,x,z) in enumerate((('Listening 1',-6.4,221.6),('Listening 3',-6.7,223.6),('Listening 2',-5.4,220.7),('Talking 1',-6.1,225.6))): a.take(a,q,f'Onlooker {i+1}',(x,0,z),math.atan2(-(-4.75-x),-(223.2-z)),script='stay',props={'rank':1,'clip':'talk' if q[0]=='T' else 'idle','speed':.8+.1*i})
a.mesh('Fence of the pump',(5.0,0,208.2),'fence','t-metal',pi/2,relief=.3,gloss=.5,metal=.6);a.mesh('Fence of the pump 2',(7.3,0,210.6),'fence','t-metal',0,relief=.3,gloss=.5,metal=.6);a.mesh('Sign of the pump',(4.86,1.25,208.4),'box','noria',pi/2,(2.3,1.15,.05),gloss=.4)
a.mesh('Ball',(5.6,.11,197.5),'ball',tint='#e8483c',scale=.22,gloss=.6);a.all[-1]['components']['Script']={'script':'ball-rolls'}
a.mesh('Table of the café',(2.55,0,186.6),'terrace','p-terrace',.6,.85,gloss=.4,tint='#f4d0c8')
a.cue('dancer',(0,0,225),'ch1-s1-saturday/dancer','heard_dancer',deep=1.1);a.cue('pump',(0,0,211.5),'ch1-s1-saturday/pump','heard_pump');a.cue('café',(0,0,189.4),'ch1-s1-saturday/cafe','heard_cafe',after='met_dancer');a.script('Tells','tells');a.words(L);a.wall('End before the café',(0,1,184),(10,2,.4))
a.save(out)
E1=open(out+'/scripts/eye.ts').read();i=E1.index('/** The puddle that');j=E1.index('/** What the camera follows')
G.script('eye',text=E1[:i]+'''/** What the camera follows on the avenue. */
export default class Eye extends Behavior {
  since = 0;
  near = 0;

  onStart(): void {
    vars.set('crowd', 24);
    vars.set('traffic', 6);
    vars.set('busy', 0);
    vars.set('view', 0);
    saves.save();
    audio.ambience('air', { volume: 0.3 });
    audio.music('day', { fade: 3, volume: 0.35 });
    audio.echo(0.7, 0.06);
  }

  onUpdate(dt: number): void {
    const [me, hero, camera] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D];
    if (!me || !hero || !camera) return;
    this.since += dt;
    // It comes nearer while somebody talks, and turns a little to the dancer.
    this.near = math.clamp(this.near + (world.find('Talk')?.dialogue?.playing ? dt * 0.7 : -dt * 0.9), 0, 1);
    const n = this.near * this.near * (3 - 2 * this.near);
    const dancer = hero.z > 219 && hero.z < 230 ? n : 0;
    me.x = math.lerp(me.x, hero.x * 0.8 - 2.6 * dancer, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.55 + 2.4 * dancer, 1.35 + 0.1 * n, 3.7 - 0.5 * n];
    if (this.since < 7) {
      vars.set('prompt', texts.get(this.since < 4 ? 'day_walk' : 'day_more'));
      vars.set('prompted', 3);
    }
  }
}
''')
G.swap('eye',("import { audio, Behavior, input, math, saves, texts, vars, world }","import { audio, Behavior, math, saves, texts, vars, world }"))
W=G.out+'/scripts/walker.ts';w=open(W).read();i=w.index("    const me = this.entity.transform3D;");j=w.index("    a.blend = 0.2;");w=w[:i]+w[j:];i=w.index('/** The dark puddle');j=w.index('/** Youssef on the avenue');open(W,'w').write(w[:i]+w[j:])

# -- 2. the evening after the rain
v=Scene.read(f'{base}/scenes/avenue.json');keep={f'Walker {i}' for i in(1,6,7,13,17)}|{'Sitting 1','Sitting 7','Talking 7','Listening 7'}
v.drop(lambda e:(e['name'].split()[0] in('Walker','Sitting','Talking','Listening') and e['name'] not in keep) or e['name'] in('Words','Eye','Camera','Sun') or e['name'] in[f'Traffic {i}' for i in range(5,20)])
v.d.update(id='evening',name='The evening after the rain',environment={'clearColor':'#4a4650','fogColor':'#8a808c','fogNear':24,'fogFar':1100,'haze':.7,'wet':{'height':0,'strength':.55,'puddles':.42,'streaks':.28,'ripples':.05}},look=MODERN(glow=1.0,glowThreshold=.72,glowSize=.05,vignette=.3,grain=.05))
have={x['id'] for x in G.j['assets']}
for e in v.all:
    r=e['components'].get('MeshRenderer');t=r and r.get('texture')
    if e['name']=='Sky': r['texture']='p-sky-evening';continue
    if t and t+'-glow' in have and not r.get('otherSide'): r.update(glow=t+'-glow',glowStrength=2.4 if t=='p-metal' else 1.5)
    if t in('p-paving','p-asphalt'): r['tint']='#a89a98'
SUN(v,[.44,-.4,-.8],'#f49a5a','#94a8d0','#a4846a')
for i,z in enumerate((211.6,200.4,189.2,178.0,166.8,155.6,144.4)): x=-4.7 if i%2==0 else 4.7;v.lamp(f'Light of a lantern {i+1}',(x*.9,4.0,z),'#ffb668',12,1.5)
hv=v.find('Youssef');hv['components']['Transform3D']['position']=[-.5,0,203];v.find('Rania')['components']['Transform3D']['position']=[.6,0,202.6];jasmine(v,hv['id'])
v.take(CH,'Youssef','Youssef in the water',(.9,-60,175.9),pi,('hang','fall'),clips,free=True)
d=v.take(L,'dancer','Dancer under the water',(.55,0,172.4),pi*1.02,('idle',),body={'otherSide':'part','tint':'#d8c8ff'})
v.lamp('Light on the dancer',(.6,2,174),'#ffb070',4,.9)
v.add('Drops',Transform3D={'position':[.9,.1,176]},ParticleEmitter=copy.deepcopy(REF.find('Drops')['components']['ParticleEmitter']))
v.cue('quarrel',(0,0,196),'ch1-s2-puddle/puddle','heard_puddle');v.cue('drum',(0,0,180.6),'ch1-s2-puddle/drum','heard_drum');v.wall('End of the evening',(0,1,171),(10,2,.4))
eye=v.script('Eye','evening',(-.5,0,203));v.camera(eye,(.55,1.35,3.7),(.25,1.25,-.6),52,.15,2200);v.words(L);v.save(out)

# -- 3 and 4. the Reflection
r=REF;jasmine(r,r.find('Youssef')['id']);r.words(L);[r.d['entities'].remove(e) for e in list(r.all) if e['name']=='Prompt'];r.script('Dry','dry')
for n,z,p,o,x in(('above',414.5,'ch1-s3-fall/above','heard_above',{}),('run 1',405,'ch1-s3-fall/run-1','heard_run_1',{}),('run 2',396,'ch1-s3-fall/run-2','heard_run_2',{}),('before',387.2,'ch1-s4-siltbound/before','heard_before',{}),('dry',351,'ch1-s4-siltbound/voice-breaks','heard_dry',{'after':'key','deep':3})): r.cue(n,(0,0,z),p,o,**x)
r.cue('door',(-24.6,0,305.5),'ch1-s5-church/door','heard_door',wide=1.2,deep=5);r.save(out)
G.swap('ref-eye',("    for (const name of ['hands'","    vars.set('prompted', 0);\n    for (const name of ['hands'"),("    if (beat === 1 && this.part > 1.6) vars.set('beat', 2);","    if (beat === 1 && this.part > 1.6) vars.set('beat', 2);\n    // What she calls, and what he answers, while it goes on.\n    const was = this.part - dt;\n    if (beat === 2 && was < 0.6 && this.part >= 0.6) this.say('call_rises', 150);\n    if (beat === 2 && was < 3 && this.part >= 3) this.say('call_what', 130);\n    if (beat === 3 && was < 6 && this.part >= 6) this.say('call_behind', 120);\n    if (beat === 5 && was < 4.2 && this.part >= 4.2) world.find('Talk')?.dialogue?.play('ch1-s4-siltbound', 'key');"),
("  /** The panel of the fence","  say(name: string, steps: number): void {\n    vars.set('caption', texts.get(name));\n    vars.set('captioned', steps);\n  }\n\n  /** The panel of the fence"),("[this.since, this.last, this.part] = [20, 5, 9];","[this.since, this.last, this.part] = [20, 5, 9];\n      vars.set('dry', false);\n      vars.set('heard_dry', false);"),("    const say = door ?","    const say = world.find('Talk')?.dialogue?.playing ? ' ' : door ?"))

# -- 5. the church
c=CH;jasmine(c,c.find('Youssef')['id']);c.words(L);[c.d['entities'].remove(e) for e in list(c.all) if e['name']=='Prompt'];c.cue('down',(-7.3,-.2,-33.2),'ch1-s5-church/down','heard_down',wide=1.2,deep=1.0,after='down')
# the church after the photograph: grey piers, galleries, a dome, a painted apse, rows of chairs
c.drop(lambda e:e['name'].startswith('church wall ') or 'mesh' in e['components'].get('MeshRenderer',{}) and str(e['components']['MeshRenderer']['mesh']).startswith('church-'))
room(c,'nave',called='Church')
for i in room(c,'nave',False,called='Other church'):
    e=next(x for x in c.all if x['id']==i);q=e['components']['MeshRenderer'];q['otherSide']='part';q.update(tint='#ffe6c0',glow=q['texture'],glowStrength=.42) if q['texture']!='t-glass' else q.update(glowStrength=1.6)
c.d['environment'].update(clearColor='#0a0a10',fogColor='#4a4854',fogNear=16,fogFar=150,haze=.45)
c.find('Sun')['components']['Light'].update(color='#5a5c7a',ambient='#6a6a7c',ground='#4a4038',direction=[.35,-.85,.2])
for e in c.all:
    n=e['name'];t=e['components'].get('Transform3D');l=e['components'].get('Light')
    if n.startswith('Chain '): t['position'][1]=5.2;t['scale'][1]=10.4
    if n.startswith('Light of the windows'): l.update(color='#ff5a48' if n[-1] in '14' else '#6078ff',range=8,intensity=.9);t['position'][1]=3.8
    if n=='Light of the apse': t['position']=[0,8.2,-31.6];l.update(range=10,intensity=.55,color='#ffe0b8')
    if n.startswith('Light of ring'): l.update(range=16,intensity=.8,color='#ffd0a0')
c.d['look'].update(glow=.45,glowThreshold=.95,vignette=.3)
for e in c.all:
    q=e['components'].get('MeshRenderer',{});k={'nave-limestone':'#c4ccd8','nave-slabs':'#e6e2e0','nave-fresco':'#d8c8b8'}.get(q.get('mesh'))
    if k and e['name'].startswith('Church'): q['tint']=k
    if q.get('mesh')=='nave-slabs': q.update(gloss=.85,relief=.35)
c.lamp('Light under the dome',(0,18.5,-28),'#e8ecff',11,.7);c.lamp('Light behind the arches',(0,3.2,-36.2),'#ffb050',7,1.2)
c.save(out)
G.swap('church',("    if (atBasin && use && this.pull < 0 && !vars.get('bench')) {\n      this.pull = 0;\n      vars.set('busy', 1);\n      audio.play('drop', { at: world.find('Basin water') ?? this.entity });\n    }\n","    const talk = world.find('Talk')?.dialogue;\n    if (atBasin && use && this.pull < 0 && talk && !talk.playing) {\n      audio.play('drop', { at: world.find('Basin water') ?? this.entity });\n      talk.play('ch1-s5-church', 'basin');\n    }\n"),
("  onUpdate(dt: number): void {","  onDialogueEvent(name: string): void {\n    if (name !== 'pull' || vars.get('bench')) return;\n    this.pull = 0;\n    vars.set('busy', 1);\n  }\n\n  onUpdate(dt: number): void {"),("        vars.set('bench', true);\n        vars.set('busy', 0);","        vars.set('bench', true);\n        vars.set('busy', 0);\n        talk?.play('ch1-s5-church', 'church-woman');"),("    let say = ' ';\n    if (this.hint","    let say = ' ';\n    if (talk?.playing) say = ' ';\n    else if (this.hint"))

# -- 6. below
b=BE;jasmine(b,b.find('Youssef')['id']);b.words(L)
b.cue('wall',(0,-4,-15),'ch1-s6-below/wall','heard_wall',wide=5);b.cue('empty',(0,-4,-24.5),'ch1-s6-below/empty','heard_empty',wide=5)
b.take(L,'writer','Writer',(-1.75,Y2,-46.6),pi*1.25,('think','talk'),script='folk',props={'says':'ch1-s6-below/word','again':'word-again','met':'met_writer','hint':'talk','near':1.6,'waits':'think'})
b.take(L,'perpetua','Perpetua',(5.95,Y2,P1+4.1),-pi/2,('sit','talk'));b.find('Perpetua')['components']['Script']={'script':'cell'};b.take(L,'father','Father',(2.7,-60,P1+1.7),0,('idle','plead'))
b.mesh('Page',(6.6,Y2+.75,P1+4.05),'box','t-plaster',.2,(.22,.012,.3),tint='#fff0d0')
b.cue('pool',(EX,Y2,QZ+6.6),'ch1-s6-below/pool','heard_pool',wide=6,deep=1.2,who='Boy')
by=b.take(BE,'Youssef','Boy',(EX+.1,Y2,QZ+4.25),0,('calm',),free=True,scale=.68,script='pool-boy',body={'tint':'#56666e'});boyc=next(e for e in b.all if e['id']==by)['components'];boyc['AnimationPlayer']['clips']={'idle':boyc['AnimationPlayer']['clips']['calm']};boyc['AnimationPlayer']['clip']='idle'
hd=next(e for e in b.all if e['id']==b.below(by,'Head'));hd['components']['Transform3D']['scale']=[1.3]*3
ch={by}
for e in list(b.all):
    if e.get('parent') in ch: ch.add(e['id'])
b.d['entities']=[e for e in b.all if not(e['id'] in ch and (e['name'].startswith('Jasmine') or 'Lamp' in e['name'] or e['name']=='Bar'))]
room(b,'rim',False,(EX,Y2+RIM+.004,QZ),called='Rim');b.find('Rim limestone')['name']='Rim that rises'
b.mesh('Loose stone',(EX-.75,-60,QZ+3.95),'box','t-limestone',.4,(.42,.26,.32),relief=.7);b.lamp('Light of her face',(EX,Y2+RIM+.5,QZ+1.4),'#ffc48a',4.5,0)
rania(b,(EX,Y2-2.3,QZ+.7),None,names=('bend',),turn=pi,new='Rania in the pool');[e['components']['MeshRenderer'].update(otherSide='part',tint='#ffe6cc') for e in b.all if e.get('parent')==b.find('Rania in the pool')['id'] and e['name']=='Body']
for k in('plaster','wood'): b.mesh('Jasmine on the rim '+k,(EX+.35,Y2+RIM+.05,QZ+3.22),'jasmine-'+k,'t-'+k,.6,2.2);b.all[-1]['components']['Script']={'script':'worn','props':{'when':'jasmine_left'}}
for e in b.all:
    if e['name']=='Light of the cell': e['components']['Light']['intensity']=.8
b.save(out)
G.swap('folk',("  /** The name of the text that","  /** Another passage, once this variable is true. */\n  again?: string;\n  met?: string;\n  /** The name of the text that"),("      talk.play(dialogue, passage);","      const { again, met = '' } = this.props;\n      talk.play(dialogue, again && met && vars.get(met) === true ? again : passage);"))
G.swap('below',("      vars.set('spring', true);","      vars.set('spring', true);\n      vars.set('word_done', true);\n      this.glad = 2.5;"),("  ended = 0;\n","  glad = 0;\n  face = 0;\n  turned = 0;\n  aimX = 0;\n  aimZ = 0;\n"),("    if (say === ' ' && far(POOL.x, POOL.z) < 4.6) say = texts.get('church_pool');","    // The writer has seen it too.\n    if (this.glad > 0) {\n      this.glad -= dt;\n      if (this.glad <= 0 && vars.get('met_writer') === true) world.find('Talk')?.dialogue?.play('ch1-s6-below', 'word-after');\n    }"),
("      say = texts.get('church_end');\n      if (use) {\n        saves.forget();\n        world.newGame();\n      }","      const done = vars.get('boy_done') === true;\n      say = texts.get(done ? 'to_ladder' : 'not_yet');\n      if (use && done) world.loadScene('ladder');"),
("    const line = world.find('Words')","    // Over his shoulder to whoever speaks.\n    const aim = Number(vars.get('aim'));\n    const talks = world.find('Talk')?.dialogue?.playing === true;\n    if (aim > 0) {\n      vars.set('aim', aim - 1);\n      [this.aimX, this.aimZ] = [Number(vars.get('aim_x')), Number(vars.get('aim_z'))];\n    }\n    this.turned += math.clamp((talks && aim > 0 ? 1 : 0) - this.turned, -dt * 1.1, dt * 0.8);\n    if (this.turned > 0) {\n      const t = this.turned * this.turned * (3 - 2 * this.turned);\n      const [dx, dz] = [this.aimX - hero.x, this.aimZ - hero.z];\n      const long = most(math.sqrt(dx * dx + dz * dz), 0.5);\n      const side = dx > 0 ? -1 : 1;\n      const [ox, oz] = [hero.x - (dx / long) * 1.8 - (dz / long) * 0.8 * side, hero.z - (dz / long) * 1.8 + (dx / long) * 0.8 * side];\n      const [cx, cy, cz] = [math.lerp(me.x + camera.offsetX, ox, t), math.lerp(me.y + camera.offsetY, hero.y + 1.62, t), math.lerp(me.z + camera.offsetZ, oz, t)];\n      [me.x, me.y, me.z] = [math.lerp(me.x, math.lerp(hero.x, this.aimX, 0.7), t), math.lerp(me.y, hero.y - 0.1, t), math.lerp(me.z, math.lerp(hero.z, this.aimZ, 0.7), t)];\n      [camera.offsetX, camera.offsetY, camera.offsetZ] = [cx - me.x, cy - me.y, cz - me.z];\n    }\n    // When she is seen in the pool, one looks down into it.\n    this.face += math.clamp((Number(vars.get('view')) > 0 ? 1 : 0) - this.face, -dt * 0.8, dt * 0.6);\n    if (this.face > 0) {\n      const n = this.face * this.face * (3 - 2 * this.face);\n      [me.y, me.z] = [math.lerp(me.y, Y2 - 0.6, n * 0.5), math.lerp(me.z, POOL.z + 2.2, n * 0.5)];\n      camera.offsetY += 1.5 * n * 0.5;\n    }\n    if (world.find('Talk')?.dialogue?.playing || (say === ' ' && Number(vars.get('prompted')) > 0)) say = ' ';\n    const line = world.find('Words')"),
("    vars.set('busy', 0);\n","    vars.set('busy', 0);\n    vars.set('view', 0);\n    vars.set('prompted', 0);\n"))

# -- 7. the ladder
l=Scene('ladder','The ladder',{'clearColor':'#05060a','fogColor':'#140f12','fogNear':6,'fogFar':34,'haze':.6},MODERN(glow=.9,glowThreshold=.7,glowSize=.06,vignette=.45,grain=.05))
SUN(l,[.2,-.95,-.2],'#6a5a50','#3c3640','#4a3228');room(l,'shaft')
hl=hero(l,(0,0,1.75),script=None,names=('calm','walk','climb'),free=True);room(l,'serpent',False)
for i in range(11):
    for side in('left','right'): room(l,'blades',False,(0,4.4+2.05*i,0),0 if side=='left' else pi,called=f'Blades {i+1} {side}');q=next(e for e in l.all if e['name']==f'Blades {i+1} {side} metal');q['name']=f'Blades {i+1} {side}';q['components']['Transform3D']['scale']=[1,1,1 if side=='left' else -1]
for i,y in enumerate((1.6,6,11,16,21,26)): l.lamp(f'Light in the shaft {i+1}',(1.9*(-1)**i,y,2.6),'#ffb070' if i<4 else '#ff5a48',8,1.1)
l.lamp('Red light above',(0,30,1.5),'#ff3c30',14,2.2);eye=l.script('Eye','climb',(0,0,.4));l.camera(eye,(.35,1,4.7),(0,1.25,0),56,.12,90);l.line('Words',500);l.talk(L);l.save(out)

# -- 8. the Crimson Herald
e8=Scene('herald','Below the clock tower',{'clearColor':'#1a060a','fogColor':'#4a2530','fogNear':20,'fogFar':600,'haze':.35,'wet':{'height':0,'strength':.95,'puddles':.6,'streaks':.4,'ripples':.02}},MODERN(glow=.8,glowThreshold=.78,glowSize=.05,vignette=.38,grain=.06))
big=Scene.read(f'{base}/scenes/avenue.json')
def near(e):
    q=e['components'].get('Transform3D',{}).get('position');n=e['name']
    if not q or 'AnimationPlayer' in e['components'] or n.startswith(('The puddle','Dark','Light','Sky','Camera','Floor','Edge','Eye','Lake','Traffic','Metro','Round car','Parked','White','Round lines')): return False
    return q==[0,0,0] or abs(q[1])<.01 and q[0]==0 and q[2]==0 or -420<q[2]<-262
for e in big.all:
    if e.get('parent') is None and near(e): e8.take(big,e['name'])
seen=set()
for e in e8.all:
    t=e['components'].get('MeshRenderer')
    if not t: continue
    x=t.get('texture');t['tint']={'p-paving':'#a08a90','p-asphalt':'#84727a','p-houses':'#a08890','p-green':'#6a4450','p-walls':'#8a7078'}.get(x,'#a08488')
    if x=='p-metal' and e['name']=='Clock tower': t.update(glow='p-metal-glow',glowStrength=1.6)
sky(e8,(0,0,-340),'p-sky-deep',tint='#ff9a90');SUN(e8,[.3,-.5,.75],'#ffc0a8','#78688c','#7a4440')
e8.wall('Floor',(2.5,-.25,-312),(60,.5,60));e8.wall('Edge left',(-7.2,1,-312),(.4,2,40));e8.wall('Edge right',(12.2,1,-312),(.4,2,40));e8.wall('Edge back',(2.5,1,-295.5),(24,2,.4));e8.wall('Edge front',(2.5,1,-324.5),(24,2,.4))
hh=hero(e8,(2.5,.06,-299),script='ref-walker',names=('calm','walk','run','guard','heavy','hit','dodge','pick'),src=REF)
g=e8.take(L,'herald','Herald',(2.5,0,-314),pi,('idle','walk','slash','sweep','slam','hit','fall'),script='herald-fights',body={'glow':'t-herald-glow','glowStrength':.4});e8.add('Light of the Herald',g,Transform3D={'position':[0,2.1,-.8]},Light={'kind':'lamp','color':'#ff4a3a','range':7,'intensity':.8})
e8.take(L,'herald','Echo of the Herald',(2.5,-60,-314),0,('slash','sweep','slam'),body={'tint':'#ff2018','glow':'t-herald-glow','glowStrength':1.2})
for i,(x,z,k) in enumerate(((-5,-318,1.2),(10.5,-316,1.4),(-4,-303,.8),(10.8,-303,.9),(-1.5,-325.5,1.5),(9.5,-325.5,1.2))): e8.mesh(f'Red salt {i+1}',(x,0,z),'salt','p-salt',i*1.3,(k,k*.9,k),tint='#ffb8b0')
e8.mesh('Puddle by the tower',(6.2,.014,-320),'plane','water',scale=(3.4,1,3.4),textureScale=3.4,otherSide='window');e8.mesh('Evening beyond the water',(0,0,-330),'dome','p-sky-evening',unlit=True,doubleSided=True,fog=False,otherSide='part')
rania(e8,(6.2,0,-322),None,names=('talk',),turn=pi,new='Rania in the water');[e['components']['MeshRenderer'].update(otherSide='part',tint='#fff0dc') for e in e8.all if e.get('parent')==e8.find('Rania in the water')['id'] and e['name']=='Body']
e8.lamp('Light of the puddle',(6.2,1,-320),'#ffc890',6,.3);[e8.lamp(f'Red light {i+1}',(x,3.6,z),'#ff5a48',12,.55) for i,(x,z) in enumerate(((-5,-309),(10,-309),(2.5,-326)))]
room(e8,'cup',False,(2.5,-9,-310),called='Cup',scale=1.6);e8.find('Cup metal')['name']='Cup';e8.find('Cup')['components']['MeshRenderer'].update(texture='t-gold',tint='#ffd890')
for n in('Drops','Sparks'): e8.add(n,Transform3D={'position':[2.5,.1,-300]},ParticleEmitter=copy.deepcopy(REF.find(n)['components']['ParticleEmitter']))
e8.find('Drops')['components']['ParticleEmitter'].update(color='#ff8a80c0',colorEnd='#ff8a8000')
e8.add('Red ash of the salt',Transform3D={'position':[2.5,3,-312]},ParticleEmitter={'atlas':'motes','frame':0,'rate':14,'life':[5,9],'speed':[.05,.25],'direction':[0,-1,0],'spread':180,'area':[24,5,24],'size':[.02,.06],'color':'#ffb0a080','colorEnd':'#ffb0a000'})
e8.all[-1]['name']='Salt in the air'
eye=e8.script('Eye','herald-eye',(2.5,0,-299));e8.camera(eye,(.4,1.35,4.6),(0,1.35,-.5),56,.15,1500);e8.line('Words',500);e8.line('Caption',70,'caption','#ffd8a0');e8.talk(L);e8.save(out)
G.swap('ref-walker',("const FOES = ['Siltbound 1', 'Siltbound 2', 'Siltbound 3', 'Siltbound 4'];","const FOES = ['Siltbound 1', 'Siltbound 2', 'Siltbound 3', 'Siltbound 4', 'Herald'];"),("if (foe.n && foe.far < 2.35","if (foe.n && foe.far < (foe.n === 5 ? 2.9 : 2.35)"))

# -- 9. Sunday morning
k=Scene('kitchen','Sunday morning',{'clearColor':'#bcd0e0','fogColor':'#d8dcd8','fogNear':20,'fogFar':700,'haze':.35},MODERN(glow=.55,glowThreshold=.86,vignette=.24))
sky(k,(0,-3,-40),'p-sky-day');SUN(k,[-.42,-.52,.74],'#ffe9c4','#9aa8c0','#c8ac84');room(k,'kitchen')
hk=k.take(CH,'Youssef',p=(-1.15,.06,.25),turn=-pi*.6,clips=('calm','walk','run'),script='church-walker',props={'walkSpeed':1.2,'hurry':1.9,'walk':1.3,'runSpeed':4.2521} and {'walk':1.3,'hurry':1.9});jasmine(k,hk,None)
rania(k,(1.15,0,.35),'folk',{'waits':'idle','talks':'talk'},('idle','talk'),turn=pi*.42)
room(k,'cup',False,(-.12,.745,-.28),called='Cup of tin');room(k,'cup',False,(.3,.745,-.2),called='Cup of hers');room(k,'basil',False,(-.55,1.12,-2.33),called='Basil');k.mesh('Envelope',(.1,.752,-.62),'box','envelope',.35,(.26,.008,.13));k.mesh('Photograph of their mother',(2.465,1.61,-.45),'box','mother-image-0',0,(.012,.34,.26));k.all[-1]['components']['MeshRenderer'].update(texture='t-plaster',tint='#e8d8c0')
k.take(DAY,'Listening 3','Somebody in the photograph',(9,-60,0),0)if False else None
k.mesh('Street',(0,-2.6,-14),'box','p-paving',scale=(80,.1,26),relief=.8,gloss=.5)
for i,(q,x) in enumerate((('house-a',-21),('house-b',0.5),('house-c',22))): k.mesh(f'House across {i+1}',(x,-2.55,-23),q,'p-houses',0,relief=.55,gloss=.3,tint='#fff6e8')
for i,x in enumerate((-9,7.5)): k.mesh(f'Tree across {i+1}',(x,-2.55,-15.6),'tree-b' if i else 'tree-a','p-green',i*2,.7,gloss=.35,sway=.5,doubleSided=True)
k.mesh('Bench across',(-2.6,-2.55,-15.2),'bench','p-metal',0,relief=.4,gloss=.55,metal=.6)
k.take(L,'older','Older Youssef',(.95,-2.55,-13.3),pi,('idle',));k.lamp('Light in the kitchen',(0,2.2,.8),'#fff0d8',5,.55);k.lamp('Light of the window',(0,1.8,-1.5),'#fff4e0',4,.7)
k.mesh('Black room',(0,-300,0),'ball',scale=(-60,60,60),tint='#05060a',unlit=True,doubleSided=True,fog=False)
o9=k.find('Older Youssef')['components']['AnimationPlayer'];q9=copy.deepcopy(DAY.find('Listening 2')['components']['AnimationPlayer']['clips']['idle']);q9['tracks']=[t for t in q9['tracks'] if t['property'].startswith('rotation')];o9.update(clips={'idle':q9},clip='idle')
eye=k.script('Eye','kitchen',(0,0,0));k.camera(eye,(1.75,1.75,2.1),(0,1.25,0),60,.08,900);k.line('Words',500);k.line('Title',250);k.talk(L);k.save(out)

G.j['scenes']=['medina','avenue','evening','reflection','church','below','ladder','herald','kitchen'];G.j['entryScene']='medina'
G.j['publish']['about']='A Saturday in Tunis: the medina, the avenue, an envelope, and a puddle that should not be there. Chapter 1. Map data © OpenStreetMap contributors.'
T=G.j['texts'];[T.pop(k,None) for k in('day_look','day_past','church_pool','church_end')]
T.update(talk='E: talk',talk_watch='E: ask about the watch',talk_perfume='E: talk to the perfume seller',watch_first='The watch first. It is still with the watchmaker.',kick='E: kick it back',call_rises='Youssef: Rania? The mud is standing up.',call_what='Rania: What do you mean, standing up?',call_behind='Rania: Behind you!',hold_light='Stand still: she writes by your lamp.',too_dark='It is too dark here to write. The lamp stands in the vaults.',shakes='Perpetua: The light shakes. I\'ll wait.',help='E: help him',look_back='E: look at the pool',to_ladder='E: go to the ladder',not_yet='There is still somebody at the pool.',tread='E: step on its head',climb='Up: climb     Left, right: change sides     Shift: faster',no_use='It does not feel it. It knows every blow.',twice='Every blow comes twice now.',runs_again='The watch runs again.',watch_puddle='E: call her in the water',take_cup='E: take the cup',to_her='E: go to her voice',to_puddle='To the puddle by the tower!',hear_her='Her voice comes out of the puddle by the tower.',water_basil='E: water the basil',go_basil='The basil in the window has no water.',go_her='Rania wants to show you something.',see_film='E: look at the film',chapter_over='End of chapter 1',begin_again='E: begin again')
T.pop('church_ask');T['church_ask']='E: call her in the water'
from places import clock_tower,smaller;clock_tower(out)
smaller(G,{'ref-p-theatre':768,'ref-p-cathedral':768,'p-boat':512,'p-carriage':512})
from places import soundscape,notebook
soundscape(G,{'medina':'air-market','avenue':'air-street','evening':'air-street','reflection':'air-under','church':'air-church','below':'air-cave','ladder':'air-under','herald':'air-under','kitchen':'air-village'},[('below',("    if (hero.z < -17 && !audio.playing('deep')) audio.music('deep', { fade: 6, volume: 0.4 });","    // At the pool a single flute has the tune.\n    const small = vars.get('met_boy') === true && vars.get('boy_done') !== true;\n    if (small && !audio.playing('boy')) audio.music('boy', { fade: 2, volume: 0.45 });\n    if (!small && hero.z < -17 && !audio.playing('deep')) audio.music('deep', { fade: 6, volume: 0.4 });"))])
notebook(G,1,'heard_gold met_mahrez met_dancer at_basin heard_down word_said diary_done at_ladder')
G.look();G.save()
