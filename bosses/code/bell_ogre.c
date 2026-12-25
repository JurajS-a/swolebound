// The Bell Ogre. ./bell_ogre stand|down out.bin W H SS cx groundy scale [swing]
#include "sculpt.h"
enum{SKIN,BELL,IRON,HIDE,ROPE,HAIR,DARK,BONE,PATINA,NOSE,WHITE,PUPIL,BRASS,RED,CREAM,TONGUE,INSIDE};

#define SWING ARG
 // SWING: how far the rope's end hangs to the side
#define LIFT 9.f // the standing legs are this much longer than the trunk coordinates say
static float bellwall(float r,float y){ // profile of the bell, rim at y 0
 static const float P[][2]={{25.5,0},{23,4.5},{19.8,12},{17.6,22},{16,30},{12,36},{5,39},{0,39.6}};float d=1e9;
 for(int i=0;i<7;i++){float ax=P[i][0],ay=P[i][1],bx=P[i+1][0]-ax,by=P[i+1][1]-ay,t=cl(((r-ax)*bx+(y-ay)*by)/(bx*bx+by*by),0,1);d=mn(d,hypotf(r-ax-bx*t,y-ay-by*t));}
 float k=1.5f; if(y<5)k+=.8f*(1-cl(fabsf(y-1.5f)/3.5f,0,1)); k+=.75f*(1-cl(fabsf(y-8.5f)/1.1f,0,1))+.75f*(1-cl(fabsf(y-28.f)/1.1f,0,1))+.5f*(1-cl(fabsf(y-31.5f)/1.f,0,1));return d-k;}
static S bell(V p,int half){ // half 0 whole and cracked, +1/-1 the two pieces
 float r=hypotf(p.x,p.z),a=atan2f(p.x,p.z);S s={1e9,BELL};float bd=ball(p,v3(0,20,0),36);if(bd>12){s.d=bd;return s;}
 s.d=bellwall(r,p.y);float jag=(fabsf(fmodf(p.y*.21f+20.f,2.f)-1)-.5f)*7.f+(fabsf(fmodf(p.y*.093f+20.f,2.f)-1)-.5f)*6.f;
 // crown loops
 float c=mn(fabsf(hypotf(p.x,p.y-42.5f)-5)-0.f,1e9);c=hypotf(c,p.z)-1.9f;float c2=hypotf(hypotf(p.z,p.y-41.5f)-4.4f,p.x)-1.7f;s.d=smn(s.d,mn(c,c2),1.2f);
 float in=r-(p.y<4.5f?22.5f:p.y<12?22.f-(p.y-4.5f)*.4f:18.6f-(p.y-12)*.2f);
 int inner=in<0&&p.y<36;
 float pt=nz(v3(p.x*.13f,p.y*.10f+3,p.z*.13f))*.6f+nz(v3(a*5.5f+9,p.y*.05f,2))*.55f; // green runs down the sides
 if(pt>.80f||(pt>.66f&&p.y>31))s.m=PATINA; if(inner)s.m=INSIDE;
 if(half){float x=(p.x-jag*.8f)*half;s.d=smx(s.d,-x+.3f,.4f);}
 else{ // crack up the front, open at the rim
  float ca=(a-.30f)*r-jag*.62f,wd=2.9f*(1-p.y/35.f);if(p.z>0&&p.y<34&&wd>0)s.d=smx(s.d,-(fabsf(ca)-wd),.3f);}
 return s;}
static float fing(V p,V k,V d1,V d2,float l,float r){V a=add(k,mul(d1,l)),b=add(a,mul(d2,l*.8f));return smn(limb(p,k,a,r,r*.95f),limb(p,a,b,r*.95f,r*.8f),1.f);}
// w wrist, d along the hand, n out of the back of the hand, curl 0 open .. 1 fist
static float hand(V p,V w,V d,V n,float curl,float side,float k){d=nrm(d);n=nrm(sub(n,mul(d,dot(n,d))));V s=cross(d,n);V c=add(w,mul(d,8*k));
 V q=sub(p,c);q=v3(dot(q,s),dot(q,d),dot(q,n));float h=egg(q,v3(0,0,0),9.2f*k,9.f*k,6.4f*k);
 for(int i=0;i<4;i++){float o=(i-1.5f)*4.7f*k;V kn=v3(o,7.f*k-fabsf(o)*.12f,1.2f*k);float an=curl*1.5f+(1-curl)*(.25f+.1f*i);V a=v3(o*.02f*(1-curl),cosf(an),-sinf(an)),b=v3(0,cosf(an*2.1f),-sinf(an*2.1f));
  h=smn(h,fing(q,kn,a,b,(6.6f-.5f*(i==3)-.4f*(i==0))*k,2.75f*k),1.1f);}
 V ta=v3(side*8.f*k,-2*k,-2*k),tb=curl>.5f?v3(side*4.f*k,8.f*k,-8.5f*k):v3(side*15.f*k,5.f*k,-4.f*k);h=smn(h,limb(q,ta,mix3(ta,tb,.55f),3.6f*k,3.2f*k),2);h=smn(h,limb(q,mix3(ta,tb,.55f),curl>.5f?v3(side*-2*k,8.5f*k,-9.f*k):tb,3.2f*k,2.6f*k),1);return h;}
// foot: a ankle, t toe direction, u up from the sole
static S foot(S s,float*skin,V p,V a,V t,V u,float side){t=nrm(t);u=nrm(sub(u,mul(t,dot(t,u))));V r=cross(u,t);V q=sub(p,a);q=v3(dot(q,r),dot(q,u),dot(q,t));
 float d=egg(q,v3(0,-2,7),11,8,17);d=smn(d,egg(q,v3(0,-3,-6),9,7,8),4);d=smn(d,egg(q,v3(side*-1.5f,-4.5f,16),13,5.4f,9),4);d=smx(d,-(q.y+8.6f),1.5f);
 for(int i=0;i<4;i++){float o=side*(-10.f+i*6.4f),R=i==0?5.2f:3.9f-.3f*i;V c=v3(o,-8.4f+R,24-i*1.7f-(i==0)*.5f);d=smn(d,egg(q,c,R*.98f,R*.9f,R*1.25f),1.2f);s=put(s,egg(q,add(c,v3(0,R*.52f,R*.75f)),R*.62f,R*.42f,R*.6f),BONE);}
 *skin=smn(*skin,d,5);return s;}
static float bump(V p){return(nz(mul(p,.13f))-.5f)*1.1f;}
// torso coordinates: feet at y 0, front is +z, the ogre's left hand is +x
static S ogre(V p){S s={1e9,SKIN};
 float bb=len(sub(p,v3(0,72,4)))-128;if(bb>40){s.d=bb;return s;}
 V hd=DOWN?v3(9,134,-5):v3(0,127,25);
 float ax=fabsf(p.x);V m=v3(ax,p.y,p.z);
 // trunk
 float b=egg(p,v3(0,68,13),38,33,33);b=smn(b,egg(p,v3(0,50,10),36,19,30),6);
 float t=egg(p,v3(0,99,1),39,24,26);t=smn(t,egg(p,v3(0,116,-7),33,17,21),9);t=smn(t,b,7);
 t=smn(t,egg(m,v3(17,97,20),18.5f,12.5f,12),3.0f); // heavy chest
 t=smn(t,egg(m,v3(16,42,-13),20,19,17),6);t=smn(t,limb(p,v3(0,114,2),hd,17,14),7);
 t=smx(t,-ball(p,v3(0,60,48.5f),4.6f),3); // navel
 t=smn(t,ball(m,v3(21,93,31.2f),1.8f),1);
 if(!DOWN)t+=.8f*(1-cl(fabsf(p.y-(80-ax*ax*.006f))/1.6f,0,1))*(p.z>10); // fold above the belly
 // legs
 V hip=v3(19,41,1),kn=DOWN?v3(33,15,4):v3(30,20,11),an=DOWN?v3(33,-9,-17):v3(31,9.5f-LIFT,0);
 float g=smn(limb(m,hip,kn,19,13.5f),limb(m,kn,an,12.5f,9),4);g=smn(g,egg(m,add(mix3(kn,an,.35f),v3(2,0,-5)),10.5f,13,10.5f),4);g=smn(g,ball(m,add(kn,v3(0,1,5)),9.2f),2.5f);
 s=foot(s,&g,m,an,DOWN?v3(.30f,-.30f,1):v3(.34f,0,1),DOWN?v3(0,1,.3f):v3(0,1,0),1);
 // arms
 V el=v3(62,81,4),wr=v3(57,92,28),er=v3(-65,81,2),wl=v3(-53,96,30);V hdL=v3(-.45f,.28f,.75f),hnL=v3(.75f,.5f,.4f),hdR=v3(.10f,.85f,.42f),hnR=v3(-.45f,-.35f,.80f);float cL=1,cR=.93f;
 if(!DOWN){el=P4(v3(63,78,8),v3(68,108,2),v3(54,84,26),v3(68,82,0));wr=P4(v3(55,86,33),v3(59,132,-2),v3(29,82,56),v3(74,66,24));hdL=P4(hdL,v3(-.1f,.6f,.8f),v3(-.6f,-.2f,.75f),v3(-.1f,-.3f,.9f));hnL=P4(hnL,v3(1,.1f,0),v3(.7f,.6f,.3f),v3(1,.2f,.2f));er=P4(er,v3(-62,78,12),v3(-70,92,-10),v3(-72,96,6));wl=P4(wl,v3(-44,88,38),v3(-82,72,-6),v3(-84,122,18));}
 if(DOWN){el=v3(62,74,-17);wr=v3(63,46,-19);hdL=v3(.12f,-1,.10f);hnL=v3(.1f,.0f,-1);cL=.28f;er=v3(-64,88,8);wl=v3(-42,68,35);hdR=v3(1,-.25f,.12f);hnR=v3(.0f,.15f,1);cR=.12f;}
 V sl=DOWN?v3(43,102,-9):v3(43,107,-1),sr=v3(-43,107,-1);
 float A=egg(p,add(sl,v3(1,0,1)),20,19,19);A=smn(A,limb(p,sl,el,16,12.5f),4);A=smn(A,egg(p,add(mix3(sl,el,.55f),v3(0,0,6)),11.5f,12.5f,10),2.5f);
 float F=smn(limb(p,el,wr,12.6f,8.8f),egg(p,mix3(el,wr,.32f),13.5f,13.5f,13.5f),4);A=smn(A,F,3);A=smn(A,hand(p,wr,hdL,hnL,cL,1,1.0f),3);
 float B=egg(p,add(sr,v3(-1,0,1)),20,19,19);B=smn(B,limb(p,sr,er,16,12.5f),4);B=smn(B,egg(p,add(mix3(sr,er,.55f),v3(0,0,6)),11.5f,12.5f,10),2.5f);
 F=smn(limb(p,er,wl,12.6f,8.8f),egg(p,mix3(er,wl,.32f),13.5f,13.5f,13.5f),4);B=smn(B,F,3);B=smn(B,hand(p,wl,hdR,hnR,cR,-1,1.0f),3);
 float sk=smn(smn(t,g,5),mn(A,B),3.5f)+bump(p);
 // warts
 static const float WT[][4]={{-20,112,18,2},{28,74,33,1.8},{34,70,28,1.3},{-26,60,36,1.7},{47,117,14,2},{-50,112,13,1.8},{12,82,43,1.2}};for(int i=0;i<7;i++)sk=smn(sk,ball(p,v3(WT[i][0],WT[i][1],WT[i][2]),WT[i][3]+.6f),1.2f);
 s=put(s,sk,SKIN);
 // iron cuffs with rivets
 {V w[2]={wr,wl},e[2]={el,er};for(int i=0;i<2;i++){V d=nrm(sub(e[i],w[i])),q=sub(p,add(w[i],mul(d,5.5f)));float y=dot(q,d),R=len(sub(q,mul(d,y)));float c=smx(fabsf(R-10.2f)-1.6f,fabsf(y)-4.6f,.8f);c=smn(c,hypotf(R-11.6f,fabsf(y)-4.2f)-1.0f,.6f);s=put(s,c,IRON);}}
 // hide kilt, torn at the hem
 {float a=atan2f(p.x,p.z-3),q=len(v3(p.x/37.f,0,(p.z-4)/33.f));float hem=(DOWN?24:28)+7*nz(v3(a*3.2f+11,1,1))+4*fabsf(sinf(a*4.5f));float fold=sinf(a*13+p.y*.05f)*1.1f+(nz(v3(a*9,p.y*.12f,5))-.5f)*2.f;
  float sh=(q-1.0f-.006f*(48-p.y))*34-fold;float k=smx(fabsf(sh)-1.6f,smx(p.y-51,hem-p.y,1),1);if(DOWN)k=smx(k,-(p.y-28-0*p.z),1);s=put(s,k*.8f,HIDE);}
 // bell rope as a belt, two turns, knot and striped woollen grip
 {float a=atan2f(p.x,p.z-4),q=len(v3(p.x,0,p.z-4)),R=1/len(v3(sinf(a)/39.2f,0,cosf(a)/37.f));for(int i=0;i<2;i++){float yy=51.5f-i*5.4f-4*cosf(a),dr=q-R+i*.4f,dy=p.y-yy,ph=atan2f(dy,dr);s=put(s,hypotf(dr,dy)-3.1f-.55f*sinf(ph*2+a*44),ROPE);}
  V k=DOWN?v3(-13,46,40):v3(-6,46,42);s=put(s,smn(ball(p,k,5.4f),limb(p,add(k,v3(-5,2,-2)),add(k,v3(5,-2,1)),3.6f,3.6f),1.5f)-.5f*sinf(p.x*1.7f+p.y*1.7f),ROPE);
  V e=DOWN?v3(-22,27,38):v3(-6,33,43),f=DOWN?v3(-19,8,33):v3(-5+SWING,9,44);V ab=sub(f,e);float tt=cl(dot(sub(p,e),ab)/dot(ab,ab),0,1),sd=len(sub(p,mix3(e,f,tt)))-(3.2f+2.0f*sinf(tt*3.14f))+.5f*sinf(tt*34);
  s=put(s,limb(p,k,e,2.4f,2.6f),ROPE);s=put(s,sd,((int)floorf(tt*4.99f))%2?CREAM:RED);s=put(s,limb(p,f,add(f,DOWN?v3(2,-7,-3):v3(0,-5,0)),2.2f,2.8f),ROPE);}
 // head
 {V q=sub(p,hd);if(DOWN){q=rx(q,.10f);q=ry(q,-1.20f);q=rz(q,.22f);q=mul(q,.88f);}else{q=ry(q,.06f);q=rx(q,-.20f);}
  float h=egg(q,v3(0,1,0),17.5f,18,17);h=smn(h,egg(q,v3(0,-13,DOWN?6:11),17,10.5f,DOWN?14:16),5);h=smn(h,egg(v3(fabsf(q.x),q.y,q.z),v3(11,-5,11),6.5f,5.5f,5.5f),3);
  V aq=v3(fabsf(q.x),q.y,q.z);
  if(DOWN){ // the face the bell was hiding
   h=smn(h,egg(aq,v3(7.5f,8,14.2f),6.2f,3.0f,4),2.0f);h=smx(h,-egg(q,v3(0,-13.2f,19.2f),5.2f,5.6f,7),1.2f);h=smn(h,egg(aq,v3(19,0,-1),3,6.5f,5),2); // brow, open mouth, ears
   s=put(s,ball(aq,v3(7.4f,2.6f,14.8f),5.6f),WHITE);s=put(s,ball(aq,v3(7.0f,2.3f,19.2f),2.1f),PUPIL);
   s=put(s,egg(q,v3(0,-13,13.5f),6,6,4),DARK);s=put(s,limb(q,v3(1,-16,17),v3(2.5f,-19.5f,21.5f),3.0f,2.4f),TONGUE);
   for(int i=0;i<5;i++)s=put(s,limb(q,v3((i-2)*2.2f,17,-1),v3((i-2)*5.f,25-fabsf(i-2.f)*1.6f,-3+i%2*2),1.6f,.5f),HAIR);
  }else{h=smx(h,-egg(q,v3(0,-13.f,27),11.5f,4.0f,8),1);s=put(s,egg(q,v3(0,-13,20.5f),11.5f,4.6f,4.5f),DARK);
   for(int i=-2;i<=2;i++)s=put(s,box(q,v3(i*3.9f,-15.2f,25.0f-.35f*i*i),v3(1.1f,1.5f,.6f),.4f),BONE);}
  h=smn(h,egg(q,v3(0,DOWN?-17.5f:-19.f,DOWN?16.5f:23.f),10,3.6f,4.5f),2);
  s=put(s,h+bump(p)*.5f,SKIN);
  s=put(s,smn(egg(q,v3(0,DOWN?-3.5f:-4.6f,DOWN?20.f:28.f),5.8f,DOWN?5.2f:4.6f,6.6f),egg(aq,v3(4.8f,DOWN?-5:-6.8f,DOWN?18:25),3.6f,3.2f,3.8f),1.5f),NOSE);
  s=put(s,(DOWN?limb(aq,v3(8.8f,-14.5f,17.5f),v3(10.2f,-6.5f,20.f),2.5f,.7f):limb(aq,v3(9.4f,-16.f,22.5f),v3(11.6f,-5.f,26.f),3.0f,.8f)),BONE); // tusks
  // beard: a bush on the jaw, moustache-free, then one thick braid
  float bz=DOWN?0:6;float bs=egg(q,v3(0,-21,9+bz),15.f,7,11);bs=smn(bs,egg(aq,v3(14.5f,-13,6+bz*.6f),5,9,7),3);bs+=sinf(q.x*1.5f+nz(mul(q,.4f))*4)*.7f;s=put(s,bs,HAIR);
  if(!DOWN){V b0=v3(0,-24,14);V B[5]={{0,-25,21},{1,-34,27},{2,-43,31},{3,-52,33},{4,-60,33}};
   for(int i=0;i<4;i++)for(int k=0;k<3;k++){float u=(i+k/3.f)/4.f,sd=((i*3+k)%2?1:-1);V c=mix3(B[i],B[i+1],k/3.f);float r=7.6f-3.2f*u;c.x+=sd*r*.45f;V z=sub(q,c);z=rz(z,sd*.6f);s=put(s,egg(z,v3(0,0,0),r*.78f,r*1.05f,r*.85f)+sinf(z.x*2.2f)*.25f,HAIR);}
   s=put(s,box(q,v3(4,-62.f,33),v3(2.4f,1.2f,2.4f),1.2f),BRASS);s=put(s,limb(q,v3(4,-63,33),v3(4.5f,-71,32),2.4f,4.0f)+sinf(q.x*2.5f)*.4f,HAIR);
   V z=sub(q,v3(0,-1.5f,1));z=rz(z,.05f);z=rx(z,-.05f);S bl=bell(z,0);s=put(s,bl.d,bl.m);
   s=put(s,egg(z,v3(0,14,0),17,17,17),DARK);
  }else{V B[5]={{7,113,22},{10,104,31},{13,95,35},{13,86,39},{10,77,45}}; // the braid lies over the chest
   for(int i=0;i<4;i++)for(int k=0;k<3;k++){float u=(i+k/3.f)/4.f,sd=((i*3+k)%2?1:-1);V c=mix3(B[i],B[i+1],k/3.f);float r=7.4f-3.0f*u;c.x+=sd*r*.45f;s=put(s,egg(sub(p,c),v3(0,0,0),r*.8f,r*1.02f,r*.8f),HAIR);}
   s=put(s,ball(p,v3(10,75,46),3.4f),BRASS);s=put(s,limb(p,v3(10,73,46),v3(9,66,47),2.2f,3.6f),HAIR);}
 }
 return s;}
static S club(S s,V p,V a,V b){ // a loop end, b ball end
 V d=nrm(sub(b,a));float L=len(sub(b,a)),y=dot(sub(p,a),d);V q=sub(p,add(a,mul(d,y)));float r=len(q);
 float c=smx(r-(2.9f+1.7f*cl(y/L,0,1)),mx(-y,y-L),1);c=smn(c,ball(p,b,14.5f)+(nz(mul(p,.22f))-.5f)*1.6f,5);c=smn(c,limb(p,add(b,mul(d,12)),add(b,mul(d,19)),5.4f,4.2f),2);
 V o=cross(d,nrm(v3(.3f,.1f,1)));float R=hypotf(dot(sub(p,sub(a,mul(d,4))),d),dot(q,nrm(o)));c=smn(c,hypotf(R-5,dot(q,nrm(cross(d,o))))-2,1.2f);return put(s,c,IRON);}
S scene(V p){
 if(!DOWN){p=bend(p,14,-24,22);V q=ry(p,.56f);q.y-=LIFT;S s=ogre(q);return club(s,q,P4(v3(56,74,48),v3(58,128,6),v3(20,72,68),v3(74,62,36)),P4(v3(50,150,-12),v3(40,196,-58),v3(-34,52,112),v3(84,140,-10)));}
 V w=ry(p,.17f),q=v3(w.z,w.x+66,w.y-28);S s=ogre(q);
 if(DOWN==1){ // the two halves: one leans behind the head, one lies open in front
  V a=sub(p,v3(84,2,-6));a=rz(a,.22f);a=ry(a,-1.2f);S h=bell(a,1);s=put(s,h.d,h.m);
  V b=sub(p,v3(59,14,78));b=rz(b,1.40f);b=rx(b,.0f);b=ry(b,-2.0f);h=bell(b,-1);s=put(s,h.d,h.m);}
 return s;}
int main(int n,char**a){return draw(n,a,.10f);}
