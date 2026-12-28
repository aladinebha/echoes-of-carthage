"""Bends a figure's pose so that chosen bones point where they should (in the figure's own space: x its left, y up, z forward)."""
import numpy as np, math
def Q(q): x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def turn(x,y,z):
    cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def angles(R): return math.asin(max(-1,min(1,-R[1,2]))),math.atan2(R[0,2],R[2,2]),math.atan2(R[1,0],R[1,1])
def arc(a,b):
    a=a/np.linalg.norm(a);b=np.asarray(b,float);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def aim(entities,root,clip,bones,hips=None,upright=None):
    """bones: {name: direction of the bone's length}; in the order from the hips outward. hips: where they are (metres)"""
    by={e['id']:e for e in entities};of={}
    for e in entities:
        q=e
        while q.get('parent') is not None and q is not root: q=by[q['parent']]
        if q is root: of[e['name']]=e
    tr={}
    for t in clip['tracks']: tr.setdefault(t['target'],{})[t['property']]=t
    def set_(n,p,v):
        t=tr.setdefault(n,{}).get(p)
        if not t: t={'target':n,'property':p,'keys':[]};tr[n][p]=t;clip['tracks'].append(t)
        t['keys']=[[0,round(float(v),4)]]
    val=lambda n,p:(tr.get(n,{}).get(p) or {'keys':[[0,0]]})['keys'][0][1]
    arm=by[of['Hips']['parent']];size=arm['components']['Transform3D'].get('scale',[1,1,1])[1]
    base=lambda n:Q(of[n]['components']['Transform3D'].get('rotation',[0,0,0,1]))
    def world(n):
        l=base(n)@turn(*(val(n,'rotation.'+a) for a in 'xyz'));p=by[of[n]['parent']];return l if p is arm else world(p['name'])@l
    def put(n,W):
        p=by[of[n]['parent']];P=np.eye(3) if p is arm else world(p['name'])
        for a,v in zip('xyz',angles(base(n).T@P.T@W)): set_(n,'rotation.'+a,v)
    if hips:
        for a,v,b in zip('xyz',hips,of['Hips']['components']['Transform3D']['position']): set_('Hips','position.'+a,v/size-b)
    if upright is not None: put('Hips',turn(*upright))
    for n,d in bones.items(): W=world(n);put(n,arc(W[:,1],d)@W)
    return clip
