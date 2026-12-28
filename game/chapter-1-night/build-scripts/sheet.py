import sys
from PIL import Image,ImageDraw
o,c,*f=sys.argv[1:]; c=int(c); I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; W=min(w,1920//c); H=round(h*W/w); r=-(-len(I)//c); S=Image.new('RGB',(W*c,H*r)); d=ImageDraw.Draw(S)
for i,(im,n) in enumerate(zip(I,f)): S.paste(im.resize((W,H),Image.LANCZOS),(i%c*W,i//c*H)); d.text((i%c*W+4,i//c*H+3),n.split('/')[-1][:-4],fill=(255,255,0))
S.save(o,quality=88); print(o,S.size)
