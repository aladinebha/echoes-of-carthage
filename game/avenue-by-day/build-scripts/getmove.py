"""python3 -I getmove.py <id file> <project file> <out.glb>: fetches one movement"""
import json,subprocess,sys,os
i,p,o=sys.argv[1:];r=json.load(open(f"{open(p).read().strip()}/task_{open(i).read().strip()}.json"))['result'];u=r['animation_glb_url'];assert u.startswith('https://assets.meshy.ai/')
os.path.exists(o) or subprocess.run(['curl','-sSf','--max-time','300','-o',o,u],check=True)
