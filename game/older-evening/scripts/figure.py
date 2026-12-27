"""python3 -I figure.py <name> <move,…>: fetches a figure with its moves and makes one GLB and one 256 colour skin"""
import json, subprocess, sys, os
W='/home/user/meshy-work'; os.chdir(W); n=sys.argv[1]; moves=sys.argv[2].split(',')
P=open(f'av/{n}-project.txt').read().strip(); d=f'{W}/ch1/{n}'; os.makedirs(d,exist_ok=True)
task=lambda m: json.load(open(f"{P}/task_{open(f'av/{n}-{m}.id').read().strip()}.json"))['result']
def get(url,f):
    assert url.startswith('https://assets.meshy.ai/')
    if not os.path.exists(f): subprocess.run(['curl','-sSf','--max-time','300','-o',f,url],check=True)
r=task('rig'); b=r['basic_animations']
get(r['rigged_character_glb_url'],f'{d}/figure.glb'); get(b['walking_glb_url'],f'{d}/walk.glb'); get(b['running_glb_url'],f'{d}/run.glb')
for m in moves: get(task(m)['animation_glb_url'],f'{d}/{m}.glb')
subprocess.run(['python3','-I','merge.py',f'{n}-moves.glb',f'{d}/figure.glb',*[f'{m}={d}/{m}.glb' for m in ['walk','run',*moves]]],check=True)
