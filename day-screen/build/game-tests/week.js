const {run,page,jump}=require('./lib.js');const cls=process.argv[2],[w,h]=process.argv[3].split('x').map(Number),port=process.argv[4],[A,Z]=process.argv[5].split('-').map(Number);
run(port,'/home/user/out',async(b,u)=>{const p=await page(b,u,w,h);let n=0;const R=[];
 const idle=()=>p.waitForFunction(()=>window.__day&&!__day.cur&&!__day.queue.length,null,{timeout:28000,polling:50}),press=async id=>{await p.click(`[data-id="${id}"]`,{timeout:4000});n++;await p.waitForTimeout(60);},pop=()=>p.evaluate(()=>__day.st.pop);
 const ok=(c,t)=>{if(!c)R.push(t);};
 await jump(p,{cls,sex:cls==='elf'?'female':'male',day:A,rest:false,type:'grinding',levels:'real'});
 // every window opens and closes, with everything inside pressed
 const windows=async tag=>{for(const id of['quest','settings','rest','d1','d3','d7','today']){if(!await p.$(`[data-id="${id}"]`))continue;await press(id);ok(await pop(),tag+' '+id+' did not open');
   const box=await p.evaluate(()=>{const b=__day.ui.win;return[b.x,b.y,b.w,b.h,__day.ui.W,__day.ui.H];});ok(box[0]>=0&&box[1]>=14&&box[0]+box[2]<=box[4]&&box[1]+box[3]<=box[5],tag+' '+id+' outside '+box);await press('close');ok(!await pop(),tag+' '+id+' did not close');}};
 await windows('day1');
 await press('bag');await p.waitForTimeout(900);ok(await p.evaluate(()=>location.hash)==='#wardrobe','bag');await p.evaluate(()=>{window.__ready=null;SwoleGame.go('day');});await p.waitForFunction(()=>window.__day&&window.__ready?.(),null,{timeout:15000});
 await press('settings');const m=await p.evaluate(()=>SwoleGame.muted);await press('sound');ok(m!==await p.evaluate(()=>SwoleGame.muted),'sound');await press('close');
 // turn the hero
 await p.mouse.move(w/2,h*.6);await p.mouse.down();await p.mouse.move(w/2+110,h*.6,{steps:8});await p.mouse.up();ok(await p.evaluate(()=>__day.st.turn),'turn');await p.waitForTimeout(900);await p.screenshot({path:`w-${cls}-turn.png`});ok(!await pop(),'drag opened a window');
 const go=async f=>{await p.evaluate(()=>{window.__ready=null;});await f();await p.waitForFunction(()=>window.__day&&window.__ready?.()&&!__day.st.pop,null,{timeout:15000});await p.waitForTimeout(700);};
 const plan=['push',null,'legs','rest','pull','full','upper'];
 let D=0;try{for(let d=A;d<=Z;d++){D=d;const k=plan[d-1];ok(await p.evaluate(()=>SwoleGame.rules.state().week.day)===d,'day '+d);
  if(k==='rest'){await press('rest');await press('rest-yes');ok(await p.evaluate(()=>__day.mode())==='rest','rest');await windows('rest');}
  else if(k){await press('today');await press('fake');await press('k-'+k);await p.waitForFunction(()=>['trained','fight'].includes(__day.mode()),null,{timeout:5000});if(d%2)await idle();else{await p.waitForTimeout(400);await p.mouse.click(w/2,h*.5+44);}
   ok(!await p.evaluate(()=>__day.cur||__day.queue.length),'skip');for(const e of await p.$$eval('[data-id^="m-"]',e=>e.map(q=>q.dataset.id))){if(!await p.$(`[data-id="${e}"]`))await press('close');await press(e);ok(await pop()==='muscle',e);await p.evaluate(()=>document.querySelector('[data-id=close]').click());}if(await pop())await press('close');await windows('day'+d);}
  if(d<Z)await go(async()=>{if(await p.$('[data-id=next]'))await press('next');else{await press('today');await press('next');}});}
 }catch(e){console.log(cls,'day',D,e.message.slice(0,60),await p.evaluate(()=>JSON.stringify({mode:__day?.mode(),cur:__day?.cur&&{...__day.cur,grew:__day.cur.grew,now:performance.now()},q:__day?.queue.length,pop:__day?.st.pop,win:__day?.ui.win&&[__day.ui.win.y,__day.ui.win.h],hit:[...document.querySelectorAll('[data-id^="m-"]')].map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.dataset.id+'>'+(h?.dataset.id||h?.className||h?.tagName);})})));await p.screenshot({path:`w-${cls}-fail.png`});return;}
 if(Z<7){console.log(cls,w+'x'+h,'days',A+'-'+Z,n,'presses',R.length+p.bad.length,'problems',R.join(' | '));return;}
 ok(await p.evaluate(()=>__day.mode())==='fight','not ready to fight');await p.screenshot({path:`w-${cls}-fight.png`});await press('fight');await p.waitForTimeout(1500);ok(await p.evaluate(()=>location.hash.startsWith('#fight')),'fight opens');
 console.log(cls,w+'x'+h,'days',A+'-'+Z,n,'presses',R.length+p.bad.length,'problems',R.join(' | '));});
