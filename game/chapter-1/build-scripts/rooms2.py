"""python3 -I rooms2.py: small things: the rim that rises, a loose stone, a sprig of jasmine, the phone"""
import sys;sys.path.insert(0,'/root/r32scripts/echo7')
from shape import *
pi=np.pi
r=Room('rim');A0,A1=pi*-.16,pi*.16
def arc(R,y0,y1,to): r.surf('limestone',lambda u,v:[R*np.sin(A0+(A1-A0)*u),y0+(y1-y0)*v,R*np.cos(A0+(A1-A0)*u)],16,2,to=to)
arc(3.47,-.62,0,(0,0,20));arc(3.0,-.62,0,(0,0,0));r.surf('limestone',lambda u,v:[(3.0+.47*v)*np.sin(A0+(A1-A0)*u),0*u,(3.0+.47*v)*np.cos(A0+(A1-A0)*u)],16,2,to=(0,9,3))
for a in(A0,A1): r.quad('limestone',(3.0*np.sin(a),-.62,3.0*np.cos(a)),(3.47*np.sin(a),-.62,3.47*np.cos(a)),(3.47*np.sin(a),0,3.47*np.cos(a)),(3.0*np.sin(a),0,3.0*np.cos(a)),to=(np.sin(a*3)*9,0,3))
r.write()
j=Room('jasmine')
for i,(x,y,z) in enumerate(((0,0,0),(.016,.012,.004),(-.012,.018,.006),(.004,.03,-.004),(.02,-.008,.008))):
    for k in range(5):
        a=k*2*pi/5+i;d=np.array([np.cos(a),np.sin(a),.35])*.011;c=np.array([x,y,z]);e=np.array([-np.sin(a),np.cos(a),0])*.0045
        for s in(1,-1): j.quad('plaster',c,c+d*.6-e,c+d,c+d*.6+e,to=c+np.array([0,0,s*1.]),fine=1,tint=(1.3,1.3,1.22))
j.box('wood',-.002,.002,-.05,.0,-.002,.002,tint=(.3,.6,.25),fine=1);j.write()
