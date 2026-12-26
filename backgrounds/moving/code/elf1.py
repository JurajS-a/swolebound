from kit import *
MIST=hx('f6f0b8 e4e8a4 c6d894 a2c488 7eac7e 5e9276'); GR=hx('10262e 173a38 22543e 3c7440 6a9844 a8be54')
WAT=hx('16302e 24463a 3c5e48 5e7c56 8aa068 b8c67e e4e4a4'); BARK=hx('0e1a24 182a30 2a3e3a 465442 6e6e48 a89454')
WOOD=hx('1a262c 33403c 57564a 82765a b0986c dcc48c'); WIL=hx('242a2c 4c4438 7a6444 aa8854 d4b474 f2dea0'); THA=hx('2a322e 4c4e38 746c44 a08e54 ccb46c f0dc98')
def mountain(c,x,base,w,h,ramp,seed):
    """the landmark: pale peak with a deep notch, its walls broken, not sawn"""
    xx=np.arange(W); u=np.abs(xx-x)/w; p=base-h*np.clip(1-u,0,1)**.85-(n1(W,max(w/7,3),seed)-.5)*h*.16
    cut=notch(xx-x,w,base,h,.62,seed); nt=cut>p; p=np.maximum(p,cut)
    m=(Y>=p[None,:])&(Y<base)&(np.abs(X-x)<w); g=noise(max(w/9,3),max(h/3,4),seed+1,3)
    L=np.where(X<x+(g-.5)*w*.5,.78,.30)+(g-.5)*.5; L=np.where(nt[None,:]&(Y<base-h*.5),.45,L); c.paint(m,np.clip(L,0,.999),ramp)
def region():
    r=np.random.default_rng(21); wl=150; b=layer()
    g=np.hypot((X-275)/330,(Y-112)/170); b.paint(Y<wl,np.clip(g*.95+(noise(70,16,1)-.5)*.28,0,.999)[:],MIST,.4)
    mountain(b,246,134,46,40,hx('a4bc98 b8caa0 d0d8ac e6e6b8'),5)
    for (ba,am,s,ra) in [(134,16,90,hx('8cb48a 9cc090 aeca94')),(143,14,60,hx('6ca080 7cac82 8eb886'))]:
        h=ba-(n1(W,s,int(ba))-.3)*am; m=(Y>=h[None,:])&(Y<wl); b.paint(m,np.clip(.8-(Y-h[None,:])*.05+(noise(5,3,int(ba))-.5)*.8,0,.999),ra)
    for x in range(0,480,7):
        if not 216<x<276 or r.random()<.35: b.leaves(x,wl-3+r.normal(0,1.5),9,5+r.random()*6,34,hx('4f8a76 5f987a 76a97e 92ba84'),r,size=1)
    c=C(); over(c,b); c.paint(Y>=wl,.5,WAT); reflect(c,b,wl,WAT,4,dim=.92)
    far=hx('5e9478 709f7a 88b080 a4c48a')
    l=layer()
    for x,w in [(12,6),(30,8),(58,5),(84,9),(104,6),(131,8),(158,6),(336,7),(357,9),(379,6),(404,9),(431,6),(462,8),(174,4),(318,5)]: l.trunk(x,w,-120,158,far,x,2,streak=.35,wob=.5)
    for x,y in [(10,16),(50,8),(96,18),(140,8),(330,14),(372,8),(420,18),(466,8),(180,-4),(232,-10),(290,-8)]+[(q,-52+(q*37%23)) for q in range(0,490,34)]: l.leaves(x,y,34,14,330,far,r,size=2,sw=.7)
    reflect(c,l,158,WAT,7,dim=.8); over(c,l)
    mid=hx('1f4a48 2f625a 467c66 649472 8cb080'); l=layer()
    for x,w,ln in [(144,11,3),(352,13,-3),(390,10,4),(440,15,2),(70,12,-3)]: l.trunk(x,w,-120,170,mid,x+9,4,streak=.5,lean=ln,wob=.5)
    for x,w in [(144,11),(352,13),(390,10),(440,15),(70,12)]:   # alder knots and dark wet band
        for k in range(5): y=int(r.integers(30,140)); l.line(x-w*.3,y,x+w*.2,y+1,mid[0])
        m=solid(l)&rect(x-w,146,x+w,170); l.a[m&(Y>=146)&(Y<148)]=mid[0]; l.shift(m,[(mid[i],mid[i-1]) for i in range(1,5)])
    for x,y in [(66,2),(112,0),(150,8),(340,2),(386,10),(436,2),(478,10),(20,4)]+[(q,-74+(q*29%25)) for q in range(6,490,40)]: l.leaves(x,y,36,17,560,mid,r,size=3,sw=1)
    reflect(c,l,170,WAT,9,dim=.72,bias=-.02); over(c,l)
    n=lnoise(30,1.6,33,2); s=(Y>wl+2)&(n>.71); c.paint(s,np.clip(.86-(Y-wl)*.0035,0,.999),WAT)       # bright ripples
    for y,k in [(152,60)]:   # torn mist on the water
        for q in range(k): x=int(r.integers(0,W)); L=int(r.integers(6,30)); c.a[OY+y+int(r.integers(-3,3)),x:x+L]=MIST[int(r.integers(1,4))]
    return c
def house(l,x,yb,s,seed,door=True):
    """round woven willow house on stilts; yb=water line, s=scale"""
    fl=yb-int(34*s); hw=int(30*s); hh=int(34*s)
    for q,dy in [(-.8,2),(-.3,2),(.3,2),(.8,2)]:
        px_=int(x+q*hw); w=max(3,int(5*s)); m=rect(px_-w//2,fl,px_-w//2+w,yb+dy); obj(l,m,.6-(X-px_)/w*.6+(noise(1.5,12,seed+int(q*9))-.5)*.4,BARK)
        wet=yb-int(17*s); l.shift(m&(Y>=wet),[(BARK[i],BARK[max(i-2,0)]) for i in range(1,6)]); l.a[m&(Y>=wet)&(Y<wet+2)]=BARK[0]; l.a[m&(Y==wet-1)]=WAT[4]
    thick(l,x-.8*hw,fl+4,x+.3*hw,yb-int(18*s),2,BARK,.5); thick(l,x+.8*hw,fl+4,x-.3*hw,yb-int(18*s),2,BARK,.4)
    u=(X-x)/hw; m=(np.abs(u)<1-.06*((Y-(fl-hh/2))/(hh/2))**2)&(Y>=fl-hh)&(Y<fl)
    a=np.arcsin(np.clip(u,-1,1))*9; rowi=np.floor((fl-Y)/3); wv=(np.floor(a*1.2+rowi*1.0)%2)
    obj(l,m,.60-u*.40+wv*.16-((fl-Y)%3==0)*.22-(Y<fl-hh+int(9*s))*.25+(samp(N2,X+seed*9,Y)-.5)*.3,WIL)
    if door:
        dx=x+int(7*s); d=(np.abs(X-dx)<7*s)&(Y>=fl-22*s)&(Y<fl)|ell(dx,fl-21*s,7*s,6*s); l.a[d]=WIL[0]; l.a[edge(d)&(X<dx)]=WIL[4]; l.a[edge(d)&(X>=dx)]=WIL[2]
        l.paint(d&~edge(d)&(Y>fl-13*s)&(X<dx+1),.9-(fl-Y)*.02,hx('6a4a30 a8743c e4ac50 f8d070'))
        wx=x-int(16*s); w=ell(wx,fl-17*s,4.2*s,4.2*s); l.a[w]=WIL[0]; l.a[ell(wx,fl-16*s,2.6*s,2.6*s)]=hx('e4ac50')[0]
    m=rect(x-hw-int(5*s),fl,x+hw+int(5*s),fl+max(3,int(5*s))); board(l,m,WOOD,seed+3,.68)
    thatch(l,x,fl-hh-int(34*s),fl-hh+int(11*s),hw+int(9*s),THA,seed,.72)
    m=rect(x-2,fl-hh-int(39*s),x+2,fl-hh-int(30*s)); obj(l,m,.5-(X-x)*.15,WOOD)
def trap(l,x,y,h=22):
    t=(Y-y)/h; hw=2+5.5*np.sin(np.clip(t,0,1)**.7*math.pi*.86); m=(np.abs(X-x)<hw)&(Y>=y)&(Y<y+h); u=(X-x)/hw
    L=.55-u*.3+(np.floor(u*4+4)%2)*.2-((Y-y)%5==0)*.25; obj(l,m,L,WIL)
def post(l,x,y0,y1,w,seed,wet=None,ramp=WOOD):
    m=rect(x-w//2,y0,x-w//2+w,y1); u=(X-x)/w; obj(l,m,.58-u*.7+(noise(1.6,14,seed)-.5)*.5,ramp)
    l.paint(rect(x-w//2,y0,x-w//2+w,y0+2),.9,ramp)
    if wet: l.shift(m&(Y>=wet),[(ramp[i],BARK[max(i-2,0)]) for i in range(6)]); l.a[m&(Y>=wet)&(Y<wet+2)]=BARK[0]
def fore(reg):
    global MID; MID=layer()
    ms_=hx('10262e 1c4a3c 367044 72a048 b4c85c')
    r=np.random.default_rng(8)
    # houses stand in the water behind the walkway, with their own reflection
    for x,yb,s,sd in [(404,174,.58,71),(28,184,.8,61),(62,194,1.05,51),(264,190,1.0,81)]:
        l=layer(); house(l,x,yb,s,sd); reflect(reg,l,yb,WAT,sd,dim=.8,bias=-.03); over(MID,l)
        for q in (-.8,-.3,.3,.8): reg.a[OY+yb:OY+yb+1,int(x+q*30*s)-5:int(x+q*30*s)+6]=WAT[5]
    f=layer()
    # rail posts, rope and net at the back edge of the walkway
    for x,y0,sd in [(150,150,3),(262,176,4),(346,150,5),(424,160,6),(14,168,7)]: post(f,x,y0,214,7,sd)
    rp=hx('2a2e2c 5c5440 948058 c8ac74 f0dca0')
    f.rope(150,160,262,182,rp,3,sag=12,tw=5); f.rope(14,176,150,160,rp,3,sag=12,tw=5); f.rope(340,142,424,166,rp,3,sag=5,tw=5); f.rope(424,166,486,150,rp,3,sag=5,tw=5)
    yt=142+(X-340)*(24/84.)+5*4*((X-340)/84.)*(1-(X-340)/84.); yb=yt+20+18*np.sin(np.clip((X-344)/76.,0,1)*math.pi)+np.sin(X*.5)*1.5
    m=(X>345)&(X<420)&(Y>yt+2)&(Y<yb); q=Y-yt; q=q+np.round(sway(0,1.4)*np.sin(np.clip((X-344)/76.,0,1)*math.pi)); ne=m&((((X+q)%6).astype(int)==0)|(((X-q)%6).astype(int)==0)); f.a[ne]=rp[3]; f.a[ne&(q>16)]=rp[2]
    for x in range(348,418,8):
        y=int(142+(x-340)*(24/84.)+20*((x-340)/84.)*(1-(x-340)/84.)+20+18*math.sin((x-344)/76*math.pi)); f.a[OY+y:OY+y+3,x:x+3]=hx('b4442c')[0]; f.a[OY+y,x:x+2]=hx('e08a3c')[0]
    for x,h in [(245,20),(287,23)]: q=round(sway(x,.9)); f.line(x,157,x+q,165,rp[1]); trap(f,x+q,164,h)
    for x,y,a in [(196,286,11),(214,293,8),(176,300,9),(286,276,9),(306,283,12),(272,312,13),(236,330,10),(120,290,10),(380,296,12),(60,300,9),(420,280,8)]:   # lily pads
        x+=round(sway(x*3,.8)); f.a[ell(x+1,y+1.6,a,a*.34)]=WAT[0]; e_=ell(x,y,a,a*.34)&~((np.abs(Y-y+(X-x)*.25)<1.2)&(X>x)); obj(f,e_,.62-(X-x)/a*.2+(noise(4,2,int(a))-.5)*.4,ms_)
    for x,y in [(306,279),(196,283),(380,292)]:
        x+=round(sway(x*3,.8)); f.leaves(x,y,4,2.6,34,hx('b8788c e4b4a8 fcecd4'),r,size=1)
    # walkway: boards laid across, seen from slightly above
    top,bot=208,240; e=n1(W,9,77,2)*3; m=(Y>=top+(e*.5)[None,:])&(Y<bot)
    v=np.clip((Y-top)/(bot-top),0,1.5); u=(X-240)/(1+v*.16); bw=13.; cxi=np.floor(u/bw); fu=(u/bw)%1; h=(np.sin(cxi*91.7)*43758.5)%1; h2=(np.sin(cxi*37.7)*9758.5)%1
    m&=(Y<bot-2+h2*4)
    f.paint(m,np.clip(.56+(h-.5)*.24+(samp(N1,u*3.2+cxi*40,v*11+h*300)-.5)*.5-(fu<.09)*.6+(fu>.9)*.16+(v<.06)*.2-.05*v,0,.999),WOOD,.1)
    for k in range(-20,21):
        x=int(240+(k+.5)*bw*1.13); f.px(x-2,234,WOOD[0]); f.px(x+2,234,WOOD[0]); f.px(x,211,WOOD[0])
    b=rect(0,238,W,246)&~solid(f); board(f,b,WOOD,88,.36); f.a[rect(0,246,W,247)]=WOOD[0]
    for x,sd in [(38,1),(128,2),(236,3),(338,4),(446,5)]: post(f,x,238,360,11,sd+20,wet=257)
    # moss and small ferns where nobody steps
    ms=hx('10262e 1c4a3c 367044 72a048 b4c85c')
    for x,y,a in [(338,212,9),(150,212,8),(424,212,10),(14,212,12),(60,239,14),(300,239,9),(402,239,18),(196,240,8)]: f.leaves(x,y,a,3,int(a*5),ms,r,size=1)
    # near alder and reeds frame the wide view
    f.trunk(466,40,-120,360,BARK,40,14,light=-.4,streak=.62,wob=.4); f.trunk(2,24,-120,360,BARK,43,10,light=.4,streak=.6,wob=.4)
    for x,y in [(0,2),(34,-4),(70,-10),(406,-10),(440,-2),(476,4),(478,26)]+[(q,-112+(q*31%20)-abs(q-240)*-.05) for q in range(0,490,36)]: f.leaves(x,y,34,16,560,GR[:5],r,size=4,sw=1)
    for x0,x1,yb in [(0,60,271),(396,480,271),(0,150,362),(330,480,362),(150,184,364),(300,332,364)]:
        for k in range(46):
            x=r.uniform(x0,x1); hh=r.uniform(24,58); ln=r.normal(0,7)+sway(x,2.4); i=int(r.integers(1,5))
            for q in range(int(hh)): t=q/hh; f.px(x+ln*t*t,yb-q,ms[max(i-(t<.4),0)]); f.px(x+ln*t*t+1,yb-q,ms[0]) if t<.75 else None
            if k%6==0:
                for q in range(9): f.px(x+ln,yb-hh-q+3,WIL[1]); f.px(x+ln+1,yb-hh-q+3,WIL[0]); f.px(x+ln-1,yb-hh-q+3,WIL[2])
    return f
def mist():
    l=layer(); r=np.random.default_rng(3); n=noise(40,4,91,3); q=noise(9,2.2,92,2)
    for y0,h,k in [(146,7,0),(166,4,1)]:
        for bx,L in [(40,70),(170,46),(330,84),(440,40)]:
            w=1-((X-bx-k*60)/L)**2-((Y-y0-n*6)/h)**2; m=(w>.25+q*.75); l.a[m]=MIST[1+k]; l.a[m&(w<.42+q*.75)]=MIST[2+k]
    return l
def frame(): reg=region(); f=fore(reg); return {'back':reg,'houses':MID,'front':f}
