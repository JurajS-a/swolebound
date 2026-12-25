/* The day: the hero in today's place, the road of the week, muscles to tap, goal, quest and trophies.
   Workouts come from the rules. Until Hevy is connected, a small plus logs a made-up one and moves on to the next day. */
(window.SwoleScreens=window.SwoleScreens||{}).day={async open(root,game,params){
const F=Frames,R=game.rules,AREAS=['chest','back','shoulders','arms','forearms','core','legs','calves'];
const up=t=>t[0].toUpperCase()+t.slice(1),many=(n,t)=>`${n} ${t}${n===1?'':'s'}`,kg=n=>`${Math.round(n).toLocaleString('en-US')} ${S.unit==='lbs'?'lbs':'kg'}`,one=(v)=>Rules.weight?Rules.weight(v,S.unit):`${v} kg`;
const prize=r=>{const q=Outfit.reward(r);return q.name+(r.startsWith('scheme')?' colors':'');};
const KINDS=[['push','Push'],['pull','Pull'],['legs','Legs'],['upper','Upper'],['lower','Lower'],['full','Full body']];
const VIEW={px:6.35,W:150,H:160,yaw:24,zones:true};
let S=R.state(),w=S.week,sheet=params.sheet||null,muscle=null,shown=null,want='',sc=null,scName='',back=false,busy=false,log={pr:false,late:false},peek=null;
if(!w){game.go('home');return()=>{};}
const cls=w.cls,T=F.WORLD[cls],today=()=>w.days[w.day-1],day=()=>w.days[(peek||w.day)-1];

// ---- the hero as they are now; growing shows the old and the new body in turn
let levels={...(w.days[w.day-1].levels||w.levels)},grow=null;
const area=()=>muscle?AREAS[muscle-1]:null;
const pose=()=>{const c=PixelChar.clip&&PixelChar.CLIPS;if(flex&&!muscle&&c?.win)return'win';return day().status==='rest'&&!muscle&&c?.sit?'sit':c?.idle&&!muscle?'idle':null;};
let clip=null,flex=false;
const shining=!!Outfit.SCHEMES[w.hero.scheme]?.legendary||!!Outfit.SCHEMES[w.hero.scheme]?.mythic,lit=shape=>shining?Outfit.dress(shape,w.hero,PixelChar.RAMPS):null;
async function dress(){const v={...VIEW,yaw:muscle&&back?204:24},l=peek?day().levels||levels:levels,p=pose(),k=JSON.stringify([l,v.yaw,p]);if(k===want)return;want=k;
  const get=(q,later)=>Promise.all([game.hero(w.hero,l,q,later),game.shape(w.hero,l,q,later)]).then(([pic,shape])=>({pic,shape,lit:lit(shape)}));
  const frame=async i=>{const q={px:v.px,W:240,H:200,yaw:24,pose:p,frame:i};return shining?{lit:lit(await game.shape(w.hero,l,q,i>0))}:{pic:await game.hero(w.hero,l,q,i>0)};};
  try{ // at the rest camp the hero must not stand up first
    const c=p==='sit'?{list:[await frame(0)],pose:p,at:performance.now()}:null,f=await get(v);if(k!==want)return;clip=c;shown=f;ui.draw();if(!p||(game.calm&&p!=='win'))return;
    const n=PixelChar.clip(p,cls).frames,list=c?c.list:[];for(let i=list.length;i<n;i++){const x=await frame(i);if(k!==want)return;list.push(x);}
    clip={list,pose:p,at:performance.now()};ui.draw();
  }catch(e){console.error(e);ui.say('The hero did not load.');}}
async function place(){const n=day().scene;if(n===scName)return;scName=n;let s=null;try{s=await game.scene(n);}catch{try{s=await game.scene(`${cls}-day6`);}catch{}}if(n===scName&&s){sc=s;ui.draw();}}

// on day 7 the first movements of the fight get drawn while nothing else waits, so the fight starts at once
if(w.day===7)for(const pose of['ready',...(cls==='elf'?['arrow']:[]),'attack','attack2','win'])if(PixelChar.CLIPS?.[pose])for(let i=0;i<PixelChar.clip(pose,cls).frames;i++)game.hero(w.hero,w.levels,{px:6.35,...(pose==='arrow'?{W:60,H:20}:{W:240,H:200}),yaw:24,pose,frame:i},true).catch(()=>{});
// the boss waits on day 7
let foe=null;fetch(`bosses/${w.boss.id}/boss.json`).then(r=>r.ok?r.json():null).then(async j=>{if(!j)return;foe={j,still:await game.image(`bosses/${w.boss.id}/stand.png`)};if(w.day===7&&j.idle)foe.idle=await game.image(`bosses/${w.boss.id}/idle.png`).catch(()=>null);ui.draw();}).catch(()=>{});
function boss(g){if(!foe||day().day!==7||w.fight.outcome==='won')return;const f=feet(),j=foe.j,o=j.stand?.foot||[96,200],A=j.at||[270,338],x=Math.round(f.x+A[0]-183-o[0]),y=Math.round(f.y+A[1]-342-o[1]);
  if(foe.idle){const n=j.idle.frames||j.idle.n||16,c=j.idle.cols||4,bw=foe.idle.width/c,bh=foe.idle.height/Math.ceil(n/c),i=Math.floor(ui.clock/12*(j.idle.fps||5))%n;g.drawImage(foe.idle,i%c*bw,Math.floor(i/c)*bh,bw,bh,x,y,bw,bh);}else g.drawImage(foe.still,x,y);}

// ---- what just happened, one line at a time over the scene
const news=[];let line=null;
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function hear(){const N=R.news();R.seen();const lv=N.filter(n=>n.kind==='level'),add=(text,sign,tone)=>news.push({text,sign,tone});
  const old={...levels};for(const n of N){
    if(n.kind==='day')news.push({place:true});
    if(n.kind==='late'&&!n.workout.tooLate)add('A late workout counts','plate');
    if(n.kind==='pr')add(`New PR: ${n.pr.exercise.replace(/ \(.*\)/,'')}`,'trophy');
    if(n.kind==='goal')add('Weekly goal reached','plate');
    if(n.kind==='quest')add(`Quest done: ${n.quest.title}`,'scroll');
    if(n.kind==='secret-open')add('A secret quest appears','scroll');
    if(n.kind==='secret')add(`Secret quest done: ${n.quest.title}`,'scroll');
    if(n.kind==='unlock')add(`Unlocked: ${prize(n.reward)}`,'chest');}
  if(lv.length){for(const n of lv)old[n.muscle]=n.from;const names=[...new Set(lv.map(n=>n.muscle))];
    news.unshift({text:names.length>3?`${up(many(names.length,'muscle'))} grew`:up(list(names))+(names.length===1&&!/s$/.test(names[0])?' grew':' grew'),sign:'plate',from:old,to:{...w.levels}});levels=old;}
  else levels={...w.levels};}
function speak(now){if(line&&now-line.at>line.ms){line=null;ui.busy=false;if(flex){flex=false;dress();}}
  if(!line&&news[0]?.place){if(!sc)return;news[0].text=sc.title||'';if(!news[0].text)news.shift();}
  if(!line&&news.length){line={...news.shift(),at:now};line.ms=line.to?3200:2100;ui.busy=true;ui.say(line.text);if(line.to){growTo(line.to);game.sound?.('grow');}else game.sound?.(line.sign==='trophy'?'record':line.sign==='scroll'?'quest':'day');}}
async function growTo(to){const a=shown;const v={...VIEW};levels={...to};let b;try{const[pic,shape]=await Promise.all([game.hero(w.hero,to,v),game.shape(w.hero,to,v)]);b={pic,shape,lit:lit(shape)};}catch{return;}
  if(a&&!game.calm)grow={a,b,at:performance.now()};want='';shown=b;clip=null;flex=true;dress();}

// ---- where things are
// on day 7 the panel is lower, so there is more room for the boss: the small plus sits beside the fight button
const short=()=>!peek&&w.fight.ready,tall={day:()=>short()?110:138,muscle:()=>138,log:()=>204,info:()=>Math.max(138,Math.min(ui.H-60,lines().reduce((a,l)=>a+l.h,0)+68))};
const hand=!!game.demo; // made-up workouts: the small plus. With Hevy workouts arrive by themselves
const kindOf=()=>muscle?'muscle':sheet==='log'?'log':sheet?'info':'day';
const top=()=>ui.H-Math.min(ui.H-44,tall[kindOf()]());
const floor=()=>{const y=ui.H-(muscle?138:tall.day());return y-Math.max(12,Math.min(34,Math.round((y-150)*.2)));};
const hx=()=>day().day===7&&/day7/.test(scName)?ui.W/2-24:(ui.W>>1)+2;
const feet=()=>({x:Math.round(hx()),y:floor()});
const seat=()=>{const at=clip?.pose==='sit'&&!muscle&&!grow&&sc?PixelChar.CLIPS.sit.at?.[cls]:null;return at?{x:at.x-sc.feet[0],y:at.y-sc.feet[1]}:null;};
const boardY=()=>ui.H-30;

function build(){const W=ui.W,mid=W>>1,bw=Math.min(W-14,206),bx=mid-(bw>>1),y=top(),A=[],k=kindOf(),B=(id,label,x,w,f,o)=>A.push({id,kind:'board',label,x,y:boardY(),w,h:25,f,...o});
  A.push({id:'home',kind:'arrow',dir:-1,label:'Main screen',x:6,y:9,w:13,h:15,f:()=>game.go('home')});
  // the road of the week
  const step=Math.min(23,Math.floor((W-46)/7)),x0=Math.round((W+14-step*6)/2)+2;
  w.days.forEach((d,i)=>A.push({id:'d'+(i+1),kind:'stop',day:d,cx:x0+i*step,label:i===6?'Day 7, the boss':`Day ${i+1}, ${d.status==='trained'?'workout done':d.status==='rest'?'rest':d.status==='missed'?'missed':d.status==='open'?'today':'not reached yet'}`,x:x0+i*step-(step>>1),y:4,w:step,h:26,tight:true,f:d.status==='future'?null:()=>{muscle=null;peek=i+1===w.day?null:i+1;sheet=null;turn();}}));
  if(k==='day'){const f=feet();if(w.prs.length&&!peek&&day().status!=='rest')A.push({id:'prs',label:many(w.prs.length,'PR')+' this week',x:f.x+(w.day===7?-62:38),y:f.y-20,w:34,h:24,f:()=>{sheet='prs';turn();}});
    if(peek){if(day().workouts.length)A.push({id:'was',kind:'row',label:'What you trained: '+dayWork().map(x=>x.title).join(', '),x:bx-1,y:y+58,w:bw+2,h:24,f:()=>{sheet='day';turn();}});B('now','Back to today',bx,bw,()=>{peek=null;turn();},{main:true,dir:-1});return A;}
    A.push({id:'goal',label:`${w.goal.name}, ${w.goal.done} of ${w.goal.need} workouts`,x:bx,y:y+19,w:bw,h:21,tight:true,f:()=>{sheet='goal';turn();}});
    A.push({id:'quest',label:'Quest: '+(w.quest.status==='none'?'none':current().title||''),x:bx,y:y+41,w:bw,h:21,tight:true,f:()=>{sheet='quest';turn();}});
    const trained=today().status==='trained';
    if(hand||trained||!short())A.push({id:'today',kind:'row',label:trained?'Today: '+todays().map(x=>x.title).join(', '):'Log a made-up workout or go to the next day',...(short()?{x:bx,y:boardY(),w:29,h:25}:{x:bx-1,y:y+67,w:bw+2,h:24}),f:hand||trained?()=>{sheet=trained?'today':'log';turn();}:null});
    if(hand&&trained&&!w.fight.ready)A.push({id:'add',label:'Next day or another made-up workout',x:bx+bw-24,y:y+67,w:24,h:24,tight:true,f:()=>{sheet='log';turn();}});
    if(w.fight.ready&&!w.fight.outcome)B('fight','Fight the boss',bx+(hand||trained?32:0),bw-(hand||trained?32:0),()=>game.go('fight',{weekId:w.id}),{main:true,dir:1});
    else if(w.fight.outcome)B('result','See the battle',bx+32,bw-32,()=>game.go('fight',{weekId:w.id}),{main:true,dir:1});
    else{B('gear','Try on gear',bx,trained?bw:(bw>>1)-1,()=>game.go('wardrobe',{from:'day'}));
      if(!trained)B('rest',today().status==='rest'?'Resting':'Rest day',bx+(bw>>1)+2,(bw>>1)-1,()=>{game.sound?.('rest');try{R.rest(today().status!=='rest');}catch(e){console.warn(e.code||e);}news.length=0;turn(true);},{main:today().status!=='rest',on:today().status==='rest'});}}
  if(k==='muscle'){A.push({id:'prev',kind:'arrow',dir:-1,label:'Previous muscle',x:bx,y:y+24,w:13,h:15,f:()=>pick((muscle+6)%8+1)},{id:'more',kind:'arrow',dir:1,label:'Next muscle',x:bx+bw-13,y:y+24,w:13,h:15,f:()=>pick(muscle%8+1)});B('done','Done',bx,bw,()=>{muscle=null;turn();},{main:true});}
  if(k==='log'){const h=(bw-3)>>1,late=log.late&&w.day>1;KINDS.forEach(([id,n],i)=>A.push({id:'k-'+id,kind:'board',label:n,x:bx+(i%2)*(h+3),y:y+39+(i>>1)*29,w:h,h:25,f:()=>train(id)}));
    A.push({id:'pr',kind:'row',tick:true,on:log.pr,label:w.day>1&&ui.W<190?'PR':'New PR',x:bx,y:y+130,w:w.day>1?h-(ui.W<190?22:0):bw,h:24,f:()=>{log.pr=!log.pr;turn();}});
    if(w.day>1)A.push({id:'late',kind:'row',tick:true,on:late,label:'Yesterday',x:bx+h+3-(ui.W<190?22:0),y:y+130,w:h+(ui.W<190?22:0),h:24,f:()=>{log.late=!late;turn();}});
    B('close','Back',bx,64,()=>{sheet=null;turn();},{dir:-1});B('next',w.day>=7?'Skip a day':'Next day',bx+67,bw-67,tomorrow,{main:true,dir:1});}
  if(k==='info'){const L=lines(),long=L.reduce((a,l)=>a+l.h,0);ui.scroll={x:0,y:y+18,w:W,h:boardY()-8-(y+18),long:long+8};B('close',sheet==='day'?'Done':'Done',bx,bw,()=>{sheet=null;turn();},{main:true});}
  return A;}
const dayWork=()=>w.workouts.filter(x=>day().workouts.includes(x.id));
const todays=()=>w.workouts.filter(x=>today().workouts.includes(x.id));
const current=()=>w.quest.status==='done'&&w.secret.status!=='hidden'&&w.secret.status!=='none'?w.secret:w.quest;

// ---- longer texts, each line with its height
const wrap=(t,max)=>ui.wrap(t,max);
function lines(){const W=Math.min(ui.W-22,200),L=[],say=(t,o)=>wrap(t,W-(o?.in||0)).forEach(x=>L.push({t:x,h:17,...o})),gap=h=>L.push({h}),head=(t,sign)=>L.push({t,h:21,head:true,sign});
  if(sheet==='goal'){const g=w.goal;head(`${g.done} of ${g.need} workouts`,'plate');say(g.met?`You reached the goal. You can beat ${named(w.boss.name)}${w.day===7?'':' on day 7'}.`:g.possible?`${up(many(g.left,'more workout'))} and you can beat ${named(w.boss.name)} on day 7.`:`The goal is out of reach this week. ${named(w.boss.name,true)} will be hard to beat.`);}
  if(sheet==='quest'){const show=(q,title)=>{head(title,q.status==='done'?'tick':'scroll');if(q.status==='hidden')return say('Finish a quest to reveal it.',{dim:true});if(q.status==='none')return say('None this week.',{dim:true});say(q.text,{dim:true});
      say(q.status==='done'?'Done':q.status==='missed'?'Missed this week':`${q.have} of ${q.need}`,{gold:q.status==='done'});if(q.gives){if(q.gives.title)say('Title: '+q.gives.title.name,{gold:true});if(q.gives.pose)say('Pose: '+q.gives.pose.name,{gold:true});}gap(10);};
    for(const q of w.quests?.length?w.quests:[w.quest])show(q,q.title||'Quest');show(w.secret,w.secret.title||'Secret quest');}
  if(sheet==='prs'){head(many(w.prs.length,'PR')+' this week','trophy');for(const p of [...w.prs].reverse()){gap(4);say(p.exercise.replace(/ \((\w+)\)/,', $1').replace(/, \w/,m=>m.toLowerCase()));const f=b=>p.kind==='time'?`${Math.round((b.seconds||0)/60)} min`:p.kind==='distance'?`${((b.meters||0)/1000).toFixed(1)} km`:b.kg?`${one(b.kg)} x ${b.reps}`:`${b.reps} reps`;say(`${f(p.before||{})} → ${f(p)}`.replace('→','to'),{dim:true});}}
  if(sheet==='today'||sheet==='day'){const d=sheet==='day'?day():today();for(const x of w.workouts.filter(x=>d.workouts.includes(x.id))){head(x.title,'plate');say(`${x.minutes} min, ${many(x.sets,'set')}, ${kg(x.kg)}`,{dim:true});gap(3);
      for(const e of x.exercises){say(e.title.replace(/ \(.*\)/,''));say(`${many(e.sets,'set')}${e.kg?`, best ${one(e.kg)} x ${e.reps}`:e.reps?`, best ${e.reps} reps`:''}`,{dim:true});}gap(8);}}
  return L;}
const named=(n,start)=>/^(The|Sir|Count|Captain|Moby|Abracadabs|Bearbell|Kraken|Wyrm)/.test(n)?n:(start?'The ':'the ')+n;

// ---- actions
function turn(fresh){if(fresh){S=R.state();w=S.week;if(!w){game.go('home');return;}hear();}ui.toTop();back=area()==='back';place();dress();ui.refresh();tell();}
function pick(m){muscle=m;turn();}
async function train(kind){if(busy)return;busy=true;try{sheet=null;muscle=null;peek=null;game.demo.log(kind,{pr:log.pr,...(log.late&&w.day>1?{daysAgo:1}:{})});log={pr:false,late:false};game.sound?.('train');await R.refresh();}catch(e){console.error(e);}busy=false;turn(true);}
// a workout that arrives by itself, as it will from Hevy
window.SwoleGame.arrived=()=>{if(!busy&&root.isConnected&&location.hash==='#day')turn(true);};
async function tomorrow(){if(busy)return;busy=true;await game.demo.nextDay();busy=false;game.go('day');}
function tell(){const d=day(),n=sc?.title;ui.canvas.setAttribute('aria-label',`Day ${d.day}${n?', '+n:''}. Your ${cls}.`);}

// ---- painting
const mid=(g,t,x,y,c)=>F.middle(g,x,y,t,'text',c||T.text,T.field[2]),left=(g,t,x,y,c)=>F.text(g,x,y,t,'text',c||T.text,T.field[2]);
const oval=(g,x,y,rx,ry)=>{g.fillStyle='#14141e';for(let j=-ry;j<=ry;j++){const s=Math.round(rx*Math.sqrt(1-(j/(ry+.6))**2));g.fillRect(x-s,y+j,s*2,1);}};
const tint=document.createElement('canvas');
function person(g){const f=feet();if(!shown){mid(g,'Loading',f.x,f.y-40);return;}
  let p=shown;if(grow){const q=(performance.now()-grow.at)/900;if(q>=1)grow=null;else p=Math.floor(q*9)%2?grow.a:grow.b;}
  let pic=p;if(clip&&!grow&&!muscle)pic=clip.list[PixelChar.frameAt(clip.pose,performance.now()-clip.at).frame%clip.list.length];const c=pic.lit&&!muscle&&!game.calm?pic.lit.frame(ui.clock):pic.lit?pic.lit.frame():pic.pic;
  const at=seat(),x=f.x-(c.width>>1)+(at?at.x:0),y=f.y-c.height+7+(at?at.y:0);if(!at)oval(g,f.x+2,f.y-1,32,3);
  if(clip||muscle||game.calm||!((ui.clock>>3)&1))g.drawImage(c,x,y);else{const b=Math.round(c.height-7-9.6*VIEW.px);g.drawImage(c,0,b,c.width,c.height-b,x,y+b,c.width,c.height-b);g.drawImage(c,0,0,c.width,b,x,y+1,c.width,b);}
  if(pic.lit&&!muscle&&!game.calm)pic.lit.sparks(g,x,y,ui.clock);
  if(grow||area()){const s=p.shape,m=area()?PixelChar.MUSCLES.indexOf(area()):-1;tint.width=s.W;tint.height=s.H;const q=tint.getContext('2d'),d=q.createImageData(s.W,s.H),on=(ui.clock>>2)&1;
    for(let i=0;i<s.W*s.H;i++){if(!s.px[i*4+3])continue;if(grow){if(Math.floor((performance.now()-grow.at)/100)%2){d.data.set([255,246,214,110],i*4);}continue;}
      const mine=s.skin[i]&&s.zones[i]===m;if(mine){const e=[1,-1,s.W,-s.W].some(o=>!(s.skin[i+o]&&s.zones[i+o]===m));if(e)d.data.set([255,240,176,on?255:200],i*4);else d.data.set([255,226,140,46],i*4);}else d.data.set([16,14,28,84],i*4);}
    q.putImageData(d,0,0);g.drawImage(tint,x,y);}}
function road(g){for(const b of ui.B){if(b.kind!=='stop')continue;const d=b.day,i=d.day,cx=b.cx,cy=17,now=i===w.day,next=ui.B.find(q=>q.kind==='stop'&&q.day.day===i+1);
    if(next){for(let x=cx+8;x<next.cx-6;x+=4){g.fillStyle='#1c1826';g.fillRect(x-1,cy-1,4,3);g.fillStyle=i<w.day?'#f0c868':'#8a8078';g.fillRect(x,cy,2,1);}}
    const n=i===7?'skull':d.status==='trained'?'plate':d.status==='rest'?'bed':d.status==='open'?'hollow':null,sel=i===(peek||w.day);
    if(n==='hollow'){Signs.draw(g,'hollow',cx-5,cy-5,'#f0c868');g.fillStyle='#1c1826';g.fillRect(cx-2,cy-2,5,5);g.fillStyle='#f0c868';g.fillRect(cx-1,cy-1,3,3);}
    else if(n){const p=Signs.art(n);Signs.draw(g,n,cx-(p.width>>1),cy-(p.height>>1),i===7&&w.day<7?'#8a8078':null);}
    else if(d.status==='missed')for(const[c,z]of[['#1c1826',1],['#e04848',0]]){g.fillStyle=c;for(let q=-3;q<=3;q++){g.fillRect(cx+q-z,cy+q-z,1+z*2,1+z*2);g.fillRect(cx+q-z,cy-q-z,1+z*2,1+z*2);}}
    else{g.fillStyle='#1c1826';g.fillRect(cx-3,cy-3,7,7);g.fillStyle='#8a8078';g.fillRect(cx-2,cy-2,5,5);}
    if(sel){const j=!game.calm&&(ui.clock>>2)&1?1:0,y=cy+10+j;g.fillStyle='#1c1826';g.fillRect(cx-4,y+1,9,4);g.fillRect(cx-2,y-1,5,2);g.fillStyle='#fce088';g.fillRect(cx-3,y+2,7,2);g.fillRect(cx-1,y,3,2);}}}
function trophies(g){const f0=feet(),f=day().day===7?{x:f0.x-100,y:f0.y}:f0,n=Math.min(5,w.prs.length),fresh=line?.sign==='trophy';if(!n||peek||day().status==='rest')return;oval(g,f.x+54,f.y+1,8+n*3,2);
  for(let i=0;i<n;i++){const x=f.x+48+[0,10,-9,5,-4][i],y=f.y-12+[0,-1,-1,-7,-7][i]-(fresh&&i===n-1?Math.max(0,Math.round(20-(performance.now()-line.at)/14)):0);if(i>2)continue;Signs.draw(g,'trophy',x,y);}
  if(n>3)for(let i=3;i<n;i++)Signs.draw(g,'trophy',f.x+48+(i===3?5:-4),f.y-20);}
function pips(g,x,y,n,of,cls2){for(let i=0;i<of;i++)Signs.draw(g,i<n?'plate':'hollow',x+i*13,y,i<n?null:T.soft);}
function draw(ui,g){const W=ui.W,H=ui.H,m=W>>1,y=top(),h=H-y,k=kindOf(),f=feet(),bw=Math.min(W-14,206),bx=m-(bw>>1);speak(performance.now());
  if(sc)ui.scene(sc,f.x,f.y);else{g.fillStyle=T.field[0];g.fillRect(0,0,W,H);}
  boss(g);person(g);if(k==='day')trophies(g);road(g);
  if(line&&(k==='day'||k==='muscle')){const p=Math.min(1,(performance.now()-line.at)/160),parts=line.text.split(/(?<=:) /),t=F.width(line.text,'text')<=W-40?[line.text]:parts.flatMap(q=>wrap(q,W-40)),ly=day().day===7?50:Math.max(52,f.y-VIEW.px*17.6-14-t.length*16);t.forEach((q,i)=>F.middle(g,m,Math.round(ly+i*16+(1-p)*6),q,'text',['#fffbe8','#fff0c0','#fcd890'],'#1c1020'));if(line.sign&&ly>=66){const s=Signs.art(line.sign);g.drawImage(s,m-(s.width>>1),Math.round(ly-28+(1-p)*6));}}
  g.drawImage(F.field(0,cls,W,h),0,y);g.drawImage(F.trim(cls,W,true),0,y-4);
  const sw=Math.min(W,215),name=k==='muscle'?up(area()):k==='log'?'Made-up workout':sheet==='goal'?'Goal':sheet==='quest'?'Quests':sheet==='prs'?'Trophies':`Day ${day().day}`;g.drawImage(F.sign(cls,sw,name),m-(sw>>1),y-15);
  if(k==='day'){if(peek){mid(g,sc?.title||'',m,y+42);if(!day().workouts.length)mid(g,'Rest day',m,y+64,T.soft);}
    else{const G=w.goal;F.glow(g,w.type,bx+3+F.width(F.GLOW[w.type].name,'text')/2,y+34,'text',game.calm?undefined:ui.clock);const n=Math.max(G.need,Math.min(7,G.done));pips(g,bx+bw-n*13+1,y+23,G.done,n);
      const q=current(),c=q===w.secret?'Secret':'Quest',done=q.status==='done',t=q.title||'No quest',room=F.width(t,'text')<bw-34;Signs.draw(g,done&&!room?'tick':'scroll',bx+1,y+(done&&!room?46:44));const count=q.status==='open'&&q.need>1?`${q.have}/${q.need}`:'',fits=F.width(t,'text')+F.width(count||' ','text')<bw-24;
      left(g,t,bx+18,y+55,q.status==='done'?T.metal[4]:q.status==='missed'?T.soft:T.text);if(done&&room)Signs.draw(g,'tick',bx+bw-12,y+46);else if(count&&fits)left(g,count,bx+bw-F.width(count,'text'),y+55,T.soft);}}
  ui.paint(cls,ui.B.filter(b=>!(k!=='day'&&b.id==='home')));
  if(k==='day'&&short()){const b=ui.B.find(b=>b.id==='today');if(b)Signs.draw(g,todays().length?'plate':'plus',b.x+(todays().length?7:9),b.y+(todays().length?6:8)+(ui.down==='today'?1:0));}
  else if(k==='day'&&!peek){const d=today(),t=todays(),b=ui.B.find(b=>b.id==='today'),ty=b.y+17,dn=ui.down==='today'?1:0;left(g,t.length?t.map(x=>x.title).join(', '):d.status==='rest'?'Rest day':'No workout yet',b.x+8,ty+dn,t.length?T.text:T.soft);
    if(hand&&(!w.fight.ready||!t.length)){Signs.draw(g,'plus',b.x+b.w-17,b.y+7+dn);}}
  if(k==='day'&&peek){const b=ui.B.find(b=>b.id==='was');if(b){const dn=ui.down==='was'?1:0;left(g,dayWork().map(x=>x.title).join(', '),b.x+8,b.y+17+dn);F.arrow(g,cls,b.x+b.w-19,b.y+5,1,dn);}}
  if(k==='log')mid(g,w.day===7&&log.late?'Too late to count':'Until Hevy is connected',m,y+31,T.soft);
  for(const b of ui.B)if(b.tick){left(g,b.label,b.x+20,b.y+16,b.on?T.text:T.soft);g.fillStyle=T.metal[0];g.fillRect(b.x+5,b.y+6,11,11);g.fillStyle=T.field[2];g.fillRect(b.x+6,b.y+7,9,9);if(b.on)Signs.draw(g,'tick',b.x+6,b.y+6);}
  if(k==='muscle'){const a=area(),M=w.muscles?.[a],n=w.workouts.filter(x=>x.muscles.includes(a)).length,lv=w.levels[a]||0,say=['Not trained yet','Buff','Extremely buff','Absurdly buff'][lv];pips(g,m-19,y+26,lv,3);mid(g,say,m,y+55,lv?T.text:T.soft);
    if(n){mid(g,`${many(M?.times??n,'workout')}${M?`, ${many(M.sets,'set')}`:''}`,m,y+74,T.soft);if(M?.top){const t=M.top.title.replace(/ \(.*\)/,'');mid(g,F.width(`${t} ${one(M.top.kg)}`,'text')<bw?`${t} ${M.top.kg?one(M.top.kg):M.top.reps+' reps'}`:t,m,y+93,T.metal[4]);}}}
  if(k==='info'&&ui.scroll){const s=ui.scroll;g.save();g.beginPath();g.rect(0,s.y,W,s.h);g.clip();let Y=s.y+4-ui.top,x=Math.max(11,m-100);for(const l of lines()){if(l.t&&Y>s.y-24&&Y<s.y+s.h+8){const o=l.sign?17:0;if(l.sign)Signs.draw(g,l.sign,x,Y+4);left(g,l.t,x+o,Y+14,l.head?T.metal[4]:l.gold?T.metal[3]:l.dim?T.soft:T.text);if(l.soft)left(g,l.soft,x+Math.min(200,W-22)-F.width(l.soft,'text'),Y+14,T.soft);}Y+=l.h;}g.restore();
    if(s.long>s.h)F.bar(g,cls,W-8,s.y+4,s.h-8,Math.min(1,ui.top/(s.long-s.h)),s.h/s.long);}}

// ---- a tap on the hero picks the muscle under it, or the nearest one
function tap(x,y){if(news.length||line){if(line)line.ms=0;}
  if(!shown||y>top()-10)return;const f=feet(),s=shown.shape,X=x-f.x+(s.W>>1),Y=y-f.y+s.H-7;let best=null,far=64;
  if(s.zones)for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){const a=X+i,b=Y+j,d=i*i+j*j;if(a<0||b<0||a>=s.W||b>=s.H||d>=far)continue;const p=b*s.W+a;if(s.skin[p]&&s.zones[p]<8){far=d;best=PixelChar.MUSCLES[s.zones[p]];}}
  if(best&&!peek){sheet=null;pick(AREAS.indexOf(best)+1);}else if(muscle||sheet){muscle=null;sheet=null;peek=null;turn();}}
const ui=PixelStage(root,game,{label:'Your hero',build,draw,tap,escape:()=>{if(muscle||sheet||peek){muscle=null;sheet=null;peek=null;turn();}},key:e=>{if(muscle&&/^Arrow(Left|Right)$/.test(e.key))pick(e.key==='ArrowLeft'?(muscle+6)%8+1:muscle%8+1);}});
hear();place();dress();ui.start();tell();
for(let i=0;i<40&&!(sc&&shown);i++)await new Promise(r=>setTimeout(r,30)); // the shell waits for the first full picture
window.__ready=()=>!!(sc&&shown);
return ui.close;}};
