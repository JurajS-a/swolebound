# Bakes MakeHuman CC0 data -> posed base mesh + one morph per muscle group.
import json,gzip,re,sys,os
import numpy as np
D=sys.argv[1]; SEX=sys.argv[2]; OUT=sys.argv[3]
V=[];F=[];FG=[];g=''
for l in open(D+'/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g=l.split()[1]
    elif l.startswith('f '): F.append([int(t.split('/')[0])-1 for t in l.split()[1:]]);FG.append(g)
V=np.array(V);N=len(V)
def tgt(p):
    d=np.zeros((N,3))
    for l in gzip.open(f'{D}/targets/{p}.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
S=SEX
um=lambda m,w:tgt(f'macrodetails/universal-{S}-young-{m}muscle-{w}weight')
prop=lambda m,w:tgt(f'macrodetails/proportions/{S}-young-{m}muscle-{w}weight-idealproportions')
base=V+tgt(f'macrodetails/caucasian-{S}-young')+.55*um('average','average')+.45*um('min','average')+.6*prop('average','average')
big=um('max','average')-(.55*um('average','average')+.45*um('min','average'))+.6*(prop('max','average')-prop('average','average'))
W=json.load(open(D+'/rigs/standard/weights.default.json'))['weights']
bones=list(W);wm={b:np.zeros(N) for b in bones}
for b,l in W.items():
    for i,w in l: wm[b][i]=w
tot=sum(wm.values());tot[tot==0]=1
for b in bones: wm[b]/=tot
def ws(*p): return sum((wm[b] for b in bones if any(re.fullmatch(q+r'(\.[LR])?',b) for q in p)),np.zeros(N))
J=json.load(open(D+'/mesh_metadata/basemesh_vertex_groups.json'))
def joint(n,P): a,b=J['joint-'+n][0]; return P[a:b+1].mean(0)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# finer mesh on torso and limbs so single muscles have room for their own edges
_hd=ws('head','jaw','eye','lev.*','ocu.*','orb.*','oris.*','ris.*','temp.*','spec.*','tong.*','wrist','finger.*','metacarpal.*','foot','toe.*')
_mid={};_src=[];NF=[];NG=[]
def _m(ids):
    k=tuple(sorted(ids))
    if k not in _mid: _mid[k]=N+len(_src);_src.append(k)
    return _mid[k]
for f,gn in zip(F,FG):
    if gn!='body' or len(f)!=4 or max(_hd[i] for i in f)>.5: NF.append(f);NG.append(gn);continue
    c=_m(f);e=[_m((f[i],f[(i+1)%4])) for i in range(4)]
    for i in range(4): NF.append([f[i],e[i],c,e[i-1]]);NG.append(gn)
F,FG=NF,NG
def up(a): return np.concatenate([a]+[np.array([np.mean(a[list(k)],axis=0) for k in _src])])
base=up(base);big=up(big)
for b in bones: wm[b]=up(wm[b])
_t0=tgt;tgt=lambda p:up(_t0(p))
N=len(base);BODY=np.r_[np.arange(13380),np.arange(19158,N)]
print('verts',len(BODY))
P=base; y=P[:,1]; z=P[:,2]; x=np.abs(P[:,0])
sh=joint('l-shoulder',P);el=joint('l-elbow',P);hip=joint('l-upper-leg',P);kn=joint('l-knee',P);sc=joint('l-clavicle',P)
print('sh',sh,'el',el,'hip',hip,'kn',kn,'top',P[:13380,1].max(),'bot',P[:13380,1].min())
# normals
Q=np.array([f for f in F if len(f)==4])
def normals(P):
    n=np.zeros((N,3));c=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]])
    for k in range(4): np.add.at(n,Q[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
NR=normals(P)
front=sm(NR[:,2],-.35,.35)
arm=ws('upperarm01','upperarm02','shoulder01');fore=ws('lowerarm01','lowerarm02');leg=ws('upperleg01','upperleg02');calf=ws('lowerleg01','lowerleg02')
trunk=ws('spine0.','breast','clavicle','pelvis','root'); neck=ws('neck0.')
ax=el-sh; al=np.clip(((np.c_[x,y,z]-sh)@ax)/(ax@ax),-.5,1.2)
delt=1-sm(al,.18,.72)
R={}
ny=sm(y,hip[1]+(sh[1]-hip[1])*.52,hip[1]+(sh[1]-hip[1])*.66) # below chest ->0
nar=sm(x,sh[0]*.72,sh[0]*1.0)
R['chest']=trunk*ny*front*(1-.7*nar)
R['back']=trunk*(1-front)*sm(y,hip[1]+(sh[1]-hip[1])*.2,hip[1]+(sh[1]-hip[1])*.45)+neck*.8*(1-.0*front)
R['core']=trunk*(1-ny)*front*sm(y,hip[1]-.2,hip[1]+.5)
R['shoulders']=arm*delt+trunk*ny*front*.7*nar
R['arms']=arm*(1-delt)
R['forearms']=fore
R['legs']=leg+trunk*(1-sm(y,hip[1]-.2,hip[1]+.6))*(1-front)
R['calves']=calf
wr=joint('l-hand',P);an=joint('l-ankle',P)
fa=wr-el;ft=((np.c_[x,y,z]-el)@fa)/(fa@fa); ct=(kn[1]-y)/(kn[1]-an[1])
lt=np.clip((hip[1]-y)/(hip[1]-kn[1]),-.3,1.3)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'muscles.py')).read())
# pose: LBS, bones as rigid rotations about joints
def rot(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def M(R_,p): m=np.eye(4);m[:3,:3]=R_;m[:3,3]=p-R_@p;return m
T={b:np.eye(4) for b in bones}
def app(m,*pat):
    for b in bones:
        if any(re.fullmatch(q,b) for q in pat): T[b]=m@T[b]
HF={}
pose=json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
for s,sg in (('L',1),('R',-1)):
    c='l' if s=='L' else 'r'
    p=dict(armz=-14,armx=8,elbx=-30,elbz=-8,elby=0,legz=6,footy=10); p.update(pose.get(s,{}))
    hand=[f'wrist\\.{s}',f'finger.*\\.{s}',f'metacarpal.*\\.{s}']; fo=[f'lowerarm..\\.{s}']+hand; up=[f'upperarm..\\.{s}']+fo
    jf=lambda f,k: joint(f'{c}-finger-{f}-{k}',P)
    across=jf(5,1)-jf(2,1); along=jf(3,1)-joint(c+'-hand',P); pn=np.cross(across,along); pn/=np.linalg.norm(pn)
    def raxis(a,ang):
        a=a/np.linalg.norm(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);t=np.radians(ang)
        return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
    # a fist: every finger folds towards the palm round its own axis, the thumb lies across the front of them
    n_=pn*np.sign((jf(1,3)-jf(2,1))@pn)                   # out of the palm: the side the thumb is on
    a_=along-(along@n_)*n_; a_/=np.linalg.norm(a_); p_=across-(across@n_)*n_-(across@a_)*a_; p_/=np.linalg.norm(p_)   # to the fingertips, to the little finger
    for f in range(2,6):
        d=jf(f,2)-jf(f,1); axis=np.cross(d,n_)
        for k in (3,2,1): app(M(raxis(axis,p.get('curl',(66,84,52))[k-1]),jf(f,k)),*[f'finger{f}-{q}\\.{s}' for q in range(k,4)])
    tips=[jf(1,1),jf(1,2),jf(1,3),2*jf(1,3)-jf(1,2)]; at=tips[0]; tw_=0
    for k,(ka,kn_,kp) in enumerate(p.get('thumb',((.80,.60,-.05),(.55,.62,.55),(.10,-.05,1.)))):
        d=tips[k+1]-tips[k]; t=ka*a_+kn_*n_+kp*p_; t/=np.linalg.norm(t); ax_=np.cross(d/np.linalg.norm(d),t)
        r=raxis(ax_,np.degrees(np.arctan2(np.linalg.norm(ax_),d@t/np.linalg.norm(d)))); m=np.eye(4);m[:3,:3]=r;m[:3,3]=at-r@tips[k]; T[f'finger1-{k+1}.{s}']=m; at=at+r@d
    HF[s]=dict(j=jf(3,1),ax=[a_,n_,p_],c=[jf(f,k) for f in (3,4) for k in (1,2,3)],b=[f'finger{f}-{max(k-1,1)}.{s}' for f in (3,4) for k in (1,2,3)])
    tw=p.get('pron',0); fax=joint(c+'-hand',P)-joint(c+'-elbow',P)
    app(M(raxis(fax,sg*tw),joint(c+'-hand',P)),*hand); app(M(raxis(fax,sg*tw*.5),joint(c+'-hand',P)),f'lowerarm02\\.{s}')
    app(M(rot('x',p['elbx'])@rot('y',sg*p['elby'])@rot('z',sg*p['elbz']),joint(c+'-elbow',P)),*fo)
    app(M(rot('x',p['armx'])@rot('z',sg*p['armz']),joint(c+'-shoulder',P)),*up)
    ARMP=joint(c+'-clavicle',P)
    app(M(rot('z',sg*p['armz']*.25),joint(c+'-clavicle',P)),f'shoulder01\\.{s}')
    legb=[f'(upperleg|lowerleg)0.\\.{s}',f'foot\\.{s}',f'toe.*\\.{s}']
    app(M(rot('z',sg*p['legz'])@rot('y',sg*p['footy']),joint(c+'-upper-leg',P)),*legb)
A=sum(wm[b][:,None,None]*T[b][None] for b in bones)
A[ws('.*')==0]=np.eye(4)
posed=np.einsum('nij,nj->ni',A[:,:3,:3],P)+A[:,:3,3]
def carry(deg,out):
    d=np.zeros((N,3))
    for s_,sg in (('L',1),('R',-1)):
        c='l' if s_=='L' else 'r'; j=joint(c+'-shoulder',posed); w=ws(f'upperarm..',f'lowerarm..','wrist','finger.*','metacarpal.*')*(np.sign(P[:,0])==sg)
        d+=w[:,None]*((posed-j)@rot('z',sg*deg).T+j-posed)
        d[:,0]+=sg*out*np.clip(ws('upperarm..','lowerarm..','wrist','finger.*','metacarpal.*','shoulder01')+.0,0,1)*(np.sign(P[:,0])==sg)
    return d
morph={k:[np.einsum('nij,nj->ni',A[:,:3,:3],d) for d in l] for k,l in morph.items()}
for st,(dg,ou) in enumerate(((2,.05),(5,.14),(9,.26))): morph['upperback'][st]=morph['upperback'][st]+carry(dg,ou)
# skeleton for movement: 21 bone groups, joints and the pose matrices of the baked pose
GR=[('pel','root|pelvis.*|spine05'),('spi','spine04|spine03'),('che','spine02|spine01|breast.*'),('nec','neck0.'),('hea','head|jaw|eye.*|lev.*|ocu.*|orb.*|oris.*|ris.*|temp.*|spec.*|tong.*')]
for s_ in 'LR':
    GR+=[('cla'+s_,f'clavicle\\.{s_}'),('sho'+s_,f'shoulder01\\.{s_}'),('uar'+s_,f'upperarm..\\.{s_}'),('far'+s_,f'lowerarm..\\.{s_}'),('han'+s_,f'(wrist|finger.*|metacarpal.*)\\.{s_}'),('thi'+s_,f'upperleg..\\.{s_}'),('shi'+s_,f'lowerleg..\\.{s_}'),('foo'+s_,f'(foot|toe.*)\\.{s_}')]
RT=[];RW=[];left=set(bones)
for nme,pat in GR:
    bb=[b for b in bones if re.fullmatch(pat,b)];left-=set(bb);RW.append(sum(wm[b] for b in bb));RT.append(T['wrist.'+nme[3]] if nme[:3]=='han' else T[bb[0]])
print('bones without a group',left)
def jp(n,g): return (RT[[a for a,_ in GR].index(g)]@np.r_[joint(n,P),1])[:3]
RJ={}
for n_ in ('pelvis','spine-4','spine-3','spine-2','spine-1','neck','head'):
    try: RJ[n_]=joint(n_,P).tolist()
    except KeyError: print('no joint',n_,[k for k in J if 'spine' in k or 'neck' in k or 'pel' in k])
for s_ in 'LR':
    c=s_.lower()
    for n_,g in (('clavicle','cla'),('shoulder','sho'),('shoulder','uar'),('elbow','far'),('hand','han'),('upper-leg','thi'),('knee','shi'),('ankle','foo')): RJ[g+s_]=jp(c+'-'+n_,g+s_).tolist()
# the fists: directions (to the fingertips, out of the palm, to the little finger) and the middle of the grip, in the baked pose
def fist(s_):
    h=HF[s_]; m=T['wrist.'+s_]; c=np.mean([(T[b_]@np.r_[q_,1])[:3] for q_,b_ in zip(h['c'],h['b'])],0)
    return dict(zip('anp',[np.round(m[:3,:3]@v,4).tolist() for v in h['ax']]))|dict(g=np.round(c-m[:3,:3]@h['ax'][0]*.17-m[:3,:3]@h['ax'][1]*.20,4).tolist())
json.dump(dict(fist={s_:fist(s_) for s_ in 'LR'},names=[a for a,_ in GR],T=[t[:3].tolist() for t in RT],J=RJ),open(OUT.replace('.npz','.rig.json'),'w'));np.save(OUT.replace('.npz','.rw.npy'),np.array(RW).T[BODY])
np.savez_compressed(OUT,body=BODY,posed=posed,rest=P,**{f'm_{k}':np.array(l,dtype=np.float32) for k,l in morph.items()},**{f'r_{k}':v for k,v in R.items()},
 al=al,ft=ft,ct=ct,lt=lt,hipy=hip[1],shy=sh[1],neck=neck,head=ws('head','jaw','eye','lev.*','ocu.*','orb.*','oris.*','ris.*','temp.*','spec.*','tong.*'),
 jhand=np.array([joint('l-hand',P)]), knuck=np.arange(1), hand=ws('wrist','finger.*','metacarpal.*'),foot=ws('foot','toe.*'),arm=arm,fore=fore,leg=leg,calf=calf,trunk=trunk,front=front)
json.dump({'faces':F,'groups':FG},open(OUT.replace('.npz','.faces.json'),'w'))

print('bbox',posed[BODY].min(0),posed[BODY].max(0))
