import sys
from PIL import Image
out,*f=sys.argv[1:];im=[Image.open(x).convert('RGB').resize((960,540)) for x in f];c=Image.new('RGB',(1920,540*((len(im)+1)//2)))
for i,m in enumerate(im): c.paste(m,((i%2)*960,(i//2)*540))
c.save(out,quality=88)
