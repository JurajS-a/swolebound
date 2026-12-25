/* Small drawings of the day screen: the week as seven bars, tent, hourglass, candle, barbell. All on the art's pixel grid. */
(function(){
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);},K='#1c1020';
const GREEN=['#1c6834','#34a048','#8ce078'],GOLD=['#7c4a22','#c08434','#f0c868','#fff0b8'],BLUE=['#2c3c64','#4c6c9c','#7ca4c4','#c8e0e4'],RED=['#2c1220','#4c1c2c','#7a2a34'],IRON=['#16161f','#2c2e3c','#484c5c','#6c7480','#9ca4a4','#d4d4c0'];
const TICK=['......#','.....##','#...##.','##.##..','.###...','..#....'],MOON=['.###...','###....','##.....','##...#.','######.','.####..'];
const glyph=(g,a,x,y,c)=>a.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')R(g,x+i,y+j,1,1,c);});
// state: trained, rest, missed, open (today, nothing yet), future. Every one has its own shape, not only its own colour
function bar(g,x,y,w,state,now,t){const h=12,on=now&&((t>>2)&3)<2;
  R(g,x+1,y-1,w-2,h+2,K);R(g,x-1,y+1,w+2,h-2,K);R(g,x,y,w,h,K);
  if(state==='trained'){R(g,x+1,y+1,w-2,h-2,GREEN[1]);R(g,x+1,y+1,w-2,2,GREEN[2]);R(g,x+1,y+h-3,w-2,2,GREEN[0]);const X=x+((w-7)>>1);glyph(g,TICK,X,y+3,'#f4ffe0');}
  else if(state==='rest'){R(g,x+1,y+1,w-2,h-2,BLUE[1]);R(g,x+1,y+1,w-2,1,BLUE[2]);R(g,x+1,y+h-3,w-2,2,BLUE[0]);glyph(g,MOON,x+((w-6)>>1),y+3,BLUE[3]);}
  else if(state==='missed'){R(g,x+1,y+1,w-2,h-2,RED[1]);R(g,x+1,y+1,w-2,1,RED[2]);R(g,x+1,y+h-2,w-2,1,RED[0]);const X=x+(w>>1);[2,1,2,1,0,-1,0,1,0,-1,-2,-1].forEach((d,j)=>{R(g,X+d-1,y+j,3,1,K);if(j>0&&j<h-1){R(g,X+d-2,y+j,1,1,'#c0504c');}});}
  else if(state==='open'){const c=on?GOLD[3]:GOLD[2];R(g,x+1,y+1,w-2,h-2,c);R(g,x+2,y+2,w-4,h-4,'#241a2c');}
  else{R(g,x+1,y+1,w-2,h-2,'#4a4458');R(g,x+2,y+2,w-4,h-4,'#282234');}
  if(now){const X=x+(w>>1),Y=y+h+2+(on?1:0);R(g,X-4,Y+2,9,3,K);R(g,X-2,Y,5,2,K);R(g,X-1,Y-1,3,1,K);R(g,X-3,Y+2,7,2,GOLD[2]);R(g,X-1,Y,3,2,GOLD[3]);}}
const PIC={
 tent:[['#1c1020','#6c3830','#a85c40','#d49468','#f4cc98'],['...........00...........','..........0440..........','..........0430..........','.........044320.........','.........043320.........','........04433220........','........04432220........','.......0443332220.......','.......0443002220.......','......044330022220......','......044320002220......','.....04433200022220.....','.....04433200002220.....','....0443320000022220....','....0443320000002220....','...044332000000022220...','...044332000000002220...','..04433200000000022220..','..04433200000000002220..','.0443332000000000022220.','000000000000000000000000']],
 glass:[['#1c1020','#a86a20','#e0a838','#fce088','#dff0ec','#7c9cac'],['0000000000','0333333220','0000000000','.05...450.','.05333450.','.05333450.','..053450..','...0340...','...0530...','..054350..','.05.3.450.','.05333450.','0000000000','0333333220','0000000000']],
 sun:[['#1c1020','#e08030','#f8b840','#fff0a0'],['....000....','..00.0.00..','...00000...','.0033322000','0.03333220.','00033322200','0.03322210.','.0002221000','...00000...','..00.0.00..','....000....']]};
const made=new Map();
function pic(n){if(!made.has(n)){const[P,r]=PIC[n],c=document.createElement('canvas');c.width=n==='tent'?24:r[0].length;c.height=n==='tent'?24:r.length;const g=c.getContext('2d'),o=n==='tent'?2:0;r.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!=='.')R(g,i,j+o,1,1,P[s[i]]);});made.set(n,c);}return made.get(n);}
// a candle that burns down with the day: left = 1 in the morning, 0 at midnight
function candle(g,x,y,left,t){const h=Math.max(4,Math.round(30*left)),f=(t>>1)%3;R(g,x-2,y-5,16,6,K);R(g,x-1,y-4,14,4,GOLD[1]);R(g,x-1,y-4,14,1,GOLD[3]);R(g,x+1,y-5-h,10,h+1,K);R(g,x+2,y-4-h,8,h,'#e8d8b0');R(g,x+2,y-4-h,3,h,'#fff8dc');R(g,x+8,y-4-h,2,h,'#b89868');R(g,x+2,y-4-h,1,Math.min(h,7),'#fffdf0');
  const Y=y-6-h;R(g,x+5,Y-1,2,3,K);R(g,x+3,Y-7,6,6,'#e07028');R(g,x+4+(f===1?1:0),Y-10,3,4,'#e07028');R(g,x+4,Y-6,4,5,'#fcc850');R(g,x+5,Y-(f===2?8:7),2,6,'#fffbd0');}
// plates seen from the side, as they sit on a bar: size 0 to 1, gold = a record
function plate(g,x,cy,w,size,gold,hot){const h=Math.round(20+size*36),P=gold?['#3a1c1c','#a86a20','#e0a838','#fce088','#fffbe0']:[IRON[0],IRON[2],IRON[3],IRON[4],IRON[5]],y=cy-(h>>1);R(g,x,y+1,w,h-2,P[0]);R(g,x+1,y,w-2,h,P[0]);R(g,x+1,y+1,w-2,h-2,P[2]);R(g,x+1,y+1,2,h-2,P[3]);R(g,x+w-3,y+1,2,h-2,P[1]);R(g,x+1,y+1,w-2,3,P[4]);R(g,x+1,y+h-4,w-2,3,P[1]);if(!gold){R(g,x+1,cy-3,w-2,6,'#a83030');R(g,x+1,cy-3,w-2,1,'#e07058');}if(hot){R(g,x+1,y+1,w-2,1,'#ffffff');}return h;}
function shaft(g,x0,x1,cy){R(g,x0,cy-2,x1-x0,5,K);R(g,x0+1,cy-1,x1-x0-2,3,IRON[4]);R(g,x0+1,cy-1,x1-x0-2,1,'#f3f4e0');R(g,x0+1,cy+1,x1-x0-2,1,IRON[3]);}
// a plate from the front for lists
function disc(g,cx,cy,size,gold){const r=5+Math.round(size*6),P=gold?['#3a1c1c','#a86a20','#e0a838','#fce088']:[IRON[0],IRON[2],IRON[3],IRON[4]];const o=(q,c,dy=0)=>{g.fillStyle=c;for(let j=-q;j<=q;j++){const s=Math.floor(Math.sqrt((q+.4)**2-j*j));g.fillRect(cx-s,cy+j+dy,s*2+1,1);}};o(r,P[0]);o(r-1,P[2]);for(let a=-r+2;a<0;a++)R(g,cx-Math.round(Math.sqrt((r-1)**2-a*a))+1,cy+a,1,1,P[3]);o(Math.max(2,r-4),P[1]);o(2,P[0]);R(g,cx-1,cy-1,2,2,P[3]);}
window.DayArt={R,bar,pic,candle,plate,shaft,disc,GOLD,BLUE,IRON,K};
})();
