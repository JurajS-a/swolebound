// Captain Peg Day: a skeleton with a champion's shoulders and nothing left to train below the knee.
#include "human.h"
enum{BONE,DARK,GLOW,COAT,GOLD,LINING,PANTS,SOCK,STRIPE,WOOD,LEATHER,STEEL,IRON,FEATHER};
static ARM L[5]={{{64,88,0},{74,64,20},{.1f,-1,.3f},{.9f,.1f,0},1},{{66,92,-2},{80,72,18},{.3f,-1,.3f},{.9f,.1f,0},1},{{66,94,-12},{84,72,-8},{.4f,-1,.1f},{.9f,.1f,0},1},{{68,106,-8},{88,96,8},{.8f,-.5f,.3f},{.4f,1,0},1},{{64,104,-12},{74,74,-18},{.1f,-1,0},{0,0,-1},.2f}};
static ARM R[5]={{{-62,88,6},{-68,74,36},{-.25f,-.05f,1},{0,0,0},1},{{-66,122,-4},{-54,148,10},{.25f,1,.2f},{0,0,0},1},{{-62,100,30},{-72,90,64},{-.25f,-.15f,1},{0,0,0},1},{{-68,112,-4},{-86,130,8},{-.6f,.8f,.1f},{0,0,0},1},{{-62,110,6},{-46,92,25},{.8f,-.5f,.2f},{0,.3f,1},.15f}};
static const V B[4]={{-.50f,.84f,.20f},{.80f,.50f,-.30f},{-.93f,-.12f,.34f},{-.50f,.80f,-.35f}};
static S cutlass(S s,V p,V a,V d,V fr){V q=local(p,a,d,fr);if(len(sub(q,v3(0,26,0)))>56)return put(s,len(sub(q,v3(0,26,0)))-46,STEEL); // the edge looks along -x
 float cv=.0050f*q.y*q.y,x=q.x-cv,w=4.6f+2.4f*cl((q.y-24)/24,0,1),e=smx(box(v3(x,q.y,q.z),v3(0,32,0),v3(w,30,1.6f-1.2f*cl(-x/w,-0.2f,1)),.5f),(q.y-52)*.8f-(x)*.75f,.6f);s=put(s,e*.7f,STEEL);
 s=put(s,limb(q,v3(0,-9,0),v3(0,8,0),2.6f,2.6f),LEATHER);s=put(s,ball(q,v3(0,-10.5f,0),3.6f),GOLD);s=put(s,smx(egg(q,v3(0,6,0),11,3.6f,8),-egg(q,v3(0,2.8f,0),10,3.6f,7),1),GOLD);return put(s,hypotf(hypotf((q.x+2)*1.25f,q.y+1)-11,q.z)-1.7f+(q.x>0)*3,GOLD);}
static S hat(S s,V q){if(len(sub(q,v3(0,8,0)))>58)return put(s,len(sub(q,v3(0,8,0)))-50,COAT);float an=atan2f(q.x,q.z),c3=cl(cosf(3*an)*.5f+.5f,0,1);c3*=c3;float R=hypotf(q.x,q.z);
 s=put(s,egg(q,v3(0,3,-1),15.5f,15,15.5f),COAT);float y=q.y+2,h=17-8.5f*c3,rr=17.5f+13*c3+y*(.30f+.35f*c3);float b=smx(fabsf(R-rr)*.8f-1.5f,smx(-y-1.5f,y-h,1),1);b=smn(b,smx(fabsf(y)-1.6f,R-rr,1),2);s=put(s,b*.7f,y>h-3.2f?GOLD:COAT);
 // a dumbbell for a badge, on the panel that looks at us
 V z=ry(q,1.047f);(void)z;for(int i=-1;i<=1;i+=2){V k=ry(q,i*1.047f);k=sub(k,v3(0,6.5f,20.4f));s=put(s,limb(k,v3(-5,0,0),v3(5,0,0),1.3f,1.3f),BONE);s=put(s,box(v3(fabsf(k.x),k.y,k.z),v3(5.6f,0,0),v3(1.2f,3.2f,1),.6f),BONE);}
 // feather
 {V c[4]={{17,6,-10},{27,20,-16},{38,24,-22},{47,17,-26}};float d=1e9;for(int i=0;i<3;i++)d=smn(d,limb(q,c[i],c[i+1],4.4f+(i==1)*1.4f-(i==2)*.4f,4.6f+(i==0)*1.2f-(i==2)*3.4f),2);s=put(s,(d+sinf((q.x-q.y*.8f)*1.1f)*.8f)*.8f,FEATHER);}return s;}
static S sleeve(S s,V p,V a,V e,V w,int hook){V d=nrm(sub(w,e)),c=add(w,mul(d,-3));float k=egg(p,a,17,15,16);k=smn(k,limb(p,a,e,14,10.8f),4);k=smn(k,limb(p,e,c,10.8f,9.4f),2);k+=(nz(mul(p,.13f))-.5f)*2.4f;V o=sub(p,c);float u=dot(o,d);k=smx(k,u,1);s=put(s,k*.85f,COAT);
 float r=len(sub(o,mul(d,u)));float q=smx(fabsf(r-12.2f+u*.10f)-1.6f,fabsf(u+7)-7.5f,1);s=put(s,q,u>-2.2f?GOLD:COAT);s=put(s,smx(r-11,fabsf(u+2)-2,1),DARK);
 for(int i=0;i<3;i++){}return s;}
static S epaulette(S s,V p,float x){V q=v3((p.x-x*46)*x,p.y-121,p.z+3);q=rz(q,.30f);if(len(q)>36)return put(s,len(q)-28,GOLD);s=put(s,egg(q,v3(-2,2,0),16,4.4f,13.5f),GOLD);float an=atan2f(q.z,q.x),R=len(v3(q.x/16,0,q.z/13.5f));if(q.x>-6)s=put(s,smx(fabsf(R-1)*13-2,fabsf(q.y+4+fabsf(sinf(an*8))*1)-6,1)*.7f+.6f*fabsf(sinf(an*11)),GOLD);return s;}
static S body(V p){S s={1e9,COAT};float bb=len(sub(p,v3(0,90,0)))-122;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];if(!DOWN)r.n=backr(B[POSE],r.d);
 // ribs, spine, hips
 float k=limb(p,v3(0,56,-2),v3(0,128,-2),4.6f,4.2f)+.9f*sinf(p.y*1.1f);for(int i=0;i<6;i++){float a=24-(i>3)*(i-3)*2.2f-(i<1)*4,c=17.5f-(i>3)*(i-3)*1.2f-(i<1)*3,rr=len(v3(p.x/a,0,(p.z+1)/c)),y=115-i*7.6f-(p.z+4)*.22f+fabsf(p.x)*.05f;float q=hypotf((rr-1)*c,(p.y-y)*.9f)-2.5f;if(i>3)q=smx(q,(p.z>0?7+(i-4)*4-fabsf(p.x):-9),1);k=mn(k,q);}
 k=mn(k,box(p,v3(0,99,16),v3(2.4f,14,1.2f),1.4f));k=smn(k,limb(m,v3(3,117,13),v3(34,120,2),2.8f,2.6f),1);s=put(s,k*.85f,BONE);s=put(s,egg(p,v3(0,99,-3),19,22,12.5f),DARK);
 // breeches, socks, pegs
 V hp=v3(13,54,0),kn=DOWN?v3(20,42,-4):v3(16.5f,42,3),ft=DOWN?v3(23,2,-18):v3(19,2,2);for(int i=-1;i<=1;i+=2){V q=v3(p.x*i,p.y,p.z);if(i<0){q.z-=DOWN?0:4;q=DOWN?q:q;}V d=nrm(sub(ft,kn));float g=smn(egg(q,add(hp,v3(0,2,0)),15,12,14),limb(q,hp,kn,14,11.5f),3)+(nz(mul(q,.15f))-.5f)*2.4f;g=smx(g,-(q.y-kn.y),1.5f);s=put(s,g*.85f,PANTS);
  float u=dot(sub(q,kn),d);V ax=sub(sub(q,kn),mul(d,u));float R=len(ax);s=put(s,smx(R-(9.6f-u*.10f),fabsf(u-4)-5.4f,1.6f),fabsf(u-2.6f)<1.3f||fabsf(u-6.6f)<1.1f?STRIPE:SOCK);s=put(s,smx(R-8.8f,fabsf(u-11)-2.6f,1),LEATHER);s=put(s,smx(R-(7.6f-u*.12f)+(nz(v3(ax.x,u*.15f,ax.z))-.5f)*1.0f,mx(-u,u-(DOWN?38:39.5f)),1),WOOD);s=put(s,smx(fabsf(R-3.4f)-1.3f,fabsf(u-35)-2.1f,.6f),IRON);}
 // coat, open in front
 {float hem=(DOWN?31:32)+ragged(atan2f(p.x,p.z),1,5)*.25f,op=p.y>62?13+(p.y-62)*.10f:13+(62-p.y)*.36f;float r0=skirt(p,27.5f,21.5f,66,.0125f,6,2.6f);float c=smx(fabsf(r0)-1.5f,smx(p.y-70,hem-p.y,1),1),e=p.z>0?op-fabsf(p.x):-9;c=smx(c,e,1);s=put(s,c*.75f,e>-3.4f||p.y<hem+3.4f?GOLD:(r0<-.6f?LINING:COAT));
  float t=egg(p,v3(0,100,-2),35,26,22);t=smn(t,egg(p,v3(0,72,-1),25.5f,22,19.5f),9);float v=smx(fabsf(t-1.4f)-1.6f,e,1);v=smx(v,smx(62-p.y,p.y-122,1),1);s=put(s,v*.8f,e>-7.5f&&p.y>74?(e>-2.8f?GOLD:LINING):COAT);
  if(p.z>0)for(int i=0;i<3;i++)s=put(s,ball(m,v3(op+11.5f,106-i*12,18.5f-i*.6f),2.3f),GOLD);
  float cr=len(v3(p.x/19.f,0,(p.z+3)/17.f));float cc=smx(fabsf((cr-1-.014f*(p.y-116))*17)-1.5f,fabsf(p.y-122)-8.5f,1);cc=smx(cc,p.z-9,1);s=put(s,cc*.85f,p.y>127?GOLD:COAT);}
 {float q=len(v3(p.x/23.f,0,p.z/17.f));s=put(s,smx((q-1)*17,fabsf(p.y-61)-8,2),STRIPE);}s=belt(s,p,26.5f,21.5f,62,6.4f,LEATHER,GOLD);
 V sl=v3(42,110,-3),sr=v3(-42,110,-3);s=sleeve(s,p,sl,l.e,l.w,1);s=sleeve(s,p,sr,r.e,r.w,0);s=epaulette(s,p,1);s=epaulette(s,p,-1);
 // a bony fist and a hook
 {float h=hand(p,r.w,r.d,r.n,r.c,-1,1.0f);s=put(s,h+.6f,BONE);}{V d=nrm(l.d),q=local(p,add(l.w,mul(d,2)),d,v3(0,0,1));s=put(s,smx(hypotf(q.x,q.z)-9+q.y*.3f,fabsf(q.y-2)-4,1),LEATHER);s=put(s,limb(q,v3(0,4,0),v3(0,12,0),2.2f,2.2f),STEEL);V z=v3(q.x,q.y-19,q.z);float a=atan2f(z.x,-z.y);float o=hypotf(hypotf(z.x,z.y)-7.4f,z.z)-2.3f;if(a>0&&a<1.2f)o=mx(o,3);s=put(s,o,STEEL);}
 // head
 V hd=DOWN?v3(2,144,-6):v3(0,142,11),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.22f);}else{q=ry(q,.06f);q=rx(q,P4(.03f,-.14f,.12f,-.25f));}q=mul(q,1/1.08f);S h=skull((S){1e9,BONE},q,BONE,DARK,GLOW,P4(1.2f,3,6,5)+DOWN*4,DOWN);s=put(s,h.d*1.08f,h.m);
 if(!DOWN){V e=sub(q,v3(5.4f,1.8f,13.2f));s=put(s,smx(egg(e,v3(0,0,-1.5f),5,4.6f,3.4f),-e.z-2,.5f)*1.0f,LEATHER);{float rr=len(sub(q,v3(0,5,-1)));float pl=dot(q,nrm(v3(-.55f,.83f,0)))+1.4f;s=put(s,smx(rr-14.2f,fabsf(pl)-1.1f,.5f),LEATHER);}s=hat(s,rx(sub(q,v3(0,12,-2)),.16f));}
 return s;}
S scene(V p){
 if(!DOWN){p=bend(p,10,-20,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];r.n=backr(B[POSE],r.d);V fr=cross(B[POSE],v3(0,0,1));fr=POSE==STRIKE||POSE==WINDUP?v3(0,-.3f,1):v3(.2f,-.1f,1);s=cutlass(s,q,grip(r,1),B[POSE],fr);
  V hk=add(l.w,mul(nrm(l.d),26));if(POSE!=HURT)s=put(s,bell(q,v3(hk.x,hk.y-15,hk.z),12.5f),IRON);else s=put(s,bell(q,v3(98,14,26),12.5f),IRON);return s;}
 V w=ry(p,.17f),q=v3(w.z,w.x+76,w.y-22);S s=body(q);V c=rz(ry(sub(p,v3(108,9,8)),.5f),-.32f);s=hat(s,c);s=put(s,bell(p,v3(-46,11,56),12.5f),IRON);return cutlass(s,p,v3(2,4,62),v3(1,.02f,-.10f),v3(0,1,.1f));}
int main(int n,char**a){return draw(n,a,.10f);}
