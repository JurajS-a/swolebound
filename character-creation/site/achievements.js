/* The achievements: one page per class and one for all of them together. Every row says what to do and how far you are;
   pressing it opens a window with the hero wearing what it unlocks. Inside a week that window leads to the wardrobe. Joins the game like every screen, see game/SCREENS.md. */
(window.SwoleScreens=window.SwoleScreens||{}).achievements={async open(root,game,params){
const F=Frames,O=Outfit,stop=new AbortController(),S=game.rules.state(),PAGES=['knight','pirate','elf',null],NAME={knight:'Knight',pirate:'Pirate',elf:'Elf'};
let alive=true,raf=0,page=PAGES.indexOf(params.page!==undefined?params.page:S.week?.cls||S.past?.[0]?.cls||'knight'),W=0,H=0,Z=2,u=1,clock=0,down=null,B=[],bag=null,icon=null,pop=null;const RAMPS=PixelChar.RAMPS;if(page<0)page=0;
root.innerHTML=`<style>.ac{position:absolute;inset:0;user-select:none;-webkit-user-select:none}.ac .in{position:absolute;top:0;left:50%;transform:translateX(-50%)}.ac canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.ac button{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.ac button:focus-visible{outline:2px solid #fff6dc;outline-offset:-2px}
.ac .list{position:absolute;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;outline-offset:-2px}.ac .list::-webkit-scrollbar{display:none}.ac .list div{position:relative}.ac .say{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}</style>
<div class="ac"><div class="in"><canvas role="img" aria-label="Achievements"></canvas><div class="list"><div role="list"></div></div><div class="hits"></div></div><p class="say" aria-live="polite"></p></div>`;
const q=s=>root.querySelector(s),box=q('.ac'),holder=q('.in'),out=q('canvas'),list=q('.list'),all=q('.list div'),hits=q('.hits'),g=out.getContext('2d'); // drawn once per art pixel, the browser enlarges it by a whole number
const cls=()=>PAGES[page],world=()=>cls()||'none',mine=()=>S.achievements.filter(a=>(a.cls||null)===cls());
// what somebody wears while the reward is shown on its own
const look=c=>S.week?.cls===c?S.week.hero:{...O.START[c],scheme:O.SCHEME[c]};
function picture(a){const r=O.reward(a.gives),c=r.cls||S.week?.cls||'knight',h=look(c);return r.scheme?icon(c,'shorts',h.shorts==='none'?'plain':h.shorts,r.scheme,h.hair):icon(c,r.slot,r.id,h.scheme,h.hair);}
function layout(){const d=devicePixelRatio||1,b=box.getBoundingClientRect(),dw=Math.round(b.width*d),dh=Math.round(b.height*d);if(!dw||!dh||!alive)return;
  const f=F.phone(dw,dh);({Z,W,H}=f);u=Z/d;out.width=W;out.height=H;holder.style.width=W*u+'px';holder.style.height=H*u+'px';F.around(box,holder,u,f.beside);build();}
function build(){const A=mine(),bw=Math.min(W-14,206),bx=(W-bw)>>1,w=Math.min(W-16,200),x=(W-w-7)>>1;
  let end=0;const rows=A.map(a=>{const lines=F.wrap(a.say.replace(/ as the \w+$/,''),w-46),r={a,lines,y:end,h:45+14*Math.max(0,lines.length-2)};end+=r.h+4;return r;}); // the page already names the hero
  bag={x,y:58,w,h:H-58-36,long:end+3,A,rows};
  B=[{id:'prev',dir:-1,x:0,y:3,w:24,h:30,label:'Previous page',f:()=>turn(-1)},{id:'after',dir:1,x:W-24,y:3,w:24,h:30,label:'Next page',f:()=>turn(1)},{id:'back',x:bx,y:H-29,w:bw,h:25,label:'Back',f:()=>game.go(params.from||(S.week?'day':'home'))}];
  const make=(b,host)=>{const m=b.big||0;const e=document.createElement(b.f?'button':'div');if(b.f){e.type='button';e.id=b.id;e.onpointerdown=()=>{down=b.id;draw();};e.onclick=b.f;e.setAttribute('aria-label',b.label);}else{e.setAttribute('role','listitem');e.setAttribute('aria-label',b.label);}
    for(const[k,v]of Object.entries({left:b.x-m,top:b.y-m,width:b.w+2*m,height:b.h+2*m}))e.style[k]=v*u+'px';e.style.position='absolute';host.append(e);};
  const focus=document.activeElement?.id;hits.replaceChildren();if(pop)windowBox();(pop?pop.B:B).forEach(b=>make(b,hits));if(pop&&!pop.seen){pop.seen=true;q('#shut').focus({preventScroll:true});}list.style.visibility=pop?'hidden':'';if(['prev','after'].includes(focus))q('#'+focus)?.focus({preventScroll:true});
  for(const[k,v]of Object.entries({left:x-2,top:bag.y,width:w+12,height:bag.h}))list.style[k]=v*u+'px';all.style.height=Math.max(bag.h,bag.long)*u+'px';all.replaceChildren();
  rows.forEach(({a,y,h})=>{const r=O.reward(a.gives);make({id:'a-'+a.id,x:2,y:y+2,w,h:h+1,label:`${a.say}: ${r.name}. ${a.done?'Unlocked':`${Math.min(a.have,a.need)} of ${a.need}`}`,f:()=>show(a)},all);});
  q('.say').textContent=`${cls()?NAME[cls()]:'All heroes'}: ${A.filter(a=>a.done).length} of ${A.length} unlocked`;draw();}
// the window of one achievement
function show(a){const r=O.reward(a.gives),c=r.cls||S.week?.cls||cls()||'knight',l=look(c),h={sex:'male',skin:'fair',...l,cls:c,...(r.scheme?{scheme:r.scheme}:{[r.slot]:r.id})};delete h.col;pop={a,r,h,since:clock,d:null};const mine=pop;
  game.shape(h,{},{yaw:24,px:r.scheme?7:['shorts','shoes'].includes(r.slot)?8.5:10.5,W:200,H:250}).then(p=>{if(alive&&pop===mine){pop.d=O.dress(p,h,RAMPS);draw();}},e=>console.error(e));build();}
function hide(){pop=null;build();}
function windowBox(){const w=Math.min(W-14,196),x=(W-w)>>1,p=pop,bw=w-20;p.lines=F.wrap(p.a.say,w-24);p.each=p.a.how==='each'?PAGES.slice(0,3).map(c=>[NAME[c],Math.min(p.a.per,S.counts?.[c]?.beast||0)]):null;
  p.art=Math.max(110,Math.min(158,H-150-p.lines.length*16-(p.each?50:0)));const h=22+p.art+10+p.lines.length*16+(p.each?p.each.length*16+4:0)+20+40,y=Math.max(16,(H-h)>>1);Object.assign(p,{x,y,w,h});const by=y+h-35,go=S.week;
  p.B=[...(go?[{id:'try',x:x+10,y:by,w:bw,h:25,main:true,label:'Try it on',f:()=>game.go('wardrobe',{show:p.a.gives,from:'achievements'})}]:[{id:'shut2',x:x+10,y:by,w:bw,h:25,main:true,label:'Done',f:hide}]),{id:'shut',x:Math.min(x+w-12,W-22),y:y-8,w:17,h:17,big:5,label:'Close',f:hide}];}
function window_(c,T,t){const p=pop,m=T.metal,mid=W>>1;F.veil(g,W,H);if(!F.popup(g,c,p.x,p.y,p.w,p.h,p.r.name,{age:t===undefined?undefined:t-p.since}))return;
  let y=p.y+20;F.row(g,c,p.x+10,y,p.w-20,false,false,p.art);if(p.d){g.save();g.beginPath();g.rect(p.x+12,y+3,p.w-24,p.art-5);g.clip();const im=p.d.frame(t),tall=p.r.slot==='shoes'||p.r.slot==='shorts';const iy=tall?y+p.art-im.height+2:Math.max(y+p.art-im.height+2,y+4-(p.top??=topOf(im)));g.drawImage(im,mid-(im.width>>1),iy);p.d.sparks(g,mid-(im.width>>1),iy,t);g.restore();}else F.middle(g,mid,y+(p.art>>1)+4,'Loading','text',T.soft,T.field[2]);
  y+=p.art+16;p.lines.forEach(q=>{F.middle(g,mid,y,q,'text',T.text,T.field[2]);y+=16;});
  if(p.each)for(const[n,k]of p.each){F.text(g,p.x+22,y+2,n,'text',T.soft,T.field[2]);const q=`${k} of ${p.a.per}`;F.text(g,p.x+p.w-22-F.width(q,'text'),y+2,q,'text',k>=p.a.per?m[4]:T.text,T.field[2]);y+=16;}
  progress(p.a,T,p.x+14,p.x+p.w-14,p.y+p.h-52);
  for(const b of p.B)if(b.id==='shut')F.closer(g,c,b.x,b.y,down==='shut');else F.board(g,c,b.x,b.y,b.w,b.label,{main:true,down:down===b.id});}
const topOf=im=>{const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return Math.floor(i/4/im.width);return 0;};
// how far you are: a bar with the count behind it, or a check mark
function progress(a,T,x,right,y){const m=T.metal,n=a.done?'':`${Math.min(a.have,a.need)} of ${a.need}`,nw=n?F.width(n,'text'):11,bw=right-x-nw-6,k=a.done?bw-2:Math.round((bw-2)*Math.min(1,a.have/a.need));if(n)F.text(g,right-nw,y+6,n,'text',T.soft,T.field[2]);else check(right-11,y-2,m);
  g.fillStyle=m[0];g.fillRect(x,y,bw,5);if(k>0){g.fillStyle=m[2];g.fillRect(x+1,y+1,k,3);g.fillStyle=m[a.done?4:3];g.fillRect(x+1,y+1,k,1);}}
function turn(d){page=(page+d+PAGES.length)%PAGES.length;list.scrollTop=0;build();}
// a check mark, 11 wide
function check(x,y,m){for(const[c,dy]of[[m[0],1],[m[4],0]])for(let i=0;i<11;i++){g.fillStyle=c;g.fillRect(x+i,y+dy+(i<4?i+4:10-i)-1+(i<4?0:1)-1,1,3);}}
function draw(){if(!alive||!W)return;const c=world(),T=F.WORLD[c],m=T.metal,mid=W>>1,t=game.calm?undefined:clock,o=Math.round(list.scrollTop/u),A=bag.A;g.imageSmoothingEnabled=false;
  g.drawImage(F.field(1,c,W,H),0,0);
  g.save();g.beginPath();g.rect(0,bag.y,W,bag.h);g.clip();
  bag.rows.forEach(({a,lines:L,y:ry,h},i)=>{const y=bag.y+2+ry-o,x=bag.x,w=bag.w,r=O.reward(a.gives);if(y>bag.y+bag.h||y+h<bag.y)return;
    F.row(g,c,x,y,w,false,down==='a-'+a.id,h);F.slot(g,c,x+5,y+((h-31)>>1),icon&&picture(a),false,false,{...O.frame(r),lock:!a.done,fresh:a.isNew,t:t===undefined?t:t+i*7});
    const tx=x+40,right=x+w-6;L.forEach((q,i)=>F.text(g,tx,y+(L.length>1?15:21)+i*14,q,'text',a.done?m[4]:T.text,T.field[2]));progress(a,T,tx,right,y+h-9);});
  g.restore();for(const y of[bag.y-1,bag.y+bag.h]){g.fillStyle=m[0];g.fillRect(0,y,W,1);g.fillStyle=m[2];g.fillRect(0,y+1,W,1);}
  if(bag.long>bag.h)F.bar(g,c,bag.x+bag.w+3,bag.y+4,bag.h-8,Math.min(1,o/(bag.long-bag.h)),bag.h/bag.long);
  const sw=Math.min(W-48,215);if(cls())g.drawImage(F.sign(c,sw,NAME[c]),mid-(sw>>1),3);else F.middle(g,mid,25,'All heroes','sign',['#fff6d8','#f8e0a0','#e8bc64'],'#2c0a18');
  F.middle(g,mid,50,`${A.filter(a=>a.done).length} of ${A.length} unlocked`,'text',m[4],T.field[2]);
  for(const b of B)if(b.dir)F.arrow(g,c,b.x+((b.w-13)>>1),b.y+((b.h-15)>>1),b.dir,down===b.id);else F.board(g,c,b.x,b.y,b.w,b.label,{down:down===b.id,dir:-1});
  if(pop)window_(c,T,t);}
list.addEventListener('scroll',()=>{down=null;draw();},{passive:true});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(down){down=null;draw();}},{signal:stop.signal});
addEventListener('keydown',e=>{if(pop){if(e.key==='Escape')hide();return;}if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);if(e.key==='Escape')B.at(-1).f();},{signal:stop.signal});
let x0=null,y0=0;box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;});box.addEventListener('pointerup',e=>{if(pop){if(e.target===out){const b=out.getBoundingClientRect(),X=(e.clientX-b.left)/u,Y=(e.clientY-b.top)/u;if(X<pop.x||X>pop.x+pop.w||Y<pop.y-14||Y>pop.y+pop.h)hide();}}else if(x0!==null&&Math.abs(e.clientX-x0)>50&&Math.abs(e.clientY-y0)<30)turn(e.clientX<x0?1:-1);x0=null;});
game.image(game.url('icons.png')).then(im=>{icon=O.icons(im);draw();},e=>console.error(e));
layout();const eye=new ResizeObserver(layout);eye.observe(box);
const tick=n=>{raf=requestAnimationFrame(tick);n=Math.floor(n/1000*12);if(n===clock||game.calm)return;clock=n;draw();};raf=requestAnimationFrame(tick);
return()=>{alive=false;cancelAnimationFrame(raf);eye.disconnect();stop.abort();};
}};
