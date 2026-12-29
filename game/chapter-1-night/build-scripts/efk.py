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

def node(name,life,count=1,every=1,after=0,forever=False,follow=2,ball=None,cone=None,circle=None,point=None,line=None,turned=True,at=None,go=(0,0,0),pull=(0,0,0),fall=0,drag=0,wind=None,
         turn=(0,0,0),turnto=None,spin=None,size=1,grow=None,draw='sprite',face=0,tex=None,add=True,color=(255,255,255,255),to=None,fade=None,fadein=0,ring=None,sheet=None,scroll=None,first=0,corners=None,children=()):
    """`ball`: comes out of a ball of this radius, and `go` y is then away from its middle. `circle`: the same with a circle on the ground.
    `cone`: (radius, (from, to), (from, to)): a part of the ball; the first pair is -90 for straight ahead and 0 for up, the second goes to the sides.
    `face`: 0 looks at the camera, 1 only turns round its own y (a streak), 2 lies as it is turned, 3 looks at the camera and is turned.
    `corners`: how solid it is below and above, 0 to 255. `follow`: 2 it goes along with the effect, 1 it stays where it came out, so that rain stays rain when the effect follows somebody.
    `turnto`: it is turned from `turn` to this while it lives, quickly at first."""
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
    elif cone is not None: g+=x('Type',1)+x('Sphere',x('Radius',r(cone[0])),x('RotationX',r(cone[1])),x('RotationY',r(cone[2])))
    elif circle is not None: g+=x('Type',3)+x('Circle',x('Division',64),x('Radius',r(circle)),x('AngleStart',r(0)),x('AngleEnd',r(360)),x('AxisDirection',1))
    elif line is not None: g+=x('Type',4)+x('Line',x('Division',32),x('PositionStart',r3(line[0])),x('PositionEnd',r3(line[1])))
    elif point is not None: g+=x('Type',0)+x('Point',x('Location',r3(point)))
    o+=x('GenerationLocationValues',g)
    o+=x('RotationValues',x('Type',2),x('Easing',ease(turn,turnto,r3,(-20,30)))) if turnto else x('RotationValues',x('Type',1),x('PVA',x('Rotation',r3(turn)),x('Velocity',r3(spin or (0,0,0)))))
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
        lo,hi=corners or (255,255) # how solid it is below and above
        o+=x('DrawingValues',x('Type',2),x('Sprite',x('Billboard',face),*((x('Color',1),*(x('Color_Fixed_'+k,rgba((255,255,255,a))) for k,a in (('LL',lo),('LR',lo),('UL',hi),('UR',hi)))) if corners else ())),col)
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
    sheet=np.zeros((256,256))
    for k in range(4):
        X,Y=grid(cell); n=field(cell,120+k,5); n2=field(cell,140+k,6); up=(1-Y)/2; w=.62*np.clip(1-up,0,1)**.7*np.clip(up*5+.35,0,1); a=np.clip((w-np.abs(X+.55*(n-.5)*up)-.35*(n2-.5)*up)*3.4,0,1)*np.clip((1-np.abs(Y))*6,0,1)
        sheet[(k//2)*cell:(k//2+1)*cell,(k%2)*cell:(k%2+1)*cell]=a
    save('flame',sheet)
    sheet=np.zeros((256,256))
    for k in range(4):
        X,Y=grid(cell); g=np.random.default_rng(160+k); a=np.zeros_like(X)
        def run(q,b,n,amp):
            pts=np.linspace(q,b,n+1); d=np.array([-(b-q)[1],(b-q)[0]]); pts[1:-1]+=d*g.normal(0,amp,(n-1,1)); return pts
        path=run(np.array([-.92,0.]),np.array([.92,0.]),13,.075); lines=[(path,1.)]+[(run(path[i],path[i]+np.array([g.uniform(.1,.4),g.uniform(.25,.55)*g.choice([-1,1])]),6,.12),.55) for i in g.choice(np.arange(2,11),3,False)]
        for pts,much in lines:
            for q,b in zip(pts,pts[1:]):
                v=b-q; t=np.clip(((X-q[0])*v[0]+(Y-q[1])*v[1])/(v@v),0,1); r_=np.hypot(X-q[0]-t*v[0],Y-q[1]-t*v[1]); a=np.maximum(a,much*(np.clip(1-r_/.022,0,1)**.7+.34*np.exp(-r_/.05)))
        sheet[(k//2)*cell:(k//2+1)*cell,(k%2)*cell:(k%2+1)*cell]=a*np.clip((1-np.maximum(np.abs(X),np.abs(Y)))*9,0,1)
    save('bolt',sheet)
    X,Y=grid(256); Y=-Y; R=np.hypot(X,Y); A=np.degrees(np.arctan2(Y,X)); t=np.clip((A+5)/165,0,1) # 0 at the right, where the blow is, 1 at the left, where it began
    wide=.05+.4*np.sin(np.pi*np.clip(t,0,1)**.62)**.9; q=np.clip((.94-R)/wide,0,1); lines=np.interp(R*90,np.arange(100),np.random.default_rng(9).random(100)); here=(A>-5)&(A<160)&(R<.975)
    body=(1-q)**1.5*(.4+.6*lines)+np.exp(-((R-.915)/.016)**2)*1.1; save('crescent',np.where(here,body*np.clip((.975-R)/.03,0,1)*np.clip(t*22,0,1)*np.clip(1-t,0,1)**.85,0))
    def lattice(h,w,my,mx,seed):
        g=np.random.default_rng(seed); v=g.random((my,mx)); a=np.arange(h)*my/h; b=np.arange(w)*mx/w; i,j=a.astype(int),b.astype(int); f,q=a-i,b-j; f=f*f*(3-2*f); q=q*q*(3-2*q); i2,j2=(i+1)%my,(j+1)%mx
        return (v[np.ix_(i,j)]*(1-q)+v[np.ix_(i,j2)]*q)*(1-f)[:,None]+(v[np.ix_(i2,j)]*(1-q)+v[np.ix_(i2,j2)]*q)*f[:,None]
    n=.5*lattice(256,256,2,24,1)+.32*lattice(256,256,4,56,2)+.18*lattice(256,256,9,110,3); save('falls',np.clip((n-.5)*4.2,0,1)**1.25)
    sheet=np.zeros((128,128)); light=np.zeros_like(sheet) # leaves of the ficus: small, oval, with a point, seen from four sides
    for k,(w,turn) in enumerate(((.46,.3),(.3,-.8),(.16,1.2),(.4,2.2))):
        X,Y=grid(64); c_,s_=np.cos(turn),np.sin(turn); u,v=X*c_+Y*s_,-X*s_+Y*c_; e=w*np.sqrt(np.clip(1-(u/.86)**2,0,1))*(1-.28*u); a=np.clip((e-np.abs(v))*14,0,1)*(np.abs(u)<.86); a=np.maximum(a,np.clip((.035-np.abs(v))*30,0,1)*((u<-.8)&(u>-.98)))
        q=np.s_[(k//2)*64:(k//2+1)*64,(k%2)*64:(k%2+1)*64]; sheet[q]=a; light[q]=.62+.38*np.exp(-(v/.045)**2)+.16*np.sign(v)
    save('leaf',sheet,np.dstack([light]*3))
    sheet=np.zeros((128,128)) # a starling in four moments of a beat of its wings
    for k,up in enumerate((.55,.12,-.38,.05)):
        X,Y=grid(64); Y=-Y; ax=np.abs(X); wing=np.clip((.115*(1-ax/.98)+.02-np.abs(Y-up*ax**1.15))*26,0,1)*(ax<.96); body=np.clip((1-np.hypot(X/.13,(Y+.02)/.17))*6,0,1)
        sheet[(k//2)*64:(k//2+1)*64,(k%2)*64:(k%2+1)*64]=np.maximum(wing,body)
    save('bird',sheet)
    n=field(256,7,6); save('mist',np.clip((n-.42)*2.4,0,1))

# -- the effects ----------------------------------------------------------------------------------
def sparks(count,speed,life,size,color,to,fall=.004,drag=.06,ball=.05,**k):
    return node('sparks',life,count,0,ball=ball,go=(0,speed,0),fall=fall,drag=drag,size=(size[0],size[1],1),grow=(size[0]*.3,size[1]*.35,1),face=1,tex='streak',color=color,to=to,**k)
W=(255,255,255,255)
def wall(w,h):
    q=w/9.2; e=w/2-.1; tall=h/4.6
    return project(
        node('sheet',200,1,100,forever=True,at=(0,h*.51,0),size=(w+.1,h*1.02,1),face=2,tex='falls',corners=(255,0),scroll=(300*q,150*tall,0,.8),color=(58,140,190,128),fadein=70,fade=70),
        node('fast',160,1,80,forever=True,at=(0,h*.37,.1),size=(w+.1,h*.74,1),face=2,tex='falls',corners=(255,0),scroll=(420*q,170*tall,0,1.9),color=(118,190,224,82),fadein=60,fade=60),
        node('drops',(70,130),1,2.6/q,forever=True,point=((-e,e),(.05,h*.35),(-.22,.22)),go=((-.001,.001),(.018*tall,.05*tall),(-.001,.001)),size=((.016,.03),(.18,.6),1),face=1,tex='streak',color=(176,226,255,190),fadein=14,fade=40),
        *([node('crest',(60,90),1,13/q,forever=True,point=((-e,e),(h*.74,h*.94),(-.1,.1)),go=((-.002,.002),(.004,.012),(-.003,.003)),size=((1.1,1.8),(.7,1.1),1),grow=((1.7,2.4),(1,1.4),1),tex='smoke',sheet=(128,2,2,0),color=(74,150,196,58),fadein=20,fade=40)] if w>4 else []),
        node('foot',(80,120),1,16/q,forever=True,point=((-e,e),(.5,.8),(-.3,.3)),go=((-.002,.002),(.0,.002),(-.006,.006)),size=((1.4,2),(.8,1.1),1) if w>4 else ((.8,1.1),(.6,.8),1),grow=((2.2,3),(1,1.4),1) if w>4 else ((1.2,1.6),(.7,1),1),tex='smoke',sheet=(128,2,2,0),color=(110,176,210,54),fadein=30,fade=50))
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
 # The burning lamp in the hand of mud, for a second and a half: it is played again as long as it burns.
 'lamp': lambda: project(
    node('fire',(20,32),9,9,point=((-.04,.04),0,(-.04,.04)),go=((-.002,.002),(.007,.013),(-.002,.002)),size=((.34,.46),(.62,.8),1),grow=(.12,(.8,1.05),1),face=1,tex='flame',sheet=(128,2,2,0),color=(255,176,84,235),to=(255,58,18,0),fadein=5),
    node('heart',(16,24),9,9,go=(0,(.003,.006),0),size=(.2,(.34,.42),1),grow=(.07,.5,1),face=1,tex='flame',sheet=(128,2,2,0),color=(255,236,186,255),to=(255,150,60,0),fadein=4),
    node('smoke',(70,110),4,22,at=(0,.35,0),go=((-.002,.002),(.011,.017),(-.002,.002)),wind=.0004,size=(.24,.34),grow=1.25,turn=(0,0,(0,360)),spin=(0,0,(-.7,.7)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(38,34,36,120),to=(30,28,32,0),fadein=18),
    node('embers',(40,90),8,11,ball=.08,go=((-.004,.004),(.012,.03),(-.004,.004)),wind=.0011,size=(.014,.034),tex='dot',color=(255,184,100,255),to=(255,54,18,0)),end=160),
 # The flame goes out for good.
 'lights-out': lambda: project(
    node('flash',9,2,2,size=(1.8,2.3),turn=(0,0,(0,360)),face=3,tex='flare',color=(255,226,170,255),to=(255,120,40,0)),
    node('fire',(16,34),13,0,ball=.2,go=(0,(.02,.075),0),drag=.06,size=(.55,.9),grow=1.5,turn=(0,0,(0,360)),spin=(0,0,(-3,3)),face=3,tex='smoke',sheet=(128,2,2,0),color=(255,150,62,255),to=(190,30,10,0)),
    node('ring',24,draw='ring',ring=(.2,3.6,.5,.04),at=(0,-1.3,0),turn=(-90,0,0),face=2,color=(255,150,80,190),fade=20),
    sparks(46,(.08,.27),(24,58),(.04,.42),(255,220,150,255),(255,60,16,0),fall=.0055,drag=.035),
    node('smoke',(80,140),11,2.4,after=6,ball=.3,go=(0,(.008,.024),0),drag=.02,wind=.0004,size=(.6,1),grow=3,turn=(0,0,(0,360)),spin=(0,0,(-.6,.6)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(48,42,44,120),to=(64,60,66,0),fadein=22),
    node('embers',(60,140),34,1,ball=.35,go=(0,(.008,.03),0),wind=.001,drag=.02,size=(.018,.045),tex='dot',color=(255,176,90,255),to=(255,44,14,0)),end=150),
 # Someone pulls himself out over the edge: the mud swells, spills and drips.
 'climb': lambda: project(
    node('body',(26,38),9,2.4,circle=(.05,.4),turned=False,go=((-.006,.006),(.018,.04),(-.006,.006)),fall=.0022,size=(.42,.62),grow=.95,turn=(0,0,(0,360)),spin=(0,0,(-1.4,1.4)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(92,82,74,255),to=(74,66,60,0)),
    node('swell',(20,32),14,1.6,circle=(.1,.5),turned=False,go=((-.016,.016),(.045,.095),(-.016,.016)),fall=.0052,size=(.6,.95),grow=1.7,turn=(0,0,(0,360)),face=3,tex='drops',sheet=(128,2,2,0),add=False,color=(112,100,90,255),fade=9),
    node('drops',(24,44),28,.7,circle=(.1,.5),turned=False,go=((-.028,.028),(.05,.12),(-.028,.028)),fall=.007,size=(.06,.26,1),face=1,tex='streak',add=False,color=(132,120,108,255),fade=8),
    node('ring',34,2,9,draw='ring',ring=(.2,1.9,.3,.05),at=(0,.05,0),turn=(-90,0,0),face=2,color=(150,160,160,110),fade=28),
    node('steam',(50,80),6,4,circle=(.2,.6),turned=False,go=(0,(.005,.014),0),drag=.02,size=(.5,.8),grow=1.9,turn=(0,0,(0,360)),spin=(0,0,(-.5,.5)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(122,118,120,90),to=(110,110,116,0))),
 # Electricity that jumps: the line over the metro, a door that is forced.
 'volt': lambda: project(
    node('bolt',(2,4),7,(2,5),ball=.05,size=(1,1.9),turn=(0,0,(0,360)),face=3,tex='bolt',sheet=(128,2,2,0),color=(196,228,255,255)),
    node('flash',5,3,(4,8),size=(.7,1.1),turn=(0,0,(0,360)),face=3,tex='flare',color=(210,234,255,255),to=(120,180,255,0)),
    node('glow',22,size=2.6,grow=1.4,tex='dot',color=(120,176,255,90),to=(60,110,255,0)),
    node('sparks',(24,54),40,.6,ball=.05,go=(0,(.03,.13),0),fall=.0055,drag=.02,size=(.022,.2,1),grow=(.01,.06,1),face=1,tex='streak',color=(255,240,210,255),to=(255,120,30,0)),
    node('smoke',(40,70),4,5,go=(0,(.006,.014),0),size=(.25,.4),grow=1.1,turn=(0,0,(0,360)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(120,122,130,90),to=(110,112,120,0))),
 # Water that something falls into.
 'splash': lambda: project(
    node('crown',(20,30),16,0,circle=(.18,.4),turned=False,go=((-.028,.028),(.05,.095),(-.028,.028)),fall=.0062,size=(.3,.75,1),grow=(.55,.9,1),face=1,tex='drops',sheet=(128,2,2,0),color=(150,190,204,120),fade=12),
    node('drops',(24,46),30,.2,circle=(.1,.4),turned=False,go=((-.045,.045),(.06,.15),(-.045,.045)),fall=.0072,size=(.028,.17,1),face=1,tex='streak',color=(204,230,240,210),fade=8),
    node('rings',(34,46),3,8,draw='ring',ring=(.15,2.1,.22,.04),at=(0,.04,0),turn=(-90,0,0),face=2,color=(190,222,232,130),fade=34),
    node('spray',(30,52),6,1,ball=.25,go=(0,(.008,.02),0),drag=.03,size=(.5,.8),grow=1.9,turn=(0,0,(0,360)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(176,194,202,80),to=(160,180,190,0))),
 # Feet that push off hard or land.
 'kick-up': lambda: project(
    node('dust',(22,40),11,0,circle=(.1,.2),go=((.016,.034),(.003,.008),0),drag=.06,size=(.34,.52),grow=1.25,turn=(0,0,(0,360)),spin=(0,0,(-1,1)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(184,174,162,150),to=(150,144,138,0)),
    node('grit',(12,24),10,0,circle=(.05,.25),turned=False,go=((-.03,.03),(.02,.055),(-.03,.03)),fall=.005,size=(.022,.05),turn=(0,0,(0,360)),face=3,tex='shard',sheet=(64,2,2,0),add=False,color=(168,158,146,255),fade=5)),
 # Steam out of an old pipe, for a second and a half.
 'steam': lambda: project(
    node('jet',(40,66),26,3,ball=.04,go=((-.004,.004),(.024,.044),(-.004,.004)),drag=.025,wind=.0003,size=(.16,.26),grow=(1.1,1.5),turn=(0,0,(0,360)),spin=(0,0,(-1,1)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(206,212,216,84),to=(180,190,198,0),fadein=4),end=150),
 # A pipe blows across the way, straight ahead, for as long as it is held open.
 'jet': lambda: project(
    node('core',(16,24),1,.24,forever=True,cone=(.06,(-93,-87),(-3,3)),go=(0,(.19,.25),0),drag=.012,size=(.26,.4),grow=(1.3,1.9),turn=(0,0,(0,360)),spin=(0,0,(-3,3)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(232,240,246,205),to=(186,200,210,0),fadein=2),
    node('needles',(9,14),1,.42,forever=True,cone=(.04,(-94,-86),(-4,4)),go=(0,(.27,.36),0),size=(.022,.85,1),face=1,tex='streak',color=(226,242,255,170),fade=6),
    node('cloud',(40,64),1,2.4,forever=True,point=((-.35,.35),(-.2,.3),(-4.2,-1.8)),go=((-.008,.008),(.006,.017),(-.016,-.002)),drag=.02,size=(.8,1.2),grow=(1.9,2.8),turn=(0,0,(0,360)),spin=(0,0,(-.7,.7)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(184,198,210,110),to=(130,146,160,0),fadein=8),
    node('drops',(20,34),1,1.1,forever=True,cone=(.05,(-98,-74),(-9,9)),go=(0,(.1,.2),0),fall=.004,size=(.016,.13,1),face=1,tex='streak',color=(204,224,240,200),fade=6)),
 # Steam out of a valve that has too much of it.
 'leak': lambda: project(
    node('jet',(18,30),1,.7,forever=True,cone=(.1,(-62,-34),(-26,26)),go=(0,(.055,.11),0),drag=.02,size=(.12,.2),grow=(.8,1.2),turn=(0,0,(0,360)),spin=(0,0,(-2,2)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(222,232,238,120),to=(180,194,206,0),fadein=2),
    node('needles',(9,15),1,1.2,forever=True,cone=(.06,(-70,-30),(-34,34)),go=(0,(.09,.16),0),size=(.016,.4,1),face=1,tex='streak',color=(226,242,255,150),fade=6)),
 # Light that comes up out of water that is not quite at rest.
 'glimmer': lambda: project(
    node('motes',(130,230),1,3.4,forever=True,circle=(.2,5.2),turned=False,go=((-.0015,.0015),(.0035,.0105),(-.0015,.0015)),wind=.00006,size=(.02,.046),tex='dot',color=(150,216,255,235),to=(90,150,255,0),fadein=30),
    node('threads',(90,150),1,13,forever=True,circle=(.4,4.8),turned=False,go=(0,(.002,.006),0),size=(.03,(.7,1.5),1),grow=(.012,(1.6,2.6),1),face=1,tex='streak',color=(120,196,255,88),to=(60,110,255,0),fadein=40)),
 # Somebody speaks in the water of a basin.
 'speaks': lambda: project(
    node('rings',(44,52),1,11,forever=True,draw='ring',ring=(.04,.62,.05,.012),at=(0,.01,0),turn=(-90,0,0),face=2,color=(190,255,236,190),fadein=4,fade=34),
    node('motes',(60,110),1,2.4,forever=True,circle=(0,.58),turned=False,go=((-.001,.001),(.004,.012),(-.001,.001)),wind=.00005,size=(.012,.028),tex='dot',color=(176,255,232,255),to=(120,220,255,0),fadein=14),
    node('light',(50,70),1,17,forever=True,at=(0,.12,0),size=(1.0,1.5),tex='dot',color=(120,255,220,40),fadein=20,fade=30)),
 # The Herald. It runs: what the floor gives, and what its weapon draws out of the stone. Straight ahead is forward; the game takes it along.
 'rush': lambda: project(
    node('dust',(30,52),1,.55,forever=True,follow=1,point=((-.6,.6),(.05,.35),(-.2,.7)),go=((-.012,.012),(.008,.03),(-.006,.006)),drag=.03,size=(.5,.8),grow=(1.6,2.3),turn=(0,0,(0,360)),spin=(0,0,(-1,1)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(118,104,102,150),to=(76,66,66,0)),
    node('sparks',(14,30),1,.3,forever=True,follow=1,at=(.9,.05,-.2),cone=(.1,(52,82),(-24,24)),go=(0,(.06,.17),0),fall=.0058,size=(.022,.3,1),face=1,tex='streak',color=(255,190,120,255),to=(255,60,20,0)),
    node('lines',(8,13),1,.5,forever=True,point=((-1,1),(.3,2.5),(-.6,.6)),turn=(90,0,0),go=(0,0,(.05,.1)),size=(.022,(1.2,2.2),1),face=2,tex='streak',color=(255,140,104,130),fadein=2,fade=5),
    node('heat',(16,24),1,2.2,forever=True,follow=1,point=((-.4,.4),(.7,1.9),(-.2,.4)),size=(1.5,2.2),grow=.7,tex='dot',color=(255,66,36,62),fadein=4,fade=12)),
 # A wave that runs over the wet floor in a ring, a hundred and forty steps for twenty-one metres.
 'wave': lambda: project(
    node('crest',(138,142),120,0,follow=1,circle=(.45,.6),go=(.15,(.0004,.0014),0),size=(.6,.95),grow=(1.2,1.8),turn=(0,0,(0,360)),spin=(0,0,(-1,1)),face=3,tex='smoke',sheet=(128,2,2,0),color=(255,255,255,92),fadein=6,fade=56),
    node('beads',(134,142),130,0,follow=1,circle=(.45,.75),go=((.146,.152),(.0004,.004),0),size=(.03,.075),tex='dot',color=(255,255,255,235),fadein=6,fade=50),
    node('spray',(138,142),84,0,follow=1,circle=(.5,.66),go=(.15,(.0003,.0012),0),size=(.034,(.45,.95),1),face=1,tex='streak',color=(255,255,255,190),fadein=5,fade=60),
    node('mist',(138,142),40,0,follow=1,circle=(.3,.5),go=((.13,.142),(.0008,.002),0),size=(.9,1.3),grow=(2.2,3),turn=(0,0,(0,360)),face=3,tex='smoke',sheet=(128,2,2,0),color=(255,255,255,40),fadein=8,fade=70)),
 # The high one stands like a wall of fire as tall as he is.
 'wave-high': lambda: project(
    node('crest',(138,142),120,0,follow=1,circle=(.45,.6),turned=True,go=(.15,(.002,.0065),0),size=(.9,1.5),grow=(1.5,2.3),turn=(0,0,(0,360)),spin=(0,0,(-1.4,1.4)),face=3,tex='smoke',sheet=(128,2,2,0),color=(255,255,255,96),fadein=6,fade=50),
    node('tongues',(138,142),150,0,follow=1,circle=(.5,.66),go=(.15,(.0008,.004),0),size=(.06,(1.4,2.7),1),face=1,tex='streak',color=(255,255,255,210),fadein=5,fade=52),
    node('embers',(80,136),90,0,follow=1,circle=(.5,.7),go=((.138,.15),(.006,.02),0),size=(.03,.075),tex='dot',color=(255,236,200,255),fade=40)),
 # Where the water boils, it comes out.
 'boils': lambda: project(
    node('rings',(16,24),1,4,forever=True,draw='ring',ring=(.04,.36,.05,.02),point=((-1.2,1.2),(.02,.05),(-1.2,1.2)),turn=(-90,0,0),face=2,color=(255,120,90,190),fade=14),
    node('hops',(14,24),1,1,forever=True,circle=(0,1.2),turned=False,go=((-.012,.012),(.03,.07),(-.012,.012)),fall=.005,size=(.022,.14,1),face=1,tex='streak',color=(255,140,112,220),fade=6),
    node('light',(18,26),1,5,forever=True,at=(0,.2,0),size=(1.8,2.6),grow=3.6,tex='dot',color=(255,48,28,84),fadein=6,fade=14),
    node('threads',(16,28),1,2.2,forever=True,circle=(.1,1.1),turned=False,go=(0,(.02,.05),0),size=(.034,(.6,1.5),1),grow=(.01,(1.4,2.6),1),face=1,tex='streak',color=(255,84,54,190),to=(255,40,20,0),fadein=4)),
 # And out of it.
 'bursts': lambda: project(
    node('flash',12,size=(3.4,4),grow=5.4,at=(0,1.2,0),turn=(0,0,(0,360)),face=3,tex='flare',color=(255,150,120,235),to=(255,40,20,0)),
    node('crown',(28,44),30,0,circle=(.4,.95),turned=False,go=((-.05,.05),(.09,.2),(-.05,.05)),fall=.0068,size=(.6,1.5,1),grow=(1.0,1.8,1),face=1,tex='drops',sheet=(128,2,2,0),add=False,color=(104,44,42,225),fade=16),
    node('drops',(26,52),64,.1,circle=(.2,.8),turned=False,go=((-.09,.09),(.09,.25),(-.09,.09)),fall=.0074,size=(.03,.24,1),face=1,tex='streak',color=(255,150,122,235),fade=10),
    node('rings',(30,40),3,7,draw='ring',ring=(.5,5.2,.7,.05),at=(0,.06,0),turn=(-90,0,0),face=2,color=(255,96,66,150),fade=30),
    node('column',(18,28),14,.4,circle=(.1,.7),turned=False,go=(0,(.03,.09),0),size=(.07,(1.6,3.4),1),grow=(.02,(3,4.6),1),face=1,tex='streak',color=(255,110,74,200),to=(255,40,20,0)),
    node('mist',(40,70),9,1,ball=.7,go=(0,(.006,.016),0),drag=.03,size=(1.2,1.8),grow=3,turn=(0,0,(0,360)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(120,84,82,120),to=(90,70,72,0))),
 # A tie is cut: the red flies back, and the water under it is clear again.
 'snaps': lambda: project(
    node('flash',10,size=(3,3.6),grow=4.6,turn=(0,0,(0,360)),face=3,tex='flare',color=(255,190,160,255),to=(255,60,30,0)),
    node('shreds',(26,46),52,0,ball=.2,go=(0,(.05,.24),0),drag=.07,size=(.035,.7,1),grow=(.01,.2,1),face=1,tex='streak',color=(255,120,84,255),to=(255,40,20,0)),
    node('shards',(34,64),24,0,ball=.35,go=(0,(.04,.15),0),fall=.006,size=(.05,.2),turn=((0,360),(0,360),(0,360)),spin=((-9,9),(-9,9),(-9,9)),face=2,tex='shard',sheet=(64,2,2,0),color=(255,150,120,255),fade=14),
    node('clear',(40,70),40,.4,ball=.4,go=((-.02,.02),(.03,.1),(-.02,.02)),fall=.0048,size=(.026,.2,1),face=1,tex='streak',color=(150,220,255,235),fade=12),
    node('ring',24,draw='ring',ring=(.2,3.6,.5,.04),at=(0,-1.3,0),turn=(-90,0,0),face=2,color=(140,216,255,170),fade=18)),
 # Nothing holds it together any more: light comes out of every crack, and the mud runs off it.
 'dissolves': lambda: project(
    node('motes',(80,150),190,.8,point=((-.55,.55),(.1,2.7),(-.45,.45)),go=((-.007,.007),(.008,.034),(-.007,.007)),drag=.005,wind=.0009,size=(.026,.08),tex='dot',color=(255,150,104,255),to=(150,226,255,0),fadein=6),
    node('rays',(24,46),26,5,point=((-.4,.4),(.5,2.2),(-.3,.3)),turn=(0,0,(0,360)),spin=(0,0,(-.5,.5)),size=(.07,(2.4,4.8),1),face=3,tex='streak',color=(255,206,176,150),fadein=8,fade=18),
    node('runs',(30,50),70,1.7,point=((-.5,.5),(.8,2.5),(-.4,.4)),go=((-.008,.008),(-.01,.02),(-.008,.008)),fall=.0042,size=(.05,.3,1),face=1,tex='streak',add=False,color=(74,62,58,255),fade=8),
    node('steam',(60,100),18,7,point=((-.5,.5),(.3,2),(-.4,.4)),go=(0,(.006,.016),0),size=(.8,1.2),grow=(1.9,2.6),turn=(0,0,(0,360)),spin=(0,0,(-.5,.5)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(132,112,110,80),to=(120,120,130,0),fadein=10),
    node('rings',(50,64),4,30,draw='ring',ring=(.4,5.5,.6,.05),at=(0,.08,0),turn=(-90,0,0),face=2,color=(255,150,110,130),fade=44),end=230),
 # The Hinge wakes: light goes round, and up.
 'awakens': lambda: project(
    node('ground',(40,48),4,14,draw='ring',ring=(.3,6.5,.7,.05),at=(0,.08,0),turn=(-90,0,0),face=2,color=(120,220,255,170),fade=38),
    node('rise',(46,80),40,1.4,circle=(.7,2.6),turned=False,go=(0,(.03,.08),0),size=(.05,(.6,1.4),1),grow=(.02,2,1),face=1,tex='streak',color=(150,226,255,190),to=(60,120,255,0),fadein=8),
    node('motes',(70,130),60,1,circle=(.4,3.2),turned=False,go=((-.004,.004),(.01,.034),(-.004,.004)),wind=.0012,size=(.024,.07),tex='dot',color=(200,240,255,255),to=(255,196,110,0)),
    node('veil',(60,90),9,6,circle=(.6,1.8),turned=False,go=(0,.012,0),size=(1.4,2.4,1),grow=(2.4,3.6,1),tex='smoke',sheet=(128,2,2,0),color=(60,150,220,70),to=(30,70,170,0),fadein=20),end=170),
 # A heavy blow leaves an arc of light. As it is made it goes from the left to the right, lying, two metres before him; the game turns it as the bar goes.
 'slash': lambda: project(
    node('arc',(12,12),size=(4.1,4.1,1),turn=(-90,0,64),turnto=(-90,0,-34),face=2,tex='crescent',color=(255,255,255,255),fade=8),
    node('wind',(17,17),after=1,size=(4.5,4.5,1),turn=(-90,0,40),turnto=(-90,0,-46),face=2,tex='crescent',color=(255,255,255,84),fade=14),
    node('glitter',(12,26),14,.35,circle=(1.5,2.05),turned=False,go=((.02,.06),(-.01,.02),(-.05,.01)),fall=.003,drag=.05,size=(.016,.045),tex='dot',color=W,fade=10)),
 # A thrust: a spear of light that leaves the hand, and the air that it pushes.
 'pierce': lambda: project(
    *(node(f'spear{k}',10,size=(.34,.5,1),grow=(.05,4.4,1),at=(0,0,-1.1),go=(0,0,-.12),turn=(-90,0,0) if k==0 else (-90,90,0),face=2,tex='streak',color=W,to=(255,255,255,0)) for k in (0,1)),
    node('ring',15,3,3,draw='ring',ring=(.05,.8,.22,.02),at=(0,0,-1.1),go=(0,0,-.07),face=2,color=(255,255,255,170),fade=12),
    node('sparks',(9,20),16,0,cone=((1,1.6),(-102,-76),(-9,9)),go=(0,(.1,.27),0),drag=.05,size=(.035,.42,1),grow=(.01,.12,1),face=1,tex='streak',color=W,to=(255,255,255,0))),
 # What a blow knocks out of somebody flies on the way the blow went: forward, and down.
 'spray': lambda: project(
    node('sheet',(13,22),9,.5,point=((-.12,.12),(-.2,.2),0),go=((-.04,.04),(.0,.05),(-.13,-.05)),fall=.004,size=(.42,.66),grow=(1.2,1.7),turn=(0,0,(0,360)),face=3,tex='drops',sheet=(128,2,2,0),add=False,color=W,fade=9),
    node('drops',(20,40),28,.25,cone=((.0,.35),(-112,-38),(-34,34)),go=(0,(.06,.2),0),fall=.0065,drag=.012,size=((.05,.1),(.26,.46),1),grow=(.03,.2,1),face=1,tex='streak',add=False,color=W,fade=8),
    node('mist',(24,40),4,2,ball=.12,go=((-.01,.01),(.004,.014),(-.05,-.015)),drag=.05,size=(.4,.6),grow=1.6,turn=(0,0,(0,360)),spin=(0,0,(-1,1)),face=3,tex='smoke',sheet=(128,2,2,0),add=False,color=(255,255,255,90),to=(255,255,255,0))),
 # The moment before somebody strikes: a cold star that cuts the dark.
 'warn': lambda: project(
    node('line',20,size=(.2,.05,1),grow=(5.2,.03,1),face=0,tex='dot',color=W,to=(255,255,255,0)),
    node('cross',22,size=.4,grow=1.9,turn=(0,0,0),turnto=(0,0,50),face=3,tex='cross',color=W,to=(255,255,255,0)),
    node('star',12,size=(.8,1),turn=(0,0,(0,360)),face=3,tex='flare',color=W,to=(255,255,255,0)),
    node('glow',26,size=1.7,grow=.5,tex='dot',color=(255,255,255,140),to=(255,255,255,0)),
    node('ring',16,after=2,draw='ring',ring=(1.1,.12,.03,.09),face=0,color=(255,255,255,130),fade=8)),
 # -- what is in the air. These go on until the game ends them, and what has come out of them stays where it is while they follow somebody. --
 # Rain, not much of it.
 'rain': lambda: project(
    node('first',(12,40),330,0,follow=1,point=((-9,9),(0,8),(-9,9)),go=(.012,-.17,.006),size=((.018,.026),(.45,.8),1),face=1,tex='streak',color=(186,206,240,(110,176)),fade=5),
    node('streaks',(44,47),1,.135,forever=True,follow=1,point=((-9,9),(7.6,8.2),(-9,9)),go=(.012,-.17,.006),size=((.018,.026),(.45,.8),1),face=1,tex='streak',color=(186,206,240,(110,176)),fadein=5),
    node('rings',(15,22),1,.6,forever=True,follow=1,draw='ring',ring=(.015,.17,.012,.03),point=((-9,9),(.03,.05),(-9,9)),turn=(-90,0,0),face=2,color=(196,214,238,120),fade=14),
    node('hops',(9,13),1,1.3,forever=True,follow=1,point=((-8,8),(.02,.05),(-8,8)),go=((-.006,.006),(.022,.036),(-.006,.006)),fall=.005,size=(.016,.05,1),face=1,tex='streak',color=(200,216,240,150),fade=5)),
 # The rain does not fall any more: every drop stands where it was.
 'rain-hangs': lambda: project(
    node('drops',90000,150,0,point=((-4,4),(.1,5.4),(-4,4)),size=((.03,.05),(.08,.14),1),tex='dot',color=(206,228,255,(150,255))),
    node('glints',(50,90),1,26,forever=True,point=((-4,4),(.4,3.4),(-4,4)),size=(.09,.2),tex='cross',color=(214,234,255,230),fadein=25,fade=35)),
 # Time goes on, and all of it comes down at once.
 'rain-falls': lambda: project(
    node('drops',(22,46),420,0,follow=1,point=((-11,11),(.4,6),(-11,11)),go=(0,-.01,0),pull=(0,-.0058,0),size=((.022,.036),(.2,.4),1),face=1,tex='streak',color=(196,220,252,230),fade=6),
    node('rings',(16,26),70,(.3,.7),after=9,follow=1,draw='ring',ring=(.02,.24,.02,.04),point=((-9,9),(.03,.05),(-9,9)),turn=(-90,0,0),face=2,color=(204,222,244,170),fade=17),
    node('hops',(12,20),90,(.2,.5),after=9,follow=1,point=((-8,8),(.02,.05),(-8,8)),go=((-.014,.014),(.03,.062),(-.014,.014)),fall=.005,size=(.02,.1,1),face=1,tex='streak',color=(206,224,248,200),fade=6),
    node('spray',(40,70),12,3,after=10,follow=1,point=((-8,8),(.7,.9),(-8,8)),size=((2,2.8),(1.3,1.7),1),grow=((3,3.8),(1.7,2),1),tex='smoke',sheet=(128,2,2,0),add=False,color=(150,166,190,34),fadein=14,fade=34),end=90),
 # The rain that falls through the round eye in the roof of the hall, fifteen metres down into the ring. y 0 is the water in the ring.
 'pours': lambda: project(
    node('first',(6,52),190,0,point=((-1.6,1.6),(1,14),(-1.6,1.6)),go=(0,(-.3,-.26),0),size=((.02,.03),(.7,1.3),1),face=1,tex='streak',color=(184,206,244,(110,190)),fade=5),
    node('drops',(48,51),1,.3,forever=True,circle=(0,2.05),go=(0,(-.225,-.215),0),pull=(0,-.0026,0),turned=False,at=(0,14.4,0),size=((.02,.03),(.7,1.3),1),face=1,tex='streak',color=(184,206,244,(110,190)),fadein=5),
    node('strands',(48,51),1,1.9,forever=True,circle=(2.2,2.34),go=(0,-.22,0),pull=(0,-.0026,0),turned=False,at=(0,14.4,0),size=((.034,.05),(1.1,2.1),1),face=1,tex='streak',color=(206,222,250,(170,235)),fadein=4),
    node('rings',(20,34),1,3.2,forever=True,draw='ring',ring=(.02,.36,.02,.02),point=((-1.5,1.5),(.02,.04),(-1.5,1.5)),turn=(-90,0,0),face=2,color=(196,216,246,120),fade=24),
    node('hops',(12,20),1,.9,forever=True,circle=(0,2.1),turned=False,at=(0,.03,0),go=((-.012,.012),(.034,.074),(-.012,.012)),fall=.0056,size=(.02,.09,1),face=1,tex='streak',color=(206,224,250,200),fade=6),
    node('mist',(90,150),1,15,forever=True,circle=(.4,2.3),turned=False,at=(0,.5,0),go=((-.004,.004),(.002,.006),(-.004,.004)),size=((1.6,2.4),(1,1.4),1),grow=((2.8,3.6),(1.5,2),1),tex='smoke',sheet=(128,2,2,0),add=False,color=(150,170,204,34),fadein=40,fade=70)),
 'pours-hangs': lambda: project(
    node('drops',90000,170,0,point=((-1.6,1.6),(.2,12),(-1.6,1.6)),size=((.03,.05),(.09,.17),1),tex='dot',color=(214,232,255,(160,255))),
    node('strands',90000,60,0,circle=(2.16,2.34),turned=False,at=(0,(.3,13.5),0),size=((.034,.05),(.2,.5),1),face=1,tex='streak',color=(214,230,255,(160,235))),
    node('glints',(50,90),1,22,forever=True,point=((-1.7,1.7),(.3,5),(-1.7,1.7)),size=(.1,.24),tex='cross',color=(220,238,255,235),fadein=25,fade=35)),
 # Everything that stood in the air above the ring comes down.
 'pours-falls': lambda: project(
    node('drops',(24,60),420,0,point=((-1.8,1.8),(.5,14),(-1.8,1.8)),go=(0,-.02,0),pull=(0,-.0062,0),size=((.024,.04),(.4,.9),1),face=1,tex='streak',color=(204,224,255,235),fade=6),
    node('rings',(18,30),46,(.4,1.1),after=12,draw='ring',ring=(.02,.4,.03,.03),point=((-1.7,1.7),(.02,.05),(-1.7,1.7)),turn=(-90,0,0),face=2,color=(206,224,248,180),fade=20),
    node('hops',(14,26),130,(.2,.4),after=10,circle=(0,2.2),turned=False,at=(0,.03,0),go=((-.024,.024),(.05,.12),(-.024,.024)),fall=.0056,size=(.028,.13,1),face=1,tex='streak',color=(212,230,255,220),fade=7),
    node('spray',(44,80),12,4,after=12,circle=(.6,2.4),turned=False,at=(0,.7,0),go=((-.01,.01),(.004,.012),(-.01,.01)),size=((1.8,2.6),(1.2,1.7),1),grow=((3.2,4),(1.9,2.4),1),tex='smoke',sheet=(128,2,2,0),add=False,color=(168,186,214,46),fadein=14,fade=40),end=110),
 # Where the night is wrong altogether, the rain goes back up out of the street.
 'rain-rises': lambda: project(
    node('first',(40,170),330,0,follow=1,point=((-9,9),(.1,5.2),(-9,9)),go=(0,(.02,.042),0),pull=(0,.00006,0),size=((.02,.03),(.18,.42),1),face=1,tex='streak',color=(255,224,220,(160,245)),fade=30),
    node('drops',(140,200),1,.5,forever=True,follow=1,point=((-9,9),(.02,.04),(-9,9)),go=(0,(.02,.042),0),pull=(0,.00006,0),size=((.02,.03),(.18,.42),1),face=1,tex='streak',color=(255,224,220,(160,245)),fadein=16,fade=50),
    node('beads',(200,300),1,2.6,forever=True,follow=1,point=((-7,7),(.03,.05),(-7,7)),go=(0,(.008,.016),0),size=((.02,.034),(.026,.044),1),tex='dot',color=(255,206,196,235),fadein=14,fade=60),
    node('rings',(20,28),1,2.6,forever=True,follow=1,draw='ring',ring=(.17,.012,.012,.008),point=((-8,8),(.03,.05),(-8,8)),turn=(-90,0,0),face=2,color=(255,214,204,110),fadein=10,fade=5)),
 # Leaves of the ficus trees.
 'leaves': lambda: project(
    node('leaves',(330,420),1,20,forever=True,follow=1,point=((-9,9),(5,6.4),(-9,9)),go=((-.006,.006),(-.018,-.013),(-.006,.006)),wind=.0004,size=(.11,.17),turn=((0,360),(0,360),(0,360)),spin=((-2.6,2.6),(-2.6,2.6),(-1.5,1.5)),face=2,tex='leaf',sheet=(64,2,2,0),add=False,color=((92,150),(108,140),(52,70),255),fadein=20,fade=20),
    node('first',(60,330),15,0,follow=1,point=((-9,9),(1,6),(-9,9)),go=((-.006,.006),(-.018,-.013),(-.006,.006)),wind=.0004,size=(.11,.17),turn=((0,360),(0,360),(0,360)),spin=((-2.6,2.6),(-2.6,2.6),(-1.5,1.5)),face=2,tex='leaf',sheet=(64,2,2,0),add=False,color=((92,150),(108,140),(52,70),255),fade=20)),
 # The starlings that sleep in the trees of the avenue, all of them at once. The trees stand along z.
 'birds': lambda: project(
    node('birds',(420,640),230,(.05,.45),point=((-6,5),(4.6,6.6),(-19,19)),go=((.015,.12),(.022,.075),(-.06,.06)),pull=((-.0007,.0004),(-.00012,.00006),(-.0004,.0004)),wind=.0034,size=(.42,.62),face=0,tex='bird',sheet=(64,2,2,3),add=False,color=((12,26),(13,26),(18,32),255),fadein=4,fade=90),
    node('leaves',(150,240),60,(.4,1.2),point=((-5,5),(4,6),(-22,22)),go=((-.02,.02),(-.022,-.012),(-.02,.02)),wind=.0006,size=(.1,.16),turn=((0,360),(0,360),(0,360)),spin=((-4,4),(-4,4),(-2,2)),face=2,tex='leaf',sheet=(64,2,2,0),add=False,color=((92,150),(108,140),(52,70),255),fade=20),end=640),
 # Dust in the light of a place below the ground.
 'motes': lambda: project(
    node('first',(100,400),70,0,follow=1,point=((-7,7),(.2,4),(-7,7)),go=((-.0012,.0012),(-.0008,.0018),(-.0012,.0012)),wind=.00003,size=(.016,.034),tex='dot',color=(255,240,214,190),fade=70),
    node('motes',(340,460),1,5.4,forever=True,follow=1,point=((-7,7),(.2,4),(-7,7)),go=((-.0012,.0012),(-.0008,.0018),(-.0012,.0012)),wind=.00003,size=(.016,.034),tex='dot',color=(255,240,214,190),fadein=70,fade=80)),
 # One drop from a ceiling three metres and a half above, and what it does to a puddle.
 'drip': lambda: project(
    node('drop',37,at=(0,3.5,0),pull=(0,-.0051,0),size=(.028,.13,1),face=1,tex='streak',color=(206,226,244,230)),
    node('rings',(34,46),3,7,after=36,draw='ring',ring=(.02,.34,.02,.018),at=(0,.03,0),turn=(-90,0,0),face=2,color=(204,224,242,92),fade=32),
    node('hop',(14,22),7,0,after=36,at=(0,.02,0),go=((-.012,.012),(.022,.05),(-.012,.012)),fall=.0052,size=(.018,.06,1),face=1,tex='streak',color=(214,232,250,220),fade=6),end=100),
 # Water that stands like a wall. What runs in it runs upwards.
 'water-wall': lambda: wall(9.2,4.6), 'water-round': lambda: wall(5.9,4.2), 'water-door': lambda: wall(2.4,2.85),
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
