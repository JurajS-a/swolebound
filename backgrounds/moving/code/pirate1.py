from kit import *
SKY=hx('2c7c94 479aa4 6cb4b0 98cab8 c4dcc0 e8e8c4 f8eccc'); CL=hx('88a8a8 b0bcac dcccac f4e0bc fff4d8')
SEA=hx('0c3448 124a5a 1c6468 34847a 5ca894 98ccac dcecc4 fff6d8'); WD=hx('24141e 442428 6c3830 94583a bc8048 dcac64 f6d890')
ST=hx('241c30 3c3444 5c5054 80706a a89480 ccb898 ecdcb4'); RP=hx('2a1a1e 5a3a2c 906440 c89c5c f0d090'); IR=hx('1c2430 34444c 5c7070 98a08c dcd4a8')
PLAS=[hx('8c4c38 b8683c dc9450 f0bc70 f8dc98'),hx('8c4448 b86458 dc8c70 f0b48c f8d8b0'),hx('8c7460 b89c78 dcc498 f0e0b8 fcf4d8'),hx('3c6470 5c8c90 84b0a8 b0d0bc dce8d0'),hx('846040 b0883c d4b050 ecd078 f8e8a8')]
ROOF=hx('4c2430 7c3830 ac5038 d07848 eca468'); PL=hx('10303a 1c5048 3c7848 88a04c dcc45c')
def pale(ramp,k): t=np.array([176,206,190]); return [tuple(int(v) for v in np.array(q)*(1-k)+t*k) for q in ramp]
def house(c,x,yb,w,h,ramp,roof,seed,k):
    r=np.random.default_rng(seed); dk=pale(WD,k); sh=[pale(hx('2c5c68 4c8c8c 7cb4a4'),k),pale(hx('3c5c3c 5c8450 90ac68'),k),pale(hx('6c2c30 a04038 cc6848'),k)][int(r.integers(0,3))]
    fw=int(w*.72); m=rect(x,yb-h,x+w,yb); n=noise(5,6,seed,2)-.5
    c.paint(m,np.clip(.74+n*.55-(X>=x+fw)*.44-(Y>yb-3)*.1,0,.99),ramp)            # sunny front, shaded side
    pe=m&(noise(4,3,seed+9,2)>.74); c.paint(pe,np.clip(.55-(X>=x+fw)*.3,0,.99),pale(hx('6c4c44 9c7058 c09470'),k))  # peeling plaster
    rh=max(4,int(w*.26)); rm=(Y>=yb-h-rh)&(Y<yb-h+1)&(X>=x-1+(yb-h-Y)*.45)&(X<x+w+1-(yb-h-Y)*.45)
    c.paint(rm,np.clip(.72-(X>=x+fw)*.38+((X+seed)%3==0)*-.16+(noise(4,2,seed+3)-.5)*.35,0,.99),roof); c.a[rect(x-1,yb-h+1,x+w+1,yb-h+2)]=ramp[0]
    if r.random()<.5: q=int(x+r.integers(3,max(w-6,4))); c.paint(rect(q,yb-h-rh-4,q+4,yb-h-1),np.clip(.8-(X-q)*.2,0,.99),ramp); c.a[rect(q-1,yb-h-rh-5,q+5,yb-h-rh-4)]=roof[1]
    for wy in range(yb-h+5,yb-6,9):
        for wx in range(x+3,x+fw-3,8):
            if wx<2 or r.random()<.12: continue
            c.a[OY+wy:OY+wy+5,wx:wx+3]=dk[0]; c.a[OY+wy,wx:wx+3]=ramp[1]
            if r.random()<.75: c.a[OY+wy:OY+wy+5,wx-1]=sh[2]; c.a[OY+wy:OY+wy+5,wx+3]=sh[1]; c.a[OY+wy:OY+wy+5,wx-2]=sh[1]
            if r.random()<.25: c.a[OY+wy+5,wx-1:wx+4]=PL[2]; c.a[OY+wy+4,wx]=hx('d8503c')[0]
        if w-fw>5: c.a[OY+wy:OY+wy+4,x+fw+2:x+fw+4]=dk[0]
def boat_mast(c,x,yb,h,seed,k=.25):
    w=pale(WD,k); s=pale(hx('7c7468 b09a78 dcc490 f6e6b8'),k*.6); c.a[OY+yb-h:OY+yb,x]=w[1]; c.a[OY+yb-h:OY+yb,x-1]=w[4] if h>50 else w[2]
    for t in (.72,.42): 
        y=int(yb-h*t); L=int(h*.2*(1.35-t*.5)); c.a[OY+y,x-L:x+L+1]=w[2]
        for q in range(-L+1,L): o=2+int(1.4*abs(math.sin(q*.8))); c.a[OY+y+1:OY+y+1+o,x+q]=s[3 if q<0 else 2]; c.px(x+q,y+1+o,s[0])
    for d in (-1,1): c.line(x,yb-h+4,x+d*int(h*.24),yb-3,w[2])
    L=int(h*.3); m=(np.abs(X-x)<L+(yb-Y)*.6)&(Y>=yb-6)&(Y<yb); c.paint(m,np.clip(.65-(X-x)/L*.3-(Y-yb+6)*.05,0,.99),w); c.a[rect(x-L-3,yb-6,x+L+4,yb-5)]=w[5]
def region(lx=280):   # lx: where the lighthouse stands
    r=np.random.default_rng(5); c=layer(); hz=142
    # the goal: one thin leaning line of smoke, far out at sea
    sm=hx('8cb0a8 a8c0b0 c4d0bc'); wb=lnoise(6,7,77,3)-.5
    for y in range(40,hz):
        t=(hz-y)/102.; x=236+20*t**1.7+math.sin(t*9-TH[0])*2.4*t; w=.9+4.2*t; d=(X[y+OY]-x)/w+wb[y+OY]*2.6*min(1,t*2); q=(np.abs(d)<1)&(wb[y+OY]*.9>t*.75-.78)
        if q.any(): c.a[OY+y,q]=[sm[int(np.clip(1.4-v*1.2,0,2))] for v in d[q]]
    q=np.abs(X-235)/17.; m=(q<1)&(Y>=hz-8*(1-q**1.6)-(n1(W,4,12)*3)[None,:])&(Y<hz); c.paint(m,np.clip(.55-(X-235)/50.,0,.99),hx('7c9ca0 8cacaa 9cb8b0'))   # the far island the smoke comes from
    b=layer(); b.a[:]=c.a
    # headland, mole and lighthouse
    rk=hx('3c5c64 5c7470 848c78 b4ac88 dccc9c')
    hh=hz-26*np.exp(-((np.arange(W)-420)/60.)**2)-9*np.exp(-((np.arange(W)-284)/22.)**4)-(n1(W,9,8)-.3)*6
    m=(Y>=hh[None,:])&(Y<hz)&(X>258); g=noise(6,9,4,3); gx=np.roll(g,-2,1)-np.roll(g,2,1); b.paint(m,np.clip(.55+gx*2.2-(Y-hz+10)*.01,0,.999),rk)
    for x in range(345,480,6): b.leaves(x,hh[x]+1,6,4,40,pale(PL,.3),r,size=1)
    lt=hx('6c8088 98a4a0 c8c8b4 ece4c8 fff8e4'); x,y0=lx,64; hw=np.maximum(6+4.5*(Y-y0)/72.,2); u=(X-x)/hw
    b.paint((np.abs(u)<1)&(Y>=y0)&(Y<136),np.clip(.68-u*.4+(noise(3,3,4)-.5)*.25,0,.999),lt)
    b.paint((np.abs(u)<1)&(Y>=88)&(Y<104),np.clip(.6-u*.42,0,.999),hx('1c3c68 2c5c8c 4c84ac 84b4c4'))
    for wy in (76,112): b.a[OY+wy:OY+wy+5,x-1:x+2]=lt[0]
    b.a[OY+128:OY+136,x-2:x+2]=WD[1]; b.paint(rect(x-10,61,x+10,64),np.clip(.6-(X-x)/20.,0,.9),IR); b.a[rect(x-10,56,x+10,57)]=IR[1]
    for q in range(x-10,x+10,3): b.a[OY+57:OY+61,q]=IR[1]
    b.paint(rect(x-5,48,x+5,61),np.clip(.95-np.abs(X-x+1)*.13,0,.99),hx('5c7070 e0a848 fcd878 fff6d0')); b.a[rect(x-1,48,x,61)]=IR[0]; b.a[rect(x+3,48,x+4,61)]=IR[0]
    b.paint((np.abs(X-x)<(Y-39)*.85)&(Y>=40)&(Y<48),np.clip(.6-(X-x)/16.,0,.99),ROOF)
    # the steep town, back rows paler
    hill=lambda x: 100*max(0,1-(max(x,0)/215.))**.85
    m=(Y>=hz-np.array([hill(x) for x in range(W)])[None,:]*.95)&(Y<hz)&(X<215); b.paint(m,np.clip(.5+(noise(7,5,3)-.5)*.9,0,.99),pale(PL,.35))
    for row in range(8,-1,-1):
        yb=hz-row*12; x=int(r.integers(-10,0)); k=.06+.05*row
        while x<215:
            w=int(r.integers(15,27)); h=int(r.integers(19,30))
            if hill(x+w*.7)>row*12+1 or row==0 and x+w<205: house(b,x,yb,w,h,pale(PLAS[int(r.integers(0,5))],k),pale(ROOF,k),int(r.integers(1,9999)),k)
            x+=w+int(r.integers(-2,3))
            if r.random()<.14 and hill(x+4)>row*12+6: b.leaves(x+2,yb-6,5,8,70,pale(PL,k),r,size=1); x+=5
    # church tower gives the town a skyline
    for x,h,s in [(346,58,1),(364,44,2),(382,66,3),(312,34,4)]: boat_mast(b,x,hz+4,h,s,.22 if x>300 else .4)
    c.a[:hz+OY]=b.a[:hz+OY]; d=(Y-hz)/70.; n=lnoise(18,1.7,3,3); nb=noise(50,6,4,2)
    c.paint(Y>=hz,np.clip(.66-d*.34+(n-.5)*.42+(nb-.5)*.3,0,.999),SEA,.2)
    bb=layer(); bb.a[:hz+OY]=b.a[:hz+OY]; bb.a[(Y<hz)&(X>215)&(X<262)]=KEY; bb.a[:hz-34+OY]=KEY
    reflect(c,bb,hz,SEA,6,amp=.3,dim=.75,bias=.03); c.a[(Y>=hz)&(Y<hz+2)&(n>.42)]=SEA[6]
    c.a[(Y>hz+4)&(n>.76)]=SEA[7]
    return c
def ship(oy=0,o=-37):
    """our ship, moored at the right edge. o moves it sideways, oy is the bob on the water"""
    f=layer(); r=np.random.default_rng(3); X_=X-o; top=lambda x: 150-14*np.clip((x-392)/90.,0,1)**1.5-10*np.clip((400-x)/30.,0,1)**1.4
    lft=372+np.clip(Y-140,0,60)*.42; m=(X_>=lft)&(Y>=top(X_))&(Y<214)
    pl=(Y-top(X_))/8.; L=.60+(np.floor(pl)%2)*.05-(pl%1<.14)*.38+(samp(N1,X_/7.,Y*1.0)-.5)*.38-np.clip((Y-175)/60.,0,1)*.3+(X_<lft+6)*.12
    obj(f,m,L,WD)
    for d,rp in [(0,WD),(22,hx('4c1c28 7c2830 b0403c d86c4c'))]:  # rail and red strake
        b=m&(Y>=top(X_)+d)&(Y<top(X_)+d+4); f.paint(b,np.clip(.95-(Y-top(X_)-d)*.17,0,.99),rp); f.a[m&(Y>=top(X_)+d+4)&(Y<top(X_)+d+5)]=WD[0]
    for x0 in (404,430,456,482,508):
        x=x0+o; f.a[rect(x,177,x+11,187)&m]=WD[0]; b=rect(x+1,178,x+10,186)&m; f.paint(b,np.clip(.42-(Y-178)*.05,0,.9),WD); f.paint(ell(x+5.5,182,3,3),np.clip(.6-(X-x-5)*.12-(Y-182)*.1,0,.99),IR)
    for q in range(5): f.line(436+o,-120,392+q*9+o,140,RP[1]); f.line(449+o,-120,478+q*9+o,138,RP[1])
    for y in range(-60,140,12): t=(y+120)/260.; f.line(436-44*t+o,y,436-8*t+o,y,RP[2],1); f.line(449+29*t+o,y,449+65*t+o,y,RP[2],1)
    f.trunk(442+o,13,-120,146,WD,41,0,light=-.8,streak=.3,wob=.1)
    sl=hx('5c6468 8c8478 bca888 e4d0a4 f8ecc8')
    # upper yard, sail rolled up and tied
    yy=-34-(X_-376)*.093; m=(X_>372)&(X_<512)&(Y>yy+4)&(Y<yy+13+np.abs(np.sin((X_-372)*.21))*3); obj(f,m,.62-(Y-yy-6)*.05+(noise(7,3,8)-.5)*.4,sl); f.a[m&(((X_-372)%15)<2)]=RP[2]
    for x0,y0,x1 in [(366,-32,518),(356,31,532)]:
        d=(x1-x0)*.093; m=f.poly([(x0+o,y0),(x1+o,y0-d),(x1+o,y0-d+6),(x0+o,y0+5)]); board(f,m,WD,9,.6)
    yt=36-(X_-362)*.093; yb=80-(X_-366)*.05+np.abs(np.sin((X_-366)*.085))*9+math.sin(TH[0])*1.2*np.sin((X_-366)*.03); br=.10*np.sin(TH[0]-(X_-366)*.05-(Y-40)*.05)
    m=(X_>=366)&(X_<526)&(Y>=yt)&(Y<yb); bl=np.sin((X_-366)*.085); obj(f,m,.66+np.abs(bl)*.16-(np.abs(bl)<.22)*.34-(Y-yt)/60.*.32+(noise(9,14,6)-.5)*.3+br,sl)
    for x,y,w,h,q in [(380,48,17,15,hx('6c2c30 a04038 cc6848')),(424,54,15,14,hx('2c5c68 4c8c8c 7cb4a4')),(404,63,12,10,hx('846040 b0883c d4b050'))]:
        x+=o; p=f.poly([(x,y),(x+w,y-2),(x+w-1,y+h),(x+1,y+h+1)]); f.paint(p,np.clip(.72-(Y-y)*.03+(noise(4,4,x)-.5)*.4,0,.99),q); f.a[edge(p)&((X+Y)%3<2)]=sl[4]
    for x in range(372,526,15): y=int(34-(x-362)*.093); f.a[OY+y:OY+y+5,x+o:x+o+2]=RP[3]
    f.a=np.roll(f.a,oy,0); f.a[:3]=f.a[3]
    f.rope(389+o,150+oy,297,204,RP,3,sag=3+oy,tw=5); return f
CAT=["...K....K.......","..KOK..KOK......","..KOOKKOOK......",".KOOoOOoOOK.....",".KOYKOOYKOK.....",".KOOOWWOOOK.....","..KOWkkWOK......","...KOWWOKKK.....","...KWWWOOOoK....","..KOWWWOOOOoK...","..KOWWOOoOOoK...","..KOOWOOOoOOoK..","..KOOWOOOoOOoK..","..KOOWOOOoOOoK..","..KOWWOWWoooK...","...KKKKKKKKKK..."]
GULL=["WW........WW",".WWw....wWW.","..wWWwwWWw..","....WWWWk...",".....gg....."]
def crate(f,x,yb,w,h,seed):
    obj(f,rect(x,yb-h,x+w,yb),.12,WD); n=max(3,h//7); s=h/n
    for k in range(n): y=int(yb-h+k*s); board(f,rect(x+1,y,x+w-1,int(y+s-1)),WD,seed+k,.62-(k*.03))
    for q in (x,x+w-4): m=rect(q,yb-h,q+4,yb); obj(f,m,.7-(X-q)*.1,WD)
    f.a[ell(x+w*.55,yb,w*.62,2.5)&(Y>=yb)]=ST[0]
def lemon(f,x,y,g=0):
    m=ell(x,y,3.6,2.8)|ell(x+3.4,y,1.6,1.1); obj(f,m,.68-(X-x)*.08-(Y-y)*.14,hx('4c5c28 7c8c30 b0b440 d4d468') if g else hx('8c5c1c c88c20 ecc030 fce468 fff8b8'))
def coil(f,x,y,rx,n):
    f.a[ell(x+3,y+3,rx+3,rx*.42+1)]=ST[0]
    for k in range(n):
        cy=y-k*3.4; d=np.hypot((X-x)/rx,(Y-cy)/(rx*.40)); m=(d<1)&(d>.55); a=np.arctan2((Y-cy)*2.5,X-x); ph=((a*rx*.9+d*9)%5)/5; f.paint((d<1)&(d>.5),0,RP); f.paint((d<.95)&(d>.55),np.clip(.80-ph*.6-(X-x)/rx*.18,0,.99),RP)
def bollard(f,x,yb):
    f.a[ell(x+4,yb,11,3.2)]=ST[0]; u=(X-x)/7.; obj(f,(np.abs(u)<1)&(Y>=yb-22)&(Y<yb+1-(1-u*u)*-1),.55-u*.45+(noise(3,5,7)-.5)*.25,IR); obj(f,(np.abs(X-x)<10)&(Y>=yb-26)&(Y<yb-20),.66-(X-x)/20.-(Y-yb+26)*.05,IR); f.rope(x-8,yb-12,x+8,yb-10,RP,3,tw=4)
def barrel(f,x,yb,w,h):
    y0=yb-h; t=(Y-y0)/h; hw=w/2*(.82+.18*np.sin(np.clip(t,0,1)*math.pi)); u=(X-x)/hw; m=(np.abs(u)<1)&(Y>=y0)&(Y<yb+2-u*u*3)
    f.a[ell(x+7,yb,w*.7,4)]=ST[0]; a=(np.arcsin(np.clip(u,-1,1))/math.pi+.5)*8; gg=(np.sin(np.floor(a)*51.3)*999)%1
    obj(f,m,.6-u*.42+(gg-.5)*.2+(noise(2.5,16,int(x))-.5)*.35-(np.abs(a%1)<.13)*.3,WD)
    for k in(.1,.32,.68,.9): f.paint(m&(np.abs(t-k+u*u*-.03)<.045),np.clip(.62-u*.5,0,.999),IR)
    e=ell(x,y0,w*.41,4); f.paint(e,np.clip(.68+(noise(9,2,3)-.5)*.5,0,.99),WD); f.a[edge(e)]=WD[1]
def fore(reg=None):
    r=np.random.default_rng(12); f=layer()
    top=204; m=Y>=top; h=flags(f,m,top,238,ST,3,bw=50,rows=5.0,ext=.04)
    # wet sheen and puddles hold the sky colour
    n=noise(40,5,61,3); wet=m&(Y>top+3)&(n>.55)&(np.abs(h-.5)>.12); f.shift(wet,[(ST[4],ST[5]),(ST[3],ST[4]),(ST[2],ST[3])])
    for x,y,rx,ry in [(262,252,52,4.5),(72,258,46,4),(362,234,34,3),(158,240,24,2),(208,304,46,5),(330,322,40,5),(120,336,50,6),(430,300,44,5)]:
        e=((X-x)/rx)**2+((Y-y)/ry)**2+(noise(12,3,int(x))-.5)*1.1<1; f.paint(e&(Y>top+4),np.clip(.68+(lnoise(16,1.5,int(x)+1)-.5)*.7-(Y-y)*.03,0,.99),SEA[2:7]); f.a[edge(e)&(Y<y)&(Y>top+4)]=ST[1]
    c0=(Y>=top-3)&(Y<top+4); f.paint(c0,np.clip(.93-(Y-top+3)*.10-(X%37==0)*.5+(noise(8,3,5)-.5)*.25,0,.99),ST); f.a[(Y==top+4)]=ST[0]
    # left: barrels, lemon crates; inside the phone strip: coil, cat on the post
    barrel(f,30,222,34,46); barrel(f,62,216,28,38); barrel(f,8,240,36,48)
    crate(f,66,226,42,26,3); crate(f,74,200,30,20,9)
    for k in range(9): lemon(f,78+k*2.7+r.uniform(-1,1),179-(k%3)*2.6-(1.5 if 2<k<7 else 0),k==5)
    for k in range(13): lemon(f,71+(k%7)*5.2+(k//7)*2.4,199-(k//7)*3.6) if k%7>4 or k>20 else None
    for x,y in [(134,232),(143,228),(128,240)]: f.a[ell(x+2,y+2,5,2)]=ST[0]; lemon(f,x,y)
    coil(f,154,217,15,3); bollard(f,290,218); sprite(f,282,178,CAT,dict(K=hx('3c1c20')[0],O=hx('dc8440')[0],o=hx('a85030')[0],W=hx('fff0d0')[0],Y=hx('e4e478')[0],k=hx('a04840')[0]))
    for q in range(16): f.paint(ell(295+3*math.sin(q*.3)+sway(0,3.2)*(q/16.)**1.5,194+q*.8,1.9,1.6),.6 if q%5 else .1,hx('3c1c20 a85030 dc8440'))   # tail hangs down the post
    crate(f,434,238,40,30,21); barrel(f,416,246,30,40)
    return f
def sky():
    c=C(); c.paint(np.ones((H,W),bool),np.clip((np.clip(Y+120,0,999)/262.)**1.25,0,.999),SKY,.45); return c
def clouds():
    L=(-.55,-.75); return cloudtile(0,CL,[(230,116,72,20,60,9),(70,110,60,16,50,19),(400,112,80,26,80,29)],L,.15),cloudtile(0,CL,[(210,34,90,30,100,14),(400,8,60,18,60,15),(60,-40,84,30,90,16)],L,.2)
def frame(): return {'back':region(),'front':fore()}
