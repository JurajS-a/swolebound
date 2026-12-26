"""Pirate day 7, the tide shelf in front of an old galleon at anchor. Same layers and format as hall.py, for the upright phone strip."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'scenekit'))
from kit import *
ROCK=hx('141c2a 243040 3a4850 586460 84847a b4a890 e0d0a8'); WOOD=hx('1c1420 3c2428 643830 8c5438 b88048 dcac64 f6d890'); SEA=hx('0c3448 124a5a 1c6468 34847a 6cac8c c0cc8c fce8a4'); PEAK=hx('5c6c78 747c80 948c84 b8a08c'); SAIL=hx('6c5c58 9c8870 ccb48c ecd8ac fcf0d0'); GOLD=hx('5b3021 935a26 c78b32 ebbd55 fbe79a'); WEED=hx('14282c 28483c 4c6c40 8c8c48')
def sky():
    c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/285.,0,1)-(X-240)/1600.,0,.999),hx('2c5468 3c6c78 5c8884 88a48c b8bc94 e0cc98 f8dca4 fcecbc'),.45); return c
def clouds(k): return cloudtile(0,hx('4c6470 6c7878 9c887c d0a07c f4cc94'),[[(40,86,90,30,120,3),(210,104,90,22,110,4),(400,90,90,32,120,5)],[(120,-34,120,36,150,7),(320,-50,110,34,150,8),(460,-26,90,28,110,9)]][k],(-.8,-.2),.3)
WL=177   # the waterline of the ship, in scene y; the shore starts near y 203, so there is always open water between
def smoke(f):
    "the column over the far volcano, leaning away from the ship"
    P=[]; t=TH[0]/(2*math.pi)
    for k in range(24): u=(k+t)/24.; x=306+u*58+6*math.sin(u*5); y=104-u*206; P.append((x+3*math.sin(u*31),y,5+u*19+2*math.sin(u*47)))
    P.sort(key=lambda q:q[1]); f.puffs(P,hx('5c6c74 747c80 948c84 b8a08c d8bc98'),77,(-.8,-.3),.2,-100,90)
def sheer(x): return 7.5*((x-214)/74.)**2   # the deck line and every plank rise towards both ends
def hull(f):
    """a galleon from the side, bow to the right: high stern castle, low waist, forecastle, beak and bowsprit"""
    rise=lambda x: np.interp(x,[128,163,164,188,189,240,241,270,286],[101,103,114,116,130,130,119,117,117])   # top of the planking, before the sheer
    yy=Y[:,0].astype(float); d=np.clip((WL-yy)/70.,-.2,1.2)
    aft=(143-9*d-3*np.sin(d*3))[:,None]; bow=(268+17*np.clip(d*1.4,0,1)**.6)[:,None]
    top=rise(X.astype(float))-sheer(X)*.6; q=(X>aft)&(X<bow)&(Y>=top)&(Y<WL+6); c=Y+sheer(X); g=noise(26,2,14)-.5; pl=c%5
    sh=.66+g*.42-(pl<1)*.26+(pl>=4)*.08-np.clip((Y-128)/60.,0,1)*.20-np.clip((X-250)/60.,0,1)*.22+np.clip((150-X)/30.,0,1)*.10-(((X+np.floor(c/5)*23)%41)<1)*.2
    f.paint(q,np.clip(sh,0,.99),WOOD)
    # two heavy wales, a gilded band, and the dark wet strakes above the water
    for y0,w,rp,v in [(150,2.2,WOOD,.80),(166,2.2,WOOD,.70),(139.5,1.7,GOLD,.70)]:
        t=q&(np.abs(c-y0)<w); f.paint(t,np.clip(v+g*.3-(X-150)/420.,0,.99),rp); f.a[q&(c-y0>=w)&(c-y0<w+1.2)]=WOOD[0]
    f.shift(q&(Y>WL-5+(n1(W,6,93)*4)[None,:]),[(WOOD[i],[WEED[1],WOOD[0],WOOD[1],WOOD[1],WEED[2],WOOD[2],WOOD[3]][i]) for i in range(7)])
    f.a[edge(q)&(Y<WL)]=WOOD[0]
    # stern castle: three lit cabin windows in a gilded frame, with a sill
    for k,x in enumerate((143,152,161)):
        y=111-int(sheer(x)*.6)+int(sheer(x)*.35)+6; f.a[rect(x-1,y-1,x+7,y+10)]=WOOD[0]; f.paint(rect(x,y,x+6,y+9),np.clip(.9-(Y-y)*.05,0,.99),hx('a8582c dc8c3c f4c05c fce8a0')); f.a[rect(x+3,y,x+4,y+9)|rect(x,y+4,x+6,y+5)]=WOOD[1]; f.a[rect(x-1,y+10,x+7,y+12)]=GOLD[2]; f.a[rect(x-1,y-2,x+7,y-1)]=GOLD[3]
    # five gun ports with their lids up and the muzzles showing
    for x in (176,194,212,230,248):
        y=int(154-sheer(x))-1; f.a[rect(x-1,y-1,x+9,y+8)]=WOOD[0]; f.paint(rect(x-1,y-5,x+9,y-1),np.clip(.72-(Y-y+5)*.08,0,.99),hx('4c1c24 842c2c b84834')); f.a[rect(x-1,y-2,x+9,y-1)]=WOOD[0]; f.paint(ell(x+4,y+4,2.9,2.9),np.clip(.7-(X-x)*.06-(Y-y)*.05,0,.99),hx('283038 485058 7c848c')); f.a[ell(x+4,y+4,1.3,1.3)]=WOOD[0]
    # rails with posts along every deck
    for x0,x1,h in [(131,163,8),(165,188,7),(190,240,7),(242,281,7)]:
        for x in range(x0,x1+1):
            t=rise(float(x))-sheer(x)*.6; f.px(x,t-h,WOOD[5]); f.px(x,t-h+1,WOOD[2]); f.px(x,t,WOOD[5]); f.px(x,t+1,WOOD[1])
            if (x-x0)%5<2 or x==x1: [f.px(x,t-z,WOOD[4 if (x-x0)%5==0 else 2]) for z in range(1,h-1)]
    # beak, figurehead and bowsprit
    m=f.poly([(279,128),(284,138),(300,122),(303,116),(298,117)]); obj(f,m,.55-(Y-122)/50.,WOOD); f.line(284,133,301,117,GOLD[3]); m=f.poly([(297,120),(301,110),(307,108),(309,112),(305,115),(303,121)]); obj(f,m,.72-(X-300)/22.-(Y-108)/40.,GOLD)
    thick(f,268,112,326,88,5,WOOD,.62,8)
    # stern lantern on its bracket
    thick(f,131,96,126,86,2,WOOD,.6,2,out=False); f.a[rect(122,75,130,86)]=WOOD[0]; f.paint(rect(123,77,129,85),np.clip(.95-np.abs(X-126)*.12,0,.99),hx('dc8c3c f4c05c fff0b8')); f.a[rect(121,74,131,76)]=GOLD[3]; f.a[rect(124,72,128,74)]=GOLD[2]
def sail(f,mx,y0,y1,w0,w1,k,torn=.5):
    """a square sail: laced to its yard along the whole top edge, both lower corners held by a rope"""
    t=np.clip((Y-y0)/float(y1-y0),0,1); puf=math.sin(TH[0]+k)*1.2; cx=mx+4+np.sin(t*math.pi)*(5+puf); hw=w0+(w1-w0)*t-np.sin(t*math.pi)*2.5
    foot=y1-np.sin(np.clip((X-mx-4+w1)/(2.*w1),0,1)*math.pi)*7-torn*np.clip(noise(5,900,40+k)-.52,0,1)*46+math.sin(TH[0]+k)*.8; m=(np.abs(X-cx)<hw)&(Y>=y0)&(Y<foot)
    if torn<.8: m&=~(((X-mx+w0*.35)/3.4)**2+((Y-y0-(y1-y0)*.45)/4.4)**2+(noise(4,4,k)-.5)<1)
    u=(X-cx)/hw; L=.64-u*.20+np.sin(u*8+k+t*1.5+np.sin(TH[0]+k-t*2)*.35)*.10*(.4+t)-(np.abs(t-.5)<.02)*.12-t*.06+(noise(9,14,60+k)-.5)*.22+(np.abs(np.abs(u)-.34)<.02)*-.10
    obj(f,m,L,SAIL); return m
def yard(f,mx,y,w,k):
    thick(f,mx-w,y+1,mx+w,y-1,4,WOOD,.64,k)
    for x in range(int(mx-w+3),int(mx+w-2),5): f.a[OY+int(y)-2:OY+int(y)+4,x]=SAIL[4]; f.a[OY+int(y)-2:OY+int(y)+4,x+1]=SAIL[1]
def ship():
    """everything above the water, drawn into its own picture so it can rise and sink with the swell"""
    f=layer(); RG=hx('2c2028')[0]
    M=[(158,30,103,5),(209,-44,130,7),(254,-20,119,6)]   # mizzen, main, fore: x, top, deck, width
    for a in [(209,-38,158,34),(254,-14,209,-30),(326,88,254,-14),(320,90,254,34),(158,34,131,92)]: f.line(*a,RG)
    for mx,t,b,w in M: thick(f,mx,b,mx,t,w,WOOD,.60,mx)
    for mx,b,h,w in [(158,103,46,9),(209,130,72,16),(254,119,64,13)]:   # shrouds with rungs, from the rail to the tops
        for q in (-1,-.5,.5,1): f.line(mx+q*w,b-2,mx+q*2,b-h,RG)
        for z in range(6,h-4,6): e=w*(1-z/float(h)); f.line(mx-e,b-z,mx+e,b-z,RG)
    # sails: main course and topsail, fore topsail; the fore course and the mizzen are rolled up and tied
    sail(f,209,-26,22,21,27,1,0.35); sail(f,209,36,96,30,33,2,.8); sail(f,254,-4,38,17,22,3,.5)
    yard(f,209,-27,24,11); yard(f,209,35,33,12); yard(f,254,-5,20,13)
    for mx,y,w,k in [(254,50,24,14)]:
        thick(f,mx-w,y+1,mx+w,y-1,4,WOOD,.6,k); m=(np.abs(X-mx)<w-2)&(np.abs(Y-y-4-np.abs(np.sin((X-mx)*.32))*1.5)<3.6); obj(f,m,.62-(Y-y-4)/12.+(noise(4,3,k)-.5)*.3,SAIL)
        for x in range(mx-w+5,mx+w-3,9): f.a[rect(x,y-1,x+2,y+9)]=WOOD[1]
    thick(f,136,84,176,40,4,WOOD,.6,15); 
    thick(f,139,86,175,45,6,SAIL,.62,16)   # the mizzen sail, rolled up along its slanting yard and tied
    thick(f,136,83,176,37,3,WOOD,.68,15)
    for q in range(4,46,7): t=q/47.; x,y=138+36*t,82-41*t; f.line(x-1,y-1,x+4,y+4,WOOD[1])
    for a in [(209-24,-27,209,-42),(209+24,-28,209,-42),(209-33,36,209,18),(209+33,34,209,18),(254-20,-4,254,-17),(254+20,-6,254,-17)]: f.line(*a,RG)
    for a in [(176+3,96,190,128),(246,95,236,128),(232,37,241,117),(280,37,270,116)]: f.line(*a,RG)
    # crow's nest and mast tops
    for mx,y,w in [(209,30,8),(254,44,7),(158,56,6)]: m=f.poly([(mx-w,y-6),(mx+w,y-6),(mx+w-2,y+1),(mx-w+2,y+1)]); obj(f,m,.6-(X-mx)/24.,WOOD); f.a[OY+y-6,mx-w:mx+w+1]=WOOD[5]
    # black flag with a white skull at the main mast
    for q in range(26):
        o=math.sin(q*.30-TH[0])*(q/9.); 
        for z in range(15):
            if not (q>23 and (z+q)%4<2): f.px(211+q,-44+z+o,hx('1c1c28 2c2c3c 444858')[int(np.clip(1+math.cos(q*.30-TH[0])*1.2,0,2))])
    o=round(math.sin(12*.30-TH[0])*1.3); W_=hx('ece4cc')[0]; f.a[ell(222,-38+o,3.6,3.2)|rect(220,-36+o,225,-32+o)]=W_; f.a[rect(220,-39+o,222,-37+o)|rect(223,-39+o,225,-37+o)|rect(222,-34+o,223,-32+o)]=hx('1c1c28')[0]
    hull(f); return f
def frame():
    b=layer(); smoke(b); xx=np.arange(W)
    p=np.minimum(100+np.abs(xx-306)*.98,122+np.abs(xx-338)*.7)+(n1(W,8,3)-.5)*8; p=np.where(np.abs(xx-306)<7,104+np.abs(xx-306)*.2,p); m=(Y>=p[None,:])&(Y<156); a=noise(8,22,5,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); b.paint(m,np.clip(.52+gx*2.6-(X-306)/160.,0,.999),PEAK,.1)
    f=layer(); r=np.random.default_rng(6); HZ=152
    n=lnoise(26,1.8,5,2)-.5; s=(Y>=HZ)&(Y<214); f.paint(s,np.clip(.66+n*.75-(Y-HZ)*.0075,0,.99),SEA,.12)
    # side cliffs, their feet in the water
    for sd in (-1,1):
        e=(n1(H,20,30+sd)-.5)*20+(n1(H,6,33+sd)-.5)*7; y=Y[:,0]; ed=(112-np.clip(200-y,0,300)*.10+e) if sd<0 else (334+np.clip(200-y,0,300)*.06+e); m=((X<ed[:,None]) if sd<0 else (X>ed[:,None]))&(Y>(24 if sd<0 else 40)+(n1(W,12,9+sd)*26)[None,:])&(Y<198+(n1(W,7,19)*5)[None,:]); a=noise(9,34,40+sd,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); f.paint(m,np.clip((.32 if sd<0 else .46)+gx*3-((Y+(noise(40,9,44)-.5)*12)%19<1.5)*.16,0,.999),ROCK,.12); f.a[edge(m)&(Y>30)&(Y<196)]=ROCK[0]
        w=np.roll(m,2,0)&~m&(Y>190); f.a[w]=SEA[6]
    # the ship lies at anchor: its picture mirrored in the water first, then the hull, then the swell breaking along it
    bob=round(.9*math.sin(TH[0])); q=ship(); q.a=np.roll(q.a,bob,0); q.a[OY+WL+3:]=layer().a[0,0]; wl=WL
    reflect(f,q,wl,SEA,9,amp=.30,dim=.62,bias=-.08); f.shift((np.abs(X-207+(lnoise(30,1.6,12)-.5)*16)<61-(Y-wl)*.5)&(Y>=wl)&(Y<wl+9+(lnoise(12,900,8)*7)),[(SEA[i],SEA[max(i-2,0)]) for i in range(1,7)])
    q.a[OY+wl:]=layer().a[0,0]; over(f,q)
    e=wl+(lnoise(9,900,94)-.5)*3; k=lnoise(7,2,96); fo=(np.abs(Y-e)<1.2)&(X>140)&(X<272); f.a[fo]=SEA[5]; f.a[fo&(k>.45)]=SEA[6]; f.a[(np.abs(Y-e-3.4)<.7)&(X>146)&(X<266)&(k>.55)]=SEA[4]
    for z in range(48):   # the anchor chain, from the bow down into the water
        x=273+z*.34; f.a[OY+130+z,int(x)-1:int(x)+2]=ROCK[0]; f.a[OY+130+z,int(x)-(z%4<2):int(x)+1]=ROCK[5 if z%4<2 else 3]
    f.a[ell(288,wl+1,5,1.2)]=SEA[6]
    # low waves that run up to the shore
    for k in range(3):
        ph=(k/3.+TH[0]/(2*math.pi))%1; y=184+ph*20; w=(np.abs(Y-y-1.8*np.sin(xx/17.+k*2)[None,:])<.5+ph*1.1)&(noise(13,2,60+k)>.46)&(Y<212)&(Y>wl+5); f.a[w]=SEA[6 if ph>.4 else 5]
    # the shelf: black rock laid bare by the tide, with pools
    top=204+(n1(W,14,71)*7)[None,:]; m=Y>=top; u,v=persp(198,240,k=.42); bd,hh=vor(u/26.,v*5.2,5); f.paint(m,np.clip(.40+(hh-.5)*.34-(bd<.09)*.34+(bd>.45)*.08+(noise(14,4,72)-.5)*.5+(Y-top<3)*.34,0,.99),ROCK,.12); f.a[m&(Y-top<1)]=ROCK[6]
    for x,y,a,b_ in [(176,252,38,8),(306,262,44,9),(238,300,60,11),(140,228,20,4),(338,232,18,4),(130,300,40,9),(370,290,50,10)]:
        d=((X-x)/a)**2+((Y-y)/b_)**2+(noise(11,4,int(x))-.5)*.7; w=d<1; f.a[(d<1.22)&~w]=ROCK[1]; f.paint(w,np.clip(.80-(Y-y+b_)/b_*.17+(lnoise(18,1.6,int(y),2)-.5)*.6,0,.99),SEA,.1); f.a[w&~np.roll(w,1,0)]=ROCK[0]
        for k in range(3): xx_=x-a*.4+k*a*.4+3*math.sin(TH[0]+k*2); s_=(np.abs(X-xx_)<5)&(np.abs(Y-y-(k-1)*b_*.4)<.6)&w; f.a[s_]=SEA[6]
    for x,y,a in [(148,214,9),(336,216,10),(158,220,5),(326,222,6),(110,226,14),(376,230,16),(330,284,6),(148,276,7)]: rock(f,x,y,a,a*.7,ROCK,int(x),shadow=ROCK[0]); [f.px(x+r.integers(-a//2,a//2+1),y-a*.3+r.integers(-1,3),ROCK[6]) for _ in range(a//2)]
    for x,y in [(152,232),(328,242),(216,208),(300,224),(190,286),(318,300),(150,308),(280,280)]:
        for k in range(16): a=x+r.normal(0,6); f.a[OY+int(y+r.normal(0,1.6)):OY+int(y+r.normal(0,1.6))+2,int(a):int(a)+3]=WEED[int(r.integers(1,4))]
    f.a[m&(Y-top>=1)&(Y-top<4)&(noise(9,3,88)>.5)]=ROCK[1]; w=(Y<top)&(Y>=top-2.2+1.2*math.sin(TH[0])); f.a[w]=SEA[6]; f.a[(Y<top-2.2+1.2*math.sin(TH[0]))&(Y>=top-5)&(noise(10,2,89)>.5)]=SEA[4]   # surf along the edge of the shelf
    d=Y>296; f.shift(d,[(ROCK[i],ROCK[max(i-1,0)]) for i in range(1,7)])
    return dict(back=b,front=f)
TITLE='The tide shelf'; CLS='pirate'; SHADE=[(ROCK,2,0),(SEA,2,0)]; DRIFT='gull'
