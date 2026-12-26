from kit import *
DAY=dict(sky=hx('4c7aa8 6494b8 84aec4 a8c6cc cedad0 ece6d0 f6efd8'),cloud=hx('98a8b4 b8c0c0 d8d6c8 f0e8d2 fcf6e4'),cl_light=(-.55,-.75),
 far=hx('8aa8b0 9cb8b6 b0c6ba'),far2=hx('6c9090 80a294 98b498'),hill=hx('4c6e58 64865a 849e60 a8b86c'),wheat=hx('7c5c2c a87c34 cca044 e6c45c f6e08c'),
 stub=hx('8c7848 ac9858 c8b470 dccc8c'),green=hx('3c5a3c 567a42 7c9a4c a4b85c'),hedge=hx('1e2e2e 2c4634 42623a 648044 8c9c50'),
 board=hx('30303a 54504c 807458 ac9c70 d4c494 f0e4bc'),roof=hx('381c2c 602c30 8c4434 b8643c dc8c50'),cloth=hx('9c9078 c4b898 e4dcbc f8f2d8'),keep=hx('70889c 8a9ca4 a4b0ac'),lit=None,mx=164,kx=222)
EVE=dict(sky=hx('24385c 34507a 4c7088 7c9490 b8b080 e4c070 f8dc98'),cloud=hx('4c5c74 846c68 c08054 ecac5c fcdc90'),cl_light=(.6,.55),
 far=hx('5c7484 74868a 8c9488'),far2=hx('485c6c 586c70 707c70'),hill=hx('2a3c48 38504a 526248 80783e'),wheat=hx('4c3830 70502e 987034 c4943e e8bc58'),
 stub=hx('4a4440 685844 887048 b0904c'),green=hx('243840 34503e 526840 7c7e40'),hedge=hx('141c28 1c2c30 2c4032 445434 6c6a38'),
 board=hx('1c1e2c 34303a 544840 806848 b08c50 dcb464'),roof=hx('20142a 40202e 642e30 8c4634 b8683c'),cloth=hx('5c5454 8c7860 bc9c68 e8c880'),keep=hx('4c6078 5c7080 707e84'),lit=hx('ffe08c')[0],mx=214)
STO=hx('1c1e2a 30323e 4a4a50 6c6860 928872 bcac88 e2d0a4'); GRA=hx('1c2c2c 2c4834 48683a 749044 a4b054 d0cc6c'); DIRT=hx('3a2c30 5c4438 806044 a88256 ccaa70 e8d096')
STRAW=hx('4c3428 80582c b48438 dcb04c f2d470 fcf0ac'); IRON=hx('16161f 2c2e3c 484c5c 6c7480 9ca4a4 d4d4c0'); WD=hx('241c24 443430 6a5040 947450 bc9c68 dcc48c'); RED=hx('4c1428 781c2c a82c30 d04a38 ec8450')
def region(P,seed=3):
    r=np.random.default_rng(seed); c=layer()
    def ridge(b,a,s,sd,ramp,k=.03,tex=.6):
        h=b-(n1(W,s,sd,4)-.4)*a; m=Y>=h[None,:]; c.paint(m,np.clip(.8-(Y-h[None,:])*k+(noise(7,3,sd)-.5)*tex,0,.999),ramp); return h
    ridge(134,22,80,31,P['far']); 
    # the keep: a small grey tooth, one tower snapped
    kp=P['keep']; kx=P.get('kx',262); o=kx-262; c.paint(((np.abs(X-kx)<10+(Y-126)*1.1)&(Y>=124)&(Y<136)),np.clip(.6-(X-kx)/30.,0,.99),kp)
    m=rect(253+o,113,272+o,127); c.paint(m,np.clip(.62-(X-kx)/40.,0,.99),kp); c.a[rect(261+o,121,264+o,127)]=kp[0]
    for x in range(256+o,270+o,3): c.a[OY+111:OY+113,x:x+2]=kp[1]
    for x,y,w,cr in [(253,105,5,1),(259,108,4,1),(266,117,4,0),(271,104,5,1)]:   # four towers, the third snapped off
        x+=o; c.paint(rect(x-w//2,y,x-w//2+w,127),np.clip(.85-(X-x+w/2)/w*.8,0,.99),kp)
        if cr: c.a[OY+y-2:OY+y,x-w//2]=kp[2]; c.a[OY+y-2:OY+y,x-w//2+w-1]=kp[0]; c.a[OY+y-2:OY+y,x]=kp[1]
    c.a[OY+108:OY+113,264+o:268+o]=np.where(np.array([[1,0,0,0],[1,1,0,0],[1,1,0,1],[1,1,1,1],[1,1,1,1]])[...,None]>0,np.array(kp[1]),c.a[OY+108:OY+113,264+o:268+o])
    ridge(141,14,60,32,P['far2'])
    # patchwork of fields, nearer bands are taller
    hs=[]
    for i,(b,a,s,rp) in enumerate([(147,9,120,'hill'),(152,8,90,'wheat'),(160,8,150,'green'),(165,8,110,'stub'),(173,9,170,'wheat')]):
        h=b-(n1(W,s,70+i,2)-.5)*a*2
        if i==0: h=h-15*np.exp(-((np.arange(W)-P['mx'])/52.)**2)      # windmill hill
        d=Y-h[None,:]; m=d>=0; row=samp(N1,X/1.6+d*(X-240)*.004+i*31,d*(1.4-.17*i)); 
        c.paint(m,np.clip(.78-d*.012+(row-.5)*.8+(noise(50,6,80+i)-.5)*.5,0,.999),P[rp],.1); hs.append(h)
        if i<4:
            for x in range(0,480,3):   # hedges along the field edge, with gaps
                if (n1(W,30,90+i,1)[x])>.36: c.leaves(x,h[x]+r.normal(0,.6)-1,3+i*.6,2+i*.8,12+i*5,P['hedge'],r,size=1)
            for x in r.integers(0,480,5):
                if 180<x<290 or P['mx']-36<x<P['mx']+39: continue
                q=4+i*1.7; c.paint(rect(x-1,h[x]-q,x+1,h[x]),.2,P['hedge']); c.leaves(x,h[x]-q*1.7,q,q*1.05,int(q*q*2.2),P['hedge'],r,size=1)
    for k in range(5): # field tracks climbing the slopes
        x0=[40,120,205,330,440][k]; i=1+k%3
        for q in range(8): c.line(x0+q*1.6,hs[i][x0]+q,x0+q*1.6+1,hs[i][x0]+q,P['stub'][2])
    # near wheat, individual ears, just behind whatever foreground stands here
    for y in range(172,206,3):
        for x in range(int(r.integers(0,3)),W,2):
            hh=6+(y-172)*.16; l=r.normal(.8,1)+sway(x+y,1.5); g=.5*(sway(x*.8+y,1)>.55); i=int(np.clip(r.normal(2.0+(y<178)*1.2,.9)+g,0,4))
            f.line(x,y,x+l,y-hh,P['wheat'][max(i-1,0)]) if False else c.line(x,y,x+l,y-hh,P['wheat'][max(i-1,0)])
            c.px(x+l,y-hh,P['wheat'][i]); c.px(x+l,y-hh-1,P['wheat'][min(i+1,4)])
    return c
def windmill(P,an=.32,yb=136):
    x=P['mx']; l=layer(); y0=yb-42
    t=(Y-y0)/42.; hw=8+5*t; u=(X-x)/hw; m=(np.abs(u)<1)&(Y>=y0)&(Y<yb); obj(l,m,.6-u*.42-((Y-y0)%4==0)*.14+(noise(3,3,4)-.5)*.3,P['board'])
    l.paint(rect(x-3,yb-11,x+3,yb),.05,P['board']); w=rect(x-2,y0+12,x+2,y0+17); l.a[w]=P['lit'] or P['board'][0]
    m=(np.abs(X-x)<(Y-(y0-12))*1.05)&(Y>=y0-12)&(Y<y0+1); obj(l,m,.62-(X-x)/20.-((Y-y0)%3==0)*.15,P['roof'])
    hx_,hy=x-2,y0-1
    for k in range(4):
        a=an+k*math.pi/2; ca,sa=math.cos(a),math.sin(a); s=(X-hx_)*ca+(Y-hy)*sa; q=-(X-hx_)*sa+(Y-hy)*ca
        cl=(s>9)&(s<34)&(q>0)&(q<7.5); l.paint(cl,np.clip(.7-q*.05-(np.floor(s)%6==0)*.4,0,.99),P['cloth']); l.a[cl&((q>6.4)|(s>33))]=P['board'][1]
        l.line(hx_,hy,hx_+ca*35,hy+sa*35,P['board'][1]); l.line(hx_,hy+1,hx_+ca*35,hy+1+sa*35,P['board'][0])
    l.a[ell(hx_,hy,2.6,2.6)]=P['board'][0]; return l
def sheaf(l,x,yb,h,w,seed,lean=0,ramp=STRAW):
    r=np.random.default_rng(seed); ww=w*.24; yw=yb-h*.42; S=[]
    l.a[ell(x,yb,w*.62,3)]=ramp[0]
    for k in range(int(w*9)):
        a=r.uniform(-1,1); d=r.random(); S.append((d,a,r.uniform(.8,1.08),r.normal(0,.05)))
    for d,a,hh,j in sorted(S):
        x0=x+a*w*.40; x1=x+a*ww+lean*.4; x2=x+a*w*.60+lean+j*w; y2=yb-h*hh+abs(a)*h*.14; v=.36+d*.38-a*.24
        i=int(np.clip(v,0,.99)*5); l.line(x0,yb-abs(a)*0,x1,yw,ramp[max(i-1,0)]); l.line(x1,yw,x2,y2,ramp[i])
        for q in range(5): l.px(x2+(x2-x1)*.04*q,y2-q,ramp[min(i+(q%2),5)]); l.px(x2+1,y2-q,ramp[max(i-1,0)]) 
    m=rect(int(x-ww-2+lean*.4),int(yw-2),int(x+ww+3+lean*.4),int(yw+2)); l.paint(m,np.clip(.6-(X-x)/w*.8-((X+Y)%4==0)*.3,0,.99),WD)
def ground(f,ytop,seed,road,verge,ramp_r,ramp_g,r,glow=None):
    e=n1(W,24,seed)*5-2.5; m=Y>=ytop+e[None,:]; g=0 if glow is None else glow
    y0,y1=road; k1=y0+(n1(W,30,seed+1)-.5)*7; k2=y1+(n1(W,34,seed+2)-.5)*9
    f.paint(m,np.clip(.52+(noise(16,4,seed+3)-.5)*.7+g,0,.999),ramp_g,.2)
    rd=m&(Y>=k1)&(Y<k2); L=.60+(noise(46,2.4,seed+4)-.5)*.6+(noise(6,2,seed+5)-.5)*.25+g
    for ry,wd in [(y0+.27*(y1-y0),2.2),(y0+.70*(y1-y0),3)]:   # two cart ruts
        c0=ry+(n1(W,60,int(ry)+seed)-.5)*5; d=Y-c0[None,:]; L=L-.34*(np.abs(d)<wd)+.16*((d>=wd)&(d<wd+1.6))
    f.paint(rd,np.clip(L,0,.999),ramp_r,.1)
    for k in range(34):
        x,y=r.uniform(0,W),r.uniform(y0+3,y1-3); a=1.4+(y-y0)*.045+r.random(); e_=ell(x,y,a*1.5,a); v=.72 if glow is None else .5+float(g[int(y),int(x)%W])
        f.a[ell(x+1,y+1,a*1.6,a)]=ramp_r[0 if a>2.4 else 1]; f.paint(e_,np.clip(v-(Y-y)/a*.2-(X-x)/a*.12,0,.99),STO[1:6])
    for q in range(3): f.grass(range(W),lambda x:k1[x]+r.integers(-3,2),5,ramp_g,r,.4)
    return k1,k2
def shade_under(f,cx,cy,rx,ry,ramp,n=2): f.shift(ell(cx,cy,rx,ry),[(ramp[i],ramp[max(i-n,0)]) for i in range(len(ramp))])
def verge(f,k2,r,ramp,h=9,far=True):
    for y in range(248,372,3): f.grass(range(W),lambda x:max(y,k2[x])+r.integers(-1,3),h+(y-248)*.16,ramp,r,.7,2.5,2.0)
ROOK=["...KK......",".KKKKK.....","KKKkKKK....","...KKkKK...","...KKKkKKK.","....KKKkKKK",".....KKKKKK",".....k.k..K"]
def scarecrow(f,x,yb,seed):
    r=np.random.default_rng(seed)
    thick(f,x,yb,x+1,yb-62,4,WD,.55,1); thick(f,x-24,yb-45,x+25,yb-48,3,WD,.6,2)
    cl=hx('2c2438 4a3044 78404a a4584c c88058'); w=np.sin(X*.9+Y*.12)*.14
    v=lambda k: sway(k*9,2.2)
    m=f.poly([(x-20,yb-50),(x-6,yb-52),(x+8,yb-53),(x+21,yb-53),(x+21,yb-42),(x+10,yb-39),(x+11,yb-24),(x+14+v(0),yb-14),(x+9+v(1)*.7,yb-17),(x+6+v(1),yb-10),(x+1+v(2)*.7,yb-15),(x-4+v(2),yb-9),(x-7+v(3)*.7,yb-16),(x-12+v(3),yb-12),(x-9,yb-26),(x-9,yb-38),(x-20,yb-39)])
    obj(f,m,.58-(X-x)/40.+w+(noise(5,9,seed)-.5)*.45-(Y>yb-40)*(np.abs(X-x)<9)*.04,cl)
    p=rect(x-7,yb-30,x,yb-22); f.paint(p,np.clip(.6-(X-x)*.02-((X+Y)%5==0)*.3,0,.99),hx('3c4438 5c6848 88905c b0b070')); f.a[edge(p)&((X+Y)%2==0)]=cl[0]
    f.rope(x-9,yb-31,x+10,yb-32,WD,3,tw=4)
    for sx,sy,d in [(x-21,yb-45,-1),(x+22,yb-48,1)]:
        for k in range(16): a=r.normal(0,.55); f.line(sx,sy+r.integers(-3,4),sx+d*math.cos(a)*r.uniform(5,11),sy+math.sin(a)*9+r.uniform(0,4)+sway(k*20,1),STRAW[int(r.integers(1,6))])
    for k in range(26): a=r.uniform(-1,1); f.line(x+a*5,yb-50,x+a*10,yb-45+r.uniform(0,4),STRAW[int(r.integers(1,6))])
    # dented helmet
    hy=yb-61; m=((np.abs(X-x)<9)&(Y>=hy)&(Y<hy+12))|(ell(x,hy,9,9)&(Y<hy+1)); u=(X-x)/9.
    dent=ell(x-4,hy-4,4,3.4); obj(f,m,.62-u*.42+(noise(4,4,seed)-.5)*.25-dent*.3+ell(x-5,hy-1.5,3,1.6)*.35-ell(x+4,hy+7,3,3)*.18,IRON)
    f.a[rect(x-4,hy+1,x+9,hy+4)]=IRON[0]; f.a[rect(x-9,hy+4,x+9,hy+5)]=IRON[4]; f.a[rect(x+2,hy+1,x+4,hy+12)]=hx('8c5824')[0]; f.a[rect(x+2,hy+4,x+3,hy+12)]=hx('e8c45c')[0]
    for k in range(9): f.line(x-7+k*1.8,hy+11,x-9+k*2.2+r.normal(0,1),hy+15+r.uniform(0,3),STRAW[int(r.integers(2,6))])
    sprite(f,x+13,yb-60,ROOK,{'K':hx('141824')[0],'k':hx('3c4a60')[0]})
def fore():
    r=np.random.default_rng(6); f=layer()
    for x,h,w,s,ln in [(154,37,27,1,4),(131,43,29,2,-3),(206,44,28,3,-5),(424,52,30,4,5),(452,48,30,5,-5)]: sheaf(f,x,196,h,w,s,ln)
    scarecrow(f,272,184,3)
    k1,k2=ground(f,204,40,(212,250),None,DIRT,GRA,r)
    top=181+(n1(W,40,17)*7-3.5); gap=(X>=352)&(X<396); top2=np.where((np.arange(W)>330)&(np.arange(W)<352),top+(np.arange(W)-330)*.75,top); top2=np.where((np.arange(W)>=396)&(np.arange(W)<414),top+(414-np.arange(W))*1.0,top2)
    m=(Y>=top2[None,:])&(Y<209)&~gap; stones(f,m,0,W,174,209,7,14,STO,23)
    cap=(Y>=top2[None,:])&(Y<top2[None,:]+2)&~gap; f.shift(cap,[(STO[i],STO[min(i+1,6)]) for i in range(1,7)])
    f.shift((Y>=209)&(Y<213),[(q[i],q[max(i-2,0)]) for q in (DIRT,GRA) for i in range(6)])
    for x,y,a in [(348,206,1),(357,208,.8),(392,207,1),(401,210,.7),(366,209,.6)]:   # stones fallen from the gap
        e=ell(x,y,7*a,5*a); f.a[ell(x+2,y+3,8*a,4*a)]=GRA[0]; obj(f,e,.6-(X-x)/20.-(Y-y)/12.,STO)
    ms=GRA[:5]
    for x in list(r.integers(0,350,16))+list(r.integers(396,480,5)): f.leaves(x,top2[x]+r.uniform(4,20),r.uniform(3,7),r.uniform(2,4),28,ms,r,size=1)
    f.grass([x for x in range(W)],lambda x:211+r.integers(-1,3),8,GRA,r,.75)
    verge(f,k2,r,GRA)
    for k in range(170):   # poppies and cornflowers in the near verge
        x=int(r.integers(0,W)); y=int(r.integers(252,358)); q=[hx('e0482c 8c2028'),hx('5c84c0 34548c'),hx('f6efd8 bcac88')][int(r.choice(3,p=[.6,.25,.15]))]
        x+=round(sway(x+y,1.2)); z=1+(y>300); f.a[OY+y:OY+y+1+z,max(x,0):x+2+z]=q[0]; f.px(x+1,y+1+z,q[1]); f.px(x+1,y-1,q[0]); f.line(x+1,y+2+z,x+1,y+4+z*2,GRA[1])
    # near left: milestone post; near right: big sheaf
    sheaf(f,470,262,84,50,11,-8); 
    return f
def sky(P):
    c=C(); c.paint(np.ones((H,W),bool),np.clip((np.clip(Y+120,0,999)/258.)**1.35,0,.999),P['sky'],.45); return c
def clouds(P):
    L=P['cl_light']; far=cloudtile(0,P['cloud'],[(230,126,70,16,50,9),(60,122,60,13,40,19),(400,124,80,18,60,29)],L); near=cloudtile(0,P['cloud'],[(80,104,84,46,120,5),(330,98,96,54,140,6)],L); high=cloudtile(0,P['cloud'],[(250,18,92,34,110,16),(40,-34,70,24,70,17)],L)
    return far,near,high
def frame(t): 
    P=DAY if t=='day' else EVE; return {'back':region(P),'front':fore() if t=='day' else __import__('knight_camp').fore()}
