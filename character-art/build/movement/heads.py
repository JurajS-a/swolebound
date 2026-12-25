# heads.py out px zoom "cls sex look;..." yaws : only the heads, large
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out,px,z,L,Y=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),[l.split(' ',2) for l in sys.argv[4].split(';')],[float(y) for y in sys.argv[5].split(',')]
W,H=int(18*px),int(24*px);S=int(float(sys.argv[6] if len(sys.argv)>6 else 5.6)*px)
def f(a):
    i,(c,x,k)=a;o=f'{out}_{i}.png';subprocess.run(['node','sheet.js',o,json.dumps([dict(cls=c,sex=x,lv=1,look=json.loads(k),still=1,frames=[0],view=dict(W=W,H=H,px=px,yaw=y)) for y in Y])],check=True,stderr=subprocess.DEVNULL,env=dict(__import__('os').environ,Z='1'));return Image.open(o)
with ThreadPoolExecutor(3) as e: I=list(e.map(f,enumerate(L)))
R=Image.new('RGB',(S*z*len(Y),S*z*len(L)))
for i,a in enumerate(I):
    top=int(H-7-(17.6 if L[i][1]=='male' else 16.2)*px-(S-5.6*px)*.55)
    for j in range(len(Y)): R.paste(a.crop((W//2-S//2,j*H+top,W//2-S//2+S,j*H+top+S)).resize((S*z,S*z),0),(j*S*z,i*S*z))
R.save(out)
