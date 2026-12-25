# one phone-friendly picture of the eight victory poses, from v0..v2.png made by vic.py (px 8)
from PIL import Image,ImageDraw,ImageFont
N=['Double biceps','Lat spread','Most muscular','Side chest','Back flex','Abs and legs','Overhead press','Lightning bolt'];B=(96,112,120);bg=(44,40,56)
V=[Image.open(f'v{i}.png').convert('RGB') for i in range(3)];w,h=608,512;F=ImageFont.truetype('/mnt/project-files/game/src/grenze-600.woff',44)
top=60;R=Image.new('RGB',(3*400+40,8*450+20),bg);d=ImageDraw.Draw(R)
for j,n in enumerate(N):
    for i,v in enumerate(V):
        c=v.crop((104,j*h+135,504,j*h+h));m=c.convert('RGB').load()
        px=c.load()
        for y in range(c.height):
            for x in range(c.width):
                if px[x,y]==B: px[x,y]=bg
        R.paste(c,(20+i*400,j*450+66))
    d.text((R.width//2,j*450+22),n,(240,222,180),font=F,anchor='mt')
R.save('victory-poses.png')
