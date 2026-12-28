"""from sub import sub: sub(file, (old, new) …) changes a file of the pipeline, or nothing of it when one of the old pieces is not there"""
def sub(f,*prs,many=False):
    p='/root/r32scripts/night/'+f; s=open(p).read()
    for a,b in prs:
        if a not in s: raise SystemExit(f'{f}: not there: {a[:100]!r}')
        s=s.replace(a,b)
    open(p,'w').write(s)
