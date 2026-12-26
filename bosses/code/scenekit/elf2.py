from kit import *
import elf1
from elf1 import MIST,GR,WAT,BARK,WOOD,WIL,THA,house,post,trap
LIM=hx('3c4a50 64706a 94967e c0b894 e4d8ac f8f0cc'); ROK=hx('26343c 40525a 647672 8c9a88 b4b89a dcd8b0')
MUD=hx('1c2a30 33403c 50554a 70705a 948c6c bcb088'); HEA=hx('2c2430 4c2c34 74383a 9c4c40 c46c4c e09c68'); SUN=hx('f8f0cc ecdca0')
BIR=hx('2c3440 6c747c a4aaa4 d4d4c0 f0ecd8 fffcec'); LEF=hx('34402c 5c6430 98883c d0b048 f0d870'); MS=hx('10262e 1c4a3c 367044 72a048 b4c85c'); SNO=hx('5c7c9c 88a8bc b4ccd0 dce8e0 fbfaf0')
EVE=('182444','68747c','fccc84',.55,.86); OVER=('30484c','8c9c94','dce0cc',.45,.95); LATE=('242c50','b88450','fff0b0',.42,1.0,1.15); DUSK=('1c2c50','60708c','f4b070',.55,.82)
def boat(f,x,y,L,tilt,seed,ferns,r):
    """open boat lying on its side: dark inside, planked hull below"""
    t=(X-x)/L; cy=y+(X-x)*tilt; top=cy-10*np.abs(t)**2.4; hull=13*np.sqrt(np.clip(1-np.abs(t)**2.8,0,1))
    f.a[ell(x+3,y+13,L*.86,3.6)]=MUD[0]
    m=(np.abs(t)<1)&(Y>=top)&(Y<cy+hull+2); pl=((Y-top)/4.2); obj(f,m,.60-(Y-cy)/38.-(pl%1<.22)*.35-t*.12+(noise(16,1.6,seed)-.5)*.5,WOOD)
    ins=(np.abs(t)<.96)&(Y<top+1)&(Y>=top-7*np.sqrt(np.clip(1-np.abs(t)**2,0,1))); obj(f,ins,.18+(noise(12,2,seed+1)-.5)*.25,WOOD)
    f.a[(np.abs(t)<1)&(np.abs(Y-top)<1.1)]=WOOD[4]
    for q in (-.45,.05,.5): xx=x+q*L; yy=y+(xx-x)*tilt; thick(f,xx-3,yy-9,xx+3,yy+1,3,WOOD,.55,3,out=False)
    if ferns:
        for k in range(22):
            a=math.pi*(.1+.8*k/21)+r.normal(0,.08); l=r.uniform(13,23); bx=x-4+r.normal(0,7)
            for q in range(int(l)):
                u=q/l; xx=bx+math.cos(a)*q+sway(bx,1.4)*u*u; yy=y-4-math.sin(a)*q*(1.3-u*.8); i=int(1+u*2.5+(math.cos(a)<0)*.8)
                for s in range(int(3.4*(1-u))+1): f.px(xx,yy+s,MS[min(i,4)]); f.px(xx,yy-s,MS[min(i,4)])
def mudflat(f,top,seed,r):
    e=n1(W,40,seed)*5; m=Y>=top+e[None,:]; u,v=persp(top-6,k=.36); b,h=vor(u/8.5+(noise(12,5,seed+9)-.5)*1.2,v*11+(noise(12,5,seed+8)-.5)*1.2,seed); wet=noise(46,7,seed+5,3)
    L=.52+(h-.5)*.28+(noise(9,3,seed+2)-.5)*.35-(b<.10)*.32+((b>=.10)&(b<.2))*.08-(wet>.56)*.16; f.paint(m,np.clip(L,0,.999),MUD,.1)
    return m
def puddle(f,x,y,rx,ry,ramp,seed):
    e=((X-x)/rx)**2+((Y-y)/ry)**2+(noise(14,3,seed)-.5)*1.1<1; f.paint(e,np.clip(.62+(lnoise(18,1.5,seed+1)-.5)*.7-(Y-y)*.02,0,.99),ramp); f.a[edge(e)&(Y<y)]=MUD[0]; f.a[edge(e)&(Y>=y)]=MUD[4]
EGRET=["......ww..",".....wWWo.","....wW..oo","....wW....",".....WW...","......WW..","..wWWWWW..",".wWWWWWW..","WWWWWWW...",".wWWWW....","...k.k....","...k.k....","...k.k....","...k..k..."]
def d2():
    r=np.random.default_rng(5); reg=grade(elf1.region(),*OVER); f=layer(); mudflat(f,176,31,r); f=grade(f,'24343a','8c8c78','d8d4b8',.18)
    sk=hx('3c5e58 5e7c6c 8aa088 b4c4a4 d4dcc0')
    for x,y,rx,ry in [(222,186,40,3.5),(380,192,56,4),(60,192,40,3),(196,248,44,5),(330,262,46,6),(90,274,50,7),(420,250,40,5),(236,312,60,9),(130,340,40,7),(372,326,48,8)]: puddle(f,x,y,rx,ry,sk,int(x+y))
    for x,y0,y1,s in [(158,146,208,3),(222,160,196,4),(396,140,204,5),(292,120,186,8)]:   # leftover posts, high water mark far above the mud
        f.a[ell(x+3,y1-1,7,2)]=MUD[0]; post(f,x,y0,y1,6,s,wet=y0+16); f.a[ell(x,y1,5,1.4)]=MUD[2]
    # the last boards of the walkway
    for k in range(9): x=95-k*13; board(f,f.poly([(x,206),(x+11,206),(x+9-k,232),(x-3-k,232)]),WOOD,60+k,.55,'y')
    board(f,rect(0,231,93,238),WOOD,70,.4); thick(f,126,215,156,229,8,WOOD,.55,4)
    for x in (18,84): post(f,x,232,262,9,x,wet=236)
    boat(f,256,196,42,.10,11,True,r); boat(f,400,232,56,-.09,12,False,r)
    for x,y,a in [(222,211,5),(350,216,6),(30,300,12),(300,300,8),(440,290,11),(152,296,7)]: rock(f,x,y,a,a*.6,ROK,int(x),shadow=MUD[0])
    dip=TH[0]>4.2; q=EGRET if not dip else ["..........","..........","..........","..........","..........","..........","..wWWWWW..",".wWWWWWWW.","WWWWWWWwWW",".wWWWW..WW","...k.k...o","...k.k...o","...k.k....","...k..k..."]
    sprite(f,276,172,q,dict(W=BIR[5],w=BIR[3],o=hx('e8a03c')[0],k=BIR[0]))
    for x in range(0,480,7):
        if r.random()<.5 and not 160<x<250: f.grass([x+q for q in range(5)],lambda z:182+r.integers(0,6),12,MS,r,.8,3)
    f.trunk(470,34,-120,360,BARK,44,12,light=-.4,streak=.6,wob=.4)
    for q in range(0,490,36): f.leaves(q,-112+(q*31%20)+abs(q-240)*.05,34,16,560,GR[:5],r,size=4,sw=1)
    return dict(forest=reg,mudflat=f)
# ---------- region 2: limestone gorge
def cliff(c,ex,side,ramp,seed,top=-140,bottom=360,band=17,k=0,turf=None,foot=False):
    """banded rock wall; side=-1 fills to the left of ex"""
    e=ex+(np.floor(n1(H,26,seed)*9)*4-16)[:,None]+(n1(H,7,seed+1)*6)[:,None]+(np.maximum(Y-60,0)*.16*(-side)); m=((X<e) if side<0 else (X>e))&(Y>=top+(np.floor(n1(W,15,seed+8)*7)*3-9+n1(W,4,seed+9)*4)[None,:])&(Y<bottom+(n1(W,8,seed+7)*5)[None,:])
    yy=Y+(noise(60,30,seed+2,2)-.5)*18; b=(yy%band)/band; d=np.abs(X-e); lay=((np.floor(yy/band)*37.7+seed)%5)/5
    vc=np.abs(noise(9,34,seed+4,2)-.5)<.03; L=.60+(lay-.5)*.22-(b>.80)*.34+(b<.14)*.18+(noise(8,14,seed+5)-.5)*.5-vc*.28-np.clip(1-d/7,0,1)*(.25 if side<0 else -.22)+k
    if foot: L=L-np.clip((Y-bottom+16)/16.,0,1)*.22
    c.paint(m,np.clip(L,0,.999),ramp,.1)
    if turf:   # a grassy rim, so the wall visibly ends at the top
        for w in range(5): q=m&~np.roll(m,w+1,0)&(Y<top+16)&(n1(W,3,seed+w)[None,:]>w*.17); c.paint(q,np.clip(.85-w*.16+(noise(3,2,seed)-.5)*.5,0,.99),turf)
    if foot:   # fallen blocks where the wall meets the ground
        r=np.random.default_rng(seed); x1=float(e[min(int(bottom)+OY-1,H-1),0]); n=5
        for z in range(n): u=z/(n-1.); a=[9,4,7,5,3][z]*(.85+r.random()*.3); xx=x1+side*(34-u*46)+r.normal(0,2); rock(c,xx,bottom+1+r.uniform(-1,3)+u*2,a,a*.72,ramp,int(seed+z),shadow=ramp[0])
    return m,e
def sidetree(c,x,y,d,r,ramp,s=1.):
    for q in range(int(16*s)): c.px(x+d*q,y-q*q*.035/s,BARK[1]); c.px(x+d*q,y-q*q*.035/s+1,BARK[0]); c.px(x+d*q,y-1-q*q*.035/s,BARK[3])
    for k in range(4): clump(c,x+d*(12+k*4)*s,y-(8+k%2*6)*s,9*s,5.5*s,ramp,r,1,2.6)
SKYG=hx('78b0a8 94c4b0 b0d4b8 cce0c0 e4ecc8 f6f4d4')
def sky2(): c=C(); c.paint(np.ones((H,W),bool),np.clip((Y+120)/300.,0,.999),SKYG,.4); return c
CLO=hx('9cbcb0 bcd0bc d8e0c8 f0f0d8 fffcec')
def gorge():
    r=np.random.default_rng(8); c=layer()
    peak(c,262,180,86,98,hx('84a8a0 9cb8a8 b4c8b0 ccd8b8 e4e4c4 f4f0d0'),5)
    c.paint((Y>=150)&(Y<186),np.clip(.9-(Y-150)*.02+(noise(20,5,3)-.5)*.8,0,.99),hx('94b8a0 a8c8a8 c0d6b0'))
    hl=150-(n1(W,34,71)-.35)*17-(n1(W,7,72)-.5)*4; m=(Y>=hl[None,:])&(Y<164); c.paint(m,np.clip(.86-(Y-hl[None,:])*.05+(noise(7,3,73)-.5)*.7,0,.99),hx('84ac98 98bca0 accaa8 bcd4b0'))
    for x in range(176,350,4): c.leaves(x,hl[x]+1,4,2.4,10,hx('84ac98 98bca0 accaa8 c4d8b4'),r,size=1)
    for x in range(180,346,5): c.leaves(x,178+r.normal(0,2),9,6,50,hx('6c9c88 80ac90 98bc98 b4cca4'),r,size=1)
    far=hx('8ca49a a4b8a4 bccab0 d4dabc e8e8c8'); tf=hx('4c7c50 6c9858 94b464 bccc78')
    m=(Y>=163)&(X>60)&(X<430); c.paint(m,np.clip(.7-(Y-163)*.003+(noise(24,8,6)-.5)*.6,0,.99),hx('74948a 90ac98 accaa8 c4d8b4'))   # the valley floor, first, so every wall can stand on it
    cliff(c,188,-1,far,31,top=20,bottom=172,band=12,foot=True); cliff(c,322,1,far,34,top=6,bottom=172,band=12,foot=True)
    mid=hx('64807c 84988a a8b498 c8cca8 e4e0b8 f4eec8')
    cliff(c,168,-1,mid,41,top=30,bottom=188,band=15,k=.04,foot=True); mr=cliff(c,336,1,mid,44,top=-58,bottom=188,band=15,k=.05,turf=tf,foot=True)[1]
    yy=np.clip(Y-190,0,999); sc=290+np.sin(yy*.045)*(4+yy*.07)-yy*.02; m=(Y>=190)&(np.abs(X-sc)<1.4+yy*.075+(noise(6,5,61)-.5)*3)   # one winding stream
    c.paint(m,np.clip(.60+(lnoise(11,1.8,3)-.5)*.9,0,.99),hx('6caca4 88bcac a4d0b8 dcf0d0')); c.a[edge(m)]=hx('64989c')[0]
    ne=hx('4c6468 6c807c 90a08c b4b898 d4d0a8 ece4bc'); nl=cliff(c,152,-1,ne,51,top=-34,band=16,k=-.08,turf=tf)[1]   # left: one front rock from the grassy top to the ground
    nr=cliff(c,356,1,ne,54,top=50,band=16,turf=tf)[1]
    tr=hx('24483c 3c6844 5c8850 88a85c b8c878')
    # every tree is rooted a few pixels inside the wall it grows from
    for e,y,d,s in [(mr,96,-1,.9),(nl,52,1,.9),(mr,10,-1,1),(nr,150,-1,1),(nl,-27,1,1.1)]: sidetree(c,float(e[y+OY,0])-(5 if y>0 else 12)*d,y,d,r,tr,s)
    return c
def ledge(f,ytop,x1,seed,r,face=True):
    """pale stone ground with a broken edge at x1"""
    e=x1+(n1(H,12,seed)*16-8)[:,None]-np.maximum(Y-ytop-16,0)*.22; m=(X<e)&(Y>=ytop+(n1(W,30,seed+1)*4)[None,:]); u,v=persp(ytop,k=.42); b,h=vor(u/34.,v*3.4,seed)
    g=m&(Y<ytop+34); f.paint(g,np.clip(.66+(h-.5)*.22-(b<.06)*.4+(noise(14,3,seed+2)-.5)*.45,0,.999),LIM,.1)
    fc=m&~g; yy=Y+(noise(50,20,seed+3)-.5)*12; bb=(yy%21)/21; f.paint(fc,np.clip(.42-(bb>.82)*.3+(bb<.12)*.24+(noise(9,12,seed+4)-.5)*.5-(np.abs(noise(9,40,seed+6,2)-.5)<.03)*.25-(Y-ytop-34)*.0012,0,.999),LIM,.1)
    f.a[m&(np.abs(Y-ytop-34)<1)]=LIM[5]; f.a[m&(np.abs(Y-ytop-36.5)<1.6)]=LIM[0]; return e
RAGS=[hx('8c3430 c4583c e88c5c'),hx('2c5c7c 4c8ca4 8cc0c4'),hx('b08030 dcb04c f8dc84'),hx('8c8c7c c4c0a4 f0e8cc'),hx('3c6c48 6c9c54 a8c470')]
def rag(f,x,y,L,q,w=3):
    for t in range(L):
        u=t/L; xx=x+sway(x*3+t*4,3.5)*u+u*3; 
        for k in range(w): f.px(xx+k,y+t,q[min(2,int(2.6-k*.9+math.sin(t*.8+TH[0])*.5))])
def wallfoot(f,y):
    "blocks that broke off the near wall lie where it meets the stone ground"
    r=np.random.default_rng(12); f.shift((X<186)&(Y<y+5+(n1(W,9,3)*4)[None,:]),[(LIM[i],LIM[max(i-2,0)]) for i in range(1,len(LIM))])
    for x,a in [(98,10),(112,13),(129,9),(143,12),(157,8),(168,10),(179,6),(187,4)]: rock(f,x,y+r.uniform(-2,1)+(13-a)*.3,a,a*.75,LIM,int(x)+40,shadow=LIM[0])
def d3():
    r=np.random.default_rng(4); reg=gorge(); f=layer(); ledge(f,206,272,21,r); wallfoot(f,207)
    rp=hx('2a2e2c 5c5440 948058 c8ac74 f0dca0'); sw=sway(0,1.5)
    # bridge: deck and hand ropes hang from two posts and run out of the picture
    yd=lambda x: 222+30*4*((x-262)/280.)*(1-(x-262)/280.)*.7+sw*math.sin(max(0,min(1,(x-262)/280.))*math.pi)
    for off,yy in ((-8,-3),(0,0)):
        pass
    for x in range(266,486,7):
        y=yd(x); w=5; m=f.poly([(x,y-6),(x+w,y-6),(x+w+3,y+4),(x+3,y+4)]); obj(f,m,.55+((x*7)%5-2)*.08-(Y-y)*.03,WOOD,out=False); f.line(x+w,y-6,x+w+3,y+3,WOOD[1]); f.a[OY+int(y)+4:OY+int(y)+7,x+3:x+w+4]=WOOD[1]
    for x in range(262,482):
        y=yd(x); f.px(x,y-7,rp[2]); f.px(x+3,y+4,rp[1]); f.px(x,y-39+((x-262)*.02),rp[2+(x//2)%2]); f.px(x,y-38+((x-262)*.02),rp[1]); f.px(x+4,y-30,rp[3-(x//2)%2]); f.px(x+4,y-29,rp[0])
        if (x-262)%22==8: f.line(x,y-38,x,y-7,rp[2]); f.line(x+4,y-29,x+6,y+3,rp[1])
    post(f,264,164,216,8,3); post(f,272,172,228,9,4); f.rope(259,176,270,180,RP_,3,tw=4)
    for k,x in enumerate(range(280,480,11)): rag(f,x,yd(x)-(38 if k%2 else 29),int(10+(k*7)%9),RAGS[(k*3)%5])
    rag(f,268,176,17,RAGS[0],4); rag(f,262,170,13,RAGS[2])
    for x,y,a in [(28,222,18),(70,206,9)]: rock(f,x,y,a,a*.7,LIM,int(x)+2,shadow=LIM[0])
    for x,y in [(196,214),(10,214),(88,214),(248,212)]: f.grass(range(x-9,x+10),lambda z:y+r.integers(-1,3),11,hx('24483c 3c6844 6c9450 a8b85c dcd880'),r,.8,3)
    for k in range(6): clump(f,20+k*40-(k%2)*9,250+(k*37)%60,14,5,hx('24483c 3c6844 5c8850 88a85c b8c878'),r)
    return dict(gorge=reg,bridge=f)
RP_=hx('2a2e2c 5c5440 948058 c8ac74 f0dca0')
SKY4=hx('4c8ca0 78a8a8 a4bca4 ccc898 ecd494 f8e0a0')
def sky4(): c=C(); c.paint(np.ones((H,W),bool),np.clip((Y+120)/290.,0,.999),SKY4,.4); return c
def fish(f,x,y,s,d=1):
    m=(((X-x)/(11*s))**2+((Y-y)/(4.6*s))**2<1)|((np.abs(X-(x-d*13*s))<3.4*s)&(np.abs(Y-y)<1+np.abs(X-(x-d*10*s))*.9)); e=edge(m); f.a[e]=LIM[0]; f.a[np.roll(e,1,0)&~e]=LIM[5]
    f.a[ell(x+d*6*s,y-1,1.3,1.3)]=LIM[0]
    for k in (-3,1): f.a[(np.abs((X-x-k*s)-np.abs(Y-y)*.4*d)<.7)&(np.abs(Y-y)<3*s)]=LIM[1]
def d4():
    r=np.random.default_rng(9); reg=grade(gorge(),*LATE); f=layer(); tr=hx('24483c 3c6844 5c8850 88a85c b8c878')
    # worn steps, highest at the back right
    for k,(y,x0,h) in enumerate([(108,352,26),(130,318,26),(152,286,24),(172,252,22),(190,226,20)]):
        e=x0+(n1(H,9,k+3)*10)[:,None]-((X-x0)<14)*0; rnd=np.clip(14-(X-e),0,14)**2*.045; topy=y+rnd+(n1(W,40,k)*5)[None,:]
        m=(X>e)&(Y>=topy)&(Y<y+h+12); t=Y-topy; fl=noise(4,22,40+k,2)
        f.paint(m,np.clip(.86-(t>6)*.30+(fl-.5)*.42-(t>h-3)*.15-np.clip((X-400)/200.,0,.2),0,.999),LIM,.1); f.a[m&(t<1.2)]=LIM[5]; f.a[m&(np.abs(t-6)<.9)]=LIM[2]
    f2=layer(); ledge(f2,208,900,27,r); wallfoot(f2,209); over(f,f2)
    # lowest step: face with the old fish carvings
    m=(Y>=236)&(Y<268); 
    for k,x in enumerate(range(24,480,46)): fish(f,x+(k%2)*5,256+(k%2)*3,1.25,1 if k%3 else -1)
    m=Y>=274; u,v=persp(262,k=.5); b,h=vor(u/40.,v*3,8); f.paint(m,np.clip(.56+(h-.5)*.2-(b<.05)*.4+(noise(16,4,19)-.5)*.4,0,.99),LIM,.1); f.a[(Y>=274)&(Y<276)]=LIM[5]
    # the last trickle, step to step, ending in a thin pool
    wt=hx('4c98a0 7cc0b8 b4e0d0 ecfcec')
    for y0,y1,x in [(114,136,372),(136,157,340),(157,177,308),(177,195,282),(195,214,262)]:
        for y in range(y0,y1+1):
            hi=(y-round(TH[0]/(2*math.pi)*16))%8<3
            for q in range(4): f.px(x+q+(y-y0)*.12,y,wt[[1,3 if hi else 2,2,0][q]])
        n=x-30 if y1<214 else x-20
        for q in range(n,x+5): f.px(q,y1+1,wt[3 if (q+round(TH[0]/(2*math.pi)*16))%8<3 else 2]); f.px(q,y1+2,wt[1]); f.px(q,y1+3,wt[0]) if q%5 else None
    e=((X-250)/34.)**2+((Y-220)/3.)**2+(noise(9,2,5)-.5)<1; f.paint(e,np.clip(.55+(lnoise(9,1.4,6)-.5)*.9,0,.99),wt)
    for x,y in [(300,170),(330,148),(420,120),(395,186),(60,208),(110,206),(20,214)]: clump(f,x,y,12,5,tr,r,.8)
    for x,y,a in [(60,212,16),(100,216,10),(20,226,20),(438,214,14)]: rock(f,x,y,a,a*.7,LIM,int(x)+9,shadow=LIM[0])
    # lizard basking on the step edge
    lx=308+(2 if 1.5<TH[0]<4 else 0); g=hx('28443c 5c8c4c a8c464')
    for q in range(13): f.px(lx+q,212+math.sin(q*.6)*1,g[1]); f.px(lx+q,213+math.sin(q*.6)*1,g[0])
    f.a[OY+210:OY+213,lx+12:lx+16]=g[2]; f.px(lx+15,210,g[0]); f.px(lx+4,215,g[0]); f.px(lx+9,215,g[0])
    return dict(gorge=reg,steps=grade(f,'2c3450','c89868','fff4c4',.16))
# ---------- region 3: the high heath
SKYH=hx('4c88a0 6ca4ac 90bcb4 b4d0bc d4e0c4 ecead0'); CLH=hx('88a4a8 acc0b8 ccd4c4 e8e8d4 fcf8e8')
SKYE=hx('1c3050 2c4c64 4c707c 7c9490 bcb488 ecc880 f8dc9c')
def skye(): c=C(); c.paint(np.ones((H,W),bool),np.clip((Y+120)/280.,0,.999),SKYE,.4); return c
def sky3(): c=C(); c.paint(np.ones((H,W),bool),np.clip((Y+120)/268.,0,.999),SKYH,.4); return c
def heath():
    r=np.random.default_rng(12); c=layer(); peak(c,262,170,176,186,hx('54707c 6c8890 88a09c a4b4a4 c4c8b0 e0dcc0 f4eed4'),5,SNO[1:])
    for i,(b,a,s,rp) in enumerate([(152,14,90,hx('6c7074 84807c a4908c')),(164,14,70,hx('5c4c54 7c5858 a06c60 bc8c70')),(178,12,80,hx('44323c 683c40 904c44 b46c50 d09464'))]):
        h=b-(n1(W,s,120+i)-.5)*a*2; m=Y>=h[None,:]; c.paint(m,np.clip(.72-(Y-h[None,:])*.012+(noise(12-i*2,3,130+i)-.5)*.95,0,.999),rp,.15)
        for k in range(10+i*6): x=int(r.integers(0,480)); rock(c,x,h[x]+r.uniform(4,12),3+i*2,2+i*1.3,ROK[1:],int(x)+i,ext=.05)
    return c
def birch(f,x,yb,h,lean,seed,r,w=9,crown=True):
    e=n1(H,30,seed)*6-3; t=np.clip((yb-Y)/h,0,1); cx=x+lean*t**1.6+e[:,None]*t; hw=(w/2)*(1-t*.62)+np.clip((Y-yb+7)/7.,0,1)*2.5; m=(np.abs(X-cx)<hw)&(Y<=yb)&(Y>yb-h); u=(X-cx)/hw
    mk=(noise(5,3,seed+2,2)>.66); obj(f,m,.72-u*.36-mk*.6+(noise(3,9,seed+4)-.5)*.2,BIR)
    if crown:
        for k in range(7):
            q=.5+k*.075; bx=x+lean*q**1.6; by=yb-h*q; d=1 if k%3 else -1; L=26-k*1.5
            for z in range(int(L)): f.px(bx+d*z+z*z*.01,by-z*.45,BIR[1] if z<8 else BIR[0])
            for z in range(3): clump(f,bx+d*L*(.5+z*.3)+6,by-L*.4-z*2,11,6,LEF,r,1.8,1.9)
        for z in range(5): clump(f,x+lean+4+z*7,yb-h+z*4-4,13,7,LEF,r,2,2.0)
def heather(f,ys,r,keep=None,ramp=HEA,sw=1.6):
    for y in ys:
        for x in range(0,W,2):
            if keep is not None and keep(x,y): continue
            if r.random()<.62:
                hh=r.uniform(4,9)+(y-200)*.03; l=r.normal(2,1.4)+sway(x+y*.6,sw); i=int(r.integers(0,3))
                for q in range(int(hh)): t=q/hh; f.px(x+l*t*t,y-q,ramp[min(int(i+t*3.2),5)])
                f.px(x+l+1,y-hh+1,ramp[min(i+3,5)])
def d5():
    r=np.random.default_rng(14); reg=heath(); f=layer(); soil(f,196+(n1(W,40,6)*8)[None,:],HEA,15,amt=.7,base=.42)
    heather(f,range(198,372,5),r,lambda x,y:abs(y-226)<13)
    m=np.abs(Y-226-(n1(W,60,7)*8-4)[None,:])<13; u,v=persp(196,k=.5); b,h=vor(u/11.,v*12,17); f.paint(m,np.clip(.55+(h-.5)*.45-(b<.13)*.5+(noise(6,3,3)-.5)*.3,0,.99),ROK[:],.1)
    heather(f,[212,240],r)
    for x,y,a in [(130,214,12),(18,210,20),(376,212,18),(280,252,9),(448,246,22),(100,262,15)]: rock(f,x,y,a,a*.7,ROK,int(x),shadow=HEA[0])
    birch(f,262,211,150,62,3,r,10); birch(f,290,213,176,74,4,r,12); birch(f,392,210,130,54,6,r,9); birch(f,2,212,190,60,9,r,12); f.grass(list(range(252,273))+list(range(279,302)),lambda x:215+r.integers(-1,2),8,HEA[1:],r,.8,2,1.6)
    return dict(heath=reg,birches=f)
def sky6():
    c=C(); rp=hx('243c64 34547c 507494 7894a4 a8a89c e8a868 f8c878'); c.paint(np.ones((H,W),bool),np.clip(((Y+120)/262.)**1.2,0,.999),rp,.4); return c
def d6():
    r=np.random.default_rng(16); reg=grade(heath(),*DUSK); f=layer(); hh=hx('1c2038 302c44 4c3850 6c4854 8c6460 b48c74'); soil(f,196+(n1(W,40,6)*8)[None,:],hh,15,amt=.6,base=.42)
    sn=noise(44,9,71,3); m=(Y>200)&(sn>.52); dp=(sn-.52)/.2
    heather(f,range(198,372,6),r,lambda x,y:sn[min(int(y)+OY,H-1),x]>.5,hh,1.2)
    f.paint(m,np.clip(.40+dp*.55-(Y-200)*.0008+(noise(20,3,5)-.5)*.3,0,.99),SNO,.15); f.a[m&~np.roll(m,-1,0)]=SNO[0]
    # the drag mark: one wide smooth trough across the snow, towards the mountain
    c0=222+(X-190)*-.0+(n1(W,80,9)*8-4)[None,:]+16; d=np.abs(Y-c0); tr=(d<8); f.shift(tr,[(SNO[i],SNO[max(i-1,0)]) for i in range(1,5)]+[(hh[i],hh[max(i-1,0)]) for i in range(1,6)]); f.a[(np.abs(d-8)<1)&(Y<c0)&m]=SNO[0]; f.a[(np.abs(d-9)<1.2)&(Y>c0)&m]=SNO[4]
    st=hx('1c2840 344460 58708c 8498a8 b8bcb4 f0c898')
    for k,(x,y,s) in enumerate([(246,212,1.0),(266,204,.82),(280,197,.68),(289.5,191,.56),(296,186,.46),(301,182,.38),(123,220,1.15),(38,236,1.4)]):
        w,h=9*s,30*s; e=(np.abs(X-x+(Y-y)*.06*(-1)**k)<w*(.75+.25*np.clip((Y-y+h)/h,0,1)))&(Y>y-h+np.abs(X-x)*.35)&(Y<y+2); f.a[ell(x+5*s,y+2,w*1.5,2.6*s+.6)]=hh[0]; obj(f,e,.56-(X-x)/w*.3+(noise(5,6,k+80)-.5)*.5,st); f.a[e&(Y<y-h+4+np.abs(X-x)*.35)]=SNO[4]
    for x,y,a in [(400,212,22),(150,212,9),(444,240,26),(76,212,13),(284,262,12)]: rock(f,x,y,a,a*.7,st,int(x),shadow=hh[0]); g=ell(x-a*.1,y-a*.5,a*.75,a*.25); f.a[g&(noise(5,3,int(x))>.4)]=SNO[4]
    return dict(heath=reg,snowground=f)
# ---------- rest: the hanging camp
def camp():
    r=np.random.default_rng(33); f=layer(); gr=hx('101c2c 1a2c34 2c443c 4c5c40 847c44 c8a450'); FX,FY=292,214; T=TH[0]; fl=1+.06*math.sin(3*T); g=np.exp(-np.hypot(X-FX,(Y-FY)*1.7)/40.)*fl
    e=n1(W,30,4)*7; m=Y>=202+e[None,:]; f.paint(m,np.clip(.30+(noise(17,4,5)-.5)*.45+g*.6,0,.999),gr,.2)
    for y in range(204,372,5):
        for x in range(W):
            if r.random()>.45 or (abs(x-FX)<24 and abs(y-222)<6): continue
            hh=r.uniform(4,10)+(y-200)*.03; l=r.normal(0,2)+sway(x+y,1.3); i=int(np.clip(g[min(y+OY,H-1),x]*3.6+r.uniform(0,1.8),0,4))
            for q in range(int(hh)): t=q/hh; f.px(x+l*t*t,y-q,gr[min(i+(t>.6),5)])
    br=hx('1c2438 404a5c 7c7c7c b4a88c e4cc98 fcecc0'); global BIR; keep=BIR; BIR=br; lf=hx('16242c 263c34 48542f 847434 c8a044')
    def tree(x,s,w):
        t=np.clip((214-Y)/330.,0,1); cx=x+(n1(H,60,s)*14-7)[:,None]*t; hw=w/2*(1-t*.35)+np.clip((Y-206)/8.,0,1)*3; m=(np.abs(X-cx)<hw)&(Y<=214); u=(X-cx)/hw; d=1 if x<FX else -1
        obj(f,m,.42+u*.26*d-(noise(5,3,s+2,2)>.66)*.4+np.exp(-np.abs(Y-190)/50.)*.22+(noise(3,9,s+4)-.5)*.2,br)
    tree(150,3,13); tree(262,5,12); tree(424,7,16); tree(44,8,18)
    for x,y in [(150,-70),(180,-90),(120,-84),(262,-66),(230,-94),(300,-80),(336,-100),(420,-70),(460,-90),(380,-96),(40,-74),(80,-98),(10,-90),(424,10),(456,24),(20,16),(52,0)]: f.leaves(x,y,32,15,470,lf,r,size=3,sw=1)
    # leaf-woven roof on a ridge line, sagging hammock below
    rp=hx('2a2434 5c4a40 947450 c8a064 f0d088'); f.rope(150,88,262,86,rp,2,sag=3,tw=5)
    xm=206; ry=90+3*(1-((X-xm)/56.)**2); wd=np.abs(X-xm)<50+(Y-ry)*.25; m=wd&(Y>=ry-2)&(Y<ry+24+samp(N1,X*1.0,0*X+4)*7+sway(3,1)); row=np.floor((Y-ry)/6.); lx=((X+row*4)%8)/8.; ly=((Y-ry)%6)/6.; lc=(np.abs(lx-.5)<.5*(1-ly*.8))
    obj(f,m,.40+(samp(N2,X+row*50,row*7)-.5)*.5+lc*.18-ly*.2+(X-xm)/260.-(np.abs(lx-.5)<.07)*.18,hx('16282c 28443a 446044 6c7c44 a89c50 dcc468'))
    s=sway(10,1.4); y0=lambda x:150+34*(1-((x-206)/52.)**2)**.8 if abs(x-206)<52 else 150
    for k in range(5): f.line(156,132,166+k*3,152+k*2,rp[2]); f.line(257,130,246-k*3,152+k*2,rp[3])
    t=np.clip(1-((X-206-s)/46.)**2,0,1); top=150+20*t**.8; bot=152+36*t**.7; m=(np.abs(X-206-s)<46)&(Y>=top)&(Y<bot); st=(np.floor((X-206-s)/7.)%2)
    obj(f,m,.42+(Y-top)/90.+(X-206)/170.+st*.16-((Y-top)<2)*-.2+(noise(5,8,9)-.5)*.2,hx('2c2438 5c3440 944c44 c87c50 ecb870'))
    # clay stove with a pot: the one warm light
    f.a[ell(FX,FY+8,19,4)]=gr[0]; m=(np.abs(X-FX)<13-np.abs(Y-FY)*.25)&(Y>FY-13)&(Y<FY+9); obj(f,m,.55-np.abs(X-FX)/40.+(noise(5,5,2)-.5)*.3,hx('341c28 683430 a05438 cc7c48 ecac68'))
    m=ell(FX,FY+1,6.5,6)&(Y<FY+5); f.paint(m,np.clip(.95-np.hypot(X-FX,Y-FY-2)*.09+(lnoise(3,3,5)-.5)*.8,0,.99),hx('a82c24 dc5c24 f49c38 fcd45c fff4b8')); f.a[edge(m)]=hx('341c28')[0]
    m=ell(FX,FY-18,11,7)&(Y>FY-22); obj(f,m,.42-(Y-FY+18)*-.05-(X-FX)/60.,hx('14182a 2c3444 4c5860 7c8480 b8b090')); f.a[rect(FX-12,FY-23,FX+13,FY-21)]=hx('7c8480')[0]
    for k in range(9):   # steam
        p=(k/9.+T/(2*math.pi))%1; xx=FX+math.sin(p*7+k)*4*p+p*5; yy=FY-26-p*34; sz=1+int(p*2.4); q=ell(xx,yy,sz+.6,sz+.2); 
        if p<.85: f.a[q]=hx('a8a890 88908c 68787c')[int(p*3)]
    # bow against the tree, boots beside it, quiver and bowl
    for q in range(62): t=q/62.; f.px(272+6*math.sin(t*math.pi)-t*5,214-q,WOOD[4]); f.px(273+6*math.sin(t*math.pi)-t*5,214-q,WOOD[1]); f.px(272-t*5,214-q,rp[4] if q%2 else rp[3])
    f.a[ell(320,217,13,2.2)]=gr[0]
    for x in (311,320): m=rect(x,202,x+6,217)|ell(x+6,214.5,5.5,3.2)&(Y<218); obj(f,m,.5-(X-x)/22.+.1,hx('2c1c24 6c4430 a87044 dca460 f8d890'))
    m=f.poly([(159,186),(167,184),(170,215),(161,215)]); f.a[ell(166,215,9,2)]=gr[0]; obj(f,m,.5+(X-163)/20.,hx('241c24 4c3430 7c5438 b4844c e0b86c'))
    for k in range(4): f.line(161+k*2,186,159+k*2.4,174-k%2*3,RAGS[k][2])
    BIR=keep; return f
SC={
 'elf-day2':dict(title='The stranded boats',mist=1,frame=d2),
 'elf-day3':dict(title='The rope bridge',sky=sky2,clouds=[(lambda:cloudtile(0,CLO,[(262,20,60,26,70,3),(60,-30,60,20,60,8),(420,-60,60,20,50,9)],(-.55,-.75)),1.6)],frame=d3),
 'elf-day4':dict(title='The dry waterfall',sky=sky4,clouds=[(lambda:grade(cloudtile(0,CLO,[(262,0,60,26,70,3),(60,-50,60,20,60,8)],(-.55,-.75)),*LATE),1.2)],frame=d4),
 'elf-day5':dict(title='The bent birches',sky=sky3,clouds=[(lambda:cloudtile(0,CLH,[(90,40,90,30,90,5),(340,56,100,34,110,6)],(-.55,-.75)),6),(lambda:cloudtile(0,CLH,[(200,-20,110,36,120,7),(440,-56,70,24,60,8)],(-.55,-.75)),10)],frame=d5,leaves=[(x,y,34+i*3,3+i%3*2) for i,(x,y) in enumerate([(20,120),(150,200),(260,60),(330,260),(420,150),(80,300),(210,20)])]),
 'elf-day6':dict(title='The last snow',sky=sky6,clouds=[(lambda:grade(cloudtile(0,CLH,[(120,70,90,16,150,5),(380,96,100,14,150,6),(250,-30,80,24,170,4)],(.5,.6)),'2c3c60','806c80','f8b078',.7,.85),1.4)],frame=d6,snow=90),
 'elf-rest1':dict(title='Hanging camp, flooded wood',mist=2,frame=lambda:dict(forest=grade(elf1.region(),*EVE),camp=camp())),
 'elf-rest2':dict(title='Hanging camp, gorge',sky=skye,clouds=[(lambda:grade(cloudtile(0,CLO,[(262,20,60,26,70,3),(60,-30,60,20,60,8)],(-.55,-.75)),'384c68','a87c64','fcc880',.75,.95),1)],frame=lambda:dict(gorge=grade(gorge(),*EVE),camp=camp())),
 'elf-rest3':dict(title='Hanging camp, high heath',sky=skye,clouds=[(lambda:grade(cloudtile(0,CLH,[(90,40,90,30,90,5),(340,56,100,34,110,6)],(.5,.6)),'384c68','a87c64','fcc880',.75,.95),1.6)],frame=lambda:dict(heath=grade(heath(),*EVE),camp=camp())),
}
