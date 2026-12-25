"""Elf day 7, the dry spring in the notch of the mountain. Same layers and format as hall.py, for the upright phone strip."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'scenekit'))
from kit import *
LIM=hx('2c4650 41626a 5c8078 86a088 b8c49a e0dcac f6f2cc'); PALE=hx('7c9c98 94b0a0 b0c4a8 ccd4b0 e4e4c0'); FAR_=hx('98b4a8 acc4b0 c4d4b8 dce0c0 f0eed0')
FLOOR=hx('24383c 3c5450 5c7464 84947a acb08c ccc8a0 e8e0ba'); LEAF=hx('10262e 173a38 22543e 3c7440 6a9844 a8be54'); FERN=hx('173a38 2c5c3c 548440 94ac4c c8cc68'); SNOW=hx('94b4b8 bcd0c8 e0e8d8 fcfcf0')
def sky():
    c=C(); c.paint(np.ones((H,W),bool),np.clip(np.clip((Y+120)/290.,0,1),0,.999),hx('6ca4ac 84b4b0 a0c4b4 bcd2b8 d8e0bc ececc4 faf4d0'),.45); return c
def clouds(k): return cloudtile(0,hx('a4c4b8 bcd4c0 d4e0c8 e8ecd0 f8f6e0'),[[(60,60,90,26,110,3),(250,84,90,24,110,4),(420,66,90,28,110,5)],[(140,-40,110,30,140,7),(330,-56,100,26,120,8),(470,-30,90,24,110,9)]][k],(-.6,-.6),.3)
def cliff(f,side,seed):
    "one sheer wall of the notch: limestone in layers, lit from the upper left"
    e=(n1(H,26,seed)-.5)*26+(n1(H,7,seed+1)-.5)*8; y=Y[:,0]; edge_=(186-np.clip((206-y)*.02,0,9)*3+e*.7) if side<0 else (300+np.clip((206-y)*.02,0,9)*2+e*.7)
    m=(X<edge_[:,None]) if side<0 else (X>edge_[:,None]); m&=Y<212; d=np.abs(X-edge_[:,None])
    a=noise(12,46,seed+2,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); lay=(Y+(noise(60,14,seed+3,2)-.5)*16)%23; b=noise(40,5,seed+4)-.5
    L=(.62 if side>0 else .40)+gx*2.8-(lay<1.6)*.24+(lay>20)*.10+b*.35-np.clip(d/220,0,.22)+((d<5)*.12 if side>0 else (d<4)*-.05); f.paint(m,np.clip(L,0,.999),LIM,.12)
    f.a[m&(d<1)]=LIM[1] if side<0 else LIM[5]; return edge_
def vines(f,x,y,l,seed):
    r=np.random.default_rng(seed)
    for k in range(3):
        x0=x+k*5+r.integers(-2,3); n=int(l*r.uniform(.5,1))
        for q in range(n):
            t=q/l; xx=x0+3.2*t*t*math.sin(TH[0]-t*2+k); f.px(xx,y+q,LEAF[1])
            if q%5==k and r.random()<.8: s=1 if (q//4+k)%2 else -1; i=3+int(r.integers(0,3)); [f.px(xx+s*a,y+q+b,LEAF[min(i,5)] if a<2 else LEAF[2]) for a,b in((1,0),(2,0),(1,1),(2,1))]
def menhir(f,x,yb,w,h,lean,seed):
    f.a[ell(x+w*.5,yb,w*1.1,w*.22+1)]=FLOOR[0]; t=np.clip((yb-Y)/h,0,1); cx=x+lean*t; hw=w/2*(1.05-.28*t**2)+(noise(6,9,seed)-.5)*3; m=(Y<yb)&(Y>yb-h+np.abs(X-x-lean)*.55+(noise(5,5,seed+1)-.5)*4)&(np.abs(X-cx)<hw)
    obj(f,m,.60-(X-cx)/w*.62+(noise(5,8,seed+2)-.5)*.5,LIM); top=m&~np.roll(m,4,0); g=noise(4,3,seed+3); f.paint(top&(g>.40),np.clip(g,0,.99),FERN); f.paint(m&(noise(9,7,seed+5)>.70),np.clip(noise(4,3,seed+6),0,.99),FERN)
    yy=int(yb-h*.55); xx=int(x+lean*.55-3) # an old carved fish
    for i,row in enumerate(["..ww...w",".wKww.ww","wwwwwww.",".wwww.ww","..ww...w"]):
        for j,q in enumerate(row):
            if q=='w': f.px(xx+j-1,yy+i,LIM[1])
def frame():
    b=layer(); xx=np.arange(W)
    for base,h,sd,rp,k in ((150,60,4,FAR_,.5),(178,40,9,PALE,.45)):
        p=base-h*(.35+.65*n1(W,46,sd))-(n1(W,9,sd+1)-.5)*8; m=Y>=p[None,:]; a=noise(14,22,sd+2,4); gx=np.roll(a,-2,1)-np.roll(a,2,1); b.paint(m,np.clip(k+gx*2.6+(Y-p[None,:]<3)*.2,0,.999),rp,.1)
    f=layer(); r=np.random.default_rng(6); cliff(f,-1,11); cliff(f,1,23)
    fl=Y>=200+(n1(W,30,3)*5)[None,:]; soil(f,201,FLOOR,5,amt=.6,base=.50); 
    # the dry basin: a ring of cut stone round a floor of cracked mud
    q=((X-240)/128.)**2+((Y-240)/36.)**2; ring=(q<1)&(Y>=201); inn=((X-240)/112.)**2+((Y-241)/29.)**2<1
    an=np.arctan2((Y-240)/36.,(X-240)/128.); f.paint(ring,np.clip(.74-(X-240)/900.+(noise(5,3,8)-.5)*.3-(((an*13/3.1416)%1)<.07)*.45,0,.99),LIM); lip=ring&~np.roll(ring,-3,0); f.paint(lip,.18,LIM); f.a[edge(ring)&(Y>240)]=LIM[0]
    u,v=persp(196,240,k=.42); bd,hh=vor(u/15.,v*6.4,7); f.paint(inn,np.clip(.52+(hh-.5)*.26-(bd<.10)*.45+(bd>.5)*.10+(noise(18,4,9)-.5)*.3-((X-240)/112.<-.4)*.04,0,.99),FLOOR,.1); sh=inn&~np.roll(inn,5,0); f.shift(sh,[(FLOOR[i],FLOOR[max(i-2,0)]) for i in range(1,7)])
    ho=((X-240)/27.)**2+((Y-258)/7.)**2+(noise(5,3,12)-.5)*.4<1; f.a[ho]=hx('0c1c24')[0]; f.paint(ho&~np.roll(ho,2,0),.2,FLOOR); f.a[(np.roll(ho,1,0)&~ho)]=FLOOR[5]
    # seven leaning stones, one of them in front
    for x,yb,w,h,l,s in [(154,206,15,50,-5,1),(181,203,12,58,4,2),(210,201,12,46,-3,3),(262,201,13,54,4,4),(293,203,13,62,-6,5),(325,206,15,48,6,6),(118,214,17,54,5,7)]: menhir(f,x,yb,w,h,l,s)
    for x,y,a in [(146,226,5),(334,230,6),(338,214,8),(143,214,6),(320,222,4),(160,268,5),(328,276,6)]: rock(f,x,y,a,a*.7,LIM,int(x),shadow=FLOOR[1])
    for x,y in [(148,222),(170,206),(196,204),(244,203),(276,204),(310,206),(332,224),(144,262),(166,284),(322,268),(338,290),(286,292),(206,296),(110,240),(380,240)]:
        for k in range(5): # ferns
            a=(k-2)*.55+.08*math.sin(TH[0]+x+k); L=9-abs(k-2)
            for z in range(int(L)): t=z/L; f.px(x+math.sin(a)*z,y-math.cos(a)*z+t*t*4,FERN[min(4,1+int(t*3)+(k<2))]); f.px(x+math.sin(a)*z+1,y-math.cos(a)*z+t*t*4+1,FERN[1+(k<2)])
    for x,y,a in [(158,232,9),(326,240,11),(300,206,8)]: s=ell(x,y,a,2.4)&(noise(4,2,x)>.3); f.paint(s,.8,SNOW); f.a[s&~np.roll(s,-1,0)]=SNOW[0]
    for x,y,l,s in [(150,20,60,1),(166,66,46,2),(312,34,64,3),(326,88,40,4),(120,0,60,5),(360,40,60,6)]: clump(f,x+7,y,11,5,LEAF,r,.5,2.2); vines(f,x,y,l,s)
    d=Y>290; f.shift(d,[(FLOOR[i],FLOOR[max(i-1,0)]) for i in range(1,7)])
    return dict(back=b,front=f)
TITLE='The dry spring'; CLS='elf'; SHADE=[(FLOOR,2,0),(FERN,2,0),(LIM,2,0)]; DRIFT='leaf'
