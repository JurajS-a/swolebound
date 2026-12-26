"""Rest day: wagon camp at the roadside. A foreground only, so it can sit over any region in evening light."""
from kit import *
GR=hx('10182a 182636 24383a 40503a 74703c b89a48'); DI=hx('1a1a2c 30283a 54403c 86603c c08c48 f0c868'); STO=hx('141626 24283a 3e4048 665c50 a08058 e0b468')
WD=hx('1a1424 30222c 543830 845834 bc8844 ecc06c'); RED=hx('341028 601a2c 94282c c44830 ec8848'); CRM=hx('443c4c 7c6858 b49468 e4c484 fcecb4'); IR=hx('121420 24283a 40485a 6c7078 b0a084 fce4a4'); STR=hx('3c2834 6c4830 a87834 dcac4c f8dc84'); FI=hx('a82c24 dc5c24 f49c38 fcd45c fff4b8')
FX,FY=264,222   # the fire: everything here is lit from this point
def lit(cx,cy,r): return np.exp(-np.hypot(X-cx,(Y-cy)*1.8)/r)
def wheel(f,x,y,R,seed):
    d=np.hypot(X-x,Y-y); a=np.arctan2(Y-y,X-x); fx=(X-x)/R*.28
    for k in range(5): an=.3+k*math.pi/5*1.0; thick(f,x-math.cos(an)*R*.9,y-math.sin(an)*R*.9,x+math.cos(an)*R*.9,y+math.sin(an)*R*.9,3,WD,.5,seed+k,out=False)
    m=(d<R)&(d>R-4.5); obj(f,m,.42+fx+(noise(4,4,seed)-.5)*.35-((a*5/math.pi*1.0)%1<.05)*.4,WD); f.paint((d<R)&(d>R-1.6),np.clip(.4+fx*1.6,0,.99),IR); obj(f,d<4.5,.55+fx*2,WD); f.a[d<1.6]=IR[0]
def wagon(f):
    f.a[ell(112,217,76,6)&(Y>=209)]=GR[0]
    wheel(f,86,196,19,5)
    # shafts rest on the ground to the left
    thick(f,62,184,14,216,4,WD,.5,3); thick(f,66,186,22,220,4,WD,.42,4)
    for k in range(3): board(f,rect(58,167+k*7,172,173+k*7),WD,40+k,.52-k*.05)
    for x in (62,112,164): obj(f,rect(x,163,x+4,191),.5+(X-x)*.08,WD)
    board(f,rect(54,188,176,193),WD,48,.45)
    # hoops and striped awning
    cx,ry=114,54; u=(X-cx)/60.; top=165-ry*np.sqrt(np.clip(1-np.abs(u)**2.6,0,1)); sagv=np.abs(np.sin((X-54)*math.pi/30.))*3
    m=(np.abs(u)<1)&(Y>=top+3-sagv)&(Y<165+np.where((X//10)%2==0,3,0)); st=((X-54)//10)%2==0; t=(Y-top)/ry
    L=.50+u*.24-np.clip(t-.25,0,1)*.28+(noise(7,16,9)-.5)*.4+(sagv/3-.5)*.18
    f.paint(m&st,np.clip(L,0,.99),RED,.1); f.paint(m&~st,np.clip(L,0,.99),CRM,.1); f.a[edge(m)]=RED[0]; f.shift(m&(Y>=161)&(Y<163),[(q[i],q[max(i-1,0)]) for q in (RED,CRM) for i in range(5)])
    # right mouth of the wagon: dark inside, a hanging pot and sack
    m=ell(170,140,9,25)|(rect(161,140,179,165)&(np.abs(X-170)<9)); f.a[m]=RED[0]; f.paint(m&~edge(m)&(X<170),.3,RED); f.a[edge(m)&(X>169)]=CRM[3]
    m=ell(170,160,7,9)&(Y<167); obj(f,m,.55+(X-170)/22.-(Y-160)/40.,hx('30283a 54403c 86603c c08c48 e8b868')); f.a[rect(167,151,173,153)]=hx('30283a')[0]
    f.line(150,168,150,174,WD[0]); obj(f,ell(150,179,6,5),.5+(X-150)/16.-(Y-179)/20.,IR); f.a[rect(144,174,157,176)]=IR[3]
    wheel(f,136,198,22,7)
def donkey(f,x,yb):
    """asleep on folded legs, facing the fire on the left"""
    c=hx('1c1a28 3a3440 5e5048 8c7458 c09a68 e8c488'); mz=hx('5c5250 a08c74 e0cc9c '); lt=lambda q,k:-(X-q)/k
    f.a[ell(x+4,yb,38,4)]=GR[0]
    b=(ell(x+10,yb-14,27,14)|ell(x+24,yb-13,15,14)|ell(x-8,yb-14,14,13))&(Y<yb); obj(f,b,.44+lt(x+8,90)-(Y-yb+14)/44.+(noise(6,5,3)-.5)*.25,c)
    obj(f,ell(x+20,yb-5,15,6)&(Y<yb+1),.44+lt(x+20,70)-(Y-yb+5)/26.,c); obj(f,rect(x+4,yb-4,x+24,yb+1),.40+lt(x+14,60),c); f.a[rect(x+4,yb-4,x+8,yb+1)]=c[0]
    obj(f,f.poly([(x-20,yb-6),(x-4,yb-8),(x+2,yb-1),(x-20,yb)]),.5+lt(x-10,40),c); f.a[rect(x-22,yb-4,x-18,yb+1)]=c[0]
    n=f.poly([(x-20,yb-31),(x-11,yb-35),(x+4,yb-24),(x+4,yb-10),(x-14,yb-10),(x-18,yb-20)]); obj(f,n,.52+lt(x-10,46)-(Y-yb+22)/70.+(noise(4,6,8)-.5)*.2,c)
    for k in range(20): f.line(x-11+k*.85,yb-35+k*.62,x-9+k*.95,yb-38+k*.7,c[k%2])
    thick(f,x-11,yb-33,x-1,yb-45,5,c,.42,2); e_=3*max(0,math.sin(TH[0]*2))*(TH[0]<math.pi/2); thick(f,x-15,yb-33,x-9-e_,yb-48+e_,5,c,.62,3); thick(f,x-14,yb-36,x-10-e_,yb-45+e_,2,mz,.5,2,out=False)
    h=f.poly([(x-20,yb-36),(x-11,yb-34),(x-10,yb-27),(x-18,yb-18),(x-27,yb-9),(x-34,yb-10),(x-34,yb-15),(x-27,yb-25)]); obj(f,h,.62+lt(x-22,44)-(Y-yb+22)/70.,c)
    m=ell(x-31,yb-11.5,5.2,4.4); obj(f,m,.72-(Y-yb+12)/14.,mz); f.a[OY+yb-13:OY+yb-11,x-35:x-33]=c[0]; f.line(x-24,yb-25,x-20,yb-24,c[0]); f.px(x-20,yb-25,c[0]); f.line(x-24,yb-26,x-21,yb-26,c[4])
def armour(f,x,yb):
    f.a[ell(x+3,yb,20,4)]=GR[0]
    thick(f,x,yb,x,yb-78,4,WD,.5,3); thick(f,x-15,yb,x,yb-14,3,WD,.6,4); thick(f,x+15,yb,x,yb-14,3,WD,.4,5); thick(f,x-23,yb-60,x+23,yb-60,3,WD,.6,6)
    lt=lambda k:-(X-x)/k  # fire is on the left
    # cape in the class red behind, then chest plate
    m=f.poly([(x-17,yb-60),(x+17,yb-60),(x+23,yb-18),(x+14,yb-13),(x+6,yb-17),(x-3,yb-12),(x-12,yb-16),(x-20,yb-13)]); obj(f,m,.42+lt(60)+np.sin(X*.62+Y*.03)*.24,RED)
    y=yb-61; d=Y-y; hw=np.where(d<6,10+d*.7,np.where(d<17,14.2,14.2-(d-17)*.52)); m=(np.abs(X-x)<hw)&(d>=0)&(d<27)&~ell(x,y-1,5.5,4.5)
    obj(f,m,.44+lt(46)-(d-9)/70.-(np.abs(X-x)<.7)*.22+ell(x-6,y+8,4,6)*.16-((np.abs(d-15+np.abs(np.abs(X-x)-6)*.25)<.8)*.2),IR)
    f.a[m&(np.abs(d-25)<1)]=hx('a87030')[0]; f.a[m&(d==1)]=hx('e8b450')[0]
    for k in range(3): m=(np.abs(X-x)<10.5+k*1.6)&(d>=27+k*5)&(d<32+k*5); obj(f,m,.44+lt(44)-(d-27-k*5)*.06,IR)
    for s in (-1,1):
        q=x+s*17
        m=(np.abs(X-q-s*2)<4)&(d>=8)&(d<21); obj(f,m,.44-(X-q-s*2)/12.+lt(90),IR)
        m=(np.abs(X-q-s*3)<3.6+(d-21)*.12)&(d>=22)&(d<33); obj(f,m,.44-(X-q-s*3)/12.+lt(90),IR); f.a[m&(d==22)]=hx('a87030')[0]
        m=ell(q+s*3,y+35,3.6,3.2); obj(f,m,.3+lt(80),hx('1a1424 30222c 543830 845834'))
        for k in (2,1,0): m=ell(q+s*(.5+k*.8),y+4+k*4,7.2-k*.9,5)&(d<6+k*4); obj(f,m,.48+lt(75)-(d-k*4-3)/20.,IR)
        f.a[ell(q+s*.5,y+4,7.2,5)&(d==5)]=hx('c88838')[0]
    obj(f,ell(x,yb-79,5,6),.55+lt(14),WD)
    # greaves on the ground, shield against the stand
    for q in (x-12,x-3): m=(np.abs(X-q)<3.6-np.abs(Y-yb+10)*.08)&(Y>=yb-17)&(Y<yb+1); obj(f,m,.6-(X-q)/9.,IR); obj(f,rect(q-5,yb-3,q+4,yb+2),.5-(X-q)/14.,IR)
    sx=x+22; w=np.where(Y<yb-16,12,12*np.sqrt(np.clip(1-((Y-yb+16)/18.)**2,0,1))); m=(np.abs(X-sx)<w)&(Y>=yb-34)&(Y<yb+3); obj(f,m,.5-(X-sx)/40.+(noise(6,6,3)-.5)*.3,RED)
    f.paint(edge(m),np.clip(.62-(X-sx)/28.,0,.99),IR); g=hx('844c28 c88838 f4cc60'); tw=m&((np.abs(X-sx)<5)&(Y>=yb-24)&(Y<yb-11)|(np.abs(X-sx)<7)&(Y>=yb-28)&(Y<yb-23)&~((np.abs(np.abs(X-sx)-3)<1)&(Y<yb-26))); f.paint(tw,np.clip(.6-(X-sx)/16.,0,.99),g); f.a[rect(sx-1,yb-16,sx+2,yb-11)]=RED[0]
_F=[]
def _loopfire():   # noise that wraps every 64 rows, so the flames can climb for ever
    if not _F:
        a=noise(5,8,12,3)[:64]; w=(np.arange(64)/64.)[:,None]; b=noise(5,8,13,3)[:64]; t=a*(1-w)+np.roll(a,64,0)*0+w*np.concatenate([a[:0],noise(5,8,12,3)[-64:]])
        a2=noise(5,8,12,3); t=a2[64:128]*(1-w)+a2[:64]*w; _F.append(np.tile(t,(H//64+2,1))[:H-H%64+64])
    return _F[0]
def fire(f,x,y):
    f.a[ell(x,y+2,23,6.5)]=DI[0]
    S=[(x+math.cos(a)*19,y+1+math.sin(a)*5.2) for a in np.linspace(-math.pi*.98,math.pi*.9,14)]
    for sx,sy in S[:7]: obj(f,ell(sx,sy,4.2,3),.62-(sy-y)*.02+(X-sx)*(x-sx)/260.,STO)
    f.paint(ell(x,y,14,3.6),np.clip(1-np.hypot((X-x)/14,(Y-y)/3.6)+(noise(3,2,4)-.5)*.6,0,.99),hx('30283a 601a2c a82c24 dc5c24 f49c38'))
    for a,b,c_,d in [(-14,2,9,-9),(14,2,-8,-10),(-6,4,3,-13)]: thick(f,x+a,y+b,x+c_,y+d,5,hx('1a1424 30222c 543830 a04c2c'),.45,9)
    k0=int(TH[0]/(2*math.pi)*64); n=np.roll(_loopfire(),-k0,0)[:H]-.5
    for sc,i,dy in [(1,0,0),(.82,1,1),(.64,2,2),(.44,3,3),(.24,4,3)]:
        for ox,h,w,ln in [(0,40,9.5,5),(-7,23,6,-3),(8,26,6,4)]:
            h=h*(1+.13*math.sin(TH[0]*2+ox)); t=np.clip((y+dy-Y)/(h*sc),0,1); hw=w*sc*(1-t)**.75*(1+.5*np.sin(np.clip(t*3.2,0,3.1))); h2=h; cx=x+ox+ln*t*t*(1+.5*math.sin(TH[0]+ox))+np.sin(t*6+ox-TH[0]*2)*1.8
            f.a[(np.abs(X-cx+n*7*t)<hw)&(Y<=y+dy)&(Y>y+dy-h*sc)]=FI[i]
    for sx,sy in S[7:]: obj(f,ell(sx,sy,4.4,3.2),.34+(Y<sy-1)*.4,STO)
    for k in range(9):   # embers rise and die; each starts at its own moment
        p=(k/9.+TH[0]/(2*math.pi))%1; ex=x+(k*7%13-6)+p*12+math.sin(p*7+k)*3; ey=y-28-p*(28+k*3)
        if p<.93: f.px(ex,ey,FI[int(np.clip(3-p*3.4,0,3))]); f.px(ex,ey+1,FI[int(np.clip(2.6-p*3,0,3))])
def bucket(f,x,yb):
    f.a[ell(x-4,yb,19,4)]=DI[0]; t=(Y-(yb-23))/23.; hw=10+3.5*t; u=(X-x)/hw; m=(np.abs(u)<1)&(Y>=yb-23)&(Y<yb+2-u*u*3); a=np.arcsin(np.clip(u,-1,1))*3.2
    obj(f,m,.46+u*.36-(np.abs(a%1)<.14)*.3+(noise(2,12,8)-.5)*.3,WD)
    for k in (.2,.78): f.paint(m&(np.abs(t-k)<.055),np.clip(.4+u*.45,0,.99),IR)
    e=ell(x,yb-23,10.5,3.2); f.paint(e,np.clip(.62+(X-x)/40.+(noise(8,1.5,2)-.5)*.4,0,.99),WD); f.a[edge(e)&(Y>=yb-23)]=WD[1]
def fore():
    r=np.random.default_rng(31); f=layer(); g=lit(FX,FY,48)*(1+.05*math.sin(TH[0]*3)+.04*math.sin(TH[0]*5+1)); LT=lit(FX,FY,48)
    e=n1(W,26,4)*6-3; m=Y>=205+e[None,:]
    f.paint(m,np.clip(.26+(noise(18,4,5)-.5)*.5+g*.66,0,.999),GR,.2)
    k1=213+(n1(W,40,6)-.5)*6+np.abs(np.arange(W)-238)**1.7*.0022; k2=249+(n1(W,40,7)-.5)*8-np.abs(np.arange(W)-238)**1.7*.0016
    pth=m&(Y>=k1)&(Y<k2); f.paint(pth,np.clip(.20+(noise(26,2.6,8)-.5)*.4+(noise(5,2,9)-.5)*.2+g*.78,0,.999),DI,.15)
    def tuft(ys,h,dens):
        for y in ys:
            for x in range(W):
                yy=y(x) if callable(y) else y
                if r.random()>dens or k1[x]+2<yy<k2[x]: continue
                l=float(LT[int(np.clip(yy+OY,0,H-1)),x]); hh=h*r.uniform(.5,1.2); ln=r.normal(0,2)+sway(x+yy,1.6); i=int(np.clip(l*4.2+r.uniform(0,1.6),0,4)); yy+=r.integers(-2,3)
                for q in range(int(hh)): t=q/hh; f.px(x+ln*t*t,yy-q,GR[min(i+(t>.6),5)])
    tuft([lambda x:206+e[x]],10,.8); tuft([lambda x:k1[x]],6,.45)
    w_=layer(); wagon(w_); w_.a=np.roll(w_.a,20,1); over(f,w_)   # 20 px in, so the big wheel is whole on a phone
    # roadside thorn bush and a low boundary stone behind the armour
    hd=hx('101828 1a2834 2a3c36 4c5030 847038'); 
    for x,y,a,b in [(352,200,22,14),(376,192,28,22),(410,200,30,16),(452,190,36,26),(478,200,24,20)]: f.leaves(x,y,a,b,int(a*b*2.1),hd,r,lx=-.7,ly=-.5,bias=-.15,sw=.6)
    donkey(f,424,221); armour(f,291,219); bucket(f,205,223); fire(f,FX,FY)
    for x,y in [(226,236),(292,238),(181,241),(328,243)]: f.a[ell(x+(3 if x>FX else -3),y+1,5,2)]=DI[0]; obj(f,ell(x,y,4,2.6),.5+(X-x)*(1 if x<FX else -1)/12.-(Y-y)/9.,STO)
    # firewood, and the bread and jug waiting for supper
    for x,y in [(226,229),(232,231)]: pass
    for i,(x,y) in enumerate([(346,238),(356,238),(366,238),(351,230),(361,230)]):
        obj(f,rect(x,y-4,x+26,y+5),.36-(Y-y)/30.+(noise(12,2,i+50)-.5)*.4,WD); q=ell(x,y,5,5); obj(f,q,.78-np.hypot(X-x,Y-y)*.05-(np.hypot(X-x,Y-y).astype(int)%2)*.16,WD); 
    f.trunk(474,26,-120,268,hx('101622 1a2230 2c3038 4c4236 7c6038'),61,12,light=-.5,streak=.6,wob=.5)
    tuft(range(256,372,5),12,.62)
    for x,y in [(478,8),(446,-2),(410,-10),(470,-60),(430,-84),(474,-110)]: f.leaves(x,y,32,15,520,hd,r,size=3,bias=-.1,sw=1)
    return f
