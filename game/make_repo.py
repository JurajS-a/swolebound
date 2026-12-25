#!/usr/bin/env python3
"""Fills the code repository folder /mnt/project-files/repo: the sources the game is built from
and the finished contest version in rules/server/public, which is what Cloudflare puts online.
Run it again after any change, and after rules/server/wrangler.toml or the privacy page changes."""
import os,json,shutil,fnmatch,subprocess,sys,glob
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);OUT=ROOT+'/repo'
keep={}
def add(f):
    if os.path.isfile(f):keep[os.path.relpath(f,ROOT)]=f
def tree(d,pat=('*',),skip=()):
    for base,ds,fs in os.walk(os.path.join(ROOT,d)):
        ds[:]=[x for x in ds if x not in ('__pycache__','node_modules','public','.wrangler','fonts','pictures','previews') and os.path.relpath(os.path.join(base,x),os.path.join(ROOT,d)) not in skip]
        for f in fs:
            if any(fnmatch.fnmatch(f,p) for p in pat) and os.path.relpath(os.path.join(base,f),os.path.join(ROOT,d)) not in skip:add(os.path.join(base,f))
# what build.py reads
for p in json.load(open(HERE+'/parts.json')).values():tree(p['from'],p['files']+p.get('scripts',[]),p.get('skip',[]))
for d in ('backgrounds/moving/scenes','bosses/scenes'):tree(d)
for f in glob.glob(ROOT+'/bosses/*/*.png')+glob.glob(ROOT+'/bosses/*/boss.json'):
    if '/previews/' not in f:add(f)
add(ROOT+'/bosses/bosses.json');add(ROOT+'/logo/share/words-b.png');add(ROOT+'/LICENSES.md')
tree('game');tree('rules',skip=('CONNECT-HEVY.md','CHANGES.md','entry/form-answers.md','entry/connect-screen.md'))
# the code that drew the art
for d in ('bosses/code','backgrounds/moving/code','character-creation/build','character-art/build','day-screen/build','hub/build','style/code','logo'):
    tree(d,('*.py','*.cjs','*.mjs','*.c','*.h','*.js','*.json'))
if os.path.isdir(OUT):
    for x in os.listdir(OUT):
        if x!='.git':
            p=OUT+'/'+x;shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
for r,f in keep.items():
    os.makedirs(os.path.dirname(f'{OUT}/{r}'),exist_ok=True);shutil.copy2(f,f'{OUT}/{r}')
shutil.copy(HERE+'/repo-readme.md',OUT+'/README.md')
open(OUT+'/.gitignore','w').write('node_modules/\n.wrangler/\n.dev.vars\n__pycache__/\n')
# at the top of the repository too, so Cloudflare deploys with no settings to change
w=open(ROOT+'/rules/server/wrangler.toml').read()
for a,b in (('main = "worker.js"','main = "rules/server/worker.js"'),('"./public"','"./rules/server/public"')):
    assert a in w;w=w.replace(a,b)
open(OUT+'/wrangler.toml','w').write(w);open(OUT+'/package.json','w').write(open(ROOT+'/rules/server/package.json').read().replace('  "type": "module",\n',''))  # "module" up here would break the plain scripts
subprocess.run([sys.executable,OUT+'/game/build.py',OUT+'/rules/server/public','--real'],check=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
