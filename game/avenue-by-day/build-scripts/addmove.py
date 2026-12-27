"""python3 -I addmove.py <figure.glb> <move.glb> <name> <out.glb>: adds one movement, or puts it in place of the one of that name"""
import json,struct,sys
SIZE={'SCALAR':1,'VEC3':3,'VEC4':4}
def read(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
fig,mv,name,out=sys.argv[1:];g,d=read(fig);d=bytearray(d[:g['buffers'][0]['byteLength']]);j,blob=read(mv)
index={n.get('name'):i for i,n in enumerate(g['nodes'])};end=lambda a:max(j['accessors'][s['input']]['max'][0] for s in a['samplers']);a=max(j['animations'],key=end);seen={}
def add(i):
    if i in seen:return seen[i]
    acc=dict(j['accessors'][i]);v=j['bufferViews'][acc['bufferView']];s=v.get('byteOffset',0)+acc.pop('byteOffset',0);n=acc['count']*SIZE[acc['type']]*4
    assert acc['componentType']==5126 and v.get('byteStride') in (None,SIZE[acc['type']]*4)
    while len(d)%4:d.append(0)
    g['bufferViews'].append({'buffer':0,'byteOffset':len(d),'byteLength':n});d.extend(blob[s:s+n]);acc['bufferView']=len(g['bufferViews'])-1;g['accessors'].append(acc);seen[i]=len(g['accessors'])-1;return seen[i]
S=[{**s,'input':add(s['input']),'output':add(s['output'])} for s in a['samplers']]
C=[{'sampler':c['sampler'],'target':{'node':index[j['nodes'][c['target']['node']]['name']],'path':c['target']['path']}} for c in a['channels']]
old=[x for x in g['animations'] if x['name']==name];moved={(c['target']['node'],c['target']['path']) for c in C}
# the fingers are in none of the bought movements: they stay as in the figure's other movements
like=old[0] if old else g['animations'][0]
for c in like['channels']:
    if (c['target']['node'],c['target']['path']) not in moved:C.append({**c,'sampler':len(S)});S.append(like['samplers'][c['sampler']])
g['animations']=[x for x in g['animations'] if x['name']!=name]+[{'name':name,'samplers':S,'channels':C}]
while len(d)%4:d.append(0)
g['buffers'][0]['byteLength']=len(d);t=json.dumps(g,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(d))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(d),0x004E4942)+bytes(d));print(out,[x['name'] for x in g['animations']],round(end(a),2))
