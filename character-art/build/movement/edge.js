// edge.js <cls>: which win poses touch the edge of the picture sizes the other screens use
const fs=require('fs'),PC=require('./hooked.js'),O=require('./outfit.js');const c=process.argv[2],hits={};let n=0;
for(const x of['male','female']){const b=PC.load(JSON.parse(fs.readFileSync(x+'.json')));for(const lv of[0,3])for(const head of O.ITEMS[c].head.map(i=>i[0]))for(const extra of head===O.ITEMS[c].head[0][0]?O.ITEMS[c].extra.map(i=>i[0]):[O.ITEMS[c].extra[3][0]]){const L=Object.fromEntries(PC.MUSCLES.map(k=>[k,lv]));
 for(const v of PC.VICTORY){const S=[[6.35,240,200],[8.2,312,260],[8.6,190,215],[6.35,150,160]];const r=PC.render(b,Object.assign(O.marked(Object.assign({},O.START[c],{skin:'fair',hair:'brown',cls:c,sex:x,head,extra}),PC.RAMPS,{levels:L,px:6.35,W:300,H:240}),{pose:v.id,frame:2}));n++;let l=1e9,q=-1,t=1e9;for(let i=0;i<r.id.length;i++)if(r.data[i*4+3]){const X=i%300-150,Y=(i/300|0)-233;l=Math.min(l,X);q=Math.max(q,X);t=Math.min(t,Y);}
  for(const[p,W,H]of S){const k=p/6.35,ov=Math.max(-l*k-W/2,q*k-W/2,-t*k-(H-7));if(ov>-1){const key=W+'x'+H+' '+v.id;hits[key]=Math.max(hits[key]||0,Math.ceil(ov+1));}}}}}
console.log(c,n,JSON.stringify(hits));
