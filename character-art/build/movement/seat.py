from PIL import Image
o=Image.new('RGB',(1800,1200))
for i in range(6):
    sc,x,y=open('s%d.txt'%i).read().split();b=Image.open('/mnt/project-files/backgrounds/moving/scenes/'+sc+'/flat.png').convert('RGBA');h=Image.frombytes('RGBA',(240,200),open('s%d.raw'%i,'rb').read());b.alpha_composite(h,(int(x),int(y)))
    o.paste(b.crop((115,180,315,380)).resize((600,600),0).convert('RGB'),(i%3*600,i//3*600))
o.save('c.png')
