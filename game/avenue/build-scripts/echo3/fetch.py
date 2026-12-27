"""pictures from Meshy's folders to tex/"""
from PIL import Image
import glob,sys
W='/home/user/meshy-work/'
for n in sys.argv[1:]:
    p=open(W+f'av/{n}-project.txt').read().strip();p=p if p[0]=='/' else W+p;a=Image.open(glob.glob(p+'/ref/*')[0]).convert('RGB');a.save(W+f'tex/{n}.png');print(n,a.size)
