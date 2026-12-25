import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
I=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/root/anim/outfit.js').ITEMS))"]))
def run(a):
    c,x=a;g={k:[i[0] for i in v if len(i)>3] for k,v in I[c].items()}
    rows=[]
    for n in range(3):
        look={k:v[n%len(v)] for k,v in g.items()}
        for p,f in [('ready',0),('attack',2),('attack',4),('attack2',1),('hit',0),('win',2),('lose',2),('sit',0)]:
            rows.append(dict(cls=c,sex=x,lv=[1,3,2][n],look=look,pose=p,frames=[f],view=dict(W=160,H=175,dx=-6)))
    out=f'h_{c}.raw.png';subprocess.run(['node','sheet.js',out,json.dumps(rows)],check=True,stderr=subprocess.DEVNULL)
    a=Image.open(out);o=Image.new('RGB',(320*8,350*3))
    for i in range(24): o.paste(a.crop((0,i*350,320,i*350+350)),(i%8*320,i//8*350))
    o.resize((1920,788),0).save(f'h_{c}.png')
with ThreadPoolExecutor(3) as e: list(e.map(run,[('elf','male'),('knight','female'),('pirate','female')]))
o=Image.new('RGB',(1920,788*3))
for i,c in enumerate(('elf','knight','pirate')): o.paste(Image.open(f'h_{c}.png'),(0,788*i))
o.save('d.png')
