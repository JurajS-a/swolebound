import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];w,h=I[0].width,I[0].height//8
o=Image.new('RGB',(1900,1960))
for k,im in enumerate(I):
  for r in(0,1):
    for i in range(4):
        c=im.crop((130,(r*4+i)*h+120,w-130,(r*4+i)*h+h)).resize((475,488),0);o.paste(c,(i*475,(k*2+r)*490))
o.save(sys.argv[1])
