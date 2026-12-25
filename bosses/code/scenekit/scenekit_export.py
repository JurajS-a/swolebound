"""The Scene writer of backgrounds/moving/code/export.py, copied unchanged apart from its scene list."""
import sys,json,os
from kit import *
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
