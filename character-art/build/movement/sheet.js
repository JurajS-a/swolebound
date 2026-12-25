// node sheet.js out.png '<json list of {hero..., pose, frames?}>' [px]
const fs=require('fs'),cp=require('child_process');const [,,out,js,pj]=process.argv;const PC=require(pj||'./hooked.js');global.window=undefined;
const O=(()=>{try{return require('/root/anim/outfit.js')}catch(e){return null}})();
const B={};const body=s=>B[s]||(B[s]=PC.load(JSON.parse(fs.readFileSync(s+'.json'))));
const jobs=JSON.parse(js),rows=[];const t0=Date.now();let n=0;
for(const j of jobs){const o=Object.assign({W:240,H:184,px:6.35},j.view),lv=Object.fromEntries(PC.MUSCLES.map(k=>[k,j.lv??2]));const row=[];
  const base=j.raw?Object.assign({cls:j.cls,sex:j.sex,levels:lv},o,j.raw):O.marked(j.h=Object.assign({},O.START[j.cls],{cls:j.cls,sex:j.sex||'male',skin:'fair',hair:'brown',scheme:{elf:"green",knight:"red",pirate:"black"}[j.cls]},j.look),PC.RAMPS,Object.assign({levels:lv},o));
  for(const f of (j.frames||[...Array(PC.CLIPS[j.pose].frames).keys()])){row.push(PC.render(body(j.sex||'male'),Object.assign({},base,j.still?{}:{pose:j.pose,frame:f})));n++;const l=row[row.length-1];if(j.h)l.data=O.recolor(new Uint8ClampedArray(l.data),j.h,PC.RAMPS,undefined,l.W);}rows.push(row);}
console.error('ms per picture',((Date.now()-t0)/n)|0);
const W=Math.max(...rows.map(r=>r.reduce((a,p)=>a+p.W,0))),H=rows.reduce((a,r)=>a+r[0].H,0),D=Buffer.alloc(W*H*3);for(let i=0;i<W*H;i++){D[i*3]=96;D[i*3+1]=112;D[i*3+2]=120;}
let y=0;for(const r of rows){let x=0;for(const p of r){for(let j=0;j<p.H;j++)for(let i=0;i<p.W;i++){const q=(j*p.W+i)*4;if(p.data[q+3]){const d=((y+j)*W+x+i)*3;D[d]=p.data[q];D[d+1]=p.data[q+1];D[d+2]=p.data[q+2];}}x+=p.W;}y+=r[0].H;}
cp.execFileSync('python3',['-c',`import sys;from PIL import Image;im=Image.frombytes("RGB",(${W},${H}),sys.stdin.buffer.read());s=${process.env.Z||2};im.resize((${W}*s,${H}*s),0).save("${out}")`],{input:D});
