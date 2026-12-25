// The kraken that lifts whatever sank. ./kraken stand|down out.bin W H SS cx groundy scale [phase 0..1]
#include "sculpt.h"
enum{SKIN,SUCK,EYE,PUPIL,DARK,BEAK,IRON,WOOD,BRASS,BAND,STRIPE,BARN,SPOT};
#define PH ARG
#define NP 26
typedef struct{V c[7];int n;float r0,r1;V up;float bulge,at;V p[NP];float r[NP];V m;float R;}T; // up: where the suckers look; bulge: a flexed muscle at 0..1 along the arm
static T t8[8];static int nt=0;
static V spl(V*c,int n,float u){float f=u*(n-1);int i=(int)f;if(i>n-2)i=n-2;f-=i;V a=c[i?i-1:0],b=c[i],d=c[i+1],e=c[i+2<n?i+2:n-1];
#define K(q) (.5f*(2*b.q+(d.q-a.q)*f+(2*a.q-5*b.q+4*d.q-e.q)*f*f+(3*b.q-a.q-3*d.q+e.q)*f*f*f))
 return v3(K(x),K(y),K(z));}
static void arm(int n,const float*c,float r0,float r1,V up,float bulge,float at,float sway){T*t=&t8[nt];t->n=n;for(int i=0;i<n;i++){float w=sway*powf(i/(n-1.f),1.6f),ph=6.2832f*PH+nt*1.7f-i*.5f;t->c[i]=v3(c[i*3]+w*sinf(ph),c[i*3+1]+w*.6f*cosf(ph),c[i*3+2]);}
 t->r0=r0;t->r1=r1;t->up=up;t->bulge=bulge;t->at=at;V lo=v3(1e9,1e9,1e9),hi=v3(-1e9,-1e9,-1e9);
 for(int i=0;i<NP;i++){float u=i/(NP-1.f);t->p[i]=spl(t->c,n,u);float b=(u-at)/.13f;t->r[i]=r0+(r1-r0)*powf(u,.8f)+bulge*expf(-b*b);V q=t->p[i];lo=v3(mn(lo.x,q.x),mn(lo.y,q.y),mn(lo.z,q.z));hi=v3(mx(hi.x,q.x),mx(hi.y,q.y),mx(hi.z,q.z));}
 t->m=mix3(lo,hi,.5f);t->R=len(sub(hi,lo))*.5f+r0+bulge+4;nt++;}
static V tip(int i){return t8[i].p[NP-1];} static V mid(int i,float u){return t8[i].p[(int)(u*(NP-1))];}
static float spot(V p){return nz(add(mul(p,.17f),v3(3,7,1)));}
static S tent(S s,float*sk,V p,int k){T*t=&t8[k];float bb=len(sub(p,t->m))-t->R;if(bb>14){*sk=mn(*sk,bb);return s;}
 float d=1e9,bu=0;int bi=0;for(int i=0;i<NP-1;i++){V ab=sub(t->p[i+1],t->p[i]);float u=cl(dot(sub(p,t->p[i]),ab)/dot(ab,ab),0,1),e=len(sub(p,add(t->p[i],mul(ab,u))))-(t->r[i]+(t->r[i+1]-t->r[i])*u);if(e<d){d=e;bi=i;bu=u;}}
 if(d<8){V a=nrm(sub(t->p[bi+1],t->p[bi])),o=sub(p,add(t->p[bi],mul(sub(t->p[bi+1],t->p[bi]),bu)));float r=t->r[bi]+(t->r[bi+1]-t->r[bi])*bu;V up=nrm(sub(t->up,mul(a,dot(t->up,a)))),sd=cross(a,up);
  float L=0;for(int i=0;i<bi;i++)L+=len(sub(t->p[i+1],t->p[i]));L+=bu*len(sub(t->p[bi+1],t->p[bi]));float per=t->r0*.80f+1.f,lx=fmodf(L+100*per,per)-per*.5f,ls=fabsf(dot(o,sd))-r*.36f,lh=dot(o,up)-r*.84f,sr=mn(r*.30f+.3f,per*.40f);
  if(r>4.8f){float rr=hypotf(lx,ls);s=put(s,hypotf(rr-sr*.72f,lh-.6f)-sr*.42f,SUCK);}}
 *sk=smn(*sk,d,2.2f);return s;}
static S dumbbell(S s,V p,V c,V d,float L,float R){d=nrm(d);V q=sub(p,c);if(len(q)>L+R+14)return put(s,len(q)-L-R-4,IRON);s=put(s,limb(p,add(c,mul(d,-L)),add(c,mul(d,L)),2.8f,2.8f),IRON);
 for(int i=-1;i<=1;i+=2){V b=add(c,mul(d,i*L));float h=ball(p,b,R)+(nz(mul(p,.25f))-.5f)*1.2f;s=put(s,h,IRON);V a=add(c,mul(d,i*(L-R-.5f)));V z=sub(p,a);float y=dot(z,d);s=put(s,hypotf(len(sub(z,mul(d,y)))-4.2f,y)-1.7f,BRASS);}return s;}
static S barrel(S s,V p,V c,V d,float L,float R){d=nrm(d);V q=sub(p,c);if(len(q)>L+R+10)return put(s,len(q)-L-R,WOOD);float y=dot(q,d);V o=sub(q,mul(d,y));float r=len(o),rr=R*(1-.24f*(y/L)*(y/L));V u=nrm(cross(d,v3(.3f,.2f,1))),w=cross(d,u);float a=atan2f(dot(o,u),dot(o,w));
 float st=.9f*(1-cl(fabsf(fmodf(a*14/6.2832f+20,1)-.5f)*2/.22f,0,1));float b=smx(r-rr+st*(r>rr-3),fabsf(y)-L,.8f);b=mx(b,-(mx(r-rr+2.6f,-fabsf(y)+L-2.f)));s=put(s,b*.85f,WOOD);
 for(int i=0;i<4;i++){float yy=(i<2?-1:1)*L*(i%2?.40f:.86f);s=put(s,smx(fabsf(r-R*(1-.24f*(yy/L)*(yy/L))-.6f)-1.0f,fabsf(y-yy)-1.9f,.4f),IRON);}return s;}
static S anchor(S s,V p,V c,V d,V sd,float L){d=nrm(d);sd=nrm(sub(sd,mul(d,dot(sd,d))));V nn=cross(d,sd),q=sub(p,c);if(len(q)>L+34)return put(s,len(q)-L-26,IRON);q=v3(dot(q,sd),dot(q,d),dot(q,nn));float ax=fabsf(q.x); // c middle of the shank, d towards the arms
 float a=limb(q,v3(0,-L,0),v3(0,L,0),2.7f,3.6f);a=smn(a,hypotf(hypotf(ax,q.y+L+5)-5,q.z)-1.9f,1);float R=L*.86f;V z=v3(q.x,q.y-(L-R),q.z);float an=atan2f(fabsf(z.x),z.y),ar=hypotf(hypotf(z.x,z.y)-R,z.z)-(4.0f-1.4f*cl(an/1.1f,0,1));if(an>1.15f)ar=ball(v3(ax,z.y,z.z),v3(R*sinf(1.15f),R*cosf(1.15f),0),2.5f);a=smn(a,ar,1.5f);
 V f=v3(R*sinf(1.12f),R*cosf(1.12f)+(L-R),0);{V h=sub(v3(ax,q.y,q.z),f);h=rz(h,.5f);a=smn(a,box(h,v3(-1.5f,0,0),v3(5.6f,3.6f,1.4f),1.0f)+cl(-h.y*.3f,0,3),1);}
 s=put(s,a,IRON);s=put(s,limb(q,v3(-L*.62f,-L*.72f,0),v3(L*.62f,-L*.72f,0),3.0f,3.0f),WOOD);return s;}
static float skinbump(V p){return(nz(mul(p,.09f))-.5f)*1.2f;}
S scene(V p){S s={1e9,SKIN};float sk=1e9;
 if(!DOWN){V w=p;p=bend(p,10,-16,18);
  V q=ry(sub(p,v3(4,PH<2?1.0f*sinf(6.2832f*PH):0,0)),.42f),a=v3(fabsf(q.x),q.y,q.z);
  // mantle leaning back, brow, eyes
  float h=egg(q,v3(0,64,2),31,27,29);h=smn(h,egg(rx(sub(q,v3(0,104,-10)),.22f),v3(0,0,0),35,45,33),12);h=smn(h,egg(a,v3(20,72,16),14,12,14),6);
  h=smn(h,egg(q,v3(0,42,4),33,22,30),8);h+=skinbump(q)*1.2f;h+=.9f*(1-cl(fabsf(fabsf(q.x+6*sinf(q.y*.05f))-13)/2.0f,0,1))*(q.y>92)*(q.z>0); // creases on the mantle
  V z=sub(a,v3(18,80.5f,25));z=rz(z,-.42f);h=smn(h,egg(z,v3(0,0,0),13,4.6f,8),2.2f);h=smn(h,limb(q,v3(24,50,16),v3(33,40,27),5.4f,4.6f),2);h=smx(h,-ball(q,v3(35.f,39,30.5f),3.0f),1);
  sk=h;s=put(s,egg(a,v3(18.0f,71.5f,23),8.6f,8.4f,8.4f),EYE);s=put(s,egg(a,v3(16.6f,71.0f,30.2f),5.6f,1.9f,2.0f),PUPIL);
  // beak
  sk=smx(sk,-egg(q,v3(-1,46,33),13.5f,10.5f,10),2);s=put(s,egg(q,v3(-1,46,24),13.5f,11,7),DARK);{V b=sub(q,v3(-1,50,31));float u=smx(egg(b,v3(0,0,0),8.6f,6.5f,9.5f),-b.y-1.f,1);s=put(s,smn(u,limb(b,v3(0,1,7),v3(0,-6.5f,10.f),3.4f,.9f),2),BEAK);s=put(s,smx(egg(b,v3(0,-13,-1),7.4f,4.6f,8),b.y+10.5f,1),BEAK);}
  // sweatband torn from a sail
  {V c=rx(sub(q,v3(0,104,-10)),.22f);float r=len(v3(c.x/35,c.y/45,c.z/33)),y=c.y-1.f-.0f*c.x;float b=smx(fabsf((r-1.03f)*33)-1.7f,fabsf(y)-6.2f+(nz(v3(c.x*.3f,1,c.z*.3f))-.5f)*2,1);s=put(s,b*.8f,fabsf(y)<2.0f?STRIPE:BAND);}
  static const float B[][4]={{-20,128,16,3.4f},{-14,134,16,2.6f},{-22,120,20,2.2f},{26,122,8,3.2f},{23,130,6,2.4f}};for(int i=0;i<5;i++){V c=v3(B[i][0],B[i][1],B[i][2]);float d=ball(q,c,B[i][3]+1.2f);V n=nrm(sub(c,v3(0,100,-8)));d=smx(d,-ball(q,add(c,mul(n,B[i][3]+1)),B[i][3]*.62f),.4f);s=put(s,d,BARN);}
  p=w;for(int i=0;i<nt;i++)s=tent(s,&sk,p,i);
  s=dumbbell(s,p,add(mid(0,.90f),v3(0,5,9)),P4(v3(1,.16f,.10f),v3(1,.5f,.1f),v3(.7f,-.7f,.1f),v3(1,.6f,.1f)),18,10.5f);
  s=anchor(s,p,add(mid(1,.90f),v3(0,16,8)),v3(.04f,1,0),v3(1,-.1f,.25f),22);
  s=barrel(s,p,add(mid(2,.90f),v3(0,8,8)),v3(1,.22f,.15f),17,13.5f);
 }else{
  V q=sub(p,v3(44,25,-4));q=rz(q,.16f);V a=q; // the mantle lies on its side like a punctured ball
  float h=egg(q,v3(8,6,-6),40,28,30);h=smn(h,egg(q,v3(-22,-4,4),25,22,26),9);h=smn(h,egg(q,v3(-20,14,14),12,11,11),4);h=smn(h,egg(q,v3(-2,-7,20),12,11,11),4);h=smn(h,egg(q,v3(24,-12,4),24,14,24),7);h+=skinbump(p)*1.5f+1.3f*sinf(q.x*.33f+q.y*.12f)*cl((q.x-4)/14,0,1);
  sk=h;(void)a;
  V e1=v3(-24,15,23),e2=v3(-6,-6,30);s=put(s,ball(q,e1,8.4f),EYE);s=put(s,ball(q,e2,8.4f),EYE);s=put(s,ball(q,add(e1,v3(-2.5f,4.0f,6.6f)),2.6f),PUPIL);s=put(s,ball(q,add(e2,v3(3.0f,-1.5f,7.4f)),2.6f),PUPIL);
  sk=smn(sk,egg(rz(sub(q,add(e1,v3(0,8.5f,2))),.3f),v3(0,0,0),8.5f,2.6f,6.5f),2);
  sk=smx(sk,-egg(q,v3(-31,-8,21),8,8,9),2);s=put(s,egg(q,v3(-30,-8,17),8.4f,8.4f,6),DARK);{V b=sub(q,v3(-32,-5,21));s=put(s,smn(smx(egg(b,v3(0,0,0),7,6,8),-b.y-1,1),limb(b,v3(-3,1,4),v3(-7,-5,6),2.6f,.9f),2),BEAK);s=put(s,smx(egg(b,v3(2,-10,0),6,4,7),b.y+8,1),BEAK);}
  {float x=q.x-9;V c=v3(0,q.y-6,q.z+6);float r=hypotf(c.y/28.5f,c.z/30.5f)/sqrtf(mx(.05f,1-(q.x-8)*(q.x-8)/1600.f));float b=smx(fabsf((r-1.05f)*29)-1.8f,fabsf(x)-6.2f,1);s=put(s,b*.75f,fabsf(x)<2?STRIPE:BAND);}
  for(int i=0;i<nt;i++)s=tent(s,&sk,p,i);
  s=dumbbell(s,p,v3(52,10,62),v3(1,.0f,-.3f),16,10);
  s=anchor(s,p,v3(-22,22,58),v3(-.96f,-.12f,.1f),v3(.12f,-.9f,.5f),19);
  s=barrel(s,p,v3(-60,12,-22),v3(.8f,.05f,.5f),16,12);
 }
 s=put(s,(sk+(nz(mul(p,.4f))-.5f)*.4f)*.8f,spot(p)>.74f?SPOT:SKIN);
 return s;}
int main(int n,char**a){{const char*N[]={"stand","windup","strike","hurt","down"};for(int i=0;i<5;i++)if(!strcmp(a[1],N[i]))POSE=i;if(n>9)ARG=atof(a[9]);}V F=v3(-.1f,.1f,1);
 if(POSE==WINDUP){ // everything goes up and back
  arm(7,(float[]){-16,34,14,-34,50,18,-40,78,14,-34,108,4,-30,136,0,-38,156,2,-50,152,8},13,3.6f,F,7,.36f,0);
  arm(7,(float[]){18,36,6,46,46,0,66,70,-4,70,100,-6,66,128,-2,72,148,4,84,142,10},13,3.6f,F,7,.36f,0);
  arm(7,(float[]){-14,50,-18,-20,84,-26,-14,116,-24,2,146,-14,22,162,0,40,166,8,46,156,12},11,3.6f,F,4,.40f,0);
 }else if(POSE==STRIKE){ // the cannonballs come down on the hero
  arm(7,(float[]){-16,34,18,-38,60,34,-62,82,42,-86,84,44,-102,66,46,-112,50,48,-104,40,50},13,3.6f,F,6,.36f,0);
  arm(7,(float[]){18,36,6,46,42,0,66,60,-4,68,86,-4,58,108,2,62,126,8,74,120,14},13,3.6f,F,6,.36f,0);
  arm(7,(float[]){-14,50,-18,-42,72,-20,-60,100,-14,-66,128,-4,-60,150,4,-48,158,10,-40,148,12},11,3.6f,F,4,.40f,0);
 }else if(POSE==HURT){ // flung away
  arm(7,(float[]){-16,34,14,-42,36,20,-70,50,16,-84,74,10,-92,98,6,-104,106,8,-110,94,12},13,3.6f,F,5,.36f,0);
  arm(7,(float[]){18,36,6,46,36,2,70,50,0,88,72,0,92,96,4,100,112,8,110,106,12},13,3.6f,F,5,.36f,0);
  arm(7,(float[]){-14,50,-18,-24,86,-26,-18,122,-22,-2,150,-12,16,160,0,30,152,6,28,140,10},11,3.6f,F,4,.40f,0);
 }else if(!DOWN){
  arm(7,(float[]){-16,34,14,-38,42,20,-54,66,18,-54,96,12,-62,120,8,-78,130,8,-88,118,12},13,3.6f,F,6,.36f,2.2f);   // over the hero's head
  arm(7,(float[]){18,36,6,44,46,0,62,70,-2,60,100,2,50,124,6,58,142,10,70,136,16},13,3.6f,F,6,.36f,1.6f);          // right, anchor
  arm(7,(float[]){-14,50,-18,-36,80,-26,-44,112,-22,-38,142,-10,-26,162,2,-12,168,10,-4,158,14},11,3.6f,F,4,.40f,1.6f); // behind, barrel over its head
 }
 if(!DOWN){
  arm(6,(float[]){20,30,14,40,14,24,58,8,30,66,14,38,58,22,42,48,18,46},12,3.0f,v3(.2f,.9f,.6f),0,.4f,.8f);
  arm(7,(float[]){-14,28,22,-28,12,34,-38,6,40,-49,8,42,-49,18,44,-40,20,46,-38,12,48},12,2.8f,v3(-.2f,.8f,.6f),0,.4f,.8f);
  arm(7,(float[]){4,28,24,8,10,38,20,5,48,36,6,54,42,14,56,34,18,57,30,11,58},12,2.8f,v3(0,.7f,.7f),0,.4f,.8f);
  arm(7,(float[]){26,36,-6,52,34,-10,68,46,-12,72,64,-12,64,76,-10,56,70,-8,60,62,-6},11,3.0f,F,3,.4f,1.6f);
  arm(5,(float[]){-22,30,0,-38,14,2,-52,8,2,-62,10,4,-66,18,6},11,2.8f,v3(-.2f,.8f,.6f),0,.4f,1);
 }else{
  V U=v3(0,.5f,.85f);
  arm(7,(float[]){14,14,16,-8,8,34,-28,6,38,-46,6,40,-62,7,46,-76,8,52,-84,16,50},13,3.2f,U,0,.4f,0);
  arm(7,(float[]){12,20,10,-14,18,22,-34,8,26,-54,6,24,-74,6,28,-90,6,24,-98,12,20},12,3.0f,U,0,.4f,0);
  arm(7,(float[]){14,26,0,-10,28,2,-30,16,4,-48,8,2,-70,6,4,-86,8,-2,-88,16,-4},12,3.0f,U,0,.4f,0);
  arm(7,(float[]){14,30,-10,-12,36,-16,-34,26,-22,-52,30,-22,-68,28,-18,-78,16,-10,-84,8,-6},12,3.0f,U,0,.4f,0); // draped over the barrel
  arm(6,(float[]){30,10,16,42,7,34,58,6,40,74,6,34,86,8,28,88,17,24},12,3.0f,U,0,.4f,0);
  arm(6,(float[]){14,12,24,4,7,44,8,6,58,22,6,62,32,9,58,28,16,54},12,3.0f,U,0,.4f,0);
 }
 return draw(n,a,.10f);}
