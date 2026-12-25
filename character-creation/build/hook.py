"""python3 hook.py <pixelchar.js> <out.js>: adds the few openings that outfit.js needs to the character renderer.
Stops with a message if the renderer has changed so much that an opening no longer fits."""
import sys
s=open(sys.argv[1]).read()
def r(a,b,must=True):
    global s
    if s.count(a)!=1:
        if must: sys.exit(f'hook does not fit any more ({s.count(a)} matches): {a[:90]}')
        return
    s=s.replace(a,b)
r("lip:12};","lip:12,shoe:13,acc:14,headc:15,trim:16,leaf:17,bone:18,fire:19,iron:20,ice:21,coral:22,fur:23};")
r("bone:['#2b2433'","black:['#0b0a14','#17151f','#272430','#3a3644','#57505c','#7e7678'],\n         bone:['#2b2433'")
r("  if(elf){const mn=Math.min,mx=Math.max;\n    L.push({mat:M.wrap","  if(o.kit)return o.kit.shells({b,sex,o,M,at,x,y,z:i=>b.rz[i]/b.S,h,H,top,L});\n  if(elf){const mn=Math.min,mx=Math.max;\n    L.push({mat:M.wrap")
r("if(bareHead(o))elfParts(","if(bareHead(o)||o.kit)elfParts(")
r("cz-(rz*1.02+r)*q-drop*.35];},M.plume)","cz-(rz*1.02+r)*q-drop*.35];},o.kit?M.headc:M.plume)")
r("}\nconst RY=b=>","  if(o.kit)o.kit.parts({...c,L,H2,Y0,Z0,X0,V3,lock,hl,both,cr,M});\n}\nconst RY=b=>")
r("const r=K==='skin'?","const r=o.ramps&&o.ramps[K]?o.ramps[K]:K==='skin'?")
# a part of the body that a shell takes away without drawing itself, for the peg leg
r("  for(const g of SG){const map=new Map()","  for(const g of SG){if(g.hide)continue;const map=new Map()")
r("by=H-7,s=o.px","by=H-7+(o.dy||0),s=o.px")
# icons: draw only some triangles, sized to fill the picture
r("  return{P:Float32Array.from(P),N:","  if(o.solo){const T2=[],m2=[];for(let t=0;t<T.length;t+=3){const c=[0,1,2].map(k=>(P[T[t]*3+k]+P[T[t+1]*3+k]+P[T[t+2]*3+k])/3);if(o.solo(pmat[mat[t/3]],c,{hip:b.hipy,sh:b.shy,bot:b.lm.bot})){T2.push(T[t],T[t+1],T[t+2]);m2.push(mat[t/3]);}}T.length=mat.length=0;for(const v of T2)T.push(v);for(const v of m2)mat.push(v);}\n  return{P:Float32Array.from(P),N:")
r("ground=-8.25,cx=W/2","ground=-8.25;let cx=W/2")
r("  const tilt=.10;","  const tilt=.10;if(o.fit){let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const i of m.T){const v=view(m.P[i*3],m.P[i*3+1],m.P[i*3+2]),q=-(v[1]-ground)+v[2]*tilt;a=Math.min(a,v[0]);c=Math.max(c,v[0]);d=Math.min(d,q);e=Math.max(e,q);}s=Math.min(o.px,(W-2)/(c-a),(H-2)/(e-d));cx=W/2-(a+c)/2*s;by=H/2-(d+e)/2*s;}")
# marker colours must not be mixed: a mixed one is no marker any more and would stay green
r("br=mix(B,R[2],.45)","br=B[1]===254?B:mix(B,R[2],.45)")
open(sys.argv[2],'w').write(s)
