"""Every line that somebody says in the chapter: out of the scripts, and out of the films (<project>)."""
import re,json,glob,sys
WHO=('Youssef','Rania','A passenger','The Herald','The Keeper','Voices','The radio','The older Youssef'); FILM={'youssef':'Youssef','rania':'Rania','herald':'The Herald','older-youssef':'The older Youssef'}
def lines(project,game='/root/r32scripts/night/game',scenes=('avenue','gate','beneath','chamber','surface','stage')):
    out=[]; seen=set()
    def add(w,x):
        if (w,x) not in seen: seen.add((w,x)); out.append((w,x))
    for f in scenes:
        s=open(f'{game}/{f}.ts').read()
        for m in re.finditer(r"\[\s*'("+'|'.join(WHO)+r""")',\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`[^`]*`)""",s): add(m[1],m[2][1:-1].replace("\\'","'"))
    for f in sorted(glob.glob((project or '/nowhere')+'/cinematics/*.json')):
        for t in json.load(open(f))['tracks']:
            if t['id']=='words':
                for i in t['items']: add(FILM.get(i.get('who'),''),i['text'])
    return out
if __name__=='__main__':
    L=lines(sys.argv[1]); print(len(L),sum(len(x) for _,x in L))
    for w in dict.fromkeys(w for w,_ in L): print(w or '(nobody)',sum(1 for a,_ in L if a==w))
    for w,x in L: print(f'{w}: {x}')
