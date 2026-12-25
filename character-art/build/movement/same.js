// without a pose nothing may change: compares the new renderer with the one it replaces
const fs=require('fs'),cp=require('child_process');cp.execSync('python3 /mnt/project-files/character-creation/build/hook.py base.js hookbase.js');
const N=require('./pixelchar.js'),A=require('./base.js'),HN=require('./hooked.js'),HA=require('./hookbase.js'),O=require('/root/anim/outfit.js');let bad=0,n=0;
for(const x of['male','female']){const nb=N.load(JSON.parse(fs.readFileSync(x+'.json'))),ab=A.load(JSON.parse(fs.readFileSync('/mnt/project-files/character-creation/site/'+x+'.json')));
 for(const l of[0,1,2,3])for(const v of[{px:11.4,yaw:24},{px:6.35,W:104,H:130},{px:11.4,yaw:205}]){const lv=Object.fromEntries(N.MUSCLES.map(k=>[k,l]));const t=(a,b,w)=>{n++;if(Buffer.compare(Buffer.from(a.data.buffer),Buffer.from(b.data.buffer))){bad++;console.log('differs',x,l,JSON.stringify(v),w);}};
  for(const c of['knight','elf'])t(N.render(nb,{cls:c,sex:x,levels:lv,...v}),A.render(ab,{cls:c,sex:x,levels:lv,...v}),c);
  for(const c of['knight','elf','pirate']){const o=O.options(Object.assign({},O.START[c],{cls:c,sex:x}),HN.RAMPS,{levels:lv,...v});t(HN.render(nb,o),HA.render(ab,o),'outfit '+c);}}}
console.log(n+' pictures compared, '+bad+' differ');
