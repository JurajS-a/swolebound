// Wyrm-Up: a very long dragon, and every metre of him has been stretched properly.
#include "human.h"
enum{SKIN,BELLY,FIN,HORN,EYE,DARK,TOOTH,WARM,STRIPE,BAND,MOUTH,GOLD,TOWEL,STEAM};
#define NP 64
static V P_[NP],U_[NP];static float R_[NP],L_[NP];static V HEAD,HDIR;
static V spl(V*c,int n,float u){float f=u*(n-1);int i=(int)f;if(i>n-2)i=n-2;f-=i;V a=c[i?i-1:0],b=c[i],d=c[i+1],e=c[i+2<n?i+2:n-1];
#define K(q) (.5f*(2*b.q+(d.q-a.q)*f+(2*a.q-5*b.q+4*d.q-e.q)*f*f+(3*b.q-a.q-3*d.q+e.q)*f*f*f))
 return v3(K(x),K(y),K(z));}
static void path(int n,const float*c,V front){V C[24];for(int i=0;i<n;i++)C[i]=v3(c[i*3],c[i*3+1],c[i*3+2]);for(int i=0;i<NP;i++){float u=i/(NP-1.f);P_[i]=spl(C,n,u);R_[i]=u<.22f?3+u/.22f*13:u<.6f?16+(u-.22f)*9:19.4f-(u-.6f)*15.5f;L_[i]=i?L_[i-1]+len(sub(P_[i],P_[i-1])):0;float w=cl((P_[i].y-34)/24,0,1);U_[i]=DOWN?v3(0,1,.55f):add(mul(front,w),mul(v3(0,-1,.2f),1-w));}HEAD=P_[NP-1];}
static S trunk(S s,V p){float d=1e9,bu=0;int bi=0;static __thread int hint=0;(void)hint;for(int i=0;i<NP-1;i++){V m=sub(p,P_[i]);if(dot(m,m)>(d+R_[i]+9)*(d+R_[i]+9)&&d<1e8)continue;V ab=sub(P_[i+1],P_[i]);float u=cl(dot(m,ab)/dot(ab,ab),0,1),e=len(sub(m,mul(ab,u)))-(R_[i]+(R_[i+1]-R_[i])*u);if(e<d){d=e;bi=i;bu=u;}}
 if(d>14)return put(s,d-9,SKIN);V t=nrm(sub(P_[bi+1],P_[bi])),o=sub(p,mix3(P_[bi],P_[bi+1],bu));float r=R_[bi]+(R_[bi+1]-R_[bi])*bu,L=L_[bi]+(L_[bi+1]-L_[bi])*bu;V up=mix3(U_[bi],U_[bi+1],bu);up=nrm(sub(up,mul(t,dot(up,t))));V sd=cross(t,up);float lh=dot(o,up),ls=dot(o,sd);
 int be=lh>r*.42f&&r>7;float an=atan2f(ls,lh),row=L*.30f;float sc=fabsf(sinf(row+((int)floorf(an*r*.16f+50)%2)*1.57f));s=put(s,(d+(be?1.0f*fabsf(sinf(L*.42f))-.6f:.9f*sc-.4f))*.8f,be?BELLY:SKIN);
 {float f=fmodf(L,13)/13,h=(5+r*.42f)*(1-f)*cl(L/60,0,1);s=put(s,smx(fabsf(ls)-1.5f-(1-f)*.6f,-lh-r-h,1)*.7f+(lh>0)*9,FIN);}
 // the warmers
 static const float W[3][2]={{.205f,.255f},{.36f,.41f},{.735f,.775f}};float T=L/L_[NP-1];for(int i=0;i<3;i++){float a=W[i][0],b=W[i][1],m=(a+b)*.5f,h=(b-a)*.5f*L_[NP-1];float y=L-m*L_[NP-1];float q=smx(d-2.6f+.6f*fabsf(sinf(atan2f(ls,lh)*r*.55f)),fabsf(y)-h,2);s=put(s,q*.8f,fabsf(fabsf(y)-h*.45f)<h*.17f?STRIPE:WARM);}(void)T;
 return s;}
static S head(S o,V p,V c,float yaw,float pit,float rol){V q=sub(p,c);if(len(q)>74)return put(o,len(q)-62,SKIN);q=rx(ry(q,yaw),pit);q=rz(q,rol);q=mul(q,1/1.32f);S s={1e9,SKIN};V a=v3(fabsf(q.x),q.y,q.z);float op=P4(2.6f,4,9,7)+DOWN*4;
 float h=egg(q,v3(0,2,-3),13,11.5f,15);h=smn(h,limb(q,v3(0,1,6),v3(0,-1,27),9.4f,7.8f),4);h=smn(h,egg(a,v3(5,3.6f,30),4,3.6f,3.8f),2);h=smn(h,egg(rz(sub(a,v3(8.4f,9.4f,8)),-.35f),v3(0,0,0),6,2.6f,6),2);h=smn(h,egg(a,v3(10,-4,0),5,7,7),4);h=smx(h,-(q.y+5.4f)-cl(4-q.z,0,20),1.5f);
 float j=smn(limb(a,v3(8.5f,-5,0),v3(4.4f,-9.6f-op,17),4.4f,3.4f),limb(q,v3(0,-9.6f-op,14),v3(0,-9.4f-op*1.1f,26),5,4.4f),4);s=put(s,smn(h,j,1),q.y<-6?BELLY:SKIN);s=put(s,smn(egg(q,v3(0,-5.6f-op*.5f,12),7.4f,3+op*.45f,11),ball(q,v3(0,-5,0),7),3),MOUTH);if(DOWN)s=put(s,limb(q,v3(2,-12,20),v3(7,-15,34),2.6f,3.4f),WARM);
 for(int i=0;i<5;i++){float z=30.5f-i*4.8f,x=6.2f+i*.7f-(i==0)*2.4f;s=put(s,limb(a,v3(x,-4.6f,z),v3(x,-9.2f+(i%2)*1.6f,z),1.8f,.4f),TOOTH);if(i<4)s=put(s,limb(a,v3(x-1.4f,-7.2f-op,z-3.6f),v3(x-1.2f,-3.8f-op,z-3.6f),1.6f,.4f),TOOTH);}
 s=put(s,egg(a,v3(8.8f,5.6f,9.4f),3.2f,2.7f,3.8f),EYE);if(!DOWN)s=put(s,egg(a,v3(10.6f,5.6f,12.2f),1.4f,2.2f,1.5f),DARK);else{V x=sub(a,v3(11.6f,5.6f,11));s=put(s,mn(limb(x,v3(0,-2.2f,-2.2f),v3(0,2.2f,2.2f),.95f,.95f),limb(x,v3(0,2.2f,-2.2f),v3(0,-2.2f,2.2f),.95f,.95f)),DARK);}s=put(s,ball(a,v3(6,4.6f,33.2f),1.5f),DARK);
 {V H[3]={{7,12,-6},{11,24,-14},{17,37,-18}};float k=limb(a,H[0],H[1],3.8f,3);k=smn(k,limb(a,H[1],H[2],3,1),1);k=smn(k,limb(a,H[1],v3(9,35,-7),2.6f,.8f),1);k=smn(k,limb(a,v3(14,31,-16),v3(23,36,-24),2.2f,.7f),1);s=put(s,k,HORN);}
 {V B[4]={{8,-1,29},{17,-5,31},{24,2,26},{33,-3,24}};for(int i=0;i<3;i++)s=put(s,limb(a,B[i],B[i+1],2-i*.5f,1.5f-i*.5f)*.95f,FIN);}
 {float k=1e9;for(int i=0;i<5;i++){float t=-.6f+i*.62f;V b=v3(cosf(t)*10,sinf(t)*9+1,-6),e=v3(cosf(t)*(19-i*.8f),sinf(t)*17+3,-24-(i%2)*4);k=smn(k,limb(a,b,e,6.4f,1),1);}s=put(s,(k+.6f*sinf(q.z*.9f))*.8f,FIN);}
 {float R=len(v3(q.x/13.6f,(q.y-1.6f)/12.2f,0)),z=q.z-.5f-q.y*.12f;s=put(s,smx(fabsf((R-1)*12.4f)-1.6f,fabsf(z+1)-3.2f,1)+(q.y<0)*4,fabsf(z+1)<1.1f?STRIPE:BAND);}
 return put(o,s.d*1.32f,s.m);}
static S arms(S s,V p,V sh,int st){ // short arms with a jump rope
 V e[2]={{27,-6,18},{-27,-4,18}},w[2]={{38,12,34},{-38,16,34}};if(POSE==WINDUP){w[0]=v3(42,30,18);w[1]=v3(-42,34,18);}if(POSE==STRIKE){w[0]=v3(34,-6,42);w[1]=v3(-36,2,44);}if(POSE==HURT){w[0]=v3(50,16,10);w[1]=v3(-50,24,8);}if(DOWN){}(void)st;V g[2];
 for(int i=0;i<2;i++){float sg=i?-1:1;V a=add(sh,v3(sg*13,3,6)),E=add(sh,e[i]),W=add(sh,w[i]);V d=nrm(add(nrm(sub(W,E)),v3(0,0,.4f)));float k=marm(p,a,E,W,.66f,sg);k=smn(k,hand(p,W,d,v3(sg,.1f,-.1f),1,sg,.80f),1.6f);s=put(s,k,SKIN);for(int j=0;j<2;j++)s=put(s,ring(p,add(W,mul(nrm(sub(E,W)),1+j*3.2f)),nrm(sub(E,W)),4.8f,1.7f),STRIPE);g[i]=add(W,mul(d,8.f));s=put(s,limb(p,add(g[i],v3(0,-3,0)),add(g[i],v3(sg*2,9,0)),2.6f,2.6f),GOLD);}
 V q=sub(p,mul(add(g[0],g[1]),.5f));float hw=len(sub(g[0],g[1]))*.5f,dr=POSE==WINDUP?-44:44;V z=v3(q.x,q.y,q.z-6);float x=q.x/hw;if(fabsf(q.x)<hw+6){float dl=1e9;V l0=v3(-hw,-3,0);for(int i=1;i<=14;i++){float t=-1+i/7.f;V b=v3(t*hw*(1+.25f*(1-t*t)),-3-dr*(1-t*t*t*t),10*(1-t*t));dl=mn(dl,limb(q,l0,b,1.7f,1.7f));l0=b;}s=put(s,dl,BAND);}(void)z;(void)x;return s;}
S scene(V p){S s={1e9,SKIN};if(!DOWN){V q=p;s=trunk(s,q);V c=P_[(int)(.86f*(NP-1))];V k=ry(sub(p,c),.46f);if(len(k)<110)s=arms(s,k,v3(0,0,4),0);else s=put(s,len(k)-95,SKIN);
  s=head(s,p,add(HEAD,v3(-4,4,4)),P4(.80f,.70f,.95f,.55f),P4(.12f,-.10f,.24f,-.40f),0);return s;}
 s=trunk(s,p);return head(s,p,add(HEAD,v3(4,2,2)),-.95f,.05f,.5f);}
int main(int n,char**a){const char*N[]={"stand","windup","strike","hurt","down"};for(int i=0;i<5;i++)if(!strcmp(a[1],N[i]))POSE=i;V F=v3(-.55f,.05f,1);
#define LOW 104,20,34,86,9,48,44,14,60,-6,15,58,-52,16,40,-70,16,2,-46,17,-34,0,18,-46,46,20,-30,54,28,2,28,40,22
 if(POSE==WINDUP)path(17,(float[]){LOW,-8,50,18,-24,68,-4,2,92,-20,38,116,-18,50,144,-6,40,170,8},F);
 else if(POSE==STRIKE)path(17,(float[]){LOW,-4,52,14,0,74,-10,6,98,-14,-8,122,0,-36,132,18,-66,124,34},F);
 else if(POSE==HURT)path(17,(float[]){LOW,-6,48,18,-16,66,0,6,88,-18,34,112,-12,48,140,0,56,164,8},F);
 else if(DOWN)path(13,(float[]){-108,6,26,-92,9,46,-62,13,50,-44,15,26,-62,16,-2,-40,17,-28,-8,17,-20,4,17,14,26,17,34,52,16,24,54,15,-2,70,14,-14,88,13,2},F);
 else path(17,(float[]){LOW,-8,50,18,-26,68,-4,-6,92,-22,24,114,-18,32,142,0,12,164,14},F);
 return draw(n,a,.14f);}
