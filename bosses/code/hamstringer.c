// The Hamstringer: a giant spider with eight huge thighs, and she is after yours.
#include "human.h"
enum{SKIN,HAIR,MARK,EYE,DARK,FANG,SILK,BAND,STRIPE,KNEE,CLAW};
typedef struct{V h,k,a,f;}LEG;
static LEG leg(int i,int side){static const LEG B[4]={{{15,48,20},{52,92,44},{66,36,66},{68,3,74}},{{17,48,10},{62,100,24},{88,38,38},{96,3,44}},{{17,48,-2},{68,108,-12},{98,40,-20},{110,3,-24}},{{14,48,-12},{50,112,-44},{80,42,-66},{92,3,-76}}};LEG l=B[i];
 if(DOWN){static const LEG F[4]={{{12,58,18},{34,16,34},{22,4,56},{10,20,62}},{{16,58,8},{50,10,18},{40,-8,40},{22,6,48}},{{16,58,-4},{56,8,-8},{46,-12,8},{26,0,22}},{{14,58,-14},{46,14,-38},{40,-10,-26},{24,-2,-8}}};l=F[i];if(side<0){l.k.y+=6;l.f.z+=8;}return l;}
 if(i==0&&side<0){if(POSE==STAND){l.k=v3(40,84,50);l.a=v3(58,118,70);l.f=v3(48,146,82);}}
 if(i==0){if(POSE==WINDUP){l.k=v3(36,102,30);l.a=v3(56,146,40);l.f=v3(42,172,56);}if(POSE==STRIKE){l.k=v3(48,92,58);l.a=v3(52,66,98);l.f=v3(42,30,116);}if(POSE==HURT){l.k=v3(44,96,34);l.a=v3(74,124,40);l.f=v3(82,150,36);}}
 V o=P4(v3(0,0,0),v3(0,8,-8),v3(0,-8,16),v3(0,6,-14));l.h=add(l.h,o);l.k=add(l.k,mul(o,.5f));return l;}
static float fuzz(V p,float k){return (nz(mul(p,.55f))-.5f)*k;}
static S body(V p){S s={1e9,SKIN};V o=DOWN?v3(0,10,0):P4(v3(0,0,0),v3(0,8,-8),v3(0,-8,16),v3(0,6,-14)),b=sub(p,o),a=v3(fabsf(b.x),b.y,b.z);
 // abdomen, raised so that the mark shows
 {V c=DOWN?v3(0,52,-44):v3(0,98,-44),q=sub(b,c);if(!DOWN)q=rx(q,.25f);float d=egg(q,v3(0,0,0),40,37,44);d=smn(d,limb(b,v3(0,50,-10),c,12,14),10);float ax=fabsf(q.x),y=q.y-(DOWN?-0:6);int mk=q.z>0&&((ax<12&&fabsf(y)<2.6f)||(fabsf(ax-13.5f)<3&&fabsf(y)<10.5f)||(fabsf(ax-19.5f)<2.4f&&fabsf(y)<7));if(DOWN){y=q.z+6;mk=q.x>-60&&q.y>-60&&((fabsf(q.x-0)<12&&fabsf(y)<2.6f)||(fabsf(ax-13.5f)<3&&fabsf(y)<10)||(fabsf(ax-19.5f)<2.4f&&fabsf(y)<6.5f))&&q.y<0;}s=put(s,(d+(mk?-.6f:fuzz(p,3.4f)+(nz(mul(p,.1f))-.5f)*2))*.8f,mk?MARK:SKIN);
  float st=q.z<0||DOWN?1:0;(void)st;if(s.m==SKIN&&!DOWN&&q.z>-30&&ax>24&&fabsf(fmodf(q.y+100+ax*.5f,15)-7)<2.4f)s.m=HAIR;}
 // front part and head
 float t=egg(b,v3(0,50,4),22,17,24);t=smn(t,egg(b,v3(0,54,24),17,14.5f,14),5);s=put(s,(t+fuzz(p,2.2f))*.85f,SKIN);
 {S o_=s;s=(S){1e9,SKIN};V q=mul(sub(b,DOWN?v3(0,48,34):v3(0,57,36)),1/1.55f),k=v3(fabsf(q.x),q.y,q.z);s=put(s,egg(q,v3(0,0,0),17,14.5f,14)+fuzz(p,1.4f),SKIN);static const float E[4][4]={{4.9f,2.4f,12.4f,4.2f},{11.8f,4.6f,8.2f,2.9f},{5.2f,9.8f,9.6f,2.3f},{11.4f,-1.4f,9.4f,1.9f}};for(int i=0;i<4;i++){V e=v3(E[i][0],E[i][1],E[i][2]);s=put(s,ball(k,e,E[i][3]),EYE);if(DOWN){if(i<2){V x=sub(k,add(e,mul(nrm(e),E[i][3])));s=put(s,mn(limb(x,v3(-2.2f,-2.2f,0),v3(2.2f,2.2f,0),1,1),limb(x,v3(-2.2f,2.2f,0),v3(2.2f,-2.2f,0),1,1)),DARK);}}else if(i<1)s=put(s,egg(k,add(e,v3(-.4f,-.2f,3.4f)),1.2f,2.3f,1.3f),DARK);}
  {V z=rz(sub(k,v3(5.6f,6.8f,13.6f)),-.40f);if(!DOWN)s=put(s,egg(z,v3(0,0,0),5.6f,1.5f,2.4f),HAIR);}
  float op=P4(0,2,4,3);s=put(s,smn(egg(k,v3(5,-8.5f,11),5,6,5.4f),limb(k,v3(5.4f,-11,13),v3(6+op,-15,14.5f),4,3),2),HAIR);s=put(s,limb(k,v3(6+op,-15,14.6f),v3(3.4f+op*1.2f,-25,17),2.9f,.5f),FANG);
  float R=len(v3(q.x/17.6f,0,(q.z+1)/15.2f)),y=q.y-13.f+q.z*.18f;s=put(s,smx(egg(q,v3(0,0,0),18.8f,16.4f,15.8f),fabsf(y)-3.4f,1),fabsf(y)<1.2f?STRIPE:BAND);(void)R;s=put(o_,s.d*1.55f,s.m);}
 // legs: thighs like hams, sleeves on all eight knees
 for(int j=-1;j<=1;j+=2)for(int i=0;i<4;i++){LEG l=leg(i,j);V q=v3(p.x*j,p.y,p.z);V c=mix3(l.h,l.a,.5f);if(len(sub(q,c))>85){s=put(s,len(sub(q,c))-75,SKIN);continue;}V d=nrm(sub(l.k,l.h)),in=nrm(add(sub(l.a,l.k),mul(d,-dot(sub(l.a,l.k),d))));
  float g=limb(q,l.h,l.k,7,6.6f);V pc=add(mix3(l.h,l.k,.52f),mul(in,3.4f));float R=11.6f-i*.5f;{V u=sub(q,pc);float y=dot(u,d);V w=sub(u,mul(d,y));g=smn(g,(len(v3(len(w)/R,y/(R*1.75f),0))-1)*R*.8f,3);V pc2=add(mix3(l.h,l.k,.55f),mul(in,-4.5f));u=sub(q,pc2);y=dot(u,d);w=sub(u,mul(d,y));g=smn(g,(len(v3(len(w)/(R*.8f),y/(R*1.4f),0))-1)*R*.65f,1.6f);}
  float lo=smn(limb(q,l.k,l.a,6.4f,4.6f),limb(q,l.a,l.f,4.6f,2.6f),2);s=put(s,(smn(g,lo,2)+fuzz(q,1.8f))*.78f,SKIN);V e=nrm(sub(l.a,l.k));float y=dot(sub(q,l.k),e)-7;V w=sub(sub(q,l.k),mul(e,y+7));s=put(s,smx(len(w)-8.4f+y*.10f,fabsf(y)-5.4f,1.6f),fabsf(y)<1.4f?STRIPE:KNEE);y=dot(sub(q,l.a),e);w=sub(sub(q,l.a),mul(e,y));s=put(s,(smx(len(w)-6.2f,fabsf(y+5)-2.4f,1)+fuzz(q,1.4f))*.8f,HAIR);
  V f=nrm(sub(l.f,l.a));s=put(s,limb(q,sub(l.f,mul(f,3)),add(l.f,mul(f,2)),2.8f,.8f),CLAW);}
 return s;}
static float rope(V p,V a,V b,float r){V d=nrm(sub(b,a));float t=dot(sub(p,a),d);V u=nrm(cross(d,v3(.3f,1,.2f))),w=cross(d,u);float x=t*.9f;V o=add(mul(u,cosf(x)*.8f),mul(w,sinf(x)*.8f));return limb(sub(p,o),a,b,r,r);}
S scene(V p){
 if(!DOWN){p.x-=P4(0,6,-10,12)*cl(p.y/60,0,1);V q=ry(p,.52f);S s=body(q);LEG l=leg(0,-1);V f=v3(-l.f.x,l.f.y,l.f.z);
  if(POSE==STAND||POSE==WINDUP){float dr=POSE==STAND?17:22;for(int i=0;i<4;i++){V c=add(f,v3(0,-dr+3+i*.8f,i*2.f-3));V u=sub(q,c);u=ry(u,.25f*i-.4f);s=put(s,hypotf(hypotf(u.x*1.25f,u.y)-dr+i*.7f,u.z)-1.7f,SILK);}s=put(s,rope(q,f,v3(-16,44,36),1.5f),SILK);if(POSE==WINDUP){V g=v3(l.f.x,l.f.y,l.f.z);s=put(s,rope(q,g,f,1.5f),SILK);}}
  if(POSE==STRIKE){V e=v3(-128,14,60);V m=mix3(e,v3(-40,40,90),.5f);m.y-=4;V st=v3(0,0,0);{V g=v3(-l.f.x,l.f.y,l.f.z);float c=cosf(.52f),sn=sinf(.52f);st=v3(c*g.x-sn*g.z,g.y,sn*g.x+c*g.z);}s=put(s,mn(rope(p,st,m,1.8f),rope(p,m,e,1.8f)),SILK);for(int i=0;i<4;i++){V u=sub(p,add(e,v3(-6,i*4.6f-6,0)));s=put(s,hypotf(hypotf(u.x*.72f,u.z)-9,u.y+u.x*.2f*(i%2?1:-1))-1.9f,SILK);}}
  return s;}
 V w=ry(p,.42f);V q=v3(w.z,86-w.y,w.x-6);S s=body(q);return put(s,1e9,SILK);}
int main(int n,char**a){return draw(n,a,.20f);}
