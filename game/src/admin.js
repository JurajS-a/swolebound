/* Test version only: the test tools, opened with a button in the settings. They cover the game until something is chosen, and jump to any day, hero, boss, muscle stage and screen, and unlocks all gear. */
{
const KEY='swolebound-test-panel',CSS=`
@font-face{font-family:GrenzeUI;src:url(game/grenze-600.woff) format('woff');font-weight:600}
#panel{position:fixed;inset:0;z-index:9;font:600 17px/1.2 GrenzeUI,Georgia,serif;color:#f6ead2;background:#191824;display:flex;flex-direction:column}
#panel button{font:inherit;color:inherit;background:#2c2e3c;border:2px solid #3a1c1c;min-height:40px;padding:4px 11px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#panel button:focus-visible{outline:2px solid #fff6dc;outline-offset:1px}
#panel button[aria-pressed=true]{background:#7a1b2b;border-color:#f0c868;color:#fff6dc}
#panel button:disabled{opacity:.4}
#panel[hidden]{display:none}
#panel .bar{border-bottom:2px solid #7c4a22;display:flex;align-items:center;gap:8px;height:46px;padding:0 6px 0 12px;flex:none}
#panel .bar b{flex:1;color:#f0c868;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .bar button{min-height:36px}
#panel .body{overflow-y:auto;overscroll-behavior:contain;padding:4px 12px 14px;max-width:560px;width:100%;margin:0 auto}
#panel .row{padding-top:12px}
#panel .row>span{display:block;color:#c4a298;margin-bottom:5px}
#panel .row div{display:flex;flex-wrap:wrap;gap:5px}
#panel .go button{background:#7a1b2b;color:#fff6dc;border-color:#3c0e1c}`;
const HERO={cls:'knight',sex:'male',type:'grinding',day:1,levels:'real',boss:null,rest:false,goal:'met',all:true,scheme:null};
window.SwoleAdmin=async game=>{
  let o={...HERO};try{o={...o,...JSON.parse(game.box.get(KEY)||'{}')};}catch{}
  const keep=()=>game.box.set(KEY,JSON.stringify(o)),st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  const el=document.createElement('div');el.id='panel';el.setAttribute('role','region');el.setAttribute('aria-label','Test tools');document.body.append(el);let open=false,busy=false;
  const name=id=>Rules.BOSSES.find(b=>b.id===id)?.name||id;
  // builds a week in exactly this situation and shows it
  const jump=async(screen,extra)=>{if(busy)return;busy=true;try{keep();const mine=game.bosses.filter(id=>Rules.BOSSES.find(b=>b.id===id)?.cls===o.cls);if(!mine.includes(o.boss))o.boss=mine[0]||null;
      await game.demo.situation({cls:o.cls,type:o.type,day:o.day,boss:o.boss||undefined,hero:{cls:o.cls,sex:o.sex,...Outfit.START[o.cls],col:undefined,scheme:o.scheme||Outfit.SCHEME[o.cls]},...(o.levels!=='real'&&{levels:Object.fromEntries(PixelChar.MUSCLES.map(k=>[k,+o.levels]))}),rest:o.rest,goal:o.goal,...extra});
      game.rules.unlockAll?.(o.all);if(screen==='fight'&&!game.rules.state().week?.fight.ready)game.rules.rest(true);game.rules.seen();const w=game.rules.state().week;game.go(screen,screen==='fight'?{weekId:w.id}:undefined);}catch(e){console.error(e);note='That did not work: '+(e.message||e);}busy=false;draw();};
  let note='';
  const ROWS=()=>[
    ['Open',[['Main screen',()=>show('home')],['Intro',()=>show('intro',{from:'home'})],['Settings',()=>show('settings')],['First battle',async()=>{await jump('day');const s=game.rules.state();show('fight',{week:game.rules.lastDays(s.week.hero),replay:true,next:'day'});}],['Hero creation',async()=>{await game.demo.situation({week:false});game.rules.unlockAll?.(o.all);show('create');}],['Today',()=>show('day')],['Try on gear',()=>show('wardrobe',{from:'day'})],['Achievements',()=>show('achievements',{from:'home'})],['Past battles',()=>show('past')]].map(([t,f])=>[t,f])],
    ['Hero',[...['knight','pirate','elf'].map(c=>[c[0].toUpperCase()+c.slice(1),()=>{o.cls=c;jump('day');},o.cls===c]),['Man',()=>{o.sex='male';jump('day');},o.sex==='male'],['Woman',()=>{o.sex='female';jump('day');},o.sex==='female']]],
    ['Day',[...[1,2,3,4,5,6,7].map(d=>[d===7?'7, boss':String(d),()=>{o.day=d;o.rest=false;jump('day');},o.day===d&&!o.rest]),['Rest day',()=>{o.rest=!o.rest;if(o.day===7)o.day=6;jump('day');},o.rest]]],
    ['Muscles',[['As trained',()=>{o.levels='real';jump('day');},o.levels==='real'],...['Untrained','Buff','Extremely buff','Absurd'].map((t,i)=>[t,()=>{o.levels=String(i);jump('day');},o.levels===String(i)])]],
    ['Colors',[['Usual',()=>{o.scheme=null;jump('day');},!o.scheme],...Object.entries(Outfit.SCHEMES).filter(([k,q])=>q.legendary||q.mythic||['emerald','obsidian'].includes(k)).map(([k,q])=>[q.name,()=>{o.scheme=k;jump('day');},o.scheme===k])]],
    ['Week',['chill','grinding','beast'].map(t=>[Frames.GLOW[t].name,()=>{o.type=t;jump('day');},o.type===t])],
    ['Fight a boss',game.bosses.map(id=>[name(id),()=>{const b=Rules.BOSSES.find(b=>b.id===id);o.cls=b.cls;o.boss=id;o.day=7;o.rest=false;jump('fight');},o.boss===id&&o.day===7])],
    ['Fight ends with',[['A win',()=>{o.goal='met';if(o.day===7)jump('fight');else keep(),draw();},o.goal==='met'],['A loss',()=>{o.goal='missed';if(o.day===7)jump('fight');else keep(),draw();},o.goal==='missed']]],
    ['Gear',[['Everything unlocked',()=>{o.all=true;keep();game.rules.unlockAll?.(true);game.go(location.hash.slice(1)||'home');draw();},o.all],['Only what was earned',()=>{o.all=false;keep();game.rules.unlockAll?.(false);game.go(location.hash.slice(1)||'home');draw();},!o.all]]],
    ['Save',[['Start from zero',async()=>{await game.demo.wipe();o={...HERO};keep();note='';show('home');}]]]];
  function show(s,p){open=false;game.go(s,p);draw();}
  function draw(){const scroll=el.querySelector('.body')?.scrollTop||0;el.hidden=!open&&!note;el.replaceChildren();const bar=document.createElement('div');bar.className='bar';const b=document.createElement('b');b.textContent=note||'Test tools';const t=document.createElement('button');t.textContent='Close';t.onclick=()=>{open=false;note='';draw();};
    const nx=document.createElement('button');nx.textContent='Next day';nx.onclick=()=>{open=false;if(o.day<7){o.day++;o.rest=false;jump('day');}else{o.day=1;jump('day');}};bar.append(b,nx,t);el.append(bar);
    if(open){const body=document.createElement('div');body.className='body';for(const[title,list]of ROWS()){const r=document.createElement('div');r.className='row';const s=document.createElement('span');s.textContent=title;const d=document.createElement('div');
        for(const[text,f,on]of list){const q=document.createElement('button');q.textContent=text;if(on!==undefined)q.setAttribute('aria-pressed',!!on);q.onclick=async()=>{if(title!=='Gear'&&title!=='Fight ends with')open=false;await f();};d.append(q);}
        r.append(s,d);body.append(r);}el.append(body);body.scrollTop=scroll;}}
  game.rules.unlockAll?.(o.all);draw();window.SwoleGame.tools=()=>{open=true;note='';draw();el.querySelector('button').focus({preventScroll:true});};window.SwoleGame.restart=async()=>{if(busy)return;busy=true;const to=await game.demo.restart();Object.assign(o,{day:1,rest:false,levels:'real'});keep();busy=false;draw();game.go(to);};window.SwoleTestJump=(q,s='day')=>{Object.assign(o,q);return jump(s);};
};
}
