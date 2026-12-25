// Dragon Flye: chest day, every day. He hits you with the exercise he is named after.
#include "human.h"
enum{SKIN,BELLY,WING,HORN,EYE,DARK,TOOTH,GOLD,LEATHER,WRAP,MOUTH};
static ARM L[5]={{{78,96,6},{84,82,44},{.1f,.2f,1},{0,0,0},1},{{86,112,-6},{116,120,12},{.9f,.3f,.3f},{0,0,0},1},{{70,102,36},{30,102,64},{-.8f,.05f,.6f},{0,0,0},1},{{84,108,-6},{104,92,14},{.7f,-.5f,.4f},{0,0,0},1},{{74,106,-10},{80,66,-14},{.1f,-1,0},{0,0,-1},.2f}};
static ARM R[5]={{{-78,96,6},{-84,86,44},{-.1f,.2f,1},{0,0,0},1},{{-86,112,-6},{-114,122,14},{-.9f,.3f,.3f},{0,0,0},1},{{-70,102,36},{-30,102,64},{.8f,.05f,.6f},{0,0,0},1},{{-84,116,-6},{-100,142,8},{-.3f,1,.2f},{0,0,0},1},{{-74,112,4},{-54,88,27},{.7f,-.6f,.2f},{0,.3f,1},.2f}};
static const V BL[4]={{.35f,1,.05f},{-.30f,1,.15f},{.12f,1,.0f},{.6f,1,.1f}},BR[4]={{-.35f,1,.05f},{.30f,1,.15f},{-.12f,1,.0f},{.9f,-.4f,-.3f}};
static S dumb(S s,V p,V c,V d,float L_,float R_){d=nrm(d);V q=sub(p,c);if(len(q)>L_+R_+12)return put(s,len(q)-L_-R_-4,GOLD);s=put(s,limb(p,add(c,mul(d,-L_)),add(c,mul(d,L_)),2.8f,2.8f),GOLD);float y=dot(q,d),r=len(sub(q,mul(d,y)));for(int i=0;i<2;i++)s=put(s,smx(r-(i?R_*.74f:R_),fabsf(fabsf(y)-L_-(i?5.4f:-1))-(i?2.2f:2.6f),1.3f),GOLD);return s;}
static S wing(S s,V p){ // both at once; x is mirrored
 V q=sub(v3(fabsf(p.x),p.y,p.z),v3(20,114,-20));float an=DOWN?-.62f:P4(.0f,.28f,-.10f,-.42f);q=rz(q,-an);float w=DOWN?.0f:P4(-.10f,-.25f,.16f,-.15f);float z=q.z-w*q.x-3*sinf(q.x*.06f);
 if(q.x<-30||fabsf(z)>40)return put(s,mx(fabsf(z)-20,8),WING);static const float P[]={-6,-6, 14,30, 34,62, 60,84, 82,74, 104,46, 92,40, 88,24, 90,2, 74,4, 64,-8, 60,-30, 46,-20, 30,-22, 14,-34};float f=poly(q.x,q.y,P,15);
 float rib=0;V W=v3(58,80,0);static const float T[3][2]={{104,46},{90,2},{60,-30}};float bone=limb(v3(q.x,q.y,z),v3(-4,-2,0),v3(30,56,0),5.4f,4.2f);bone=smn(bone,limb(v3(q.x,q.y,z),v3(30,56,0),W,4.2f,3.8f),2);for(int i=0;i<3;i++)bone=smn(bone,limb(v3(q.x,q.y,z),W,v3(T[i][0],T[i][1],0),3.2f,1.2f),1.5f);(void)rib;
 s=put(s,smx(f,fabsf(z)-1.1f-.6f*nz(mul(q,.15f)),1)*.75f,WING);s=put(s,bone*.85f,SKIN);return put(s,limb(v3(q.x,q.y,z),W,v3(62,94,4),2.8f,.6f)*.9f,HORN);}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,90,0)))-150;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];if(!DOWN){l.n=back(BL[POSE],l.d);r.n=backr(BR[POSE],r.d);}
 s=wing(s,p);
 float t=chest(p,1.36f,24.5f);t=smn(t,egg(m,v3(20.5f,102,20),21,15.5f,14.5f),2.2f);t=smn(t,egg(m,v3(21,96,23),17,10,11),4);
 V sl=v3(50,110,-3),sr=v3(-50,110,-3);float A=mn(marm(p,sl,l.e,l.w,1.30f,1),marm(p,sr,r.e,r.w,1.30f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.18f),hand(p,r.w,r.d,r.n,r.c,-1,1.18f)),3);t=smn(t,A,4);
 float G=mn(mleg(p,v3(15,54,0),DOWN?v3(24,30,4):v3(22,30,11),DOWN?v3(24,6,-14):v3(22,10,-2),1.16f),mleg(p,v3(-15,54,0),DOWN?v3(-24,30,4):v3(-22,30,13),DOWN?v3(-24,6,-14):v3(-23,10,2),1.16f));t=smn(t,G,4);
 for(int i=-1;i<=1;i+=2){V a=v3(i*(DOWN?24:22.5f),DOWN?5:8,DOWN?-14:1),d=DOWN?v3(i*.3f,.3f,1):v3(i*.35f,.02f,1);t=smn(t,shoe(p,a,d,v3(0,1,0),1.12f),2);d=nrm(d);V sd=nrm(cross(d,v3(0,1,0)));for(int k=-1;k<=1;k++){V b=add(add(a,mul(d,18.5f)),add(mul(sd,k*5.6f),v3(0,-4,0)));s=put(s,limb(p,b,add(b,add(mul(d,6.5f),v3(0,-2.6f,0))),2.6f,.5f),HORN);}}
 // tail to the right
 {V T[6]={{0,56,-10},{8,34,-32},{24,18,-48},{46,12,-52},{70,16,-46},{88,30,-40}};if(DOWN){T[1]=v3(-4,34,-8);T[2]=v3(-14,12,-14);T[3]=v3(-28,-6,-15);T[4]=v3(-44,-14,-15);T[5]=v3(-60,-12,-15);}float g=1e9;for(int i=0;i<5;i++)g=smn(g,limb(p,T[i],T[i+1],15-i*2.4f,12.6f-i*2.4f),4);t=smn(t,g,5);V d=nrm(sub(T[5],T[4])),q=sub(p,add(T[5],mul(d,7)));float u=dot(q,d);V o=sub(q,mul(d,u));s=put(s,smx(len(v3(o.x,o.y,o.z))-(8.5f-u*.62f)*(u>-6),fabsf(u-2)-11,1)*.7f,HORN);}
 // neck
 V hd=DOWN?v3(6,158,-7):v3(0,158,20);float N=smn(limb(p,v3(0,112,-4),v3(0,136,DOWN?2:0),22,14.5f),limb(p,v3(0,136,DOWN?2:0),add(hd,v3(0,-2,-6)),14.5f,11),6);t=smn(t,N,8);
 float sc=.9f*fabsf(sinf(p.y*.55f+sinf(p.x*.5f)*1.2f))*cl(N*-.2f+1,0,1);int bel=p.z>6&&fabsf(p.x)<(p.y>116?9.5f:p.y>84?39:17)&&(p.y>116?p.z>2:1)&&p.y>40;if(p.y>84&&p.y<=116&&fabsf(p.x)>24&&p.z<14)bel=0;
 s=put(s,(t+(nz(mul(p,.17f))-.5f)*1.1f+sc*.4f-(bel?.5f*sinf(p.y*(p.y>116?1.25f:.9f)):0))*.9f,bel?BELLY:SKIN);
 for(int i=0;i<5;i++){float y=114+i*9.f;V b=v3(0,y,(DOWN?-12:-17)+i*(i>2?2.6f:.6f));s=put(s,limb(p,b,add(b,v3(0,6,-11)),3.4f,.6f),HORN);}
 s=belt(s,p,29.f,22.f,62,6.8f,LEATHER,GOLD);
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int k=0;k<4;k++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),1+k*4.f)),nrm(sub(add(e[i],v3(0,k%2?3:-3,0)),w[i])),8.8f+k*.6f,2.4f),WRAP);}
 // head
 V q=sub(p,hd);if(DOWN){q=ry(q,-1.0f);q=rz(q,.2f);q=rx(q,-.5f);}else{q=ry(q,.12f);q=rx(q,P4(.12f,-.10f,.22f,-.30f));}q=mul(q,1/1.12f);S o=s;s=(S){1e9,SKIN};V a=v3(fabsf(q.x),q.y,q.z);float op=P4(2.2f,4,8,7)+DOWN*4;
 float h=egg(q,v3(0,3,-3),13,12,15);h=smn(h,limb(q,v3(0,2,6),v3(0,0,25),9.6f,7.4f),4);h=smn(h,egg(a,v3(4.6f,4.4f,28),3.6f,3,3.6f),2);h=smn(h,limb(a,v3(8.6f,9.6f,11),v3(9.6f,10,0),3.4f,3.4f),2);h=smn(h,egg(a,v3(10,-4,0),5,8,7),4);h=smx(h,-(q.y+5.4f)-cl(4-q.z,0,20),1.5f);
 float j=smn(limb(a,v3(8.5f,-5,0),v3(4.4f,-9.6f-op,17),4.4f,3.4f),limb(q,v3(0,-9.6f-op,14),v3(0,-9.4f-op*1.1f,24.5f),5,4.4f),4);s=put(s,smn(h,j,1),q.y<-6?BELLY:SKIN);s=put(s,smn(egg(q,v3(0,-5.6f-op*.5f,12),7.4f,3+op*.45f,11),ball(q,v3(0,-5,0),7),3),MOUTH);
 for(int i=0;i<5;i++){float z=28.5f-i*4.6f,x=5.8f+i*.75f-(i==0)*2.4f;s=put(s,limb(a,v3(x,-4.6f,z),v3(x,-9.2f+(i%2)*1.4f,z),1.8f,.4f),TOOTH);if(i<4)s=put(s,limb(a,v3(x-1.2f,-7.2f-op,z-3.4f),v3(x-1,-3.8f-op,z-3.4f),1.6f,.4f),TOOTH);}
 s=put(s,egg(a,v3(8.8f,5.8f,9.6f),3.0f,2.5f,3.6f),EYE);if(!DOWN)s=put(s,egg(a,v3(10.4f,5.8f,12.2f),1.4f,2.1f,1.5f),DARK);else{V x=sub(a,v3(11.4f,5.8f,11));s=put(s,mn(limb(x,v3(0,-2,-2),v3(0,2,2),.9f,.9f),limb(x,v3(0,2,-2),v3(0,-2,2),.9f,.9f)),DARK);}s=put(s,ball(a,v3(5.6f,5.2f,31),1.5f),DARK);
 {V H[4]={{8,12,-4},{13,20,-13},{16,24,-25},{14,33,-35}};for(int i=0;i<3;i++)s=put(s,limb(a,H[i],H[i+1],4.8f-i*1.4f,3.6f-i*1.5f)+.4f*sinf(q.z*1.6f),HORN);s=put(s,limb(a,v3(12,-1,-7),v3(20,2,-17),3,.6f),HORN);}
 return put(o,s.d*1.12f,s.m);}
S scene(V p){
 if(!DOWN){p=bend(p,12,-22,22);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];l.n=back(BL[POSE],l.d);r.n=backr(BR[POSE],r.d);s=dumb(s,q,grip(l,1.18f),BL[POSE],17,11);return dumb(s,q,grip(r,1.18f),BR[POSE],17,11);}
 V w=ry(p,.17f),q=v3(w.z,w.x+80,w.y-24);S s=body(q);s=dumb(s,p,v3(-34,11,64),v3(1,0,-.3f),16,11);return dumb(s,p,v3(38,11,70),v3(1,0,.25f),16,11);}
int main(int n,char**a){return draw(n,a,.10f);}
