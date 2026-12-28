"""python3 -I gfx.py: small pictures of the game's own: the sign of the pump, the photograph, the screen with the film, the envelope"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random
O='/home/user/meshy-work/g7/';F='/usr/share/fonts/truetype/dejavu/';f=lambda s,b=True:ImageFont.truetype(F+('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf'),s)
W=Image.new('RGB',(1024,512),'#d9d4c4');d=ImageDraw.Draw(W);d.rectangle((0,0,1024,512),fill='#0f5f73');d.rectangle((18,18,1006,494),outline='#e8efe9',width=6)
d.text((60,60),'NORIA',font=f(150),fill='#f4f6ee');d.text((66,240),'Water for tomorrow.',font=f(56,False),fill='#d8ece8');d.text((66,392),'Works on the pumping line. Thank you for your patience.',font=f(26,False),fill='#a9cfd0')
for i in range(5): x=640+i*62;d.arc((x,86,x+58,190),200,340,fill='#7fd0d8',width=10)
W.save(O+'noria.png')
E=Image.new('RGB',(512,256),'#ece6d6');d=ImageDraw.Draw(E);d.rectangle((400,24,480,108),fill='#8c2f39');d.ellipse((418,40,462,92),fill='#e8c9c0')
for i,w in enumerate((190,230,150,120)): d.line((150,120+i*24,150+w,120+i*24),fill='#33384a',width=4)
for i in range(9): d.line((0 if i%2 else 14,i*30,0,i*30+15),fill='#3a5f9a',width=8)
d.text((24,24),'BY AIR MAIL',font=f(22),fill='#3a5f9a');E.save(O+'envelope.png')
print('ok')
