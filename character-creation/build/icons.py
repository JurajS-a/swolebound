"""python3 icons.py <base> <out.png>: packs the icons from icons.js into one picture, 16 columns"""
import sys;from PIL import Image
b=sys.argv[1];W,H,n=map(int,open(b+'.dim').read().split());d=open(b+'.raw','rb').read();S=W*H*4;o=Image.new('RGBA',(W*16,H*(n//16)))
for i in range(n):o.paste(Image.frombytes('RGBA',(W,H),d[i*S:i*S+S]),(i%16*W,i//16*H))
o.save(sys.argv[2])
