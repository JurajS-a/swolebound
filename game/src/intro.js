/* Four short pictures that explain the game. Shown once before the first hero, and again from the main screen. */
(window.SwoleScreens=window.SwoleScreens||{}).intro={async open(root,game,params){
const F=Frames,H=c=>({cls:c,sex:c==='elf'?'female':'male',...Outfit.START[c],scheme:Outfit.SCHEME[c]}),all=n=>Object.fromEntries(PixelChar.MUSCLES.map(k=>[k,n]));
const boss=game.bosses.find(b=>/ogre/.test(b))||game.bosses[0];
const PAGES=[
 {cls:'elf',sign:'Make a hero',scene:'elf-day1',levels:[0],text:'Every week a new hero sets out on a journey of seven days.'},
 {cls:'pirate',sign:'Train to grow',scene:'pirate-day1',levels:[0,1,2,3],text:'Train a muscle and it grows. Up to three times a week.'},
 {cls:'elf',sign:'Pick a goal',scene:'elf-day5',levels:[1],weeks:true},
 {cls:'knight',sign:'Beat the boss',scene:'knight-day7',levels:[2],boss,text:'Reach your goal by day 7 to win. Every workout is an attack.'}];
const VIEW={px:6.35,W:150,H:160,yaw:24};let at=0;const pics={},scenes={};let bp=null;
const load=async i=>{const p=PAGES[i];if(!p||p.on)return;p.on=true;const hero=H(p.cls);
  await Promise.all([game.scene(p.scene).then(s=>{scenes[i]=s;}),...p.levels.map(async n=>{const c=await game.hero(hero,all(n),VIEW);(pics[i]=pics[i]||[])[p.levels.indexOf(n)]=c;}),
    p.boss&&fetch(`bosses/${p.boss}/boss.json`).then(r=>r.json()).then(async j=>{bp={j,img:await game.image(`bosses/${p.boss}/stand.png`)};}).catch(()=>{})]);ui.draw();};
const panel=()=>144,done=()=>{try{game.box?.set('swolebound-intro','1');}catch{}game.go(params.from&&params.from!=='create'?params.from:'create');};
const turn=()=>{load(at);load(at+1);ui.refresh();ui.say(PAGES[at].sign+'. '+(PAGES[at].text||'Chill: 1 to 2 workouts a week. Grinding: 3 to 4. Beast mode: 5 to 7.'));};
function build(){const bw=Math.min(ui.W-14,206),bx=(ui.W-bw)>>1,y=ui.H-30,last=at===PAGES.length-1;
  return[{id:'back',kind:'board',label:at?'Back':'Skip',dir:at?-1:0,x:bx,y,w:64,h:25,f:()=>{if(!at)return done();at--;turn();}},{id:'next',kind:'board',main:true,dir:1,label:last?(params.from&&params.from!=='create'?'Done':'Start'):'Next',x:bx+67,y,w:bw-67,h:25,f:()=>{if(last)return done();at++;turn();}}];}
function draw(ui,g){const p=PAGES[at],T=F.WORLD[p.cls],W=ui.W,h=panel(),y=ui.H-h,m=W>>1,fy=y-Math.max(12,Math.min(34,Math.round((y-150)*.2))),fx=p.boss?m-26:m;
  if(scenes[at])ui.scene(scenes[at],fx,fy);else{g.fillStyle=T.field[0];g.fillRect(0,0,W,ui.H);}
  if(p.boss&&bp&&scenes[at]){const f=bp.j.stand?.foot||[96,200];g.drawImage(bp.img,Math.round(fx+87-f[0]),Math.round(fy-4-f[1]));}
  const L=pics[at]?.filter(Boolean);if(L?.length===p.levels.length){const c=L[p.levels.length>1?Math.floor(ui.clock/14)%L.length:0];g.fillStyle='#14141e';for(let j=-3;j<=3;j++){const s=Math.round(32*Math.sqrt(1-(j/3.6)**2));g.fillRect(fx+2-s,fy-1+j,s*2,1);}g.drawImage(c,fx-(c.width>>1),fy-c.height+7);}
  g.drawImage(F.field(0,p.cls,W,h),0,y);g.drawImage(F.trim(p.cls,W,true),0,y-4);const sw=Math.min(W,215);g.drawImage(F.sign(p.cls,sw,p.sign),(W-sw)>>1,y-15);
  if(p.weeks){F.middle(g,m,y+33,'Workouts in the week','text',T.soft,T.field[2]);[['chill','1–2'],['grinding','3–4'],['beast','5–7']].forEach(([k,t],i)=>{const Y=y+53+i*18,n=F.width(F.GLOW[k].name,'text');F.glow(g,k,m-62+n/2,Y,'text',game.calm?undefined:ui.clock);F.text(g,m+62-F.width(t,'text'),Y,t,'text',T.text,T.field[2]);});}
  else ui.wrap(p.text,W-16).forEach((t,i)=>F.middle(g,m,y+40+i*19,t,'text',T.text,T.field[2]));
  PAGES.forEach((_,i)=>{const x=m-18+i*11;g.fillStyle=T.metal[0];g.fillRect(x-1,y+99,7,7);g.fillStyle=i===at?T.metal[3]:T.metal[1];g.fillRect(x,y+100,5,5);});
  ui.paint(p.cls);}
const ui=PixelStage(root,game,{label:'How SwoleBound works',build,draw,escape:done});
await load(0);ui.start();turn();window.__ready=()=>!!pics[at]?.length&&!!scenes[at];return ui.close;}};
