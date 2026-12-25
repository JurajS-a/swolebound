/* The small server SwoleBound needs for real Hevy accounts. It
   - signs players in with Hevy (OAuth) and keeps their Hevy tokens away from the page,
   - hears from Hevy whenever a player saves a workout and fetches it, so it is there before the game is opened,
   - keeps a copy of what the rules need from the workouts, and each player's save.
   Written for Cloudflare Workers with a D1 database. Settings: ../CONNECT-HEVY.md
   env: HEVY_CLIENT_ID, HEVY_CLIENT_SECRET (secret), SITE_URL, DB (D1 database), ASSETS (the game's files)
   Follows https://developers.hevy.com/authentication, /rate-limits and /terms, read on 24 Dec 2026 */
import Hevy from '../site/hevy.js';
const AUTHORIZE='https://hevy.com/oauth/authorize',TOKEN='https://hevy.com/api/token',API='https://api.hevyapp.com';
const DAY=864e5,WEEK=7*DAY,MONTH=30*DAY,YEAR=365*DAY,MAXSAVE=1_500_000,CALLS=22; // CALLS: requests to Hevy in one go, the free plan allows 50 of everything
const enc=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const token=()=>hex(crypto.getRandomValues(new Uint8Array(32))),digest=async t=>hex(await crypto.subtle.digest('SHA-256',enc.encode(t)));
// Cloudflare marks a tag weak (W/"..") when it compresses the answer, and the browser sends it back like that
const plain=t=>(t||'').replace(/^W\//,'').replace(/"/g,'');
const cookie=(req,name)=>(req.headers.get('cookie')||'').split(/;\s*/).map(c=>c.split('=')).find(c=>c[0]===name)?.[1]||null;
const setCookie=(name,value,age)=>`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.round(age/1000)}`;
const say=(status,o,headers={})=>new Response(o===null?null:typeof o==='string'?o:JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store, no-transform',...headers}});
const go=(url,...cookies)=>{const h=new Headers({location:url,'cache-control':'no-store'});for(const c of cookies)h.append('set-cookie',c);return new Response(null,{status:302,headers:h});};
// why: a short reason for a failure, shown to the player and in /auth/last. Never a token, a name or an id
const trouble=(code,why)=>Object.assign(new Error(why||code),{hevy:code,why});
const clean=s=>String(s||'').replace(/[^a-z0-9_-]/gi,'').slice(0,40);
const TABLES=['CREATE TABLE IF NOT EXISTS players (user TEXT PRIMARY KEY, access TEXT, refresh TEXT, until INTEGER, seen INTEGER, leaving INTEGER, info TEXT, sync TEXT, tag INTEGER DEFAULT 0, templates TEXT, save TEXT, savetag TEXT)',
  'CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user TEXT NOT NULL, until INTEGER)','CREATE TABLE IF NOT EXISTS workouts (user TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (user,id))',
  'CREATE TABLE IF NOT EXISTS upkeep (id INTEGER PRIMARY KEY, at INTEGER)',
  'CREATE TABLE IF NOT EXISTS events (n INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, what TEXT)'];
const ready=new WeakMap(),renewing=new Map(); // Hevy's refresh tokens work once, so parallel requests share one renewal

export function create(env,fetcher=(...a)=>fetch(...a),clock=()=>Date.now()){
  const db=env.DB,home=env.SITE_URL.replace(/\/$/,''),q=(sql,...a)=>db.prepare(sql).bind(...a);
  // once per start: make the tables. Once a day: really delete what has run out
  async function open(){
    await db.batch(TABLES.map(t=>db.prepare(t)));const now=clock();
    // at most once a day, not at every start: it reads every workout, and the database counts what it reads
    const due=await q('INSERT INTO upkeep (id,at) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET at=excluded.at WHERE at<=?',now,now-DAY).run();if(!due.meta?.changes)return;
    await db.batch([q('DELETE FROM sessions WHERE until<?',now),q('DELETE FROM players WHERE seen<? OR leaving<?',now-YEAR,now),q('DELETE FROM workouts WHERE user NOT IN (SELECT user FROM players)')]);
  }
  const start=()=>{let p=ready.get(db);if(!p){p=open();ready.set(db,p);p.catch(()=>ready.delete(db));}return p;};
  // the last 30 things that happened while signing in, so a failure can be looked up
  const note=async what=>{console.log('signin',what);try{await db.batch([q('INSERT INTO events (at,what) VALUES (?,?)',clock(),what),q('DELETE FROM events WHERE n<=(SELECT MAX(n) FROM events)-30')]);}catch{}};
  const player=user=>q('SELECT * FROM players WHERE user=?',user).first();
  const erase=user=>db.batch(['workouts','sessions','players'].map(t=>q(`DELETE FROM ${t} WHERE user=?`,user)));
  // Hevy no longer accepts the sign-in: the player disconnected the game there. Terms, clause 9: their data has to go. The save waits a week in case they come back
  const left=user=>db.batch([q('DELETE FROM workouts WHERE user=?',user),q('DELETE FROM sessions WHERE user=?',user),q('UPDATE players SET access=NULL,refresh=NULL,info=NULL,sync=NULL,templates=NULL,leaving=? WHERE user=? AND leaving IS NULL',clock()+WEEK,user)]);

  /* ---------- Hevy ---------- */
  const secret=()=>String(env.HEVY_CLIENT_SECRET||'').trim(); // a pasted secret may carry a space or line break
  async function trade(params){
    let r;try{r=await fetcher(TOKEN,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:new URLSearchParams({client_id:env.HEVY_CLIENT_ID,client_secret:secret(),...params})});}catch{throw trouble('hevy-down','token-unreachable');}
    if(r.status===400||r.status===401){const e=await r.json().catch(()=>null);return{refused:clean(`token-${r.status}-${e?.error||''}`)};}if(!r.ok)throw trouble('hevy-down','token-'+r.status);
    const t=await r.json().catch(()=>null);if(!t?.access_token)throw trouble('hevy-down','token-empty');return{...t,until:clock()+((+t.expires_in||3600)-60)*1000};
  }
  function renew(P){let r=renewing.get(P.user);if(!r){r=renewOnce(P).finally(()=>renewing.delete(P.user));renewing.set(P.user,r);}return r;}
  async function renewOnce(P){
    const now=await player(P.user);if(!now?.refresh)throw trouble('signed-out');if(now.access!==P.access)return now;
    const t=await trade({grant_type:'refresh_token',refresh_token:now.refresh});
    if(t.refused){const again=await player(P.user);if(again?.access&&again.access!==P.access)return again;await left(P.user);throw trouble('signed-out','renew-'+t.refused);} // unless someone else was faster
    await q('UPDATE players SET access=?,refresh=?,until=? WHERE user=?',t.access_token,t.refresh_token||now.refresh,t.until,P.user).run();return{...now,access:t.access_token,refresh:t.refresh_token||now.refresh,until:t.until};
  }
  // reads from Hevy for one player. count: how many requests were made
  function reader(P){
    const R={count:0,async get(path,query){
      if(P.until<clock())P=await renew(P);
      for(let again=true;;again=false){
        R.count++;let r;try{r=await fetcher(API+'/v1/'+path+(query?'?'+new URLSearchParams(query):''),{headers:{authorization:'Bearer '+P.access,accept:'application/json'}});}catch{throw trouble('hevy-down');}
        if(r.ok)return r.json();if(r.status===404)return null;if(r.status===401&&again){P=await renew(P);continue;}
        const why=clean(`hevy-${r.status}-${path.split('/').slice(0,path.startsWith('user')?2:1).join('-')}`);await note(why);
        throw trouble(r.status===401||r.status===403?'signed-out':r.status===429?'busy':'hevy-down',why);
      }}};
    return R;
  }
  const keepWorkouts=(user,L)=>L.map(w=>q('INSERT INTO workouts (user,id,data) VALUES (?,?,?) ON CONFLICT(user,id) DO UPDATE SET data=excluded.data WHERE data<>excluded.data',user,String(w.id),JSON.stringify(Hevy.pack(w))));
  const changes=R=>R.reduce((n,r)=>n+(r.meta?.changes||0),0);
  // what the exercises train. Reads the whole list when many are new
  async function learn(R,user,L){
    const row=await q('SELECT templates FROM players WHERE user=?',user).first();if(!row)return true;
    const T=JSON.parse(row.templates||'{}'),miss=[...new Set(L.flatMap(w=>(w.exercises||[]).map(x=>x.exercise_template_id)))].filter(id=>id&&!T[id]);if(!miss.length)return true;
    if(miss.length>4)for(let p=1,n=1;p<=n&&R.count<CALLS;p++){const r=await R.get('exercise_templates',{page:p,pageSize:100});n=r?.page_count||1;for(const t of r?.exercise_templates||[])T[t.id]=Hevy.small(t);}
    for(const id of miss){if(T[id])continue;if(R.count>=CALLS)break;const t=await R.get('exercise_templates/'+encodeURIComponent(id));T[id]=t?Hevy.small(t):{id};}
    await q('UPDATE players SET templates=? WHERE user=?',JSON.stringify(T),user).run();return miss.every(id=>T[id]);
  }
  /* One step of reading. The first time: every workout, page by page, over several steps. After that: what changed since last time.
     Events cover edited and deleted workouts, which Hevy sends no message about. */
  async function sync(P){
    const user=P.user,R=reader(P),S=JSON.parse(P.sync||'null')||{page:1,from:clock()},now=clock();let changed=0,more=false,progress=1;
    const put=async L=>{if(L.length)changed+=changes(await db.batch(keepWorkouts(user,L)));};
    if(!S.at){
      const me=S.page===1&&await R.get('user/info'),u=me?.data||me;if(u)await q('UPDATE players SET info=? WHERE user=?',JSON.stringify({id:user,username:u.username,weight_unit:u.weight_unit}),user).run();
      for(let n=S.page;;){const r=await R.get('workouts',{page:S.page,pageSize:10}),L=r?.workouts||[];n=r?.page_count||0;await put(L);const all=await learn(R,user,L);if(all)S.page++;progress=n?Math.min(1,(S.page-1)/n):1;
        if(S.page>n)break;if(!all||R.count>=CALLS-7){more=true;break;}}
      if(!more){S.at=S.from;S.synced=now;}
    }else{
      const seen=new Set(),gone=[],L=[];let n=1,p=1;
      for(;p<=n&&p<=12;p++){const r=await R.get('workouts/events',{page:p,pageSize:10,since:new Date(S.at-10*6e4).toISOString()});n=r?.page_count||0; // newest first, so the first word on a workout counts
        for(const e of r?.events||[]){const id=e.type==='deleted'?e.id:e.workout?.id;if(!id||seen.has(id))continue;seen.add(id);e.type==='deleted'?gone.push(id):L.push(e.workout);}}
      if(p<=n){S.at=0;S.page=1;S.from=now;more=true;await q('DELETE FROM workouts WHERE user=?',user).run();} // away for very long: read everything again
      else{const top=await R.get('workouts',{page:1,pageSize:10});for(const w of top?.workouts||[])if(!seen.has(w.id))L.push(w);
        await put(L);if(gone.length)changed+=changes(await db.batch(gone.map(id=>q('DELETE FROM workouts WHERE user=? AND id=?',user,String(id)))));
        if(await learn(R,user,L)){S.at=now;S.synced=now;}else more=true;}
    }
    await q('UPDATE players SET sync=?,tag=tag+? WHERE user=?',JSON.stringify(S),changed||!more?1:0,user).run();
    return{more,progress,changed};
  }
  // Hevy says: this player saved a workout. Whatever goes wrong here is caught up when the game is opened
  async function arrived(user,id){const P=await player(user);if(!P?.access)return;const R=reader(P),w=await R.get('workouts/'+encodeURIComponent(id));if(!w?.id)return;
    await learn(R,user,[w]);if(changes(await db.batch(keepWorkouts(user,[w]))))await q('UPDATE players SET tag=tag+1 WHERE user=?',user).run();}
  async function signed(text,given){const key=await crypto.subtle.importKey('raw',enc.encode(secret()),{name:'HMAC',hash:'SHA-256'},false,['verify']),m=/^sha256=([0-9a-f]{64})$/i.exec(given||'');
    return!!m&&crypto.subtle.verify('HMAC',key,Uint8Array.from(m[1].match(/../g),h=>parseInt(h,16)),enc.encode(text));}

  /* ---------- answers ---------- */
  async function session(req){const id=cookie(req,'sb');if(!id||!/^[0-9a-f]{64}$/.test(id))return null; // the database never holds a usable cookie
    const key=await digest(id),s=await q('SELECT user,until FROM sessions WHERE id=? AND until>?',key,clock()).first();if(!s)return null;const P=await player(s.user);if(!P?.access)return null;
    if(P.seen<clock()-DAY)await db.batch([q('UPDATE players SET seen=? WHERE user=?',clock(),s.user),q('UPDATE sessions SET until=? WHERE id=?',clock()+MONTH,key)]);
    return{key,P,fresh:P.seen<clock()-DAY?setCookie('sb',id,MONTH):null};}
  async function answer(req,ctx){
    const url=new URL(req.url),p=url.pathname;
    if(p==='/hevy/webhook'){ // Hevy retries anything but 200 and in the end removes the address, so a real message always gets 200, at once
      if(req.method!=='POST')return say(405,{error:'method'});const text=await req.text();if(!await signed(text,req.headers.get('hevy-signature')))return say(401,{error:'signature'});
      let m=null;try{m=JSON.parse(text);}catch{}
      if(m?.type==='workout.created'&&m.userId&&m.workoutId){const job=start().then(()=>arrived(String(m.userId),String(m.workoutId))).catch(e=>console.log('webhook',e.hevy||e.message));if(ctx?.waitUntil)ctx.waitUntil(job);else await job;}
      return say(200,{ok:true});
    }
    if(!/^\/(auth|api)\//.test(p))return env.ASSETS?env.ASSETS.fetch(req):say(404,{error:'unknown'});
    if(req.method!=='GET'&&req.headers.get('origin')!==new URL(home).origin)return say(403,{error:'wrong-site'});
    if(p==='/auth/start'){await start();await note('start');const state=token(),u=new URL(AUTHORIZE);u.searchParams.set('client_id',env.HEVY_CLIENT_ID);u.searchParams.set('redirect_uri',home+'/auth/callback');u.searchParams.set('state',state);return go(u.href,setCookie('sbstate',state,36e5));}
    await start();
    if(p==='/auth/last')return say(200,(await q('SELECT at,what FROM events ORDER BY n DESC').all()).results.map(e=>new Date(e.at).toISOString()+' '+e.what));
    if(p==='/auth/callback'){
      const code=url.searchParams.get('code'),state=url.searchParams.get('state'),clear=setCookie('sbstate','',0),failed=async why=>{await note(why);return go(home+'/?hevy=failed&why='+why,clear);};
      if(!code)return failed(clean('no-code-'+(url.searchParams.get('error')||'')));
      if(!state||state!==cookie(req,'sbstate'))return failed(cookie(req,'sbstate')?'state-differs':'state-cookie-missing');
      let t;try{t=await trade({grant_type:'authorization_code',code});}catch(e){return failed(e.why||'token-error');}
      if(t.refused)return failed(t.refused);if(!t.user_id)return failed('token-no-user');
      const id=token(),user=String(t.user_id),now=clock(); // one Hevy sign-in per player, shared by their devices
      await db.batch([q('INSERT INTO players (user,access,refresh,until,seen) VALUES (?,?,?,?,?) ON CONFLICT(user) DO UPDATE SET access=excluded.access,refresh=excluded.refresh,until=excluded.until,seen=excluded.seen,leaving=NULL',user,t.access_token,t.refresh_token||null,t.until,now),
        q('INSERT INTO sessions (id,user,until) VALUES (?,?,?)',await digest(id),user,now+MONTH)]);
      await note('signed-in');
      return go(home+'/?hevy=connected',clear,setCookie('sb',id,MONTH));
    }
    const s=await session(req);
    if(p==='/auth/leave'&&req.method==='POST'){if(s)await(url.searchParams.get('erase')==='1'?erase(s.P.user):q('DELETE FROM sessions WHERE id=?',s.key).run());return say(200,{ok:true},{'set-cookie':setCookie('sb','',0)});}
    if(!s)return say(401,{error:'signed-out',why:cookie(req,'sb')?'session-unknown':'session-cookie-missing'});const P=s.P,more=s.fresh?{'set-cookie':s.fresh}:{};
    if(p==='/api/workouts'&&req.method==='GET'){
      const S=JSON.parse(P.sync||'null'),tag=`"${P.tag}"`;if(S?.synced&&plain(req.headers.get('if-none-match'))===String(P.tag))return new Response(null,{status:304,headers:{etag:tag,...more}});
      const L=S?.synced?(await q('SELECT data FROM workouts WHERE user=?',P.user).all()).results:[];
      return say(200,`{"user":${P.info||'null'},"synced":${S?.synced||'null'},"templates":${P.templates||'{}'},"workouts":[${L.map(r=>r.data).join()}]}`,{etag:tag,...more});
    }
    if(p==='/api/sync'&&req.method==='POST')return say(200,await sync(P),more);
    if(p==='/api/save'){
      if(req.method==='GET')return P.save?say(200,P.save,{etag:`"${P.savetag}"`,...more}):say(404,{error:'no-save'},more);
      if(req.method!=='PUT')return say(405,{error:'method'});
      const text=await req.text();if(text.length>MAXSAVE)return say(413,{error:'too-big'});try{if(!Array.isArray(JSON.parse(text).past))throw 0;}catch{return say(400,{error:'not-a-save'});}
      const old=plain(req.headers.get('if-match'))||null,tag=(await digest(text)).slice(0,24);
      const r=await q('UPDATE players SET save=?,savetag=? WHERE user=? AND savetag IS ?',text,tag,P.user,old).run();// the same text already there: an earlier try got through and only its answer was lost
      return changes([r])||old&&(await player(P.user))?.savetag===tag?say(200,{ok:true},{etag:`"${tag}"`,...more}):say(412,{error:'save-newer'});
    }
    return say(404,{error:'unknown'});
  }
  return async function handle(req,ctx){try{return await answer(req,ctx);}catch(e){if(e.hevy)return say(e.hevy==='signed-out'?401:503,{error:e.hevy,why:e.why});throw e;}};
}
export default{fetch:(req,env,ctx)=>create(env)(req,ctx)};
