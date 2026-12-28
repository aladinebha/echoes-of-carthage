import json,subprocess,os,shutil
W='/home/user/meshy-work';d=f'{W}/ch1/youssef';os.makedirs(d,exist_ok=True)
def res(i):
    for r,_,fs in os.walk(W+'/out'):
        if f'task_{i}.json' in fs: return json.load(open(f'{r}/task_{i}.json'))['result']
cur=f'{W}/stand/youssef-moves.glb'
for m in ('climb','hang','fall','sit'):
    o=f'{d}/{m}.glb'
    if not os.path.exists(o):
        u=res(open(f'{W}/av/youssef-{m}.id').read().strip())['animation_glb_url'];assert u.startswith('https://assets.meshy.ai/');subprocess.run(['curl','-sSf','--max-time','300','-o',o,u],check=True)
    n=f'{d}/all-{m}.glb';subprocess.run(['python3','-I','/root/r32scripts/echo5/addmove.py',cur,o,m,n],check=True);cur=n
shutil.copy(cur,f'{W}/stand/youssef10-moves.glb');print(os.path.getsize(cur))
