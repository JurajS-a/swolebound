/* Two quiet screens: Settings (sound, how to play, privacy, disconnect) and Connect, the first thing a player sees in the real version. */
(()=>{const S=window.SwoleScreens=window.SwoleScreens||{},F=()=>window.Frames;
const NOTE=['Not made or','endorsed by Hevy.'],READS='SwoleBound reads your workouts, exercises and weight unit from Hevy to build your hero. It never changes anything in Hevy.',LEAVE='This deletes your heroes, battles and workouts from SwoleBound. Your Hevy account stays untouched.';
const privacy=()=>{location.href='privacy.html';};
// the camp above, a panel with a sign below
async function page(root,game,o){const cls=game.rules?.state().week?.cls||'knight',T=F().WORLD[cls];let sc=null;
  const ui=PixelStage(root,game,{label:o.label,escape:o.escape,build:ui=>o.build(ui,ui.H-o.high(ui)),
    draw(ui,g){const h=o.high(ui),y=ui.H-h,W=ui.W;if(sc)ui.scene(sc,(W>>1)-24,y-14);else{g.fillStyle=T.field[0];g.fillRect(0,0,W,ui.H);}
      g.drawImage(F().field(0,cls,W,h),0,y);const s=o.sign?.();g.drawImage(F().trim(cls,W,!!s),0,y-4);if(s){const w=Math.min(W,215);g.drawImage(F().sign(cls,w,s),(W-w)>>1,y-15);}
      ui.paint(cls);o.draw(ui,g,y,(t,Y,c)=>F().middle(g,W>>1,Y,t,'text',c||T.text,T.field[2]),T,cls);}});
  try{sc=await game.scene('knight-rest');}catch{}
  ui.start();return ui;}

S.settings={async open(root,game,params={}){let ask=false,failed=false,busy=false;const real=!!game.leave,bx=ui=>(ui.W-Math.min(ui.W-14,206))>>1,bw=ui=>Math.min(ui.W-14,206),home=()=>game.go(params.from&&params.from!=='settings'?params.from:'home');
  const rows=()=>[['sound',game.muted?'Sound off':'Sound on',()=>{game.mute(!game.muted);ui.refresh();}],['how','How to play',()=>game.go('intro',{from:'settings',back:params.from})],
    ...(game.restart?[['restart','Restart week',()=>game.restart()]]:[]),...(game.tools?[['tools','Test tools',()=>game.tools()]]:[]),...(game.demoMode?[['join','Connect with Hevy',()=>game.toConnect()]]:[]),...(real?[['privacy','Privacy',privacy],['leave','Disconnect Hevy',()=>{ask=true;ui.refresh();}]]:[])];
  const ui=await page(root,game,{label:'Settings',escape:()=>{if(ask){ask=false;ui.refresh();}else home();},sign:()=>ask?'Disconnect?':'Settings',high:()=>ask?196:rows().length*30+(real?88:56),
    build(ui,y){const x=bx(ui),w=bw(ui);if(ask)return[{id:'gone',kind:'board',label:'Delete all',word:'Disconnect and delete',x,y:ui.H-60,w,h:25,f:async()=>{if(busy)return;busy=true;try{await game.leave();}catch(e){console.error(e);busy=false;failed=true;ui.refresh();}}},{id:'keep',kind:'board',main:true,label:'Keep playing',x,y:ui.H-30,w,h:25,f:()=>{ask=failed=false;ui.refresh();}}];
      return[...rows().map(([id,label,f],i)=>({id,kind:'board',label,x,y:y+20+i*30,w,h:25,f})),{id:'back',kind:'board',label:'Back',dir:-1,x:(ui.W-90)>>1,y:ui.H-30,w:90,h:25,f:home}];},
    draw(ui,g,y,mid,T){if(ask)ui.wrap(failed?'That did not work. Please try again in a moment.':LEAVE,ui.W-16).forEach((t,i)=>mid(t,y+32+i*17));else if(real)NOTE.forEach((t,i)=>mid(t,ui.H-54+i*15,T.soft));}});
  return ui.close;}};

// The first screen: who plays, what the game reads, one big white button. Hevy's terms (clause 11) allow its name here, but its logo only with written
// approval, also redrawn. juraj does not want to ask for it (25 Dec 2026), so our own dumbbell stands on the button.
const BELL=['...00.........00...','..0330.......0330..','.003300.....003300.','0303302000002033030','0303302333332033030','0202202222222022020','0202201111111022020','0202202000002022020','.002200.....002200.','..0110.......0110..','...00.........00...'],BELLS={0:'#14141e',1:'#3a3e52',2:'#646c80',3:'#a8b2bc'};
function white(g,x,y,w,h,down){const R=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(a,b,c,d);},Y=y+(down?2:0),H=h-2;
  for(const[i,j]of[[2,0],[1,1],[0,2]])R(x+i,y+j+(down?2:0),w-2*i,h-2*j+(down?-1:1),'#14101e');
  for(const[i,j]of[[3,1],[2,2],[1,3]])R(x+i,Y+j,w-2*i,H-2*j+(down?-1:0),'#ffffff');if(!down){R(x+3,y+h-3,w-6,2,'#b4aec0');R(x+2,y+h-4,w-4,1,'#b4aec0');}
  const t='Connect with Hevy',tw=Frames.width(t,'text'),a=x+((w-tw-23)>>1),m=Y+(H>>1);BELL.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')R(a+i,m-5+j,1,1,BELLS[r[i]]);});
  Frames.text(g,a+23,m+5,t,'text','#14141e');}
S.connect={async open(root,game){let sc=null,men=null,mark=null;const F=Frames;
  const low=()=>ui.H-Math.max(122,Math.round(ui.H*.37)),bw=()=>Math.min(ui.W-12,190),bx=()=>(ui.W-bw())>>1,
    down=()=>Math.max(0,Math.min(18,Math.floor(ui.H-low()-80-(innerHeight<=600?86:112)/ui.u))); // juraj: the buttons a bit lower, as far as the text below leaves room
  const ui=PixelStage(root,game,{label:'SwoleBound. An elf, a knight and a pirate flex in front of a castle',
    build:ui=>[{id:'connect',label:'Connect with Hevy',x:bx(),y:low()+10+down(),w:bw(),h:31,f(){if(game.online)location.href='auth/start';else tell('This works once the game is online. Until then, try the demo.',true);}},
      {id:'demo',kind:'board',label:'Try the demo',x:bx()+((bw()-130)>>1),y:low()+47+down(),w:130,h:25,f:()=>game.tryDemo()}],
    draw(ui,g){const W=ui.W,H=ui.H,y=low();if(sc)ui.scene(sc,(W>>1)-35,y);else{g.fillStyle='#101428';g.fillRect(0,0,W,H);}
      if(mark)F.logo(mark,ui.Z,ui.u,W,4,Math.max(50,y-158));
      if(men)g.drawImage(men,(W-men.width)>>1,y-158);
      for(let j=0;j<H-y+8;j++){g.fillStyle=`rgba(16,14,30,${Math.min(1,j/26)})`;g.fillRect(0,y+4+j,W,1);}
      white(g,bx(),y+10+down(),bw(),31,ui.down==='connect');ui.paint('none');}});
  const pg=root.querySelector('.pg'),box=document.createElement('div');box.className='join';
  box.innerHTML=`<style>.join{position:absolute;inset:0;pointer-events:none;font-family:GrenzeUI,Georgia,serif;color:#c9c0b4;text-align:center}
.join img{position:absolute;left:50%;transform:translateX(-50%);image-rendering:pixelated}.join .low{position:absolute;inset:auto 0 0;padding:0 22px max(8px,env(safe-area-inset-bottom))}
.join p{text-wrap:balance;margin:6px auto 0;max-width:330px;font-size:14.5px;line-height:1.25}.join .hot{color:#ffd98a}.join a{pointer-events:auto;color:inherit;display:inline-block;padding:6px 4px}
@media (max-height:600px){.join p{margin-top:3px;font-size:13.5px}.join a{padding:2px 4px}}</style>
<img src="game/logo.png" alt="SwoleBound"><div class="low"><p class="why" role="status"></p><p><a href="privacy.html">Privacy</a> · Not made or endorsed by Hevy</p></div>`;
  const why=box.querySelector('.why'),tell=(t,hot)=>{why.textContent=t;why.classList.toggle('hot',!!hot);};tell(game.connectFailed?'Hevy did not connect. Please try again.'+(game.connectWhy?` (${String(game.connectWhy).replace(/[^a-z0-9_-]/gi,'').slice(0,40)})`:''):'To build your hero, SwoleBound reads your username, workouts, exercises and weight unit from Hevy. It never changes anything there.',game.connectFailed);
  if(!game.online)box.querySelector('a').replaceWith('Demo version');
  pg.append(box);mark=box.querySelector('img');
  [sc,men]=await Promise.all([game.scene('knight-day6').catch(()=>null),game.image('game/heroes.png').catch(()=>null)]);ui.start();return ui.close;}};
})();
