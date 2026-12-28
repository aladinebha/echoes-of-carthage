"""python3 -I prep.py <name> <size of the picture> <move …>: fetches the moves of a figure, joins them (stand/<name>-moves.glb) and takes out its picture (game/<name>.png)"""
import json,subprocess,sys,os,struct,io
from PIL import Image
W='/home/user/meshy-work';n,size,*moves=sys.argv[1:];d=f'{W}/ch1/{n}';os.makedirs(d,exist_ok=True)
proj=open(f'{W}/av/{n}-project.txt').read().strip()
def result(i):
    for r,_,fs in os.walk(f'{W}/out'):
        if f'task_{i}.json' in fs: return json.load(open(f'{r}/task_{i}.json'))['result']
    raise SystemExit('no task '+i)
for m in moves:
    o=f'{d}/{m}.glb'
    if os.path.exists(o): continue
    u=result(open(f'{W}/av/{n}-{m}.id').read().strip())['animation_glb_url'];assert u.startswith('https://assets.meshy.ai/');subprocess.run(['curl','-sSf','--max-time','300','-o',o,u],check=True)
out=f'{W}/stand/{n}-moves.glb';subprocess.run(['python3','-I',f'{W}/merge.py',out,f'{d}/{moves[0]}.glb']+[f'{m}={d}/{m}.glb' for m in moves],check=True)
b=open(out,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);B=b[28+l:]
print([ (i.get('name'),i.get('mimeType')) for i in j.get('images',[])],[a['count']//3 for a in j['accessors'] if a['type']=='SCALAR'][:1],j['materials'][0].get('pbrMetallicRoughness'))
k=j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source'];v=j['bufferViews'][j['images'][k]['bufferView']];im=Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB');print(im.size);im.resize((int(size),)*2,Image.LANCZOS).save(f'{W}/game/{n}.png')
