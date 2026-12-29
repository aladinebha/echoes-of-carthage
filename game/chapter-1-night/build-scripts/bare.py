"""python3 bare.py <project>: scenes that play by themselves, without bars and words: for a cover"""
import json,sys,glob
for f in glob.glob(sys.argv[1]+'/cinematics/*.json'):
    d=json.load(open(f)); d['bars']=0; d['tracks']=[t for t in d['tracks'] if t['type']!='text']; json.dump(d,open(f,'w'))
