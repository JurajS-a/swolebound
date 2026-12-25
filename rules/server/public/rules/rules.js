/* SwoleBound: the whole game logic, no screens. Format of everything it returns: ../DATA.md
   Browser: window.Rules (load character-creation's rewards.js first). Node: require('./rules.js').
   The save holds only choices and finished weeks. The running week is worked out from the workouts every time,
   so a workout that is added, changed or deleted in Hevy is always right. */
(function(root){
'use strict';
const HOUR=36e5,GRACE=6*HOUR;               // saved up to 6 hours after its end = logged in time, also across midnight
const CLASSES=['elf','knight','pirate'],MUSCLES=['chest','shoulders','biceps','triceps','forearms','core','upperback','lowerback','glutes','quads','hamstrings','calves'];
const SLOTS=['head','shorts','shoes','extra'];
const TYPES={chill:{name:'Chill',need:1,max:2},grinding:{name:'Grinding',need:3,max:4},beast:{name:'Beast mode',need:5,max:7}};
const B=(cls,...l)=>l.map(([id,name])=>({id,name,cls}));
const BOSSES=[
  ...B('knight',['dumbbell-ogre','Dumbbell Ogre'],['deadlifter','The Deadlifter'],['sir-skipsalot','Sir Skipsalot'],['count-repula','Count Repula'],['dragon-flye','Dragon Flye'],['skull-crusher','Skull Crusher']),
  ...B('elf',['bearbell','Bearbell'],['abracadabs','Abracadabs'],['treeceps','Treeceps'],['calf-raiser','The Calf Raiser'],['hamstringer','The Hamstringer'],['wyrm-up','Wyrm-Up']),
  ...B('pirate',['kraken-a-sweat','Kraken a Sweat'],['captain-peg-day','Captain Peg Day'],['hammerhead-curl','Hammerhead Curl'],['crabs-of-steel','Crabs of Steel'],['rest-day-siren','The Rest Day Siren'],['moby-thicc','Moby Thicc'])];
// Hevy's muscle groups -> the 12 of the body. Only the main muscle of an exercise counts, never the ones that help. Cardio, full body and "other" build none.
const AREA={chest:'chest',shoulders:'shoulders',neck:'shoulders',biceps:'biceps',triceps:'triceps',forearms:'forearms',abdominals:'core',lats:'upperback',upper_back:'upperback',traps:'upperback',lower_back:'lowerback',
  glutes:'glutes',abductors:'glutes',quadriceps:'quads',adductors:'quads',hamstrings:'hamstrings',calves:'calves'};
const AREANAME={chest:'chest',shoulders:'shoulders',biceps:'biceps',triceps:'triceps',forearms:'forearms',core:'abs',upperback:'upper back',lowerback:'lower back',glutes:'glutes',quads:'quads',hamstrings:'hamstrings',calves:'calves'};
const LEGS=['glutes','quads','hamstrings','calves'];

/* ---------- small tools ---------- */
const fail=(code,text)=>{const e=new Error(text||code);e.code=code;throw e;};
const zeros=()=>Object.fromEntries(MUSCLES.map(m=>[m,0]));
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0),clone=x=>JSON.parse(JSON.stringify(x));
const fmt={};
function dateIn(ms,tz){ // the calendar date in a time zone, YYYY-MM-DD
  const f=fmt[tz]||(fmt[tz]=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}));
  const p=Object.fromEntries(f.formatToParts(ms).map(x=>[x.type,x.value]));return`${p.year}-${p.month}-${p.day}`;}
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const between=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5);
const homeZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const total=(kg,unit)=>unit==='lbs'?Math.round(kg*2.20462/50)*50+' lbs':kg+' kg'; // a whole workout
function weight(kg,unit){const v=unit==='lbs'?Math.round(kg*2.20462*2)/2:Math.round(kg*100)/100;return v+(unit==='lbs'?' lbs':' kg');}
const far=(m,unit)=>unit==='lbs'?`${(m/1609.344).toFixed(m<161?2:1)} mi`:m<1000?`${Math.round(m)} m`:`${(m/1000).toFixed(1)} km`;
// names are typed by players. The game's font has plain letters only: accents go, a name without any letter left gets a general one
const TURN={đ:'d',Đ:'D',ø:'o',Ø:'O',ł:'l',Ł:'L',ß:'ss',æ:'ae',Æ:'Ae',œ:'oe',Œ:'Oe',ı:'i'};
const plain=(t,other)=>{const s=String(t??'').replace(/[đĐøØłŁßæÆœŒı]/g,c=>TURN[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[‘`´]/g,'’').replace(/[“”]/g,'"').replace(/—/g,'–').replace(/[^\x20-\x7e’–…]+/g,' ').replace(/\s+/g,' ').trim();
  if(!/[a-z]/i.test(s))return /\d/.test(s)&&!/[^\x20-\x7e’–…]/.test(t)?s:other;return s.length>60?s.slice(0,59).trimEnd()+'…':s;};
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return h>>>0;}

/* ---------- reading workouts ---------- */
const num=v=>typeof v==='number'&&isFinite(v)?v:0,ms=t=>{const v=Date.parse(t);return isNaN(v)?null:v;};
const e1=s=>s.kg*(1+s.reps/30);             // estimated strength for one rep (Epley)
function kindOf(type,sets){ // how an exercise is measured: [first measure, second measure]
  if(type==='bodyweight_assisted_reps')return'help';
  if(type==='weight_reps')return'lift';
  if(type==='bodyweight_reps'||type==='reps_only')return'reps';
  if(type==='duration')return'time';
  if(type==='weight_duration')return'hold';
  if(type==='distance_duration')return sets.some(s=>s.meters)?'distance':'time';
  if(type==='short_distance_weight')return'carry';
  return sets.some(s=>s.kg&&s.reps)?'lift':sets.some(s=>s.reps)?'reps':sets.some(s=>s.meters)?'distance':'time';
}
// one Hevy workout -> what the rules need. null when nothing was done in it
function read(w,T){
  const start=ms(w.start_time);if(start===null)return null;
  const end=Math.max(start,ms(w.end_time)??start),created=ms(w.created_at)??end,by=new Map();
  for(const x of w.exercises||[]){
    const sets=(x.sets||[]).filter(s=>s.type!=='warmup').map(s=>({kg:num(s.weight_kg),reps:num(s.reps),seconds:num(s.duration_seconds),meters:num(s.distance_meters)})).filter(s=>s.reps||s.seconds||s.meters||s.kg);
    if(!sets.length)continue;const id=x.exercise_template_id||x.title,t=T[id];
    if(by.has(id))by.get(id).sets.push(...sets);
    else by.set(id,{id,title:plain(x.title,'')||plain(t?.title,'Exercise'),sets,type:t?.type,first:t?.primary_muscle_group});
  }
  const ex=[...by.values()];if(!ex.length)return null;
  const own=zeros();
  for(const x of ex){x.kind=kindOf(x.type,x.sets);const a=AREA[x.first];x.areas=a?[a]:[];if(a)own[a]+=x.sets.length;
    x.volume=x.kind==='help'?0:sum(x.sets,s=>s.kg*s.reps);x.best=best(x);}
  return{id:String(w.id),title:plain(w.title,'Workout'),start,end,created,ex,own,sets:sum(ex,x=>x.sets.length),reps:sum(ex,x=>sum(x.sets,s=>s.reps)),kg:sum(ex,x=>x.volume)};
}
const trainedBy=own=>MUSCLES.filter(m=>own[m]>0);
function best(x){const k=x.kind,by=k==='lift'?s=>s.kg*1e6+s.reps:k==='help'?s=>-s.kg*1e6+s.reps:k==='reps'?s=>s.kg*1e6+s.reps:k==='time'?s=>s.seconds:k==='distance'?s=>s.meters:k==='hold'?s=>s.kg*1e6+s.seconds:s=>s.kg*1e6+s.meters;
  return x.sets.reduce((a,b)=>by(b)>by(a)?b:a);}

/* Records. Hevy's API does not say which sets were records, so they are found here: every workout is held against all
   workouts that were SAVED before it. By saving time, so a workout logged late can never take an earned record away.
   Doing an exercise for the first time sets the mark and is no record. At most one record per exercise and workout. */
const SECOND={reps:'reps',help:'reps',hold:'seconds',carry:'meters'},NAME={reps:'reps',seconds:'time',meters:'distance'};
function record(x,old){
  const S=x.sets,k=x.kind,pick=f=>S.reduce((a,b)=>f(b)>f(a)?b:a);
  if(k==='lift'){
    const L=S.filter(s=>s.kg&&s.reps);if(!L.length)return null;const top=L.reduce((a,b)=>b.kg>a.kg||(b.kg===a.kg&&b.reps>a.reps)?b:a);
    const O=old.filter(s=>s.kg&&s.reps);if(!O.length)return null;const was=O.reduce((a,b)=>b.kg>a.kg||(b.kg===a.kg&&b.reps>a.reps)?b:a);
    if(top.kg>was.kg+.05)return{kind:'weight',set:top,before:was};
    const F=L.filter(s=>s.reps<=15);if(!F.length)return null;const st=F.reduce((a,b)=>e1(b)>e1(a)?b:a),so=O.filter(s=>s.reps<=15).reduce((a,b)=>!a||e1(b)>e1(a)?b:a,null);
    return so&&e1(st)>e1(so)*1.002?{kind:'strength',set:st,before:so}:null;
  }
  if(k==='time'||k==='distance'){const f=k==='time'?'seconds':'meters',a=pick(s=>s[f]),o=old.reduce((p,q)=>q[f]>p[f]?q:p);return o[f]&&a[f]>o[f]*1.001?{kind:k,set:a,before:o}:null;}
  const f=SECOND[k],sign=k==='help'?-1:1,done=S.filter(s=>s[f]);if(!done.length)return null;
  const key=s=>sign*s.kg,top=done.reduce((a,b)=>key(b)>key(a)||(key(b)===key(a)&&b[f]>a[f])?b:a),O=old.filter(s=>s[f]);if(!O.length)return null;
  const was=O.reduce((a,b)=>key(b)>key(a)||(key(b)===key(a)&&b[f]>a[f])?b:a);
  if(key(top)>key(was)+.05)return{kind:k==='help'?'help':'weight',set:top,before:was};
  for(const s of[...done].sort((a,b)=>b[f]-a[f])){const same=O.filter(o=>key(o)>=key(s)-.05);if(same.some(o=>Math.abs(o.kg-s.kg)<.3)){const m=same.reduce((a,b)=>b[f]>a[f]?b:a);if(s[f]>m[f])return{kind:NAME[f],set:s,before:m};}}
  return null;
}
// more reps than last time with at least the same weight
function moreReps(x,last){if(!['lift','reps','help'].includes(x.kind))return false;const o=best({kind:x.kind,sets:last}),ok=x.kind==='help'?s=>s.kg<=o.kg+.05:s=>s.kg>=o.kg-.05;return o.reps>0&&x.sets.some(s=>ok(s)&&s.reps>o.reps);}
function history(data,now){
  const seen=new Set(),W=[];
  for(const w of data.workouts||[]){if(!w||seen.has(w.id))continue;seen.add(w.id);const r=read(w,data.templates||{});if(r&&r.start<=now+6e5&&r.created<=now+6e5)W.push(r);}
  W.sort((a,b)=>a.created-b.created||a.start-b.start||(a.id<b.id?-1:1));
  const past=new Map(),last=new Map();
  W.forEach((w,i)=>{w.nr=i;w.prs=[];w.more=[];w.fresh=[];
    for(const x of w.ex){const o=past.get(x.id);
      if(o){const r=record(x,o);if(r)w.prs.push({x,...r});if(moreReps(x,last.get(x.id)))w.more.push(x.title);o.push(...x.sets);}
      else{w.fresh.push(x.title);past.set(x.id,[...x.sets]);}
      last.set(x.id,x.sets);}
  });
  return W;
}

/* ---------- what quests give: a victory pose and a title, only for the week they were earned in ----------
   Pose ids are clips of PixelChar (character-art). Names have at most 16 letters, one line on a phone */
const list=o=>Object.entries(o).map(([id,name])=>({id,name}));
const POSES=list({win_biceps:'Double biceps',win_lats:'Lat spread',win_crab:'Most muscular',win_chest:'Side chest',win_back:'Back flex',win_abs:'Abs and legs',win_press:'Overhead press',win_bolt:'Lightning bolt'});
const TITLES=list({survivor:'Leg Day Survivor',goblin:'Gains Goblin',reaper:'Rep Reaper',plates:'Plate Collector',chalk:'Chalk Wizard',prophet:'Protein Prophet',snack:'Snack Destroyer',royalty:'Rack Royalty',bard:'Dumbbell Bard',nap:'Nap Champion',
  bandit:'Barbell Bandit',officer:'Flex Officer',grip:'Grip Reaper',quadzilla:'Quadzilla',sleeves:'Sleeve Ripper',gremlin:'Gym Gremlin',swolemate:'Swole Mate',oneset:'One More Set',unit:'Certified Unit',warmup:'Warm-up Hero',abs:'Ab Architect',curls:'Curl Conjurer',bench:'Bench Boss',sweat:'Sweat Sorcerer'});
const RARE=list({chosen:'Chosen Swole One',gravity:"Gravity's Enemy",legend:'Walking Legend',flex:'The Final Flex',folklore:'Gym Folklore',eternal:'Swole Eternal',menace:'Mythic Menace',absolute:'Absolute Unit'}); // only from secret quests
const POSE=Object.fromEntries(POSES.map(x=>[x.id,x])),TITLE=Object.fromEntries([...TITLES,...RARE].map(x=>[x.id,x]));
const shuffled=(L,seed)=>[...L].sort((a,b)=>hash(`${seed}|${a.id}`)-hash(`${seed}|${b.id}`));

/* ---------- quests ----------
   c: {type, W: workouts that may count (in time, this quest's turn), before: workouts from before the week, areas: areas trained in those W, arg} */
const target=c=>{const o=c.before.filter(w=>w.kg).slice(-5);return Math.ceil(sum(o,w=>w.kg)/(o.length||1)*1.1/50)*50;};
const Q={
  record:{title:'Break a record',text:()=>'Set a PR on any exercise this week.',need:()=>1,have:c=>sum(c.W,w=>w.prs.length),old:3},
  rep:{title:'One more rep',text:()=>'Do one more rep than last time on any exercise, with the same weight or more.',need:()=>1,have:c=>sum(c.W,w=>w.more.length),old:3},
  legs:{title:'Never skip leg day',text:c=>c.type==='chill'?'Train your legs once this week.':'Train your legs on two days this week.',need:c=>c.type==='chill'?1:2,have:c=>new Set(c.W.filter(w=>w.muscles.some(m=>LEGS.includes(m))).map(w=>w.date)).size},
  core:{title:'Guard your middle',text:c=>c.type==='chill'?'Train your abs once this week.':'Train your abs on two days this week.',need:c=>c.type==='chill'?1:2,have:c=>c.areas.core},
  areas:{title:'Train it all',text:c=>`Train ${Q.areas.need(c)} of your ${MUSCLES.length} muscle groups this week.`,need:c=>({chill:5,grinding:7,beast:9})[c.type],have:c=>MUSCLES.filter(m=>c.areas[m]).length},
  sets:{title:'Long haul',text:()=>'Do 16 sets in one workout. Warm-up sets do not count.',need:()=>16,have:c=>Math.max(0,...c.W.map(w=>w.sets))},
  fresh:{title:'New trick',text:()=>'Do an exercise you have never logged before.',need:()=>1,have:c=>sum(c.W,w=>w.fresh.length),old:5},
  heavy:{title:'Heavy load',text:c=>`Lift ${total(target(c),c.unit)} in one workout, 10% more than your usual.`,need:()=>1,have:c=>c.W.filter(w=>w.kg>=target(c)).length,old:5}};
const S={
  records:{title:'Record hunter',text:c=>c.type==='chill'?'Set one more PR this week.':'Set two more PRs this week.',need:c=>c.type==='chill'?1:2,have:c=>sum(c.W,w=>w.prs.length),old:3,not:'record'},
  reps:{title:'And another one',text:c=>`Do one more rep than last time on ${S.reps.need(c)} exercises.`,need:c=>c.type==='chill'?2:3,have:c=>sum(c.W,w=>w.more.length),old:3,not:'rep'},
  forgotten:{title:'Forgotten muscle',text:c=>`Train your ${AREANAME[c.arg]} before the week ends.`,need:()=>1,have:c=>c.areas[c.arg]},
  bossday:{title:'Boss day workout',text:()=>'Train on day 7.',need:()=>1,have:c=>c.W.filter(w=>w.day===7).length},
  long:{title:'Go the distance',text:()=>'Do 20 sets in one workout. Warm-up sets do not count.',need:()=>20,have:c=>Math.max(0,...c.W.map(w=>w.sets)),not:'sets'}};
const pickFrom=(pool,seed,ok)=>{const l=Object.keys(pool).filter(ok);return l[hash(seed)%l.length];};
// the three quests of a week, the same three until the week starts. New players only get what needs no history
const threeQuests=(id,cls,old)=>Object.keys(Q).filter(k=>old>=(Q[k].old||0)).sort((a,b)=>hash(`q|${id}|${cls}|${a}`)-hash(`q|${id}|${cls}|${b}`)).slice(0,3);
function questState(def,id,c,over){const need=def.need(c),have=Math.min(need,def.have(c));return{status:have>=need?'done':over?'missed':'open',id,title:def.title,text:def.text(c),have,need};}
// on how many days each area was trained
const areasOf=W=>{const a=zeros();for(const m of MUSCLES)a[m]=new Set(W.filter(w=>w.muscles.includes(m)).map(w=>w.date)).size;return a;};
const givesOf=q=>q.title?{title:{...TITLE[q.title]},pose:{...POSE[q.pose]}}:null;
function quests(week,W,before,end,over,unit){ // W: this week's workouts that were logged in time, oldest first
  const own=week.quests||[{id:week.quest||'legs'}],c=L=>({type:week.type,W:L,before,areas:areasOf(L),unit}); // a week begun with an older version has one quest, which gives nothing
  let first=0;
  const quests=own.map(q=>{const def=Q[q.id]||Q.legs,o={...questState(def,q.id,c(W),over),gives:givesOf(q)};
    if(o.status==='done'){let n=1;while(n<W.length&&def.have(c(W.slice(0,n)))<o.need)n++;o.workout=W[n-1].id;if(!first||n<first)first=n;}return o;});
  if(!first)return{quests,secret:{status:over?'none':'hidden'}};
  const by=W[first-1],saved=dateIn(by.created,week.tz),left=between(saved>by.date?saved:by.date,end);
  if(left<1)return{quests,secret:{status:'none'}};
  const sofar=areasOf(W.slice(0,first)),low=[...MUSCLES].sort((a,b)=>sofar[a]-sofar[b]||hash(week.id+a)-hash(week.id+b))[0];
  const id=pickFrom(S,`s|${week.id}|${week.cls}|${week.type}|${by.day}`,k=>before.length>=(S[k].old||0)&&!own.some(q=>q.id===S[k].not));
  const secret={...questState(S[id],id,{...c(W.slice(first)),arg:low},over),gives:week.quests?{title:{...shuffled(RARE,'r'+week.id)[0]},pose:{...shuffled(POSES,'p'+week.id).find(x=>!own.some(q=>q.pose===x.id))}}:null};
  return{quests,secret};
}
// what the finished quests earned, to pick from after a won fight
const prizes=(L,lost)=>{const G=lost?[]:L.filter(q=>q.status==='done'&&q.gives).map(q=>q.gives);return{titles:G.map(g=>g.title),poses:G.map(g=>g.pose)};};
const picked=p=>({pick:p?{...p}:null,title:p?.title?{...TITLE[p.title]}:null,pose:p?.pose||null});

/* ---------- one week ---------- */
function restScene(cls,d){const n=Math.ceil(d/2);return cls==='knight'&&n===1?'knight-rest':`${cls}-rest${n}`;}
function buildWeek(week,H,now,unit){
  const tz=week.tz,end=addDays(week.start,6),today=dateIn(now,tz),day=Math.max(1,Math.min(7,between(week.start,today)+1)),ended=today>end;
  const lastLate=addDays(week.start,5),mine=[],tooLate=[],before=[];
  for(const w0 of H){
    const date=dateIn(w0.start,tz);if(date<week.start)before.push(w0);if(date<week.start||date>end)continue;
    const saved=dateIn(w0.created,tz),late=saved>date&&w0.created-w0.end>GRACE;
    const w={...w0,date,day:between(week.start,date)+1,late,muscles:trainedBy(w0.own)};
    (late&&saved>lastLate?tooLate:mine).push(w);
  }
  const intime=mine.filter(w=>!w.late),show=[...mine].sort((a,b)=>a.start-b.start);
  const muscles=Object.fromEntries(MUSCLES.map(m=>[m,{times:0,sets:0,reps:0,kg:0,top:null,days:[]}]));
  let trained=zeros(),room=7-TYPES[week.type].need-week.rests.filter(d=>!show.some(w=>w.date===d)).length;
  const cap=t=>week.force?.levels?Object.fromEntries(MUSCLES.map(m=>[m,week.force.levels[m]||0])):Object.fromEntries(MUSCLES.map(m=>[m,Math.min(3,t[m])]));
  const days=Array.from({length:7},(_,i)=>{
    const d=i+1,date=addDays(week.start,i),L=show.filter(w=>w.day===d),pressed=week.rests.includes(date);
    if(L.length){const own=zeros();for(const w of L)for(const m of MUSCLES)own[m]+=w.own[m];
      trained={...trained};for(const m of trainedBy(own)){trained[m]++;muscles[m].times++;muscles[m].days.push(d);}}
    // the goal leaves room for some rest days (4 when grinding). Empty days are rest days as long as there is room, after that they are missed
    const gone=date<today&&!!week.had?.includes(date),status=L.length?'trained':date>today?'future':gone?'missed':pressed?'rest':date===today?'open':room>0?'rest':'missed';if(status==='rest'&&!pressed)room--;
    return{day:d,date,status,auto:status==='rest'&&!pressed,scene:d<7&&status==='rest'?restScene(week.cls,d):`${week.cls}-day${d}`,workouts:L.map(w=>w.id),late:L.some(w=>w.late),levels:cap(trained)};
  });
  for(const w of show)for(const x of w.ex)for(const m of x.areas){const t=muscles[m];t.sets+=x.sets.length;t.reps+=sum(x.sets,s=>s.reps);t.kg+=x.volume;if(x.kind==='lift'&&(!t.top||x.best.kg>t.top.kg||(x.best.kg===t.top.kg&&x.best.reps>t.top.reps)))t.top={title:x.title,kg:x.best.kg,reps:x.best.reps};}
  for(const m of MUSCLES)muscles[m].kg=Math.round(muscles[m].kg);
  const say=(k,s)=>k==='time'||!s.kg&&!s.reps&&!s.meters?clock(s.seconds):k==='distance'?far(s.meters,unit):k==='help'?`${weight(s.kg,unit)} help x ${s.reps}`:k==='reps'&&!s.kg?`${s.reps} reps`:s.reps?`${weight(s.kg,unit)} x ${s.reps}`:s.seconds?`${weight(s.kg,unit)}, ${clock(s.seconds)}`:`${weight(s.kg,unit)}, ${Math.round(s.meters)} m`;
  const prs=show.flatMap(w=>w.prs.map(p=>({workout:w.id,day:w.day,exercise:p.x.title,kind:p.kind,text:say(p.kind,p.set),...p.set,before:{...p.before},late:w.late,counts:!w.late})));
  const T=TYPES[week.type],done=days.filter(d=>d.status==='trained').length;
  const open=days.filter(d=>d.status!=='trained'&&(d.date>=today||day<7&&!ended)).length;   // before day 7 an empty day can still be filled by a late log
  const goal={type:week.type,name:T.name,need:T.need,max:T.max,done,met:done>=T.need,left:Math.max(0,T.need-done),possible:done+open>=T.need};
  const over=ended||!!week.fought,{quests:tasks,secret}=quests(week,intime,before,end,over,unit);
  const levels=days[6].levels;
  const F=week.fought,win=F?F.outcome==='won':goal.met;
  const lifts=show.flatMap(w=>w.ex.filter(x=>x.kind==='lift').map(x=>({title:x.title,kg:x.best.kg,reps:x.best.reps}))).sort((a,b)=>b.kg-a.kg||b.reps-a.reps);
  const summary=w=>({id:w.id,title:w.title,start:new Date(w.start).toISOString(),day:w.day,minutes:Math.round((w.end-w.start)/6e4),sets:w.sets,reps:w.reps,kg:Math.round(w.kg),muscles:w.muscles,late:w.late,prs:w.prs.length,
    exercises:w.ex.map(x=>{const p=w.prs.find(p=>p.x===x),b=x.best;return{title:x.title,sets:x.sets.length,kg:b.kg,reps:b.reps,seconds:b.seconds,meters:b.meters,volume:Math.round(x.volume),text:say(x.kind,b),muscles:x.areas,pr:p?{kind:p.kind,text:say(p.kind,p.set)}:null};})});
  const workouts=show.map(summary),turns=days.filter(d=>d.status==='trained').map(d=>{const L=workouts.filter(w=>w.day===d.day);
    return{day:d.day,date:d.date,title:L.map(w=>w.title).join(' + '),kg:sum(L,w=>w.kg),sets:sum(L,w=>w.sets),prs:sum(L,w=>w.prs),exercises:L.flatMap(w=>w.exercises)};}),boss=BOSSES.find(b=>b.id===week.boss)||BOSSES.find(b=>b.cls===week.cls);
  return{id:week.id,start:week.start,end,tz,day,type:week.type,cls:week.cls,hero:clone(week.hero),boss:{...boss},goal,days,trained,levels,muscles,workouts,tooLate:tooLate.map(summary),prs,quests:tasks,quest:tasks.find(q=>q.status!=='done')||tasks[0],secret,prizes:prizes([...tasks,secret],F?.outcome==='lost'),...picked(week.pick),turns,powers:[],
    stats:{workouts:workouts.length,days:done,sets:sum(workouts,w=>w.sets),reps:sum(workouts,w=>w.reps),kg:sum(workouts,w=>w.kg),minutes:sum(workouts,w=>w.minutes),prs:prs.length,best:lifts[0]||null},
    fight:{ready:!F&&(ended||day===7&&days[6].status!=='open'),outcome:F?F.outcome:null,expected:win?'won':'lost',bossLeft:win?0:Math.max(.1,Math.round((1-goal.done/goal.need)*100)/100)},earned:[]};
}
const clock=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;

/* ---------- weeks finished before the body had 12 muscle groups ----------
   They kept back, arms and legs as one group each. The exercises say which muscle it was: Hevy's own answer if the exercise is
   still among the workouts, else the name. Everything about muscles in the week is then counted again */
const SPLIT={arms:[/tricep|skull|dip|kickback|push ?down|jm press|close grip/i,'triceps','biceps'],back:[/deadlift|hyperext|back extension|good ?morning|superman|rack pull/i,'lowerback','upperback'],
  legs:[/romanian|stiff|leg curl|hamstring|nordic|glute.ham/i,'hamstrings',/glute|hip|abduct|kickback|bridge|swing/i,'glutes','quads']};
const older=w=>!!w?.levels&&['arms','back','legs'].some(m=>m in w.levels);
function to12(w,H){
  const known=new Map();for(const h of H)for(const x of h.ex)known.set(x.title,x.areas);
  const area=(title,m)=>{const s=SPLIT[m];if(!s)return MUSCLES.includes(m)?m:null;for(let i=0;i<s.length-1;i+=2)if(s[i].test(title))return s[i+1];return s[s.length-1];};
  const one=e=>({...e,muscles:known.get(e.title)||(e.muscles||[]).map(m=>area(e.title,m)).filter(Boolean)}),W=(w.workouts||[]).map(x=>{const E=(x.exercises||[]).map(one);return{...x,exercises:E,muscles:MUSCLES.filter(m=>E.some(e=>e.muscles.includes(m)))};});
  const muscles=Object.fromEntries(MUSCLES.map(m=>[m,{times:0,sets:0,reps:0,kg:0,top:null,days:[]}]));
  for(const x of W)for(const e of x.exercises)for(const m of e.muscles){const t=muscles[m];t.sets+=e.sets||0;t.kg+=e.volume||0;if(!t.days.includes(x.day))t.days.push(x.day);if(e.kg&&e.reps&&(!t.top||e.kg>t.top.kg))t.top={title:e.title,kg:e.kg,reps:e.reps};}
  for(const t of Object.values(muscles)){t.days.sort();t.times=t.days.length;}
  const upto=d=>Object.fromEntries(MUSCLES.map(m=>[m,Math.min(3,muscles[m].days.filter(x=>x<=d).length)]));
  const trained=Object.fromEntries(MUSCLES.map(m=>[m,muscles[m].times]));
  return{...w,workouts:W,muscles,trained,levels:upto(7),days:(w.days||[]).map(d=>({...d,levels:upto(d.day)})),turns:w.turns?.map(t=>({...t,exercises:(t.exercises||[]).map(one)}))};
}

/* ---------- counting for achievements ---------- */
function count(weeks){ // finished weeks and, last, the running one
  const c={streak:0,weeks:0,run:0,quests:0,lost:0};for(const k of CLASSES)c[k]={bosses:0,weeks:0,beast:0,grinding:0,chill:0,prs:0};
  let row=0,end=null;
  for(const w of[...weeks].sort((a,b)=>a.start<b.start?-1:1)){
    const k=c[w.cls];k.prs+=w.prs.filter(p=>p.counts).length;c.quests+=[...(w.quests||[w.quest]),w.secret].filter(q=>q.status==='done').length;
    if(!w.fight.outcome)continue;k.weeks++;
    if(w.fight.outcome==='won'){k.bosses++;k[w.type]++;c.run++;row=end&&between(end,w.start)<=4?row+1:1;}else{c.lost++;c.run=0;row=0;}
    end=w.end;c.streak=Math.max(c.streak,c.run);c.weeks=Math.max(c.weeks,row);
  }
  return c;
}

/* ---------- the game ---------- */
function browserStore(key){const at=u=>u?`${key}:${u}`:key;return{read:u=>root.localStorage.getItem(at(u)),write:(t,u)=>root.localStorage.setItem(at(u),t)};}
const blank=()=>({v:1,week:null,past:[],seen:null,all:false});
function create(opt){
  const source=opt.source,now=opt.now||(()=>new Date()),zone=opt.tz||homeZone(),store=opt.store||browserStore(opt.key||'swolebound-save-1');
  const R=()=>opt.rewards||root.Rewards||{LIST:[],BY:{},have:()=>0,unlocked:()=>[]};
  let save=blank(),data=null,problem=null,user=null,cache=null,turn=0,writing=Promise.resolve(),saveProblem=null;
  const T=()=>+now(),unit=()=>user?.weight_unit==='lbs'?'lbs':'kg';
  function keep(){turn++;const text=JSON.stringify(save),u=user?.id;writing=writing.then(()=>store.write(text,u)).then(()=>{saveProblem=null;},e=>{saveProblem=String(e&&(e.code||e.message)||e);});return writing;}
  async function pull(how){try{const d=await source[how]();data=d;user=d.user||null;problem=d.problem||null;}catch(e){problem=String(e&&(e.code||e.message)||e);}turn++;}
  async function load(){
    await pull('load');const text=opt.save?typeof opt.save==='string'?opt.save:JSON.stringify(opt.save):await store.read(user?.id),given=!!opt.save;opt.save=null;save=blank();
    if(text){let s=null;try{s=JSON.parse(text);}catch{}
      if(s&&s.v>1)fail('newer-save','This save was made by a newer version of the game.');
      if(s&&s.v===1&&Array.isArray(s.past))save={...blank(),...s,past:s.past.map(w=>({quests:[w.quest],prizes:{titles:[],poses:[]},...picked(null),...w}))};else await store.write(text,(user?.id||'')+'-broken');}
    const was=save.past.some(older)||older(save.week?.fought?.snap),H=was&&data?history(data,T()):[];
    if(was){save.past=save.past.map(w=>older(w)?to12(w,H):w);const f=save.week?.fought;if(older(f?.snap))f.snap=to12(f.snap,H);}
    turn++;if(save.seen&&older(save.seen)){const w=view().week;if(w&&save.week)save.seen.levels={...w.levels};} // what grew under the old groups is no news
    if(given||was)keep();remember();return state();
  }
  // which days of the running week have held a workout, kept in the save so that a deletion in Hevy can be told from a rest day
  function remember(){if(!save.week||save.week.fought||!data||problem)return;const{week}=view(),w=save.week;if(!week||!w||w.fought)return;
    const had=new Set(w.had),n=had.size;for(const d of week.days)if(d.status==='trained')had.add(d.date);if(had.size>n){w.had=[...had].sort();keep();}}
  const refresh=async()=>{await pull('refresh');if(saveProblem&&saveProblem!=='save-newer')keep();remember();return state();};
  source.listen?.(async()=>{const s=await refresh();opt.onChange?.(s);}); // a workout arrived by itself
  function view(){ // everything, worked out again after any change and once a minute
    const t=T(),id=`${turn}|${Math.floor(t/6e4)}`;if(cache?.id===id)return cache;
    const H=data?history(data,t):[];
    if(save.week&&!save.week.fought&&data&&!problem){ // day 7 is over and nobody opened the fight: the week settles itself
      const close=addDays(save.week.start,7),read=data.synced??t;
      if(dateIn(t,save.week.tz)>=close&&dateIn(read,save.week.tz)>=close){const w=buildWeek(save.week,H,t,unit());
        // a workout of the last evening may still arrive during the night, so a lost week waits
        if(w.goal.met||dateIn(read-GRACE,save.week.tz)>=close)settle(w,true);}
    }
    if(save.week?.fought&&dateIn(t,save.week.tz)>addDays(save.week.start,6)){ // fought and day 7 is over: the week becomes history
      let w=save.week.fought.snap;const F=save.week.fought;if(data){w=buildWeek(save.week,H,t,unit());w.fight={...w.fight,...keepFight(save.week.fought.snap)};w.goal=save.week.fought.snap.goal;}
      w=clone(w);w.earned=gained(w);w.fight.watched=!F.auto;save.past.push(w);save.week=null;keep();return view();
    }
    let week=null;
    if(save.week){week=!data&&save.week.fought?clone(save.week.fought.snap):buildWeek(save.week,H,t,unit());
      if(save.week.fought)week.fight={...week.fight,...keepFight(save.week.fought.snap)};if(!data||dateIn(t,week.tz)>week.end&&(problem||dateIn(data.synced??t,week.tz)<=week.end))week.fight.ready=false;/* not before the last day was read */week.earned=gained(week);}
    return cache={id,H,week,t};
  }
  function settle(week,auto){const snap=clone(week);snap.fight.outcome=week.fight.expected;snap.fight.ready=false;snap.earned=gained(snap);if(snap.fight.outcome==='lost')snap.prizes=prizes([],true);save.week.fought={at:new Date(T()).toISOString(),outcome:snap.fight.outcome,auto,snap};return snap;}
  const keepFight=s=>({ready:false,outcome:s.fight.outcome,expected:s.fight.expected,bossLeft:s.fight.bossLeft,watched:true});
  const gained=w=>{const had=new Set(R().unlocked(count(save.past)));return R().unlocked(count([...save.past,w])).filter(x=>!had.has(x));};
  function state(){
    const{week,t}=view(),L=R().LIST,past=[...save.past].sort((a,b)=>a.start<b.start?1:-1),last=past[0],today=dateIn(t,save.week?.tz||zone);
    const counts=count(week?[...save.past,week]:save.past),before=R().unlocked(count(save.past)),isNew=week?week.earned:[],all=L.map(a=>a.gives);
    const from=week?addDays(week.end,1):last&&last.end>=today?addDays(last.end,1):today,phase=!week?'new':week.fight.outcome?'over':week.day===7?'boss':'travel';
    return{today,phase,canStart:!week&&from<=today,startFrom:from,week,past,counts,
      achievements:L.map(a=>({...a,have:Math.min(a.need,R().have(a,counts)),done:R().have(a,counts)>=a.need,isNew:isNew.includes(a.gives)})),
      owned:save.all?all:[...before,...isNew],isNew,wearable:save.all?all:[...before,...isNew],unlockAll:save.all,
      unit:unit(),user:user?{name:user.username||user.name}:null,problem,saveProblem};
  }
  function chooseBoss(cls,id){
    const L=BOSSES.filter(b=>b.cls===cls&&(!opt.bosses||opt.bosses.includes(b.id))),P=L.length?L:BOSSES.filter(b=>b.cls===cls),met=Object.fromEntries(P.map(b=>[b.id,save.past.filter(w=>w.boss.id===b.id).length])),low=Math.min(...Object.values(met));
    const C=P.filter(b=>met[b.id]===low);return C[hash(`b|${id}|${cls}`)%C.length].id;}
  function plan(type,cls,wish){
    if(!TYPES[type])fail('unknown-type');if(!CLASSES.includes(cls))fail('unknown-class');
    const id=dateIn(T(),zone),{H}=view(),before=H.filter(w=>dateIn(w.start,zone)<id),three=threeQuests(id,cls,before.length);
    if(wish&&!three.includes(wish))fail('unknown-quest');
    // titles and poses that were on offer least often come first
    const often=k=>{const n={};for(const w of save.past)for(const q of w.quests||[])if(q.gives)n[q.gives[k].id]=(n[q.gives[k].id]||0)+1;return x=>n[x.id]||0;},rank=(L,k)=>{const f=often(k);return shuffled(L,`${k}|${id}|${cls}`).sort((a,b)=>f(a)-f(b));},T3=rank(TITLES,'title'),P3=rank(POSES,'pose');
    const quests=three.map((q,i)=>({id:q,title:T3[i].id,pose:P3[i].id}));if(wish)quests.unshift(...quests.splice(three.indexOf(wish),1));
    return{id,before,quests,boss:chooseBoss(cls,id)};}
  // the three quests the week will have, and what each gives
  function choices({type,cls}){const p=plan(type,cls),c={type,W:[],before:p.before,areas:zeros(),unit:unit()};
    return p.quests.map(q=>({id:q.id,title:Q[q.id].title,text:Q[q.id].text(c),have:0,need:Q[q.id].need(c),gives:givesOf(q),reward:null}));}
  const offer=o=>({quests:choices(o),quest:choices(o)[0],boss:{...BOSSES.find(b=>b.id===plan(o.type,o.cls).boss)}});
  function allowed(hero,s){for(const n of[...SLOTS.map(k=>`${hero.cls}/${k}/${hero[k]}`),'scheme/'+hero.scheme])if(R().BY[n]&&!s.wearable.includes(n))fail('locked-gear',n);}
  function start({type,hero,boss,quest}){
    const s=state();if(s.phase==='travel')fail('week-running');if(s.phase==='boss')fail('fight-first');if(!s.canStart)fail('too-early');
    const p=plan(type,hero?.cls,quest);if(boss&&!BOSSES.some(b=>b.id===boss&&b.cls===hero.cls))fail('unknown-boss');
    allowed(hero,s);
    save.week={id:p.id,start:p.id,tz:zone,type,cls:hero.cls,hero:clone(hero),boss:boss||p.boss,quests:p.quests,rests:[]};save.seen=null;keep();remember();return state();
  }
  // change gear, colors or hair during the week, until the fight. Everything else about the hero stays as it began
  function dress(o={}){
    const s=state();if(!s.week)fail('no-week');if(s.week.fight.outcome)fail('already-fought');
    const change=Object.fromEntries([...SLOTS,'scheme','hair'].filter(k=>o[k]!==undefined).map(k=>[k,o[k]])),hero={...save.week.hero,...change};
    allowed({cls:hero.cls,...change},s);save.week.hero=hero;keep();return state();
  }
  function rest(on){
    const{week}=view();if(!week)fail('no-week');if(week.fight.outcome)fail('already-fought');const today=dateIn(T(),week.tz);if(today>week.end)fail('fight-first');
    if(week.days[week.day-1].status==='trained')fail('trained-today');
    const r=new Set(save.week.rests);on===false?r.delete(today):r.add(today);save.week.rests=[...r];keep();return state();
  }
  function fight(){
    const{week}=view();if(!week)fail('no-week');if(week.fight.outcome)fail('already-fought');if(!week.fight.ready)fail('not-ready');
    const had=week.earned,snap=settle(week,false);snap.fight.watched=true;
    const unlocked=snap.earned.filter(x=>!had.includes(x));if(save.seen?.week===week.id)save.seen.keys.push(...unlocked.map(x=>'unlock:'+x));keep();state();
    return{outcome:snap.fight.outcome,unlocked,week:clone(snap)};
  }
  // after a won fight: the pose and title that stay with this battle. null takes one off, a left out one stays. Works for the running week and for past ones
  function pick(id,{pose,title}={}){
    const past=save.past.find(w=>w.id===id),{week}=view(),w=past||(week?.id===id?week:null);if(!w)fail('no-week');if(w.fight.outcome!=='won')fail('not-won');
    const p={pose:w.pick?.pose||null,title:w.pick?.title||null};
    for(const[k,v,L]of[['pose',pose,w.prizes.poses],['title',title,w.prizes.titles]]){if(v===undefined)continue;if(v!==null&&!L.some(x=>x.id===v))fail('not-earned',String(v));p[k]=v;}
    if(past)Object.assign(past,picked(p));else{save.week.pick=p;Object.assign(save.week.fought.snap,picked(p));}
    keep();return state();
  }
  // the player has seen the battle of a week that settled itself
  function watched(id){const w=save.past.find(w=>w.id===id);if(w&&!w.fight.watched){w.fight.watched=true;keep();}return state();}
  /* what is new since the player last looked */
  function facts(w){
    const L=[];const add=(key,o)=>L.push({key,...o});add('day:'+w.day,{kind:'day',day:w.day});
    for(const x of w.workouts){add('workout:'+x.id,{kind:x.late?'late':'workout',workout:x});for(const p of w.prs)if(p.workout===x.id)add(`pr:${x.id}:${p.exercise}`,{kind:'pr',pr:p});}
    for(const m of MUSCLES)if(w.levels[m])add(`level:${m}:${w.levels[m]}`,{kind:'level',muscle:m,to:w.levels[m]});
    for(const q of w.quests)if(q.status==='done')add('quest:'+q.id,{kind:'quest',quest:q});
    if(w.secret.status==='open'||w.secret.status==='done')add('secret-open',{kind:'secret-open',quest:w.secret});
    if(w.secret.status==='done')add('secret',{kind:'secret',quest:w.secret});
    if(w.goal.met)add('goal',{kind:'goal',goal:w.goal});for(const r of w.earned)add('unlock:'+r,{kind:'unlock',reward:r});return L;
  }
  function news(){const{week}=view();if(!week)return[];const s=save.seen?.week===week.id?save.seen:{keys:[],levels:{}},k=new Set(s.keys);
    let N=facts(week).filter(f=>f.kind==='level'?f.to>(s.levels[f.muscle]||0):!k.has(f.key));
    const late=new Set(week.workouts.filter(w=>w.late).map(w=>w.id)),quiet=N.some(f=>f.kind==='late')&&!N.some(f=>f.kind==='workout');
    N=N.filter(f=>f.kind==='day'||!quiet&&f.kind!=='late'&&!(f.kind==='pr'&&late.has(f.pr.workout)));
    return N.map(({key,...f})=>f.kind==='level'?{...f,from:s.levels[f.muscle]||0}:f);}
  function seen(){const{week}=view();if(!week)return;const old=save.seen?.week===week.id?save.seen.keys:[];save.seen={week:week.id,levels:{...week.levels},keys:[...new Set([...old,...facts(week).map(f=>f.key)])]};keep();}
  return{load,refresh,state,quests:choices,offer,start,dress,rest,fight,pick,watched,news,seen,
    unlockAll(on=true){save.all=!!on;keep();return state();},
    reset(){save=blank();keep();return state();},
    export:()=>JSON.stringify(save),saved:()=>writing};
}
const api={create,CLASSES,MUSCLES,NAMES:AREANAME,TYPES,BOSSES,AREA,QUESTS:{first:Q,secret:S},POSES,TITLES,RARE,weight,dateIn,addDays,between,browserStore,history,buildWeek,count,blank};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Rules=api;
})(typeof window!=='undefined'?window:globalThis);
