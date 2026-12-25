// node sheet.js <site dir> <jobs.json> <out base>: test pictures
const fs=require('fs'),path=require('path'),D=path.resolve(process.argv[2]),P=require(D+'/pixelchar.js'),O=require(D+'/outfit.js'),B={};
for(const s of['male','female'])B[s]=P.load(JSON.parse(fs.readFileSync(D+'/'+s+'.json')));
const jobs=JSON.parse(fs.readFileSync(process.argv[3])),t=Date.now();
const R=jobs.map(j=>{const S=O.START[j.cls],h={...S,sex:'male',...j,col:{...S.col,...j.col}};const r=P.render(B[h.sex],O.marked(h,P.RAMPS,{levels:Object.fromEntries(P.MUSCLES.map(k=>[k,j.lv??1])),...j.o}));O.recolor(r.data,h,P.RAMPS);return r;});
console.log((Date.now()-t)/jobs.length+'ms each');
const W=R[0].W,H=R[0].H;fs.writeFileSync(process.argv[4]+'.raw',Buffer.concat(R.map(r=>Buffer.from(r.data.buffer))));fs.writeFileSync(process.argv[4]+'.dim',`${W} ${H} ${R.length}`);
