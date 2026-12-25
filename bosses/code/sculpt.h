// Tiny sculpting kit: a boss is a distance function made of blended shapes. march() turns it into buffers for pixels.py.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V; typedef struct{float d;int m;}S;
static inline V v3(float x,float y,float z){return(V){x,y,z};}
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float len(V a){return sqrtf(dot(a,a));} static inline V nrm(V a){return mul(a,1/(len(a)+1e-9f));}
static inline V cross(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V mix3(V a,V b,float t){return add(a,mul(sub(b,a),t));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float mn(float a,float b){return a<b?a:b;} static inline float mx(float a,float b){return a>b?a:b;}
static inline float smn(float a,float b,float k){float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}
static inline float smx(float a,float b,float k){return -smn(-a,-b,k);}
static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return v3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return v3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return v3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
static inline float ball(V p,V c,float r){return len(sub(p,c))-r;}
static inline float egg(V p,V c,float a,float b,float d){V q=sub(p,c);float k0=len(v3(q.x/a,q.y/b,q.z/d)),k1=len(v3(q.x/(a*a),q.y/(b*b),q.z/(d*d)));return k0*(k0-1)/(k1+1e-6f);}
static inline float limb(V p,V a,V b,float r0,float r1){V ab=sub(b,a);float t=cl(dot(sub(p,a),ab)/dot(ab,ab),0,1);return len(sub(p,add(a,mul(ab,t))))-(r0+(r1-r0)*t);}
static inline float box(V p,V c,V h,float r){V q=sub(p,c);q=v3(fabsf(q.x)-h.x,fabsf(q.y)-h.y,fabsf(q.z)-h.z);return len(v3(mx(q.x,0),mx(q.y,0),mx(q.z,0)))+mn(mx(q.x,mx(q.y,q.z)),0)-r;}
static inline float h1(int a,int b,int c){unsigned n=a*374761393u+b*668265263u+c*1274126177u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static float nz(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float u=p.x-i,v=p.y-j,w=p.z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);float r=0;
 for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++)r+=h1(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r;} // 0..1
static inline S put(S s,float d,int m){if(d<s.d){s.d=d;s.m=m;}return s;}
// ---- poses: every boss is asked for the same five pictures
enum{STAND,WINDUP,STRIKE,HURT,FALLEN};static int POSE=0;static float ARG=0; // ARG: 0..1 through the idle loop, for bosses whose limbs move
#define DOWN (POSE==FALLEN)
S scene(V p); // each boss writes this. x right, y up (ground at 0), z towards the viewer; 1 unit = 1 art pixel
static V nor(V p){float e=.12f;return nrm(v3(scene(v3(p.x+e,p.y,p.z)).d-scene(v3(p.x-e,p.y,p.z)).d,scene(v3(p.x,p.y+e,p.z)).d-scene(v3(p.x,p.y-e,p.z)).d,scene(v3(p.x,p.y,p.z+e)).d-scene(v3(p.x,p.y,p.z-e)).d));}
// writes W*SS x H*SS records of 8 floats: material (-1 = nothing), normal, depth, light, occlusion, spare
static void march(const char*out,int W,int H,int SS,float cx,float gy,float scale,float tilt,V L){
 int w=W*SS,h=H*SS;float*b=malloc(sizeof(float)*8*w*h);float ct=cosf(tilt),st=sinf(tilt);L=nrm(L);
 V r=v3(1,0,0),u=v3(0,ct,-st),f=v3(0,-st,-ct);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){float*o=b+8*(j*(size_t)w+i);memset(o,0,32);o[0]=-1;
  float sx=((i+.5f)/SS-cx)/scale,sy=(gy-(j+.5f)/SS)/scale;V ro=add(add(mul(r,sx),mul(u,sy)),mul(f,-260)),p;float t=0;S s;int hit=0;
  for(int k=0;k<220&&t<560;k++){p=add(ro,mul(f,t));if(p.y<-1&&f.y<0)break;s=scene(p);if(s.d<.04f){hit=1;break;}t+=s.d*.72f;}
  if(!hit||p.y<-.6f){if(DOWN&&st>0){ // the floor beside a beaten boss: is it in the boss's shadow?
    V g=add(ro,mul(f,ro.y/st)),l=nrm(v3(-.22f,.95f,.10f));g.y=.3f;o[0]=-2;float d=scene(g).d;int k=0;for(float q=.6f;k<40&&q<70&&d>=.9f;k++){d=scene(add(g,mul(l,q))).d;q+=cl(d*.8f,.6f,8);if(d<.3f)d=0;}o[1]=d<.9f;}continue;}V n=nor(p);o[0]=s.m;o[1]=n.x;o[2]=dot(n,u);o[3]=-dot(n,f);o[4]=-t;
  float sh=1,q=1.6f;V a=add(p,mul(n,.8f));for(int k=0;k<60&&q<150;k++){float d=scene(add(a,mul(L,q))).d;if(d<.08f){sh=0;break;}sh=mn(sh,9*d/q);q+=cl(d*.8f,.5f,9);}
  o[5]=cl(sh,0,1);float oc=0,wt=1;for(int k=1;k<=5;k++){float e=k*2.4f;oc+=wt*mx(0,e-scene(add(p,mul(n,e))).d)/e;wt*=.8f;}o[6]=cl(oc/3.36f,0,1);
  o[7]=dot(n,L);}
 FILE*F=fopen(out,"wb");fwrite(b,32,(size_t)w*h,F);fclose(F);}
#define P4(a,b,c,d) (POSE==WINDUP?(b):POSE==STRIKE?(c):POSE==HURT?(d):(a)) // standing, winding up, striking, hurt
static V bend(V p,float wind,float hit,float hurt){float a=P4(0,wind,hit,hurt);if(a==0||p.y<=0)return p;p.x-=a*powf(p.y/150,1.4f);return p;} // sways the body, feet stay put; positive = away from the hero
static int draw(int n,char**a,float tilt){const char*N[]={"stand","windup","strike","hurt","down"};for(int i=0;i<5;i++)if(!strcmp(a[1],N[i]))POSE=i;if(n>9)ARG=atof(a[9]);
 march(a[2],atoi(a[3]),atoi(a[4]),atoi(a[5]),atof(a[6]),atof(a[7]),atof(a[8]),DOWN?.25f:tilt,v3(-.50f,.78f,.50f));return 0;}
