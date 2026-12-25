/* Draws every hero of the game away from the page, one at a time. */
importScripts('../kit/pixelchar.js','../kit/outfit.js','../day/zones.js');
const bodies={};
const body=sex=>bodies[sex]||(bodies[sex]=fetch('../kit/'+sex+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(PixelChar.load).catch(e=>{delete bodies[sex];throw e;}));
onmessage=async({data:{key,hero,levels,view}})=>{
  try{const b=await body(hero.sex),all=Object.fromEntries(PixelChar.MUSCLES.map(k=>[k,levels?.[k]??0]));
    const r=PixelChar.render(b,Outfit.marked(hero,PixelChar.RAMPS,{levels:all,...view})),out={key,W:r.W,H:r.H,px:r.data},send=[r.data.buffer];
    if(view.zones){out.zones=muscleMap(PixelChar,b,r);send.push(out.zones.buffer);} // which muscle lies under every pixel of skin, 255 = none
    postMessage(out,send);
  }catch(e){postMessage({key,error:String(e&&e.stack||e)});}
};
