"""Layer helpers on top of the style guide's eng.py. A layer is a C() filled with KEY; KEY pixels are transparent."""
from eng import *
KEY=(255,0,255)
N1=noise(3,3,501,2,(512,512)); N2=noise(9,9,502,3,(512,512))
def layer(): c=C(); c.a[:]=KEY; return c
def solid(c): return ~(c.a==np.array(KEY)).all(2)
def over(c,l): m=solid(l); c.a[m]=l.a[m]
def samp(N,a,b): return N[np.floor(b).astype(int)%N.shape[0],np.floor(a).astype(int)%N.shape[1]]
def rect(x0,y0,x1,y1): return (X>=x0)&(X<x1)&(Y>=y0)&(Y<y1)
def ell(cx,cy,rx,ry): return ((X-cx)/rx)**2+((Y-cy)/ry)**2<1
def edge(m):
    p=np.pad(m,1,mode='edge'); return m&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:])
def obj(c,m,L,ramp,out=True,dith=0):
    L=np.clip(np.broadcast_to(L,(H,W)),0,.999); c.paint(m,L,ramp,dith)
    if out: c.a[edge(m)&(L<.72)]=ramp[0]
def lum(a): return (a@np.array([.3,.59,.11]))/255
def lnoise(sx,sy,seed,oct=3):
    "noise that loops with TH: same strength at every phase"
    return .5+(noise(sx,sy,seed,oct)-.5)*math.cos(TH[0])+(noise(sx,sy,seed+7001,oct)-.5)*math.sin(TH[0])
_nc={}; _noise=noise
def noise(sx,sy,seed,oct=3,shape=(H,W)):   # frames redraw the same scene, so keep the noise fields
    q=(float(sx),float(sy),seed,oct,shape)
    if q not in _nc: _nc[q]=_noise(sx,sy,seed,oct,shape)
    return _nc[q]
import eng; eng.noise=noise
def cloudtile(draw,ramp,items,light,depth=.25):
    "wrapping strip of clouds: each bank is drawn in the middle, then rolled into place"
    out=layer()
    for bx,by,sp,ht,n,sd in items:
        l=layer(); l.bank(240,by,sp,ht,n,ramp,sd,light=light,depth=depth); l.a=np.roll(l.a,bx-240,1); over(out,l)
    return out
def reflect(c,l,base,ramp,seed=1,amp=.22,dim=.8,bias=-.04,below=None):
    """mirror layer l about y=base into c, broken by ripples, using only the water ramp"""
    m=solid(l); L=lum(l.a.astype(float)); d=Y-base
    n=lnoise(26,1.7,seed,2)-.5; sx=np.clip(X+(n*d*amp*2.2).astype(int),0,W-1); sy=np.clip(2*base-Y-1+(n*5).astype(int),-OY,H-1-OY)+OY
    t=(d>=0)&m[sy,sx]&(sy<base+OY); 
    c.paint(t,np.clip(L[sy,sx]*dim+bias+(n>.17)*.12-d*.0012,0,.999),ramp,.12)
def board(c,m,ramp,seed,v=.55,along='x',out=True):
    g=noise(30,1.6,seed,3) if along=='x' else noise(1.6,30,seed,3)
    e=edge(m); up=m&~np.roll(m,1,0); dn=m&~np.roll(m,-1,0)
    obj(c,m,v+(g-.5)*.5+up*.25-dn*.35,ramp,out=False)
    if out: c.a[dn]=ramp[0]
def thick(c,x0,y0,x1,y1,w,ramp,v=.55,seed=1,out=True):
    dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy); t=((X-x0)*dx+(Y-y0)*dy)/L; s=((X-x0)*-dy+(Y-y0)*dx)/L
    m=(t>=0)&(t<=L)&(np.abs(s)<=w/2); sg=-1 if (-dy/L*-.6+dx/L*-.8)<0 else 1
    obj(c,m,v+s/w*sg*.55+(samp(N1,s*3+seed*31,t/5)-.5)*.4,ramp,out=out and w>3); return m
def sprite(c,x,y,rows,pal):
    for j,q in enumerate(rows):
        for i,k in enumerate(q):
            if k in pal: c.px(x+i,y+j,pal[k])
def stones(c,m,x0,x1,y0,y1,rh,rw,ramp,seed,ext=0):
    """dry-stone wall: rounded, individually shaded stones"""
    r=np.random.default_rng(seed); c.a[m]=ramp[0]; y=y0; g=noise(4,4,seed,2)-.5
    while y<y1:
        x=x0-int(r.integers(0,rw)); h=rh+int(r.integers(-1,2))
        while x<x1:
            w=int(rw*r.uniform(.55,1.5)); hh=h+int(r.integers(-1,2)); cx,cy=x+w/2-.5,y+h/2-.5+r.uniform(-.6,.6)
            u=(X-cx)/(w/2);v=(Y-cy)/(hh/2); b=(np.abs(u)**3.2+np.abs(v)**3.2<1)&m
            c.paint(b,np.clip(.56+r.normal(0,.09)-u*.13-v*.24+g*.4+ext,0,.999),ramp); x+=w
        y+=h
def thatch(c,x,y0,y1,hw,ramp,seed,curve=.8,tiers=3):
    t=np.clip((Y-y0)/(y1-y0),0,1.2); h=np.maximum(hw*t**curve,1); u=(X-x)/h
    rag=samp(N1,u*46+seed*17,0*u+seed*7)*7; m=(Y>=y0)&(np.abs(u)<1)&(Y<y1-u*u*4+rag-2)
    f=(t*tiers+samp(N1,u*30+seed*5,0*u+9)*.35)%1
    obj(c,m,.60-u*.36+(samp(N1,u*52+seed*13,t*9)-.5)*.7-(f<.16)*.28+(f>.85)*.12,ramp); return m
def flags(c,m,ytop,cx,ramp,seed,bw=46,rows=5.2,k=.42,ext=0):
    fy=(Y-ytop)/56.; v=1/(np.maximum(fy,0)+k); row=np.floor(v*rows); u=(X-cx)*v; off=(row%2)*bw/2; col=np.floor((u+off)/bw); fv=(v*rows)%1; fu=((u+off)/bw)%1
    h=(np.sin(row*127.1+col*311.7+seed)*43758.5)%1
    c.paint(m,np.clip(.46+h*.2+(noise(9,3,seed)-.5)*.4+(fv>.86)*.16-(fv<.12)*.42-(fu<.04)*.4+ext,0,.999),ramp,.1); return h
def rgba(c):
    m=solid(c); o=np.zeros((H,W,4),np.uint8); o[...,:3]=c.a; o[~m]=0; o[m,3]=255; return Image.fromarray(o)
# ---------- helpers for the later days
def grade(c,sh,mid,hi,k=.5,gain=1.0,sat=1.0):
    """other light for a finished layer: every colour is swapped for one new colour, so the pixel ramps stay intact"""
    t=np.array(hx(f'{sh} {mid} {hi}'),float); a=c.a.reshape(-1,3).astype(np.int64); code=a[:,0]<<16|a[:,1]<<8|a[:,2]; u,inv=np.unique(code,return_inverse=True)
    col=np.stack([u>>16,u>>8&255,u&255],1).astype(float); L=np.clip((col@np.array([.3,.59,.11]))/255,0,1); g=(col@np.array([.3,.59,.11]))[:,None]
    tg=np.stack([np.interp(L,[0,.45,1],t[:,q]) for q in range(3)],1); o=np.clip(((g+(col-g)*sat)*(1-k)+tg*k)*gain,0,255).astype(np.uint8)
    o[u==(255<<16|255)]=KEY; n=layer(); n.a=o[inv].reshape(H,W,3).copy(); return n
def vor(u,v,seed=1):
    """cells on a stretched plane: distance to the border and a random value per cell"""
    iu,iv=np.floor(u),np.floor(v); d1=np.full(u.shape,9.); d2=d1.copy(); hid=np.zeros(u.shape)
    for a in (-1,0,1):
        for b in (-1,0,1):
            cu,cv=iu+a,iv+b; h1=(np.sin(cu*127.1+cv*311.7+seed)*43758.5)%1; h2=(np.sin(cu*269.5+cv*183.3+seed)*43758.5)%1
            d=np.hypot(cu+.15+h1*.7-u,cv+.15+h2*.7-v); near=d<d1; d2=np.where(near,d1,np.minimum(d2,d)); hid=np.where(near,h1,hid); d1=np.where(near,d,d1)
    return d2-d1,hid
def persp(ytop,cx=240,k=.42,s=56.):
    v=1/(np.maximum(Y-ytop,0)/s+k); return (X-cx)*v,v
def soil(c,top,ramp,seed,sx=22,sy=5,amt=.6,base=.5,dark=.0012,dith=.2):
    m=Y>=top; c.paint(m,np.clip(base+(noise(sx,sy,seed)-.5)*amt+(noise(6,2.4,seed+1)-.5)*amt*.35-(Y-top)*dark,0,.999),ramp,dith); return m
def rock(c,x,y,a,b,ramp,seed,ext=0,shadow=None):
    if shadow is not None: c.a[ell(x+a*.25,y+b*.75,a*1.15,b*.42)]=shadow
    w=(noise(7,5,seed,2)-.5)*.5; u,v=(X-x)/a,(Y-y)/b; m=(np.abs(u)**2.6+np.abs(v)**2.6+w<1)&(Y<y+b*.85); f=noise(9,7,seed+3,2)-.5
    obj(c,m,.56-u*.26-v*.34+f*.6+ext,ramp); return m
def clump(c,x,y,rx,ry,ramp,r,sw=.7,dens=2.0,size=1,bias=0): c.leaves(x,y,rx,ry,int(rx*ry*dens),ramp,r,size=size,sw=sw,bias=bias)
def drops(n,seed,ramp,L=9,slope=-.35):
    """looping rain: each streak falls its own whole number of screen heights per loop"""
    r=np.random.default_rng(seed); c=layer()
    for i in range(n):
        x,y=r.uniform(0,W+160),r.uniform(0,H); sp=int(r.integers(1,3)); yy=(y+TH[0]/(2*math.pi)*sp*H)%H; xx=(x+slope*yy)%W; l=int(L*(.45+.4*sp)*r.uniform(.7,1.2)); q=ramp[int(r.integers(0,len(ramp)))]
        for t in range(l): c.px(xx+slope*t,yy-OY+t,q)
    return c
def notch(dx,w,base,h,low,seed):
    """the landmark's gap: a lumpy floor and steep broken walls that lean apart towards the top"""
    v=np.abs(dx)/(w*np.where(dx<0,.125,.14))+(n1(W,max(w/11,2),seed+21)-.5)*.34
    return base-h*(low+(n1(W,max(w/16,2),seed+22)-.5)*.10+.55*np.clip((v-.34)/.66,0,None)**1.5)
def peak(c,x,base,w,h,ramp,seed,snow=None):
    """the notched mountain seen from nearer: ridges and gullies instead of two flat sides"""
    xx=np.arange(W); u=np.abs(xx-x)/w; p=base-h*np.clip(1-u,0,1)**.85-(n1(W,max(w/7,3),seed)-.5)*h*.16-(n1(W,max(w/26,2),seed+9)-.5)*h*.05
    cut=notch(xx-x,w,base,h,.64,seed); nt=cut>p; p=np.maximum(p,cut); m=(Y>=p[None,:])&(Y<base)&(np.abs(X-x)<w); d=Y-p[None,:]
    a=noise(max(w/7,4),max(h/3,6),seed+1,4); a=(a+np.roll(a,(3,2),(0,1)))/2; gx=np.roll(a,-3,1)-np.roll(a,3,1); spur=np.abs(((X-x)/w*7+(noise(w/5,h/3,seed+2,3)-.5)*3.2+d/h*1.2*np.sign(X-x))%2-1)
    L=.50-np.clip((X-x)/w*2.2,-.16,.20)+gx*3.4*min(1,w/90)+(spur-.5)*.34-np.where(nt[None,:],.22,0)+np.clip(d/h-.6,0,1)*.15; L=np.where(~nt[None,:]&(np.abs(X-x+w*.09)<2),L-.2,L)
    c.paint(m,np.clip(L,0,.999),ramp,.1)
    if snow: s=m&(d<h*(.10+.26*noise(w/10,h/5,seed+4,3))+ (spur<.3)*h*.12)&~nt[None,:]; c.paint(s,np.clip(L+.12,0,.999),snow)
