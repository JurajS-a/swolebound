// Sir Skipsalot: a fallen knight who never trained his legs. ./skipsalot stand|down ...
#include "human.h"
enum{SKIN,STEEL,GOLD,CLOTH,DARK,EYE,LEATHER,PLUME,BLADE,SOCK,WRAP,BONE};
static S greathelm(S s,V q,int open){ // q in head space, front +z
 float r=len(v3(q.x/12.5f,0,q.z/13.5f));float h=smx((r-1)*12.5f,fabsf(q.y+1)-13.f,2);h=smn(h,smx(egg(q,v3(0,11,0),12.6f,8.5f,13.6f),-q.y+8,1),1.5f);h+=.0f;
 float a=atan2f(q.x,q.z);float slit=mx(fabsf(q.y-3.5f)-1.6f,fabsf(a)-1.05f);int hole=q.y<-3&&q.y>-11&&fabsf(a)>.25f&&fabsf(a)<.95f&&(((int)floorf(a*8+20)+(int)floorf(q.y*.42f+20))&1)&&fmodf(q.y*.42f+20,1)>.4f;
 s=put(s,h,(slit<0||hole)?DARK:(fabsf(a)<.10f||fabsf(q.y-3.5f)<3.2f)&&q.z>0?GOLD:STEEL);
 for(int i=-1;i<=1;i+=2)s=put(s,egg(q,v3(i*5.2f,3.5f,11.2f),2.0f,1.4f,1.6f),EYE);
 for(int i=-1;i<=1;i+=2){V c[4]={{i*11.f,9,0},{i*19.f,11,-1},{i*24.f,18,0},{i*22.f,27,2}};for(int k=0;k<3;k++)s=put(s,limb(q,c[k],c[k+1],4.0f-k*1.1f,2.9f-k*1.1f),BONE);} // horns
 return s;}
static __thread V FIST;
#define BLD P4(v3(.04f,-1,.06f),v3(.55f,.62f,-.56f),v3(-.60f,-.62f,.50f),v3(.62f,.76f,.1f))
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,90,0)))-105;if(bb>30){s.d=bb-5;return s;}
 V m=v3(fabsf(p.x),p.y,p.z);float k=1.42f;
 // enormous upper half, carried by twigs: trunk is lifted by 14
 V u=v3(p.x,(p.y-14)*.96f,p.z);float t=chest(u,1.46f,24);
 V sL=v3(52,121,-1),eL=v3(74,96,2),wL=v3(64,70,24),sR=v3(-52,121,-1),eR=v3(-76,98,2),wR=v3(-60,78,26);V dL=v3(-.15f,-.5f,.85f),nL=v3(1,.1f,.2f),dR=v3(.5f,-.5f,.7f),nR=v3(-.8f,.0f,.6f);float cL=1,cR=1;eL=v3(82,94,0);wL=v3(76,92,40);dL=v3(-.25f,-.05f,1);
 if(DOWN){eL=v3(76,108,-14);wL=v3(80,78,-18);dL=v3(.1f,-1,0);nL=v3(0,0,-1);cL=.25f;eR=v3(-76,100,-12);wR=v3(-82,66,-17);dR=v3(-.1f,-1,0);nR=v3(0,0,-1);cR=.2f;}
 eL=DOWN?eL:P4(eL,v3(76,128,-6),v3(62,106,28),v3(78,100,-4));wL=DOWN?wL:P4(wL,v3(64,158,-4),v3(30,98,52),v3(84,72,16));dL=DOWN?dL:P4(dL,v3(-.2f,.8f,.5f),v3(-.5f,-.1f,.8f),v3(.2f,-.5f,.8f));nL=DOWN?nL:P4(nL,v3(.9f,.2f,.1f),v3(.8f,.3f,.5f),v3(1,.2f,0));
 if(!DOWN){eR=P4(eR,v3(-76,102,14),v3(-78,100,-14),v3(-78,122,0));wR=P4(wR,v3(-56,112,40),v3(-92,76,-4),v3(-92,150,16));dR=P4(dR,v3(.4f,.4f,.8f),v3(-.4f,-.8f,.3f),v3(-.1f,.9f,.3f));nR=P4(nR,v3(-.8f,.2f,.3f),v3(-.8f,.3f,0),v3(-.2f,0,-1));cR=P4(1,1,1,.15f);}
 if(!DOWN){V T=POSE==STAND?mul(BLD,-1):BLD;nL=back(T,dL);FIST=add(wL,add(mul(nrm(dL),12.9f),mul(nL,-6.2f)));}
 float A=mn(marm(p,sL,eL,wL,k,1),marm(p,sR,eR,wR,k,-1));A=smn(A,mn(hand(p,wL,dL,nL,cL,1,1.12f),hand(p,wR,dR,nR,cR,-1,1.12f)),3);
 t=smn(t,limb(p,v3(0,126,-2),v3(0,146,6),15,11),7);float sk=smn(t,A,4.5f);
 // legs: thin as a heron's, knock-kneed
 V hp=v3(9,58,0),kn=DOWN?v3(16,33,0):v3(7.5f,33,6),an=DOWN?v3(19,9,-18):v3(15,9.5f,0);float L=smn(limb(m,hp,kn,6.0f,3.6f),limb(m,kn,an,3.6f,2.7f),1.5f);L=smn(L,ball(m,add(kn,v3(0,0,1)),4.7f),1.2f);s=put(s,L,SKIN);
 // long socks pulled up, one slipped, and shoes too big for him
 {V ab=sub(kn,an);float y=dot(sub(m,an),ab)/dot(ab,ab);float sock=limb(m,an,kn,4.0f,4.4f);float top=p.x>0?.72f:.36f;s=put(s,smx(sock+.5f*sinf(y*30)*(p.x<0),(y-top)*24,.6f),fabsf(y-top+.10f)<.045f?PLUME:SOCK);}
 s=put(s,shoe(m,an,DOWN?v3(.25f,.1f,1):v3(.35f,0,1),DOWN?v3(0,1,0):v3(0,1,0),1.12f),STEEL);
 sk+=(nz(mul(p,.13f))-.5f)*.7f;s=put(s,sk,SKIN);
 // tiny shorts under a huge lifting belt
 {float r=skirt(sub(p,v3(0,0,0)),21,16.5f,66,.004f,9,.8f);s=put(s,smx(fabsf(r)-1.3f,smx(p.y-68,50-p.y+ragged(atan2f(p.x,p.z),1,2)*.25f,1),1),CLOTH);
  float q=len(v3(p.x/27.f,0,p.z/20.f));float b=smx(fabsf((q-1)*22)-2.2f,fabsf(p.y-70)-(p.z>0?6.2f:9),1);s=put(s,b,LEATHER);for(int i=-1;i<=1;i+=2)s=put(s,smx(fabsf((q-1.09f)*22)-1,fabsf(p.y-70-i*4.6f)-.8f,.3f),GOLD);s=put(s,smx(box(p,v3(0,70,22),v3(7,6,1),1.4f),-box(p,v3(0,70,24),v3(3.6f,2.8f,4),.4f),.5f),GOLD);s=put(s,limb(p,v3(-3,70,24),v3(5,70,24),1.2f,1.2f),GOLD);}
 // one shoulder plate on straps, the other is missing; gauntlets and wrist wraps
 {V c=sL;V q=sub(p,add(c,v3(3,3,0)));float e=1e9;for(int i=0;i<3;i++){V z=sub(q,v3(i*3.2f,-i*7.f,0));float b=egg(z,v3(0,0,0),25-i*1.2f,20,24-i*1.2f);b=smx(fabsf(b)-1.3f,-(z.y-1+z.x*-.25f),1);b=smx(b,-(z.x+13),1);e=mn(e,b);}s=put(s,e*.85f,STEEL);{float b=fabsf(egg(q,v3(0,0,0),25,20,24)-1.4f)-1.2f;s=put(s,smx(b,fabsf(q.y-1.5f+q.x*-.25f)-1.3f,.4f),GOLD);}
  for(int i=0;i<3;i++){float a=-.7f+i*.7f;V b=add(c,v3(20*sinf(.7f),21,16*a));s=put(s,limb(p,b,add(b,v3(6,13,2*a)),3.0f,.4f),STEEL);}}
 {V w[2]={wL,wR},e[2]={eL,eR};for(int i=0;i<2;i++){V d=nrm(sub(e[i],w[i])),q=sub(p,add(w[i],mul(d,4)));float y=dot(q,d),R=len(sub(q,mul(d,y)));s=put(s,smx(fabsf(R-9.6f-y*.12f)-1.5f,fabsf(y)-6.5f,.8f),i?WRAP:STEEL);if(!i)s=put(s,hypotf(R-10.9f,y-6)-1.4f,GOLD);else for(int k=-1;k<2;k++)s=put(s,hypotf(R-10.6f,y-k*3.8f+.35f*q.x*.4f)-.9f,PLUME);}}
 // strap across the chest
 {V n=nrm(v3(.62f,-.78f,.0f));float d=dot(sub(p,v3(2,105,0)),n);s=put(s,smx(smx(sk-1.5f,-(sk+1),.3f),smx(fabsf(d)-2.6f,-p.z-6,1),.4f),LEATHER);}
 // head
 V hd=DOWN?v3(4,158,-9):v3(0,155,13),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.25f);}else{q=ry(q,.08f);q=rx(q,-.10f);}
 s=greathelm(s,mul(q,.92f),DOWN);
 // plume down the back
 {V c[5]={{0,18,2},{0,26,-6},{1,24,-17},{2,10,-24},{3,-8,-26}};for(int i=0;i<4;i++)s=put(s,(limb(q,c[i],c[i+1],2.4f+i*.9f,3.4f+i*.7f)+sinf(q.y*1.2f+q.z)*.4f)*.85f,PLUME);}
 return s;}
static S sword(S s,V p,V a,V d,V sd,float k){d=nrm(d);sd=nrm(sub(sd,mul(d,dot(sd,d))));V nn=cross(d,sd),q=sub(p,a);q=v3(dot(q,sd),dot(q,d),dot(q,nn));if(ball(q,v3(0,45*k,0),75*k)>15)return put(s,ball(q,v3(0,45*k,0),72*k),BLADE);
 float w=7.4f*k*(1-.25f*q.y/(98*k)),b=(fabsf(q.x)/w+fabsf(q.z)/(2.8f*k)-1)*2.4f*k;b=mx(b,mx(8*k-q.y,(q.y-86*k)*.6f+fabsf(q.x)*1.0f));float no=ball(v3(fabsf(q.x),fmodf(q.y+200,21)-10,q.z),v3(w+1.2f,0,0),2.8f);if(q.y>18*k&&q.y<76*k)b=smx(b,-no,.4f);s=put(s,b*.8f,fabsf(q.x)<1.2f*k?DARK:BLADE);
 s=put(s,limb(v3(fabsf(q.x),q.y,q.z),v3(0,6*k,0),v3(17*k,9*k,0),3.2f*k,2.4f*k),GOLD);s=put(s,limb(q,v3(0,6*k,0),v3(0,-17*k,0),2.4f*k,2.2f*k),LEATHER);return put(s,ball(q,v3(0,-20*k,0),4.2f*k),GOLD);}
S scene(V p){
 if(!DOWN){p=bend(p,12,-22,24);V q=ry(p,.50f);S s=body(q);return sword(s,q,add(FIST,mul(BLD,-5)),BLD,P4(v3(1,0,.5f),v3(1,-.4f,.5f),v3(.1f,1,.3f),v3(1,-.5f,.4f)),1.06f);} // the sword sits in the fist; standing, he leans on it
 V w=ry(p,.17f),q=v3(w.z,w.x+88,w.y-25);S s=body(q);return sword(s,p,v3(-66,4,50),v3(1,.03f,-.12f),v3(.1f,.25f,1),.92f);}
int main(int n,char**a){return draw(n,a,.10f);}
