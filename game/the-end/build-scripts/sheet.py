"""python3 -I sheet.py <out.jpg> <columns> <picture …>"""
import sys
from PIL import Image,ImageDraw
o,c,*f=sys.argv[1:];c=int(c);I=[Image.open(x).convert('RGB') for x in f];w,h=I[0].size;S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,x in enumerate(I): S.paste(x.resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(S).text((i%c*w+6,i//c*h+4),f[i].split('/')[-1][:-4],fill='#ff0')
S.save(o,quality=88)
