/* One upright picture on one pixel grid with real, invisible buttons on top: the base of the game's own screens.
   const ui = PixelStage(root, game, {label, build, draw}); build(ui) returns the things to press, draw(ui, g) paints. */
window.PixelStage=function(root,game,o){
const F=Frames,stop=new AbortController(),on={signal:stop.signal};
root.innerHTML=`<style>.pg{position:absolute;top:0;left:50%;transform:translateX(-50%)}.pg canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;touch-action:manipulation}
.pg .hit{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pg .hit:focus-visible{outline:2px solid #fff6dc;outline-offset:1px}
.pg .roll{position:absolute;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none}.pg .roll::-webkit-scrollbar{display:none}
.pg .say{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}</style>
<div class="back" style="position:absolute;inset:0;user-select:none;-webkit-user-select:none"><div class="pg"><canvas role="img"></canvas><div class="hits"></div><div class="roll" hidden><div></div></div><p class="say" aria-live="polite"></p></div></div>`;
const back=root.querySelector('.back'),pg=root.querySelector('.pg'),out=root.querySelector('canvas'),hits=root.querySelector('.hits'),roll=root.querySelector('.roll'),say=root.querySelector('.say'),cv=out,g=out.getContext('2d'); // drawn once per art pixel; the browser enlarges it by a whole number
out.setAttribute('aria-label',o.label);
const ui={W:195,H:400,u:2,Z:2,clock:0,ms:0,down:null,B:[],scroll:null,canvas:out,g,get top(){return Math.round(roll.scrollTop/ui.u);},toTop(){roll.scrollTop=0;},say(t){if(say.textContent!==t)say.textContent=t;}};
let raf=0,alive=true;
ui.layout=()=>{const d=devicePixelRatio||1,b=back.getBoundingClientRect(),dw=Math.round(b.width*d),dh=Math.round(b.height*d);if(!dw||!dh||!alive)return;
  const f=F.phone(dw,dh);Object.assign(ui,{Z:f.Z,W:f.W,H:f.H,u:f.Z/d});cv.width=f.W;cv.height=f.H;pg.style.width=f.W*ui.u+'px';pg.style.height=f.H*ui.u+'px';
  F.around(back,pg,ui.u,f.beside);ui.refresh();};
const box=(e,b)=>{for(const[k,v]of[['left',b.x],['top',b.y],['width',b.w],['height',b.h]]){const s=v*ui.u+'px';if(e.style[k]!==s)e.style[k]=s;}};
function put(host,list){const old=new Map([...host.children].map(e=>[e.dataset.id,e])),focus=host.contains(document.activeElement)?document.activeElement.dataset.id:null;
  const E=list.map(b=>{const e=old.get(b.id)||document.createElement('button');e.type='button';e.className='hit';e.dataset.id=b.id;if(!e.id)e.id='g-'+b.id;e.setAttribute('aria-label',b.label);if(b.on===undefined)e.removeAttribute('aria-pressed');else e.setAttribute('aria-pressed',!!b.on);
    // at least 44 css pixels to press, even where the drawing is smaller
    const px=Math.max(0,(44/ui.u-b.w)/2),py=Math.max(0,(44/ui.u-b.h)/2),t=b.tight?0:1;box(e,{x:b.x-px*t,y:b.y-py*t,w:b.w+2*px*t,h:b.h+2*py*t});
    e.onpointerdown=()=>{ui.down=b.id;ui.draw();};e.onclick=ev=>b.f(ev);return e;});
  if(E.length!==host.children.length||E.some((e,i)=>host.children[i]!==e)){host.replaceChildren(...E);if(focus)E.find(e=>e.dataset.id===focus)?.focus({preventScroll:true});}}
ui.refresh=()=>{if(!alive)return;ui.scroll=null;ui.B=o.build(ui)||[];put(hits,ui.B.filter(b=>b.f&&!b.inside));const s=ui.scroll;roll.hidden=!s;
  if(s){box(roll,s);const all=roll.firstElementChild;all.style.position='relative';all.style.height=Math.max(s.h,s.long)*ui.u+'px';put(all,ui.B.filter(b=>b.f&&b.inside));}else put(roll.firstElementChild,[]);ui.draw();};
ui.draw=()=>{if(!alive||!cv.width)return;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;o.draw(ui,g);};
// boards and trays that were built are painted here
ui.paint=(cls,list=ui.B)=>{for(const b of list){const s={down:ui.down===b.id,dir:b.dir,main:b.main,on:b.on};if(b.kind==='board')F.board(g,cls,b.x,b.y,b.w,b.word||b.label,s);if(b.kind==='arrow')F.arrow(g,cls,b.x+((b.w-13)>>1),b.y+((b.h-15)>>1),b.dir,s.down);if(b.kind==='row')F.row(g,cls,b.x,b.y,b.w,b.on,s.down,b.h);}};
const step=now=>{raf=requestAnimationFrame(step);ui.ms=now;const n=Math.floor(now/1000*12);if(n===ui.last)return;ui.last=n;if(!game.calm)ui.clock=n;if(!game.calm||ui.busy)ui.draw();};
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(ui.down!==null){ui.down=null;ui.draw();}},on);
roll.addEventListener('scroll',()=>{ui.down=null;ui.draw();},{passive:true});
back.addEventListener('wheel',e=>{if(!roll.hidden&&!roll.contains(e.target))roll.scrollBy(0,e.deltaY);},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape')o.escape?.();else o.key?.(e);},on);
if(o.tap)out.addEventListener('click',e=>{const r=out.getBoundingClientRect();o.tap(Math.floor((e.clientX-r.left)/ui.u),Math.floor((e.clientY-r.top)/ui.u));});
const eye=new ResizeObserver(ui.layout);
ui.wrap=(t,max)=>{const L=[];let a='';for(const q of String(t).split(' ')){const b=a?a+' '+q:q;if(a&&F.width(b,'text')>max){L.push(a);a=q;}else a=b;}if(a)L.push(a);return L;};
ui.start=()=>{ui.layout();eye.observe(back);raf=requestAnimationFrame(step);};
ui.close=()=>{alive=false;cancelAnimationFrame(raf);eye.disconnect();stop.abort();};
// a scene with the hero's feet at hx, fy
const bg=document.createElement('canvas'),play=Object.create(ScenePlayer.prototype);
ui.scene=(sc,hx,fy,x=0,y=0,w=ui.W,h=ui.H)=>{if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h;}const q=play.ctx=bg.getContext('2d');play.scene=sc;play.ox=Math.max(0,Math.min(sc.w-w,sc.feet[0]-hx));play.oy=Math.max(0,Math.min(sc.h-h,sc.feet[1]-fy));play.draw(ui.clock/12);q.setTransform(1,0,0,1,0,0);g.drawImage(bg,x,y);};
return ui;};
