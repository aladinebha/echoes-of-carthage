"""The real middle of Tunis for every scene in the open: Avenue Habib Bourguiba from the clock tower to the cathedral, Avenue de Paris with the metro stop Ibn Rachiq, Avenue de France with its arcades, and Bab el Bhar.
z goes along the avenue (+ is west), x across it (+ is south); one unit is one metre. What is near has all its parts, what is far is drawn with little. Map data © OpenStreetMap contributors"""
import numpy as np
from base import *
GR=json.load(open(G8+'/grounds.json')); FAR=62; WALLS=['#fdf4e4','#fffdf8','#fbf0dc','#fffaf0']
LOOKS.update({'slabs':('n-slabs',{'relief':.6,'gloss':.62}),'granite':('n-concrete',{'relief':.3,'gloss':.5,'tint':'#e6d4cc'}),'white':('t-plaster',{'relief':.2,'gloss':.3,'tint':'#f4ecd8'}),'mud':('t-rock',{'relief':.9,'gloss':.95,'tint':'#3a332e'}),'flame':('white',{'tint':'#ffb050','unlit':True,'glow':'white','glowStrength':3,'fog':False}),'cast':('n-iron',{'relief':.2,'gloss':.55,'metal':.5,'tint':'#4a4c54'}),'cloth':('n-cloth',{'doubleSided':True,'relief':.2}),'cane':('n-cane',{'doubleSided':True,'relief':.3}),'leaf':('n-thicket',{'relief':.3}),
 'pane':('white',{'blend':'glass','tint':'#b8d8e830','gloss':.9,'edge':.5}),'poster':('n-plan',{'glow':'n-plan','glowStrength':.85,'gloss':.5}),'sign':('n-stopname',{'glow':'n-stopname','glowStrength':.7,'gloss':.4}),'steel':('n-iron',{'relief':.2,'gloss':.6,'metal':.6,'tint':'#b8bec6'}),'green':('n-iron',{'relief':.2,'gloss':.5,'tint':'#3f7a58'}),
 'sand':('n-sand',{'relief':.8,'gloss':.25}),'facade':('t-plaster',{'relief':.35,'tint':'#fff4e2'}),'front':('n-front',{'relief':.5,'gloss':.2,'glow':'n-front-glow','glowStrength':1.4}),'shop':('n-shop',{'gloss':.5,'glow':'n-shop-glow','glowStrength':1.5}),'grille':('n-grille',{'relief':.5,'gloss':.4}),'inside':('t-plaster',{'relief':.3,'tint':'#d8c8ac'}),
 'flag':('n-flag',{'doubleSided':True,'sway':.8}),'soil':('t-rock',{'relief':.5,'tint':'#4a3c30'}),'black':('white',{'tint':'#0b0c12','unlit':True}),'red':('n-red',{'relief':.3,'gloss':.5,'metal':.2})})
HOUSE={'texture':'p-houses','glow':'p-houses-glow','glowStrength':1.5}; FRONT={'texture':'n-fronts','glow':'n-fronts-glow','glowStrength':1.5}
WIDE={'house-a':24.8,'house-b':18.7,'house-c':21.8,'house-d':15.6,'house-r':22.2,'deco-a':26.2,'deco-b':20.2,'deco-c':30.2}
CLOTH=['#2f5a3c','#345a86','#d8c8a4','#8a3a2a','#d07a34','#2f5a3c','#e6dcc4']
TRAM=1.3 # the model is made too small: a car of the light metro is 2.4 m wide
class Town:
    def __init__(t,s,g):
        t.s,t.g=s,g; t.ev=Scene.read(BASE+'/scenes/evening.json'); t.av=Scene.read(BASE+'/scenes/avenue.json'); t.n=0; t.lamps=[]
        have={a['id'] for a in g.j['assets']}
        for f in glob.glob(G8+'/*.glb'):
            i=os.path.basename(f)[:-4]
            if i not in have: g.model(i,f)
    def one(t,name,mesh,texture,x,z,turn=0,scale=None,y=0,rng=None,**k):
        t.n+=1; return t.s.mesh(name,(x,y,z),mesh,texture,turn=math.radians(turn),scale=scale,**({'range':list(rng)} if rng else {}),**k)
    def room(t,name,room,x,z,turn=0,to=None,look={},y=0,frm=0,skip=(),parent=None,scale=None,thin=False):
        """a thing that a script has modelled, one part for each material; its lamps can be seen from far away"""
        d=json.load(open(f'{G8}/{room}.json')); out=[]
        for m in d['made']:
            if m in skip: continue
            tx,k=LOOKS.get(m,(None,{})); k={**k,**look.get(m,{})}; tx=k.pop('texture',tx); far=k.pop('to',to); out.append(t.s.mesh(f'{name} {m}',(x,y,z),f'{room}-{m}',tx,turn=math.radians(turn),scale=scale,parent=parent,**({'range':[frm,far]} if far else {}),**k))
            if thin: t.s.all[-1]['components']['Tags']=['thin']
        return out
    def solid(t,name,room,x,z,turn=0,thin=False):
        """its walls, where they lie straight with the streets"""
        q=round(turn/90)%4
        for i,(a,b,c,w,h,l) in enumerate(json.load(open(f'{G8}/{room}.json'))['solid']):
            p,v={0:((a,c),(w,l)),1:((c,-a),(l,w)),2:((-a,-c),(w,l)),3:((-c,a),(l,w))}[q]; (t.s.fence if thin else t.s.wall)(f'{name} wall {i+1}',(x+p[0],b,z+p[1]),(v[0],h,v[1]))
    def house(t,name,kind,x,z,turn,scale=(1,1,1),tint=None,near=True,windows=1.5):
        """a house: with every balcony when one stands before it, as a block with the picture of its front from far away"""
        tint=tint or WALLS[t.n%4]
        if near: t.one(name,kind,HOUSE['texture'],x,z,turn,list(scale),rng=(0,FAR),glow=HOUSE['glow'],glowStrength=windows,tint=tint)
        t.one(name+' far','far-'+kind,FRONT['texture'],x,z,turn,list(scale),rng=(FAR if near else 0,700),glow=FRONT['glow'],glowStrength=windows,tint=tint)
    def row(t,name,kinds,start,front,along,side,near=True,windows=1.5):
        """houses side by side. along: 'x' or 'z', the way the street goes; side: which way they look, 1 to the larger, -1 to the smaller side; start: where the first one begins (they go on in the direction of its sign)"""
        p,way=start
        for i,k in enumerate(kinds):
            w=WIDE[k]; m=p+way*w/2; p+=way*w; turn={('x',1):0,('x',-1):180,('z',1):90,('z',-1):-90}[(along,side)]; off=0
            if k=='house-r': off=3.4*(-1 if {('x',1):1,('x',-1):-1,('z',1):-1,('z',-1):1}[(along,side)]>0 else 1) # its tower stands to one side of its middle
            x,z=(m+off,front) if along=='x' else (front,m+off); t.house(f'{name} {i+1}',k,x,z,turn,(1,1+.02*((i*5)%4),1),near=near,windows=windows)
    def street_lamps(t,places,near=(0,95),much=1):
        """(x, z, kind): kind 5 has five lanterns, 1 is a globe. Every one is a light, too"""
        for x,z,kind in places:
            t.n+=1; room='lamp5' if kind==5 else 'globe'; t.room(f'{"Lantern" if kind==5 else "Globe"} {t.n}',room,x,z,turn=0,to=near[1],thin=True,look={'lamp':{'to':420,'glowStrength':2.1 if kind==5 else 1.9,'tint':'#ffe2b0','glow':'white'}})
            t.s.lamp(f'Light {t.n}',(x,3.7 if kind==5 else 3.2,z),'#ffb060' if kind==5 else '#ffc27c',19 if kind==5 else 17,(2.1 if kind==5 else 1.9)*much)
    def grounds(t,which):
        for w in which:
            if w in GR:
                for m,a,b in GR[w]: t.s.mesh(f'Ground {m}',(0,0,0),m,'n-slabs',**{**LOOKS['slabs'][1],**({'tint':'#dcd6d0'} if w in('north','south') else {})})
            else:
                tx,k={'paris':('n-slabs',{**LOOKS['slabs'][1],'tint':'#dcd6d0'}),'corner':('n-slabs',{**LOOKS['slabs'][1],'tint':'#dcd6d0'}),'track':('n-paved',{'relief':.7,'gloss':.5,'tint':'#b8b4b0'}),'france':('n-slabs',{**LOOKS['slabs'][1],'tint':'#d6cec4'}),'france-road':('p-asphalt',{'relief':.7,'gloss':.4}),'gate':('n-slabs',{**LOOKS['slabs'][1],'tint':'#e0d4c4'}),'mouth':('n-slabs',{**LOOKS['slabs'][1],'tint':'#dcd6d0'})}[w]
                t.s.mesh(f'Ground {w}',(0,0,0),'gr-'+w,tx,**k)
    def old(t,want):
        """things of the first version of the avenue that are still right: want(entity, mesh, position) gives what to change about them, or None"""
        n=0
        for e in t.ev.all:
            m=e['components'].get('MeshRenderer')
            if not m or e.get('parent') or m.get('otherSide'): continue
            k=want(e,m['mesh'],e['components']['Transform3D']['position'])
            if k is None: continue
            q=copy.deepcopy(e); q['components']={a:v for a,v in q['components'].items() if a in('Transform3D','MeshRenderer')}; k=dict(k); 
            if 'scale' in k: q['components']['Transform3D']['scale']=k.pop('scale')
            q['components']['MeshRenderer'].update(k); t.s.n+=1; q['id']=t.s.n; t.s.all.append(q); n+=1
        return n
    def trees(t,z0,z1,skip=lambda x,z:False):
        P=json.load(open('/home/user/meshy-work/g4/places.json')); n=0
        for x,z in P['trees']+P['side']:
            if not z0<=z<=z1 or skip(x,z): continue
            n+=1; k='ficus-a' if n%2 else 'ficus-b'; turn=180*(n//2%2); h=.98+.02*(n*7%4); c=[1.0,h,1.0]; tint=['#ffffff','#f2f6ea','#fafff2'][n%3]
            t.one(f'Ficus {n}',k,'n-green',x,z,turn,c,rng=(0,50),doubleSided=True); t.one(f'Ficus {n} crown',k+'-crown','n-thicket',x,z,turn,c,rng=(0,50),tint=tint); t.one(f'Ficus {n} far','ficus-far','n-green',x,z,turn,c,rng=(50,430),doubleSided=True,tint=tint)
    def terrace(t,name,x,z,turn,kind='a',cloth=0,to=60):
        """tables under parasols. turn: the way the street lies, seen from them (0: towards smaller z)"""
        t.room(name,'terrace-'+kind,x,z,turn,to,look={'cloth':{'tint':CLOTH[cloth%len(CLOTH)],'to':170},'lamp':{'tint':'#ffc890','glowStrength':1.6,'to':90}})
    def avenue(t,z0,z1,sky='n-sky',lamps=(-242,262)):
        """Avenue Habib Bourguiba between two places, with what stands on it"""
        s=t.s; t.grounds(['way','north','south','square','ring','corner','paris','track'])
        look={'p-metal':{'glowStrength':1.6}}
        def want(e,m,p):
            n=e['name']
            if m in('ground-road','marks','marks-ring','lawn','basin','dome','hotel-lac','signs','hall','hana','hana-foot','africa','africa-foot','scholar') or m.startswith(('city-','fill-')):
                k={'dome':{'mesh':'night-dome','texture':sky,'tint':'#ffffff'},'lawn':{'texture':'n-green'},'ground-road':{'relief':.7,'gloss':.5}}.get(m,{})
                if m in('city-n5','city-s5'): return None
                return k
            if m=='cathedral': return {'range':[0,120]}
            if m=='theatre': return {'range':[0,95]}
            if m.startswith('clock'): return {k:'c'+e['components']['MeshRenderer'][k][1:] for k in('texture','glow') if e['components']['MeshRenderer'].get(k,'')[:2]=='t-'}
            if n.startswith('Lake') and m=='box': return {}
            if m in('kiosk',) and z0<p[2]<min(z1,345): return {'glowStrength':1.2,'range':[0,150]}
            if m=='bench' and p[2]<345 and z0<p[2]<z1: return {'range':[0,60]}
            if m.startswith('palm') and p[2]<345: return {'texture':'n-green','range':[0,420]}
            if m=='box' and n.startswith('Scholar'): return {'texture':'n-stone'}
            if m=='bed': return {'texture':'n-green'}
            return None
        t.old(want)
        t.one('Cathedral far','lite-cathedral','p-cathedral',-66.8,305.5,90,rng=(120,900),tint='#fff6e6',glow='p-cathedral',glowStrength=.35); t.one('Theatre far','lite-theatre','p-theatre',47.4,152.5,-90,rng=(95,900),tint='#fff6e6',glow='p-theatre-glow',glowStrength=1.2)
        for e in s.all:
            m=e['components'].get('MeshRenderer',{})
            if m.get('mesh')=='cathedral': m.update(glow='p-cathedral',glowStrength=.35)
        for e in t.ev.all: # the houses, where they stand on the map
            m=e['components'].get('MeshRenderer',{}); 
            if not m.get('mesh','').startswith(('house-','deco-')) or e['name'].startswith('Dark') or e.get('parent'): continue
            T=e['components']['Transform3D']; x,_,z=T['position']
            if z>345: continue
            r=T.get('rotation',[0,0,0,1]); t.house(e['name'],m['mesh'],x,z,round(math.degrees(2*math.atan2(r[1],r[3]))),T.get('scale',[1,1,1]),m.get('tint'),near=z0-30<z<z1+30)
        t.trees(min(z0,-250) if z0<0 else z0-160,345,lambda x,z:88<z<97 and abs(x)>12)
        # lamps: globes between the trees of the promenade, five lanterns at the kerb
        L=[]; i=0; z=float(lamps[0])
        while z<262:
            if not 86<z<101: L.append((4.9 if i%2 else -4.9,z,1))
            i+=1; z+=11.2
        z=lamps[0]+5.6
        while z<262:
            for x in (-17.6,17.6):
                if not (84<z<103) and not (x>0 and 134<z<172): L.append((x,z+(5.6 if x>0 else 0),5))
            z+=22.4
        t.street_lamps(L)
        for i,z in enumerate(np.arange(-226,262,22.4)):
            for x in (-16.9,16.9):
                if 80<z<106 or (x>0 and 132<z<174): continue
                t.room(f'Planter {i} {x}','planter',x,float(z)+(3 if x>0 else 0),90,55)
    def paris(t):
        """Avenue de Paris, with the double track and the stop Ibn Rachiq (lines 2, 3, 4 and 5)"""
        s=t.s; t.room('Rails','gr-rails',0,0,look={'iron':{'tint':'#9aa0a8','gloss':.8},'dark':{'tint':'#1a1b20'}})
        t.row('Paris east',['house-a','deco-c','house-d','house-b','house-c'],(-46,-1),83.6,'x',1); t.row('Paris west',['deco-a','house-c','house-b','deco-b','house-d','house-a'],(-49.5,-1),100.4,'x',-1)
        t.room('Stop west','stop',-122,95.95,0,140,scale=[1,.93,1]); t.solid('Stop west','stop',-122,95.95,0); t.room('Stop east','stop',-122,88.55,180,140,scale=[1,.93,1]); t.solid('Stop east','stop',-122,88.55,180)
        for side,z,q,a in(('west',95.95,1,0),('east',88.55,-1,180)):
            for i,x in enumerate((-8,8)): t.room(f'Shelter {side} {i+1}','shelter',-122+x*q,z+1.75*q,a,140,scale=[1,.93,1],thin=True); t.solid(f'Shelter {side} {i+1}','shelter',-122+x*q,z+1.75*q,a,thin=True)
            for i,x in enumerate((-15.5,0,15.5)): t.room(f'Stop lamp {side} {i+1}','stoplamp',-122+x*q,z+2.8*q,a,140,scale=[1,.93,1],thin=True)
            for i,x in enumerate((-13.2,13.2)): t.room(f'Stop name {side} {i+1}','stopname',-122+x*q,z+2.59*q,a,140,scale=[1,.93,1],thin=True)
        for i,(x,z) in enumerate(((-114.5,97.6),(-121,97.6),(-127.5,97.6),(-117,87),(-126,87))): s.lamp(f'Light of the stop {i+1}',(x,2.35,z),'#e8ecff',9,.8)
        # the wire over the tracks, and what holds it
        for c in (90.6,93.9): t.one(f'Wire {c}','box',None,55,c,0,[414,.022,.022],y=5.6,tint='#15151a')
        for i,x in enumerate(range(-150,-30,24)): t.one(f'Wire over {i+1}','box',None,x,92.1,0,[.025,.025,17],y=6.1,tint='#15151a',rng=(0,80))
        t.street_lamps([(x,z,5) for x in (-44,-66,-88,-104,-140) for z in ((86.0,) if (x//2)%2 else (98.6,))])
    def tram(t,name,x,z,turn=0,riders=False,opens=False):
        """a train of two cars with people in it. It hangs on one thing, so that a script can move it"""
        s=t.s; r=s.add(name,Transform3D={'position':[x,0,z],'rotation':yaw(math.radians(turn)),'scale':[TRAM]*3})
        for i,o in enumerate((8.05,-8.05)):
            s.mesh(f'{name} car {i+1}',(o,.06,0),'citadis-open' if opens and i==1 else 'citadis','p-citadis',turn=0 if i==0 else math.pi,parent=r,glow='n-tram-glow',glowStrength=.8,gloss=.55,relief=.2)
            if riders: s.mesh(f'{name} riders {i+1}',(o,.06,0),'riders-black','white',turn=0 if i==0 else math.pi,parent=r,tint='#5a4632',unlit=True,range=[0,70])
        if opens: # one door of the second car is real: behind the two leaves one sees the inside
            k=dict(turn=math.pi,parent=r); s.mesh(f'{name} room',(-8.05,.06,0),'tram-room','white',unlit=True,**k)
            for q in 'ab': s.mesh(f'{name} leaf {q}',(-8.05,.06,0),'tram-leaf-'+q,'n-tramdoor',glow='n-tramdoor-glow',glowStrength=.8,gloss=.6,**k)
        return r
    def clock(t):
        """the square of the clock tower: water, fence, flags, light from below"""
        s=t.s; t.room('Clock fence','clockfence',2.5,-340.1,0,200)
        for i in range(8): a=i*math.pi/4+.39; t.room(f'Flag {i+1}','flag',2.5+math.sin(a)*22.6,-340.1+math.cos(a)*22.6,math.degrees(a)+90*(i%2)+20,320,look={'flag':{'to':320}})
        for i,(a,c,q,h) in enumerate(((.5,'#ffb070',1.9,3),(2.6,'#ffb070',1.6,3),(4.4,'#ff9a50',1.6,3))): s.lamp(f'Light on the tower {i+1}',(2.5+math.sin(a)*12,h,-340.1+math.cos(a)*12),c,38,q)
        for i in range(12): a=i*math.pi/6; s.add(f'Fountain {i+1}',Transform3D={'position':[2.5+math.sin(a)*13.4,.5,-340.1+math.cos(a)*13.4]},ParticleEmitter={'atlas':'bits','frame':5,'rate':26,'life':[.7,1.15],'speed':[5.4,6.4],'spread':5,'direction':[0,1,0],'pull':[0,-10,0],'area':[.05,.02,.05],'size':[.22,.42],'color':'#d8e8f490','colorEnd':'#d8e8f400'})
