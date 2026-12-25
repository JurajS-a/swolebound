// Crabs of Steel: riveted armour outside, a six-pack of plate inside.
#include "human.h"
enum{STEEL,FLESH,PLATE,EYE,DARK,GOLD,WRAP,BAND,STRIPE,CLAW,BARN,RUST};
typedef struct{V e,w,d,n;float o;}CL; // elbow, wrist, where the claw points, the way it opens, how far
static CL claw(int left){
 static const CL A[5]={{{84,70,30},{96,96,36},{-.10f,1,.15f},{1,.1f,0},.55f},{{88,84,10},{100,112,14},{.1f,1,.1f},{1,0,0},.9f},{{86,64,16},{104,84,20},{.3f,1,.1f},{1,-.3f,0},.4f},{{90,78,8},{112,92,12},{.8f,.6f,.1f},{.6f,-.8f,0},.9f},{{84,56,-3},{104,38,-1},{.35f,-1,.0f},{.8f,.35f,.2f},.5f}};
 static const CL B[5]={{{-86,62,30},{-100,82,48},{-.16f,.92f,.35f},{-1,-.1f,0},.5f},{{-88,92,6},{-104,122,14},{-.2f,1,.1f},{-1,-.2f,.1f},1},{{-84,74,46},{-96,76,76},{-.42f,-.10f,1},{-.4f,.9f,0},.25f},{{-90,86,4},{-116,108,6},{-.5f,.9f,0},{-.9f,-.4f,0},1},{{-86,60,-3},{-106,44,1},{-.45f,-1,0},{-.8f,.35f,.2f},.6f}};return left?A[POSE]:B[POSE];}
static S pincer(S s,V p,CL c,float k){V d=nrm(c.d),n=nrm(sub(c.n,mul(d,dot(c.n,d)))),t=cross(d,n),q=sub(p,c.w);if(len(sub(p,add(c.w,mul(d,24*k))))>62*k)return put(s,len(sub(p,add(c.w,mul(d,24*k))))-50*k,CLAW);q=mul(v3(dot(q,n),dot(q,d),dot(q,t)),1/k); // x opens, y forward
 S o=s;s=(S){1e9,CLAW};float a=egg(q,v3(0,14,0),19,17,12.5f);a=smn(a,egg(q,v3(-3,22,0),15,15,11.5f),4);
 float op=c.o*.55f;V f=v3(q.x+9,q.y-26,q.z);f=rz(f,-op*.35f);float F=1e9;{V P[4]={{0,0,0},{-6,12,0},{-3,26,0},{7,36,0}};for(int i=0;i<3;i++)F=smn(F,limb(v3(f.x,f.y,f.z*.9f),P[i],P[i+1],10-i*3.2f,6.8f-i*2.9f+1),2);}
 V g=v3(q.x-9,q.y-24,q.z);g=rz(g,op);float G=1e9;{V P[4]={{0,0,0},{7,10,0},{5,22,0},{-4,31,0}};for(int i=0;i<3;i++)G=smn(G,limb(v3(g.x,g.y,g.z*.9f),P[i],P[i+1],8-i*2.4f,5.6f-i*2.f+.6f),2);}
 for(int i=0;i<3;i++){F=smn(F,ball(f,v3(3-i*.6f+(i==2)*3,9+i*8,0),2.7f),1);G=smn(G,ball(g,v3(1.f-(i==2)*2,8+i*7,0),2.4f),1);}a=smn(a,F,3);s=put(s,(a+(nz(mul(q,.22f))-.5f)*1.2f)*.9f,CLAW);s=put(s,G,CLAW);
 // a steel cap on the back of the claw
 float cp=smx(egg(q,v3(0,14,0),21.2f,18.6f,14.6f),fabsf(q.y-9)-8,1.5f);s=put(s,cp,STEEL);for(int i=0;i<5;i++){float an=-1.2f+i*.6f;V b=v3(sinf(an)*19.6f,13.4f,cosf(an)*13.6f);s=put(s,ball(v3(q.x,q.y,fabsf(q.z)),b,1.7f),GOLD);}
 return put(o,s.d*k,s.m);}
static S plate_(S s,V q,float a,float b,float c,float r,int m){return put(s,box(q,v3(0,0,0),v3(a-r,b-r,c-r),r),m);}
static S body(V p){S s={1e9,STEEL};V m=v3(fabsf(p.x),p.y,p.z);
 float sq=P4(0,-6,2,0);V b=sub(p,v3(0,64+sq,0));b=rx(b,DOWN?0:P4(.12f,.22f,-.14f,.30f));V a=v3(fabsf(b.x),b.y,b.z);
 if(len(v3(b.x*.8f,b.y,b.z))<78){
  float f=egg(b,v3(0,0,0),54,37,30);s=put(s,f+(nz(mul(p,.16f))-.5f)*1.2f,FLESH);
  // back plates: three overlapping bands with a spiked rim
  for(int i=0;i<3;i++){float g=2.4f+i*2.4f,y0=12+i*11;float e=egg(b,v3(0,0,-2),56+g,36.5f+g,33+g);if(!i)s=put(s,smx(e,12+a.x*a.x*.003f-(b.z<0?-b.z*1.6f:0)-b.y,1)*.85f,STEEL);float cut=y0+a.x*a.x*.0030f*(1-i*.2f)-(b.z<0?(-b.z)*1.6f:0)-b.y;s=put(s,smx(smx(fabsf(e)-1.7f,cut,1),-60,1)*.85f,STEEL);s=put(s,smx(smx(fabsf(e-.8f)-1.7f,fabsf(cut+2.2f)-2.2f,.8f),-b.z-24,1)*.85f,GOLD);}
  for(int i=0;i<4;i++){float an=.18f+i*.36f;V u=v3(cosf(an)*60,sinf(an)*41,-2);s=put(s,limb(a,u,mul(u,1.27f),5.2f-i*.4f,.6f),STEEL);}
  for(int i=0;i<4;i++){V r=v3(6+i*12.5f,17+i*i*.6f,33.5f-i*i*1.4f);s=put(s,ball(a,r,2.1f),GOLD);}
  // the six-pack
  for(int i=0;i<3;i++){V q=sub(a,v3(10.4f-i*.6f,0-i*11.6f,29.2f-i*i*1.6f));q=rx(q,.10f+i*.16f);s=plate_(s,q,9.6f-i*.7f,5.4f,6,3.6f,PLATE);}
  for(int i=0;i<3;i++){V q=sub(a,v3(27-i*1.6f,-2-i*9.6f,24-i*2.4f));q=ry(q,-.5f);q=rz(q,.35f);s=plate_(s,q,6.4f,3.9f,4.5f,3,PLATE);}
  // face
  {float op=P4(1.8f,3,5,4)+DOWN*2;V q=sub(b,v3(0,11,30.5f)),k=v3(fabsf(q.x),q.y,q.z);s=put(s,egg(q,v3(0,-1,0),11,op+1.4f,4),DARK);s=put(s,limb(k,v3(9,3+op*.4f,1),v3(1.6f,-1.6f-op*.3f,5),3.2f,1.8f),FLESH);for(int i=0;i<3;i++)s=put(s,limb(k,v3(2+i*3,2.6f+op*.5f,3),v3(2+i*3,-.4f+op*.5f,4),1.2f,.5f),STRIPE);}
  V e0=v3(13,24,26),e1=DOWN?v3(24,44,30):P4(v3(16,47,30),v3(15,49,26),v3(15,45,36),v3(20,46,24));s=put(s,limb(a,e0,e1,4.6f,4),FLESH);s=put(s,ball(a,e1,7.8f),EYE);if(!DOWN){s=put(s,ball(a,add(e1,v3(-1.6f,-.6f,5.6f)),3.4f),DARK);V z=rz(sub(a,add(e1,v3(0,4.8f,1))),-.42f);s=put(s,egg(z,v3(0,0,0),9.2f,3.6f,8.6f),STEEL);}else s=crosses(s,b,add(e1,v3(0,0,7.4f)),2.8f,1.1f,DARK);
  {V q=sub(b,mix3(e0,e1,.42f));(void)q;V k=sub(a,mix3(e0,e1,.5f)),d=nrm(sub(e1,e0));float y=dot(k,d);s=put(s,smx(len(sub(k,mul(d,y)))-6.2f,fabsf(y)-3.4f,1.2f),fabsf(y)<1?STRIPE:BAND);}
  static const float B[4][4]={{-34,30,24,4},{-40,24,22,3},{-29,36,20,2.8f},{38,31,20,3.4f}};for(int i=0;i<4;i++){V c=v3(B[i][0],B[i][1],B[i][2]);c=mul(nrm(v3(c.x/61,c.y/42,c.z/38)),1);c=v3(c.x*62,c.y*43,c.z*38);float d=smx(ball(b,c,B[i][3]+1),-ball(b,mul(c,1.07f),B[i][3]*.7f),.5f);s=put(s,d,BARN);}
 }else s=put(s,len(v3(b.x*.8f,b.y,b.z))-68,STEEL);
 // legs in greaves
 for(int j=-1;j<=1;j+=2)for(int i=0;i<3;i++){V q=v3(p.x*j,p.y,p.z);V h=v3(38,42+sq,14-i*16),k=v3(78+i*3,60-i*3+sq*.6f,30-i*32),f=v3(100+(i==1)*10-(i==2)*2,3,44-i*42);if(i==0){k.x-=8;f.x-=12;}if(POSE==HURT&&j<0&&i==0){k.y+=16;f=v3(96,38,56);}if(DOWN){h=v3(36,40-i*8,2);k=v3(56-i*6,30-i*20,26+(j>0)*4);f=v3(30-i*4,18-i*16,38);}
  V an=mix3(k,f,.42f);an.x+=DOWN?2:7;float g=smn(limb(q,h,k,9.6f,7.8f),limb(q,k,an,7.4f,5.6f),2);g=smn(g,limb(q,an,f,5.6f,1.2f),1.5f);s=put(s,g*.92f,FLESH);V d=nrm(sub(k,h));float y=dot(sub(q,h),d)/len(sub(k,h));V w=sub(q,mix3(h,k,y));s=put(s,smx(len(w)-10.9f+y*1.5f,fabsf(y-.62f)-.27f,1)*.8f,STEEL);d=nrm(sub(an,k));y=dot(sub(q,k),d);w=sub(sub(q,k),mul(d,y));s=put(s,smx(len(w)-8.4f,fabsf(y-9)-5.4f,1.2f),fabsf(y-9)<1.5f?STRIPE:WRAP);}
 // arms and claws, the one on the hero's side is the big one
 for(int j=0;j<2;j++){CL c=claw(j);float k=j?.86f:1.12f;V sh=v3(j?48:-48,62+sq,DOWN?0:14);float g=limb(p,sh,c.e,11,10.4f);g=smn(g,egg(p,add(mix3(sh,c.e,.55f),v3(0,3,2)),14,12,12),4);g=smn(g,limb(p,c.e,c.w,11,8.4f),2);s=put(s,g+(nz(mul(p,.16f))-.5f)*1.2f,FLESH);V d=nrm(sub(c.w,c.e));for(int i=0;i<3;i++)s=put(s,ring(p,add(c.w,mul(d,-3-i*4.4f)),nrm(add(d,v3(0,0,i%2?.12f:-.12f))),9.6f,2.7f),WRAP);{V q=sub(p,c.e);s=put(s,smx(ball(p,c.e,14),-(q.y*.6f+q.z*.5f)+0,1),STEEL);s=put(s,limb(p,add(c.e,v3(0,8,6)),add(c.e,v3(j?5:-5,17,12)),4,.6f),GOLD);}s=pincer(s,p,c,k);}
 (void)m;return s;}
S scene(V p){
 if(!DOWN){p.x-=P4(0,8,-12,14)*cl(p.y/40,0,1);p.y-=0;return body(ry(p,.40f));}
 V w=rz(ry(p,.25f),.05f),q=add(rx(v3(w.x,w.y-30,w.z),.95f),v3(0,64,0));S s=body(q);return s;}
int main(int n,char**a){return draw(n,a,.16f);}
