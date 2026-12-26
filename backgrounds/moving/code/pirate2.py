from kit import *
import pirate1
from pirate1 import SEA,WD,ST,RP,IR,lemon,coil,crate,barrel
LN=hx('6c7478 9ca49c c8c8b4 ece4c8 fffae4'); GLD=('283058','b88058','ffe4a0',.40,1.0,1.15); EVP=('14284c','6c6470','fcb870',.55,.80); RSET=('2c1838','a04438','fcb068',.55,.92,1.1)
FI=hx('a82c24 dc5c24 f49c38 fcd45c fff4b8'); BASALT=hx('141420 24222e 38343e 504a50 706664 9c8c80'); JG=hx('10282c 1a4038 2c6440 54903c a0bc48')
PBOB=[0,0,1,1,2,2,2,2,2,2,1,1,0,0,0,0]
def bob(c,k=1): n=layer(); j=PBOB[int(round(TH[0]/(2*math.pi)*16))%16]//(2 if k==1 else 1); n.a=np.roll(c.a,j,0); n.a[:j]=KEY; return n
def sky(rp,hz=262.,p=1.2):
    def f(): c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/hz,0,1)**p,0,.999),hx(rp),.45); return c
    return f
def cl(items,rp,light=(-.55,-.75),depth=.2): return lambda: cloudtile(0,hx(rp),items,light,depth)
def smoke(c,x0,y0,h,w,lean,ramp,n=16,seed=3):
    """a column that climbs for ever: every puff takes the next one's place at the end of the loop"""
    p=TH[0]/(2*math.pi); P=[]
    for k in range(n+1):
        t=(k+p)/n
        if t>1: continue
        P.append((t,x0+lean*t**1.6+math.sin((k+p)*2.4)*w*.32*t,y0-h*t,max(1.2,w*(.22+.78*t)*(1-max(0,t-.88)*6))))
    for t,x,y,rr in sorted(P,key=lambda q:-q[0]):
        if rr<1.3 and t>.5: continue
        u,v=(X-x)/rr,(Y-y)/(rr*.86); wb=(noise(6,5,seed,2)-.5)*.5; d=u*u+v*v+wb; m=(d<1)&(Y<y0+2); L=.52-u*.24-v*.26+(noise(10,8,seed+1,3)-.5)*.6-np.clip(1-t*2,0,1)*.3; c.paint(m,np.clip(L,0,.999),ramp,.1)
def island(c,x,base,w,h,ramp,seed,jungle=None,r=None,s1=.62):
    """two uneven peaks with blunt crater tops"""
    xx=np.arange(W); pk=lambda cx,ww,hh,cr:np.minimum(hh*np.clip(1-np.abs(xx-cx)/ww,0,1)**1.25,hh*cr)
    hgt=np.maximum(pk(x+w*.22,w*.80,h*1.12,.90),pk(x-w*.40,w*.60,h*s1*1.1,.91))+(n1(W,max(w/9,2),seed)-.5)*h*.10; p=base-hgt; m=(Y>=p[None,:])&(Y<base)&(np.abs(X-x)<w*1.05)&(hgt[None,:]>1); a=noise(max(w/9,3),max(h/2.6,4),seed+1,4); a=(a+np.roll(a,(3,2),(0,1)))/2; gx=np.roll(a,-3,1)-np.roll(a,3,1)
    c.paint(m,np.clip(.42+gx*3.2*min(1,w/90)-(X-x)/w*.12+(noise(6,5,seed+3)-.5)*.2,0,.999),ramp,.1)
    if jungle is not None:
        g=m&(Y>base-h*(.13+.24*noise(w/6,h/3,seed+5,3))); c.paint(g,np.clip(.62+(noise(5,4,seed+6)-.5)*1.1-(X-x)/w*.1-(Y-base+h*.3)/h*.2,0,.99),jungle)
    return p
def sea(c,hz,ramp,base=.66,seed=3,glint=.76,fall=.34,sun=None):
    d=(Y-hz)/70.; n=lnoise(18,1.7,seed); nb=noise(50,6,seed+1,2); L=base-d*fall+(n-.5)*.42+(nb-.5)*.3
    if sun: L=L+np.exp(-((X-sun)/(8+d*50))**2)*.4*(n>.45)
    c.paint(Y>=hz,np.clip(L,0,.999),ramp,.2); c.a[(Y>=hz)&(Y<hz+2)&(n>.42)]=ramp[-2]; c.a[(Y>hz+4)&(n>glint)]=ramp[-1]
# ---------- the ship's deck
def deck(r,mastx=288,wheel=True,wet=False,wd=WD):
    f=layer()
    def beam(y0,y1,seed,v): m=rect(0,y0,W,y1); f.paint(m,np.clip(v+(noise(34,1.6,seed)-.5)*.55-(Y-y0)/(y1-y0)*.3+(Y==y0)*.3-(Y>=y1-1)*.4,0,.999),wd)
    beam(199,207,7,.42); beam(190,196,2,.5)
    for q in range(6,480,28):
        m=rect(q,180,q+8,207); p=np.abs((Y-194)/14.); m&=np.abs(X-q-3.5)<(2.2+1.9*np.abs(np.sin(p*4.4))); obj(f,m,.72-(X-q)*.085-(np.abs((Y-194)%10-5)>4)*.2,wd,out=False)
    beam(174,182,3,.72); f.a[Y==182]=wd[0]
    m=Y>=206; fy=(Y-206.); v=1/(np.maximum(fy,0)/64+.55); u=(X-240)*v; pw=25.; col=np.floor(u/pw); fu=(u/pw)%1; h=(np.sin(col*91.7)*43758.5)%1; seam=np.abs(((v*1.7+h*3)%1)-.5)<.012
    L=.5+h*.13+(samp(N1,u*2.2+col*37,v*34+h*200)-.5)*.5+(fu>.94)*.18-(fu<.055)*.55-seam*.4
    if wet: L=L*.72+(lnoise(12,3,41)>.60)*.26
    f.paint(m,np.clip(L,0,.999),wd,.1); f.paint(rect(0,206,W,209),.12,wd)
    f.shift((Y>=209)&(np.abs(X-(mastx+4+(Y-206)*.9))<13+fy*.12)&(Y<300),[(wd[i],wd[i-1]) for i in range(1,7)])
    # mast with ropes round it
    f.trunk(mastx,26,-120,226,hx('24141e 48282a 744232 a06a42 cc9c58 f0cc84') if not wet else hx('14141e 2c2430 4c3c40 705850 a08870 d4c090'),41,2,light=-.75,streak=.3,wob=.2)
    for y in (-60,24,122,204): m=(np.abs(X-mastx)<16)&(Y>=y)&(Y<y+11); f.paint(m,np.clip(.72-(X-mastx)/30.-(((Y-y)+(X//3))%4==0)*.35,0,.999),RP); f.a[edge(m)&(X>mastx)]=RP[0]
    for k in range(5): f.line(470-k*2,-120,(372+k*26),176,RP[1]); f.line(471-k*2,-120,(373+k*26),176,RP[2])
    for y in range(-90,172,13): t=(y+120)/296.; f.line(470-98*t,y,min(470+8*t,479),y,RP[2],1)
    if wheel:
        x,y=147,180; f.a[ell(x+3,218,16,4)]=wd[0]; m=f.poly([(x-7,217),(x+8,217),(x+5,184),(x-4,184)]); obj(f,m,.6-(X-x)/26.+(noise(2,12,5)-.5)*.3,wd)
        d=np.hypot(X-x,Y-y); a=sway(0,.10)
        for k in range(8): q=k*math.pi/4+a; thick(f,x,y,x+math.cos(q)*21,y+math.sin(q)*21,3 if k%2 else 2,wd,.62,k,out=False)
        obj(f,(d<16)&(d>12.2),.62-(X-x)/44.-(Y-y)/60.,wd); obj(f,d<4,.7-(X-x)/12.,hx('4c3020 8c5c28 d09c40 f8dc80'))
    return f
def rag(f,x,y,w,h,q,k,shape='shirt'):
    """washing on the line, swinging from its top edge"""
    s=lambda t:(sway(k*31,4.0)*t+math.sin(TH[0]*1+k*1.7+t*2)*1.2*t)
    t=np.clip((Y-y)/h,0,1); off=sway(k*31,4.0)*t+np.sin(TH[0]+k*1.7+t*2)*1.2*t; u=(X-x-off)/w
    if shape=='shirt': m=((np.abs(u)<.5)&(t<1)&(t>=0))|((np.abs(u)<.92)&(Y-y<h*.38+np.abs(u)*3))
    elif shape=='trousers': m=(np.abs(u)<.5)&((t<.35)|(np.abs(u)>.10+0*t))
    else: m=np.abs(u)<.5
    m&=(Y>=y)&(Y<y+h); obj(f,m,.66-u*.22+np.sin(u*9+t*2+TH[0]+k)*.14-(t>.9)*.1,q)
    if shape=='striped': f.shift(m&(((Y-y).astype(int)//4)%2==0),[(q[i],LN[min(i,4)]) for i in range(len(q))])
RD=hx('4c1c28 7c2830 b0403c d86c4c'); BL=hx('1c3450 2c5c80 5490ac 94c4c8'); GN=hx('1c3c38 2c6450 5c946c a4c48c')
def d2():
    r=np.random.default_rng(3); reg=bob(grade(pirate1.region(290),*GLD),2); f=deck(r)
    # laundry line from the mast to the left shroud
    ya=lambda x: 52+(x-120)*.02+14*4*((x-104)/174.)*(1-(x-104)/174.); 
    for x in range(88,280): f.px(x,ya(x),RP[3]); f.px(x,ya(x)+1,RP[0])
    for k,(x,w,h,q,s) in enumerate([(130,20,24,RD,'striped'),(160,14,26,BL,'trousers'),(186,22,18,LN,'cloth'),(217,20,24,GN,'shirt'),(252,20,22,BL,'striped')]): rag(f,x,int(ya(x)),w,h,q,k,s)
    for k in range(4): f.line(98-k*5,-120,84-k*16,176,RP[1]); f.line(99-k*5,-120,85-k*16,176,RP[3])
    barrel(f,40,232,34,46); coil(f,352,232,17,3); crate(f,392,250,42,28,7); f=grade(f,'3c2440','c08050','ffe8a8',.14); return dict(harbour=reg,deck=f)
# ---------- open water
SM=hx('4c5c68 6c7c80 90a09c b4bcac d4d4bc'); WEED=hx('2c4038 505c34 807c34 b49c40 dcc868')
def openwater(weed=True,dx=0):   # dx: moves the smoking island
    r=np.random.default_rng(7); c=layer(); smoke(c,272+dx,130,190,30,-46,SM,18); island(c,268+dx,148,46,30,hx('3c5460 4c6870 607c7c 7c948c'),4)
    sea(c,146,SEA if not weed else hx('1c4c50 2c6460 44806c 68a07c 94bc8c bcd4a0 e4ecc0 fcf8dc'),.74,5,.78,.22)
    if weed:
        for k in range(46):
            y=150+(k/46.)**1.5*46+r.uniform(-1,1); x=r.uniform(0,480); s=(y-140)/40.; w=r.uniform(16,40)*s; h=r.uniform(1.4,3)*s+.6; x+=sway(x,.9); m=((X-x)/w)**2+((Y-y)/h)**2+(noise(9,2,k+50,2)-.5)*1.4<1; c.paint(m&(Y>148),np.clip(.6-(Y-y)/h*.2+(noise(5,2,k)-.5)*.9,0,.99),WEED)
        # ribs of an old ship
        for k,(x,h) in enumerate([(132,20),(144,28),(156,33),(169,30),(182,24),(194,15)]):
            for q in range(h): t=q/h; xx=x+7*math.sin(t*2.2); [c.px(xx+z,172-q,BASALT[[3,4,1][z]]) for z in range(3)]
        thick(c,120,172,208,168,4,hx('24222e 38343e 504a50 706664 9c8c80'),.5,4)
        for k in range(5): x=136+k*14; m=((X-x)/14.)**2+((Y-173)/3.)**2+(noise(7,2,k+90,2)-.5)<1; c.paint(m,np.clip(.6+(noise(5,2,k)-.5)*.9,0,.99),WEED)
    return c
def sailbit(f,x0,x1,y0,y1,limp,ramp,k=0):
    fold=np.sin((X-x0)*.30+np.sin((Y-y0)*.03)*2+np.sin(TH[0]+k-(Y-y0)*.035)*np.clip((Y-y0)/60.,0,1)*.9)*(.5 if limp else .3); yb=y1+np.abs(np.sin((X-x0)*.10))*10+math.sin(TH[0]+k)*(.8 if limp else 2); m=(X>=x0)&(X<x1+np.sin(Y*.05)*3)&(Y>=y0)&(Y<yb); obj(f,m,.60+fold*.42-(Y-y0)/(y1-y0)*.12+(noise(8,20,3+k)-.5)*.25,ramp)
def d3():
    r=np.random.default_rng(8); reg=bob(openwater(dx=-44),1); f=deck(r,wheel=False); sl=hx('6c6c60 9c9478 c8b88c ecdcb0 fcf4d4')
    board(f,rect(182,-70,430,-62),WD,8,.6); sailbit(f,194,274,-62,28,True,sl); sailbit(f,304,424,-62,34,True,sl,1)
    for x in range(196,428,14): f.a[OY-72:OY-60,x:x+2]=RP[3]
    # fishing rod wedged in the rail; the float rides the swell
    thick(f,226,205,258,138,3,hx('2c1c1c 6c4830 a87848 dcb070'),.6,3,out=False); fx=266; fy=164+round(sway(0,1.6)); f.line(258,138,fx,fy,LN[3],3); f.a[OY+fy:OY+fy+3,fx-1:fx+3]=RD[2]; f.a[OY+fy+2:OY+fy+4,fx-2:fx+4]=LN[4]; f.a[OY+fy+5,fx-6:fx+8]=SEA[6]
    m=rect(232,206,250,222); f.a[ell(244,222,13,3)]=WD[0]; obj(f,m,.62-(X-232)/40.-((Y-206)%7<1)*.3,WD); 
    f.a[ell(240.5,206,9.6,3)]=WD[0]; f.a[ell(240.5,206,8.2,2.2)]=hx('5c8c94')[0]; f.a[ell(238,205.6,3.6,.8)]=hx('a4c4bc')[0]
    barrel(f,36,234,36,48); barrel(f,76,226,30,40); crate(f,400,252,44,28,7); coil(f,350,236,16,3)
    return dict(sea=reg,deck=f)
# ---------- the storm
SSK='0c1824 142430 20343f 304850 48626a'; SSE=hx('081820 0f2a34 1a3f49 2c5a60 4f8280 8cb4a8 dcece0')
def stormsea():
    c=layer(); r=np.random.default_rng(4); smoke(c,214,116,140,24,-60,hx('182832 22343e 2f444d 3f565e'),14); island(c,206,150,58,42,hx('14222c 1c2e38 263c46 304a54'),4)
    for i,(yb,a,L,cap) in enumerate([(140,7,120,2),(152,11,160,3),(166,15,240,4),(182,18,240,5)]):
        ph=X/L*2*math.pi+i*1.9-TH[0]*(1 if i<3 else 1); s=np.sin(ph); y0=yb-a*(np.maximum(s,0)**2.2*1.3+s*.35)+(noise(9,900,i+5)-.5)*5; m=Y>=y0; d=Y-y0; sl=np.cos(ph)
        c.paint(m,np.clip(.42-d*.010+sl*.12+(lnoise(13,2.2,i+20)-.5)*.55,0,.80),SSE[max(0,i-3):],.1); 
        cr=m&(d<cap*np.clip((s-.35)/.65,0,1)**.8*(.95+(noise(5,2,i+30)-.5)*2.6)); c.a[cr]=SSE[6]; st=m&(s>.1)&(d>cap)&(d<cap*5)&(np.abs(lnoise(8,3,i+40)-.5)<.035); c.a[st]=SSE[5]
        sp=m&(d<1)&(s>.8); 
        for k in range(16): x=int((L*(.25-i*1.9/(2*math.pi)+TH[0]/(2*math.pi))+ (k%4)*L+r.uniform(-9,9))%480); y=float(y0[0,x])-r.uniform(1,9); c.px(x,y,SSE[5+k%2])
    return c
def lantern(f,x,y,lx,ly,on=True):
    f.line(x,y,lx,ly-9,RP[0]); f.line(x+1,y,lx+1,ly-9,RP[2]); f.paint((np.abs(X-lx)<6)&(Y>=ly-6)&(Y<ly+9),np.clip(.97-np.hypot(X-lx,Y-ly-2)*.08,0,.99),hx('a8502c e08c38 fcc850 fff4c0'))
    for q in (-6,0,5): f.a[OY+ly-6:OY+ly+9,lx+q]=IR[0]
    f.paint((np.abs(X-lx)<8)&(Y>=ly+8)&(Y<ly+12),np.clip(.6-(X-lx)*.05,0,.99),IR); f.paint((np.abs(X-lx)<(Y-(ly-13))*1.1)&(Y>=ly-12)&(Y<ly-5),np.clip(.6-(X-lx)*.05,0,.99),IR)
def warm(f,x,y,R,ramp,hot,flat=.6):
    """lamplight: lifts the wood to a warm ramp in hard steps"""
    d=np.hypot(X-x,(Y-y)*flat)+(noise(7,5,77)-.5)*14; f.shift(d<R,[(ramp[i],hot[min(i+(0),len(hot)-1)]) for i in range(1,len(ramp))])
    f.shift(d<R*.55,[(hot[i],hot[i+1]) for i in range(len(hot)-2,0,-1)])
SWD=hx('10141e 1c2430 303a44 485058 687068 98a090 d4dcc8')
def d4():
    r=np.random.default_rng(9); f=deck(r,wheel=False,wet=True,wd=SWD); reg=bob(stormsea(),2)
    for k,(y,x0,x1) in enumerate([(216,0,480)]): f.rope(-4,214,232,232,RP,5,sag=5); f.rope(232,232,484,212,RP,5,sag=6)
    ir=ell(232,232,8,6); f.a[ir&~ell(232,232,3,2)]=IR[0]; f.paint(ell(232,232,7,5)&~ell(232,232,4,3),np.clip(.75-(X-232)*.05-(Y-232)*.07,0,.99),IR)
    barrel(f,60,238,34,46); f.rope(38,212,84,214,RP,3,tw=5); crate(f,372,246,44,28,5); f.rope(368,226,422,228,RP,3,tw=5)
    f.shift(solid(f)&(X<100),[(WD[i],SWD[i]) for i in range(7)]); f.shift(solid(f)&(X>364),[(WD[i],SWD[i]) for i in range(7)])
    s=math.sin(TH[0]); lx,ly=254+round(6*s),92+round(-2*abs(s)); thick(f,288,62,252,66,4,SWD,.6,3); 
    warm(f,lx-10,ly+128,86+3*math.sin(TH[0]*2),SWD,hx('10141e 3c2028 6c3830 9c5c38 cc8c48 f0c470 fff0b8'),1.15); mr=hx('14141e 2c2430 4c3c40 705850 a08870 d4c090'); warm(f,lx+8,ly+6,46,mr,hx('14141e 4c2828 844430 b87040 e8a858 fce090'),.7)
    lantern(f,254,67,lx,ly)
    # splashes where the rain hits the boards
    for k in range(46):
        q=np.random.default_rng(k+int(round(TH[0]/(2*math.pi)*16))%16*100); x,y=int(q.integers(0,480)),int(q.integers(214,356)); f.px(x,y,SSE[5]); f.px(x-1,y-1,SSE[5]); f.px(x+2,y-1,SSE[4])
    return dict(sea=reg,deck=f,rain=drops(230,6,hx('6c8890 88a4a4 a8c0b8'),15,-.45))
def flash():
    """a far bolt inside the cloud: rises and fades over several slow pictures"""
    k=int(round(TH[0]/(2*math.pi)*20))%20; lv={11:1,12:2,13:2,14:1}.get(k,0); c=layer()
    if lv:
        d=np.hypot((X-196)/1.5,Y-20)+(noise(24,14,5)-.5)*70; c.paint(d<34+lv*14,np.clip(.9-d/(60+lv*16),0,.99),hx('304850 48626a 6c8a8c 9cb8b0')[:2+lv])
        if lv==2:
            x=200.; q=np.random.default_rng(5)
            for y in range(30,132): x+=q.choice([-1.3,-.4,.5,1.2]); c.px(x,y,hx('dcece0')[0]); c.px(x+1,y,hx('9cb8b0')[0])
    return c
# ---------- the smoking island
ISR=hx('20202e 34323e 4c484e 6c6462 948678 c4b094'); SMI=hx('444c5c 646c74 8c9090 b4b4a4 d8d4bc f0ecd4')
def palm(c,x,y,h,l,q=JG,s=1.,sw=1.5):
    ox=sway(x,sw)
    for k in range(int(h)):
        t=k/h; xx=x+l*t*t+ox*t*t; w=max(1,int(3*s*(1-t*.5)))
        for z in range(w+1): c.px(xx+z,y-k,hx('241c24 4c3830 846048 c09860')[(3 if z==0 else 1 if z<w else 0) if k%4 else 0])
    tx,ty=x+l+ox,y-h
    for j,an in enumerate(np.linspace(-.5,3.65,10)):
        L=(15+j%3*3)*s
        for k in range(int(L)):
            xx=tx+math.cos(an)*k; yy=ty-math.sin(an)*k*.8+k*k*.045/s; i=int(np.clip(2+(math.cos(an)<0)*1.3+(k<5*s)*.6-(math.sin(an)<0)*1,0,4))
            for z in range(int(3.5*s*(1-k/L))+1): c.px(xx,yy+z,q[max(i-(z>1),0)])
            c.px(xx,yy-1,q[min(i+1,4)]) if k%2 else None
def isle():
    r=np.random.default_rng(13); c=layer(); smoke(c,289,-12,150,52,-120,SMI,12,5); p=island(c,244,178,205,196,ISR,6,JG,r,.60)
    for k,(x,n) in enumerate([(270,50),(288,72)]):   # lava runs over the rim and thins out on its way down
        y0=int(p[x])
        for q in range(n):
            xx=x+math.sin(q*.17+k*2)*3+q*(-.10+.16*k); w=3 if q<n*.35 else 2 if q<n*.75 else 1
            for z in range(-1,w+1): c.px(xx+z,y0+q,ISR[0] if z in (-1,w) else FI[0 if z==w-1 and w>1 else 2 if (q-round(TH[0]/(2*math.pi)*16))%8<2 else 1])
    sea(c,166,hx('124a5a 1c6468 34847a 5ca894 98ccac dcecc4 fff6d8'),.72,8,.77,.3)
    m=(Y>=160)&(Y<176+(n1(W,30,5)*8-4)[None,:])&(X>74+(n1(H,6,4)*20)[:,None]); c.paint(m,np.clip(.4+(noise(8,4,3)-.5)*.6,0,.99),ISR)
    for x in range(84,484,6): clump(c,x,164+r.normal(0,3),9,7,JG,r,.7,2.0)
    for x,h,l in [(98,34,-9),(120,42,8),(152,36,-7),(262,34,7),(292,46,9),(318,38,-8),(346,50,10),(384,40,-9),(420,48,8),(458,40,-6)]: palm(c,x,170,h,l,JG,.8,1.2)
    return c
def sand(f,top,r):
    q=hx('16161e 26242c 3a363c 544c4c 7c6e64 b09c84'); e=(n1(W,60,8)*10-5+np.sin(np.arange(W)*.03)*2); m=Y>=top+e[None,:]; f.paint(m,np.clip(.46+(noise(30,4,5)-.5)*.6+(noise(5,2,6)-.5)*.25-(Y-top)*.0007,0,.99),q,.2)
    a=4+3*math.sin(TH[0]); d=Y-top-e[None,:]-a-(noise(16,900,9)-.5)*6
    f.paint(m&(d<0),np.clip(.6+(lnoise(14,1.6,3)-.5)*.6,0,.99),hx('1c6468 34847a 5ca894 98ccac')); f.a[m&(d>=0)&(d<1.6+(noise(6,3,4)>.5))]=hx('fff6d8')[0]; f.a[m&(d>=2.6)&(d<9)]=q[1]; f.a[m&(d>=-5)&(d<-3.4)&(noise(9,2,7)>.45)]=hx('dcecc4')[0]
    for k in range(60): x,y=r.uniform(0,480),r.uniform(top+22,356); f.a[ell(x,y,1.6+r.random()*1.6,1.1)]=q[int(r.integers(3,6))]
    return q
CRAB=[["k.....k","kk...kk",".krrrk.","krrwrrk","r.r.r.r"],["k.....k",".k...k.",".krrrk.","krrwrrk",".r.r.r."]]
def d5():
    r=np.random.default_rng(5); reg=isle(); f=layer(); q=sand(f,196,r); DW=hx('24202a 48383a 70584c 9c8064 c8ac84 ecd8ac')
    # rowing boat pulled up on the sand
    x,y,L=256,218,42; t=(X-x)/L; top=y-13-7*np.abs(t)**2.6-(X-x)*.05; hull=16*np.sqrt(np.clip(1-np.abs(t)**3,0,1)); f.a[ell(x+4,y+4,L*1.08,5)]=q[0]; m=(np.abs(t)<1)&(Y>=top)&(Y<top+hull+3); pl=((Y-top)/4.4); obj(f,m,.62-(Y-top)/44.-(pl%1<.2)*.35-t*.12+(noise(14,1.6,6)-.5)*.4,WD); f.shift(m&(Y>=top+4.4)&(Y<top+8.4),[(WD[i],BL[min(i//2+(i>2),3)]) for i in range(1,7)])
    ins=(np.abs(t)<.94)&(Y<top+1)&(Y>=top-6*np.sqrt(np.clip(1-np.abs(t)**2,0,1))); obj(f,ins,.2+(noise(9,2,4)-.5)*.3,WD); f.a[(np.abs(t)<1)&(np.abs(Y-top)<1.1)]=WD[5]; thick(f,x-12,y-27,x+34,y-10,2,DW,.7,4); m=ell(x+38,y-8.5,7,3); obj(f,m,.7,DW)
    f.rope(x-L,y-19,200,226,RP,2,sag=4,tw=4); thick(f,200,232,199,220,4,DW,.6,3)
    # carved figurehead, half sunk
    fx,fy=84,236; f.a[ell(fx+6,fy,20,4)]=q[0]; m=f.poly([(fx-9,fy),(fx+15,fy),(fx+13,fy-18),(fx+9,fy-34),(fx+3,fy-38),(fx-4,fy-34),(fx-9,fy-16)]); obj(f,m,.6-(X-fx)/40.+np.sin((X-fx)*.9+(Y-fy)*.12)*.16-(Y>fy-6)*.2,hx('2c3440 40545c 647c78 94a490 ccccac')); m=ell(fx+4,fy-43,6.5,8); obj(f,m,.68-(X-fx-4)/20.,DW); m=ell(fx+1,fy-47,8,7)&~ell(fx+7,fy-41,5.5,7); obj(f,m,.55-(X-fx)/22.,hx('2c2028 5c3c34 8c6040 bc8c54')); f.a[rect(fx+6,fy-45,fx+9,fy-44)]=DW[1]; q2=f.poly([(fx-14,fy+2),(fx-9,fy-22),(fx-2,fy-10),(fx+16,fy-12),(fx+20,fy+2)]); obj(f,q2,.5-(X-fx)/50.+(noise(9,2,7)-.5)*.5,DW); f.a[ell(fx-4,fy-4,4,4)&~ell(fx-4,fy-4,2,2)]=DW[0]
    # broken wheel and a row of bottles left by the tide
    wx,wy=152,244; d=np.hypot(X-wx,(Y-wy)); m=(d<17)&(d>13)&(Y<wy+8)
    for k in (0,1,2,3,4): a=k*math.pi/4; thick(f,wx,wy,wx-math.cos(a)*22,wy-math.sin(a)*22,3,DW,.6,k,out=False)
    f.a[Y>9999]=0; obj(f,m,.6-(X-wx)/50.,DW); obj(f,d<4,.6,IR); f.paint(ell(wx,wy+9,25,5.5),np.clip(.5+(noise(9,2,4)-.5)*.5,0,.99),q)
    for k,(bx,g) in enumerate([(248,GN),(260,hx('4c3020 8c5c28 d09c40 f8dc80')),(272,BL),(284,GN),(297,LN)]):
        by=244+(k%2)*2; f.a[ell(bx+3,by,7,2)]=q[0]; m=(np.abs(X-bx)<3.4)&(Y>by-10)&(Y<by+1)|(np.abs(X-bx)<1.5)&(Y>by-16)&(Y<by-9); obj(f,m,.55-(X-bx)/9.,g); f.a[OY+by-9:OY+by-4,bx-2]=LN[4]; f.a[OY+by-17:OY+by-15,bx-1:bx+2]=DW[3]
    for k,(cx,cy) in enumerate([(224,244),(344,250),(128,250),(420,228)]):
        w=round(6*math.sin(TH[0]+k*1.6)); sprite(f,cx+w,cy,CRAB[int(TH[0]/(2*math.pi)*16+k)%2],dict(k=RD[1],r=RD[3],w=LN[4]))
    thick(f,20,244,70,236,6,DW,.5,7); thick(f,410,262,470,250,7,DW,.5,8); palm(f,464,262,190,-52,JG,2.1,2.4); palm(f,10,256,170,30,JG,1.9,2.4)
    return dict(island=reg,beach=f)
def d6():
    r=np.random.default_rng(15); reg=grade(isle(),*RSET); f=layer(); LV=hx('140e18 241a24 382a32 544048 80605c b88c74'); top=200; e=n1(W,34,3)*8-4; m=Y>=top+e[None,:]; T=TH[0]
    u,v=persp(top-8,k=.40); wob=(noise(60,18,5,3)-.5); arc=(v*9+np.sin(u*.05+wob*7)*.9+wob*3.4); fr=arc%1; big,hid=vor(u/42.+wob*1.4,v*2.7,9)
    L=.44+np.sin(fr*math.pi)*.42-(fr<.10)*.34+(hid-.5)*.2+(noise(8,3,6)-.5)*.22; f.paint(m,np.clip(L,0,.99),LV,.1)
    gl=.5+.5*np.sin(T+hid*9); ck=m&(big<.075); f.a[ck]=LV[0]; f.a[m&(big<.05)]=FI[0]; f.a[m&(big<.034)&(gl>.25)]=FI[1]; f.a[m&(big<.018)&(gl>.55)]=FI[2]
    rim=m&(big>=.075)&(big<.12); f.shift(rim,[(LV[i],hx('140e18 3c1a22 6c2c2c 8c4434 b46840 e09c60')[i]) for i in range(1,6)])
    # iron poles with lanterns lead right and down, to the bay
    for k,(x,y,h) in enumerate([(152,212,66),(292,216,74),(338,208,56),(372,204,46),(398,202,38),(64,226,80)]):
        f.a[ell(x+4,y,9,2.6)]=LV[0]; thick(f,x,y+1,x+(k%2)*2-1,y-h,4 if h>50 else 3,hx('1c141c 442c2c 744434 a86c44 d8a068'),.55,k); d=1 if k%2==0 else -1; a0,a1=sorted((x,x+d*11)); f.a[rect(a0,y-h-1,a1+1,y-h+2)]=hx('1c141c')[0]; f.a[rect(a0,y-h-1,a1+1,y-h)]=hx('a86c44')[0]
        lx,ly=int(x+d*9),int(y-h+13); s=h/70.; q=(np.abs(X-lx)<5*s+.6)&(np.abs(Y-ly)<7*s); f.paint(q,np.clip(.98-np.hypot(X-lx,Y-ly)*.09+.04*math.sin(T*2+k),0,.99),hx('a8502c e08c38 fcc850 fff4c0')); f.a[edge(q)]=hx('442c2c')[0]; f.a[OY+int(ly-7*s)-2:OY+int(ly-7*s),lx-3:lx+4]=hx('744434')[0]; f.a[rect(lx,y-h+2,lx+2,int(ly-7*s)-1)]=hx('1c141c')[0]
    for x,y,a in [(134,216,13),(262,208,8),(432,216,24),(20,216,24),(284,262,14)]: rock(f,x,y,a,a*.7,LV,x,shadow=LV[0])
    st=layer()
    for k,(x,y) in enumerate([(182,238),(262,226),(318,240),(110,232),(400,232),(232,268),(350,290)]):
        for j in range(8):
            p=(j/8.+T/(2*math.pi)+k*.21)%1; rr=1.2+p*4.6; z=ell(x+math.sin(p*5+k)*5*p+p*9,y-p*46,rr*1.1,rr)&(B+.5<1-p*.85); 
            if p<.95: st.a[z]=hx('c8a294 b08c88 8c7078')[int(p*3)]
    return dict(island=reg,lava=f,steam=st)
# ---------- rest: the deck at anchor
def rest():
    r=np.random.default_rng(21); f=grade(deck(r,316,wheel=False),'181a38','885c50','fcc478',.42,.80); T=TH[0]; EW=hx('181426 34222e 583430 84502f b47c3c e4b45c fce098')
    f2=layer(); s=sway(4,1.5); 
    # tall belaying post on the left carries the other end of the hammock
    thick(f2,155,214,155,120,8,EW,.5,4); f2.a[ell(159,214,12,3)&~solid(f2)]=EW[0]
    xm=226; hw=62; t=np.clip(1-((X-xm-s)/hw)**2,0,1); top=150+26*t**.8; bot=152+46*t**.7; m=(np.abs(X-xm-s)<hw)&(Y>=top)&(Y<bot); 
    for k in range(5): f2.line(158,134,166+k*3,152+k*3,RP[2]); f2.line(305,130,287-k*3,152+k*3,RP[3])
    net=((X-Y)%7<1)|((X+Y)%7<1); obj(f2,m,.40+(Y-top)/80.+(X-xm)/200.-((Y-top)<2)*-.25+(noise(6,9,9)-.5)*.25-net*.10,hx('1c2438 344458 5c6c74 989478 dcc080'))
    fr=m&(Y>=bot-4); f2.a[fr&((X//2)%3==0)]=hx('dcc080')[0]
    # crate table: grilled fish, mug; lute against the mast; one boot on the boards
    crate(f2,254,222,34,22,5); f2.shift(rect(250,196,300,226),[(WD[i],EW[i]) for i in range(7)]); f2.a[ell(271,199,14,3)]=hx('a49c88')[0]; f2.a[ell(271,198,12.5,2.2)]=hx('ece0b8')[0]; q=ell(270,196.6,9,2.6)|((np.abs(X-280.5)<2.6)&(np.abs(Y-196.6)<1+np.abs(X-278)*.8)); obj(f2,q,.62-(Y-196)/7.,hx('3c2024 844430 c47c40 f0bc64')); 
    for z in (265,269,273): f2.line(z,195,z+1,198,hx('3c2024')[0])
    m=rect(256,189,262,199); obj(f2,m,.6-(X-256)/14.,IR)
    lx,ly=317,208; m=ell(lx,ly,10.5,13); obj(f2,m,.66-(X-lx)/34.-(Y-ly)/60.+(noise(2,14,3)-.5)*.2,EW); f2.a[ell(lx,ly-3,3.4,3.4)]=EW[0]; thick(f2,lx,ly-12,lx+5,ly-48,4,EW,.55,5); thick(f2,lx+5,ly-48,lx+10,ly-54,4,EW,.45,6); f2.a[rect(lx-5,ly+6,lx+6,ly+8)]=EW[0]
    for z in (-1,1): f2.line(lx+z*1.4,ly+6,lx+5+z,ly-48,LN[3])
    f2.line(lx,ly+6,lx+9,ly-14,LN[2])
    for bx,by in [(186,226)]: m=rect(bx,by-20,bx+8,by)|(ell(bx+9,by-3.5,8,4.4)&(Y<by)); f2.a[ell(bx+6,by,12,2.4)]=EW[0]; obj(f2,m,.62-(X-bx)/26.,hx('1c141c 3c2020 6c2c28 a04c34 dc8c50')); f2.a[rect(bx-1,by-21,bx+9,by-17)]=hx('dcb468')[0]
    barrel(f2,52,234,36,48); f2.shift(X<90,[(WD[i],EW[i]) for i in range(7)]+[(IR[i],hx('141c28 24303c 40505c 706c60 b49c68')[i]) for i in range(5)])
    over(f,f2); sw=round(sway(9,2.2)); thick(f,316,98,292,100,4,EW,.6,3); lantern(f,294,101,294+sw,126)
    # lamplight on the boards
    d=np.hypot(X-270,(Y-222)*1.7)+(noise(8,5,71)-.5)*16; u_=np.unique(f.a[(Y>=209)&(X<120)].reshape(-1,3),axis=0)
    g=grade(f,'3c1c28','b06c38','ffdc88',.62,1.12); a=(Y>=209)&(d<66+2*math.sin(T*2)); f.a[a]=g.a[a]; g=grade(f,'4c2428','d08c40','ffeca0',.45,1.1); a=(Y>=209)&(d<34+2*math.sin(T*2)); f.a[a]=g.a[a]; return f
ESK='1c3454 2c5068 48747c 80988c c4b484 f0c078 fcdc98'; CE='4c5870 806c70 bc8060 eca868 fcd890'
SC={
 'pirate-day2':dict(title='Casting off',sky=sky('2c6c94 4c90a0 80acA0 b8c4a0 e8d090 fce09c fff0c0'.lower()),clouds=[(cl([(230,112,72,22,80,9),(420,104,90,30,110,29)],'7c8890 b49c88 e0b47c fcd894 fff4cc'),1.4),(cl([(200,-20,90,34,130,14),(400,24,70,24,90,15),(40,-50,80,24,90,16)],'7c8890 b49c88 e0b47c fcd894 fff4cc'),2.6)],gulls=[(120,20,12),(300,-10,-9),(60,110,10)],frame=d2),
 'pirate-day3':dict(title='The weed sea',sky=sky('64a4ac 88b8b0 a8c8b4 c8d8bc e0e4c4 f0ecd0'),clouds=[(cl([(120,124,120,10,70,3),(360,120,120,12,80,4)],'b0c8bc c8d8c4 dce4cc ecf0dc'),.8)],frame=d3),
 'pirate-day4':dict(title='The storm',sky=sky('0c1420 142430 1c3440 2c4a54 44666c 64847f'),clouds=[(cl([(q,70+(q*37%34),100,46,170,q+3) for q in (40,180,320,450)],SSK),7)],slow=[('lightning',flash,20,3)],clouds2=[(cl([(q,-30+(q*53%50),110,60,200,q+5) for q in (0,110,230,360)],SSK),12)],frame=d4),
 'pirate-day5':dict(title='The wreck beach',sky=sky('2c84a4 50a0b0 80bcb8 acd0bc d4e0c0 f4ecc8'),clouds=[(cl([(70,120,80,20,80,9),(440,40,90,30,120,29)],'88a8a8 b0bcac dcccac f4e0bc fff4d8'),1.4)],gulls=[(120,40,12),(60,100,10)],frame=d5),
 'pirate-day6':dict(title='The lava path',sky=sky('34183c 5c2440 903840 c85c3c f09048 fcc46c'),clouds=[(cl([(90,90,100,18,120,3),(420,60,100,22,120,4),(240,-60,110,20,120,5)],'5c2440 983c40 d86840 f8a454 fcd488',(.2,.7)),1.6)],frame=d6),
 'pirate-rest1':dict(title='Deck camp, harbour',sky=sky(ESK),clouds=[(cl([(230,100,72,22,80,9),(420,30,90,30,110,29),(60,-40,90,26,110,8)],CE,(.5,.6)),1.4)],frame=lambda:dict(harbour=bob(grade(pirate1.region(),*EVP),1),deck=rest())),
 'pirate-rest2':dict(title='Deck camp, open water',sky=sky(ESK),clouds=[(cl([(120,112,100,14,90,3),(400,40,100,28,120,4),(140,-40,90,26,110,8)],CE,(.5,.6)),1.2)],frame=lambda:dict(sea=bob(grade(openwater(),*EVP),1),deck=rest())),
 'pirate-rest3':dict(title='Deck camp, smoking island',sky=sky(ESK),clouds=[(cl([(70,110,80,20,80,9),(440,30,90,28,120,29)],CE,(.5,.6)),1.4)],frame=lambda:dict(island=bob(grade(isle(),*EVP),1),deck=rest())),
}
