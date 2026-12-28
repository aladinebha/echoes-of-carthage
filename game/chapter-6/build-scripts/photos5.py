"""python3 -I photos5.py <project>: the two photographs of chapter 5, taken at the lake itself: the two of them on two chairs, and Youssef beside an empty one"""
import json,os,shutil,subprocess,sys
from PIL import Image,ImageEnhance
P=sys.argv[1];c=f'/tmp/at/photos{os.getpid()}'
sit=next(e for e in json.load(open('/tmp/lab5i/scenes/main.json'))['entities'] if e['name']=='youssef5')['components']['AnimationPlayer']['clips']['sit']
hers=next(e for e in json.load(open('/tmp/labsit/scenes/main.json'))['entities'] if e['name']=='raniasit')['components']['AnimationPlayer']['clips']['sit']
for n,both in(('two',1),('one',0)):
    q=c+n;shutil.copytree(P,q,copy_function=os.link);f=q+'/scenes/lake.json';d=json.load(open(f))
    for e in d['entities']:
        k=e['components']
        if e.get('parent') is None and e['name'] in('Youssef','Rania'):
            [k.pop(x,None) for x in('Script','CharacterController3D','Collider3D')];x=1.28 if e['name']=='Youssef' else .5
            k['Transform3D'].update(position=[x,float(os.environ.get('Y','0')) if e['name']=='Youssef' or both else -60,-36.3+float(os.environ.get('Z','.86'))],rotation=[0,1,0,0]);k['AnimationPlayer'].update(clip='sit',clips={'sit':sit if e['name']=='Youssef' else hers})
    # a move is told from how the bones rest, and this one was brought in with another rest
    M=json.load(open('/tmp/labsit/scenes/main.json'))['entities'];rest={e['name']:e['components']['Transform3D'] for e in M if e.get('parent') and 'Transform3D' in e['components']};below={next(e['id'] for e in d['entities'] if e['name']=='Rania' and e.get('parent') is None)}
    for e in d['entities']:
        if e.get('parent') in below:
            below.add(e['id'])
            if e['name'] in rest and e['name']!='Armature': e['components']['Transform3D'].update(rest[e['name']])
    os.remove(f);json.dump(d,open(f,'w'))
    subprocess.run([sys.executable,'/root/r32scripts/echo10/views.py',q,'lake',c+n+'v','1.0,1.15,-33.75,1.1,.8,-36.3,46'],check=True);shutil.rmtree(q)
    I=Image.open(f'{c}{n}v/lake-0.png').convert('RGB');w,h=I.size;m=h*4/3;I=I.crop((int((w-m)/2),0,int((w+m)/2),h)).resize((640,480),Image.LANCZOS)
    I=Image.blend(ImageEnhance.Color(I).enhance(.7),Image.new('RGB',(640,480),(255,214,160)),.13);J=Image.new('RGB',(680,510),(238,234,224));J.paste(I,(20,15));J.resize((640,480),Image.LANCZOS).save(f'/home/user/meshy-work/g7/p-{n}.png')
