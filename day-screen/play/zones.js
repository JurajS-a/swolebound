// which muscle lies under every skin pixel of a finished picture, in any stance. 255 = none
(function(root){const owner=new WeakMap(),TRUNK=['chest','upperback','lowerback','core']; // these push the arms outwards, which makes no arm theirs
root.muscleMap=function(PixelChar,b,r,clothed){const M=PixelChar.MUSCLES;let o=owner.get(b);
  // a spot belongs to the muscle that moves it most, measured against how far that muscle moves at its peak, so a small one keeps its place beside a big one
  if(!o){const best=new Float32Array(b.n);o=new Uint8Array(b.n).fill(255);M.forEach((k,a)=>{const m=b.m[k],d=m.d[2],n=m.idx.length,L=new Float32Array(n);let top=0;for(let i=0;i<n;i++)top=Math.max(top,L[i]=b.a.hand[m.idx[i]]>50||TRUNK.includes(k)&&b.a.arm[m.idx[i]]+b.a.fore[m.idx[i]]>50?0:Math.hypot(d[i*3],d[i*3+1],d[i*3+2]));for(let i=0;i<n;i++){const s=L[i]/top;if(s>best[m.idx[i]]&&s>.1){best[m.idx[i]]=s;o[m.idx[i]]=a;}}});owner.set(b,o);}
  const{W,H,mesh:m}=r,D=new Float32Array(W*H).fill(-1e9),Z=new Uint8Array(W*H).fill(255),known=new Uint8Array(W*H);
  for(let v=0;v<m.src.length;v++){const s=m.src[v];if(s<0||s>=b.n)continue;const q=[m.P[v*3],m.P[v*3+1],m.P[v*3+2]],a=r.at3(q),X=Math.floor(a[0]),Y=Math.floor(a[1]),z=r.view(...q)[2];if(X<0||Y<0||X>=W||Y>=H)continue;const p=Y*W+X;if(z>D[p]){D[p]=z;Z[p]=o[s];known[p]=1;}}
  // points of the far side that shine through the gaps go, then the gaps are filled and single dots cleaned
  {const R=3,k=known.slice();for(let y=R;y<H-R;y++)for(let x=R;x<W-R;x++){const p=y*W+x;if(!k[p])continue;let far=false;for(let j=-R;j<=R&&!far;j++)for(let i=-R;i<=R;i++){const q=p+j*W+i;if(k[q]&&D[q]-D[p]>.55){far=true;break;}}if(far)known[p]=0;}}
  for(let n=0;n<7;n++){const k=known.slice(),q=Z.slice();for(let p=W;p<W*H-W;p++)if(!k[p])for(const d of[1,-1,W,-W])if(k[p+d]){Z[p]=q[p+d];known[p]=1;break;}}
  for(let n=0;n<2;n++){const q=Z.slice(),h=new Uint8Array(256);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const p=y*W+x;if(!known[p])continue;h.fill(0);let b1=q[p],c=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const o=p+j*W+i;if(known[o]&&++h[q[o]]>c){c=h[q[o]];b1=q[o];}}Z[p]=b1;}}
  if(clothed){for(let p=0;p<W*H;p++)if(r.id[p]<0)Z[p]=255;return Z;}
  // through tight cloth only the muscles that are mostly under it can be picked
  const X=PixelChar.M,UNDER=['chest','upperback','glutes'].map(k=>M.indexOf(k)),tight=[X.cloth,X.pants,X.wrap,X.trim];for(let p=0;p<W*H;p++){const c=r.id[p]<0?-1:r.pmat[r.id[p]];if(c!==X.skin&&!(tight.includes(c)&&UNDER.includes(Z[p])))Z[p]=255;}return Z;};
if(typeof module!=='undefined')module.exports=root.muscleMap;})(typeof window!=='undefined'?window:globalThis);
