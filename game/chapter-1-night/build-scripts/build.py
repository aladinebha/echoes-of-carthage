"""python3 build.py <new folder> <lab> <scene …>: the new chapter 1, put together out of the old one's places, the figures with their new movements, what texs.py, site.py and the others have made, and the
scripts in game/. The first scene is the one in which it begins."""
import sys,importlib,subprocess
sys.path.insert(0,'/root/r32scripts/night')
from base import *
OUT,LAB=sys.argv[1:3]; WANT=sys.argv[3:] or ['avenue','gate','beneath','chamber','surface']; TEST='gym' in WANT or 'poses' in WANT
_j=json.load(open(LAB+'/project.json'))
if 'story' not in _j or 'variables' not in _j: _j.setdefault('variables',[]); _j.setdefault('story',{'characters':[],'dialogues':[]}); json.dump(_j,open(LAB+'/project.json','w')); os.makedirs(LAB+'/dialogues',exist_ok=True)
hj=json.load(open(G8+'/hud.json')); HUD=hj['names']
g=Game(OUT,BASE,[LAB]); lab=Scene.read(LAB+'/scenes/main.json'); old=Scene.read(BASE+'/scenes/herald.json')
for d in('scenes','scripts','dialogues','cinematics'):
    for f in glob.glob(f'{OUT}/{d}/*'): os.remove(f)
g.j['assets']=[a for a in g.j['assets'] if a['kind']!='script']; g.j['cinematics']=[]; g.j['story']={'characters':[c for c in g.j['story']['characters'] if c['id'] in('youssef','rania','herald','older-youssef')],'dialogues':[]}; g.j['texts']={}; g.j['variables']=[]
for id in('ring','star','soft','wave','beam','arc','rim-hero','rim-pale','rim-red','rim-echo','rim-silt','rim-herald','white'): g.picture(id,f'{G8}/{id}.png')
for f in sorted(glob.glob(G8+'/n-*.png')): g.picture(os.path.basename(f)[:-4],f)
for f in sorted(glob.glob(G8+'/ficus-*.glb')): g.model(os.path.basename(f)[:-4],f)
g.picture('hud',G8+'/hud.png','atlas',rects=hj['rects'],frameData=[{'frame':i,'pivot':p} for i,p in enumerate(hj['pivots'])]); g.picture('bits',G8+'/bits.png','atlas',grid={'cell':[128,128],'columns':8,'frames':8},pivot=[64,64]); g.picture('pain',G8+'/pain.png','atlas',grid={'cell':[320,180],'columns':1,'frames':1},pivot=[160,90])
g.j['assets'].append({'id':'gem','kind':'mesh','source':'builtin:gem'})
for id,side in(('p-cathedral',1024),('p-citadis',640),('p-houses-glow',512),('p-bands',768),('p-car3',768),('t-plaster',512)): g.small(id,side)
for id,side in(('t-rust',256),('t-limestone',256),('t-metal',256),('t-gold',128),('t-face',256)): g.small(id,side,'c'+id[1:]) # the clock tower stands more than 400 metres away from him
g.j['publish']={'key':'echoesofcarthagenight','by':'AladineBHA','about':'Chapter I: The Night That Never Ended. An action game on the Avenue Habib Bourguiba in Tunis, and below it. Map data © OpenStreetMap contributors. You can choose Tunisian or English voices. They are made by a computer (VoxCPM2, Chatterbox).','picture':'low'}
S=g.j['settings']; S['render3d'].update(internalWidth=1280,internalHeight=720); S['look']={'preset':'modern','output':'window'}
A=lambda keys,pad=None,mouse=None: {'keys':keys,**({'gamepad':pad} if pad else {}),**({'mouse':mouse} if mouse else {})}
S['input']={'actions':{
 'move':{'axis':{'left':['ArrowLeft','KeyA'],'right':['ArrowRight','KeyD'],'up':['ArrowUp','KeyW'],'down':['ArrowDown','KeyS']},'gamepad':['LeftStick','DPad']},
 'look':{'mouse':True,'gamepad':['RightStick']},
 'strike':A(['KeyJ'],['X'],['Left']),'heavyBlow':A(['KeyK'],['Y'],['Right']),'jump':A(['Space'],['A']),'dodge':A(['ShiftLeft','KeyL'],['B']),
 'echoStep':A(['KeyR','KeyO'],['RT']),'guard':A(['KeyF','KeyI'],['LB']),'lockOn':A(['KeyQ','KeyU'],['RB'],['Middle']),'interact':A(['KeyE','Enter'],['LT']),
 'notebook':A(['KeyN'],['Select']),
 'nextEnemy':A(['Tab'],['RS'],['WheelUp','WheelDown']),'confirm':A(['Enter'],None,['Left']),'pause':A(['Escape'],['Start'])}} # `jump`, `interact` and `confirm` also skip a scene that plays by itself
V=g.variable
import saying
has,every=saying.share(); V('speech','text','tn' if has==every else 'en','In which language they speak: tn or en'); V('tunisian','text','' if has==every else f'{has} of {every}','How many lines are there in Tunisian, when it is not all of them'); V('cards','text','','The postcards that he has'); V('bot','number',0,'Test: how well somebody plays who plays by themselves, 0 to 1'); V('time','number',0,'Seconds that were played'); V('best','number',0,'The best mark'); V('style','number',0,'All points for style'); V('struck','number',0,'How often he was struck'); V('found','number',0,'What he has found'); V('state','text','','Test: what he does'); V('view','text','','Test: the camera, and where he is in the picture (960 by 540)'); V('check','text','','Where the player goes on'); V('health','number',100,'What is left of him'); V('sluices','number',0,'Which wheels in the chamber turn: 1, 2 or both'); V('test','text','','Test: the Herald does only this'); V('tries','number',0,'How often he has died here'); V('falls','number',0,'How often he has died in all')
for n in WANT: importlib.import_module(n).make(g,lab,OUT)
for f in sorted(glob.glob(HERE+'/sounds/*.mp3')): # airsounds.py makes them
    n=os.path.basename(f)[:-4]; b=open(f,'rb').read(); h=hashlib.sha256(b).hexdigest()[:32]; open(f'{OUT}/assets/{h}.mp3','wb').write(b); g.j['files'][f'assets/{n}.mp3']=h
    q=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True,check=True).stdout; g.j['assets'].append({'id':n,'kind':'sound','source':f'assets/{n}.mp3','seconds':round(float(q),2)})
g.j['scenes']=WANT; g.j['entryScene']=WANT[0]
saying.lists()
for f in sorted(glob.glob(HERE+'/game/*.ts')):
    n=os.path.basename(f)[:-3]
    if n in('gym','poses') and n not in WANT: continue
    shutil.copy(f,f'{OUT}/scripts/{n}.ts')
    if 'export default class' in open(f).read() and n in WANT: g.j['assets'].append({'id':n,'kind':'script','source':f'scripts/{n}.ts'})
own={os.path.basename(f)[:-3] for f in glob.glob(HERE+'/game/*.ts') if 'export default class' in open(f).read()}
for n in own-set(WANT):
    if os.path.exists(f'{OUT}/scripts/{n}.ts'): os.remove(f'{OUT}/scripts/{n}.ts')
for id,side in(('young-image-0',512),('mother-image-0',512),('friend-image-0',512),('clerk-image-0',512),('p-taxi3',768),('t-rust',512),('n-concrete',512),('p-metal',512),('n-stone',768),('n-dark',512),('n-front-glow',512)):
    if any(q['id']==id for q in g.j['assets']): g.small(id,side) # a scene should not need more than 192 MB of pictures at once
g.prune()
# what is laid over the large pictures where somebody comes close: the fine one, how many metres it covers, how much of it is seen
P_,S_,Q_,G_=('n-fine-plaster',1.3),('n-fine-stone',1.2),('n-fine-ashlar',2.4),('n-fine-ground',.9)
FINE={'p-cathedral':(Q_,.85),'c-limestone':(Q_,.7),'p-houses':(P_,.7),'p-theatre':(P_,.6),'p-bands':(P_,.6),'p-walls':(P_,.7),'n-front':(P_,.6),'n-fronts':(P_,.6),'t-plaster':(P_,.7),'n-stucco':(P_,.5),'p-scholar':(P_,.35),'n-concrete':(S_,.45),'p-concrete':(S_,.5),'n-stone':(S_,.6),'n-sand':(S_,.5),'t-limestone':(S_,.7),'t-rock':(S_,.5),'p-asphalt':(G_,.7),'n-slabs':(G_,.4),'n-paved':(G_,.3)}
HAS={a['id']:a for a in g.j['assets']}
for t_,((f_,m_),s_) in FINE.items():
    if t_ not in HAS or HAS[t_]['kind']!='texture': continue
    if f_ not in HAS: g.picture(f_,f'{G8}/{f_}.png'); HAS[f_]=next(a for a in g.j['assets'] if a['id']==f_)
    HAS[t_]['detail']={'texture':f_,'size':m_,'strength':s_}
for f in glob.glob(HERE+'/game/*.ts'):
    if os.path.basename(f)[:-3] not in own-set(WANT): shutil.copy(f,f'{OUT}/scripts/') # the shared ones are no assets, and the clean-up takes them for leftovers
json.dump(g.j,open(OUT+'/project.json','w'),ensure_ascii=False,indent=1)
# the effects of Effekseer that the scripts play, with their pictures
import efk; E_,T_=efk.assets(' '.join(open(f).read() for f in glob.glob(OUT+'/scripts/*.ts'))); g.j['assets']+=E_+efk.atlases(T_,OUT); g.j['files'].update(efk.files); json.dump(g.j,open(OUT+'/project.json','w'),ensure_ascii=False,indent=1)
saying.put(OUT)
from share import share; share(OUT)
# where one can walk: Recast reads the walls
import subprocess
AREA={'avenue':'-160,-345,34,212','gate':'-34,204,26,606','surface':'8,130,36,172'}
for n in WANT:
    if n not in('avenue','gate','beneath','chamber','surface'): continue
    r=subprocess.run(['node','/root/retro32/tools/src/retro32.ts','navigation',OUT,'--scene',n,*(['--area='+AREA[n]] if n in AREA else [])],capture_output=True,text=True); print((r.stdout+r.stderr).strip()[-200:])
