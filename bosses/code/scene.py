"""python3 scene.py scene <elf|knight|pirate> <out dir>   the empty day 7 scene of a hero, a folder that player.js can play
python3 scene.py shades <elf|knight|pirate> <out dir> <boss folder>...   the hard ground shadow of each boss, as a still layer for that scene"""
import sys,os,json,importlib
from multiprocessing import Pool
what,cls,out=sys.argv[1:4]; rest=sys.argv[4:]; sys.argv=[sys.argv[0],out]
P=importlib.import_module(dict(elf='spring',knight='hall',pirate='shelf')[cls])
from kit import *
import scenekit_export as ex
name=f'{cls}-day7'; HERO=183
FLAKE=[["a.",".."],["aa","aa"]]
def flakes(n,seed,vy):
    r=np.random.default_rng(seed); return [dict(x=int(r.integers(0,540)),y=int(r.integers(0,540)),vx=round(-2-2*r.random(),1),vy=round(vy+3*r.random(),1)) for _ in range(n)]
def phase(k): TH[0]=2*math.pi*k/ex.N; return P.frame()
if what=='scene':
    with Pool(4) as pool: F=pool.map(phase,range(ex.N))
    s=ex.Scene(name,P.TITLE,cls); s.j['feet']=[HERO,222+OY]; s.still('sky',P.sky()); s.scroll('clouds1',P.clouds(0),1.6); s.scroll('clouds2',P.clouds(1),2.6)
    s.frames('back',[f['back'] for f in F],5); s.frames('front',[f['front'] for f in F],6); s.j['ground']=len(s.j['layers']) # bosses go in after this many layers
    if P.DRIFT=='snow': s.drift('snow1',FLAKE[:1],dict(a=hx('fbfaf0')[0]),flakes(26,5,8),1); s.drift('snow2',FLAKE[1:],dict(a=hx('fbfaf0')[0]),flakes(12,6,13),1)
    if P.DRIFT=='leaf': s.drift('leaf',ex.LEAF,dict(a=hx('d8dc78')[0],b=hx('6a9844')[0]),[dict(x=x,y=y+OY,vx=v,vy=w) for x,y,v,w in [(40,-60,9,4),(200,20,11,5),(330,90,8,4),(420,-100,10,6),(120,140,9,3),(270,-20,12,5)]],6)
    if P.DRIFT=='gull': s.drift('gull',ex.BIRD,dict(W=hx('fff8e4')[0],w=hx('b0bcac')[0]),[dict(x=x,y=y+OY,vx=v,vy=0) for x,y,v in [(60,-70,7),(110,-58,6),(380,-20,8)]],5)
    s.done()
else:
    f=phase(0)['front']; full=f.a.copy()
    for d in rest:
        b=json.load(open(d+'/boss.json')); n=os.path.basename(os.path.normpath(d))
        for pose,x,y in (('stand',b['at'][0],b['at'][1]-OY),('down',240,236)):
            f.a=full.copy()
            real=np.zeros(f.a.shape[:2],bool)
            if pose=='down': z=np.array(ex.Image.open(d+'/down-shade.png').convert('RGBA'))[...,3]>0; real[252:252+z.shape[0],140:140+z.shape[1]]=z # where the picture lies in the scene
            for ex_,ey,a,q in b['shade'][pose] if pose=='stand' else [(0,0,1,1)]:
                m=((X-x-ex_)/a)**2+((Y-y-ey)/q)**2<1 if pose=='stand' else real; f_new=f.a.copy(); 
                for ramp,k,_ in P.SHADE:
                    for i in range(1,len(ramp)): f_new[m&(f.a==np.array(ramp[i])).all(2)]=ramp[max(i-k,0)]
                f.a=f_new
            c=layer(); ch=(f.a!=full).any(2); c.a[ch]=f.a[ch]; ex.png(rgba(c),f'{out}/{name}/shade-{n}-{pose}.png')
        print('shade',n)
