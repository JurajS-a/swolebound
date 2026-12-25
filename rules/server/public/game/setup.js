/* Connects the rules, the save and the clock to the screens.
   Real version (window.SWOLE_REAL): workouts and the save come from our server, which gets them from Hevy. No made-up workouts, real clock.
   Otherwise: made-up workouts and a clock that can be moved on, for trying the game without Hevy. The real version has that too, as the demo:
   its save has its own name in this browser and never reaches the server. In the demo all gear is unlocked. */
window.SwoleSetup=async game=>{
  const WEB=!!window.SWOLE_REAL,TEST=!!window.SWOLE_TEST,CHOSE='swolebound-demo';
  const mem={};
  // the browser may refuse to keep things (private windows): then the game lives until the page is closed
  const box={get(k){try{return localStorage.getItem(k)??mem[k]??null;}catch{return mem[k]??null;}},set(k,v){mem[k]=v;try{localStorage.setItem(k,v);}catch{}},del(k){delete mem[k];try{localStorage.removeItem(k);}catch{}}};
  const back=WEB&&new URLSearchParams(location.search).get('hevy');if(back){game.connectFailed=back==='failed';game.connectWhy=new URLSearchParams(location.search).get('why');if(back!=='failed')box.del(CHOSE);history.replaceState(null,'',location.pathname+location.hash);}
  const REAL=WEB&&box.get(CHOSE)!=='1',DEMO=!REAL&&!TEST,KEY=REAL?'swolebound-real':WEB?'swolebound-demo-1':TEST?'swolebound-test-1':'swolebound-save-1',CLOCK=KEY+'-clock',FIRST=KEY+'-first-battle';
  const drawn=await fetch('bosses/drawn.json').then(r=>r.json()).catch(()=>[]),bosses=drawn.length?drawn:undefined;
  let skipped=REAL?0:+box.get(CLOCK)||0;
  const now=()=>{const d=new Date();d.setDate(d.getDate()+skipped);return d;};
  const make=async(source,store)=>{const r=Rules.create({source,now,store,bosses,onChange:()=>window.SwoleGame.arrived?.()});await r.load();if(DEMO)r.unlockAll(true);return r;};
  let day='';const wants=()=>game.rules.state();
  Object.assign(game,{test:TEST,bosses:drawn,today:()=>wants().today,now,box,
    where(name){const s=wants(),running=!!s.week;if(REAL&&s.problem==='signed-out'||DEMO&&box.get(CHOSE)!=='1')return'connect';if(name==='connect')return'home';
      if(name==='create'&&running&&s.phase!=='over')return'day';if(name==='create'&&!box.get('swolebound-intro'))return'intro';if(name==='day'&&!running)return'home';
      // the very first hero meets a boss at once: the player's own last 7 days as a battle, before day 1
      if(name==='day'&&!box.get(FIRST)&&s.week.day===1&&!s.past.length){box.set(FIRST,'1');const week=game.rules.lastDays?.(s.week.hero);if(week)return['fight',{week,replay:true,next:'day'}];}
      return name;}});
  if(REAL){
    const first=document.getElementById('first'),source=Hevy.source({fetch:async(...a)=>{const r=await fetch(...a);if(!r.ok&&r.status!==304&&back==='connected'){const e=await r.clone().json().catch(()=>null);game.connectFailed=true;game.connectWhy=e?.why||'server-'+r.status;}return r;},onProgress:x=>{if(x>0)first.textContent=`Reading your workouts, ${Math.round(x*100)}%`;}});
    game.rules=await make(source,Hevy.store());
    game.leave=async()=>{await source.leave();for(const k of[FIRST,'swolebound-intro'])box.del(k);location.reload();};
  }else{
    const store={read:()=>box.get(KEY),write:t=>box.set(KEY,t)},fresh=()=>Demo.source({now,key:KEY+'-workouts'}); // three months of made-up workouts before today, and none in the running week
    let source=fresh();const again=async()=>{game.rules=await make(source,store);};await again();
    const skip=async n=>{skipped=Math.max(0,skipped+n);box.set(CLOCK,String(skipped));await game.rules.refresh();day=game.today();};
    game.demo={log:(kind,o)=>source.log(kind,o),nextDay:()=>skip(1),skip,
      // a week in exactly the wanted state, see Demo.save. Only the test version uses it
      async situation(q){skipped=0;box.set(CLOCK,'0');box.set(FIRST,'1');const d=await Demo.save({...q,now,key:KEY+'-workouts'});box.set(KEY,JSON.stringify(d.save));source=d.source;await again();},
      // test version: the same hero, week goal and boss again from day 1, without workouts. What is unlocked and past battles stay.
      // A week that was already fought becomes a past battle first
      async restart(){box.set(FIRST,'1');await game.rules.saved?.();let s=wants();
        if(s.week&&s.phase!=='over'){const from=s.week.start,tz=s.week.tz;for(const w of source.export())if(Rules.dateIn(Date.parse(w.start_time),tz)>=from)source.remove(w.id);
          const all=JSON.parse(box.get(KEY)),w=all.week,start=Rules.dateIn(+now(),tz);all.week={id:start,start,tz:w.tz,type:w.type,cls:w.cls,hero:w.hero,boss:w.boss,quests:w.quests,rests:[]};all.seen=null;box.set(KEY,JSON.stringify(all));await again();return'day';}
        for(let i=0;i<8&&!wants().canStart;i++)await skip(1);s=wants();const w=s.past[0];if(!w)return'create';
        try{game.rules.start({type:w.type,hero:w.hero,boss:w.boss.id});return'day';}catch(e){console.error(e);return'create';}},
      async wipe(){for(const k of[KEY,CLOCK,FIRST,KEY+'-workouts','swolebound-intro'])box.del(k);skipped=0;source=fresh();await again();}};
  }
  // the first screen: connect Hevy, or look around in the demo. The strip on top of the demo leads back to it
  game.online=WEB;
  const fresh_=()=>{history.replaceState(null,'',location.pathname);location.reload();};
  game.tryDemo=()=>{box.set(CHOSE,'1');if(REAL)fresh_();else{strip();game.go('home');}};
  game.toConnect=()=>{box.del(CHOSE);if(WEB)fresh_();else{strip();game.go('home');}};
  const strip=()=>{const on=DEMO&&box.get(CHOSE)==='1',e=document.getElementById('demo');e.hidden=!on;document.body.classList.toggle('demo',on);game.demoMode=on;};
  document.getElementById('to-connect').onclick=game.toConnect;strip();
  // saving pictures: the claude.ai page asks for it, an own website simply downloads
  window.claude?.use?.('downloads').then(d=>{if(d)game.save=(blob,filename)=>d.save({filename,data:blob});}).catch(()=>{});
  // days change by themselves, also when the game stays open or comes back from the background
  day=game.today();const mark=()=>{const s=wants();return[s.week?.workouts.length,s.problem,s.saveProblem].join();};const look=async()=>{if(document.hidden)return;const was=mark();await game.rules.refresh().catch(()=>{});const s=wants(),at=location.hash.slice(1);if(s.today===day&&mark()!==was)window.SwoleGame.arrived?.();
    if(REAL&&s.problem==='signed-out'&&!document.querySelector('[data-id=connect]'))return game.go(at||'home');if(REAL&&s.saveProblem==='save-newer'&&at!=='fight')return location.reload();
    if(s.today!==day){day=s.today;if(['','day'].includes(at))game.go(at||'home');}};
  addEventListener('visibilitychange',look);setInterval(look,60000);
};
