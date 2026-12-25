from eng import *
def scene():
    c=C(); r=np.random.default_rng(14); hz=138
    sky=hx('16506c 1f6a7c 34868a 5ca49a 92bea0 ccd6a2 f4e4a0 fcd080'); c.paint(np.ones((H,W),bool),np.clip((Y/hz)**1.15,0,.999),sky,.45)
    c.paint(((X-150)**2+(Y-112)**2)<15**2,.99,hx('fcd080 fff6d0'))
    cl=hx('3c6070 6c7478 a87c70 dc9468 f8c078 ffeab0')
    c.bank(345,122,120,78,190,cl,8,light=(-.9,-.3),depth=.3); c.bank(52,112,70,46,110,cl,12,light=(.9,-.3),depth=.3); c.bank(232,46,60,20,60,cl,13,light=(-.8,.3),depth=.1); c.bank(210,126,46,9,40,cl,15,light=(-.8,.3),depth=.1)
    # sea
    se=hx('0c3448 124a5a 1c6468 34847a 6cac8c c0cc8c fce8a4'); m=Y>=hz; d=(Y-hz)/60.; n=noise(16,1.6,3,3); nb=noise(44,5,4,2)
    c.paint(m,np.clip(.56-d*.42+(n-.5)*.5+(nb-.5)*.35+np.exp(-((X-150)/(10+d*52))**2)*.52*(n>.42),0,.999),se,.2)
    # skull rock island
    rk=hx('163848 28505a 4a6464 7c7864 b4925e e4b86c'); xx=np.arange(W)
    h=hz+3-66*np.exp(-(np.abs(xx-352)/37.)**3)-20*np.exp(-((xx-300)/24.)**2)-26*np.exp(-((xx-404)/22.)**2)-3+(n1(W,8,5)-.5)*9
    m=(Y>=h[None,:])&(Y<hz+2)&(X>272)&(X<436); rn=noise(8,17,9,3); gx=np.roll(rn,-2,1)-np.roll(rn,2,1); c.paint(m,np.clip(.52+gx*2.4-(X-345)/110.,0,.999),rk,.2)
    for ex in(338,364): 
        e=((X-ex)/8.5)**2+((Y-98)/9.)**2<1; c.paint(e,.0,rk); c.paint(e&(((X-ex-2)/8.)**2+((Y-100)/8.5)**2>1)&(X>ex),.35,rk)
    c.paint((np.abs(X-351)<(Y-107)*.42)&(Y>107)&(Y<117),0,rk)
    for q in range(334,371,6): c.paint((X>=q)&(X<q+4)&(Y>=123)&(Y<134),.78-(q-334)/80.,rk); c.paint((X>=q+4)&(X<q+6)&(Y>=122)&(Y<135),0,rk)
    pl=hx('10303a 1c5048 3c7848 88a04c dcc45c')
    for x,y,a,b in [(300,117,14,7),(318,104,10,5),(400,112,15,7),(420,122,10,5),(352,71,15,6),(286,130,11,5)]: c.leaves(x,y,a,b,a*b*2,pl,r)
    for px_,by,hh,l in [(296,114,28,-7),(306,112,20,6),(408,108,30,8),(394,108,20,-6),(348,68,22,-5)]:
        for q in range(hh): t=q/hh; c.px(px_+l*t*t,by-q,rk[3]);c.px(px_+l*t*t+1,by-q,rk[0])
        for an in np.linspace(-.35,3.5,9):
            for q in range(11): c.px(px_+l+math.cos(an)*q,by-hh-math.sin(an)*q*.8+q*q*.07,pl[int(2+(math.cos(an)<0)*1.6+(q<5)*.5)])
    for x in range(272,436): 
        if r.random()<.6: c.px(x,hz+2+r.integers(0,2),se[6])
    # rail
    wd=hx('24141e 442428 6c3830 94583a bc8048 dcac64 f6d890')
    def beam(x0,x1,y0,y1,seed,v=.55):
        m=(X>=x0)&(X<x1)&(Y>=y0)&(Y<y1); g=noise(34,1.6,seed,3); c.paint(m,np.clip(v+(g-.5)*.55-(Y-y0)/(y1-y0)*.3+(Y==y0)*.3-(Y>=y1-1)*.4,0,.999),wd)
    beam(0,W,198,205,7,.42); beam(0,W,184,191,2,.5)
    for q in range(8,480,29):
        m=(X>=q)&(X<q+8)&(Y>=173)&(Y<205); p=np.abs((Y-189)/16.); m&=np.abs(X-q-3.5)<(2.2+1.9*np.abs(np.sin(p*4.4))); c.paint(m,np.clip(.72-(X-q)*.085-(np.abs((Y-189)%10-5)>4)*.2,0,.999),wd)
    beam(0,W,166,174,3,.72); c.a[(Y==174)]=wd[0]
    # deck
    fy=(Y-205.); m=Y>=205; v=1/(fy/64+.55); u=(X-215)*v; pw=25.; col=np.floor(u/pw); fu=(u/pw)%1; h=(np.sin(col*91.7)*43758.5)%1
    gx=noise(3,3,71,2,(400,1400)); ui=np.clip((u*2.6+700),0,1399).astype(int); vi=np.clip(v*34+h*200,0,399).astype(int)
    seam=np.abs(((v*1.7+h*3)%1)-.5)<.012+.0*fy
    L=.5+h*.13+(gx[vi,ui]-.5)*.5+fy*.0012+(fu>.94)*.18-(fu<.055)*.55-seam*.4+np.exp(-((X-170)/130.)**2)*.1; c.paint(m,np.clip(L,0,.999),wd,.1); c.paint((Y>=205)&(Y<208),.12,wd)
    c.shift((Y>=208)&(np.abs(X-(430+(Y-205)*1.2))<34+fy*.35),[(wd[i],wd[i-1]) for i in range(1,7)])
    nails=[(x,y) for x,y in zip(r.integers(0,W,60),r.integers(212,268,60))]
    # shrouds
    rp=hx('2a1a1e 5a3a2c 906440 c89c5c f0d090')
    for k in range(6): c.line(478-k*3,0,(330+k*30),168,rp[1]); c.line(479-k*3,0,(331+k*30),168,rp[3])
    for y in range(14,168,11):
        t=y/168.; xa=478-(478-330)*t; xb=463+(480-463)*t; c.line(xa,y,min(xb+30,479),y,rp[2],1.2); c.line(xa,y+1,min(xb+30,479),y+1,rp[0],1.2)
    # mast
    mr=hx('24141e 48282a 744232 a06a42 cc9c58 f0cc84'); c.trunk(440,34,0,226,mr,41,2,light=-.75,streak=.3,wob=.35)
    for y in(30,96,150,204):
        m=(np.abs(X-440)<20)&(Y>=y)&(Y<y+12); c.paint(m,np.clip(.72-(X-440)/34.-(((Y-y)+(X//3))%4==0)*.35,0,.999),rp)
    # sail corner and yard
    sl=hx('4c5058 7c7468 b09a78 dcc490 f6e6b8'); m=c.poly([(0,0),(210,0),(186,20),(150,38),(100,50),(40,58),(0,60)]); 
    c.paint(m,np.clip(.62+np.sin((X+Y*1.7)*.055)*.3-(Y/60.)*.15+(noise(12,8,6)-.5)*.16,0,.999),sl,.2)
    for s0 in(52,108,160): c.shift(m&(np.abs(X-s0-Y*.25)<1),[(sl[i],sl[i-1]) for i in range(1,5)])
    q=[(0,60),(40,58),(100,50),(150,38),(186,20),(210,0)]
    for a,b in zip(q,q[1:]): c.rope(*a,*b,rp,4)
    c.rope(150,38,424,102,rp,4,sag=26); c.rope(0,150,60,166,rp,5,sag=8)
    # barrels
    def barrel(x,yb,w,h):
        y0=yb-h; t=(Y-y0)/h; hw=w/2*(.82+.18*np.sin(np.clip(t,0,1)*math.pi)); m=(np.abs(X-x)<hw)&(Y>=y0)&(Y<yb+2-((X-x)/w*2)**2*3); u=(X-x)/hw
        c.paint((((X-x-9)/(w*.7))**2+((Y-yb)/5.)**2<1),.1,wd)
        st=np.floor((np.arcsin(np.clip(u,-1,1))/math.pi+.5)*9); gg=(np.sin(st*51.3)*999)%1
        ed=np.abs(((np.arcsin(np.clip(u,-1,1))/math.pi+.5)*9)%1)<.12
        c.paint(m,np.clip(.6-u*.42+(gg-.5)*.18+(noise(2.5,16,int(x))-.5)*.35-ed*.3,0,.999),wd)
        for k in(.1,.32,.68,.9): c.paint(m&(np.abs(t-k+(((X-x)/w*2)**2)*.04)<.045),np.clip(.62-u*.5,0,.999),hx('1c2430 34444c 5c7070 98a08c dcd4a8'))
        e=((X-x)/(w*.41))**2+((Y-y0)/4.5)**2<1; c.paint(e,np.clip(.62+(noise(9,2,3)-.5)*.5,0,.99),wd); c.paint(e&(((X-x)/(w*.35))**2+((Y-y0-1)/3.4)**2>1),.3,wd)
    barrel(66,226,34,42); barrel(28,238,38,48)
    # rope coil and lantern
    lx,ly=404,92; c.line(lx,72,lx,ly-9,rp[0]); c.line(lx,72,424,68,mr[1]);c.line(lx,73,424,69,mr[3])
    c.paint((np.abs(X-lx)<7)&(Y>=ly-6)&(Y<ly+11),np.clip(.95-np.hypot(X-lx,Y-ly-3)*.075,0,.999),hx('a8502c e08c38 fcc850 fff4c0'))
    ir=hx('1c2430 34444c 5c7070 98a08c'); 
    for q in(-7,0,6): c.a[ly-6:ly+11,lx+q]=ir[0]
    c.paint((np.abs(X-lx)<9)&(Y>=ly+10)&(Y<ly+14),np.clip(.6-(X-lx)*.05,0,.99),ir); c.paint((np.abs(X-lx)<(Y-(ly-14))*1.1)&(Y>=ly-13)&(Y<ly-5),np.clip(.6-(X-lx)*.05,0,.99),ir)
    return c
if __name__=='__main__': scene().save('pirate')
