# ---- speed for turning: same pixels, less work and less memory
r("  const Z=new Float32Array(W*H).fill(-1e9),I=new Int32Array(W*H).fill(-1),NB=wantN?new Float32Array(W*H*3):null;\n","  // the big sheets are kept between pictures (a normal is only read where I >= 0, so NB needs no clearing)\n  const q0=wantN?0:1;let sheet=sheets[q0];if(!sheet||sheet.n!==W*H)sheet=sheets[q0]={n:W*H,Z:new Float32Array(W*H),I:new Int32Array(W*H),NB:wantN?new Float32Array(W*H*3):null};\n  const{Z,I,NB}=sheet;Z.fill(-1e9);I.fill(-1);\n")
r("function raster(m,W,H,proj,wantN){","const sheets=[];\nfunction raster(m,W,H,proj,wantN){")
r("""for(const[r,w]of[[2,1],[4,.7],[7,.4]])for(let a=0;a<8;a++){const q=at(Math.round(x+Math.cos(a*.785)*r),Math.round(y+Math.sin(a*.785)*r));if(q>=0&&id[q]>=0){const d=dp[q]-dp[p]-.12*r*.3;if(d>.12)oc+=w*Math.min(1,d);}}""",
"""for(let a=0;a<24;a++){const q=at(x+RING[a*2],y+RING[a*2+1]);if(q>=0&&id[q]>=0){const r=a<8?2:a<16?4:7,d=dp[q]-dp[p]-.12*r*.3;if(d>.12)oc+=(a<8?1:a<16?.7:.4)*Math.min(1,d);}}""")
r("function render(b,o){\n","const RING=[2,4,7].flatMap(r=>[0,1,2,3,4,5,6,7].flatMap(a=>[Math.round(Math.cos(a*.785)*r),Math.round(Math.sin(a*.785)*r)]));\nlet bent=null; // turning asks for the same stance again and again\nfunction posed(b,o,pose){const m=meshFor(b,o),k=JSON.stringify(pose);if(!bent||bent.m!==m||bent.k!==k||bent.px!==o.px)bent={m,k,px:o.px,r:poseMesh(b,m,pose,o.px)};return bent.r;}\nfunction render(b,o){\n")
r("pose?poseMesh(b,meshFor(b,o),pose,o.px)","pose?posed(b,o,pose)")
r("  return{W,H,data:out,id,pmat:m.pmat};\n}\n// faces are","""  // for screens that need to know what is under a pixel: hands = where the fists are, at3 = body point to picture point
  const at3=q=>{const v=view(...q);return[cx+v[0]*s,by-(v[1]-ground)*s+v[2]*tilt*s];};
  return{W,H,data:out,id,pmat:m.pmat,hands:m.B&&m.info?[['hanL','gripL'],['hanR','gripR']].map(([k,q])=>at3(bp3(m.B[BN_[k]],m.info[q]))):null,mesh:m,view,at3};
}
// faces are""")
r("(e.kit===o.kit));","(e.kit===o.kit||!!(o.kit&&o.kit.key&&e.kit&&e.kit.key===o.kit.key)));") # a kit may carry a key, then a new object with the same look is recognised
