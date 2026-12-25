/* Short retro sounds, made in the browser from plain waves: no files. game.sound(name) plays one, game.mute(true) turns them off.
   A browser allows sound only after the first press, so nothing plays before that. */
window.SwoleSound=game=>{
  const KEY='swolebound-muted';let ctx=null,out=null,last={};game.muted=game.box.get(KEY)==='1';
  const Audio=window.AudioContext||window.webkitAudioContext;
  function ready(){if(!Audio||game.muted)return null;if(!ctx){try{ctx=new Audio();}catch{return null;}out=ctx.createGain();out.gain.value=.16;const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=5200;out.connect(soft);soft.connect(ctx.destination);}
    if(ctx.state!=='running')ctx.resume().catch(()=>{});return ctx;}
  // a tone from one pitch to another; type square or triangle
  function tone(at,from,to,long,loud=1,type='square'){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type=type;o.frequency.setValueAtTime(from,t);if(to!==from)o.frequency.exponentialRampToValueAtTime(to,t+long);
    g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.001,t+long);o.connect(g);g.connect(out);o.start(t);o.stop(t+long+.02);}
  // a stepped hiss for blows
  let hiss=null;
  function noise(at,long,loud,pitch){if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate>>1,ctx.sampleRate);const d=hiss.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%6===0)v=Math.random()*2-1;d[i]=v;}}
    const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),t=ctx.currentTime+at;s.buffer=hiss;f.type='lowpass';f.frequency.setValueAtTime(pitch,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,pitch/6),t+long);
    g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.001,t+long);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+long+.02);}
  const N={C4:262,E4:330,G4:392,A4:440,C5:523,D5:587,E5:659,G5:784,C6:1047,E6:1319},run=(list,step,long,loud=.6)=>list.forEach((n,i)=>tone(i*step,N[n],N[n],i===list.length-1?long*2.4:long,loud));
  const PLAY={
    tap:()=>tone(0,420,300,.05,.35),
    back:()=>tone(0,300,210,.06,.35),
    train:()=>{noise(0,.12,.9,900);tone(0,130,70,.16,1,'triangle');},
    grow:()=>[0,1,2,3].forEach(i=>tone(i*.09,220*1.26**i,220*1.26**(i+.7),.1,.5)),
    quest:()=>run(['E5','G5','C6'],.08,.12,.45),
    record:()=>run(['C5','E5','G5','E5','G5','C6'],.065,.1,.5),
    rest:()=>{tone(0,392,392,.25,.6,'triangle');tone(.2,294,294,.45,.6,'triangle');},
    day:()=>{tone(0,262,392,.14,.5,'triangle');tone(.12,392,392,.2,.5,'triangle');},
    strike:()=>{noise(0,.14,1,2600);tone(0,190,70,.12,.8);},
    heavy:()=>{noise(0,.3,1.3,3200);tone(0,150,42,.3,1.1);tone(.02,700,180,.12,.4);},
    block:()=>{tone(0,980,760,.07,.5);tone(.03,1480,1180,.12,.35);},
    hurt:()=>{noise(0,.2,1,1200);tone(0,240,90,.22,.7);},
    win:()=>{run(['C5','C5','C5','E5','G5','E5','G5','C6'],.11,.13,.55);[[0,'C4'],[.33,'E4'],[.55,'G4'],[.77,'C4']].forEach(([t,n])=>tone(t,N[n],N[n],.3,.7,'triangle'));},
    lose:()=>[392,349,311,262].forEach((f,i)=>tone(i*.2,f,f*(i===3?.94:1),i===3?.7:.2,.6,'triangle'))};
  game.sound=name=>{const p=PLAY[name];if(!p||document.hidden)return;const n=performance.now();if(n-(last[name]||-1e4)<60||!navigator.userActivation?.hasBeenActive&&navigator.userActivation)return;last[name]=n;if(ready())try{p();}catch{}};
  game.mute=v=>{game.muted=!!v;game.box.set(KEY,v?'1':'0');if(v)ctx?.suspend().catch(()=>{});else game.sound('quest');};
  // every button on every screen
  document.getElementById('stage').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)game.sound(/^(back|done|main screen)/i.test(b.getAttribute('aria-label')||'')?'back':'tap');},true);
};
