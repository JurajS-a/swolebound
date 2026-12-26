/* The interface of the game, drawn pixel by pixel on the same grid as the art.
   One calm patterned field, one trim, and one sign that carries the charm. See the style guide.
   Frames.letters(json) first; then everything takes a 2d context and a world: 'elf', 'knight' or 'pirate'. */
(function(root){
'use strict';
const S={
  knight:{tray:['#573040','#9c5e5a'],field:['#2a121e','#35192a','#1e0c17'],metal:['#3a1c1c','#7c4a22','#c08434','#f0c868','#fff0b8'],key:['#3c0e1c','#7a1b2b','#b03030','#d04c3a','#f09070'],off:['#16161f','#2c2e3c','#484c5c','#667080','#a8b0ac'],sign:['#5c1626','#8c2230','#a82c34'],signText:['#fff6d8','#f8e0a0','#e8bc64'],signOut:'#2c0a18',text:'#f6ead2',soft:'#c4a298'},
  elf:{tray:['#2d5247','#64946a'],field:['#10262a','#173330','#0a1a1e'],metal:['#241c20','#4c3a2e','#80623c','#c8a45c','#f4e09c'],key:['#10262e','#24523a','#467c3c','#6a9c44','#b4cc64'],off:['#14141e','#2c2428','#4c3a2e','#74583a','#b8955a'],sign:['#143a34','#1d4c3c','#276044'],signText:['#fbf6cc','#e8e09c','#c0cc74'],signOut:'#081a1c',text:'#f1efd4',soft:'#9db79a'},
  pirate:{tray:['#27566a','#5496a0'],field:['#0c2c3c','#13394a','#081e2c'],metal:['#2a161a','#5e3a26','#9c6c3c','#d0a060','#f4dc9c'],key:['#3c1820','#8c4424','#c87830','#e8a04c','#fcd888'],off:['#1c1018','#3c2024','#643430','#8c5438','#c48c54'],sign:['#cfa868','#e4c888','#f2dfaa'],signText:['#7c2428','#6c1e26','#581822'],signOut:null,text:'#f8ecc8',soft:'#8fb8b4'}};
S.none={...S.knight,field:['#191824','#211f2e','#100f18'],text:'#f6ead2'};
const LEAF=['#10262e','#1f5046','#3c7a44','#78a848','#c4d068'],STEEL=['#14172b','#3f4d66','#7c8c9c','#b8c8c4','#f3f4e0'],WOOD=['#241418','#4c2c24','#80502e','#b07c44','#dcb068'];
const SPRIG=['.....##.','...####.','..##.##.','..#.##..','..###...','.#......','#.......'],TWIG=['.....000','...00430','..043310','.0431320','.0313200','.022200.','1000....'];
let LET=null;
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const memo=new Map(),made=(k,w,h,f)=>{if(!memo.has(k)){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));memo.set(k,c);}return memo.get(k);};
// Things that look the same again and again are painted once on a small canvas of their own and then only copied. key = everything that changes the look
const kept=new Map();
function once(g,key,x,y,w,h,paint){x=Math.round(x);y=Math.round(y);let c=kept.get(key);if(c)kept.delete(key);else{c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));if(kept.size>500)kept.delete(kept.keys().next().value);}kept.set(key,c);g.drawImage(c,x,y);}
const width=(t,f)=>{let x=0;for(const c of t)x+=(LET[f][c]||LET[f][' '])[0];return x-1;};
// c = one colour or three from top to bottom; out = outline colour; drop = shadow colour under the letters
function text(g,x,y,t,f,c,out,drop){if(t)once(g,['t',t,f,c,out,drop].join('|'),x-2,y-24,width(t,f)+8,36,q=>letters(q,2,24,t,f,c,out,drop));}
function letters(g,x,y,t,f,c,out,drop){const C=[].concat(c),top=f==='sign'?-16:-12;
  const run=(ox,oy,col)=>{let q=x;for(const ch of t){const G=LET[f][ch]||LET[f][' '];if(G[3])G[3].forEach((r,j)=>{const k=G[2]+j;g.fillStyle=col||C[Math.max(0,Math.min(C.length-1,Math.floor((k-top)/(-top+1)*C.length)))];for(let i=0;i<r.length;i++)if(r[i]==='#'){let e=i;while(r[e+1]==='#')e++;g.fillRect(q+G[1]+i+ox,y+k+oy,e-i+1,1);i=e;}});q+=G[0];}};
  if(drop)for(const a of[-1,0,1])run(a,2,drop);if(out)for(const[a,b]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])run(a,b,out);run(0,0);}
// breaks a sentence into lines that fit
const wrap=(t,max,f)=>{const L=[];let a='';for(const w of String(t).split(' ')){const b=a?a+' '+w:w;if(a&&width(b,f||'text')>max){L.push(a);a=w;}else a=b;}if(a)L.push(a);return L;};
const middle=(g,cx,y,t,f,...r)=>text(g,Math.round(cx-width(t,f)/2),y,t,f,...r);

// ---- the quiet part: a dark field with a pattern one shade off
function field(w,cls,W,H){return made(`f${cls}${W},${H}`,W,H,g=>{const s=S[cls];R(g,0,0,W,H,s.field[0]);g.fillStyle=s.field[1];
  const cx=W>>1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=((x-cx)%48+48)%48;let on=false;
    if(cls==='knight'){const a=(X+y)%16,b=((X-y)%16+16)%16;on=a===0||b===0;if(a<2&&a===b)on=true;} // quilted lozenges
    if(cls==='none')on=(X%16===8&&y%16===8)||(X%16===0&&y%16===0);                                                    // small studs
    if(cls==='pirate'){const r=y>>3,q=((X+(r&1)*8)%16)-7.5,d=Math.hypot(q,(y&7)-8.5);on=d>7.2&&d<8.4;}                 // rows of small waves
if(cls==='elf'){const r=Math.floor(y/12),q=((X+(r&1)*12)%24),f=r&1?7-(q-8):q-8;on=!!(SPRIG[y%12-2]&&SPRIG[y%12-2][f]==='#');} // scattered leaves
    if(on)g.fillRect(x,y,1,1);}
  if(cls!=='none')R(g,0,0,W,3,s.field[2]);});}
// ---- the trim along its edge: brass rail, living branch or rope
// bare = without studs and leaves, for under a sign
function trim(cls,W,bare){return made(`t${cls}${W}${bare}`,W,9,g=>{const m=S[cls].metal,cx=W>>1;
  if(cls==='knight'||cls==='none'){R(g,0,2,W,1,m[0]);R(g,0,3,W,1,m[4]);R(g,0,4,W,1,m[2]);R(g,0,5,W,1,m[1]);R(g,0,6,W,1,m[0]);if(!bare)for(let x=cx%30;x<W;x+=30){R(g,x-3,1,7,7,m[0]);R(g,x-2,2,5,5,m[2]);R(g,x-2,2,4,2,m[3]);R(g,x-1,2,2,1,m[4]);}}
  if(cls==='elf'){for(let x=0;x<W;x++){const y=3+Math.round(Math.sin((x-cx)*.13)*.9);R(g,x,y-1,1,1,m[0]);R(g,x,y,1,1,m[3]);R(g,x,y+1,1,1,m[2]);R(g,x,y+2,1,1,m[0]);}
    if(!bare)for(let i=0,x=cx%26;x<W;x+=26,i++)leaf(g,x,i%2?5:3,1,i%2?-1:1);}
  if(cls==='pirate')for(let x=0;x<W;x++)for(let y=1;y<7;y++){const k=((x+y)%6+6)%6;R(g,x,y,1,1,y===1||y===6||k===0?m[0]:k===1?m[1]:k<4?(y<4?m[3]:m[2]):y===2?m[4]:m[2]);}});}
// a leaf with its stalk at x, y; sx, sy = -1 turns it round
function leaf(g,x,y,sx,sy){TWIG.forEach((r,j)=>{for(let i=0;i<8;i++)if(r[i]!=='.')R(g,x+sx*i,y+sy*(j-6),1,1,LEAF[r[i]]);});}

// ---- the sign: a weapon of the class, with a plate on it
function weapon(g,cls,x,y,w){
  if(cls==='knight'){const a=x+30,e=x+w;                             // longsword, point to the right
    for(let q=a;q<e;q++){const t=Math.min(5,Math.floor((e-q)*.42));R(g,q,y-t,1,t*2+1,STEEL[0]);if(t>0){R(g,q,y-t+1,1,t*2-1,STEEL[3]);R(g,q,y-t+1,1,1,STEEL[4]);R(g,q,y+1,1,t-1,STEEL[2]);if(t>=4&&q<e-26)R(g,q,y,1,1,STEEL[1]);}}
    const m=S.knight.metal;R(g,x+10,y-3,18,7,WOOD[0]);for(let q=0;q<16;q++)R(g,x+11+q,y-2,1,5,q%4===0?WOOD[0]:q%4===1?WOOD[3]:WOOD[2]);
    R(g,x+26,y-11,6,23,m[0]);R(g,x+27,y-10,4,21,m[2]);R(g,x+27,y-10,2,20,m[3]);R(g,x+27,y-10,1,8,m[4]);
    for(let j=-6;j<=6;j++){const h=Math.round(Math.sqrt(42-j*j));R(g,x+6-h,y+j,h*2,1,m[0]);if(h>1&&Math.abs(j)<6)R(g,x+7-h,y+j,h*2-2,1,j<-1?m[3]:m[2]);}R(g,x+3,y-3,3,2,m[4]);}
  if(cls==='elf'){const e=x+w;R(g,x+4,y-2,w-14,5,WOOD[0]);R(g,x+4,y-1,w-14,1,WOOD[4]);R(g,x+4,y,w-14,1,WOOD[3]);R(g,x+4,y+1,w-14,1,WOOD[2]); // arrow
    for(let q=0;q<27;q++)for(const s of[-1,1]){const h=Math.min(8,q+1,Math.floor((27-q)*1.1)),X=x+2+q;for(let j=2;j<=h+1;j++){const edge=j===h+1||q===0||q===26,cut=(q+(8-j))%7===0&&j>3;R(g,X,y+s*j,1,1,edge?LEAF[0]:cut?LEAF[1]:s<0?LEAF[j>5?4:3]:LEAF[j>5?3:2]);}}
    for(let q=0;q<17;q++){const t=Math.floor((17-q)*.44);R(g,e-17+q,y-t,1,t*2+1,STEEL[0]);if(t>0){R(g,e-17+q,y-t+1,1,t,STEEL[4]);R(g,e-17+q,y+1,1,t-1||1,STEEL[2]);}}
    R(g,e-22,y-3,5,7,LEAF[0]);R(g,e-21,y-2,3,5,LEAF[3]);R(g,e-21,y-2,3,2,LEAF[4]);}
  if(cls==='pirate'){const a=x+27,L=w-27,m=S.pirate.metal,mid=q=>y+3-Math.round(Math.sin(q/L*Math.PI*.9)*4)+Math.round(q/L*-2);            // cutlass
    for(let q=0;q<L;q++){const k=q/L,up=Math.round(k>.82?4-(k-.82)*22:4),dn=Math.round(k>.80?6*Math.sqrt(Math.max(0,1-((k-.80)/.20)**2)):4+k*2.4),c=mid(q),X=a+q,h0=Math.min(up,dn);R(g,X,c-h0,1,h0+dn+1,STEEL[0]);if(dn>0){R(g,X,c-h0+1,1,h0+dn-1,STEEL[3]);R(g,X,c-h0+1,1,1,STEEL[2]);if(dn>2)R(g,X,c+dn-2,1,2,STEEL[4]);}}
    R(g,x+6,y,20,7,WOOD[0]);for(let q=0;q<18;q++)R(g,x+7+q,y+1,1,5,q%4===0?WOOD[0]:q%4===1?WOOD[3]:WOOD[2]);
    for(let k=0;k<=40;k++){const t=k/40*Math.PI,X=Math.round(x+15-Math.cos(t)*12),Y=Math.round(y+5+Math.sin(t)*8);R(g,X-1,Y-1,4,4,m[0]);}
    for(let k=0;k<=40;k++){const t=k/40*Math.PI,X=Math.round(x+15-Math.cos(t)*12),Y=Math.round(y+5+Math.sin(t)*8);R(g,X,Y,2,2,m[2]);R(g,X,Y,1,1,m[4]);}
    R(g,x+24,y-6,6,18,m[0]);R(g,x+25,y-5,4,16,m[2]);R(g,x+25,y-5,2,15,m[3]);R(g,x+25,y-5,1,6,m[4]);}
}
const SIGN_H=30;
function sign(cls,W,t){return made(`s${cls}${W}${t}`,W,SIGN_H,g=>{const s=S[cls],m=s.metal,y=15,tw=width(t,'sign'),pw=Math.max(64,tw+26),x=(W-pw)>>1,h=25,y0=2;
  weapon(g,cls,3,y,W-6);
  // each world has its own plate: banner plate with clamps, leaf shape, rolled parchment
  const row=j=>{const d=Math.abs(j-12);if(cls==='elf')return Math.round(d*d/16);return j===0||j===h-1?2:j===1||j===h-2?1:0;};
  for(let j=0;j<h;j++){const i=row(j);R(g,x+i,y0+j,pw-i*2,1,cls==='pirate'?WOOD[0]:m[0]);}
  for(let j=1;j<h-1;j++){const i=Math.max(row(j),row(j-1),row(j+1))+1;if(pw-i*2<1)continue;const e=j<3||j>h-4;
    if(cls==='pirate'){R(g,x+i,y0+j,pw-i*2,1,j<2?s.sign[2]:j>h-4?s.sign[0]:j<9?s.sign[2]:s.sign[1]);}
    else{R(g,x+i,y0+j,pw-i*2,1,j<3?(j===1?m[4]:m[3]):e?(j===h-2?m[1]:m[2]):m[3]);if(!e){R(g,x+i+2,y0+j,pw-i*2-4,1,m[0]);R(g,x+i+3,y0+j,pw-i*2-6,1,j<9?s.sign[2]:j<17?s.sign[1]:s.sign[0]);R(g,x+pw-i-1,y0+j,1,1,m[1]);}}}
  if(cls!=='pirate'){const i=Math.max(row(3),row(2))+3;R(g,x+i,y0+3,pw-i*2,1,m[0]);R(g,x+i,y0+h-4,pw-i*2,1,m[0]);}
  if(cls==='knight')for(const X of[x-3,x+pw-4]){R(g,X,y0+5,7,15,m[0]);R(g,X+1,y0+6,5,13,m[2]);R(g,X+1,y0+6,5,4,m[3]);R(g,X+1,y0+6,3,1,m[4]);R(g,X+2,y0+11,3,3,m[0]);R(g,X+2,y0+11,2,2,s.key[3]);}
  if(cls==='elf')for(const[f,X]of[[-1,x],[1,x+pw-1]]){leaf(g,X,y0+10,f,1);leaf(g,X,y0+14,f,-1);R(g,X-1,y0+11,3,3,'#5c1c24');R(g,X-1,y0+11,2,2,'#c8502c');}
  if(cls==='pirate')for(const X of[x-4,x+pw-5]){R(g,X,y0-1,9,h+2,WOOD[0]);R(g,X+1,y0,7,h,s.sign[0]);R(g,X+2,y0,3,h,s.sign[2]);R(g,X+6,y0,2,h,'#a87c48');R(g,X+3,y0+1,4,1,'#8c5c38');R(g,X+3,y0+h-2,4,1,'#8c5c38');}
  middle(g,W>>1,y0+(cls==='pirate'?18:19),t,'sign',s.signText,s.signOut);});}

// ---- things to press
// a board; dir -1 or 1 gives it a pointed end like a signpost, 0 leaves it square. main = the coloured one
function board(g,cls,x,y,w,t,o){o=o||{};w=Math.round(w);once(g,['b',cls,w,t,o.dir,!!o.main,!!o.on,!!o.down].join('|'),x,y,w,27,q=>plank(q,cls,0,0,w,t,o));}
function plank(g,cls,x,y,w,t,o){const s=S[cls],c=o.main||o.on?s.key:s.off,h=25,d=o.down?2:0;
  const L=j=>o.dir===-1?Math.round(Math.abs(j-11)*.75):(j===0||j===h-3?2:j===1||j===h-4?1:0),Rr=j=>o.dir===1?Math.round(Math.abs(j-11)*.75):(j===0||j===h-3?2:j===1||j===h-4?1:0),hh=h-2;
  for(let j=0;j<hh;j++){const a=L(j),b=Rr(j);if(!d)R(g,x+a,y+j+2,w-a-b,1,c[0]);}
  for(let j=0;j<hh;j++){const a=L(j),b=Rr(j);R(g,x+a,y+j+d,w-a-b,1,c[0]);}
  for(let j=1;j<hh-1;j++){const a=Math.max(L(j),L(j-1),L(j+1))+1,b=Math.max(Rr(j),Rr(j-1),Rr(j+1))+1;R(g,x+a,y+j+d,w-a-b,1,j===1?c[4]:j<11?c[3]:j<hh-3?c[2]:c[1]);R(g,x+a,y+j+d,1,1,j<hh-3?c[4]:c[2]);R(g,x+w-b-1,y+j+d,1,1,c[1]);}
  if(o.main||o.on)R(g,x+Math.max(L(2),2)+4,y+3+d,6,1,c[4]);
  middle(g,x+w/2+(o.dir===1?-2:o.dir===-1?2:0),y+16+d,t,'text',o.main||o.on?'#fff6dc':s.text,c[0]);}
// a chunky arrow, 13 x 15
function arrow(g,cls,x,y,dir,down){const m=S[cls].metal,d=down?1:0;for(const[k,pass]of[[0,0],[1,1]])for(let q=0;q<13;q++){const X=x+(dir<0?q:12-q)+0,t=Math.min(7,q<8?q:3);if(!pass){R(g,X,y+7-t+d,1,t*2+1+(d?0:1),m[0]);}else if(q>0&&q<12){const u=q<8?t-1:2;if(u<0)continue;R(g,X,y+7-u+d,1,u*2+1,m[2]);R(g,X,y+7-u+d,1,Math.max(1,u),m[3]);R(g,X,y+7-u+d,1,1,m[4]);}}}
// a chip of dyed cloth, 16 x 16; the chosen one gets gold corners
function chip(g,cls,x,y,ramp,on){const m=S[cls].metal;R(g,x,y,16,17,ramp[0]);R(g,x+1,y+1,14,14,ramp[3]);R(g,x+1,y+1,14,4,ramp[4]);R(g,x+1,y+1,14,1,ramp[5]);R(g,x+1,y+11,14,4,ramp[2]);for(let i=0;i<3;i++)R(g,x+4+i*4,y+5,1,8,ramp[2]);
  if(on)for(const[a,b,sx,sy]of[[x-4,y-4,1,1],[x+19,y-4,-1,1],[x-4,y+20,1,-1],[x+19,y+20,-1,-1]]){const q=(i,j,c)=>R(g,a+sx*i,b+sy*j,1,1,c);for(let i=0;i<7;i++){q(i,0,m[4]);q(0,i,m[4]);q(i,1,m[2]);q(1,i,m[2]);}q(0,0,m[0]);q(2,2,m[4]);}}
// a square of the inventory, 30 x 30: a sunk tray with an icon canvas of 24 x 24 in it; the chosen one is lit and gets gold corners
// o.rare: a gold frame with light running over it, o.t = time in ticks (leave out for a still one). o.locked: a padlock on a dark tray
const RARE=['#3a1c1c','#a86a20','#e0a838','#fce088','#fffbe0'];
// o.mythic: the frame above gold: colours run around it and a jewel sits in every corner; 'rubygold' or 'multiversal' chooses the colours
// o.lock: a small padlock on a piece you can see but not wear yet. o.fresh: a small star, earned in this run
const MYTHIC={multiversal:['#6a34c4','#a868f0','#ff68c4','#ffc0e4','#ffd060','#a8f4ff','#40c0f0','#2878d8'],rubygold:['#7c1028','#cc2038','#ff7048','#ffd060','#fffbd8','#ffd060','#e08030','#a01830']};
function mythic(g,x,y,kind,t){const C=MYTHIC[kind]||MYTHIC.multiversal,n=t,at=(p,d)=>{const s=29-d*2,q=Math.floor(p/s),e=p%s;return q===0?[d+e,d]:q===1?[29-d,d+e]:q===2?[29-d-e,29-d]:[d,29-d-e];};
  R(g,x,y,30,30,'#0a0616');for(const d of[0,1])for(let p=0;p<(29-d*2)*4;p++){const[a,b]=at(p,d);R(g,x+a,y+b,1,1,C[(((p>>2)-n+d*2)%C.length+C.length)%C.length]);}
  for(const[a,b]of[[1,1],[28,1],[1,28],[28,28]]){for(let j=-3;j<=3;j++){const w=3-Math.abs(j);R(g,x+a-w,y+b+j,w*2+1,1,'#0a0616');}for(let j=-2;j<=2;j++){const w=2-Math.abs(j);R(g,x+a-w,y+b+j,w*2+1,1,C[(1+n)%C.length]);}R(g,x+a-1,y+b,2,1,'#ffffff');R(g,x+a,y+b-1,1,1,'#ffffff');}}
function badge(g,x,y,c){R(g,x-1,y+2,9,8,c[0]);R(g,x+1,y-1,5,4,c[0]);R(g,x+2,y,3,1,c[4]);R(g,x+2,y+1,1,2,c[4]);R(g,x+4,y+1,1,2,c[3]);R(g,x,y+3,7,6,c[3]);R(g,x,y+3,7,1,c[4]);R(g,x,y+8,7,1,c[2]);R(g,x+3,y+5,1,2,c[0]);}
function star(g,x,y,t){const m=S.knight.metal,b=t;['...#...','..###..','#######','.#####.','.##.##.','.#...#.'].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')for(const[a,c]of[[-1,0],[1,0],[0,-1],[0,1]])R(g,x+i+a,y+j+c,1,1,m[0]);});['...#...','..###..','#######','.#####.','.##.##.','.#...#.'].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')R(g,x+i,y+j,1,1,b?'#ffffff':j<3?m[4]:m[3]);});}
function slot(g,cls,x,y,img,on,down,o){o=o||{};const beat=o.mythic&&o.t!==undefined?(o.t>>1)%8:0,blink=o.fresh&&o.t!==undefined&&(o.t>>2)%4===0; // a lit frame goes through 8 pictures, the star through 2
  once(g,['s',cls,!!on,!!down,!!o.rare,o.mythic,!!o.locked,beat].join('|'),x-4,y-4,38,38,q=>square(q,cls,4,4,on,down,{...o,beat}));if(o.locked)return;
  if(img)g.drawImage(img,x+3,y+3+(down?1:0));else once(g,'none|'+cls,x,y,30,30,q=>{for(let i=0;i<10;i++)R(q,10+i,19-i,2,1,S[cls].metal[4]);});
  if(o.lock)once(g,'lock|'+cls,x+16,y+14,16,16,q=>badge(q,4,4,S[cls].metal));if(o.fresh)once(g,'star|'+blink,x+16,y,16,16,q=>star(q,4,3,blink));
  if((o.rare||o.mythic)&&o.t!==undefined)shine(g,x,y,o.t,(o.rare?RARE:S[cls].metal)[4]);if(on)corners(g,cls,x,y);}
function square(g,cls,x,y,on,down,o){if(o.mythic){mythic(g,x,y,o.mythic,o.beat);R(g,x+2,y+2,26,26,S[cls].tray[on?1:0]);R(g,x+2,y+2,26,1,'#0a0616');for(const[a,b]of[[2,2],[27,2],[2,27],[27,27]])R(g,x+a,y+b,1,1,'#ffffff');}const m=S[cls].metal,f=S[cls].field,u=o.rare?RARE:m;if(!o.mythic){R(g,x+1,y,28,30,u[0]);R(g,x,y+1,30,28,u[0]);
  R(g,x+1,y+1,28,28,o.rare?u[2]:on?m[2]:o.locked?m[0]:m[1]);R(g,x+2,y+2,26,26,o.locked?f[2]:S[cls].tray[on?1:0]);R(g,x+2,y+2,26,2,o.locked?m[0]:f[on?0:2]);R(g,x+3,y+28,24,1,o.rare?u[1]:o.locked?m[1]:on?m[3]:m[2]);}
  if(o.rare){R(g,x+1,y+1,28,1,u[3]);R(g,x+1,y+1,1,28,u[3]);R(g,x+2,y+2,26,1,u[1]);R(g,x+2,y+2,1,26,u[1]);R(g,x+27,y+2,1,26,u[2]);R(g,x+2,y+27,26,1,u[2]);}
  if(o.locked){const X=x+10,Y=y+9,c=[m[0],m[1],m[2]];R(g,X+2,Y,6,1,c[2]);R(g,X+1,Y+1,2,5,c[2]);R(g,X+7,Y+1,2,5,c[1]);R(g,X,Y+5,10,8,c[1]);R(g,X,Y+5,10,1,c[2]);R(g,X,Y+6,1,6,c[2]);R(g,X+4,Y+7,2,2,f[2]);R(g,X+4,Y+9,2,2,f[2]);return;}}
// light that runs over a rare square, and the gold corners of the chosen one
function shine(g,x,y,t,glint){const k=t%30;if(k<14)for(let j=1;j<29;j++)for(const[a,w,c]of[[0,4,'rgba(255,251,224,.62)'],[6,1,'rgba(255,251,224,.62)']]){const l=Math.max(1,k*4-8+a-(j>>1)),e=Math.min(29,k*4-8+a+w-(j>>1));if(e>l)R(g,x+l,y+j,e-l,1,c);}
    const n=(t>>1)%16,[a,b]=n<8?[x+26,y+3]:[x+3,y+26],z=n%8;if(z<4){const q=z===1||z===2?2:1;R(g,a-q,b,q*2+1,1,glint);R(g,a,b-q,1,q*2+1,glint);}}
function corners(g,cls,x,y){const m=S[cls].metal;for(const[a,b,sx,sy]of[[x-1,y-1,1,1],[x+30,y-1,-1,1],[x-1,y+30,1,-1],[x+30,y+30,-1,-1]]){const q=(i,j,c)=>R(g,a+sx*i,b+sy*j,1,1,c);for(let i=0;i<8;i++){q(i,0,m[4]);q(0,i,m[4]);q(i,1,m[2]);q(1,i,m[2]);}q(0,0,m[0]);}}
// scroll bar: at and size go from 0 to 1
function bar(g,cls,x,y,h,at,size){const m=S[cls].metal,t=Math.max(12,Math.round(h*size)),q=y+Math.round((h-t)*at);R(g,x+1,y,3,h,S[cls].field[2]);R(g,x,q,5,t,m[0]);R(g,x+1,q+1,3,t-2,m[2]);R(g,x+1,q+1,2,t-3,m[3]);R(g,x+1,q+1,1,3,m[4]);}
// ---- letters that glow: hard rings of light around them, stepping through six tones
const GLOW={ // tone: letters from dark to bright; halo: ring colour; beat: length of one pulse in ticks (12 a second)
  beast:{name:'Beast mode',tone:['#d83c30','#de4234','#e44838','#ea503c','#f05840','#f66248'],halo:'255,48,32',beat:26,low:.3},
  grinding:{name:'Grinding',tone:['#d89834','#dc9e38','#e2a63c','#e8ae42','#eeb648','#f4c050'],halo:'240,150,40',beat:40,low:.3},
  chill:{name:'Chill',tone:['#78bccc','#7ec2d2','#86c8d6','#8eceda','#96d4de','#a0dae2'],halo:'70,170,210',beat:56,low:.3}};
const glows=new Map();
function glow(c,kind,cx,y,font,t,shift){const G=GLOW[kind],n=t===undefined?3:Math.round((.5-.5*Math.cos(((t+(shift||0))%G.beat)/G.beat*2*Math.PI))*5),k=kind+font+n,w=width(G.name,font),P=7;
  if(!glows.has(k)){const mk=()=>{const e=document.createElement('canvas');e.width=w+P*2;e.height=34;return e;},out=mk(),o=out.getContext('2d'),m=mk();text(m.getContext('2d'),P,24,G.name,font,`rgb(${G.halo})`);
    const amount=G.low+(1-G.low)*n/5;for(const[r,a]of[[3,.10],[2,.16],[1,.30]]){const e=mk(),q=e.getContext('2d');for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+1)q.drawImage(m,i,j);o.globalAlpha=a*amount;o.drawImage(e,0,0);}
    o.globalAlpha=1;text(o,P,24,G.name,font,G.tone[n],'#1c0c14');glows.set(k,out);}
  c.drawImage(glows.get(k),Math.round(cx-w/2)-P,y-24);}
// a wide tray for an option with words in it, 27 high if h is left out; the chosen one is lit and gets gold corners
function row(g,cls,x,y,w,on,down,h){h=h||27;once(g,['r',cls,w,h,!!on,!!down].join('|'),x-2,y-2,w+4,h+4,q=>tray(q,cls,2,2,w,on,down,h));}
function tray(g,cls,x,y,w,on,down,h){const m=S[cls].metal,f=S[cls].field;R(g,x+1,y,w-2,h,m[0]);R(g,x,y+1,w,h-2,m[0]);R(g,x+1,y+1,w-2,h-2,on?m[2]:m[1]);R(g,x+2,y+2,w-4,h-4,on?f[2]:f[1]);R(g,x+2,y+2,w-4,down?3:2,m[0]);
  if(on)for(const[a,b,sx,sy]of[[x-1,y-1,1,1],[x+w,y-1,-1,1],[x-1,y+h,1,-1],[x+w,y+h,-1,-1]]){const q=(i,j,c)=>R(g,a+sx*i,b+sy*j,1,1,c);for(let i=0;i<8;i++){q(i,0,m[4]);q(0,i,m[4]);q(i,1,m[2]);q(1,i,m[2]);}q(0,0,m[0]);}}
// ---- the picture is always an upright phone; on a wider window it stands in the middle. Sizes in real pixels in, art pixels out
function phone(dw,dh){const beside=dw>dh*.75;let Z=beside?Math.max(1,Math.ceil(dh/480),Math.floor(dh/330)):Math.max(1,Math.ceil(dw/480),Math.ceil(dh/480),Math.min(Math.floor(dw/180),Math.floor(dh/300)));
  const H=Math.min(480,Math.ceil(dh/Z));return{Z,H,W:beside?Math.min(215,Math.max(180,Math.round(H*.56)),Math.ceil(dw/Z)):Math.min(480,Math.ceil(dw/Z)),beside};}
// what is beside it: the plain dark pattern on the page and a thin brass line along the picture. u = css pixels per art pixel
function around(page,picture,u,beside){if(!beside){page.style.backgroundImage=picture.style.boxShadow='';return;}
  const c=field(0,'none',48,48);page.style.background=`#191824 url(${c.toDataURL()}) center/${48*u}px ${48*u}px`;page.style.imageRendering='pixelated';const m=S.none.metal;
  picture.style.boxShadow=`0 0 0 ${u}px ${m[0]},0 0 0 ${2*u}px ${m[3]},0 0 0 ${3*u}px ${m[1]},0 0 0 ${4*u}px ${m[0]}`;}
// ---- small icons for buttons and pop-ups, 24 x 24 canvases that fit a slot: Frames.icon('bag')
const HIDE=['#2a141a','#5c3222','#8c5430','#b87c44','#e0ac68','#f8d898'],BRASS=['#3a1c1c','#7c4a22','#c08434','#f0c868','#fff0b8','#fffbe0'],PAPER=['#3c2420','#8c6844','#c8a870','#e8d09c','#f8ecc8','#fffbe8'],IRON=['#14172b','#3c4860','#6c7c90','#a0b4b8','#d8e4d8','#ffffff'],WAX=['#3c0e1c','#7a1b2b','#b03030','#d8503c','#f49070','#ffd0b0'];
// a shape in one material: is(x,y) says where it is, lit from the top left by tone(x,y) from 0 to 1, with a dark outline of its own
function part(g,C,is,tone){const at=(x,y)=>x>=0&&y>=0&&x<24&&y<24&&is(x,y);for(let y=-1;y<25;y++)for(let x=-1;x<25;x++){if(at(x,y)){const v=tone?tone(x,y):.5;R(g,x,y,1,1,C[1+Math.max(0,Math.min(4,Math.floor(v*5)))]);}else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))R(g,x,y,1,1,C[0]);}}
const inBox=(a,b,c,d,r)=>(x,y)=>x>=a&&x<=c&&y>=b&&y<=d&&!(r&&(x-a+y-b<r||c-x+y-b<r||x-a+d-y<r||c-x+d-y<r)),round=(cx,cy,r)=>(x,y)=>Math.hypot(x-cx,y-cy)<=r,slope=(a,b,c,d)=>(x,y)=>1-((x-a)/(c-a)*.35+(y-b)/(d-b)*.75);
const DRAW={
  bag(g){part(g,HIDE,(x,y)=>x>=2&&x<=21&&y>=12&&y<=19&&(x<=4||x>=19)&&!(y<13&&(x===2||x===21)),(x,y)=>x<12?.75-(y-12)*.06:.4-(y-12)*.03);part(g,HIDE,inBox(4,6,19,21,2),(x,y)=>.86-(x/23*.35+(y-6)/15*.5));part(g,WAX,inBox(3,2,20,6,1),(x,y)=>y<3?.95:y<5?.65:.3);R(g,3,4,1,1,WAX[5]);
    part(g,HIDE,(x,y)=>x>=4&&x<=19&&y>=7&&y<=13-(x<6||x>17?1:0),(x,y)=>1.0-(x/23*.35+(y-7)/9*.35));part(g,HIDE,inBox(7,15,16,20,1),(x,y)=>.8-(x-7)/20-(y-15)/14);for(const x of[7,15]){R(g,x,2,2,12,HIDE[1]);R(g,x-1,12,4,4,BRASS[0]);R(g,x,12,2,3,BRASS[3]);R(g,x,12,1,1,BRASS[5]);}},
  scroll(g){part(g,PAPER,inBox(5,4,18,19),(x,y)=>x<7?.9:x>16?.45:.72);for(const[y,w]of[[8,9],[11,7],[14,9]])R(g,7,y,w,1,PAPER[1]);for(const y of[2,18]){part(g,PAPER,inBox(3,y,20,y+3,1),(x,q)=>q===y?.95:q===y+3?.25:.6);part(g,HIDE,inBox(1,y+1,2,y+2),()=>.55);part(g,HIDE,inBox(21,y+1,22,y+2),()=>.35);}part(g,WAX,round(15.5,15,2.6),slope(13,12,18,19));R(g,15,14,1,1,WAX[5]);},
  settings(g){part(g,IRON,(x,y)=>{const X=x-11.5,Y=y-11.5,d=Math.hypot(X,Y),a=Math.atan2(Y,X);return d>3.4&&(d<=7.4||d<=10.6&&Math.cos(a*8)>.15);},(x,y)=>.95-((x+y*1.4)/56)*1.0);const h=round(11.5,11.5,5.2);for(let y=0;y<24;y++)for(let x=0;x<24;x++)if(h(x,y)&&!round(11.5,11.5,4.4)(x,y))R(g,x,y,1,1,IRON[1]);},
  trophy(g){part(g,BRASS,(x,y)=>{const d=Math.hypot((Math.abs(x-11.5)-7)*1.0,(y-7)*.95);return d<=3.6&&d>1.9&&Math.abs(x-11.5)>6;},()=>.4);part(g,BRASS,(x,y)=>y>=2&&y<=13&&Math.abs(x-11.5)<=(y<4?7.5:y<8?6.5:6.5-(y-7)*.85),(x,y)=>x<8?.85:x<11?.95:x<15?.55:.25);part(g,BRASS,inBox(10,14,13,17),x=>x<12?.6:.25);part(g,HIDE,inBox(6,18,17,21,1),(x,y)=>y<19?.8:.4);R(g,8,2,8,1,BRASS[1]);R(g,8,5,1,4,BRASS[5]);},
  help(g){part(g,WAX,round(11.5,11.5,9.6),slope(1,1,23,23));const Q=['.####.','##..##','....##','...##.','..##..','..##..','......','..##..','..##..'];for(const[d,c]of[[1,WAX[0]],[0,'#fff6dc']])Q.forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]==='#')R(g,9+i+d,7+j+d,1,1,c);});},
  sound(g){horn(g);for(const[r,n]of[[4,3],[7,5]])for(let j=-n;j<=n;j++)R(g,14+Math.round(Math.sqrt(r*r*1.3-j*j*.8)),11+j,2,1,BRASS[3]);},
  mute(g){horn(g);for(let i=0;i<7;i++)for(const y of[8+i,14-i]){R(g,15+i,y,2,2,WAX[0]);}for(let i=0;i<7;i++)for(const y of[8+i,14-i])R(g,15+i,y,2,1,WAX[3]);}};
function horn(g){part(g,BRASS,(x,y)=>x>=2&&x<=12&&Math.abs(y-11)<=(x<7?3:3+(x-6)*.95),slope(1,2,14,22));}
const icon=name=>made('icon-'+name,24,24,DRAW[name]);
// ---- a pop-up window. title = the words on its top edge; o.age = ticks since it opened, so it unfolds (leave out = open). Gives back the free space inside it,
// or null while it unfolds. veil = the dark cloth over everything behind it. The round button that closes it is drawn by closer
const veil=(g,W,H)=>{for(let y=0;y<H;y++)if(y&1)R(g,0,y,W,1,'rgba(12,8,20,.72)');else R(g,0,y,W,1,'rgba(12,8,20,.56)');};
function popup(g,cls,x,y,w,h,title,o){const step=o?.age===undefined?3:Math.min(3,o.age),H=[.25,.65,1.04,1][step],hh=Math.round(h*H),yy=Math.round(y+(h-hh)/2),m=S[cls].metal,f=S[cls].field;
  R(g,x+2,yy+4,w,hh,'rgba(10,6,16,.5)');R(g,x+1,yy,w-2,hh,m[0]);R(g,x,yy+1,w,hh-2,m[0]);R(g,x+1,yy+1,w-2,hh-2,m[2]);R(g,x+1,yy+1,w-2,1,m[4]);R(g,x+1,yy+1,1,hh-2,m[3]);R(g,x+1,yy+hh-2,w-2,1,m[1]);R(g,x+w-2,yy+1,1,hh-2,m[1]);R(g,x+3,yy+3,w-6,hh-6,m[0]);
  if(hh>12)g.drawImage(field(0,cls,w-8,h-8),0,0,w-8,hh-8,x+4,yy+4,w-8,hh-8);
  for(const[a,b]of[[x,yy],[x+w-7,yy],[x,yy+hh-7],[x+w-7,yy+hh-7]]){R(g,a,b,7,7,m[0]);R(g,a+1,b+1,5,5,m[2]);R(g,a+1,b+1,5,1,m[4]);R(g,a+1,b+1,1,5,m[3]);R(g,a+2,b+2,3,3,m[0]);R(g,a+2,b+2,2,2,S[cls].key[3]);}
  if(step<2)return null;if(title){const sw=Math.min(w-12,Math.max(110,width(title,'sign')+60));g.drawImage(sign(cls,sw,title),x+((w-sw)>>1),yy-14);}
  return{x:x+10,y:yy+(title?22:12),w:w-20,h:hh-(title?32:22)};}
// 17 x 17, for the corner of a window
function closer(g,cls,x,y,down){once(g,'x|'+cls+!!down,x,y,17,18,q=>{const k=S[cls].key,m=S[cls].metal,d=down?1:0,b=inBox(1,1,15,15,2);for(let j=0;j<17;j++)for(let i=0;i<17;i++)if(inBox(0,0,16,16,3)(i,j))R(q,i,j+d,1,1,m[0]);for(let j=0;j<17;j++)for(let i=0;i<17;i++)if(b(i,j))R(q,i,j+d,1,1,j<2?m[4]:j>14||i>14||i<2?m[2]:j<7?'#c83c38':j<12?'#a82834':'#80202c');for(let i=0;i<7;i++)for(const y0 of[5+i,11-i]){R(q,5+i,y0+d,1,2,'#fff6dc');}});}
// the logo (184 x 92) over a picture whose art pixels are Z real pixels = u css pixels big, from art row y on: full size where there is room, else in smaller whole pixels
function logo(img,Z,u,W,y,room){const n=Math.max(1,Math.floor(Z*Math.min(1,(W-4)/184,room/92)));img.style.width=184*n*u/Z+'px';img.style.top=Math.round((y+Math.max(0,room-92*n/Z)/2)*Z)*u/Z+'px';}
root.Frames={logo,wrap,icon,veil,popup,closer,phone,around,GLOW,glow,row,slot,bar,WORLD:S,SIGN_H,field,trim,sign,board,arrow,chip,text,middle,width,letters:j=>{LET=j;}};
})(window);
