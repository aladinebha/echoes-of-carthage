import sys
from PIL import Image
fs=sys.argv[2:];c=2;im=[Image.open(f).convert('RGB') for f in fs];im=[a.crop((0,a.height//8,a.width,a.height-a.height//8)) for a in im];w,h=im[0].size
s=Image.new('RGB',(w*c,h*((len(im)+1)//c)))
for i,a in enumerate(im): s.paste(a,(i%c*w,i//c*h))
s.save(sys.argv[1],quality=88);print(s.size)
