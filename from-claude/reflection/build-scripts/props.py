"""The four things of the Reflection from Meshy, in metres, standing on the ground, each with one picture of 1024 pixels: python3 -I props.py"""
import json,struct,io
import numpy as np
from PIL import Image
W='/home/user/meshy-work'
for n,axis,size in [('column',1,3.3),('carriage',0,3.7),('boat',0,5.6),('salt',0,4.2)]:
    b=open(f'{W}/av/{n}-raw.glb','rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);d=b[28+k:]
    p=j['meshes'][0]['primitives'][0];view=lambda i:(lambda v:d[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])(j['bufferViews'][i])
    def acc(i,t,c):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==c*np.dtype(t).itemsize
        return np.frombuffer(view(a['bufferView']),t,a['count']*c,a.get('byteOffset',0)).reshape(-1,c)
    P=acc(p['attributes']['POSITION'],'<f4',3).copy();N=acc(p['attributes']['NORMAL'],'<f4',3);U=acc(p['attributes']['TEXCOORD_0'],'<f4',2);a=j['accessors'][p['indices']];I=acc(p['indices'],{5123:'<u2',5125:'<u4'}[a['componentType']],1).astype('<u4')
    node=[x for x in j['nodes'] if x.get('mesh')==0][0];assert not any(q in node for q in('rotation','scale','matrix')),node
    lo,hi=P.min(0),P.max(0);P=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*size/(hi-lo)[axis]
    if n=='salt': P[:,1]-=.07
    P=P.astype('<f4');data=b'';V=[];A=[]
    for arr,t,c,target in [(P,'VEC3',5126,34962),(N,'VEC3',5126,34962),(U,'VEC2',5126,34962),(I,'SCALAR',5125,34963)]:
        r=arr.tobytes();V.append({'buffer':0,'byteOffset':len(data),'byteLength':len(r),'target':target});A.append({'bufferView':len(V)-1,'componentType':c,'count':len(arr),'type':t,**({'min':P.min(0).tolist(),'max':P.max(0).tolist()} if arr is P else {})});data+=r
    g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':n}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3}]}],'buffers':[{'byteLength':len(data)}],'bufferViews':V,'accessors':A}
    t=json.dumps(g).encode();t+=b' '*(-len(t)%4);open(f'{W}/g4/under/{n}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(data))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(data),0x4E4942)+data)
    tex=j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];Image.open(io.BytesIO(view(j['images'][j['textures'][tex]['source']]['bufferView']))).convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{W}/g4/under/{n}.png')
    print(n,len(I)//3,P.max(0).round(2))
# asphalt without its large holes, so that no pattern is seen from sixty metres away
from PIL import ImageFilter
im=Image.open(f'{W}/g4/asphalt.png').convert('RGB');a=np.array(im,float);big=Image.new('RGB',(3072,3072));[big.paste(im,(x*1024,y*1024)) for x in range(3) for y in range(3)]
s=np.array(big.filter(ImageFilter.GaussianBlur(26)).crop((1024,1024,2048,2048)),float);f=a-s;f=np.clip(f,-26,40)
Image.fromarray(np.clip(a.mean((0,1))+f,0,255).astype('uint8')).save(f'{W}/g4/under/asphalt.png')
