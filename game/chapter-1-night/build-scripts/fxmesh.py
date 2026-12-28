"""python3 -I fxmesh.py: small meshes for what is seen when something lands: a card, a flat square, a wall without an inside, a ring, a drop, a crescent"""
import json,struct,math
import numpy as np
O='/home/user/meshy-work/g8'
def glb(name,P,N,T,I):
    P,N,T=(np.asarray(a,'<f4') for a in(P,N,T)); I=np.asarray(I,'<u2').ravel(); b=bytearray(); views=[]; acc=[]
    for a,t,c in((P,'VEC3',5126),(N,'VEC3',5126),(T,'VEC2',5126),(I,'SCALAR',5123)):
        while len(b)%4: b.append(0)
        views.append({'buffer':0,'byteOffset':len(b),'byteLength':a.nbytes}); q={'bufferView':len(views)-1,'componentType':c,'count':len(a),'type':t}
        if a is P: q['min']=[float(x) for x in P.min(0)]; q['max']=[float(x) for x in P.max(0)]
        b+=a.tobytes(); acc.append(q)
    while len(b)%4: b.append(0)
    j={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':name,'mesh':0}],'meshes':[{'name':name,'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3}]}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(b)}]}
    t=json.dumps(j).encode(); t+=b' '*(-len(t)%4); open(f'{O}/fx-{name}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(b))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(b),0x004E4942)+bytes(b)); return name
def surf(name,f,nu,nv,n=None):
    """a surface over u and v; its normal is worked out unless it is given"""
    P=[];T=[];N=[]
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv; p=np.array(f(u,v),float); P.append(p); T.append((u,1-v)); e=1e-3
            if n: N.append(n(u,v)); continue
            a=np.array(f(min(1,u+e),v),float)-np.array(f(max(0,u-e),v),float); c=np.array(f(u,min(1,v+e)),float)-np.array(f(u,max(0,v-e)),float); m=np.cross(a,c); N.append(m/(np.linalg.norm(m)+1e-12))
    I=[]
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; I+=[a,a+1,a+nu+2,a,a+nu+2,a+nu+1]
    return glb(name,P,N,T,I)
t2=2*math.pi
made=[
 surf('card',lambda u,v:(u-.5,v-.5,0),1,1,lambda u,v:(0,0,1)),
 surf('flat',lambda u,v:(u-.5,0,.5-v),1,1,lambda u,v:(0,1,0)),
 surf('shell',lambda u,v:(math.cos(t2*u),v,-math.sin(t2*u)),48,1,lambda u,v:(math.cos(t2*u),0,-math.sin(t2*u))),
 surf('beam',lambda u,v:(.5*math.cos(t2*u),v,-.5*math.sin(t2*u)),20,1,lambda u,v:(math.cos(t2*u),0,-math.sin(t2*u))),
 surf('drop',lambda u,v:(.5*math.sin(math.pi*v)*math.cos(t2*u),-.5*math.cos(math.pi*v),-.5*math.sin(math.pi*v)*math.sin(t2*u)),20,12,lambda u,v:(math.sin(math.pi*v)*math.cos(t2*u),-math.cos(math.pi*v),-math.sin(math.pi*v)*math.sin(t2*u))),
 surf('tear',lambda u,v:(.42*math.sin(math.pi*v)*(1-v)**.55*1.25*math.cos(t2*u),-.38+1.15*v,-.42*math.sin(math.pi*v)*(1-v)**.55*1.25*math.sin(t2*u)),20,16),
 surf('arc',lambda u,v:((.55+.95*v)*math.sin((u-.5)*3.6),0,-(.55+.95*v)*math.cos((u-.5)*3.6)),24,2,lambda u,v:(0,1,0)),
 surf('curtain',lambda u,v:(u-.5,v,.0),24,10,lambda u,v:(0,0,1)),
]
json.dump({'made':made},open(O+'/fx.json','w')); print(made)
