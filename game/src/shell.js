/* The game's shell: loads the shared parts, opens one screen at a time and hands every screen the same helpers.
   The contract is in SCREENS.md. */
{
const stage=document.getElementById('stage'),cover=document.getElementById('cover'),first=document.getElementById('first');
const calmly=matchMedia('(prefers-reduced-motion: reduce)'),S=window.SwoleScreens=window.SwoleScreens||{};
const FOLDER={home:'hub',past:'hub',week:'hub',create:'kit',wardrobe:'kit',achievements:'kit',fight:'fight',day:'day',intro:'game'};

// ---- heroes: one worker, the newest wish first, finished shapes are kept
const shapes=new Map(),coloured=new Map(),waiting=new Map(),crew=[],CREW=(navigator.hardwareConcurrency||2)>=4?2:1;
const keyOf=(h,l,v)=>JSON.stringify([h.cls,h.sex,h.skin,h.head,h.shorts,h.shoes,h.extra,PixelChar.MUSCLES.map(m=>l?.[m]||0),v]);
const keep=(map,k,v,most)=>{map.delete(k);map.set(k,v);if(map.size>most)map.delete(map.keys().next().value);return v;};
function hire(){const w=new Worker('game/worker.js'),me={w,job:null};
  const end=(ok,d)=>{const j=me.job;me.job=null;if(j){waiting.delete(j.key);ok?j.ok({W:d.W,H:d.H,px:d.px,zones:d.zones,skin:d.skin}):j.no(Error(d));}work();};
  w.onmessage=({data:d})=>end(!d.error,d.error||d);w.onerror=e=>{w.terminate();crew.splice(crew.indexOf(me),1);end(false,e.message||'The hero worker stopped');};crew.push(me);return me;}
// what was asked last goes first, because it is on the screen now; wishes of one moment keep their order. later = only when nothing else waits
function work(){for(;;){let best=null;for(const j of waiting.values())if(!j.busy&&(!best||j.later<best.later||j.later===best.later&&j.batch>best.batch))best=j;if(!best)return;
    // two pictures of the same hero go to the same worker, which still has the figure ready
    const free=crew.filter(m=>!m.job),me=free.find(m=>m.last===best.figure)||(crew.length<CREW?hire():free[0]);if(!me)return;
    best.busy=true;me.job=best;me.last=best.figure;me.w.postMessage({key:best.key,hero:best.hero,levels:best.levels,view:best.view});}}
let batch=0,counting=false,starting=false;
function shape(hero,levels,view,later){const key=keyOf(hero,levels,view);if(shapes.has(key)){const j=waiting.get(key);if(j&&!later){j.later=0;j.batch=batch;}return keep(shapes,key,shapes.get(key),160);}
  if(!counting){counting=true;batch++;setTimeout(()=>{counting=false;},0);}
  const j={key,figure:keyOf(hero,levels,0),hero:structuredClone(hero),levels:{...levels},view,batch,later:later?1:0};
  const p=new Promise((ok,no)=>{j.ok=ok;j.no=no;});waiting.set(key,j);keep(shapes,key,p,160);p.catch(()=>shapes.delete(key));if(!starting){starting=true;queueMicrotask(()=>{starting=false;work();});}return p;}
function paint(s,hero,lift){const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(Outfit.recolor(s.px.slice(),hero,PixelChar.RAMPS,lift),s.W,s.H),0,0);return c;}
async function hero(h,levels,view,later){const key=keyOf(h,levels,view)+h.scheme+h.hair;if(coloured.has(key))return keep(coloured,key,coloured.get(key),160);
  return keep(coloured,key,paint(await shape(h,levels,view,later),h),160);}

// ---- scenes: only the last few stay in memory, because their moving parts are big pictures
const scenes=new Map();
function scene(name){if(scenes.has(name))return keep(scenes,name,scenes.get(name),4);const p=ScenePlayer.load('scenes/'+name+'.json');p.catch(()=>scenes.delete(name));return keep(scenes,name,p,4);}
const images=new Map();
function image(src){if(!images.has(src))images.set(src,new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>{images.delete(src);no(Error('Missing '+src));};m.src=src;}));return images.get(src);}

// ---- moving between screens: the old picture breaks up into squares over the new one
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function snapshot(){const from=[...stage.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];if(!from||!from.width||calmly.matches)return null;
  const r=from.getBoundingClientRect(),c=document.createElement('canvas');c.width=from.width;c.height=from.height;try{c.getContext('2d').drawImage(from,0,0);}catch{return null;}
  Object.assign(c.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});cover.replaceChildren(c);return c;}
function dissolve(c){const g=c.getContext('2d'),cols=33,n=Math.ceil(c.width/cols),rows=Math.ceil(c.height/n),t0=performance.now();let done=-1;
  const step=()=>{if(!c.isConnected)return;const p=(performance.now()-t0)/380;if(p>=1)return c.remove();const q=Math.floor(p*18)/18;
    if(q>done){for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const at=(1-y/rows)*.5+(BAYER[(y&3)*4+(x&3)]+.5)/16*.5;if(at<=q&&at>done)g.clearRect(x*n,y*n,n,n);}done=q;}
    requestAnimationFrame(step);};requestAnimationFrame(step);}
let close=null,now=null,turn=0;const sent={};
async function open(name,params){const id=++turn;{const w=game.where(name,params);if(Array.isArray(w))[name,params]=w;else name=w;}if(!S[name]){console.warn('No screen '+name);name='home';}
  const old=snapshot();try{close?.();}catch(e){console.error(e);}close=null;stage.replaceChildren();
  const root=document.createElement('div');Object.assign(root.style,{position:'absolute',inset:'0'});stage.append(root);now=name;
  const mine=Object.create(game,{url:{value:p=>FOLDER[name]+'/'+p},screen:{value:name}});
  try{const r=S[name].open(root,mine,params||{}),late=new Promise(ok=>setTimeout(ok,1500));
    const end=Promise.resolve(r).then(f=>{if(id===turn)close=f;else f?.();});await Promise.race([end,late]);}
  catch(e){console.error(e);if(id===turn)first.textContent='This screen did not load. Reload the page to try again.',first.hidden=false;return;}
  if(id!==turn)return;first.hidden=true;if(old)dissolve(old);}
function go(name,params){sent[name]=params;const h=name==='home'?'':params?.id?`${name}-${params.id}`:name;if(location.hash.slice(1)===h)open(name,params);else location.hash=h;}
function route(){const h=location.hash.slice(1),i=h.indexOf('-'),name=(i<0?h:h.slice(0,i))||'home',id=i<0?undefined:h.slice(i+1);const p={...sent[name],...(id&&{id})};delete sent[name];open(name,p);}

const game={go,hero,shape,paint,scene,image,get calm(){return calmly.matches;},rules:null,today:()=>'',where:n=>n};
window.SwoleGame=game;
(async()=>{try{
  Frames.letters(await(await fetch('kit/letters.json')).json());
  await window.SwoleSetup?.(game);window.SwoleSound?.(game);await window.SwoleAdmin?.(game);
  addEventListener('hashchange',route);route();
}catch(e){console.error(e);first.textContent='The game did not load. Reload the page to try again.';}})();
}
