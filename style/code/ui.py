from eng import *
IC={'lift':["...........",".##.....##.",".##.....##.","###.....###","###########","###########","###.....###",".##.....##.",".##.....##."],
'rest':["....###....","..####.....",".####......",".###.......","####.......","####.......",".####...#..","..#######..","...#####..."],
'boss':["..#######..",".#########.",".#..###..#.",".#..###..#.",".####.####.","..#######..","...#.#.#...","...#####...","...#.#.#..."]}
S={'elf':dict(font=('uncial',18),big=('uncial',24),ink=hx('f4ecc0 d8d890 a8c068'),out=(14,26,32),acc=hx('f8d070 e8a03c c86c30'),dim=(120,146,110),body=(236,232,196)),
'knight':dict(font=('pirata',22),big=('pirata',26),ink=hx('fff4d0 f0cc78 c88c38'),out=(26,16,24),acc=hx('ff9468 e0482c a42430'),dim=(140,112,110),body=(240,226,196)),
'pirate':dict(font=('almendra',18),big=('almendra',24),ink=hx('8c2c28 7c2428 641c24'),out=None,acc=hx('c83c2c a82c28 7c2024'),dim=(150,116,72),body=(60,32,32))}
def body(c,x,y,t,col,out):
    # the decimal point needs its own two pixels of air or 102.5 reads as 1025
    f=ImageFont.truetype(F+'CrimsonText-Bold.ttf',16); parts=t.split('.')
    for i,p in enumerate(parts):
        c.text(x,y,p,'CrimsonText-Bold',16,col,out,anchor='ls'); x+=round(f.getlength(p))
        if i<len(parts)-1: 
            if out: c.a[y-3:y+1,x:x+4]=out
            c.a[y-2:y,x+1:x+3]=col; x+=4
def panel(c,st,x,y,w,h):
    R=(X>=x)&(X<x+w)&(Y>=y)&(Y<y+h); ins=np.minimum(np.minimum(X-x,x+w-1-X),np.minimum(Y-y,y+h-1-Y)); top=(Y-y==ins);lef=(X-x==ins);n=noise(9,3,x+y,3); nv=noise(3,9,x+y,3)
    lit=np.where(top|lef,.22,-.18); cor=[(x,y,1,1),(x+w-1,y,-1,1),(x,y+h-1,1,-1),(x+w-1,y+h-1,-1,-1)]
    sh=np.zeros((H,W),bool);sh[2:,2:]=R[:-2,:-2]; sh&=~R
    c.a[sh]=(c.a[sh]*.0+np.array([16,16,26])).astype(np.uint8)
    if st=='knight':
        ir=hx('16161f 2c2e3c 484c5c 6c7480 9ca4a4 d4d4c0'); br=hx('4c2820 8c5424 c88c38 f0cc78 fff4d0')
        c.paint(R,np.clip(.5+lit+(n-.5)*.4,0,.99),ir); c.a[R&((ins==0)|(ins==6))]=ir[0]; c.a[R&(ins==5)]=br[1]; 
        inn=R&(ins>6); c.paint(inn,np.clip(.55-(Y-y)/h*.35+(noise(3,3,8,1)-.5)*.2,0,.99),hx('2c1420 3c1826 4c1c2a')); c.a[inn&(ins==7)&top]=(26,12,20)
        for q in list(range(x+16,x+w-12,16)): 
            for yy in(y+2,y+h-4): c.a[yy:yy+2,q:q+2]=ir[5];c.a[yy+1,q+1]=ir[2];c.a[yy+2,q:q+2]=ir[0]
        for a,b,sx,sy in cor:
            for i in range(13):
                for j in range(13):
                    if i+j<13 or (i<4 and j<14) : 
                        d=min(i,j); v=3 if (i==0 or j==0) else (0 if i+j==12 else 2); 
                        if sy<0 or sx<0: v=max(v-1,0) if v!=3 else 2
                        c.px(a+sx*i,b+sy*j,br[v])
            for i,j in [(3,3),(4,3),(3,4),(4,4)]: c.px(a+sx*i,b+sy*j,br[4 if i+j<7 else 1])
        return
    if st=='elf':
        wd=hx('14141e 2c2428 4c3a2e 74583a a0804c d0b470'); lf=hx('10262e 1f5046 3c7a44 78a848 c4d068')
        wav=ins+np.round(np.sin((X+Y)*.21)*1.1); fr=R&(wav<7); c.paint(R,np.clip(.45-(Y-y)/h*.3+(noise(8,8,5)-.5)*.35,0,.99),hx('101c22 14282c 1a3434')); 
        hor=np.minimum(Y-y,y+h-1-Y)<=np.minimum(X-x,x+w-1-X); g=np.where(hor,noise(18,2,9,3),noise(2,18,9,3)); c.paint(fr,np.clip(.52+lit*.8+(g-.5)*.9,0,.99),wd); c.a[R&(wav==7)]=wd[0]; c.a[R&(ins==0)]=wd[0]
        r=np.random.default_rng(x+w)
        def leaf(px,py,ang,L):
            for q in range(L):
                t=q/L; ww=math.sin(t*math.pi)*L*.27
                for s in np.arange(-ww,ww+.5,.5): c.px(px+math.cos(ang)*q-math.sin(ang)*s,py+math.sin(ang)*q+math.cos(ang)*s,lf[0] if abs(s)>ww-.6 else (lf[1] if abs(s)<.4 else lf[3 if s<0 else 2]))
        for a,b,sx,sy in cor:
            for dx,dy,an,L in [(2,3,.15,16),(3,2,1.42,13),(2,2,.78,13)]: leaf(a+sx*dx,b+sy*dy,math.atan2(sy*math.sin(an),sx*math.cos(an)),L)
            for i in(0,1,2):
                for j in(0,1,2): c.px(a+sx*(1+i),b+sy*(1+j),hx('7c2c2c c8502c f0a050')[min(2,(sx*i<=0)+(sy*j<=0))] )
        for q in range(x+34,x+w-30,37): leaf(q,y+2,-.5,8); leaf(q+13,y+h-3,.45,8)
        return
    wd=hx('1c1018 3c2024 643430 8c5438 b47c48 dcb068'); rp=hx('2a1a1e 6a4630 a87c48 e0bc78'); pa=hx('b48c58 d0ac70 e4c88c f0dca8')
    c.paint(R,np.clip(.45+lit*.7+(n-.5)*.7,0,.99),wd); c.a[R&(ins==0)]=wd[0]
    tear=ins-np.round((noise(5,5,x+3,2)-.5)*5); inn=R&(tear>=6)&(ins>4); c.a[R&(tear>=5)&(tear<6)]=wd[0]
    c.paint(inn,np.clip(.78+(noise(20,8,x,3)-.5)*.6-(tear<9)*.3,0,.99),pa)
    for a,b,sx,sy in cor:
        for i in range(-2,11):
            for j in range(-2,11):
                if 5<=i+j<=13 and abs(i-j)<9: 
                    ph=(i-j)%4; c.px(a+sx*i,b+sy*j,rp[0] if ph==0 or i+j in(5,13) else rp[3 if i+j<9 else (2 if i+j<11 else 1)])
def hud(c,st):
    s=S[st]; ink=s['ink']; o=s['out']
    def T(x,y,t,kind='body',a='la',col=None):
        if kind=='body': c.text(x,y,t,'CrimsonText-Bold',16,col or s['body'],o,anchor=a)
        else: c.text(x,y,t,*s[kind],col or ink,o,anchor=a)
    panel(c,st,8,8,132,58); T(22,35,'Day 3',kind='big',a='ls'); T(22,53,'2 of 4 workouts',a='ls')
    panel(c,st,352,8,120,58); T(367,35,'Push day',kind='font',a='ls'); T(367,53,'12,480 kg',a='ls')
    x0,y0,w=92,226,296; panel(c,st,x0,y0,w,38); k=['lift','rest','now','','','','boss']
    for i,q in enumerate(k):
        cx=x0+28+i*40; cy=y0+19
        if i<6: 
            for d in range(cx+13,cx+28,4): c.a[cy:cy+2,d:d+2]=s['acc'][1] if i<2 else s['dim']
        if q in IC:
            for yy,row in enumerate(IC[q]):
                for xx,ch in enumerate(row):
                    if ch=='#':
                        col=s['acc'][0 if yy<3 else 1 if yy<6 else 2] if q=='boss' else ink[0 if yy<3 else 1 if yy<6 else 2]
                        c.px(cx-5+xx,cy-4+yy,col)
        elif q=='now':
            m=(np.abs(X-cx)+np.abs(Y-cy))<9; c.a[m]=s['acc'][2]; m=(np.abs(X-cx)+np.abs(Y-cy))<8; c.paint(m,(Y-cy+8)/16.,s['acc']); m=(np.abs(X-cx)+np.abs(Y-cy))<4; c.a[m]=(255,246,214)
        else: m=((np.abs(X-cx)+np.abs(Y-cy))<5)&((np.abs(X-cx)+np.abs(Y-cy))>2); c.a[m]=s['dim']
def specimen(st):
    c=C(); c.a[:]={'elf':(23,58,56),'knight':(60,24,38),'pirate':(18,74,90)}[st]; s=S[st]
    panel(c,st,6,6,228,104)
    c.text(24,40,'Choose your hero',s['font'][0],s['font'][1]+2 if st!='elf' else 18,s['ink'],s['out'],anchor='ls')
    for i,t in enumerate(['Bench press  80 kg x 8','Squat  102.5 kg x 5','New record: 1,234,567,890']): body(c,24,60+i*17,t,s['body'],s['out'])
    Image.fromarray(c.a[:118,:242]).resize((968,472),0).save(st+'_type.png')
if __name__=='__main__':
    import sys; n=sys.argv[1]; c=__import__(n).scene(); c.save(n); hud(c,n); c.save(n+'_ui',4); specimen(n); print(n,len(np.unique(c.a.reshape(-1,3),axis=0)))
