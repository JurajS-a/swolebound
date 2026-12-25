// node game-shots.js <built game folder> <out dir> '[[name,w,h,{situation}|null,"screen",{params}|null,[ids to click]]]': opens a screen of the finished game in a wanted situation and takes a picture
const PORT=String(20000+process.pid%20000),{chromium}=require('/opt/node-tools/node_modules/playwright'),{spawn}=require('child_process');
(async()=>{const srv=spawn('node',['/opt/node-tools/node_modules/http-server/bin/http-server',process.argv[2],'-p',PORT,'-s','-c-1']);await new Promise(r=>setTimeout(r,900));
 const b=await chromium.launch(),out=process.argv[3];
 try{await Promise.all(JSON.parse(process.argv[4]).map(async([n,w,h,sit,screen,params,ids])=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:3}),p=await c.newPage();p.setDefaultTimeout(15000);
  p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(n,m.text()));p.on('response',r=>r.status()>=400&&console.log(n,r.status(),r.url()));
  await p.goto(`http://localhost:${PORT}/#achievements`);await p.waitForFunction(()=>window.SwoleGame?.rules&&document.getElementById('first').hidden);
  await p.evaluate(async([sit,screen,params])=>{localStorage['swolebound-intro']='1';const all=sit?.all;if(sit){delete sit.all;if(sit.hero)sit.hero={cls:sit.cls,sex:'male',...Outfit.START[sit.cls],scheme:Outfit.SCHEME[sit.cls],col:undefined,...sit.hero};await SwoleGame.demo.situation(sit);}if(all)SwoleGame.rules.unlockAll(true);SwoleGame.go(screen,params||undefined);},[sit,screen,params]);
  await p.waitForTimeout(1500);for(const i of ids||[])await p.click('#'+i).catch(e=>console.log(n,'click',i,e.message.split('\n')[0]));
  if(['create','wardrobe'].includes(screen))await p.waitForFunction(()=>window.__heroReady?.()).catch(()=>console.log(n,'hero not ready'));await p.waitForTimeout(700);await p.screenshot({path:`${out}/${n}.png`});}));}
 finally{await b.close();srv.kill();}})();
