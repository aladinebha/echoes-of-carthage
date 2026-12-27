"""The four angles on one board, as in the person's picture."""
import sys
from PIL import Image,ImageDraw,ImageFont
out,*pics=sys.argv[1:];W,H=1920,1080;P=36;T=92
f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s);g=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s)
names=[('ANGLE 1: WEST END','Place de l’Indépendance, looking east · 36.7994, 10.1785'),('ANGLE 2: MID-AVENUE','Municipal theatre, looking west · 36.7997, 10.1814'),('ANGLE 3: EAST END ROUNDABOUT','Clock tower, looking south-west · 36.8007, 10.1867'),('ANGLE 4: AERIAL MAP VIEW','The whole avenue from the north-west')]
S=Image.new('RGB',(2*W+3*P,2*(H+T)+3*P),(17,34,40));d=ImageDraw.Draw(S)
for i,p in enumerate(pics):
    x=P+(i%2)*(W+P);y=P+(i//2)*(H+T+P);S.paste(Image.open(p).convert('RGB').resize((W,H)),(x,y+T));d.rectangle((x-3,y+T-3,x+W+2,y+T+H+2),outline=(70,110,118),width=3);d.text((x+4,y+T/2-2),names[i][0],font=f(44),fill=(226,232,228),anchor='lm');w=d.textlength(names[i][0],font=f(44));d.text((x+W-4,y+T/2),names[i][1],font=g(30),fill=(140,170,174),anchor='rm')
S.save(out,quality=90);print(S.size)
