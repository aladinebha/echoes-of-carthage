"""python3 -I beasts5.py: skeletons and moves for the stag, the flamingo and the buffalo; they look towards +z like the other figures"""
import sys;sys.path.insert(0,'/root/r32scripts/echo10')
from props3 import *
pi=np.pi;S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def beast(n,tall,X,legs,neck,head,tex,clips):
    """legs: (z above, y where they leave the body, knee (y,z), foot (y,z)) in front and behind; neck and head: (joint, direction (y,z), from, to)"""
    P,N,U,I,im=read(n);low,high=P[:,1].min(),P[:,1].max();x,y,z=P.T
    J=[('Trunk',None,(0,0,0)),('Neck',0,(0,*neck[0])),('Head',1,(0,*head[0]))];L={}
    for k,sg,f in(('LF',1,0),('RF',-1,0),('LB',1,1),('RB',-1,1)):
        if f>=len(legs): continue
        zz,top,kn,ft=legs[f];b=len(J);L[k]=(b,sg,f);J+=[(k+' upper',0,(sg*X,top+.06,zz)),(k+' lower',b,(sg*X,*kn)),(k+' foot',b+1,(sg*X,*ft))]
    w=np.zeros((len(P),len(J)));near=lambda q:S(q[2],q[3],(y-q[0][0])*q[1][0]+(z-q[0][1])*q[1][1])
    a=near(neck);h=near(head)*a;w[:,2]=h;w[:,1]=a-h;rest=1-a
    for k,(b,sg,f) in L.items():
        zz,top,kn,ft=legs[f];mid=(legs[0][0]+legs[-1][0])/2;on=S(top+.07,top-.07,y)*S(-.015,.015,x*sg)*rest
        if len(legs)>1: on=on*(S(mid-.02,mid+.02,z) if f==0 else S(mid+.02,mid-.02,z))
        lo=S(kn[0]+.05,kn[0]-.05,y);fo=S(ft[0]+.04,ft[0]-.04,y);w[:,b]+=on*(1-lo);w[:,b+1]+=on*lo*(1-fo);w[:,b+2]+=on*lo*fo
    w[:,0]=np.clip(1-w[:,1:].sum(1),0,1);o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
    k=tall/(high-low);P=((P-[0,low,0])*k).astype('<f4');J=[(m,p,(a*k,(b-low)*k,c*k)) for m,p,(a,b,c) in J];J[0]=('Trunk',None,(0,(legs[0][1]+.2-low)*k,0))
    B=Bin();at={'POSITION':B.add(P,'VEC3',5126,True),'NORMAL':B.add(N.astype('<f4'),'VEC3',5126),'TEXCOORD_0':B.add(U,'VEC2',5126),'JOINTS_0':B.add(o.astype('u1'),'VEC4',5121),'WEIGHTS_0':B.add(ww.astype('<f4'),'VEC4',5126)}
    i=B.add(I.ravel(),'SCALAR',5125);A0=np.array([p for _,_,p in J]);inv=np.tile(np.eye(4),(len(J),1,1));inv[:,:3,3]=-A0;ib=B.add(inv.transpose(0,2,1).reshape(-1,16).astype('<f4'),'MAT4',5126)
    nodes=[{'name':m,'translation':(A0[q]-(A0[p] if p is not None else 0)).round(5).tolist(),'children':[c for c,(_,r,_) in enumerate(J) if r==q]} for q,(m,p,_) in enumerate(J)]
    for m in nodes:
        if not m['children']: m.pop('children')
    nodes+=[{'name':n,'mesh':0,'skin':0},{'name':'Armature','children':[0,len(J)]}]
    bi=io.BytesIO();im.resize((tex,tex),Image.LANCZOS).save(bi,'JPEG',quality=92);an=[]
    for name,T,A,flex,phase,nk,hd,turn,bob in clips:
        m=33;t=np.linspace(0,T,m).astype('<f4');ti=B.add(t,'SCALAR',5126,True);ch=[];sa=[];u=np.linspace(0,1,m);s=2*pi*u
        def put(b,path,v,ty): sa.append({'input':ti,'output':B.add(np.asarray(v,'<f4'),ty,5126),'interpolation':'LINEAR'});ch.append({'sampler':len(sa)-1,'target':{'node':b,'path':path}})
        def rot(b,ax,ay=0*u):
            q=np.zeros((m,4));cx,sx,cy,sy=np.cos(ax/2),np.sin(ax/2),np.cos(ay/2),np.sin(ay/2);q[:,0]=cy*sx;q[:,1]=sy*cx;q[:,2]=-sy*sx;q[:,3]=cy*cx;put(b,'rotation',q,'VEC4')
        put(0,'translation',np.stack([0*u,A0[0][1]+bob*np.sin(s*(2 if A else 1)),0*u],1),'VEC3');rot(0,.004*np.sin(s+.5))
        rot(1,nk[0]+nk[1]*np.sin(s+1.2),turn*np.sin(s)*.5);rot(2,hd[0]+hd[1]*np.sin(s*2+.4),turn*np.sin(s-.5)*.5)
        for k2,(b,sg,f) in L.items():
            v=(u-phase[k2])%1;sw=np.where(v>.5,np.sin(pi*(v-.5)*2)**2,0);back=1 if f==0 and len(legs)>1 else -1
            rot(b,-A*np.cos(2*pi*v)-.3*flex*sw*(1 if back>0 else 1));rot(b+1,back*flex*sw);rot(b+2,(.7 if back>0 else 1.0)*flex*sw*.8)
        an.append({'name':name,'channels':ch,'samplers':sa})
    while len(B.b)%4: B.b.append(0)
    bv=len(B.v);B.v.append({'buffer':0,'byteOffset':len(B.b),'byteLength':len(bi.getvalue())});B.b+=bi.getvalue()
    pack(f'{W}/stand/{n}-moves.glb',{'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[len(J)+1]}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':i,'material':0}]}],'skins':[{'joints':list(range(len(J))),'inverseBindMatrices':ib,'skeleton':0}],'animations':an,
        'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8},'doubleSided':True}],'textures':[{'source':0}],'images':[{'bufferView':bv,'mimeType':'image/jpeg'}],'bufferViews':B.v,'accessors':B.a},B.b)
    im.resize((tex,tex),Image.LANCZOS).save(f'{W}/game/{n}.png');print(n,'bones',len(J),len(I)//3)
Z=dict(LF=0,RF=.5,LB=0,RB=.5);F=dict(LB=0,LF=.25,RB=.5,RF=.75);D=dict(LF=0,RF=.5,LB=.5,RB=0)
# name, seconds, swing of the legs, bend, who first, neck (at rest, sway), head, turn, up and down
beast('stag',3.1,.12,[(.22,-.33,(-.62,.2),(-.86,.22)),(-.62,-.33,(-.52,-.74),(-.84,-.74))],((.12,.45),(.6,.8),-.05,.22),((.42,.6),(.55,.6),-.06,.08),2048,
  [('idle',5,0,0,Z,(.0,.03),(0,.02),.1,.01),('graze',5,0,0,Z,(.95,.05),(.25,.04),.18,.01),('look',4,0,0,Z,(-.22,.012),(.16,.01),.0,.006),('walk',1.7,.3,.6,F,(.1,.05),(0,.03),.05,.02),('lower',3,0,0,Z,(.75,.03),(.75,.03),.05,.01),('charge',.62,.55,1.0,dict(LB=0,RB=.1,LF=.5,RF=.62),(.6,.08),(.7,.03),0,.09)])
beast('flamingo',1.45,.1,[(-.06,-.1,(-.42,-.1),(-.86,-.06))],((.3,.45),(.55,.35),-.05,.12),((.85,.3),(.2,.9),-.04,.1),512,
  [('idle',6,0,0,Z,(.05,.08),(0,.12),.5,.004),('feed',4,0,0,Z,(1.5,.1),(.5,.15),.3,.004),('walk',1.6,.35,.9,Z,(.1,.1),(0,.05),.05,.01)])
beast('buffalo',1.6,.11,[(.1,-.12,(-.3,.08),(-.46,.08)),(-.8,-.12,(-.28,-.8),(-.46,-.78))],((.25,.35),(.0,1),-.08,.12),((.3,.52),(0,1),-.05,.08),1024,
  [('idle',6,0,0,Z,(.0,.05),(0,.04),.3,.006),('feed',5,0,0,Z,(.45,.05),(.25,.05),.3,.006),('walk',1.9,.28,.5,F,(.05,.05),(0,.03),.05,.012)])
beast('goose',.85,.19,[(.05,-.42,(-.62,.04),(-.76,.05))],((.15,.5),(1,.1),.0,.2),((.62,.55),(.9,.4),-.04,.1),512,
  [('idle',5,0,0,Z,(.05,.06),(0,.08),.6,.003),('feed',4,0,0,Z,(1.7,.08),(.2,.1),.3,.003),('walk',.9,.4,.6,Z,(.1,.08),(0,.05),.05,.01)])
