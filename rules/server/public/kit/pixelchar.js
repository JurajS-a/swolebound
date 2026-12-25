/* Pixel character renderer: 3D base (MakeHuman, CC0) -> tiny G-buffer -> palette-ramp pixel art.
   Plain JS, no libraries, no WebGL. Same code runs in the browser and in node. */
(function(root){
'use strict';
const MUSCLES=['chest','shoulders','biceps','triceps','forearms','core','upperback','lowerback','glutes','quads','hamstrings','calves'];
// materials: index into palette ramps
const M={skin:0,steel:1,cloth:2,leather:3,brass:4,plume:5,dark:6,blade:7,pants:8,hair:9,wrap:10,wood:11,lip:12,shoe:13,acc:14,headc:15,trim:16,leaf:17,bone:18,fire:19,iron:20,ice:21,coral:22,fur:23};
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
         black:['#0b0a14','#17151f','#272430','#3a3644','#57505c','#7e7678'],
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
  if(j.rig)b.rig={fist:j.rig.fist,J:j.rig.J,T:j.rig.T,bi:b64(j.rig.bi,Uint8Array),bw:b64(j.rig.bw,Uint8Array)};
  return b;
}
// one muscle far ahead of the ones around it stays a little smaller than on a body trained all over, so it never looks stuck on
const NEAR={chest:['shoulders','triceps','biceps','core','upperback'],shoulders:['chest','triceps','biceps','upperback'],biceps:['triceps','shoulders','forearms'],triceps:['biceps','shoulders','forearms'],forearms:['biceps','triceps'],core:['chest','lowerback'],upperback:['shoulders','chest','lowerback'],lowerback:['upperback','core','glutes'],glutes:['quads','hamstrings','lowerback'],quads:['hamstrings','glutes','calves'],hamstrings:['quads','glutes','calves'],calves:['quads','hamstrings']};
const sizeOf=(lv,k)=>{const l=lv[k]||0,n=NEAR[k],m=n.reduce((a,q)=>a+(lv[q]||0),0)/n.length;return l-.36*Math.max(0,Math.min(l-1,l-m));};
function bodyVerts(b,lv){
  const P=new Float32Array(b.n*3);for(let i=0;i<P.length;i++)P[i]=b.pos[i]/b.S;
  for(const k of MUSCLES){let s=sizeOf(lv,k);if(s<=0)continue;const m=b.m[k],hi=Math.min(3,Math.ceil(s)),f=s-(hi-1),A=m.d[hi-1],B=hi>1?m.d[hi-2]:null;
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
  if(o.kit)return o.kit.shells({b,sex,o,M,at,x,y,z:i=>b.rz[i]/b.S,h,H,top,L});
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
  const P=Array.from(BP),N=Array.from(BN),T=[],mat=[],C=new Map(),src=Array.from({length:b.n},(_,i)=>i),parts=[];let tag=null; // src and parts: what each vertex moves with
  const helmet=o.helmet!==false&&o.cls!=='elf',SG=shells(b,sex,o),elf=o.cls==='elf',cover=SG.filter(g=>g.cover||(g.smooth&&g.mat===M.steel)); // skin under stiff plate is never drawn
  for(let t=0;t<BT.length;t+=3){if(helmet&&b.a.head[BT[t]]>60)continue;if(cover.some(g=>g.f(BT[t])>.04&&g.f(BT[t+1])>.04&&g.f(BT[t+2])>.04))continue;T.push(BT[t],BT[t+1],BT[t+2]);mat.push(0);}
  let pid=1;const pmat=[M.skin];
  const add=(V,F,m,cl,on)=>{const o0=P.length/3,Vn=normalsOf(V,F);if(cl)cl.forEach((c,i)=>C.set(o0+i,c));for(let i=0;i<V.length;i++){P.push(V[i]);N.push(Vn[i]);}
    if(on)for(const v of on)src.push(v);else{for(let i=0;i<V.length/3;i++)src.push(-1);parts.push([o0,P.length/3,m,tag]);}
    for(const f of F)T.push(f+o0);for(let i=0;i<F.length/3;i++)mat.push(pid);pmat[pid]=m;pid++;};
  for(const g of SG){if(g.hide)continue;const map=new Map(),V=[],F=[],cl=[];
    for(let i=0;i<BT.length;i+=3){if(!(g.f(BT[i])>0||g.f(BT[i+1])>0||g.f(BT[i+2])>0))continue;
      for(let k=0;k<3;k++){const v=BT[i+k];if(!map.has(v)){map.set(v,V.length/3);cl.push(g.f(v));V.push(BP[v*3]+BN[v*3]*g.t,BP[v*3+1]+BN[v*3+1]*g.t,BP[v*3+2]+BN[v*3+2]*g.t);}F.push(map.get(v));}}
    // plate is stiff: relax the shell so it does not print every detail underneath
    if(g.smooth){const n=V.length/3,nb=Array.from({length:n},()=>new Set());for(let i=0;i<F.length;i+=3)for(let k=0;k<3;k++){nb[F[i+k]].add(F[i+(k+1)%3]);nb[F[i+(k+1)%3]].add(F[i+k]);}
      for(let it=0;it<g.smooth;it++){const S=V.slice();for(let i=0;i<n;i++){if(nb[i].size<5)continue;for(let c=0;c<3;c++){let a=0;for(const q of nb[i])a+=S[q*3+c];V[i*3+c]=.4*S[i*3+c]+.6*a/nb[i].size;}}}}
    if(F.length)add(V,F,g.mat,cl,[...map.keys()]);}
  const grid=(nu,nv,fn,m,close,sel)=>{const V=[],F=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(...fn(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(sel&&!sel((i+.5)/nu,(j+.5)/nv))continue;const a=j*(nu+1)+i,c=a+nu+1;F.push(a,a+1,c+1,a,c+1,c);}if(F.length)add(V,F,m);};
  const ext=(f)=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<b.n;i++)if(f(i))for(let c=0;c<3;c++){const v=BP[i*3+c];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v;}return{lo,hi,c:lo.map((v,k)=>(v+hi[k])/2)};};
  const hd=ext(i=>b.a.head[i]>60),PI=Math.PI;
  const on=k=>{tag=k||null;},move=(k,f)=>{const t=tag;tag=k;f();tag=t;}; // pieces built inside f belong to one bone or rule: 'head','cape','skirt','wep','shl','skin','pet'
  if(helmet){tag='head';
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
      return[sd*.13*(1-v*v)+.04*sd,cy+(h2*.98+r)*c+(a>1.2?-.9*(a-1.2):0)-drop*.4,cz-(rz*1.02+r)*q-drop*.35];},o.kit?M.headc:M.plume);
  }
  tag=null;
  const w=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.hipy+.08*(b.shy-b.hipy)&&b.ry[i]/b.S<b.hipy+.2*(b.shy-b.hipy));
  const sh=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.shy-.4);
  if(o.tabard!==false){tag='skirt';
    const wl=w.lo[1]+.1;
    const pan=(zs,z0,wd,len)=>grid(16,16,(u,v)=>{const x=(u-.5)*2*wd*(1+.22*v);const fold=Math.sin(u*PI*4+.6)*.10*v;return[x*(zs>0?1:-1),wl-v*len+Math.abs(u-.5)*.5*v,z0+zs*(.28+.35*Math.sin(v*1.9)-.5*(x/wd)*(x/wd)*.45+fold)];},M.cloth);
    pan(1,w.hi[2],.80,4.3);pan(-1,w.lo[2]-(sex==='female'?.10+.13*(lv.glutes||0):0),.95,4.5);
    grid(16,2,(u,v)=>{const x=(u-.5)*2*.80*1.235;return[x,wl-4.1-v*.36+Math.abs(u-.5)*.5,w.hi[2]+.05+.28+.35*Math.sin(1.9)-.3*(x/.8)*(x/.8)*.9+Math.sin(u*PI*4+.6)*.10+.03];},M.brass);
    grid(8,4,(u,v)=>[(u-.5)*.8,wl+.42-v*.75,w.hi[2]+.42],M.brass);
  }
  tag=null;
  if(o.cape!==false){tag='cape';
    const X=Math.max(1.5,(sh.hi[0]-sh.lo[0])/2*.86),ty=b.shy+.75,zb=sh.lo[2],bot=-6.9;
    grid(40,30,(u,v)=>{const s=(u-.5)*2,wv=X*(1+.55*v+.15*Math.sin(v*3));const fold=Math.sin(u*PI*9)*(.08+.26*v)+Math.sin(u*PI*4+1)*.2*v;
      return[-s*wv-v*v*.7,ty+(1-s*s)*.35*(1-v)-Math.abs(s)*.15-v*(ty-bot)+Math.sin(u*PI*5)*.22*v,zb-.25-1.0*v+fold+(1-v)*(.25*s*s)-.4];},M.plume);
  }
  tag=null;
  if(bareHead(o)||o.kit)elfParts({b,o,add,on,move,grid,hs,ext,BP,BT,BN,PI,sh,cy:0});
  if(o.sword!==false&&!elf){tag='wep';
    const hc=ext(i=>b.a.hand[i]>60&&BP[i*3]<0),c=[hc.c[0]+.05,hc.c[1]-.1,hc.c[2]+.1];
    const d=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([-.16,-1,.24]),r=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([1,-.16,.30]),nn=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]];
    const at=(l,x,z)=>[0,1,2].map(k=>c[k]+d[k]*l+r[k]*x+nn[k]*z);
    const tube=(l0,l1,rf,m)=>grid(10,8,(u,v)=>{const a=-u*2*PI,R=rf(v);return at(l0+(l1-l0)*v,Math.cos(a)*R,Math.sin(a)*R);},m);
    tube(-1.35,.75,()=>.13,M.leather);tube(-1.8,-1.25,v=>.02+.30*Math.sin(v*PI),M.brass);
    const box=(l0,l1,x0,x1,z,m)=>{const V=[];for(const l of[l0,l1])for(const[x,zz]of[[x0,-z],[x1,-z],[x1,z],[x0,z]])V.push(at(l,x,zz));for(const f of[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){const W=[],F=[0,1,2,0,2,3];for(const k of f)W.push(...V[k]);const o0=P.length/3,n=normalsOf(W,F);for(let i=0;i<12;i++){P.push(W[i]);N.push(n[i]);}for(const g of F)T.push(g+o0);mat.push(pid,pid);for(let i=0;i<4;i++)src.push(-1);parts.push([o0,o0+4,m,'wep']);}pmat[pid]=m;pid++;};
    box(.68,.98,-1.05,1.05,.14,M.brass);
    const len=Math.min(7.6,(c[1]+8)/-d[1]);
    for(const sd of[1,-1])for(const side of[-1,1]){const V=[],F=[];for(let j=0;j<=10;j++){const l=.95+(len-.95)*j/10,wd=j<9?.42-.012*j:(j===9?.30:.02);V.push(...at(l,0,.10*side),...at(l,wd*sd,0));}
      for(let j=0;j<10;j++){const a=j*2;F.push(a,a+1,a+3,a,a+3,a+2);}add(V,F,M.blade);}
  }
  tag=null;let info=null;
  if(b.rig){const g=s=>{const c=ext(i=>b.a.hand[i]>60&&BP[i*3]*s>0).c;return c;},R=g(-1),L=g(1),bow=elf&&o.bow!==false;
    if(bow){tag='arr';const seg=(z0,z1,r,m)=>grid(6,2,(u,v)=>[Math.cos(-u*2*PI)*r*(m===M.steel?1-v*.95:1),Math.sin(-u*2*PI)*r*(m===M.steel?1-v*.95:1),z0+(z1-z0)*v],m);seg(0,4.7,.075,M.wood);seg(4.6,5.4,.20,M.steel);for(const q of[0,1])grid(2,2,(u,v)=>{const h=(u-.5)*.62;return q?[h,0,v*1.1]:[0,h,v*1.1];},M.plume);tag=null;}
    const el={grip:[R[0]+.02,R[1],R[2]+.08],mid:[R[0]+.02,R[1],R[2]-.6],half:4.5*.875,wd:[0,1,0],we:[0,0,1]},sw={grip:[R[0]+.05,R[1]-.1,R[2]+.1],wd:vn([-.16,-1,.24]),we:vn([1,-.16,.30]),len:o.sword===false||o.cls==='pirate'?6.1:7.5};
    info=Object.assign({parts,delt:lv.shoulders||0,waist:w.lo[1],lap:w.hi[2]+.2,gripR:R,gripL:L,anchor:[0,b.shy+.75,sh.lo[2]],capeLen:b.shy+.75+6.9},elf?el:sw);}
  if(o.solo){const T2=[],m2=[];for(let t=0;t<T.length;t+=3){const c=[0,1,2].map(k=>(P[T[t]*3+k]+P[T[t+1]*3+k]+P[T[t+2]*3+k])/3);if(o.solo(pmat[mat[t/3]],c,{hip:b.hipy,sh:b.shy,bot:b.lm.bot})){T2.push(T[t],T[t+1],T[t+2]);m2.push(mat[t/3]);}}T.length=mat.length=0;for(const v of T2)T.push(v);for(const v of m2)mat.push(v);}
  return{P:Float32Array.from(P),N:Float32Array.from(N),T:Uint32Array.from(T),mat:Uint8Array.from(mat),pmat,C:(()=>{const c=new Float32Array(P.length/3).fill(1);C.forEach((v,k)=>c[k]=v);return c;})(),src,info};
}
function elfParts(c){
  const{b,o,add,move,hs,ext,BP,BT,BN,PI,sh}=c,L=b.lm,H2=(L.top-L.bot)/2,Y0=(L.top+L.bot)/2,Z0=L.zc,X0=L.xr;
  // lock: a tapered, slightly flat strand along a smooth curve. Points are in head units: 1 = half a head
  const V3=(p)=>hs([p[0]*X0,Y0+p[1]*H2,Z0+p[2]*H2-(o.cape!==false&&p[2]<-.6&&p[1]<-.2?.75*Math.min(1,(-.2-p[1])*1.4):0)]); // hair falls over the cloak, not under it
  const cr=(P,t)=>{const n=P.length-1,k=Math.min(n-1,Math.floor(t*n)),f=t*n-k,g=i=>P[Math.max(0,Math.min(n,i))];return[0,1,2].map(q=>{const a=g(k-1)[q],d=g(k)[q],e=g(k+1)[q],h=g(k+2)[q];return .5*(2*d+(e-a)*f+(2*a-5*d+4*e-h)*f*f+(3*d-a-3*e+h)*f*f*f);});};
  const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const lock=(P,r,m,o2)=>{o2=o2||{};P=o2.world?P:P.map(V3);const nu=9,nv=o2.n||18,V=[],F=[],fl=o2.flat||.7,prof=o2.prof||(v=>Math.pow(Math.sin(PI*Math.min(1,.18+v*.82)),.6)+(v<.1?.1:0));
    for(let j=0;j<=nv;j++){const v=j/nv,c0=cr(P,v),t=nrm(cr(P,Math.min(1,v+.02)).map((q,i)=>q-cr(P,Math.max(0,v-.02))[i])),up=o2.up||[0,0,1];let s=nrm(X(t,up)),u=X(s,t);const R=r*prof(v);
      for(let i=0;i<=nu;i++){const a=i/nu*2*PI;V.push(...[0,1,2].map(q=>c0[q]+Math.cos(a)*R*s[q]+Math.sin(a)*R*fl*u[q]));}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,d=a+nu+1;F.push(a,a+1,d+1,a,d+1,d);}
    let vol=0;for(let i=0;i<F.length;i+=3){const[p,q,w]=[F[i]*3,F[i+1]*3,F[i+2]*3],n=X([V[q]-V[p],V[q+1]-V[p+1],V[q+2]-V[p+2]],[V[w]-V[p],V[w+1]-V[p+1],V[w+2]-V[p+2]]);vol+=n[0]*(V[p]-V[0])+n[1]*(V[p+1]-V[1])+n[2]*(V[p+2]-V[2]);}
    if(vol<0)for(let i=0;i<F.length;i+=3){const t=F[i+1];F[i+1]=F[i+2];F[i+2]=t;}if(o2.world)add(V,F,m);else move('head',()=>add(V,F,m));};
  const both=f=>{f(-1);f(1);};
  // ears
  if(o.ears!==undefined?o.ears:o.cls==='elf')both(s=>lock([[s*.86,-.22,.02],[s*1.02,.02,-.14],[s*1.26,.34,-.36],[s*1.50,.78,-.60]],.27,M.skin,{flat:.28,up:[0,0,1],n:16,prof:v=>v<.3?.62+1.25*v:1.0*Math.pow(1-(v-.3)/.7,.8)}));
  // scalp
  const st=o.hair||'long';
  if(st!=='none'){const map=new Map(),V=[],F=[],cl=[],f=i=>{if(b.a.head[i]<40)return -.2;const x=b.rx[i]/b.S/X0,y=(b.ry[i]/b.S-RY(b))/H2,z=(b.rz[i]/b.S-RZ(b))/H2,a=Math.abs(Math.atan2(x*.75,z))*180/PI;
      const lim=a<30?.70-.06*(a/30):a<66?.64-.16*(a-30)/36:a<92?.48-.80*(a-66)/26:-.52;return y-lim;};
    for(let i=0;i<BT.length;i+=3){if(!(f(BT[i])>0||f(BT[i+1])>0||f(BT[i+2])>0))continue;for(let k=0;k<3;k++){const v=BT[i+k];if(!map.has(v)){map.set(v,V.length/3);cl.push(f(v));V.push(...[0,1,2].map(q=>BP[v*3+q]+BN[v*3+q]*.14));}F.push(map.get(v));}}
    add(V,F,M.hair,cl,[...map.keys()]);}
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
  if(o.cls==='elf'&&o.bow!==false){
    move('wep',()=>{for(const s of[-1,1])lock([0,.25,.5,.75,.9,1].map(k=>bp(s*k)),.15,M.wood,{world:1,n:26,prof:v=>1-.55*v,flat:.8});
    lock([bp(-.07),bp(0),bp(.07)],.21,M.leather,{world:1,prof:()=>1,n:4});});
    move('str',()=>{const A=bp(-.93),B2=bp(.93);lock([A,A.map((v,i)=>(v+B2[i])/2),B2],o.pose?.085:.030,M.brass,{world:1,prof:()=>1,n:o.pose?12:4});});}
  // quiver behind the right shoulder
  if(o.cls==='elf'&&o.quiver!==false)move('che',()=>{const z=sh.lo[2]-.55,a=[-.35,b.shy-2.6,z-.1],e=[-1.50,b.shy+.75,z];lock([a,a.map((v,i)=>(v+e[i])/2),e],.40,M.leather,{world:1,prof:()=>1,n:6});
    for(let k=0;k<4;k++){const q=[e[0]-.26+.18*k,e[1]-.1,e[2]+(k%2?.14:-.12)],w=[q[0]-.62+.36*k,q[1]+1.0-.22*(k%2),q[2]];lock([q,w],.04,M.wood,{world:1,prof:()=>1,n:2});lock([[w[0]+.17,w[1]-.50,w[2]],w],.10,M.plume,{world:1,n:4,flat:.35,prof:()=>1});}});
  if(o.kit)o.kit.parts({...c,L,H2,Y0,Z0,X0,V3,lock,hl,both,cr,M});
}
const RY=b=>b._ry||(b._ry=(m=>(m[0]+m[1])/2)(rng(b,b.ry))),RZ=b=>b._rz||(b._rz=(m=>(m[0]+m[1])/2)(rng(b,b.rz)));
function rng(b,a){let l=1e9,h=-1e9;for(let i=0;i<b.n;i++)if(b.a.head[i]>60){const v=a[i]/b.S;if(v<l)l=v;if(v>h)h=v;}return[l,h];}
const sheets=[];
function raster(m,W,H,proj,wantN){
  // the big sheets are kept between pictures (a normal is only read where I >= 0, so NB needs no clearing)
  const q0=wantN?0:1;let sheet=sheets[q0];if(!sheet||sheet.n!==W*H)sheet=sheets[q0]={n:W*H,Z:new Float32Array(W*H),I:new Int32Array(W*H),NB:wantN?new Float32Array(W*H*3):null};
  const{Z,I,NB}=sheet;Z.fill(-1e9);I.fill(-1);
  const n=m.P.length/3,X=new Float32Array(n),Y=new Float32Array(n),D=new Float32Array(n);
  for(let i=0;i<n;i++){const p=proj(m.P[i*3],m.P[i*3+1],m.P[i*3+2]);X[i]=p[0];Y[i]=p[1];D[i]=p[2];}
  const T=m.T,MT=m.mat,MC=m.C,MN=m.N;
  for(let t=0;t<T.length;t+=3){const a=T[t],b=T[t+1],c=T[t+2],xa=X[a],xb=X[b],xc=X[c],ya=Y[a],yb=Y[b],yc=Y[c];
    const x0=Math.max(0,Math.ceil((xa<xb?(xa<xc?xa:xc):(xb<xc?xb:xc))-.5)),x1=Math.min(W-1,Math.floor((xa>xb?(xa>xc?xa:xc):(xb>xc?xb:xc))-.5));if(x1<x0)continue;
    const y0=Math.max(0,Math.ceil((ya<yb?(ya<yc?ya:yc):(yb<yc?yb:yc))-.5)),y1=Math.min(H-1,Math.floor((ya>yb?(ya>yc?ya:yc):(yb>yc?yb:yc))-.5));if(y1<y0)continue;
    const den=(yb-yc)*(xa-xc)+(xc-xb)*(ya-yc);if(Math.abs(den)<1e-7)continue;
    const A1=(Y[b]-Y[c])/den,A2=(X[c]-X[b])/den,B1=(Y[c]-Y[a])/den,B2=(X[a]-X[c])/den;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5-X[c],py=y+.5-Y[c],u=A1*px+A2*py,v=B1*px+B2*py,w=1-u-v;if(u<-1e-5||v<-1e-5||w<-1e-5)continue;
      const z=u*D[a]+v*D[b]+w*D[c],k=y*W+x;if(z<=Z[k]||u*MC[a]+v*MC[b]+w*MC[c]<0)continue;Z[k]=z;I[k]=MT[t/3];
      if(NB)for(let q=0;q<3;q++)NB[k*3+q]=u*MN[a*3+q]+v*MN[b*3+q]+w*MN[c*3+q];}}
  return{Z,I,NB};
}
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
const V24=r3('y',-24),scr=v=>mv(V24,v),back24=v=>mv(mt(V24),v); // picture direction -> body space
// how a fist holds something that points along d (thumb side): the forearm turns, then the wrist bends as far as a wrist can
const about=(k,g)=>{const[x,y,z]=vn(k),c=Math.cos(g*D2R),s=Math.sin(g*D2R),o=1-c;return[c+x*x*o,x*y*o-z*s,x*z*o+y*s,y*x*o+z*s,c+y*y*o,y*z*o-x*s,z*x*o-y*s,z*y*o+x*s,c+z*z*o];};
const TURN_=100,BEND=52,LOOSE=20; // degrees: forearm to either side, wrist, and how slanted a handle may lie in the hand
function holdFast(R,w,p,d){
  const t=mv(R,vk(p,-1)),flat=v=>vn(vs(v,vk(w,vd(v,w)))),a=flat(t),c=flat(d),turn=Math.max(-TURN_,Math.min(TURN_,Math.atan2(vd(vx(a,c),w),vd(a,c))/D2R)),R1=mm(about(w,turn),R),
    t1=mv(R1,vk(p,-1)),off=Math.acos(Math.max(-1,Math.min(1,vd(t1,vn(d)))))/D2R,bend=Math.max(0,Math.min(BEND,off-LOOSE));
  return{fore:mm(about(w,turn*.5),R),hand:bend?mm(about(vx(t1,d),bend),R1):R1,turn,off:off-bend};}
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
    B[o0]=cl;B[o0+1]=so;B[o0+2]=ua;B[o0+3]=fa;B[o0+4]=p['hand'+s]?bone(mm(eul(p['hand'+s]),wr),H0,bp3(fa,H0)):fa;
    const fist=b.rig.fist&&b.rig.fist[s],W=p.wep,mine=W&&!p.plant&&!p.nowep&&(p.both||(W.on==='L'?'L':'R')===s);
    if(fist&&mine){const D=W.body?mv(cr,W.d):p.both?scr([s==='R'?1:-1,0,0]):scr(W.d),h=holdFast(wr,w1,fist.p,vn(D));B[o0+3]=bone(h.fore,E0,bp3(ua,E0));B[o0+4]=bone(h.hand,H0,bp3(B[o0+3],H0));(B.grip=B.grip||{})[s]=h;}}
  // things in the hands
  const w=p.wep&&p.wep.body?mix2(p.wep,{d:back24(mv(cr,p.wep.d)),e:back24(mv(cr,p.wep.e))}):p.wep,fistOf=s=>b.rig.fist?b.rig.fist[s].g:m['grip'+s],side=w&&w.on==='L'?'L':'R',gp=bp3(B[BN_['han'+side]],fistOf(side));
  B[21]=w?bone(turnTo(m.wd,m.we,scr(w.d),scr(w.e||[0,0,1])),m.grip,gp):B[17];
  if(p.plant){ // the weapon waits next to the hero: blade in the ground, bow standing on its tip
    const el=m.len===undefined,h=(el?4.6:m.len-.5)-8.25,at=scr([p.plant[0]*(k*.5+.5),0,p.plant[1]]);at[1]=h;
    B[21]=bone(turnTo(m.wd,m.we,scr(el?[.16,.98,0]:[p.plant[0]>0?.07:-.07,-.99,.05]),scr(el?[.98,-.16,.1]:[.95,-.1,.3])),m.grip,at);}
  if(p.both&&w){const a=bp3(B[17],fistOf('R')),q=bp3(B[9],fistOf('L')),d=vn(vs(q,a)),el=m.len===undefined;B[21]=bone(turnTo(m.wd,m.we,d,scr(el?[0,.98,.2]:[0,.95,.3])),m.grip,el?vk(va(a,q),.5):a);}
  const sh=p.shl;B[22]=sh?bone(turnTo([0,0,1],[0,1,0],scr(sh),[0,1,0]),m.gripL,va(bp3(B[9],m.gripL),scr(vk(sh,.1)))):B[9];
  // the cloak hangs down from the shoulders
  const an=m.anchor,A0=bp3(che,an),yaw=Math.atan2(cr[2],cr[8])/D2R,K=[],n=24,ln=m.capeLen/n,lean=Math.atan2(-cr[7],cr[4])/D2R;let q=A0;
  for(let i=0;i<=n;i++){const v=i/n,sm=v*v*(3-2*v),u=Math.max(0,Math.min(1,(v-.55)/.35)),t=lean*(1-u*u*(3-2*u))+(p.sway||0)*(.45+1.0*sm)+(p.flap||4)*Math.sin(v*5.2+(p.wave||0))*v,R=mm(r3('y',yaw*(1-.5*sm*Math.min(1,Math.abs(p.sway||0)/14))),r3('x',t));
    K.push([R,q]);q=va(q,mv(R,[0,-ln,0]));}
  B.cape=K;B.push=Math.min(.7,Math.max(0,lean-6)*.025);B.back=mv(r3('y',yaw),[0,0,-1]);
  // a bird on the shoulder stays upright
  if(m.petA)B[26]=bone(r3('y',Math.min(28,p.turn||0)*.8),m.petA,va(bp3(p.pose0?B[13]:che,m.petA),scr(p.pet||[0,0,0])));
  // arrow and string
  const pull=p.pull&&bp3(B[BN_[side==='L'?'hanR':'hanL']],fistOf(side==='L'?'R':'L'));m.pull=pull||null;B[25]=B[21];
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
// ---------------------------------------------------------------- the movements, picture by picture
// frames = pictures to draw, ms = how long each stays, loop = play again from loopFrom, hit = picture in which the blow lands
const mix2=(a,b)=>Object.assign({},a,b);
const OPEN={root:[0,-.9,0],turn:26,look:[2,8,0],spi:[4,0,0],che:[4,-10,0],footR:[-1.5,0,.7,-18],footL:[1.3,0,-.3,14]};
const READY={
  knight:mix2(OPEN,{armR:{u:[-.55,-.82,.20],f:[.50,-.02,.88]},armL:{u:[.55,-.75,.35],f:[.55,.35,.60]},wep:{d:[.84,.46,.30],e:[.46,-.84,.1]},shl:[.62,.05,.80]}),
  pirate:mix2(OPEN,{turn:30,armR:{u:[-.62,-.78,.10],f:[.52,-.12,.85]},armL:{u:[.45,-.85,-.30],f:[.80,.35,.30]},wep:{d:[.88,.40,.28],e:[.40,-.88,.1]}}),
  elf:mix2(OPEN,{armL:{u:[.62,-.72,.30],f:[.72,-.05,.70]},armR:{u:[-.62,-.75,.15],f:[.62,-.25,.75]},wep:{on:'L',d:[-.18,.95,.1],e:[-.9,-.15,.35]}})};
const bobs=(p,l)=>l.map(k=>mix2(p,{bob:k,sway:(p.sway||0)+k*2.5}));
const slash=r=>[
  mix2(r,{root:[-.3,-1.2,0],che:[6,-24,0],armR:{u:[-.80,-.35,-.35],f:[-.25,.75,.40]},wep:{d:[-.75,.62,-.1],e:[.6,.75,0]},sway:4}),
  mix2(r,{root:[-.7,-1.3,0],turn:18,che:[-4,-30,4],armR:{u:[-.70,.55,-.35],f:[-.30,.92,.15]},wep:{d:[-.95,-.10,-.3],e:[-.1,1,0]},armL:{u:[.75,-.30,.40],f:[.70,.35,.55]},sway:6,pet:[-.7,1.3,0],face:'yell'}),
  mix2(r,{root:[.9,-1.7,0],turn:44,look:[6,8,0],che:[14,16,0],footL:[2.9,0,-.3,16],armR:{u:[.30,.55,.75],f:[.85,.40,.40]},wep:{d:[.80,.60,.2],e:[.6,-.8,0]},armL:{u:[.10,-.85,-.45],f:[.35,-.60,.40]},sway:20,pet:[-2.2,2.2,0],arc:[-.60,.80,-.2],via:[.1,1,.1],face:'yell'}),
  mix2(r,{root:[1.5,-2.3,0],turn:52,look:[10,0,0],spi:[12,0,0],che:[16,10,0],footL:[3.3,0,-.3,16],armR:{u:[.60,-.25,.75],f:[.88,-.35,.30]},wep:{d:[.90,-.42,.2],e:[-.42,-.9,0]},armL:{u:[-.25,-.80,-.55],f:[.05,-.75,.35]},sway:26,pet:[-2.4,2.4,0],arc:[.35,.93,.1],face:'yell'}),
  mix2(r,{root:[1.5,-2.4,0],turn:54,look:[12,-2,0],spi:[14,0,0],che:[18,14,0],footL:[3.3,0,-.3,16],armR:{u:[.55,-.65,.55],f:[.55,-.75,.35]},wep:{d:[.30,-.93,.2],e:[-.93,-.3,0]},armL:{u:[-.35,-.80,-.45],f:[-.05,-.70,.45]},sway:18,pet:[-2.0,1.8,0],arc:[.85,.30,.2],via:[.8,-.5,.2]}),
  mix2(r,{root:[.9,-1.9,0],turn:42,spi:[10,0,0],che:[12,14,0],footL:[2.6,0,-.3,16],armR:{u:[.15,-.90,.40],f:[.60,-.40,.70]},wep:{d:[.80,-.25,.3],e:[-.2,-.9,0]},sway:8,pet:[-.9,.8,0]}),
  mix2(r,{root:[.3,-1.2,0],turn:32,footL:[1.8,0,-.3,14],armR:{u:[-.30,-.90,.35],f:[.50,.0,.85]},wep:{d:[.75,.55,.25],e:[.6,-.75,.1]},sway:3})];
const CLASSP={
  knight:r=>({attack:[r].concat(slash(r)),
    attack2:[ // thrust
      mix2(r,{root:[-.8,-1.5,0],turn:20,che:[4,-34,0],armR:{u:[-.80,-.45,-.45],f:[.55,-.20,.80]},wep:{d:[.95,.12,.2],e:[0,-1,0]},sway:5}),
      mix2(r,{root:[1.4,-2.2,0],turn:48,look:[4,4,0],che:[10,10,0],spi:[10,0,0],footL:[3.4,0,-.3,16],armR:{u:[.72,-.10,.70],f:[.96,.02,.25]},wep:{d:[.99,.04,.1],e:[0,-1,0]},armL:{u:[-.35,-.75,-.45],f:[-.10,-.55,.50]},sway:28,face:'yell'}),
      mix2(r,{root:[1.6,-2.3,0],turn:50,look:[4,2,0],che:[10,13,0],spi:[10,0,0],footL:[3.4,0,-.3,16],armR:{u:[.78,-.06,.62],f:[.97,.04,.2]},wep:{d:[.99,.06,.1],e:[0,-1,0]},armL:{u:[-.35,-.75,-.45],f:[-.10,-.55,.50]},sway:18,face:'yell'}),
      mix2(r,{root:[.6,-1.5,0],turn:36,footL:[2.2,0,-.3,15],armR:{u:[-.10,-.90,.45],f:[.62,-.05,.75]},wep:{d:[.85,.45,.25],e:[.45,-.85,.1]},sway:6})]}),
  elf:r=>{const nock=mix2(r,{root:[-.1,-1,0],turn:10,che:[0,-6,0],look:[0,14,0],armL:{u:[.90,-.35,.30],f:[.94,.10,.32]},wep:{on:'L',d:[-.06,.99,0],e:[-.99,-.06,.1]}});
    const aim=mix2(nock,{turn:-4,root:[-.35,-1.1,0],che:[-3,-8,0],footL:[1.9,0,-.3,24],armL:{u:[.96,.10,.22],f:[.98,.12,.12]},armR:{u:[-.92,.12,.36],f:[.70,.14,.70]},wep:{on:'L',d:[-.12,.99,0],e:[-.99,-.12,0]},pull:1,arrow:true});
    const rel=mix2(aim,{armR:{u:[-.95,.05,-.05],f:[-.30,.40,.55]},pull:0,arrow:0});
    return{attack:[r,mix2(nock,{armR:{u:[-.72,.35,-.20],f:[-.05,.88,-.35]},look:[-2,8,0]}),
      mix2(nock,{armR:{u:[.15,-.72,.65],f:[.92,.32,.30]},arrow:true,pull:1}),
      mix2(aim,{armR:{u:[-.55,-.30,.70],f:[.86,.36,.36]}}),aim,
      mix2(rel,{arrow:1.2,face:'yell'}),mix2(rel,{armR:{u:[-.92,-.15,-.15],f:[-.55,.10,.55]},wep:{on:'L',d:[.18,.98,0],e:[-.98,.18,0]}}),
      mix2(nock,{armR:{u:[-.62,-.70,.20],f:[.35,-.20,.85]}})],
    attack2:[ // jump shot
      mix2(aim,{root:[0,-2.6,0],turn:0,arrow:true,armR:{u:[-.35,-.55,.70],f:[.80,.35,.45]},sway:4}),
      mix2(aim,{free:1,root:[.2,2.4,0],footL:[1.2,1.7,.2,24,30],footR:[-1.3,2.6,-.5,-18,45],kneeL:[.7,0,.8],sway:-14,look:[6,14,0],armL:{u:[.96,-.10,.22],f:[.98,-.12,.12]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]}}),
      mix2(rel,{free:1,root:[.1,2.5,0],footL:[1.2,1.8,.2,24,30],footR:[-1.4,2.8,-.5,-18,45],kneeL:[.7,0,.8],sway:-16,look:[6,14,0],armL:{u:[.96,-.10,.22],f:[.98,-.12,.12]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]},arrow:1.2,face:'yell'}),
      mix2(rel,{root:[0,-2.3,0],spi:[10,0,0],sway:18})]};},
  pirate:r=>({attack:[r].concat(slash(r)),
    attack2:[ // rising backhand
      mix2(r,{root:[.1,-2,0],turn:46,che:[14,22,0],spi:[8,0,0],armR:{u:[.45,-.75,.50],f:[.20,-.85,.50]},wep:{d:[.35,-.90,.2],e:[.9,.35,0]},sway:4}),
      mix2(r,{root:[1.2,-1.6,0],turn:34,che:[4,4,0],footL:[2.8,0,-.3,16],armR:{u:[.40,-.20,.88],f:[.90,.15,.40]},wep:{d:[.97,.10,.2],e:[-.1,.97,0]},armL:{u:[.20,-.80,-.55],f:[.30,-.55,.50]},sway:20,pet:[-2.2,2.2,0],arc:[.35,-.93,.2],via:[.8,-.5,.2],face:'yell'}),
      mix2(r,{root:[.9,-1.1,0],turn:12,che:[-6,-22,0],footL:[2.8,0,-.3,16],armR:{u:[-.35,.70,.50],f:[-.10,.95,.25]},wep:{d:[-.25,.95,.1],e:[-.95,-.25,0]},armL:{u:[.60,-.60,-.40],f:[.60,-.40,.55]},sway:-6,pet:[-.6,1.2,0],arc:[.93,.35,.2],via:[.5,.85,.2],face:'yell'}),
      mix2(r,{root:[.4,-1.1,0],footL:[1.9,0,-.3,15],armR:{u:[-.62,-.30,.45],f:[.10,.80,.55]},wep:{d:[.15,.97,.2],e:[-.95,.15,0]},sway:4})]})};
const HURT=r=>[mix2(r,{root:[-1.3,-1.0,0],turn:14,spi:[-10,0,0],che:[-14,-18,4],look:[-12,4,8],armR:{u:[-.80,-.45,.20],f:[-.45,.35,.75]},armL:{u:[.85,-.30,.25],f:[.55,.60,.50]},sway:-6,face:'pain'}),
  mix2(r,{root:[-.8,-1.5,0],turn:22,spi:[10,0,0],che:[10,-6,0],look:[14,8,4],armR:{u:[-.60,-.75,.25],f:[.15,.05,.95]},sway:10,face:'pain'})];
const BLOCK={knight:{root:[-.5,-1.8,0],turn:34,look:[6,2,0],spi:[8,0,0],armL:{u:[.55,-.25,.75],f:[.30,.85,.35]},shl:[.75,.05,.65],armR:{u:[-.45,-.30,.80],f:[.62,.66,.40]},wep:{d:[.62,.62,.35],e:[.6,-.6,0]},face:'pain'},
  pirate:{root:[-.5,-1.8,0],turn:30,look:[6,4,0],spi:[8,0,0],armR:{u:[.05,.10,.95],f:[.42,.85,.25]},wep:{d:[.45,.80,.1],e:[.9,-.4,0]},armL:{u:[.30,-.60,.60],f:[-.20,.80,.55]},face:'pain'},
  elf:{root:[-.6,-1.8,0],turn:20,look:[6,10,0],spi:[8,0,0],armL:{u:[.70,-.15,.65],f:[.60,.60,.45]},wep:{on:'L',d:[-.30,.95,0],e:[-.95,-.30,0]},armR:{u:[-.30,-.50,.75],f:[.70,.60,.40]},face:'pain'}};
const WIN=(c,r)=>{const L=c==='elf',flex={u:[.92,.12,.15],f:[-.10,.98,.05]},base={turn:-6,root:[0,-.25,0],look:[-4,6,0],spi:[-3,0,0],che:[-5,0,0],footR:[-.9,0,.1,-12],footL:[.9,0,.1,12]};
  const up=L?mix2(base,{armL:{u:[.62,.76,.15],f:[.25,.96,.08]},wep:{on:'L',d:[-.30,.95,0],e:[-.95,-.30,.05]},armR:{u:[-.92,.12,.15],f:[.10,.98,.05]},face:'grin'})
    :mix2(base,{armR:{u:[-.62,.76,.12],f:[-.20,.97,.06]},wep:{d:[-.14,.98,.1],e:[.93,.1,-.36]},armL:flex,shl:c==='knight'?[.3,.1,.95]:undefined,pet:[-.35,.35,1.0],face:'grin'});
  return[mix2(r,{root:[0,-1.7,0],turn:8,spi:[8,0,0],look:[10,8,0]}),mix2(up,{root:[0,-.6,0],bob:0,sway:-8,face:'yell'}),up,mix2(up,{bob:1,sway:3}),mix2(up,{bob:2,sway:4})];};
// victory poses, won with quests: same rhythm as 'win' (wind up, shout, then hold and breathe); picture 2 is the still
const VICTORY=[['win_biceps','Double biceps'],['win_lats','Lat spread'],['win_crab','Most muscular'],['win_chest','Side chest'],['win_back','Back flex'],['win_abs','Abs and legs'],['win_press','Overhead press'],['win_bolt','Lightning bolt']].map(([id,name])=>({id,name}));
const FLEX=(n,c,r)=>{
  const wide={root:[0,-.2,0],footR:[-.4,0,.1,-14],footL:[.4,0,.1,14],plant:[4.9,-.8],hold:1,pet:[-.1,.2,.3]};
  const P={
    win_biceps:mix2(wide,{turn:-12,look:[-3,8,0],che:[-6,0,0],armR:{u:[-.97,.16,.10],f:[.14,.98,.06]},armL:{u:[.97,.16,.10],f:[-.14,.98,.06]},face:'grin'}),
    win_lats:mix2(wide,{turn:-14,look:[-4,8,0],che:[-8,0,0],armR:{u:[-.86,-.44,.12],f:[.62,-.52,.50]},armL:{u:[.86,-.44,.12],f:[-.62,-.52,.50]}}),
    win_crab:mix2(wide,{turn:-10,root:[0,-1.1,0],spi:[10,0,0],che:[16,0,0],look:[4,8,0],footR:[-.8,0,.2,-16],footL:[.8,0,.2,16],armR:{u:[-.86,-.22,.44],f:[.93,-.28,.24]},armL:{u:[.86,-.22,.44],f:[-.93,-.28,.24]},sway:14,face:'yell'}),
    win_chest:mix2(wide,{turn:36,root:[-.1,-.7,0],che:[-6,-14,0],look:[-2,4,0],footR:[-.5,0,.3,-4],footL:[1.0,.5,.4,4,28],armR:{u:[-.42,-.86,.22],f:[.95,.22,.22]},armL:{u:[.62,-.70,.30],f:[-.72,.34,.60]},plant:[-5.0,-.4],face:'grin'}),
    win_back:mix2(wide,{turn:176,root:[0,-.4,0],che:[-6,0,0],look:[0,166,0],armR:{u:[.97,.18,.0],f:[-.12,.98,-.1]},armL:{u:[-.97,.18,.0],f:[.12,.98,-.1]},bare:1}),
    win_abs:mix2(wide,{turn:-8,root:[-.2,-.5,0],spi:[4,0,0],che:[8,0,0],look:[4,10,0],footR:[-.7,0,-.2,-14],footL:[.9,.35,1.3,8,18],armR:{u:[-.72,.66,.05],f:[.74,.55,-.38]},armL:{u:[.72,.66,.05],f:[-.74,.55,-.38]},face:'grin'}),
    win_press:mix2(wide,{turn:-16,root:[0,-.9,0],look:[-6,10,0],che:[-6,0,0],footR:[-.8,0,.1,-18],footL:[.8,0,.1,18],armR:{u:[-.72,.68,.10],f:[-.05,.99,.12]},armL:{u:[.72,.68,.10],f:[.05,.99,.12]},plant:0,wep:{d:[1,.02,.02],e:[0,.95,.3]},both:1,face:'yell'}),
    win_bolt:mix2(wide,{turn:4,root:[-.7,-1.3,0],pel:[0,0,6],spi:[0,0,6],che:[-4,-6,6],look:[-8,6,6],footR:[-1.1,0,.1,-24],footL:[1.5,0,-.1,22],armL:{u:[.86,.48,.14],f:[.88,.46,.10]},armR:{u:[-.90,.02,.30],f:[.72,.62,.30]},plant:[-5.2,-.6],face:'grin'})};
  const p=P[n];if(!p)return null;if(c==='pirate'&&n==='win_press'){p.armR={u:[-.68,.72,.10],f:[.34,.93,.12]};p.armL={u:[.68,.72,.10],f:[-.34,.93,.12]};} // the cutlass is shorter
  const dip=mix2(p,{root:va(p.root,[0,-1.0,0]),look:[(p.look[0]||0)+12,p.look[1],0],face:undefined});if(n!=='win_back'&&n!=='win_press'){dip.armR={u:[-.55,-.80,.30],f:[.20,-.55,.80]};dip.armL={u:[.55,-.80,.30],f:[-.20,-.55,.80]};}
  if(n==='win_press'){dip.armR={u:[-.75,-.55,.35],f:[-.02,.96,.28]};dip.armL={u:[.75,-.55,.35],f:[.02,.96,.28]};}
  if(n==='win_back'){dip.armR={u:[.6,-.75,.1],f:[.2,-.8,-.4]};dip.armL={u:[-.6,-.75,.1],f:[-.2,-.8,-.4]};}
  return[dip,mix2(p,{root:va(p.root,[0,-.35,0]),sway:(p.sway||0)-4,face:'yell'}),p,mix2(p,{bob:1,sway:(p.sway||0)+3}),mix2(p,{bob:2,sway:(p.sway||0)+4})];};
const LOSE=(c,r)=>{const L=c==='elf',kn={turn:30,root:[-.2,-4.9,0],spi:[14,0,0],che:[16,0,0],look:[34,2,0],footL:[1.5,0,-.2,10],footR:[-3.3,.9,-1.2,-6,62],kneeR:[-.1,-.6,.9],armL:{u:[.55,-.70,.45],f:[.10,-.88,.42]},face:'shut',sway:8};
  const rest=L?mix2(kn,{armL:{u:[.62,-.55,.55],f:[.35,-.10,.92]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]},armR:{u:[-.35,-.90,.20],f:[.25,-.90,.35]}}):mix2(kn,{armR:{u:[-.15,-.42,.90],f:[.30,.30,.90]},wep:{d:[-.05,-.99,-.05],e:[.99,-.05,0]},shl:c==='knight'?[.5,.35,.8]:undefined});
  return[HURT(r)[0],mix2(rest,{root:[-.5,-2.6,0],footR:[-2.2,.3,-.6,-8,25],kneeR:undefined,look:[18,6,0],face:'pain',sway:4}),rest,mix2(rest,{bob:1})];};
const SEAT={elf:{seat:5.9,x:205,y:342},knight:{seat:4.1,x:205,y:343},pirate:{seat:4.9,x:227,y:342}}; // seat height, and where the feet point belongs in the rest camps
const SIT=(c,r)=>{const e=c==='elf',p={turn:-14,free:1,seat:SEAT[c].seat,pel:[-6,0,0],spi:[8,0,0],che:[8,0,0],look:[8,4,0],footL:[.55,e?.7:0,3.1,10,e?12:0],footR:[-.35,e?.5:0,3.3,-14,e?14:0],kneeL:[.42,.6,.7],kneeR:[-.42,.6,.7],armL:{u:[.42,-.88,.25],f:[-.12,-.42,.90]},armR:{u:[-.42,-.88,.28],f:[.22,-.40,.90]},nowep:1,sway:3};
  return[p,mix2(p,{bob:1}),mix2(p,{bob:1,look:[14,4,0],face:'shut'}),mix2(p,{look:[4,10,0]})];};
const CLIPS={
  idle:{frames:5,ms:[340,220,340,220,120],play:[0,1,2,3,0,1,2,3,4],loop:true},
  ready:{frames:4,ms:[200,140,200,140],loop:true},
  attack:{frames:8,ms:[80,90,150,70,120,100,90,90],loop:false,hit:4},
  attack2:{frames:4,ms:[170,90,130,120],loop:false,hit:1},
  hit:{frames:2,ms:[130,170],loop:false},
  block:{frames:1,ms:[300],loop:false},
  win:{frames:5,ms:[160,120,360,240,360],loop:true,loopFrom:2},
  lose:{frames:4,ms:[170,170,520,520],loop:true,loopFrom:2},
  sit:{frames:4,ms:[620,520,420,620],loop:true,at:SEAT}};
for(const v of VICTORY)CLIPS[v.id]=Object.assign({},CLIPS.win);
for(const k in CLIPS){const c=CLIPS[k];c.still=c.loopFrom||0;c.fps=Math.round(1000*c.frames/c.ms.reduce((a,b)=>a+b,0));c.loopFrom=c.loopFrom||0;c.play=c.play||c.ms.map((_,i)=>i);}
CLIPS.arrow={frames:1,ms:[100],fps:10,loop:true,loopFrom:0,play:[0]};
// clip(name, class): the numbers for one class. The elf's arrow leaves in picture 'shot' at 'from' (from the feet point, at px 6.35)
const clip=(k,c)=>Object.assign({},CLIPS[k],c==='elf'&&k==='attack'?{hit:5,shot:5,from:[48,-83]}:c==='elf'&&k==='attack2'?{hit:2,shot:2,from:[48,-93]}:{});
// frameAt(name, ms since the start): {frame, done}; done = a clip that does not loop has played to its end
function frameAt(k,t){const c=CLIPS[k],P=c.play,M=P.map(i=>c.ms[i]),sum=a=>a.reduce((x,y)=>x+y,0),all=sum(M),head=sum(M.slice(0,c.loopFrom));
  if(t>=all){if(!c.loop)return{frame:P[P.length-1],done:true};t=head+(t-head)%(all-head);}let i=0;while(i<P.length-1&&t>=M[i]){t-=M[i];i++;}return{frame:P[i],done:false};}
const SIZE={px:6.35,W:240,H:200}; // room for raised weapons at game size
// standing: a sword hangs from a long arm and points forward and down, the bow stands upright in the fist
const REST={u:back24([.42,-.90,-.06]),f:back24([.30,-.88,.36])},SWORD={armL:REST,armR:{u:back24([-.40,-.90,-.10]),f:back24([-.26,-.84,.48])},wep:{body:1,d:[-.10,-.62,.78],e:[1,-.1,.05]}},HOLD={knight:SWORD,pirate:SWORD,elf:{armL:REST,wep:{body:1,d:[0,1,0],e:[0,0,1]}}};
function poseOf(o){
  const c=o.cls==='elf'?'elf':o.kit&&o.sword===false&&o.cls!=='knight'?'pirate':o.cls==='pirate'?'pirate':'knight',r=READY[c],n=o.pose;if(typeof n==='object')return n;if(n==='arrow')return{only:24,arrow:true,wep:{d:[0,1,0]}};
  const st=HOLD[c],L=n==='idle'?[st,mix2(st,{bob:1,sway:2}),mix2(st,{bob:2,sway:4}),mix2(st,{bob:1,sway:3}),mix2(st,{face:'shut'})]:n==='ready'?bobs(r,[0,1,2,1]):n==='hit'?HURT(r):n==='block'?[mix2(r,BLOCK[c])]:n==='win'?WIN(c,r):n==='lose'?LOSE(c,r):n==='sit'?SIT(c,r):n.startsWith('win_')?FLEX(n,c,r).map(q=>q.plant&&o.plant===false?mix2(q,{nowep:1,plant:0}):q):CLASSP[c](r)[n];
  if(!L)throw Error('no pose called '+n);return L[Math.max(0,Math.min(L.length-1,o.frame|0))];}
// the figure is built once per hero and look, then only bent for every picture
let kept=[];
function meshFor(b,o){const key=JSON.stringify(o,(k,v)=>k==='pose'||k==='frame'||k==='kit'||k==='ramps'||k==='W'||k==='H'||k==='dx'||k==='dy'||k==='yaw'?undefined:v)+(o.key||''),f=kept.find(e=>e.b===b&&e.key===key&&(e.kit===o.kit||!!(o.kit&&o.kit.key&&e.kit&&e.kit.key===o.kit.key)));
  if(f)return f.m;const m=buildMesh(b,o.sex,o.levels,o);kept.unshift({b,key,kit:o.kit,m});kept.length=Math.min(kept.length,3);return m;}
const RING=[2,4,7].flatMap(r=>[0,1,2,3,4,5,6,7].flatMap(a=>[Math.round(Math.cos(a*.785)*r),Math.round(Math.sin(a*.785)*r)]));
let bent=null; // turning asks for the same stance again and again
function posed(b,o,pose){const m=meshFor(b,o),k=JSON.stringify(pose);if(!bent||bent.m!==m||bent.k!==k||bent.px!==o.px)bent={m,k,px:o.px,r:poseMesh(b,m,pose,o.px)};return bent.r;}
function render(b,o){
  o=Object.assign({sex:'male',levels:{},W:184,H:232,yaw:24,cls:'knight',skin:'fair',cloth:'red',plume:'red',px:11.4},o);
  const small=o.px<8.5;
  if(small&&o.boost!==false){const f=v=>v<=1?v*1.5:v<=2?1.5+(v-1)*.85:2.35+(v-2)*.65;o.levels=Object.fromEntries(Object.entries(o.levels).map(([k,v])=>[k,f(v)]));}
  const W=o.W,H=o.H,SS=4,pose=b.rig?poseOf(o.pose?o:Object.assign({},o,{pose:'idle',frame:0})):null,m=pose?posed(b,o,pose):buildMesh(b,o.sex,o.levels,o);
  const ya=o.yaw*Math.PI/180,ca=Math.cos(ya),sa=Math.sin(ya),ground=-8.25;let cx=W/2+(o.dx||0),by=H-7+(o.dy||0),s=o.px;
  const view=(x,y,z)=>[x*ca+z*sa,y,-x*sa+z*ca];
  const tilt=.10;if(o.fit){let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const i of m.T){const v=view(m.P[i*3],m.P[i*3+1],m.P[i*3+2]),q=-(v[1]-ground)+v[2]*tilt;a=Math.min(a,v[0]);c=Math.max(c,v[0]);d=Math.min(d,q);e=Math.max(e,q);}s=Math.min(o.px,(W-2)/(c-a),(H-2)/(e-d));cx=W/2-(a+c)/2*s;by=H/2-(d+e)/2*s;} // slight look-down so feet sit on a floor
  const g=raster(m,W*SS,H*SS,(x,y,z)=>{const v=view(x,y,z);return[(cx+v[0]*s)*SS,(by-(v[1]-ground)*s+v[2]*tilt*s)*SS,v[2]+v[1]*tilt];},true);
  // shadow map from the key light
  const Lw=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([-.50,.72,.52]); // in view space
  const lx=(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)})([Lw[2],0,-Lw[0]]),ly=[Lw[1]*lx[2]-Lw[2]*lx[1],Lw[2]*lx[0]-Lw[0]*lx[2],Lw[0]*lx[1]-Lw[1]*lx[0]];
  const SW=300,ss=14,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lp=v=>[SW/2+dot(v,lx)*ss,SW/2+dot(v,ly)*ss,dot(v,Lw)];
  const sm=raster(m,SW,SW,(x,y,z)=>lp(view(x,y,z)),false);
  const n=W*H,id=new Int16Array(n).fill(-1),nx=new Float32Array(n),ny=new Float32Array(n),nz=new Float32Array(n),dp=new Float32Array(n).fill(-99),lit=new Float32Array(n);
  const cnt=new Int32Array(m.pmat.length);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let tot=0,best=-1;
    {let any=false;for(let j=0;j<SS&&!any;j++){const e=(y*SS+j)*W*SS+x*SS;any=g.I[e]>=0||g.I[e+1]>=0||g.I[e+2]>=0||g.I[e+3]>=0;}if(!any)continue;}cnt.fill(0);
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
  const ramp=m.pmat.map(k=>{const K=Object.keys(M)[k];const r=o.ramps&&o.ramps[K]?o.ramps[K]:K==='skin'?RAMPS.skin[o.skin]:K==='cloth'?RAMPS.cloth[o.cloth]:K==='plume'?RAMPS.cloth[o.plume]:K==='hair'?RAMPS.hair[o.hairColor||'blond']:K==='lip'?RAMPS.leather:RAMPS[K];return r.map(hex);});
  const lev=new Int8Array(n).fill(-1),at=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(id[p]<0)continue;const k=m.pmat[id[p]];
    let v=Math.max(0,nx[p]*Lw[0]+ny[p]*Lw[1]+nz[p]*Lw[2]);
    // cavity: convex bright, creases dark
    let cv=0;for(const r of[1,2]){const l=at(x-r,y),q=at(x+r,y),u=at(x,y-r),d=at(x,y+r);
      if(l>=0&&q>=0&&id[l]===id[p]&&id[q]===id[p])cv+=(nx[q]-nx[l])/r;if(u>=0&&d>=0&&id[u]===id[p]&&id[d]===id[p])cv+=(ny[u]-ny[d])/r;}
    let oc=0;for(let a=0;a<24;a++){const q=at(x+RING[a*2],y+RING[a*2+1]);if(q>=0&&id[q]>=0){const r=a<8?2:a<16?4:7,d=dp[q]-dp[p]-.12*r*.3;if(d>.12)oc+=(a<8?1:a<16?.7:.4)*Math.min(1,d);}}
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
  if(pose&&o.cls==='elf'&&o.bow!==false&&!pose.nowep&&!pose.only)bowString(m,o,W,H,id,dp,set,p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s,v[2]+v[1]*tilt];});
  if(pose&&pose.arc)swoosh(b,m,pose,W,H,id,set,p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s];});
  if(bareHead(o)&&b.lm&&o.face!==false&&!(pose&&pose.only))face(b,o,{pose,B:m.B,W,H,set,id,pmat:m.pmat,dp,ramp,proj:p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s,v[2]+v[1]*tilt];}});
  // for screens that need to know what is under a pixel: hands = where the fists are, at3 = body point to picture point
  const at3=q=>{const v=view(...q);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s];};
  return{W,H,data:out,id,pmat:m.pmat,hands:m.B&&m.info?[['hanL','gripL'],['hanR','gripR']].map(([k,q])=>at3(bp3(m.B[BN_[k]],m.info[q]))):null,mesh:m,view,at3};
}
// faces are placed by hand, pixel by pixel, on the projected landmarks
function face(b,o,c){
  const L=b.lm,HS=1.10,hp=[0,L.bot+.35,L.zc-.2],mood=c.pose&&c.pose.face,pt=(x,y,z)=>{const q=[x,y,z].map((v,k)=>hp[k]+(v-hp[k])*HS);return c.proj(c.pose?bp3(c.B[4],q):q).slice(0,2).map(Math.floor);},{W,H}=c;
  const yaw=((o.yaw+(c.pose?Math.atan2(c.B[4][2],c.B[4][10])*180/Math.PI:0))%360+540)%360-180;const turn=Math.abs(yaw),flip=yaw<0&&turn>=8;if(turn>112)return;const side=turn<8?'front':turn<=52?'':turn<80?'steep':'profile'; // '' = the three-quarter view
  const R=RAMPS.skin[o.skin].map(hex),B=hex(RAMPS.hair[o.hairColor||'blond'][o.hairColor==='black'?0:1]),I=hex(RAMPS.eye[o.eyes||'green']),WH=hex((o.skin==='dark'||o.skin==='deep')?'#e8d8c0':'#fcf4e0'),fem=o.sex==='female';
  const P=(x,y,k)=>{if(flip)x=W-1-x;if(x<0||y<0||x>=W||y>=H)return;const p=y*W+x;if(c.id[p]!==0)return;c.set(p,typeof k==='number'?R[k]:k);};
  const row=(x,y,a)=>a.forEach((k,i)=>{if(k!==null)P(x+i,y,k);}),_=null;
  const fp=(x,y,z)=>{const q=pt(x,y,z);return flip?[W-1-q[0],q[1]]:q;},sx=flip?-1:1,[nx,ny]=fp(-sx*L.eye[0],L.eye[1],L.eye[2]),[fx,fy]=fp(sx*L.eye[0],L.eye[1],L.eye[2]),[tx,ty]=fp(...L.nose),[mx,my]=fp(...L.mouth);
  if(side)return faceSide(side,o,{P,row,nx,ny,fx,fy,tx,ty,mx,my,B,I,WH,R,fem,mood,small:o.px<8.5});
  if(o.px<8.5){ // small version for the game scenes
    for(let y=ny-2;y<=my+1;y++){for(let x=nx-2;x<tx;x++)P(x,y,4);for(let x=tx;x<=fx+2;x++)P(x,y,3);}
    row(nx-1,ny-1,[B,B]);row(fx,fy-1,[B,B]);if(mood==='shut'||mood==='pain'){row(nx-1,ny,[1,1]);row(fx,fy,[1,2]);}else{row(nx-1,ny,[WH,0]);row(fx,fy,[0,2]);}
    P(tx,ty,2);if(mood==='yell'||mood==='pain'){row(mx-1,my,[0,0]);row(mx-1,my+1,[hex('#a8484c'),1]);}else if(mood==='grin')row(mx-2,my,[1,WH,WH,1]);else row(mx-1,my,fem?[hex('#a8484c'),1]:[1,1]);return;}
  // calm planes under the features, so they are not lost in the 3D shading
  for(let y=ny-5;y<=my+1;y++){for(let x=nx-4;x<=tx-1;x++)P(x,y,4);for(let x=tx;x<=fx+3;x++)P(x,y,y<ny-2?4:3);}
  const E=mix(I,R[0],.35),br=B[1]===254?B:mix(B,R[2],.45),mo=mx-1;
  if(fem){
    row(nx-3,ny-4,[br,br,br]);row(nx-1,ny-3,[br,br]);row(fx-1,ny-3,[br]);row(fx,ny-4,[br,br]);
    row(nx-4,ny-2,[0]);row(nx-3,ny-1,[0,0,0,0,_]);row(nx-2,ny,[WH,E,0,3]);row(nx-2,ny+1,[3,E,E,3]);
    row(fx-1,ny-1,[0,0,0,0]);row(fx-1,ny,[WH,E,0]);row(fx-1,ny+1,[2,E,2]);
    P(tx-1,ty-2,5);P(tx-1,ty-1,5);P(tx,ty-1,2);row(tx-2,ty,[4,3,1]);
    const lip=mix(hex('#b0484c'),R[2],.3);P(mo-2,my-1,2);row(mo-1,my,[lip,lip,lip]);row(mo-1,my+1,[_,mix(lip,R[4],.35)]);
    row(nx-3,ny+3,[5,5]);
    if(mood==='shut'||mood==='pain'){row(nx-2,ny-1,[3,3,3]);row(nx-3,ny,[3,4,3,3]);row(nx-3,ny+1,[0,0,0,0]);row(fx-1,ny-1,[3,3,3]);row(fx-1,ny,[3,3,3]);row(fx-1,ny+1,[0,0,0]);}
    if(mood==='grin'){row(mo-1,my,[lip,WH,WH,lip]);row(mo-1,my+1,[_,lip,lip]);}
    if(mood==='yell'||mood==='pain'){row(mo-1,my-1,[lip,lip,lip]);row(mo-1,my,[0,0,0]);row(mo-1,my+1,[0,lip,0]);row(mo-1,my+2,[_,lip]);}
  }else{
    row(nx-4,ny-3,[_,B,B]);row(nx-3,ny-2,[_,_,B,B,B]);row(nx-3,ny-1,[0,0,0,0,1,2]);row(nx-2,ny,[WH,E,0,2]);row(nx-2,ny+1,[3,3,3]);
    row(fx-1,ny-2,[B,B]);row(fx+1,ny-3,[B,B]);row(fx-2,ny-1,[2,1,0,0,0]);row(fx-1,ny,[WH,E,0]);row(fx-1,ny+1,[2,2,2]);
    if(mood==='shut'||mood==='pain'){row(nx-3,ny-1,[3,3,3,3,2]);row(nx-2,ny,[0,0,0,2]);row(fx-1,ny-1,[2,2,2]);row(fx-1,ny,[0,0,0]);}
    for(let y=ny+1;y<ty;y++){P(tx-1,y,5);P(tx,y,2);}row(tx-2,ty,[3,5,4,2]);row(tx-1,ty+1,[2,1]);
    if(mood==='yell'||mood==='pain'){row(mo-2,my-1,[_,1,1,1]);row(mo-2,my,[1,WH,WH,1]);row(mo-2,my+1,[1,0,0,1]);row(mo-1,my+2,[1,1]);}else if(mood==='grin'){row(mo-2,my-1,[1]);row(mo-2,my,[1,WH,WH,WH,1]);row(mo-1,my+1,[1,1,1]);}else{row(mo-2,my,[1,1,1,1]);row(mo-1,my+1,[3,3,2]);}
    row(nx-4,ny+4,[3]);row(nx-4,ny+5,[3,3]);row(nx-3,ny+6,[3,3]);row(nx-2,ny+7,[3]);
  }
}
// straight from the front, turned far, and in profile
function faceSide(side,o,c){
  const{P,row,nx,ny,fx,tx,ty,mx,my,B,I,WH,R,fem,mood,small}=c,_=null,E=mix(I,R[0],.35),br=fem&&B[1]!==254?mix(B,R[2],.45):B,lip=mix(hex('#b0484c'),R[2],.3),shut=mood==='shut'||mood==='pain',open=mood==='yell'||mood==='pain';
  if(small){
    if(side==='front'){for(let y=ny-2;y<=my+1;y++)for(let x=nx-2;x<=fx+2;x++)P(x,y,x>tx?3:4);
      row(nx-1,ny-1,[B,B]);row(fx,ny-1,[B,B]);if(shut){row(nx-1,ny,[1,1]);row(fx,ny,[1,1]);}else{row(nx-1,ny,[WH,0]);row(fx,ny,[WH,0]);}P(tx,ty,2);row(mx-1,my,fem?[lip,lip]:[1,1]);}
    else{for(let y=ny-1;y<=my+1;y++)for(let x=nx-1;x<=tx;x++)P(x,y,4);row(nx-1,ny-1,[B,B]);row(nx-1,ny,shut?[1,1]:side==='steep'?[WH,0]:[0,2]);row(mx-1,my,fem?[lip,lip]:[1,1]);}
    return;}
  if(side==='front'){
    for(let y=ny-5;y<=my+1;y++)for(let x=nx-4;x<=fx+4;x++)P(x,y,x>tx+2?3:4);
    if(fem){row(nx-3,ny-4,[br,br,br]);row(nx-1,ny-3,[br,br]);row(fx,ny-3,[br,br]);row(fx+1,ny-4,[br,br,br]);}
    else{row(nx-3,ny-3,[B,B,B]);row(nx-1,ny-2,[B,B,B]);row(fx-2,ny-2,[B,B,B]);row(fx,ny-3,[B,B,B]);}
    if(shut){row(nx-2,ny,[0,0,0,0]);row(fx-2,ny,[0,0,0,0]);}
    else{if(fem){P(nx-3,ny-1,0);P(fx+3,ny-1,0);}row(nx-2,ny-1,[0,0,0,0]);row(fx-1,ny-1,[0,0,0,0]);row(nx-2,ny,[WH,E,0]);row(fx-1,ny,[WH,E,0]);
      if(fem){row(nx-2,ny+1,[WH,E,3]);row(fx-1,ny+1,[WH,E,3]);}else{row(nx-2,ny+1,[3,3,3]);row(fx-1,ny+1,[2,2,2]);}}
    if(!fem)for(let y=ny+1;y<ty;y++){P(tx,y,5);P(tx+1,y,3);}else{P(tx,ty-2,5);P(tx,ty-1,5);}
    row(tx-1,ty,fem?[3,4,2]:[3,5,2]);if(!fem)row(tx-1,ty+1,[2,2,1]);
    if(open){row(mx-1,my-1,fem?[lip,lip,lip]:[1,1,1]);row(mx-2,my,fem?[_,0,0,0]:[1,WH,WH,WH,1]);row(mx-1,my+1,[0,0,0]);row(mx-1,my+2,fem?[lip,lip,lip]:[1,1,1]);}
    else if(mood==='grin'){row(mx-2,my,[fem?lip:1,WH,WH,WH,fem?lip:1]);row(mx-1,my+1,fem?[lip,lip,lip]:[1,1,1]);}
    else if(fem){row(mx-2,my-1,[2,_,_,_,2]);row(mx-1,my,[lip,lip,lip]);row(mx-1,my+1,[_,mix(lip,R[4],.35)]);}else{row(mx-2,my,[1,1,1,1,1]);row(mx-1,my+1,[3,3,3]);}
    return;}
  const st=side==='steep',ex=nx;
  for(let y=ny-4;y<=my+1;y++)for(let x=ex-4;x<=tx+1;x++)P(x,y,4);
  if(fem)row(ex-2,ny-4,[br,br,br,br]);else{row(ex-2,ny-3,[B,B]);row(ex-1,ny-2,[_,B,B,B]);}
  if(shut)row(ex-2,ny,[0,0,0,0]);
  else{row(ex-2,ny-1,fem?[0,0,0,0]:[0,0,0,0]);if(fem)P(ex-3,ny-2,0);row(ex-1,ny,st?[WH,E,0]:[WH,E]);row(ex-1,ny+1,fem?[3,E]:[3,3]);}
  if(!fem)row(tx-2,ty,[3,3]);P(tx-2,ty,2);
  if(open){row(mx-2,my-1,fem?[lip,lip,lip]:[1,1,1]);row(mx-2,my,fem?[0,0,0]:[1,WH,WH]);row(mx-2,my+1,[0,0,0]);row(mx-2,my+2,fem?[lip,lip]:[1,1]);}
  else if(mood==='grin'){row(mx-3,my,[fem?lip:1,WH,WH,WH]);row(mx-2,my+1,fem?[lip,lip]:[1,1]);}
  else if(fem){row(mx-1,my,[lip,lip,lip]);row(mx-1,my+1,[mix(lip,R[4],.35)]);}else row(mx-2,my,[1,1,1]);
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const api={load,render,CLIPS,VICTORY,SIZE,clip,frameAt,MUSCLES,RAMPS,M};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelChar=api;
})(typeof window!=='undefined'?window:globalThis);
