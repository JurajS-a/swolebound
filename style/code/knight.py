from eng import *
def scene():
    c=C(); r=np.random.default_rng(9)
    sky=hx('3c6494 4c7aa8 6494b8 84aec4 a8c6cc cedad0 ece6d0'); c.paint(np.ones((H,W),bool),np.clip(Y/165,0,.999),sky,.45)
    cl=hx('7c90a8 98a8b4 b8c0c0 d8d6c8 f0e8d2 fcf6e4')
    c.bank(120,104,105,62,150,cl,5); c.bank(425,92,95,66,150,cl,6); c.bank(232,58,48,24,60,cl,7)
    def mount(base,amp,s,seed,ramp,snow=0,light=1):
        h=base-(n1(W,s,seed,5)-.4)*amp; m=Y>=h[None,:]; rn=noise(26,30,seed+3,4); gx=np.roll(rn,-2,1)-np.roll(rn,2,1); d=(Y-h[None,:])
        L=.5+gx*5.2-d*.0022; 
        c.paint(m,np.clip(L,0,.999),ramp,.3)
        if snow: c.paint(m&(d<snow*(.4+rn*1.3)),np.clip(.55+gx*6,0,.999),hx('8ea4b8 b4c4cc dce2dc fbf7ea'))
    mount(150,120,80,21,hx('54708c 64829a 7894a4 94aab0'),26); mount(178,70,60,33,hx('3a566a 48687a 5c7c84 7c968e'))
    # castle on its rock
    rk=hx('28303c 3c444e 565c5e 787a70 a09c84 c8c0a0'); xx=np.arange(W)
    hh=176-46*np.exp(-((xx-318)/74.)**4)+(n1(W,9,6)-.5)*14; m=(Y>=hh[None,:])&(X>205)&(X<440); rn=noise(9,24,8,3);gx=np.roll(rn,-2,1)-np.roll(rn,2,1)
    c.paint(m,np.clip(.5+gx*2.6-(X-318)/420.,0,.999),rk,.2)
    ws=hx('343a4a 505462 74746e 9c967e c6ba94 eadcb0'); rf=hx('2a2438 463048 6c3c4c 984c4c c46c54')
    O=-9
    def tower(x,w,y0,y1,roof,seed):
        y0+=O;y1+=O
        m=(np.abs(X-x)<w/2)&(Y>=y0)&(Y<y1); u=(X-x)/(w/2); c.bricks(m,ws,seed,4,7,-u*.33+.02)
        k=(np.abs(X-x)<w/2+2)&(Y>=y0-5)&(Y<y0+1); c.paint(k,np.clip(.62-u*.33,0,.999),ws); c.paint((np.abs(X-x)<w/2+1)&(Y==y0+1),.05,ws)
        if roof: 
            m=(Y<y0-5)&(Y>=y0-5-roof)&(np.abs(X-x)<(Y-(y0-5-roof))*(w/2+3)/roof); u2=(X-x)/np.maximum((Y-(y0-5-roof))*(w/2+3)/roof,1); c.paint(m,np.clip(.52-u2*.5-((Y%4)==0)*.16,0,.999),rf)
        else:
            for q in range(int(x-w/2-2),int(x+w/2+3),5): c.paint((X>=q)&(X<q+3)&(Y>=y0-9)&(Y<y0-5),np.clip(.62-(q-x)/w*.7,0,.999),ws)
        for wy in range(int(y0+9),int(min(y1-10,y0+40)),15): c.a[wy:wy+5,int(x)-1:int(x)+1]=ws[0]
    def flag(x,y,L=17,col=hx('7c1c28 b42c2c dc5038')):
        y+=O
        for q in range(12): c.px(x,y-q,ws[0])
        for q in range(L):
            o=math.sin(q*.55)*1.7
            for t in range(max(1,8-q//4)): c.px(x+1+q,y-11+o+t,col[int(np.clip(1+math.cos(q*.55)*1.3,0,2))])
    tower(318,34,72,140,0,1); tower(286,16,86,150,26,2); tower(352,18,80,150,30,3); tower(256,14,112,166,18,4); tower(384,14,108,168,20,5); tower(318,12,54,70,20,8)
    w=(X>256)&(X<384)&(Y>=115)&(Y<149); c.bricks(w,ws,12,4,8,-.03)
    for q in range(258,382,6): c.paint((X>=q)&(X<q+4)&(Y>=111)&(Y<115),.7,ws)
    g=((np.abs(X-318)<9)&(Y>=133)&(Y<150))|(((X-318)**2+(Y-133)**2)<81); c.paint(g,.05,ws); c.a[(np.abs(X-318)<8)&(Y>131)&(Y<150)&((X%4==0)|(Y%5==0))]=ws[1]
    flag(318,30,20);flag(286,56,14);flag(352,46,15)
    # rolling fields and road
    fl=hx('3a4438 566038 7e7c3e a89a48 ccb65c e6d484')
    for k,(b,a,s) in enumerate([(166,14,90),(182,16,120)]):
        h=b+(n1(W,s,50+k)-.5)*a; m=Y>=h[None,:]; c.paint(m,np.clip(.7-k*.1-(Y-h[None,:])*.007+(noise(40,5,60+k)-.5)*.6,0,.999),fl,.45)
        for q in range(90):
            x=int(r.integers(0,W)); yy=int(h[x]+r.integers(2,16)); 
            if abs(x-318+(yy-160)*2.2)<12: continue
            c.leaves(x,yy-3,4+k*2,4+k*2,16+k*18,[hx('2a3430 3c4a34 5c5c34 8a6a34 b4803c'),hx('2c2c30 5c3430 8c4430 bc6034 dc8c44')][int(r.random()<.35)],r,size=1)
    t=(Y-149)/58.; rcx=318-t*70-np.sin(t*4)*9; road=(Y>149)&(Y<215)&(np.abs(X-rcx)<2.5+t*9); c.paint(road,np.clip(.8+(noise(8,3,3)-.5)*.6,0,.999),hx('7c6c50 a08a60 c4aa74 e6d09a'))
    # near rampart: merlons, walkway, banner
    st=hx('1c1e2a 30323e 4a4a50 6c6860 928872 bcac88 e2d0a4')
    top=(Y>=196)&(Y<216); 
    for q in range(-14,480,64):
        m=(X>=q)&(X<q+38)&(Y>=172)&(Y<198); c.bricks(m,st,q+99,8,18,.02); c.paint((X>=q-2)&(X<q+40)&(Y>=168)&(Y<173),.92-(Y-168)*.09,st); c.paint((X>=q-1)&(X<q+39)&(Y==173),.05,st); c.paint((X>=q+35)&(X<q+38)&(Y>=173)&(Y<198),.2,st)
    c.bricks(top,st,15,9,24,-.06); c.paint((Y>=194)&(Y<198),.9-(Y-194)*.12,st); c.a[(Y==198)]=st[0]
    fy=(Y-214.)/56; fl_=Y>=214; v=1/(fy+.42); row=np.floor(v*5.2); u=(X-240)*v; bw=46; off=(row%2)*bw/2; col=np.floor((u+off)/bw); fv=(v*5.2)%1; fu=((u+off)/bw)%1
    h=(np.sin(row*127.1+col*311.7)*43758.5)%1; L=.44+h*.2+fy*.1+(noise(7,3,41)-.5)*.42+(fv>.86)*.16-(fv<.12)*.4-((fu<.045))*.4; c.paint(fl_,np.clip(L,0,.93),st,.1); c.a[(Y>=214)&(Y<217)]=st[1]
    # shadow of merlons across the walkway
    c.shift((Y>=217)&(((X+(Y-217)*1.1+14)%64)<34)&(Y<246),[(st[i],st[i-1]) for i in range(1,7)])
    # banner pole, left
    bn=hx('4c1428 781c2c a82c30 d04a38 ec8450')
    c.paint((X>=176)&(X<180)&(Y>=14)&(Y<236),np.clip(.9-(X-176)*.24,0,.99),hx('2a2028 4c3430 7c5638 b08850'))
    wv=np.sin(Y*.05+X*.13)*.5+np.sin(X*.29+1)*.35
    c.paint((X>=144)&(X<212)&(Y>=30)&(Y<34),np.clip(.85-(Y-30)*.2,0,.99),hx('2a2028 4c3430 7c5638 b08850'))
    bl=(X>=150)&(X<206)&(Y>=34)&(Y<150+np.abs(X-178)*-.75+18+np.sin(X*.2)*1.5); c.paint(bl,np.clip(.52+wv*.38,0,.999),bn,.15)
    gd=hx('8c5824 c08c34 e8c45c fbeaa0'); c.paint(bl&((X<153)|(X>=203)),np.clip(.5+wv*.4,0,.99),gd)
    # heraldic tower + chevron
    ch=bl&(np.abs((Y-112)+np.abs(X-178)*-.8+16)<4); c.paint(ch,np.clip(.55+wv*.4,0,.99),gd)
    tw=bl&(((np.abs(X-178)<11)&(Y>=66)&(Y<90))|((np.abs(X-178)<14)&(Y>=58)&(Y<66)&~(((X-178+14)%9>5)&(Y<62)))|((np.abs(X-178)<14)&(Y>=88)&(Y<92))); c.paint(tw,np.clip(.55+wv*.4,0,.99),gd); c.a[(np.abs(X-178)<4)&(Y>=77)&(Y<92)]=bn[0]
    return c
if __name__=='__main__': scene().save('knight')
