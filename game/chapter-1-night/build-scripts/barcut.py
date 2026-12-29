"""python3 -I barcut.py: the bar as it is after it has broken: the half that he still holds, and the half that is gone. Cut out of the same model"""
import json,struct,numpy as np
P='/root/echoes-of-carthage/game/chapter-1/project'; O='/home/user/meshy-work/g8'; AT=.40
j=json.load(open(P+'/project.json')); a=next(x for x in j['assets'] if x['id']=='bar'); b=open(f"{P}/assets/{j['files'][a['source']]}.glb",'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=b[28+n:]
T={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}
def read(i): c=g['accessors'][i]; v=g['bufferViews'][c['bufferView']]; o=v.get('byteOffset',0)+c.get('byteOffset',0); d=np.frombuffer(B,T[c['componentType']],c['count']*W[c['type']],o); return d.reshape(c['count'],-1) if W[c['type']]>1 else d
pr=g['meshes'][0]['primitives'][0]; at={k:read(i) for k,i in pr['attributes'].items()}; I=read(pr['indices']).reshape(-1,3); z=at['POSITION'][:,2]; r=np.random.default_rng(3)
def save(name,keep):
    J=I[keep]; use,J=np.unique(J.ravel(),return_inverse=True); bin=b''; v=[];acc=[]
    for k,d in at.items():
        d=d[use]; c=g['accessors'][pr['attributes'][k]]; v.append({'buffer':0,'byteOffset':len(bin),'byteLength':d.nbytes}); acc.append({'bufferView':len(v)-1,'componentType':c['componentType'],'count':len(d),'type':c['type'],**({'normalized':True} if c.get('normalized') else {}),**({'min':d.min(0).tolist(),'max':d.max(0).tolist()} if k=='POSITION' else {})}); bin+=d.tobytes(); bin+=b'\0'*(-len(bin)%4)
    J=J.astype('<u4'); v.append({'buffer':0,'byteOffset':len(bin),'byteLength':J.nbytes}); acc.append({'bufferView':len(v)-1,'componentType':5125,'count':len(J.ravel()),'type':'SCALAR'}); bin+=J.tobytes()
    js=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],'meshes':[{'primitives':[{'attributes':{k:i for i,k in enumerate(at)},'indices':len(at)}]}],'bufferViews':v,'accessors':acc,'buffers':[{'byteLength':len(bin)}]}).encode(); js+=b' '*(-len(js)%4)
    open(f'{O}/{name}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bin))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin),b'BIN\0')+bin); print(name,len(J.ravel())//3,'triangles')
# not a clean cut: some triangles stand out
m=z[I].mean(1); jag=AT+.05*np.sin(at['POSITION'][I].mean(1)[:,0]*400)*.6+.02*np.sin(at['POSITION'][I].mean(1)[:,1]*300)
save('half-bar',m<jag); save('half-gone',m>=jag)
json.dump({'made':['bar','gone'],'solid':[]},open(O+'/half.json','w'))
