// ---------------------------------------------------------------- the movements, picture by picture
// frames = pictures to draw, ms = how long each stays, loop = play again from loopFrom, hit = picture in which the blow lands
const mix2=(a,b)=>Object.assign({},a,b);
const OPEN={root:[0,-.9,0],turn:26,look:[2,8,0],spi:[4,0,0],che:[4,-10,0],footR:[-1.5,0,.7,-18],footL:[1.3,0,-.3,14]};
const READY={
  knight:mix2(OPEN,{armR:{u:[-.55,-.82,.20],f:[.50,-.02,.88]},armL:{u:[.55,-.75,.35],f:[.55,.35,.60]},wep:{d:[.84,.46,.30],e:[.46,-.84,.1]},shl:[.62,.05,.80]}),
  pirate:mix2(OPEN,{turn:30,armR:{u:[-.62,-.78,.10],f:[.52,-.12,.85]},armL:{u:[.45,-.85,-.30],f:[.80,.35,.30]},wep:{d:[.88,.40,.28],e:[.40,-.88,.1]}}),
  elf:mix2(OPEN,{armL:{u:[.62,-.72,.30],f:[.72,-.05,.70]},armR:{u:[-.62,-.75,.15],f:[.62,-.25,.75]},wep:{on:'L',d:[-.18,.95,.1],e:[-.9,-.15,.35]}})};
const bobs=(p,l)=>l.map(k=>mix2(p,{bob:k,sway:(p.sway||0)+k*2.5}));
const slash=r=>[
  mix2(r,{root:[-.3,-1.2,0],che:[6,-24,0],armR:{u:[-.80,-.35,-.35],f:[-.25,.75,.40]},wep:{d:[-.75,.62,-.1],e:[.6,.75,0]},sway:4}),
  mix2(r,{root:[-.7,-1.3,0],turn:18,che:[-4,-30,4],armR:{u:[-.70,.55,-.35],f:[-.30,.92,.15]},wep:{d:[-.95,-.10,-.3],e:[-.1,1,0]},armL:{u:[.75,-.30,.40],f:[.70,.35,.55]},sway:6,pet:[-.7,1.3,0],face:'yell'}),
  mix2(r,{root:[.9,-1.7,0],turn:44,look:[6,8,0],che:[14,16,0],footL:[2.9,0,-.3,16],armR:{u:[.30,.55,.75],f:[.85,.40,.40]},wep:{d:[.80,.60,.2],e:[.6,-.8,0]},armL:{u:[.10,-.85,-.45],f:[.35,-.60,.40]},sway:20,pet:[-2.2,2.2,0],arc:[-.60,.80,-.2],via:[.1,1,.1],face:'yell'}),
  mix2(r,{root:[1.5,-2.3,0],turn:52,look:[10,0,0],spi:[12,0,0],che:[16,10,0],footL:[3.3,0,-.3,16],armR:{u:[.60,-.25,.75],f:[.88,-.35,.30]},wep:{d:[.90,-.42,.2],e:[-.42,-.9,0]},armL:{u:[-.25,-.80,-.55],f:[.05,-.75,.35]},sway:26,pet:[-2.4,2.4,0],arc:[.35,.93,.1],face:'yell'}),
  mix2(r,{root:[1.5,-2.4,0],turn:54,look:[12,-2,0],spi:[14,0,0],che:[18,14,0],footL:[3.3,0,-.3,16],armR:{u:[.55,-.65,.55],f:[.55,-.75,.35]},wep:{d:[.30,-.93,.2],e:[-.93,-.3,0]},armL:{u:[-.35,-.80,-.45],f:[-.05,-.70,.45]},sway:18,pet:[-2.0,1.8,0],arc:[.85,.30,.2],via:[.8,-.5,.2]}),
  mix2(r,{root:[.9,-1.9,0],turn:42,spi:[10,0,0],che:[12,14,0],footL:[2.6,0,-.3,16],armR:{u:[.15,-.90,.40],f:[.60,-.40,.70]},wep:{d:[.80,-.25,.3],e:[-.2,-.9,0]},sway:8,pet:[-.9,.8,0]}),
  mix2(r,{root:[.3,-1.2,0],turn:32,footL:[1.8,0,-.3,14],armR:{u:[-.30,-.90,.35],f:[.50,.0,.85]},wep:{d:[.75,.55,.25],e:[.6,-.75,.1]},sway:3})];
const CLASSP={
  knight:r=>({attack:[r].concat(slash(r)),
    attack2:[ // thrust
      mix2(r,{root:[-.8,-1.5,0],turn:20,che:[4,-34,0],armR:{u:[-.80,-.45,-.45],f:[.55,-.20,.80]},wep:{d:[.95,.12,.2],e:[0,-1,0]},sway:5}),
      mix2(r,{root:[1.4,-2.2,0],turn:48,look:[4,4,0],che:[10,10,0],spi:[10,0,0],footL:[3.4,0,-.3,16],armR:{u:[.72,-.10,.70],f:[.96,.02,.25]},wep:{d:[.99,.04,.1],e:[0,-1,0]},armL:{u:[-.35,-.75,-.45],f:[-.10,-.55,.50]},sway:28,face:'yell'}),
      mix2(r,{root:[1.6,-2.3,0],turn:50,look:[4,2,0],che:[10,13,0],spi:[10,0,0],footL:[3.4,0,-.3,16],armR:{u:[.78,-.06,.62],f:[.97,.04,.2]},wep:{d:[.99,.06,.1],e:[0,-1,0]},armL:{u:[-.35,-.75,-.45],f:[-.10,-.55,.50]},sway:18,face:'yell'}),
      mix2(r,{root:[.6,-1.5,0],turn:36,footL:[2.2,0,-.3,15],armR:{u:[-.10,-.90,.45],f:[.62,-.05,.75]},wep:{d:[.85,.45,.25],e:[.45,-.85,.1]},sway:6})]}),
  elf:r=>{const nock=mix2(r,{root:[-.1,-1,0],turn:10,che:[0,-6,0],look:[0,14,0],armL:{u:[.90,-.35,.30],f:[.94,.10,.32]},wep:{on:'L',d:[-.06,.99,0],e:[-.99,-.06,.1]}});
    const aim=mix2(nock,{turn:-4,root:[-.35,-1.1,0],che:[-3,-8,0],footL:[1.9,0,-.3,24],armL:{u:[.96,.10,.22],f:[.98,.12,.12]},armR:{u:[-.92,.12,.36],f:[.70,.14,.70]},wep:{on:'L',d:[-.12,.99,0],e:[-.99,-.12,0]},pull:1,arrow:true});
    const rel=mix2(aim,{armR:{u:[-.95,.05,-.05],f:[-.30,.40,.55]},pull:0,arrow:0});
    return{attack:[r,mix2(nock,{armR:{u:[-.72,.35,-.20],f:[-.05,.88,-.35]},look:[-2,8,0]}),
      mix2(nock,{armR:{u:[.15,-.72,.65],f:[.92,.32,.30]},arrow:true,pull:1}),
      mix2(aim,{armR:{u:[-.55,-.30,.70],f:[.86,.36,.36]}}),aim,
      mix2(rel,{arrow:1.2,face:'yell'}),mix2(rel,{armR:{u:[-.92,-.15,-.15],f:[-.55,.10,.55]},wep:{on:'L',d:[.18,.98,0],e:[-.98,.18,0]}}),
      mix2(nock,{armR:{u:[-.62,-.70,.20],f:[.35,-.20,.85]}})],
    attack2:[ // jump shot
      mix2(aim,{root:[0,-2.6,0],turn:0,arrow:true,armR:{u:[-.35,-.55,.70],f:[.80,.35,.45]},sway:4}),
      mix2(aim,{free:1,root:[.2,2.4,0],footL:[1.2,1.7,.2,24,30],footR:[-1.3,2.6,-.5,-18,45],kneeL:[.7,0,.8],sway:-14,look:[6,14,0],armL:{u:[.96,-.10,.22],f:[.98,-.12,.12]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]}}),
      mix2(rel,{free:1,root:[.1,2.5,0],footL:[1.2,1.8,.2,24,30],footR:[-1.4,2.8,-.5,-18,45],kneeL:[.7,0,.8],sway:-16,look:[6,14,0],armL:{u:[.96,-.10,.22],f:[.98,-.12,.12]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]},arrow:1.2,face:'yell'}),
      mix2(rel,{root:[0,-2.3,0],spi:[10,0,0],sway:18})]};},
  pirate:r=>({attack:[r].concat(slash(r)),
    attack2:[ // rising backhand
      mix2(r,{root:[.1,-2,0],turn:46,che:[14,22,0],spi:[8,0,0],armR:{u:[.45,-.75,.50],f:[.20,-.85,.50]},wep:{d:[.35,-.90,.2],e:[.9,.35,0]},sway:4}),
      mix2(r,{root:[1.2,-1.6,0],turn:34,che:[4,4,0],footL:[2.8,0,-.3,16],armR:{u:[.40,-.20,.88],f:[.90,.15,.40]},wep:{d:[.97,.10,.2],e:[-.1,.97,0]},armL:{u:[.20,-.80,-.55],f:[.30,-.55,.50]},sway:20,pet:[-2.2,2.2,0],arc:[.35,-.93,.2],via:[.8,-.5,.2],face:'yell'}),
      mix2(r,{root:[.9,-1.1,0],turn:12,che:[-6,-22,0],footL:[2.8,0,-.3,16],armR:{u:[-.35,.70,.50],f:[-.10,.95,.25]},wep:{d:[-.25,.95,.1],e:[-.95,-.25,0]},armL:{u:[.60,-.60,-.40],f:[.60,-.40,.55]},sway:-6,pet:[-.6,1.2,0],arc:[.93,.35,.2],via:[.5,.85,.2],face:'yell'}),
      mix2(r,{root:[.4,-1.1,0],footL:[1.9,0,-.3,15],armR:{u:[-.62,-.30,.45],f:[.10,.80,.55]},wep:{d:[.15,.97,.2],e:[-.95,.15,0]},sway:4})]})};
const HURT=r=>[mix2(r,{root:[-1.3,-1.0,0],turn:14,spi:[-10,0,0],che:[-14,-18,4],look:[-12,4,8],armR:{u:[-.80,-.45,.20],f:[-.45,.35,.75]},armL:{u:[.85,-.30,.25],f:[.55,.60,.50]},sway:-6,face:'pain'}),
  mix2(r,{root:[-.8,-1.5,0],turn:22,spi:[10,0,0],che:[10,-6,0],look:[14,8,4],armR:{u:[-.60,-.75,.25],f:[.15,.05,.95]},sway:10,face:'pain'})];
const BLOCK={knight:{root:[-.5,-1.8,0],turn:34,look:[6,2,0],spi:[8,0,0],armL:{u:[.55,-.25,.75],f:[.30,.85,.35]},shl:[.75,.05,.65],armR:{u:[-.45,-.30,.80],f:[.62,.66,.40]},wep:{d:[.62,.62,.35],e:[.6,-.6,0]},face:'pain'},
  pirate:{root:[-.5,-1.8,0],turn:30,look:[6,4,0],spi:[8,0,0],armR:{u:[.05,.10,.95],f:[.42,.85,.25]},wep:{d:[.45,.80,.1],e:[.9,-.4,0]},armL:{u:[.30,-.60,.60],f:[-.20,.80,.55]},face:'pain'},
  elf:{root:[-.6,-1.8,0],turn:20,look:[6,10,0],spi:[8,0,0],armL:{u:[.70,-.15,.65],f:[.60,.60,.45]},wep:{on:'L',d:[-.30,.95,0],e:[-.95,-.30,0]},armR:{u:[-.30,-.50,.75],f:[.70,.60,.40]},face:'pain'}};
const WIN=(c,r)=>{const L=c==='elf',flex={u:[.92,.12,.15],f:[-.10,.98,.05]},base={turn:-6,root:[0,-.25,0],look:[-4,6,0],spi:[-3,0,0],che:[-5,0,0],footR:[-.9,0,.1,-12],footL:[.9,0,.1,12]};
  const up=L?mix2(base,{armL:{u:[.62,.76,.15],f:[.25,.96,.08]},wep:{on:'L',d:[-.30,.95,0],e:[-.95,-.30,.05]},armR:{u:[-.92,.12,.15],f:[.10,.98,.05]},face:'grin'})
    :mix2(base,{armR:{u:[-.62,.76,.12],f:[-.20,.97,.06]},wep:{d:[-.14,.98,.1],e:[.93,.1,-.36]},armL:flex,shl:c==='knight'?[.3,.1,.95]:undefined,pet:[-.35,.35,1.0],face:'grin'});
  return[mix2(r,{root:[0,-1.7,0],turn:8,spi:[8,0,0],look:[10,8,0]}),mix2(up,{root:[0,-.6,0],bob:0,sway:-8,face:'yell'}),up,mix2(up,{bob:1,sway:3}),mix2(up,{bob:2,sway:4})];};
// victory poses, won with quests: same rhythm as 'win' (wind up, shout, then hold and breathe); picture 2 is the still
const VICTORY=[['win_biceps','Double biceps'],['win_lats','Lat spread'],['win_crab','Most muscular'],['win_chest','Side chest'],['win_back','Back flex'],['win_abs','Abs and legs'],['win_press','Overhead press'],['win_bolt','Lightning bolt']].map(([id,name])=>({id,name}));
const FLEX=(n,c,r)=>{
  const wide={root:[0,-.2,0],footR:[-.4,0,.1,-14],footL:[.4,0,.1,14],plant:[4.9,-.8],hold:1,pet:[-.1,.2,.3]};
  const P={
    win_biceps:mix2(wide,{turn:-12,look:[-3,8,0],che:[-6,0,0],armR:{u:[-.97,.16,.10],f:[.14,.98,.06]},armL:{u:[.97,.16,.10],f:[-.14,.98,.06]},face:'grin'}),
    win_lats:mix2(wide,{turn:-14,look:[-4,8,0],che:[-8,0,0],armR:{u:[-.86,-.44,.12],f:[.62,-.52,.50]},armL:{u:[.86,-.44,.12],f:[-.62,-.52,.50]}}),
    win_crab:mix2(wide,{turn:-10,root:[0,-1.1,0],spi:[10,0,0],che:[16,0,0],look:[4,8,0],footR:[-.8,0,.2,-16],footL:[.8,0,.2,16],armR:{u:[-.86,-.22,.44],f:[.93,-.28,.24]},armL:{u:[.86,-.22,.44],f:[-.93,-.28,.24]},sway:14,face:'yell'}),
    win_chest:mix2(wide,{turn:36,root:[-.1,-.7,0],che:[-6,-14,0],look:[-2,4,0],footR:[-.5,0,.3,-4],footL:[1.0,.5,.4,4,28],armR:{u:[-.42,-.86,.22],f:[.95,.22,.22]},armL:{u:[.62,-.70,.30],f:[-.72,.34,.60]},plant:[-5.0,-.4],face:'grin'}),
    win_back:mix2(wide,{turn:176,root:[0,-.4,0],che:[-6,0,0],look:[0,166,0],armR:{u:[.97,.18,.0],f:[-.12,.98,-.1]},armL:{u:[-.97,.18,.0],f:[.12,.98,-.1]},bare:1}),
    win_abs:mix2(wide,{turn:-8,root:[-.2,-.5,0],spi:[4,0,0],che:[8,0,0],look:[4,10,0],footR:[-.7,0,-.2,-14],footL:[.9,.35,1.3,8,18],armR:{u:[-.72,.66,.05],f:[.74,.55,-.38]},armL:{u:[.72,.66,.05],f:[-.74,.55,-.38]},face:'grin'}),
    win_press:mix2(wide,{turn:-16,root:[0,-.9,0],look:[-6,10,0],che:[-6,0,0],footR:[-.8,0,.1,-18],footL:[.8,0,.1,18],armR:{u:[-.72,.68,.10],f:[-.05,.99,.12]},armL:{u:[.72,.68,.10],f:[.05,.99,.12]},plant:0,wep:{d:[1,.02,.02],e:[0,.95,.3]},both:1,face:'yell'}),
    win_bolt:mix2(wide,{turn:4,root:[-.7,-1.3,0],pel:[0,0,6],spi:[0,0,6],che:[-4,-6,6],look:[-8,6,6],footR:[-1.1,0,.1,-24],footL:[1.5,0,-.1,22],armL:{u:[.86,.48,.14],f:[.88,.46,.10]},armR:{u:[-.90,.02,.30],f:[.72,.62,.30]},plant:[-5.2,-.6],face:'grin'})};
  const p=P[n];if(!p)return null;if(c==='pirate'&&n==='win_press'){p.armR={u:[-.68,.72,.10],f:[.34,.93,.12]};p.armL={u:[.68,.72,.10],f:[-.34,.93,.12]};} // the cutlass is shorter
  const dip=mix2(p,{root:va(p.root,[0,-1.0,0]),look:[(p.look[0]||0)+12,p.look[1],0],face:undefined});if(n!=='win_back'&&n!=='win_press'){dip.armR={u:[-.55,-.80,.30],f:[.20,-.55,.80]};dip.armL={u:[.55,-.80,.30],f:[-.20,-.55,.80]};}
  if(n==='win_press'){dip.armR={u:[-.75,-.55,.35],f:[-.02,.96,.28]};dip.armL={u:[.75,-.55,.35],f:[.02,.96,.28]};}
  if(n==='win_back'){dip.armR={u:[.6,-.75,.1],f:[.2,-.8,-.4]};dip.armL={u:[-.6,-.75,.1],f:[-.2,-.8,-.4]};}
  return[dip,mix2(p,{root:va(p.root,[0,-.35,0]),sway:(p.sway||0)-4,face:'yell'}),p,mix2(p,{bob:1,sway:(p.sway||0)+3}),mix2(p,{bob:2,sway:(p.sway||0)+4})];};
const LOSE=(c,r)=>{const L=c==='elf',kn={turn:30,root:[-.2,-4.9,0],spi:[14,0,0],che:[16,0,0],look:[34,2,0],footL:[1.5,0,-.2,10],footR:[-3.3,.9,-1.2,-6,62],kneeR:[-.1,-.6,.9],armL:{u:[.55,-.70,.45],f:[.10,-.88,.42]},face:'shut',sway:8};
  const rest=L?mix2(kn,{armL:{u:[.62,-.55,.55],f:[.35,-.10,.92]},wep:{on:'L',d:[.10,.99,0],e:[-.99,.1,0]},armR:{u:[-.35,-.90,.20],f:[.25,-.90,.35]}}):mix2(kn,{armR:{u:[-.15,-.42,.90],f:[.30,.30,.90]},wep:{d:[-.05,-.99,-.05],e:[.99,-.05,0]},shl:c==='knight'?[.5,.35,.8]:undefined});
  return[HURT(r)[0],mix2(rest,{root:[-.5,-2.6,0],footR:[-2.2,.3,-.6,-8,25],kneeR:undefined,look:[18,6,0],face:'pain',sway:4}),rest,mix2(rest,{bob:1})];};
const SEAT={elf:{seat:5.9,x:205,y:342},knight:{seat:4.1,x:205,y:343},pirate:{seat:4.9,x:227,y:342}}; // seat height, and where the feet point belongs in the rest camps
const SIT=(c,r)=>{const e=c==='elf',p={turn:-14,free:1,seat:SEAT[c].seat,pel:[-6,0,0],spi:[8,0,0],che:[8,0,0],look:[8,4,0],footL:[.55,e?.7:0,3.1,10,e?12:0],footR:[-.35,e?.5:0,3.3,-14,e?14:0],kneeL:[.42,.6,.7],kneeR:[-.42,.6,.7],armL:{u:[.42,-.88,.25],f:[-.12,-.42,.90]},armR:{u:[-.42,-.88,.28],f:[.22,-.40,.90]},nowep:1,sway:3};
  return[p,mix2(p,{bob:1}),mix2(p,{bob:1,look:[14,4,0],face:'shut'}),mix2(p,{look:[4,10,0]})];};
const CLIPS={
  idle:{frames:5,ms:[340,220,340,220,120],play:[0,1,2,3,0,1,2,3,4],loop:true},
  ready:{frames:4,ms:[200,140,200,140],loop:true},
  attack:{frames:8,ms:[80,90,150,70,120,100,90,90],loop:false,hit:4},
  attack2:{frames:4,ms:[170,90,130,120],loop:false,hit:1},
  hit:{frames:2,ms:[130,170],loop:false},
  block:{frames:1,ms:[300],loop:false},
  win:{frames:5,ms:[160,120,360,240,360],loop:true,loopFrom:2},
  lose:{frames:4,ms:[170,170,520,520],loop:true,loopFrom:2},
  sit:{frames:4,ms:[620,520,420,620],loop:true,at:SEAT}};
for(const v of VICTORY)CLIPS[v.id]=Object.assign({},CLIPS.win);
for(const k in CLIPS){const c=CLIPS[k];c.still=c.loopFrom||0;c.fps=Math.round(1000*c.frames/c.ms.reduce((a,b)=>a+b,0));c.loopFrom=c.loopFrom||0;c.play=c.play||c.ms.map((_,i)=>i);}
CLIPS.arrow={frames:1,ms:[100],fps:10,loop:true,loopFrom:0,play:[0]};
// clip(name, class): the numbers for one class. The elf's arrow leaves in picture 'shot' at 'from' (from the feet point, at px 6.35)
const clip=(k,c)=>Object.assign({},CLIPS[k],c==='elf'&&k==='attack'?{hit:5,shot:5,from:[48,-83]}:c==='elf'&&k==='attack2'?{hit:2,shot:2,from:[48,-93]}:{});
// frameAt(name, ms since the start): {frame, done}; done = a clip that does not loop has played to its end
function frameAt(k,t){const c=CLIPS[k],P=c.play,M=P.map(i=>c.ms[i]),sum=a=>a.reduce((x,y)=>x+y,0),all=sum(M),head=sum(M.slice(0,c.loopFrom));
  if(t>=all){if(!c.loop)return{frame:P[P.length-1],done:true};t=head+(t-head)%(all-head);}let i=0;while(i<P.length-1&&t>=M[i]){t-=M[i];i++;}return{frame:P[i],done:false};}
const SIZE={px:6.35,W:240,H:200}; // room for raised weapons at game size
function poseOf(o){
  const c=o.cls==='elf'?'elf':o.kit&&o.sword===false&&o.cls!=='knight'?'pirate':o.cls==='pirate'?'pirate':'knight',r=READY[c],n=o.pose;if(typeof n==='object')return n;if(n==='arrow')return{only:24,arrow:true,wep:{d:[0,1,0]}};
  const st={},L=n==='idle'?[st,mix2(st,{bob:1,sway:2}),mix2(st,{bob:2,sway:4}),mix2(st,{bob:1,sway:3}),mix2(st,{face:'shut'})]:n==='ready'?bobs(r,[0,1,2,1]):n==='hit'?HURT(r):n==='block'?[mix2(r,BLOCK[c])]:n==='win'?WIN(c,r):n==='lose'?LOSE(c,r):n==='sit'?SIT(c,r):n.startsWith('win_')?FLEX(n,c,r).map(q=>q.plant&&o.plant===false?mix2(q,{nowep:1,plant:0}):q):CLASSP[c](r)[n];
  if(!L)throw Error('no pose called '+n);return L[Math.max(0,Math.min(L.length-1,o.frame|0))];}
// the figure is built once per hero and look, then only bent for every picture
let kept=[];
function meshFor(b,o){const key=JSON.stringify(o,(k,v)=>k==='pose'||k==='frame'||k==='kit'||k==='ramps'||k==='W'||k==='H'||k==='dx'||k==='dy'||k==='yaw'?undefined:v)+(o.key||''),f=kept.find(e=>e.b===b&&e.key===key&&(e.kit===o.kit));
  if(f)return f.m;const m=buildMesh(b,o.sex,o.levels,o);kept.unshift({b,key,kit:o.kit,m});kept.length=Math.min(kept.length,3);return m;}
