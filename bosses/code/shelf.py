"""Pirate day 7, the tide shelf in front of a broken galleon. Same layers and format as hall.py, for the upright phone strip."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'scenekit'))
from kit import *
ROCK=hx('141c2a 243040 3a4850 586460 84847a b4a890 e0d0a8'); WOOD=hx('1c1420 3c2428 643830 8c5438 b88048 dcac64 f6d890'); SEA=hx('0c3448 124a5a 1c6468 34847a 6cac8c c0cc8c fce8a4'); PEAK=hx('5c6c78 747c80 948c84 b8a08c'); SAIL=hx('6c5c58 9c8870 ccb48c ecd8ac fcf0d0'); GOLD=hx('5b3021 935a26 c78b32 ebbd55 fbe79a'); WEED=hx('14282c 28483c 4c6c40 8c8c48')
def sky():
    c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/285.,0,1)-(X-240)/1600.,0,.999),hx('2c5468 3c6c78 5c8884 88a48c b8bc94 e0cc98 f8dca4 fcecbc'),.45); return c
def clouds(k): return cloudtile(0,hx('4c6470 6c7878 9c887c d0a07c f4cc94'),[[(40,86,90,30,120,3),(210,104,90,22,110,4),(400,90,90,32,120,5)],[(120,-34,120,36,150,7),(320,-50,110,34,150,8),(460,-26,90,28,110,9)]][k],(-.8,-.2),.3)
def smoke(f):
    "the column over the twin peaks, leaning with the wind"
    P=[]; t=TH[0]/(2*math.pi)
    for k in range(26): u=(k+t)/26.; x=320-u*92-14*math.sin(u*5); y=94-u*196; P.append((x+4*math.sin(u*31),y,7+u*21+2*math.sin(u*47)))
    P.sort(key=lambda q:q[1]); f.puffs(P,hx('3c4c5c 545c68 746c70 9c8078 c89c80'),77,(-.8,-.3),.2,-100,90)
def frame():
    b=layer(); smoke(b); xx=np.arange(W)
    p=np.minimum(92+np.abs(xx-322)*.95,112+np.abs(xx-262)*.8)+(n1(W,8,3)-.5)*9; p=np.where(np.abs(xx-322)<9,98+np.abs(xx-322)*.2,p); m=(Y>=p[None,:])&(Y<182); a=noise(9,26,5,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); b.paint(m,np.clip(.48+gx*2.8-(X-300)/500.,0,.999),PEAK,.1)
    f=layer(); r=np.random.default_rng(6)
    n=lnoise(26,1.8,5,2)-.5; s=(Y>=178)&(Y<214); f.paint(s,np.clip(.52+n*.8-(Y-178)*.004-(X-240)/900.,0,.99),SEA,.12)
    for k in range(3): # breakers rolling in behind the shelf
        ph=(k/3.+TH[0]/(2*math.pi))%1; y=182+ph*22; w=(np.abs(Y-y-2.2*np.sin(xx/17.+k*2)[None,:])<.6+ph*1.3)&(noise(13,2,60+k)>.42)&(Y<212); f.a[w]=SEA[6]; f.a[np.roll(w,1,0)&~w&(Y<212)&(Y>=179)]=SEA[2]
    # side cliffs
    for sd in (-1,1):
        e=(n1(H,20,30+sd)-.5)*22+(n1(H,6,33+sd)-.5)*7; y=Y[:,0]; ed=(150-np.clip(200-y,0,300)*.10+e) if sd<0 else (330+np.clip(200-y,0,300)*.05+e); m=((X<ed[:,None]) if sd<0 else (X>ed[:,None]))&(Y>(24 if sd<0 else 40)+(n1(W,12,9+sd)*26)[None,:])&(Y<216); a=noise(9,34,40+sd,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); f.paint(m,np.clip((.32 if sd<0 else .46)+gx*3-((Y+(noise(40,9,44)-.5)*12)%19<1.5)*.16,0,.999),ROCK,.12); f.a[edge(m)&(Y>30)]=ROCK[0]
    # the front half of a galleon, broken open towards us
    q=f.poly([(136,196),(140,150),(133,124),(150,112),(182,120),(222,122),(262,114),(284,128),(276,150),(268,176),(250,198)]); g=noise(30,2,14)-.5; c=(Y+(X-200)**2*.0016); pl=(c%8); f.paint(q,np.clip(.46+g*.5-(pl<1.2)*.32+(pl>6.4)*.12-(X-200)/420.,0,.99),WOOD); f.a[edge(q)]=WOOD[0]
    for y0 in (132,): t=q&(np.abs(c-y0-6)<3.4); f.paint(t,np.clip(.72+g*.3-(X-200)/420.,0,.99),GOLD)
    hole=f.poly([(196,198),(192,176),(200,164),(196,152),(210,146),(222,150),(236,146),(246,160),(240,174),(248,198)]); f.a[hole]=WOOD[0]
    for k,x in enumerate((204,215,226,237)): thick(f,x,198,x+(k-1.5)*3,152+abs(k-1.5)*3,3,WOOD,.42,k+50)
    for x in (152,170): w=rect(x,142,x+10,151); f.a[w]=WOOD[0]; f.paint(rect(x-1,139,x+11,142),.8,WOOD)
    # masts, yards and what is left of the sails
    thick(f,206,122,192,-46,7,WOOD,.6,3); thick(f,156,114,138,18,5,WOOD,.55,4); thick(f,142,-18,246,-6,4,WOOD,.62,5); thick(f,160,50,236,60,4,WOOD,.6,6); thick(f,133,124,108,98,5,WOOD,.6,7)
    for i in range(78): # torn sail between the yards
        u=i/78.; x=154+i; y0=-15+i*.115; l=62*(1-.25*math.sin(u*3.14))-(18*abs(math.sin(i*.37))+ (26 if 40<i<56 else 0))
        for j in range(int(l)):
            t=j/62.; dx=round((2.4*math.sin(TH[0]-t*2.4+u*3))*math.sin(t*2.6)); fo=math.sin(u*9+math.sin(TH[0]-t*3)*.8+t)*.5; v=.60+fo*.34-t*.10
            if (i-14)**2+(j-22)**2<20: continue
            [f.px(x+dx+z,y0+j+2,SAIL[int(np.clip(v,0,.999)*5)]) for z in (0,1)]
    for a in [(192,-44,138,20),(192,-44,268,116),(206,60,280,122),(138,20,112,98)]: f.line(*a,WOOD[1],3)
    # the shelf: black rock laid bare by the tide, with pools
    top=204+(n1(W,14,71)*7)[None,:]; m=Y>=top; u,v=persp(198,240,k=.42); bd,hh=vor(u/26.,v*5.2,5); f.paint(m,np.clip(.40+(hh-.5)*.34-(bd<.09)*.34+(bd>.45)*.08+(noise(14,4,72)-.5)*.5+(Y-top<3)*.34,0,.99),ROCK,.12); f.a[m&(Y-top<1)]=ROCK[6]
    for x,y,a,b_ in [(176,252,38,8),(306,262,44,9),(238,300,60,11),(140,228,20,4),(338,232,18,4),(130,300,40,9),(370,290,50,10)]:
        d=((X-x)/a)**2+((Y-y)/b_)**2+(noise(11,4,int(x))-.5)*.7; w=d<1; f.a[(d<1.22)&~w]=ROCK[1]; f.paint(w,np.clip(.80-(Y-y+b_)/b_*.17+(lnoise(18,1.6,int(y),2)-.5)*.6,0,.99),SEA,.1); f.a[w&~np.roll(w,1,0)]=ROCK[0]
        for k in range(3): xx_=x-a*.4+k*a*.4+3*math.sin(TH[0]+k*2); s_=(np.abs(X-xx_)<5)&(np.abs(Y-y-(k-1)*b_*.4)<.6)&w; f.a[s_]=SEA[6]
    for x,y,a in [(148,214,9),(336,216,10),(158,220,5),(326,222,6),(110,226,14),(376,230,16),(330,284,6),(148,276,7)]: rock(f,x,y,a,a*.7,ROCK,int(x),shadow=ROCK[0]); [f.px(x+r.integers(-a//2,a//2+1),y-a*.3+r.integers(-1,3),ROCK[6]) for _ in range(a//2)]
    for x,y in [(152,232),(328,242),(216,208),(300,224),(190,286),(318,300),(150,308),(280,280)]:
        for k in range(16): a=x+r.normal(0,6); f.a[OY+int(y+r.normal(0,1.6)):OY+int(y+r.normal(0,1.6))+2,int(a):int(a)+3]=WEED[int(r.integers(1,4))]
    for k in range(26): x,y=r.normal(222,13),r.uniform(199,210); f.px(x,y,GOLD[3+(k%2)]); f.px(x+1,y,GOLD[4]); f.px(x,y+1,GOLD[1]); f.px(x+1,y+1,GOLD[2]) # coins spilling out
    d=Y>296; f.shift(d,[(ROCK[i],ROCK[max(i-1,0)]) for i in range(1,7)])
    return dict(back=b,front=f)
TITLE='The tide shelf'; CLS='pirate'; SHADE=[(ROCK,2,0),(SEA,2,0)]; DRIFT='gull'
