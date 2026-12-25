/* Two screens on one stage: 'create' makes the hero of the week, one question at a time, and 'wardrobe' tries on every piece there is, locked ones too.
   Scene, hero and interface are one picture on one pixel grid. Real, invisible buttons lie on top, so touch, keyboard and screen readers work.
   How screens join the game: game/SCREENS.md. */
{
const heroStage=mode=>({async open(root,game,params){
const stop=new AbortController(),onWindow={signal:stop.signal};let alive=true,raf=0;
root.innerHTML=`<style>
.hc{position:absolute;inset:0;user-select:none;-webkit-user-select:none}
.hc .screen,.hc .over{position:absolute;top:0;left:50%;transform:translateX(-50%)}
.hc .screen{image-rendering:pixelated;touch-action:pan-y}.hc .over{pointer-events:none}
#bag{position:absolute;overflow:hidden auto;overscroll-behavior:contain;pointer-events:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}#bag::-webkit-scrollbar{display:none}#all{position:relative}
.hc .over button{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hc .over button:focus-visible{outline:2px solid #fff6dc;outline-offset:-2px}
#say{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}
#oops{position:absolute;inset:40% 16px auto;margin:0;text-align:center;color:#f6ead2;font:18px Georgia,serif}
</style><div class="hc" id="app"><canvas class="screen" id="screen" role="img" aria-label="Your hero"></canvas><div class="over" id="over"><div id="bag" hidden><div id="all"></div></div><div id="hits"></div></div>
<p id="say" aria-live="polite"></p><p id="oops" role="alert" hidden>The hero did not load. Reload the page to try again.</p></div>`;
const F=Frames,$=i=>root.querySelector('#'+i),O=Outfit,RAMPS=PixelChar.RAMPS,CLASSES=['elf','knight','pirate'],NAME={elf:'Elf',knight:'Knight',pirate:'Pirate'};
const WEAR=mode==='wardrobe',rules=game.rules,now=rules.state(),ACH=Object.fromEntries((now.achievements||[]).map(a=>[a.gives,a]));
const can=new Set(now.wearable||[]),fresh=new Set(now.isNew||[]),earned=name=>!!Rewards.BY[name],free=name=>!earned(name)||can.has(name);
const WEEKS={chill:'1–2',grinding:'3–4',beast:'5–7'}; // workouts that beat the boss
// the bag of a running week: what you choose is put on at once and saved. Without a week, or for another class, things can only be tried on
const LIVE=WEAR&&!!now.week&&!now.week.fight.outcome&&(!params.show||[undefined,now.week.hero.cls].includes(O.reward(params.show).cls));
// where the bag says how a locked piece is earned, so the squares never move: 'foot' = beside the button, 'card' = a card over the scene, away from the part that is tried on
const TELL=window.SwoleTell||'foot';
const CHANGE={hair:true,scheme:true}; // what the bag changes besides the gear itself; false hides the row
const STEPS=WEAR?[['gear',LIVE?'Gear':'Wardrobe']]:[['pick','Choose your character'],['body','Body'],['gear','Gear'],['scheme','Colors'],['week','Weekly goal'],['confirm','Your hero']];
const GEAR=[['head','Headgear'],['extra','Body gear'],['shorts','Leg gear'],['shoes','Shoes']],SCHEMES=O.SCHEMES;
const ROWS=[...GEAR,...(LIVE&&CHANGE.hair?[['hair','Hair']]:[]),...(WEAR&&(!LIVE||CHANGE.scheme)?[['scheme','Colors']]:[])],NAMES={...Object.fromEntries(GEAR),hair:'Hair',scheme:'Colors'},PICK=['knight','pirate','elf'];
const HAIR={blond:'Blond',copper:'Copper',brown:'Brown',black:'Black',silver:'Silver'},SKIN=Object.keys(RAMPS.skin);
const VEIL={elf:'rgba(226,232,176,.40)',knight:'rgba(206,218,208,.44)',pirate:'rgba(204,226,204,.52)'}; // mist between the scene and the hero
const KEY='hevy-hero-1',calm={get matches(){return game.calm;}};
let st={week:'grinding',cls:'knight',sex:'male',looks:structuredClone(O.START)},at=0;
for(const c of CLASSES){st.looks[c].scheme=O.SCHEME[c];delete st.looks[c].col;}
// takes over a look, but leaves out what is not there or not earned yet
const wear=(c,a,all)=>{const b=st.looks[c];for(const k in O.ITEMS[c])if(O.ITEMS[c][k].some(i=>i[0]===a[k])&&(all||free(`${c}/${k}/${a[k]}`)))b[k]=a[k];if(SCHEMES[a.scheme]&&(all||free('scheme/'+a.scheme)))b.scheme=a.scheme;if(O.HAIR.includes(a.hair))b.hair=a.hair;if(SKIN.includes(a.skin))b.skin=a.skin;};
if(WEAR){const h=now.week?.hero||now.past?.[0]?.hero;if(h){st.cls=h.cls;st.sex=h.sex;for(const c of CLASSES)st.looks[c].skin=h.skin;wear(h.cls,h,true);}}
else try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&CLASSES.includes(s.cls)&&(s.sex==='male'||s.sex==='female')){for(const c of CLASSES)if(s.looks?.[c])wear(c,s.looks[c]);st.cls=s.cls;st.sex=s.sex;if(WEEKS[s.week])st.week=s.week;}}catch{}
let worn=structuredClone(st);
const save=()=>{if(!WEAR)try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}};
const look=()=>st.looks[st.cls],step=()=>STEPS[at][0],levels=WEAR?now.week?.levels||{}:{};
// the body step and the hair in the bag take a closed helmet off, so the face and hair can be seen
const hero=()=>{const h={cls:st.cls,sex:st.sex,...look()};if((step()==='body'||open==='hair')&&(O.CLOSED.includes(h.head)||['hood','octopus'].includes(h.head)))h.head='short';return h;};

// ---- hero pictures: one drawing per shape, coloured when shown
const pics=new Map();let px=11.4;
const view=()=>({yaw:24,px,W:200,H:250});
const keyOf=(h,v)=>[h.cls,h.sex,h.skin,h.head,h.shorts,h.shoes,h.extra,v.px].join();
function ask(h,v,later){const k=keyOf(h,v);if(pics.has(k)&&later)return;const p=game.shape(h,levels,v,later);if(pics.has(k))return;pics.set(k,null);
  p.then(d=>{if(!alive)return;pics.set(k,d);if(pics.size>120)pics.delete(pics.keys().next().value);$('oops').hidden=true;draw();},e=>{pics.delete(k);if(alive&&!later){console.error(e);$('oops').hidden=false;}});}
// the one you see first, then its neighbours, so the next tap is instant
let queued=0;
function order(){const h=hero(),v=view(),s=step(),n=++queued;if(!pics.get(keyOf(h,v))){pics.delete(keyOf(h,v));ask(h,v);}
  setTimeout(()=>{if(!alive||n!==queued)return;const near=(q,w=v)=>ask(q,w,true);
    if(s==='pick')for(const w of[v,{...v,px:geo(false).px}])for(const c of CLASSES)near({cls:c,sex:st.sex,...st.looks[c]},w);
    if(s==='body'){near({...h,sex:h.sex==='male'?'female':'male'});for(const k of SKIN)near({...h,skin:k});}
    const l={...h,...look()};if(s==='body')near(l);
    if(s==='gear'&&O.ITEMS[st.cls][open])for(const i of O.ITEMS[st.cls][open])if(WEAR||free(`${st.cls}/${open}/${i[0]}`))near({...l,[open]:i[0]});},120);}

// ---- where everything goes, in art pixels
const out=$('screen'),g=out.getContext('2d'),bg=document.createElement('canvas'),scenes={},play=Object.create(ScenePlayer.prototype);
let W=195,H=332,Z=2,L=null,clock=0,shown=null,ready=false,down=null,B=[];
// the list should end halfway through a row, so you see that it goes on
function tall(h,most,top=50){const r=(h-top)%33;return r>=12&&r<=24?h:h+(r<12?18-r:51-r)<=most?h+(r<12?18-r:51-r):h-(r<12?r+15:r-18);}
function layout(){const d=devicePixelRatio||1,b=$('app').getBoundingClientRect(),dw=Math.round(b.width*d),dh=Math.round(b.height*d);if(!dw||!dh)return;
  const f=F.phone(dw,dh);Z=f.Z;W=f.W;H=f.H;for(const c of[out,bg]){c.width=W;c.height=H;}
  for(const e of[out,$('over')]){e.style.width=W*Z/d+'px';e.style.height=H*Z/d+'px';}
  F.around($('app'),out,Z/d,f.beside);unit=Z/d;fit();sheet();order();draw();}
let unit=1;
// the first screen has a taller panel, so its hero is drawn a little smaller on short phones; the wardrobe needs room for its squares too
function geo(pick){const w=W,x=0,h=pick?162:WEAR?tall(Math.max(150,Math.min(H-225,220)),H-180,open?70:50):tall(Math.max(136,Math.min(H-255,190)),H-196),y=H-h;
  l={u:unit,x,y,w,h,mid:x+(w>>1),hx:(W>>1)-(pick||WEAR?0:9),floor:y-(pick?5:14)};
  return{L:l,px:Math.max(6.2,Math.min(11.4,Math.floor((feetOf(l)-(WEAR?16:4))/20.4*10)/10))};}
let l=null;
function fit(){const q=geo(step()==='pick');L=q.L;px=q.px;}
const feetOf=l=>l.floor-Math.max(5,Math.min(30,Math.round((l.floor-215)*.35))),feet=()=>feetOf(L);
function paint(){ // keeps the last picture until the next one is ready, so nothing blinks
  const h=hero(),v=view(),k=keyOf(h,v),p=pics.get(k),ck=k+h.scheme+h.hair;
  if(p&&scenes[h.cls]&&shown?.ck!==ck)shown={ck,k,d:O.dress(p,h,RAMPS),cls:h.cls,px:v.px};}
// the change of hero on the first screen: the old scene breaks up into squares, then the new hero is built up from the feet
const last=document.createElement('canvas'),before=document.createElement('canvas'),rise=document.createElement('canvas');let since=-1e4;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],copy=(to,from)=>{const q=to.getContext('2d');if(to.width!==from.width||to.height!==from.height){to.width=from.width;to.height=from.height;}else q.clearRect(0,0,to.width,to.height);q.drawImage(from,0,0);};
const passed=()=>calm.matches?1e4:performance.now()-since,SWAP=750;
function breakUp(ms){const p=ms/430;if(p>=1||before.width!==W||before.height!==H)return;const n=6;g.save();g.beginPath();
  for(let y=0;y*n<H;y++)for(let x=0;x*n<W;x++)if((x*n/W)*.55+(BAYER[(y&3)*4+(x&3)]+.5)/16*.45>p)g.rect(x*n,y*n,n,n);g.clip();g.drawImage(before,0,0);g.restore();}
function riseUp(c,ms){const p=(ms-260)/(SWAP-260);if(p>=1)return c;copy(rise,c);const q=rise.getContext('2d'),h=c.height,y=Math.round(h*(1-Math.max(0,p))/3)*3;
  q.globalCompositeOperation='source-atop';q.fillStyle='#fff6dc';q.fillRect(0,y,c.width,9);q.fillStyle='rgba(255,246,220,.55)';q.fillRect(0,y+9,c.width,9);q.globalCompositeOperation='source-over';q.clearRect(0,0,c.width,y);return rise;}
const swaps=()=>step()==='pick'||WEAR;
function draw(){if(!alive||!L||!ready)return;const was=shown?.cls;paint();if(was&&shown.cls!==was&&swaps()){copy(before,last);since=performance.now();}
  const w=F.WORLD[st.cls],tk=calm.matches?undefined:clock;g.imageSmoothingEnabled=false;
  if(shown){const sc=scenes[shown.cls],ms=passed(),c=riseUp(shown.d.frame(tk),ms),cx=L.hx,fy=feet(),q=play.ctx=bg.getContext('2d');
    play.scene=sc;play.ox=Math.max(0,Math.min(sc.w-W,sc.feet[0]-cx));play.oy=Math.max(0,Math.min(sc.h-H,sc.feet[1]+14-fy));play.draw(calm.matches?0:clock/12);q.setTransform(1,0,0,1,0,0);
    q.fillStyle=VEIL[shown.cls];q.fillRect(0,0,W,H);g.drawImage(bg,0,0);breakUp(ms);
    g.fillStyle='rgba(20,20,34,.62)';for(const[y,r]of[[-5,46],[-4,53],[-3,57],[-2,59],[-1,59],[0,57],[1,53],[2,46]])g.fillRect(cx-r+2,fy+y,r*2,1);
    const x=cx-(c.width>>1),y=fy-c.height+7,belt=Math.round(c.height-7-9.6*shown.px);
    if(!calm.matches&&(clock>>3)&1){g.drawImage(c,0,belt,c.width,c.height-belt,x,y+belt,c.width,c.height-belt);g.drawImage(c,0,0,c.width,belt,x,y+1,c.width,belt);}else g.drawImage(c,x,y);
    if(ms>SWAP)shown.d.sparks(g,x,y,tk);
    if(swaps())copy(last,out);
  }else{g.fillStyle=w.field[0];g.fillRect(0,0,W,H);F.middle(g,L.hx,L.floor>>1,'Loading','text',w.text);}
  panel();if(pop)window_();} // one dot per art pixel, the browser enlarges it by a whole number
// the first panel stays the same whoever is chosen; only the chosen sign and the button light up
const dims=new Map();
function dim(b){const k=b.cls+b.w;if(!dims.has(k)){const c=document.createElement('canvas');copy(c,F.sign(b.cls,b.w,b.label));const q=c.getContext('2d');q.globalCompositeOperation='source-atop';q.fillStyle='rgba(25,24,36,.42)';q.fillRect(0,0,c.width,c.height);dims.set(k,c);}return dims.get(k);}
const board=b=>F.board(g,st.cls,b.x,b.y,b.w,b.word||b.label,{down:down===b.id,dir:b.dir,main:b.main,on:b.on});
function choose(){const{x,y,w,h,mid}=L,T=F.WORLD.none;
  g.drawImage(F.field(0,'none',w,h),x,y);g.drawImage(F.trim('none',w),x,y-4);
  F.middle(g,mid,y+21,'Choose your character','text',T.metal[4],T.field[2]);
  for(const b of B)if(b.kind==='sign')g.drawImage(b.on?F.sign(b.cls,b.w,b.label):dim(b),b.x,b.y+1+(down===b.id?1:0));else board(b);}
function panel(){if(step()==='pick')return choose();const{x,y,w,h,mid}=L,c=st.cls,s=step(),T=F.WORLD[c],e=(h-136)>>1;
  g.drawImage(F.field(0,c,w,h),x,y);g.drawImage(F.trim(c,w,true),x,y-4);
  const sw=Math.min(w,215),name=s==='confirm'?NAME[c]:s==='gear'&&open?NAMES[open]:STEPS[at][1];g.drawImage(F.sign(c,sw,name),mid-(sw>>1),y-15);
  const tk=calm.matches?undefined:clock;
  if(s==='confirm'){const u=Math.min(14,e>>1);F.glow(g,st.week,mid,y+35+u,'sign',tk);F.middle(g,mid,y+55+u,`${WEEKS[st.week]} workouts this week`,'text',T.text,T.field[2]);
if(trouble)F.middle(g,mid,y+84+u*2,trouble,'text',T.metal[4],T.field[2]);}
  if(s==='week')F.middle(g,mid,y+30+Math.min(10,e>>1),'How many workouts?','text',T.text,T.field[2]);
  if(bag){const{x:vx,y:vy,w:vw,h:vh}=bag,o=Math.round($('bag').scrollTop/L.u);
    // the name stays while the squares scroll under it
    if(bag.name){const put=(ty,a,ca,b,cb)=>{F.text(g,vx,ty,a,'text',ca,T.field[2]);if(b)F.text(g,vx+bag.grid-F.width(b,'text'),ty,b,'text',cb,T.field[2]);};put(vy-bag.head+14,bag.name,T.text,bag.count,T.metal[4]);}
    g.save();g.beginPath();g.rect(vx-3,vy-(bag.name?2:0),vw+6,vh+(bag.name?2:0));g.clip();
    for(const[i,b]of bag.list.entries()){const by=vy+b.y-o;if(b.y-o>vh||b.y+31<o)continue;const im=b.icon?icon?.(...b.icon):null;
      if(b.row){F.text(g,vx,by+20,b.row,'text',T.text,T.field[2]);F.slot(g,c,vx+69,by,im,false,down===b.id,{...b.frame,fresh:b.fresh,t:tk});F.board(g,c,vx+103,by+3,59,'Choose',{down:down===b.id});}
      else F.slot(g,c,vx+b.x,by,im,b.on,down===b.id,{...b.frame,locked:b.locked,lock:b.lock,fresh:b.fresh,t:tk===undefined?tk:tk+i*5});}
    g.restore();g.fillStyle=T.metal[0];g.fillRect(x,vy+vh,w,1);g.fillStyle=T.metal[2];g.fillRect(x,vy+vh+1,w,1);
    if(bag.all>vh)F.bar(g,c,vx+bag.grid+5,vy+3,vh-6,Math.min(1,o/(bag.all-vh)),vh/bag.all);}
  if(bag?.tell)tell(bag.tell);
  for(const b of B){const o={down:down===b.id};if(b.kind==='arrow')F.arrow(g,c,b.x+((b.w-13)>>1),b.y+((b.h-15)>>1),b.dir,o.down);
    if(b.kind==='week'){F.row(g,c,b.x,b.y,b.w,b.on,o.down,b.h-1);const ty=b.y+((b.h+11)>>1);const n=F.width(F.GLOW[b.week].name,'text'),t=WEEKS[b.week];F.glow(g,b.week,b.x+7+n/2,ty,'text',tk);F.text(g,b.x+b.w-7-F.width(t,'text'),ty,t,'text',b.on?T.text:T.soft,T.field[2]);}
    if(b.kind==='label')F.text(g,b.x,b.y,b.label,'text',T.text,T.field[2]);
    if(b.kind==='chip')F.chip(g,c,b.x+((b.w-16)>>1),b.y+4,b.ramp,b.on);
    if(b.kind==='icon')F.slot(g,c,b.x,b.y,F.icon(b.icon),b.on,o.down,{fresh:b.fresh,t:tk});
    if(b.kind==='board'){board(b);if(b.word===' ')F.arrow(g,c,b.x+((b.w-13)>>1)-1,b.y+4+(o.down?2:0),-1);}}}

// ---- what can be pressed on this step
let bag=null,open=null,note='',icon=null,trouble='',busy=false;
// ---- pop-up windows: the quest board, what this step means, settings
let pop=null,P=[],seen=false; // seen: the quests were looked at
const quests=()=>{try{return rules.quests({type:st.week,cls:st.cls});}catch(e){console.error(e);return[];}};
const HELP={body:'This is only the look. Your muscles grow with the workouts you do.',gear:'Choose what your hero wears. You can change it during the week. Achievements unlock the locked pieces.',scheme:'One set of colors for the whole outfit. Achievements unlock the rare ones.',
  week:'You have 7 days. Do at least this many workouts and you defeat the boss. Do fewer and the boss wins.',confirm:'You play this hero for the whole week. The gear can be changed at any time in your bag.'};
const show=kind=>{pop={kind,since:clock,at:0,art:{}};down=null;if(kind==='quest')seen=true;},hide=()=>{pop=null;down=null;};
// your hero in the pose of a quest
function pose(id){const p=pop,h=hero();if(p.art[id]!==undefined)return;p.art[id]=null;const v={yaw:24,px:p.tray*.044,W:120,H:p.tray+30,pose:PixelChar.CLIPS?.[id]?id:'win',frame:2};game.shape(h,levels,v).then(d=>{if(!alive)return;p.art[id]=O.dress(d,h,RAMPS);draw();},e=>console.error(e));}
function windowBox(){const w=Math.min(W-(pop.kind==='quest'?8:14),200),x=(W-w)>>1,T=pop,I=w-20;let h=0;T.lines=null;T.list=null;
  // all three quests of the week; the open one shows what it gives: a title and a victory pose
  if(T.kind==='quest'){let y=0;T.tray=Math.max(84,Math.min(110,H-230));T.list=quests().map((q,i)=>{const open=i===T.at,lines=open?F.wrap(q.text,I-12):[],b={q,open,lines,y,h:open?24+lines.length*14+(q.gives?T.tray+10:0):26};y+=b.h+4;if(open&&q.gives)pose(q.gives.pose.id);return b;});h=22+y+42;}
  if(T.kind==='help'){T.lines=F.wrap(HELP[step()],I);h=26+T.lines.length*17+46;}
  if(T.kind==='settings')h=26+36+44;
  T.x=x;T.w=w;T.h=h;T.y=Math.max(16,Math.round((H-h)/2));}
function popButtons(){windowBox();const A=[],{x,y,w,h}=pop,by=y+h-36;
  if(pop.kind==='quest')for(const b of pop.list)A.push({id:'quest-'+b.q.id,kind:'none',x:x+8,y:y+22+b.y,w:w-16,h:b.h,label:`${b.q.title}. ${b.q.text}${b.q.gives?` Gives you the title ${b.q.gives.title.name} and the pose ${b.q.gives.pose.name}.`:''}`,on:b.open,f:()=>{pop.at=pop.list.indexOf(b);}});
  if(pop.kind==='settings')A.push({id:'sound',kind:'none',x:x+8,y:y+22,w:w-16,h:32,label:game.muted?'Sound is off':'Sound is on',on:!game.muted,f:()=>game.mute?.(!game.muted)});
  A.push({id:'close',kind:'board',main:true,x:x+10,y:by,w:w-20,h:25,label:'Done',f:hide},{id:'shut',kind:'closer',x:Math.min(x+w-12,W-22),y:y-8,w:17,h:17,big:5,label:'Close',f:hide});return A;}
function window_(){const c=st.cls,T=F.WORLD[c],q=pop,tk=calm.matches?undefined:clock;F.veil(g,W,H);
  if(!F.popup(g,c,q.x,q.y,q.w,q.h,{quest:'Quests',settings:'Settings',help:STEPS[at][1]}[q.kind],{age:calm.matches?undefined:clock-q.since}))return;
  const x=q.x+10,y=q.y+22;
  if(q.kind==='help')q.lines.forEach((t,i)=>F.middle(g,q.x+(q.w>>1),y+15+i*17,t,'text',T.text,T.field[2]));
  if(q.kind==='quest')for(const b of q.list){const top=y+b.y,G=b.q.gives;F.row(g,c,q.x+8,top,q.w-16,b.open,down==='quest-'+b.q.id,b.h);F.text(g,x+6,top+17,b.q.title,'text',b.open?T.metal[4]:T.text,T.field[2]);if(!b.open)continue;
    b.lines.forEach((t,i)=>F.text(g,x+6,top+32+i*14,t,'text',T.text,T.field[2]));if(!G)continue;
    const ty=top+20+b.lines.length*14+4,tw=74,tx=x+82,d=q.art[G.pose.id],col=q.x+q.w-14-tx;g.fillStyle=T.tray[0];g.fillRect(x+3,ty,tw,q.tray);
    if(d){g.save();g.beginPath();g.rect(x+3,ty,tw,q.tray);g.clip();const im=d.frame(tk);g.drawImage(im,x+3+(tw>>1)-(im.width>>1),ty+q.tray-im.height+3);g.restore();}
    let n=ty+12+((q.tray-84)>>1);for(const[a,v]of[['Title',G.title.name],['Pose',G.pose.name]]){F.text(g,tx,n,a,'text',T.soft,T.field[2]);n+=14;for(const w of F.wrap(v,col)){F.text(g,tx,n,w,'text',T.metal[4],T.field[2]);n+=14;}n+=3;}}
  if(q.kind==='settings'){F.row(g,c,q.x+8,y,q.w-16,!game.muted,down==='sound',32);g.drawImage(F.icon(game.muted?'mute':'sound'),x+4,y+4);F.text(g,x+38,y+20,game.muted?'Sound is off':'Sound is on','text',T.text,T.field[2]);}
  for(const b of P){if(b.kind==='board')board(b);if(b.kind==='closer')F.closer(g,c,b.x,b.y,down===b.id);}}
// a list you scroll: either one row per part of the outfit, or a grid of squares with the chosen name above it
const FOOT=32,FEET=50; // the small button and the height of the strip under the squares
function fill(list,name,count){const pitch=33,grid=162;const head=name?20:0;list.forEach((b,i)=>Object.assign(b,b.row?{x:0,y:i*pitch,w:grid,h:pitch}:{x:i%5*pitch,y:Math.floor(i/5)*pitch,w:pitch,h:pitch}));
  return{x:L.mid-((grid+10)>>1),y:L.y+16+head,w:grid+10,grid,h:L.h-16-(TELL==='foot'&&WEAR&&open?FEET:34)-head,all:list.at(-1).y+pitch,list,name,count,head};}
// the squares of one part. In the wardrobe everything can be tried on; in the creation locked pieces stay a secret
function squares(k){const l=look(),scheme=k==='scheme';
  if(k==='hair'){const all=O.HAIR.map(id=>({id:'c-'+id,label:HAIR[id]+' hair',on:l.hair===id,icon:[st.cls,'head',st.cls==='elf'?'long':'short',l.scheme,id],f:()=>{l.hair=id;put();}}));return fill(all,HAIR[l.hair],'');}
  const list=scheme?Object.keys(SCHEMES).map(q=>[q,SCHEMES[q].name]):O.ITEMS[st.cls][k];
  const all=list.map(([id,name])=>{const key=scheme?'scheme/'+id:`${st.cls}/${k}/${id}`,r=O.reward(key);return{id:(scheme?'q-':`i-${k}-`)+id,key,label:name,ok:free(key),frame:O.frame(r),on:l[k]===id,icon:id==='none'?null:scheme?[st.cls,'shorts',l.shorts,id,l.hair]:[st.cls,k,id,l.scheme,l.hair],f:()=>{l[k]=id;if(free(key))put();}};});
  const own=all.filter(b=>b.ok&&b.icon),total=all.filter(b=>b.icon),cur=all.find(b=>b.on),count=`${own.length} of ${total.length}`;
  if(!WEAR)return fill([...all.filter(b=>b.ok),...all.filter(b=>!b.ok).map((b,i)=>({id:'lock-'+i+k,label:'Locked, not revealed yet',locked:true,frame:b.frame,f:()=>{note='Locked';}}))],note||cur?.label||'',count);
  for(const b of all){b.fresh=fresh.has(b.key);b.lock=!b.ok&&!b.fresh;b.label=b.label+(b.fresh?', new':b.lock?', locked':'');}
  const a=ACH[cur.key]||Rewards.BY[cur.key];
  const q=fill(all,O.reward(cur.key).name,cur.fresh?'New!':count);if(cur.lock)q.tell={say:a.say.replace(/ as the \w+$| without losing$| with any hero$/,'').replace(/with each of the \d heroes/,'per hero'), // the bag keeps it short
    have:Math.min(a.need,a.have||0),need:a.need};return q;}
// how a locked piece is earned: the sentence, a bar and the count
function progress(x,y,w,q){const T=F.WORLD[st.cls],n=`${q.have}/${q.need}`,b=w-F.width(n,'text')-6,f=Math.round((b-2)*q.have/q.need);g.fillStyle=T.metal[0];g.fillRect(x,y,b,7);g.fillStyle=T.tray[0];g.fillRect(x+1,y+1,b-2,5);
  if(f){g.fillStyle=T.metal[3];g.fillRect(x+1,y+1,f,5);g.fillStyle=T.metal[4];g.fillRect(x+1,y+1,f,1);}F.text(g,x+b+6,y+7,n,'text',T.metal[4],T.field[2]);}
function tell(q){const T=F.WORLD[st.cls],c=st.cls;
  if(TELL==='foot'){const w=Math.min(L.w-14,206),x=L.mid-(w>>1)+FOOT+7,i=w-FOOT-7,t=F.wrap(q.say,i),y=L.y+L.h-FEET+((FEET-t.length*13-9)>>1);t.forEach((s,i)=>F.text(g,x,y+9+i*13,s,'text',T.text,T.field[2]));progress(x,y+t.length*13+2,i,q);return;}
  const w=Math.min(W-14,200),t=F.wrap(q.say,w-46),h=Math.max(42,25+t.length*14),x=(W-w)>>1,y=['shorts','shoes'].includes(open)?6:L.y-19-h;
  g.fillStyle='rgba(10,10,22,.35)';g.fillRect(x+2,y+3,w,h);g.fillStyle=T.metal[0];g.fillRect(x,y,w,h);g.fillStyle=T.metal[2];g.fillRect(x+1,y+1,w-2,h-2);g.fillStyle=T.metal[4];g.fillRect(x+1,y+1,w-2,1);g.fillStyle=T.metal[0];g.fillRect(x+2,y+2,w-4,h-4);
  g.drawImage(F.field(0,c,w,h),0,8,w-6,h-6,x+3,y+3,w-6,h-6);const b=bag.list.find(b=>b.on);F.slot(g,c,x+7,y+((h-30)>>1),b.icon?icon?.(...b.icon):null,false,false,{...b.frame,lock:true,t:calm.matches?undefined:clock});
  t.forEach((s,i)=>F.text(g,x+42,y+16+i*14,s,'text',T.text,T.field[2]));progress(x+42,y+h-14,w-52,q);}
// saves what the hero of the running week wears; a locked piece that was only tried on comes off when its list closes
function put(){if(!LIVE)return;try{const l=look(),h={};for(const[k]of ROWS)h[k]=l[k];rules.dress(h);worn=structuredClone(st);}catch(e){console.error(e);st=structuredClone(worn);}}
const shut=()=>{if(LIVE)st=structuredClone(worn);open=null;};
const leave=()=>game.go(params.from||'day');
function begin(){if(busy)return;busy=true;const h={cls:st.cls,sex:st.sex,...look()};delete h.col;
  Promise.resolve().then(()=>rules.start({type:st.week,hero:h})).then(()=>game.go('day')).catch(e=>{busy=false;console.error(e);if(e.code==='week-running'||e.code==='fight-first')return game.go('day');trouble=e.code==='too-early'?'You can start tomorrow':'Please try again';sheet();draw();});}
function buttons(){const{x,y,w,h,mid}=L,s=step(),l=look(),A=[],bw=Math.min(w-14,206),bx=mid-(bw>>1),by=y+h-29,e=(h-136)>>1;bag=null;
  if(s==='pick'){const sw=Math.min(w-4,205);PICK.forEach((c,i)=>A.push({id:c,kind:'sign',cls:c,x:mid-(sw>>1),y:y+28+i*33,w:sw,h:32,label:NAME[c],on:st.cls===c,f:()=>{st.cls=c;}}));}
  if(s==='body'){const h2=(bw-3)>>1,k3=e>>1,cw=Math.min(22,Math.floor((w-38)/7)),x0=mid-((36+cw*7)>>1);[['male','Man'],['female','Woman']].forEach(([k,n],i)=>A.push({id:k,kind:'board',x:bx+i*(h2+3),y:y+19+k3,w:h2,h:25,label:n,on:st.sex===k,f:()=>{st.sex=k;}}));
    const chips=(p,cy,title,list,ramp,name,on,f)=>{A.push({kind:'label',label:title,x:x0,y:cy+17});list.forEach((k,i)=>A.push({id:p+k,kind:'chip',x:x0+38+i*cw,y:cy,w:cw,h:26,ramp:ramp(k),label:name(k,i),on:on(k),f:()=>f(k)}));};
    chips('s-',y+49+e,'Skin',SKIN,k=>RAMPS.skin[k],(k,i)=>`Skin tone ${i+1} of ${SKIN.length}`,k=>l.skin===k,k=>CLASSES.forEach(c=>{st.looks[c].skin=k;}));
    chips('h-',y+77+e+k3,'Hair',O.HAIR,k=>RAMPS.hair[k],k=>HAIR[k]+' hair',k=>l.hair===k,k=>{l.hair=k;});}
  if(s==='gear'&&!open){const row=(k,n)=>{const key=k==='scheme'?'scheme/'+l.scheme:`${st.cls}/${k}/${l[k]}`,r=O.reward(key);return{id:'open-'+k,row:n,label:`${n}: ${r.name}. Choose`,frame:O.frame(r),fresh:WEAR&&(k==='scheme'?Object.keys(SCHEMES).some(q=>fresh.has('scheme/'+q)):O.ITEMS[st.cls][k].some(i=>fresh.has(`${st.cls}/${k}/${i[0]}`))),
      icon:k==='scheme'?[st.cls,'shorts',l.shorts,l.scheme,l.hair]:l[k]==='none'?null:[st.cls,k,l[k],l.scheme,l.hair],f:()=>{open=k;}};};
    bag=fill(ROWS.map(([k,n])=>k==='hair'?{id:'open-hair',row:n,label:`${n}: ${HAIR[l.hair]}. Choose`,icon:[st.cls,'head',st.cls==='elf'?'long':'short',l.scheme,l.hair],f:()=>{open=k;}}:row(k,n)));}
  if(WEAR){const ay=Math.round(L.floor*.52);if(!LIVE)for(const d of[-1,1])A.push({id:d<0?'before':'after',kind:'arrow',dir:d,x:d<0?1:w-25,y:ay-12,w:24,h:24,label:d<0?'Previous class':'Next class',f:()=>{st.cls=PICK[(PICK.indexOf(st.cls)+d+3)%3];}});
    if(!open){const tried=!LIVE&&JSON.stringify(st)!==JSON.stringify(worn);A.push({id:'back',kind:'board',dir:-1,main:!tried,x:bx,y:by,w:tried?64:bw,h:25,label:'Back',f:leave});if(tried)A.push({id:'next',kind:'board',main:true,x:bx+67,y:by,w:bw-67,h:25,label:'Take off',f:()=>{st=structuredClone(worn);}});return A;}}
  // the small buttons beside the hero
  if(!WEAR&&s!=='pick')[['bag','Gear',()=>{at=STEPS.findIndex(q=>q[0]==='gear');open=null;}],['scroll','Quests',()=>show('quest')],['help','What does this step mean?',()=>show('help')],['settings','Settings',()=>show('settings')]].forEach(([k,label,f],i)=>
    A.push({id:'side-'+k,kind:'icon',icon:k,x:W-33,y:4+i*35,w:30,h:30,label,on:k==='bag'?s==='gear':undefined,fresh:k==='scroll'&&!seen,f}));
  if(s==='gear'&&open){bag=squares(open);const low=TELL==='foot'&&WEAR,side=low&&bag.tell;A.push({id:'next',kind:'board',main:true,dir:0,x:bx,y:low?y+h-FEET+13:by,w:side?FOOT:bw,h:25,word:side?' ':'',label:LIVE&&bag.list.some(b=>b.on&&b.lock)?'Take off':'Done',f:shut});return A;}
  if(s==='scheme')bag=squares('scheme');
  if(s==='week')Object.keys(WEEKS).forEach((k,i)=>A.push({id:'w-'+k,kind:'week',week:k,x:bx-3,y:y+35+Math.min(14,e>>1)+i*(24+Math.min(9,e>>2)),w:bw+6,h:23+Math.min(5,e>>2),label:`${F.GLOW[k].name}, ${WEEKS[k].replace('–',' to ')} workouts`,on:st.week===k,f:()=>{st.week=k;}}));
  if(s!=='confirm')trouble='';
  A.push({id:'back',kind:'board',dir:-1,x:bx,y:by,w:64,h:25,label:'Back',f:()=>{if(at)at--;else game.go('home');}});
  A.push({id:'next',kind:'board',dir:1,main:true,x:bx+67,y:by,w:bw-67,h:25,label:s==='confirm'?'Confirm':'Next',f:()=>{if(s==='confirm')begin();else at++;}});
  return A;}
function place(box,list){const old=new Map([...box.querySelectorAll('button')].map(e=>[e.id,e])),focus=box.contains(document.activeElement)?document.activeElement.id:null;
  const E=list.map(b=>{const e=old.get(b.id)||document.createElement('button');e.id=b.id;e.type='button';e.setAttribute('aria-label',b.label);if(b.on===undefined)e.removeAttribute('aria-pressed');else e.setAttribute('aria-pressed',b.on);
    const m=b.big||0;for(const[k,v]of Object.entries({left:b.x-m,top:b.y-m,width:b.w+2*m,height:b.h+2*m}))e.style[k]=v*L.u+'px';
    e.onpointerdown=()=>{down=b.id;draw();};e.onclick=()=>{b.f();turn();};return e;});
  if(E.length!==old.size||E.some(e=>e.parentNode!==box)){box.replaceChildren(...E);if(focus&&old.has(focus))(E.find(e=>e.id===focus)||E.find(e=>e.getAttribute('aria-pressed')==='true')||E[0])?.focus({preventScroll:true});}}
let bagStep='';
const scrolls={};
function sheet(){B=buttons();P=pop?popButtons():[];note='';place($('hits'),(pop?P:B).filter(b=>b.f));const box=$('bag'),s=step();box.hidden=!bag||!!pop;
  if(bag){for(const[k,v]of Object.entries({left:bag.x-2,top:bag.y,width:bag.w+4,height:bag.h}))box.style[k]=v*L.u+'px';const all=$('all');all.style.height=Math.max(bag.h,bag.all)*L.u+'px';
    place(all,bag.list.map(b=>({...b,x:b.x+.5,y:b.y-(b.row?0:1.5)})));const now=st.cls+s+(open||'');if(bagStep!==now){bagStep=now;const on=bag.list.find(b=>b.on);box.scrollTop=scrolls[now]||(on&&on.y+33>bag.h?(on.y-(bag.h-33)/2)*L.u:0);}}
  $('say').textContent=pop?.kind==='help'?HELP[s]:s==='gear'&&open?`${NAMES[open]}: ${bag.name}, ${bag.count}${bag.tell?`. ${bag.tell.say}, ${bag.tell.have} of ${bag.tell.need}`:''}`:s==='pick'?`${STEPS[at][1]}: ${NAME[st.cls]}`:s==='week'||s==='confirm'?`Weekly goal. How many workouts? ${F.GLOW[st.week].name}, ${WEEKS[st.week].replace('–',' to ')} workouts${trouble?`. ${trouble}`:''}`:s==='scheme'?`Colors: ${bag.name}`:STEPS[at][1];}
$('bag').addEventListener('scroll',()=>{down=null;scrolls[bagStep]=$('bag').scrollTop;draw();},{passive:true});
function turn(){if(!alive)return;save();fit();sheet();order();draw();}
function move(d){if(pop)return;if(step()==='pick'||WEAR&&!LIVE&&!open)st.cls=PICK[(PICK.indexOf(st.cls)+d+3)%3];else if(step()==='body')st.sex=st.sex==='male'?'female':'male';}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(pop){hide();turn();}else if(open){shut();turn();}else if(WEAR)leave();}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(!WEAR&&!['pick','body'].includes(step()))return;e.preventDefault();move(e.key==='ArrowLeft'?-1:1);turn();}},onWindow);
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(down){down=null;draw();}},onWindow);
let x0=null;out.onpointerdown=e=>x0=e.clientX;out.onpointerup=e=>{if(pop){const b=out.getBoundingClientRect(),x=(e.clientX-b.left)/L.u,y=(e.clientY-b.top)/L.u;if(x<pop.x||y<pop.y-14||x>pop.x+pop.w||y>pop.y+pop.h){hide();turn();}}else if(x0!==null&&Math.abs(e.clientX-x0)>36){move(e.clientX<x0?1:-1);turn();}x0=null;};out.onpointercancel=()=>x0=null;

// ---- start
if(WEAR&&params.show){const r=O.reward(params.show);if(r.scheme){look().scheme=r.scheme;open='scheme';}else{st.cls=r.cls;look()[r.slot]=r.id;open=r.slot;}if(free(params.show))put();}
window.__heroReady=()=>shown?.k===keyOf(hero(),view())&&!!scenes[st.cls]; // for the automatic pictures
const spot=LIVE&&now.week.days[now.week.day-1].scene; // the bag stands in today's scene
const get=async c=>{let s=null;if(spot)for(const n of[spot,c+'-day6'])s=s||await game.scene(n).catch(()=>null);scenes[c]=s||await game.scene(c+'-day1');draw();},fail=e=>{console.error(e);if(alive)$('oops').hidden=false;};
game.image(game.url('icons.png')).then(im=>{icon=O.icons(im);draw();},fail);
ready=true;layout();const eye=new ResizeObserver(layout);eye.observe($('app'));
const tick=now=>{raf=requestAnimationFrame(tick);const n=Math.floor(now/1000*12);if((n===clock&&performance.now()-since>SWAP+50)||calm.matches)return;clock=n;draw();};raf=requestAnimationFrame(tick);
const first=get(st.cls);first.then(()=>Promise.all(LIVE?[]:CLASSES.filter(c=>!scenes[c]).map(get))).catch(fail);
await Promise.race([first.catch(()=>{}).then(()=>game.shape(hero(),levels,view())).catch(()=>{}),new Promise(r=>setTimeout(r,1200))]);
return()=>{alive=false;cancelAnimationFrame(raf);eye.disconnect();stop.abort();};
}});
const S=window.SwoleScreens=window.SwoleScreens||{};S.create=heroStage('create');S.wardrobe=heroStage('wardrobe');
}
