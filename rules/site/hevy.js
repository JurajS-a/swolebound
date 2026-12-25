/* Real workouts from Hevy, through our small server (../server). Same methods as Demo.source.
   Hevy tells the server about every saved workout, so it is already there when the game opens. While the game is open,
   this looks once a minute and whenever the player comes back to the page.
   Browser: window.Hevy. Node: require('./hevy.js'). */
(function(root){
'use strict';
const problem=(code,text)=>Object.assign(new Error(text||code),{code}),MIN=6e4;
// what is kept of a workout: only what the rules need, as short lists. No notes, descriptions or pictures
const pack=w=>[w.id,w.title,w.start_time,w.end_time,w.created_at,w.updated_at,(w.exercises||[]).map(x=>[x.exercise_template_id,x.title,(x.sets||[]).map(s=>[s.type,s.weight_kg??0,s.reps??0,s.duration_seconds??0,s.distance_meters??0])])];
const unpack=([id,title,start_time,end_time,created_at,updated_at,ex])=>({id,title,start_time,end_time,created_at,updated_at,exercises:ex.map(([exercise_template_id,title,S],index)=>({index,exercise_template_id,title,sets:S.map(([type,weight_kg,reps,duration_seconds,distance_meters],index)=>({index,type,weight_kg,reps,duration_seconds,distance_meters}))}))});
const small=t=>({id:t.id,title:t.title,type:t.type,primary_muscle_group:t.primary_muscle_group,secondary_muscle_groups:t.secondary_muscle_groups||[]});

function source({base='',fetch:get=(...a)=>root.fetch(...a),memory=root.localStorage,key='swolebound-hevy-2',onProgress=()=>{},clock=()=>Date.now(),wait=t=>new Promise(r=>setTimeout(r,t))}={}){
  let data=null,tag=null,tell=null,checked=0,busy=null;
  async function call(path,o={}){let r;try{r=await get(base+path,{credentials:'same-origin',...o});}catch{throw problem('offline');}
    if(r.status===401){const e=await r.json().catch(()=>null);forget();throw Object.assign(problem('signed-out'),{why:e?.why});}if(r.ok||r.status===304)return r;const e=await r.json().catch(()=>null);throw Object.assign(problem(e?.error==='busy'?'busy':'hevy-error'),{why:e?.why||'server-'+r.status});}
  async function read(){ // the server's copy. false when nothing is new
    const r=await call('/api/workouts',{headers:tag?{'if-none-match':tag}:{}});if(r.status===304)return false;
    const j=await r.json();if(!j.synced){data=null;tag=null;return true;}data=j;tag=r.headers.get('etag');try{memory?.setItem(key,JSON.stringify({tag,data}));}catch{/* full: the server has it */}return true;}
  // ask Hevy itself, for workouts that were edited or deleted. The very first time this reads everything, in steps
  function sync(){return busy??=(async()=>{for(let n=0,bad=0;n<400;n++){let j;try{j=await(await call('/api/sync',{method:'POST'})).json();bad=0;}catch(e){if(e.code!=='busy'||++bad>6)throw e;await wait(MIN);continue;}onProgress(j.progress);if(!j.more)break;}checked=clock();return read();})().finally(()=>{busy=null;});}
  const out=trouble=>({workouts:(data?.workouts||[]).map(unpack),templates:data?.templates||{},user:data?.user||null,synced:data?.synced,problem:trouble});
  const recheck=(age=5*MIN)=>{if(clock()-checked>age)sync().then(()=>tell?.(),()=>{});};
  async function load(){
    try{await read();if(!data)await sync();else recheck();if(!data)throw problem('hevy-error');return out(null);}
    catch(e){if(e.code==='signed-out')throw e;if(!data)try{({tag,data}=JSON.parse(memory?.getItem(key))||{});}catch{}if(data)return out(e.code||'hevy-error');data=null;tag=null;throw e;}
  }
  function forget(){data=null;tag=null;checked=0;try{memory?.removeItem(key);}catch{}} // Hevy's terms: nothing stays when the connection ends
  const look=age=>{if(root.document?.hidden)return;read().then(news=>{if(news)tell?.();recheck(age);},()=>{});};
  function listen(f){const first=!tell;tell=f;if(first&&root.document){// coming back to the game asks Hevy again soon: a workout deleted or edited there sends no message
      root.document.addEventListener('visibilitychange',()=>look(MIN/4));root.addEventListener?.('focus',()=>look(MIN/4));root.setInterval(()=>look(),MIN);}}
  // for the Disconnect button: signs out everywhere and deletes everything the game knows
  async function leave(){await call('/auth/leave?erase=1',{method:'POST'});forget();}
  return{load,refresh:load,listen,look,forget,leave};
}
// the save on our server, so it follows the Hevy account to every device
function store({url='/api/save',fetch:get=(...a)=>root.fetch(...a),wait=t=>new Promise(r=>setTimeout(r,t))}={}){
  let tag=null;
  return{async read(){const r=await get(url,{credentials:'same-origin'});if([401,404].includes(r.status)){tag=null;return null;}if(!r.ok)throw problem('save-error');tag=r.headers.get('etag');return r.text();},
    async write(text,id){if(id?.endsWith('-broken'))return;
      // a failed save tries again by itself; only then is the player told
      for(let n=0;;n++){let r;try{r=await get(url,{method:'PUT',credentials:'same-origin',headers:{'content-type':'application/json',...(tag?{'if-match':tag}:{})},body:text});}catch{r=null;}
        if(r?.ok){tag=r.headers.get('etag');return;}if(r?.status===412)throw problem('save-newer','The game was played on another device. Reload the page.');
        if(n>=3||r&&r.status<500&&r.status!==429)throw problem('save-error');await wait(1000*3**n);}}};
}
const api={source,store,pack,unpack,small};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Hevy=api;
})(typeof window!=='undefined'?window:globalThis);
