// Moby Thicc: the great white whale. Never skips leg day; the harpoons are from people who asked if he was done with the squat rack.
#include "human.h"
enum{SKIN,BELLY,SCAR,EYE,DARK,TOOTH,SHORTS,STRIPE,LEATHER,GOLD,IRON,WOOD,WRAP,WATER,BARN,ROPE,GUM};
static ARM L[5]={{{76,88,-4},{72,116,2},{0,1,.1f},{0,.2f,-1},1},{{78,92,-6},{72,120,0},{0,1,.1f},{0,.2f,-1},1},{{80,100,-8},{72,126,0},{0,1,.1f},{0,.2f,-1},1},{{80,96,-6},{104,104,10},{.8f,.5f,.1f},{.2f,0,-1},.1f},{{66,96,-12},{76,64,-16},{.1f,-1,0},{0,0,-1},.2f}};
static ARM R[5]={{{-76,88,-4},{-72,116,2},{0,1,.1f},{0,.2f,-1},1},{{-78,92,-6},{-72,120,0},{0,1,.1f},{0,.2f,-1},1},{{-72,96,36},{-76,92,76},{-.05f,-.1f,1},{-.2f,1,.1f},1},{{-80,104,-6},{-98,132,6},{-.3f,1,.1f},{0,-.1f,-1},.1f},{{-66,104,8},{-50,86,29},{.8f,-.5f,.2f},{0,.3f,1},.2f}};
static S harpoon(S s,V p,V a,V d,float l){d=nrm(d);V b=add(a,mul(d,l));s=put(s,limb(p,a,b,2.1f,2.1f),WOOD);s=put(s,limb(p,sub(a,mul(d,8)),add(a,mul(d,8)),3,3),IRON);for(int i=0;i<3;i++)s=put(s,ring(p,add(a,mul(d,9+i*3.4f)),d,2.6f,1.6f),ROPE);return s;}
static S bar(S s,V p,V c,V d,float L_){d=nrm(d);V q=sub(p,c);float y=dot(q,d);V o=sub(q,mul(d,y));float r=len(o);if(r>44)return put(s,r-38,IRON);s=put(s,smx(r-3.2f,fabsf(y)-L_-20,1),IRON);float ay=fabsf(y);
 for(int i=0;i<2;i++){float R=i?21:29,c_=L_+i*10.5f;float w=smx(r-R,fabsf(ay-c_)-4.2f,1.6f);w=smx(w,-smx(fabsf(r-R*.66f)-R*.13f,2.6f-fabsf(ay-c_),.6f),.6f);s=put(s,w,IRON);s=put(s,smx(fabsf(r-R+.6f)-1.5f,fabsf(ay-c_)-4.9f,.6f),STRIPE+0);}
 return put(s,smx(r-6.4f,fabsf(ay-L_-17)-2.6f,1),GOLD);}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,95,4)))-128;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float sq=P4(0,-8,0,0);V b=sub(p,v3(0,sq,0)),bm=v3(fabsf(b.x),b.y,b.z);
 float t=egg(b,v3(0,84,0),43,38,35);t=smn(t,egg(bm,v3(20,104,14),21,14,14),5);t=smn(t,egg(b,v3(0,72,8),38,24,32),8);t=smn(t,egg(bm,v3(34,112,-6),20,16,18),8);
 // legs like bollards
 V h=v3(23,54+sq,0),k=DOWN?v3(32,30,6):P4(v3(33,30,14),v3(38,27,18),v3(33,30,14),v3(33,30,12)),a=DOWN?v3(32,9,-14):v3(32,10,2);float G=1e9;for(int i=-1;i<=1;i+=2){V q=v3(p.x*i,p.y,p.z-(i<0&&!DOWN?4:0));float g=limb(q,h,k,25,17.5f);g=smn(g,egg(q,add(mix3(h,k,.5f),v3(6,2,8)),18,20,17),5);g=smn(g,egg(q,add(mix3(h,k,.55f),v3(-7,-3,8)),14,16,14),3);g=smn(g,limb(q,k,a,15.5f,11.5f),4);g=smn(g,egg(q,add(mix3(k,a,.4f),v3(4,2,-5)),14,13,13),3);G=mn(G,g);V d=nrm(DOWN?v3(.3f,.4f,1):v3(.35f,0,1));float f=shoe(q,add(a,v3(0,-1.6f,0)),d,v3(0,1,0),1.42f);G=mn(G,smn(g,f,4));}
 {G=smn(G,egg(bm,v3(20,56+sq,-16),22,20,18),6);} t=smn(t,G,6);
 V sl=v3(50,112+sq,-4),sr=v3(-50,112+sq,-4);l.e.y+=sq;l.w.y+=sq;r.e.y+=sq;r.w.y+=sq;float A=mn(marm(p,sl,l.e,l.w,1.42f,1),marm(p,sr,r.e,r.w,1.42f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.25f),hand(p,r.w,r.d,r.n,r.c,-1,1.25f)),3.5f);t=smn(t,A,5);
 // the head is the front half of a whale, standing up
 V hd=DOWN?v3(4,132,6):v3(0,132+sq,8),q=sub(p,hd);if(DOWN){q=ry(q,-.60f);q=rz(q,.10f);}else{q=ry(q,.30f);q=rx(q,P4(.03f,-.12f,.16f,-.22f));}V z=v3(fabsf(q.x),q.y,q.z);
 float H=box(q,v3(0,22,2),v3(11,16,17),19);H=smn(H,egg(q,v3(0,34,11),29.5f,24,31),8);H=smn(H,egg(q,v3(0,-6,-4),34,20,28),12);H+=1.1f*sinf(q.y*.55f+q.x*.05f)*cl((8-q.y)/14,0,1)*(q.z>0)*.6f;
 float op=P4(8,9,16,12)+DOWN*6;float mo=egg(q,v3(0,-1-op*.4f,34),17,op*.75f+1,30);
 float J=1e9;{V u=rx(sub(q,v3(0,-7,12)),P4(.10f,.14f,.40f,.30f)+DOWN*.2f);J=limb(v3(u.x*.62f,u.y,u.z),v3(0,-6,0),v3(0,-4,38),9.5f,6.5f);J=smn(J,limb(q,v3(0,-12,4),v3(0,-22,-4),16,20),8);J=smx(J,u.y-.5f-(u.z<2)*8,1);for(int i=0;i<6;i++){float zz=40-i*6.4f;s=put(s,limb(v3(fabsf(u.x),u.y,u.z),v3(i==0?4:7.6f+(i>1)*.8f,-2,zz-(i==0)*0),v3(i==0?4:7.8f+(i>1)*.8f,5,zz+.5f),2.1f,.6f),TOOTH);}s=put(s,limb(v3(u.x*.62f,u.y,u.z),v3(0,-3.f,4),v3(0,-2.f,37),6.6f,4.4f),GUM);}
 H=smx(H,-mo,2.5f);s=put(s,smx(egg(q,v3(0,-3,16),18,op*.8f+4,17),-9,1),DARK);
 {V e=rx(sub(z,v3(30,14,18)),.40f);H=smn(H,egg(e,v3(0,0,0),5.5f,3.8f,10),3);s=put(s,ball(z,v3(29.5f,6.6f,19),6.4f),EYE);if(!DOWN)s=put(s,ball(z,v3(33.6f,6.4f,22.6f),2.9f),DARK);else s=crosses(s,q,v3(33,6.8f,25),2.8f,1.2f,DARK);}
 t=smn(t,smn(H,J,1.5f),9);
 float T=t+(nz(mul(p,.09f))-.5f)*1.6f;int be=b.z>14&&fabsf(b.x)<27&&b.y<112&&b.y>66;if(be)T+=.9f*(1-cl(fabsf(fmodf(b.x+60,7)-3.5f)/1.2f,0,1));
 // scars
 {float sc=1e9;static const float C[6][4]={{-20,40,-4,24},{-12,44,2,30},{8,50,20,36},{12,30,22,24},{-6,22,4,14},{16,52,24,46}};for(int i=0;i<6;i++){float ax=C[i][0],ay=C[i][1],bx=C[i][2],by=C[i][3];sc=mn(sc,limb(v3(q.x,q.y,0),v3(ax,ay,0),v3(bx,by,0),1.3f,.8f));}int cut=q.z>12&&sc<0&&q.y>10;s=put(s,(T+(cut?.7f:0))*.9f,cut?SCAR:be?BELLY:SKIN);}
 {static const float B[6][4]={{20,52,20,4},{26,44,16,3},{14,58,14,3},{-24,50,14,3.4f},{-28,42,10,2.6f},{25,54,8,2.6f}};for(int i=0;i<6;i++){V c=v3(B[i][0],B[i][1],B[i][2]);float R=B[i][3];V n=nrm(sub(c,v3(0,28,2)));s=put(s,smx(ball(q,c,R+1),-ball(q,add(c,mul(n,R+1)),R*.66f),.4f),BARN);}}
 {V T[5]={{0,58,-22},{10,40,-46},{26,28,-62},{46,28,-68},{60,42,-68}};if(!DOWN){float g=1e9;for(int i=0;i<4;i++)g=smn(g,limb(p,T[i],T[i+1],19-i*3.4f,15.6f-i*3.4f),4);V e=T[4];float f=smn(limb(p,e,add(e,v3(-10,22,-2)),6.5f,3),limb(p,add(e,v3(-10,22,-2)),add(e,v3(-24,30,-2)),5,1.4f),3);f=smn(f,smn(limb(p,e,add(e,v3(22,10,2)),6.5f,3.4f),limb(p,add(e,v3(22,10,2)),add(e,v3(36,6,2)),5,1.4f),3),4);s=put(s,smn(g,f,5),SKIN);}}
 // shorts and a belt that is holding on
 {float g=smx(G-2.6f,smx(34+2*sinf(p.x*.4f)-p.y,p.y-62-sq,1),1);g=smn(g,smx(egg(b,v3(0,58,0),45,18,34),smx(44-p.y,b.y-68,1),1),3)+(nz(mul(p,.15f))-.5f)*1.8f;int st=fabsf(p.z-2)<5&&m.x>40;s=put(s,g*.85f,p.y<38||st?STRIPE:SHORTS);}
 s=belt(s,b,45.5f,39.5f,68,7.5f,LEATHER,GOLD);
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int j=0;j<4;j++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),1+j*4.2f)),nrm(sub(add(e[i],v3(0,j%2?3:-3,0)),w[i])),9.4f+j*.6f,2.5f),WRAP);}
 {V Q=q;s=harpoon(s,Q,v3(18,46,-10),v3(.6f,.75f,-.25f),42);s=harpoon(s,Q,v3(-16,52,-12),v3(-.35f,.9f,-.3f),30);}
 if(POSE==WINDUP||POSE==STAND){float w=1e9,k=POSE==STAND?.62f:1;for(int i=0;i<5;i++){float an=-1.2f+i*.6f;V a0=v3(0,52,-4),b0=v3(sinf(an)*7*k,58+24*k,-4),c0=v3(sinf(an)*21*k,58+(34-fabsf(an)*10)*k,-2),d0=v3(sinf(an)*30*k,58+(26-fabsf(an)*16)*k,0);w=smn(w,smn(limb(q,a0,b0,3.4f,3.2f),smn(limb(q,b0,c0,3.2f,3),limb(q,c0,d0,3,1.6f),2),2),2);}s=put(s,w,WATER);}
 return s;}
S scene(V p){
 if(!DOWN){V w=p;p=bend(p,10,-46,24);V q=ry(p,.44f);S s=body(q);float sq=P4(0,-8,0,0);if(POSE==HURT)return bar(s,w,v3(26,30,-44),v3(1,.0f,-.12f),92);if(POSE==STRIKE)return bar(s,q,v3(6,137,-22),v3(1,.10f,-.05f),88);return bar(s,q,v3(0,128+sq,-1.f-0),v3(1,.0f,0),92);}
 V w=ry(p,.17f),q=v3(w.z,w.x+84,w.y-28);return body(q);}
int main(int n,char**a){return draw(n,a,.10f);}
