/* Big slanted letters and slabs, cut hard onto the art's pixel grid. Shared look for loud moments: "train", a finished workout, hits, results.
   Needs the font face GrenzeBig (grenze-900.woff2) loaded. Big.word(text, {size, tilt, fill, edge, drop}),
   Big.arrows(count, height, {tilt, dir, lit, fill, dim, edge}) and Big.slab(w, h, {tilt, fill, edge, cut}) return finished canvases, kept. Big.on(g, picture, slab, x, y, along, tilt) centres one on a slab. */
(function(){
const kept=new Map(),once=(k,f)=>{if(!kept.has(k))kept.set(k,f());return kept.get(k);},canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
// a drawing with soft edges becomes on or off, dot by dot, in one colour or several from top to bottom
function hard(c,colors){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),p=d.data;let a=c.height,b=0;for(let i=3;i<p.length;i+=4)if(p[i]>120){const y=(i>>2)/c.width|0;a=Math.min(a,y);b=Math.max(b,y);}
  const C=[].concat(colors).map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));for(let i=0;i<p.length;i+=4){if(p[i+3]<=120){p[i+3]=0;continue;}const y=(i>>2)/c.width|0,k=C[Math.min(C.length-1,Math.floor((y-a)/(b-a+1)*C.length))];p[i]=k[0];p[i+1]=k[1];p[i+2]=k[2];p[i+3]=255;}g.putImageData(d,0,0);return c;}
function stack(mk,o){const out=canvas(mk().width,mk().height),g=out.getContext('2d');if(o.drop){const s=hard(mk(),o.drop);const n=o.depth||4;for(let i=n;i>0;i--){g.drawImage(s,-i+n-n,i);}}
  if(o.edge){const e=hard(mk(),o.edge),r=o.line||1;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)g.drawImage(e,i,j);}g.drawImage(hard(mk(),o.fill),0,0);return out;}
const m=canvas(1,1).getContext('2d');
function word(text,o){return once('w'+text+JSON.stringify(o),()=>{const f=`900 ${o.size}px GrenzeBig`,t=(o.tilt||0)*Math.PI/180;m.font=f;const w=Math.ceil(m.measureText(text).width),h=o.size,W=Math.ceil(w*Math.cos(t)+h)+12,H=Math.ceil(h*1.1+w*Math.abs(Math.sin(t)))+12;
  return trim(stack(()=>{const c=canvas(W,H),g=c.getContext('2d');g.font=f;g.textAlign='center';g.textBaseline='middle';g.setTransform(Math.cos(t),Math.sin(t),-.16,1,W/2,H/2);g.fillText(text,0,0);return c;},o));});}
function slab(w,h,o){return once('s'+w+','+h+JSON.stringify(o),()=>{const t=Math.tan((o.tilt||0)*Math.PI/180),rise=Math.ceil(Math.abs(t)*w),W=w+8,H=h+rise+10,cut=o.cut===undefined?8:o.cut;return stack(()=>{const c=canvas(W,H),g=c.getContext('2d'),y=x=>4+(t<0?rise:0)+t*x;g.beginPath();g.moveTo(4+cut,y(cut));g.lineTo(4+w,y(w));g.lineTo(4+w-cut,y(w-cut)+h);g.lineTo(4,y(0)+h);g.fill();return c;},o);});}
// a row of arrow heads lying on the slant, pointing right (dir 1) or left (-1); lit = which one is bright
function arrows(n,h,o){return once('a'+n+','+h+JSON.stringify(o),()=>{const t=(o.tilt||0)*Math.PI/180,step=h*.62,W=Math.ceil(n*step+h)+10,H=Math.ceil(h+W*Math.abs(Math.tan(t)))+8;const one=(i,fill,edge)=>stack(()=>{const c=canvas(W,H),g=c.getContext('2d');g.setTransform(o.dir*Math.cos(t),o.dir*Math.sin(t),-.16,1,W/2,H/2);const x=(i-(n-1)/2)*step,a=h/2,k=h*.36;g.beginPath();g.moveTo(x-a*.6,-a);g.lineTo(x-a*.6+k,-a);g.lineTo(x+a*.4+k*.5,0);g.lineTo(x-a*.6+k,a);g.lineTo(x-a*.6,a);g.lineTo(x+a*.4-k*.5,0);g.fill();return c;},{fill,edge,line:1});
  const out=canvas(W,H),g=out.getContext('2d');for(let i=0;i<n;i++)g.drawImage(one(i,i===o.lit?o.fill:o.dim,o.edge),0,0);return out;});}
// put a word or arrows in the middle of a slab drawn at x,y, dx along the slant
function on(g,pic,slab,x,y,dx,tilt){dx=dx||0;g.drawImage(pic,Math.round(x+slab.width/2+dx-pic.width/2),Math.round(y+slab.height/2+dx*Math.tan((tilt||0)*Math.PI/180)-pic.height/2));}
function trim(c){const g=c.getContext('2d'),p=g.getImageData(0,0,c.width,c.height).data;let a=c.width,b=0,d=c.height,e=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]){a=Math.min(a,x);b=Math.max(b,x);d=Math.min(d,y);e=Math.max(e,y);}const o=canvas(b-a+1,e-d+1);o.getContext('2d').drawImage(c,-a,-d);return o;}
window.Big={word,slab,arrows,on};
})();
