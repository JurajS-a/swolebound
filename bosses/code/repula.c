// Count Repula: he counts every rep, and he has never lost count.
#include "human.h"
enum{SKIN,HAIR,CAPE,LINING,PANTS,GOLD,WHITE,RED,DARK,EYE,LEATHER,SLATE,WOOD,LIP};
static const ARM L[5]={{{64,84,2},{54,70,34},{-.35f,.25f,1},{.9f,-.1f,.3f},1},{{66,88,-4},{62,70,26},{-.2f,.1f,1},{1,0,.2f},1},{{66,90,-10},{68,68,14},{.1f,-.1f,1},{1,0,0},1},{{68,104,-8},{84,86,14},{.4f,-.3f,1},{1,.2f,-.4f},1},{{64,104,-12},{72,72,-16},{.1f,-1,0},{0,0,-1},.2f}};
static const ARM R[5]={{{-64,90,4},{-62,116,30},{-.1f,1,.1f},{0,-.1f,-1},.35f},{{-66,114,-4},{-74,144,10},{.15f,.7f,.8f},{-.1f,.8f,-.7f},.5f},{{-72,88,30},{-74,112,56},{.05f,-.45f,1},{-.1f,1,.45f},.5f},{{-68,112,-4},{-82,134,8},{-.1f,1,.1f},{-.2f,-.1f,-1},.1f},{{-62,112,4},{-46,92,23},{.8f,-.5f,.2f},{0,.3f,1},.15f}};
static S slate(S s,V p,V c,V up,V fr){V q=local(p,c,up,fr);if(len(q)>48)return put(s,len(q)-38,WOOD);s=put(s,box(q,v3(0,0,0),v3(20,24,1.2f),.6f),SLATE);float f=mx(box(q,v3(0,0,0),v3(22,26,2),1.2f),-box(q,v3(0,0,0),v3(18,22,9),.5f));s=put(s,f,WOOD);
 float t=1e9;for(int g=0;g<3;g++){float gx=g==2?-7.5f:(g?8.5f:-7.5f),gy=g==2?-10.5f:9.5f;int n=g==2?3:4;for(int i=0;i<n;i++)t=mn(t,limb(q,v3(gx-5+i*3.6f,gy-6,1.7f),v3(gx-4.6f+i*3.6f,gy+6,1.7f),.85f,.85f));if(g<2)t=mn(t,limb(q,v3(gx-8,gy-4,1.9f),v3(gx+8.5f,gy+4,1.9f),.9f,.9f));}return put(s,t,WHITE);}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,88,0)))-116;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float t=chest(p,1.20f,22.5f),t0=t;V sl=v3(42,109,-3),sr=v3(-42,109,-3);float A=mn(marm(p,sl,l.e,l.w,1.20f,1),marm(p,sr,r.e,r.w,1.20f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.05f),hand(p,r.w,r.d,r.n,r.c,-1,1.12f)),2.5f);
 t=smn(t,limb(p,v3(0,116,-4),v3(0,132,8),13,10),7);t=smn(t,A,4);s=put(s,t+(nz(mul(p,.14f))-.5f)*.5f,SKIN);
 {ARM a[2]={l,r};for(int i=0;i<2;i++){V d=nrm(a[i].d),n=nrm(sub(a[i].n,mul(d,dot(a[i].n,d)))),sd=cross(d,n);if(a[i].c<.6f)for(int k=0;k<4;k++){}(void)sd;}}
 float G=mn(mleg(p,v3(13,54,0),DOWN?v3(20,30,2):v3(17,30,6),DOWN?v3(22,8,-12):v3(18,10,0),1.08f),mleg(p,v3(-13,54,0),DOWN?v3(-20,30,2):v3(-17,30,8),DOWN?v3(-22,8,-12):v3(-19,10,3),1.08f));G=smn(G,egg(p,v3(0,54,-1),25.5f,12,19),5);G=smx(G,p.y-64,1);s=put(s,G+(nz(mul(p,.17f))-.5f)*1.8f-.4f,PANTS);
 for(int i=-1;i<=1;i+=2){V a=v3(i*(DOWN?22:18.5f),DOWN?4:8,DOWN?-12:1.5f);s=put(s,shoe(p,a,DOWN?v3(i*.3f,.3f,1):v3(i*.35f,.0f,1),v3(0,1,0),1.08f),HAIR);V q=sub(p,add(a,v3(-i*.8f,12,1)));s=put(s,smx(hypotf(q.x,q.z)-10.4f-q.y*.06f,fabsf(q.y)-9,1),HAIR);}
 s=belt(s,p,26.5f,20.f,62,6.2f,LEATHER,GOLD);
 // white cuffs and a bow tie, and nothing in between
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++){V d=nrm(sub(e[i],w[i])),q=sub(p,add(w[i],mul(d,4)));float u=dot(q,d),R=len(sub(q,mul(d,u)));s=put(s,smx(fabsf(R-9.8f)-1.6f,fabsf(u)-4.6f,1),WHITE);s=put(s,smx(R-9,fabsf(u)-3,1),WHITE);V b=add(add(w[i],mul(d,4)),mul(nrm(add(v3(0,.1f,.9f),mul(d,-.2f))),10.8f));s=put(s,ball(p,b,2.2f),GOLD);}
  s=put(s,smx(fabsf(len(v3(p.x,0,(p.z-1)))-13.8f)-1.6f,fabsf(p.y-124-(p.z)*-.12f)-3.6f,1),WHITE);V q=sub(p,v3(0,119.5f,17.5f)),a=v3(fabsf(q.x),q.y,q.z);s=put(s,smx(egg(a,v3(7.5f,0,0),7,5.4f,3.4f),fabsf(a.y)-1.6f-a.x*.42f,1),RED);s=put(s,ball(q,v3(0,0,1.4f),2.9f),RED);}
 // cape with a tall collar
 {float hem=(DOWN?8:4)+7*fabsf(sinf(atan2f(p.x,p.z)*5.f));float g=1+.0022f*(116-p.y),an=atan2f(p.x,p.z+6);float a=P4(47,54,50,58),z0=P4(6,2,-2,-6);if(DOWN){a=66;z0=-2;}float q=(len(v3(p.x/a,0,(p.z+6)/28))-g)*28+sinf(an*13)*2.6f*cl((112-p.y)/40,0,1);float c=smx(fabsf(q)-1.4f,smx(p.y-112,hem-p.y,1),1);c=smx(c,p.z-z0,2);s=put(s,c*.66f,q<0?LINING:CAPE);
  // over the shoulders
  float u=smn(egg(p,v3(0,113,-7),47,13.5f,20),egg(p,v3(0,118,-8),26,12,17),6);u=smx(u,p.z-z0+4,2);s=put(s,u*.85f,CAPE);
  float R=len(v3(p.x/20,0,(p.z+1)/18.f)),k=(R-1-.020f*(p.y-116))*18;float w=smx(fabsf(k)-1.3f,smx(114-p.y,p.y-(138+cl(fabsf(p.x),0,22)*.62f-(p.z<-8)*3),1),1);w=smx(w,p.z-9-(p.y-120)*.10f,1);if(DOWN)w=smx(w,p.x+3,1);s=put(s,w*.8f,k<0?LINING:CAPE);
  s=put(s,limb(m,v3(20,119,11),v3(4,113,20),1.5f,1.5f),GOLD);s=put(s,ball(m,v3(21,120,11),4),GOLD);}
 // head
 V hd=DOWN?v3(2,144,-6):v3(0,143,11),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.22f);}else{q=ry(q,-.12f);q=rx(q,P4(.02f,-.14f,.14f,-.25f));}q=mul(q,1/1.14f);S o=s;s=(S){1e9,SKIN};V a=v3(fabsf(q.x),q.y,q.z);
 float h=egg(q,v3(0,4,-1),12.2f,13.5f,13);h=smn(h,egg(a,v3(5.6f,-3,5.6f),5.4f,4.6f,5.4f),3);h=smn(h,smn(limb(a,v3(8.6f,-6,2),v3(3.4f,-13.2f,8.2f),3.6f,3.2f),egg(q,v3(0,-13,8.6f),4.8f,3.4f,3.6f),2),3.5f);h=smn(h,egg(q,v3(0,-6.6f,8.6f),6.4f,4.2f,4.4f),2.5f);h=smn(h,limb(q,v3(0,3,12.2f),v3(0,-1.4f,14.8f),1.4f,2.1f),1.6f);h=smn(h,limb(a,v3(11.4f,-1,-1),v3(16.6f,8.5f,-5),3.4f,.7f),2);
 s=put(s,h,SKIN);s=put(s,egg(a,v3(4.9f,3.1f,11.3f),3.3f,2.1f,1.6f),WHITE);if(!DOWN)s=put(s,ball(a,v3(4.5f,3.f,12.5f),1.35f),EYE);else s=crosses(s,q,v3(4.9f,3.1f,12.8f),2,.9f,DARK);
 {V z=rz(sub(a,v3(5.2f,6.3f,12.2f)),DOWN?.3f:-.42f);s=put(s,egg(z,v3(0,0,0),4.9f,1.15f,1.7f),HAIR);}
 {float line=8.f+fabsf(q.x)*.95f-(q.z<4)*6-cl(4-q.z,0,9)*1.4f;float k=smx(egg(q,v3(0,5.2f,-2),13.2f,14.4f,14),line-q.y,1);k+=.5f*sinf(a.x*1.6f)*(q.y>6);s=put(s,k,HAIR);}
 {float op=P4(1.3f,2.2f,3.4f,3.f)+DOWN*2;float bow=(DOWN||POSE==HURT?-.05f:.055f)*q.x*q.x;V m_=v3(q.x,q.y+7.6f-bow,q.z);s=put(s,egg(m_,v3(0,0,12.f),5.6f,op,2.2f),DARK);if(op>2)s=put(s,egg(m_,v3(0,op*.62f,12.4f),4.4f,.8f,1.8f),WHITE);s=put(s,limb(v3(a.x,m_.y,q.z),v3(3.1f,op*.6f,13.6f),v3(3.f,op*.6f-4.2f,14.f),1.15f,.35f),WHITE);}
 return put(o,s.d*1.14f,s.m);}
S scene(V p){
 if(!DOWN){p=bend(p,10,-20,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE];V g=add(l.w,mul(nrm(l.d),13));return slate(s,q,add(g,P4(v3(4,18,12),v3(5,16,14),v3(5,12,16),v3(8,8,16))),P4(v3(.10f,1,-.12f),v3(.2f,1,-.1f),v3(.35f,1,0),v3(.7f,1,0)),v3(-.38f,.12f,1));}
 V w=ry(p,.17f),q=v3(w.z,w.x+72,w.y-22);S s=body(q);return slate(s,p,v3(-30,16,54),v3(.25f,.75f,-.65f),v3(0,.65f,.75f));}
int main(int n,char**a){return draw(n,a,.10f);}
