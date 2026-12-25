// The bear that presses a log with boulders on its ends. ./bear stand|down out.bin W H SS cx groundy scale
#include "sculpt.h"
enum{FUR,PALE,NOSE,DARK,BONE,WHITE,PUPIL,BARK,ROCK,MOSS,VINE,BELT,STONE,TONGUE};
static float fur(V p){return (nz(v3(p.x*.42f+p.y*.05f,p.y*.13f,p.z*.42f))-.5f)*1.9f+(nz(mul(p,.09f))-.5f)*1.2f;}
static S rock(S s,V p,V c,float r,int seed){ if(ball(p,c,r)>9)return put(s,ball(p,c,r)-3,ROCK);
 V q=add(sub(p,c),v3(seed*31,seed*17,0));float d=ball(p,c,r)+(nz(mul(q,2.1f/r))-.5f)*r*.42f; // flat broken faces
 for(int i=0;i<7;i++){V n=nrm(v3(h1(seed,i,1)-.5f,h1(seed,i,2)-.5f,h1(seed,i,3)-.3f));d=smx(d,dot(sub(p,c),n)-r*.86f,1.2f);}
 int m=(p.y-c.y)/r+nz(mul(q,.22f))*1.1f>1.12f?MOSS:ROCK;return put(s,d*.85f,m);}
// a barbell: a log from -L to L along x, a big and a small boulder at each end, tied on with vines
static S barbell(S s,V q,float L,float R){
 float r=hypotf(q.y,q.z),ax=fabsf(q.x),a=atan2f(q.y,q.z);if(ax>L+30||r>R+20){return put(s,mx(ax-L-24,r-R-14),BARK);}
 float g=(nz(v3(q.x*.10f,a*3.2f+9,3))-.5f)*2.4f;float d=smx(r-6.3f-g,ax-L-9,1);s=put(s,d*.8f,ax>L+7.6f&&r<5.2f?PALE:BARK);
 s=put(s,limb(q,v3(14,4,3),v3(19,10,6),2.2f,1.5f),BARK);
 for(int i=-1;i<=1;i+=2){s=rock(s,q,v3(i*(L-4),0,0),R,3+i);s=rock(s,q,v3(i*(L-R-7),0,0),R*.66f,8+i);
  for(int k=0;k<2;k++){float x=ax-(L-R-17+k*4.f);if(i*q.x>0)s=put(s,hypotf(r-7.4f,x)-1.7f,VINE);}}
 return s;}
static S paw(S s,float*sk,V p,V a,V t,V u,float R,float side){t=nrm(t);u=nrm(sub(u,mul(t,dot(t,u))));V r=cross(u,t),q=sub(p,a);q=v3(dot(q,r),dot(q,u),dot(q,t));
 float d=egg(q,v3(0,-1,R*.5f),R,R*.68f,R*1.35f);for(int i=0;i<4;i++){float o=(i-1.5f)*R*.5f;V c=v3(o,-R*.16f,R*(1.62f-.10f*fabsf(i-1.5f)));d=smn(d,ball(q,c,R*.33f),1.3f);s=put(s,limb(q,add(c,v3(0,R*.12f,R*.2f)),add(c,v3(0,-R*.16f,R*.72f)),R*.15f,.5f),BONE);}
 *sk=smn(*sk,d,4);return s;}
static S bear(V p){S s={1e9,FUR};float ax=fabsf(p.x);V m=v3(ax,p.y,p.z);
 float bb=len(sub(p,v3(0,85,4)))-122;if(bb>30){s.d=bb;return s;}
 float t=egg(p,v3(0,50,0),38,25,30);t=smn(t,egg(p,v3(0,72,9),41,32,33),8);t=smn(t,egg(p,v3(0,104,2),43,26,26),8);t=smn(t,egg(p,v3(0,120,-6),38,18,21),8);t=smn(t,egg(m,v3(18.5f,103,19),19.5f,13,12.5f),2.6f);
 V kn=DOWN?v3(36,20,4):v3(32,25,11),an=DOWN?v3(38,-6,-14):v3(33,10,1);
 float g=limb(m,v3(21,45,1),kn,21,15.5f);g=smn(g,limb(m,kn,an,14.5f,11),5);
 s=paw(s,&g,m,an,DOWN?v3(.3f,-.25f,1):v3(.3f,0,1),DOWN?v3(0,1,.25f):v3(0,1,0),12.5f,1);
 V sh=v3(42,113,0),el=DOWN?v3(62,103,-8):v3(63,127,7),wr=DOWN?v3(62,76,-14):P4(v3(47,157,10),v3(47,161,-7),v3(46,112,54),v3(47,152,-4));el=DOWN?el:P4(el,v3(64,131,-2),v3(64,106,22),v3(64,124,-2));V f2=DOWN&&p.x<0?v3(52,104,14):el,w2=DOWN&&p.x<0?v3(38,84,34):wr;
 float A=egg(m,add(sh,v3(1,0,0)),20,18.5f,18.5f);A=smn(A,limb(m,sh,f2,16.5f,13.5f),3.5f);A=smn(A,egg(m,add(mix3(sh,f2,.6f),v3(0,7,5)),14,12,12),2.6f);A=smn(A,limb(m,f2,w2,12.5f,9.5f),4);A=smn(A,egg(m,mix3(f2,w2,.32f),15.5f,14.5f,14.5f),4);
 if(DOWN)s=paw(s,&A,m,w2,p.x<0?v3(.0f,-.6f,.5f):v3(.1f,-1,.1f),p.x<0?v3(.2f,.7f,.8f):v3(0,0,1),10.5f,1);
 else{V hw=sub(P4(v3(0,0,0),v3(0,4,-18),v3(0,-54,54),v3(0,p.x>0?-15:5,-16)),v3(0,0,0));m=sub(m,hw);float P=egg(m,v3(44,168,6),11.5f,9.5f,9);for(int i=0;i<4;i++){float o=(i-1.5f)*5.1f;P=smn(P,limb(m,v3(44+o,173,14),v3(44+o,166,20),3.6f,3.2f),1.2f);s=put(s,limb(m,v3(44+o,166,22),v3(44+o,160.5f,22),1.7f,.5f),BONE);}m=add(m,hw);A=smn(A,P,4);}
 float b=smn(smn(t,g,6),A,5);
 // head
 V hd=DOWN?v3(6,143,-6):v3(0,134,23),q=sub(p,hd);if(DOWN){q=rx(q,.12f);q=ry(q,-1.15f);q=rz(q,.20f);q=mul(q,.92f);}else{q=ry(q,.10f);q=rx(q,.10f);}V aq=v3(fabsf(q.x),q.y,q.z);
 float h=egg(q,v3(0,2,0),19.5f,17.5f,17.5f);h=smn(h,egg(aq,v3(13,-6,3),9.5f,10,10),5);h=smn(h,limb(p,v3(0,118,2),hd,17,14),6);
 h=smn(h,smx(egg(aq,v3(15.5f,16,-3),7,7.5f,4.5f),-egg(aq,v3(15.8f,16.5f,2),4.2f,4.8f,4),1),2.5f);
 float fd=smn(b,h,5);fd+=fur(p);
 float mz=egg(q,v3(0,-5.0f,18),9.6f,6.6f,12);mz=smn(mz,egg(aq,v3(4.6f,-8.4f,23.5f),5.6f,4.4f,6),2);float jw=egg(q,v3(0,DOWN?-17.5f:-20.5f,DOWN?16:15),8.2f,3.9f,DOWN?10.5f:11.f);
 {V z=sub(aq,v3(8.4f,DOWN?8.6f:7.4f,15.0f));z=rz(z,DOWN?.3f:-.42f);fd=smn(fd,egg(z,v3(0,0,0),7.f,2.8f,4.6f),1.6f);} // brow
 int patch=nz(add(mul(p,.10f),v3(5,1,8)))>.63f&&p.y>108&&!DOWN&&ax>27&&p.y<150;int belly=egg(p,v3(0,70,36),25,27,15)+(nz(mul(p,.25f))-.5f)*5<0;
 s=put(s,fd*.8f,patch?MOSS:belly?PALE:FUR);
 s=put(s,mn(mz,jw)+(nz(mul(p,.3f))-.5f)*.5f,PALE);
 s=put(s,egg(q,v3(0,DOWN?-11.5f:-13.5f,16),7.6f,DOWN?5.4f:7.8f,DOWN?9.2f:9.6f),DARK);s=put(s,egg(q,v3(0,-1.4f,29),4.8f,3.4f,3.4f),NOSE);
 for(int i=-2;i<=2;i++){s=put(s,limb(q,v3(i*3.f,-9.4f,25.4f-.7f*i*i),v3(i*3.f,-11.6f+(abs(i)==2?-4.4f:0),25.4f-.7f*i*i),1.45f,.9f),BONE);if(!DOWN)s=put(s,limb(q,v3(i*3.0f,-18.6f,23.2f-.7f*i*i),v3(i*3.0f,-16.8f+(abs(i)==2)*2.8f,23.6f-.7f*i*i),1.5f,.8f),BONE);}
 if(DOWN){s=put(s,ball(aq,v3(8.2f,3.6f,14.4f),4.7f),WHITE);s=put(s,ball(q,v3(8.8f,4.6f,18.4f),1.9f),PUPIL);s=put(s,ball(q,v3(-7.0f,2.4f,18.4f),1.9f),PUPIL);s=put(s,limb(q,v3(2,-14.5f,22),v3(6.5f,-20,25),3.5f,3.0f),TONGUE);}
 else{s=put(s,egg(q,v3(0,-16.5f,17),4.6f,2.6f,7.5f),TONGUE);s=put(s,ball(aq,v3(8.0f,3.4f,15.4f),3.3f),WHITE);s=put(s,ball(aq,v3(6.9f,2.9f,17.8f),1.7f),PUPIL);}
 // lifter's belt of bark with a stone buckle, vines round the wrists
 {float q0=len(v3(p.x/42.f,0,(p.z-8)/34.5f)),sd=(q0-1)*34;float bd=smx(fabsf(sd-1.5f)-1.8f,fabsf(p.y-59-ax*ax*.002f)-7.f,1);s=put(s,bd*.8f,fabsf(p.y-59-ax*ax*.002f)>5.3f?VINE:BELT);
  s=put(s,box(p,v3(-2,59,44),v3(6,6,1.6f),1.6f),STONE);s=put(s,limb(p,v3(-6,59,47),v3(4,59,47),1.3f,1.3f),BELT);
  V d=nrm(sub(f2,w2));for(int k=0;k<3;k++){V z=sub(m,add(w2,mul(d,1.f+k*3.4f)));float y=dot(z,d);s=put(s,hypotf(len(sub(z,mul(d,y)))-11.2f,y)-1.9f,VINE);}}
 return s;}
S scene(V p){
 if(!DOWN){p=bend(p,12,-30,20);V q=ry(p,.46f);S s=bear(q);V l=sub(q,P4(v3(2,172,10),v3(2,176,-8),v3(0,118,64),v3(2,166,-6)));l=rz(l,P4(.045f,-.03f,.12f,-.22f));return barbell(s,l,74,21);}
 V w=ry(p,.17f),q=v3(w.z,w.x+70,w.y-27);S s=bear(q);
 V l=sub(p,v3(-50,15,56));l=ry(l,-.22f);return barbell(s,l,44,15);}
int main(int n,char**a){return draw(n,a,.10f);}
