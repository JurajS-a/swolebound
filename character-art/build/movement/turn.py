# turn.py out px "cls sex lv lookjson;..." yaws : hero from many sides in marker-free colours
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out,px,L,Y=sys.argv[1],float(sys.argv[2]),[l.split(' ',3) for l in sys.argv[3].split(';')],[int(y) for y in sys.argv[4].split(',')]
W,H=int(float(sys.argv[5] if len(sys.argv)>5 else 17)*px),int(24*px)
def f(a):
    i,(c,x,l,k)=a;o=f'{out}_{i}.png';subprocess.run(['node','sheet.js',o,json.dumps([dict(cls=c,sex=x,lv=int(l),look=json.loads(k),still=1,frames=[0],view=dict(W=W,H=H,px=px,yaw=y)) for y in Y])],check=True,stderr=subprocess.DEVNULL);return Image.open(o)
with ThreadPoolExecutor(3) as e: I=list(e.map(f,enumerate(L)))
w,h=W*2,H*2;R=Image.new('RGB',(w*len(Y),h*len(L)))
for i,a in enumerate(I):
    for j in range(len(Y)): R.paste(a.crop((0,j*h,w,j*h+h)),(j*w,i*h))
R.save(out)
