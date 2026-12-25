"""Turns the buffers of a sculpted boss into palette pixel art, with the same steps as the heroes (pixelchar.js)."""
import numpy as np,subprocess,os,json
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
def hx(s): return [tuple(int(c[i:i+2],16) for i in (0,2,4)) for c in s.split()]
def build(name):
    exe=f'/tmp/{name}'; subprocess.run(['gcc','-O3','-ffast-math','-march=native','-fopenmp','-o',exe,f'{HERE}/{name}.c','-lm'],check=True); return exe
def buffers(exe,pose,W,H,SS,cx,gy,scale,*more):
    f=f'/tmp/{os.path.basename(exe)}-{pose}.bin'; subprocess.run([exe,pose,f,*map(str,(W,H,SS,cx,gy,scale,*more))],check=True); return np.fromfile(f,np.float32).reshape(H,SS,W,SS,8).transpose(0,2,1,3,4).reshape(H,W,SS*SS,8)
def sh(a,dy,dx,fill):
    o=np.full_like(a,fill); H,W=a.shape[:2]; o[max(dy,0):H+min(dy,0),max(dx,0):W+min(dx,0)]=a[max(-dy,0):H+min(-dy,0),max(-dx,0):W+min(-dx,0)]; return o
def pixels(b,mats,edge=2.6,metal=(),flat=()):
    """mats: one ramp per material number, first colour = outline"""
    H,W,n,_=b.shape; m=b[...,0].astype(int); cnt=np.stack([(m==k).sum(2) for k in range(len(mats))],2); hit=(m>=0).sum(2); idm=cnt.argmax(2); idm[hit<n*.5]=-1
    sel=(m==idm[...,None])&(idm[...,None]>=0); w=sel/np.maximum(sel.sum(2,keepdims=True),1); av=(b*w[...,None]).sum(2)
    N=av[...,1:4]; N=N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6); dp=np.where(idm>=0,av[...,4],-9999); lit=av[...,5]; oc=av[...,6]; lam=np.maximum(av[...,7],0)
    cv=np.zeros((H,W))
    for r in (1,2):
        for ax,c in ((1,0),(0,1)):
            a=sh(N[...,c],r*(ax==0),r*(ax==1),0); d=sh(N[...,c],-r*(ax==0),-r*(ax==1),0); ok=(sh(idm,r*(ax==0),r*(ax==1),-1)==idm)&(sh(idm,-r*(ax==0),-r*(ax==1),-1)==idm); cv+=np.where(ok,(d-a) if c==0 else (a-d),0)/r
    k=.32+.68*lit; v=.13+.76*lam*k+np.clip(cv*.34,-.30,.17)-.34*oc
    mt=np.isin(idm,metal); s=.5+.5*np.sin(N[...,1]*4.2-N[...,0]*3.1+.4); v=np.where(mt,.10+.55*lam*k+.36*s*(.4+.6*lit)+np.clip(cv*.2,-.2,.15)-.36*oc,v)
    v=np.where((N[...,0]>.70)&(N[...,2]<.62),v+.13,v)
    R=np.array([len(x) for x in mats])[np.maximum(idm,0)]; lev=np.clip(1+np.floor(v*(R-1)*1.02),1,R-1).astype(int); lev[idm<0]=-1
    N8=[(a,c) for a in(-1,0,1) for c in(-1,0,1) if a or c]
    for _ in range(2): # no lonely pixels
        same=np.zeros((H,W),int); votes=np.zeros((H,W,9),int)
        for a,c in N8:
            q=sh(lev,a,c,-1); ok=(sh(idm,a,c,-1)==idm)&(idm>=0); same+=ok&(q==lev)
            for z in range(9): votes[...,z]+=ok&(q==z)
        best=votes.argmax(2); lev=np.where((idm>=0)&(same<=2)&(votes.max(2)>same),best,lev)
    for _ in range(2): # patches under 5 px join the tone around them
        seen=np.zeros((H,W),bool)
        for y in range(H):
            for x in range(W):
                if idm[y,x]<0 or seen[y,x]: continue
                st=[(y,x)];c=[];h={};seen[y,x]=1
                while st:
                    p=st.pop();c.append(p)
                    for a,d in((0,1),(1,0),(0,-1),(-1,0)):
                        q=(p[0]+a,p[1]+d)
                        if not(0<=q[0]<H and 0<=q[1]<W) or idm[q]!=idm[y,x]: continue
                        if lev[q]==lev[y,x]:
                            if not seen[q]: seen[q]=1;st.append(q)
                        else: h[lev[q]]=h.get(lev[q],0)+1
                if len(c)<5 and h:
                    z=max(h,key=h.get)
                    for p in c: lev[p]=z
    out=np.zeros((H,W,4),np.uint8); L=lev.copy()
    for a,c in((0,1),(0,-1),(1,0),(-1,0)): # inner lines where one part stands in front of another
        q=sh(dp,a,c,-9999); i=sh(idm,a,c,-1); d=q-dp; L=np.where((idm>=0)&(i>=0)&(d>np.where(i==idm,edge,edge*.7)),0,L)
        L=np.where((idm>=0)&(i>=0)&(i!=idm)&(d>.15)&(L>0)&((a==1)|(c==1)),np.minimum(L,np.maximum(1,L-1)),L)
    for y in range(H):
        for x in range(W):
            if idm[y,x]>=0: out[y,x]=(*mats[idm[y,x]][L[y,x]],255)
    base=out.copy(); sil=idm>=0
    for a,c in((0,1),(1,0),(0,-1),(-1,0)):
        i=sh(idm,a,c,-1); t=(~sil)&(i>=0)&(out[...,3]==0)
        for y,x in zip(*np.where(t)): out[y,x]=(*mats[i[y,x]][0],255)
    return out,idm,L
def breathe(im,waist,chest,step):
    """step 0 rest, 1 the trunk rises a pixel, 2 the chest and head rise one more. Whole rows move, so nothing flickers."""
    a=np.array(im); o=a.copy()
    if step>0: o[:waist-1]=a[1:waist]
    if step>1: b=o.copy(); o[:chest-1]=b[1:chest]
    return o
def save(a,path):
    "small PNG with exactly the colours that were drawn"
    f=a.reshape(-1,4).astype(np.int64); code=np.where(f[:,3]==0,0,(f[:,0]<<16|f[:,1]<<8|f[:,2])+1); u,i=np.unique(code,return_inverse=True); assert u[0]==0 and len(u)<=256
    p=Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8),'P'); p.putpalette([c for v in u for c in (max(v-1,0)>>16,max(v-1,0)>>8&255,max(v-1,0)&255)]); p.save(path,transparency=0)
def flat(b,mats,metal):
    "the fallen boss and the floor it darkens"
    a,_,_=pixels(b,mats,metal=metal); m=(b[...,0]==-2)&(b[...,1]>0); s=m.mean(2)>.4
    for _ in range(2): n=sum(sh(s,y,x,False).astype(int) for y in(-1,0,1) for x in(-1,0,1)); s=n>=5 # no ragged edge
    v=s&(a[...,3]==0); seen=np.zeros_like(v) # no stray specks
    for y,x in zip(*np.where(v)):
        if seen[y,x]: continue
        seen[y,x]=True; c=[(y,x)]
        for p,q in c:
            for i,j in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
                if 0<=i<v.shape[0] and 0<=j<v.shape[1] and v[i,j] and not seen[i,j]: seen[i,j]=True; c.append((i,j))
        if len(c)<14:
            for p in c: s[p]=False
    return a,s
def beaten(e,mats,metal,down,SS,W,H,ground,full):
    """a beaten boss on a W x H picture, its foremost point on the row above ground, in the middle; and its shadow, a black and white mask"""
    k=down[4]
    for _ in range(4): # shrink until it fits
        a,s=flat(buffers(e,'down',*down[:2],SS,*down[2:4],k),mats,metal); im=Image.fromarray(a); x0,y0,x1,y1=im.getbbox(); f=min((W-2)/(x1-x0),(ground+1-full)/(y1-y0))
        if f>=1 and (full or f<1.03): break
        k*=min(f,1.2)*(.995 if f<1 else .99)
    p=((W-x1+x0)//2-x0,ground+1-y1); o=Image.new('RGBA',(W,H)); o.paste(im,p); z=Image.new('L',(W,H)); z.paste(Image.fromarray((s*255).astype(np.uint8)),p); return np.array(o),np.array(z)
def shadow(z):
    o=np.zeros((*z.shape,4),np.uint8); o[z>0]=(10,12,28,118); return o
def finish(name,argv,mats,metal,info,stand,down,rows,frames=None,at=(262,338),shade=None,shade_down=((-4,-8,92,9),)):
    """draws and saves every picture of a boss: python3 <boss>.py <out dir> [draft]. A draft is quicker and has no idle loop.
    stand: width, height, foot x, foot y, scale. down: width, height, centre x, ground y, scale of the drawing before it is trimmed.
    rows: (waist, chest), the picture rows that rise when it breathes. frames: 16 numbers handed to the sculpture for the idle loop.
    at: where its feet stand in the 480 x 480 scene. shade: ground shadows (x and y from the feet, half width, half height)"""
    out=argv[1]; os.makedirs(out,exist_ok=True); e=build(name); W,H,fx,fy,sc=stand; N=16; BR=[0,0,0,1,1,2,2,2,2,2,1,1,0,0,0,0]
    draft=len(argv)>2; SS=3 if draft else 4; pic=lambda pose,*f: pixels(buffers(e,pose,W,H,SS,fx,fy,sc,*f),mats,metal=metal)[0]
    a,z=beaten(e,mats,metal,down,SS,200,110,104,4); save(a,f'{out}/down.png'); save(shadow(z),f'{out}/down-shade.png')
    a,z=beaten(e,mats,metal,down,SS,112,80,71,8); save(a,f'{out}/beside.png'); save(shadow(z),f'{out}/beside-shade.png'); bx=Image.fromarray(a).getbbox()
    save(np.concatenate([pic('windup'),pic('strike')],1),f'{out}/attack.png'); save(pic('hurt'),f'{out}/hurt.png')
    F=frames or [0]; D={f:pic('stand',f) for f in ([F[0]] if draft else dict.fromkeys(F))}; save(D[F[0]],f'{out}/stand.png')
    if draft: return
    sheet=np.zeros((4*H,4*W,4),np.uint8)
    for t in range(N): sheet[t//4*H:(t//4+1)*H,t%4*W:(t%4+1)*W]=breathe(D[F[t*len(F)//N]],*rows,BR[t])
    save(sheet,f'{out}/idle.png'); c=dict(w=W,h=H,foot=(fx,fy))
    json.dump(dict(id=os.path.basename(os.path.normpath(out)),**info,at=at,shade=dict(stand=shade or [(4,-3,50,6)],down=shade_down),stand=dict(src='stand.png',**c),idle=dict(src='idle.png',**c,cols=4,n=N,fps=5),attack=dict(src='attack.png',**c,cols=2,n=2),hurt=dict(src='hurt.png',**c),down=dict(src='down.png',shade='down-shade.png',w=200,h=110,ground=104),beside=dict(src='beside.png',shade='beside-shade.png',w=112,h=80,ground=71,box=bx)),open(f'{out}/boss.json','w'),indent=1)
