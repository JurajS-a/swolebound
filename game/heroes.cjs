/* The three heroes of the first screen, game/src/heroes.png: node game/heroes.cjs [out.png] (needs python3 with PIL). Run it again after the bodies change. */
const fs=require('fs'),cp=require('child_process'),S=__dirname+'/../character-creation/site/',P=require(S+'pixelchar.js'),O=require(S+'outfit.js'),out=process.argv[2]||__dirname+'/src/heroes.png';
const W=195,H=168,D=Buffer.alloc(W*H*4),L=[['elf','female','win_biceps',45,152],['pirate','male','win_lats',150,152],['knight','male','win_crab',97,161]];
for(const[cls,sex,pose,x0,y0]of L){const h={...O.START[cls],cls,sex,scheme:O.SCHEME[cls]},b=P.load(JSON.parse(fs.readFileSync(S+sex+'.json'))),r=P.render(b,O.marked(h,P.RAMPS,{levels:Object.fromEntries(P.MUSCLES.map(k=>[k,3])),px:6.35,W:200,H:200,yaw:24,pose,frame:1})),d=O.recolor(new Uint8ClampedArray(r.data),h,P.RAMPS,undefined,r.W);
  for(let j=-4;j<=4;j++){const s=Math.round(34*Math.sqrt(1-(j/4.6)**2));for(let x=x0-s;x<x0+s;x++){const y=y0-1+j;if(x>=0&&x<W&&y<H)D.set([20,20,30,255],(y*W+x)*4);}}
  for(let y=0;y<200;y++)for(let x=0;x<200;x++){const q=(y*200+x)*4,X=x0-100+x,Y=y0-193+y;if(d[q+3]&&X>=0&&X<W&&Y>=0&&Y<H)D.set([d[q],d[q+1],d[q+2],255],(Y*W+X)*4);}}
cp.execFileSync('python3',['-c',`import sys;from PIL import Image;im=Image.frombytes("RGBA",(${W},${H}),sys.stdin.buffer.read());im.quantize(256,method=2).save(sys.argv[1])`,out],{input:D});
