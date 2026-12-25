// node prerender.js <class>: draws every picture of the standard hero once, so the page opens at once on a phone
const fs=require('fs'),K='./site/kit/';const P=require(K+'pixelchar.js');global.PixelChar=P;const O=require(K+'outfit.js');global.Outfit=O.marked?O:global.Outfit;
const D=require('./site/poses.js'),zones=require('./site/zones.js'),Demo=require('./site/heroes.js');const cls=process.argv[2],hero=Demo.hero(cls),b=P.load(JSON.parse(fs.readFileSync(K+hero.sex+'.json')));
const jobs=[];for(const n of['idle','before','turn','turnb','press','sit',...P.MUSCLES]){const k=D.frames[n]||(Demo.after[n]>Demo.before[n]?D.GROW:1);for(let i=0;i<k;i++)jobs.push([n,i]);}
const out=[];const t=Date.now();fs.mkdirSync('tmp',{recursive:true});
for(const[n,i]of jobs){const q=D.spec(hero,n,i,Demo),r=P.render(b,Outfit.marked(q.hero,P.RAMPS,{levels:q.levels,...q.view})),px=Outfit.recolor(new Uint8ClampedArray(r.data),q.hero,P.RAMPS,undefined,r.W);
  const put=(id,buf)=>{fs.writeFileSync(`tmp/${cls}-${id}.raw`,buf);};put(`${n}${i}`,Buffer.from(px.buffer));out.push({n,i,W:r.W,H:r.H,hands:r.hands&&r.hands.map(h=>h.map(Math.round)),map:!!q.map});if(q.map)put(`${n}${i}z`,Buffer.from(zones(P,b,r)));}
fs.writeFileSync(`tmp/${cls}.json`,JSON.stringify(out));console.log(cls,jobs.length,Date.now()-t,'ms');
