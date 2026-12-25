// turning picture: three heroes, 24 angles each, raw frames to python for the gif
const P=require('./hooked.js'),O=require('./outfit.js'),fs=require('fs'),cp=require('child_process');const L=[['elf','female',2,{head:'long',extra:'quiver'}],['knight','male',3,{head:'short',extra:'none'}],['pirate','male',2,{head:'tricorn',extra:'none'}]],W=210,H=262,px=11;const out=[];
const B={male:0,female:0};for(const s in B)B[s]=P.load(JSON.parse(fs.readFileSync(s+'.json')));
for(let n=0;n<24;n++){const D=Buffer.alloc(W*3*H*3);for(let i=0;i<W*3*H;i++){D[i*3]=44;D[i*3+1]=40;D[i*3+2]=56;}
L.forEach(([cls,sex,l,look],k)=>{const h=Object.assign({},O.START[cls],{cls,sex,scheme:{elf:'green',knight:'red',pirate:'black'}[cls]},look),r=P.render(B[sex],O.marked(h,P.RAMPS,{levels:Object.fromEntries(P.MUSCLES.map(m=>[m,l])),px,W,H,yaw:24+n*15,pose:'idle',frame:0})),d=O.recolor(new Uint8ClampedArray(r.data),h,P.RAMPS,undefined,W);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=(y*W+x)*4;if(d[q+3]){const e=(y*W*3+x+k*W)*3;D[e]=d[q];D[e+1]=d[q+1];D[e+2]=d[q+2];}}});out.push(D);}
cp.execFileSync('python3',['-c',`import sys;from PIL import Image
d=sys.stdin.buffer.read();w,h=${W*3},${H};F=[Image.frombytes('RGB',(w,h),d[i*w*h*3:(i+1)*w*h*3]) for i in range(24)]
A=Image.new('RGB',(w*4,h*6));[A.paste(f,(i%4*w,i//4*h)) for i,f in enumerate(F)];A.save('turn_all.png')
p=A.quantize(128,dither=0);G=[f.quantize(palette=p,dither=0).resize((w*2,h*2),0) for f in F];G[0].save('hero-turning.gif',save_all=True,append_images=G[1:],duration=110,loop=0)`],{input:Buffer.concat(out)});
