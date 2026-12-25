// One flexing stance for each muscle, and what to ask the hero worker for. Every view is a plain object, so the shared worker can draw it
(function(){
const S={spi:[-2,0,0],che:[-4,0,0],footR:[-1,0,.1,-14],footL:[1,0,.1,14],root:[0,-.3,0],nowep:1,face:'grin'},m=(...a)=>Object.assign({},S,...a);
const FLEX={
 arms:m({turn:-10,armL:{u:[.93,.10,.12],f:[-.16,.97,.06]},armR:{u:[-.93,.10,.12],f:[.16,.97,.06]}}),
 chest:m({turn:-4,spi:[4,0,0],che:[2,0,0],armL:{u:[.72,-.62,.30],f:[-.78,-.22,.58]},armR:{u:[-.72,-.62,.30],f:[.78,-.22,.58]},face:'yell'}),
 shoulders:m({turn:-8,armL:{u:[.96,.02,.20],f:[.30,.42,.85]},armR:{u:[-.96,.02,.20],f:[-.30,.42,.85]}}),
 forearms:m({turn:-6,armL:{u:[.55,-.80,.15],f:[.50,.62,.60]},armR:{u:[-.55,-.80,.15],f:[-.50,.62,.60]}}),
 core:m({turn:-12,spi:[-6,0,0],che:[-6,8,0],armL:{u:[.68,.70,-.05],f:[-.72,.42,-.50]},armR:{u:[-.68,.70,-.05],f:[.72,.42,-.50]}}),
 legs:m({turn:-6,root:[-.2,-.7,0],footL:[1.7,0,1.3,26],footR:[-1.1,0,-.3,-16],kneeL:[.35,0,1],armL:{u:[.72,-.66,-.10],f:[-.62,-.55,.30]},armR:{u:[-.72,-.66,-.10],f:[.62,-.55,.30]}}),
 back:m({turn:172,look:[0,194,0],armL:{u:[-.93,.10,.05],f:[.16,.97,.02]},armR:{u:[.93,.10,.05],f:[-.16,.97,.02]}}),
 calves:m({turn:168,root:[0,.75,0],free:1,footL:[-.75,.95,0,176,32],footR:[.75,.95,0,184,32],armL:{u:[-.72,-.66,.05],f:[.62,-.55,.10]},armR:{u:[.72,-.66,.05],f:[-.62,-.55,.10]}})};
const BIG={px:13,W:256,H:312,yaw:24},SMALL={px:6.35,W:240,H:200,yaw:24};
const TURN=24; // steps of 15 degrees
const bare=(h,...x)=>x.includes(h.extra)?{...h,extra:'none'}:h; // what covers the back comes off, so the muscles show
window.DayPoses={TURN,
 idle:(h,l,i)=>[h,l,{...BIG,pose:'idle',frame:i,zones:true}],
 turn:(h,l,i)=>[bare(h,'cape','pelt'),l,{...BIG,pose:'idle',frame:0,yaw:24+i*360/TURN,zones:true}],
 small:(h,l,pose,i)=>[h,l,{...SMALL,pose,frame:i}],
 // growing from a to b: the old size, a deep breath, too big for a moment, the new size
 flex:(h,l,m,i,a,b)=>[m==='back'||m==='calves'?{...h,extra:'none'}:h,b>a?{...l,[m]:[a,a+(b-a)*.6,Math.min(3,b+.55),b][i]}:l,{...BIG,pose:FLEX[m],frame:0}]};
})();
