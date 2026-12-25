from eng import *
def scene():
    c=C(); r=np.random.default_rng(4)
    mist=hx('f6f0b8 e4e8a4 c6d894 a2c488 7eac7e 5e9276')
    g=np.hypot((X-300)/300,(Y-70)/190); c.paint(np.ones((H,W),bool),np.clip(g+(noise(60,30,1)-.5)*.35,0,.999),mist,.4)
    far=hx('6a9c78 7aaa7c 8ab884 9cc48a'); mid=hx('2f5f5a 3b7062 4b826a 629670 86ae7a')
    for x,w in [(36,9),(82,13),(128,8),(170,14),(214,9),(262,11),(338,9),(372,14),(410,9),(452,12)]: c.trunk(x,w,0,196,far,x,8,streak=.35)
    for x in range(0,480,9): c.leaves(x,190+r.normal(0,5),15,9,60,far,r,size=2)
    for x,y in [(30,20),(90,8),(160,22),(230,4),(290,10),(350,16),(420,12),(470,26)]: c.leaves(x,y,34,16,330,far,r,size=3)
    for x,w in [(62,24),(196,20),(394,26),(318,15)]: c.trunk(x,w,0,212,mid,x+9,20,streak=.5)
    for x,y in [(40,4),(110,16),(180,2),(214,22),(388,8),(440,20),(330,0)]: c.leaves(x,y,42,20,620,mid,r,size=3)
    # light shafts: one step lighter along the ramp, never transparent white
    up=[(mid[i],mid[i+1]) for i in (3,2,1,0)]+[(far[i],far[i+1]) for i in (2,1,0)]+[(mist[i],mist[i-1]) for i in (1,2,3,4,5)]
    for x0,w in [(330,26),(268,12),(404,16)]:
        m=c.poly([(x0,0),(x0+w,0),(x0+w-150,215),(x0-170,215)]); c.shift(m,up)
    # ruined elven arch in the middle distance
    st=hx('2c4650 41626a 5c8078 86a088 b8c49a e6e2b4')
    ring=lambda cx,cy,a,b,o:((((X-cx)/a)**2+((Y-cy)/b)**2)<1)&~((((X-cx)/(a-o))**2+((Y-cy)/(b-o))**2)<1)
    arch=(ring(262,142,54,84,16)&(Y<150))|((np.abs(X-216)<8)&(Y>=142)&(Y<212))|((np.abs(X-308)<8)&(Y>=142)&(Y<212))
    c.bricks(arch,st,3,9,11,(X<262)*.1)
    inner=(ring(262,142,38,68,2)&(Y<150)); c.paint(inner,.92,st)
    for x in(216,308): c.bricks((np.abs(X-x)<12)&(Y>=196)&(Y<214),st,x,6,10,.08); c.paint((np.abs(X-x)<11)&(Y>=140)&(Y<144),.8,st)
    c.paint(((np.abs(X-262)+np.abs(Y-65))<9),.7-((X-262)+(Y-65))*.045,st)
    c.paint(((np.abs(X-262)+np.abs(Y-65))<4),.2,hx('b4442c e08a3c'))
    iv=hx('16383c 1f5046 2f6c4a 54904a 96b850'); 
    for x,y in [(226,86),(238,74),(222,104),(298,84),(306,108),(286,72),(218,120)]: c.leaves(x,y,9,9,70,iv,r)
    # ground: moss bank with path
    bank=202+(n1(W,60,8)*14-7)+np.abs(np.arange(W)-262)/480*-10
    gr=hx('10262e 173a38 22543e 3c7440 6a9844 a8be54'); m=Y>=bank[None,:]
    dep=(Y-bank[None,:])/70; c.paint(m,np.clip(.62-dep*.55+(noise(22,6,12)-.5)*.6+np.exp(-((X-250)/90.)**2)*.18,0,.999),gr,.6)
    cx=262-(Y-200)*.55; w=16+(Y-200)*.9; pth=m&(np.abs(X-cx+(noise(9,5,2)-.5)*18)<w)
    er=hx('2a2a32 463c3a 6c5642 98784e c4a268 e8cc8c'); c.paint(pth,np.clip(.72-dep*.35+(noise(14,4,31)-.5)*.75,0,.999),er,.4)
    for k in range(70):
        y=int(204+r.random()**.8*62);x=int(262-(y-200)*.55+r.uniform(-1,1)*(9+(y-200)*.62));a=2+(y-200)*.09
        e=((X-x)/a/1.6)**2+((Y-y)/a)**2<1
        c.paint(e,np.clip(.62-((Y-y)/a)*.33-((X-x)/a)*.12,0,.999),st[1:] if y<235 else st[:5])
    for y in range(206,270,5):
        cxx=262-(y-200)*.55;ww=16+(y-200)*.9
        xs=[x for x in range(0,W,1) if abs(x-cxx)>ww+r.normal(0,7)]
        c.grass(xs,lambda x:y+r.integers(-2,3),5+(y-200)*.11,gr[max(0,2-(y-200)//20):6-(y-200)//25],r,.42)
    # flowers and mushrooms, a few hot accents
    for k in range(46):
        x,y=int(r.integers(0,W)),int(r.integers(212,262)); 
        if abs(x-(262-(y-200)*.55))<22+(y-200): continue
        q=hx('f2ead0 e8a03c d8503c')[int(r.integers(0,3))]; c.px(x,y,q);c.px(x+1,y,q);c.px(x,y-1,q);c.px(x+1,y+1,gr[1])
    # near trees frame the stage
    nr=hx('0e1a24 182a30 2a3e3a 465442 6e6e48 a89454'); 
    c.trunk(20,74,0,262,nr,77,46,streak=.62,wob=.6); c.trunk(468,60,0,256,nr,91,40,light=.5,streak=.62,wob=.6)
    ms=hx('10262e 1c4a3c 367044 72a048 b4c85c')
    for x,y,a,b in [(6,212,20,10),(38,196,14,16),(52,240,22,8),(462,204,14,14),(440,240,18,7)]: c.leaves(x,y,a,b,int(a*b*1.9),ms,r)
    for x,y in [(0,0),(36,6),(78,-4),(118,4),(400,-4),(436,6),(474,4),(0,26),(476,28)]: c.leaves(x,y,36,17,650,gr[:5],r,size=4)
    for x,b in [(0,266),(84,270),(398,268),(470,264),(430,272),(46,272)]:
        for k in range(17):
            an=math.pi*(.12+.76*k/16);L=24+r.random()*14
            for q in range(int(L)):
                t=q/L;xx=x+math.cos(an)*q;yy=b-math.sin(an)*q*(1.25-t*.75);i=int(1+t*2.4+(math.cos(an)<0)*.9)
                for s in range(int(4*(1-t)*min(1,t*5))+1): c.px(xx,yy+s,ms[min(i,4)]);c.px(xx-s*.5,yy-s,ms[min(i+(s>1),4)])
    return c
if __name__=='__main__': scene().save('elf')
