// Skull Crusher: a giant skeleton. He swings his mace the way the exercise goes: from behind his own head.
#include "human.h"
enum{BONE,DARK,GLOW,IRON,GOLD,LEATHER,CLOTH,WRAP,BAND,STRIPE,WOOD};
static ARM L[5]={{{68,90,4},{60,72,38},{-.1f,.1f,1},{1,.1f,0},1},{{70,94,-2},{66,74,30},{0,0,1},{1,.1f,0},1},{{72,96,-12},{78,72,8},{.2f,-.2f,1},{1,.1f,0},1},{{74,106,-10},{92,88,8},{.7f,-.3f,.6f},{.6f,.2f,-.6f},1},{{68,106,-12},{76,70,-16},{.1f,-1,0},{0,0,-1},.2f}};
static ARM R[5]={{{-70,92,8},{-72,74,38},{-.1f,.1f,1},{0,0,0},1},{{-58,142,0},{-42,128,-24},{.5f,-.3f,-.6f},{0,0,0},1},{{-66,108,34},{-74,96,68},{-.1f,-.2f,1},{0,0,0},1},{{-74,114,-6},{-92,138,4},{-.4f,1,0},{0,0,0},1},{{-66,114,4},{-50,92,27},{.8f,-.5f,.2f},{0,.3f,1},.15f}};
static const V B[4]={{-.34f,.93f,.10f},{.80f,.40f,-.42f},{-.88f,.10f,.45f},{-.75f,.55f,-.35f}};
static S mace(S s,V p,V a,V d,float up){d=nrm(d);V q=local(p,a,d,v3(.2f,.1f,1));if(len(sub(q,v3(0,up*.5f,0)))>up*.5f+46)return put(s,len(sub(q,v3(0,up*.5f,0)))-up*.5f-36,IRON);s=put(s,limb(q,v3(0,-20,0),v3(0,up,0),3.2f,3.2f),WOOD);for(int i=0;i<5;i++)s=put(s,ring(q,v3(0,-10+i*4.4f,0),nrm(v3(.2f,1,0)),2.6f,1.7f),WRAP);s=put(s,ball(q,v3(0,-22,0),4.8f),GOLD);
 V z=sub(q,v3(0,up+13,0));s=put(s,ball(z,v3(0,0,0),16.5f)+(nz(mul(z,.2f))-.5f)*1.4f,IRON);s=put(s,smx(hypotf(q.x,q.z)-6.6f,fabsf(q.y-up+4)-3.4f,1),GOLD);for(int i=0;i<13;i++){float y=1-2*(i+.5f)/13,r=sqrtf(1-y*y),t=i*2.4f;V n=v3(r*cosf(t),y,r*sinf(t));s=put(s,limb(z,mul(n,15),mul(n,25),4.2f,.5f),GOLD);}return s;}
static S plate(S s,V p,V c,V n,float R){n=nrm(n);V q=sub(p,c);if(len(q)>R+14)return put(s,len(q)-R-5,IRON);float y=dot(q,n);V o=sub(q,mul(n,y));float r=len(o);float d=smx(r-R,fabsf(y)-3.4f,1.6f);d=smx(d,-smx(fabsf(r-R*.60f)-R*.20f,1.8f-y,.6f),.6f);V u=nrm(cross(n,v3(.1f,1,.2f))),w=cross(u,n);for(int i=0;i<3;i++){float t=i*2.094f+.5f;V h=add(mul(u,cosf(t)*R*.60f),mul(w,sinf(t)*R*.60f));V k=sub(o,h);V tg=add(mul(u,-sinf(t)),mul(w,cosf(t)));float al=dot(k,tg);d=smx(d,-(len(sub(k,mul(tg,cl(al,-5,5))))-3.6f),.6f);}s=put(s,d,IRON);s=put(s,smx(fabsf(r-R+1.2f)-1.6f,fabsf(y)-4.4f,.8f),BAND);return put(s,smx(r-5.4f,fabsf(y)-6,1),GOLD);}
static float bone_(V p,V a,V b,float r){V d=nrm(sub(b,a)),sd=nrm(cross(d,v3(.3f,.1f,1)));float k=limb(p,a,b,r,r*.92f);V e[2]={a,b};for(int i=0;i<2;i++)for(int j=-1;j<=1;j+=2)k=smn(k,ball(p,add(e[i],mul(sd,j*r*.62f)),r*1.28f),r*.55f);return k;}
static float two(V p,V a,V b,float r){V d=nrm(sub(b,a)),sd=nrm(cross(d,v3(.3f,.2f,1)));float k=mn(limb(p,add(a,mul(sd,r*.7f)),add(b,mul(sd,r*.62f)),r,r*.72f),limb(p,sub(a,mul(sd,r*.7f)),sub(b,mul(sd,r*.62f)),r*.72f,r*.92f));k=smn(k,ball(p,a,r*1.55f),r*.5f);return smn(k,ball(p,b,r*1.45f),r*.5f);}
static S body(V p){S s={1e9,BONE};float bb=len(sub(p,v3(0,90,0)))-124;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];if(!DOWN)r.n=backr(B[POSE],r.d);
 float k=limb(p,v3(0,54,-4),v3(0,130,-3),6.6f,5.6f);{float f=fmodf(p.y+300,8.5f)-4.25f;k+=1.1f*cl(fabsf(f)-2.6f,0,1.6f);}
 for(int i=0;i<6;i++){float a=33-(i>2)*(i-2)*3.f-(i<1)*5,c=23-(i>2)*(i-2)*1.8f-(i<1)*4,rr=len(v3(p.x/a,0,(p.z+1)/c)),y=119-i*9.4f-(p.z+4)*.22f+fabsf(p.x)*.06f;float q=hypotf((rr-1)*c,(p.y-y)*.86f)-3.5f;if(i>3)q=smx(q,(p.z>0?9+(i-4)*7-fabsf(p.x):-9),1);k=mn(k,q);}
 k=mn(k,box(p,v3(0,101,21),v3(3.4f,17,1.4f),1.8f));k=smn(k,limb(m,v3(4,121,17),v3(44,122,2),3.8f,3.8f),1);k=smn(k,egg(m,v3(30,112,-16),13,16,4.5f),2);
 k=mn(k,smn(egg(m,v3(13,57,-3),13.5f,10,9.5f),box(p,v3(0,50,-1),v3(6,3,5),4),4));
 V sl=v3(49,113,-3),sr=v3(-49,113,-3);k=mn(k,mn(bone_(p,sl,l.e,6.6f),bone_(p,sr,r.e,6.6f)));k=mn(k,mn(two(p,l.e,l.w,5.2f),two(p,r.e,r.w,5.2f)));k=mn(k,mn(hand(p,l.w,l.d,l.n,l.c,1,1.20f),hand(p,r.w,r.d,r.n,r.c,-1,1.20f))+.6f);
 V hp=v3(17,54,0),kn=DOWN?v3(24,30,4):v3(23,31,8),an=DOWN?v3(25,6,-13):v3(23,9,0);for(int i=-1;i<=1;i+=2){V q=v3(p.x*i,p.y,p.z-(i<0?DOWN?0:3:0));k=mn(k,mn(bone_(q,hp,kn,6.4f),two(q,kn,an,5.f)));V a=add(an,v3(0,-1,1));V d=nrm(DOWN?v3(.3f,.3f,1):v3(.35f,-.12f,1));float f=smn(egg(q,add(a,v3(0,-2,-2)),7,6.4f,8),limb(q,a,add(a,mul(d,14)),6,4.6f),3);for(int j=-1;j<=1;j++){V sd=nrm(cross(v3(0,1,0),d)),t=add(add(a,mul(d,13)),mul(sd,j*4.6f));t.y-=1.6f;f=smn(f,limb(q,t,add(t,add(mul(d,7),v3(0,-1,0))),2.8f,2.2f),1);}if(!DOWN)f=smx(f,.6f-q.y,1);k=mn(k,f);
  V u=nrm(sub(an,kn));for(int j=-1;j<=1;j++){float y=dot(sub(q,kn),u)-j*5.2f;V o=sub(q,add(kn,mul(u,dot(sub(q,kn),u))));s=put(s,smx(len(o)-11.4f,fabsf(y)-2.9f,1.8f),j?BAND:STRIPE);}}
 s=put(s,(k+(nz(mul(p,.2f))-.5f)*.8f)*.88f,BONE);s=put(s,egg(p,v3(0,101,-3),26,25,16),DARK);
 // rag, belt
 {float hem=26+ragged(atan2f(p.x,p.z),1,7)*1.4f,q=skirt(p,25,18,64,.0075f,6,2.4f);float c=smx(fabsf(q)-1.4f,smx(p.y-66,hem+(fabsf(p.x)>13?10+fabsf(p.x)*.5f:0)-p.y,1),1);s=put(s,c*.75f,CLOTH);float g=len(v3(p.x/22.f,0,p.z/16.f));s=put(s,smx((g-1)*16,fabsf(p.y-65)-9,2),LEATHER);}
 s=belt(s,p,25.5f,20.f,66,8.f,LEATHER,GOLD);
 // spiked shoulders
 for(int i=-1;i<=1;i+=2){V q=v3((p.x-i*51)*i,p.y-120,p.z+3);q=rz(q,.32f);float d=egg(q,v3(0,0,0),20,15,19);d=smx(d,-q.y-3-q.x*.0f,1);d=mx(d,-egg(q,v3(0,-2,0),17,12,16));s=put(s,d,IRON);s=put(s,smx(fabsf(hypotf(q.x/20,q.z/19)*19.5f-19.2f)-1.8f,fabsf(q.y+1.6f)-2.4f,1),GOLD);static const float K[4][3]={{3,13,0},{13,8,5},{-6,12,7},{10,9,-9}};for(int j=0;j<4;j++){V a=v3(K[j][0],K[j][1],K[j][2]);s=put(s,limb(q,a,mul(a,1.75f),3.6f,.5f),GOLD);}}
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int j=0;j<4;j++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),1+j*4.f)),nrm(sub(add(e[i],v3(0,j%2?3:-3,0)),w[i])),7.4f+j*.3f,2.3f),WRAP);}
 V hd=DOWN?v3(2,150,-4):v3(0,150,13),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.22f);}else{q=ry(q,.04f);q=rx(q,P4(.06f,-.10f,.16f,-.28f));}q=mul(q,1/1.32f);S h=skull((S){1e9,BONE},q,BONE,DARK,GLOW,P4(1.4f,4,7,6)+DOWN*4,DOWN);
 {float R=len(v3(q.x/13.4f,0,(q.z+1)/14.4f)),y=q.y-10.5f-q.z*.08f;h=put(h,smx(fabsf((R-1)*13.6f)-1.5f,fabsf(y)-3.4f,1),fabsf(y)<1.1f?STRIPE:BAND);V t=sub(q,v3(13,10,-7));h=put(h,limb(t,v3(0,0,0),v3(9,-7,-6),2.4f,1.6f),BAND);h=put(h,limb(t,v3(0,0,0),v3(11,1,-7),2.4f,1.6f),BAND);
  h=put(h,h.d,h.m);float cr=mn(limb(q,v3(-6,17,8),v3(-3,12.5f,12),.8f,.8f),limb(q,v3(-6,17,8),v3(-9,15,6),.8f,.7f));if(h.m==BONE)h.d=smx(h.d,-cr,.4f);}
 return put(s,h.d*1.32f,h.m);}
S scene(V p){
 if(!DOWN){p=bend(p,12,-22,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];r.n=backr(B[POSE],r.d);s=mace(s,q,grip(r,1.2f),B[POSE],P4(48,34,44,44));return plate(s,q,add(add(l.w,mul(nrm(l.d),20)),v3(0,2,0)),P4(v3(-.10f,.05f,1),v3(.1f,.1f,1),v3(.3f,.1f,1),v3(.6f,.3f,.8f)),30);}
 V w=ry(p,.17f),q=v3(w.z,w.x+74,w.y-22);S s=body(q);s=mace(s,p,v3(-52,8,58),v3(1,.10f,-.02f),46);return plate(s,p,v3(-84,16,26),v3(-.3f,.8f,.6f),25);}
int main(int n,char**a){return draw(n,a,.10f);}
