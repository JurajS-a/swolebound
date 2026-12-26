import numpy as np, math
from PIL import Image, ImageDraw, ImageFont
W,H=480,480; OY=120   # scene y = array row - OY, so y 0..270 is still the wide view
Y,X=np.mgrid[0:H,0:W]; Y=Y-OY
TH=[0.0]              # loop phase 0..2pi, set per frame
WIND=float(__import__('os').environ.get('WIND',1))   # how far things swing; WIND=0.6 python3 export.py ... draws a calmer set
def sway(x,amp=1.0): return amp*WIND*(math.sin(TH[0]-x*.045)*.65+math.sin(2*TH[0]-x*.11+1)*.35)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.0-0.47
B=np.tile(BAY,(H//4+1,W//4+1))[:H,:W]
import os; F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fonts','')
def hx(s): return [tuple(int(c[i:i+2],16) for i in (0,2,4)) for c in s.split()]
def noise(sx,sy,seed,oct=3,shape=(H,W)):
    r=np.random.default_rng(seed); out=np.zeros(shape); a=1;t=0
    for o in range(oct):
        gx,gy=max(sx/2**o,1),max(sy/2**o,1)
        g=r.random((int(shape[0]/gy)+3,int(shape[1]/gx)+3))
        yy,xx=np.mgrid[0:shape[0],0:shape[1]]; fy,fx=yy/gy,xx/gx
        iy,ix=fy.astype(int),fx.astype(int); u,v=fx-ix,fy-iy; u=u*u*(3-2*u);v=v*v*(3-2*v)
        out+=a*((g[iy,ix]*(1-u)+g[iy,ix+1]*u)*(1-v)+(g[iy+1,ix]*(1-u)+g[iy+1,ix+1]*u)*v);t+=a;a*=.5
    return out/t
def n1(n,s,seed,oct=3): return noise(s,1e9,seed,oct,(1,n))[0]
class C:
    def __init__(s): s.a=np.zeros((H,W,3),np.uint8)
    def paint(s,m,sh,ramp,dith=0.0):
        R=np.array(ramp,np.uint8); sh=np.broadcast_to(sh,(H,W))
        i=np.clip(np.floor(sh*len(R)+B*dith),0,len(R)-1).astype(int); s.a[m]=R[i][m]
    def px(s,x,y,c):
        x=int(x);y=int(y)+OY
        if 0<=x<W and 0<=y<H: s.a[y,x]=c
    def shift(s,m,cmap): # recolour exact colours inside mask
        for a,b in cmap: s.a[m&(s.a==np.array(a)).all(2)]=b
    def poly(s,p): 
        i=Image.new('1',(W,H));ImageDraw.Draw(i).polygon([(q[0],q[1]+OY) for q in p],fill=1);return np.array(i)
    def text(s,x,y,t,font,size,c,out=None,sh=None,anchor='la',bold=0):
        f=ImageFont.truetype(F+font+'.ttf',size); i=Image.new('1',(W,H));d=ImageDraw.Draw(i);d.fontmode='1'
        for k in range(bold+1): d.text((x+k,y),t,font=f,fill=1,anchor=anchor)
        m=np.array(i)
        if out is not None:
            o=m.copy()
            for dx in(-1,0,1):
                for dy in(-1,0,1): o|=np.roll(np.roll(m,dx,1),dy,0)
            if sh: o|=np.roll(o,1,0)
            s.a[o]=out
        if isinstance(c,list):
            ys=np.where(m.any(1))[0]; h=max(ys[-1]-ys[0]+1,1); s.paint(m,(Y-ys[0])/h,c)
        else: s.a[m]=c
        return m
    def leaves(s,cx,cy,rx,ry,n,ramp,rng,lx=-.5,ly=-.8,size=2,bias=0,sw=0):
        cx=cx+round(sway(cx*1.7+cy*.6,sw)) if sw else cx
        a=rng.random(n)*2*math.pi; r=np.sqrt(rng.random(n)); px=np.cos(a)*r;py=np.sin(a)*r
        L=px*lx+py*ly+rng.normal(0,.16,n)+bias; o=np.argsort(L+rng.normal(0,.12,n))
        for k in o:
            i=int(np.clip((L[k]+1)*.5*len(ramp),0,len(ramp)-1)); x=int(cx+px[k]*rx);y=int(cy+py[k]*ry);c=ramp[i]
            d=1 if rng.random()<.5 else -1
            for q in range(size+1): s.px(x+q*d,y+q//2,c); s.px(x+q*d,y+q//2+(1 if 0<q<size else 0),c)
    def puffs(s,P,ramp,seed,light=(-.55,-.75),depth=0.35,y0=0,y1=200):
        wob=noise(5,4,seed,2)-.5; w2=noise(14,10,seed+1,3)-.5
        for (x,y,r) in P:
            dx=(X-x)/r+wob*.28;dy=(Y-y)/r+wob*.28; d=dx*dx+dy*dy; m=d<1
            nz=np.sqrt(np.clip(1-d,0,1)); L=.5+(dx*light[0]+dy*light[1])*.27+nz*.1+w2*.75-depth*np.clip((Y-y0)/(y1-y0),0,1)
            s.paint(m,np.clip(L,0,.999),ramp,.15)
    def bank(s,bx,by,sp,ht,n,ramp,seed,light=(-.55,-.75),depth=.45):
        r=np.random.default_rng(seed); top=lambda u: ht*(math.exp(-(u*2.1)**2)*.75+.45*math.exp(-((u-.42)*5)**2)+.4*math.exp(-((u+.5)*5)**2)); P=[]
        for k in range(n):
            u=r.uniform(-1,1); h=top(u)*r.random()**.6; P.append((bx+u*sp,by-h,2.5+r.random()*4+max(top(u)-h*.7,0)*.2*r.random()+(3 if h<top(u)*.6 else 0)))
        P.sort(key=lambda q:q[1]); keep=s.a[int(by)+OY:].copy(); s.puffs(P,ramp,seed,light,depth,by-ht*1.1,by+4); s.a[int(by)+OY:]=keep
        for k in range(int(sp*.9)):   # torn flat base
            x=int(bx+min(max(r.normal(0,.5),-.8),.7)*sp); y=int(by+r.integers(-1,4)); L=int(r.integers(4,15)); i=int(r.integers(0,2)); 
            if 0<=y+OY<H: s.a[y+OY,max(x,0):max(min(x+L,W),0)]=ramp[i+(y<by)]
    def trunk(s,cx,w,y0,y1,ramp,seed,flare=0,light=-.6,streak=.5,lean=0,wob=1):
        e=n1(H,22,seed)-.5; e2=n1(H,17,seed+1)-.5; t=np.clip((Y[:,0]-y0)/(y1-y0),0,1)
        e=e*wob;e2=e2*wob
        fl=flare*np.clip((t-.72)/.28,0,1)**2.4
        c=cx+lean*(t-.5)+e*w*.28; l=(c-w/2+e2*w*.18-fl)[:,None]; r=(c+w/2+e*w*.18+fl)[:,None]
        m=(X>=l)&(X<r)&(Y>=y0)&(Y<y1); u=(X-l)/np.maximum(r-l,1)*2-1
        nx=noise(max(w*.09,2),26,seed+2,3); 
        crack=np.abs(noise(max(w*.13,3),40,seed+3,2)-.5)<.035
        L=.5+light*u*.42+(nx-.5)*streak-(np.abs(u)>.88)*.12; L=np.where(crack,L-.28,L)
        s.paint(m,np.clip(L,0,.999),ramp,.15); return m
    def bricks(s,m,ramp,seed,bh=8,bw=16,extra=0,crack=.12):
        r=np.random.default_rng(seed); g=noise(5,4,seed,2)-.5
        for row in range(H//bh+1):
            x=-int(r.integers(0,bw)); y=row*bh
            while x<W:
                w=int(bw*(.7+r.random()*.7)); b=np.zeros((H,W),bool); b[y:y+bh,max(x,0):max(x+w,0)]=True; b&=m
                if b.any():
                    v=.5+r.normal(0,.075)+g*.32+extra
                    v=v+((Y==y)|(X==x))*.17-((Y>=y+bh-1)|(X>=x+w-1))*.36-((Y==y+bh-2))*.1
                    s.paint(b,np.clip(v,0,.999),ramp)
                x+=w
    def grass(s,xs,yb,h,ramp,rng,dens=1.0,lean=2,sw=1.3):
        for x in xs:
            if rng.random()>dens: continue
            y=yb(x) if callable(yb) else yb; hh=h*(.5+rng.random()*.7); l=rng.normal(0,lean); i=rng.random(); l+=sway(x+y*.7,sw)
            for q in range(int(hh)):
                t=q/hh; s.px(x+l*t*t,y-q,ramp[int(np.clip((i*.45+t*.6)*len(ramp),0,len(ramp)-1))])
    def line(s,x0,y0,x1,y1,c,sag=0):
        n=int(max(abs(x1-x0),abs(y1-y0)))+1
        for k in range(n+1):
            t=k/n; s.px(round(x0+(x1-x0)*t),round(y0+(y1-y0)*t+sag*4*t*(1-t)),c)
    def rope(s,x0,y0,x1,y1,ramp,w=4,sag=0,tw=7):
        n=int(math.hypot(x1-x0,y1-y0))*2;dx,dy=(x1-x0),(y1-y0);L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
        for k in range(n+1):
            t=k/n; x=x0+dx*t;y=y0+dy*t+sag*4*t*(1-t)
            for q in range(-w,w+1):
                o=q/2; 
                if abs(o)>w/2: continue
                ph=((t*L+o*1.3)%tw)/tw; v=.75-ph*.6-abs(o)/w*.35+(.12 if o*ny+o*nx<0 else 0)
                if ph>.86 or abs(o)>w/2-.5: v=.02
                s.px(x+nx*o,y+ny*o,ramp[int(np.clip(v,0,.999)*len(ramp))])
    def save(s,n,k=3): Image.fromarray(s.a).save(n+'.png'); Image.fromarray(s.a).resize((W*k,H*k),0).save(n+f'_x{k}.png')
