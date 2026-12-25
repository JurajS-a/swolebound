// ---------------------------------------------------------------- movement
// The body in the JSON is already standing (the "baked" pose). A pose turns that body with 21 bones; everything worn follows.
// Directions and foot steps are written the way the picture is seen: [right, up, towards the viewer].
const BN_={pel:0,spi:1,che:2,nec:3,hea:4,claL:5,shoL:6,uarL:7,farL:8,hanL:9,thiL:10,shiL:11,fooL:12,claR:13,shoR:14,uarR:15,farR:16,hanR:17,thiR:18,shiR:19,fooR:20,wep:21,shl:22,hang:23,arr:24,str:25,pet:26,padL:27,padR:28},NB_=29;
const D2R=Math.PI/180,vs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],va=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vk=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vl=a=>Math.hypot(a[0],a[1],a[2]),vn=a=>vk(a,1/(vl(a)||1));
// 3x3 rotations are row lists of 9, bones are 3x4 row lists of 12
const r3=(ax,g)=>{const c=Math.cos(g*D2R),s=Math.sin(g*D2R);return ax==='x'?[1,0,0,0,c,-s,0,s,c]:ax==='y'?[c,0,s,0,1,0,-s,0,c]:[c,-s,0,s,c,0,0,0,1];};
const mm=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r;},mt=a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]],
  mv=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]];
const eul=e=>e?mm(r3('y',e[1]||0),mm(r3('x',e[0]||0),r3('z',e[2]||0))):r3('x',0);
const bone=(R,from,to)=>{const t=vs(to,mv(R,from));return[R[0],R[1],R[2],t[0],R[3],R[4],R[5],t[1],R[6],R[7],R[8],t[2]];};
const bp3=(B,v)=>[B[0]*v[0]+B[1]*v[1]+B[2]*v[2]+B[3],B[4]*v[0]+B[5]*v[1]+B[6]*v[2]+B[7],B[8]*v[0]+B[9]*v[1]+B[10]*v[2]+B[11]],bR=B=>[B[0],B[1],B[2],B[4],B[5],B[6],B[8],B[9],B[10]];
// frame from a main direction and a side hint
const fr=(u,h)=>{u=vn(u);const n=vn(vs(h,vk(u,vd(h,u)))),q=vx(u,n);return[u[0],n[0],q[0],u[1],n[1],q[1],u[2],n[2],q[2]];},turnTo=(u0,h0,u1,h1)=>mm(fr(u1,h1),mt(fr(u0,h0)));
const part=(R,t)=>{ // a share of a rotation
  const c=Math.max(-1,Math.min(1,(R[0]+R[4]+R[8]-1)/2)),a=Math.acos(c);if(a<1e-4)return R;const k=vn([R[7]-R[5],R[2]-R[6],R[3]-R[1]]),s=Math.sin(a*t),q=Math.cos(a*t),[x,y,z]=k,o=1-q;
  return[q+x*x*o,x*y*o-z*s,x*z*o+y*s,y*x*o+z*s,q+y*y*o,y*z*o-x*s,z*x*o-y*s,z*y*o+x*s,q+z*z*o];};
const V24=r3('y',-24),scr=v=>mv(V24,v); // picture direction -> body space
function solve(b,p,m,px){
  const J=b.rig.J,B=[],k=(J.thiL[1]-J.fooL[1])/8.55,Y=r3('y',p.turn||0),I=r3('x',0);
  let root=vk(scr(p.root||[0,0,0]),k);if(p.seat!==undefined)root[1]=p.seat+1.05-8.25-J.thiL[1];root[1]-=(p.bob||0)/px;
  const pj=J.pelvis,ground=q=>mv(Y,q);
  const foot=(s)=>{const f=p['foot'+s]||[0,0,0],j=J['foo'+s],R=mm(Y,mm(r3('y',f[3]||0),r3('x',f[4]||0)));return{at:va(mv(Y,j),vk(scr(f),k)),R,yaw:mm(Y,r3('y',f[3]||0))};};
  const FL=foot('L'),FR=foot('R'),pr=mm(Y,eul(p.pel));
  // hips sink until both feet reach the floor
  let pel;for(let i=0;i<60;i++){pel=bone(pr,pj,va(ground(pj),root));let ok=true;for(const[s,F]of[['L',FL],['R',FR]]){const h=bp3(pel,J['thi'+s]),L=vl(vs(J['shi'+s],J['thi'+s]))+vl(vs(J['foo'+s],J['shi'+s]));if(vl(vs(F.at,h))>L*.9995)ok=false;}if(ok||p.free)break;root[1]-=.06;}
  B[0]=pel;const sr=mm(pr,eul(p.spi)),spi=bone(sr,J['spine-4'],bp3(pel,J['spine-4'])),cr=mm(sr,eul(p.che)),che=bone(cr,J['spine-2'],bp3(spi,J['spine-2']));B[1]=spi;B[2]=che;
  // the head looks where it is told, whatever the body does
  const hr=p.look?eul(p.look):(p.turn||p.pel||p.spi||p.che)?mm(part(cr,.35),I):cr;
  const nr=mm(part(mm(hr,mt(cr)),.5),cr);B[3]=bone(nr,J.neck,bp3(che,J.neck));B[4]=bone(hr,J.head,bp3(B[3],J.head));
  for(const[s,sg,o0]of[['L',1,5],['R',-1,13]]){
    const F=s==='L'?FL:FR,h=bp3(pel,J['thi'+s]),a0=J['thi'+s],k0=J['shi'+s],f0=J['foo'+s],l1=vl(vs(k0,a0)),l2=vl(vs(f0,k0));
    let ax=vs(F.at,h),d=Math.min(vl(ax),(l1+l2)*.99999);ax=vn(ax);
    const bx=vn(vs(f0,a0)),kd=vs(k0,a0),p0=vn(vs(kd,vk(bx,vd(kd,bx))));let p1=p['knee'+s]?scr(p['knee'+s]):mv(F.yaw,p0);p1=vn(vs(p1,vk(ax,vd(p1,ax))));
    const ca=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),kn=va(h,va(vk(ax,l1*ca),vk(p1,l1*Math.sqrt(1-ca*ca)))),an=va(h,vk(ax,d));
    const n0=vx(bx,p0),n1=vx(ax,p1);
    B[o0+5]=bone(turnTo(vs(k0,a0),n0,vs(kn,h),n1),a0,h);B[o0+6]=bone(turnTo(vs(f0,k0),n0,vs(an,kn),n1),k0,kn);B[o0+7]=bone(F.R,f0,an);
    // arms
    const S0=J['uar'+s],E0=J['far'+s],H0=J['han'+s],u0=vn(vs(E0,S0)),w0=vn(vs(H0,E0)),A=p['arm'+s],u1=A?vn(scr(A.u)):mv(cr,u0),w1=A?vn(scr(A.f)):mv(cr,w0),m0=vx(u0,w0);
    let m1=vx(u1,w1);if(vl(m1)<.12)m1=va(vk(vn(m1),.0),mv(cr,m0));
    const ur=turnTo(u0,m0,u1,m1),wr=turnTo(w0,m0,w1,m1),lu=mv(mt(cr),u1); // shoulder follows a lifted arm
    const lift=A?Math.max(0,Math.asin(Math.max(-1,Math.min(1,lu[1])))/D2R+35)*.26:0,fwd=A?Math.max(-14,Math.min(20,(lu[2]-u0[2])*16)):0;
    const kr=mm(cr,mm(r3('y',-sg*fwd),r3('z',sg*lift))),cl=bone(kr,J['cla'+s],bp3(che,J['cla'+s])),xr=mm(part(mm(ur,mt(kr)),.38),kr),so=bone(xr,J['sho'+s],bp3(cl,J['sho'+s]));
    const ua=bone(ur,S0,bp3(so,S0)),fa=bone(wr,E0,bp3(ua,E0));
    // shoulder armor rides on top of the muscle when the arm goes up
    const up=Math.max(0,Math.min(1,lu[1]+.25)),pr2=mm(part(mm(ur,mt(kr)),.38-.10*up),kr),out=mv(cr,vn([sg*.55,.75,.45]));B[s==='L'?27:28]=bone(pr2,S0,va(bp3(so,S0),vk(out,up*1.15*(1+.12*m.delt))));
    B[o0]=cl;B[o0+1]=so;B[o0+2]=ua;B[o0+3]=fa;B[o0+4]=p['hand'+s]?bone(mm(eul(p['hand'+s]),wr),H0,bp3(fa,H0)):fa;}
  // things in the hands
  const w=p.wep,side=w&&w.on==='L'?'L':'R',gp=bp3(B[BN_['han'+side]],m['grip'+side]);
  B[21]=w?bone(turnTo(m.wd,m.we,scr(w.d),scr(w.e||[0,0,1])),m.grip,gp):B[17];
  if(p.plant){ // the weapon waits next to the hero: blade in the ground, bow standing on its tip
    const el=m.len===undefined,h=(el?4.6:m.len-.5)-8.25,at=scr([p.plant[0]*(k*.5+.5),0,p.plant[1]]);at[1]=h;
    B[21]=bone(turnTo(m.wd,m.we,scr(el?[.16,.98,0]:[p.plant[0]>0?.07:-.07,-.99,.05]),scr(el?[.98,-.16,.1]:[.95,-.1,.3])),m.grip,at);}
  if(p.both&&w){const a=bp3(B[17],m.gripR),q=bp3(B[9],m.gripL),d=vn(vs(q,a)),el=m.len===undefined;B[21]=bone(turnTo(m.wd,m.we,d,scr(el?[0,.98,.2]:[0,.95,.3])),m.grip,el?vk(va(a,q),.5):a);}
  const sh=p.shl;B[22]=sh?bone(turnTo([0,0,1],[0,1,0],scr(sh),[0,1,0]),m.gripL,va(bp3(B[9],m.gripL),scr(vk(sh,.1)))):B[9];
  // the cloak hangs down from the shoulders
  const an=m.anchor,A0=bp3(che,an),yaw=Math.atan2(cr[2],cr[8])/D2R,K=[],n=24,ln=m.capeLen/n,lean=Math.atan2(-cr[7],cr[4])/D2R;let q=A0;
  for(let i=0;i<=n;i++){const v=i/n,sm=v*v*(3-2*v),u=Math.max(0,Math.min(1,(v-.55)/.35)),t=lean*(1-u*u*(3-2*u))+(p.sway||0)*(.45+1.0*sm)+(p.flap||4)*Math.sin(v*5.2+(p.wave||0))*v,R=mm(r3('y',yaw*(1-.5*sm*Math.min(1,Math.abs(p.sway||0)/14))),r3('x',t));
    K.push([R,q]);q=va(q,mv(R,[0,-ln,0]));}
  B.cape=K;B.push=Math.min(.7,Math.max(0,lean-6)*.025);B.back=mv(r3('y',yaw),[0,0,-1]);
  // a bird on the shoulder stays upright
  if(m.petA)B[26]=bone(r3('y',Math.min(28,p.turn||0)*.8),m.petA,va(bp3(p.pose0?B[13]:che,m.petA),scr(p.pet||[0,0,0])));
  // arrow and string
  const pull=p.pull&&bp3(B[BN_[side==='L'?'hanR':'hanL']],m[side==='L'?'gripR':'gripL']);m.pull=pull||null;B[25]=B[21];
  if(p.arrow&&w){const a=pull||bp3(B[21],m.grip),t=pull?vs(gp,pull):scr(w.d2||[1,0,0]);B[24]=p.only?bone(turnTo([0,0,1],[0,1,0],scr([1,0,0]),[0,1,0]),[0,0,2.7],[0,-7.2,0]):bone(turnTo([0,0,1],[0,1,0],t,[0,1,0]),[0,0,0],p.arrow===true?a:va(gp,vk(vn(t),p.arrow)));}
  return B;
}
// which bone carries which vertex. src = body vertex it lies on, or -1; tags = where the piece was built
function rigMesh(b,m,o){
  const n=m.P.length/3,S=b.S,bi=b.rig.bi,out={src:Int32Array.from(m.src),wb:new Uint8Array(n*4),ww:new Float32Array(n*4)};
  const P=m.P,H=m.info,lm=b.lm,hc=[0,(lm.top+lm.bot)/2,lm.zc],hR=(lm.top-lm.bot)/2;
  const set=(v,l)=>{out.src[v]=-1;let t=0;for(const e of l)t+=e[1];l.forEach(([k,w],i)=>{out.wb[v*4+i]=typeof k==='number'?k:BN_[k];out.ww[v*4+i]=w/t;});},st=(x,a,c)=>{const t=Math.max(0,Math.min(1,(x-a)/(c-a)));return t*t*(3-2*t);};
  const near=[];for(let i=0;i<b.n;i+=2)near.push(i);
  const nearest=(v,f)=>{let q=0,d=1e9;const x=P[v*3],y=P[v*3+1],z=P[v*3+2];for(const i of near){if(f&&!f(i))continue;const a=P[i*3]-x,c=P[i*3+1]-y,e=P[i*3+2]-z,r=a*a+c*c+e*e;if(r<d){d=r;q=i;}}out.src[v]=q;return d;};
  const J=b.rig.J,torso=i=>b.a.trunk[i]>40||b.a.neck[i]>40;
  // an untagged weapon: the run of pieces that starts with the leather grip in the fist and ends with the blade
  const mid=g=>{const c=[0,0,0];for(let v=g[0];v<g[1];v++)for(let q=0;q<3;q++)c[q]+=P[v*3+q]/(g[1]-g[0]);return c;};H.parts.forEach((g,i)=>g[4]=i);
  const g0=H.parts.findIndex(g=>!g[3]&&g[2]===M.leather&&vl(vs(mid(g),H.grip))<.6),g1=H.parts.findIndex((g,i)=>i>g0&&g[2]===M.blade),blade=g0>=0&&g1>0?[g0,g1]:null;
  for(const g of H.parts){const[a,e,mat,tag]=g;let t=tag;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],c=[0,0,0];let hd=1e9,dL=0,ax=0;
    if(!t){for(let v=a;v<e;v++){const p=[P[v*3],P[v*3+1],P[v*3+2]];for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],p[q]);hi[q]=Math.max(hi[q],p[q]);c[q]+=p[q]/(e-a);}
        hd=Math.min(hd,vl(vs(p,hc)));dL=Math.max(dL,vl(vs(p,H.gripL)));const r=vs(p,H.grip);ax=Math.max(ax,vl(vs(r,vk(H.wd,vd(r,H.wd)))));}
      const up=H.waist+.9;
      if(ax<1.25&&(mat===M.blade||(blade&&g[4]<=blade[1]&&g[4]>=blade[0])))t='wep';
      else if(dL<2.9&&vl(vs(c,H.gripL))<1.7)t='shl';
      else if(hd<hR*1.02||lo[1]>lm.bot+hR*.6)t='head';
      else if(hi[1]<up&&hi[1]>J.thiL[1]-2)t='skirt';
      else if((lo[0]>.2||hi[0]<-.2)&&c[1]<J.shiL[1]+.6)t=(c[1]<J.fooL[1]+1.3?'foo':'shi')+(c[0]>0?'L':'R');
      else if((lo[0]>.3||hi[0]<-.3)&&Math.abs(c[0])>J.shoL[0]*.75&&c[1]>b.shy-1.4&&c[2]>J.shoL[2]-.95&&hi[1]-lo[1]<3)t='sho'+(c[0]>0?'L':'R');
      else if(c[1]>J.thiL[1]+2){let far=0;for(let v=a;v<e;v+=3)far=Math.max(far,nearest(v,torso));t=far>2.2?'che':'torso';}
      else t='skin';}
    g[3]=t;
    for(let v=a;v<e;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];
      if(t==='torso')nearest(v,torso);
      else if(t==='skin'){if(nearest(v)>1.1)set(v,[['che',1]]);}
      else if(t==='head')set(v,[['hea',1]]);else if(t==='pet'){set(v,[['pet',1]]);H.petA=H.petA||[c[0],b.shy+.6,c[2]];}
      else if(t==='cape')set(v,[['che',1]]);
      else if(t==='skirt'){const l=st(x,-.75,.75),th=st(J.thiL[1]+.9-y,0,2.2),sn=st(J.shiL[1]-y+.3,0,1.2)*th;set(v,[['pel',1-th+1e-6],['thiL',(th-sn)*l],['thiR',(th-sn)*(1-l)],[l>.5?'shiL':'shiR',sn]]);}
      else set(v,[[t==='shoL'?'padL':t==='shoR'?'padR':t,1]]);}
  }
  return out;
}
function poseMesh(b,m,p,px){
  const R=m.rigged||(m.rigged=rigMesh(b,m)),B=solve(b,p,m.info,px),n=m.P.length/3,P=new Float32Array(n*3),N=new Float32Array(n*3),rig=b.rig,BD=new Float64Array(NB_*12);
  for(let k=0;k<NB_;k++)if(B[k])BD.set(B[k],k*12);
  const G=new Float64Array(21*12);for(let k=0;k<21;k++){const D=B[k],T=rig.T[k];for(let i=0;i<3;i++)for(let j=0;j<4;j++)G[k*12+i*4+j]=D[i*4]*T[j]+D[i*4+1]*T[4+j]+D[i*4+2]*T[8+j]+(j===3?D[i*4+3]:0);}
  if(!rig.inv){rig.inv=new Float32Array(b.n*12);for(let v=0;v<b.n;v++){const a=new Float64Array(12);for(let q=0;q<4;q++){const w=rig.bw[v*4+q]/255,T=rig.T[rig.bi[v*4+q]];if(w)for(let i=0;i<12;i++)a[i]+=w*T[i];}
      const[c0,c1,c2,t0,c3,c4,c5,t1,c6,c7,c8,t2]=a,d=c0*(c4*c8-c5*c7)-c1*(c3*c8-c5*c6)+c2*(c3*c7-c4*c6),i=[(c4*c8-c5*c7)/d,(c2*c7-c1*c8)/d,(c1*c5-c2*c4)/d,(c5*c6-c3*c8)/d,(c0*c8-c2*c6)/d,(c2*c3-c0*c5)/d,(c3*c7-c4*c6)/d,(c1*c6-c0*c7)/d,(c0*c4-c1*c3)/d],t=mv(i,[t0,t1,t2]);
      rig.inv.set([i[0],i[1],i[2],-t[0],i[3],i[4],i[5],-t[1],i[6],i[7],i[8],-t[2]],v*12);}}
  const A=new Float32Array(b.n*12),a=new Float64Array(12);
  for(let v=0;v<b.n;v++){a.fill(0);for(let q=0;q<4;q++){const w=rig.bw[v*4+q]/255;if(!w)continue;const o=rig.bi[v*4+q]*12;for(let i=0;i<12;i++)a[i]+=w*G[o+i];}
    const o=v*12,I=rig.inv;for(let i=0;i<3;i++)for(let j=0;j<4;j++)A[o+i*4+j]=a[i*4]*I[o+j]+a[i*4+1]*I[o+4+j]+a[i*4+2]*I[o+8+j]+(j===3?a[i*4+3]:0);}
  const hide=k=>(k===24&&!p.arrow)||k===25||(p.nowep&&(k===21||k===22))||(p.hold&&k===22);
  for(let v=0;v<n;v++){let Q=A,o=R.src[v]*12;const x=m.P[v*3],y=m.P[v*3+1],z=m.P[v*3+2],nx=m.N[v*3],ny=m.N[v*3+1],nz=m.N[v*3+2];
    if(p.only&&o>=0)continue;if(o<0){Q=a;o=0;if(R.ww[v*4]===1&&!R.ww[v*4+1]){Q=BD;o=R.wb[v*4]*12;if(hide(R.wb[v*4])||(p.only&&R.wb[v*4]!==p.only))continue;}else{a.fill(0);for(let q=0;q<4;q++){const w=R.ww[v*4+q],k=R.wb[v*4+q]*12;if(w)for(let i=0;i<12;i++)a[i]+=w*BD[k+i];}}}
    P[v*3]=Q[o]*x+Q[o+1]*y+Q[o+2]*z+Q[o+3];P[v*3+1]=Q[o+4]*x+Q[o+5]*y+Q[o+6]*z+Q[o+7];P[v*3+2]=Q[o+8]*x+Q[o+9]*y+Q[o+10]*z+Q[o+11];
    const e=Q[o]*nx+Q[o+1]*ny+Q[o+2]*nz,f=Q[o+4]*nx+Q[o+5]*ny+Q[o+6]*nz,g=Q[o+8]*nx+Q[o+9]*ny+Q[o+10]*nz,l=Math.hypot(e,f,g)||1;N[v*3]=e/l;N[v*3+1]=f/l;N[v*3+2]=g/l;}
  if(p.bare){const L=m.info.parts,cz=g=>{let z=0;for(let v=g[0];v<g[1];v++)z+=m.P[v*3+2]/(g[1]-g[0]);return z;},gone=new Set(),hard=[M.wood,M.steel,M.blade,M.leather,M.brass,M.dark,M.acc];
    L.forEach((g,i)=>{if(g[3]==='che'&&cz(g)<m.info.anchor[2]+.5)gone.add(i);});for(let q=0,n=-1;n!==gone.size&&q<20;q++){n=gone.size;for(const i of[...gone])for(const j of[i-1,i+1])if(L[j]&&hard.includes(L[j][2])&&cz(L[j])<m.info.anchor[2]+.8&&!['wep','head','padL','padR'].includes(L[j][3]))gone.add(j);}
    for(const i of gone)for(let v=L[i][0]*3;v<L[i][1]*3;v++)P[v]=0;}
  if(p.bare)for(const g of m.info.parts){const[s,e,,t]=g;if(t!=='cape'&&t!=='che'&&t!=='torso')continue;let z=0,y=0;for(let v=s;v<e;v++){z+=m.P[v*3+2]/(e-s);y+=m.P[v*3+1]/(e-s);}if(t==='cape'||(z<m.info.anchor[2]+.5&&y>m.info.waist))for(let v=s*3;v<e*3;v++)P[v]=0;}
  if(p.bare){const y0=bp3(B[4],[0,b.lm.bot,b.lm.zc])[1];for(const[s,e,,t]of m.info.parts)if(t==='head')for(let v=s;v<e;v++)if(P[v*3+1]<y0)P[v*3+1]=y0-(y0-P[v*3+1])*.3;} // long hair is pulled up, so the back is free
  if(p.only)return Object.assign({},m,{P,N,B});
  for(const[s,e,,t]of m.info.parts){
    if(p.bare&&t==='cape')continue;
    if(t==='cape'){const an=m.info.anchor,L=m.info.capeLen;for(let v=s;v<e;v++){const d=Math.max(0,Math.min(1,(an[1]-m.P[v*3+1])/L)),i=Math.min(23,Math.floor(d*24)),f=d*24-i,[R,q]=B.cape[i],q2=B.cape[i+1][1],r=[m.P[v*3]-an[0],m.P[v*3+1]>an[1]?m.P[v*3+1]-an[1]:0,m.P[v*3+2]-an[2]+.2*(1-Math.min(1,d*4))-(B.push||0)*Math.min(1,d*5)*Math.max(0,1-d*1.4)],o=mv(R,r),z=mv(R,[m.N[v*3],m.N[v*3+1],m.N[v*3+2]]);
      for(let k=0;k<3;k++){P[v*3+k]=q[k]+(q2[k]-q[k])*f+o[k];N[v*3+k]=z[k];}}}
    if(p.seat!==undefined&&t==='cape')for(let v=s;v<e;v++)P[v*3+1]=Math.max(P[v*3+1],p.seat-8.25);
    if(p.seat!==undefined&&t==='skirt'){ // cloth in front lies over the lap and hangs down between the knees
      const L=b.rig.J.pelvis,wy=m.info.waist,q=bR(B[0]),F=mv(r3('y',Math.atan2(q[2],q[8])/D2R),[0,0,1]),X=[F[2],0,-F[0]];
      for(let v=s;v<e;v++){const x=m.P[v*3],y=m.P[v*3+1],z=m.P[v*3+2];if(z<L[2]+.3)continue;const d=wy-y;if(d<.3)continue;let w=1-Math.max(0,Math.min(1,(Math.abs(x)-1)/.6));if(!w)continue;
        const c=bp3(B[0],[0,wy-.3,m.info.lap]),lay=Math.min(d-.3,2.5),h=d-.3-lay,o=va(va(c,vk(X,x*.9)),vk(F,lay+.10+(h>0?.12:0)));o[1]+=.25*Math.sin(Math.min(1,lay/2.5)*1.9)-h+(z-m.info.lap)*.25-.12*Math.abs(x);
        const nn=h>0?va(vk(F,.9),vk(X,m.N[v*3])):va([0,.95,0],vk(F,.3));for(let k=0;k<3;k++){P[v*3+k]+=(o[k]-P[v*3+k])*w;N[v*3+k]+=(nn[k]-N[v*3+k])*w;}}}
    if(t==='cape'||t==='head'||t==='skirt')for(let v=s;v<e;v++)if(P[v*3+1]<-8.2){const d=-8.2-P[v*3+1];P[v*3+1]=-8.2+d*.04;if(t==='cape'){for(const k of[0,2])P[v*3+k]+=B.back[k]*d*.85;continue;}const l=Math.hypot(P[v*3],P[v*3+2])||1;P[v*3]+=P[v*3]/l*d*.5;P[v*3+2]+=P[v*3+2]/l*d*.5;}}
  return Object.assign({},m,{P,N,B});
}

// the trail of the blade: a solid crescent behind the hero, from the earlier direction (arc) to the present one
function swoosh(b,m,p,W,H,id,set,proj){
  const g=bp3(m.B[21],m.info.grip),d0=vn(scr(p.arc)),d1=vn(scr(p.wep.d)),L=m.info.len,n=60,C=[RAMPS.blade[6],RAMPS.blade[5],RAMPS.blade[4]].map(hex),dark=hex(RAMPS.blade[2]);
  const via=p.via?vn(scr(p.via)):vn(va(d0,d1)),dir=t=>vn(va(va(vk(d0,(1-t)*(1-t)),vk(via,2*t*(1-t))),vk(d1,t*t)));
  const seen=new Map();for(let i=0;i<=n*3;i++){const t=i/(n*3),w=.05+.33*Math.pow(t,1.3)*(1-.25*t);for(let j=0;j<=40;j++){const r=L*(1-w*j/40),q=proj(va(g,vk(dir(t),r))),x=Math.round(q[0]),y=Math.round(q[1]);if(x<0||y<0||x>=W||y>=H||id[y*W+x]>=0)continue;const k=y*W+x,e=j/40;const c=e<.34?0:e<.7?1:2;if(!seen.has(k)||seen.get(k)>c)seen.set(k,c);}}
  for(const[k,c]of seen)set(k,C[c]);
}

// the bow string is a clean line of single pixels, tip to tip or tip to hand
function bowString(m,o,W,H,id,dp,set,proj){
  const f=m.info,tips=[1,-1].map(k=>bp3(m.B[21],va(f.mid,[-.0935*4.5/4.5*k,k*4.5*.874,.27]))),q=f.pull?[f.pull]:[],L=[tips[0],...q,tips[1]].map(proj),c=hex(((o.ramps&&o.ramps.brass)||RAMPS.brass)[3]);
  for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],x0=Math.floor(a[0]),y0=Math.floor(a[1]),dx=Math.floor(b[0])-x0,dy=Math.floor(b[1])-y0,n=Math.max(Math.abs(dx),Math.abs(dy))||1;
    for(let k=1;k<n;k++){const x=Math.round(x0+dx*k/n),y=Math.round(y0+dy*k/n),z=a[2]+(b[2]-a[2])*k/n;if(x<0||y<0||x>=W||y>=H)continue;const p=y*W+x;if(id[p]<0||dp[p]<z-.1)set(p,c);}}
}
