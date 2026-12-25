# every hero in a mid-attack / kneel / sit / win picture with every gear piece
import json,subprocess,sys
G=dict(elf=dict(head=['long','tied','braid','leaves','antlers'],shorts=['panel','leafskirt','plain'],shoes=['tall','sandals','low'],extra=['cape','quiver','beads','none']),
 knight=dict(head=['greathelm','wings','crown','short','long'],shorts=['panel','plates','plain'],shoes=['greaves','tall','low'],extra=['cape','shield','scarf','none']),
 pirate=dict(head=['tricorn','bandana','captain','short','long'],shorts=['sash','striped','ragged'],shoes=['cuffed','buckle','bare'],extra=['parrot','strap','kerchief','none']))
from concurrent.futures import ThreadPoolExecutor
def run(c):
    J=[];g=G[c]
    for i in range(5):
        look={k:v[i%len(v)] for k,v in g.items()};
        J.append(dict(cls=c,sex='male' if i%2 else 'female',lv=[3,1,0,2,3][i],look=look))
    rows=[]
    P=[('ready',0),('attack',4),('attack2',1),('hit',0),('win',2),('lose',2),('sit',0)]
    for n,j in enumerate(J):
        for q,(p,f) in enumerate(P): rows.append(dict(j,pose=p,frames=[f],view=dict(W=190,H=175)))
    subprocess.run(['node','sheet.js',f'g_{c}.raw.png',json.dumps(rows)],check=True)
    from PIL import Image
    a=Image.open(f'g_{c}.raw.png');o=Image.new('RGB',(380*7,350*5))
    for i in range(35): o.paste(a.crop((0,i*350,380,i*350+350)),((i%7)*380,(i//7)*350))
    o.crop((0,0,2660,1750)).resize((1995,1312),0).save(f'g_{c}.png')
with ThreadPoolExecutor(3) as e: list(e.map(run,G))
