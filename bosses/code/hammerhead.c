// Hammerhead Curl: he only does hammer curls, of course.
#include "human.h"
enum{SKIN,PALE,EYE,PUPIL,DARK,TOOTH,WHITE,NAVY,SHORTS,IRON,BRASS,BAND,LEATHER,GUM};
static ARM L[5]={{{76,86,2},{76,58,26},{0,-.7f,.7f},{0,0,0},1},{{82,96,-6},{96,72,14},{.4f,-.6f,.6f},{0,0,0},1},{{78,96,-12},{78,64,-2},{0,-1,.3f},{0,0,0},1},{{84,108,-8},{104,96,10},{.8f,-.3f,.4f},{0,0,0},1},{{74,104,-14},{78,62,-18},{.05f,-1,0},{0,0,-1},.2f}};
static ARM R[5]={{{-76,88,10},{-74,118,36},{.05f,.85f,.5f},{0,0,0},1},{{-86,104,-4},{-86,134,20},{.05f,.8f,.5f},{0,0,0},1},{{-72,108,34},{-74,104,80},{0,-.08f,1},{0,0,0},1},{{-82,116,-6},{-96,146,8},{-.3f,1,.2f},{-.3f,0,-1},.25f},{{-74,114,4},{-54,92,29},{.7f,-.6f,.2f},{0,.3f,1},.2f}};
static const V BL[4]={{.30f,.05f,1},{.5f,.1f,.8f},{.3f,.2f,1},{.5f,.7f,.5f}},BR[4]={{.62f,.30f,-.72f},{.62f,.2f,-.75f},{-.72f,.68f,.12f},{-1,0,0}};
static S dumb(S s,V p,V c,V d,float L_,float R_){d=nrm(d);V q=sub(p,c);if(len(q)>L_+R_+12)return put(s,len(q)-L_-R_-4,IRON);s=put(s,limb(p,add(c,mul(d,-L_)),add(c,mul(d,L_)),2.8f,2.8f),IRON);for(int i=-1;i<=1;i+=2){V b=add(c,mul(d,i*L_));s=put(s,ball(p,b,R_)+(nz(mul(p,.25f))-.5f)*1.2f,IRON);V z=sub(p,add(c,mul(d,i*(L_-R_-.3f))));float y=dot(z,d);s=put(s,hypotf(len(sub(z,mul(d,y)))-4.2f,y)-1.7f,BRASS);}return s;}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,90,0)))-128;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];if(!DOWN){l.n=back(BL[POSE],l.d);if(POSE!=HURT)r.n=backr(BR[POSE],r.d);}
 float t=chest(p,1.30f,25),t0=t;V sl=v3(47,110,-3),sr=v3(-47,110,-3);float A=mn(marm(p,sl,l.e,l.w,1.50f,1),marm(p,sr,r.e,r.w,1.50f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.25f),hand(p,r.w,r.d,r.n,r.c,-1,1.25f)),3.5f);
 t=smn(t,limb(p,v3(0,114,-4),v3(0,134,6),21,15),9);t=smn(t,A,4);
 float G=mn(mleg(p,v3(14,54,0),DOWN?v3(22,30,3):v3(19,29,8),DOWN?v3(24,4,-14):v3(21,8,0),1.08f),mleg(p,v3(-14,54,0),DOWN?v3(-22,30,3):v3(-19,29,10),DOWN?v3(-24,4,-14):v3(-22,8,4),1.08f));t=smn(t,G,4);
 for(int i=-1;i<=1;i+=2){V a=v3(i*(DOWN?24:21.5f),DOWN?4:8,DOWN?-14:2),d=DOWN?v3(i*.3f,.3f,1):v3(i*.35f,.02f,1);t=smn(t,shoe(p,a,d,v3(0,1,0),1.1f),2);}
 // fin on the back, fins on the elbows, a tail
 {V q=sub(p,v3(0,122,-22));float u=cl((q.y+16)/52,0,1);float f=smx(fabsf(q.x)-(4.2f-2.6f*u),smx(-q.y-18,smx(q.y*.55f-q.z*-.85f-16.f+0*u,-q.z-10-u*30,2),2),1);(void)f;float g=limb(p,v3(0,112,-22),v3(0,150,-46),10,2);g=smn(g,limb(p,v3(0,104,-24),v3(0,122,-40),9,4),6);t=smn(t,smx(g,fabsf(p.x)-3.4f,1.5f),3);}
 {V T[5]={{0,56,-10},{6,38,-32},{16,24,-50},{30,20,-62},{44,26,-66}};if(DOWN)for(int i=1;i<5;i++)T[i]=v3(T[i].x*1.3f+4,T[i].y-6*i,-6-i*2);float g=1e9;for(int i=0;i<4;i++)g=smn(g,limb(p,T[i],T[i+1],14-i*2.8f,11.2f-i*2.8f),3);V e=T[4];float f=limb(p,e,add(e,v3(12,26,-4)),4.4f,1.4f);f=smn(f,limb(p,e,add(e,v3(16,-11,-2)),4,1.4f),3);t=smn(t,smn(g,f,3),4);}
 int pale=p.z>2&&fabsf(p.x)<12&&p.y>104;s=put(s,t+(nz(mul(p,.12f))-.5f)*.8f,pale?PALE:SKIN);
 // tank top
 {float v=smx(t0-2.3f,-(t0+1),.4f);float neck=p.z>0?hypotf(p.x*.92f,p.y-122)-20:hypotf(p.x,p.y-126)-15;v=smx(v,-neck,1);float hole=hypotf((fabsf(p.x)-46)*.95f,(p.y-106)*.8f)-21;v=smx(v,-hole,1);v=smx(v,smx(p.y-126,57-p.y,1),1);float y=p.y+1.6f*sinf(p.x*.09f);int st=fmodf(y+200,11)<4.6f;s=put(s,v*.9f,neck<2.6f||hole<2.6f?NAVY:st?NAVY:WHITE);}
 {float g=smx(G-2.8f,smx(35+2*sinf(p.x*.4f)-p.y,p.y-60,1),1);g=smn(g,smx(egg(p,v3(0,54,-1),29.5f,13,21),0-9,1),2)+(nz(mul(p,.16f))-.5f)*1.6f;s=put(s,g*.85f,p.y<39?WHITE:SHORTS);}
 s=belt(s,p,28.5f,21.5f,62,5.6f,LEATHER,BRASS);
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++){V d=nrm(sub(e[i],w[i])),q=sub(p,add(w[i],mul(d,5)));float u=dot(q,d);s=put(s,smx(len(sub(q,mul(d,u)))-11.6f-u*.1f,fabsf(u)-5.4f,1.6f),fabsf(u)<1.5f?WHITE:BAND);}}
 // the head
 V hd=DOWN?v3(2,150,-2):v3(0,146,16),q=sub(p,hd);if(DOWN){q=ry(q,-.85f);q=rz(q,.18f);}else{q=ry(q,-.30f);q=rx(q,P4(.05f,-.14f,.10f,-.28f));}q=mul(q,1/1.22f);V a=v3(fabsf(q.x),q.y,q.z);S out=s;s=(S){1e9,SKIN};
 {float h=egg(q,v3(0,1,-2),16,14.5f,20);h=smn(h,egg(q,v3(0,-10,-8),16,15,16),6);float bow=a.x*a.x*.006f;float b=smx(egg(v3(q.x,q.y-6+bow*.3f,q.z-5+bow),v3(0,0,0),40,8.2f,11.5f),a.x-34,4);h=smn(h,b,5);h=smn(h,egg(rz(sub(a,v3(10,12,10)),-.35f),v3(0,0,0),9,2.8f,5),2);
  for(int i=0;i<3;i++)h=smx(h,-limb(a,v3(15.5f,-8,-2-i*4.4f),v3(17,-20,-4-i*4.4f),1.1f,1.1f),.8f); // gills
  float op=P4(4.8f,4.2f,7.5f,5.5f)+DOWN*2;V u=sub(q,v3(0,-8,12));float jaw=egg(u,v3(0,-op-1.5f,-3),12,5,9);h=smn(h,jaw,2);float mo=egg(u,v3(0,-op*.35f,2),12.5f,op,11);h=smx(h,-mo,1);
  s=put(s,h,q.y<-1.f+a.x*.02f&&q.z>-6?PALE:SKIN);s=put(s,egg(u,v3(0,-op*.35f,-1),11.5f,op+1,8),DARK);
  for(int i=0;i<4;i++){float x=1.8f+i*2.9f,z=9.2f-.055f*x*x;V k=v3(fabsf(u.x),u.y,u.z);s=put(s,limb(k,v3(x,op*.62f-.03f*x*x,z),v3(x,op*.62f-4.6f-.03f*x*x,z+.6f),1.8f,.4f),TOOTH);if(i<3)s=put(s,limb(k,v3(x+1.3f,-op*1.22f+.03f*x*x,z-1.6f),v3(x+1.3f,-op*1.22f+3.6f+.03f*x*x,z-1),1.6f,.4f),TOOTH);}
  V e=v3(29.5f,3.2f,8.f);s=put(s,ball(a,e,5.8f),EYE);if(!DOWN)s=put(s,ball(a,add(e,v3(-.4f,.2f,4.4f)),2.9f),PUPIL);else{V x=sub(a,add(e,v3(.5f,0,5)));s=put(s,mn(limb(x,v3(-2.6f,-2.6f,0),v3(2.6f,2.6f,0),1.1f,1.1f),limb(x,v3(-2.6f,2.6f,0),v3(2.6f,-2.6f,0),1.1f,1.1f)),PUPIL);}
  s=put(s,egg(rz(sub(a,add(e,v3(-1,5.6f,0))),-.35f),v3(0,0,0),6.6f,2.2f,6),SKIN);s=put(s,egg(a,v3(4.4f,3,16.2f),1.5f,1,1.4f),DARK);}
 return put(out,s.d*1.22f,s.m);}
S scene(V p){
 if(!DOWN){p=bend(p,10,-22,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];l.n=back(BL[POSE],l.d);s=dumb(s,q,grip(l,1.25f),BL[POSE],20,11.5f);if(POSE!=HURT){r.n=backr(BR[POSE],r.d);s=dumb(s,q,grip(r,1.25f),BR[POSE],20,11.5f);}else s=dumb(s,p,v3(-92,12,30),v3(1,0,-.5f),20,11.5f);return s;}
 V w=ry(p,.17f),q=v3(w.z,w.x+72,w.y-24);S s=body(q);s=dumb(s,p,v3(-40,11,58),v3(1,0,-.3f),18,10.5f);return dumb(s,p,v3(40,11,66),v3(1,0,.2f),18,10.5f);}
int main(int n,char**a){return draw(n,a,.10f);}
