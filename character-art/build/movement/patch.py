s=open('base.js').read();pose=open('pose.js').read();clips=open('clips.js').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:80]);s=s.replace(a,b)
r("b.rz=b64(j.restZ,Int16Array);b.lm=j.lm;","b.rz=b64(j.restZ,Int16Array);b.lm=j.lm;\n  if(j.rig)b.rig={J:j.rig.J,T:j.rig.T,bi:b64(j.rig.bi,Uint8Array),bw:b64(j.rig.bw,Uint8Array)};")
r("const P=Array.from(BP),N=Array.from(BN),T=[],mat=[],C=new Map();","const P=Array.from(BP),N=Array.from(BN),T=[],mat=[],C=new Map(),src=Array.from({length:b.n},(_,i)=>i),parts=[];let tag=null; // src and parts: what each vertex moves with")
r("const add=(V,F,m,cl)=>{const o0=P.length/3,","const add=(V,F,m,cl,on)=>{const o0=P.length/3,")
r("for(const f of F)T.push(f+o0);","if(on)for(const v of on)src.push(v);else{for(let i=0;i<V.length/3;i++)src.push(-1);parts.push([o0,P.length/3,m,tag]);}\n    for(const f of F)T.push(f+o0);")
r("if(F.length)add(V,F,g.mat,cl);}","if(F.length)add(V,F,g.mat,cl,[...map.keys()]);}")
r("add(V,F,M.hair,cl);}","add(V,F,M.hair,cl,[...map.keys()]);}")
r("  if(helmet){\n","  const on=k=>{tag=k||null;},move=(k,f)=>{const t=tag;tag=k;f();tag=t;}; // pieces built inside f belong to one bone or rule: 'head','cape','skirt','wep','shl','skin','pet'\n  if(helmet){tag='head';\n")
r("  const w=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.hipy+.08","  tag=null;\n  const w=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.hipy+.08")
r("  if(o.tabard!==false){\n","  if(o.tabard!==false){tag='skirt';\n")
r("  if(o.cape!==false){\n","  tag=null;\n  if(o.cape!==false){tag='cape';\n")
r("  if(bareHead(o))elfParts({b,o,add,grid,hs,","  tag=null;\n  if(bareHead(o))elfParts({b,o,add,on,move,grid,hs,")
r("T.push(g+o0);mat.push(pid,pid);}pmat[pid]=m;pid++;};","T.push(g+o0);mat.push(pid,pid);for(let i=0;i<4;i++)src.push(-1);parts.push([o0,o0+4,m,'wep']);}pmat[pid]=m;pid++;};")
r("  if(o.sword!==false&&!elf){\n","  if(o.sword!==false&&!elf){tag='wep';\n")
r("  return{P:Float32Array.from(P),N:","""  tag=null;let info=null;
  if(o.pose&&b.rig){const g=s=>{const c=ext(i=>b.a.hand[i]>60&&BP[i*3]*s>0).c;return c;},R=g(-1),L=g(1),bow=elf&&o.bow!==false;
    if(bow){tag='arr';const seg=(z0,z1,r,m)=>grid(6,2,(u,v)=>[Math.cos(-u*2*PI)*r*(m===M.steel?1-v*.95:1),Math.sin(-u*2*PI)*r*(m===M.steel?1-v*.95:1),z0+(z1-z0)*v],m);seg(0,4.7,.075,M.wood);seg(4.6,5.4,.20,M.steel);for(const q of[0,1])grid(2,2,(u,v)=>{const h=(u-.5)*.62;return q?[h,0,v*1.1]:[0,h,v*1.1];},M.plume);tag=null;}
    const el={grip:[R[0]+.02,R[1],R[2]+.08],mid:[R[0]+.02,R[1],R[2]-.6],half:4.5*.875,wd:[0,1,0],we:[0,0,1]},sw={grip:[R[0]+.05,R[1]-.1,R[2]+.1],wd:vn([-.16,-1,.24]),we:vn([1,-.16,.30]),len:o.sword===false||o.cls==='pirate'?6.1:7.5};
    info=Object.assign({parts,delt:lv.shoulders||0,waist:w.lo[1],lap:w.hi[2]+.2,gripR:R,gripL:L,anchor:[0,b.shy+.75,sh.lo[2]],capeLen:b.shy+.75+6.9},elf?el:sw);}
  return{P:Float32Array.from(P),N:""")
r("return c;})()};\n}\nfunction elfParts","return c;})(),src,info};\n}\nfunction elfParts")
r("const{b,o,add,hs,","const{b,o,add,move,hs,")
r("lock([bp(-.07),bp(0),bp(.07)]","move('wep',()=>{for(const s of[-1,1])lock([0,.25,.5,.75,.9,1].map(k=>bp(s*k)),.15,M.wood,{world:1,n:26,prof:v=>1-.55*v,flat:.8});\n    lock([bp(-.07),bp(0),bp(.07)]")
r("if(o.cls==='elf'&&o.bow!==false){for(const s of[-1,1])lock([0,.25,.5,.75,.9,1].map(k=>bp(s*k)),.15,M.wood,{world:1,n:26,prof:v=>1-.55*v,flat:.8});\n","if(o.cls==='elf'&&o.bow!==false){\n")
r("{world:1,prof:()=>1,n:4});\n    const A=bp(-.93),B2=bp(.93);lock([A,A.map((v,i)=>(v+B2[i])/2),B2],.030,M.brass,{world:1,prof:()=>1,n:4});}","{world:1,prof:()=>1,n:4});});\n    move('str',()=>{const A=bp(-.93),B2=bp(.93);lock([A,A.map((v,i)=>(v+B2[i])/2),B2],o.pose?.085:.030,M.brass,{world:1,prof:()=>1,n:o.pose?12:4});});}")
r("  if(o.cls==='elf'&&o.quiver!==false){const z=","  if(o.cls==='elf'&&o.quiver!==false)move('che',()=>{const z=")
r(".10,M.plume,{world:1,n:4,flat:.35,prof:()=>1});}}\n",".10,M.plume,{world:1,n:4,flat:.35,prof:()=>1});}});\n")
r("up=o2.up||[0,0,1];","up=o2.up||[0,0,1];",1)
r("a,d+1,d);}\n    let vol=0;","a,d+1,d);}\n    let vol=0;")
r("F[i+1]=F[i+2];F[i+2]=t;}add(V,F,m);};","F[i+1]=F[i+2];F[i+2]=t;}if(o2.world)add(V,F,m);else move('head',()=>add(V,F,m));};")
r("function render(b,o){",pose+clips+"function render(b,o){")
r("SS=4,m=buildMesh(b,o.sex,o.levels,o);","SS=4,pose=o.pose&&b.rig?poseOf(o):null,m=pose?poseMesh(b,meshFor(b,o),pose,o.px):buildMesh(b,o.sex,o.levels,o);")
r("face(b,o,{W,H,","face(b,o,{pose,B:m.B,W,H,")
r("  if(bareHead(o)&&b.lm&&o.face!==false)face(","  if(pose&&o.cls==='elf'&&o.bow!==false&&!pose.nowep&&!pose.only)bowString(m,o,W,H,id,dp,set,p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s,v[2]+v[1]*tilt];});\n  if(pose&&pose.arc)swoosh(b,m,pose,W,H,id,set,p=>{const v=view(...p);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s];});\n  if(bareHead(o)&&b.lm&&o.face!==false)face(")
r("o.face!==false)face(b,o,{pose","o.face!==false&&!(pose&&pose.only))face(b,o,{pose")
r("const api={load,render,","const api={load,render,CLIPS,VICTORY,SIZE,clip,frameAt,")
# speed: throw away triangles that touch no sample before any division (same pixels as before)
a=s.index("  for(let t=0;t<m.T.length;t+=3){const a=m.T[t],b=m.T[t+1],c=m.T[t+2];\n    const den");b=s.index("    const A1=(Y[b]-Y[c])/den")
s=s[:a]+"""  const T=m.T,MT=m.mat,MC=m.C,MN=m.N;
  for(let t=0;t<T.length;t+=3){const a=T[t],b=T[t+1],c=T[t+2],xa=X[a],xb=X[b],xc=X[c],ya=Y[a],yb=Y[b],yc=Y[c];
    const x0=Math.max(0,Math.ceil((xa<xb?(xa<xc?xa:xc):(xb<xc?xb:xc))-.5)),x1=Math.min(W-1,Math.floor((xa>xb?(xa>xc?xa:xc):(xb>xc?xb:xc))-.5));if(x1<x0)continue;
    const y0=Math.max(0,Math.ceil((ya<yb?(ya<yc?ya:yc):(yb<yc?yb:yc))-.5)),y1=Math.min(H-1,Math.floor((ya>yb?(ya>yc?ya:yc):(yb>yc?yb:yc))-.5));if(y1<y0)continue;
    const den=(yb-yc)*(xa-xc)+(xc-xb)*(ya-yc);if(Math.abs(den)<1e-7)continue;
"""+s[b:]
r("u*m.C[a]+v*m.C[b]+w*m.C[c]<0)continue;Z[k]=z;I[k]=m.mat[t/3];","u*MC[a]+v*MC[b]+w*MC[c]<0)continue;Z[k]=z;I[k]=MT[t/3];")
r("NB[k*3+q]=u*m.N[a*3+q]+v*m.N[b*3+q]+w*m.N[c*3+q];","NB[k*3+q]=u*MN[a*3+q]+v*MN[b*3+q]+w*MN[c*3+q];")
# pixels far from the figure are never looked at twice
r("  for(let y=0;y<H;y++)for(let x=0;x<W;x++){cnt.fill(0);let tot=0,best=-1;","  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let tot=0,best=-1;\n    {let any=false;for(let j=0;j<SS&&!any;j++){const e=(y*SS+j)*W*SS+x*SS;any=g.I[e]>=0||g.I[e+1]>=0||g.I[e+2]>=0||g.I[e+3]>=0;}if(!any)continue;}cnt.fill(0);")
exec(open('faces.py').read())
exec(open('faster.py').read())
open('pixelchar.js','w').write(s)
