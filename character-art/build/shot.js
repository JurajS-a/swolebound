const fs=require('fs'),P=require('./pixelchar.js');
const B={male:P.load(JSON.parse(fs.readFileSync('male.json'))),female:P.load(JSON.parse(fs.readFileSync('female.json')))};
const all=n=>Object.fromEntries(P.MUSCLES.map(k=>[k,n]));
const jobs=JSON.parse(process.argv[2]),out=process.argv[3];
const t=Date.now(),R=jobs.map(j=>P.render(B[j.sex||'male'],{...j,levels:typeof j.levels==='number'?all(j.levels):j.levels}));
console.log((Date.now()-t)/jobs.length+'ms each');
const W=R[0].W,H=R[0].H,buf=Buffer.alloc(W*H*4*R.length);R.forEach((r,i)=>Buffer.from(r.data.buffer).copy(buf,i*W*H*4));
fs.writeFileSync(out+'.raw',buf);fs.writeFileSync(out+'.dim',`${W} ${H} ${R.length}`);
