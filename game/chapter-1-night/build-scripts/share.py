"""python3 share.py <project>: every movement once. What figures of the same model have in common goes to the model (`moves`, ADR 0073 of the engine); a figure keeps only what is its own"""
import sys,json,glob,collections,os
def share(P):
    j=json.load(open(P+'/project.json')); kinds={a['id']:a for a in j['assets'] if a['kind']=='mesh'}; S={f:json.load(open(f)) for f in sorted(glob.glob(P+'/scenes/*.json'))}
    votes=collections.defaultdict(lambda:collections.defaultdict(collections.Counter)); who=[]
    for f,d in S.items():
        kids=collections.defaultdict(list)
        for e in d['entities']: kids[e.get('parent')].append(e)
        for e in d['entities']:
            a=e['components'].get('AnimationPlayer')
            if not a or not a.get('clips'): continue
            # the mesh that bends with the bones of this figure; for a thing without bones the one it shows
            todo=[e]; found=None
            while todo and not found:
                q=todo.pop(0); m=q['components'].get('MeshRenderer',{}).get('mesh')
                if m and (kinds.get(m,{}).get('joints') or (q is e and len(kids[e['id']])==0)): found=m
                todo+=[k for k in kids[q['id']] if not k['components'].get('AnimationPlayer')]
            if not found: continue
            who.append((e,a,found))
            for n,c in a['clips'].items(): votes[found][n][json.dumps(c,sort_keys=True)]+=1
    gave=0
    for model,names in votes.items():
        moves={}
        for n,v in names.items():
            text,k=v.most_common(1)[0]
            if k>1: moves[n]=json.loads(text)
        # what goes on with another movement needs that one, too
        for n in [n for n,c in moves.items() if c.get('next') and c['next'] not in moves]: del moves[n]
        if moves: kinds[model]['moves']=dict(sorted(moves.items()))
    for e,a,model in who:
        moves=kinds[model].get('moves',{})
        if not moves: continue
        left={n:c for n,c in a['clips'].items() if n not in moves or json.dumps(moves[n],sort_keys=True)!=json.dumps(c,sort_keys=True)}
        gave+=len(a['clips'])-len(left); del a['clips']; a['model']=model
        if left: a['clips']=left
    for f,d in S.items(): json.dump(d,open(f,'w'),ensure_ascii=False)
    json.dump(j,open(P+'/project.json','w'),ensure_ascii=False,indent=1); print('shared',gave,'movements of',len(who),'figures;',{m:len(kinds[m].get('moves',{})) for m in votes})
if __name__=='__main__': share(sys.argv[1])
