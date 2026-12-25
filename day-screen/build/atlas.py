import json,sys
from PIL import Image
c=sys.argv[1];J=json.load(open(f'tmp/{c}.json'));P=[];x=y=rh=0;AW=2000
def place(im,off,k):
    global x,y,rh
    w,h=im.size
    if x+w>AW:x=0;y+=rh;rh=0
    P.append((im,x,y));out[k]=[x,y,w,h,*off];x+=w;rh=max(rh,h)
out={};Z={};L=[]
for j in J:
    n=f"{j['n']}{j['i']}";im=Image.frombytes('RGBA',(j['W'],j['H']),open(f'tmp/{c}-{n}.raw','rb').read());b=im.getchannel('A').getbbox();L.append((im.crop(b).size[1],im.crop(b),b[:2],n,j))
for h,im,off,n,j in sorted(L,key=lambda q:-q[0]):place(im,off,n)
A=Image.new('RGBA',(AW,y+rh))
for im,a,b in P:A.paste(im,(a,b))
A=A.convert("RGBA")
A.save(f'site/hero/{c}.png')
zs=[j for j in J if j['map']];w,h=zs[0]['W'],zs[0]['H'];ZI=Image.new('L',(w*8,h*-(-len(zs)//8)),255)
for i,j in enumerate(zs):ZI.paste(Image.frombytes('L',(j['W'],j['H']),bytes(v*20 if v<255 else 255 for v in open(f"tmp/{c}-{j['n']}{j['i']}z.raw",'rb').read())),(i%8*w,i//8*h))
ZI.save(f'site/hero/{c}-map.png')
json.dump({'at':out,'maps':[f"{j['n']}{j['i']}" for j in zs],'size':{j['n']:[j['W'],j['H']] for j in J},'hands':{f"{j['n']}{j['i']}":j['hands'] for j in J if j['n']=='press'}},open(f'site/hero/{c}.json','w'),separators=(',',':'))
print(c,A.size,A.mode,len(L))
