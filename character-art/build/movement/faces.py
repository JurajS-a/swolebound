r("pt=(x,y,z)=>c.proj([x,y,z].map((v,k)=>hp[k]+(v-hp[k])*HS)).slice(0,2)","mood=c.pose&&c.pose.face,pt=(x,y,z)=>{const q=[x,y,z].map((v,k)=>hp[k]+(v-hp[k])*HS);return c.proj(c.pose?bp3(c.B[4],q):q).slice(0,2)")
r(".map(Math.floor),{W,H}=c;",".map(Math.floor);},{W,H}=c;")
r("const yaw=((o.yaw%360)+540)%360-180;","const yaw=((o.yaw+(c.pose?Math.atan2(c.B[4][2],c.B[4][10])*180/Math.PI:0))%360+540)%360-180;")
r("row(nx-1,ny-1,[B,B]);row(nx-1,ny,[WH,0]);row(fx,fy-1,[B,B]);row(fx,fy,[0,2]);","row(nx-1,ny-1,[B,B]);row(fx,fy-1,[B,B]);if(mood==='shut'||mood==='pain'){row(nx-1,ny,[1,1]);row(fx,fy,[1,2]);}else{row(nx-1,ny,[WH,0]);row(fx,fy,[0,2]);}")
r("P(tx,ty,2);row(mx-1,my,fem?[hex('#a8484c'),1]:[1,1]);return;}","P(tx,ty,2);if(mood==='yell'||mood==='pain'){row(mx-1,my,[0,0]);row(mx-1,my+1,[hex('#a8484c'),1]);}else if(mood==='grin')row(mx-2,my,[1,WH,WH,1]);else row(mx-1,my,fem?[hex('#a8484c'),1]:[1,1]);return;}")
r("    row(nx-3,ny+3,[5,5]);\n","    row(nx-3,ny+3,[5,5]);\n    if(mood==='shut'||mood==='pain'){row(nx-2,ny-1,[3,3,3]);row(nx-3,ny,[3,4,3,3]);row(nx-3,ny+1,[0,0,0,0]);row(fx-1,ny-1,[3,3,3]);row(fx-1,ny,[3,3,3]);row(fx-1,ny+1,[0,0,0]);}\n    if(mood==='grin'){row(mo-1,my,[lip,WH,WH,lip]);row(mo-1,my+1,[_,lip,lip]);}\n    if(mood==='yell'||mood==='pain'){row(mo-1,my-1,[lip,lip,lip]);row(mo-1,my,[0,0,0]);row(mo-1,my+1,[0,lip,0]);row(mo-1,my+2,[_,lip]);}\n")
r("    for(let y=ny+1;y<ty;y++){P(tx-1,y,5)","    if(mood==='shut'||mood==='pain'){row(nx-3,ny-1,[3,3,3,3,2]);row(nx-2,ny,[0,0,0,2]);row(fx-1,ny-1,[2,2,2]);row(fx-1,ny,[0,0,0]);}\n    for(let y=ny+1;y<ty;y++){P(tx-1,y,5)")
r("    row(mo-2,my,[1,1,1,1]);row(mo-1,my+1,[3,3,2]);","    if(mood==='yell'||mood==='pain'){row(mo-2,my-1,[_,1,1,1]);row(mo-2,my,[1,WH,WH,1]);row(mo-2,my+1,[1,0,0,1]);row(mo-1,my+2,[1,1]);}else if(mood==='grin'){row(mo-2,my-1,[1]);row(mo-2,my,[1,WH,WH,WH,1]);row(mo-1,my+1,[1,1,1]);}else{row(mo-2,my,[1,1,1,1]);row(mo-1,my+1,[3,3,2]);}")
# ---- every side: the hand-drawn three-quarter face stays as it is, the other views get their own, left-looking ones are mirrored
r("if(yaw<4||yaw>48)return; // hand-drawn for the three-quarter view","const turn=Math.abs(yaw),flip=yaw<0&&turn>=8;if(turn>112)return;const side=turn<8?'front':turn<=52?'':turn<80?'steep':'profile'; // '' = the three-quarter view")
r("const P=(x,y,k)=>{if(x<0","const P=(x,y,k)=>{if(flip)x=W-1-x;if(x<0")
r("const[nx,ny]=pt(-L.eye[0],L.eye[1],L.eye[2]),[fx,fy]=pt(L.eye[0],L.eye[1],L.eye[2]),[tx,ty]=pt(...L.nose),[mx,my]=pt(...L.mouth);",
"const fp=(x,y,z)=>{const q=pt(x,y,z);return flip?[W-1-q[0],q[1]]:q;},sx=flip?-1:1,[nx,ny]=fp(-sx*L.eye[0],L.eye[1],L.eye[2]),[fx,fy]=fp(sx*L.eye[0],L.eye[1],L.eye[2]),[tx,ty]=fp(...L.nose),[mx,my]=fp(...L.mouth);\n  if(side)return faceSide(side,o,{P,row,nx,ny,fx,fy,tx,ty,mx,my,B,I,WH,R,fem,mood,small:o.px<8.5});")
r("const mix=(a,b,t)=>","""// straight from the front, turned far, and in profile
function faceSide(side,o,c){
  const{P,row,nx,ny,fx,tx,ty,mx,my,B,I,WH,R,fem,mood,small}=c,_=null,E=mix(I,R[0],.35),br=fem&&B[1]!==254?mix(B,R[2],.45):B,lip=mix(hex('#b0484c'),R[2],.3),shut=mood==='shut'||mood==='pain',open=mood==='yell'||mood==='pain';
  if(small){
    if(side==='front'){for(let y=ny-2;y<=my+1;y++)for(let x=nx-2;x<=fx+2;x++)P(x,y,x>tx?3:4);
      row(nx-1,ny-1,[B,B]);row(fx,ny-1,[B,B]);if(shut){row(nx-1,ny,[1,1]);row(fx,ny,[1,1]);}else{row(nx-1,ny,[WH,0]);row(fx,ny,[WH,0]);}P(tx,ty,2);row(mx-1,my,fem?[lip,lip]:[1,1]);}
    else{for(let y=ny-1;y<=my+1;y++)for(let x=nx-1;x<=tx;x++)P(x,y,4);row(nx-1,ny-1,[B,B]);row(nx-1,ny,shut?[1,1]:side==='steep'?[WH,0]:[0,2]);row(mx-1,my,fem?[lip,lip]:[1,1]);}
    return;}
  if(side==='front'){
    for(let y=ny-5;y<=my+1;y++)for(let x=nx-4;x<=fx+4;x++)P(x,y,x>tx+2?3:4);
    if(fem){row(nx-3,ny-4,[br,br,br]);row(nx-1,ny-3,[br,br]);row(fx,ny-3,[br,br]);row(fx+1,ny-4,[br,br,br]);}
    else{row(nx-3,ny-3,[B,B,B]);row(nx-1,ny-2,[B,B,B]);row(fx-2,ny-2,[B,B,B]);row(fx,ny-3,[B,B,B]);}
    if(shut){row(nx-2,ny,[0,0,0,0]);row(fx-2,ny,[0,0,0,0]);}
    else{if(fem){P(nx-3,ny-1,0);P(fx+3,ny-1,0);}row(nx-2,ny-1,[0,0,0,0]);row(fx-1,ny-1,[0,0,0,0]);row(nx-2,ny,[WH,E,0]);row(fx-1,ny,[WH,E,0]);
      if(fem){row(nx-2,ny+1,[WH,E,3]);row(fx-1,ny+1,[WH,E,3]);}else{row(nx-2,ny+1,[3,3,3]);row(fx-1,ny+1,[2,2,2]);}}
    if(!fem)for(let y=ny+1;y<ty;y++){P(tx,y,5);P(tx+1,y,3);}else{P(tx,ty-2,5);P(tx,ty-1,5);}
    row(tx-1,ty,fem?[3,4,2]:[3,5,2]);if(!fem)row(tx-1,ty+1,[2,2,1]);
    if(open){row(mx-1,my-1,fem?[lip,lip,lip]:[1,1,1]);row(mx-2,my,fem?[_,0,0,0]:[1,WH,WH,WH,1]);row(mx-1,my+1,[0,0,0]);row(mx-1,my+2,fem?[lip,lip,lip]:[1,1,1]);}
    else if(mood==='grin'){row(mx-2,my,[fem?lip:1,WH,WH,WH,fem?lip:1]);row(mx-1,my+1,fem?[lip,lip,lip]:[1,1,1]);}
    else if(fem){row(mx-2,my-1,[2,_,_,_,2]);row(mx-1,my,[lip,lip,lip]);row(mx-1,my+1,[_,mix(lip,R[4],.35)]);}else{row(mx-2,my,[1,1,1,1,1]);row(mx-1,my+1,[3,3,3]);}
    return;}
  const st=side==='steep',ex=nx;
  for(let y=ny-4;y<=my+1;y++)for(let x=ex-4;x<=tx+1;x++)P(x,y,4);
  if(fem)row(ex-2,ny-4,[br,br,br,br]);else{row(ex-2,ny-3,[B,B]);row(ex-1,ny-2,[_,B,B,B]);}
  if(shut)row(ex-2,ny,[0,0,0,0]);
  else{row(ex-2,ny-1,fem?[0,0,0,0]:[0,0,0,0]);if(fem)P(ex-3,ny-2,0);row(ex-1,ny,st?[WH,E,0]:[WH,E]);row(ex-1,ny+1,fem?[3,E]:[3,3]);}
  if(!fem)row(tx-2,ty,[3,3]);P(tx-2,ty,2);
  if(open){row(mx-2,my-1,fem?[lip,lip,lip]:[1,1,1]);row(mx-2,my,fem?[0,0,0]:[1,WH,WH]);row(mx-2,my+1,[0,0,0]);row(mx-2,my+2,fem?[lip,lip]:[1,1]);}
  else if(mood==='grin'){row(mx-3,my,[fem?lip:1,WH,WH,WH]);row(mx-2,my+1,fem?[lip,lip]:[1,1]);}
  else if(fem){row(mx-1,my,[lip,lip,lip]);row(mx-1,my+1,[mix(lip,R[4],.35)]);}else row(mx-2,my,[1,1,1]);
}
const mix=(a,b,t)=>""")
