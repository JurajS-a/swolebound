const fs=require('fs'),cp=require('child_process'),PC=require('./hooked.js'),O=require('/root/anim/outfit.js');
const lv=Object.fromEntries(PC.MUSCLES.map(k=>[k,2]));let i=0;for(const[c,x,sc]of[['elf','male','elf-rest1'],['elf','female','elf-rest2'],['knight','male','knight-rest'],['knight','female','knight-rest2'],['pirate','male','pirate-rest1'],['pirate','female','pirate-rest2']]){
const b=PC.load(JSON.parse(fs.readFileSync(x+'.json')));const r=PC.render(b,Object.assign(O.options(Object.assign({},O.START[c],{cls:c,sex:x}),PC.RAMPS,{levels:lv,px:6.35,W:240,H:200}),{pose:'sit',frame:+(process.argv[2]||0)}));const a=PC.CLIPS.sit.at[c];
fs.writeFileSync('s'+i+'.raw',Buffer.from(r.data.buffer));fs.writeFileSync('s'+i+'.txt',sc+' '+(a.x-120)+' '+(a.y-193));i++;}
