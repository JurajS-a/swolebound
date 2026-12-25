/* SwoleBound: the main screen, past battles and the page of one finished week (juraj chose this look, design A, 24 Dec 2026).
   Three screens of the game (see game/SCREENS.md): SwoleScreens.home, .past and .week {id}. All data comes from game.rules.state().
   Scene, hero and interface are one picture on one pixel grid. Real, invisible buttons lie on top, and a real, invisible scroller,
   so touch, keyboard and screen readers work. */
{
const F=Frames,S=window.SwoleScreens=window.SwoleScreens||{};
const SHADE='rgba(16,14,28,.62)';
const VIEW={px:6.35,W:150,H:160,yaw:24},DOCK=30,STRIP=92,NAME='<b>S</b>WOLE<b>B</b>OUND';
const CSS=`.hub{position:absolute;inset:0;overflow:hidden;background:#10101a;user-select:none;-webkit-user-select:none}
.hub canvas,.hub .hits,.hub .frame{position:absolute;top:0;left:50%;transform:translateX(-50%)}
.hub canvas{image-rendering:pixelated}.hub .hits,.hub .frame{pointer-events:none}
.hub .roll{position:absolute;pointer-events:auto;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none}.hub .roll::-webkit-scrollbar{display:none}.hub .cells{position:relative}
.hub button{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hub button:focus-visible{outline:2px solid #fff6dc;outline-offset:1px}
.hub .say{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}
.hub .logo{position:absolute;left:50%;transform:translateX(-50%);margin:0;pointer-events:none;container-type:inline-size;font-family:"Grenze Logo",Georgia,serif;font-weight:900}
.hub .word{position:relative;display:block;width:max-content;margin:0 auto;padding:.1em .1em .14em;font-size:13.7cqw;line-height:.85;letter-spacing:.012em;white-space:nowrap}.hub .word b{font-weight:inherit;font-size:1.5em}.hub .word span{display:block}
.hub .rim{position:absolute;inset:0;padding:inherit;color:#1e0c17;-webkit-text-stroke:.18em #1e0c17;stroke-linejoin:round;filter:drop-shadow(0 .07em 0 #1e0c17)}.hub .rim b{-webkit-text-stroke-width:.12em}
.hub .face{position:relative;color:#fbeec6}.hub .face b{color:#f4c850}
[hidden]{display:none!important}`;

// ---- words
const plural=(n,t)=>`${n} ${t}${n===1?'':'s'}`;
const at=d=>{const[y,m,k]=d.split('-').map(Number);return new Date(y,m-1,k);},MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function dates(w){const a=at(w.start),b=at(w.end);return a.getMonth()===b.getMonth()?`${a.getDate()} – ${b.getDate()} ${MON[b.getMonth()]}`:`${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]}`;}
// names of workouts and exercises are the player's own: keep to the letters the pixel font has
const plain=t=>String(t??'').replace(/[đĐøØłŁßæÆœŒ]/g,c=>({đ:'d',Đ:'D',ø:'o',Ø:'O',ł:'l',Ł:'L',ß:'ss',æ:'ae',Æ:'Ae',œ:'oe',Œ:'Oe'})[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[‘`´]/g,'’').replace(/[“”]/g,'"').replace(/—/g,'–').replace(/[^\x20-\x7e’–…]+/g,' ').replace(/\s+/g,' ').trim();
function fit(t,w){t=plain(t);if(F.width(t,'text')<=w)return t;while(t&&F.width(t+'…','text')>w)t=t.slice(0,-1).trimEnd();return t+'…';}
// what the player picked after a won week: a title and a victory pose, both optional
const posed=(w,view)=>{const c=w.pose&&!fresh(w)&&PixelChar.CLIPS?.[w.pose];return c?{...view,pose:w.pose,plant:false,frame:c.still??c.frames-1,W:Math.round(view.px*38),H:Math.round(view.px*31.5)}:view;}; // raised weapons need the wider picture
const far=(m,unit)=>unit==='lbs'?`${(m/1609.344).toFixed(1)} mi`:m<1000?`${Math.round(m)} m`:`${(m/1000).toFixed(1)} km`;
const won=w=>w.fight.outcome==='won',fresh=w=>w.fight.watched===false; // fresh: the week settled itself and its battle has not been played yet, so nothing here gives the result away
// finished weeks, newest first; a week that is fought but still on its last day counts as finished
const finished=s=>s.week?.fight.outcome&&!s.past.some(w=>w.id===s.week.id)?[s.week,...s.past]:s.past;

// ---- the logo's font (Grenze, see /logo) and the bosses' pictures, once for the whole game
let logo=null;const loadLogo=game=>logo||(logo=new FontFace('Grenze Logo',`url(${game.url('grenze-900.woff2')})`,{weight:'900'}).load().then(f=>{document.fonts.add(f);}).catch(()=>{logo=null;}));
const image=src=>new Promise(ok=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>ok(null);m.src=src;}),bosses=new Map();
function bossOf(id,pose){const k=id+'/'+pose;if(!bosses.has(k))bosses.set(k,(async()=>{try{const a=await fetch(`bosses/${id}/boss.json`);if(!a.ok)throw 0;const all=await a.json(),j=all[pose],m=await image(`bosses/${id}/${j.src}`);if(!m)throw 0;return{...j,at:all.at,m,shadow:j.shade?await image(`bosses/${id}/${j.shade}`):null};}catch{bosses.delete(k);return null;}})());return bosses.get(k);} // null while a boss is not drawn
// where hero and beaten boss go in a picture w wide: hero left, boss right, both on one ground line. A pose with wide arms moves the hero in,
// and the boss moves out until nothing of the two overlaps
const FRONT=3; // a lying body has depth: its front edge is this much nearer than the hero's feet
const solid=m=>{const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const q=c.getContext('2d');q.drawImage(m,0,0);const d=q.getImageData(0,0,c.width,c.height).data;return(x,y)=>x>=0&&y>=0&&x<c.width&&y<c.height&&d[(y*c.width+x)*4+3]>0;};
function beside(hero,b,w){const h=solid(hero),o=solid(b.m),mid=hero.width>>1,feet=hero.height-7,[x0,y0,x1,y1]=b.box;let l=0;while(l<mid&&!Array.from({length:hero.height},(_,y)=>h(l,y)).some(Boolean))l++;
  const hx=Math.max(Math.round(w*.21),mid-l+1);let bx=w-5-x1;const hit=()=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(o(x,y)&&(h(bx+x-hx+mid,y-b.ground+feet+FRONT)||h(bx+x-hx+mid-1,y-b.ground+feet+FRONT)))return true;return false;};
  for(let i=0;i<20&&hit();i++)bx++;return{hx,bx};}
// ---- the loud look shared with the day screen and the fight: big slanted words and slabs (Big), week bars (DayArt), muscle pictures
const K='#1c1020',INK='#1c1826',PALE='#fff6dc',SOFT='#b8a890',CREAM=['#fffbe8','#fff0c0','#fcd890'],TILT=-7,MUSCLE={};let kit=null;
const script=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=no;document.head.append(e);});
function loadKit(game){return kit||(kit=(async()=>{const[pics]=await Promise.all([image(game.url('muscles.png')),window.DayArt||script(game.url('art.js')),new FontFace('GrenzeBig',`url(${game.url('grenze-900.woff2')})`,{weight:'900'}).load().then(f=>document.fonts.add(f))]);
  PixelChar.MUSCLES.forEach((m,i)=>{const c=MUSCLE[m]=document.createElement('canvas');c.width=c.height=24;c.getContext('2d').drawImage(pics,i*24,0,24,24,0,0,24,24);});})().catch(e=>{kit=null;throw e;}));}
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);},wid=s=>F.width(s,'text'),ink=(g,s,x,y,col)=>F.text(g,x,y,s,'text',col||PALE,K),middle=(g,s,x,y,col)=>F.middle(g,x,y,s,'text',col||PALE,K);
const art=(g,rows,x,y,P)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(P[r[i]])R(g,x+i,y+j,1,1,P[r[i]]);});
const FLAME=['...0....','..010...','..0110..','.01210..','.012210.','01223210','01233210','01233210','.012210.','..0000..'],SKULL=['.0000000.','011111110','011111110','010010010','010010010','011101110','.0111110.','.0101010.','.0000000.'],TAG=['111..111.','1.1..1.1.','111..11..','1....1.1.','1....1.1.'];
const LEVEL={chill:1,grinding:2,beast:3},HOT={chill:'#8cc8dc',grinding:'#f0b048',beast:'#f06848'};
// how hard the week was: one, two or three flames
const flames=(g,x,y,type)=>{for(let i=0;i<3;i++)art(g,FLAME,x+i*9,y,i<LEVEL[type]?{0:K,1:'#d8402c',2:'#f89838',3:'#fff0a0'}:{0:K,1:'#3a3040',2:'#3a3040',3:'#3a3040'});};
function difficulty(g,right,y,type){const n=F.GLOW[type].name,w=wid(n)+41,x=right-w;R(g,x+1,y,w-2,17,K);R(g,x,y+1,w,15,K);R(g,x+1,y+1,w-2,15,'#2a2030');flames(g,x+5,y+3,type);ink(g,n,x+37,y+13,HOT[type]);}
// a record: a small gold tag that says PR
const record=(g,x,y)=>{R(g,x,y,13,11,K);R(g,x+1,y+1,11,9,'#f0c050');R(g,x+1,y+1,11,1,'#fff0b8');R(g,x+1,y+9,11,1,'#b87820');art(g,TAG,x+3,y+3,{1:'#3c1c0c'});};
function muscle(g,x,y,m){R(g,x-1,y-1,26,26,K);R(g,x,y,24,24,'#c08434');R(g,x+1,y+1,22,22,'#2c1420');g.drawImage(MUSCLE[m],0,0,24,24,x+1,y+1,22,22);R(g,x,y,24,1,'#f0c868');}
function fitWord(t,w,size,o){let p;do p=Big.word(plain(t),{...o,size});while(p.width>w&&--size>9);return p;} // the biggest that fits
// how the week ended, as one word
const ending=w=>fresh(w)?{t:'New battle',fill:CREAM,drop:'#7a1b2b'}:won(w)?{t:'Victory',fill:CREAM,drop:'#8c5414'}:{t:'Defeat',fill:['#e8dce0','#c4b0bc','#988498'],drop:'#4c1428'};
const shout=(w,size,room)=>{const e=ending(w);return fitWord(e.t,room,size,{tilt:TILT,fill:e.fill,edge:K,line:2,drop:e.drop,depth:size>40?4:3});};
// the player's plate: the name in a metal frame, the title of that week on a red ribbon
function plate(g,cls,who,t,x,y,W){const m=F.WORLD[cls].metal;let nw=0;if(who){who=fit(who,t?W*.42:W-24);nw=wid(who)+13;R(g,x+1,y,nw-2,19,K);R(g,x,y+1,nw,17,K);R(g,x+1,y+1,nw-2,17,m[2]);R(g,x+1,y+1,nw-2,1,m[4]);R(g,x+3,y+3,nw-6,13,F.WORLD[cls].field[2]);middle(g,who,x+(nw>>1),y+14);}
  if(t){const p=fitWord(t,W-x-nw-22,20,{tilt:0,fill:'#fff0c8'}),tx=x+Math.max(0,nw-1),tw=Math.min(p.width+17,W-tx-4);for(let i=0;i<16;i++){const n=Math.round(4-Math.abs(7.5-i)/2);R(g,tx,y+1+i,tw-n,1,i===0||i===15?K:'#8c2430');R(g,tx+tw-n,y+1+i,1,1,K);}R(g,tx,y+2,tw-5,1,'#c84848');g.save();g.beginPath();g.rect(tx,y,tw-5,18);g.clip();g.drawImage(p,tx+5,y+10-(p.height>>1));g.restore();}}
const kilos=(kg,unit)=>window.Rules.weight(Math.round(kg),unit).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const kept=new Map(); // the strips of past battles, kept while the game is open

function screen(page){return async function open(root,game,params={}){
  const ac=new AbortController(),on=(e,k,f,o)=>e.addEventListener(k,f,{signal:ac.signal,...o});
  root.innerHTML=`<style>${CSS}</style><div class="hub"><canvas role="img"></canvas><h1 class="logo" hidden role="img" aria-label="SwoleBound"><span class="word" aria-hidden="true"><span class="rim">${NAME}</span><span class="face">${NAME}</span></span></h1><div class="frame"><div class="roll" hidden tabindex="-1"><div class="cells"></div></div></div><div class="hits"></div><p class="say" aria-live="polite"></p></div>`;
  const q=k=>root.querySelector(k),box=q('.hub'),out=q('canvas'),title=q('h1'),frame=q('.frame'),roll=q('.roll'),cells=q('.cells'),hits=q('.hits');
  const oc=out.getContext('2d'),cv=document.createElement('canvas'),g=cv.getContext('2d'),bg=document.createElement('canvas'),play=Object.create(ScenePlayer.prototype);
  const state=game.rules.state(),past=finished(state),run=page==='week'?past.find(w=>w.id===params.id)||past[0]:null;
  let closed=false,W=195,H=332,Z=2,u=1,mid=97,clock=0,down=null,raf=0,B=[],items=[],long=0,area=null,pic=0;
  if(page==='week'&&!run)page='past';
  if(page==='week'&&fresh(run)&&S.fight){setTimeout(()=>game.go('fight',{weekId:run.id}));return()=>{};}
  const theme=page==='week'?run.cls:'knight',T0=F.WORLD[theme],t=()=>game.calm?0:clock;

  // ---- pictures: scene, mist, boss, hero
  const loadScene=async n=>{for(const k of[].concat(n))try{return await game.scene(k);}catch{}return null;}; // the first one that exists
  async function parts(w,alone,later){const view=VIEW,[sc,hero,boss]=await Promise.all([loadScene([`${w.cls}-day7`,`${w.cls}-day6`,`${w.cls}-day1`]),game.hero(w.hero,w.levels,posed(w,view),later).catch(()=>game.hero(w.hero,w.levels,view,later)),alone?null:bossOf(w.boss.id,won(w)?'beside':'stand')]);return{sc,hero,boss,w};}
  function oval(c,cx,cy,rx,ry){c.fillStyle=SHADE;for(let y=-ry;y<=ry;y++){const s=Math.round(rx*Math.sqrt(1-(y/(ry+.6))**2));c.fillRect(cx-s,cy+y,s*2,1);}}
  function world(c,w,h,sc,hx,fy,k){const p=play.ctx=bg.getContext('2d');bg.width=w;bg.height=h;play.scene=sc;play.ox=Math.max(0,Math.min(sc.w-w,sc.feet[0]-hx));play.oy=Math.max(0,Math.min(sc.h-h,sc.feet[1]+10-fy));play.draw(k/12);
    p.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);}
  // p.boss.box = what is visible of a beaten boss: it lies on the hero's ground, right of them. A boss that won stands where it stands in the fight
  // behind and between draw something right after the scene, and right before the hero
  function battle(c,w,h,p,hx,fy,k,behind,between){const r=p.w,b=p.boss,px=VIEW.px;if(p.sc)world(c,w,h,p.sc,hx,fy,k);else{c.fillStyle=F.WORLD[r.cls].field[2];c.fillRect(0,0,w,h);}behind?.();
    if(b&&won(r)){const[x0,,x1]=b.box,x=p.spot.bx;const y=fy+FRONT-b.ground;if(b.shadow)c.drawImage(b.shadow,x,y);else oval(c,x+((x0+x1)>>1),fy,Math.round((x1-x0)*.5),3);c.drawImage(b.m,x,y);}
    else if(b){const[fx,ff]=b.foot,bx=hx+(b.at?b.at[0]-p.sc.feet[0]:84),by=fy+(b.at?b.at[1]-p.sc.feet[1]:-4);oval(c,bx,by-1,46,3);c.drawImage(b.m,bx-fx,by-ff);}
    between?.();oval(c,hx+1,fy-1,Math.round(px*4.6),3);const a=p.hero,x=hx-(a.width>>1),y=fy-a.height+7,belt=Math.round(a.height-7-9.6*px);
    if((k>>3)&1){c.drawImage(a,0,belt,a.width,a.height-belt,x,y+belt,a.width,a.height-belt);c.drawImage(a,0,0,a.width,belt,x,y+1,a.width,belt);}else c.drawImage(a,x,y);}
  const say=(T,s,cx,y,col)=>F.middle(g,cx,y,s,'text',col||T.text,T.field[2]);

  // ---- the big button of the main screen: the kit's board, 46 high, with sign letters
  function big(x,y,w,s,press){const c=T0.key,h=44,d=press?2:0,a=j=>[4,2,1,1][Math.min(j,h-1-j)]||0,b=j=>Math.round(Math.abs(j-(h-1)/2)*.75),r=(X,Y,l,k,col)=>{g.fillStyle=col;g.fillRect(X,Y,l,k);};
    if(!d)for(let j=0;j<h;j++)r(x+a(j),y+j+3,w-a(j)-b(j),1,c[0]);
    for(let j=0;j<h;j++)r(x+a(j),y+j+d,w-a(j)-b(j),1,c[0]);
    for(let j=1;j<h-1;j++){const p=Math.max(a(j),a(j-1),a(j+1))+1,e=Math.max(b(j),b(j-1),b(j+1))+1;r(x+p,y+j+d,w-p-e,1,j<3?c[4]:j<21?c[3]:j<h-4?c[2]:c[1]);r(x+p,y+j+d,1,1,j<h-4?c[4]:c[2]);}
    r(x+8,y+5+d,10,2,c[4]);F.middle(g,x+w/2-5,y+30+d,s,'sign',['#fffbe8','#fff0c0','#fcd890'],c[0]);}
  // the bar at the bottom: back, what this is, and on the page of a week the button that plays its battle again
  function dock(name){const y=H-DOCK,c=down==='back'?'#fff0b8':'#f0c868',d=down==='again'?1:0;g.drawImage(F.field(0,theme,W,DOCK),0,y);g.drawImage(F.trim(theme,W),0,y-4);for(let i=0;i<6;i++)R(g,16+i,y+15-i,1,2+i*2,c);R(g,22,y+14,8,4,c);middle(g,name,mid,y+20);
    if(page==='week'&&S.fight){R(g,W-36,y+5+d,22,20-d,K);R(g,W-35,y+6+d,20,18-d,'#8c2430');R(g,W-35,y+6+d,20,2,'#d05048');for(let i=0;i<8;i++){const n=Math.floor((7-i)/2)+1;R(g,W-28+i,y+15-n+d,1,n*2,PALE);}}}
  // a small loudspeaker, crossed out when the sound is off
  const HORN=['.....#.......','....##....#..','...###.....#.','######..#..#.','######...#..#','######...#..#','######..#..#.','...###.....#.','....##....#..','.....#.......'],MUTE=['.....#.......','....##.......','...###.......','######.#...#.','######..#.#..','######...#...','######..#.#..','...###.#...#.','....##.......','.....#.......'];
  function horn(x,y,off){const A=off?MUTE:HORN,dot=(i,j)=>A[j]?.[i]==='#';for(let j=-1;j<=A.length;j++)for(let i=-1;i<=13;i++){const near=[-1,0,1].some(a=>[-1,0,1].some(b=>dot(i+a,j+b)));if(near){g.fillStyle=dot(i,j)?T0.text:T0.field[0];g.fillRect(x+i,y+j,1,1);}}}
  // a red jewel: something new waits here
  function mark(x,y){for(let j=-4;j<=4;j++){const n=4-Math.abs(j);g.fillStyle='#1a0a14';g.fillRect(x-n,y+j,n*2+1,1);}for(let j=-3;j<=3;j++){const n=3-Math.abs(j);g.fillStyle=j<0?'#f49070':j<1?'#d8503c':'#a82834';g.fillRect(x-n,y+j,n*2+1,1);}g.fillStyle='#fff0d8';g.fillRect(x-1,y-2,1,1);}
  function boards(){for(const b of B){if(b.kind==='slot'){F.slot(g,theme,b.x,b.y,F.icon(b.icon),false,down===b.id);continue;}if(b.kind==='big')big(b.x,b.y,b.w,b.word||b.label,down===b.id);else if(b.kind==='sound'){F.board(g,theme,b.x,b.y,b.w,'',{down:down===b.id});horn(b.x+6,b.y+7+(down===b.id?1:0),game.muted);}else {F.board(g,theme,b.x,b.y,b.w,b.word||b.label,{down:down===b.id,dir:b.dir,main:b.main});if(b.jewel)mark(b.x+b.w-4,b.y+3);}}}

  // ---- main screen
  let camp=null;
  function home(){if(camp)world(g,W,H,camp,mid,H-Math.max(88,Math.min(150,Math.round(H*(S.settings?.35:.40)))),t());else{g.fillStyle=T0.field[0];g.fillRect(0,0,W,H);}boards();}
  function lead(){const w=state.week,go=(n,p)=>()=>game.go(n,p); // what the big button does now
    if(state.phase==='travel')return[`Continue day ${w.day}`,go('day')];
    if(state.phase==='boss')return w.fight.ready?['Fight the boss',go('fight',{weekId:w.id})]:[`Continue day ${w.day}`,go('day')];
    if(state.phase==='over'&&!state.canStart&&game.demoMode)return['Next day',async()=>{await game.demo.nextDay();game.go('home');}]; // the demo does not wait for tomorrow
    if(state.phase==='over'&&!state.canStart)return['See your week',go('week',{id:w.id,from:'home'})];
    return['Start the week',go('create')];}

  // ---- past battles
  // a slanted strip per week: the hero alone, the result as a word, flames and dates. Every other one is mirrored
  const rise=()=>Math.round(W*Math.tan(.12)),keyOf=(w,i)=>[w.id,fresh(w)?'new':w.fight.outcome,w.pose,i&1,W].join();
  function strip(w,i,p){const h=STRIP,s=rise(),H=h+s,left=!(i&1),hx=left?46:W-46,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
    q.save();q.beginPath();q.moveTo(0,s);q.lineTo(W,0);q.lineTo(W,h);q.lineTo(0,H);q.clip();if(p)battle(q,W,H,{...p,boss:null},hx,p.hero.height>170?150:141,0,()=>{if(!won(w)&&!fresh(w)){q.fillStyle='rgba(30,20,40,.55)';q.fillRect(0,0,W,H);}});else{q.fillStyle=F.WORLD[w.cls].field[2];q.fillRect(0,0,W,H);}
    const word=shout(w,34,W-94),slab=Big.slab(Math.min(118,Math.round(W*.56)),17,{tilt:TILT,cut:4,fill:INK,edge:K,line:1}),y=left?62:70,x=left?W-slab.width+4:-2,d=fitWord(dates(w),slab.width-56,14,{tilt:TILT,fill:PALE,edge:K,line:1});
    q.drawImage(word,left?W-word.width-6:8,left?22:28);q.drawImage(slab,x,y);Big.on(q,d,slab,x,y,14,TILT);flames(q,x+9,y+(slab.height>>1),w.type);q.restore();
    for(let X=0;X<W;X++){const Y=Math.round(s-X*s/W);R(q,X,Y+h-2,1,2,K);R(q,X,Y,1,2,won(w)&&!fresh(w)?'#e0a838':fresh(w)?'#d8503c':'#6c5468');R(q,X,Y+2,1,1,K);}return c;}
  function need(i){const w=past[i],k=keyOf(w,i);if(kept.has(k))return;kept.set(k,strip(w,i));parts(w,true,true).then(p=>{kept.set(k,strip(w,i,p));if(!closed)draw();}).catch(()=>setTimeout(()=>kept.delete(k),5000));}
  function list(){const top=Math.round(roll.scrollTop/u);g.drawImage(F.field(0,theme,W,H),0,0);
    if(!past.length){say(T0,'No battles yet.',mid,H*.4|0);say(T0,'Finish your first week',mid,(H*.4|0)+26,T0.soft);say(T0,'and it will stand here.',mid,(H*.4|0)+44,T0.soft);}
    items.forEach((b,i)=>{const y=b.y0-top;if(y<H*1.6&&y>-H)need(i);if(y>H||y+STRIP+rise()<0)return;const c=kept.get(keyOf(b.w0,i));if(c)g.drawImage(c,0,y+(down===b.id?1:0));if(fresh(b.w0))mark(i&1?8:W-9,y+rise()+(i&1?4:-4));});
    dock('Past battles');}

  // ---- one week: a poster of the result, and under it seven columns, one per day, with the muscles trained on it
  let P=null,day=0,since=0,born=0;
  const status=d=>run.days?.[d-1]?.status||(run.workouts.some(w=>w.day===d)?'trained':'rest'),of=d=>run.workouts.filter(w=>w.day===d),name=d=>{const a=at(run.start);a.setDate(a.getDate()+d-1);return DAY[a.getDay()];};
  const rows=()=>H>380?4:H>345?3:2,who=()=>state.user?.name||run.title?.name,poster=()=>H-DOCK-(36+(who()?26:0)+rows()*25+6),column=()=>Math.floor((W-6)/7);
  const sums=L=>({kg:L.reduce((a,w)=>a+(w.kg||0),0),sets:L.reduce((a,w)=>a+(w.sets||0),0),minutes:L.reduce((a,w)=>a+(w.minutes||0),0),prs:L.reduce((a,w)=>a+(w.prs||0),0),muscles:[...new Set(L.flatMap(w=>w.muscles))],all:L.flatMap(w=>w.exercises.map(e=>({...e,m:(e.muscles?.length?e.muscles:w.muscles)[0]})))});
  function week(){const top=poster(),fy=top-14,T=theme,late=game.calm?0:Math.max(0,1-(performance.now()-born)/240),slide=Math.round(late*late*W);
    if(P){if(P.boss&&won(run)&&P.spot?.w!==W)P.spot={w:W,...beside(P.hero,P.boss,W)};const hx=!P.boss?Math.round(W*.3):P.spot?.hx??Math.round(W*.21);
      const word=()=>{const big=fy>=200,p=shout(run,Math.floor(W*(won(run)?big?.31:.25:.27)),W-8);if(won(run))g.drawImage(p,(big?Math.round((W-p.width)/2):W-p.width-2)-slide,big?Math.round(fy-128-p.height*.62):21);else g.drawImage(p,4-slide,22);};
      battle(g,W,top+4,P,hx,fy,t(),won(run)?word:null,()=>{if(!won(run))word();const n=fitWord(run.boss.name,W-hx-64,20,{tilt:TILT,fill:['#ffffff','#fff0c0'],edge:K,line:1}),s=Big.slab(n.width+34,21,{tilt:TILT,cut:5,fill:won(run)?'#8c2430':INK,edge:K,line:1}),x=W-s.width+6+slide,y=won(run)?fy-(fy>=200?106:92):fy-60;g.drawImage(s,x,y);Big.on(g,n,s,x,y,7,TILT);art(g,SKULL,x+11,y+(s.height>>1)-2+Math.round((s.width/2-15)*.12),{0:K,1:'#f0e4c8'});});}
    else R(g,0,0,W,top+4,T0.field[2]);
    difficulty(g,W-6,5,run.type);g.drawImage(F.field(0,T,W,H-DOCK-top),0,top);g.drawImage(F.trim(T,W,true),0,top-4);if(who())plate(g,T,state.user?.name,run.title?.name,6,top+7,W);
    const cw=column(),x0=(W-cw*7)>>1,y=top+(who()?48:22),n=rows();
    for(let d=1;d<=7;d++){const x=x0+(d-1)*cw,c=x+(cw>>1),st=status(d),s=sums(of(d));if(day===d||down==='d-'+d){R(g,x-1,y-18,cw+1,n*25+36,'#f0c868');R(g,x,y-17,cw-1,n*25+34,'#3c2430');}
      middle(g,name(d)[0],c,y-5,st==='trained'?PALE:SOFT);DayArt.bar(g,x+2,y,cw-5,st);
      if(st==='trained'){const over=s.muscles.length>n;s.muscles.slice(0,over?n-1:n).forEach((m,i)=>muscle(g,c-12,y+17+i*25,m));if(over)middle(g,'+'+(s.muscles.length-n+1),c,y+17+(n-1)*25+16,'#f0c868');if(s.prs)record(g,x+cw-13,y-5);}
      else for(let j=0;j<3;j++)R(g,c-1,y+26+j*10,2,2,'#54465a');}
    dock(dates(run));if(day)opened();}
  // the window of one day: what was lifted, then every exercise with the muscle it trains and its best set
  function frameOf(){const n=sums(of(day)).all.length,h=Math.min(62+n*36,H-34);return{x:5,y:H-h-8,w:W-10,h,top:H-h-8+50,room:h-60,long:n*36};}
  function opened(){const s=sums(of(day)),f=frameOf(),age=game.calm?undefined:Math.max(0,clock-since),x=f.x+7,w=f.w-14;F.veil(g,W,H);if(!F.popup(g,theme,f.x,f.y,f.w,f.h,name(day),age===undefined?{}:{age}))return;
    const main=s.kg?kilos(s.kg,state.unit):`${s.minutes} min`,sets=plural(s.sets,'set');g.drawImage(fitWord(main,w-wid(sets)-16,22,{tilt:0,fill:CREAM,edge:K,line:1}),x+3,f.y+24);ink(g,sets,x+w-wid(sets)-4,f.y+39,SOFT);
    g.save();g.beginPath();g.rect(x,f.top,w,f.room);g.clip();const top=Math.round(roll.scrollTop/u);
    s.all.forEach((e,i)=>{const Y=f.top+i*36-top,pr=!!e.pr;if(Y>f.top+f.room||Y<f.top-36)return;R(g,x,Y,w,34,pr?'#5c3c18':'#241a28');if(pr)R(g,x,Y,w,1,'#e0a838');if(MUSCLE[e.m])muscle(g,x+5,Y+5,e.m);const full=plain(e.title).trim()||(e.m?e.m[0].toUpperCase()+e.m.slice(1):'Exercise'),room=w-35;ink(g,fit(wid(full)>room?full.replace(/ \([^)]*\)$/,''):full,room),x+33,Y+15,pr?'#fff0b8':PALE);ink(g,fit(best(e),room-(pr?18:0)),x+33,Y+30,pr?'#f0c868':SOFT);if(pr)record(g,x+w-18,Y+19);});
    g.restore();if(f.long>f.room){const h=Math.max(12,Math.round(f.room*f.room/f.long));R(g,f.x+f.w-6,f.top+Math.round((f.room-h)*top/(f.long-f.room)),2,h,'#c08434');}F.closer(g,theme,f.x+f.w-15,f.y-6,down==='shut');}
  const best=e=>e.kg?`${window.Rules.weight(e.kg,state.unit)}${e.reps?' x '+e.reps:''}`:e.reps?`${plural(e.reps,'rep')}`:[e.meters?far(e.meters,state.unit):'',e.seconds?`${Math.floor(e.seconds/60)}:${String(Math.round(e.seconds%60)).padStart(2,'0')} min`:''].filter(Boolean).join(', ')||plural(e.sets,'set');
  function show(d){const from=day;day=d;since=clock;roll.scrollTop=0;place();hits.querySelector(`[data-id="${d?'shut':'d-'+from}"]`)?.focus({preventScroll:true});game.sound?.('open');}

  // ---- layout and what can be pressed, in art pixels
  function layout(){const d=devicePixelRatio||1,b=box.getBoundingClientRect(),dw=Math.round(b.width*d),dh=Math.round(b.height*d);if(!dw||!dh)return;
    const f=F.phone(dw,dh);Z=f.Z;W=f.W;H=f.H;u=Z/d;mid=W>>1;out.width=W*Z;out.height=H*Z;cv.width=W;cv.height=H;
    for(const e of[out,hits,frame]){e.style.width=W*u+'px';e.style.height=H*u+'px';}F.around(box,out,u,f.beside);place();}
  function place(){area=null;
    if(page==='home'){title.hidden=false;title.style.width=W*u-24+'px';title.style.top=Math.max(20,Math.min(56,H*u*.062))+'px';}
    if(page==='past'){const s=rise();let y=-6;items=past.map(r=>{const b={id:'b-'+r.id,x:0,y0:y,y:Math.max(0,y+(s>>1)),w:W,h:STRIP,w0:r};y+=STRIP;return b;});long=y+s+6;if(past.length)area={y:0,h:H-DOCK-4};}
    if(page==='week'&&day){const f=frameOf();long=f.long;area={y:f.top,h:f.room};}
    sheet();draw();}
  function buttons(){const bw=Math.min(W-14,206),bx=(W-bw)>>1,back={id:'back',x:0,y:H-DOCK,w:50,h:DOCK,label:'Back'};
    if(page==='past')return[{...back,f:()=>game.go('home')}];
    if(page==='week'){if(day){const f=frameOf();return[{id:'shut',x:f.x+f.w-22,y:f.y-13,w:27,h:30,label:'Close',f:()=>show(0)}];}
      const cw=column(),x0=(W-cw*7)>>1,y=poster()+(who()?30:4),L=[{...back,f:()=>game.go(params.from||'past')}];if(S.fight)L.push({id:'again',x:W-46,y:H-DOCK,w:46,h:DOCK,label:'Watch the battle again',f:()=>game.go('fight',{weekId:run.id,replay:true})});
      for(let d=1;d<=7;d++){const w=of(d),s=sums(w);if(w.length)L.push({id:'d-'+d,x:x0+(d-1)*cw,y,w:cw,h:rows()*25+36,label:`${name(d)}: ${s.kg?kilos(s.kg,state.unit)+', ':''}${plural(s.sets,'set')}, ${s.muscles.join(', ')}${s.prs?', '+plural(s.prs,'record'):''}`,f:()=>show(d)});}return L;}
    if(S.settings&&F.icon){const[label,f]=lead(),y=H-Math.max(94,Math.min(110,Math.round(H*.255))),news=past.some(fresh),pw=bw-68;
      return[{id:'go',kind:'big',x:bx,y,w:bw,h:47,label,f},{id:'past',x:bx,y:y+55,w:pw,h:25,jewel:news,word:'Past battles',label:news?'Past battles, a new one to watch':'Past battles',f:()=>game.go('past')},
        {id:'awards',kind:'slot',icon:'trophy',x:bx+pw+5,y:y+53,w:30,h:30,label:'Achievements',f:()=>game.go('achievements',{from:'home'})},{id:'settings',kind:'slot',icon:'settings',x:bx+bw-30,y:y+53,w:30,h:30,label:'Settings',f:()=>game.go('settings',{from:'home'})}];}
    const sound=!!game.mute,side=sound?58:31,[label,f]=lead(),y=H-Math.max(118,Math.min(134,Math.round(H*.31)));
    return[{id:'go',kind:'big',x:bx,y,w:bw,h:47,label,f},{id:'past',x:bx,y:y+53,w:bw,h:25,label:'Past battles',f:()=>game.go('past')},
      {id:'awards',x:bx,y:y+83,w:bw-side,h:25,label:'Achievements',word:F.width('Achievements','text')>bw-side-8?'Awards':0,f:()=>game.go('achievements',{from:'home'})},
      ...(sound?[{id:'sound',kind:'sound',x:bx+bw-54,y:y+83,w:25,h:25,label:game.muted?'Sound off':'Sound on',f:()=>{game.mute(!game.muted);sheet();draw();}}]:[]),{id:'help',x:bx+bw-(sound?25:27),y:y+83,w:sound?25:27,h:25,label:'How to play',word:'?',f:()=>game.go('intro',{from:'home'})}];}
  function put(into,L){const old=new Map([...into.children].map(e=>[e.dataset.id,e])),focus=document.activeElement?.dataset?.id;
    const E=L.map(b=>{const e=old.get(b.id)||document.createElement('button');e.dataset.id=b.id;e.id='hub-'+b.id;e.type='button';e.setAttribute('aria-label',b.label);if(b.open!==undefined)e.setAttribute('aria-expanded',b.open);
      for(const[k,v]of Object.entries({left:b.x,top:b.y,width:b.w,height:b.h}))e.style[k]=v*u+'px';e.onpointerdown=()=>{down=b.id;b.w0&&game.hero(b.w0.hero,b.w0.levels,posed(b.w0,VIEW)).catch(()=>{});draw();};e.onclick=b.f;return e;});
    if(E.length!==into.children.length||E.some((e,i)=>into.children[i]!==e)){into.replaceChildren(...E);if(focus)E.find(e=>e.dataset.id===focus)?.focus({preventScroll:true});}}
  function sheet(){B=buttons();put(hits,B);roll.hidden=!area;if(area){Object.assign(roll.style,{left:0,top:area.y*u+'px',width:W*u+'px',height:area.h*u+'px'});cells.style.height=long*u+'px';}
    if(page==='past')put(cells,items.map(b=>({...b,label:`${dates(b.w0)}, ${F.GLOW[b.w0.type].name}, ${b.w0.cls}, ${fresh(b.w0)?'new battle, not watched yet':won(b.w0)?'won':'lost'}`,f:()=>fresh(b.w0)?game.go('fight',{weekId:b.w0.id}):game.go('week',{id:b.w0.id,from:'past'})})));}
  function draw(){if(closed||!cv.width)return;g.imageSmoothingEnabled=false;({home,past:list,week})[page]();oc.imageSmoothingEnabled=false;oc.drawImage(cv,0,0,W*Z,H*Z);}

  // ---- start
  on(roll,'scroll',()=>draw(),{passive:true});on(box,'wheel',e=>{if(area&&!roll.contains(e.target))roll.scrollBy(0,e.deltaY);},{passive:true}); // the wheel also works beside the picture
  on(box,'click',e=>{if(!day||e.target.closest('button,.roll'))return;const a=out.getBoundingClientRect(),x=(e.clientX-a.left)/u,y=(e.clientY-a.top)/u,f=frameOf();if(x<f.x||x>f.x+f.w||y<f.y||y>f.y+f.h)show(0);}); // beside the window closes it
  for(const k of['pointerup','pointercancel'])on(window,k,()=>{if(down){down=null;draw();}});
  on(window,'keydown',e=>{if(e.key==='Escape')B.find(b=>b.id==='back'||b.id==='shut')?.f();});
  q('.say').textContent=page==='past'?'Past battles':page==='week'?`${dates(run)}. ${F.GLOW[run.type].name}. ${state.user?.name||'You'}${run.title?.name?', '+run.title.name:''}. Your ${run.cls} ${won(run)?'beat':'lost to'} ${run.boss.name}. ${plural(run.workouts.length,'workout')}, ${plural(run.stats.prs,'record')}.`:'';
  out.setAttribute('aria-label',page==='home'?'The camp at sunset':page==='past'?'Your past battles':`Your ${run.cls} and ${run.boss.name}`);
  if(page==='home')await Promise.all([loadLogo(game),loadScene(['knight-rest']).then(s=>{camp=s;})]);
  if(page!=='home')await loadKit(game);
  if(page==='week')await Promise.race([parts(run).then(p=>{P=p;draw();}).catch(()=>{}),new Promise(ok=>setTimeout(ok,500))]); // a slow phone sees the page first and the hero a moment later
  const watch=new ResizeObserver(layout);born=performance.now();layout();watch.observe(box);
  if(page==='home'&&past.length)loadKit(game).then(()=>{if(!closed)for(let i=0;i<Math.min(4,past.length);i++)need(i);}).catch(()=>{}); // so past battles opens with its pictures
  const tick=now=>{raf=requestAnimationFrame(tick);const n=Math.floor(now/1000*12);if((n===clock&&!(page==='week'&&now-born<300))||game.calm)return;clock=n;draw();};raf=requestAnimationFrame(tick);
  return function close(){closed=true;cancelAnimationFrame(raf);watch.disconnect();ac.abort();root.replaceChildren();};};}

S.home={open:screen('home'),beside};S.past={open:screen('past')};S.week={open:screen('week')};
}
