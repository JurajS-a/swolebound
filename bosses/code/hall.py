"""Knight day 7, the roofless hall. Same layers and format as backgrounds/moving, drawn for the upright phone strip (x 142 to 336)."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'scenekit'))
from kit import *
from knight1 import STO,WD,RED,IRON
SNOW=hx('8494a8 b0bcc4 d8dcd8 f4f2e8'); FAR=hx('4c5468 646c7c 80868c a09e98 bcb8a8 d4ceb8'); MID=hx('343648 4c4e5c 686870 8a857e aca38e ccc0a0 e6dab4')
FLO=hx('2a2c3e 42444f 5e5e62 807a72 a0967f beb292 d8cca4'); MOSS=hx('232c34 3c4a40 5e6c48 8c9458')
def sky():
    c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/250.,0,1),0,.999),hx('8c9cac 9caab4 acb8bc bcc4c4 ccd0ca dcdcd0 e8e6d6'),.45); return c
def snowcap(c,m,seed,d=3):
    "snow lies on whatever faces up inside mask m"
    t=np.zeros_like(m); n=n1(W,7,seed)
    for k in range(d): q=m&~np.roll(m,k+1,0); t|=q&(n[None,:]>k/float(d)*.75+.12)
    c.paint(t,np.clip(.95-(np.roll(t,-1,0)==0)*.45,0,.99),SNOW)
def banner(f,x,y,w,h,ramp,seed,ph):
    thick(f,x-3,y-1,x+w+3,y-1,3,WD,.6,seed)
    for i in range(w):
        u=i/w; l=h-abs(u-.5)*-10+math.sin(i*1.9+seed)*3+(8*math.sin(i*.55+seed) if i%7<4 else -4)
        for j in range(int(l)):
            t=j/h; fo=math.sin(i*.62+math.sin(TH[0]-t*3+ph)*.9*t+t*.8)*.5; dx=round(1.7*t*t*math.sin(TH[0]-t*2.5+ph)); v=.52+fo*.36-(t*.12)
            f.px(x+i+dx,y+j,ramp[int(np.clip(v,0,.999)*len(ramp))])
            if abs(i-w/2+.5)>w/2-3 and abs(i-w/2+.5)<w/2-1: f.px(x+i+dx,y+j,hx('5b3021 935a26 c78b32 ebbd55')[int(np.clip(v,0,.99)*4)])
            # a small keep as the crest
            a,b=i-w//2,j-int(h*.38)
            if -5<=a<=4 and -7<=b<=6 and not(b<-4 and (a+5)%4>1) and not(-1<=a<=0 and b>2): f.px(x+i+dx,y+j,hx('5b3021 935a26 c78b32 ebbd55')[int(np.clip(v+.1,0,.99)*4)])
def column(f,x,yb,w,ytop,ramp,seed,broken=False,out=True):
    hw=w/2; u=(X-x)/hw; e=(noise(max(w*.35,3),5,seed+2)[:]*w*.9-w*.2) if broken else 0
    m=(np.abs(u)<1)&(Y<yb-w*.42)&(Y>=ytop+(e if broken else 0)+(u*w*.22 if broken else 0)); L=.60-u*.34-(u>.72)*.10
    dh=max(9,int(w*.85)); row=np.floor((Y-yb)/dh); jy=(Y-yb)%dh; g=(noise(w*.35,w*.3,seed)-.5)*.42; sd=(np.sin(row*91.7+seed)*43758.5)%1
    L=L+g+(sd-.5)*.12-(jy<1)*.32+(jy==1)*.12+(np.abs(u+.55)<.10)*.10; f.paint(m,np.clip(L,0,.99),ramp,.1)
    if out: f.a[edge(m)&(u>.2)]=ramp[0]
    snowm=m.copy()
    for k,(a,h) in enumerate([(1.35,.16),(1.2,.14),(1.08,.12)]): # stepped foot
        y1=yb-w*.16*k; q=(np.abs(X-x)<hw*a)&(Y<y1)&(Y>=y1-w*h-1); f.paint(q,np.clip(.66-u*.30+g+((Y-(y1-w*h-1))<1.5)*.2,0,.99),ramp); f.a[q&(Y>=y1-1)]=ramp[0]
    if not broken:
        for k,(a,h) in enumerate([(1.12,.10),(1.28,.16),(1.48,.20)]):
            y0=ytop-w*.18*k; q=(np.abs(X-x)<hw*a)&(Y<y0)&(Y>=y0-w*h-1); f.paint(q,np.clip(.62-u*.26+g+((Y-(y0-w*h-1))<1.5)*.22,0,.99),ramp); f.a[q&(Y>=y0-1)]=ramp[0]; snowm|=q
    snowcap(f,snowm,seed,max(2,int(w*.12)))
def beam(f,x0,y0,x1,y1,w,seed):
    for k in range(12): t=k/11; f.a[ell(x0+(x1-x0)*t+5,max(y0,y1)*.35+(y0+(y1-y0)*t)*.65+w*.5,w*.9,2.6)]=FLO[1]
    m=thick(f,x0,y0,x1,y1,w,WD,.52,seed); n=thick(f,x0,y0-w*.30,x1,y1-w*.30,max(2,w*.3),WD,.78,seed+4,out=False); snowcap(f,m|n,seed,3)
    for t in (.22,.7): q=ell(x0+(x1-x0)*t,y0+(y1-y0)*t,1.6,1.6); f.a[q]=IRON[1]
def throne(f,x,yb):
    G=MID
    for k in range(3): # steps
        a,b=52-k*9,yb-k*7; q=rect(x-a,b-7,x+a,b); g=(noise(9,4,60+k)-.5)*.4; f.paint(q,np.clip(.42+g-(X-x)/a*.12-(((X+k*13)%26)<1)*.25,0,.99),G); q=rect(x-a,b-9,x+a,b-6); f.paint(q,np.clip(.86+g*.5-(X-x)/a*.1,0,.99),G); f.a[rect(x-a,b-1,x+a,b)]=G[0]
    y=yb-21; g=(noise(6,6,71)-.5)*.35
    bk=f.poly([(x-19,y),(x-19,y-84),(x-13,y-92),(x-9,y-88),(x,y-104),(x+9,y-88),(x+13,y-92),(x+19,y-84),(x+19,y)]); obj(f,bk,.62+g-(X-x)/90.,G)
    inn=f.poly([(x-12,y-20),(x-12,y-76),(x,y-90),(x+12,y-76),(x+12,y-20)]); f.paint(inn,np.clip(.26+g-(X-x)/80.+(X-x<-9)*-.15,0,.99),G); f.a[edge(inn)&(X<=x)]=G[0]
    cr=rect(x-1,y-74,x+2,y-52)|rect(x-6,y-68,x+7,y-65); f.paint(cr,.55,G) # cross cut in the back
    for s in (-1,1):
        q=ell(x+s*19,y-88,3.6,4.2); obj(f,q,.66-(X-x-s*19)/12.,G)
        q=rect(x+min(s*15,s*26),y-34,x+max(s*15,s*26),y); obj(f,q,.56+g-(X-x)/110.,G); q=rect(x+min(s*14,s*28),y-39,x+max(s*14,s*28),y-33); obj(f,q,.84-(X-x)/110.,G)
    q=rect(x-15,y-20,x+15,y-13); obj(f,q,.86+g*.4,G); q=rect(x-15,y-13,x+15,y); obj(f,q,.38+g,G)
    snowcap(f,bk&(Y<y-70),4,3); snowcap(f,rect(x-26,y-39,x+27,y),9,2) if 0 else None
def back():
    f=layer(); xx=np.arange(W)
    top=34+(np.floor(n1(W,11,5)*4)*7-10)+np.clip(np.abs(xx-215)-70,0,99)*-.35; m=(Y>=top[None,:])&(Y<198)
    # tall broken window: the sky shows through
    def arch(x,a,y0): return ((np.abs(X-x)<a)&(Y>=y0)&(Y<150))|((np.abs(X-x)+(y0-Y)*.62<a)&(Y<y0+1)&(Y>y0-a*1.6))
    ho=arch(268,19,92); rm=arch(268,25,92)&~ho&(Y<156); f.bricks(m&~ho,FAR,17,9,18,.05); f.bricks(rm&m,FAR,9,6,8,.2); e=edge(ho&m); f.a[e&(X>268)]=FAR[1]; f.a[e&(X<=268)]=FAR[5]; f.a[(m&~ho)&~np.roll(m,1,1)]=FAR[5]
    tr=ho&(rect(267,60,270,150)|((np.abs(np.hypot(X-258.5,Y-94)-8.5)<1.3)&(Y<96))|((np.abs(np.hypot(X-278.5,Y-94)-8.5)<1.3)&(Y<90)&(X<281))|(np.abs(np.hypot(X-268.5,Y-78)-6)<1.3)|(rect(249,118,268,121)))&~rect(266,104,272,123) # stone bars, partly broken out
    f.paint(tr,np.clip(.66-(Y-60)*.002-((X%3)<1)*.12,0,.99),FAR); f.a[tr&~np.roll(tr,-1,1)]=FAR[0]
    f.paint(rect(240,148,297,153),.9,FAR); f.a[rect(240,153,297,154)]=FAR[0]
    f.paint(rect(0,186,W,190)&m,np.clip(.8+(noise(8,3,2)-.5)*.3,0,.99),FAR); f.a[rect(0,190,W,191)]=FAR[0]
    snowcap(f,m&~ho,12,4); f.a[rect(243,146,295,148)&(noise(7,3,77)>.35)]=SNOW[3]
    r=np.random.default_rng(4)
    for x,y,rx_,ry_ in [(164,46,7,9),(168,56,4,8),(238,66,5,8),(312,74,8,7),(318,84,4,8),(120,90,7,9),(380,110,8,9)]: clump(f,x,y,rx_,ry_,hx('3c4a50 566458 78805c a0a070'),r,0,1.5) # ivy
    return f
def clouds(k):
    return cloudtile(0,hx('98a6b2 aeb8be c2c8c8 d6d8d0 eceade'),[[(60,20,100,34,130,3),(230,34,90,30,120,4),(400,18,110,36,130,5)],[(150,-50,120,34,150,7),(330,-62,100,30,130,8),(470,-44,90,26,110,9)]][k],(-.3,-.8),.3)
def frame():
    b=back(); f=layer(); r=np.random.default_rng(9)
    # bare flagpole behind the throne, its rope still knocking in the wind
    px=212; m=rect(px-2,-74,px+2,190); f.paint(m,np.clip(.72-(X-px)*.18+(noise(3,20,5)-.5)*.3,0,.99),hx('2c2430 5c4a48 8c7460 b89c78 dcc49c')); f.a[rect(px+1,-74,px+2,190)]=hx('2c2430')[0]; obj(f,ell(px,-77,4.5,4.5),.7-(X-px)*.07,hx('5b3021 935a26 c78b32 ebbd55 fbe79a')); obj(f,rect(px-1,-66,px+8,-63),.6,IRON)
    for y in range(-64,150): t=(y+64)/214.; f.px(px+6+2.4*math.sin(t*3.14)*math.sin(TH[0]-t*5)-t*2,y,hx('8f683e d8b878')[(y//3)%2])
    fl=Y>=196; f.a[fl]=FLO[1]; flags(f,fl,190,232,FLO,31,bw=52,rows=5.0,ext=.02)
    sh=fl&(Y<203); f.shift(sh,[(FLO[i],FLO[max(i-2,0)]) for i in range(1,7)])
    throne(f,190,206)
    for x,yb,w,t,rp,s,bk in [(148,205,20,18,MID,3,False),(326,205,20,64,MID,5,True),(96,214,30,-10,MID,7,False),(386,214,30,30,MID,8,True),(24,232,46,-70,STO,11,False),(458,232,46,-40,STO,12,False)]:
        f.a[ell(x+w*.35,yb,w*1.0,w*.16+1)]=FLO[0]; column(f,x,yb,w,t,rp,s,bk)
    banner(f,137,56,24,66,hx('4c1428 781c2c a82c30 d04a38'),3,0); banner(f,316,96,20,50,hx('4c1428 781c2c a82c30 d04a38'),8,1.6)
    beam(f,120,150,164,214,9,21); beam(f,300,205,372,226,10,24); beam(f,352,150,402,224,11,27); beam(f,40,230,122,222,11,30)
    for x,y,a in [(306,212,8),(318,219,11),(332,214,8),(341,224,9),(156,216,7),(146,221,9),(134,217,8),(352,231,7),(130,228,5),(300,220,4)]: rk=y+a*.4; f.a[ell(x+2,rk,a*1.2,a*.35)]=FLO[0]; obj(f,ell(x,y,a,a*.72)&(np.abs((X-x)+(Y-y)*.4)<a*.86)&(Y<rk),.60-(X-x)/a*.24-(Y-y)/a*.22+(noise(4,4,x)-.5)*.3,MID); snowcap(f,ell(x,y,a,a*.72)&(Y<rk),x,2)
    # daylight falls through the open roof: one hard edged pool on the floor
    p=((X-246)/92.)**2+((Y-228)/26.)**2+(noise(14,4,55)-.5)*.35; f.shift(fl&(p<1),[(FLO[i],FLO[min(i+1,6)]) for i in range(5,0,-1)])
    d=fl&(Y>286); f.shift(d,[(FLO[i],FLO[max(i-1,0)]) for i in range(1,7)])
    for k in range(34): # snow blown into the corners, and grass in the joints
        x=int(r.choice([r.uniform(142,172),r.uniform(300,336),r.uniform(0,142),r.uniform(336,480)])); y=r.uniform(204,236)
        if abs(x-236)>64: q=((X-x)/r.uniform(6,15))**2+((Y-y)/r.uniform(1.2,2.6))**2<1; f.paint(q&fl,np.clip(.85-(Y-y)*.18,0,.99),SNOW)
    for x,y in [(171,232),(159,244),(318,240),(328,262),(148,268),(206,204),(300,300),(170,302),(110,250),(380,262)]: f.grass(range(x-6,x+7),y,8,MOSS,r,.8,2.6,1.6)
    return dict(back=b,front=f)
TITLE='The roofless hall'; CLS='knight'; SHADE=[(FLO,3,0),(MOSS,3,0),(SNOW,2,0)]; DRIFT='snow'
