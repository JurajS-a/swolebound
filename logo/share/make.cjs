/* The link preview pictures, 1200 x 630, from the game's own art: node make.cjs <folder built with game/build.py> [names]
   Everything stands on one grid of 400 x 210 art pixels, three times enlarged; only the logo is smooth. */
const{chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const DIR=path.resolve(process.argv[2]),ROOT=path.resolve(__dirname,'../..'),want=process.argv.slice(3);
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);const f=p.startsWith('/art/')?path.join(ROOT,p.slice(5)):path.join(DIR,p==='/'?'index.html':p);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css'}[f.split('.').pop()]||'application/octet-stream'});r.end(b);});}).listen(0,async()=>{
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:630}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForFunction(()=>window.SwoleGame?.rules);
for(const n of['boss','grow','words-a','words-b','words-c','three','words'].filter(n=>!want.length||want.includes(n))){await pg.evaluate(async n=>{
  const G=SwoleGame,W=400,H=210,ff=new FontFace('GrenzeBig','url(/art/logo/final/grenze-900.woff2)');await ff.load();document.fonts.add(ff);
  document.body.innerHTML='<link rel="stylesheet" href="/art/logo/final/logo.css"><canvas id="c" width="400" height="210" style="position:absolute;inset:0;width:1200px;height:630px;image-rendering:pixelated"></canvas><h1 class="logo" style="position:absolute;margin:0;left:50%;transform:translateX(-50%)"><span class="logo-word"><span class="logo-back"><b>S</b>WOLE<b>B</b>OUND</span><span class="logo-front"><b>S</b>WOLE<b>B</b>OUND</span></span></h1>';
  await new Promise(r=>document.querySelector('link').onload=r);
  const g=c.getContext('2d'),logo=document.querySelector('.logo'),place=(w,top,left)=>{logo.style.setProperty('--logo-width',w+'px');logo.style.top=top+'px';if(left!=null){logo.style.left=left+'px';logo.style.transform='none';}};g.imageSmoothingEnabled=false;
  const img=s=>G.image('/art/'+s),all=k=>Object.fromEntries(PixelChar.MUSCLES.map(m=>[m,k])),hero=(cls,o={})=>({cls,sex:'male',...Outfit.START[cls],scheme:Outfit.SCHEME[cls],...o});
  const shadow=(x,y,w)=>{g.fillStyle='#14141e';for(let j=-4;j<=4;j++){const s=Math.round(w*Math.sqrt(1-(j/4.6)**2));g.fillRect(x-s,y-1+j,s*2,1);}};
  const man=async(h,l,x,y,pose,o={})=>{const v={px:6.35,W:200,H:200,yaw:24,...o};if(pose){v.pose=pose;v.frame=o.frame??1;}const p=await G.hero(h,all(l),v);if(!o.nos)shadow(x,y,o.sh||34);g.drawImage(p,x-(p.width>>1),y-p.height+7);};
  const bg=async(s,ox,oy)=>g.drawImage(await img(s),-ox,-oy);
  const boss=async(id,x,y)=>{const j=await(await fetch(`/art/bosses/${id}/boss.json`)).json(),m=await img(`bosses/${id}/stand.png`),f=j.stand.foot;shadow(x,y,56);g.drawImage(m,x-f[0],y-f[1]);};
  if(n==='boss'){await bg('bosses/scenes/knight-day7/flat.png',20,150);await boss('dragon-flye',296,196);await man(hero('knight'),3,92,198,'ready');place(690,12,22);}
  // juraj's pick, 25 Dec 2026: the same pirate from skinny in plain gear to huge in multiversal, bronze and gold between. Bronze exists only in this picture
  if(n==='grow'||n.startsWith('words-')){
    // the three layouts with words: feet = ground line, px = size of the heroes, size and y = the words, logo = width and top
    const T={'words-a':{feet:148,px:5.7,size:28,y:3,logo:[740,474]},'words-b':{feet:164,px:5.7,size:29,y:172,logo:[760,8]},'words-c':{feet:203,px:6.2,line:22,y:52,logo:[760,2]}}[n],FY=T?T.feet:198,S=Outfit.SCHEMES;S.bronze={...S.gold,name:'Bronze',main:['#1e0c0c','#4a2014','#84401e','#b8682e','#dc9450','#f4c48c'],bright:['#1e0c0c','#4a2014','#84401e','#b8682e','#b8682e','#dc9450','#ffe4bc']};
    await bg('backgrounds/moving/scenes/pirate-day4/flat.png',20,190);g.fillStyle='rgba(9,7,22,.74)';g.fillRect(0,0,W,H);
    const L=[['black',null,'120,140,180',.20],['bronze',null,'214,120,56',.42],['gold',null,'250,200,70',.5],['multiversal','win_biceps','170,84,255',.72]],B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    // a light behind each of them, in dots like the skies of the game
    L.forEach(([,,c,k],i)=>{const X=52+i*98,r=70+i*7;for(let y=0;y<H;y+=1)for(let x=Math.max(0,X-r);x<Math.min(W,X+r);x++){const d=Math.hypot(x-X,(y-FY+80)*.8)/r;if(d>=1)continue;const v=(1-d)*5,q=(Math.floor(v)+((v%1)*16>B[(y&3)*4+(x&3)]+.5?1:0))/5;if(q){g.fillStyle=`rgba(${c},${q*k})`;g.fillRect(x,y,1,1);}}});
    for(let i=0;i<4;i++){const h=hero('pirate',{scheme:L[i][0]}),v={px:T?T.px:6.9,W:200,H:200,yaw:24,...(L[i][1]?{pose:L[i][1],frame:1}:{})},s=await G.shape(h,all(i),v),d=Outfit.dress(s,h,PixelChar.RAMPS),X=52+i*98,Y=FY;shadow(X,Y,T?30:36);g.drawImage(d.frame(i===3?30:undefined),X-100,Y-193);if(i===3)d.sparks(g,X-100,Y-193,30);}
    if(!T)place(760,10);else{const o={edge:'#120a18',drop:'#120a18',line:2,depth:3},W3=[['TRAIN.','#fbeec6',66],['GROW.','#f4c850',199],['FIGHT.','#d49cff',336]];
      if(T.line){const w=W3.map(([t,f])=>Big.word(t,{...o,size:T.line,tilt:0,fill:f,depth:2}));let x=(W-w.reduce((a,b)=>a+b.width+8,-8))>>1;for(const p of w){g.drawImage(p,x,T.y);x+=p.width+8;}}
      else for(const[t,f,x]of W3){const w=Big.word(t,{...o,size:T.size,tilt:-5,fill:f});g.drawImage(w,Math.round(x-w.width/2),T.y);}place(...T.logo);}}
  if(n==='three'){await bg('backgrounds/moving/scenes/knight-day6/flat.png',40,110);await man(hero('elf',{sex:'female'}),3,82,200,'win_biceps');await man(hero('pirate'),3,318,200,'win_lats');await man(hero('knight'),3,200,204,'win_crab');place(860,14);}
  if(n==='words'){await bg('backgrounds/moving/scenes/pirate-day6/flat.png',60,150);g.fillStyle='rgba(28,8,24,.35)';g.fillRect(0,0,W,H);
    await man(hero('pirate'),3,302,312,'win_biceps',{px:13,W:380,H:340,nos:1});
    const T=-7;[['TRAIN.','#fbeec6'],['GROW.','#8ce078'],['FIGHT.','#f4c850']].forEach(([t,f],i)=>{const w=Big.word(t,{size:52,tilt:T,fill:f,edge:'#1e0c17',drop:'#1e0c17',line:2,depth:4});g.drawImage(w,14+i*7,56+i*44);});place(560,10,20);}
  await document.fonts.ready;},n);await pg.waitForTimeout(200);await pg.screenshot({path:path.join(__dirname,n+'.png')});console.log(n);}
await b.close();srv.close();});
