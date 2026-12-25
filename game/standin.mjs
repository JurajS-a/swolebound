/* The real version on this machine, with a stand-in for Hevy: node standin.mjs <folder built with --real> [port]
   Everything but Hevy itself is real: our server code, its database, sign-in, the message for every saved workout.
   GET /standin/log?kind=push&pr=1 saves a workout "in Hevy"; /standin/skip?days=1 moves the clock (server side); /standin/authorize plays Hevy's sign-in page.
   POST /standin/put {workout, templates} saves any workout; UNIT=lbs in the environment changes the player's weight unit. */
import http from'node:http';import fs from'node:fs';import path from'node:path';import{DatabaseSync}from'node:sqlite';import{createHmac}from'node:crypto';
import{create}from'../rules/server/worker.js';import Demo from'../rules/site/demo.js';
const dir=path.resolve(process.argv[2]),PORT=+(process.argv[3]||4172),SITE='http://localhost:'+PORT;let days=0;const clock=()=>Date.now()+days*864e5;
const db=new DatabaseSync(':memory:'),mk=(q,a=[])=>({bind:(...b)=>mk(q,b),run:async()=>({meta:{changes:Number(db.prepare(q).run(...a).changes)}}),first:async()=>db.prepare(q).get(...a)??null,all:async()=>({results:db.prepare(q).all(...a)})}),DB={prepare:q=>mk(q),batch:async L=>{const o=[];for(const s of L)o.push(await s.run());return o;}};
const demo=Demo.source({now:()=>new Date(clock())});await demo.load();const T=Array.isArray(Demo.templates)?Demo.templates:Object.values(Demo.templates);let n=0;
const own=[];const list=()=>[...own,...demo.export()].sort((a,b)=>Date.parse(b.start_time)-Date.parse(a.start_time));
async function hevy(u,o={}){const url=new URL(u),p=url.pathname,pg=+url.searchParams.get('page')||1,sz=+url.searchParams.get('pageSize')||5,cut=(L,f)=>Response.json({page:pg,page_count:Math.ceil(L.length/sz),[f]:L.slice((pg-1)*sz,pg*sz)});
  if(p==='/api/token'){n++;return Response.json({access_token:'a'+n,refresh_token:'r'+n,token_type:'Bearer',expires_in:3600,user_id:'u1',username:'standin'});}
  if(p==='/v1/user/info')return Response.json({data:{id:'u1',username:'standin',weight_unit:process.env.UNIT||'kg'}});if(p==='/v1/workouts')return cut(list(),'workouts');if(p==='/v1/workouts/events')return cut([],'events');if(p==='/v1/exercise_templates')return cut(T,'exercise_templates');
  const id=p.split('/').pop(),x=p.includes('exercise_templates')?T.find(t=>t.id===id):list().find(w=>w.id===id);return x?Response.json(x):new Response('',{status:404});}
const TYPE={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',woff2:'font/woff2',woff:'font/woff',txt:'text/plain'};
const ASSETS={fetch:async r=>{let f=path.join(dir,decodeURIComponent(new URL(r.url).pathname));if(!f.startsWith(dir))return new Response('',{status:403});if(f.endsWith('/'))f+='index.html';try{return new Response(await fs.promises.readFile(f),{headers:{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'}});}catch{return new Response('',{status:404});}}};
const app=create({DB,ASSETS,HEVY_CLIENT_ID:'cid',HEVY_CLIENT_SECRET:'shh',SITE_URL:SITE},hevy,clock);
http.createServer(async(q,s)=>{try{const B=[];for await(const c of q)B.push(c);const u=new URL(q.url,SITE);let r;
  if(u.pathname==='/standin/log'){const w=demo.log(u.searchParams.get('kind')||'push',{pr:+(u.searchParams.get('pr')||0)}),t=JSON.stringify({type:'workout.created',workoutId:w.id,userId:'u1'});r=await app(new Request(SITE+'/hevy/webhook',{method:'POST',body:t,headers:{'hevy-signature':'sha256='+createHmac('sha256','shh').update(t).digest('hex')}}));}
  else if(u.pathname==='/standin/put'){const j=JSON.parse(Buffer.concat(B)),now=new Date(clock()).toISOString(),w={id:'own-'+own.length,title:'Workout',start_time:new Date(clock()-36e5).toISOString(),end_time:now,created_at:now,updated_at:now,exercises:[],...j.workout};own.push(w);T.push(...(j.templates||[]));
    const t=JSON.stringify({type:'workout.created',workoutId:w.id,userId:'u1'});r=await app(new Request(SITE+'/hevy/webhook',{method:'POST',body:t,headers:{'hevy-signature':'sha256='+createHmac('sha256','shh').update(t).digest('hex')}}));}
  else if(u.pathname==='/standin/skip'){days+=+u.searchParams.get('days')||1;r=new Response(String(days));}
  else if(u.pathname==='/standin/authorize')r=Response.redirect(`${SITE}/auth/callback?code=good&state=${u.searchParams.get('state')}`,302);
  else r=await app(new Request(u,{method:q.method,headers:q.headers,...(B.length&&{body:Buffer.concat(B)})}),{waitUntil:p=>p?.catch?.(()=>{})});
  const h={};r.headers.forEach((v,k)=>{if(k!=='set-cookie')h[k]=v;});if(h.location)h.location=h.location.replace('https://hevy.com/oauth/authorize',SITE+'/standin/authorize');const c=r.headers.getSetCookie();if(c.length)h['set-cookie']=c;s.writeHead(r.status,h);s.end(Buffer.from(await r.arrayBuffer()));}
  catch(e){console.error(e);s.writeHead(500);s.end(String(e));}}).listen(PORT,()=>console.log(SITE));
