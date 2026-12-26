/* The day screen: the hero almost fills the phone, today's muscles hang beside them, the week is a row of seven bars.
   Nothing trained yet: "Time to train" stands behind the hero and the rest of the day drains away in the slab at their feet.
   A workout arrives by itself from Hevy: a slab crosses the screen, then the hero flexes everything that grew.
   Day 7 shows the boss. Contract: game/SCREENS.md. Uses Big, DayArt and DayPoses from this folder. */
(window.SwoleScreens=window.SwoleScreens||{}).day={async open(root,game,params){
const F=Frames,A=DayArt,R=A.R,rules=game.rules,NAMES=window.Rules.NAMES,ALL=PixelChar.MUSCLES,TURN=DayPoses.TURN,now=()=>performance.now();
let S=rules.state(),w=S.week;if(!w){game.go('home');return()=>{};}
const cls=w.cls,T=F.WORLD[cls],KEY=T.key,CREAM=['#fffbe8','#fff0c0','#fcd890'],PALE=['#fffbe8','#fff0c0'],TILT=-7;
const NAME=m=>NAMES[m][0].toUpperCase()+NAMES[m].slice(1),many=(n,t)=>`${n} ${t}${n===1?'':'s'}`,STAGE=['Untrained','Buff','Extremely buff','Absurdly buff'],short=t=>t.replace(/ \(.*\)/,'');
const kg=n=>`${Math.round(S.unit==='lbs'?n*2.20462:n).toLocaleString('en-US')} ${S.unit==='lbs'?'lbs':'kg'}`,prize=r=>{const q=Outfit.reward(r);return q.name+(r.startsWith('scheme')?' colors':'');};
const boss=()=>/^(The|Sir|Count|Captain|Moby|Abracadabs|Bearbell|Kraken|Wyrm)/.test(w.boss.name)?w.boss.name:'the '+w.boss.name;
const letters=()=>document.fonts.check('900 20px GrenzeBig','a')&&[...document.fonts].some(f=>f.family.replace(/"/g,'')==='GrenzeBig')?0:new FontFace('GrenzeBig',`url(${game.url('grenze-900.woff2')})`,{weight:'900'}).load().then(f=>{document.fonts.add(f);}).catch(e=>console.warn(e));
const [small,large]=await Promise.all([game.image(game.url('muscles.png')),game.image(game.url('muscles-32.png')),letters()]);
const cut=(im,n)=>Object.fromEntries(ALL.map((m,i)=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(im,i*n,0,n,n,0,0,n,n);return[m,c];})),SMALL=cut(small,24),LARGE=cut(large,32);

// ---- today. mode: train (nothing yet), trained, rest, fight (day 7, ready), over (fought)
const last=()=>w.day===7,today=()=>w.days[w.day-1],mode=()=>w.fight.outcome?'over':w.fight.ready?'fight':today().status==='open'?'train':today().status==='rest'?'rest':'trained';
const none=Object.fromEntries(ALL.map(m=>[m,0])),levels=()=>({...none,...w.levels}),before=()=>({...none,...(w.day>1?w.days[w.day-2].levels:{})});
const works=d=>w.workouts.filter(x=>d.workouts.includes(x.id)),worked=()=>works(today()),sum=(L,k)=>L.reduce((a,x)=>a+x[k],0);
const fed=()=>{const n={};for(const x of worked())for(const m of x.muscles)n[m]=(n[m]||0)+x.exercises.filter(e=>e.muscles?.includes(m)).reduce((a,e)=>a+e.sets,.1);return Object.keys(n).sort((a,b)=>n[b]-n[a]);};
const left=()=>{const n=game.now?game.now():new Date(),e=new Date(n);e.setHours(24,0,0,0);const m=Math.max(1,Math.ceil((e-n)/6e4));return{h:Math.floor(m/60),m:m%60,part:Math.min(1,m/1080)};},time=()=>{const l=left();return l.h?`${l.h}h ${l.m}m`:`${l.m}m`;};
const st={pop:null,popAt:0,muscle:null,flexAt:0,day:0,turn:0,slideAt:now()+80,pr:false,late:false,fed:fed()};
let sc=null,scName='',busy=false,over=false;

// ---- pictures of the hero come from the shared worker and are kept. look() gives a finished one or asks for it
const pics=new Map(),shining=()=>{const q=Outfit.SCHEMES[w.hero.scheme];return!!(q?.legendary||q?.mythic);};
const keyOf=a=>JSON.stringify(a)+w.hero.scheme+w.hero.hair;
function get(a,later){const k=keyOf(a);let p=pics.get(k);if(p&&!later&&p.later&&!p.c){p.later=false;game.shape(...a);}
  if(!p){p={later:!!later,c:null};pics.set(k,p);if(pics.size>90){const old=pics.keys().next().value;pics.delete(old);}
    p.done=game.shape(...a,!!later).then(s=>{p.W=s.W;p.H=s.H;p.map=s.zones||null;p.lit=shining()?Outfit.dress(s,a[0],PixelChar.RAMPS):null;p.c=p.lit?p.lit.frame():game.paint(s,a[0]);if(!over)ui.draw();return p;}).catch(e=>{pics.delete(k);if(!over)console.error(e);});}
  return p;}
const look=(a,later)=>{const p=get(a,later);return p.c?p:null;};
const idle=i=>DayPoses.idle(w.hero,levels(),i),turned=i=>DayPoses.turn(w.hero,levels(),i),tiny=(pose,i)=>DayPoses.small(w.hero,levels(),pose,i);
const stance=()=>st.pop==='muscle'?null:mode()==='rest'&&!last()?'sit':last()?(mode()==='over'&&w.fight.outcome==='won'?'win':'idle'):null; // small in the scene, or null: the big hero
let job=0;
async function prepare(){const id=++job,p=stance(),frames=k=>PixelChar.clip(k,cls).frames;
  await get(p?tiny(p,0):idle(0)).done;if(id!==job||over)return;
  const next=async L=>{for(let i=0;i<L.length;i+=2){while((cur||queue.length)&&id===job&&!over)await new Promise(r=>setTimeout(r,200));await Promise.all(L.slice(i,i+2).map(a=>get(a,true).done));if(id!==job||over)return false;}return true;};
  if(!game.calm&&!await next(Array.from({length:frames(p||'idle')-1},(_,i)=>p?tiny(p,i+1):idle(i+1))))return;
  if(p){ // on day 7 the first movements of the fight get drawn while nothing else waits, so the fight starts at once
    if(last()&&mode()!=='over')for(const pose of['ready',...(cls==='elf'?['arrow']:[]),'attack','attack2','win'])if(PixelChar.CLIPS[pose])for(let i=0;i<frames(pose);i++)game.hero(w.hero,w.levels,{px:6.35,...(pose==='arrow'?{W:60,H:20}:{W:240,H:200}),yaw:24,pose,frame:i},true).catch(()=>{});return;}
  // then the hero from all sides, the nearest first, once they are left standing for a moment
  await new Promise(r=>setTimeout(r,900));if(id!==job||over)return;const L=[];for(let i=1;i<=TURN/2;i++){L.push(turned(i));if(i<TURN/2)L.push(turned(TURN-i));}await next(L);}
async function place(){const n=today().scene;if(n===scName)return;scName=n;let s=null;for(const q of[n,`${cls}-day6`])if(!s)try{s=await game.scene(q);}catch{}if(n===scName&&s&&!over){sc=s;ui.draw();}}
let foe=null;if(last())fetch(`bosses/${w.boss.id}/boss.json`).then(r=>r.json()).then(async j=>{foe={j,still:await game.image(`bosses/${w.boss.id}/stand.png`)};ui.draw();if(j.idle)foe.idle=await game.image(`bosses/${w.boss.id}/idle.png`).catch(()=>null);}).catch(()=>{});

// ---- what just happened: slabs that cross the screen, one after the other, and the hero flexing in between
const queue=[];let cur=null;const GREEN={fill:['#8ce078','#48b858','#34a048','#34a048'],ink:'#0c3c20',word:['#ffffff','#f4ffe0']},GOLD={fill:['#fce088','#e0a838','#c88c30','#c88c30'],ink:'#4c2414',word:['#ffffff','#fff6d8']},CLASS={fill:[KEY[3],KEY[2],KEY[1],KEY[1]],ink:KEY[0],word:PALE};
function hear(){st.wish=null;const N=rules.news();rules.seen();const add=(big,small,tone,sound)=>queue.push({big,small,tone,sound}),W=N.filter(n=>n.kind==='workout'),grew=Object.fromEntries(N.filter(n=>n.kind==='level').map(n=>[n.muscle,[n.from,n.to]]));
  if(W.length){const L=W.map(n=>n.workout);add(['Workout','complete'],`${many(sum(L,'sets'),'set')}, ${kg(sum(L,'kg'))}`,GREEN,'train');}
  const list=[...new Set([...(W.length?st.fed:[]),...Object.keys(grew)])];const big=!stance();if(list.length&&!game.calm&&big)queue.push({show:list,grew});
  for(const n of N){if(n.kind==='pr')add(['New PR'],short(n.pr.exercise),GOLD,'record');if(n.kind==='goal')add(['Goal','reached'],count(),GREEN,'quest');
    if(n.kind==='quest')add(['Quest','done'],n.quest.title,CLASS,'quest');if(n.kind==='secret-open')add(['Secret','quest'],'It just appeared',CLASS,'quest');if(n.kind==='secret')add(['Secret','done'],n.quest.title,GOLD,'quest');if(n.kind==='unlock')add(['Unlocked'],prize(n.reward),GOLD,'quest');}
  if(big)st.wish=()=>{for(const m of list)want(flexes(m,grew[m]));};}
// the finished size first: on a slow phone that one picture is enough
const want=L=>{for(const i of L.length>1?[3,0,2,1]:[0])get(L[i]);},grown=(L,i)=>{for(const k of[i,3,0])if(L[k]){const p=look(L[k]);if(p)return p;}return null;};
const flexes=(m,g)=>{const l=levels(),[a,b]=g||[l[m],l[m]];return Array.from({length:b>a&&!game.calm?4:1},(_,i)=>DayPoses.flex(w.hero,l,m,b>a&&game.calm?3:i,a,b));};
const growing=ms=>ms<420?0:ms<560?1:ms<900?2:3;
const quiet=()=>{queue.length=0;cur=null;ui.busy=false;};
function step(){const t=now();if(cur){if(cur.big&&t-cur.at>1650||cur.show&&(!cur.show.length||stance())){cur=null;ui.busy=false;}}
  if(!cur&&queue.length&&!st.pop&&sc&&(stance()||look(idle(0)))){cur=queue.shift();cur.at=t;ui.busy=true;if(cur.big){ui.say(cur.big.join(' ')+': '+cur.small);game.sound?.(cur.sound);}else{cur.wait=t;cur.all=[...cur.show];cur.seen={};cur.beat=cur.show.length>7?800:cur.show.length>4?1050:1500;}}}
// the muscle being shown now, or null while its pictures are not there yet
function showing(){if(!cur?.show?.length)return null;const t=now();for(;;){const m=cur.show[0];if(!m)return null;const L=flexes(m,cur.grew[m]);
    if(!cur.start){const all=L.map(a=>look(a)),end=all[L.length-1],n=t-cur.wait;if(all.every(Boolean)||end&&n>900){cur.start=t;game.sound?.('grow');}
      else if(n>(cur.slow?600:4000)){cur.slow=true;cur.seen[m]=t;cur.show.shift();cur.wait=t;continue;}else return null;} // too slow: its picture just appears
    if(t-cur.start>cur.beat){cur.show.shift();cur.start=0;cur.wait=t;continue;}return{m,ms:t-cur.start,L,up:!!cur.grew[m]};}}

// ---- the contents of the windows: rows {h, draw(g,x,y,w), tap:[...]}
const say=(g,t,x,y,c)=>F.text(g,x,y,t,'text',c||T.text,T.field[2]),line=(t,c,h=17)=>({h,draw:(g,x,y)=>say(g,t,x,y+13,c)}),gap=h=>({h,draw(){}}),para=(t,W,c)=>ui.wrap(t,W).map(q=>line(q,c));
const board=(id,label,f,o)=>({h:29,draw(g,x,y,W){F.board(g,cls,x,y,W,label,{...o,down:ui.down===id});},tap:[{id,label,x:0,y:0,h:25,f}]});
const boards=L=>({h:29,draw(g,x,y,W){const n=(W-4)>>1;L.forEach((b,i)=>F.board(g,cls,x+i*(n+4),y,n,b[1],{down:ui.down===b[0]}));},tap:L.map((b,i)=>({id:b[0],label:b[1],half:i+1,x:0,y:0,h:25,f:b[2]}))});
const tiles=(L,W)=>{const most=Math.floor((W+1)/25),n=Math.min(most,L.length),step=Math.min(29,Math.floor((W-24)/Math.max(1,n-1)));return{h:Math.ceil(L.length/n)*28+2,draw(g,x,y){L.forEach((m,i)=>g.drawImage(SMALL[m],x+i%n*step,y+Math.floor(i/n)*28));}};};
const steps=(n,of,fresh=99)=>({h:20,draw(g,x,y,W){const s=Math.floor((W-(of-1)*3)/of),G=A.GOLD;for(let i=0;i<of;i++){const on=i<n,k=on&&i>=fresh&&((ui.clock>>2)&1),X=x+i*(s+3);R(g,X,y+3,s,9,A.K);R(g,X+1,y+4,s-2,7,on?(k?G[3]:G[2]):T.field[1]);if(on){R(g,X+1,y+9,s-2,2,G[1]);R(g,X+1,y+4,s-2,1,G[3]);}}}});
const exercise=(e,W)=>{const L=ui.wrap(short(e.title),W-(e.pr?18:0)),u=`${many(e.sets,'set')}${e.text?`, top ${e.text}`:''}`,D=ui.wrap(u,W);return{h:L.length*16+D.length*16+5,draw(g,x,y){L.forEach((t,i)=>say(g,t,x,y+13+i*16));D.forEach((t,i)=>say(g,t,x,y+13+(L.length+i)*16,T.soft));if(e.pr)Signs.draw(g,'trophy',x+W-11,y+2);}};};
const count=()=>w.goal.done>w.goal.need?`${many(w.goal.done,'workout')}, goal met`:`${w.goal.done} of ${many(w.goal.need,'workout')}`;
const goal=W=>[line(w.goal.name,T.metal[4]),steps(w.goal.done,Math.max(w.goal.need,Math.min(7,w.goal.done))),line(count(),T.soft,20)];
const facts=(x,W)=>{const a=`${x.minutes} min, ${many(x.sets,'set')}`,b=kg(x.kg);return x.kg?F.width(a+', '+b,'text')>W?[a,b]:[a+', '+b]:[a];};
const workout=(x,W,pic)=>[...ui.wrap(x.title,W).map(t=>line(t,T.metal[4])),...facts(x,W).map(t=>line(t,T.soft)),gap(4),...(pic&&x.muscles.length?[tiles(x.muscles,W)]:[]),...x.exercises.map(e=>exercise(e,W)),gap(5)];
const tomorrow=async()=>{if(busy)return;busy=true;await game.demo.nextDay();busy=false;game.go('day');};
const nextDay=()=>board('next',w.day>=7?'Skip a day':'Next day',tomorrow,{dir:1});
const presets=()=>{const K=[['push','Push'],['pull','Pull'],['legs','Legs'],['upper','Upper'],['lower','Lower'],['full','Full body']],tick=(id,t,on,f)=>({h:27,draw(g,x,y,W){F.row(g,cls,x,y,W,on,ui.down===id,24);say(g,t,x+22,y+16);R(g,x+6,y+7,11,11,T.metal[0]);R(g,x+7,y+8,9,9,T.field[2]);if(on)Signs.draw(g,'tick',x+7,y+7);},tap:[{id,label:t,on,x:0,y:0,h:24,f}]});
    return[...[0,2,4].map(i=>boards(K.slice(i,i+2).map(([id,t])=>['k-'+id,t,()=>train(id)]))),tick('pr','With a new PR',st.pr,()=>{st.pr=!st.pr;ui.refresh();}),...(w.day>1?[tick('late','Done yesterday',st.late,()=>{st.late=!st.late;ui.refresh();})]:[])];};
function content(W){const k=st.pop;
  if(k==='muscle'){const m=st.muscle,l=levels()[m],b=before()[m],E=worked().flatMap(x=>x.exercises).filter(e=>e.muscles?.includes(m));return{title:NAME(m),rows:[line(STAGE[l],l>b?T.metal[4]:T.text),steps(l,3,b),...(E.length?E.map(e=>exercise(e,W)):[line(st.fed.includes(m)?'Trained today':'Not trained today',T.soft)])]};}
  if(k==='today'){const L=ALL.filter(m=>!w.muscles?.[m]?.times);return{title:'Today',rows:[...para('Finish a workout in Hevy and it shows up here by itself.',W),...(L.length&&w.day>1&&!game.demo?[gap(6),...para('Not trained this week',W,T.metal[4]),gap(4),...(L.length>3?[tiles(L,W)]:L.map(m=>({h:34,draw(g,x,y){F.slot(g,cls,x,y,SMALL[m]);say(g,NAME(m),x+37,y+19);}})))]:[]),
      ...(game.demo?[gap(8),line('Demo: pick a workout',T.metal[4],21),...presets(),nextDay()]:[])]};}
  if(k==='day'){const i=st.day,d=w.days[i],L=works(d),title='Day '+(i+1);
    if(d.status==='trained')return{title,rows:L.flatMap(x=>workout(x,W,true))};
    if(i===6&&d.status!=='rest')return{title,rows:[...ui.wrap(w.boss.name,W).map(t=>line(t,T.metal[4])),...para(w.goal.met?`You reached your goal. You will beat ${boss()}.`:w.goal.possible?`${many(w.goal.left,'more workout')} and you beat ${boss()}.`:'Your goal is out of reach this week.',W),gap(8),...goal(W)]};
    return{title,rows:d.status==='rest'?[line('Rest day',T.metal[4])]:d.status==='missed'?[line('Missed',T.metal[4]),...para('No workout and no rest day.',W,T.soft)]:[line(d.status==='open'?'Nothing trained yet':'Not reached yet')]};}
  if(k==='quest'){const one=(q,title)=>q.status==='none'?[]:q.status==='hidden'?[line(title,T.metal[4]),...para('Finish a quest to reveal it.',W,T.soft)]:[{L:ui.wrap(q.title||title,W-18),get h(){return this.L.length*17;},draw(g,x,y){this.L.forEach((t,i)=>say(g,t,x,y+13+i*17,T.metal[4]));if(q.status==='done')Signs.draw(g,'tick',x+W-12,y+2);}},...para(q.text,W),...(q.status==='missed'?[line('Missed this week',T.soft)]:q.need>1&&q.need<8?[steps(q.have,q.need)]:q.need>1?[line(`${q.have} of ${q.need}`,T.soft)]:[]),...(q.gives?para(`Title: ${q.gives.title.name}`,W,T.soft):[]),...(q.gives?.pose?para(`Pose: ${q.gives.pose.name}`,W,T.soft):[]),gap(9)];
    return{title:'Quests',rows:[...goal(W),gap(6),...(w.quests?.length?w.quests:[w.quest]).flatMap(q=>one(q,'Quest')),...one(w.secret,'Secret quest')]};}
  if(k==='settings')return{title:'Settings',rows:[board('sound',game.muted?'Sound off':'Sound on',()=>{game.mute(!game.muted);ui.refresh();}),board('how','How to play',()=>game.go('intro',{from:'day'})),...(game.restart?[board('restart','Restart week',()=>game.restart())]:[]),...(game.tools?[board('tools','Test tools',()=>game.tools())]:[]),...(game.leave?[board('hevy','Hevy and privacy',()=>game.go('settings',{from:'day'}))]:[])]};
  if(k==='trouble')return{title:'Notice',rows:[...(S.problem?para(S.problem==='offline'?'No internet right now. Your workouts show up when it is back.':'Hevy does not answer right now. Your workouts show up a little later.',W):[]),...(S.saveProblem?[...(S.problem?[gap(6)]:[]),...para('Your last change could not be saved. Check your internet and try it again.',W)]:[])]};
  if(k==='tent')return{title:'Rest day',rows:[...para(today().status==='rest'?'Your hero takes it easy today.':'Make today a rest day? A workout still counts if you train later.',W),gap(6),board('rest-yes',today().status==='rest'?'Get up':'Rest today',()=>{const on=today().status!=='rest';if(on)game.sound?.('rest');close();try{rules.rest(on);}catch(e){console.warn(e.code||e);}fresh();},{main:true})]};
  return{title:'',rows:[]};}
async function train(kind){if(busy)return;busy=true;const o={pr:st.pr,...(st.late&&w.day>1?{daysAgo:1}:{})};st.pr=st.late=false;close();try{game.demo.log(kind,o);await rules.refresh();}catch(e){console.error(e);}busy=false;fresh();}
function fresh(){S=rules.state();w=S.week;if(!w)return game.go('home');st.fed=fed();st.turn=0;hear();place();prepare();st.wish?.();ui.refresh();tell();}

// ---- the window: low while the hero shows something, else in the middle. Long contents scroll
function windowBox(){const W=ui.W,H=ui.H,low=st.pop==='muscle',bw=Math.min(W-14,196),inn=Math.min(W-38,172),tall=c=>c.rows.reduce((a,r)=>a+r.h,0),most=st.pop==='muscle'?Math.max(76,Math.round(H*.3)):H-104,wide=content(inn),rolls=tall(wide)>most,c=rolls?content(inn-8):wide,long=tall(c),h=rolls?most:long,bh=h+32,up=st.pop==='muscle'&&['glutes','quads','hamstrings','calves'].includes(st.muscle);
  const x=(W-bw)>>1,y=low?(up?58:H-bh-42):Math.round((H-bh)/2)+6;return{...c,x,y,w:bw,h:bh,in:inn-(rolls?8:0),ix:x+((bw-inn)>>1),iy:y+24,rolls,view:h,long};}
function open(k,m){if(st.pop===k&&k!=='muscle')return close();quiet();st.pop=k;st.popAt=now();st.muscle=k==='muscle'?m:null;st.flexAt=0;ui.toTop();if(k==='muscle')want(flexes(m,gained(m)));ui.refresh();}
function close(){st.pop=st.muscle=null;ui.refresh();}
const gained=m=>{const a=before()[m],b=levels()[m];return b>a&&st.fed.includes(m)?[a,b]:null;};

// ---- where things are
const floor=()=>ui.H-(full()?48:last()?104:game.demo?98:58),full=()=>!stance();
const hx=()=>last()&&!st.pop?(ui.W>>1)-24:(ui.W>>1)-2-(full()&&mode()==='trained'&&st.fed.length&&st.fed.length<5?st.pop==='muscle'||cur?.show?20:st.pop?0:12:0);
// the camps are composed around a place left of the middle, so that both ends of the camp stay in view
const sx=()=>hx()-(mode()==='rest'&&!last()?cls==='knight'?24:34:0);
const tight=()=>ui.H<352&&full(); // on short phones headgear reaches up to the week, so the day stands on the left and the time on the right
const slabY=()=>ui.H-108,cramped=()=>ui.H<350; // on short phones the boss would hide the big words, so the button says them
function build(){const W=ui.W,H=ui.H,B=[],M=mode(),bw=Math.floor((W-34)/7)-3;
  w.days.forEach((d,i)=>B.push({id:'d'+(i+1),kind:'bar',i,x:8+i*(bw+3),y:9,w:i===6?bw+20:bw,bw,h:12,tight:true,label:i===6?'Day 7, the boss':`Day ${i+1}, ${{trained:'workout done',rest:'rest day',missed:'missed',open:'today',future:'not reached yet'}[d.status]}`,f(){if(i===w.day-1&&d.status==='open'&&i<6)return open('today');st.day=i;st.pop=null;open('day');}}));
  if(S.problem||S.saveProblem)B.push({id:'trouble',kind:'trouble',label:'Notice',x:tight()?14+F.width('Day '+w.day,'text'):8,y:M==='train'||tight()?34:56,w:15,h:14,f:()=>open('trouble')});
  if(full()&&M==='trained'){const L=st.fed,end=game.demo?slabY()+6:floor()-10,y0=tight()?54:44,two=L.length>4||y0+(L.length-1)*52+50>end,s=two?32:40,most=2*(Math.floor((end-62-42)/42)+1),shown=two&&L.length>most?L.slice(0,most-1):L,n=shown.length<L.length?most:L.length,gapY=two?Math.min(46,Math.floor((end-62-42)/Math.max(1,Math.ceil(n/2)-1))):52;
    if(shown!==L)B.push({id:'more',kind:'more',n:L.length-shown.length,x:6,y:62+((most-1)>>1)*gapY,w:32,h:32,label:`${L.length-shown.length} more trained today`,f(){st.day=w.day-1;open('day');}}); // the rest is in the window of the day
    shown.forEach((m,i)=>B.push({id:'m-'+m,kind:'muscle',m,s,x:two&&i%2?6:W-s-6,y:two?62+(i>>1)*gapY:y0+i*gapY,w:s,h:s,label:NAME(m)+', trained today',on:st.muscle===m,f:()=>st.muscle===m?close():open('muscle',m)}));}
  const slab=(id,label,f,o)=>B.push({id,kind:'slab',label,x:4,y:slabY(),w:W-8,h:60,f,...o});
  if(M==='train')slab('today',`Time to train, ${time()} left today`,()=>open('today'),{part:left().part,word:()=>time()+' left'});
  if(M==='fight')slab('fight','Fight the boss',()=>game.go('fight',{weekId:w.id}),{word:()=>cramped()?'Time to fight':'Fight'});
  if(M==='over')slab('result','See the battle again',()=>game.go('fight',{weekId:w.id}),{word:()=>'Watch again'});
  if(M==='trained'){B.push({id:'today',label:'Day '+w.day+', what you trained',x:tight()?4:(W>>1)-30,y:30,w:60,h:22,tight:true,f(){st.day=w.day-1;open('day');}});}
  if(game.demo&&(M==='trained'||M==='rest'))slab('next','Next day',tomorrow,{word:()=>'Next day',dir:1});
  const tent=['train','rest'].includes(M)||last()&&today().status==='open',L=[['bag','Gear','bag'],['quest','Quests','scroll'],['settings','Settings','settings'],...(tent?[['tent','Rest day']]:[])],n=L.length+1,s=Math.floor((W-n*30)/(n+1));
  B.push({id:'home',kind:'home',label:'Main screen',x:s+8,y:H-24,w:13,h:15,f:()=>game.go('home')});
  L.forEach(([id,label,p],i)=>B.push({id:id==='tent'?'rest':id,pop:id,kind:'icon',label,x:s+(i+1)*(30+s),y:H-(p?31:32),w:30,h:30,pic:p?F.icon(p):A.pic('tent'),f:()=>id==='bag'?game.go('wardrobe',{from:'day'}):open(id)}));
  if(!st.pop){ui.win=null;return B;}
  const b=ui.win=windowBox(),C=[];let y=0;for(const r of b.rows){for(const t of r.tap||[]){const tw=t.half?(b.in-4)>>1:t.w||b.in,tx=t.half===2?tw+4:t.x;C.push({...t,x:tx+(b.rolls?0:b.ix),y:y+t.y+(b.rolls?0:b.iy),w:tw,tight:true,inside:b.rolls});}y+=r.h;}
  if(b.rolls)ui.scroll={x:b.ix,y:b.iy,w:b.in+8,h:b.view,long:b.long};
  C.push({id:'close',kind:'closer',label:'Close',x:b.x+b.w-14,y:b.y-8,w:17,h:18,f:close});
  // the other muscles stay within reach, unless the window lies over them
  const free=q=>q.y+q.h+9<b.y-14||q.y>b.y+b.h;return[...B.filter(q=>q.kind!=='muscle'||st.pop!=='muscle'||free(q)).map(q=>q.kind==='muscle'&&st.pop==='muscle'?q:{...q,f:null}),...C];}

// ---- painting
const label=(g,t,x,y,f='text')=>F.middle(g,x,y,t,f,CREAM,A.K),oval=(g,x,y,rx,ry)=>{g.fillStyle='#14141e';for(let j=-ry;j<=ry;j++){const s=Math.round(rx*Math.sqrt(1-(j/(ry+.6))**2));g.fillRect(x-s,y+j,s*2,1);}};
const slide=()=>game.calm?1:Math.max(0,Math.min(1,(now()-st.slideAt)/260)),fits=new Map();
// the largest letters that fit into a width
function fit(t,most,size,least,o){const k=[t,most,size,o.fill,o.edge].join();if(!fits.has(k)){if(fits.size>60)fits.clear();let n=size,p;do p=Big.word(t,{...o,size:n});while(p.width>most&&--n>=least);fits.set(k,p);}return fits.get(k);}
const image=(p,moving)=>p.lit?p.lit.frame(moving&&!game.calm?ui.clock:undefined):p.c;
const at=(p,x,y)=>[x-(p.W>>1),y-p.H+7];
let held=null;
// the outline of what was trained today, glowing on the body
function glow(g,p,X,Y){if(!p.map||!st.fed.length||mode()!=='trained')return;const k=st.fed.join();if(p.rimFor!==k){p.rimFor=k;const on=new Set(st.fed.map(m=>ALL.indexOf(m))),W=p.W,c=document.createElement('canvas');c.width=W;c.height=p.H;const q=c.getContext('2d');q.fillStyle='rgba(255,160,40,.42)';for(let i=0;i<p.map.length;i++)if(on.has(p.map[i]))q.fillRect(i%W,i/W|0,1,1);q.fillStyle='#ffe89a';for(let i=W;i<p.map.length-W;i++)if(on.has(p.map[i])&&[1,-1,W,-W].some(o=>p.map[i+o]!==p.map[i]))q.fillRect(i%W,i/W|0,1,1);p.rim=c;}
  g.globalAlpha=[110,130,155,185,215,245,245,215,185,155,130,110][game.calm?5:(ui.clock>>1)%12]/255;g.drawImage(p.rim,X,Y);g.globalAlpha=1;}
// the ring on the floor: the hero can be turned
function ring(g,x,y){const P=[];for(let a=20;a<=160;a+=1.5){const k=a*Math.PI/180;P.push([Math.round(x+4+Math.cos(k)*66),Math.round(y+1+Math.sin(k)*9)]);}const gap=p=>Math.abs(p[0]-x-4)<24;
  for(const[c,o]of[[A.K,1],['#fff0b8',0]])for(const p of P)if(!gap(p))R(g,p[0]-o,p[1]-o,1+o*2,1+o*2,c);for(const s of[-1,1]){const p=s<0?P[P.length-1]:P[0];for(const[c,o]of[[A.K,1],['#fff0b8',0]])for(let i=0;i<4;i++)R(g,p[0]-i-o,p[1]-4+i-o,i*2+1+o*2,1+o*2,c);}}
function breathe(g,p,X,Y){const c=image(p,true);if(game.calm||(ui.clock>>3)&1)return g.drawImage(c,X,Y);const b=190;g.drawImage(c,0,b,p.W,p.H-b,X,Y+b,p.W,p.H-b);g.drawImage(c,0,0,p.W,b,X,Y+1,p.W,b);}
function enemy(g){if(!foe||!last()||st.pop==='muscle'||w.fight.outcome==='won')return;const j=foe.j,o=j.stand?.foot||[96,200],a=j.at||[270,338],x=Math.round(hx()+a[0]-183-o[0]),y=Math.round(floor()+a[1]-342-o[1]);
  if(foe.idle&&!game.calm){const n=j.idle.frames||j.idle.n||16,c=j.idle.cols||4,bw=foe.idle.width/c,bh=foe.idle.height/Math.ceil(n/c),i=Math.floor(ui.clock/12*(j.idle.fps||5))%n;g.drawImage(foe.idle,i%c*bw,Math.floor(i/c)*bh,bw,bh,x,y,bw,bh);}else g.drawImage(foe.still,x,y);}
function hero(g){const p=stance(),x=p==='sit'?sx():hx(),y=floor(),t=now(),M=mode();
  if(p){const f=game.calm?PixelChar.CLIPS[p].still:PixelChar.frameAt(p,t).frame,s=look(tiny(p,f))||look(tiny(p,0));let X=x,Y=y;if(p==='sit'&&sc){const a=PixelChar.CLIPS.sit.at[cls];X+=a.x-sc.feet[0];Y+=a.y-sc.feet[1];}else oval(g,x+2,y-1,32,3);if(s)g.drawImage(image(s,true),...at(s,X,Y));return;}
  oval(g,x+4,y-1,56,5);if(!st.pop&&!cur)ring(g,x,y);
  if(st.pop==='muscle'){const m=st.muscle,L=flexes(m,gained(m)),end=look(L[L.length-1]);if(st.flexAt||L.every(a=>look(a))||end&&t-st.popAt>900){if(!st.flexAt)st.flexAt=t;const i=L.length>1?growing(t-st.flexAt):0;held=grown(L,i);g.drawImage(image(held),...at(held,x+(L.length>1&&i===2&&ui.clock&1?1:0),y));return;}if(held){g.drawImage(image(held),...at(held,x,y));return;}}
  const s=showing();if(s){const L=s.L,i=L.length>1?growing(s.ms):0,q=grown(L,i);if(q){held=q;g.drawImage(image(q),...at(q,x+(i===2&&!game.calm&&ui.clock&1?1:0),y));if(!cur.seen[s.m]&&s.ms>520)cur.seen[s.m]=t;if(s.up&&s.ms>560)label(g,NAME(s.m)+' +1',x+2,Math.max(74,y-262-Math.min(8,Math.floor((s.ms-560)/40))),'sign');return;}}
  if(cur?.show&&held){g.drawImage(image(held),...at(held,x,y));return;}
  if(st.turn){let q=null;for(let d=0;d<=TURN/2&&!q;d++)for(const k of[st.turn+d,st.turn-d]){const n=(k+TURN)%TURN,a=pics.get(keyOf(n?turned(n):idle(0)));if(a?.c){q=a;break;}}for(const d of[0,1,-1]){const n=(st.turn+d+TURN)%TURN;if(n)get(turned(n),d!==0);}if(q){held=q;const[X,Y]=at(q,x,y);breathe(g,q,X,Y);glow(g,q,X,Y);}return;}
  const f=game.calm?0:PixelChar.frameAt('idle',t).frame,q=look(idle(f),true)||look(idle(0));if(!q){if(held)g.drawImage(image(held),...at(held,x,y));return;}held=q;const[X,Y]=at(q,x,y);g.drawImage(image(q,true),X,Y);if(q.lit&&!game.calm)q.lit.sparks(g,X,Y,ui.clock);glow(g,q,X,Y);}
// one muscle trained today: its picture in a gold frame with its three stages under it
function tile(g,b){let t=1e9;if(cur?.big&&queue.some(q=>q.show)||queue[0]?.show&&!st.pop)return;if(cur?.show&&cur.all.includes(b.m)){if(!cur.seen[b.m])return;t=now()-cur.seen[b.m];}
  const s=b.s,x=b.x,y=b.y+(ui.down===b.id?1:0),G=A.GOLD,pop=t<160&&!game.calm?2:0,on=b.on||pop;R(g,x-pop,y-1-pop,s+pop*2,s+2+pop*2,A.K);R(g,x-1-pop,y-pop,s+2+pop*2,s+pop*2,A.K);R(g,x-pop,y-pop,s+pop*2,s+pop*2,on?G[3]:G[2]);R(g,x,y,s,1,G[3]);R(g,x,y,1,s,G[3]);R(g,x,y+s-1,s,1,G[1]);R(g,x+s-1,y,1,s,G[1]);R(g,x+2,y+2,s-4,s-4,A.K);R(g,x+3,y+3,s-6,s-6,T.tray[on?1:0]);R(g,x+3,y+3,s-6,2,T.field[2]);g.drawImage((s===40?LARGE:SMALL)[b.m],x+4,y+(s===40?5:4));
  const k=ui.clock%40;if(!game.calm&&k<20)for(let j=3;j<s-3;j++){const l=Math.max(3,k*4-14-(j>>1)),e=Math.min(s-3,k*4-9-(j>>1));if(e>l)R(g,x+l,y+j,e-l,1,'rgba(255,251,224,.5)');}
  const n=levels()[b.m],was=before()[b.m],p=Math.floor((s-2)/3);for(let i=0;i<3;i++){const X=x+1+i*p;R(g,X,y+s+2,p-1,6,A.K);R(g,X+1,y+s+3,p-3,4,i<n?(i>=was&&!game.calm&&((ui.clock>>2)&1)?G[3]:G[2]):'#3c3448');}}
function more(g,b){if(cur||queue.length||st.pop)return;const y=b.y+(ui.down===b.id?1:0),G=A.GOLD;R(g,b.x,y-1,32,34,A.K);R(g,b.x-1,y,34,32,A.K);R(g,b.x,y,32,32,G[2]);R(g,b.x,y,32,1,G[3]);R(g,b.x,y+31,32,1,G[1]);R(g,b.x+2,y+2,28,28,A.K);R(g,b.x+3,y+3,26,26,T.tray[0]);F.middle(g,b.x+16,y+21,'+'+b.n,'sign',CREAM,A.K);}
// the word stands behind the hero like on a poster
function poster(g,over_,word){const W=ui.W,t=Big.word(over_,{size:30,tilt:TILT,fill:'#fffbe8',edge:A.K,line:1}),p=fit(word,W-6,Math.floor(W*.5),30,{tilt:TILT,fill:CREAM,edge:A.K,line:2,drop:KEY[1],depth:5}),y=Math.max(58,floor()-(last()?270:262)),s=slide();
  g.drawImage(t,10-Math.round((1-s)*120),y-2);g.drawImage(p,((W-p.width)>>1)+Math.round((1-s)*160),y+10);}
// the slab at the hero's feet is one big button. Its letters and arrows lie on the same slant. part: how much of it is still filled
function slab(g,b){const W=ui.W,w_=W-14,h=32,o={tilt:TILT,cut:6,edge:A.K,line:1},all=Big.slab(w_,h,{...o,fill:b.part===undefined?[KEY[3],KEY[2],KEY[2]]:KEY[0]}),x=((W-all.width)>>1)+Math.round((1-slide())*W),y=b.y+(ui.down===b.id?2:0);
  g.drawImage(all,x,y);if(b.part!==undefined){const f=Big.slab(w_,h,{...o,fill:[KEY[3],KEY[2],KEY[2]]}),n=Math.round(8+(w_-8)*left().part);g.drawImage(f,0,0,n,f.height,x,y,n,f.height);}
  Big.on(g,fit(b.word(),w_-80,27,16,{tilt:TILT,fill:PALE,edge:A.K,line:1}),all,x,y);
  const c=ui.clock>>1;for(const q of[-1,1])Big.on(g,Big.arrows(2,13,{tilt:TILT,dir:b.dir||-q,lit:game.calm?1:c%4,fill:'#fffbe8',dim:KEY[2],edge:A.K}),all,x,y,q*(w_/2-20),TILT);}
// one moment: a big slab from the left, a small dark one from the right
function moment(g){const t=now()-cur.at,W=ui.W,C=cur.tone,inn=game.calm?1:Math.min(1,t/180),away=game.calm?0:Math.max(0,(t-1420)/200),e=1-(1-inn)**3,x=Math.round((e-1)*W+away*W*1.2),two=cur.big.length>1,q=t>180&&t<1420&&!game.calm?Math.round((t-180)/300):0;
  const a=Big.slab(W+30,two?82:54,{tilt:TILT,cut:0,fill:C.fill,edge:A.K,line:2}),b=Big.slab(W-24,28,{tilt:TILT,cut:7,fill:'#1c1826',edge:A.K,line:1}),y=Math.round(ui.H*(two?.36:.4)),ax=((W-a.width)>>1)+x,bx=W-b.width+6-x,by=y+a.height-24,n=Math.floor(W*.235),up=Math.round(n*.44),o={tilt:TILT,fill:C.word,edge:C.ink,line:1,drop:C.ink,depth:3};
  if(t<130&&!game.calm)R(g,0,0,W,ui.H,'rgba(255,252,232,.5)');g.drawImage(b,bx,by);Big.on(g,fit(cur.small,W-46,23,14,{tilt:TILT,fill:PALE,edge:A.K,line:1}),b,bx,by);g.drawImage(a,ax,y);
  if(two){Big.on(g,Big.word(cur.big[0],{...o,size:n}),a,ax+q-8,y-up+4);Big.on(g,Big.word(cur.big[1],{...o,size:n}),a,ax+q+8,y+up);}else Big.on(g,fit(cur.big[0],W-16,Math.floor(W*.26),20,o),a,ax+q,y);}
function top(g){const M=mode(),W=ui.W,l=left();for(const b of ui.B)if(b.kind==='bar'){A.bar(g,b.x,b.y,b.bw,w.days[b.i].status,b.i===w.day-1,game.calm?0:ui.clock);if(b.i===6)Signs.draw(g,'skull',W-20,b.y);if(b.kind==='bar'&&ui.down===b.id)R(g,b.x,b.y,b.bw,12,'rgba(255,251,224,.25)');}
  const side=tight(),t=l.h?l.h+'h':l.m+'m',gx=side?W-22-F.width(t,'text'):8;if(side)F.text(g,8,46,'Day '+w.day,'text',CREAM,A.K);else label(g,'Day '+w.day,W>>1,46);if(M==='trained'||M==='rest'){g.drawImage(A.pic('glass'),gx,side?34:36);F.text(g,gx+14,side?46:48,t,'text',CREAM,A.K);}
  const b=ui.B.find(b=>b.kind==='trouble');if(b){const x=b.x,y=b.y+(ui.down==='trouble'?1:0);for(let j=0;j<13;j++){const s=Math.floor(j/2)+1;R(g,x+7-s,y+j,s*2+1,1,A.K);if(j>1&&j<12)R(g,x+8-s,y+j,s*2-1,1,j<4?A.GOLD[3]:A.GOLD[2]);}R(g,x+7,y+5,1,4,A.K);R(g,x+7,y+10,1,1,A.K);}}
function draw(ui,g){const W=ui.W,H=ui.H,M=mode();if(sc)ui.scene(sc,sx(),floor());else R(g,0,0,W,H,T.field[0]);step();
  if(!st.pop&&!cur?.big){if(M==='train')poster(g,'Time to','train');if(M==='fight'&&!cramped())poster(g,'Time to','fight');if(M==='over')poster(g,'You',w.fight.outcome==='won'?'won':'lost');}
  enemy(g);hero(g);g.drawImage(F.field(0,cls,W,30),0,H-30);g.drawImage(F.trim(cls,W,true),0,H-34);top(g);
  for(const b of ui.B){const dn=ui.down===b.id;if(b.kind==='icon')g.drawImage(b.pic,b.x+3,b.y+3+(dn?1:0)-(st.pop===b.pop?1:0));if(b.kind==='home')F.arrow(g,cls,b.x,b.y,-1,dn);if(b.kind==='muscle')tile(g,b);if(b.kind==='more')more(g,b);if(b.kind==='slab'&&!st.pop&&!cur)slab(g,b);}
  if(cur?.big)moment(g);if(st.pop&&ui.win)pane(g,ui.win);}
function pane(g,b){const age=game.calm?9:Math.floor((now()-st.popAt)/60);if(st.pop!=='muscle')F.veil(g,ui.W,ui.H);if(!F.popup(g,cls,b.x,b.y,b.w,b.h,b.title,{age}))return;
  g.save();let y=b.iy;if(b.rolls){g.beginPath();g.rect(b.ix-2,b.iy,b.in+4,b.view);g.clip();y-=ui.top;}for(const r of b.rows){if(!b.rolls||y>b.iy-r.h&&y<b.iy+b.view)r.draw(g,b.ix,y,b.in);y+=r.h;}g.restore();
  if(b.rolls)F.bar(g,cls,b.ix+b.in+4,b.iy,b.view,Math.min(1,ui.top/(b.long-b.view)),b.view/b.long);const x=ui.B.find(q=>q.id==='close');if(x)F.closer(g,cls,x.x,x.y,ui.down==='close');}

// ---- tapping the body picks a muscle, dragging turns the hero
function under(px,py){const n=st.turn&&!st.pop?st.turn:0,s=pics.get(keyOf(n?turned(n):idle(0)));if(!full()||!s?.map)return null;const X=px-(hx()-(s.W>>1)),Y=py-(floor()-s.H+7);let best=null,far=80;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){const a=X+i,b=Y+j,q=i*i+j*j;if(a<0||b<0||a>=s.W||b>=s.H||q>=far)continue;const z=s.map[b*s.W+a];if(z<ALL.length){far=q;best=ALL[z];}}return best;}
let moved=false;
function tap(x,y){if(moved){moved=false;return;}if(cur||queue.length){quiet();ui.refresh();return;}const b=ui.win;if(st.pop){if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return;const m=st.pop==='muscle'&&under(x,y);if(m&&m!==st.muscle)return open('muscle',m);return close();}const m=under(x,y);if(m)open('muscle',m);}
function tell(){ui.canvas.setAttribute('aria-label',`Day ${w.day}. Your ${cls}. ${{train:'Nothing trained yet',trained:'Trained today: '+st.fed.map(m=>NAMES[m]).join(', '),rest:'Rest day',fight:'The boss is waiting',over:'The battle is over'}[mode()]}.`);}
const spin=n=>{quiet();st.turn=(n%TURN+TURN)%TURN;ui.draw();};
const ui=PixelStage(root,game,{label:'Your hero',build,draw,tap,escape:()=>{if(st.pop)close();},key:e=>{if(!st.pop&&full()&&/^Arrow(Left|Right)$/.test(e.key))spin(st.turn+(e.key==='ArrowLeft'?1:-1));}});
{const c=ui.canvas;let from=null,t0=0;c.style.touchAction='none';const X=e=>(e.clientX-c.getBoundingClientRect().left)/ui.u;c.addEventListener('pointerdown',e=>{moved=false;if(full()&&!st.pop){from=X(e);t0=st.turn;c.setPointerCapture(e.pointerId);}});
  c.addEventListener('pointermove',e=>{if(from===null)return;const x=X(e);if(!moved&&Math.abs(x-from)<4)return;moved=true;const n=((t0-Math.round((x-from)/7))%TURN+TURN)%TURN;if(n!==st.turn)spin(n);});for(const k of['pointerup','pointercancel'])c.addEventListener(k,()=>{from=null;});}
// a workout that arrives by itself, and news about the connection
const arrived=window.SwoleGame.arrived=()=>{if(!busy&&!over&&root.isConnected)fresh();};
hear();place();prepare();st.wish?.();ui.start();tell();
const ready=()=>!!sc&&!!(stance()?look(tiny(stance(),0)):look(idle(0)));for(let i=0;i<40&&!ready();i++)await new Promise(r=>setTimeout(r,30)); // the shell waits for the first full picture
st.slideAt=now()+120;window.__ready=ready;if(game.test||window.__watch)window.__day={st,ui,mode,fresh,open,close,get cur(){return cur;},queue};
return()=>{over=true;job++;pics.clear();window.__day=window.__ready=null;if(window.SwoleGame.arrived===arrived)window.SwoleGame.arrived=null;ui.close();};}};
