import sys;from PIL import Image
b,cols,z=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);W,H,n=map(int,open(b+'.dim').read().split());d=open(b+'.raw','rb').read();S=W*H*4
o=Image.new('RGBA',(W*cols,H*-(-n//cols)),(111,122,104,255))
for i in range(n): im=Image.frombytes('RGBA',(W,H),d[i*S:i*S+S]);o.paste(im,(i%cols*W,i//cols*H),im)
o.convert('RGB').resize((o.width*z,o.height*z),0).save(b+'.png')
