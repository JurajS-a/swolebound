// posed pictures of the old and new file, dot by dot (faces from new angles left out: same yaw range as before)
const N=require('./hooked.js'),A=require('/tmp/hooked_before.js'),O=require('./outfit.js'),fs=require('fs');let n=0,d=0;
for(const sex of['male','female']){const j=fs.readFileSync('/mnt/project-files/character-art/elf-test/'+sex+'.json'),bn=N.load(JSON.parse(j)),ba=A.load(JSON.parse(j));
for(const cls of['elf','knight','pirate'])for(const[pose,frame,yaw,px]of[['idle',0,24,13],['idle',0,159,13],['idle',0,204,13],['attack',3,24,6.35],['win_back',2,24,8.2],['idle',2,24,6.35]]){const mk=P=>Object.assign({},O.options(Object.assign({},O.START[cls],{cls,sex}),P.RAMPS,{}),{levels:Array(8).fill(n%4),pose,frame,yaw,px,W:256,H:312});
const a=A.render(ba,mk(A)).data,b=N.render(bn,mk(N)).data;n++;if(Buffer.compare(Buffer.from(a.buffer),Buffer.from(b.buffer)))d++,console.log('differs',sex,cls,pose,yaw,px);}}
console.log(n,'compared',d,'differ');
