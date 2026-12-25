# vic.py out px "cls sex lv lookjson;..." : each hero one row, picture 2 of all eight poses
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out,px,L=sys.argv[1],float(sys.argv[2]),[l.split(' ',3) for l in sys.argv[3].split(';')]
N=['biceps','lats','crab','chest','back','abs','press','bolt'];W,H=int(38*px),int(32*px)
def f(a):
    i,(c,x,l,k)=a;o=f'v{i}.png';subprocess.run(['node','sheet.js',o,json.dumps([dict(cls=c,sex=x,lv=int(l),look=json.loads(k),pose='win_'+n,frames=[int(sys.argv[4]) if len(sys.argv)>4 else 2],view=dict(W=W,H=H,px=px)) for n in N])],check=True);return Image.open(o)
with ThreadPoolExecutor(4) as e: I=list(e.map(f,enumerate(L)))
w,h=W*2,H*2;R=Image.new('RGB',(w*8,h*len(L)))
for i,a in enumerate(I):
    for j in range(8): R.paste(a.crop((0,j*h,w,j*h+h)),(j*w,i*h))
if R.width>2000: R=R.resize((R.width//2,R.height//2),0)
R.save(out)
