"""From Meshy's files: the bare model, the skin, what glows, and half sizes."""
import json,struct,io,sys,subprocess,shutil
import numpy as np
from PIL import Image,ImageFilter
W='/home/user/meshy-work/'
size={'theatre':1024,'cathedral':1024,'deco':1024,'colonial':1024,'clock':512,'citadis':1024,'ficus':512,'terrace':512,'lantern':512,'car':512}
for n in sys.argv[1:] or size:
    p=open(W+f'av/{n.replace("-light","")}-project.txt').read().strip(); p=p if p[0]=='/' else W+p
    f=p+('/light/model.glb' if n=='ficus-light' else '/model/model.glb'); b=open(f,'rb').read(); k=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+k]); d=b[28+k:]
    def img(ref):
        v=j['bufferViews'][j['images'][j['textures'][ref['index']]['source']]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(d[o:o+v['byteLength']])).convert('RGB')
    m=j['materials'][0]; s=size[n.replace('-light','')]; a=img(m['pbrMetallicRoughness']['baseColorTexture']).resize((s,s),Image.LANCZOS)
    a.quantize(256,Image.MEDIANCUT,dither=Image.FLOYDSTEINBERG).save(W+f'game2/{n}.png'); shutil.copy(f,W+f'av/glb/{n}.glb')
    pos=[j['accessors'][q['attributes']['POSITION']] for e in j['meshes'] for q in e['primitives']]
    tri=sum(j['accessors'][q['indices']]['count']//3 for e in j['meshes'] for q in e['primitives'])
    q=np.asarray(a).astype(np.int16); hot=(q[...,0]>225)&(q[...,1]>165)&(q[...,0]-q[...,2]>70) if n!='lantern' else (q.min(-1)>185)
    print(n,'tris',tri,'min',[round(min(e['min'][i] for e in pos),3) for i in range(3)],'max',[round(max(e['max'][i] for e in pos),3) for i in range(3)],'hot %.3f'%hot.mean(),'emissive' in str(m))
    mask=Image.fromarray((hot*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)); g=np.asarray(a)*(np.asarray(mask)[...,None]/255.); Image.fromarray(g.astype(np.uint8)).quantize(64).save(W+f'game2/{n}-glow.png')
