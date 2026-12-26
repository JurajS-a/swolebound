#!/usr/bin/env python3
"""Puts the game together from everybody's folders: python3 build.py <out dir>. See SCREENS.md and parts.json."""
import json,sys,os,shutil,fnmatch,re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);OUT=sys.argv[1];PREVIEW='words-b';TEST='--test' in sys.argv;REAL='--real' in sys.argv
parts=json.load(open(HERE+'/parts.json'));scripts=[];made=set()
def put(src,dst):
    made.add(dst);d=os.path.join(OUT,dst);os.makedirs(os.path.dirname(d),exist_ok=True)
    s=os.stat(src)
    if os.path.exists(d) and os.stat(d).st_mtime==s.st_mtime and os.stat(d).st_size==s.st_size:return
    shutil.copyfile(src,d);os.utime(d,(s.st_mtime,s.st_mtime))
for name,p in parts.items():
    src=os.path.join(ROOT,p['from']);to=p.get('to',name)
    if name=='create':to='kit'
    if not os.path.isdir(src):print('missing',p['from']);continue
    files=[]
    for d,ds,fs in os.walk(src):
        ds[:]=[x for x in ds if os.path.relpath(os.path.join(d,x),src) not in p.get('skip',[])]
        files+=[os.path.relpath(os.path.join(d,f),src) for f in fs]
    files=sorted(f for f in files if any(fnmatch.fnmatch(f,q) for q in p['files']+p.get('scripts',[])) and f not in p.get('skip',[]))
    for f in files:put(os.path.join(src,f),to+'/'+f+('.txt' if f.endswith('LICENSE') else ''))
    if name=='create' and 'SwoleScreens' not in open(src+'/screen.js').read():print('creation is still the old page');continue
    js=[f for q in p.get('scripts',[]) for f in files if fnmatch.fnmatch(f,q) and '/' not in f and f.endswith('.js')]
    scripts+=[to+'/'+f for f in dict.fromkeys(js)]
scripts=['kit/pixelchar.js','kit/outfit.js','kit/frames.js','kit/player.js','kit/rewards.js']+scripts
# scenes: the parts that move are cut to the strip an upright screen can show (x 90 to 390), which almost halves the memory a phone needs
X0,X1=90,390
CACHE='/tmp/swolebound-scenes'
import base64
def scene(src,name):
    out=os.path.join(CACHE,name);os.makedirs(out,exist_ok=True);j=json.load(open(src+'/scene.json'));stamp=out+'/scene.json'
    newest=max(os.stat(os.path.join(src,f)).st_mtime for f in os.listdir(src))
    fresh=os.path.exists(stamp) and os.stat(stamp).st_mtime>=newest
    for l in j['layers']:
        if fresh:continue
        if l['kind']=='frames' and l['x']<X0 and l['x']+l['w']>X1:
            im=Image.open(src+'/'+l['src']);w=X1-X0;rows=-(-l['n']//l['cols']);new=Image.new(im.mode,(w*l['cols'],l['h']*rows))
            if im.mode=='P':new.putpalette(im.getpalette())
            for f in range(l['n']):
                a,b=f%l['cols']*l['w'],f//l['cols']*l['h'];new.paste(im.crop((a+X0-l['x'],b,a+X1-l['x'],b+l['h'])),(f%l['cols']*w,f//l['cols']*l['h']))
            new.save(out+'/'+l['src'],**({'transparency':im.info['transparency']} if 'transparency' in im.info else {}));l['x'],l['w']=X0,w
        else:shutil.copyfile(src+'/'+l['src'],out+'/'+l['src'])
    for f in os.listdir(src):
        if f.startswith('shade-'):put(f'{src}/{f}',f'scenes/{name}/{f}')
    if not fresh:
        json.dump(j,open(stamp,'w'));os.utime(stamp,(newest,newest))
    dst=f'{OUT}/scenes/{name}.json';made.add(f'scenes/{name}.json');os.makedirs(OUT+'/scenes',exist_ok=True)
    if not os.path.exists(dst) or os.stat(dst).st_mtime<newest:
        j=json.load(open(stamp));k={l['src']:'data:image/png;base64,'+base64.b64encode(open(out+'/'+l['src'],'rb').read()).decode() for l in j['layers']}
        for l in j['layers']:l['src']=k[l['src']]
        json.dump(j,open(dst,'w'),separators=(',',':'))
for base in('backgrounds/moving/scenes','bosses/scenes'):
    b=os.path.join(ROOT,base)
    for n in sorted(os.listdir(b)):
        if 'bell-ogre' not in n and os.path.exists(f'{b}/{n}/scene.json'):scene(f'{b}/{n}',n)
# bosses: every folder with a boss.json is a finished one
B=os.path.join(ROOT,'bosses');drawn=[];L=json.load(open(B+'/bosses.json'));ready=[x if isinstance(x,str) else x['id'] for x in (L if isinstance(L,list) else L.get('bosses',L))]
for n in sorted(os.listdir(B)):
    if n not in ready or not os.path.exists(f'{B}/{n}/boss.json'):continue
    drawn.append(n)
    for f in os.listdir(f'{B}/{n}'):
        if f.endswith('.png') or f=='boss.json':put(f'{B}/{n}/{f}',f'bosses/{n}/{f}')
os.makedirs(OUT+'/bosses',exist_ok=True);json.dump(drawn,open(OUT+'/bosses/drawn.json','w'));made.add('bosses/drawn.json')
if TEST:scripts.append('game/admin.js')
else:made-={'game/admin.js'}
html=open(HERE+'/src/index.html').read().replace('<!--parts-->','\n'.join(f'<script src="{s}"></script>' for s in scripts if s in made))
if TEST:html=html.replace('<title>SwoleBound</title>','<title>SwoleBound test version</title>').replace('</head>','<script>window.SWOLE_TEST=true</script></head>')
if REAL:
    # the version for the contest: own website, real workouts from Hevy, the privacy page beside it
    html=html.replace('</head>','<script>window.SWOLE_REAL=true</script></head>')
    # the game's name and icon when somebody puts it on the home screen of their phone
    json.dump({'name':'SwoleBound','short_name':'SwoleBound','start_url':'./','display':'browser','background_color':'#10101a','theme_color':'#10101a','icons':[{'src':f'game/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in(192,512)]},open(OUT+'/manifest.json','w'));made.add('manifest.json')
    html=html.replace('<link rel="apple-touch-icon"','<link rel="manifest" href="manifest.json">\n<link rel="apple-touch-icon"',1)
    # what chats and social apps show when the link is shared. PREVIEW: juraj's pick from logo/share
    put(f'{ROOT}/logo/share/{PREVIEW}.png','preview.png');site=re.search(r'SITE_URL = "([^"]+)"',open(ROOT+'/rules/server/wrangler.toml').read())[1].rstrip('/')
    say='Your Hevy workouts build a hero and beat a boss every week.';tags=[('property','og:type','website'),('property','og:title','SwoleBound'),('property','og:description',say),('property','og:url',site+'/'),('property','og:image',site+'/preview.png'),('property','og:image:width','1200'),('property','og:image:height','630'),('name','twitter:card','summary_large_image'),('name','description',say)]
    html=re.sub(r'<meta name="claude:search"[^>]*>\n','',html).replace('<style>',''.join(f'<meta {a}="{b}" content="{c}">\n' for a,b,c in tags)+'<style>',1)
    if 'YOUR-NAME' in site:print('preview picture and links still need the real address in rules/server/wrangler.toml')
    text=open(ROOT+'/rules/entry/privacy-draft.md').read().split('**SwoleBound:',1)[1]
    if '[' in text:print('privacy page still has open fields:',', '.join(sorted(set(re.findall(r'\[[^\]]+\]',text)))))
    para=lambda t:re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t.replace('&','&amp;').replace('<','&lt;'))
    body='<h1>'+text.split('**',1)[0].strip().capitalize()+'</h1>'+''.join('<p>'+para(q.strip())+'</p>' for q in text.split('**',1)[1].split('\n\n') if q.strip())
    open(OUT+'/privacy.html','w').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SwoleBound privacy</title><link rel="icon" type="image/png" href="game/tab.png"><style>body{margin:0;background:#1c1826;color:#f4ead0;font:17px/1.55 Georgia,serif}main{max-width:640px;margin:auto;padding:32px 20px 64px}h1{color:#f0c868;font-size:28px;line-height:1.2}a{color:#f0c868}</style></head><body><main>'+body+'<p><a href="./">Back to the game</a></p></main></body></html>');made.add('privacy.html')
open(OUT+'/index.html','w').write(html);made.add('index.html')
for d,_,fs in os.walk(OUT):
    for f in fs:
        r=os.path.relpath(os.path.join(d,f),OUT)
        if r not in made:os.remove(os.path.join(d,f))
size=sum(os.path.getsize(os.path.join(OUT,m)) for m in made)
print(len(made),'files',round(size/1e6,1),'MB');print(' '.join(s for s in scripts if s in made))

# a script that is being edited right now can be half written: say so instead of building a broken game
import subprocess
for d,_,fs in os.walk(OUT):
    for f in fs:
        if f.endswith('.js'):
            r=subprocess.run(['node','--check',d+'/'+f],capture_output=True,text=True)
            if r.returncode:sys.exit('BROKEN '+os.path.relpath(d+'/'+f,OUT)+'\n'+r.stderr[:600])
