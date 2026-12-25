/* Clothing for the three classes: what you can pick, and how each piece is built on the character's body.
   Used by the hero worker (browser) and by the test sheets (node). Needs pixelchar.js made by build/hook.py. */
(function(root){
'use strict';
const PI=Math.PI,mn=Math.min,mx=Math.max;
const HAIR=['blond','copper','brown','black','silver'],CLOTH=['red','blue','green','ochre','bone','black'];
// c: which colours the piece offers
const ITEMS={
  elf:{
    head:[['long','Long hair','hair'],['tied','Ponytail','hair'],['braid','Braid','hair'],['leaves','Leaf crown','hair'],['antlers','Antlers','hair'],['stag','Stag skull','cloth','legendary'],['moon','Moon crown','hair','legendary'],['hood','Ranger hood','cloth','earned'],['bark','Bark mask','cloth'],['fox','Fox mask','cloth','earned'],['phoenix','Phoenix mask','cloth','legendary'],['forest','Forest king','hair','legendary'],['crystal','Crystal crown','hair','legendary']],
    shorts:[['panel','Ranger cloth','cloth'],['leafskirt','Leaf skirt','cloth'],['plain','Plain shorts','cloth'],['feathers','Feather skirt','cloth','earned'],['petals','Flower skirt','cloth','earned']],
    shoes:[['tall','Tall boots','cloth'],['sandals','Laced sandals','cloth'],['low','Soft shoes','cloth'],['vines','Living vines','cloth','earned'],['fur','Fur boots','cloth','earned']],
    extra:[['cape','Cloak','cloth'],['quiver','Quiver','cloth'],['beads','Necklace','cloth'],['none','None',null],['moth','Moth wings','cloth','earned'],['owl','Owl','cloth','earned']]},
  knight:{
    head:[['greathelm','Great helm','cloth'],['wings','Wing helm','hair'],['crown','Crown','hair'],['short','Short hair','hair'],['long','Long hair','hair'],['dragon','Dragon helm','cloth','legendary'],['sun','Sun helm','hair','legendary'],['laurel','Gold laurel','hair','earned'],['horned','Horned helm','cloth'],['skull','Skull helm','cloth','earned'],['lion','Lion helm','cloth','legendary'],['king','King\'s helm','cloth','legendary'],['inferno','Burning helm','cloth','legendary']],
    shorts:[['panel','Tabard','cloth'],['plates','Plate skirt','cloth'],['plain','Plain shorts','cloth'],['scales','Dragon scales','cloth','earned'],['champion','Champion belt','cloth','earned']],
    shoes:[['greaves','Steel greaves','cloth'],['tall','Riding boots','cloth'],['low','Low boots','cloth'],['spiked','Spiked greaves','cloth','earned'],['winged','Winged boots','cloth','earned']],
    extra:[['cape','Cape','cloth'],['shield','Shield','cloth'],['scarf','Scarf','cloth'],['none','None',null],['pauldrons','Pauldrons','cloth','earned'],['pelt','Wolf pelt','cloth','earned']]},
  pirate:{
    head:[['tricorn','Tricorn','cloth'],['bandana','Bandana','cloth'],['captain','Skull hat','cloth'],['short','Short hair','hair'],['long','Long hair','hair'],['octopus','Octopus','cloth','legendary'],['ghost','Ghost captain','cloth','legendary'],['plumed','Plumed hat','cloth','earned'],['diver','Diving helmet','cloth'],['shark','Shark helm','cloth','earned'],['coral','Coral crown','cloth','legendary'],['goldskull','Golden skull','cloth','legendary'],['angler','Anglerfish','cloth','legendary']],
    shorts:[['sash','Sash','cloth'],['striped','Striped shorts','cloth'],['ragged','Torn shorts','cloth'],['kraken','Kraken skirt','cloth','earned'],['chains','Gold chains','cloth','earned']],
    shoes:[['cuffed','Cuffed boots','cloth'],['buckle','Buckle shoes','cloth'],['bare','Barefoot',null],['peg','Peg leg','cloth','earned'],['sea','Sea boots','cloth','earned']],
    extra:[['parrot','Parrot','cloth'],['strap','Baldric','cloth'],['kerchief','Neck scarf','cloth'],['none','None',null],['anchor','Anchor','cloth','earned'],['epaulets','Epaulets','cloth','earned']]}};
const START={
  elf:{head:'long',shorts:'panel',shoes:'tall',extra:'cape',hair:'blond',col:{head:'green',shorts:'green',shoes:'ochre',extra:'green'},skin:'fair'},
  knight:{head:'greathelm',shorts:'panel',shoes:'greaves',extra:'cape',hair:'brown',col:{head:'red',shorts:'red',shoes:'ochre',extra:'red'},skin:'fair'},
  pirate:{head:'tricorn',shorts:'striped',shoes:'cuffed',extra:'parrot',hair:'black',col:{head:'black',shorts:'red',shoes:'black',extra:'green'},skin:'tan'}};
const SUIT={bandana:'red',tricorn:'black',captain:'black',buckle:'black',shield:'blue',parrot:'green',strap:'red',kerchief:'red',scarf:'red',beads:'red',leafskirt:'green'};
// headgear that hides the whole face; those marked 'hair' let long hair fall out at the back
const CLOSED=['greathelm','bark','fox','phoenix','forest','crystal','horned','skull','lion','king','inferno','diver','shark','coral','goldskull','angler'],FLOWS=['forest','crystal','phoenix'];
// colours of their own that no scheme changes: fire, black iron, ice, coral and fox fur
const OWN={fire:['#3c0a10','#8c1c14','#d84c18','#f89428','#fcd450','#fffbd0'],iron:['#08070e','#15141f','#252532','#3c3d4e','#5e6274','#959cab'],ice:['#122450','#26589c','#3e98d0','#74d0ec','#bcf4f8','#ffffff'],coral:['#380c20','#7c1c34','#c43c48','#ec6c5c','#fca484','#ffdcc0'],fur:['#2c1018','#6c2c18','#b0501c','#e08030','#f4b060','#fce0a8']};
const LEATHER=['#1c1018','#35201f','#553428','#7a4e34','#a17147','#c49a66'];
const LEAF=['#10262e','#173a38','#22543e','#3c7440','#6a9844','#a8be54'];

// Marker colours: the renderer draws with these, the page swaps them for the real colours. So a new colour never needs a new drawing.
const SLOTS=['shorts','shoes','extra','head','hair','trim','steel','blade','brass','leather','wood','wrap','pants','leaf','bone','fire','iron','ice','coral','fur'];
const mark=(n,len)=>Array.from({length:len||6},(_,i)=>'#'+((n+1)*65536+0xfe00+i).toString(16).padStart(6,'0'));
// Colour schemes: one choice for the whole outfit. A legendary one also covers metal, leather and the weapon.
const GOLD=['#2b1520','#643420','#a4641f','#d89a30','#f4c850','#fdeb98','#fffbe0'],DIAMOND=['#142044','#2a5088','#4c94c4','#84cce0','#bcecf0','#ecfcf8','#ffffff'],PLATINUM=['#1f1c2a','#4a4656','#7e7a86','#b2aeb4','#dcd8d6','#f8f4ee','#ffffff'];
const GILT=['#33180c','#6c3c14','#ac7420','#e0ac3c','#f8dc7c','#fffbd8','#ffffff'],EMERALD=['#06241e','#0c4434','#127050','#1ca068','#54d088','#b0f4b8','#f4fff0'],OBSIDIAN=['#07060c','#110f1a','#1b1828','#2b2640','#4a4270','#a294d8','#f4ecff'],RUBY=['#240410','#540a1e','#90122c','#cc2038','#f45050','#ffa484','#fff0d0'];
// shine: light runs over it. legendary: gold frame. mythic: above legendary, its own frame, glow and sparks
const legend=(name,a,deep,edge,kind)=>({name,shine:true,...(kind||{legendary:true}),main:a.slice(0,6),bright:[0,1,2,3,3,4,6].map(i=>a[i]),deep,edge:edge.slice(0,6)});
const SCHEMES={
  red:{name:'Red',main:'red',trim:'bone',shoes:LEATHER},blue:{name:'Blue',main:'blue',trim:'bone',shoes:LEATHER},green:{name:'Green',main:'green',trim:'bone',shoes:LEATHER},
  bone:{name:'White',main:'bone',trim:'blue',shoes:LEATHER},black:{name:'Black',main:'black',trim:'bone',shoes:'black'},
  teal:{name:'Teal',main:['#0c2230','#144048','#1e6664','#309080','#5cb89c','#a4dcbc'],trim:'bone',shoes:LEATHER},orange:{name:'Orange',main:['#2c1018','#5c2018','#983c18','#d46820','#f49c40','#fcd488'],trim:'black',shoes:LEATHER},
  violet:{name:'Violet',main:['#180c2c','#301850','#502c80','#7c4cac','#a87cd0','#d8b8ec'],trim:'bone',shoes:'black'},pink:{name:'Pink',main:['#2c0c28','#5c1844','#9c2c64','#d85088','#f488ac','#fcc8d0'],trim:'bone',shoes:LEATHER},
  emerald:legend('Emerald',EMERALD,['#041410','#0a2820','#104034','#185c48','#2c8060','#5cac80'],GILT,{}),
  gold:legend('Gold',GOLD,['#140c14','#2a1a1c','#442a22','#64402a','#8a5c34','#b88a4c'],GOLD),
  diamond:legend('Diamond',DIAMOND,['#0c1230','#182450','#28407c','#3c64a4','#5c90c4','#94c4e0'],PLATINUM),
  platinum:legend('Platinum',PLATINUM,['#0e0d16','#1c1a26','#302d3c','#4a4656','#686474','#908c98'],PLATINUM),
  obsidian:legend('Obsidian',OBSIDIAN,['#050409','#0b0a12','#13111c','#1f1b2c','#322c48','#544c74'],['#1c0830','#401468','#7428b0','#ac50e8','#dc98ff','#fce8ff','#ffffff']),
  rubygold:{...legend('Ruby and gold',RUBY,['#1c0810','#38141a','#5c2420','#8c4024','#bc6c2c','#e8a848'],GILT,{mythic:true}),bright:GILT},
  multiversal:legend('Multiversal',['#0c0622','#1e0e48','#3c1c84','#6a34c4','#a868f0','#e0b8ff','#ffffff'],['#08041a','#120a30','#221450','#3a2078','#5834a4','#8c60d4'],['#04102c','#0a2c5c','#10609c','#20a4d8','#64e0f4','#c8fcff','#ffffff'],{mythic:true})};
// multiversal cloth is a sky that drifts: four ramps that melt into each other, with stars in the dark parts
const SKY=[['#0c0622','#1e0e48','#3c1c84','#6a34c4','#a868f0','#e0b8ff','#ffffff'],['#1a0424','#440a48','#84167c','#cc2ca4','#ff68c4','#ffc0e4','#ffffff'],['#200a1c','#58202c','#a04c2c','#e89038','#ffd060','#fff4b8','#ffffff'],['#04102c','#0a2c5c','#10609c','#20a4d8','#64e0f4','#c8fcff','#ffffff']].map(r=>r.map(x=>parseInt(x.slice(1),16))),DOT=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function sky(x,y,k,t,off){let n=(x*.030+y*.017+.55*Math.sin(y*.052+t*.07)+.45*Math.sin(x*.075-t*.05)+t*.022+off)%4;n=(n+4)%4;const i=Math.floor(n),h=(x*73856093^y*19349663)>>>0;
  if(!off&&k<4&&h%53===0&&(Math.floor(t)+h%29)%29<13)return 0xfff6ff;const f=mx(0,mn(1,(n-i-.25)*2));return SKY[f*16>DOT[(y&3)*4+(x&3)]+.5?(i+1)%4:i][k];}
// fire is never still: its bright and dark parts climb
const flicker=(k,x,y,t)=>k&&t?mx(1,mn(5,k+Math.round(1.1*Math.sin(y*.55+t*.9+Math.sin(x*.7)*1.3)))):k;
const SCHEME={elf:'green',knight:'red',pirate:'black'};
function palette(h,RAMPS){const C=RAMPS.cloth,own=m=>typeof m==='string'?C[m]:m,q=SCHEMES[h.scheme],fix={...OWN,hair:RAMPS.hair[h.hair],steel:RAMPS.steel,blade:RAMPS.blade,brass:RAMPS.brass,leather:RAMPS.leather,wood:RAMPS.wood,wrap:RAMPS.wrap,pants:RAMPS.pants,leaf:LEAF,bone:C.bone};
  if(q?.shine)return{...fix,shorts:q.main,shoes:q.main,extra:q.main,head:q.main,trim:q.deep,steel:q.bright,blade:q.bright,brass:q.edge,leather:q.deep,wood:q.main,wrap:q.deep,pants:q.deep,leaf:q.main,bone:q.edge};
  if(q)return{...fix,shorts:own(q.main),shoes:typeof q.shoes==='string'?C[q.shoes]:q.shoes,extra:own(h.extra==='parrot'&&typeof q.main==='string'?'green':q.main),head:own(q.main),trim:C[q.trim]};
  const c=h.col;return{...fix,shorts:C[c.shorts],shoes:c.shoes==='ochre'?LEATHER:C[c.shoes],extra:C[c.extra],head:C[c.head],trim:c.shorts==='bone'?C.blue:C.bone};}
// w and t (width of the picture, time in ticks) are only needed for schemes that move
function recolor(px,h,RAMPS,lift,w,t){w=w||Math.round(Math.sqrt(px.length/5));t=t||0;const cosmic=h.scheme==='multiversal'&&!lift,p=palette(h,RAMPS),L=SLOTS.map(s=>p[s].map(x=>parseInt(x.slice(1),16)));
  for(let i=0;i<px.length;i+=4)if(px[i+1]===254&&px[i]>0&&px[i]<=SLOTS.length&&px[i+2]<7){const r=L[px[i]-1],hot=lift&&px[i]!==5&&px[i]<16,k=px[i]===16?flicker(px[i+2],i/4%w,Math.floor(i/4/w),t):px[i+2]&&hot?px[i+2]+lift:px[i+2],v=cosmic&&px[i]!==5&&px[i]<16?sky(i/4%w,Math.floor(i/4/w),mn(6,px[i]===6||px[i]===10?mx(0,k-1):k),t,px[i]===7||px[i]===8||px[i]===9?2:0):r[Math.min(r.length-1,k)];if(lift&&!hot){px[i+3]=0;continue;}px[i]=v>>16;px[i+1]=v>>8&255;px[i+2]=v&255;}else if(lift)px[i+3]=0;return px;}
function marked(h,RAMPS,extra){RAMPS.hair.mark=mark(4);const o=options({...h,hair:'mark'},RAMPS,extra),r=o.ramps;
  r.cloth=mark(0);r.shoe=mark(1);r.plume=r.acc=mark(2);r.headc=mark(3);r.trim=mark(5);
  for(const k of['steel','blade','brass','leather','wood','wrap','pants','leaf','bone','fire','iron','ice','coral','fur'])r[k]=mark(SLOTS.indexOf(k),RAMPS[k]?.length);
  if(h.shorts==='plain')r.wrap=mark(0);return o;}
// what belongs to a piece, for its icon. t = material, p = place, b = heights of the body
function solo(h,slot,M){const id=h[slot],is=(...m)=>t=>m.includes(t);
  if(slot==='head'){const hair=ITEMS[h.cls].head.find(i=>i[0]===id)[2]==='hair'&&!['leaves','antlers','crown','wings','sun','moon','laurel'].includes(id);
    if(CLOSED.includes(id)&&id!=='greathelm')return(t,p,b)=>p[1]>b.bot-(id==='lion'||id==='diver'?1.2:.75)&&t!==M.skin&&t!==M.hair&&t!==M.shoe;
    return hair?(t,p,b)=>(t===M.hair&&p[1]>b.bot-1.5)||(t===M.skin&&p[1]>b.bot+.1)||(t===M.brass&&p[1]>b.bot):(t,p,b)=>p[1]>b.bot+(id==='greathelm'?-.6:id==='hood'?-1.6:id==='octopus'?-.35:.9)&&t!==M.skin&&t!==M.hair&&(t!==M.wood||['antlers','stag'].includes(id));}
  if(slot==='shorts')return(t,p,b)=>Math.abs(p[0])<2.05&&p[1]<b.hip+1.4&&p[1]>-4.6&&![M.skin,M.hair,M.shoe,M.acc,M.plume,M.blade].includes(t);
  if(slot==='shoes')return(t,p,b)=>p[1]<(id==='sandals'?-3.6:id==='sea'?-1:id==='peg'?-3:-4.2)&&(id==='bare'?p[1]<-5.6&&(t===M.skin||t===M.brass):[M.shoe,M.leather,M.wrap,M.steel,M.brass,M.leaf,M.bone,M.trim,M.wood].includes(t))&&p[0]>0;
  return{cape:(t,p,b)=>t===M.plume&&p[1]>-2.6,quiver:(t,p,b)=>p[2]<-.6&&p[1]>b.sh-3.2&&Math.abs(p[0])<2.2&&[M.leather,M.wood,M.plume].includes(t),
    beads:(t,p,b)=>p[1]>b.sh-2.4&&[M.acc,M.leather,M.brass].includes(t)&&Math.abs(p[0])<1.6&&p[1]<b.sh+1.6,
    shield:(t,p)=>p[0]>1.9&&p[2]>1.75&&[M.acc,M.steel,M.brass,M.bone].includes(t),strap:(t,p,b)=>p[1]>b.hip+1.5&&[M.acc,M.leather].includes(t)&&Math.abs(p[0])<2.3,
    scarf:is(M.acc),kerchief:is(M.acc),pauldrons:(t,p,b)=>p[1]>b.sh-1.2&&p[0]>.6&&[M.steel,M.brass,M.bone].includes(t),pelt:(t,p,b)=>Math.abs(p[0])<3.1&&p[2]>-1.6&&p[1]>b.sh-2.6&&[M.leather,M.wood].includes(t)&&p[1]<b.sh+1.6,
    moth:(t,p,b)=>p[2]<.2&&p[1]>b.hip-1&&[M.plume,M.leather,M.bone,M.brass,M.dark].includes(t)&&(t!==M.leather||p[2]<-.8),owl:(t,p,b)=>p[1]>b.sh-1.4&&p[0]<-.9&&[M.wood,M.leather,M.bone,M.brass,M.dark].includes(t),
    anchor:(t,p,b)=>p[2]<-.7&&[M.steel,M.wood].includes(t),epaulets:(t,p,b)=>p[1]>b.sh-1.6&&p[0]>1.25&&[M.acc,M.brass,M.trim].includes(t),parrot:(t,p,b)=>p[1]>b.sh-1&&p[0]<-1.3&&[M.acc,M.bone,M.brass,M.dark].includes(t)}[id];}
function options(h,RAMPS,extra){ // h: {cls,sex,skin,hair,head,shorts,shoes,extra,col}
  const C=RAMPS.cloth,col=h.col||START[h.cls].col,head=h.head;
  const hair={leaves:'short',antlers:'long',crown:'short',wings:'long',tricorn:'long',bandana:'long',captain:'long',greathelm:'none',stag:'long',moon:'long',hood:'none',dragon:'long',sun:'long',laurel:'short',octopus:'none',ghost:'long',plumed:'long'}[head]||(FLOWS.includes(head)?'long':CLOSED.includes(head)?'none':head);
  const gh=head==='greathelm';
  return Object.assign({cls:h.cls,sex:h.sex,skin:h.skin,hair,hairColor:h.hair,eyes:{elf:'green',knight:'blue',pirate:'amber'}[h.cls],
    cloth:col.shorts,plume:col.extra,helmet:gh,ears:h.cls==='elf'&&!['bark','fox'].includes(head),face:!CLOSED.includes(head),circlet:h.cls==='elf'&&(head==='long'||head==='tied'),
    cape:h.extra==='cape',quiver:h.extra==='quiver',tabard:h.shorts==='panel',bow:true,sword:h.cls==='knight',
    ramps:{shoe:col.shoes==='ochre'?LEATHER:C[col.shoes],acc:C[col.extra],headc:C[col.head],trim:col.shorts==='bone'?C.blue:C.bone,leaf:LEAF,bone:C.bone,
      wrap:h.shorts==='plain'?C[col.shorts]:RAMPS.wrap},kit:kit(h)},extra);
}
// key: the renderer builds a hero once and then only bends it
function kit(h){return{key:JSON.stringify(h),shells:c=>shells(h,c),parts:c=>parts(h,c)};}

function shells(k,c){
  const{sex,M,at,x,y,z,h,H,L}=c,P=(mat,t,f,q)=>L.push(Object.assign({mat,t,f},q));
  const waist=(a,e)=>i=>mn(at('trunk',i)-.4,(y(i)-(h+a*H))/3,(h+e*H-y(i))/3);
  const shorts=(top,len)=>i=>mx(mn(at('trunk',i)-.4,(h+top*H-y(i))/3),mn(at('leg',i)-.4,len-at('lt',i)));
  const calf=(a,e)=>i=>mn(at('calf',i)-.3,at('ct',i)-a,e-at('ct',i)),boot=a=>i=>mx(at('foot',i)-.5,mn(at('calf',i)-.3,at('ct',i)-a));
  const fore=(a,e)=>i=>mn(at('fore',i)-.3,at('ft',i)-a,e-at('ft',i));
  // shorts
  const base=k.cls==='elf'?M.wrap:M.pants,both=(f,g)=>i=>mn(f(i),g(i));
  if(k.shorts==='plain'){P(M.cloth,.07,shorts(.22,.30));P(M.trim,.10,both(shorts(.22,.30),i=>at('leg',i)>.4?(at('lt',i)-.262):-1));P(M.leather,.15,waist(.12,.20));}
  else if(k.shorts==='striped'){const f=shorts(.22,.34);P(M.cloth,.07,f);P(M.trim,.075,both(f,i=>Math.sin(y(i)*8.4)*.2-.03));P(M.leather,.16,waist(.10,.20));}
  else if(k.shorts==='ragged'){P(M.cloth,.09,i=>mx(mn(at('trunk',i)-.4,(h+.22*H-y(i))/3),mn(at('leg',i)-.4,.40+.045*Math.sin(x(i)*11+z(i)*8)-at('lt',i))));P(M.wood,.17,waist(.13,.18));}
  else{P(base,.06,shorts(.23,k.shorts==='sash'?.32:.28));
    if(k.shorts==='sash'){P(M.cloth,.20,waist(.03,.22));P(M.cloth,.27,waist(.09,.14));}else P(M.leather,.16,waist(.10,.21));}
  if(sex==='female')c.top(base);
  // a broad belt from one shoulder to the other hip
  if(k.extra==='strap'){const line=i=>(y(i)-(h+.62*H))-x(i)*-1.25,on=w=>i=>mn(at('trunk',i)-.4,(w-Math.abs(line(i))/1.6)/2,(y(i)-(h+.12*H))/3);P(M.acc,.20,on(.40),{smooth:2});P(M.leather,.22,i=>mn(on(.40)(i),(Math.abs(line(i))/1.6-.30)/2),{smooth:2});}
  // wrists
  if(k.cls==='knight'){P(M.leather,.05,i=>at('hand',i)-.4);P(M.steel,.12,fore(.42,1.02));P(M.brass,.18,fore(.40,.50));if(k.head==='greathelm')P(M.steel,.16,i=>at('neck',i)-.55);}
  if(k.cls==='elf'){P(M.leather,.10,fore(.46,1.02));P(M.cloth,.15,fore(.44,.53));P(M.cloth,.15,fore(.90,1.0));}
  if(k.cls==='pirate'){P(M.leather,.11,fore(.66,1.0));P(M.brass,.15,fore(.80,.87));}
  // shoes
  const S=k.shoes;
  if(S==='tall'){P(M.shoe,.12,boot(.50));P(k.cls==='elf'?M.wrap:M.leather,.20,calf(.48,.60));}
  if(S==='greaves'){P(M.shoe,.12,boot(.52));P(M.steel,.20,i=>mn(calf(.54,.93)(i),at('front',i)-.35));P(M.brass,.24,calf(.51,.58));}
  if(S==='cuffed'){P(M.shoe,.13,boot(.54));P(M.shoe,.40,calf(.50,.70),{smooth:3});P(M.brass,.42,calf(.675,.705),{smooth:3});}
  if(S==='low'){P(M.shoe,.12,boot(.84));P(k.cls==='elf'?M.wrap:M.leather,.18,calf(.83,.90));}
  if(S==='buckle')P(M.shoe,.11,boot(.95));
  if(S==='sandals'){P(M.shoe,.13,i=>mn(at('foot',i)-.5,(-7.85-y(i))/2));for(const a of[.52,.64,.76,.88])P(M.shoe,.09,calf(a,a+.045));P(M.shoe,.10,i=>mn(at('foot',i)-.4,.14-Math.abs(z(i)-1.0)));P(M.shoe,.10,i=>mn(at('foot',i)-.4,.12-Math.abs(z(i)-.35)));}
  if(S==='bare')P(M.brass,.10,calf(.90,.95));
  if(S==='spiked'){P(M.shoe,.12,boot(.40));P(M.steel,.22,i=>mn(calf(.40,.95)(i),at('front',i)-.30));P(M.brass,.27,calf(.38,.45));P(M.brass,.27,calf(.64,.69));P(M.steel,.18,i=>mn(at('foot',i)-.5,(z(i)-.2)/2));}
  if(S==='winged'){P(M.shoe,.12,boot(.72));P(M.brass,.19,calf(.70,.78));}
  if(S==='vines'){P(M.shoe,.13,i=>mn(at('foot',i)-.5,(-7.75-y(i))/2));for(const q of[0,PI])P(M.leaf,.13,i=>mn(calf(.42,.99)(i),.30-Math.abs(((at('ct',i)*13+Math.atan2(x(i)-Math.sign(x(i))*1.1,z(i))+q)%(2*PI)+2*PI)%(2*PI)-PI)*.34),{smooth:1});}
  if(S==='fur'){P(M.shoe,.15,boot(.52));P(M.leather,.20,calf(.70,.75));P(M.leather,.20,calf(.86,.91));}
  if(S==='sea'){P(M.shoe,.13,i=>mx(boot(0)(i),mn(at('leg',i)-.4,at('lt',i)-.60)));P(M.shoe,.36,i=>mn(at('leg',i)-.4,at('lt',i)-.58,.76-at('lt',i)),{smooth:3});P(M.brass,.39,i=>mn(at('leg',i)-.4,at('lt',i)-.575,.61-at('lt',i)),{smooth:3});P(M.leather,.19,calf(.80,.86));}
  if(S==='peg'){const l=i=>x(i)>0?1:-1,no=i=>l(i)*1;P(M.shoe,.13,i=>no(i)<0?boot(.54)(i):-1);P(M.shoe,.40,i=>no(i)<0?calf(.50,.70)(i):-1,{smooth:3});P(M.brass,.42,i=>no(i)<0?calf(.675,.705)(i):-1,{smooth:3});
    P(M.leather,.16,i=>no(i)>0?calf(.10,.36)(i):-1);P(M.brass,.22,i=>no(i)>0?calf(.28,.36)(i):-1);P(M.skin,0,i=>no(i)>0?mx(at('foot',i)-.3,mn(at('calf',i)-.3,at('ct',i)-.33)):-1,{cover:1,hide:1});}
  if(k.extra==='anchor'){const line=i=>(y(i)-(h+.60*H))-x(i)*1.1;P(M.brass,.20,i=>mn(at('trunk',i)-.4,(.20-Math.abs(line(i))/1.5)/2,(y(i)-(h+.12*H))/3,Math.sin((x(i)+y(i)*.6)*11)*.3+.17),{smooth:1});}
  return L;
}

function parts(k,c){
  const{b,o,add,grid,hs,ext,BP,M,sh,lock,both,L,H2,Y0,Z0,X0,V3}=c,S=o.px<8.5;
  const hp=(x,y,z)=>hs([x*X0,Y0+y*H2,Z0+z*H2]); // head units, no cape offset
  const w=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.hipy+.08*(b.shy-b.hipy)&&b.ry[i]/b.S<b.hipy+.2*(b.shy-b.hipy)),wl=w.lo[1]+.1;
  const hip=ext(i=>(b.a.trunk[i]>50&&b.ry[i]/b.S<b.hipy+.1*(b.shy-b.hipy))||(b.a.leg[i]>50&&b.a.lt[i]<24));
  const wx=(w.hi[0]-w.lo[0])/2,wz=(w.hi[2]-w.lo[2])/2,cz=(w.hi[2]+w.lo[2])/2,hx=(hip.hi[0]-hip.lo[0])/2,hz=(hip.hi[2]-hip.lo[2])/2;
  const T=(P,r,m,q)=>lock(P,r,m,Object.assign({world:1},q));
  // petals or plates hanging from the belt
  const skirt=(n,off,len,wd,m,shape,lift,flare)=>{for(let j=0;j<n;j++){const a0=(j+off)/n*2*PI;
    grid(8,10,(u,v)=>{const a=a0+(u-.5)*wd*shape(v),s=Math.sin(a),q=Math.cos(a),g=mn(1,v*1.6),rx=wx+.12+(mx(hx,wx)-wx+.16)*g+lift+(flare||0)*v,rz=wz+.14+(mx(hz,wz)-wz+.10)*g+lift+(flare||0)*v;
      return[s*rx,wl+.25-v*len,cz+q*rz+(.5-Math.abs(u-.5))*.12];},m);}};
  if(k.shorts==='leafskirt'){const leaf=v=>v<.55?.75+v*.45:Math.sqrt(mx(0,(1-v)/.45));
    skirt(11,.5,2.5,.70,M.leaf,leaf,0);skirt(11,0,1.9,.66,M.cloth,leaf,.10);}
  if(k.shorts==='plates'){skirt(12,.5,2.15,.50,M.cloth,()=>1,0);const f=v=>v<.82?1:1-(v-.82)*2.2;skirt(8,.5,1.75,.70,M.steel,f,.12);grid(40,2,(u,v)=>{const a=u*2*PI;return[Math.sin(a)*(wx+.32),wl+.42-v*.34,cz+Math.cos(a)*(wz+.34)];},M.brass);}
  if(k.shorts==='sash'){const x0=-wx*.62,z0=cz+wz+.15;for(const[d,len,p]of[[0,2.6,0],[.42,2.0,1.3]])grid(8,14,(u,v)=>[x0+d+(u-.5)*(.55+.35*v)-.12*v,wl+.1-v*len-(u-.5)*.35*v,z0+.30*Math.sin(v*2.2)+.08*Math.sin(u*9+p)*v+.06*d],M.cloth);
    T([[x0-.1,wl+.2,z0],[x0+.2,wl+.05,z0+.22],[x0+.55,wl+.2,z0]],.27,M.cloth);}
  if(!['panel','sash','plates','champion','petals'].includes(k.shorts))grid(8,4,(u,v)=>[(u-.5)*.72,wl+.40-v*.62,w.hi[2]+.30],M.brass);
  // shoes: buckles
  if(k.shoes==='buckle')both(s=>{const f=ext(i=>b.a.foot[i]>50&&BP[i*3]*s>0);const x=f.c[0],y=f.lo[1]+.62*(f.hi[1]-f.lo[1])+.1,z=f.lo[2]+.60*(f.hi[2]-f.lo[2]);
    T([[x-.30,y,z],[x,y+.12,z+.12],[x+.30,y,z]],.20,M.brass,{prof:()=>1,n:6});});
  // neck and shoulder pieces
  const nk=ext(i=>b.a.neck[i]>60),nx=(nk.hi[0]-nk.lo[0])/2,nzc=nk.c[2],ny=b.shy+.55,ch=ext(i=>b.a.trunk[i]>50&&b.ry[i]/b.S>b.shy-1.6&&Math.abs(b.rx[i]/b.S)<.7);
  const ring=(r,y,m,rr,dz)=>{const P=[];for(let j=0;j<=16;j++){const a=j/16*2*PI;P.push([Math.sin(a)*(nx+r),y+.42*-Math.cos(a)*(1+r)*.6,nzc+Math.cos(a)*(nx+r+.10)+(dz||0)]);}T(P,rr,m,{prof:()=>1,n:34});};
  if(k.extra==='scarf'){ring(.30,ny,M.acc,.36);ring(.22,ny+.34,M.acc,.28);
    for(const[d,len,p]of[[0,4.6,0],[.5,3.5,1.4]])grid(8,20,(u,v)=>{const q=(u-.5)*(.75+.5*v);return[-.55-d*.6-v*len*.62,ny+.25-v*len*.35+q*.85+.30*Math.sin(v*7+p),nk.lo[2]-.45-v*len*.45+.25*Math.sin(v*8+p)];},M.acc);}
  if(k.extra==='kerchief'){ring(.24,ny+.02,M.acc,.27);const z0=ch.hi[2];grid(12,8,(u,v)=>{const q=(u-.5)*2*(1-v);return[q*1.05,ny-.18-v*1.35+Math.abs(q)*.30,nzc+(z0-nzc)*mn(1,.62+v*.75)+.16-q*q*.35];},M.acc);}
  if(k.extra==='beads'){const P=[];for(let j=0;j<=16;j++){const a=j/16*2*PI,f=(1+Math.cos(a))/2;P.push([Math.sin(a)*(nx+.42),ny+.12-1.05*f,nzc+Math.cos(a)*(nx+.3)+f*(ch.hi[2]-nzc-nx-.16)]);}
    T(P,.085,M.leather,{prof:()=>1,n:34});const f=[0,ny-1.0,ch.hi[2]+.14];T([[f[0],f[1]+.1,f[2]],[f[0],f[1]-.55,f[2]+.05]],.30,M.acc,{prof:v=>Math.sin(PI*(.12+.80*v)),n:8,flat:.6});both(s=>T([[s*.42,f[1]+.28,f[2]-.02],[s*.46,f[1]-.12,f[2]]],.17,M.brass,{prof:v=>Math.sin(PI*(.15+.75*v)),n:6}));}
  if(k.extra==='shield'){const hc=ext(i=>b.a.hand[i]>60&&BP[i*3]>0),q=hc.c,ya=.42,ca=Math.cos(ya),sa=Math.sin(ya),R=1.42,ctr=[q[0]+.05,q[1]-.15,hc.hi[2]+.12];
    const pt=(a,r,d)=>{const x=Math.cos(a)*r,y=Math.sin(a)*r;return[ctr[0]+x*ca+d*sa*.0,ctr[1]+y,ctr[2]-x*sa*-.0+d-.10*r*r*.6];};
    grid(36,8,(u,v)=>pt(-u*2*PI,v*R,.18),M.acc);grid(36,3,(u,v)=>pt(-u*2*PI,R*(.84+.18*v),.27),M.steel);grid(20,5,(u,v)=>{const r=v*.40;return pt(-u*2*PI,r,.32+.28*Math.sqrt(1-v*v));},M.brass);
    for(const t of[0,PI/2])grid(2,8,(u,v)=>{const l=(v-.5)*2*R*.84,d=(u-.5)*.26,x=t?d:l,y=t?l:-d;return pt(Math.atan2(y,x),Math.hypot(x,y),.235);},M.bone);}
  if(k.extra==='parrot'){if(c.on)c.on('pet');const s0=ext(i=>b.a.trunk[i]<60&&b.a.arm[i]>20&&BP[i*3]<0&&b.ry[i]/b.S>b.shy-.5),x=s0.c[0]+.10,y=s0.hi[1]-.02,z=s0.c[2]+.05;
    T([[x-.30,y-1.35,z-1.0],[x-.18,y-.2,z-.60],[x,y+.55,z-.25]],.27,M.acc,{flat:.6,prof:v=>.55+.45*v});            // tail
    T([[x-.02,y+.02,z-.30],[x+.02,y+.75,z-.05],[x+.02,y+1.50,z+.08]],.60,M.acc,{prof:v=>Math.pow(Math.sin(PI*(.14+.72*v)),.7)}); // body
    T([[x+.02,y+1.35,z+.05],[x+.03,y+1.72,z+.14],[x+.03,y+2.05,z+.12]],.45,M.acc,{prof:v=>Math.pow(Math.sin(PI*(.18+.70*v)),.6)}); // head
    T([[x-.40,y+1.25,z-.02],[x-.50,y+.65,z-.32],[x-.42,y-.25,z-.70]],.34,M.bone,{flat:.5,prof:v=>Math.pow(Math.sin(PI*(.22+.70*v)),.8)}); // wings
    T([[x+.40,y+1.25,z-.10],[x+.48,y+.65,z-.42],[x+.36,y-.25,z-.78]],.34,M.bone,{flat:.5,prof:v=>Math.pow(Math.sin(PI*(.22+.70*v)),.8)});
    T([[x+.10,y+1.80,z+.42],[x+.18,y+1.74,z+.72],[x+.18,y+1.45,z+.80]],.20,M.brass,{prof:v=>1-.75*v,n:8});            // beak
    T([[x-.10,y+1.84,z+.46],[x-.06,y+1.84,z+.52]],.10,M.dark,{prof:()=>1,n:2});
    both(s=>T([[x+s*.16,y+.18,z+.12],[x+s*.18,y-.02,z+.28]],.10,M.brass,{prof:()=>1,n:3}));if(c.on)c.on(null);}
  if(k.cls==='pirate'&&k.head!=='greathelm')T([hp(-1.02,-.38,.10),hp(-1.06,-.52,.14),hp(-1.02,-.62,.10)],.11,M.brass,{prof:()=>1,n:5});
  // headwear. ang 0 = front
  const cap=(rx,rz,y0,top,m,pw,sel)=>grid(48,14,(u,v)=>{const a=-u*2*PI,q=Math.pow(mx(0,1-Math.pow(v,pw||2.2)),.5),lo=typeof y0==='function'?y0(a):y0;return hp(Math.sin(a)*rx*q,lo+(top-lo)*v,Math.cos(a)*rz*q-.04);},m,0,sel);
  const band=(rx,rz,y0,y1,m)=>grid(48,2,(u,v)=>{const a=-u*2*PI,f=t=>typeof t==='function'?t(a):t;return hp(Math.sin(a)*rx,f(y0)+(f(y1)-f(y0))*v,Math.cos(a)*rz-.04);},m);
  const H=k.head;
  if(H==='leaves')for(let j=0;j<15;j++){const a=(j-7)/7*2.7,s=Math.sin(a),q=Math.cos(a),y=.55-.10*q,e=j%2?.30:-.02;lock([[s*1.06,y,q*1.05],[s*1.22+.10*q,y+.22+e,q*1.20],[s*1.30+.26*q,y+.42+e*1.3,q*1.24]],.25,j%3===1?M.brass:M.leaf,{flat:.35,prof:v=>Math.sin(PI*(.12+.86*v)),n:8});}
  if(H==='antlers'){band(1.04,1.08,.50,.66,M.brass);both(s=>{const A=(P,r)=>lock(P,r,M.wood,{prof:v=>1-.72*v,n:14});A([[s*.62,.80,.40],[s*1.05,1.35,.20],[s*1.55,1.80,.02],[s*1.62,2.60,.05]],.19);A([[s*.98,1.28,.22],[s*.92,1.70,.45],[s*1.02,2.10,.55]],.13);A([[s*1.50,1.75,.03],[s*2.02,2.00,.02],[s*2.22,2.42,.05]],.14);});}
  if(H==='crown'){band(1.12,1.12,.58,.86,M.brass);for(let j=0;j<9;j++){const a=j/9*2*PI,d=.33;grid(4,6,(u,v)=>{const q=a+(u-.5)*2*d*(1-v);return hp(Math.sin(q)*1.12*(1+.06*v),.84+v*.62,Math.cos(q)*1.12*(1+.06*v)-.04);},M.brass);lock([[Math.sin(a)*1.18,1.42,Math.cos(a)*1.18],[Math.sin(a)*1.18,1.56,Math.cos(a)*1.18]],.10,M.headc,{prof:()=>1,n:2});}
    lock([[0,.80,1.10],[0,.62,1.12]],.13,M.headc,{prof:()=>1,n:2});}
  if(H==='wings'){const lo=a=>.42-.75*Math.pow((1-Math.cos(a))/2,1.2);cap(1.13,1.16,lo,1.36,M.steel);band(1.16,1.19,lo,a=>lo(a)+.20,M.brass);
    grid(3,8,(u,v)=>hp((u-.5)*.20,.62+v*.72,1.20*Math.sqrt(mx(0,1-Math.pow(v*.86,2.2)))),M.brass);grid(4,6,(u,v)=>hp((u-.5)*.26*(1-v*.35),.46-v*.52,1.17+.05*v),M.steel);
    both(s=>{for(let j=0;j<4;j++)lock([[s*1.10,.50+.05*j,.10-.05*j],[s*(1.42+.02*j),.95+.02*j-.16*j,-.18-.10*j],[s*(1.50+.05*j),1.95-.40*j,-.62-.16*j]],.24,M.bone,{flat:.35,n:10,prof:v=>Math.sin(PI*(.25+.70*v))});lock([[s*1.12,.58,.18],[s*1.20,.58,.16]],.22,M.brass,{prof:()=>1,n:2});});}
  if(H==='bandana'){const lo=a=>.40-.55*Math.pow((1-Math.cos(a))/2,1.3);cap(1.25,1.32,lo,1.36,M.headc,2.8);band(1.28,1.35,lo,a=>lo(a)+.24,M.headc);
    lock([[-.55,.02,-1.12],[-.62,.0,-1.34]],.26,M.headc,{prof:()=>1,n:3});for(const[dx,dy]of[[-.55,-.85],[-.15,-1.15]])lock([[-.60,.0,-1.30],[-.85+dx*.4,-.35,-1.50],[-.95+dx,dy,-1.52]],.25,M.headc,{flat:.4,n:10,prof:v=>.5+.5*v});}
  if(H==='tricorn'){cap(1.10,1.12,.42,1.28,M.headc,3);const up=a=>.5-.5*Math.cos(3*a),R=a=>1.12+.92*Math.pow(.5+.5*Math.cos(3*a),1.1)+.20,e=(a,v)=>{const g=up(a),r=1.08+(R(a)-1.08)*v;return hp(Math.sin(a)*r,.46+v*(.10+.98*g)-.06*(1-g)*v,Math.cos(a)*r*1.02);};
    grid(72,8,(u,v)=>e(-u*2*PI,v),M.headc);grid(72,1,(u,v)=>{const a=-u*2*PI,p=e(a,.90+.12*v);return[p[0]*1.005,p[1],p[2]+.03];},M.brass);}
  if(H==='captain'){cap(1.02,1.05,.42,1.25,M.headc,3);const top=u=>.34+1.42*Math.pow(mx(0,1-Math.pow(Math.abs(u),2.4)),.62);
    for(const s of[1,-1]){grid(30,8,(u,v)=>{const q=(u-.5)*2;return hp(q*2.05,.34+(top(q)-.34)*v-.16*q*q,s*(.98*Math.sqrt(1-q*q*.96)+.10+.10*v));},M.headc);
      grid(30,1,(u,v)=>{const q=(u-.5)*2;return hp(q*2.05,top(q)-.10+.12*v-.16*q*q,s*(.98*Math.sqrt(1-q*q*.96)+.23));},M.brass);}
    lock([[0,1.30,1.16],[0,1.02,1.20]],.30,M.bone,{prof:v=>1-.35*v*v,n:6,flat:.4});lock([[0,.98,1.22],[0,.86,1.22]],.17,M.bone,{prof:()=>1,n:2,flat:.4});both(s=>lock([[s*.13,1.20,1.36],[s*.13,1.10,1.36]],.075,M.dark,{prof:()=>1,n:2}));}
  // ---- pieces that have to be earned
  const tuft=v=>mn(1,.45+v*3)*Math.pow(mx(0,1-v),.6),drop=v=>Math.sin(PI*(.12+.80*v)),disc=(ctr,rx,ry,m,dz)=>grid(28,5,(u,v)=>{const a=-u*2*PI;return[ctr[0]+Math.cos(a)*rx*v,ctr[1]+Math.sin(a)*ry*v,ctr[2]+(dz||.12)*Math.sqrt(1-v*v)];},m);
  const shin=(s,t)=>ext(i=>b.a.calf[i]>40&&Math.abs(b.a.ct[i]-t*100)<7&&BP[i*3]*s>0),foot=s=>ext(i=>b.a.foot[i]>50&&BP[i*3]*s>0);
  const shoulder=s=>ext(i=>b.a.trunk[i]<60&&b.a.arm[i]>20&&BP[i*3]*s>0&&b.ry[i]/b.S>b.shy-.5);
  // knight
  if(k.shorts==='scales'){const f=v=>v<.5?1:Math.sqrt(mx(0,(1-v)/.5));for(const[n,o,l,e]of[[11,.5,2.75,-.16],[11,0,2.15,-.10],[11,.5,1.55,-.04],[11,0,.95,.02]])skirt(n,o,l,.60,e===-.10||e===.02?M.cloth:M.headc,f,e,.34);grid(40,2,(u,v)=>{const a=u*2*PI;return[Math.sin(a)*(wx+.34),wl+.42-v*.38,cz+Math.cos(a)*(wz+.36)];},M.brass);disc([0,wl+.2,w.hi[2]+.40],.36,.36,M.brass,.16);}
  if(k.shorts==='champion'){const z0=w.hi[2]+.34;grid(44,3,(u,v)=>{const a=u*2*PI;return[Math.sin(a)*(wx+.24),wl+.72-v*1.16,cz+Math.cos(a)*(wz+.26)];},M.leather);
    disc([0,wl+.12,z0],1.02,.82,M.brass,.20);disc([0,wl+.12,z0+.12],.66,.50,M.cloth,.16);for(let j=0;j<5;j++){const a=j/5*2*PI+PI/2;T([[0,wl+.12,z0+.30],[Math.cos(a)*.42,wl+.12+Math.sin(a)*.36,z0+.26]],.14,M.brass,{flat:.4,n:5,prof:v=>1-.85*v});}
    for(const s of[-1,1])disc([s*1.42,wl+.12,cz+wz*.80+.22],.36,.46,M.brass,.16);}
  if(k.shoes==='spiked')both(s=>{for(const t of[.46,.58,.70]){const q=shin(s,t),x=q.c[0]+s*.12,y=q.c[1],z=q.hi[2];T([[x,y,z-.05],[x+s*.30,y+.18,z+.36],[x+s*.52,y+.50,z+.62]],.24,M.bone,{prof:v=>1-.92*v,n:7});}
    const q=shin(s,.44),X=s>0?q.hi[0]:q.lo[0];T([[X-s*.1,q.c[1],q.c[2]],[X+s*.45,q.c[1]+.25,q.c[2]],[X+s*.75,q.c[1]+.95,q.c[2]]],.27,M.bone,{prof:v=>1-.92*v,n:7});});
  if(k.shoes==='winged')both(s=>{const q=shin(s,.78),X=s>0?q.hi[0]:q.lo[0];for(let j=0;j<3;j++)T([[X-s*.1,q.c[1]+.1-.22*j,q.c[2]+.25+.10*j],[X+s*.75,q.c[1]+.45-.42*j,q.c[2]+.10+.12*j],[X+s*(1.55-.25*j),q.c[1]+1.75-.72*j,q.c[2]-.15+.14*j]],.27,j===1?M.trim:M.bone,{flat:.4,n:10,prof:drop});});
  if(k.extra==='pauldrons')both(s=>{const q=shoulder(s),c0=[q.c[0]+s*.04,q.c[1]-.05,q.c[2]+.02],rx=(q.hi[0]-q.lo[0])/2+.30,rz=(q.hi[2]-q.lo[2])/2+.24,up=mx(.98,q.hi[1]-q.c[1]+.42);
    for(const[e,d,m]of[[0,-.42,M.steel],[.12,-.12,M.steel]])grid(28,7,(u,v)=>{const a=-u*2*PI*1,r=Math.sin(v*PI/2);return[c0[0]+Math.cos(a)*(rx+e)*r+s*.06,c0[1]+d+Math.cos(v*PI/2)*(up-e),c0[2]+Math.sin(a)*(rz+e)*r];},m);
    grid(28,1,(u,v)=>{const a=-u*2*PI;return[c0[0]+Math.cos(a)*(rx+.15)+s*.06,c0[1]-.10-v*.17,c0[2]+Math.sin(a)*(rz+.15)];},M.brass);
    for(const[x,y,z,l]of[[.15,.86,0,1.0],[.62,.62,.05,.85],[.95,.20,.1,.62]])T([[c0[0]+s*x*rx,c0[1]+y*up-.05,c0[2]+z],[c0[0]+s*(x*rx+.18+.2*x),c0[1]+y*up+.30,c0[2]+z],[c0[0]+s*(x*rx+.25+l*.55*x),c0[1]+y*up+l*.95,c0[2]+z]],.24,M.bone,{prof:v=>1-.92*v,n:9});});
  if(k.extra==='pelt'){both(s=>{const q=shoulder(s);for(const[n,l,m,e]of[[13,1.55,M.leather,.34],[11,1.05,M.wood,.20],[8,.6,M.leather,.10]])for(let j=0;j<n;j++){const a=j/n*2*PI+e*7,X=Math.cos(a),Z=Math.sin(a),rx=(q.hi[0]-q.lo[0])/2,rz=(q.hi[2]-q.lo[2])/2,x=q.c[0],y=q.hi[1],z=q.c[2];T([[x+X*rx*.35,y+.22+e*.3,z+Z*rz*.35],[x+X*(rx+e*.8)*(.9),y-.05+e*.4-s*X*.12,z+Z*(rz+e)],[x+X*(rx+e+.12),y-l+.12*(j%3)-s*X*.2,z+Z*(rz+e+.08)]],.44,m,{flat:.5,n:8,prof:tuft});}});
    for(let j=0;j<15;j++){const a=j/15*2*PI,X=Math.sin(a),Z=Math.cos(a);T([[X*(nx+.15),ny+.35,nzc+Z*(nx+.1)],[X*(nx+.80),ny+.12,nzc+Z*(nx+.55)],[X*(nx+1.25),ny-.75-.18*(j%2),nzc+Z*(nx+.72)]],.46,j%3?M.wood:M.leather,{flat:.55,n:8,prof:tuft});}disc([0,ny-.70,ch.hi[2]+.34],.32,.32,M.brass,.16);}
  // elf
  if(k.shorts==='feathers'){const f=v=>v<.12?.5+v*4:v<.6?1:Math.sqrt(mx(0,(1-v)/.4));skirt(11,.5,3.0,.42,M.bone,f,0);skirt(11,0,2.4,.44,M.cloth,f,.12);skirt(12,.5,1.3,.40,M.bone,f,.24);}
  if(k.shorts==='petals'){const f=v=>.35+.85*Math.sin(PI*mn(1,.08+v*.84));skirt(7,0,2.5,.74,M.trim,f,-.10,.1);skirt(7,.5,2.2,.78,M.cloth,f,0,.2);skirt(9,0,1.2,.56,M.leaf,f,.16,.2);
    for(const[a,R,m]of[[-.95,.30,M.trim],[-.42,.38,M.bone],[.10,.46,M.trim],[.62,.38,M.bone],[1.15,.30,M.trim]]){const X=Math.sin(a)*(wx+.42),Z=cz+Math.cos(a)*(wz+.46),y=wl+.14;for(let i=0;i<5;i++){const e=i/5*2*PI+PI/2;T([[X,y,Z],[X+Math.cos(e)*R*Math.cos(a),y+Math.sin(e)*R,Z-Math.cos(e)*R*Math.sin(a)+.04]],R*.56,m,{flat:.4,n:4,prof:()=>1});}disc([X,y,Z+.16],R*.42,R*.42,M.brass,.10);}}
  if(k.shoes==='vines')both(s=>{for(const[t,a,l]of[[.40,.8,.70],[.46,2.4,.6],[.55,-.4,.6],[.66,1.6,.6],[.76,.3,.5],[.88,1.3,.45]]){const q=shin(s,t),rx=(q.hi[0]-q.lo[0])/2+.08,rz=(q.hi[2]-q.lo[2])/2+.08,x=q.c[0]+s*Math.sin(a)*rx,z=q.c[2]+Math.cos(a)*rz;T([[x,q.c[1],z],[x+s*Math.sin(a)*l*.55,q.c[1]+l*.35,z+Math.cos(a)*l*.5],[x+s*Math.sin(a)*l*.9,q.c[1]+l*1.05,z+Math.cos(a)*l*.7]],.25,M.leaf,{flat:.35,n:8,prof:drop});}});
  if(k.shoes==='fur')both(s=>{for(const[t,l,n]of[[.50,.95,11],[.44,.7,11]]){const q=shin(s,t),rx=(q.hi[0]-q.lo[0])/2,rz=(q.hi[2]-q.lo[2])/2;for(let j=0;j<n;j++){const a=j/n*2*PI+t*9,X=Math.sin(a),Z=Math.cos(a);T([[q.c[0]+X*rx*.95,q.c[1]+.30,q.c[2]+Z*rz*.95],[q.c[0]+X*(rx+.34),q.c[1]+.05,q.c[2]+Z*(rz+.34)],[q.c[0]+X*(rx+.40),q.c[1]-l*(.8+.2*(j%2)),q.c[2]+Z*(rz+.38)]],.27,j%3?M.bone:M.wood,{flat:.6,n:7,prof:tuft});}}});
  if(k.extra==='moth'){const z0=ch.lo[2]-.35,y0=b.shy-.9;both(s=>{const wing=(P,m,d,q)=>grid(18,12,(u,v)=>{const e=P(u),r=v*q;return[s*(.35+e[0]*r),y0+e[1]*r,z0-d-.55*r*Math.abs(e[0])*.25+.10*Math.sin(u*9)*v];},m);
      const up=u=>{const a=1.28-u*1.35,l=4.3*(.62+.38*Math.sin(PI*mn(1,u*1.05+.12)))*(1+.04*Math.sin(u*28));return[Math.cos(a)*l,Math.sin(a)*l+.6];},lo=u=>{const a=.05-u*1.15,l=3.4*(.60+.40*Math.sin(PI*(u*.8+.15)))*(1+.05*Math.sin(u*22));return[Math.cos(a)*l*.86,Math.sin(a)*l-.3];};
      wing(lo,M.leather,.02,1);wing(lo,M.plume,-.05,.88);wing(up,M.leather,.06,1);wing(up,M.plume,-.02,.90);
      const spot=(P,u,r,R)=>{const e=P(u),c1=[s*(.35+e[0]*r),y0+e[1]*r,z0+.28];disc(c1,R,R,M.bone,.04);disc([c1[0],c1[1],c1[2]+.07],R*.62,R*.62,M.dark,.04);disc([c1[0]-.06,c1[1]+.06,c1[2]+.14],R*.28,R*.28,M.brass,.04);};spot(up,.38,.66,.52);spot(lo,.55,.66,.40);
      for(const u of[.12,.35,.62,.88]){const e=up(u);T([[s*.35,y0,z0+.08],[s*(.35+e[0]*.86),y0+e[1]*.86,z0-.0]],.06,M.leather,{prof:()=>1,n:4});}});}
  if(k.extra==='owl'){if(c.on)c.on('pet');const s0=shoulder(-1),x=s0.c[0]-.05,y=s0.hi[1]-.02,z=s0.c[2]+.05,round=(a,q)=>v=>Math.pow(Math.sin(PI*(a+(1-2*a)*v)),q||.55);
    T([[x-.1,y-1.1,z-.85],[x,y+.1,z-.45]],.40,M.wood,{flat:.5,prof:()=>1,n:4});T([[x,y+.0,z-.10],[x,y+.8,z],[x,y+1.5,z+.05]],.86,M.wood,{prof:round(.17)});T([[x+.1,y+.12,z+.44],[x+.1,y+.7,z+.60],[x+.08,y+1.2,z+.5]],.50,M.bone,{flat:.6,prof:round(.18)});
    T([[x+.02,y+1.25,z+.08],[x+.02,y+2.0,z+.12],[x+.02,y+2.62,z+.08]],.95,M.wood,{prof:round(.2,.45)});both(s=>{T([[x+s*.52,y+2.35,z+.20],[x+s*.95,y+3.05,z+.10]],.24,M.wood,{prof:v=>1-.9*v,n:5});disc([x+s*.42+.14,y+1.98,z+.92],.46,.50,M.bone,.05);disc([x+s*.38+.17,y+1.98,z+1.0],.30,.32,M.brass,.04);disc([x+s*.36+.20,y+1.98,z+1.08],.14,.16,M.dark,.03);
      T([[x+s*.72,y+1.2,z+.05],[x+s*.92,y+.5,z-.1],[x+s*.55,y-.4,z-.5]],.42,M.leather,{flat:.5,prof:round(.2,.8)});T([[x+s*.24,y+.15,z+.42],[x+s*.26,y-.08,z+.58]],.14,M.brass,{prof:()=>1,n:3});});T([[x+.15,y+1.84,z+1.10],[x+.17,y+1.46,z+1.22]],.17,M.brass,{prof:v=>1-.7*v,n:4});if(c.on)c.on(null);}
  // pirate
  if(k.shorts==='kraken'){for(let j=0;j<9;j++){const a=(j+.5)/9*2*PI,X=Math.sin(a),Z=Math.cos(a),l=2.5+.5*((j*5)%3)/2,e=(j%2?1:-1)*.55,P=[[X*(wx+.12),wl+.25,cz+Z*(wz+.14)],[X*(mx(hx,wx)+.34),wl-l*.38,cz+Z*(mx(hz,wz)+.30)],[X*(mx(hx,wx)+.46)+e*.4*Math.abs(Z),wl-l*.78,cz+Z*(mx(hz,wz)+.44)],[X*(mx(hx,wx)+.62)+e*1.1,wl-l,cz+Z*(mx(hz,wz)+.55)],[X*(mx(hx,wx)+.70)+e*1.25,wl-l+.50,cz+Z*(mx(hz,wz)+.62)]];T(P,.40,M.cloth,{n:20,prof:v=>1-.78*v});
      for(let i=0;i<6;i++){const v=.16+i*.125,n=P.length-1,q=mn(n-1,Math.floor(v*n)),f=v*n-q,p=P[q].map((o,c)=>o+(P[q+1][c]-o)*f),R=.40*(1-.78*v);T([[p[0]+X*R*.80,p[1],p[2]+Z*R*.75],[p[0]+X*(R+.07),p[1],p[2]+Z*(R+.04)]],.13*(1-.5*v),M.bone,{prof:()=>1,n:2});}}
    grid(40,2,(u,v)=>{const a=u*2*PI;return[Math.sin(a)*(wx+.40),wl+.46-v*.34,cz+Math.cos(a)*(wz+.42)];},M.leather);}
  if(k.shorts==='chains'){const loop=(a0,a1,sag,up)=>{for(let i=0;i<=15;i++){const v=i/15,a=a0+(a1-a0)*v,d=4*v*(1-v),rx=wx+.20+(mx(hx,wx)-wx+.10)*mn(1,d*1.3),rz=wz+.22+(mx(hz,wz)-wz+.10)*mn(1,d*1.3),p=[Math.sin(a)*rx,wl+.22-up-sag*d,cz+Math.cos(a)*rz];T([[p[0]-.11*Math.cos(a),p[1],p[2]],[p[0]+.11*Math.cos(a),p[1]+.02,p[2]]],i%2?.10:.15,M.brass,{prof:()=>1,n:2});}};
    for(const s of[-1,1]){loop(s*.15,s*1.5,.75,0);loop(s*.15,s*1.7,1.35,.02);loop(s*1.6,s*3.0,.9,0);}disc([0,wl+.16,w.hi[2]+.38],.52,.52,M.brass,.18);T([[0,wl+.32,w.hi[2]+.58],[0,wl+.10,w.hi[2]+.60]],.24,M.bone,{prof:v=>1-.35*v,n:4});both(s=>T([[s*.09,wl+.24,w.hi[2]+.80],[s*.09,wl+.17,w.hi[2]+.80]],.07,M.dark,{prof:()=>1,n:2}));}
  if(k.shoes==='peg'){const q=shin(1,.30),f=foot(1),x=q.c[0],z=q.c[2],y1=f.lo[1];T([[x,q.c[1]-.05,z],[(x*2+f.c[0])/3,q.c[1]-.6,z],[(x+f.c[0]*2)/3,y1+.5,z+.05],[(x+f.c[0]*2)/3,y1,z+.05]],.52,M.wood,{n:14,prof:v=>v<.25?1-.6*v:v>.88?.62:.85-.50*v});T([[(x+f.c[0]*2)/3,y1+.42,z+.05],[(x+f.c[0]*2)/3,y1+.18,z+.05]],.34,M.brass,{prof:()=>1,n:2});}
  if(k.extra==='anchor'){const z=ch.lo[2]-.62,o0=[-.75,b.shy-1.7,z],an=PI+.30,ca=Math.cos(an),sa=Math.sin(an),at=(x,y)=>[o0[0]+x*ca-y*sa,o0[1]+x*sa+y*ca,z-.02*y];
    T([at(0,-3.9),at(0,0),at(0,3.2)],.30,M.steel,{prof:()=>1,n:6});T([at(-1.35,2.35),at(0,2.35),at(1.35,2.35)],.24,M.wood,{prof:()=>1,n:6});const R=[];for(let j=0;j<=12;j++){const a=j/12*2*PI;R.push(at(Math.sin(a)*.50,3.75+Math.cos(a)*.50));}T(R,.16,M.steel,{prof:()=>1,n:20});
    both(s=>{T([at(0,-3.9),at(s*1.1,-3.6),at(s*2.0,-2.6),at(s*2.3,-1.6)],.33,M.steel,{prof:v=>1-.35*v,n:14});T([at(s*1.65,-1.95),at(s*2.35,-1.15),at(s*2.75,-2.2)],.34,M.steel,{flat:.5,prof:v=>Math.sin(PI*(.12+.78*v)),n:8});});}
  if(k.extra==='epaulets'){both(s=>{const q=shoulder(s),c0=[q.c[0]+s*.05,q.hi[1]-.02,q.c[2]+.02],rx=(q.hi[0]-q.lo[0])/2+.10,rz=(q.hi[2]-q.lo[2])/2+.12,sl=a=>-.34*s*Math.cos(a)-.10;grid(26,6,(u,v)=>{const a=-u*2*PI;return[c0[0]+Math.cos(a)*rx*v,c0[1]+.12+sl(a)*v+.30*Math.sqrt(1-v*v),c0[2]+Math.sin(a)*rz*v];},M.acc);disc([c0[0],c0[1]+.32,c0[2]+rz*.62],.24,.24,M.brass,.2);
      grid(26,1,(u,v)=>{const a=-u*2*PI;return[c0[0]+Math.cos(a)*(rx+.05),c0[1]+.18+sl(a)-v*.26,c0[2]+Math.sin(a)*(rz+.05)];},M.brass);for(let j=0;j<18;j++){const a=j/18*2*PI,X=c0[0]+Math.cos(a)*(rx+.04),Z=c0[2]+Math.sin(a)*(rz+.04);T([[X,c0[1]+sl(a),Z],[X+s*.05,c0[1]+sl(a)-.80,Z+.02]],.12,j%2?M.brass:M.trim,{prof:()=>1,n:3});}});
    for(const[d,l]of[[0,1.0],[.24,1.45]]){const q=shoulder(1),P=[];for(let j=0;j<=8;j++){const v=j/8;P.push([q.c[0]-.5-v*(q.c[0]-.7)-d*.4,q.hi[1]-.15-4*v*(1-v)*l-.25*v,ch.hi[2]*(.55+.45*Math.sin(PI*mn(1,.25+v*.6)))+.26]);}T(P,.09,M.brass,{prof:()=>1,n:20});}}
  // headwear
  const ray=(a,r0,r1,wd,m,z,y0)=>lock([[Math.sin(a)*r0,y0+Math.cos(a)*r0,z],[Math.sin(a)*(r0+r1)/2,y0+Math.cos(a)*(r0+r1)/2,z],[Math.sin(a)*r1,y0+Math.cos(a)*r1,z]],wd,m,{flat:.4,n:8,prof:v=>1-.94*v});
  if(H==='dragon'){const lo=a=>.40-.95*Math.pow((1-Math.cos(a))/2,.8);cap(1.14,1.18,lo,1.34,M.headc);band(1.17,1.21,lo,a=>lo(a)+.18,M.brass);
    grid(12,10,(u,v)=>{const q=(u-.5)*2;return hp(q*(.92-.46*v),.90-v*.36+.44*Math.sqrt(1-q*q)*(1-.45*v)+(v>.8?.12:0),.80+v*1.20);},M.headc);grid(10,6,(u,v)=>{const q=(u-.5)*2;return hp(q*(.66-.32*v),.46-.06*v,.90+v*.90);},M.dark);
    both(s=>{lock([[s*.70,.78,1.20],[s*.72,1.02,1.12],[s*.60,1.24,.90]],.22,M.brass,{n:6,prof:drop});lock([[s*.16,.82,1.76],[s*.18,.98,1.70]],.10,M.dark,{prof:()=>1,n:2});for(const z of[1.2,1.45,1.7])lock([[s*(.62-.30*(z-.9)),.50,z],[s*(.62-.30*(z-.9)),.18,z+.04]],.10,M.bone,{prof:v=>1-.9*v,n:4});
      lock([[s*.72,1.02,.20],[s*1.18,1.42,-.10],[s*1.50,2.05,-.45],[s*1.36,2.80,-.62]],.30,M.bone,{prof:v=>1-.90*v,n:18});lock([[s*1.06,.35,-.10],[s*1.45,.48,-.42],[s*1.72,.86,-.80]],.20,M.bone,{prof:v=>1-.90*v,n:10});});
    for(let j=0;j<6;j++){const a=.35+j*.42,y=1.02+.34*Math.cos(a)-.45*mx(0,a-1.4),z=1.15*-Math.sin(a)+.55;lock([[0,.9*y,z*.85],[0,y+.52-.06*j,z-.25]],.24,M.brass,{flat:.4,prof:v=>1-.92*v,n:5});}}
  if(H==='sun'){const lo=a=>.42-.75*Math.pow((1-Math.cos(a))/2,1.2);for(let j=0;j<17;j++){const a=(j-8)/8*2.05;ray(a,.9,j%2?2.05:2.75,j%2?.20:.27,j%2?M.steel:M.brass,-.52,.35);}
    const C=[];for(let j=0;j<=16;j++){const a=(j-8)/8*2.2;C.push([Math.sin(a)*1.42,.35+Math.cos(a)*1.42,-.42]);}lock(C,.13,M.brass,{prof:()=>1,n:34});
    cap(1.13,1.16,lo,1.36,M.brass);band(1.17,1.20,lo,a=>lo(a)+.24,M.steel);grid(4,6,(u,v)=>hp((u-.5)*.26*(1-v*.35),.46-v*.52,1.17+.05*v),M.brass);lock([[0,.98,1.10],[0,.56,1.22]],.24,M.headc,{prof:drop,n:6});both(s=>lock([[s*.24,.70,1.16],[s*.62,1.00,1.00],[s*.80,1.42,.80]],.15,M.steel,{flat:.5,prof:v=>1-.85*v,n:8}));}
  if(H==='laurel')both(s=>{band(1.18,1.20,.64,.76,M.brass);for(let j=0;j<6;j++){const a=.34+j*.46,X=Math.sin(a),Z=Math.cos(a),y=.74-.05*j;for(const e of[1,-1])lock([[s*X*1.22,y,Z*1.22],[s*Math.sin(a-.16)*1.44,y+e*.24+.05,Math.cos(a-.16)*1.42],[s*Math.sin(a-.40)*1.56,y+e*.46+.14,Math.cos(a-.40)*1.52]],.27,M.brass,{flat:.35,n:7,prof:drop});}});
  if(H==='stag'){cap(1.10,1.14,a=>.44-.50*Math.pow((1-Math.cos(a))/2,1.1),1.30,M.bone);grid(12,10,(u,v)=>{const q=(u-.5)*2;return hp(q*(.74-.42*Math.pow(v,.8)),.92-.50*v+.28*Math.sqrt(1-q*q)*(1-.3*v),.80+v*1.15);},M.bone);grid(8,5,(u,v)=>hp((u-.5)*(1.3-.8*v),.44-.04*v,.86+v*1.02),M.dark);
    both(s=>{lock([[s*.50,.90,1.06],[s*.60,.74,1.10]],.23,M.dark,{prof:()=>1,n:3,flat:.6});lock([[s*.12,.62,1.94],[s*.12,.50,1.96]],.09,M.dark,{prof:()=>1,n:2});const A=(P,r)=>lock(P,r,M.wood,{prof:v=>1-.75*v,n:16});A([[s*.55,1.05,.25],[s*1.15,1.55,.0],[s*1.75,2.15,-.12],[s*1.80,3.10,-.05]],.24);A([[s*1.05,1.45,.04],[s*.88,2.00,.32],[s*1.00,2.55,.42]],.16);A([[s*1.62,2.02,-.10],[s*2.30,2.30,-.10],[s*2.62,2.85,-.02]],.17);A([[s*1.80,2.55,-.10],[s*1.45,2.95,.10],[s*1.42,3.35,.16]],.12);
      for(let j=0;j<4;j++)lock([[s*(1.02-.02*j),.20,.20-.30*j],[s*1.22,-.25,.16-.32*j],[s*1.24,-.80-.1*(j%2),.10-.34*j]],.26,M.headc,{flat:.4,n:8,prof:drop});});}
  if(H==='moon'){const C=[],y0=.95,R=1.75;for(let j=0;j<=20;j++){const a=-2.45+j/20*4.9;C.push([Math.sin(a)*R,y0-Math.cos(a)*R+.55,-.55]);}lock(C,.46,M.steel,{flat:.4,n:40,prof:v=>Math.pow(Math.sin(PI*(.02+.96*v)),.8)});lock(C.map(p=>[p[0]*.86,y0+.55+(p[1]-y0-.55)*.86,p[2]+.10]),.10,M.brass,{n:36,prof:v=>Math.sin(PI*(.05+.9*v))});
    for(const[x,y,r]of[[0,2.55,.30],[-.62,2.05,.16],[.62,2.05,.16]]){for(let j=0;j<4;j++){const a=j*PI/2;lock([[x,y,-.35],[x+Math.cos(a)*r*1.7,y+Math.sin(a)*r*1.7,-.35]],r*.5,M.brass,{flat:.5,n:4,prof:v=>1-.92*v});}}
    band(1.05,1.09,.50,.68,M.steel);lock([[0,.94,1.06],[0,.44,1.14]],.20,M.headc,{prof:drop,n:6});both(s=>{lock([[s*.12,.66,1.10],[s*.46,.92,1.00],[s*.70,.72,.88]],.09,M.steel,{prof:v=>1-.6*v,n:8});lock([[s*1.02,.50,.30],[s*1.08,.10,.34],[s*1.08,-.20,.34]],.07,M.steel,{prof:()=>1,n:4});lock([[s*1.08,-.18,.34],[s*1.08,-.46,.34]],.12,M.headc,{prof:drop,n:4});});}
  if(H==='hood'){const open=u=>.80-.02*Math.cos(u*2*PI);grid(44,20,(u,v)=>{const a=(u-.5)*2*PI*.80+PI,th=v*PI*.5,q=Math.cos(th),l=Math.sin(th);const lowr=mx(0,.25-v)*4;return hp(Math.sin(a)*(1.20+.20*lowr)*q,-.95+(2.42)*l+.02,Math.cos(a)*(1.22+.10*lowr)*q-.06-(v>.7?(v-.7)*.9:0));},M.headc);
    const E=[];for(let j=0;j<=12;j++){const a=(j/12-.5)*2;E.push([a*.98*(1-.0*a*a),1.22-2.25*Math.pow(Math.abs(a),2.6),.70+.36*(1-a*a)]);}lock(E,.26,M.headc,{prof:()=>1,n:30});lock([[0,1.35,-.55],[0,1.30,-1.25],[0,.70,-1.75]],.42,M.headc,{n:10,prof:v=>1-.85*v});
    grid(56,9,(u,v)=>{const a=-u*2*PI,X=Math.sin(a),Z=Math.cos(a),h=v*(1+.16*(Math.abs((u*14)%1-.5)*2-.5)*v);return[X*(nx+.30+1.55*Math.pow(h,.8)),ny+.62-.30*h-1.15*h*h,nzc+Z*(nx+.25+.95*Math.pow(h,.8))+.05];},M.headc);lock([[0,-1.25,1.02],[0,-1.48,1.06]],.17,M.brass,{prof:()=>1,n:2});}
  if(H==='octopus'){grid(30,14,(u,v)=>{const a=-u*2*PI,t=v<.35?-.5+v/.35*.7:.2+(v-.35)/.65*(PI/2-.2),q=Math.cos(t)*1.50;return hp(Math.sin(a)*q,1.22+1.42*Math.sin(t),Math.cos(a)*q-.12-.25*v);},M.headc);band(1.17,1.18,.36,.58,M.headc);
    both(s=>{disc(hp(s*.58,1.12,1.18),.40,.46,M.bone,.22);disc(hp(s*.56+.05,1.08,1.40),.19,.26,M.dark,.06);
      for(const[a,l,c]of[[.62,1.0,.5],[1.15,1.75,-.35],[1.8,2.1,.45],[2.5,1.9,-.3]]){const X=s*Math.sin(a),Z=Math.cos(a);lock([[X*1.08,.50,Z*1.08],[X*1.32,.05,Z*1.26],[X*1.28,-l*.6,Z*1.25],[X*1.40+s*c*.4,-l,Z*1.32],[X*1.40+s*c,-l+.12,Z*1.38],[X*1.40+s*c*.9,-l+.42,Z*1.38]],.26,M.headc,{n:22,prof:v=>1-.72*v});for(let i=0;i<4;i++)lock([[X*1.42+.02,.0-i*l*.24,Z*1.36+.12],[X*1.46+.02,-.05-i*l*.24,Z*1.40+.16]],.10,M.trim,{prof:()=>1,n:2});}});
    lock([[.05,.50,1.12],[.10,.18,1.32],[-.18,.05,1.40],[-.26,.26,1.38]],.18,M.headc,{n:14,prof:v=>1-.65*v});for(const[x,y,z]of[[-.35,1.65,.82],[.2,1.90,.55],[.62,1.45,.80],[-.75,1.30,.70]])lock([[x,y,z],[x*1.03,y+.02,z+.12]],.13,M.trim,{prof:()=>1,n:2});}
  if(H==='ghost'||H==='plumed'){const G=H==='ghost',R=a=>G?1.12+.92*Math.pow(.5+.5*Math.cos(3*a),1.1)+.20:2.15,up=a=>G?.5-.5*Math.cos(3*a):.42*Math.pow(.5-.5*Math.sin(a+.4),2)*2,e=(a,v)=>{const g=up(a),r=1.08+(R(a)-1.08)*v;return hp(Math.sin(a)*r,.46+v*(.06+.98*g)-.06*(1-g)*v,Math.cos(a)*r*(G?1.02:.92));};
    cap(1.10,1.12,.42,G?1.28:1.42,M.headc,G?3:4);grid(72,8,(u,v)=>e(-u*2*PI,v),M.headc);grid(72,1,(u,v)=>{const p=e(-u*2*PI,.90+.12*v);return[p[0]*1.005,p[1],p[2]+.03];},M.brass);band(1.14,1.16,.50,.76,G?M.brass:M.trim);
    if(G){lock([[0,1.52,1.18],[0,1.06,1.28]],.50,M.bone,{prof:v=>1-.35*v*v,n:6,flat:.4});lock([[0,1.00,1.32],[0,.72,1.32]],.28,M.bone,{prof:()=>1,n:2,flat:.4});both(s=>lock([[s*.21,1.34,1.56],[s*.21,1.18,1.56]],.14,M.leaf,{prof:()=>1,n:2}));
      for(const[x,z,l,b1]of[[-.95,.10,1.1,-.2],[-.62,-.25,1.7,.15],[-.25,.05,2.1,-.18],[.12,-.30,2.5,.16],[.45,.05,1.9,-.12],[.78,-.20,1.5,.2],[1.02,.15,1.0,-.1],[0,.45,1.3,.15],[-.45,.4,1.0,.1],[.5,.42,1.05,-.1]])lock([[x*.9,1.02,z],[x+b1,1.1+l*.38,z-.05],[x-b1*.8,1.1+l*.72,z-.12],[x+b1*.9,1.1+l,z-.2]],.36,M.leaf,{flat:.6,n:14,prof:v=>v<.25?.6+v*1.6:Math.pow((1-v)/.75,.9)});}
    else{for(const[a,l,m,r]of[[0,1,M.bone,.52],[.16,.8,M.trim,.42]])lock([[1.02,.80,.10-a],[1.55,1.75*l,-.05-a],[1.30,2.70*l,-.60-a],[.20,3.05*l,-1.25-a],[-.85,2.55*l,-1.75-a]],r,m,{flat:.35,n:26,prof:v=>v<.12?.25+v*5:(.86+.14*Math.sin(v*55))*Math.pow(1-(v-.12)/.88,.45)});disc(hp(1.10,.72,.42),.24,.24,M.brass,.18);}}
  // ---- closed helmets and masks. dome: all around the head, open below. plate: a curved piece on it, a0 to a1 around (0 = front), y0 to y1 up, e = how far out
  const dome=(m,lo,hi,rx,rz)=>{rx=rx||1.17;rz=rz||1.22;grid(44,16,(u,v)=>{const a=-u*2*PI,l=typeof lo==='function'?lo(a):lo,t=mx(0,(v-.45)/.55)*PI/2,y=v<.45?l+(.30-l)*v/.45:.30+(hi-.30)*Math.sin(t),q=v<.45?1-.06*(1-v/.45):Math.cos(t);return hp(Math.sin(a)*rx*q,y,Math.cos(a)*rz*q-.02);},m);};
  const plate=(m,a0,a1,y0,y1,e,n,R)=>grid(n||8,4,(u,v)=>{const a=a0+(a1-a0)*u,f=q=>typeof q==='function'?q(u):q,y=f(y1)+(f(y0)-f(y1))*v,r=(R||1.17)+(e||.05);return hp(Math.sin(a)*r,y,Math.cos(a)*(r+.05)-.02);},m);
  const eyes=(m,a,w,y,h,e,tilt)=>both(s=>plate(m,s>0?a-w:-a-w,s>0?a+w:-a+w,u=>y-h+(tilt||0)*(s>0?u:1-u),u=>y+h+(tilt||0)*(s>0?u:1-u),e,5));
  const back=(f,b1)=>a=>f+(b1-f)*(1-Math.cos(a))/2,horn=(P,r,m,n)=>lock(P,r,m,{prof:v=>1-.90*v,n:n||16}),stud=(x,y,z,r,m)=>lock([[x,y,z-.02],[x,y,z+.10]],r,m,{prof:()=>1,n:2});
  const flame=(x,y,z,l,r,b1)=>{for(const[m,q,k]of[['fire',1,1]])lock([[x,y,z],[x+b1,y+l*.35,z-.05],[x-b1*.8,y+l*.7,z-.12],[x+b1*.7,y+l,z-.2]],r*q,M[m],{flat:.6,n:12,prof:v=>v<.25?.6+v*1.6:Math.pow((1-v)/.75,.9)});};
  if(H==='horned'){dome(M.steel,back(-1.02,-.62),1.38);band(1.22,1.27,.36,.60,M.brass);plate(M.brass,-.13,.13,-1.0,1.05,.09,3);eyes(M.dark,.46,.30,.12,.13,.07);for(const[x,y]of[[.35,-.42],[.55,-.42],[.45,-.66],[.65,-.66]])plate(M.dark,x-.06,x+.06,y-.07,y+.07,.07,2);
    both(s=>{horn([[s*1.02,.72,.05],[s*1.75,.72,.08],[s*2.25,1.25,.14],[s*2.22,2.15,.22]],.40,M.bone,20);lock([[s*1.05,.72,.05],[s*1.35,.70,.05]],.46,M.brass,{prof:()=>1,n:3});});}
  if(H==='skull'){dome(M.headc,back(-1.0,-.9),1.40,1.24,1.22);plate(M.bone,-1.05,1.05,u=>-.28-.10*Math.cos((u-.5)*6),u=>1.16-.55*Math.pow(Math.abs(u-.5)*2,2.4),.12,14);plate(M.bone,-.58,.58,-.98,-.22,.12,8);
    eyes(M.dark,.42,.25,.22,.25,.17,.06);plate(M.fire,.34,.50,.14,.28,.20,3);plate(M.fire,-.50,-.34,.14,.28,.20,3);plate(M.dark,-.11,.11,-.22,.02,.17,3);for(const x of[-.42,-.21,0,.21,.42])plate(M.dark,x-.035,x+.035,-.86,-.42,.16,1);plate(M.dark,-.5,.5,-.66,-.58,.165,6);
    both(s=>horn([[s*1.0,.95,.2],[s*1.45,1.35,.35],[s*1.50,2.0,.75]],.26,M.bone,12));}
  if(H==='lion'){for(const[n,r1,z,w,m,o1]of[[17,2.35,-.35,.44,M.leather,.5],[15,1.98,-.02,.40,M.brass,0],[13,1.68,.28,.34,M.leather,.5]])for(let j=0;j<n;j++){const a=(j+o1)/n*2*PI,X=Math.sin(a),Y=Math.cos(a);lock([[X*.8,.15+Y*.8,z+.25],[X*(r1*.75),.15+Y*r1*.75,z+.10],[X*r1,.15+Y*r1-.12,z-.25]],w,m,{flat:.5,n:8,prof:tuft});}
    // the back of the head is mane as well
    for(const[y,R1,l,n]of[[-.55,1.0,.62,8],[-.15,1.12,.66,9],[.28,1.12,.66,8],[.70,.92,.62,7],[1.05,.55,.55,5]])for(let j=0;j<n;j++){const a=PI+((j+.5)/n-.5)*2.7,X=Math.sin(a),Z=Math.cos(a);lock([[X*R1*.9,y+.18,Z*R1-.02],[X*(R1+.24),y-.02,Z*(R1+.26)],[X*(R1+.30),y-l,Z*(R1+.30)]],.34,(j+n)%2?M.leather:M.brass,{flat:.5,n:7,prof:tuft});}
    dome(M.brass,back(-.85,-.4),1.28,1.10,1.18);grid(10,8,(u,v)=>{const q=(u-.5)*2;return hp(q*(.34+.16*v),.42-v*.72+.0*q,1.22+.34*Math.sqrt(1-q*q)*mn(1,.4+v));},M.brass);grid(6,3,(u,v)=>hp((u-.5)*.46*(1-v*.4),-.02-v*.24,1.66-.04*v),M.dark);
    both(s=>{lock([[s*.10,-.34,1.40],[s*.42,-.42,1.30],[s*.52,-.28,1.16]],.20,M.bone,{prof:drop,n:6});horn([[s*.26,-.50,1.36],[s*.26,-.86,1.38]],.10,M.bone,4);lock([[s*.72,1.10,.25],[s*.92,1.52,.18]],.36,M.brass,{n:5,flat:.5});lock([[s*.72,1.16,.42],[s*.86,1.42,.34]],.17,M.dark,{n:4,flat:.5});});
    eyes(M.dark,.50,.20,.42,.13,.09,.10);plate(M.fire,.44,.58,.38,.52,.13,2);plate(M.fire,-.58,-.44,.38,.52,.13,2);plate(M.dark,-.34,.34,-.80,-.62,.10,5);}
  if(H==='king'){dome(M.steel,back(-1.02,-.7),1.25);eyes(M.dark,.40,.33,.14,.10,.07);plate(M.brass,-.10,.10,-1.0,.6,.10,3);plate(M.brass,-.85,.85,-.16,-.04,.09,9);plate(M.brass,-1.0,1.0,.28,.40,.09,9);for(const x of[.28,.46,.64])plate(M.dark,x-.045,x+.045,-.78,-.34,.07,2);
    const cr=(a,y,f)=>hp(Math.sin(a)*(1.27+.16*f),y,Math.cos(a)*(1.31+.16*f)-.02);grid(48,3,(u,v)=>cr(-u*2*PI,.50+v*.50,v*.4),M.brass);band(1.33,1.37,.48,.60,M.brass);
    for(let j=0;j<9;j++){const a=j/9*2*PI,tl=j%2||!j?1.45:1.05,d=.30;for(const o1 of[1,-1])grid(4,6,(u,v)=>{const q=a+o1*(u-.5)*2*d*(1-v)*(v>.55?.75:1);return cr(q,.98+v*tl,.4+v);},M.brass);const p=[Math.sin(a)*1.49,.98+tl-.08,Math.cos(a)*1.53];lock([p,[p[0],p[1]+.18,p[2]]],.17,j%2||!j?M.headc:M.bone,{prof:()=>1,n:3});lock([[Math.sin(a)*1.36,.86,Math.cos(a)*1.40],[Math.sin(a)*1.36,.70,Math.cos(a)*1.40]],.14,j%2?M.bone:M.headc,{prof:()=>1,n:2});}
    grid(28,8,(u,v)=>{const a=-u*2*PI,t=v*PI/2;return hp(Math.sin(a)*1.22*Math.cos(t),.95+1.0*Math.sin(t),Math.cos(a)*1.24*Math.cos(t)-.02);},M.headc);}
  if(H==='inferno'){dome(M.iron,back(-1.04,-.7),1.36);eyes(M.dark,.44,.32,.16,.16,.06,.12);eyes(M.fire,.42,.22,.17,.08,.10,.10);plate(M.iron,-.08,.08,-1.0,1.1,.12,3);for(const x of[-.52,-.30,.30,.52])plate(M.fire,x-.05,x+.05,-.82,-.34,.07,2);plate(M.brass,-1.1,1.1,.40,.52,.08,9);
    both(s=>horn([[s*1.0,.55,.25],[s*1.45,.75,.35],[s*1.62,1.35,.55]],.24,M.iron,12));
    for(const[x,z,l,r1,b1]of[[0,.35,1.5,.42,.16],[-.42,.10,1.75,.46,-.18],[.42,.05,1.7,.46,.18],[0,-.25,2.45,.56,-.20],[-.62,-.45,1.6,.44,.2],[.62,-.45,1.75,.44,-.2],[0,-.80,1.9,.50,.2],[-.3,-.95,1.2,.42,-.2],[.35,-1.0,1.1,.42,.2]])flame(x,.92-.35*Math.abs(z),z,l,r1,b1);}
  // pirate
  if(H==='diver'){grid(40,18,(u,v)=>{const a=-u*2*PI,t=-.95+v*(PI/2+.95),q=Math.cos(t)*1.62;return hp(Math.sin(a)*q,.22+1.52*Math.sin(t),Math.cos(a)*q);},M.brass);grid(40,3,(u,v)=>{const a=-u*2*PI,r1=1.30+.42*(1-v);return hp(Math.sin(a)*r1,-1.42+v*.42,Math.cos(a)*r1);},M.brass);for(let j=0;j<10;j++){const a=(j+.5)/10*2*PI;stud(Math.sin(a)*1.62,-1.24,Math.cos(a)*1.62,.12,M.steel);}
    const port=(a,y,r1)=>{const X=Math.sin(a),Z=Math.cos(a),pt=(b1,q,d)=>{const x=Math.cos(b1)*q,h=Math.sin(b1)*q;return hp(X*(1.44+d)+Z*x,y+h,Z*(1.44+d)-X*x);};grid(24,3,(u,v)=>pt(-u*2*PI,r1*v,.20),M.dark);grid(24,2,(u,v)=>pt(-u*2*PI,r1*(.86+.30*v),.32-.10*v),M.steel);
      for(const d of[-.26,.26])grid(2,6,(u,v)=>pt(Math.atan2((v-.5)*2*r1*.9,d+(u-.5)*.13),Math.hypot((v-.5)*2*r1*.9,d+(u-.5)*.13),.30),M.brass);grid(3,3,(u,v)=>pt(2.3-u*.7,r1*(.45+.28*v),.26),M.ice);};
    port(.0,.16,.80);port(1.45,.22,.42);port(-1.45,.22,.42);lock([[0,1.62,0],[0,2.02,0]],.30,M.brass,{prof:()=>1,n:3});lock([[-.36,1.98,0],[.36,1.98,0]],.13,M.steel,{prof:()=>1,n:4});}
  if(H==='shark'){dome(M.dark,-.95,1.0,1.10,1.10);const lo=a=>.52-1.35*Math.pow((1-Math.cos(a))/2,.7),S=(a,v,e)=>{const f=mx(0,Math.cos(a)),t=v*PI/2,q=Math.cos(t)*(1+(e||0));return[Math.sin(a)*(1.30-.34*f*f)*q,lo(a)+(1.62-lo(a))*Math.sin(t)-.10*f*q,Math.cos(a)*(1.26+1.05*Math.pow(f,1.6))*q-.02];};
    grid(44,16,(u,v)=>hp(...S(-u*2*PI,v)),M.steel);
    for(let j=0;j<11;j++){const p=S((j-5)/5*1.2,0,-.05);lock([[p[0],p[1]+.06,p[2]],[p[0],p[1]-.42,p[2]-.06]],.17,M.bone,{flat:.5,prof:v=>1-.92*v,n:4});}
    grid(18,3,(u,v)=>{const a=(u-.5)*2.5;return hp(Math.sin(a)*1.26,-.70-.38*v,Math.cos(a)*1.50-.04);},M.bone);for(let j=0;j<8;j++){const a=(j-3.5)/3.5*.95;lock([[Math.sin(a)*1.24,-.74,Math.cos(a)*1.46],[Math.sin(a)*1.20,-.38,Math.cos(a)*1.40]],.14,M.bone,{flat:.5,prof:v=>1-.92*v,n:4});}
    both(s=>{const p=S(s*.80,.30,.03);stud(p[0],p[1],p[2],.19,M.dark);for(const a of[1.35,1.60,1.85])lock([.10,.22,.36].map(v=>S(s*a,v,.02)),.07,M.dark,{prof:()=>1,n:4});});for(const d of[.07,-.07])grid(6,8,(u,v)=>hp(d*(1-v),1.35+v*1.35,(d>0?.45-u*1.25:-.80+u*1.25)*(1-v*.72)-v*.95),M.steel);eyes(M.fire,.36,.10,.05,.07,.0);}
  if(H==='coral'){dome(M.brass,back(-1.0,-.3),1.2);eyes(M.dark,.40,.24,.16,.12,.07,-.10);plate(M.brass,-.09,.09,-.36,.40,.13,3);plate(M.dark,-.24,.24,-.68,-.58,.07,4);both(s=>{plate(M.ice,s*.56-.05,s*.56+.05,-.34,-.12,.08,2);});plate(M.brass,-.6,.6,.40,.50,.12,7);
    band(1.26,1.30,.52,.86,M.brass);for(let j=0;j<12;j++){const a=j/12*2*PI;stud(Math.sin(a)*1.32,.69,Math.cos(a)*1.32,.13,j%3?M.bone:M.ice);}
    for(const[a,l]of[[0,1.75],[1.0,1.5],[-1.0,1.5],[1.75,1.75],[-1.75,1.75],[2.6,1.3],[-2.6,1.3]]){const X=Math.sin(a),Z=Math.cos(a),br=(x0,y0,o0,x1,y1,o1,w1)=>lock([[X*o0+x0*Z,y0,Z*o0-x0*X],[X*(o0*.5+o1*.5)+(x0*.35+x1*.65)*Z,y0+(y1-y0)*.45,Z*(o0*.5+o1*.5)-(x0*.35+x1*.65)*X],[X*o1+x1*Z,y1,Z*o1-x1*X]],w1,M.coral,{prof:v=>1-.45*v,n:9});br(0,.8,1.15,.0,.8+l,1.62,.18);br(0,.8+l*.30,1.28,.52,.8+l*.78,1.62,.13);br(0,.8+l*.42,1.32,-.50,.8+l*.95,1.70,.13);stud(X*1.62,.84+l,Z*1.62,.15,M.bone);}}
  if(H==='goldskull'){dome(M.brass,back(-.40,-.55),1.34,1.16,1.20);plate(M.brass,-.62,.62,-1.02,-.20,.02,9);eyes(M.dark,.42,.25,.14,.24,.05,-.05);eyes(M.fire,.42,.10,.14,.10,.08);plate(M.dark,-.11,.11,-.28,-.04,.06,3);for(const x of[-.42,-.21,0,.21,.42])plate(M.dark,x-.035,x+.035,-.88,-.46,.06,1);plate(M.dark,-.52,.52,-.70,-.62,.065,6);
    cap(1.22,1.26,a=>.52-.55*Math.pow((1-Math.cos(a))/2,1.3),1.42,M.headc,3);band(1.25,1.29,a=>.50-.55*Math.pow((1-Math.cos(a))/2,1.3),a=>.74-.55*Math.pow((1-Math.cos(a))/2,1.3),M.trim);
    for(const[dx,dy]of[[-.55,-.95],[-.10,-1.35]])lock([[-.66,-.05,-1.12],[-.95+dx*.4,-.45,-1.35],[-1.05+dx,dy,-1.42]],.30,M.headc,{flat:.4,n:10,prof:v=>.5+.5*v});for(let j=0;j<5;j++){const a=(j-2)*.42,t=1.55+(j===2?.55:j%2?.28:0);lock([[Math.sin(a)*1.22,.72,Math.cos(a)*1.26],[Math.sin(a)*1.32,t,Math.cos(a)*1.32]],.22,M.brass,{flat:.5,prof:v=>1-.88*v,n:6});}stud(0,.80,1.34,.16,M.ice);}
  if(H==='angler'){dome(M.dark,-.95,1.0,1.10,1.10);eyes(M.fire,.40,.13,-.02,.10,.02);grid(36,16,(u,v)=>{const a=-u*2*PI,f=mx(0,Math.cos(a)),t=v*PI/2,lo=.50-1.30*Math.pow((1-Math.cos(a))/2,.6),q=Math.cos(t);return hp(Math.sin(a)*1.46*q,lo+(1.75-lo)*Math.sin(t),Math.cos(a)*(1.40+.32*f)*q-.10);},M.iron);
    grid(26,6,(u,v)=>{const a=(u-.5)*3.6,f=mx(0,Math.cos(a));return hp(Math.sin(a)*(1.34+.14*v),-1.50+.62*v+.30*(1-f),Math.cos(a)*(1.30+.55*f)*(.86+.14*v)-.08);},M.iron);
    for(let j=0;j<9;j++){const a=(j-4)/4*1.2,f=mx(0,Math.cos(a)),X=Math.sin(a),Z=Math.cos(a),y=.54-1.30*Math.pow((1-Z)/2,.6);lock([[X*1.42,y,Z*(1.36+.32*f)-.1],[X*1.38,y-(j%2?.42:.66)*(.4+.6*f),Z*(1.36+.30*f)-.06]],.12,M.bone,{prof:v=>1-.9*v,n:5});if(j<8){const b1=a+.15,g1=mx(0,Math.cos(b1));lock([[Math.sin(b1)*1.42,-.98+.3*(1-g1),Math.cos(b1)*(1.26+.55*g1)-.08],[Math.sin(b1)*1.42,-.98+(j%2?.78:.50),Math.cos(b1)*(1.24+.50*g1)-.08]],.13,M.bone,{prof:v=>1-.9*v,n:5});}}
    both(s=>{stud(s*1.02,1.08,1.02,.25,M.bone);stud(s*1.04,1.08,1.16,.12,M.dark);lock([[s*1.35,.45,-.1],[s*1.95,.75,-.40],[s*2.10,.35,-.65]],.42,M.iron,{flat:.3,n:8});});for(let j=0;j<4;j++)lock([[0,1.66-.18*j,-.35-.30*j],[0,2.15-.22*j,-.65-.36*j]],.18,M.iron,{prof:v=>1-.85*v,n:5});
    lock([[0,1.60,.35],[0,2.60,.30],[.10,3.15,1.05],[.15,2.65,1.85],[.15,2.30,1.95]],.10,M.iron,{prof:()=>1,n:24});lock([[.15,2.42,1.95],[.15,1.86,1.98]],.36,M.fire,{prof:v=>Math.sin(PI*(.12+.76*v)),n:9});}
  // elf
  const leafy=(x,y,z,dx,dy,l,m)=>lock([[x,y,z],[x+dx*l*.5,y+dy*l*.5+.08,z],[x+dx*l,y+dy*l,z-.05]],.24,m||M.leaf,{flat:.4,n:7,prof:drop});
  if(H==='bark'){dome(M.wood,back(-1.02,-.3),1.22,1.12,1.18);for(const[x,y0,y1]of[[-.72,-.8,.2],[-.24,.35,1.0],[.28,.45,1.05],[.74,-.75,.1],[0,-.98,-.72]])plate(M.dark,x-.03,x+.03,y0,y1,.055,1);eyes(M.dark,.40,.22,.12,.17,.07,.14);eyes(M.fire,.40,.09,.12,.08,.10,.05);plate(M.dark,-.34,.34,u=>-.56-.14*Math.sin(u*PI),u=>-.42-.05*Math.sin(u*PI),.07,6);plate(M.wood,-.10,.10,-.32,.36,.16,3);
    both(s=>{horn([[s*.55,.95,.2],[s*.85,1.55,.1],[s*1.35,1.95,.1]],.20,M.wood,12);horn([[s*.80,1.45,.1],[s*.62,1.95,.2],[s*.70,2.35,.2]],.14,M.wood,10);horn([[s*1.0,.55,-.1],[s*1.45,.85,-.2],[s*1.65,1.25,-.2]],.15,M.wood,10);leafy(s*1.30,1.92,.1,s*.7,.6,.7);leafy(s*.68,2.25,.2,s*-.3,.9,.7);leafy(s*1.6,1.2,-.2,s*.9,.2,.65);});
    for(let j=0;j<11;j++){const a=(j-5)/5*2.4;leafy(Math.sin(a)*1.05,.92,Math.cos(a)*1.05,Math.sin(a)*.8,.5+.3*(j%2),.62,j%3?M.leaf:M.cloth);}}
  if(H==='fox'){dome(M.fur,back(-.80,-.55),1.24,1.16,1.18);grid(12,10,(u,v)=>{const q=(u-.5)*2;return hp(q*(.66-.50*v),.24-.42*v+.36*Math.sqrt(1-q*q)*(1-.55*v),.92+1.10*v);},M.fur);grid(12,8,(u,v)=>{const q=(u-.5)*2;return hp(q*(.70-.50*v),.02-.24*v-.34*Math.sqrt(1-q*q)*(1-.6*v)*0-.18,.95+1.00*v);},M.bone);stud(0,.0,2.02,.19,M.dark);
    both(s=>{for(const[y,l]of[[-.10,.62],[-.36,.70],[-.62,.55]])lock([[s*.72,y,.86],[s*1.18,y-.10,.45],[s*(1.05+l*.7),y-.18,.05]],.24,M.bone,{flat:.5,n:8,prof:drop});for(const[m,z,r1,q]of[[M.fur,0,.52,1],[M.dark,.17,.30,.86]])grid(4,8,(u,v)=>hp(s*(.70+.26*v)+(u-.5)*2*r1*(1-v)*.9,.80+v*1.42*q,.22+z-.25*v+.18*Math.sin(u*PI)*(1-v)),m);});for(const s of[1,-1])grid(4,8,(u,v)=>hp(s*(.70+.26*v)-(u-.5)*.94*(1-v),.80+v*1.42,.10-.25*v),M.fur);
    eyes(M.dark,.52,.21,.30,.10,.07,.16);eyes(M.fire,.52,.09,.32,.05,.10,.08);plate(M.bone,-.55,.55,-.82,-.40,.03,6);}
  if(H==='phoenix'){dome(M.brass,back(-.35,.1),1.42,1.20,1.23);lock([[0,.34,1.10],[0,.12,1.62],[0,-.42,1.78]],.34,M.brass,{prof:v=>1-.80*v,n:10});eyes(M.dark,.46,.25,.22,.12,.07,.14);eyes(M.fire,.46,.12,.24,.06,.10,.07);
    both(s=>{for(let j=0;j<3;j++)lock([[s*1.08,.28+.24*j,.30],[s*(1.55+.05*j),.42+.42*j,.0],[s*(2.05-.1*j),.85+.58*j,-.35]],.27,j===1?M.brass:M.fire,{flat:.35,n:10,prof:drop});});
    for(let j=0;j<9;j++){const a=(j-4)/4*.95,l=j%2?1.75:2.35;lock([[Math.sin(a)*.55,.95,.05],[Math.sin(a)*(.5+l*.5),.95+Math.cos(a)*l*.6,-.15],[Math.sin(a)*(.6+l*.85),1.0+Math.cos(a)*l,-.55]],.34,j%2?M.brass:M.fire,{flat:.35,n:12,prof:drop});const X=Math.sin(a)*(.6+l*.80),Y=1.0+Math.cos(a)*l*.90;if(!(j%2))stud(X,Y,-.34,.15,M.ice);}plate(M.headc,-.10,.10,.60,.92,.08,2);}
  if(H==='forest'){dome(M.brass,a=>Math.cos(a)>0?-1.04+.35*(1-Math.cos(a)):-.69+.9*-Math.cos(a),1.18,1.13,1.19);eyes(M.dark,.42,.23,.10,.07,.07,.08);plate(M.brass,-.08,.08,-.36,.42,.14,3);plate(M.dark,-.18,.18,-.64,-.57,.07,4);both(s=>{plate(M.leaf,s*.62-.07,s*.62+.07,-.60,-.06,.08,2);plate(M.leaf,s*.40-.05,s*.40+.05,.34,.80,.08,2);});stud(0,.74,1.20,.17,M.ice);
    both(s=>{const A=(P,r1,m)=>lock(P,r1,m||M.brass,{prof:v=>1-.75*v,n:18});A([[s*.55,.95,.15],[s*1.25,1.45,.0],[s*2.05,1.95,-.10],[s*2.15,3.15,-.05]],.27);A([[s*1.15,1.35,.02],[s*.95,2.00,.25],[s*1.10,2.75,.32]],.19);A([[s*1.95,1.90,-.08],[s*2.65,2.00,-.10],[s*2.95,2.60,.0]],.19);A([[s*2.12,2.45,-.08],[s*1.70,2.90,.05],[s*1.68,3.40,.10]],.14);A([[s*1.55,1.62,-.05],[s*1.60,2.15,.12],[s*1.48,2.55,.2]],.13);
      for(const[x,y,dx,dy]of[[1.1,2.7,.2,1],[2.92,2.5,.7,.7],[2.15,3.05,.3,1],[1.68,3.3,-.5,.9],[1.5,1.5,.2,-1],[2.4,1.95,.4,-1]])leafy(s*x,y,.05,s*dx,dy,.62);});
    for(let j=0;j<13;j++){const a=(j-6)/6*2.7;leafy(Math.sin(a)*1.05,.78,Math.cos(a)*1.08,Math.sin(a)*.9,.35+.35*(j%2),.70,j%3===1?M.cloth:M.leaf);}}
  if(H==='crystal'){dome(M.steel,a=>Math.cos(a)>0?-.42+.55*(1-Math.cos(a)):.13,1.42,1.20,1.24);plate(M.ice,-.95,.95,u=>-.30+.34*Math.pow(Math.abs(u-.5)*2,1.5),u=>.40+.10*Math.pow(Math.abs(u-.5)*2,1.5),.09,10);plate(M.steel,-.06,.06,-.40,.60,.13,2);eyes(M.dark,.42,.15,.10,.06,.13,.05);band(1.18,1.22,.48,.68,M.steel);
    const shard=(x,y,z,dx,dy,l,r1)=>lock([[x,y,z],[x+dx*l*.3,y+dy*l*.3,z],[x+dx*l,y+dy*l,z-.1]],r1,M.ice,{flat:.6,n:6,prof:v=>v<.3?.55+v*1.5:1-(v-.3)/.7*.96});
    for(let j=0;j<9;j++){const a=(j-4)/4*1.25,l=[2.4,1.35,1.9,1.1,1.5][Math.abs(j-4)];shard(Math.sin(a)*1.0,.70+.15*Math.cos(a),-.15+.35*Math.cos(a),Math.sin(a)*.85,.55+.55*Math.cos(a),l,.30);}both(s=>{shard(s*1.95,.55,-.2,s*.35,.95,.95,.20);shard(s*1.55,.0,.1,s*.1,-1,.75,.16);shard(s*2.0,1.75,-.3,s*.25,1,.75,.16);});stud(0,.60,1.24,.18,M.headc);}
  // cutlass
  if(k.cls==='pirate'){const hc=ext(i=>b.a.hand[i]>60&&BP[i*3]<0),q=[hc.c[0]+.05,hc.c[1]-.1,hc.c[2]+.1],nr=v=>{const l=Math.hypot(...v);return v.map(e=>e/l)};
    const d=nr([-.16,-1,.24]),r=nr([1,-.16,.30]),n=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]],at=(l,x,z)=>[0,1,2].map(e=>q[e]+d[e]*l+r[e]*x+n[e]*z);
    T([at(-.95,0,0),at(0,0,0),at(.7,0,0)],.14,M.leather,{prof:()=>1,n:4});T([at(-1.25,0,0),at(-.9,0,0)],.24,M.brass,{prof:v=>Math.sin(PI*(.15+.7*v)),n:6});
    T([at(-1.0,.05,0),at(-.6,.68,0),at(.2,.80,0),at(.75,.45,0)],.12,M.brass,{prof:()=>1,n:12});T([at(.72,-.55,0),at(.74,.1,0),at(.72,.70,0)],.22,M.brass,{n:8,flat:.8});
    const len=5.4,cv=v=>-.55*Math.sin(v*PI*.5)*v*1.5,wd=v=>v<.72?.30+.16*v:(1-v)/.28*.42;
    for(const z of[1,-1])grid(4,18,(u,v)=>{const x=cv(v)+(u-.35)*2*wd(v);return at(.8+v*len,x,z*.10*(1-Math.abs(u-.35)*1.4));},M.blade);}
  // beard for the bearded pirate
  if(k.cls==='pirate'&&k.sex==='male'&&!CLOSED.includes(k.head)){for(const[x,z,l]of[[-.60,.62,.30],[-.36,.88,.42],[-.12,1.02,.55],[.12,1.02,.55],[.36,.88,.42],[.60,.62,.30]])lock([[x,-.66,z],[x*.95,-.92,z+.06],[x*.70,-.95-l*.75,z*.98+.05]],.23,M.hair,{flat:.6,n:10});
    both(s=>lock([[s*.90,-.05,.30],[s*.86,-.45,.42],[s*.70,-.80,.62]],.20,M.hair,{n:10}));
    // along the jaw up to the ear, for the view from the side
    both(s=>{lock([[s*.93,.02,.0],[s*.93,-.38,.10],[s*.84,-.70,.32]],.22,M.hair,{n:10,prof:()=>1});for(const[x,y,z,l]of[[.90,-.42,.10,.34],[.84,-.60,.30,.42],[.74,-.68,.50,.46]])lock([[s*x,y,z],[s*x*.97,y-l*.6,z+.05],[s*x*.86,y-l,z+.12]],.24,M.hair,{flat:.6,n:8});});}
}
// ---- a hero that is ready to show. shape = {W,H,px} from the renderer in marker colours.
// frame(t) gives the picture at tick t (12 a second; leave t out for a still one): glow, colours and light. sparks(g,x,y,t) draws what flies around it when the picture lies at x, y
const HALO={rubygold:['255,84,48','255,196,72'],multiversal:['168,84,255','255,84,190','70,200,255']},FLY={rubygold:['#fffbd8','#ffd860','#ff7048','#a82030'],multiversal:['#ffffff','#a8f4ff','#ff90dc','#8c50e8']};
function dress(shape,h,RAMPS){const{W,H,px}=shape,q=SCHEMES[h.scheme]||{},mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;},
    put=(c,lift,t)=>{c.getContext('2d').putImageData(new ImageData(recolor(px.slice(),h,RAMPS,lift,W,t),W,H),0,0);return c;};
  const base=put(mk(),0,0),light=q.shine?put(mk(),2,0):null,moves=h.scheme==='multiversal',halo=q.mythic?HALO[h.scheme].map(col=>{const solid=mk(),s=solid.getContext('2d');s.drawImage(base,0,0);s.globalCompositeOperation='source-in';s.fillStyle=`rgb(${col})`;s.fillRect(0,0,W,H);
      const o=mk(),g=o.getContext('2d');for(const[r,a]of[[4,.12],[2,.24],[1,.5]]){const e=mk(),k=e.getContext('2d');for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+1)k.drawImage(solid,i,j);g.globalAlpha=a;g.drawImage(e,0,0);}return o;}):null;
  // the places where fire burns, so only they are painted again
  const hot=[],box=[W,H,0,0];for(let i=0;i<px.length;i+=4)if(px[i]===16&&px[i+1]===254&&px[i+3]){const x=i/4%W,y=Math.floor(i/4/W);hot.push([i,x,y]);box[0]=mn(box[0],x);box[1]=mn(box[1],y);box[2]=mx(box[2],x);box[3]=mx(box[3],y);}
  const FIRE=OWN.fire.map(x=>parseInt(x.slice(1),16));let now=null,burnt=-1;
  const burn=t=>{if(!hot.length||burnt===t>>1)return;burnt=t>>1;now=now||base.getContext('2d').getImageData(0,0,W,H);for(const[i,x,y]of hot){const v=FIRE[flicker(px[i+2],x,y,t)];now.data[i]=v>>16;now.data[i+1]=v>>8&255;now.data[i+2]=v&255;}base.getContext('2d').putImageData(now,0,0,box[0],box[1],box[2]-box[0]+1,box[3]-box[1]+1);};
  let top=H;for(let i=3;i<px.length;i+=4)if(px[i]){top=Math.floor(i/4/W);break;}
  const out=mk(),g=out.getContext('2d');let last=0;
  function frame(t){if(t!==undefined&&!moves)burn(t);if(!light||t===undefined&&!halo)return base;const still=t===undefined,T=still?0:t;g.clearRect(0,0,W,H);
    if(halo){const n=halo.length,u=T/26,i=Math.floor(u)%n,f=u%1;g.globalAlpha=1-f;g.drawImage(halo[i],0,0);g.globalAlpha=f;g.drawImage(halo[(i+1)%n],0,0);g.globalAlpha=1;}
    if(moves&&last!==T>>1){last=T>>1;put(base,0,T);}g.drawImage(base,0,0);
    const k=T%48;if(!still&&k<=15){const a=k/15*(W+H*.5+20)-20;for(let y=0;y<H;y+=2){const s=Math.round(a-y*.5);g.drawImage(light,s,y,9,2,s,y,9,2);g.drawImage(light,s+12,y,3,2,s+12,y,3,2);}}return out;}
  function sparks(c,x,y,t){const F=FLY[h.scheme];if(!F||t===undefined)return;const cx=x+W/2,tall=H-7-top,R=tall*.34;for(let i=0;i<16;i++){const life=26+i*7%19,n=t+i*37,p=n%life/life,cy=Math.floor(n/life),e=(i*97+cy*61)%101/101,a=(e*2-1)*R;
      const X=Math.round(cx+a+Math.sin(p*5+i)*3),Y=Math.round(y+H-7-(moves?(i*53+cy*31)%97/97*tall:p*tall*(.5+.5*e))),z=moves?(p<.2||p>.8?0:p<.4||p>.6?1:2):p<.5?1:0;c.fillStyle=F[Math.min(3,moves?1+i%3:Math.floor(p*4))];
      if(moves&&z===2){c.fillRect(X-2,Y,5,1);c.fillRect(X,Y-2,1,5);c.fillStyle=F[0];c.fillRect(X,Y,1,1);}else if(moves&&z===1){c.fillRect(X-1,Y,3,1);c.fillRect(X,Y-1,1,3);}else c.fillRect(X,Y,1+z,1+z);}}
  return{frame,sparks,W,H,moves:!!light||hot.length>0};}
// ---- what a reward is called and how rare it is. name = 'knight/head/dragon' or 'scheme/gold', as in rewards.js
function reward(name){const[a,b,c]=name.split('/');if(a==='scheme'){const q=SCHEMES[b];return{scheme:b,name:q.name,tier:q.mythic?'mythic':q.legendary?'legendary':'common'};}
  const i=ITEMS[a][b].find(i=>i[0]===c);return{cls:a,slot:b,id:c,name:i[1],tier:i[3]==='legendary'?'legendary':'common'};}
// the frame Frames.slot should draw around it
const frame=r=>r.tier==='mythic'?{mythic:r.scheme}:r.tier==='legendary'?{rare:true}:{};
// icons(picture of icons.png) gives a function that returns one icon of 24 x 24 in the colours of a scheme
function icons(im){const c=document.createElement('canvas'),q=c.getContext('2d',{willReadFrequently:true}),made=new Map();c.width=im.width;c.height=im.height;q.drawImage(im,0,0);
  return(cls,slot,id,scheme,hair)=>{const key=[cls,slot,id,scheme,hair].join();if(!made.has(key)){const e=document.createElement('canvas');e.width=e.height=24;const row=Object.keys(ITEMS).indexOf(cls)*4+['head','extra','shorts','shoes'].indexOf(slot),d=q.getImageData(ITEMS[cls][slot].findIndex(i=>i[0]===id)*24,row*24,24,24);
      recolor(d.data,{cls,scheme,hair,extra:slot==='extra'?id:''},(typeof PixelChar!=='undefined'?PixelChar:root.PixelChar).RAMPS,0,24,0);e.getContext('2d').putImageData(d,0,0);made.set(key,e);}return made.get(key);};}
const api={CLOSED,dress,reward,frame,icons,SCHEMES,SCHEME,solo,SUIT,ITEMS,START,HAIR,CLOTH,SLOTS,options,marked,palette,recolor};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Outfit=api;
})(typeof window!=='undefined'?window:globalThis);
