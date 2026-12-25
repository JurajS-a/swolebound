/* What achievements unlock. The numbers are juraj's; which piece belongs to which number was chosen here.
   Works in the page (window.Rewards) and in node. A reward is named 'cls/slot/id' for a piece and 'scheme/id' for a color scheme.
   how: bosses, beast and prs count one class (cls set) or all together; each = heroes with at least `per` beast mode weeks won; weeks = bosses beaten in weeks that follow each other;
   streak = bosses in a row without a loss; quests = quests done. */
(function(root){
'use strict';
const SETS={
  knight:[['bosses',3,'shoes','spiked'],['bosses',5,'shorts','scales'],['bosses',8,'extra','pauldrons'],['bosses',15,'head','dragon'],['bosses',20,'head','king'],['beast',3,'head','sun'],['beast',5,'head','inferno'],['prs',1,'head','skull'],['prs',3,'shoes','winged'],['prs',5,'shorts','champion'],['prs',10,'extra','pelt'],['prs',15,'head','laurel'],['prs',20,'head','lion']],
  elf:[['bosses',3,'shoes','vines'],['bosses',5,'shorts','feathers'],['bosses',8,'extra','moth'],['bosses',15,'head','stag'],['bosses',20,'head','forest'],['beast',3,'head','moon'],['beast',5,'head','phoenix'],['prs',1,'head','fox'],['prs',3,'shoes','fur'],['prs',5,'shorts','petals'],['prs',10,'extra','owl'],['prs',15,'head','hood'],['prs',20,'head','crystal']],
  pirate:[['bosses',3,'shoes','peg'],['bosses',5,'shorts','kraken'],['bosses',8,'extra','anchor'],['bosses',15,'head','octopus'],['bosses',20,'head','goldskull'],['beast',3,'head','ghost'],['beast',5,'head','angler'],['prs',1,'head','shark'],['prs',3,'shoes','sea'],['prs',5,'shorts','chains'],['prs',10,'extra','epaulets'],['prs',15,'head','plumed'],['prs',20,'head','coral']]};
const ALL=[['weeks',5,'emerald'],['streak',10,'obsidian'],['streak',20,'rubygold'],['beast',5,'platinum'],['beast',8,'gold'],['beast',12,'diamond'],['each',3,'multiversal',5],
  ['quests',1,'teal'],['quests',8,'orange'],['quests',20,'violet'],['quests',35,'pink']];
const NAME={knight:'Knight',elf:'Elf',pirate:'Pirate'};
// one full sentence per achievement, so nobody has to guess what is counted
const SAY={bosses:(n,c)=>`Defeat ${n} bosses as the ${NAME[c]}`,beast:(n,c)=>`Win ${n} beast mode weeks ${c?'as the '+NAME[c]:'with any hero'}`,prs:(n,c)=>`Set ${n===1?'a personal record':n+' personal records'} as the ${NAME[c]}`,
  weeks:n=>`Defeat a boss every week for ${n} weeks`,streak:n=>`Defeat ${n} bosses in a row without losing`,each:(n,c,per)=>`Win ${per} beast mode weeks with each of the ${n} heroes`,quests:n=>n===1?'Finish a quest':`Finish ${n} quests`};
const LIST=[...Object.entries(SETS).flatMap(([cls,s])=>s.map(([how,need,slot,id])=>({id:`${cls}-${how}-${need}`,cls,how,need,slot,item:id,gives:`${cls}/${slot}/${id}`,say:SAY[how](need,cls)}))),
  ...ALL.map(([how,need,id,per])=>({id:`all-${how}-${need}`,cls:null,how,need,...(per&&{per}),scheme:id,gives:'scheme/'+id,say:SAY[how](need,null,per)}))];
const BY=Object.fromEntries(LIST.map(a=>[a.gives,a]));
// counts: {knight:{bosses,beast,prs},elf:{...},pirate:{...},weeks,streak,quests}. weeks and streak = the longest run so far, so nothing is taken away again
function have(a,c){const of=k=>c?.[k]?.[a.how]||0;if(a.cls)return of(a.cls);
  if(['weeks','streak','quests'].includes(a.how))return c?.[a.how]||0;const n=Object.keys(SETS).map(k=>c?.[k]?.beast||0);return a.how==='each'?n.filter(x=>x>=a.per).length:n.reduce((x,y)=>x+y,0);}
const unlocked=c=>LIST.filter(a=>have(a,c)>=a.need).map(a=>a.gives);
const api={LIST,BY,have,unlocked};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Rewards=api;
})(typeof window!=='undefined'?window:globalThis);
