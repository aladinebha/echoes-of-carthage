"""python3 -I props3.py: the drill and the hut as things of one picture; the horse gets a skeleton and moves of its own"""
import json,struct,io,sys
import numpy as np
from PIL import Image
W='/home/user/meshy-work'
def read(n):
    b=open(f'{W}/raw3/{n}.glb','rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);d=b[28+k:]
    p=j['meshes'][0]['primitives'][0];view=lambda i:(lambda v:d[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])(j['bufferViews'][i])
    acc=lambda i,t,c:np.frombuffer(view(j['accessors'][i]['bufferView']),t,j['accessors'][i]['count']*c,j['accessors'][i].get('byteOffset',0)).reshape(-1,c)
    P=acc(p['attributes']['POSITION'],'<f4',3).copy();N=acc(p['attributes']['NORMAL'],'<f4',3).copy();U=acc(p['attributes']['TEXCOORD_0'],'<f4',2);I=acc(p['indices'],{5123:'<u2',5125:'<u4'}[j['accessors'][p['indices']]['componentType']],1).astype('<u4')
    node=[x for x in j['nodes'] if x.get('mesh')==0][0];assert not any(q in node for q in('rotation','scale','matrix')),node
    t=j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];return P,N,U,I,Image.open(io.BytesIO(view(j['images'][j['textures'][t]['source']]['bufferView']))).convert('RGB')
def pack(path,g,data):
    t=json.dumps(g).encode();t+=b' '*(-len(t)%4);data=bytes(data)+b'\0'*(-len(data)%4);g['buffers']=[{'byteLength':len(data)}];t=json.dumps(g).encode();t+=b' '*(-len(t)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(data))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(data),0x4E4942)+data)
class Bin:
    def __init__(s): s.b=bytearray();s.v=[];s.a=[]
    def add(s,arr,typ,ct,mm=False,target=None):
        while len(s.b)%4: s.b.append(0)
        r=arr.tobytes();s.v.append({'buffer':0,'byteOffset':len(s.b),'byteLength':len(r),**({'target':target} if target else {})});s.b+=r
        s.a.append({'bufferView':len(s.v)-1,'componentType':ct,'count':len(arr),'type':typ,**({'min':np.atleast_1d(arr.min(0)).tolist(),'max':np.atleast_1d(arr.max(0)).tolist()} if mm else {})});return len(s.a)-1
if __name__=='__main__':
    for n,axis,size,tex in(('drill',1,4.6,1024),('reedhut',1,3.0,1024),('blueboat',0,5.6,1024),('steamer',0,24.0,1024)):
        if len(sys.argv)>1 and n not in sys.argv: continue
        P,N,U,I,im=read(n);lo,hi=P.min(0),P.max(0);P=((P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*size/(hi-lo)[axis]).astype('<f4');B=Bin()
        at={'POSITION':B.add(P,'VEC3',5126,True),'NORMAL':B.add(N,'VEC3',5126),'TEXCOORD_0':B.add(U,'VEC2',5126)};i=B.add(I.ravel(),'SCALAR',5125)
        pack(f'{W}/g7/{n}-body.glb',{'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':n}],'meshes':[{'primitives':[{'attributes':at,'indices':i}]}],'bufferViews':B.v,'accessors':B.a},B.b)
        json.dump({'made':['body'],'solid':[]},open(f'{W}/g7/{n}.json','w'));im.resize((tex,tex),Image.LANCZOS).save(f'{W}/g7/p-{n}.png');print(n,len(I)//3,P.min(0).round(2),P.max(0).round(2))
