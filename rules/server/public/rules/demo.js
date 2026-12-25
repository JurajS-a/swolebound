/* Made-up workouts in exactly the shape Hevy's API sends them, for testing without a Hevy account.
   Browser: window.Demo. Node: require('./demo.js'). How to use: ../DATA.md, "Test controls". */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports,rules=()=>node?require('./rules.js'):root.Rules;
const T=(id,title,type,first,more=[],equipment='barbell')=>({id,title,type,primary_muscle_group:first,secondary_muscle_groups:more,equipment,is_custom:false,thumbnail_url:null});
const W='weight_reps',LIST=[ // ids and titles from Hevy's own list
  T('79D0BB3A','Bench Press (Barbell)',W,'chest',['triceps','shoulders']),T('07B38369','Incline Bench Press (Dumbbell)',W,'chest',['triceps','shoulders'],'dumbbell'),
  T('7B8D84E8','Overhead Press (Barbell)',W,'shoulders',['triceps']),T('422B08F1','Lateral Raise (Dumbbell)',W,'shoulders',[],'dumbbell'),
  T('93A552C6','Triceps Pushdown',W,'triceps',[],'machine'),T('C6272009','Deadlift (Barbell)',W,'lower_back',['glutes','hamstrings','upper_back','traps','forearms']),
  T('55E6546F','Bent Over Row (Barbell)',W,'upper_back',['biceps','lats']),T('6A6C31A5','Lat Pulldown (Cable)',W,'lats',['biceps'],'machine'),
  T('A5AC6449','Bicep Curl (Barbell)',W,'biceps',['forearms']),T('7E3BC8B6','Hammer Curl (Dumbbell)',W,'forearms',['biceps'],'dumbbell'),
  T('D04AC939','Squat (Barbell)',W,'quadriceps',['glutes','hamstrings']),T('2B4B7310','Romanian Deadlift (Barbell)',W,'hamstrings',['glutes','lower_back']),
  T('C7973E0E','Leg Press (Machine)',W,'quadriceps',['glutes','hamstrings'],'machine'),T('06745E58','Standing Calf Raise',W,'calves',[],'machine'),
  T('C6C9B8A0','Plank','duration','abdominals',[],'none'),T('F8356514','Hanging Leg Raise','reps_only','abdominals',[],'none'),T('1B2B1E7C','Pull Up','reps_only','lats',['biceps'],'none'),
  T('243710DE','Treadmill','distance_duration','cardio',[],'machine'),
  T('F8A0FCCA','Kettlebell Swing',W,'glutes',['hamstrings'],'kettlebell'),T('3D0C7C75','Goblet Squat',W,'quadriceps',['glutes'],'dumbbell'),T('68F8A292','Skullcrusher (Dumbbell)',W,'triceps',[],'dumbbell'),T('92B8C7E1','Hip Thrust',W,'glutes',['hamstrings'])];
const BY=Object.fromEntries(LIST.map(t=>[t.id,t])),ID=Object.fromEntries(LIST.map(t=>[t.title,t.id]));
const FIRST={'Bench Press (Barbell)':80,'Incline Bench Press (Dumbbell)':28,'Overhead Press (Barbell)':50,'Lateral Raise (Dumbbell)':12,'Triceps Pushdown':35,'Deadlift (Barbell)':130,'Bent Over Row (Barbell)':70,'Lat Pulldown (Cable)':65,'Bicep Curl (Barbell)':35,'Hammer Curl (Dumbbell)':18,'Squat (Barbell)':105,'Romanian Deadlift (Barbell)':85,'Leg Press (Machine)':180,'Standing Calf Raise':80,'Kettlebell Swing':24,'Goblet Squat':30,'Skullcrusher (Dumbbell)':14,'Hip Thrust':90};
const PLAN={
  push:['Push',['Bench Press (Barbell)','Overhead Press (Barbell)','Incline Bench Press (Dumbbell)','Lateral Raise (Dumbbell)','Triceps Pushdown']],
  pull:['Pull',['Deadlift (Barbell)','Pull Up','Bent Over Row (Barbell)','Bicep Curl (Barbell)','Hammer Curl (Dumbbell)']],
  legs:['Legs',['Squat (Barbell)','Romanian Deadlift (Barbell)','Leg Press (Machine)','Standing Calf Raise']],
  upper:['Upper body',['Bench Press (Barbell)','Bent Over Row (Barbell)','Overhead Press (Barbell)','Lat Pulldown (Cable)','Bicep Curl (Barbell)']],
  lower:['Lower body',['Squat (Barbell)','Romanian Deadlift (Barbell)','Standing Calf Raise','Hanging Leg Raise','Plank']],
  full:['Full body',['Squat (Barbell)','Bench Press (Barbell)','Bent Over Row (Barbell)','Overhead Press (Barbell)','Plank']],
  cardio:['Cardio',['Treadmill']]};
const NEW=['Goblet Squat','Kettlebell Swing','Skullcrusher (Dumbbell)','Hip Thrust'];
// the moment of a date and an hour on the clock of a time zone
function at(date,hour,tz){const u=Date.parse(date+'T00:00:00Z')+hour*36e5,f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
  const off=t=>{const p=Object.fromEntries(f.formatToParts(t).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t;};return u-off(u-off(u));}
const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';

/* {now, preset:'player'|'empty', tz, key} key: remember everything in this browser under that name */
function source({now=()=>new Date(),preset='player',tz=zone(),key=null,data=null}={}){
  let list=data?data.slice():[],nr=0,loaded=!!data,lastMade=0,tell=null;
  const api={load,refresh:load,log,remove,listen(f){tell=f;},export:()=>list.slice(),keep};
  function keep(){if(key&&root.localStorage)try{root.localStorage.setItem(key,JSON.stringify(list));}catch{}}
  function init(){if(loaded)return;loaded=true;
    if(key&&root.localStorage)try{const s=JSON.parse(root.localStorage.getItem(key));if(Array.isArray(s)){list=s;return;}}catch{}
    if(preset==='player'){fill();keep();}}
  async function load(){init();return{workouts:list.map(w=>w),templates:BY,user:{username:'SwoleSam'}};}
  const sets=title=>[...list].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)).flatMap(w=>w.exercises.filter(x=>x.title===title).map(x=>x.sets.filter(s=>s.type!=='warmup')));
  // one exercise. mode: 'pr' beats the record, 'rep' only does one rep more than last time, otherwise neither
  function exercise(title,index,mode,extra){
    const t=BY[ID[title]],old=sets(title),all=old.flat(),last=old[old.length-1]||[],S=[],n=(index?3:4)+extra;
    const set=o=>({index:S.length,type:'normal',weight_kg:null,reps:null,distance_meters:null,duration_seconds:null,rpe:null,custom_metric:null,...o});
    if(t.type===W){
      const max=all.length?Math.max(...all.map(s=>s.weight_kg)):0,step=(max||FIRST[title])>=40?2.5:1;
      if(!max){for(let i=0;i<n;i++)S.push(set({weight_kg:FIRST[title],reps:i?5:6}));}
      else if(mode==='pr'){S.push(set({type:'warmup',weight_kg:Math.floor(max*.5/step)*step,reps:8}));S.push(set({weight_kg:max+step,reps:6}));for(let i=1;i<n;i++)S.push(set({weight_kg:Math.floor(max*.85/step)*step,reps:7}));}
      else{let kg=Math.floor(max*.87/step)*step,reps=8;const top=last.reduce((a,b)=>b.weight_kg>a.weight_kg||(b.weight_kg===a.weight_kg&&b.reps>a.reps)?b:a);
        if(mode==='rep'){kg=top.weight_kg;reps=top.reps+1;}else if(kg===top.weight_kg)reps=Math.min(8,top.reps);
        if(index===0)S.push(set({type:'warmup',weight_kg:Math.floor(max*.5/step)*step,reps:8}));for(let i=0;i<n;i++)S.push(set({weight_kg:kg,reps:Math.max(1,i>1&&mode!=='rep'?reps-1:i&&mode==='rep'?reps-2:reps)}));}
    }else if(t.type==='reps_only'){const m=all.length?Math.max(...all.map(s=>s.reps)):0,r=!m?8:mode==='pr'||mode==='rep'?m+1:Math.min(m,last.length?Math.max(...last.map(s=>s.reps)):m);for(let i=0;i<n;i++)S.push(set({reps:Math.max(1,r-i)}));}
    else if(t.type==='duration'){const m=all.length?Math.max(...all.map(s=>s.duration_seconds)):0,r=!m?60:mode==='pr'?m+10:m;for(let i=0;i<3;i++)S.push(set({duration_seconds:r-i*5}));}
    else S.push(set({distance_meters:5000,duration_seconds:1700}));
    return{index,title,notes:'',exercise_template_id:t.id,superset_id:null,sets:S};
  }
  /* kind: push, pull, legs, upper, lower, full, cardio
     pr: true or how many records; rep: one rep more on that many lifts; sets: extra sets per exercise; fresh: with a never logged exercise;
     daysAgo: logged now for an earlier day; quest: a Quest from the week, the workout then does what it asks; when: moment it is saved */
  function log(kind,{pr=0,rep=0,sets:extra=0,fresh=false,daysAgo=0,quest=null,when=null,title=null}={}){
    init();const q=quest?.id;
    if(q==='record'||q==='records')pr=Math.max(+pr,quest.need);if(q==='rep'||q==='reps')rep=Math.max(+rep,quest.need);if(q==='sets'||q==='long'||q==='heavy')extra=Math.max(extra,q==='heavy'?4:2);
    if(q==='fresh')fresh=true;if(q==='legs')kind='legs';if(q==='core')kind='lower';if(q==='areas')kind=quest.have<3?'lower':['upper','lower','pull'][nr%3];
    if(q==='forgotten')kind=/chest/.test(quest.text)?'push':/back|forearms|arms/.test(quest.text)?'pull':/abs/.test(quest.text)?'lower':/shoulders/.test(quest.text)?'push':'legs';
    if(!PLAN[kind])throw new Error('unknown kind: '+kind);
    const R=rules(),saved=Math.max(+(when||now()),lastMade+1),today=R.dateIn(saved,tz),names=[...PLAN[kind][1]];lastMade=saved;
    if(fresh){const n=NEW.find(x=>!sets(x).length);if(n)names.push(n);}
    pr=+pr;rep=+rep;const ex=names.map((n,i)=>exercise(n,i,pr>i?'pr':rep>i-pr?'rep':'',extra)),minutes=kind==='cardio'?32:20+4*ex.reduce((a,x)=>a+x.sets.length,0)/2|0;
    let start=saved-(minutes+2)*6e4;if(R.dateIn(start,tz)!==today)start=saved;
    if(daysAgo)start=at(R.addDays(today,-daysAgo),17,tz);
    const iso=t=>new Date(t).toISOString(),w={id:`demo-${saved.toString(36)}-${++nr}`,title:title||PLAN[kind][0],routine_id:null,description:'',start_time:iso(start),end_time:iso(start+minutes*6e4),updated_at:iso(saved),created_at:iso(saved),media:[],exercises:ex};
    list.unshift(w);keep();if(tell)setTimeout(tell,0);return w;
  }
  function remove(id){init();const n=list.length;list=list.filter(w=>w.id!==id);keep();if(tell)setTimeout(tell,0);return n>list.length;}
  function fill(weeks=13,until=null){const R=rules(),end=until||R.dateIn(+now(),tz),K=['push','pull','legs'];let k=0;
    for(let d=weeks*7;d>=1;d--)if([1,3,5].includes(d%7)&&d!==24)log(K[k++%3],{when:at(R.addDays(end,-d),18,tz),pr:k%4===0?1:0,rep:k%3===0?1:0});}
  api.fill=fill;return api;
}

const LOOK={elf:{head:'long',shorts:'panel',shoes:'tall',extra:'cape',hair:'blond',skin:'fair',scheme:'green'},knight:{head:'greathelm',shorts:'panel',shoes:'greaves',extra:'cape',hair:'brown',skin:'fair',scheme:'red'},pirate:{head:'tricorn',shorts:'striped',shoes:'cuffed',extra:'parrot',hair:'black',skin:'tan',scheme:'black'}};
const look=(cls,o)=>({cls,sex:'male',...LOOK[cls],...o});
// earlier weeks, oldest first. ago: weeks before the running one. kinds: [day, workout, records]
const PAST=[
  {ago:8,type:'grinding',boss:'kraken-a-sweat',log:[[1,'upper',0],[3,'lower',0],[6,'upper',1]],hero:look('pirate',{sex:'female',skin:'honey',hair:'copper',head:'bandana',shorts:'sash',shoes:'buckle',extra:'kerchief',scheme:'red'})},
  {ago:6,type:'beast',boss:'sir-skipsalot',log:[[1,'push',0],[2,'legs',1],[3,'pull',0],[4,'legs',0],[5,'push',0],[6,'pull',0],[7,'lower',1]],hero:look('knight',{sex:'female',skin:'dark',hair:'black',head:'wings',shorts:'plates',extra:'none',scheme:'blue'})},
  {ago:5,type:'chill',boss:'bearbell',log:[[2,'full',0],[6,'full',0]],hero:look('elf',{skin:'brown'})},
  {ago:4,type:'beast',boss:'captain-peg-day',log:[[1,'pull',1],[2,'push',0],[3,'lower',0],[5,'pull',2],[6,'upper',0]],hero:look('pirate')},
  {ago:2,type:'grinding',boss:'treeceps',log:[[1,'upper',0],[4,'lower',1]],hero:look('elf',{sex:'female',hair:'copper',head:'braid',shorts:'leafskirt',extra:'none'})},
  {ago:1,type:'beast',boss:'dumbbell-ogre',log:[[1,'push',1],[2,'pull',2],[3,'legs',0],[5,'push',0],[6,'pull',0],[7,'full',1]],hero:look('knight')}];
const DAYS={chill:[[2,'full'],[5,'full']],grinding:[[1,'upper'],[3,'lower'],[5,'upper'],[6,'lower']],beast:[[1,'push'],[2,'pull'],[3,'legs'],[5,'push'],[6,'pull']]};
/* A made-up player in exactly the wanted situation. Returns {source, save}: Rules.create({...result, now}).
   day 1 to 7 (default 4), cls, type, boss, hero, rest: today is a rest day, prs: records this week, goal on day 7: 'met' (default) or 'missed'. On day 7 rest is on by default, which ends the week, so the fight is ready; rest:false leaves the day open. quest: id,
   levels: forced muscle stages, past: false for a player without finished weeks, week: false for no running week, keyed: name to remember the workouts under */
async function save({now=()=>new Date(),tz=zone(),day=4,cls='knight',type='grinding',boss,hero,rest=day===7,quest,prs=1,goal='met',levels,past=true,week=true,rewards,key=null}={}){
  const R=rules(),real=+now(),today=R.dateIn(real,tz),missed=day===7&&goal==='missed',start=R.addDays(today,1-day);let t=real,text=null;
  const src=source({now:()=>t,preset:'empty',tz}),store={read:()=>text,write:x=>{text=x;}},game=R.create({source:src,store,now:()=>t,tz,rewards});
  const go=(date,h)=>{t=Math.min(real,at(date,h,tz));};
  src.fill(past?5:13,R.addDays(start,past?-56:0));await game.load();
  if(past)for(const p of PAST){const s=R.addDays(start,-7*p.ago);go(s,8);await game.refresh();game.start({type:p.type,hero:p.hero,boss:p.boss});
    for(const[d,k,n]of p.log){go(R.addDays(s,d-1),18);src.log(k,{pr:n});}
    go(R.addDays(s,7),7);await game.refresh();const w=game.state().past[0];if(w?.id!==s)throw new Error('week '+s+' did not settle');game.watched(s);
    const{titles,poses}=w.prizes;if(titles.length)game.pick(s,{title:titles.at(-1).id,pose:poses.at(-1).id});}
  if(week){go(start,8);await game.refresh();game.unlockAll(true);game.start({type,hero:hero||look(cls),boss,quest});game.unlockAll(false);
    let L=DAYS[type].filter(([d])=>d<day);if(day===7)L=missed?L.slice(0,R.TYPES[type].need-1):L.slice(0,Math.max(R.TYPES[type].need,L.length));
    L.forEach(([d,k],i)=>{go(R.addDays(start,d-1),18);src.log(k,{pr:Math.floor(prs/L.length)+(i<prs%L.length?1:0)});});
    t=real;await game.refresh();if(rest)game.rest(true);}
  await game.saved();const out=JSON.parse(text);if(levels&&out.week)out.week.force={levels};
  return{save:out,source:source({now,tz,key,data:src.export()})};
}
const api={source,save,templates:LIST,look,at,KINDS:Object.keys(PLAN)};
if(node)module.exports=api;else root.Demo=api;
})(typeof window!=='undefined'?window:globalThis);
