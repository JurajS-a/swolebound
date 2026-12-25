"""python3 pack.py: bundles bosses and scenes into site/pack, one file each, for the review page"""
import json,os,base64
up=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=f'{up}/site/pack'; os.makedirs(out,exist_ok=True)
uri=lambda p:'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
L=json.load(open(f'{up}/bosses.json')); json.dump(L,open(f'{out}/bosses.json','w'))
for b in L:
    d=f"{up}/{b['id']}"; j=json.load(open(d+'/boss.json')); s=f"{up}/scenes/{b['cls']}-day7/shade-{b['id']}-"
    for k in ('idle','attack','hurt','down'): j[k]['src']=uri(f"{d}/{j[k]['src']}")
    j['shades']=[uri(s+'stand.png'),uri(s+'down.png')]; json.dump(j,open(f"{out}/{b['id']}.json",'w'))
for c in dict.fromkeys(b['cls'] for b in L):
    d=f'{up}/scenes/{c}-day7'; j=json.load(open(d+'/scene.json'))
    for l in j['layers']: l['src']=uri(f"{d}/{l['src']}")
    json.dump(j,open(f'{out}/{c}-day7.json','w'))
