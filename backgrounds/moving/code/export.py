"""python3 export.py <out dir> [scene ...]: draws the moving layers of each scene and a scene.json that player.js reads.
Every looping layer has 16 frames. Pixels that never change go in one still picture; only the rest is stored per frame."""
import sys,json,os
from kit import *
import elf1,knight1,pirate1,elf2,knight2,pirate2
N=16; out=sys.argv[1]
LEAF=[["..aa","abb.","ab.."],["aab.",".aab","...."],[".ab.",".ab.","..b."],["....","aabb",".aa."]]
BIRD=[["W.........W",".WW.....WW.","..wWW.WWw..","....WWW....","...........","..........."],["...........","WWW.....WWW","..wWWWWWw..","....WWW....","...........","..........."],["...........","...........","..wWWWWWw..",".WW.WWW.WW.","W.........W","..........."],["...........","WWW.....WWW","..wWWWWWw..","....WWW....","...........","..........."]]
def png(im,path):
    a=np.array(im); f=a.reshape(-1,4); code=(f[:,0].astype(np.int64)<<16|f[:,1].astype(np.int64)<<8|f[:,2])+1; code[f[:,3]==0]=0
    u,i=np.unique(code,return_inverse=True)
    if len(u)>256: im.save(path); return
    p=Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8),'P'); pal=[]
    for v in u: v=max(int(v)-1,0); pal+=[v>>16,v>>8&255,v&255]
    p.putpalette(pal); p.save(path,**({'transparency':0} if u[0]==0 else {}))
class Scene:
    def __init__(s,name,title,klass): s.d=f'{out}/{name}'; os.makedirs(s.d,exist_ok=True); s.j=dict(name=name,title=title,cls=klass,w=W,h=H,feet=[205,222+OY],layers=[]); s.rgb=layer()
    def still(s,n,c): png(rgba(c),f'{s.d}/{n}.png'); s.j['layers'].append(dict(src=f'{n}.png',kind='still',x=0,y=0)); over(s.rgb,c)
    def scroll(s,n,c,speed): s.still(n,c); s.j['layers'][-1].update(kind='scroll',speed=speed)
    def frames(s,n,cs,fps):
        a=np.stack([c.a for c in cs]); dyn=(a!=a[:1]).any((0,3)); base=layer(); base.a[~dyn]=a[0][~dyn]
        if solid(base).any(): s.still(n,base)
        ys,xs=np.where(dyn); 
        if not len(ys): return
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; cols=4; rows=-(-len(cs)//cols); w,h=x1-x0,y1-y0; sh=np.zeros((rows*h,cols*w,4),np.uint8)
        for i,c in enumerate(cs):
            t=layer(); t.a[dyn]=c.a[dyn]; sh[i//cols*h:(i//cols+1)*h,i%cols*w:(i%cols+1)*w]=np.array(rgba(t))[y0:y1,x0:x1]
        png(Image.fromarray(sh),f'{s.d}/{n}-move.png'); s.j['layers'].append(dict(src=f'{n}-move.png',kind='frames',x=int(x0),y=int(y0),w=int(w),h=int(h),cols=cols,n=len(cs),fps=fps)); over(s.rgb,cs[0])
    def drift(s,n,art,pal,items,fps):
        h,w=len(art[0]),len(art[0][0]); a=np.zeros((h,w*len(art),4),np.uint8)
        for k,fr in enumerate(art):
            for y,row in enumerate(fr):
                for x,q in enumerate(row):
                    if q in pal: a[y,k*w+x]=(*pal[q],255)
        png(Image.fromarray(a),f'{s.d}/{n}.png'); s.j['layers'].append(dict(src=f'{n}.png',kind='drift',w=w,h=h,n=len(art),fps=fps,items=items))
    def done(s): json.dump(s.j,open(f'{s.d}/scene.json','w'),indent=1); Image.fromarray(s.rgb.a).save(f'{s.d}/flat.png'); assert solid(s.rgb).all()
def loop(fn,n=N):
    R=[]
    for k in range(n): TH[0]=2*math.pi*k/n; R.append(fn())
    TH[0]=0.; return R
def elf():
    s=Scene('elf-day1','The stilt village','elf'); F=loop(elf1.frame)
    s.frames('forest',[f['back'] for f in F],7); s.scroll('mist',elf1.mist(),2.2); s.frames('houses',[f['houses'] for f in F],7); s.frames('walkway',[f['front'] for f in F],7)
    s.drift('leaf',LEAF,dict(a=hx('d4c860')[0],b=hx('6a9844')[0]),[dict(x=300,y=40,vx=-9,vy=11),dict(x=420,y=260,vx=-12,vy=9),dict(x=180,y=330,vx=-8,vy=12)],5); s.done()
def knight(t,name,title):
    P=knight1.DAY if t=='day' else knight1.EVE; s=Scene(name,title,'knight'); s.still('sky',knight1.sky(P)); a,b,c=knight1.clouds(P)
    s.scroll('clouds-high',c,1.6); s.scroll('clouds-far',a,1); 
    if t=='day': s.drift('rook',BIRD,dict(W=hx('3c4a60')[0],w=hx('6c7c90')[0]),[dict(x=60,y=150,vx=11,vy=0),dict(x=36,y=158,vx=11,vy=0),dict(x=44,y=143,vx=11,vy=0)],6)
    s.scroll('clouds-near',b,2.6); F=loop(lambda:knight1.frame(t)); s.frames('fields',[f['back'] for f in F],7)
    s.frames('windmill',[knight1.windmill(P,.32+k/24*math.pi/2) for k in range(24)],6); s.frames('roadside' if t=='day' else 'camp',[f['front'] for f in F],7 if t=='day' else 8); s.done()
def pirate():
    s=Scene('pirate-day1','The quay','pirate'); s.still('sky',pirate1.sky()); a,b=pirate1.clouds(); s.scroll('clouds-high',b,2); s.scroll('clouds-far',a,1.1); F=loop(pirate1.frame)
    s.frames('harbour',[f['back'] for f in F],6); s.drift('gull',BIRD,dict(W=hx('fff8e4')[0],w=hx('b0bcac')[0]),[dict(x=200,y=96,vx=13,vy=0),dict(x=330,y=176,vx=-10,vy=0),dict(x=40,y=140,vx=9,vy=0)],5); BOB=[0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0]; k=iter(BOB); s.frames('ship',loop(lambda:pirate1.ship(next(k))),5)
    s.frames('quay',[f['front'] for f in F],6); s.done()
FPS=dict(rain=12,sea=6,harbour=6,island=6,steam=8,camp=8,deck=7)
FLAKE=[["a.",".."],["aa","aa"]]
def later(mod,n):
    S=mod.SC[n]; s=Scene(n,S['title'],n.split('-')[0])
    if 'sky' in S: s.still('sky',S['sky']())
    for k,(f,v) in enumerate(S.get('clouds',[])): s.scroll(f'clouds{k+1}',f(),v)
    for name,f,cnt,fps in S.get('slow',[]): s.frames(name,loop(f,cnt),fps)
    for k,(f,v) in enumerate(S.get('clouds2',[])): s.scroll(f'clouds-low{k+1}',f(),v)
    if 'rooks' in S: s.drift('rook',BIRD,dict(W=hx('141824')[0],w=hx('3c4a60')[0]),[dict(x=x,y=y+OY,vx=8+i%2,vy=0) for i,(x,y) in enumerate(S['rooks'])],6)
    F=loop(S['frame'])
    for i,k in enumerate(F[0]):
        s.frames(k,[f[k] for f in F],FPS.get(k,7))
        if i==0 and 'mist' in S: s.scroll('mist',elf1.mist() if S['mist']==1 else grade(elf1.mist(),'182444','68747c','fccc84',.6,.72),2.2)
        if i==0 and 'gulls' in S: s.drift('gull',BIRD,dict(W=hx('fff8e4')[0],w=hx('b0bcac')[0]),[dict(x=x,y=y+OY,vx=v,vy=0) for x,y,v in S['gulls']],5)
    if 'leaves' in S: s.drift('leaf',LEAF,dict(a=hx('f0d870')[0],b=hx('98883c')[0]),[dict(x=x,y=y+OY,vx=v,vy=w) for x,y,v,w in S['leaves']],6)
    if 'snow' in S:
        r=np.random.default_rng(5)
        for z,(art,cnt) in enumerate([(FLAKE[:1],S['snow']*2//3),(FLAKE[1:],S['snow']//3)]): s.drift(f'snow{z+1}',art,dict(a=hx('fbfaf0')[0]),[dict(x=int(r.integers(0,540)),y=int(r.integers(0,540)),vx=round(-3-2*r.random(),1),vy=round(9+z*7+4*r.random(),1)) for _ in range(cnt)],1)
    s.done()
J=dict(elf=elf,day=lambda:knight('day','knight-day1','The last farm'),eve=lambda:knight('eve','knight-rest','The wagon camp'),pirate=pirate)
ALL={k:m for m in (elf2,knight2,pirate2) for k in m.SC}
for n in sys.argv[2:] or [*J,*ALL]: J[n]() if n in J else later(ALL[n],n)
