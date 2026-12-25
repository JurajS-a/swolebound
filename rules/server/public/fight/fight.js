/* The end of the week: the intro, the fight, the win or lose scene, and the picture to share.
   Registers SwoleScreens.fight, see game/SCREENS.md. The week comes from the rules (rules/DATA.md), the bosses from bosses/<id>/.
   Nothing to play: enough workouts beat the boss, and the fight shows the week again, one turn for each workout. See fight/README.md. */
(function(root){
'use strict';
const F=Frames,PER=24,R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const RED=['#3c0e1c','#8c2230','#cc3c34','#f08058'],GREEN=['#10262e','#2c6440','#5c9c44','#b4cc64'],GOLD=['#643420','#d89a30','#f4c850','#fff3b8'],PALE='#fff6dc',SIGN=['#fff6d8','#f8e0a0','#e8bc64'];
const num=n=>Math.round(n).toLocaleString('en-US'),many=(n,t)=>`${num(n)} ${t}${n===1?'':'s'}`;

// ---- pictures
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const dye=(m,col)=>{m._dye=m._dye||{};if(!m._dye[col]){const c=sheet(m.width,m.height),g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';R(g,0,0,c.width,c.height,col);m._dye[col]=c;}return m._dye[col];};
const pixels=(m,w,h)=>{const g=sheet(w,h).getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);return g.getImageData(0,0,w,h).data;};
const known=new Map();
// a boss: boss.json and its pictures. idle and down are needed, attack and hurt are used when they are there
function boss(id,game){if(!known.has(id)){const p=(async()=>{const dir='bosses/'+id+'/',r=await fetch(dir+'boss.json');if(!r.ok)throw Error(dir+' '+r.status);const b=await r.json();b.pic={};
  const part=async k=>{const d=b[k];if(d)b.pic[k]=await game.image(dir+(d.src||k+'.png')).catch(e=>{if(k==='idle'||k==='down')throw e;});};await Promise.all(['idle','attack','hurt','down'].map(part));
  const i=b.idle;i.foot=i.foot||b.foot;i.w=i.w||b.w;i.h=i.h||b.h;for(const k of['attack','hurt'])if(b[k])b[k]={w:i.w,h:i.h,foot:i.foot,...b[k]};b.down={w:200,h:110,ground:104,...b.down};
  const A=pixels(b.pic.idle,i.w,i.h);let t=0;out:for(;t<i.h;t++)for(let x=0;x<i.w;x++)if(A[(t*i.w+x)*4+3])break out;b.tall=i.foot[1]-t;
  const y=Math.round(i.foot[1]-b.tall*.5);let x=0;while(x<i.w&&!A[(y*i.w+x)*4+3])x++;b.front=[Math.min(-10,x-i.foot[0]+14),y-i.foot[1]]; // the near side of its body, where blows land
  return b;})();known.set(id,p);p.catch(()=>known.delete(id));}return known.get(id);}
const SMALL={px:6.35,W:150,H:160,yaw:24};
const clip=(n,cls)=>PixelChar.CLIPS?.[n]?PixelChar.clip(n,cls):null,till=(c,i)=>{let t=0;for(const f of c.play){if(f===i)break;t+=c.ms[f];}return t;},whole=c=>c.play.reduce((a,f)=>a+c.ms[f],0); // times in ms
// plant:false: a weapon stuck in the ground would stand in the boss
const view=(v,pose,frame)=>clip(pose)?{...v,plant:false,...(pose==='arrow'?{W:60,H:20}:{W:240,H:200}),pose,frame}:v;

// ---- the week, made ready for the fight
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dates=(a,b)=>{const[,m,d]=a.split('-').map(Number),[,n,e]=b.split('-').map(Number);return m===n?`${d} – ${e} ${MON[m-1]}`:`${d} ${MON[m-1]} – ${e} ${MON[n-1]}`;};
const short=t=>String(t||'').replace(/\s*\(.*?\)/g,'').replace(/[^\x20-\x7e–]/g,'').trim();
const fit=(t,w,f)=>{t=short(t);if(F.width(t,f||'text')<=w)return t;while(t&&F.width(t+'...',f||'text')>w)t=t.slice(0,-1).trimEnd();return t+'...';};
function read(w,unit){const lbs=unit==='lbs',kg=n=>lbs?n*2.20462:n,u=lbs?'lbs':'kg';
  // one trained day is one turn, with every exercise of that day. Weeks finished before the rules had turns are put together here
  const old=()=>[1,2,3,4,5,6,7].map(day=>{const L=(w.workouts||[]).filter(x=>x.day===day),pr=new Set((w.prs||[]).filter(p=>p.day===day&&p.counts!==false).map(p=>p.exercise));return{day,title:L.map(x=>x.title||'Workout').join(' + '),exercises:L.flatMap(x=>x.exercises||[]).map(e=>({...e,pr:pr.has(e.title)})),n:L.length};}).filter(t=>t.n);
  const rounds=(w.turns||old()).map(t=>{const hits=(t.exercises||[]).map(e=>({name:short(e.title),word:e.kg?(lbs?Math.round(kg(e.kg)*2)/2:Math.round(e.kg*10)/10)+' '+u:e.reps?many(e.reps,'rep'):e.text||'',gold:!!e.pr,kg:e.kg||0,muscle:PixelChar.MUSCLES.indexOf(e.muscles?.[0]),volume:kg(e.volume??(e.sets||1)*(e.kg||0)*(e.reps||0))}));return{title:short(t.title)||'Workout',hits:hits.length?hits:[{name:short(t.title)||'Workout',word:'',kg:0,muscle:-1,volume:0}]};});
  // exercises are rounded one by one; the sum in the fight has to end on the week's own total
  const V=rounds.flatMap(l=>l.hits),sum=V.reduce((a,h)=>a+h.volume,0),whole=kg(w.stats?.kg||0);if(sum&&whole)for(const h of V)h.volume*=whole/sum;
  // every exercise of the week once, with its best weight: the list at the end
  const all=[];for(const h of rounds.flatMap(l=>l.hits)){const o=all.find(a=>a.name===h.name);if(!o)all.push({...h,times:1});else{o.times++;o.volume+=h.volume;if(h.kg>o.kg){o.kg=h.kg;o.word=h.word;}o.gold=o.gold||h.gold;}}
  const s=w.stats||{},g=w.goal,done=rounds.length;
  return{raw:w,cls:w.cls,hero:w.hero,levels:w.levels||{},type:w.type,name:w.boss.name,rounds,all,done,need:g.need,dates:dates(w.start,w.end),
    prs:w.prs||[],workouts:s.workouts??(w.workouts||[]).length,kg:Math.round(kg(s.kg||0)),unit:u,reps:s.reps||0,minutes:s.minutes||0};}
// quest rewards: a victory pose and a title for this one week. week.prizes = what was earned, week.pick = what the player chose
const known_=id=>!!id&&!!clip(id),prizes=w=>({pose:(w.prizes?.poses||[]).filter(p=>known_(p.id)),title:w.prizes?.titles||[]});
const poseOf=w=>known_(w.pick?.pose)?w.pick.pose:'win',titleOf=w=>short(w.prizes?.titles?.find(t=>t.id===w.pick?.title)?.name||'');
const span=m=>m>=60?`${Math.floor(m/60)}h ${m%60}m`:m+'m';

// ---- small drawings
// words and buttons are drawn once and kept, because letters are the slowest thing here
const kept=new Map(),keep=(k,w,h,f)=>{let c=kept.get(k);if(!c){if(kept.size>160)kept.delete(kept.keys().next().value);c=sheet(w,h);f(c.getContext('2d'));kept.set(k,c);}return c;};
const text=(g,x,y,t,font,col,out)=>{t=String(t);g.drawImage(keep('t'+[t,font,col,out],F.width(t,font)+8,34,c=>F.text(c,4,24,t,font,col,out)),Math.round(x)-4,Math.round(y)-24);};
const word=(g,cx,y,t,font,col,out)=>{t=String(t);if(t)text(g,Math.round(cx-F.width(t,font||'text')/2),y,t,font||'text',col||PALE,out||'#1a1020');};
// ---- the loud, slanted part, the same as on the day screen: strips and big letters from big.js, small letters that climb one by one
const TILT=-7,UP=Math.tan(-TILT*Math.PI/180),INK='#14101c',DARK=['#2b2433','#221c2a'],DONE=['#5cc060','#34a048'];
let face=null;const script=()=>typeof Big!=='undefined'?null:new Promise((ok,no)=>{const e=document.createElement('script');e.src='fight/big.js';e.onload=ok;e.onerror=no;document.head.append(e);});
const loud=()=>face||(face=Promise.all([script(),document.fonts.check('900 20px GrenzeBig')||new FontFace('GrenzeBig',"url(fight/grenze-900.woff2) format('woff2')",{weight:'900'}).load().then(f=>{document.fonts.add(f);})]).catch(e=>console.error(e)));
// x, y = the upper left corner. The strip climbs to the right
const strip=(g,x,y,w,h,fill,o)=>g.drawImage(Big.slab(Math.round(w),h,{tilt:o?.flat?0:TILT,cut:o?.cut??Math.round(h*.4),fill,edge:INK,line:1}),Math.round(x)-4,Math.round(y)-4-(o?.flat?0:Math.ceil(UP*Math.round(w))));
const loudWord=(t,size,fill,flat)=>Big.word(String(t),{size,tilt:flat?0:TILT,fill,edge:INK,line:2,drop:INK,depth:2});
const big=(g,x,y,t,size,fill,at)=>{const m=loudWord(t,size,fill);g.drawImage(m,Math.round(x-(at==='left'?0:at==='right'?m.width:m.width/2)),Math.round(y-m.height/2));return m.width;};
// small letters on the slope; x, y = where the line starts, out = outline when there is no strip behind
const slope=(g,x,y,t,font,col,out)=>{t=String(t);const w=F.width(t,font),up=Math.ceil(w*UP);g.drawImage(keep('s'+[t,font,col,out],w+8,34+up,c=>{for(const o of out?[out,null]:[null]){let q=4;for(const ch of t){F.text(c,q,24+up-Math.round((q-4)*UP),ch,font,col,o);q+=F.width(ch,font)+1;}}}),Math.round(x)-4,Math.round(y)-24-up);return w;};
const PALES=['#ffffff',PALE,'#f0dcb0'],GOLDS=['#fffbe0','#f8d860','#e0a030'];
// a flat button in the same shape; dir -1 has an arrow in front
function press_(g,cls,x,y,w,t,o){const k=F.WORLD[cls].key,dn=o.down?1:0;strip(g,x,y+dn,w,24,o.main?[k[3],k[2],k[2]]:DARK,{flat:true,cut:8});if(!t)return;const tw=F.width(t,'sign'),X=Math.round(x+w/2-tw/2+(o.dir?5:0));if(o.dir)for(let i=0;i<5;i++)R(g,X-14+i,y+12-i+dn,1,1+i*2,PALE);text(g,X,y+18+dn,t,'sign',o.main?PALES:T_(cls).text,INK);}
const T_=cls=>F.WORLD[cls];
// where hero and beaten boss stand: side by side on the same ground, hero on the left. The hub uses the same order
function beside(b){let l=b.down.w,r=0;const D=b.box||(b.box=(()=>{const P=pixels(b.pic.down,b.down.w,b.down.h);for(let y=0;y<b.down.h;y++)for(let x=0;x<b.down.w;x++)if(P[(y*b.down.w+x)*4+3]){if(x<l)l=x;if(x>r)r=x;}return[l,r];})());return{hero:140+D[0]-34,left:140+D[0]-71,right:140+D[1]+4,wide:D[1]-D[0]+75};}
function bar(g,x,y,w,h,part,ghost,ramp,cuts){R(g,x+1,y-1,w-2,h+2,'#14101c');R(g,x-1,y+1,w+2,h-2,'#14101c');R(g,x,y,w,h,'#14101c');R(g,x+1,y+1,w-2,h-2,'#3a3040');const n=w-2,a=Math.round(n*cl(part,0,1)),b=Math.round(n*cl(ghost,0,1));
  if(b>a)R(g,x+1+a,y+1,b-a,h-2,'#f8ecc8');if(a){R(g,x+1,y+1,a,h-2,ramp[2]);R(g,x+1,y+1,a,2,ramp[3]);R(g,x+1,y+h-3,a,2,ramp[1]);}
  for(let i=1;i<cuts;i++)R(g,x+Math.round(w*i/cuts),y,1,h,'#14101c');}
function oval(g,cx,cy,rx,ry){g.fillStyle='rgba(16,14,28,.55)';for(let y=-ry;y<=ry;y++){const s=Math.round(rx*Math.sqrt(1-(y/(ry+.6))**2));g.fillRect(cx-s,cy+y,s*2,1);}}
// a picture whose rows lean to one side, feet fixed; whole pixels only
function lean(g,m,sx,sy,w,h,x,y,k){if(!k){g.drawImage(m,sx,sy,w,h,x,y,w,h);return;}const n=Math.abs(Math.round(k))+1,s=Math.sign(k);for(let i=0;i<n;i++){const a=Math.floor(h*i/n),b=Math.floor(h*(i+1)/n);g.drawImage(m,sx,sy+a,w,b-a,x+s*(n-1-i),y+a,w,b-a);}}
// the cut of a blade: a hard crescent in three tones
function slash(g,x,y,r,t,gold,up){const c=gold?['#d89a30','#f4c850','#fffbe0']:['#8198a3','#d6e2dc','#fffdf0'],a0=-1.9,a1=1.5,head=cl(t/3,0,1),tail=cl((t-2)/4,0,1);for(let i=0;i<=60;i++){const u=i/60;if(u>head||u<tail)continue;const a=a0+(a1-a0)*u,th=Math.round(Math.sin(Math.PI*(u-tail)/(Math.max(.01,1-tail)))*r*.30);
    for(let k=0;k<=th;k++){const q=r-k,X=Math.round(x+Math.cos(a)*q),Y=Math.round(y+(up?-1:1)*Math.sin(a)*q*.8);R(g,X-1,Y-1,2,2,c[k<2?2:k<th*.6?1:0]);}}}
function arrow(g,x,y,gold){const s=gold?GOLD:['#241418','#80502e','#b07c44','#dcb068'];R(g,x-22,y-1,22,3,s[0]);R(g,x-22,y,22,1,s[3]);R(g,x,y-2,2,5,'#3f4d66');R(g,x,y-1,4,3,'#d6e2dc');R(g,x+4,y,2,1,'#fffdf0');for(let i=0;i<6;i++){R(g,x-24+i,y-3+(i>>1),1,2,gold?GOLD[2]:'#78a848');R(g,x-24+i,y+2-(i>>1)+0,1,2,gold?GOLD[1]:'#3c7a44');}}
function star(g,x,y,t,big,c){const n=big?11:7,k=cl(t,0,5),a=n-k*(big?1.6:1);if(a<1)return;for(let i=0;i<=a;i++){const w=i<a*.35?1:0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])R(g,Math.round(x+p*i)-w,Math.round(y+q*i)-w,1+w*2,1+w*2,i<a*.4?'#fffdf0':c);if(i<a*.6)for(const[p,q]of[[1,1],[-1,1],[1,-1],[-1,-1]])R(g,Math.round(x+p*i),Math.round(y+q*i),1,1,c);}}

// ---- the ground: scene layers behind the boss, its shadow, then boss and hero, then snow and leaves
function ground(play,g,sc,t,shade,middle){const n=sc.ground??sc.layers.length;play.ctx=g;play.scene={...sc,layers:sc.layers.slice(0,n)};play.draw(t);if(shade)g.drawImage(shade,0,0);g.setTransform(1,0,0,1,0,0);middle();if(n<sc.layers.length){play.scene={...sc,layers:sc.layers.slice(n)};play.draw(t);g.setTransform(1,0,0,1,0,0);}}
const shadeOf=(game,cls,id,k)=>game.image(`scenes/${cls}-day7/shade-${id}-${k}.png`).catch(()=>null);

// ---- what the week was: total, facts and exercises. y = the left end of the slanted edge, all = 0 to 1 of the total counted so far
function facts(wk,next){const L=[next?many(wk.done,'workout'):`${wk.done} of ${many(wk.need,'workout')}`];const b=[];if(wk.prs.length)b.push(many(wk.prs.length,'PR'));if(wk.minutes)b.push(span(wk.minutes));if(b.length)L.push(b.join(', '));return L;}
function line(g,T,x,y,w,e,t){const col=t<3?PALE:e.gold?GOLD[2]:T.text,r=e.word,rw=F.width(r,'text'),tag=e.gold?F.width('PR','text')+9:0,x0=x+(t<4?[-26,-12,-4,2][t]:0),up=v=>y-Math.round((v-x)*UP);strip(g,x0,y-11,w,15,t<3?['#8a7a90']:DARK,{cut:5});
  if(e.gold){strip(g,x0+w-rw-tag-10,up(x+w-rw-tag-10)-11,tag+2,15,GOLDS.slice(1),{cut:5});slope(g,x0+w-rw-tag-5,up(x+w-rw-tag-5)+1,'PR','text','#3c1c14');}
  slope(g,x0+8,y,fit(e.name+(e.times>1?' x'+e.times:''),w-rw-tag-26),'text',col);slope(g,x0+w-rw-7,up(x+w-rw-7),r,'text',col);}
function lower(g,cls,W,H,y){const T=T_(cls);g.drawImage(keep('l'+[cls,W,H,y],W,H,c=>{const k=T.key;for(let x=0;x<W;x++){const Y=y-Math.round(x*UP);R(c,x,Y-3,1,1,INK);R(c,x,Y-2,1,2,T.metal[3]);R(c,x,Y,1,1,INK);R(c,x,Y+1,1,H-Y,T.field[0]);}}),0,0);}
const total=(g,x,y,wk,part,size=34)=>{const n=wk.kg||wk.reps||0;if(!n)return 0;const w=big(g,x,y,num(n*part),size,PALES,'left');slope(g,x+w+3,y+4-Math.round(w*UP/2),wk.kg?wk.unit:'reps','sign',GOLD[2],INK);return w;};

// ---- the picture to share: 270 x 480 art pixels, four times as large
async function picture(week,game){const st=game.rules?.state?.()||{},wk=read(week,st.unit),T=T_(wk.cls),W=270,H=480,stand=poseOf(week),honor=titleOf(week),id=week.boss.id;
  const[b,sc,p,title,shade]=await Promise.all([boss(id,game),game.scene(wk.cls+'-day7'),game.hero(wk.hero,wk.levels,view(SMALL,stand,clip(stand)?.still??2)),game.image('fight/logo.png').catch(()=>null),shadeOf(game,wk.cls,id,'down'),loud()]);
  const c=sheet(W,H),g=c.getContext('2d'),play=Object.create(ScenePlayer.prototype),at=beside(b),floor=254;
  play.ox=cl(Math.round((at.left+at.right-W)/2),0,sc.w-W);play.oy=sc.feet[1]-floor;const bx=140-play.ox,by=252-play.oy,hx=at.hero-play.ox;
  ground(play,g,sc,3,shade,()=>{if(!shade)oval(g,bx+100,by+b.down.ground,94,4);g.drawImage(b.pic.down,bx,by);oval(g,hx+2,floor+3,33,3);g.drawImage(p,hx-(p.width>>1),floor+4-p.height+7);});
  const y=floor+44;lower(g,wk.cls,W,H,y);const name=loudWord(wk.name,30,PALES),sw=Math.min(W-10,name.width+36);strip(g,-8,y-13,sw,28,[T.key[3],T.key[2],T.key[2]]);g.drawImage(name,14,y-Math.round(name.height/2)-Math.round(name.width*UP/2)+2);
  slope(g,16,y+31,'Defeated, '+wk.dates,'text',T.soft);const all=honor&&st.user?.name?short(st.user.name)+', '+honor:honor;
  if(honor){const t=F.width(all,'text')<150?all:honor,w=F.width(t,'text')+24;strip(g,W-w+4,82,w,19,GOLDS.slice(1),{cut:7});slope(g,W-w+15,95,t,'text','#3c1c14');}
  total(g,12,y+53,wk,1);facts(wk,week.id==='last-days').forEach((t,i)=>{const w=F.width(t,'text');slope(g,W-12-w,y+52+i*15-Math.round((W-12-w)*UP),t,'text',T.text);});
  const best=[...wk.all].sort((a,b)=>b.gold-a.gold||b.volume-a.volume).slice(0,5);best.forEach((e,i)=>line(g,T,10,y+92+i*17,W-20,e,9));
  const o=sheet(W*4,H*4),q=o.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,o.width,o.height);if(title){q.imageSmoothingEnabled=true;q.drawImage(title,(o.width-title.width)>>1,56);}return o;}

// ---- the page
const CSS='.fight{position:absolute;inset:0;overflow:hidden;background:#10101a;user-select:none;-webkit-user-select:none}.fight canvas,.fight .hits{position:absolute;top:0;left:50%;transform:translateX(-50%)}.fight canvas{image-rendering:pixelated}.fight .hits{pointer-events:none}.fight button{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.fight button:focus-visible{outline:2px solid #fff6dc;outline-offset:1px}.fight p{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}.fight img{position:absolute;-webkit-touch-callout:default;user-select:auto;-webkit-user-select:auto}';
async function open(host,game,params){
  const id=params?.weekId||params?.id,state=game.rules?.state(),week=params?.week||(id?[state.week,...state.past].find(w=>w&&w.id===id):state.week)||state?.past[0];
  if(!week)return void game.go('home');
  // next: where to go afterwards. The game uses it to replay a new player's last 7 days, a week that is not a real one: no goal, no gear
  const next=params?.next,replay=!!week.fight?.outcome&&(!!next||!!params?.replay||week.fight.watched===false),before=replay?null:week.fight?.outcome||null;if(!before&&!replay&&!week.fight?.ready){setTimeout(()=>game.go('day'));return()=>{};}
  let wk=read(week,state?.unit),outcome=week.fight.outcome||week.fight.expected,unlocked=next?[]:week.earned||[];const cls=wk.cls,T=F.WORLD[cls],calm=game.calm,box=document.createElement('div'),end0=new AbortController(),on=(k,f)=>addEventListener(k,f,{signal:end0.signal});box.className='fight';
  const st=document.createElement('style');st.textContent=CSS;
  const out=sheet(1,1),hits=document.createElement('div'),live=document.createElement('p');hits.className='hits';live.setAttribute('aria-live','polite');out.setAttribute('role','img');box.append(st,out,hits,live);host.append(box);
  const g=out.getContext('2d'),play=Object.create(ScenePlayer.prototype);
  let W=195,H=400,Z=2,u=1,closed=false,ready=false,tick=0,fast=false,down=null,btns=[],view_='fight',shotImg=null;
  const A={};// art
  const S={hero:{x:0,y:0,k:0,on:true,pose:'idle',frame:0,flash:0,aura:0},boss:{x:0,y:-420,k:0,squash:0,pose:'idle',flash:0},hp:1,hpGhost:1,turn:0,list:[],count:'',choose:null,card:null,crit:null,num:null,lifted:0,lift0:0,res:null,shake:0,fx:[],bits:[],sign:'',line:'',line2:'',panel:1,hud:false,ending:null,intro:false,h:76,freeze:0,flash:0};
  const say=t=>{live.textContent=t;out.setAttribute('aria-label',t);};

  // -- time: everything waits on the same ticks, so the fight can be skipped, stopped and filmed
  const waits=new Set(),moves=new Set();
  const wait=n=>fast||closed?Promise.resolve():new Promise(ok=>waits.add({at:tick+n,ok}));
  const EASE={out:t=>1-(1-t)**3,in:t=>t*t,line:t=>t,both:t=>t<.5?2*t*t:1-2*(1-t)*(1-t)};
  const to=(obj,goal,n,ease)=>{if(fast||closed||n<1){Object.assign(obj,goal);return Promise.resolve();}return new Promise(ok=>{for(const m of moves)if(m.obj===obj)for(const k in goal)delete m.goal[k];moves.add({obj,goal:{...goal},from:Object.fromEntries(Object.keys(goal).map(k=>[k,obj[k]])),t0:tick,n,f:EASE[ease||'out'],ok});});};
  function step(){if(S.freeze>0){S.freeze--;for(const k of['hero','boss'])if(S[k].flash>0)S[k].flash--;return;}tick++;const ph=PANEL();if(S.h!==ph){const h0=S.h;S.h+=Math.sign(ph-S.h)*Math.max(1,Math.abs(ph-S.h)*.25);if(Math.abs(ph-S.h)<1)S.h=ph;if(S.choose&&h0!==S.h)put();}
    for(const m of[...moves]){const t=cl((tick-m.t0)/m.n,0,1);for(const k in m.goal)m.obj[k]=m.from[k]+(m.goal[k]-m.from[k])*m.f(t);if(t===1){moves.delete(m);m.ok();}}
    for(const w of[...waits])if(tick>=w.at){waits.delete(w);w.ok();}
    if(S.hpGhost>S.hp&&tick%2===0)S.hpGhost=Math.max(S.hp,S.hpGhost-.012);
    if(S.shake>0)S.shake--;if(S.flash>0)S.flash--;for(const k of['hero','boss'])if(S[k].flash>0)S[k].flash--;
    S.fx=S.fx.filter(f=>tick-f.t<f.life);S.bits=S.bits.filter(b=>{b.x+=b.vx;b.y+=b.vy;b.vy+=.28;return tick-b.t<b.life;});}
  function hurry(){fast=true;S.freeze=0;S.crit=S.card=S.num=null;S.fx=[];S.bits=[];for(const m of[...moves]){Object.assign(m.obj,m.goal);moves.delete(m);m.ok();}for(const w of[...waits]){waits.delete(w);w.ok();}pressed?.(false);}

  // -- pressing
  let pressed=null; // resolves with true when tapped, false when the time ran out
  const press=(label,o)=>new Promise(ok=>{if(closed||(fast&&!o?.stay))return ok(false);const end=v=>{if(pressed!==end)return;pressed=null;btns=btns.filter(b=>b.id!=='act');put();ok(v);};pressed=end;
    btns=[...btns.filter(b=>b.id!=='act'),{id:'act',label,main:true,glow:o?.glow,f:()=>end(true)}];put();});
  function place(){const y=H-31,full=Math.min(W-14,206),x0=(W-full)>>1,two=btns.filter(b=>!b.at).length>1;
    for(const b of btns){b.y=y;b.h=25;if(b.at)Object.assign(b,b.at(x0,full));else if(b.id==='skip'){b.w=56;b.x=W-62;}else if(two){b.w=(full-4)>>1;b.x=x0+(b.side?full-b.w:0);}else{b.x=x0;b.w=full;}}}
  function put(){place();const old=new Map([...hits.children].map(e=>[e.dataset.id,e]));const E=btns.map(b=>{const e=old.get(b.id)||document.createElement('button');e.type='button';e.dataset.id=b.id;e.setAttribute('aria-label',b.name||b.label);Object.assign(e.style,{left:b.x*u+'px',top:(b.y-(b.at?2:8))*u+'px',width:b.w*u+'px',height:(b.h+(b.at?4:16))*u+'px'});e.onpointerdown=()=>{down=b.id;};e.onclick=()=>b.f();return e;});
    if(E.length!==hits.children.length||E.some((e,i)=>e!==hits.children[i]))hits.replaceChildren(...E);}
  const lift=()=>{down=null;};for(const k of['pointerup','pointercancel'])on(k,lift);

  // -- effects
  const fx=(kind,x,y,o)=>S.fx.push({kind,x,y,t:tick,life:7,...o});
  function burst(x,y,n,cols,pow){if(calm)n>>=1;for(let i=0;i<n;i++){const a=i/n*6.283+(i*7%5)*.2,v=(pow||2.2)*(.5+(i*13%7)/9);S.bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.2,t:tick,life:9+i*5%9,c:cols[i%cols.length],s:i%3?1:2});}}
  function dust(x,y,n,w){for(let i=0;i<n;i++){const d=(i/(n-1)-.5)*2;S.bits.push({x:x+d*w,y:y-1,vx:d*2.4,vy:-.9-(i*5%4)*.35,t:tick,life:12+i*3%7,c:['#e2d0a4','#bcac88','#928872'][i%3],s:2+(i%2)});}}
  // short sounds, when the game has them. A skipped fight is silent up to its end
  const sound=(n,end)=>{if(!closed&&(end||!fast))game.sound?.(n);};
  const shake=n=>{S.shake=Math.max(S.shake,calm?0:n);};

  // -- where things stand, in scene pixels
  // S.h = how much of the picture lies under the hero's feet, less 18
  let ox=0,oy=0;const PANEL=()=>S.due?S.due*29+80:S.wide?H-18-cl(Math.round(H*.43),Math.min(164,H-100),236):Math.min(120,H-215);
  const hf=()=>A.scene.feet,bf=()=>A.boss.at||[270,338];
  // At the end the picture shows more ground, so hero and boss fit side by side: one whole step smaller on a phone, a little wider in a window
  function frame_(dw,dh){const f=F.phone(dw,dh),need=A.boss?beside(A.boss).wide:0;if(f.beside)return{...f,W:Math.min(Math.max(f.W,need),Math.ceil(dw/f.Z))};if(!S.wide)return f;let Z=f.Z;while(Z>1&&dw/Z<need-6&&dw/(Z-1)<=330)Z--;return{Z,W:Math.ceil(dw/Z),H:Math.ceil(dh/Z)};}
  function layout(){const d=devicePixelRatio||1,r=box.getBoundingClientRect(),dw=Math.round(r.width*d),dh=Math.round(r.height*d);if(!dw||!dh)return;const f=frame_(dw,dh);Z=f.Z;W=f.W;H=f.H;u=Z/d;out.width=W;out.height=H; // art size; the browser enlarges it by the whole number Z
    for(const e of[out,hits]){e.style.width=W*u+'px';e.style.height=H*u+'px';}F.around(box,out,u,f.beside);put();if(shotImg)fitShot();draw();}
  const widen=()=>{if(S.wide)return;S.wide=true;layout();S.h=PANEL();put();};

  // -- drawing
  const down0=[140,252];
  function heroNow(){const s=S.hero,p=s.pose==='idle'&&!s.after?'ready':s.pose,set=A.sets[p]||(p==='idle'&&A.sets.ready);if(!set)return A.sets.win&&s.after?{pic:A.sets.win[Math.min(2,A.sets.win.length-1)]}:{pic:A.still,still:true};return{pic:set[calm&&clip(p).loop?0:PixelChar.frameAt(p,(tick-(s.t0||0))/PER*1000*(s.rate||1)).frame]||set[0]};}
  function drawBoss(q){const s=S.boss,b=A.boss,[fx0,fy0]=bf(),x=Math.round(fx0+s.x-ox),y=Math.round(fy0+s.y-oy);
    if(s.pose==='down'){if(!A.shades.down)oval(q,240-ox,fy0+4-oy,94,4);q.drawImage(s.flash>0&&!calm?dye(b.pic.down,PALE):b.pic.down,down0[0]-ox+Math.round(s.x),down0[1]-oy+Math.round(s.y));return;}
    const i=b.idle,atk=s.pose==='windup'||s.pose==='strike';let d=i,m=b.pic.idle,f=0;if(atk&&b.pic.attack){d=b.attack;m=b.pic.attack;f=s.pose==='strike'?1:0;}else if(s.pose==='hurt'&&b.pic.hurt){d=b.hurt;m=b.pic.hurt;}else f=calm?0:Math.floor(tick/PER*(i.fps||5))%(i.n||16);
    if(s.flash>0&&!calm)m=dye(m,PALE);if(!A.shades.stand||s.y<-3)oval(q,x+4,fy0+1-oy,cl(Math.round(62+s.y*.12),20,62),4);
    const own=d!==i,k=own?s.k*.35:s.k,sq=Math.round(s.squash),cols=d.cols||(m.width/i.w|0)||1,X=x-i.foot[0],Y=y-i.foot[1],sx=f%cols*i.w,sy=Math.floor(f/cols)*i.h;
    if(sq>0){const cut=Math.round(i.h*.62);q.drawImage(m,sx,sy,i.w,cut,X,Y+sq,i.w,cut);q.drawImage(m,sx,sy+cut+sq,i.w,i.h-cut-sq,X,Y+cut+sq,i.w,i.h-cut-sq);}else lean(q,m,sx,sy,i.w,i.h,X,Y,k);}
  function drawHero(q){const s=S.hero,x=Math.round(hf()[0]+s.x-ox),y=Math.round(hf()[1]+s.y-oy),h=heroNow();let m=h.pic;
    oval(q,x+2,hf()[1]-1-oy,cl(Math.round(33+s.y*.2),12,33),3);const X=x-(m.width>>1),Y=y-m.height+7,k=h.still?s.k:0;
    if(s.aura&&!s.flash){const c=dye(m,(tick>>1)&1?GOLD[2]:GOLD[1]);for(const[a,b]of[[-2,0],[2,0],[0,-2],[-1,-1],[1,-1]])lean(q,c,0,0,m.width,m.height,X+a,Y+b,k);for(let i=0;i<5;i++){const t=(tick+i*7)%18;R(q,x-26+i*13,y-20-t*4,2,4,GOLD[t<9?3:2]);}}
    if(s.flash>0&&!calm)m=dye(m,s.flash>2?PALE:'#e05040');
    if(h.still&&s.pose==='lose'){q.save();q.translate(x,y);q.rotate(-Math.PI/2);q.drawImage(m,-12,-(m.width>>1)-6);q.restore();return;}
    if(h.still&&!k&&!calm&&Math.floor(tick/16)&1){const belt=Math.round(m.height-68);q.drawImage(m,0,belt,m.width,m.height-belt,X,Y+belt,m.width,m.height-belt);q.drawImage(m,0,0,m.width,belt,X,Y+1,m.width,belt);}else lean(q,m,0,0,m.width,m.height,X,Y,k);}
  function draw(){if(!ready||closed)return;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;if(view_==='share')drawShare();else{
    const h=Math.round(S.h),floor=H-h-18,at=S.boss.pose==='down'&&S.wide&&beside(A.boss);ox=at?cl(Math.round((at.left+at.right-W)/2),0,A.scene.w-W):Math.round((A.scene.w-W)/2);if(at&&at.wide>W)ox=at.left+Math.min(4,at.wide-W);oy=cl(hf()[1]-floor,0,Math.max(0,A.scene.h-H+h));if(S.shake){ox-=[2,-2,1,-1][tick&3]*(S.shake>8?2:1);oy=Math.max(0,oy-[-1,2,-2,1][tick&3]);}play.ox=ox;play.oy=oy;const q=g;
    const shade=S.boss.pose==='down'?A.shades.down:S.boss.y>-3?A.shades.stand:null,crit=S.crit&&tick-S.crit.t<15&&!calm,both=()=>{if(S.boss.pose==='down'||!S.boss.front){drawBoss(q);drawHero(q);}else{drawHero(q);drawBoss(q);}};
    if(crit){rays(Math.round(bf()[0]+A.boss.front[0]-ox),Math.round(bf()[1]+A.boss.front[1]-oy),tick-S.crit.t);both();}else ground(play,q,A.scene,calm?0:Math.floor(tick/2)/12,shade,both);
    for(const f of S.fx){const x=Math.round(f.x-ox),y=Math.round(f.y-oy),t=tick-f.t;if(f.kind==='cut')blade(x,y,t,f.gold,f.up);if(f.kind==='slash')slash(g,x,y,f.r||30,t,f.gold,f.up);if(f.kind==='star')star(g,x,y,t,f.big,f.gold?GOLD[1]:'#f0a040');if(f.kind==='arrow'){const v=t/f.life;if(A.sets.arrow){const m=A.sets.arrow[0];g.drawImage(m,Math.round(x+(f.tx-f.x)*v)-(m.width>>1),Math.round(y+(f.ty-f.y)*v)-(m.height>>1));}else arrow(g,Math.round(x+(f.tx-f.x)*v),Math.round(y+(f.ty-f.y)*v-Math.sin(v*3.14)*8),f.gold);}}
    for(const b of S.bits)R(g,Math.round(b.x-ox),Math.round(b.y-oy),b.s,b.s,b.c);
    if(S.hud)hud();if(S.num)number();if(S.crit&&tick-S.crit.t<26)critBand(tick-S.crit.t);if(S.card)card(tick-S.card.t);
    if(S.choose)choices(floor);else if(S.res)results(floor);else if(S.intro)intro(floor);else if(S.hud&&S.list.length)feed();else if(S.wide)lower(g,cls,W,H,Math.min(H-96,floor+(S.due?51:42)));else if(S.line)notice(floor);
    for(const b of btns)press_(g,cls,b.x,b.y,b.w,b.label,{main:b.main,down:down===b.id,dir:b.dir||0});
    for(const b of btns)if(b.turn){const x=b.x+(b.w>>1)-2*b.turn,Y=b.y+12+(down===b.id?1:0);for(let i=0;i<5;i++)R(g,x+b.turn*(i-1),Y-4+i,1,9-i*2,PALE);}}}
  const KEY=[T.key[3],T.key[2],T.key[2]],slide=(t,from)=>calm?0:Math.round(from*[1,.45,.15,-.04,.02][Math.min(4,t)]*(t>4?0:1));
  // a big hit: the world turns into one colour with hard rays from where it landed
  function rays(x,y,t){R(g,0,0,W,H,T.key[1]);g.fillStyle=T.key[2];const n=14,r=W+H;for(let i=0;i<n;i++){const a=(i+(t>>2)*.5)/n*6.283,b=a+.11+(i%3)*.05;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r);g.fill();}
    for(let i=0;i<20;i++){const a=i/20*6.283+.1,d=62-(i%2)*16-t;g.fillStyle=t<3?'#ffffff':PALE;g.beginPath();g.moveTo(x+Math.cos(a-.12)*d*.5,y+Math.sin(a-.12)*d*.5);g.lineTo(x+Math.cos(a)*d*1.35,y+Math.sin(a)*d*1.35);g.lineTo(x+Math.cos(a+.12)*d*.5,y+Math.sin(a+.12)*d*.5);g.lineTo(x,y);g.fill();}}
  // the cut itself: one long thin line that closes again
  function blade(x,y,t,gold,up){const n=62,k=up?.55:-.55,w=[3,5,3,2,1][t]||0,a=t>2?(t-2)*16-n:-n;for(let i=a;i<n;i++){const th=Math.max(1,Math.round(w*(1-Math.abs(i)/n)));R(g,x+i,Math.round(y+i*k)-(th>>1),1,th,gold?GOLD[3]:'#ffffff');}}
  // boss, what is left of him, which workout, and the weight that adds up
  function hud(){const x=9,w=W-18;text(g,x,20,wk.name,'sign',SIGN,INK);bar(g,x,27,w,7,S.hp,S.hpGhost,RED,outcome==='won'?wk.done:wk.need);
    if(S.turn){const t=(W>200?'Workout ':'')+`${S.turn} of ${wk.done}`;text(g,x,49,t,'text',PALE,INK);}
    if(S.lifted){const k=cl((tick-S.liftT)/8,0,1),n=S.lift0+(S.lifted-S.lift0)*k,t=num(n)+' '+wk.unit;text(g,x+w-F.width(t,'text'),49,t,'text',k<1?GOLD[2]:PALE,INK);}}
  // the number on the boss: thrown up, lands, stays, leaves
  function number(){const n=S.num,t=tick-n.t;if(t>=n.life){S.num=null;return;}const y=(n.gold?Math.round(H*.3)+72:Math.max(70,n.y-oy))+(calm?0:[8,-7,-3,2,0][Math.min(t,4)])-(t>n.life-3?(t-n.life+3)*5:0),m=loudWord(n.a,n.gold?52:38,t<2?['#ffffff']:n.gold?GOLDS:PALES),w=m.width+(n.b?F.width(n.b,'sign')+3:0),x=cl(Math.round(n.x-ox-w/2),6,W-w-6);
    g.drawImage(m,x,Math.round(y-m.height/2));if(n.b)slope(g,x+m.width+2,Math.round(y+(n.gold?9:7)-m.width*UP/2),n.b,'sign',n.gold?GOLD[2]:PALE,INK);}
  function critBand(t){const y=Math.round(H*.3),x=slide(t,-W)-(t>22?(t-22)*60:0);strip(g,x-10,y+8,W+20,36,GOLDS.slice(1),{cut:0});big(g,W/2+slide(t,W)+(t>22?(t-22)*60:0),y+18,'PR crit!',44,['#ffffff',PALE]);}
  // the next workout is called out
  function card(t){const y=Math.round(H*.34),o=t>19?(t-19)*50:0;if(t>23){S.card=null;return;}const m=loudWord(S.card.title,m_(S.card.title,46,W-24),PALES);strip(g,slide(t,-W)-10-o,y+10,W+20,40,KEY,{cut:0});g.drawImage(m,Math.round((W-m.width)/2)+slide(t,W)+o,Math.round(y+21-m.height/2));
    const s=S.card.sub,w=F.width(s,'text')+26;strip(g,W-w-6+slide(Math.max(0,t-2),W)+o,y+38,w,17,DARK,{cut:6});slope(g,W-w+7+slide(Math.max(0,t-2),W)+o,y+51,s,'text',PALE);}
  const m_=(t,size,w)=>{let n=size;while(n>20&&loudWord(t,n,PALES).width>w)n-=2;return n;};
  // the exercises of this workout: the newest in colour with its muscle, the ones before it above
  function feed(){const w=Math.min(W-16,214),x=8,y=H-44,n=Math.max(1,Math.min(6,Math.floor((S.h-60)/17))),L=S.list.slice(-n);L.forEach((e,i)=>{const back=L.length-1-i,t=tick-e.t;if(back){line(g,T,x,y-12-back*17,w,e,9);return;}
      const X=x+slide(t,-W);strip(g,X,y-13,w,24,e.gold?GOLDS.slice(1):KEY,{cut:9});if(e.muscle>=0&&A.muscles)for(let i=0;i<24;i++)g.drawImage(A.muscles,e.muscle*24+i,0,1,24,X+9+i,y-13-Math.round((i+9)*UP),1,24);const dx=e.muscle>=0&&A.muscles?39:14;slope(g,X+dx,y+5-Math.round(dx*UP),fit(e.name,w-dx-12,F.width(e.name,'sign')<=w-dx-12?'sign':'text'),F.width(e.name,'sign')<=w-dx-12?'sign':'text',e.gold?'#3c1c14':PALE,e.gold?null:INK);});}
  function intro(floor){const y=Math.min(H-98,floor+34),t=tick-S.introT;const m=loudWord(wk.name,m_(wk.name,40,W-20),PALES);strip(g,-10+slide(t,-W),y+4,W+20,32,KEY,{cut:0});g.drawImage(m,Math.round((W-m.width)/2)+slide(t,W),Math.round(y+11-m.height/2));
    if(t<4)return;const a=loudWord(S.count,32,PALES),b=S.unit,bw=F.width(b,'sign'),x=Math.round((W-a.width-bw-5)/2),Y=y+50;g.drawImage(a,x+slide(t-4,-W),Math.round(Y-a.height/2));slope(g,x+a.width+5+slide(t-4,-W),Y+6-Math.round(a.width*UP/2),b,'sign',PALE,INK);
    if(t<8||H<330&&!next&&outcome!=='won')return;}
  function notice(floor){const w=F.width(S.line,'sign')+40,x=(W-w)>>1,y=Math.min(H-60,floor+50);strip(g,x,y,w,24,S.bad?[RED[2],RED[1]]:DARK);slope(g,x+20,y+16,S.line,'sign',PALE);}
  function choices(floor){const y=Math.min(H-34-S.choose.length*29-13,floor+51);lower(g,cls,W,H,y);strip(g,-8,y-12,134,26,GOLDS.slice(1));big(g,12,y-4,'Quest reward',26,['#ffffff',PALE],'left');
    S.choose.forEach((c,i)=>{const w=Math.min(W-14,206),x=(W-w)>>1,Y=H-34-(S.choose.length-i)*29+17,o=c.all[c.n],l=c.label+': ',lw=F.width(l,'text'),t=fit(o.name,w-62),n=F.width(t,'text'),both=o.id&&lw+n<=w-62,X=x+((w-n-(both?lw:0))>>1);if(both)text(g,X,Y,l,'text',T.soft,INK);text(g,X+(both?lw:0),Y,t,'text',o.id?GOLD[2]:T.text,INK);});}
  // the end: every exercise of the week lands once more while the total counts up
  function results(floor){const o=S.res,won=S.ending==='won',y=Math.min(H-96,floor+42),t=tick-o.t;lower(g,cls,W,H,y);const slim=W<270,m=loudWord(S.sign,W<240?26:slim?30:36,PALES),hw=m.width+(slim?22:34);strip(g,-8+slide(t,-W),y-15,hw,30,won?KEY:[RED[2],RED[1]]);g.drawImage(m,12+slide(t,-W),y-Math.round(m.height/2)-Math.round(m.width*UP/2)+1);
    // name and title hang in the free sky over the beaten boss
    const h1=honor(),name=state?.user?.name&&short(state.user.name)+', '+h1,who=h1&&(F.width(name||h1,'text')<W*.62?name||h1:h1);if(who){const w=F.width(who,'text')+24;strip(g,W-w+4+slide(Math.max(0,t-3),W),28,w,19,GOLDS.slice(1),{cut:7});slope(g,W-w+15+slide(Math.max(0,t-3),W),41,who,'text','#3c1c14');}
    const part=o.n>=wk.all.length?1:wk.all.slice(0,o.n).reduce((a,e)=>a+e.volume,0)/Math.max(1,wk.all.reduce((a,e)=>a+e.volume,0));total(g,10,y+37,wk,part,slim?28:34);
    const L=facts(wk,next).concat(gearLine()),col=i=>i===0&&won?'#8ce078':i===2?GOLD[2]:T.text,tw=loudWord(num(wk.kg||wk.reps||0),slim?28:34,PALES).width+34,wide=t=>F.width(t,'text'),right=(t,Y,c)=>slope(g,W-8-wide(t),Y-Math.round((W-8-wide(t))*UP),t,'text',c);
    let Y=y+31;if(hw+wide(L[0])<W-6&&L.slice(1).every(t=>tw+wide(t)<W-10))L.forEach((t,i)=>{right(t,Y-(i?0:12),col(i));Y+=14;});
    else{Y=y+70;let x=10;L.forEach((t,i)=>{if(x>10&&x+wide(t)>W-8){x=10;Y+=15;}x+=slope(g,x,Y-Math.round((x-10)*UP),t,'text',col(i))+12;});Y+=5;}
    const y0=Math.max(y+74,Y+15),n=o.room=Math.max(0,Math.floor((H-40-y0)/17)+1),shown=wk.all.slice(0,o.n),top=o.top=cl(o.hand?o.top:shown.length-n,0,Math.max(0,shown.length-n));shown.slice(top,top+n).forEach((e,i)=>line(g,T,7,y0+i*17,W-14,e,o.hand||o.n>=wk.all.length&&tick-o.last>5?9:top+i===shown.length-1?Math.min(9,tick-o.last):9));
    if(wk.all.length>n&&o.n>=wk.all.length){const h=n*17-6,k=Math.max(8,Math.round(h*n/wk.all.length)),Y=y0-10+Math.round((h-k)*top/(wk.all.length-n));R(g,W-4,Y-Math.round(W*UP),2,k,T.metal[3]);}}
  const gear=n=>{const[a,b,c]=n.split('/');return a==='scheme'?Outfit.SCHEMES[b]?.name||b:Outfit.ITEMS[a]?.[b]?.find(i=>i[0]===c)?.[1]||c||n;};
  const gearLine=()=>unlocked.length?[unlocked.length>1?unlocked.length+' new pieces':gear(unlocked[0])]:[],honor=()=>S.choose||next?'':titleOf(week);
  async function tally(quick){S.res={t:tick,n:quick?wk.all.length:0,last:-99,top:0};if(quick){S.res.t=-99;S.res.hand=true;return;}await wait(8);for(let i=0;i<wk.all.length&&!closed&&S.res&&S.res.n<wk.all.length;i++){S.res.n++;S.res.last=tick;if(view_==='fight')sound(wk.all[i].gold?'record':'strike');await wait(4);}if(S.res&&!S.res.hand){await wait(26);if(S.res&&!S.res.hand&&S.res.top){S.res.hand=true;while(S.res.top>0&&!closed){S.res.top--;await wait(2);}}}}
  // a longer list moves with the finger
  let grab=null;box.addEventListener('pointerdown',e=>{if(S.res&&view_==='fight')grab={y:e.clientY,top:S.res.top};});box.addEventListener('pointermove',e=>{if(!grab||!S.res)return;const d=Math.round((grab.y-e.clientY)/(17*u));if(d||S.res.hand){if(d)S.res.n=wk.all.length;S.res.hand=true;S.res.top=cl(grab.top+d,0,Math.max(0,wk.all.length-S.res.room));draw();}});for(const k of['pointerup','pointercancel'])on(k,()=>{grab=null;});box.addEventListener('wheel',e=>{if(!S.res||view_!=='fight')return;S.res.n=wk.all.length;S.res.hand=true;S.res.top=cl(S.res.top+Math.sign(e.deltaY),0,Math.max(0,wk.all.length-S.res.room));draw();},{passive:true});
  function drawShare(){g.drawImage(F.field(0,cls,W,H),0,0);place();for(const b of btns)press_(g,cls,b.x,b.y,b.w,b.label,{main:b.main,down:down===b.id,dir:b.dir||0});word(g,W>>1,shotImg?H-39:H>>1,S.line,'text',T.soft,T.field[2]);}
  function fitShot(){const h=Math.min(H-68,Math.floor((W-24)*16/9)),w=Math.round(h*9/16);Object.assign(shotImg.style,{left:`calc(50% - ${w*u/2}px)`,top:Math.max(7,(H-54-h)/2)*u+'px',width:w*u+'px',height:h*u+'px',boxShadow:`0 0 0 ${u}px ${T.metal[0]},0 0 0 ${2*u}px ${T.metal[3]},0 0 0 ${3*u}px ${T.metal[0]}`});}

  // -- the hero's pictures: the still one first, then every movement as it gets ready
  A.sets={};A.shades={};
  async function load(){[A.boss,A.scene,A.still,A.shades.stand,A.shades.down]=await Promise.all([boss(week.boss.id,game),game.scene(cls+'-day7'),game.hero(wk.hero,wk.levels,SMALL),shadeOf(game,cls,week.boss.id,'stand'),shadeOf(game,cls,week.boss.id,'down')]);A.muscles=await game.image('fight/muscles.png').catch(()=>null);await loud();}
  async function moves_(list){A.busy=true;for(const p of list){const c=clip(p,cls);if(!c||closed||A.sets[p])continue;try{A.sets[p]=await Promise.all(Array.from({length:c.frames},(_,i)=>game.hero(wk.hero,wk.levels,view(SMALL,p,i))));}catch(e){console.error(e);}if(p==='attack2')A.first();}A.first();A.busy=false;}
  A.start=new Promise(ok=>{A.first=ok;}); // the movements the first round needs

  // -- the fight
  const heroSpot=()=>[hf()[0]+S.hero.x+16,hf()[1]-62],target=i=>[bf()[0]+S.boss.x+A.boss.front[0]+[0,12,4][i%3],bf()[1]+A.boss.front[1]+[4,-20,20][i%3]];
  const pose=(who,p)=>{S[who].pose=p;if(who==='hero')S.hero.t0=tick;};
  // The time for one workout. A long week takes longer, but each of its turns is quicker, so all weeks end up close
  const turn=()=>PER*(13+2.9*wk.done)/wk.done,PAUSE=22,HITS=36;
  async function hitBoss(i,blow,part,last,E){const[x,y]=target(i),h=S.hero,b=S.boss,gold=blow.gold,name=i%2&&A.sets.attack2?'attack2':'attack',c=A.sets[name]&&clip(name,cls),rate=c?Math.max(1,whole(c)/1000*PER/E):1,lead=c?Math.max(2,Math.round(till(c,cls==='elf'?c.shot:c.hit)/1000*PER/rate)):0,from=c?.from?[hf()[0]+h.x+c.from[0],hf()[1]+c.from[1]]:[heroSpot()[0]+12,heroSpot()[1]-6];
    if(gold){h.aura=1;await wait(8);}
    h.rate=rate;pose('hero',name);let used=lead;
    if(cls==='elf'){if(c)await wait(lead);else{await to(h,{k:-3},4);to(h,{k:2},2);used=4;}fx('arrow',...from,{tx:x,ty:y,life:4,gold});await wait(4);used+=4;}
    else{const goal=cl(bf()[0]+A.boss.front[0]-hf()[0]-32,14,38);if(c){to(h,{x:goal},lead);await wait(lead);}else{await to(h,{x:goal-12,k:-5},5);to(h,{x:goal,k:7},3,'in');await wait(2);used=7;fx('slash',x-16,y,{gold,r:gold?40:30,up:i%2,life:8});}}
    if(!fast)fx('cut',x+6,y-4,{gold,up:i%2,life:5});
    S.freeze=fast||calm?0:gold?6:last?6:2;S.hp=Math.max(0,S.hp-part);b.flash=gold||last?4:1;sound(gold?'record':last?'heavy':'strike');pose('boss','hurt');fx('star',x,y,{big:gold||last,gold});burst(x,y,gold||last?24:12,gold?GOLD:['#fffdf0','#f8d070','#f0a040']);shake(gold||last?12:5);
    S.list.push({...blow,t:tick});say(`${blow.name} ${blow.word}${gold?', PR crit':''}`);const n=blow.word.match(/^([\d.,]+) (.*)$/);
    if(blow.volume){S.lift0=S.lifted;S.lifted+=blow.volume;S.liftT=tick;}if(gold&&!fast)S.crit={t:tick};
    if(blow.word&&!fast)S.num={a:n?n[1]:blow.word,b:n?n[2]:'',x:gold?x+26:x+(i%2?22:0),y:gold?y+4:y-20,gold,t:tick,life:gold?30:Math.max(16,E+3)};
    to(b,{x:gold?14:7,k:gold?8:4},3).then(()=>to(b,{x:0,k:0},6));await wait(Math.max(4,E-used)+(gold?22:0));h.aura=0;h.k=0;if(!last)pose('boss','idle');}
  // one workout: the hero's blows are its exercises
  async function round(l,n){const won=outcome==='won',end=n===wk.done-1,part=(won?1:1-left)/wk.done,E=cl((turn()-PAUSE-(end?0:HITS))/l.hits.length,10,21);
    S.list=[];S.num=null;S.turn=n+1;if(!fast)S.card={t:tick,title:'Workout '+(n+1),sub:fit(l.title,W-60)};say(`Workout ${n+1} of ${wk.done}. ${l.title}`);pose('hero','idle');await wait(PAUSE);
    for(let i=0;i<l.hits.length&&!closed;i++)await hitBoss(i,l.hits[i],part/l.hits.length,won&&end&&i===l.hits.length-1,Math.round(E));
    S.hp=won?1-(n+1)/wk.done:1-(1-left)*(n+1)/wk.done;S.hero.rate=1;if(won&&end)return;pose('hero','idle');await to(S.hero,{x:0,k:0},6);if(!end)await counter();}
  // the boss hits back. last = the blow that ends a lost week
  async function counter(last){const b=S.boss,h=S.hero;pose('boss','windup');to(b,{x:8,k:8},8);await wait(last?22:12);b.front=1;await to(b,{x:Math.min(-14,hf()[0]-bf()[0]-A.boss.front[0]+34),k:-14},4,'in');pose('boss','strike');const[x,y]=heroSpot();S.freeze=fast||calm?0:3;sound('hurt');
    h.flash=5;pose('hero',last?'lose':'hit');shake(last?16:9);fx('star',x,y,{big:true});burst(x,y,16,['#fffdf0','#f08058','#cc3c34']);dust(x,hf()[1],9,22);if(!last)to(h,{x:-14,k:-6},3);
    await wait(last?12:8);pose('boss','idle');to(b,{x:0,k:0},9,'both').then(()=>{b.front=0;});if(last)return wait(8);await to(h,{x:0,k:0},8);pose('hero','idle');}
  function victory(){const b=S.boss,h=S.hero;Object.assign(b,{pose:'down',x:0,y:0,k:0,squash:0});Object.assign(h,{after:1,k:0,aura:0,x:beside(A.boss).hero-hf()[0],y:0});if(h.pose!==poseOf(week))pose('hero',poseOf(week));S.ending='won';S.hud=false;S.sign='Victory';const P=prizes(week);S.due=next||week.pick?0:!!P.pose.length+!!P.title.length;widen(); // due: rows of the reward choice still to come
    say(`Victory. You beat ${wk.name}. ${facts(wk,next).join(', ')}.`);}
  async function won(){const b=S.boss,h=S.hero;S.hp=0;btns=[];put();S.sign='';S.line='';b.flash=6;for(let i=0;i<4;i++){fx('star',...target(i),{gold:true});burst(...target(i),8,GOLD);shake(6);await to(b,{k:i%2?-3:4,x:i%2?-2:3},4);}
    await to(b,{y:-14,k:0,x:0},5);await to(b,{y:0,squash:24},5,'in');b.pose='down';b.y=-14;b.squash=0;b.flash=3;await to(b,{y:0},4,'in');shake(16);dust(240,bf()[1]+4,26,96);S.hud=false;S.list=[];S.num=null;pose('hero','idle');to(h,{x:beside(A.boss).hero-hf()[0]},12,'both');await wait(8);
    h.after=1;pose('hero','win');sound('win',true);victory();await wait(16);finish();}
  // the pose and the title earned with this week's quests, one line each. The hero shows the pose while you choose
  const L_={pose:['Pose','Usual pose'],title:['Title','No title']};
  function finish(){const P=prizes(week);if(outcome!=='won'||next||week.pick||!(P.pose.length+P.title.length)||closed){if(closed)return;fast=false;tally(!!before);return end();}fast=false;
    S.choose=['pose','title'].filter(k=>P[k].length).map(k=>({k,label:L_[k][0],all:[...P[k],{id:null,name:L_[k][1]}],n:0}));say('Quest reward. Choose what this week is remembered by.');
    const show=()=>{const c=S.choose.find(c=>c.k==='pose'),id=c&&c.all[c.n].id||'win';if(S.hero.pose!==id)pose('hero',id);},go=(c,d)=>{c.n=(c.n+d+c.all.length)%c.all.length;say(c.label+': '+c.all[c.n].name);show();draw();};
    btns=S.choose.flatMap((c,i)=>[-1,1].map(d=>({id:c.k+d,label:'',name:`${d<0?'Previous':'Next'} ${c.k}`,turn:d,at:(x,w)=>({x:d<0?x:x+w-26,y:H-34-(S.choose.length-i)*29,w:26}),f:()=>go(c,d)})));
    btns.push({id:'done',label:'Choose',main:true,f:()=>{const pick={pose:null,title:null};for(const c of S.choose)pick[c.k]=c.all[c.n].id;week.pick=pick;S.choose=null;try{if(!params?.week)game.rules?.pick?.(week.id,pick);}catch(e){console.error(e);}victory();tally();end();}});
    moves_(P.pose.map(p=>p.id));put();show();}
  function defeat(){S.hud=false;S.list=[];S.ending='lost';S.sign='Defeat';if(wk.all.length)widen();S.line='';if(S.hero.pose!=='lose')pose('hero','lose');say(`Defeat. ${facts(wk,next).join(', ')}.`);}
  async function lost(){const b=S.boss;btns=[];put();S.list=[];S.turn=0;S.num=null;S.bad=true;S.line=missing();say(S.line);await wait(26);await counter(true);for(let i=0;i<4;i++){await to(b,{y:-7},4);await to(b,{y:0},4,'in');shake(4);}await wait(8);sound('lose',true);defeat();await wait(4);fast=false;tally();end();}
  const missing=()=>many(Math.max(1,wk.need-wk.done),'workout')+' short';
  const past=!next&&(before||replay),leave=()=>next?game.go(next):before||replay?game.go('week',{id:week.id}):game.go('home');
  function end(){fast=false;btns=S.ending==='won'?[{id:'done',label:past?'Back':'Done',dir:past?-1:0,f:leave},{id:'share',label:'Share',main:true,side:1,f:share}]:[{id:'done',label:past?'Back':'Continue',dir:past?-1:0,main:!past,f:leave}];put();}
  let left=week.fight.bossLeft||0;
  async function run(){S.sign=wk.name;await wait(5);await to(S.boss,{y:0},9,'in');shake(16);dust(bf()[0],bf()[1],20,60);S.boss.squash=14;await to(S.boss,{squash:0},8);S.intro=true;S.introT=tick;
    S.count=next?String(wk.done):`${wk.done} of ${wk.need}`;S.unit=next?'in 7 days':(wk.need===1?'workout':'workouts');say(`${wk.name}. ${S.count} ${S.unit}.`);await press('Fight',{stay:true,glow:true});if(closed)return;
    if(replay){if(!next)game.rules?.watched?.(week.id);}
    else if(!params?.week){try{const r=game.rules.fight();outcome=r.outcome;unlocked=r.unlocked||[];if(r.week){week.fight=r.week.fight;week.prizes=r.week.prizes;week.pick=r.week.pick;left=r.week.fight.bossLeft||0;}}catch(e){if(e.code!=='already-fought'){console.error(e);return leave();}}}
    if(A.busy&&!A.sets.attack2){S.intro=false;S.line='Get ready';await Promise.race([A.start,new Promise(ok=>setTimeout(ok,6000))]);if(closed)return;}
    S.intro=false;S.hud=true;S.line='';btns=[{id:'skip',label:'Skip',f:hurry}];put();for(let i=0;i<wk.done&&!closed;i++)await round(wk.rounds[i],i);if(closed)return;await(outcome==='won'?won():lost());}

  // -- sharing
  async function share(){view_='share';S.line='Drawing';const back=()=>{shotImg?.remove();shotImg=null;if(params?.share)return game.go('week',{id:week.id});view_='fight';end();},send=game.save?'Save':navigator.share&&window.top===window?'Share':null;
    btns=[{id:'back',label:'Back',dir:-1,f:back}];put();draw();
    try{const c=await picture(week,game),b=await new Promise(ok=>c.toBlob(ok,'image/png'));if(view_!=='share'||closed)return;const m=new Image();m.alt=`${wk.name}, defeated. ${many(wk.workouts,'workout')}, ${many(wk.prs.length,'PR')}.`;m.src=c.toDataURL('image/png');await m.decode();if(view_!=='share'||closed)return;shotImg=m;box.append(m);fitShot();S.line='Hold it to save';
      if(send){btns.push({id:'send',label:send,main:true,side:1,f:async()=>{const file=new File([b],'swolebound.png',{type:'image/png'});try{if(game.save)await game.save(b,file.name);else await navigator.share({files:[file]});}catch(e){if(e.name!=='AbortError')console.error(e);}}});put();}draw();}
    catch(e){console.error(e);S.line='It did not load';draw();}}

  // -- start and stop
  const eye=new ResizeObserver(layout);let raf=0,t0=0,acc=0;
  function frame(now){if(closed)return;raf=requestAnimationFrame(frame);acc+=Math.min(200,now-(t0||now));t0=now;let n=0;while(acc>=1000/PER){acc-=1000/PER;step();n++;}if(n&&(tick%2===0||busy()))draw();}
  const busy=()=>moves.size||S.num||S.card||S.crit&&tick-S.crit.t<27||S.intro&&tick-S.introT<16||S.res&&!S.res.hand||S.fx.length||S.bits.length||S.shake||S.flash||S.freeze||S.h!==PANEL()||down||S.hero.flash||S.boss.flash; // calm moments need 12 pictures a second, like the scenes
  function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);eye.disconnect();end0.abort();for(const w of waits)w.ok();for(const m of moves)m.ok();waits.clear();moves.clear();pressed?.(false);box.remove();}
  if(!params?.share)await load();if(closed)return close;
  if(params?.share)view_='share';ready=true;eye.observe(box);layout();if(!params?.share)S.h=PANEL();
  if(params?.share)share();else if(before){S.boss.y=0;outcome==='won'?victory():defeat();S.hero.t0=-99;S.h=PANEL();if(outcome==='won')finish();else{tally(true);end();}S.h=PANEL();put();moves_(outcome==='won'?[...new Set([poseOf(week),'win'])]:['lose']);}else{moves_(['ready',...(cls==='elf'?['arrow']:[]),'attack','attack2','hit','win',...(outcome==='won'?[]:['lose'])]);run();}
  if(params?.manual)window.__f={state:S,sets:A.sets,get loaded(){return !A.busy;},step:n=>{for(let i=0;i<n;i++)step();draw();},press:id=>btns.find(b=>b.id===id)?.f()};else raf=requestAnimationFrame(frame);
  return close;}
(window.SwoleScreens=window.SwoleScreens||{}).fight={open,picture,beside:b=>beside(b)};
})(window);
