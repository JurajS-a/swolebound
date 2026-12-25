/* Pixel character renderer: 3D base (MakeHuman, CC0) -> tiny G-buffer -> palette-ramp pixel art.
   Plain JS, no libraries, no WebGL. Same code runs in the browser and in node. */
(function(root){
'use strict';
const MUSCLES=['chest','back','core','shoulders','arms','forearms','legs','calves'];
// materials: index into palette ramps
const M={skin:0,steel:1,cloth:2,leather:3,brass:4,plume:5,dark:6,blade:7,pants:8,hair:9,wrap:10,wood:11,lip:12};
const RAMPS={
  skin:{pale:['#301c34','#563248','#a05c60','#d88c7c','#f6c4a4','#ffe8cc'],
        fair:['#2e1a30','#4a2a40','#8a4c50','#c47c60','#eab080','#fcdcac'],
        honey:['#2a1830','#432640','#7f484a','#b67054','#dda06c','#f6ce96'],
        tan:['#26162c','#3c2238','#743e46','#a86448','#d09058','#f0c080'],
        brown:['#201324','#321d34','#623440','#925640','#bc7e50','#e0ac74'],
        dark:['#190f20','#28182c','#502c3a','#7c4838','#a86c48','#d09c68'],
        deep:['#120b1a','#1e1424','#3c2230','#5e3632','#86523e','#ae7a56']},
  cloth:{red:['#2a0d1f','#4d1226','#7a1b2b','#a62c2f','#c94a37','#e07650'],
         blue:['#111433','#1b2553','#263f78','#34629a','#4f8ab5','#82b8cc'],
         green:['#0e1f25','#17382f','#265539','#417642','#6d9a4b','#a5be66'],
         ochre:['#2e1520','#59291f','#8a4a22','#b97428','#dba03c','#f0cb6b'],
         bone:['#2b2433','#51434d','#7f6d6a','#ab998a','#d2c3a8','#eee4c8']},
  hair:{blond:['#3a2230','#6e4430','#a8743c','#d8a850','#f4d880','#fff4c0'],
        copper:['#2c1424','#5c2028','#96382a','#c8602c','#ec9448','#fccc80'],
        brown:['#1c1220','#38202a','#5c3830','#845438','#ac7c4c','#d0a870'],
        black:['#0c0c18','#181a2c','#282e44','#40485e','#64707e','#98a4a4'],
        silver:['#2a2c40','#4c5468','#7c8894','#aab6b4','#d4dcd0','#fcfcec']},
  eye:{green:'#3c8c54',blue:'#3c74ac',amber:'#c07c28',grey:'#7c8894'},
  wrap:['#141c1c','#22302a','#38483a','#54644a','#788460','#a4a880'],
  wood:['#1c1018','#3c2024','#643830','#945c38','#c08c50','#e4bc7c'],
  steel:['#14172b','#262d47','#3f4d66','#637788','#92a5a8','#c5d0c6','#f3f4e0'],
  leather:['#1c1018','#35201f','#553428','#7a4e34','#a17147','#c49a66'],
  brass:['#2b1520','#5b3021','#935a26','#c78b32','#ebbd55','#fbe79a'],
  dark:['#0b0a14','#0b0a14','#14121f','#1d1a2b','#282438','#282438'],
  blade:['#1a1d33','#333c57','#566a80','#8198a3','#b4c5c2','#e2e9dc','#fffdf0'],
  pants:['#16131f','#251f2e','#392f40','#514453','#6d5e68','#8d7d80']
};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function b64(s,T){const b=typeof atob==='function'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):new Uint8Array(Buffer.from(s,'base64'));return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}

function load(j){
  const b={n:j.n,S:j.scale,pos:b64(j.pos,Int16Array),q:b64(j.quads,Uint16Array),m:{},a:{},hipy:j.hipy,shy:j.shy};
  for(const k in j.morph)b.m[k]={idx:b64(j.morph[k].idx,Uint16Array),d:j.morph[k].d.map(x=>b64(x,Int16Array))};
  for(const k in j.attr)b.a[k]=b64(j.attr[k],Int8Array);
  b.rx=b64(j.restX,Int16Array);b.ry=b64(j.restY,Int16Array);b.rz=b64(j.restZ,Int16Array);b.lm=j.lm;
  return b;
}
function bodyVerts(b,lv){
  const P=new Float32Array(b.n*3);for(let i=0;i<P.length;i++)P[i]=b.pos[i]/b.S;
  for(const k of MUSCLES){let s=lv[k]||0;if(s<=0)continue;const m=b.m[k],hi=Math.min(3,Math.ceil(s)),f=s-(hi-1),A=m.d[hi-1],B=hi>1?m.d[hi-2]:null;
    for(let i=0;i<m.idx.length;i++){const v=m.idx[i]*3;for(let c=0;c<3;c++)P[v+c]+=(A[i*3+c]*f+(B?B[i*3+c]*(1-f):0))/b.S;}}
  return P;
}
function normalsOf(P,T){
  const N=new Float32Array(P.length);
  for(let t=0;t<T.length;t+=3){const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(const i of[a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z;}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}
  return N;
}
function shells(b,sex,o){
  // garment = the body's own faces pushed outwards, so it always follows the muscles
  const a=b.a,y=i=>b.ry[i]/b.S,x=i=>b.rx[i]/b.S,h=b.hipy,s=b.shy,H=s-h,at=(k,i)=>a[k][i]/100;
  const L=[],elf=o.cls==='elf';
  const mn=Math.min,mx=Math.max;
  // the woman's top: a plain dark band with two straps, small so chest, ribs and abs stay visible
  const top=m=>L.push({mat:m,t:.17,smooth:6,cover:1,f:i=>{const q=(y(i)-h)/H,X=Math.abs(x(i)),T=at('trunk',i)-.35;
    return Math.max(Math.min(T,(q-.59)*1.5,(.905-q)*1.5,(1.75-X)/3),Math.min(T,(.27-Math.abs(X-.88))/1.5,(q-.7)*1.5,(1.16-q)*1.5));}});
  if(elf){const mn=Math.min,mx=Math.max;
    L.push({mat:M.wrap,t:.06,f:i=>mx(mn(at('trunk',i)-.4,(h+.22*H-y(i))/3),mn(at('leg',i)-.4,.26-at('lt',i)))});
    L.push({mat:M.leather,t:.15,f:i=>mn(at('trunk',i)-.4,(y(i)-(h+.10*H))/3,(h+.19*H-y(i))/3)});
    if(sex==='female')top(M.wrap);
    L.push({mat:M.leather,t:.10,f:i=>mn(at('fore',i)-.3,at('ft',i)-.46,1.02-at('ft',i))});
    L.push({mat:M.cloth,t:.15,f:i=>mn(at('fore',i)-.3,at('ft',i)-.44,.53-at('ft',i))});
    L.push({mat:M.cloth,t:.15,f:i=>mn(at('fore',i)-.3,at('ft',i)-.90,1.0-at('ft',i))});
    L.push({mat:M.leather,t:.12,f:i=>mx(at('foot',i)-.5,mn(at('calf',i)-.3,at('ct',i)-.50))});
    L.push({mat:M.wrap,t:.20,f:i=>mn(at('calf',i)-.3,at('ct',i)-.48,.60-at('ct',i))});
    return L;}
  L.push({mat:M.pants,t:.06,f:i=>mx(mn(at('trunk',i)-.4,(h+.24*H-y(i))/3),mn(at('leg',i)-.4,.33-at('lt',i)))});
  L.push({mat:M.leather,t:.17,f:i=>mn(at('trunk',i)-.4,(y(i)-(h+.10*H))/3,(h+.22*H-y(i))/3)});
  if(sex==='female')top(M.pants);
  L.push({mat:M.leather,t:.05,f:i=>at('hand',i)-.4});
  L.push({mat:M.steel,t:.12,f:i=>mn(at('fore',i)-.3,at('ft',i)-.42,1.02-at('ft',i))});
  L.push({mat:M.brass,t:.18,f:i=>mn(at('fore',i)-.3,at('ft',i)-.40,.50-at('ft',i))});
  L.push({mat:M.leather,t:.12,f:i=>mx(at('foot',i)-.5,mn(at('calf',i)-.3,at('ct',i)-.52))});
  L.push({mat:M.steel,t:.20,f:i=>mn(at('calf',i)-.3,at('ct',i)-.54,.93-at('ct',i),at('front',i)-.35)});
  L.push({mat:M.brass,t:.24,f:i=>mn(at('calf',i)-.3,at('ct',i)-.51,.58-at('ct',i))});
  if(!bareHead(o))L.push({mat:M.steel,t:.16,f:i=>at('neck',i)-.55});
  return L;
}
const bareHead=o=>o.cls==='elf'||o.helmet===false; // any class without the great helm gets a face, hair and optional ears
function buildMesh(b,sex,lv,o){
  const BP=bodyVerts(b,lv),BT=[],q=b.q,HS=bareHead(o)?1.10:1,hp=b.lm?[0,b.lm.bot+.35,b.lm.zc-.2]:[0,0,0];
  const hs=p=>p.map((v,k)=>hp[k]+(v-hp[k])*HS);
  if(HS!==1)for(let i=0;i<b.n;i++){const w=b.a.head[i]/100;if(w>0)for(let k=0;k<3;k++)BP[i*3+k]+=(hp[k]+(BP[i*3+k]-hp[k])*HS-BP[i*3+k])*Math.min(1,w);
    if(w>.5){const e=hs(b.lm.eye)[1],t=Math.max(0,Math.min(1.2,(e-.12-BP[i*3+1])/1.15)),fz=Math.max(0,Math.min(1,(BP[i*3+2]-b.lm.zc+.75)/.8));BP[i*3]*=1-(o.sex==='female'?.34:.22)*t*fz;BP[i*3+1]+=(o.sex==='female'?.16:.10)*t*t*fz;}}
  for(let i=0;i<q.length;i+=4){BT.push(q[i],q[i+1],q[i+2]);if(q[i+3]!==q[i+2])BT.push(q[i],q[i+2],q[i+3]);}
  const BN=normalsOf(BP,BT);
  const P=Array.from(BP),N=Array.from(BN),T=[],mat=[],C=new Map();
  const helmet=o.helmet!==false&&o.cls!=='elf',SG=shells(b,sex,o),elf=o.cls==='elf',cover=SG.filter(g=>g.cover||(g.smooth&&g.mat===M.steel)); // skin under stiff plate is never drawn
  for(let t=0;t<BT.length;t+=3){if(helmet&&b.a.head[BT[t]]>60)continue;if(cover.some(g=>g.f(BT[t])>.04&&g.f(BT[t+1])>.04&&g.f(BT[t+2])>.04))continue;T.push(BT[t],BT[t+1],BT[t+2]);mat.push(0);}
  let pid=1;const pmat=[M.skin];
  const add=(V,F,m,cl)=>{const o0=P.length/3,Vn=normalsOf(V,F);if(cl)cl.forEach((c,i)=>C.set(o0+i,c));for(let i=0;i<V.length;i++){P.push(V[i]);N.push(Vn[i]);}
    for(const f of F)T.push(f+o0);for(let i=0;i<F.length/3;i++)mat.push(pid);pmat[pid]=m;pid++;};
  for(const g of SG){const map=new Map(),V=[],F=[],cl=[];
    for(let i=0;i<BT.length;i+=3){if(!(g.f(BT[i])>0||g.f(BT[i+1])>0||g.f(BT[i+2])>0))continue;
      for(let k=0;k<3;k++){const v=BT[i+k];if(!map.has(v)){map.set(v,V.length/3);cl.push(g.f(v));V.push(BP[v*3]+BN[v*3]*g.t,BP[v*3+1]+BN[v*3+1]*g.t,BP[v*3+2]+BN[v*3+2]*g.t);}F.push(map.get(v));}}
    // plate is stiff: relax the shell so it does not print every detail underneath
    if(g.smooth){const n=V.length/3,nb=Array.from({length:n},()=>new Set());for(let i=0;i<F.length;i+=3)for(let k=0;k<3;k++){nb[F[i+k]].add(F[i+(k+1)%3]);nb[F[i+(k+1)%3]].add(F[i+k]);}
      for(let it=0;it<g.smooth;it++){const S=V.slice();for(let i=0;i<n;i++){if(nb[i].size<5)continue;for(let c=0;c<3;c++){let a=0;for(const q of nb[i])a+=S[q*3+c];V[i*3+c]=.4*S[i*3+c]+.6*a/nb[i].size;}}}}
    if(F.length)add(V,F,g.mat,cl);}
  const grid=(nu,nv,fn,m,close,sel)=>{const V=[],F=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(...fn(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(sel&&!sel((i+.5)/nu,(j+.5)/nv))continue;const a=j*(nu+1)+i,c=a+nu+1;F.push(a,a+1,c+1,a,c+1,c);}if(F.length)add(V,F,m);};
  const ext=(f)=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<b.n;i++)if(f(i))for(let c=0;c<3;c++){const v=BP[i*3+c];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v;}return{lo,hi,c:lo.map((v,k)=>(v+hi[k])/2)};};
  const hd=ext(i=>b.a.head[i]>60),PI=Math.PI;
  if(helmet){
    const cy=hd.c[1]-.05,h2=(hd.hi[1]-hd.lo[1])/2+.22,rx=(hd.hi[0]-hd.lo[0])/2+.12,rz=(hd.hi[2]-hd.lo[2])/2+.16,cz=hd.c[2]+.02;
    // sugarloaf great helm: u = angle, v = 0 bottom .. 1 top
    const prof=v=>v<.6?1.0-.05*Math.cos(v*5):Math.sqrt(Math.max(0,1-Math.pow((v-.6)/.4,2.1)))*1.03;
    const pt=(u,v,e)=>{const a=u*2*PI-PI,r=prof(v)+e,s=Math.sin(a),c=Math.cos(a),keel=1+.10*Math.pow(Math.max(0,c),6);return[s*r*rx,cy-h2+v*2*h2-(v<.05?.22*Math.max(0,c):0),cz+c*r*rz*keel];};
    const ang=u=>Math.abs(u-.5)*2*PI;
    const slit=(u,v)=>ang(u)<.95&&ang(u)>.07&&v>.50&&v<.575;
    const holes=(u,v)=>{const A=ang(u);return A>.22&&A<.8&&v>.12&&v<.36&&(Math.floor(A*9)+Math.floor(v*22))%2===0&&Math.floor(v*22)%2===0;};
    grid(64,44,(u,v)=>pt(u,v,0),M.steel);
    grid(64,44,(u,v)=>pt(u,v,.03),M.dark,0,(u,v)=>slit(u,v));
    grid(64,44,(u,v)=>pt(u,v,.025),M.dark,0,(u,v)=>holes(u,v)&&(u-.5)>0);
    grid(64,44,(u,v)=>pt(u,v,.075),M.brass,0,(u,v)=>(ang(u)<.11&&v<.72)||(v>.60&&v<.665)||(v>.44&&v<.49&&ang(u)<1.1));
    if(o.plume!==false)for(const sd of[1,-1])grid(26,8,(u,v)=>{ // horsehair crest, over the skull and down the back
      const a=-.55+u*2.75,c=Math.cos(a),q=Math.sin(a),len=(.35+.75*Math.sin(Math.min(1,u*1.05+.12)*PI*.62))*(1+.07*Math.sin(u*60)*v),r=v*len;
      const drop=Math.max(0,u-.55)*1.6*v;
      return[sd*.13*(1-v*v)+.04*sd,cy+(h2*.98+r)*c+(a>1.2?-.9*(a-1.2):0)-drop*.4,cz-(rz*1.02+r)*q-drop*.35];},M.plume);
  }
  const w=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.hipy+.08*(b.shy-b.hipy)&&b.ry[i]/b.S<b.hipy+.2*(b.shy-b.hipy));
  const sh=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.shy-.4);
  if(o.tabard!==false){
    const wl=w.lo[1]+.1;
    const pan=(zs,z0,wd,len)=>grid(16,16,(u,v)=>{const x=(u-.5)*2*wd*(1+.22*v);const fold=Math.sin(u*PI*4+.6)*.10*v;return[x*(zs>0?1:-1),wl-v*len+Math.abs(u-.5)*.5*v,z0+zs*(.28+.35*Math.sin(v*1.9)-.5*(x/wd)*(x/wd)*.45+fold)];},M.cloth);
    pan(1,w.hi[2],.80,4.3);pan(-1,w.lo[2]-(sex==='female'?.10+.13*(lv.legs||0):0),.95,4.5);
    grid(16,2,(u,v)=>{const x=(u-.5)*2*.80*1.235;return[x,wl-4.1-v*.36+Math.abs(u-.5)*.5,w.hi[2]+.05+.28+.35*Math.sin(1.9)-.3*(x/.8)*(x/.8)*.9+Math.sin(u*PI*4+.6)*.10+.03];},M.brass);
    grid(8,4,(u,v)=>[(u-.5)*.8,wl+.42-v*.75,w.hi[2]+.42],M.brass);
  }
  if(o.cape!==false){
    const X=Math.max(1.5,(sh.hi[0]-sh.lo[0])/2*.86),ty=b.shy+.75,zb=sh.lo[2],bot=-6.9;
    grid(40,30,(u,v)=>{const s=(u-.5)*2,wv=X*(1+.55*v+.15*Math.sin(v*3));const fold=Math.sin(u*PI*9)*(.08+.26*v)+Math.sin(u*PI*4+1)*.2*v;
      return[-s*wv-v*v*.7,ty+(1-s*s)*.35*(1-v)-Math.abs(s)*.15-v*(ty-bot)+Math.sin(u*PI*5)*.22*v,zb-.25-1.0*v+fold+(1-v)*(.25*s*s)-.4];},M.plume);
  }
  if(bareHead(o))elfParts({b,o,add,grid,hs,ext,BP,BT,BN,PI,sh,cy:0});
  if(o.sword!==false&&!elf){
    const hc=ext(i=>b.a.hand[i]>60&&BP[i*3]<0),c=[hc.c[0]+.05,hc.c[1]-.1,hc.c[2]+.1];
    const d=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([-.16,-1,.24]),r=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([1,-.16,.30]),nn=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]];
    const at=(l,x,z)=>[0,1,2].map(k=>c[k]+d[k]*l+r[k]*x+nn[k]*z);
    const tube=(l0,l1,rf,m)=>grid(10,8,(u,v)=>{const a=-u*2*PI,R=rf(v);return at(l0+(l1-l0)*v,Math.cos(a)*R,Math.sin(a)*R);},m);
    tube(-1.35,.75,()=>.13,M.leather);tube(-1.8,-1.25,v=>.02+.30*Math.sin(v*PI),M.brass);
    const box=(l0,l1,x0,x1,z,m)=>{const V=[];for(const l of[l0,l1])for(const[x,zz]of[[x0,-z],[x1,-z],[x1,z],[x0,z]])V.push(at(l,x,zz));for(const f of[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){const W=[],F=[0,1,2,0,2,3];for(const k of f)W.push(...V[k]);const o0=P.length/3,n=normalsOf(W,F);for(let i=0;i<12;i++){P.push(W[i]);N.push(n[i]);}for(const g of F)T.push(g+o0);mat.push(pid,pid);}pmat[pid]=m;pid++;};
    box(.68,.98,-1.05,1.05,.14,M.brass);
    const len=Math.min(7.6,(c[1]+8)/-d[1]);
    for(const sd of[1,-1])for(const side of[-1,1]){const V=[],F=[];for(let j=0;j<=10;j++){const l=.95+(len-.95)*j/10,wd=j<9?.42-.012*j:(j===9?.30:.02);V.push(...at(l,0,.10*side),...at(l,wd*sd,0));}
      for(let j=0;j<10;j++){const a=j*2;F.push(a,a+1,a+3,a,a+3,a+2);}add(V,F,M.blade);}
  }
  return{P:Float32Array.from(P),N:Float32Array.from(N),T:Uint32Array.from(T),mat:Uint8Array.from(mat),pmat,C:(()=>{const c=new Float32Array(P.length/3).fill(1);C.forEach((v,k)=>c[k]=v);return c;})()};
}
function elfParts(c){
  const{b,o,add,hs,ext,BP,BT,BN,PI,sh}=c,L=b.lm,H2=(L.top-L.bot)/2,Y0=(L.top+L.bot)/2,Z0=L.zc,X0=L.xr;
  // lock: a tapered, slightly flat strand along a smooth curve. Points are in head units: 1 = half a head
  const V3=(p)=>hs([p[0]*X0,Y0+p[1]*H2,Z0+p[2]*H2-(o.cape!==false&&p[2]<-.6&&p[1]<-.2?.75*Math.min(1,(-.2-p[1])*1.4):0)]); // hair falls over the cloak, not under it
  const cr=(P,t)=>{const n=P.length-1,k=Math.min(n-1,Math.floor(t*n)),f=t*n-k,g=i=>P[Math.max(0,Math.min(n,i))];return[0,1,2].map(q=>{const a=g(k-1)[q],d=g(k)[q],e=g(k+1)[q],h=g(k+2)[q];return .5*(2*d+(e-a)*f+(2*a-5*d+4*e-h)*f*f+(3*d-a-3*e+h)*f*f*f);});};
  const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const lock=(P,r,m,o2)=>{o2=o2||{};P=o2.world?P:P.map(V3);const nu=9,nv=o2.n||18,V=[],F=[],fl=o2.flat||.7,prof=o2.prof||(v=>Math.pow(Math.sin(PI*Math.min(1,.18+v*.82)),.6)+(v<.1?.1:0));
    for(let j=0;j<=nv;j++){const v=j/nv,c0=cr(P,v),t=nrm(cr(P,Math.min(1,v+.02)).map((q,i)=>q-cr(P,Math.max(0,v-.02))[i])),up=o2.up||[0,0,1];let s=nrm(X(t,up)),u=X(s,t);const R=r*prof(v);
      for(let i=0;i<=nu;i++){const a=i/nu*2*PI;V.push(...[0,1,2].map(q=>c0[q]+Math.cos(a)*R*s[q]+Math.sin(a)*R*fl*u[q]));}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,d=a+nu+1;F.push(a,a+1,d+1,a,d+1,d);}
    let vol=0;for(let i=0;i<F.length;i+=3){const[p,q,w]=[F[i]*3,F[i+1]*3,F[i+2]*3],n=X([V[q]-V[p],V[q+1]-V[p+1],V[q+2]-V[p+2]],[V[w]-V[p],V[w+1]-V[p+1],V[w+2]-V[p+2]]);vol+=n[0]*(V[p]-V[0])+n[1]*(V[p+1]-V[1])+n[2]*(V[p+2]-V[2]);}
    if(vol<0)for(let i=0;i<F.length;i+=3){const t=F[i+1];F[i+1]=F[i+2];F[i+2]=t;}add(V,F,m);};
  const both=f=>{f(-1);f(1);};
  // ears
  if(o.ears!==undefined?o.ears:o.cls==='elf')both(s=>lock([[s*.86,-.22,.02],[s*1.02,.02,-.14],[s*1.26,.34,-.36],[s*1.50,.78,-.60]],.27,M.skin,{flat:.28,up:[0,0,1],n:16,prof:v=>v<.3?.62+1.25*v:1.0*Math.pow(1-(v-.3)/.7,.8)}));
  // scalp
  const st=o.hair||'long';
  if(st!=='none'){const map=new Map(),V=[],F=[],cl=[],f=i=>{if(b.a.head[i]<40)return -.2;const x=b.rx[i]/b.S/X0,y=(b.ry[i]/b.S-RY(b))/H2,z=(b.rz[i]/b.S-RZ(b))/H2,a=Math.abs(Math.atan2(x*.75,z))*180/PI;
      const lim=a<30?.70-.06*(a/30):a<66?.64-.16*(a-30)/36:a<92?.48-.80*(a-66)/26:-.52;return y-lim;};
    for(let i=0;i<BT.length;i+=3){if(!(f(BT[i])>0||f(BT[i+1])>0||f(BT[i+2])>0))continue;for(let k=0;k<3;k++){const v=BT[i+k];if(!map.has(v)){map.set(v,V.length/3);cl.push(f(v));V.push(...[0,1,2].map(q=>BP[v*3+q]+BN[v*3+q]*.14));}F.push(map.get(v));}}
    add(V,F,M.hair,cl);}
  const hl=(P,r,q)=>lock(P,r,M.hair,q);
  const swept=()=>both(s=>{for(let k=0;k<5;k++){const a=k/4;hl([[s*(.06+.10*a),1.00-.10*a+.06,.62-.30*a],[s*(.42+.42*a),1.04-.20*a,.40-.42*a],[s*(.80+.18*a),.60-.18*a,.0-.45*a],[s*(.72-.20*a),.10-.05*a,-.72-.16*a]],.20,{flat:.55});}});
  if(st==='long'){swept();
    both(s=>{hl([[s*.10,1.04,.66],[s*.58,.92,.74],[s*.88,.40,.52],[s*.95,-.35,.42],[s*.84,-1.10,.52],[s*.98,-1.95,.62]],o.px<8.5?.13:.20,{n:26});
      for(let k=0;k<5;k++){const a=k/4;hl([[s*(.80-.70*a),.45,-.55-.35*a],[s*(1.02-.85*a),-.35,-.75-.35*a],[s*(1.12-.92*a),-1.25,-1.00-.38*a+.06*s],[s*(1.22-.98*a),-2.15-.30*a,-1.12-.42*a]],.34,{n:22,flat:.6});}});}
  if(st==='tied'){swept();
    hl([[0,.92,-.62],[0,1.30,-1.12],[.02,.95,-1.62],[.10,-.10,-1.72],[-.02,-1.2,-1.55],[.10,-2.0,-1.60]],.42,{n:28});
    hl([[.05,.90,-.66],[-.20,1.18,-1.12],[-.34,.72,-1.55],[-.30,-.30,-1.60],[-.42,-1.35,-1.50]],.26,{n:22});
    lock([[-.14,.96,-.66],[.0,1.14,-.84],[.14,.96,-.66]],.17,M.brass,{prof:()=>1});
    both(s=>hl([[s*.30,.98,.66],[s*.80,.72,.66],[s*.96,.10,.52],[s*.84,-.62,.55]],.12));}
  if(st==='braid'){swept();
    const P=[[-.45,-.35,-.72],[-1.00,-.75,-.42],[-1.05,-1.20,.35],[-.80,-1.75,.86],[-.72,-2.50,1.00],[-.80,-3.15,.98]];
    for(let k=0;k<11;k++){const a=k/11,p=cr(P,a),q=cr(P,Math.min(1,a+.15)),e=(k%2?1:-1)*.13;hl([[p[0]+e,p[1],p[2]],[(p[0]+q[0])/2+e*.6,(p[1]+q[1])/2,(p[2]+q[2])/2+.05],[q[0]-e*.5,q[1],q[2]]],.27-.08*a,{n:7,prof:v=>.5+.5*Math.sin(PI*v)});}
    lock([[-.80,-3.02,.99],[-.80,-3.22,.99]],.18,M.brass,{prof:()=>1,n:2});hl([[-.80,-3.2,.99],[-.84,-3.7,.96]],.17,{n:6});
    hl([[.10,1.04,.66],[.62,.92,.70],[.94,.36,.50],[.90,-.45,.48]],.16);}
  if(st==='short'){ // tousled: short pointed tufts that break the outline
    const tuft=v=>Math.pow(Math.max(0,1-v),.65)*(.7+.3*Math.min(1,v*6));
    const T=(P,r)=>hl(P,r,{flat:.6,prof:tuft,n:10});
    for(const[a,u,l]of[[-.75,.98,.46],[-.42,1.12,.36],[-.08,1.16,.52],[.28,1.14,.34],[.66,1.0,.50]])T([[a*.55+.10,1.00,.25],[a*.80,u+.06,.72],[a-.12,l+.24,1.00],[a-.22,l-.02,1.02]],.27);
    both(s=>{for(const[y,z]of[[.95,.30],[.80,-.15],[.55,-.50],[.20,-.72]]){T([[s*.45,y+.10,z],[s*.92,y,z-.05],[s*1.12,y-.30,z-.22],[s*1.24,y-.52,z-.34]],.30);}T([[s*.88,.55,.40],[s*.98,.20,.36],[s*.94,-.18,.38]],.17);});
    for(const[a,l]of[[-.5,.2],[0,.35],[.5,.15]]){T([[a*.6,1.0,.0],[a,1.22+l*.3,-.35],[a*1.3,1.20+l*.3,-.85]],.28);T([[a,.6,-.8],[a*1.1,-.1,-1.12],[a*1.2,-.55,-1.12]],.32);}}
  // circlet
  if(o.circlet===true&&st!=='short'&&!(o.px<8.5))lock([[-.90,.44,-.10],[-.80,.50,.52],[-.42,.52,.93],[0,.47,1.06],[.42,.52,.93],[.80,.50,.52],[.90,.44,-.10]],.055,M.brass,{prof:()=>1,n:26});
  // bow: grip in the fist, limbs up and down
  const hc=ext(i=>b.a.hand[i]>60&&BP[i*3]<0),g=[hc.c[0]+.02,hc.c[1],hc.c[2]+.08],BL=4.5;
  const bp=t=>{const s=Math.abs(t);return[g[0]-.10*t,g[1]+t*BL*.94,g[2]+.55*(1-s*s*1.7)-.55+(s>.86?(s-.86)*3.2:0)];};
  if(o.cls==='elf'&&o.bow!==false){for(const s of[-1,1])lock([0,.25,.5,.75,.9,1].map(k=>bp(s*k)),.15,M.wood,{world:1,n:26,prof:v=>1-.55*v,flat:.8});
    lock([bp(-.07),bp(0),bp(.07)],.21,M.leather,{world:1,prof:()=>1,n:4});
    const A=bp(-.93),B2=bp(.93);lock([A,A.map((v,i)=>(v+B2[i])/2),B2],.030,M.brass,{world:1,prof:()=>1,n:4});}
  // quiver behind the right shoulder
  if(o.cls==='elf'&&o.quiver!==false){const z=sh.lo[2]-.55,a=[-.35,b.shy-2.6,z-.1],e=[-1.50,b.shy+.75,z];lock([a,a.map((v,i)=>(v+e[i])/2),e],.40,M.leather,{world:1,prof:()=>1,n:6});
    for(let k=0;k<4;k++){const q=[e[0]-.26+.18*k,e[1]-.1,e[2]+(k%2?.14:-.12)],w=[q[0]-.62+.36*k,q[1]+1.0-.22*(k%2),q[2]];lock([q,w],.04,M.wood,{world:1,prof:()=>1,n:2});lock([[w[0]+.17,w[1]-.50,w[2]],w],.10,M.plume,{world:1,n:4,flat:.35,prof:()=>1});}}
}
const RY=b=>b._ry||(b._ry=(m=>(m[0]+m[1])/2)(rng(b,b.ry))),RZ=b=>b._rz||(b._rz=(m=>(m[0]+m[1])/2)(rng(b,b.rz)));
function rng(b,a){let l=1e9,h=-1e9;for(let i=0;i<b.n;i++)if(b.a.head[i]>60){const v=a[i]/b.S;if(v<l)l=v;if(v>h)h=v;}return[l,h];}
function raster(m,W,H,proj,wantN){
  const Z=new Float32Array(W*H).fill(-1e9),I=new Int32Array(W*H).fill(-1),NB=wantN?new Float32Array(W*H*3):null;
  const n=m.P.length/3,X=new Float32Array(n),Y=new Float32Array(n),D=new Float32Array(n);
  for(let i=0;i<n;i++){const p=proj(m.P[i*3],m.P[i*3+1],m.P[i*3+2]);X[i]=p[0];Y[i]=p[1];D[i]=p[2];}
  for(let t=0;t<m.T.length;t+=3){const a=m.T[t],b=m.T[t+1],c=m.T[t+2];
    const den=(Y[b]-Y[c])*(X[a]-X[c])+(X[c]-X[b])*(Y[a]-Y[c]);if(Math.abs(den)<1e-7)continue;
    const x0=Math.max(0,Math.ceil(Math.min(X[a],X[b],X[c])-.5)),x1=Math.min(W-1,Math.floor(Math.max(X[a],X[b],X[c])-.5)),y0=Math.max(0,Math.ceil(Math.min(Y[a],Y[b],Y[c])-.5)),y1=Math.min(H-1,Math.floor(Math.max(Y[a],Y[b],Y[c])-.5));
    const A1=(Y[b]-Y[c])/den,A2=(X[c]-X[b])/den,B1=(Y[c]-Y[a])/den,B2=(X[a]-X[c])/den;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5-X[c],py=y+.5-Y[c],u=A1*px+A2*py,v=B1*px+B2*py,w=1-u-v;if(u<-1e-5||v<-1e-5||w<-1e-5)continue;
      const z=u*D[a]+v*D[b]+w*D[c],k=y*W+x;if(z<=Z[k]||u*m.C[a]+v*m.C[b]+w*m.C[c]<0)continue;Z[k]=z;I[k]=m.mat[t/3];
      if(NB)for(let q=0;q<3;q++)NB[k*3+q]=u*m.N[a*3+q]+v*m.N[b*3+q]+w*m.N[c*3+q];}}
  return{Z,I,NB};
}
function render(b,o){
  o=Object.assign({sex:'male',levels:{},W:184,H:232,yaw:24,cls:'knight',skin:'fair',cloth:'red',plume:'red',px:11.4},o);
  const small=o.px<8.5;
  if(small&&o.boost!==false){const f=v=>v<=1?v*1.5:v<=2?1.5+(v-1)*.85:2.35+(v-2)*.65;o.levels=Object.fromEntries(Object.entries(o.levels).map(([k,v])=>[k,f(v)]));}
  const W=o.W,H=o.H,SS=4,m=buildMesh(b,o.sex,o.levels,o);
  const ya=o.yaw*Math.PI/180,ca=Math.cos(ya),sa=Math.sin(ya),ground=-8.25,cx=W/2+(o.dx||0),by=H-7,s=o.px;
  const view=(x,y,z)=>[x*ca+z*sa,y,-x*sa+z*ca];
  const tilt=.10; // slight look-down so feet sit on a floor
  const g=raster(m,W*SS,H*SS,(x,y,z)=>{const v=view(x,y,z);return[(cx+v[0]*s)*SS,(by-(v[1]-ground)*s+v[2]*tilt*s)*SS,v[2]+v[1]*tilt];},true);
  // shadow map from the key light
  const Lw=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([-.50,.72,.52]); // in view space
  const lx=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([Lw[2],0,-Lw[0]]),ly=[Lw[1]*lx[2]-Lw[2]*lx[1],Lw[2]*lx[0]-Lw[0]*lx[2],Lw[0]*lx[1]-Lw[1]*lx[0]];
  const SW=300,ss=14,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lp=v=>[SW/2+dot(v,lx)*ss,SW/2+dot(v,ly)*ss,dot(v,Lw)];
  const sm=raster(m,SW,SW,(x,y,z)=>lp(view(x,y,z)),false);
  const n=W*H,id=new Int16Array(n).fill(-1),nx=new Float32Array(n),ny=new Float32Array(n),nz=new Float32Array(n),dp=new Float32Array(n).fill(-99),lit=new Float32Array(n);
  const cnt=new Int32Array(m.pmat.length);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){cnt.fill(0);let tot=0,best=-1;
    for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const k=g.I[(y*SS+j)*W*SS+x*SS+i];if(k>=0){tot++;cnt[k]++;if(best<0||cnt[k]>cnt[best])best=k;}}
    if(tot<8)continue;const p=y*W+x;let a=0,c=0,d=0,z=0,l=0,q=0;
    for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const k=(y*SS+j)*W*SS+x*SS+i;if(g.I[k]!==best)continue;q++;a+=g.NB[k*3];c+=g.NB[k*3+1];d+=g.NB[k*3+2];z+=g.Z[k];
      const vz0=g.Z[k];const vy=((by-(y*SS+j+.5)/SS)/s+ground+vz0*tilt)/(1+tilt*tilt),vz=vz0-vy*tilt,vx=((x*SS+i+.5)/SS-cx)/s,L=lp([vx,vy,vz]);
      const sx=L[0]|0,sy=L[1]|0;l+=(sx<0||sy<0||sx>=SW||sy>=SW||sm.Z[sy*SW+sx]<L[2]+.42)?1:0;}
    id[p]=best;const ax=(a*ca+d*sa),az=(-a*sa+d*ca),le=Math.hypot(ax,c,az)||1;nx[p]=ax/le;ny[p]=c/le;nz[p]=az/le;if(nz[p]<-.05){nx[p]*=-1;ny[p]*=-1;nz[p]*=-1;}dp[p]=z/q;lit[p]=l/q;}
  // soften skin normals a little so untrained bodies read smooth, muscles stay
  {const X=nx.slice(),Y=ny.slice(),Z=nz.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x;if(id[p]!==0)continue;let a=0,c=0,d=0;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=p+j*W+i;if(id[q]!==0||Math.abs(dp[q]-dp[p])>.35)continue;const w=(i||j)?1:2;a+=X[q]*w;c+=Y[q]*w;d+=Z[q]*w;}
    const l=Math.hypot(a,c,d)||1;nx[p]=a/l;ny[p]=c/l;nz[p]=d/l;}}
  // shading
  const ramp=m.pmat.map(k=>{const K=Object.keys(M)[k];const r=K==='skin'?RAMPS.skin[o.skin]:K==='cloth'?RAMPS.cloth[o.cloth]:K==='plume'?RAMPS.cloth[o.plume]:K==='hair'?RAMPS.hair[o.hairColor||'blond']:K==='lip'?RAMPS.leather:RAMPS[K];return r.map(hex);});
  const lev=new Int8Array(n).fill(-1),at=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(id[p]<0)continue;const k=m.pmat[id[p]];
    let v=Math.max(0,nx[p]*Lw[0]+ny[p]*Lw[1]+nz[p]*Lw[2]);
    // cavity: convex bright, creases dark
    let cv=0;for(const r of[1,2]){const l=at(x-r,y),q=at(x+r,y),u=at(x,y-r),d=at(x,y+r);
      if(l>=0&&q>=0&&id[l]===id[p]&&id[q]===id[p])cv+=(nx[q]-nx[l])/r;if(u>=0&&d>=0&&id[u]===id[p]&&id[d]===id[p])cv+=(ny[u]-ny[d])/r;}
    let oc=0;for(const[r,w]of[[2,1],[4,.7],[7,.4]])for(let a=0;a<8;a++){const q=at(Math.round(x+Math.cos(a*.785)*r),Math.round(y+Math.sin(a*.785)*r));if(q>=0&&id[q]>=0){const d=dp[q]-dp[p]-.12*r*.3;if(d>.12)oc+=w*Math.min(1,d);}}
    oc=Math.min(1,oc/7);
    let sh=.30+.70*lit[p];
    if(k===M.skin)v=.15+.70*v*sh+Math.max(-.34,Math.min(.18,cv*.36))-.30*oc;
    else if(k===M.steel||k===M.blade||k===M.brass){const r=.5+.5*Math.sin(ny[p]*4.2+nx[p]*-3.1+.4);v=.08+.55*v*sh+.42*r*(.45+.55*lit[p])+Math.max(-.2,Math.min(.15,cv*.2))-.32*oc;if(k===M.blade)v=.35+.6*v;}
    else v=.10+.80*v*sh+Math.max(-.25,Math.min(.15,cv*.25))-.28*oc;
    // cool bounce on the far side keeps the silhouette readable
    if(nx[p]>.72&&nz[p]<.6&&k!==M.dark)v+=.14;
    const R=ramp[id[p]].length;lev[p]=Math.max(1,Math.min(R-1,1+Math.floor(v*(R-1)*1.02)));}
  // cluster clean-up: no lonely pixels
  for(let it=0;it<2;it++){const c=lev.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x;if(id[p]<0)continue;let same=0;const h={};
      for(const q of[p-1,p+1,p-W,p+W,p-W-1,p-W+1,p+W-1,p+W+1])if(id[q]===id[p]){if(c[q]===c[p])same++;h[c[q]]=(h[c[q]]||0)+1;}
      if(same<=2){let b0=c[p],bc=same;for(const q in h)if(h[q]>bc){bc=h[q];b0=+q;}lev[p]=b0;}}}
  // no specks: any patch of one tone smaller than 5 px joins the tone around it
  for(let it=0;it<2;it++){const seen=new Uint8Array(n);for(let p0=0;p0<n;p0++){if(id[p0]<0||seen[p0])continue;const st=[p0],c=[];seen[p0]=1;const h={};
    while(st.length){const p=st.pop();c.push(p);for(const q of[p-1,p+1,p-W,p+W]){if(q<0||q>=n||id[q]!==id[p0])continue;if(lev[q]===lev[p0]){if(!seen[q]){seen[q]=1;st.push(q);}}else h[lev[q]]=(h[lev[q]]||0)+1;}}
    if(c.length<5){let b0=-1,bc=0;for(const k in h)if(h[k]>bc){bc=h[k];b0=+k;}if(b0>=0)for(const p of c)lev[p]=b0;}}}
  // lines
  const out=new Uint8ClampedArray(n*4),set=(p,c)=>{out[p*4]=c[0];out[p*4+1]=c[1];out[p*4+2]=c[2];out[p*4+3]=255;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;
    if(id[p]<0){let q=-1;for(const[a,c]of[[0,1],[1,0],[-1,0],[0,-1]]){const r=at(x+a,y+c);if(r>=0&&id[r]>=0){q=r;break;}}if(q>=0)set(p,ramp[id[q]][0]);continue;}
    let l=lev[p];
    for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(x+a,y+c);if(q<0||id[q]<0)continue;const d=dp[q]-dp[p];
      if(d>(id[q]===id[p]?.42:.30)){l=0;break;}
      if(id[q]!==id[p]&&d>.02&&m.pmat[id[q]]!==m.pmat[id[p]]&&m.pmat[id[p]]!==M.dark&&(c===-1||a===-1))l=Math.min(l,Math.max(1,l-2));}
    if(m.pmat[id[p]]===M.hair&&l>0)for(const[a,c]of[[1,0],[0,-1]]){const q=at(x+a,y+c);if(q>=0&&id[q]!==id[p]&&m.pmat[id[q]]===M.hair&&dp[q]>dp[p]+.04){l=Math.max(1,l-1);break;}}
    set(p,ramp[id[p]][l]);}
  if(bareHead(o)&&b.lm&&o.face!==false)face(b,o,{W,H,set,id,pmat:m.pmat,dp,ramp,proj:p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s,v[2]+v[1]*tilt];}});
  return{W,H,data:out,id,pmat:m.pmat};
}
// faces are placed by hand, pixel by pixel, on the projected landmarks
function face(b,o,c){
  const L=b.lm,HS=1.10,hp=[0,L.bot+.35,L.zc-.2],pt=(x,y,z)=>c.proj([x,y,z].map((v,k)=>hp[k]+(v-hp[k])*HS)).slice(0,2).map(Math.floor),{W,H}=c;
  const yaw=((o.yaw%360)+540)%360-180;if(yaw<4||yaw>48)return; // hand-drawn for the three-quarter view
  const R=RAMPS.skin[o.skin].map(hex),B=hex(RAMPS.hair[o.hairColor||'blond'][o.hairColor==='black'?0:1]),I=hex(RAMPS.eye[o.eyes||'green']),WH=hex((o.skin==='dark'||o.skin==='deep')?'#e8d8c0':'#fcf4e0'),fem=o.sex==='female';
  const P=(x,y,k)=>{if(x<0||y<0||x>=W||y>=H)return;const p=y*W+x;if(c.id[p]!==0)return;c.set(p,typeof k==='number'?R[k]:k);};
  const row=(x,y,a)=>a.forEach((k,i)=>{if(k!==null)P(x+i,y,k);}),_=null;
  const[nx,ny]=pt(-L.eye[0],L.eye[1],L.eye[2]),[fx,fy]=pt(L.eye[0],L.eye[1],L.eye[2]),[tx,ty]=pt(...L.nose),[mx,my]=pt(...L.mouth);
  if(o.px<8.5){ // small version for the game scenes
    for(let y=ny-2;y<=my+1;y++){for(let x=nx-2;x<tx;x++)P(x,y,4);for(let x=tx;x<=fx+2;x++)P(x,y,3);}
    row(nx-1,ny-1,[B,B]);row(nx-1,ny,[WH,0]);row(fx,fy-1,[B,B]);row(fx,fy,[0,2]);
    P(tx,ty,2);row(mx-1,my,fem?[hex('#a8484c'),1]:[1,1]);return;}
  // calm planes under the features, so they are not lost in the 3D shading
  for(let y=ny-5;y<=my+1;y++){for(let x=nx-4;x<=tx-1;x++)P(x,y,4);for(let x=tx;x<=fx+3;x++)P(x,y,y<ny-2?4:3);}
  const E=mix(I,R[0],.35),br=mix(B,R[2],.45),mo=mx-1;
  if(fem){
    row(nx-3,ny-4,[br,br,br]);row(nx-1,ny-3,[br,br]);row(fx-1,ny-3,[br]);row(fx,ny-4,[br,br]);
    row(nx-4,ny-2,[0]);row(nx-3,ny-1,[0,0,0,0,_]);row(nx-2,ny,[WH,E,0,3]);row(nx-2,ny+1,[3,E,E,3]);
    row(fx-1,ny-1,[0,0,0,0]);row(fx-1,ny,[WH,E,0]);row(fx-1,ny+1,[2,E,2]);
    P(tx-1,ty-2,5);P(tx-1,ty-1,5);P(tx,ty-1,2);row(tx-2,ty,[4,3,1]);
    const lip=mix(hex('#b0484c'),R[2],.3);P(mo-2,my-1,2);row(mo-1,my,[lip,lip,lip]);row(mo-1,my+1,[_,mix(lip,R[4],.35)]);
    row(nx-3,ny+3,[5,5]);
  }else{
    row(nx-4,ny-3,[_,B,B]);row(nx-3,ny-2,[_,_,B,B,B]);row(nx-3,ny-1,[0,0,0,0,1,2]);row(nx-2,ny,[WH,E,0,2]);row(nx-2,ny+1,[3,3,3]);
    row(fx-1,ny-2,[B,B]);row(fx+1,ny-3,[B,B]);row(fx-2,ny-1,[2,1,0,0,0]);row(fx-1,ny,[WH,E,0]);row(fx-1,ny+1,[2,2,2]);
    for(let y=ny+1;y<ty;y++){P(tx-1,y,5);P(tx,y,2);}row(tx-2,ty,[3,5,4,2]);row(tx-1,ty+1,[2,1]);
    row(mo-2,my,[1,1,1,1]);row(mo-1,my+1,[3,3,2]);
    row(nx-4,ny+4,[3]);row(nx-4,ny+5,[3,3]);row(nx-3,ny+6,[3,3]);row(nx-2,ny+7,[3]);
  }
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const api={load,render,MUSCLES,RAMPS,M};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelChar=api;
})(typeof window!=='undefined'?window:globalThis);
