"""The effects of the chapter as projects of Effekseer 1.7 (.efkproj, open them in its editor), their pictures, and the files that the engine plays (.efk).
Lengths are metres, times are sixtieths of a second. `python3 -I efk.py` writes everything into effects/ ."""
import os, sys, base64, subprocess
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/effects'; TOOL='/root/efk/bin170/tool'

# -- the project files ---------------------------------------------------------------------------
def x(tag,*inside): return f'<{tag}>'+''.join(str(i) for i in inside)+f'</{tag}>'
def r(v):
    """A number, or a pair for anything between."""
    lo,hi=(v if isinstance(v,(tuple,list)) else (v,v)); return x('Center',round((lo+hi)/2,5))+x('Max',hi)+x('Min',lo)
def r3(v): return ''.join(x(k,r(c)) for k,c in zip('XYZ',v))
def rgba(c): return ''.join(x(k,v) for k,v in zip('RGBA',c))
def rgbar(c): return ''.join(x(k,r(v)) for k,v in zip('RGBA',c))
def ease(a,b,f,speed=(-20,30)): return x('Start',f(a))+x('End',f(b))+x('StartSpeed',speed[0])+x('EndSpeed',speed[1])

def node(name,life,count=1,every=1,after=0,forever=False,follow=2,ball=None,circle=None,point=None,line=None,turned=True,at=None,go=(0,0,0),pull=(0,0,0),fall=0,drag=0,wind=None,
         turn=(0,0,0),spin=None,size=1,grow=None,draw='sprite',face=0,tex=None,add=True,color=(255,255,255,255),to=None,fade=None,fadein=0,ring=None,sheet=None,scroll=None,first=0,children=()):
    """`ball`: comes out of a ball of this radius, and `go` y is then away from its middle. `circle`: the same with a circle on the ground.
    `face`: 0 looks at the camera, 1 only turns round its own y (a streak), 2 lies as it is turned, 3 looks at the camera and is turned."""
    c=x('MaxGeneration',x('Value',count),x('Infinite',forever))+x('LocationEffectType',follow)+x('RotationEffectType',follow)+x('ScaleEffectType',follow)
    c+=x('RemoveWhenParentIsRemoved',False)+x('Life',r(life))+x('GenerationTime',r(every))+x('GenerationTimeOffset',r(after))
    o=x('Name',name)+x('IsRendered',True)+x('CommonValues',c)
    o+=x('LocationValues',x('Type',1),x('PVA',x('Location',r3(at or (0,0,0))),x('Velocity',r3(go)),x('Acceleration',r3(pull))))
    fields=[]
    if fall: fields.append(x('Type',8)+x('Gravity',x('Gravity',x('X',0)+x('Y',-fall)+x('Z',0))))
    if drag: fields.append(x('Type',7)+x('Power',drag))
    if wind: fields.append(x('Type',1)+x('Power',wind)+x('Turbulence',x('TurbulenceType',0)+x('Seed',3)+x('FieldScale',1.5)+x('Octave',2)))
    if fields: o+=x('LocationAbsValues',*(x(f'LocalForceField{i+1}',f) for i,f in enumerate(fields)))
    g=x('EffectsRotation',turned)
    if ball is not None: g+=x('Type',1)+x('Sphere',x('Radius',r(ball[0] if isinstance(ball,dict) else ball)),x('RotationX',r((-180,180))),x('RotationY',r((-180,180))))
    elif circle is not None: g+=x('Type',3)+x('Circle',x('Division',64),x('Radius',r(circle)),x('AngleStart',r(0)),x('AngleEnd',r(360)),x('AxisDirection',1))
    elif line is not None: g+=x('Type',4)+x('Line',x('Division',32),x('PositionStart',r3(line[0])),x('PositionEnd',r3(line[1])))
    elif point is not None: g+=x('Type',0)+x('Point',x('Location',r3(point)))
    o+=x('GenerationLocationValues',g)
    o+=x('RotationValues',x('Type',1),x('PVA',x('Rotation',r3(turn)),x('Velocity',r3(spin or (0,0,0)))))
    s=size if isinstance(size,(tuple,list)) and len(size)==3 else (size,)*3
    if grow is None: o+=x('ScalingValues',x('Type',1),x('PVA',x('Scale',r3(s))) if len(set(map(str,s)))>1 else '') if len(set(map(str,s)))>1 else x('ScalingValues',x('Type',3),x('SinglePVA',x('Scale',r(s[0]))))
    else:
        g=grow if isinstance(grow,(tuple,list)) and len(grow)==3 else (grow,)*3
        o+=x('ScalingValues',x('Type',2),x('Easing',ease(s,g,r3)))
    m=x('Material',0)+(x('ColorTexture',f'Texture/{tex}.png') if tex else '')+x('AlphaBlend',2 if add else 1)+x('Filter',1)+x('Wrap',0 if scroll else 1)
    if fade: m+=x('FadeOutType',1)+x('FadeOut',x('Frame',fade),x('StartSpeed',0),x('EndSpeed',0))
    if fadein: m+=x('FadeInType',1)+x('FadeIn',x('Frame',fadein))
    if sheet: # (cell in pixels, across, down, frames for each)
        cell,ax,dn,each=sheet
        m+=x('UV',2)+x('UVAnimation',x('AnimationParams',x('Start',x('X',0)+x('Y',0))+x('Size',x('X',cell)+x('Y',cell))+x('FrameLength',x('Value',each),x('Infinite',each==0))+x('FrameCountX',ax)+x('FrameCountY',dn)+x('LoopType',0)+x('StartSheet',r((0,ax*dn-1 if each==0 else 0)))))
    if scroll:
        w,h,vx,vy=scroll
        m+=x('UV',3)+x('UVScroll',x('Start',x('X',r((0,w)))+x('Y',r(0)))+x('Size',x('X',r(w))+x('Y',r(h)))+x('Speed',x('X',r(vx))+x('Y',r(vy))))
    o+=x('RendererCommonValues',m)
    if draw=='sprite':
        col=x('ColorAll',*((x('Type',2),x('Easing',ease(color,to,rgbar,(0,0)))) if to else (x('Type',1),x('Random',rgbar(color))) if any(isinstance(k,(tuple,list)) for k in color) else (x('Type',0),x('Fixed',rgba(color)))))
        o+=x('DrawingValues',x('Type',2),x('Sprite',x('Billboard',face)),col)
    elif draw=='ring':
        a,b,w0,w1=ring # from this radius to that one, and how wide it is
        clear=tuple(color[:3])+(0,)
        def rim(tag,p,q): return x(tag,2)+x(tag+'_Easing',x('Start',x('X',r(p[0]))+x('Y',r(p[1])))+x('End',x('X',r(q[0]))+x('Y',r(q[1])))+x('StartSpeed',30)+x('EndSpeed',-20))
        o+=x('DrawingValues',x('Type',4),x('Ring',x('Billboard',face),x('VertexCount',48),rim('Outer',(a+w0/2,0),(b+w1/2,0)),rim('Inner',(max(0,a-w0/2),0),(max(0,b-w1/2),0)),
            x('CenterRatio',0),x('CenterRatio_Fixed',.5),x('OuterColor',0),x('OuterColor_Fixed',rgba(clear)),x('CenterColor',0),x('CenterColor_Fixed',rgba(color)),x('InnerColor',0),x('InnerColor_Fixed',rgba(clear))))
    else: o+=x('DrawingValues',x('Type',0))
    return x('Node',o,x('Children',*children))

def project(*nodes,end=120):
    return '<?xml version="1.0" encoding="utf-8"?>\n'+x('EffekseerProject',x('Root',x('Name','Root'),x('Children',*nodes)),x('ToolVersion','1.70'),x('Version',3),x('StartFrame',0),x('EndFrame',end),x('IsLoop',True))

# -- the pictures: white, and clear where nothing is ----------------------------------------------
def save(name,a,rgb=None):
    a=np.clip(a,0,1); c=np.ones(a.shape+(3,)) if rgb is None else np.clip(rgb,0,1)
    p=np.dstack([c*255,a*255]).astype(np.uint8); Image.fromarray(p,'RGBA').save(f'{OUT}/Texture/{name}.png',optimize=True)
def field(n,seed,parts=5):
    """Clouds that go on at their edges."""
    g=np.random.default_rng(seed); out=np.zeros((n,n)); amp=1
    for k in range(parts):
        m=4*2**k; v=g.random((m,m)); t=np.arange(n)*m/n; i=t.astype(int); f=t-i; f=f*f*(3-2*f); j=(i+1)%m; i%=m
        a=v[np.ix_(i,i)]*(1-f)[None]+v[np.ix_(i,j)]*f[None]; b=v[np.ix_(j,i)]*(1-f)[None]+v[np.ix_(j,j)]*f[None]
        out+=amp*(a*(1-f)[:,None]+b*f[:,None]); amp*=.55
    return (out-out.min())/(out.max()-out.min())
def pictures():
    def grid(w,h=None): h=h or w; return np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h*2-1)
    X,Y=grid(64); R=np.hypot(X,Y); save('dot',np.clip(1-R,0,1)**2.2+.6*np.clip(1-R*2.6,0,1))
    X,Y=grid(32,128); save('streak',np.clip(1-np.abs(X)/(.12+.75*np.clip((1-Y)/2,0,1)**.8),0,1)**1.3*np.clip((1+Y)*3,0,1)*np.clip((1-Y)/1.7,0,1)**.8)
    X,Y=grid(128); R=np.hypot(X,Y); A=np.arctan2(Y,X); g=np.random.default_rng(4); spikes=sum(np.exp(-(np.angle(np.exp(1j*(A-a)))/w)**2)*np.clip(1-R/l,0,1)**1.4 for a,w,l in zip(np.linspace(0,2*np.pi,13,endpoint=False)+g.normal(0,.14,13),g.uniform(.035,.1,13),g.uniform(.5,1,13)))
    save('flare',spikes+np.clip(1-R*1.9,0,1)**1.6)
    X,Y=grid(128); cross=np.clip(1-np.abs(Y)*16*(1+2*np.abs(X)),0,1)*np.clip(1-np.abs(X),0,1)**1.5; save('cross',cross+cross.T*.7+np.clip(1-np.hypot(X,Y)*3,0,1)**2)
    cell=128; sheet=np.zeros((cell*2,cell*2)); light=np.zeros_like(sheet)
    for k in range(4):
        X,Y=grid(cell); n=field(cell,20+k); n2=field(cell,40+k,6); R=np.hypot(X,Y)+.55*(n-.5); a=np.clip((.78-R)*2.4,0,1)*(.35+.65*n2)
        s=np.s_[(k//2)*cell:(k//2+1)*cell,(k%2)*cell:(k%2+1)*cell]; sheet[s]=a*np.clip((1-np.hypot(X,Y))*6,0,1); light[s]=.62+.5*(n2-.5)-.22*Y
    save('smoke',sheet,np.dstack([light]*3))
    sheet=np.zeros((256,256))
    for k in range(4):
        X,Y=grid(cell); g=np.random.default_rng(60+k); a=np.zeros_like(X)
        for _ in range(26):
            t=g.uniform(0,2*np.pi); d=g.uniform(0,.8)**1.2; q=g.uniform(.03,.17)*(1.1-d); u,v=X-np.cos(t)*d,Y-np.sin(t)*d; al=u*np.cos(t)+v*np.sin(t); ac=-u*np.sin(t)+v*np.cos(t); a=np.maximum(a,np.clip((1-np.hypot(al/(1+2.2*d),ac)/q)*3,0,1))
        sheet[(k//2)*cell:(k//2+1)*cell,(k%2)*cell:(k%2+1)*cell]=a
    save('drops',sheet)
    sheet=np.zeros((128,128)); light=np.zeros_like(sheet)
    for k in range(4):
        X,Y=grid(64); g=np.random.default_rng(80+k); ang=np.sort(g.uniform(0,2*np.pi,3)+np.array([0,2.1,4.2])); a=np.ones_like(X)
        for t in ang: a=np.minimum(a,np.clip((.42-(X*np.cos(t)+Y*np.sin(t)))*22,0,1))
        e=np.minimum.reduce([.42-(X*np.cos(t)+Y*np.sin(t)) for t in ang]); s=np.s_[(k//2)*64:(k//2+1)*64,(k%2)*64:(k%2+1)*64]; sheet[s]=a*(.35+.65*np.exp(-np.clip(e,0,1)*14)); light[s]=.7+.5*np.exp(-np.clip(e,0,1)*18)
    save('shard',sheet,np.dstack([light]*3))
    n=field(256,7,6); save('mist',np.clip((n-.42)*2.4,0,1))

# -- the effects ----------------------------------------------------------------------------------
def sparks(count,speed,life,size,color,to,fall=.004,drag=.06,ball=.05,**k):
    return node('sparks',life,count,0,ball=ball,go=(0,speed,0),fall=fall,drag=drag,size=(size[0],size[1],1),grow=(size[0]*.3,size[1]*.35,1),face=1,tex='streak',color=color,to=to,**k)
W=(255,255,255,255)
EFFECTS={
 # A blow that lands: a flash, sparks, a little of what it hit.
 'hit-light': lambda: project(
    node('flash',(5,6),size=(.7,.9),grow=None,turn=(0,0,(0,360)),face=3,tex='flare',color=W,to=(255,255,255,0)),
    node('glow',8,size=.55,grow=1.3,tex='dot',color=(255,255,255,150),to=(255,255,255,0)),
    sparks(16,(.05,.17),(9,20),(.035,.34),W,(255,255,255,0))),
 'hit-heavy': lambda: project(
    node('flash',7,2,1,size=(1.3,1.7),turn=(0,0,(0,360)),face=3,tex='flare',color=W,to=(255,255,255,0)),
    node('glow',14,size=.9,grow=2.8,tex='dot',color=(255,255,255,170),to=(255,255,255,0)),
    node('ring',13,draw='ring',ring=(.1,1.5,.34,.02),face=0,color=(255,255,255,110),fade=11),
    sparks(34,(.08,.32),(14,34),(.05,.6),W,(255,255,255,0),fall=.007),
    node('dust',(26,44),7,0,ball=.15,go=(0,(.012,.04),0),drag=.04,size=(.5,.8),grow=1.7,turn=(0,0,(0,360)),spin=(0,0,(-1.2,1.2)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(150,146,142,110),to=(120,118,116,0))),
 # Two weapons that meet.
 'parry': lambda: project(
    node('cross',11,size=1.2,grow=3.4,turn=(0,0,18),face=3,tex='cross',color=W,to=(255,235,190,0)),
    node('flash',6,size=(1.4,1.6),turn=(0,0,(0,360)),face=3,tex='flare',color=W,to=(255,255,255,0)),
    node('ring',16,draw='ring',ring=(.2,2.2,.24,.02),face=0,color=(255,232,180,170),fade=14),
    node('ring2',22,after=4,draw='ring',ring=(.1,1.7,.14,.02),face=0,color=(255,232,180,140),fade=16),
    sparks(40,(.1,.36),(16,40),(.035,.5),(255,236,190,255),(255,150,60,0),fall=.008)),
 # Something that was made of water and mud goes back to it.
 'fall-apart': lambda: project(
    node('splash',(16,26),6,1,at=(0,.5,0),ball=.25,go=(0,(.01,.05),0),fall=.004,size=(.8,1.2),grow=2.3,turn=(0,0,(0,360)),face=3,tex='drops',sheet=(128,2,2,0),add=False,color=(96,90,84,255),fade=12),
    node('mist',(50,80),7,2,at=(0,.4,0),ball=.4,go=(0,(.004,.014),0),drag=.03,size=(.9,1.3),grow=3,turn=(0,0,(0,360)),spin=(0,0,(-.6,.6)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(136,142,148,190),to=(120,126,134,0)),
    node('ring',26,draw='ring',ring=(.2,2.6,.6,.1),at=(0,.06,0),turn=(-90,0,0),face=2,color=(190,205,214,110),fade=20),
    node('drops',(22,40),34,0,at=(0,.7,0),ball=.3,go=(0,(.04,.13),0),fall=.007,size=(.05,.24,1),face=1,tex='streak',add=False,color=(118,112,104,255),fade=8)),
 # Glass that breaks.
 'shatter': lambda: project(
    node('flash',6,size=(1.5,1.9),turn=(0,0,(0,360)),face=3,tex='flare',color=(210,238,255,255),to=(160,214,255,0)),
    node('ring',14,draw='ring',ring=(.1,1.6,.3,.02),face=0,color=(170,222,255,90),fade=12),
    node('glass',(30,60),42,0,ball=.35,go=(0,(.03,.14),0),fall=.006,drag=.02,size=(.05,.2),turn=((0,360),(0,360),(0,360)),spin=((-9,9),(-9,9),(-9,9)),face=2,tex='shard',sheet=(64,2,2,0),color=(196,230,255,235),fade=14),
    node('glitter',(40,80),30,0,ball=.5,go=(0,(.005,.05),0),fall=.0007,drag=.05,size=(.03,.075),tex='cross',color=(210,238,255,230),fade=30)),
 # A step out of the world and back: what stays where somebody was.
 'echo-step': lambda: project(
    node('ring',18,draw='ring',ring=(.3,1.6,.5,.04),at=(0,.05,0),turn=(-90,0,0),face=2,color=(120,214,255,200),fade=14),
    node('veil',(16,24),5,0,at=(0,1,0),point=((-.25,.25),(-.6,.6),(-.25,.25)),size=(.7,1.4,1),grow=(1.2,2,1),face=0,tex='smoke',sheet=(128,2,2,0),color=(90,190,240,110),to=(40,90,170,0)),
    node('motes',(20,44),20,.3,circle=(.1,.7),turned=False,go=(0,(.015,.05),0),drag=.03,size=(.03,.08),tex='dot',color=(170,234,255,255),fade=16)),
 # The ground opens: stones' dust, water that is thrown up, light from below.
 'mouth': lambda: project(
    node('light',34,2,6,at=(0,.4,0),size=1.6,grow=4.4,tex='dot',color=(255,84,48,150),to=(255,40,20,0)),
    node('ring',30,draw='ring',ring=(.4,4.2,.9,.1),at=(0,.07,0),turn=(-90,0,0),face=2,color=(255,120,84,150),fade=24),
    node('spout',(18,30),22,1,circle=(.2,1),turned=False,go=((-.02,.02),(.07,.16),(-.02,.02)),fall=.007,size=(.25,.9,1),grow=(.5,1.1,1),face=1,tex='drops',sheet=(128,2,2,0),add=False,color=(112,104,102,255),fade=10),
    node('dust',(50,90),14,1,circle=(.6,1.5),turned=False,go=((-.012,.012),(.006,.022),(-.012,.012)),drag=.03,size=(.9,1.4),grow=3.2,turn=(0,0,(0,360)),spin=(0,0,(-.6,.6)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(110,96,96,220),to=(70,62,66,0)),
    node('embers',(50,110),40,1,circle=(.1,1.1),turned=False,go=((-.008,.008),(.02,.055),(-.008,.008)),wind=.0008,drag=.02,size=(.025,.06),tex='dot',color=(255,150,84,255),to=(255,50,20,0))),
 # It burns for as long as it is wanted.
 'ember': lambda: project(
    node('embers',(60,130),1,5,forever=True,point=((-.12,.12),(0,.1),(-.12,.12)),go=((-.003,.003),(.008,.022),(-.003,.003)),wind=.0006,size=(.014,.035),tex='dot',color=(255,176,96,255),to=(255,60,24,0)),
    node('glow',40,1,20,forever=True,size=(.5,.6),tex='dot',color=(255,140,70,46),fadein=20,fade=20)),
 # A wave that goes through the ground from one who is very strong.
 'quake': lambda: project(
    node('ring',18,draw='ring',ring=(.4,3,.8,.1),at=(0,.08,0),turn=(-90,0,0),face=2,color=(255,150,110,150),fade=15),
    node('dust',(36,60),40,0,circle=(.6,1),go=((.05,.09),.008,0),drag=.02,size=(.8,1.2),grow=3.2,turn=(0,0,(0,360)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(120,106,104,150),to=(90,80,82,0)),
    node('stones',(26,44),36,0,circle=(.4,1.6),turned=False,go=((-.05,.05),(.07,.2),(-.05,.05)),fall=.009,size=(.05,.14),turn=(0,0,(0,360)),spin=(0,0,(-14,14)),face=3,tex='shard',sheet=(64,2,2,0),add=False,color=(120,112,106,255),fade=8)),
}

def assets(said=None):
    """The assets of the project: every effect (or those that `said` names), and the atlases that it needs."""
    out=[]; used=set()
    import re
    for name in EFFECTS:
        if said is not None and f"'fx-{name}'" not in said: continue
        s=open(f'{OUT}/{name}.efkproj').read(); t=sorted(set(re.findall(r'<ColorTexture>Texture/([\w-]+)\.png',s))); used|=set(t)
        out.append({'id':'fx-'+name,'kind':'effect','source':'builtin:effect','effect':{'file':base64.b64encode(open(f'{OUT}/{name}.efk','rb').read()).decode(),'pictures':{f'Texture/{k}.png':'efk-'+k for k in t}}})
    return out,sorted(used)

files={}
def atlases(names,out):
    """The pictures as assets of the project in the folder `out`, whose `files` gets what this fills `files` with."""
    import hashlib,shutil
    A=[]
    for k in names:
        p=f'{OUT}/Texture/{k}.png'; w,h=Image.open(p).size; b=open(p,'rb').read(); d=hashlib.sha256(b).hexdigest()[:32]; shutil.copy(p,f'{out}/assets/{d}.png'); files[f'assets/efk-{k}.png']=d
        A.append({'id':'efk-'+k,'kind':'atlas','source':f'assets/efk-{k}.png','grid':{'cell':[w,h],'columns':1,'frames':1}})
    return A

if __name__=='__main__':
    os.makedirs(OUT+'/Texture',exist_ok=True); pictures(); pairs=[]
    for name,f in EFFECTS.items(): open(f'{OUT}/{name}.efkproj','w').write(f()); pairs+=[f'{name}.efkproj',f'{name}.efk']
    sys.exit(subprocess.run([TOOL,*pairs],cwd=OUT).returncode)
