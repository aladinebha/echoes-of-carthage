"""python3 -I rooms10.py [names]: the small things of the end: the suitcase, and the ring on the water"""
import sys;mine=sys.argv[1:];sys.argv=['rooms3.py','none'];sys.path.insert(0,'/root/r32scripts/echo7')
exec(compile(open('/root/r32scripts/echo10/rooms3.py').read(),'rooms3','exec'))
want=lambda n:not mine or n in mine
if want('suitcase'):
    # an old one of green cloth and leather, with two straps, corners of brass, wheels, and a handle that is pulled out; its front looks to +z
    r=Room('suitcase');W,T,Y0,Y1=.24,.13,.07,.75;CLOTH=(.34,.46,.42);HIDE=(.42,.26,.16)
    def shell(k=0.,y0=Y0,y1=Y1):
        def f(u,v):
            a=2*pi*u;b=np.clip(v,0,1);e=1-(np.abs(2*b-1))**9*.10;c,s=np.cos(a),np.sin(a);p=.28
            return [(W+k)*e*np.sign(c)*np.abs(c)**p,y0+(y1-y0)*b,(T+k)*e*np.sign(s)*np.abs(s)**p]
        return f
    r.surf('plaster',shell(),64,22,away=(0,.4,0),tint=CLOTH,uv=(3,2))
    for y,o in((Y1,99),(Y0,-99)): r.surf('plaster',lambda u,v:[.9*v*W*np.sign(np.cos(2*pi*u))*np.abs(np.cos(2*pi*u))**.28,y+0*u,.9*v*T*np.sign(np.sin(2*pi*u))*np.abs(np.sin(2*pi*u))**.28],64,4,to=(0,o,0),tint=CLOTH)
    for y in(.2,.62): r.surf('wood',lambda u,v:shell(.006,y-.025,y+.025)(u,.12+.76*v),64,2,away=(0,.4,0),tint=HIDE,uv=(5,.2))
    for x in(-.12,.12): r.box('wood',x-.018,x+.018,.09,.735,T,T+.007,tint=HIDE);r.box('gold',x-.026,x+.026,.38,.43,T+.004,T+.013)
    for sx in(-1,1):
        for sz in(-1,1):
            for y in(.1,.71): r.box('gold',*sorted((sx*(W-.045),sx*(W+.004))),y-.035,y+.035,*sorted((sz*(T-.045),sz*(T+.004))))
        r.box('dark',sx*.19-.02,sx*.19+.02,0,.075,-.09,-.03,tint=(.5,.5,.52));r.box('dark',sx*.19-.02,sx*.19+.02,0,.075,.03,.09,tint=(.5,.5,.52));r.box('metal',sx*.10-.008,sx*.10+.008,.74,1.04,-.105,-.089,tint=(.7,.7,.72))
    r.box('dark',-.12,.12,1.03,1.065,-.112,-.082,tint=(.4,.4,.42));r.box('wood',-.06,.06,.765,.79,-.02,.02,tint=HIDE);r.write()
if want('ripple'):
    # a flat ring of radius 1 that grows thinner towards its edges
    r=Room('ripple');r.surf('plaster',lambda u,v:[(.94+.12*v)*np.cos(2*pi*u),.012*np.sin(pi*v),(.94+.12*v)*np.sin(2*pi*u)],96,4,to=(0,99,0));r.write()
