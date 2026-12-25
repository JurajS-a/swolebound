// Treeceps: an angry old tree that only ever trained its arms.
#include "human.h"
enum{BARK,WOOD,LEAF,DARK,GLOW,BAND,WRAP,MOSS,ROPE,FRUIT};
static const ARM L[5]={{{76,92,4},{70,58,34},{-.1f,-.5f,.9f},{1,.2f,.1f},1},{{80,120,-14},{74,152,8},{-.1f,.5f,.8f},{1,0,0},1},{{76,96,14},{62,72,44},{-.2f,-.2f,1},{1,.2f,0},1},{{84,106,-10},{98,76,10},{.2f,-.6f,.7f},{.9f,.3f,0},.4f},{{80,104,-18},{82,64,-22},{0,-1,0},{0,0,-1},.2f}};
static const ARM R[5]={{{-78,104,4},{-64,136,28},{.1f,.7f,.6f},{-.8f,0,.5f},1},{{-80,100,8},{-58,120,36},{.3f,.4f,.8f},{-.9f,.1f,.2f},1},{{-76,104,30},{-74,96,74},{0,-.05f,1},{-1,.1f,0},1},{{-84,116,-6},{-98,150,8},{0,1,.2f},{-.3f,0,-1},.2f},{{-80,100,-12},{-86,60,-17},{0,-1,0},{0,0,-1},.2f}};
static float bark(V p){float a=nz(v3(p.x*.36f+nz(mul(p,.07f))*4,p.y*.07f,p.z*.36f));return (fabsf(a-.5f)*2-.35f)*1.7f+(nz(mul(p,.10f))-.5f)*2.f;}
static S leaves(S s,V p,V c,float a,float b,float d,int k){float e=egg(p,c,a,b,d);if(e>10)return put(s,e-6,LEAF);V q=add(p,v3(k*7,0,k*3));e+=(nz(mul(q,.20f))-.5f)*8.f+(nz(mul(q,.45f))-.5f)*4.6f;return put(s,e*.62f,LEAF);}
static S body(V p){S s={1e9,BARK};float bb=len(sub(p,v3(0,95,0)))-128;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float t=limb(p,v3(0,18,0),v3(0,70,0),24,25);t=smn(t,egg(p,v3(0,112,0),35,38,29),14);t=smn(t,egg(m,v3(26,124,-4),20,17,18),7);
 // roots for feet
 static const float Q[7][3]={{-44,2,14},{-26,2,34},{4,1,40},{32,2,30},{48,2,6},{-38,2,-14},{34,2,-20}};for(int i=0;i<7;i++){V a=v3(Q[i][0]*.42f,20,Q[i][2]*.40f),e=v3(Q[i][0],DOWN?12-i%3*4:Q[i][1],Q[i][2]),k=mix3(a,e,.55f);k.y+=DOWN?2:-2;t=smn(t,smn(limb(p,a,k,11,7.5f),limb(p,k,e,7.5f,2.2f),3),6);}
 V sl=v3(46,122,-3),sr=v3(-46,122,-3);float A=mn(marm(p,sl,l.e,l.w,1.52f,1),marm(p,sr,r.e,r.w,1.52f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.45f),hand(p,r.w,r.d,r.n,r.c,-1,1.45f)),4);t=smn(t,A,5);
 // face cut into the trunk
 V hd=v3(0,112,24),q=sub(p,hd);if(DOWN)q=ry(q,-.85f);V a=v3(fabsf(q.x),q.y,q.z);
 {V z=rz(sub(a,v3(13,16,3)),-.45f);t=smn(t,egg(z,v3(0,0,2),13,4.4f,8),2.5f);}t=smn(t,limb(q,v3(0,10,5),v3(0,-2,13),4.5f,6.5f),3);t=smn(t,limb(q,v3(1,-2,14),v3(-3,-1,24),4.5f,2.5f),2);
 t=smx(t,-egg(a,v3(12.5f,8,8),6.8f,DOWN?6.4f:4.6f,9),1.5f);{float w=(DOWN?9:15),hh=P4(5.5f,5,9,7);if(DOWN)hh=8;float g=smx(fabsf(q.y+15+fabsf(q.x)*(DOWN?.1f:.22f)-2)-hh*(1-.25f*fabsf(q.x)/w),fabsf(q.x)-w,2);g=mx(g,-q.z-6);for(int i=-3;i<=3;i++){float up=limb(q,v3(i*4.6f,-9-abs(i)*.8f,8),v3(i*4.6f,-13.5f-abs(i)*.8f,8),2.6f,.5f);if(i%2)g=smx(g,-(up-.2f),.5f);}t=smx(t,-smx(g,4-q.z,1),1);}
 s=put(s,egg(a,v3(12.5f,8,4.5f),5.6f,5,5),DARK);s=put(s,egg(q,v3(0,-14,3),16,9,6),DARK);
 for(int i=-3;i<=3;i++){float x=i*4.4f,y=-13-.22f*fabsf(x),h=(DOWN?6.5f:P4(5,4.6f,7.5f,6))*(1-abs(i)*.09f);s=put(s,limb(q,v3(x,y+h,8.4f),v3(x*.98f,y+h*.05f,10.5f),2.5f,.5f),WOOD);if(i<3)s=put(s,limb(q,v3(x+2.2f,y-h,8.2f),v3(x+2.2f,y-h*.1f,10.3f),2.2f,.5f),WOOD);}
 if(!DOWN)s=put(s,egg(a,v3(11.4f,7.6f,8.8f),3.2f,2.7f,3),GLOW);else{V x=sub(a,v3(12.5f,8,9.4f));s=put(s,mn(limb(x,v3(-3,-3,0),v3(3,3,0),1.2f,1.2f),limb(x,v3(-3,3,0),v3(3,-3,0),1.2f,1.2f)),GLOW);}
 float bk=bark(p);int mo=nz(add(mul(p,.075f),v3(4,2,9)))>.73f&&p.y>30;s=put(s,(t+bk)*.75f,mo?MOSS:BARK);
 // a broken branch, showing pale wood
 s=put(s,smx(limb(p,v3(-22,142,4),v3(-34,158,8),6,4.5f),dot(sub(p,v3(-32,155,8)),nrm(v3(-.6f,.8f,.2f))),.5f),BARK);s=put(s,ball(p,v3(-31,153.5f,7.4f),3.9f),WOOD);
 // sweatband
 {float rr=len(v3(p.x/35.5f,0,p.z/30.f)),yy=p.y-137-(p.z>0?0:3);float cr=1-.00035f*(p.y-112)*(p.y-112);float b=smx(fabsf((rr-cr*1.0f)*31-2)-2.3f,fabsf(yy)-6.2f,1);s=put(s,b*.75f,fabsf(yy)<1.9f?WRAP:BAND);}
 // wraps on the fists, rope round the waist
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int k=0;k<4;k++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),2+k*4.8f)),nrm(sub(add(e[i],v3(0,k%2?4:-4,0)),w[i])),10.2f+k*.8f,2.9f),WRAP);}
 for(int i=0;i<3;i++){float an=atan2f(p.x,p.z),rr=hypotf(p.x,p.z),y=54-i*5.6f+2*sinf(an+i);s=put(s,hypotf(rr-26.6f,p.y-y)-2.7f-.5f*sinf(an*26+atan2f(p.y-y,rr-26.6f)*2),ROPE);}
 // crown of leaves
 static const float K[9][6]={{0,164,-6,34,18,28},{-30,154,-4,20,14,19},{30,156,-6,22,15,20},{-16,176,-4,20,13,18},{16,178,-8,22,14,18},{0,153,-22,36,18,16},{-44,144,-10,12,9,12},{46,145,-12,13,10,12},{0,188,-8,14,8,12}};for(int i=0;i<9;i++)s=leaves(s,p,v3(K[i][0],K[i][1],K[i][2]),K[i][3],K[i][4],K[i][5],i);
 static const float B[5][3]={{-22,158,20},{8,170,24},{26,160,18},{-8,181,15},{36,150,8}};for(int i=0;i<5;i++)s=put(s,ball(p,v3(B[i][0],B[i][1],B[i][2]),3.4f),FRUIT);
 return s;}
S scene(V p){if(!DOWN){p=bend(p,12,-20,22);return body(ry(p,.42f));}V w=ry(p,.17f),q=v3(w.z,w.x+92,w.y-27);return body(q);}
int main(int n,char**a){return draw(n,a,.10f);}
