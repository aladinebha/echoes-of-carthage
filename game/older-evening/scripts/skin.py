"""python3 -I skin.py in.glb out.png [size]"""
import json, struct, io, sys
from PIL import Image
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); d=b[28+n:]
t=j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v=j['bufferViews'][j['images'][t]['bufferView']]
o=v.get('byteOffset',0); im=Image.open(io.BytesIO(d[o:o+v['byteLength']])).convert('RGB'); s=int(sys.argv[3]) if len(sys.argv)>3 else 1024
im.resize((s,s),Image.LANCZOS).quantize(256,Image.MEDIANCUT,dither=Image.FLOYDSTEINBERG).save(sys.argv[2]); print(sys.argv[2],im.size)
