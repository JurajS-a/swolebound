# Anatomy: each muscle is its own shape (origin, insertion, belly position, edge), not an inflated region.
# Runs inside bake.py. Everything is mirrored through |x|, so the left side describes both.
Pm=np.c_[x,y,z]
def polar(a,b):                                   # angle round a limb: 0 = front, +90 = outside, 180 = back, -90 = inside
    ax_=(b-a)/np.linalg.norm(b-a); f=np.array([0,0,1.])-ax_[2]*ax_; f/=np.linalg.norm(f); l=np.cross(ax_,f); l*=np.sign(l[0])
    r=Pm-a; r=r-np.outer(r@ax_,ax_); return np.degrees(np.arctan2(r@l,r@f))
def belly(t,th,t0,t1,peak,a0,a1,wid,h,flat=.55,s0=1.,s1=1.):
    """one muscle: runs t0..t1 along the limb, thickest at `peak`, centre line turns from angle a0 to a1, half width `wid` degrees"""
    u=(t-t0)/(t1-t0); k=(peak-t0)/(t1-t0); ui=np.clip(u,0,1)
    pr=np.where(ui<k,np.clip(np.sin(np.pi/2*ui/k),0,1)**s0,np.clip(np.cos(np.pi/2*(ui-k)/(1-k)),0,1)**s1)*((u>0)&(u<1))
    c=a0+(a1-a0)*ui; d=np.abs((th-c+180)%360-180)/(wid*(.45+.55*np.sqrt(np.clip(pr,0,1))))
    return h*pr*np.clip(1-d*d,0,1)**flat
top=lambda *l: np.maximum.reduce(l)
ta=((Pm-sh)@(el-sh))/((el-sh)@(el-sh)); tha=polar(sh,el); thf=polar(el,wr); thl=polar(hip,kn); thc=polar(kn,an)
near=np.linalg.norm(Pm-sh-np.outer(ta,el-sh),axis=1)
H=sh[1]-hip[1]; q=(y-hip[1])/H; X=x/sh[0]; fr=sm(NR[:,2],-.05,.45); bk=sm(-NR[:,2],-.05,.45)
wf_=np.clip(fore+arm*sm(ta,.80,.95),0,1)
wa=np.clip(arm+trunk*sm(X,.62,.9),0,1)
g=lambda t,c,w:np.exp(-((t-c)/w)**2)
def seg(px,py,a,b):                               # distance to a line on the flat front/back view, and position along it
    a,b=np.array(a),np.array(b); d=b-a; k=np.clip(((px-a[0])*d[0]+(py-a[1])*d[1])/(d@d),0,1)
    return np.hypot(px-a[0]-k*d[0],py-a[1]-k*d[1]),k
asp=sh[0]/H                                       # makes X and q the same length
Xq=X*asp
def strap(a,b,w,h,pk=.5,flat=.6):                 # flat muscle between two points on the torso
    d,k=seg(Xq,q,(a[0]*asp,a[1]),(b[0]*asp,b[1])); pr=np.where(k<pk,.35+.65*np.sin(np.pi/2*k/pk),.25+.75*np.cos(np.pi/2*(k-pk)/(1-pk)))
    return h*pr*np.clip(1-(d/w)**2,0,1)**flat
F_=S=='female'
def heads(st):
    e=(0,.5,1.)[st]                               # separation between heads appears with training
    m={}
    # deltoid: three heads that cap the shoulder and meet in a point halfway down the outer arm
    m['shoulders']=wa*top(belly(ta,tha,-.30,.72,.08,22,80,33,.42,.6,.7,1.),belly(ta,tha,-.34,.78,.12,92,92,33,.50,.6,.7,1.),belly(ta,tha,-.26,.68,.10,164,106,33,.38,.6,.7,1.))
    # biceps: long, highest just below the middle, ends in a tendon before the elbow. triceps: horseshoe, highest in the upper half
    m['arms']=arm*top(belly(ta,tha,.10,1.04,.62,-6,-10,50,.44,.55,1.3,.9),
        belly(ta,tha,.46,.99,.76,62,48,20,.24),
        belly(ta,tha,.0,1.04,.50,-150,-162,44,.38,.55,1.3,1.1),belly(ta,tha,.06,1.02,.50,134,152,38,.34,.55,1.4,1.1),
        belly(ta,tha,.60,.98,.80,-120,-130,26,.22))
    # forearm: all bellies sit near the elbow and run into thin tendons at the wrist
    wf=np.clip(fore+arm*sm(ta,.80,.95),0,1)
    m['forearms']=wf*top(belly(ft,thf,-.20,.80,.24,42,18,36,.34,.6,1.25,1.4),belly(ft,thf,-.12,.82,.28,-48,-22,46,.31,.6,1.2,1.4),
        belly(ft,thf,-.14,.86,.28,112,100,36,.27,.6,1.2,1.3),belly(ft,thf,-.08,.86,.30,-140,-160,42,.22,.6,1.2,1.3))
    # pecs: a plate from collarbone and breastbone to the upper arm, thickest low and outside, with a hard lower edge
    low=.655+.03*(X-.45)**2*4+.16*sm(X,.62,1.02); up_=1.0-.07*X
    pl=sm(q,low-.028,low+.035)*(1-sm(q,up_-.18,up_+.03))*sm(X,.02,.075)*(1-sm(X,.92,1.10))
    thick=.66+.34*g(q,low+.12,.15)*sm(X,.10,.55)
    split=1-.16*e*g(q,.865-.03*X,.018)*sm(X,.15,.4)
    m['chest']=np.clip(trunk+arm*(1-sm(ta,.0,.2)),0,1)*sm(NR[:,2],-.1,.35)*pl*thick*split*(.40 if F_ else .60)
    # back, seen from behind: traps, shoulder blade muscles, lats and two columns beside the spine
    vee=q-.30*(.8-np.clip(X,0,.8))                                   # lats fan out: low at the sides, higher towards the spine
    lat=np.clip((vee-.02)/.66,0,1)**1.35*(1-sm(q,.84,1.0))*sm(X,.10,.45)
    m['up']=trunk*bk*top(lat*.46,strap((.06,.50),(.55,1.0),.17,.36,.7),strap((.0,1.22),(.85,1.03),.13,.42,.45),strap((.30,.88),(.95,.90),.085,.36,.5),strap((.30,.76),(.92,.86),.07,.34,.5))
    if F_: m['up']=m['up']*.66                                  # her torso is narrower: the same height would look like a shelf
    m['back']=np.maximum(m['up'],trunk*bk*strap((.13,-.05),(.15,.60),.075,.30,.35))
    # abs: four rows of blocks, slightly offset, plus serratus fingers and slanted obliques at the side
    bl=np.zeros(N)
    for c,hh,wx in ((.585,.046,.20),(.465,.047,.21),(.345,.047,.20),(.17,.10,.16)):
        dx=(X-.045-wx)/wx; dy=(q-c-.018*np.sign(P[:,0])*e)/hh; bl=np.maximum(bl,np.clip(1-np.abs(dx)**2.8-np.abs(dy)**2.8,0,1)**.7)
    ser=top(*[strap((.98,.70-i*.075),(.74,.645-i*.075),.026,.85,.5) for i in range(3)])
    ob=top(*[strap((.98,.44-i*.095),(.56,.33-i*.095),.036,.60,.4) for i in range(3)])
    grv=(1-np.clip(bl*2.5,0,1))*(1-sm(X,.44,.52))*sm(q,.08,.14)
    m['core']=trunk*fr*(top(bl*.24,ser*.20,ob*.12)-.09*grv)*(1-sm(q,low-.03,low))*(1.,.58,.34)[st]   # higher blocks would throw black shadows between them
    # thigh: outer sweep, front head, teardrop above the knee, inner thigh high up, two hamstrings behind
    wl=np.clip(leg+trunk*sm(lt,-.12,.05),0,1)
    m['legs']=wl*top(belly(lt,thl,.0,.92,.46,14,4,27,.36,.6,.8,.9),belly(lt,thl,.04,.98,.56,66,40,42,.44,.6,.7,.7),belly(lt,thl,.40,1.06,.84,-48,-42,34,.46,.6,1.,.55),
        belly(lt,thl,-.10,.72,.20,-76,-98,40,.26,.6,.8,1.1),belly(lt,thl,.04,1.02,.50,152,138,30,.36,.6,.7,1.),belly(lt,thl,.04,1.02,.52,-150,-138,32,.36,.6,.7,1.))
    gl=np.clip(1-((X-.50)/.52)**2-((q+.13)/.25)**2,0,1)**.55
    m['legs']=np.maximum(m['legs'],(trunk+leg)*bk*gl*.55)
    # calf: two heads high on the back, inner one lower, both ending abruptly; soleus and shin below
    wc=np.clip(calf+leg*sm(lt,.96,1.04),0,1)
    m['calves']=wc*top(belly(ct,thc,-.02,.56,.27,-128,-140,46,.48,.6,.8,.7),belly(ct,thc,-.02,.50,.23,134,146,44,.44,.6,.8,.7),
        belly(ct,thc,.22,.86,.44,98,112,30,.18),belly(ct,thc,.22,.86,.46,-92,-108,30,.18),belly(ct,thc,.04,.86,.26,24,6,24,.10))
    return m
# 12 groups: the big areas are cut along the real borders between muscles. All parts of an area together are the area again
SPLIT={'arms':('biceps','triceps'),'legs':('quads','hamstrings','glutes'),'back':('upperback','lowerback')}
def parts(st):
    """each muscle's own share of its area, 0..1; the shares of one area add up to 1 everywhere"""
    e=(0,.5,1.)[st]; F={}
    sq=lambda v:np.maximum(v,0)**3+1e-9
    # arm: biceps and the muscle beside it in front, horseshoe behind. Border on the inside and just behind the middle of the outside
    c=np.degrees(0)+tha; fr_=1-sm(np.abs((c-8+180)%360-180),76,112)
    F['arms']=(fr_,1-fr_)
    # thigh: front with inner side, back; the seat ends in the fold under it
    tl=1-sm(np.abs((thl+6+180)%360-180),92,126)
    seat=np.clip(trunk+leg*(1-sm(lt,.13,.30)),0,1)*(1-sm(np.abs((thl-172+180)%360-180),62,104)); seat=np.where(q>-.02,np.maximum(seat,trunk*(1-front)),seat); seat=np.clip(seat,0,1)
    F['legs']=((1-seat)*tl,(1-seat)*(1-tl),seat)
    # back: only the natural growth of the body is shared by height, the muscles themselves are separate shapes
    low_=trunk*(1-sm(q,.0,.66)); F['back']=(1-low_,low_)
    return F
def low_back(st):
    """lower back on its own: two thick cords beside a deep groove, widest at the belt, running out under the shoulder blades"""
    cord=top(strap((.17,-.04),(.13,.64),.085,.56,.45,.5),strap((.36,.06),(.20,.42),.075,.30,.45,.5))
    return trunk*bk*sm(q,-.06,.12)*(cord-(.0,.05,.10)[st]*g(X,.0,.035)*sm(q,.0,.10)*(1-sm(q,.50,.62)))
# overall growth from the scanned-body targets stays inside natural range; the extra size comes from the muscles themselves
BIG={'chest':(.55,.85,1.0),'back':(.6,.85,.75),'core':(.5,.75,1.0),'shoulders':(.6,1.05,1.35),'arms':(.6,1.05,1.3),'forearms':(.6,1.05,1.3),'legs':(.55,.95,1.1),'calves':(.6,1.05,1.4)}
HGT=(.32,.80,1.65) if not F_ else (.42,.95,1.75)
# whole-limb thickness under the single muscles, so stage 3 reads as mass and not only as lines
lim=lambda t,a,pk,b: np.where(t<pk,sm(t,a,pk),1-sm(t,pk,b))
MASS={'arms':np.clip(arm+fore,0,1)*lim(ta,-.12,.55,1.25)*.22,'forearms':np.clip(fore+arm*sm(ta,.6,.95),0,1)*lim(ft,-.45,.28,1.05)*.17,'legs':np.clip(leg+calf,0,1)*lim((hip[1]-y)/(hip[1]-kn[1]),-.15,.48,1.3)*.18,'calves':np.clip(calf+leg,0,1)*lim(ct,-.25,.28,.9)*.12,'shoulders':wa*lim(ta,-.4,.1,.62)*(1-sm(np.abs(tha-90),50,115))*.16,'back':trunk*bk*lim(q,.0,.84,1.03)*sm(X,.2,.7)*(.12 if F_ else .24)}
if F_: BIG={k:tuple(v*(1.25,1.15,1.1)[i] for i,v in enumerate(t)) for k,t in BIG.items()}
morph={k:[] for a in R for k in SPLIT.get(a,(a,))}
for st in range(3):
    m=heads(st)
    for k in R:
        dirn=NR.copy()
        if k=='chest': dirn=NR*.75+np.array([0,-.04,.25])+np.c_[np.sign(P[:,0])*.22*sm(X,.4,.9),np.zeros(N),np.zeros(N)]
        if k=='back': dirn=NR+np.c_[np.sign(P[:,0])*.55*sm(X,.35,.8)*sm(q,.4,.78)*(1-sm(q,.95,1.05)),.25*sm(q,.95,1.1),np.zeros(N)]
        mass=0
        if k in MASS: mass=MASS[k]*(0,.4,1.)[st]/HGT[st]*1.25; m[k]=m[k]+mass
        whole=R[k][:,None]*big*BIG[k][st]+dirn*(m[k]*HGT[st])[:,None]
        if k not in SPLIT: morph[k].append(whole);continue
        for name,share in zip(SPLIT[k],parts(st)[k]):
            d=whole*share[:,None]
            if k=='back': own=m['up'] if name=='upperback' else m['back']-mass-m['up']; d=R[k][:,None]*big*BIG[k][st]*share[:,None]+dirn*((own+(mass if name=='upperback' else 0))*HGT[st])[:,None]
            if name=='lowerback': d=d+NR*(low_back(st)*HGT[st]*.50)[:,None]
            morph[name].append(d)
