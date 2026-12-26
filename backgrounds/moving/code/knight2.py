from kit import *
import knight1,knight_camp
from knight1 import DAY,EVE,STO,GRA,DIRT,STRAW,IRON,WD,RED,ROOK,stones,sheaf,ground,verge
from elf2 import MUD
PAL=hx('4c4854 78706c a89c84 d0c09c ecdfb8 fcf4d4'); OAK=[hx('3c2430 6c3828 a05c2c d08c3c f0bc5c'),hx('44202c 7c2c28 ac4828 d47038 f0a454'),hx('28302c 485030 787038 ac9844 dcc460')]
AFT=('34406c','a89878','fff4d0',.22,1.02,1.1); RAIN=('242c40','6c7880','c4ccc8',.55,.84,.8); GOLD=('30284c','b47c44','ffe8a0',.42,1.0,1.15); MARKET=('404c68','a09c90','f0e8d0',.14,1.02,1.0); NIGHT=('0c1430','3c5880','c8e0e4',.72,.66,.7); EVG=('182044','6c6470','fcc480',.55,.80); FOG=('48546c','98a4a8','e4e4d8',.45,.95,.8)
def gsky(rp,p=1.2,hz=270.): 
    def f(): c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/hz,0,1)**p,0,.999),hx(rp),.45); return c
    return f
def cl(items,rp,light=(-.55,-.75),depth=.25): return lambda: cloudtile(0,hx(rp),items,light,depth)
# ---------- the keep, at any size: s=1 is about 110 px wide
def keep(c,x,yb,s,ramp,seed=3,flat=False,gate=True):
    bh,bw=max(3,int(6*s)),max(5,int(12*s))
    def wall(m,u,v=.02): 
        if s<.45: c.paint(m,np.clip(.55-u*.33+(noise(3,3,seed)-.5)*.3+v,0,.99),ramp)
        else: c.bricks(m,ramp,seed,bh,bw,-u*.27+v)
    def tower(dx,w,h,top,broken=False):
        cx=x+dx*s; hw=w*s/2; y0=yb-h*s; m=(np.abs(X-cx)<hw)&(Y>=y0)&(Y<yb)
        if broken: m&=(Y>=y0+(noise(max(5*s,2),max(6*s,2),7)[:]*18-4)*s*1.6+(X-cx)*.55)
        wall(m,(X-cx)/hw)
        if not broken:
            k=(np.abs(X-cx)<hw+3*s)&(Y>=y0-7*s)&(Y<y0+2*s); c.paint(k,np.clip(.66-(X-cx)/hw*.28,0,.99),ramp); c.a[(np.abs(X-cx)<hw+2*s)&(Y>=y0+2*s)&(Y<y0+2*s+max(1,1.6*s))]=ramp[0]
            p=max(3,round(7*s)); cr=(np.abs(X-cx)<hw+3*s)&(Y>=y0-13*s)&(Y<y0-7*s)&(((X-int(cx-hw-3*s))%p)<p*.58); c.paint(cr,np.clip(.7-(X-cx)/hw*.3,0,.99),ramp)
        for q in range(2 if broken else 3):
            wy=y0+(24+q*30)*s
            if wy<yb-12*s and s>.3: c.a[(np.abs(X-cx)<max(.8,1.8*s))&(Y>=wy)&(Y<wy+9*s)]=ramp[0]
    tower(-46,24,118,1); tower(46,26,96,1)
    m=(np.abs(X-x)<44*s)&(Y>=yb-84*s)&(Y<yb); wall(m,(X-x)/(44*s)*.6,-.04)
    p=max(3,round(8*s)); c.paint((np.abs(X-x)<44*s)&(Y>=yb-91*s)&(Y<yb-84*s)&(((X-int(x-44*s))%p)<p*.6),.68,ramp); c.paint((np.abs(X-x)<44*s)&(Y>=yb-84*s)&(Y<yb-81*s),.8,ramp)
    tower(-22,22,136,1); tower(26,22,112,1,True)
    for q in (-6,8): 
        if s>.45: c.a[(np.abs(X-x-q*s)<2*s)&(Y>=yb-62*s)&(Y<yb-48*s)]=ramp[0]
    if gate: c.a[((np.abs(X-x)<9*s)&(Y>=yb-18*s)&(Y<yb))|(((X-x)**2+(Y-yb+18*s)**2)<(9*s)**2)&(Y<yb)]=ramp[0]
def crag(c,x,y0,yb,w,ramp,seed):
    xx=np.arange(W); h=yb-(yb-y0)*np.exp(-(np.abs(xx-x)/w)**4)+(n1(W,9,seed)-.5)*10; m=(Y>=h[None,:])&(Y<yb)&(np.abs(X-x)<w*1.6); a=noise(10,30,seed+1,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); c.paint(m,np.clip(.52+gx*3-(X-x)/w*.16,0,.999),ramp,.1)
def foot(c,rock,x,yb,s,lit,seed):
    """the castle grows out of its rock: ledges and boulders climb over the bottom of the walls, and a path leads from the gate down the cliff"""
    xx=np.arange(W); d=np.abs(xx-x); g=np.clip((d-11*s)/(7*s),0,1); top=yb-(3+n1(W,max(11*s,4),seed)*13+n1(W,max(4*s,2),seed+1)*5-3)*s*g-np.clip((d-42*s)/(16*s),0,1)*5*s; q=max(3,int(14*s))
    R_=np.roll(rock,-q-8,0); m=(Y>=top[None,:])&(Y<yb)&(d[None,:]<62*s); gap=(Y>=yb)&(Y<yb+q)&(d[None,:]<64*s)&~solid(c); c.a[m|gap]=R_[m|gap]
    lt=np.array(lit,int); dk=tuple((np.array(rock[OY+int(yb)+2:OY+int(yb)+30,x-20:x+20].reshape(-1,3).astype(int).sum(1).min()//3)*np.array([.9,.95,1.15])).astype(int).clip(0,255)); md=tuple(((lt+np.array(dk))//2).astype(int))
    c.a[m&(Y<top[None,:]+max(1,round(1.3*s)))]=lit
    r=np.random.default_rng(seed+5)
    rp=[dk,tuple((np.array(dk)*.6+lt*.4).astype(int)),md,tuple((np.array(md)*.5+lt*.5).astype(int)),lit]
    for k in range(16):   # boulders lying against the wall, small ones between large ones
        a=(14+(k//2)*5.2+r.uniform(-2,2))*s*(-1 if k%2 else 1); w=max(2.2,r.choice([3,4,7])*s*r.uniform(.8,1.2)); X0=x+a; Y0=float(top[int(np.clip(X0,0,W-1))])+w*.35; u,v=(X-X0)/w,(Y-Y0)/(w*.85); e=(np.abs(u)**2.4+np.abs(v)**2.4+(noise(5*s+1,4*s+1,seed+k,2)-.5)*.6<1)&solid(c)
        c.paint(e,np.clip(.50-u*.20-v*.36+(noise(4,3,seed+k)-.5)*.35,0,.99),rp); c.a[edge(e)&((v>.1)|(u>.4))]=dk
    n=int(170*s); on=solid(c)   # the path: trodden steps in switchbacks from the gate all the way down to the foot of the cliff
    for t in range(n):
        z=OY+int(yb)+t; u=min(1,t/(46*s)); cx=x-30*s*math.sin(t/s*.113)*(.35+u*.65); hw=max(1.,(8-3.6*u)*s); a,b=int(round(cx-hw)),int(round(cx+hw))
        if z>=H or not on[z,a:b+1].all(): break
        c.a[z,a:b+1]=lit if (t//max(1,round(2*s)))%2 else md; c.a[z,b+1:b+2]=dk; c.a[z,a-1:a]=dk
def oak(c,x,y,s,q,r,sw=.6):
    f=q[0]; thick(c,x,y,x,y-9*s,max(2,3*s),hx('1c1a24 3c2c2c 644834 947048'),.5,2,out=False)
    for k in range(5): a=k*1.26; clump(c,x+math.cos(a)*6*s,y-15*s-math.sin(a)*4*s,8*s,6.5*s,q,r,sw,2.1,1 if s<1.4 else 2)
# ---------- region 2
def oakhills():
    r=np.random.default_rng(18); c=layer()
    h=130-(n1(W,70,3)-.3)*26; m=Y>=h[None,:]; c.paint(m,np.clip(.8-(Y-h[None,:])*.03+(noise(7,3,4)-.5)*.6,0,.99),hx('7c94a0 8ca4a8 a0b4b0'))
    crag(c,268,96,152,62,hx('5c6c7c 74848c 8c9c9c a8b0a4 c4c4ac'),5); rock_=c.a.copy(); keep(c,268,102,.52,hx('505c70 6c7884 8c9498 acaca4 ccc4ac'),4); foot(c,rock_,268,102,.52,hx('a8b0a4')[0],8)
    rk=hx('38344c 5c5460 847c78 b0a490 d8c8a4')
    for i,(b,a,s,pale) in enumerate([(148,16,90,.42),(164,18,110,.2),(182,16,130,0)]):
        h=b-(n1(W,s,30+i*3)-.5)*a*2+ (np.abs(np.arange(W)-225)<60)*3; gr=hx('4c4834 74683c a08c48 ccb45c'); 
        if pale: gr=[tuple(int(v) for v in np.array(q)*(1-pale)+np.array([140,150,144])*pale) for q in gr]
        m=Y>=h[None,:]; c.paint(m,np.clip(.72-(Y-h[None,:])*.014+(noise(14,4,40+i)-.5)*.8,0,.999),gr,.1)
        for k in range(4+i): x=int(r.integers(0,480)); rock(c,x,h[x]+r.uniform(4,10),8+i*4,5+i*2,rk,x+i)
        for x in range(-4,484,8+i*3):
            if 172<x<246 and r.random()<.75 or r.random()<.22: continue
            q=OAK[int(r.choice(3,p=[.42,.33,.25]))]; 
            if pale: q=[tuple(int(v) for v in np.array(z)*(1-pale)+np.array([140,150,150])*pale) for z in q]
            oak(c,x+r.uniform(-3,3),h[int(np.clip(x,0,479))]+r.uniform(0,7),.55+i*.32,q,r)
    return c
AUT=hx('1c2430 3c3c30 645838 94803f b8a450 dcc870')
def wetgrass(f,top,seed,r,ramp=AUT,h=9):
    soil(f,top+(n1(W,36,seed)*7)[None,:],ramp,seed,amt=.6,base=.42)
    for y in range(top+2,372,5): f.grass(range(W),lambda x:y+r.integers(-2,3),h+(y-200)*.03,ramp,r,.5,2.4,1.7)
def shield(f,x,y,rr,tilt,col,seed):
    """round shield, half sunk; paint mostly gone"""
    m=(((X-x)/rr)**2+((Y-y+(X-x)*tilt)/(rr*.9))**2<1)&(Y<y+rr*.35); d=np.hypot((X-x)/rr,(Y-y+(X-x)*tilt)/(rr*.9)); obj(f,m,.55-(X-x)/rr*.2-(np.floor((X-x)/4.)%2)*.08+(noise(3,12,seed)-.5)*.4,WD)
    p=m&(d<.84)&(noise(6,5,seed+1)>.52)&(((X>x)^(Y-y+(X-x)*tilt>0))); f.paint(p,np.clip(.6-(X-x)/rr*.3+(noise(4,4,seed)-.5)*.4,0,.99),col); f.paint(m&(d>.86),np.clip(.6-(X-x)/rr*.35,0,.99),IRON); obj(f,m&(d<.24),.62-(X-x)/rr,IRON)
def d3():
    r=np.random.default_rng(6); reg=grade(oakhills(),*RAIN); f=layer(); soil(f,190+(n1(W,36,8)*7)[None,:],AUT,8,amt=.6,base=.42)
    # siege tower, sunk and leaning
    T=lambda u,v:(150+u+(v)*.17,216-v+u*.17)
    def quad(a,b,cc,d): return f.poly([T(a,b),T(cc,b),T(cc,d),T(a,d)])
    f.a[ell(162,212,52,7)]=AUT[0]
    f.a[quad(-22,0,26,122)]=WD[0]
    for k in range(9):
        m=quad(-24,k*13+3,28,k*13+14); g=noise(20,2,60+k)-.5; f.paint(m,np.clip(.48+((k*37)%5-2)*.05+g*.5-(X-150)/200.,0,.99),WD); 
        if k in (3,6): f.a[quad(-14,k*13+1,14,k*13+14)]=WD[0]
    for u in (-25,24): p,q=T(u,-6),T(u,130); thick(f,*p,*q,6,WD,.62 if u<0 else .4,int(u+40))
    for v in (0,42,84,124): p,q=T(-30,v),T(33,v); thick(f,*p,*q,5,WD,.6,v+3)
    p,q=T(-22,46),T(22,80); thick(f,*p,*q,3,WD,.5,5); p,q=T(-20,124),T(-20,150); thick(f,*p,*q,3,WD,.6,6); p,q=T(18,124),T(18,140); thick(f,*p,*q,3,WD,.5,6)
    m=quad(-26,126,-2,136); obj(f,m,.5+(noise(8,3,4)-.5)*.4,WD)
    for v in (2,44,86,126):   # grass has taken the platforms
        for k in range(22): u=r.uniform(-28,30); a,b=T(u,v); f.grass([int(a)],b,7,AUT[1:],r,1,3,2)
    # torn banner on the tower
    a,b=T(-20,148); 
    for q in range(24):
        for t in range(int(11-q*.25+math.sin(q*1.3)*2)): f.px(a+q,b+t+math.sin(q*.35-TH[0])*(q/9.),RED[int(np.clip(1.6+math.cos(q*.35-TH[0])*1.3,0,3))])
    for x,y,a in [(122,214,12),(150,212,10)]: clump(f,x,y,a,5,AUT[:5],r)
    for y in range(194,372,5): f.grass([x for x in range(W) if not(y<214 and 120<x<206)],lambda x:y+r.integers(-2,3),8+(y-200)*.03,AUT,r,.5,2.4,1.7)
    f.grass(range(112,206),lambda x:220+(x-150)*.10+r.integers(-3,4),10,AUT,r,1,2.4,1.7); f.grass(range(112,206),lambda x:223+(x-150)*.10+r.integers(-3,4),9,AUT,r,.8,2.4,1.7)
    for x,y,s,t,q,k in [(248,230,13,.25,RED,1),(290,216,11,-.2,hx('1c3458 2c5c8c 5c94b4'),2),(136,242,15,.1,hx('844c28 c88838 f4cc60'),3),(400,226,15,-.25,RED,4),(278,256,17,.15,hx('1c3458 2c5c8c 5c94b4'),5),(30,226,13,.2,RED,6)]: shield(f,x,y,s,t,q,k); f.grass(range(x-s,x+s),lambda z:y+s*.35+3+r.integers(-1,2),9,AUT,r,.8,2.5,1.7)
    for x,y,l,h in [(270,216,10,66),(384,222,-14,80),(84,212,5,58),(438,236,9,86),(352,232,16,52)]: thick(f,x,y,x+l,y-h,2,WD,.6,x); m=f.poly([(x+l-3,y-h),(x+l+3,y-h),(x+l*1.15,y-h-11)]); obj(f,m,.6-(X-x-l)/9.,IRON); f.grass(range(x-5,x+6),y+3,9,AUT,r,.8)
    sprite(f,int(T(24,132)[0])-3,int(T(24,132)[1])-9,ROOK,{'K':hx('141824')[0],'k':hx('3c4a60')[0]})
    f=grade(f,'1c2438','687478','d4d8cc',.28,.94,.9); return dict(hills=reg,battlefield=f,rain=drops(170,4,hx('8ca0ac a8b8bc'),12))
def dx_(t): return round(1.3*t)   # how far the hanging stone swings
def block(f,x,y,w,h,d,seed,v=0):
    """squared stone: front, lit top, shaded side"""
    on=w<0; w=abs(w); k=int(d*.5); m=rect(x,y-h,x+w,y); t=f.poly([(x,y-h),(x+k,y-h-k),(x+w+k,y-h-k),(x+w,y-h)]); s=f.poly([(x+w,y-h),(x+w+k,y-h-k),(x+w+k,y-k),(x+w,y)])
    if not on: f.a[ell(x+w*.6+k,y,w*.75,3)]=DIRT[0]   # negative width: it lies on another stone
    g=noise(8,5,seed)-.5; f.paint(t,np.clip(.92+g*.3,0,.99),PAL); f.paint(s,np.clip(.26+g*.4,0,.99),PAL); f.paint(m,np.clip(.62+g*.5+v-(Y-y+h)/h*.1-((X-x)%7<1)*(noise(6,6,seed+1)>.55)*.18,0,.99),PAL); f.a[(m|t|s)&edge(m|t|s)&(X>x+w*.5)]=PAL[0]; f.a[rect(x,y-1,x+w,y)]=PAL[0]
def d4():
    r=np.random.default_rng(10); reg=grade(oakhills(),*GOLD); f=layer()
    # cut quarry wall in steps, open in the middle so the keep stays in sight
    for i,(y0,xl,xr) in enumerate([(120,118,356),(150,146,330),(176,170,306)]):
        e=(n1(H,10,i+3)*8)[:,None]; m=((X<xl+e)|(X>xr-e))&(Y>=y0+(np.floor(n1(W,18,i+7)*3)*3)[None,:])&(Y<212); yy=(Y-y0); off=(np.floor(yy/15.)%2)*13+i*7; u=(X+off)%27
        L=.62+(noise(9,6,i+20)-.5)*.45-((yy%15)<1)*.34+((yy%15)==1)*.16-(u<1)*.3-((X%4<1)&(noise(9,7,i+30)>.56))*.14-np.where(X>240,-.05,.10); f.paint(m,np.clip(L,0,.99),PAL,.1); top=m&~np.roll(m,3,0); f.paint(top,.92,PAL)
        ed=m&~(np.roll(m,1,1)&np.roll(m,-1,1)); f.a[ed]=PAL[1]
    for x in (20,70,98,378,410,452): clump(f,x,118+(x%3)*2,14,5,AUT[:5],r); 
    soil(f,204+(n1(W,40,9)*5)[None,:],hx('4c3c44 7c6450 ac9068 d0b884 ecd8a4 fcf0c4'),9,amt=.7,base=.60)
    for k in range(120): x,y=r.uniform(0,480),r.uniform(208,356); a=1+(y-200)*.02+r.random(); f.a[ell(x+1,y+1,a*1.5,a)]=PAL[1]; f.a[ell(x,y,a*1.4,a*.9)]=PAL[int(r.integers(3,6))]
    for a in [(58,214,40,32,18),(8,226,46,36,18),(126,206,38,30,16),(131,174,-28,20,12),(170,206,20,17,10),(372,212,44,32,18),(386,180,36,26,14),(428,226,46,38,20)]: block(f,*a,seed=a[0]) 
    # crane with the last block still in the air; it turns slowly
    bx=264; f.a[ell(bx+4,216,34,5)]=DIRT[0]
    for a,b in ((-22,8),(24,8)): thick(f,bx+a,216,bx,140,5,WD,.55,a+40)
    thick(f,bx+1,216,bx+1,84,7,WD,.6,3); thick(f,bx+38,108,bx-48,74,6,WD,.62,4); thick(f,bx+1,84,bx+36,108,2,WD,.5,5); f.line(bx,86,bx-46,75,WD[4])
    wx,wy=bx+15,196; d=np.hypot(X-wx,Y-wy); a=np.arctan2(Y-wy,X-wx); 
    for k in range(4): thick(f,wx-math.cos(k*.785)*15,wy-math.sin(k*.785)*15,wx+math.cos(k*.785)*15,wy+math.sin(k*.785)*15,2,WD,.6,k,out=False)
    obj(f,(d<17)&(d>13.5),.6-(X-wx)/60.,WD); f.line(wx,wy-14,bx+34,107,WD[3]); obj(f,d<4,.6,WD)
    hx_=bx-46; t=math.sin(TH[0]); f.line(hx_,76,hx_+dx_(t),118,WD[4]); f.line(hx_+1,76,hx_+1+dx_(t),118,WD[1])
    w1,w2=17,9; dx=round(1.3*t); x0=hx_-(w1+w2)//2+dx
    m=rect(x0,130,x0+w1,150); n=rect(x0+w1,130,x0+w1+w2,150); g=noise(6,5,5)-.5; f.paint(m,np.clip(.72+g*.4,0,.99),PAL); f.paint(n,np.clip(.34+g*.4,0,.99),PAL); f.a[edge(m|n)]=PAL[0]; f.a[rect(x0+1,130,x0+w1+w2-1,132)]=PAL[5]
    for q in (x0+1,x0+w1,x0+w1+w2-1): f.line(hx_+dx,118,q,130,WD[3])
    f.a[rect(x0,139,x0+w1+w2,141)]=WD[1]
    f.a[ell(hx_,214,15,3)]=DIRT[1]
    for x,y in [(232,229),(276,236)]: f.rope(x,y,x+20,y-3,hx('3c2830 6c4c38 a87c48 dcb468'),3,tw=4)
    thick(f,150,232,176,226,3,WD,.6,8); m=ell(150,231,5,4); obj(f,m,.5,IRON)
    for x,y in [(20,208),(200,207),(342,210),(462,210)]: clump(f,x,y,10,4,AUT[:5],r)
    dust=layer()   # specks turning in the low light
    for k in range(34): p=TH[0]/(2*math.pi); x=(k*61.7+8*math.sin(TH[0]+k))%480; y=90+(k*37.3)%120-4*math.cos(TH[0]+k*2); dust.px(x,y,hx('ffe8a0 fcf4d4')[k%2]) if math.sin(TH[0]+k*1.7)>-.2 else None
    f=grade(f,'3c3454','c49458','fff0b4',.20,1.0,1.08); return dict(hills=reg,quarry=f,dust=dust)
# ---------- region 3: under the keep
def roofrow(c,yb,r,ramp,wall,seed,sm,s=1.,gap=None,wins=hx('1c2030 e8b450')):
    x=-10
    while x<484:
        w=int(r.integers(26,44)*s); h=int(r.integers(12,24)*s); rh=int(w*r.uniform(.5,.75)); y=yb+int(r.integers(-6,7)*s)
        if gap and gap[0]<x+w and x<gap[1]: y+=int(18*s); rh=int(rh*.7)
        cx=x+w/2; ln=r.uniform(-3,3)*s; m=rect(max(x+2,0),y-h,max(x+w-2,0),y+60); c.paint(m,np.clip(.6-(X-cx)/w*.4+(noise(5,6,seed)-.5)*.4,0,.99),wall)
        for q in (x+4,x+w-6): thick(c,q,y-h,q,y+30,2,ramp,.3,3,out=False)
        t=(Y-(y-h-rh))/max(rh,1); hw=(w/2+3)*np.clip(t,0,1)**.9; m=(t>0)&(Y<y-h+2)&(np.abs(X-cx-ln*(1-t))<hw); obj(c,m,.60-(X-cx)/w*.55-((Y+((X//5)%2)*2)%5<1)*.2+(noise(5,3,seed+1)-.5)*.4,ramp)
        px_=int(cx+w*.22*(1 if r.random()<.5 else -1)); m=rect(px_,y-h-rh*.75-9*s,px_+max(4,5*s),y-h-rh*.3); obj(c,m,.55-(X-px_)*.08,wall); sm.append((px_+2,y-h-rh*.75-9*s))
        if r.random()<.8: wx=int(cx-3); c.a[rect(wx,y-h+6*s,wx+5,y-h+13*s)]=wins[0]
        x+=w+int(r.integers(-3,3))
SLA=hx('1c2234 2c3850 445470 64788c 8c9ca4'); WAL=hx('3c3848 645c5c 8c8074 b4a48c d4c4a4')
def cottage(c,x0,x1,yb,h,rh,wall,roof,seed,door=None,smoke=0):
    """a small house seen from the front: stone foot, plaster with timbers, pitched roof, windows with light in them"""
    tb=hx('2c1c20 4c3028 6c4834 8c6444'); cx=(x0+x1)/2.; w=(x1-x0)/2.; m=rect(x0,yb-h,x1,yb); gb=f_poly(c,[(x0,yb-h),(cx,yb-h-rh),(x1,yb-h)])
    c.paint(m|gb,np.clip(.66-(X-cx)/w*.14+(noise(6,5,seed)-.5)*.35-np.clip((Y-yb+10)/10.,0,1)*.08,0,.99),wall)
    q=rect(x0,yb-7,x1,yb); c.paint(q,np.clip(.55+(noise(5,3,seed+2)-.5)*.6-(((X+(Y//4)*3)%8)<1)*.3-((Y-yb)%4==0)*.25,0,.99),STO)
    for x in (x0,x1-3): board(c,rect(x,yb-h,x+3,yb-7),tb,seed+x,.6,along='y')
    for y in (yb-h-1,yb-h//2-4): board(c,rect(x0,y,x1,y+3),tb,seed+y,.6)
    if smoke:
        for k in range(10):
            p=(k/10.+TH[0]/(2*math.pi))%1; e=ell(x1-10+p*9+math.sin(p*6+smoke)*2*p,yb-h-rh-4-p*26,1.4+p*3.2,1.4+p*2.4); 
            if p<.9: c.a[e]=hx('b0b4b0 c0c4bc ccd0c8')[int(p*3)]
    m=rect(x1-13,yb-h-rh-4,x1-7,yb-h-rh*.3); obj(c,m,.6-(X-x1+13)*.06-((Y%4)<1)*.2,hx('4c2c28 844c3c b0705c d09878'))
    # the roof: two slopes of tiles that stick out over the wall
    t=(Y-(yb-h-rh-4))/float(rh+7); hw=(w+5)*t; rf=(t>0)&(t<=1)&(np.abs(X-cx)<hw)&(np.abs(X-cx)>hw-(8 if h>40 else 7)-t*2) ; full=(t>0)&(t<=1)&(np.abs(X-cx)<hw)
    obj(c,rf,.62-(X>cx)*.22+((Y+(np.abs(X-cx)//4)%2*2)%4<1)*-.22+(noise(4,3,seed+5)-.5)*.35,roof)
    # windows: two upstairs, one or two beside the door
    W2=hx('c87c34 ecb04c fce090'); n=0
    def win(x,y,lit): c.a[rect(x-1,y-1,x+8,y+10)]=tb[0]; c.paint(rect(x,y,x+7,y+9),np.clip(.85-(Y-y)*.05,0,.99) if lit else np.clip(.7-(Y-y)*.05,0,.99),W2 if lit else hx('34485c 54748c 88acb8')); c.a[rect(x+3,y,x+4,y+9)|rect(x,y+4,x+7,y+5)]=tb[1]; c.a[rect(x-2,y+10,x+9,y+12)]=tb[3]
    win(int(cx-w*.52)-3,yb-h+5,seed%2); win(int(cx+w*.52)-4,yb-h+5,(seed+1)%2); 
    if rh>18: win(int(cx)-3,yb-h-11,0)
    dx=int(cx-5+(door or 0)); d=rect(dx,yb-19,dx+11,yb); board(c,d,hx('2c1c20 5c3428 844c34 a8684c'),seed+9,.6,along='y'); c.a[edge(d)]=tb[0]; c.a[rect(dx+8,yb-10,dx+9,yb-8)]=hx('e8b450')[0]; c.a[rect(dx-2,yb-2,dx+13,yb)]=STO[4]
def f_poly(c,p): return c.poly(p)
def houses(c):
    CR=hx('8c7c68 b8a488 d8c8a4 f0e4c4'); OC=hx('8c6438 b88c4c dcb468 f4d890'); RO=hx('84504c ac7060 cc9478 e4b898'); RT=hx('4c1c20 7c3028 a84834 cc6c44 e8945c'); SL=hx('28344c 40506c 5c7490 84a0b0'); BR=hx('3c2420 644030 8c5c3c b48450')
    g=hx('2c3c34 40583c 5c7844 84984c'); r=np.random.default_rng(3)
    for x in range(150,322,6): clump(c,x,180+r.normal(0,3),9,9,g,r,.5,1.6)   # hedges close the view between the houses
    c.paint(rect(0,186,480,212),np.clip(.42+(noise(7,4,5)-.5)*.5,0,.99),STO)
    cottage(c,86,130,207,40,24,CR,SL,6); cottage(c,156,196,207,46,24,OC,RT,3,-2); cottage(c,199,247,207,54,28,CR,BR,4,4); cottage(c,250,292,207,44,24,RO,SL,7,2); cottage(c,296,340,207,46,24,CR,RT,8)
def underkeep(town=True,big=1.08,yk=54):
    r=np.random.default_rng(23); c=layer(); 
    cr=hx('24283c 38405a 545e74 747e8c 989e9c b8b8a8'); xx=np.arange(W); h=yk-2+np.abs(np.clip(np.abs(xx-258)-92,0,999))**1.12*.62+(n1(W,16,6)-.5)*16; m=Y>=h[None,:]; a=noise(18,46,7,4); gx=np.roll(a,-3,1)-np.roll(a,3,1); lay=np.abs(noise(50,9,12,2)-.5)<.03
    c.paint(m,np.clip(.50+gx*2.3-(X-258)/700.-lay*.18+(noise(30,14,33)-.5)*.35-(Y-yk)*.0006,0,.999),cr,.1); rock_=c.a.copy(); keep(c,258,yk+3,big,hx('2c3044 485064 6c7480 94989a bcb8a8 dcd4b8'),5); foot(c,rock_,258,yk+3,big,hx('b8b8a8')[0],8)
    if town: houses(c)
    else: c.paint(Y>=180,.3,cr)
    return c
def cobbles(f,top,ramp,seed,cx=240,ext=0,cell=11.):
    m=Y>=top; u,v=persp(top-6,cx,k=.42); b,h=vor(u/cell,v*8.5,seed); f.paint(m,np.clip(.52+(h-.5)*.34-(b<.14)*.45+((b>.45))*.12+(noise(20,5,seed+1)-.5)*.3+ext,0,.999),ramp); return m
def townhouse(f,x0,x1,yb,top,plaster,seed,r,lit=None,side=1):
    """timbered house front with closed shutters"""
    m=rect(max(x0,0),top,x1,yb); u=(X-x0)/(x1-x0); f.paint(m,np.clip(.62-(u-.5)*.3*side+(noise(7,6,seed)-.5)*.5-(Y-top<4)*.3,0,.99),plaster); f.paint(rect(max(x0,0),yb-13,x1,yb),np.clip(.5+(noise(6,4,seed+2)-.5)*.6-((Y%7)<1)*.3-(((X+(Y//7)*5)%12)<1)*.3,0,.99),STO)
    tb=hx('1c1822 382830 5c4038 846048')
    for y in range(top+2,yb-14,38): board(f,rect(max(x0-2,0),y,x1+2,y+5),tb,seed+y+200,.5)
    for x in range(x0,x1+1,max(18,(x1-x0)//3)): thick(f,min(x+2,x1-2),top,min(x+2,x1-2),yb-13,4,tb,.5,x+500)
    n=0; SH=[hx('1c3440 2c5864 54888c 8cb4a8'),hx('3c1c28 6c2c30 a04c40 cc7c5c'),hx('2c3828 4c5c34 78884c a8b06c')]; sh=SH[seed%3]
    for y in range(top+12,yb-34,38):
        for x in range(x0+8,x1-16,max(18,(x1-x0)//3)):
            n+=1; f.a[rect(x-2,y-2,x+15,y+22)]=tb[0]
            if lit is not None and n==lit:
                f.paint(rect(x,y,x+13,y+20),np.clip(.95-np.hypot(X-x-8,Y-y-13)*.05+.06*math.sin(TH[0]*3),0,.99),hx('8c4c28 d08838 f8c858 fff0b0')); f.a[ell(x+5,y+11,3.2,4)]=hx('5c3830')[0]; f.a[ell(x+5.3,y+11.5,2.2,2.8)]=hx('e4a070')[0]; f.px(x+4,y+11,(44,24,32)); f.px(x+6,y+11,(44,24,32)); f.a[rect(x+2,y+15,x+9,y+20)]=hx('5c3830')[0]; f.a[OY+y+13:OY+y+18,x+11]=hx('fff0b0')[0]; f.px(x+11,y+12+(TH[0]>3),hx('fcd45c')[0]); f.a[rect(x+6,y,x+7,y+20)&(Y<y+7)]=tb[1]; f.a[rect(x-9,y,x-2,y+20)]=sh[1]; f.a[rect(x+15,y,x+22,y+20)&(X<x1-1)]=sh[1]
            else:
                for z in (0,7): q=rect(x+z,y,x+z+6,y+20); f.paint(q,np.clip(.66-(X-x-z)*.05-((Y-y)%4==0)*.3,0,.99),sh)
                f.a[rect(x+2,y+9,x+11,y+11)]=tb[2]
def stall(f,x,yb,w,q,seed):
    """market stall: four posts, striped awning, dark inside, a plank counter with baskets of goods"""
    f.a[ell(x+w/2+3,yb,w*.60,4)]=STO[0]
    f.paint(rect(x+1,yb-52,x+w-1,yb-20),np.clip(.35-(Y-yb+52)*.004+(noise(8,8,seed)-.5)*.3,0,.99),hx('241a24 3a2a30 54403c'))   # shade under the roof
    for z in (x+2,x+w-3): thick(f,z,yb,z,yb-54,4,WD,.62,z)
    # goods hanging from the front bar
    thick(f,x+2,yb-43,x+w-3,yb-43,2,WD,.6,5,out=False)
    for k in range(5):
        a=x+8+k*(w-16)//4; s_=round(sway(a,.7)); 
        if seed%2: f.line(a,yb-42,a+s_,yb-38,WD[4]); obj(f,ell(a+s_,yb-34,2.6,4.2),.72-(X-a)/9.,hx('5c2420 943c2c c86040 ec9464'))        # hams and sausages
        else: f.line(a,yb-42,a+s_,yb-38,WD[4]); obj(f,ell(a+s_,yb-35,3.2,3.4),.75-(X-a)/9.,[hx('6c4420 a87830 dcb050 f8e088'),hx('4c5c68 78909c b0c4c8 e4ecec')][k%2])  # copper and tin pots
    # counter
    m=rect(x-2,yb-20,x+w+2,yb-2); 
    for k in range(3): board(f,rect(x-1,yb-17+k*5,x+w+1,yb-12+k*5),WD,seed+k,.56-k*.06)
    for z in (x,x+w-4): board(f,rect(z,yb-17,z+4,yb),WD,seed+z,.6,along='y')
    board(f,rect(x-4,yb-21,x+w+4,yb-17),WD,seed+9,.85)
    # three baskets on it, each with its own fruit
    G=[hx('6c1c20 a83028 d8503c f49070'),hx('2c4c28 4c7834 7ca848 b4d070'),hx('9c5c20 cc8c30 f0bc4c fce48c'),hx('8c4018 c46420 ec9038 fcc070'),hx('4c2c54 704880 9c70a8 c8a4cc')]
    n=3; bw=(w-4)/float(n)
    for k in range(n):
        bx=x+2+bw*(k+.5); g=G[(k*2+seed)%5]; hw=bw*.44; r=np.random.default_rng(seed*7+k)
        for z,(row,cnt) in enumerate([(0,4),(1,3),(2,2)]):
            for a in range(cnt): X0=bx+(a-(cnt-1)/2.)*(hw*.52); Y0=yb-27-row*3.1; e=ell(X0,Y0,2.7,2.5); f.paint(e,np.clip(.72-(X-X0)*.10-(Y-Y0)*.12,0,.99),g); f.a[edge(e)&((X>X0)|(Y>Y0))]=g[0]
        b=f.poly([(bx-hw,yb-27),(bx+hw,yb-27),(bx+hw-1.5,yb-21),(bx-hw+1.5,yb-21)]); obj(f,b,.66-(X-bx)/bw*.3-(((X+Y)%3)<1)*.22,hx('4c3020 7c5430 ac7c44 dcb070'))
    m=f.poly([(x-5,yb-50),(x+3,yb-64),(x+w-3,yb-64),(x+w+5,yb-50)]); obj(f,m,.55-(Y-yb+64)*.012+(noise(6,5,seed)-.5)*.3,q); f.paint(m&(((X-x)//7)%2==0),np.clip(.80-(Y-yb+64)*.012+(noise(6,5,seed)-.5)*.2,0,.99),hx('8c8474 bcb090 e4d8b4 f8f0d4')); sc=rect(x-5,yb-50,x+w+5,yb-43)&(np.abs(((X-x+5)%8)-4)<4.2-(Y-yb+50-np.sin(TH[0]-(X-x)*.16+seed)*1.4)*.6); f.paint(sc,np.clip(.75-(Y-yb+50)*.08,0,.99),q)
def d5():
    r=np.random.default_rng(12); reg=grade(underkeep(),*MARKET); f=layer(); cobbles(f,206,STO,4)
    P1=hx('5c5050 8c7c6c b8a48c d8c8a8 ece0c4'); P2=hx('5c4448 90685c bc9074 dcb894 f0dcb8')
    townhouse(f,-20,84,206,-60,P2,5,r); townhouse(f,84,164,208,30,P1,7,r); townhouse(f,398,500,206,-70,P1,4,r); townhouse(f,298,398,208,14,P2,6,r,lit=4)
    for x0,x1,top in [(-20,84,-60),(84,164,30),(298,398,14),(398,500,-70)]:
        cx=(x0+x1)/2; w=(x1-x0)/2+6; rh=w*.95; t=(Y-(top-rh))/rh; m=(t>0)&(Y<top+4)&(np.abs(X-cx)<w*t); obj(f,m,.56-(X-cx)/w*.24-((Y+((X//6)%2)*3)%6<1)*.25+(noise(6,3,int(cx))-.5)*.4,SLA)
    # hanging sign and door steps
    thick(f,298,96,280,96,2,IRON,.5,3); f.a[OY+97:OY+101,283]=IRON[1]; f.a[OY+97:OY+101,293]=IRON[1]; q=round(sway(0,1)); m=rect(279+q,101,297+q,116); obj(f,m,.6-(X-279)/60.,WD); m=((np.abs(X-288-q)<4)&(Y>104)&(Y<112))|((np.abs(X-292-q)<2)&(Y>105)&(Y<110)); f.a[m]=hx('e8c45c')[0]
    stall(f,250,216,48,RED,3); stall(f,129,218,50,hx('1c3458 2c5c8c 5c94b4 94c0cc'),4); stall(f,420,222,52,hx('2c3828 4c5c34 78884c a8b06c'),5)
    for x,y,w,h in [(330,216,20,26),(20,220,24,30)]:   # empty barrels
        u=(X-x)/(w/2.); m=(np.abs(u)<.86+.14*np.sin(np.clip((Y-y+h)/h,0,1)*3.14))&(Y>=y-h)&(Y<y+2); f.a[ell(x+5,y+1,w*.7,3)]=STO[0]; obj(f,m,.6-u*.35+(noise(2.5,14,x)-.5)*.4,WD)
        for k in (.18,.78): f.a[m&(np.abs((Y-y+h)/h-k)<.05)]=IRON[2]
    m=(np.abs(Y-243-(X-240)*0)<3); f.shift(m,[(STO[i],STO[max(i-1,0)]) for i in range(1,7)])
    f=grade(f,'343c54','a49c90','f4ead0',.10,1.0,1.0)
    return dict(keep=reg,street=f)
def moonsky():
    c=C(); rp=hx('0c1430 14204a 1c3060 2c4878 446890 6c90a8'); c.paint(np.ones((H,W),bool),np.clip((Y+120)/330.+np.exp(-np.hypot(X-158,Y+56)/60.)*.38,0,.999),rp,.45); r=np.random.default_rng(3)
    for k in range(90): x,y=int(r.integers(0,480)),int(r.integers(-118,60)); c.px(x,y,hx('8cb0c0 c4dcdc')[k%2]); 
    m=ell(158,-56,14,14); c.paint(m,np.clip(.86-((X-158)+(Y+56))*.006+(noise(9,7,8)-.5)*.55,0,.99),hx('a4bcb8 ccd8c8 ecf0dc fcfcec')); return c
def basket(f,x,y,k):
    thick(f,x,y+40,x,y+8,4,IRON,.5,3); m=(np.abs(X-x)<9-(Y-y)*.25)&(Y>=y)&(Y<y+11); 
    for sc,i,h in [(1,0,30),(.8,1,25),(.6,2,19),(.38,3,13)]:
        t=np.clip((y+5-Y)/float(h+3*math.sin(TH[0]*2+k)),0,1); hw=9*sc*(1-t)**.7*(1+.35*np.sin(t*3)); n=np.roll(knight_camp._loopfire(),-int(TH[0]/(2*math.pi)*64)-k*9,0)[:H]-.5
        f.a[(np.abs(X-x+n*6*t-np.sin(t*5+k-TH[0]*2)*1.8)<hw)&(Y<=y+5)&(t<1)]=knight_camp.FI[i]
    f.a[m&(((X-x)%5==0)|(Y==y)|(Y==y+6)|(Y>=y+9))]=IRON[0]; f.a[m&(Y==y)&(X<x+2)]=IRON[3]
    for q in range(4): p=(q/4.+TH[0]/(2*math.pi)+k*.13)%1; f.px(x+math.sin(p*8+q+k)*5+p*7,y-22-p*42,knight_camp.FI[int(3-p*3)])
def d6():
    r=np.random.default_rng(20); reg=grade(underkeep(False,1.12,50),*NIGHT); f=layer(); nt=hx('10142c 202a48 384668 5c6c88 8c9ca8 bcccc4 e8f0dc')
    # ramp up to the gate, wall on both sides
    gx,gy=262,150; t=np.clip((Y-gy)/60.,0,1.6); hw=24+t*96
    m=(np.abs(X-gx+t*8)<hw)&(Y>=gy); v=1/(np.maximum(Y-gy,0)/44.+.32); b=(v*3.4)%1; u=((X-gx+t*8)/hw*4+np.floor(v*3.4)%2*.5)%1; h=(np.sin(np.floor(v*3.4)*127.1+np.floor((X-gx+t*8)/hw*4+np.floor(v*3.4)%2*.5)*311.7)*43758.5)%1
    sl=Y<900; f.paint(m&sl,np.clip(.54+(h-.5)*.24-(b<.1)*.36+(b>.88)*.14-(u<.06)*.3+(noise(12,4,3)-.5)*.35,0,.99),nt,.1)
    fl=Y>=210; f.paint(fl,np.clip(.5+(noise(30,5,9)-.5)*.3,0,.99),nt); h=0; uu,vv=persp(204,262,k=.42); row=np.floor(vv*5.4); uo=uu/44.+row%2*.5; hh=(np.sin(row*127.1+np.floor(uo)*311.7)*43758.5)%1; f.paint(fl,np.clip(.50+(hh-.5)*.26-((vv*5.4)%1<.1)*.36+((vv*5.4)%1>.88)*.14-((uo%1)<.035)*.34+(noise(12,4,3)-.5)*.35,0,.99),nt,.1)
    # gatehouse: arch, dark passage, one door on a single hinge
    m=rect(206,62,318,152); f.bricks(m,nt,17,8,17,-.02); f.a[edge(m)&(Y<150)]=nt[0]
    for q in [203+round(z*13.6) for z in range(9)]: k=rect(q,50,q+9,62); f.paint(k,np.clip(.72-(X-q)*.03,0,.99),nt); f.a[edge(k)&(X>q+4)]=nt[0]
    f.paint(rect(203,60,321,65),.82,nt); f.a[rect(204,65,320,67)]=nt[0]
    ar=lambda a,h:((np.abs(X-262)<a)&(Y>=h)&(Y<152))|((((X-262)/a)**2+((Y-h)/(a*.95))**2<1)&(Y<h+1)); o=ar(33,108); f.bricks(o,nt,9,6,7,.16); i=ar(26,108); f.a[i]=nt[0]; W_=hx('2c1c30 5c3034 945038 cc8444 f0bc68 fce4a0 fff4cc')
    # looking through the open gate: a vaulted passage lit from inside, its floor running on to a second arch
    ps=ar(26,108); f.paint(ps,np.clip(.40-np.hypot(X-262,(Y-128)*.8)/90.+(((Y+np.floor(X/9)*3)%8)<1)*-.12+(noise(7,4,21)-.5)*.2,0,.99),W_[:5])
    fl_=f.poly([(236,152),(288,152),(274,134),(250,134)]); f.paint(fl_,np.clip(.72-(152-Y)*.012-(((Y-134)%5)<1)*.2-(np.abs((X-262)/(1+(Y-134)*.055)%6)<.8)*.12,0,.99),W_[:6])
    a2=((np.abs(X-262)<11)&(Y>=113)&(Y<135))|((((X-262)/11.)**2+((Y-113)/10.)**2<1)&(Y<114)); rim=((np.abs(X-262)<14)&(Y>=113)&(Y<135))|((((X-262)/14.)**2+((Y-113)/13.)**2<1)&(Y<114)); f.paint(rim&~a2,.62,W_[:5]); f.paint(a2,np.clip((Y-100)/60.,0,.42),hx('0c1430 14204a 1c3060 2c4878')); [f.px(x,y,hx('8cb0c0')[0]) for x,y in ((257,110),(266,107),(268,117))]; f.a[a2&(Y>127+np.abs(X-262)*.15)]=nt[2]; f.a[a2&(Y>=133)]=nt[1]
    # both leaves pushed back flat against the sides of the passage, iron bands and all
    DW=hx('1c1420 3c2830 5c4038 845c44 b08458')
    for sd in (-1,1):
        X_=lambda a: 262+sd*a
        q=f.poly([(X_(26),103),(X_(18),101),(X_(15),106),(X_(15),142),(X_(26),153)]); f.paint(q&ps,np.clip(.62-np.abs(X-262)/60.-((X%4)<1)*.25+(noise(2,14,31)-.5)*.3,0,.99),DW); f.a[edge(q)&ps]=DW[0]
        for y0,y1 in ((112,113),(142,135)): f.line(X_(26),y0,X_(15),y1,IRON[3]); f.line(X_(26),y0+1,X_(15),y1+1,IRON[1])
    # the raised portcullis shows its teeth under the arch
    for x in range(240,286,6): 
        yt=int(108-26*.95*math.sqrt(max(0,1-((x-262)/26.)**2))); f.a[rect(x-1,yt,x+1,yt+9)]=IRON[2]; f.a[rect(x-1,yt,x,yt+9)]=IRON[3]; f.px(x-1,yt+9,IRON[1])
    f.a[ps&(np.abs(Y-90)<1)]=IRON[1]
    # low side walls that follow the ramp, then the baskets
    for sd in (-1,1):
        x0,y0=gx+sd*30,150; x1,y1=gx-8+sd*118,212; pts=[(x0,y0-12),(x1,y1-34),(x1+sd*16,y1-34),(x1+sd*16,y1+4),(x1,y1+4),(x0,y0+4)]; m=f.poly(pts); stones(f,m,min(x0,x1)-20,max(x0,x1)+24,136,218,8,15,nt,60+sd); tp=f.poly([(x0,y0-14),(x1,y1-37),(x1+sd*17,y1-37),(x1+sd*17,y1-32),(x1,y1-32),(x0,y0-11)]); f.paint(tp,.86,nt); 
        m=((X<gx-8-118-14) if sd<0 else (X>gx-8+118+14))&(Y>=176)&(Y<214); stones(f,m,0,480,176,214,9,18,nt,70+sd); f.paint(((X<gx-138) if sd<0 else (X>gx+122))&(Y>=172)&(Y<177),.88,nt)
    f.shift((Y>=210)&(Y<216)&((X<120)|(X>392)),[(nt[i],nt[max(i-2,0)]) for i in range(1,7)])
    W_=hx('2c1c30 5c3034 945038 cc8444 f0bc68 fce4a0 fff4cc'); fl=1+.07*math.sin(3*TH[0])
    for x,y,k in [(160,140,1),(301,110,2),(70,140,3),(436,140,4)]:   # both torches stand on the wall beside the road
        d=np.hypot((X-x),(Y-y-30)*1.15)/fl
        for lim,q in ((36,1),(22,1)):
            z=d+(noise(6,4,k+8)-.5)*12<lim; z&=~ar(26,108); f.shift(z,[(nt[i],W_[i]) for i in range(1,7)]+([(W_[i],W_[min(i+1,6)]) for i in range(5,0,-1)] if lim==22 else []))
        basket(f,x,y,k)
    return dict(keep=reg,causeway=f)
# ---------- day 2: toll bridge
def d2():
    r=np.random.default_rng(15); P=dict(DAY,mx=70,kx=138); base=layer(); over(base,knight1.region(P)); over(base,knight1.windmill(P)); reg=grade(base,*AFT); f=layer()
    wt=hx('1c3c50 2c5c6c 44808c 6ca8a4 a0ccb8 d4e8cc fcfcec')
    # river behind the bridge, coming from the fields, then under the arch
    yy=np.arange(H)-OY; t=np.clip((Y-164)/60.,0,3); rx=178+np.sin(t*2.4)*-26-t*14; m=(Y>=166)&(np.abs(X-rx)<4+t*46); n=lnoise(12,1.7,5); f.paint(m,np.clip(.62+(n-.5)*.7-(Y-166)*.002,0,.99),wt,.1); f.a[edge(m)&(Y<215)]=GRA[0]
    for y in range(176,214,4): f.grass([x for x in range(W) if 2<abs(x-(178+math.sin((y-164)/60.*2.4)*-26-(y-164)/60.*14))-(4+(y-164)/60.*46)<16],lambda x:y,8,GRA,r,.6)
    lo=Y>=236; f.paint(lo,np.clip(.55+(lnoise(18,2,8)-.5)*.7-(Y-236)*.0022,0,.99),wt,.1)
    # near banks
    for sd,xb in ((-1,52),(1,428)): m=((X<xb-(Y-230)*.12+(n1(H,9,3)*10)[:,None]) if sd<0 else (X>xb+(Y-230)*.12-(n1(H,9,4)*10)[:,None]))&(Y>=228); f.paint(m,np.clip(.45+(noise(12,5,7)-.5)*.6,0,.99),GRA,.1)
    for y in range(232,372,6): f.grass([x for x in range(W) if x<50-(y-230)*.12 or x>434+(y-230)*.12],lambda x:y+r.integers(-2,3),11,GRA,r,.7)
    # the bridge: gently humped roadway, parapet behind the hero, arches in front
    dk=lambda x:210+np.maximum(np.abs(x-240)-110,0)**1.35*.075; Dk=dk(X)
    pr=(Y>=Dk-22)&(Y<Dk+2); stones(f,pr,0,480,176,244,7,14,STO,31); cp=(Y>=Dk-26)&(Y<Dk-21); f.paint(cp,np.clip(.88-(Y-Dk+26)*.08-((X%23)<1)*.4,0,.99),STO); f.a[cp&(Y>=Dk-22)]=STO[1]
    rd=(Y>=Dk)&(Y<Dk+28); u=X; b,h=vor(u/9.,(Y-Dk)/4.6,8); f.paint(rd,np.clip(.62+(h-.5)*.3-(b<.13)*.4+(noise(20,3,4)-.5)*.3,0,.99),STO,.1)
    fc=(Y>=Dk+28)&(Y<Dk+62+np.maximum(np.abs(X-240)-60,0)*.7)&(X>30)&(X<450); ar=lambda cx,a,top:(((X-cx)/a)**2+((Y-(top+a*.92))/(a*.92))**2<1)|((np.abs(X-cx)<a)&(Y>top+a*.92))
    bx=(X>24)&(X<456)&(Y>=Dk+28)&(Y<340); hole=ar(240,82,254)|ar(74,40,276)|ar(406,40,276); rim=(ar(240,92,244)|ar(74,48,268)|ar(406,48,268))&~hole
    stones(f,bx&~hole,0,480,230,344,10,20,STO,33); a=np.arctan2(Y-329,X-240); f.paint(bx&rim,np.clip(.66-(np.abs((a*14)%1)<.09)*.5-(X-240)/900.+(noise(5,5,9)-.5)*.35,0,.99),STO); 
    f.shift(bx&~hole&(Y>321+(n1(W,7,91)*26-13)[None,:]+(noise(4,3,92)-.5)*8),[(STO[i],GRA[max(i-2,0)]) for i in range(1,7)]); f.paint((Y>=Dk+27)&(Y<Dk+32)&(X>20)&(X<460),np.clip(.9-(Y-Dk-27)*.09-((X%31)<1)*.4,0,.99),STO); f.a[(Y>=Dk+32)&(Y<Dk+33.5)&(X>20)&(X<460)]=STO[0]
    vault=hole&(Y<Dk+62)&bx; d=np.hypot(X-240,(Y-329)*1.08); f.a[hole&bx&(Y<316)&(np.abs(X-240)<82)&(d>68)]=STO[0]
    f.paint((Y>=338)&(Y<342)&bx&~hole,.8,wt)
    for y in (300,326,346):   # current passing under
        for k in range(12): x=(k*43+int(TH[0]/(2*math.pi)*43)+y)%480; 
    f.a[(Y>262)&(lnoise(22,1.6,12)>.70)&(hole|(Y>342))&(X>40)&(X<440)&~(hole&(Y<316)&(np.abs(X-240)<82)&(d>68))]=wt[5]
    # keeper's hut, empty; one shutter hangs loose
    x0,x1,yb,tp=240,292,212,156; f.a[ell(270,yb+1,36,4)]=STO[0]; m=rect(x0,tp,x1,yb); g=noise(24,2,6)-.5; pl=(Y-tp)%8; obj(f,m,.56+g*.5-(pl<1)*.34-(X-x0)/200.+.05,WD); 
    for x in (x0,x1-5): thick(f,x+2,tp,x+2,yb,5,WD,.62,x)
    f.a[rect(246,178,261,yb)]=WD[0]; f.paint(rect(247,204,261,yb),.2,WD); w=rect(270,176,284,190); f.a[w]=WD[0]; sw=int(3+2.5*math.sin(TH[0])); q=f.poly([(284,175),(284+sw+4,178),(284+sw+4,192),(284,190)]); obj(f,q,.6,hx('4c1428 781c2c a82c30 d04a38')); q=f.poly([(269,176),(262,177),(263,192),(269,190)]); obj(f,q,.7,hx('4c1428 781c2c a82c30 d04a38'))
    knight1_thatch=thatch(f,266,122,162,38,hx('3c2c34 6c5038 a08044 ccac54 ecd478 fcf0ac'),5,.75)
    # snapped barrier: stub on its post, the rest on the road
    def pole(a,b,cc,d,s):
        t=((X-a)*(cc-a)+(Y-b)*(d-b))/math.hypot(cc-a,d-b); z=thick(f,a,b,cc,d,5,hx('5c5454 9c9080 d4c8a8 f4ecd0 fffcec'),.6,s); k=z&((t//9)%2==0)&~edge(z); f.paint(k,np.clip(.6-(Y-min(b,d))*.02,0,.99),hx('781c2c a82c30 d04a38 ec7450'))
    thick(f,224,216,224,184,7,WD,.55,7); pole(230,190,208,176,3); pole(134,236,190,231,5); 
    for k in range(5): f.line(208,176+k-2,204-k%2*3,173+k-1,STRAW[4])
    for x,y in [(140,209),(352,214),(60,222)]: clump(f,x,y,9,4,GRA[:5],r)
    return dict(fields=reg,bridge=grade(f,*AFT))
CC='98a8b4 b8c0c0 d8d6c8 f0e8d2 fcf6e4'; CE='4c5c74 846c68 c08054 ecac5c fcdc90'; CR='4c586c 647080 7c8890 98a2a4 b4bab4'; SE='1c2c54 2c4870 4c6c84 80948c bcb080 e8c070 f8dc98'
SC={
 'knight-day2':dict(title='The toll bridge',sky=gsky('3c74ac 5490bc 74aac4 a0c4c8 ccd8cc ece6cc f8f0d4'),clouds=[(cl([(90,112,80,60,150,3),(420,118,90,70,170,4)],CC),1.6),(cl([(260,30,90,70,190,6),(60,-30,70,44,120,8)],CC),2.6)],frame=d2),
 'knight-day3':dict(title='The old battlefield',sky=gsky('34405a 44526a 58687c 70808c 8c989c a8b0ac'),clouds=[(cl([(q,40+(q*37%30),90,40,130,q+3) for q in (60,200,340,440)],CR),2.2),(cl([(q,-50+(q*53%40),100,46,150,q+5) for q in (0,130,260,400)],CR),4)],rooks=[(158,58),(180,50),(198,64),(174,72)],frame=d3),
 'knight-day4':dict(title='The quarry',sky=gsky('3c5c8c 5880a0 88a4a8 bcbc9c ecc47c fcd888 fce8a8'),clouds=[(cl([(120,60,90,30,120,3),(380,76,90,30,120,4),(250,-20,80,26,100,5)],'7c7484 b48c78 e8b068 fcd484 fff0b8',(.6,.3)),1.6)],frame=d4),
 'knight-day5':dict(title='The shuttered town',sky=gsky('7890a4 8ca2b0 a4b4bc bcc6c4 d4d8cc e4e4d4'),clouds=[(cl([(100,0,100,26,110,3),(360,30,110,28,110,4)],'a4b4bc b8c4c4 ccd2cc e0e2d4 f0f0e0'),1.4)],frame=d5),
 'knight-day6':dict(title='The causeway',sky=moonsky,clouds=[(cl([(120,-20,90,18,110,3),(400,20,90,20,110,4)],'1c2c54 2c4470 446488 7c9cac b4ccc8',(.4,-.6)),1.8)],frame=d6),
 'knight-rest2':dict(title='Wagon camp, oak hills',sky=gsky(SE),clouds=[(cl([(110,70,90,34,120,3),(390,60,90,40,120,4),(240,-20,80,26,100,6)],CE,(.6,.55)),1.6)],frame=lambda:dict(hills=grade(oakhills(),*EVG),camp=knight_camp.fore())),
 'knight-rest3':dict(title='Wagon camp, under the keep',sky=gsky(SE),clouds=[(cl([(70,60,90,34,120,3),(420,40,90,40,120,4)],CE,(.6,.55)),1.6)],frame=lambda:dict(keep=grade(underkeep(True,1.08,54),*EVG),camp=knight_camp.fore())),
}
