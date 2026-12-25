// node icons.js <site dir> <out base>: draws one small icon per piece of gear, in marker colours, 24 x 24 (rows: class and slot, columns: pieces, 16 wide)
const fs=require('fs'),path=require('path'),D=path.resolve(process.argv[2]),P=require(D+'/pixelchar.js'),O=require(D+'/outfit.js'),b=P.load(JSON.parse(fs.readFileSync(D+'/male.json')));
// the cloak is a plain column when nobody wears it, so this one is drawn by hand: collar, clasp, folds, swung hem
function cloak(){const o=Buffer.alloc(24*24*4),set=(x,y,slot,k)=>{const q=(y*24+x)*4;o[q]=slot+1;o[q+1]=254;o[q+2]=k;o[q+3]=255;},A=[],hem=x=>20+Math.round(1.4*Math.sin(x*1.15));
  for(let y=2;y<23;y++){const t=(y-2)/20,l=y<5?8-(y>3?1:0):Math.round(7-6*Math.pow(t,.8)),r=y<5?15+(y>3?1:0):Math.round(16+6*Math.pow(t,1.1));for(let x=l;x<=r;x++)if(y<=hem(x))A.push([x,y,l,r]);}
  const on=new Set(A.map(a=>a[0]+','+a[1]));for(const[x,y,l,r]of A){const u=(x-l)/(r-l),edge=![[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>on.has((x+a)+','+(y+b))),f=Math.sin(u*15+.6);
    let k=f>.45?4:f>-.35?3:2;if(u>.72)k=Math.max(1,k-1);if(y===5)k=1;if(y<5)k=u<.5?4:3;set(x,y,2,edge?0:k);}
  for(const[x,y,k]of[[11,4,4],[12,4,3],[11,5,3],[12,5,2]])set(x,y,8,k);return o;}
const S=24,rows=[],YAW={cape:190,moth:0,anchor:0,owl:14,pauldrons:14,pelt:14,epaulets:30,scales:14,champion:14,feathers:14,petals:14,kraken:14,chains:14,spiked:48,winged:48,vines:48,fur:48,peg:48,sea:48,quiver:205,shield:0,beads:8,strap:14,panel:14,tall:48,greaves:48,cuffed:48,low:48,buckle:48,sandals:48,bare:48};
for(const cls of['elf','knight','pirate'])for(const slot of['head','extra','shorts','shoes'])for(let i=0;i<16;i++){const it=O.ITEMS[cls][slot][i];if(!it||it[0]==='none'){rows.push(Buffer.alloc(S*S*4));continue;}
  if(it[0]==='cape'){rows.push(cloak());continue;}
  const h={...O.START[cls],cls,sex:'male',extra:'none',shorts:'plain',shoes:'low',head:'short',[slot]:it[0]},o=O.marked(h,P.RAMPS,{levels:{},W:S,H:S,px:13,yaw:YAW[it[0]]??24,fit:true,bow:false,sword:false,solo:O.solo(h,slot,P.M)});
  o.ramps.skin=P.RAMPS.skin.fair;const r=P.render(b,o);rows.push(Buffer.from(r.data.buffer));}
fs.writeFileSync(process.argv[3]+'.raw',Buffer.concat(rows));fs.writeFileSync(process.argv[3]+'.dim',`${S} ${S} ${rows.length}`);
