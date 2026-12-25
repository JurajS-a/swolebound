import sys;from PIL import Image
o=sys.argv[1];sc=int(sys.argv[2]);W,H,n=map(int,open(o+'.dim').read().split());b=open(o+'.raw','rb').read()
im=Image.new('RGBA',(W*n,H),(74,78,92,255))
for i in range(n):
    f=Image.frombytes('RGBA',(W,H),b[i*W*H*4:(i+1)*W*H*4]);im.paste(f,(i*W,0),f)
im.resize((W*n*sc,H*sc),0).convert('RGB').save(o+'.png')
