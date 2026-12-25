// Abracadabs: an evil wizard whose robe is always open.
#include "human.h"
enum{SKIN,ROBE,LINING,GOLD,BEARD,DARK,EYE,LEATHER,WOOD,GLOW,WRAP,STAR,NOSE};
static const ARM L[5]={{{60,86,-2},{56,70,30},{.0f,.1f,1},{1,.1f,0},1},{{62,112,-2},{62,142,14},{0,.6f,.8f},{1,0,0},1},{{66,92,10},{66,82,42},{.0f,.0f,1},{1,.1f,0},1},{{66,96,-6},{74,72,14},{.2f,-.3f,1},{1,.2f,0},1},{{64,104,-12},{70,72,-16},{.1f,-1,0},{0,0,-1},.2f}};
static const ARM R[5]={{{-66,86,6},{-74,100,36},{-.35f,.12f,1},{0,-1,.12f},.12f},{{-70,104,0},{-78,130,22},{-.35f,.2f,1},{0,-1,.2f},.12f},{{-62,102,24},{-66,104,58},{-.05f,1,.15f},{-.1f,.15f,-1},.05f},{{-64,112,-4},{-78,136,8},{0,1,.1f},{-.2f,-.1f,-1},.1f},{{-62,112,4},{-46,92,23},{.8f,-.5f,.2f},{0,.3f,1},.15f}};
static S hat(S s,V q){ // tall, bent, wide brim; origin at the brim
 if(len(sub(q,v3(0,20,-6)))>58)return put(s,len(sub(q,v3(0,20,-6)))-50,ROBE);
 V c[5]={{0,0,0},{0,17,-2},{-1,33,-7},{-5,45,-17},{-12,47,-28}};float r[5]={15.5f,11.5f,7.5f,4.5f,1.6f},d=1e9;for(int i=0;i<4;i++)d=smn(d,limb(q,c[i],c[i+1],r[i],r[i+1]),2);d+=.7f*sinf(q.y*.55f+q.z*.3f)*cl(q.y/20,0,1);d=smx(d,-q.y-1,1);
 float R=hypotf(q.x,q.z*1.02f),wob=1.8f*sinf(atan2f(q.x,q.z)*3+1);float b=smx(fabsf(q.y+wob*cl(R/24-.6f,0,1)+R*.05f)-1.3f,R-27.5f,1.2f);s=put(s,smn(d,b,2.5f)*.85f,ROBE);s=put(s,smx(d-1.4f,fabsf(q.y-6.2f)-2.9f,.6f),GOLD);s=put(s,smx(fabsf(R-27.5f)-1.1f,fabsf(q.y+wob+R*.05f)-1.6f,.5f),GOLD);
 for(int i=0;i<3;i++){static const float P[3][3]={{-6,17,9},{4,27,2.5f},{7.5f,13,8.5f}};V z=sub(q,v3(P[i][0],P[i][1],P[i][2]));float a=atan2f(z.x,z.y);s=put(s,mx(hypotf(z.x,z.y)-(2.6f+1.5f*cosf(a*5)),fabsf(z.z)-3.4f)*.7f,STAR);}return s;}
static S staff(S s,V p,V a,V d,V fr,float up,float dn){V q=local(p,a,d,fr);if(len(sub(q,v3(0,(up-dn)*.5f,0)))>(up+dn)*.5f+26)return put(s,len(sub(q,v3(0,(up-dn)*.5f,0)))-(up+dn)*.5f-18,WOOD);
 float w=sinf(q.y*.09f)*1.6f;s=put(s,(limb(v3(q.x+w,q.y,q.z),v3(0,-dn,0),v3(0,up,0),2.4f,3.4f)+(nz(v3(q.x,q.y*.2f,q.z))-.5f)*.8f)*.9f,WOOD);
 V k=v3(-sinf(up*.09f)*1.6f,up+15,0);V z=sub(q,k);float kb=smn(ball(z,v3(0,0,0),10.5f),hypotf(hypotf(z.x,(z.y-12)*.95f)-6.4f,z.z)-2.4f,2);s=put(s,kb,GLOW); // a kettlebell of light
 for(int i=0;i<3;i++){float t=i*2.094f+.5f;V o=v3(cosf(t)*11,-2,sinf(t)*11);s=put(s,mn(limb(z,v3(0,-15,0),o,3.0f,2.4f),limb(z,o,mul(add(o,v3(0,16,0)),.92f),2.4f,.8f)),WOOD);}return put(s,ring(q,v3(-sinf((up-4)*.09f)*1.6f,up-4,0),v3(0,1,0),3.6f,1.6f),GOLD);}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,95,0)))-118;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float t=chest(p,1.10f,23.5f);for(int i=0;i<4;i++)t=smn(t,egg(m,v3(6.4f,87-i*8.6f,16.6f-(i==3)),6.6f,4.7f,5.6f),.8f);float t0=t; // the reason the robe is open
 V sl=v3(39,108,-3),sr=v3(-39,108,-3);float A=mn(marm(p,sl,l.e,l.w,1.0f,1),marm(p,sr,r.e,r.w,1.0f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.02f),hand(p,r.w,r.d,r.n,r.c,-1,1.02f)),2.5f);
 t=smn(t,limb(p,v3(0,116,-4),v3(0,132,8),12,9),7);t=smn(t,A,4);
 float G=mn(mleg(p,v3(13,52,0),DOWN?v3(20,28,3):v3(17,28,6),DOWN?v3(22,3,-13):v3(18,8,0),1),mleg(p,v3(-13,52,0),DOWN?v3(-20,28,3):v3(-17,28,8),DOWN?v3(-22,3,-13):v3(-19,8,3),1));t=smn(t,G,4);s=put(s,t+(nz(mul(p,.14f))-.5f)*.5f,SKIN);
 for(int i=-1;i<=1;i+=2)s=put(s,shoe(p,v3(i*(DOWN?22:18.5f),DOWN?3:8,DOWN?-13:1.5f),DOWN?v3(i*.3f,.3f,1):v3(i*.35f,.12f,1),v3(0,1,0),1.0f),LEATHER);
 // robe open from throat to floor
 {float an=atan2f(p.x,p.z);float hem=(DOWN?8:3)+ragged(an,1,2)*.5f,op=p.y>62?10+(110-p.y)*.13f+(p.y<112?0:0):17+(62-p.y)*.22f;
  float r0=skirt(p,27.5f,21.5f,66,.0098f,7,2.4f);float k=smx(fabsf(r0)-1.5f,smx(p.y-70,hem-p.y,1),1);float edge_=p.z>0?op-fabsf(p.x):-9;k=smx(k,edge_,1);s=put(s,k*.75f,edge_>-3.4f?GOLD:p.y<hem+4.5f?GOLD:(r0<-.6f?LINING:ROBE));
  float v=smx(t0-2.8f,-(t0+1),.4f);float e2=p.z>0?op+1-fabsf(p.x):-9;v=smx(v,e2,1);v=smx(v,58-p.y,1);s=put(s,v,e2>-3.4f?GOLD:ROBE);
  // high collar
  float c=len(v3(p.x/21.f,0,(p.z+2)/19.f));float cc=smx(fabsf((c-1-.012f*(p.y-116))*19)-1.3f,fabsf(p.y-124)-11-(p.z<0)*2,1);cc=smx(cc,p.z-7,1);s=put(s,cc*.85f,(c-1-.012f*(p.y-116))<0?LINING:p.y>132?GOLD:ROBE);}
 // wide sleeves, cut off above the forearm
 {V S_[2]={sl,sr},E_[2]={l.e,r.e},W_[2]={l.w,r.w};for(int i=0;i<2;i++){V a=mix3(S_[i],E_[i],.35f),b=add(E_[i],mul(nrm(sub(W_[i],E_[i])),7));V ab=sub(b,a);float u=dot(sub(p,a),ab)/dot(ab,ab);float d=smn(limb(p,S_[i],a,18.5f,16.8f),limb(p,a,b,16.8f,17.5f),3);d+=(nz(v3(p.x*.12f,p.y*.12f,p.z*.12f))-.5f)*2.4f;d=smx(fabsf(d)-1.2f,(u-.98f)*len(ab),1);s=put(s,d*.85f,u>.80f&&u<1.2f?GOLD:ROBE);
  for(int k=0;k<3;k++)s=put(s,ring(p,add(W_[i],mul(nrm(sub(E_[i],W_[i])),1+k*3.4f)),nrm(sub(E_[i],W_[i])),6.7f+k*.4f,1.8f),WRAP);}}
 s=belt(s,p,26.f,20.5f,60,5.6f,LEATHER,GOLD);
 // head
 V hd=DOWN?v3(2,143,-7):v3(0,142,13),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.22f);}else{q=ry(q,.06f);q=rx(q,P4(.0f,-.12f,.14f,-.25f));}V a=v3(fabsf(q.x),q.y,q.z);
 float h=egg(q,v3(0,2,0),11.6f,14,12.5f);h=smn(h,egg(a,v3(5.4f,-2,9),4,3.2f,3.4f),2);h=smn(h,egg(a,v3(12,0,-1),2.6f,5,3.4f),1.5f);s=put(s,h,SKIN);s=put(s,smn(limb(q,v3(0,2,12),v3(0,-4.5f,17.5f),2.4f,3.0f),ball(q,v3(0,-4.8f,17.6f),3.0f),1),NOSE);
 s=put(s,egg(a,v3(4.9f,3.2f,10.6f),3.0f,DOWN?2.8f:1.9f,2.2f),EYE);s=put(s,ball(a,v3(4.4f,3.1f,12.7f),1.25f),DARK);{V z=rz(sub(a,v3(5.6f,DOWN?8.f:6.4f,12)),DOWN?.35f:-.45f);s=put(s,egg(z,v3(0,0,0),5.6f,1.9f,2.4f),BEARD);}
 // beard: long, but forked, so nothing is hidden
 {float b=egg(q,v3(0,-11,7),10.5f,8,7.5f);b=smn(b,egg(a,v3(9.6f,-5,3),3.6f,8,5),3);V c=sub(p,hd);(void)c;for(int i=-1;i<=1;i+=2){V P[4]={{i*4.f,-13,9},{i*9.f,-24,DOWN?10:13},{i*14.f,-34,DOWN?10:16},{i*21.f,-42,DOWN?9:15}};for(int k=0;k<3;k++)b=smn(b,limb(q,P[k],P[k+1],6.4f-k*1.7f,4.7f-k*1.7f),2);
   V M_[3]={{i*1.f,-7.4f,14.5f},{i*8.f,-9,13},{i*14.f,-6,10}};for(int k=0;k<2;k++)b=smn(b,limb(q,M_[k],M_[k+1],2.7f-k,1.7f-k),.7f);}
  b+=sinf(q.x*1.35f+nz(mul(q,.3f))*5)*.6f;s=put(s,b*.85f,BEARD);s=put(s,egg(q,v3(0,-10.4f,14.6f),3.4f,DOWN||POSE==STRIKE?2.6f:1.2f,2),DARK);}
 if(!DOWN)s=hat(s,rx(sub(q,v3(0,13,-3)),.24f));else s=put(s,egg(q,v3(0,11,-5),10.8f,8,11),BEARD);
 return s;}
S scene(V p){
 if(!DOWN){p=bend(p,10,-18,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];V g=grip(l,1.02f);s=staff(s,q,g,P4(axis(l),v3(.25f,.95f,-.2f),v3(.30f,.93f,-.2f),v3(.5f,.85f,.1f)),v3(0,0,1),P4(62,38,40,54),P4(70,56,52,62));
  if(POSE!=HURT){float R=P4(8,12,17,0);V o=add(r.w,add(mul(nrm(r.d),10),mul(nrm(r.n),-9-R)));V z=sub(q,o);float f=ball(z,v3(0,0,0),R)+(nz(add(mul(z,.32f),v3(9,4,2)))-.5f)*R*.7f;if(POSE==STRIKE)f=smn(f,limb(z,v3(0,0,-4),v3(12,6,-26),R*.7f,1),5);s=put(s,f*.8f,GLOW);}return s;}
 V w=ry(p,.17f),q=v3(w.z,w.x+72,w.y-22);S s=body(q);s=hat(s,ry(rz(sub(p,v3(108,6,4)),-.35f),.5f));return staff(s,p,v3(-22,5,56),v3(-1,.0f,.10f),v3(0,.3f,1),42,58);}
int main(int n,char**a){return draw(n,a,.10f);}
