// The Calf Raiser: a minotaur with enormous calves, and a whole army of little ones.
#include "human.h"
enum{SKIN,MANE,PALE,HORN,EYE,DARK,GOLD,LEATHER,SHORTS,WRAP,HOOF,BAND,STRIPE,CALF,SPOT,PINK};
static const ARM L[5]={{{78,118,0},{72,146,10},{-.25f,.25f,1},{0,-1,.25f},.12f},{{72,138,0},{27,164,14},{-.35f,.2f,1},{0,-1,.2f},.12f},{{74,98,-8},{76,68,10},{0,-.6f,.8f},{1,.2f,0},1},{{82,106,-8},{100,86,10},{.7f,-.3f,.5f},{.4f,1,0},.2f},{{72,106,-12},{78,66,-16},{.1f,-1,0},{0,0,-1},.2f}};
static const ARM R[5]={{{-76,88,8},{-74,66,40},{.1f,.1f,1},{-1,.1f,0},1},{{-72,138,0},{-27,164,14},{.35f,.2f,1},{0,-1,.2f},.12f},{{-74,104,36},{-74,100,76},{0,-.45f,1},{0,1,.45f},.30f},{{-82,114,-6},{-98,140,6},{-.3f,1,.1f},{0,-.1f,-1},.2f},{{-72,112,4},{-54,88,27},{.7f,-.6f,.2f},{0,.3f,1},.2f}};
static S calf(S s,V p,V c,float yaw,float roll,float pit,int seed,float gait){ // one of the army; c is the ground under it
 V q=sub(p,add(c,v3(0,15,0)));if(len(q)>38)return put(s,len(q)-30,CALF);q=ry(q,yaw);q=rx(rz(q,roll),pit);V a=v3(fabsf(q.x),q.y,q.z);
 float d=egg(q,v3(0,0,-2),8.4f,8,12.5f);for(int i=0;i<2;i++)for(int j=-1;j<=1;j+=2){float z=i?6.5f:-10,g=gait*(i?1:-1)*4*j;V u=v3(q.x*j,q.y,q.z);d=smn(d,limb(u,v3(4.6f,-3,z),v3(5.2f,-9,z+g*.5f),4,2.9f),2);d=smn(d,limb(u,v3(5.2f,-9,z+g*.5f),v3(5.2f,-13,z+g),2.9f,2.6f),1);s=put(s,smx(hypotf(u.x-5.2f,u.z-z-g)-3.4f,fabsf(q.y+13.4f)-1.7f,.8f),HOOF);}
 d=smn(d,limb(q,v3(0,3,7),v3(0,9,11),6,6),3);V h=sub(q,v3(0,12.5f,13)),b=v3(fabsf(h.x),h.y,h.z);float H=egg(h,v3(0,0,0),8.4f,8,8);H=smn(H,limb(b,v3(7,2,-1),v3(13.4f,1,-2),2.8f,1.8f),1);d=smn(d,H,2);d=smn(d,limb(q,v3(0,3,-13),v3(1,-4,-18),1.6f,1.2f),1);
 s=put(s,d,nz(add(mul(q,.13f),v3(seed*3.1f,1,seed)))>.56f?SPOT:CALF);s=put(s,egg(h,v3(0,-3.4f,6.4f),5.4f,3.8f,4.2f),PINK);s=put(s,ball(b,v3(2.2f,-2.6f,10.4f),.9f),DARK);s=put(s,egg(b,v3(4.1f,1.7f,6.4f),1.7f,2.3f,1.5f),DARK);s=put(s,limb(b,v3(5,7,0),v3(7.5f,11,1),1.9f,.6f),HORN);
 float R=len(v3(h.x/8.6f,0,h.z/8.2f)),yy=h.y-4.6f;return put(s,smx(fabsf((R-.86f)*8)-1.4f,fabsf(yy)-1.9f,.7f),BAND);}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,95,0)))-130;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float t=chest(p,1.32f,25.5f);V sl=v3(48,110,-3),sr=v3(-48,110,-3);float A=mn(marm(p,sl,l.e,l.w,1.38f,1),marm(p,sr,r.e,r.w,1.38f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.22f),hand(p,r.w,r.d,r.n,r.c,-1,1.22f)),3);
 t=smn(t,limb(p,v3(0,114,-6),v3(0,132,8),22,16),9);t=smn(t,A,4);
 // up on his toes: heels high, calves the size of hams
 V hp=v3(15,56,0),kn=DOWN?v3(24,34,2):v3(21,36,9),an=DOWN?v3(26,10,-14):v3(23,13,-5);float G=mn(mleg(p,hp,kn,an,1.18f),mleg(v3(-p.x,p.y,p.z-(DOWN?0:3)),hp,kn,an,1.18f));for(int i=-1;i<=1;i+=2){V q=v3(p.x*i,p.y,p.z-(i<0&&!DOWN?3:0));G=smn(G,egg(q,add(mix3(kn,an,.42f),v3(8.5f,3,-4.5f)),12.5f,14,13.5f),2);G=smn(G,egg(q,add(mix3(kn,an,.42f),v3(-5.5f,2,-5)),10.5f,13,13),1.6f);
  V d=nrm(DOWN?v3(.3f,.3f,1):v3(.35f,0,1)),o=sub(q,add(an,mul(d,3)));if(DOWN)o=rx(o,-1.1f);float y=o.y+6;float hf=smx(hypotf(o.x,o.z-1)-(8.6f-y*.18f),fabsf(y)-6.2f,1);hf=smx(hf,-smx(fabsf(o.x-o.z*.35f)-.9f,3-o.z,.4f),.5f);s=put(s,hf,HOOF);}
 t=smn(t,G,4);float fur=(nz(v3(p.x*.42f,p.y*.13f,p.z*.42f))-.5f);s=put(s,(t+fur*(p.y<20?2.4f:.7f))*.9f,p.y<17+fur*10&&p.y>0?MANE:SKIN);
 {float g=smx(G-2.6f,smx(47+2*sinf(p.x*.5f)-p.y,p.y-64,1),1);g=smn(g,smx(egg(p,v3(0,56,-1),30.5f,13,22),40-p.y,1),2)+(nz(mul(p,.16f))-.5f)*1.6f;s=put(s,g*.85f,p.y<50.5f?WRAP:SHORTS);}
 s=belt(s,p,29.f,22.f,64,6.8f,LEATHER,GOLD);
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int k=0;k<4;k++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),1+k*4.f)),nrm(sub(add(e[i],v3(0,k%2?3:-3,0)),w[i])),9.2f+k*.6f,2.4f),WRAP);}
 V hd=DOWN?v3(3,146,-6):v3(0,146,17),q=sub(p,hd);if(DOWN){q=ry(q,-.95f);q=rz(q,.2f);}else{q=ry(q,.06f);q=rx(q,P4(.10f,-.16f,.20f,-.28f));}q=mul(q,1/1.18f);S o=s;s=(S){1e9,SKIN};V a=v3(fabsf(q.x),q.y,q.z);
 float h=egg(q,v3(0,3,0),13,13.5f,13);h=smn(h,limb(q,v3(0,0,6),v3(0,-7,17),10,8.2f),4);h=smn(h,egg(rz(sub(a,v3(6.6f,7.2f,10)),-.40f),v3(0,0,0),6.4f,2.5f,4.4f),1.6f);h=smn(h,limb(a,v3(12,3,-2),v3(24,-2,-3),4.4f,2),2);
 {float mu=smn(egg(q,v3(0,-8.6f,18.5f),10,6.6f,6.6f),egg(q,v3(0,-13.6f-DOWN*3-P4(0,1.5f,4,3),13.5f),7.4f,3.6f,6.6f),1.2f);mu=smx(mu,-ball(a,v3(4.8f,-6.6f,24.6f),2.1f),.8f);s=put(s,h,SKIN);s=put(s,mu,PALE);s=put(s,egg(q,v3(0,-12.6f-DOWN*1.5f-P4(0,1,2,1.6f),15.5f),7,2.4f+P4(0,.6f,2.2f,1.4f)+DOWN*1.5f,6.4f),DARK);if(DOWN)s=put(s,limb(q,v3(2,-14,18),v3(5,-19,23),3,3.4f),PINK);s=put(s,hypotf(hypotf(q.x,q.y+12)-4.2f,q.z-24.4f)-1.3f,GOLD);}
 s=put(s,egg(a,v3(6,3.9f,11.4f),2.5f,1.8f,1.9f),EYE);if(!DOWN)s=put(s,ball(a,v3(5.7f,3.7f,12.8f),1.05f),DARK);else s=crosses(s,q,v3(6,4,13.4f),2.2f,.95f,DARK);
 {V H[4]={{10,11,0},{22,13,1},{31,20,3},{33,32,5}};float k=1e9;for(int i=0;i<3;i++)k=smn(k,limb(a,H[i],H[i+1],5.4f-i*1.5f,4.1f-i*1.6f),1);s=put(s,k,HORN);s=put(s,hypotf(hypotf(a.y-12.8f,a.z-1)-4.6f,a.x-20)-1.3f,GOLD);}
 {float k=egg(q,v3(0,13,1),8.6f,6,9.5f);k=smn(k,egg(q,v3(0,4,-10),13.5f,16,10),5);k=smn(k,egg(q,v3(0,-10,-12),17,13,9),6);k=smn(k,limb(q,v3(0,14,6),v3(-1,8.4f,14),4.4f,1.8f),3);k+=(nz(v3(q.x*.5f,q.y*.16f,q.z*.4f))-.5f)*4;s=put(s,k*.75f,MANE);}
 return put(o,s.d*1.18f,s.m);}
S scene(V p){
 if(!DOWN){V w=p;p=bend(p,10,-22,22);V q=ry(p,.46f);S s=body(q);
  if(POSE==STAND)s=calf(s,q,v3(69,155,22),-.75f,0,0,1,0);if(POSE==WINDUP)s=calf(s,q,v3(0,172,26),-.9f,.05f,0,1,1);if(POSE==STRIKE)s=calf(s,w,v3(-152,106,44),-1.25f,0,.20f,1,1.6f);if(POSE==HURT)s=calf(s,w,v3(84,158,20),-.6f,.8f,-.3f,1,1.2f);
  s=calf(s,w,P4(v3(-52,0,60),v3(-52,0,60),v3(-64,2,60),v3(-50,0,62)),P4(-.75f,-.7f,-1.05f,.5f),0,P4(0,-.15f,.15f,0),2,P4(0,0,1.4f,.8f));
  return calf(s,w,P4(v3(56,0,46),v3(56,0,46),v3(44,1,64),v3(66,0,40)),P4(-.55f,-.5f,-1.05f,1.2f),0,P4(0,0,.12f,0),5,P4(0,.4f,-1.4f,1.4f));}
 V w=ry(p,.17f),q=v3(w.z,w.x+76,w.y-25);S s=body(q);s=calf(s,p,v3(-92,0,34),1.05f,0,.10f,1,0);s=calf(s,p,v3(-22,0,92),.7f,0,0,2,0);return calf(s,p,v3(-34,45,-2),-.4f,0,0,5,0);}
int main(int n,char**a){return draw(n,a,.10f);}
