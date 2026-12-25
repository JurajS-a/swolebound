// Shared bones for bosses with a human build. Torso coordinates: feet at y 0, front is +z.
#include "sculpt.h"
// side: 1 for the left hand (+x), -1 for the right hand; the thumb follows from it
static float hand(V p,V w,V d,V n,float curl,float side,float k){d=nrm(d);n=nrm(sub(n,mul(d,dot(n,d))));V s=cross(d,n);V c=add(w,mul(d,8*k));if(len(sub(p,c))>30*k)return len(sub(p,c))-20*k;
 V q=sub(p,c);q=v3(dot(q,s),dot(q,d),dot(q,n));float h=egg(q,v3(0,0,0),8.6f*k,8.6f*k,5.6f*k);
 for(int i=0;i<4;i++){float o=(i-1.5f)*4.5f*k;V kn=v3(o,6.8f*k-fabsf(o)*.12f,1.0f*k);float an=curl*1.5f+(1-curl)*(.25f+.1f*i);V d1=v3(o*.02f*(1-curl),cosf(an),-sinf(an)),d2=v3(0,cosf(an*2.1f),-sinf(an*2.1f));float l=(6.6f-.5f*(i==3)-.4f*(i==0))*k,r=2.6f*k;V a=add(kn,mul(d1,l)),b=add(a,mul(d2,l*.8f));
  h=smn(h,smn(limb(q,kn,a,r,r*.95f),limb(q,a,b,r*.95f,r*.75f),1),1.1f);}
 V ta=v3(side*7.6f*k,-2*k,-2*k),tb=curl>.5f?v3(side*4.f*k,8.f*k,-8.f*k):v3(side*15.f*k,5.f*k,-4.f*k);h=smn(h,limb(q,ta,mix3(ta,tb,.55f),3.3f*k,3.f*k),2);return smn(h,limb(q,mix3(ta,tb,.55f),curl>.5f?v3(side*-2*k,8.5f*k,-8.5f*k):tb,3.f*k,2.4f*k),1);}
// a boot or bare foot: a ankle, t toe direction, u up. Longer than wide
static float shoe(V p,V a,V t,V u,float k){t=nrm(t);u=nrm(sub(u,mul(t,dot(t,u))));V r=cross(u,t),q=sub(p,a);q=v3(dot(q,r),dot(q,u),dot(q,t));float d=egg(q,v3(0,-2*k,6*k),7.5f*k,6.4f*k,14*k);d=smn(d,egg(q,v3(0,-2*k,-3*k),6.4f*k,6.4f*k,6.4f*k),4);return smx(d,-(q.y+7*k),1);}
// one muscular arm: shoulder, elbow, wrist, size k
static float marm(V p,V s,V e,V w,float k,float out){if(len(sub(p,e))>70*k+20)return len(sub(p,e))-60*k;V up=sub(e,s),fo=nrm(sub(w,e));V in=nrm(add(fo,mul(nrm(up),-dot(fo,nrm(up)))));
 float A=egg(p,add(s,v3(out*1.5f*k,0,0)),15.5f*k,15*k,15*k);A=smn(A,limb(p,s,e,11.5f*k,9*k),3);A=smn(A,egg(p,add(add(s,mul(up,.60f)),mul(in,4.5f*k)),10.5f*k,11*k,10*k),2.2f);A=smn(A,egg(p,add(add(s,mul(up,.48f)),mul(in,-4.5f*k)),9.5f*k,11.5f*k,9.5f*k),2.4f);
 float F=limb(p,e,w,9.4f*k,6.2f*k);F=smn(F,egg(p,mix3(e,w,.30f),10.8f*k,10.8f*k,10.8f*k),3);return smn(A,F,2.2f);}
// bare torso: chest, stomach blocks, broad back. k thickness of the muscles, w waist
static float chest(V p,float k,float w){V m=v3(fabsf(p.x),p.y,p.z);float t=egg(p,v3(0,100,-1),33*k,23,19*k);t=smn(t,egg(p,v3(0,112,-6),30*k,13,14),6);t=smn(t,limb(m,v3(24*k,98,-5),v3(w*.55f,70,0),11*k,8),6);
 t=smn(t,egg(p,v3(0,72,0),w,24,w*.70f),7);t=smn(t,egg(p,v3(0,54,-1),w*1.12f,14,w*.80f),6);
 t=smn(t,egg(m,v3(14.5f*k,103,12.5f*k),15.5f*k,10.5f*k,9*k),1.8f);
 for(int i=0;i<4;i++)t=smn(t,egg(m,v3(6.2f*w/24,87-i*8.6f,w*.60f+1.2f-(i==3)*1.f),6.2f*w/24,4.4f,4.6f),1.1f);
 for(int i=0;i<3;i++)t=smn(t,limb(m,v3(w*.72f,84-i*7,w*.36f),v3(w*.50f,80-i*7,w*.56f),2.7f,2.2f),1.4f);return t;}
static float ragged(float a,float y,float s){return nz(v3(a*3.1f+s,y*.1f,s))*8+3.5f*fabsf(sinf(a*4.3f+s));}
// a hanging cloth shell: elliptic, a x and c z radii at height y0, opening by f per unit downwards
static float skirt(V p,float a,float c,float y0,float f,float folds,float deep){float an=atan2f(p.x,p.z),g=1+f*(y0-p.y);float r=len(v3(p.x/a,0,p.z/c));return (r-g)*mn(a,c)-sinf(an*folds+p.y*.03f)*deep*cl((y0-p.y)/30,0,1)-(nz(v3(an*6,p.y*.05f,4))-.5f)*deep;}
typedef struct{V e,w,d,n;float c;}ARM; // elbow, wrist, where the hand points, the back of the hand, 1 = fist. One per pose: standing, winding up, striking, hurt, beaten
static V grip(ARM a,float k){V d=nrm(a.d),n=nrm(sub(a.n,mul(d,dot(a.n,d))));return add(a.w,add(mul(d,11.5f*k),mul(n,-5.5f*k)));} // the middle of what the fist holds
static V axis(ARM a){V d=nrm(a.d);return nrm(cross(d,nrm(sub(a.n,mul(d,dot(a.n,d))))));} // and which way it runs
static float mleg(V p,V h,V n,V a,float k){V c=nrm(sub(a,n));float g=limb(p,h,n,13.5f*k,8.6f*k);g=smn(g,egg(p,add(mix3(h,n,.45f),v3(1.5f*k,0,4*k)),11.f*k,17*k,10.5f*k),3);g=smn(g,ball(p,add(n,v3(0,0,1.5f*k)),8.4f*k),1.5f);g=smn(g,limb(p,n,a,7.6f*k,5.4f*k),2);return smn(g,egg(p,add(mix3(n,a,.32f),v3(1.5f*k,0,-3.5f*k)),8.6f*k,11.5f*k,8.8f*k),2.2f);}
static float ring(V p,V c,V d,float R,float r){V q=sub(p,c);float y=dot(q,d);return hypotf(len(sub(q,mul(d,y)))-R,y)-r;}
static float cuff(V p,V w,V e,float at,float R,float h,float th){V d=nrm(sub(e,w)),q=sub(p,add(w,mul(d,at)));float y=dot(q,d);return smx(fabsf(len(sub(q,mul(d,y)))-R)-th,fabsf(y)-h,.7f);}
static V local(V p,V c,V up,V fr){up=nrm(up);fr=nrm(sub(fr,mul(up,dot(fr,up))));V r=cross(up,fr),q=sub(p,c);return v3(dot(q,r),dot(q,up),dot(q,fr));} // p in the frame of a thing at c
// a lifting belt round the waist: a, c radii, y height
static S belt(S s,V p,float a,float c,float y,float h,int leather,int metal){float q=len(v3(p.x/a,0,p.z/c)),k=mn(a,c);s=put(s,smx(fabsf((q-1)*k)-2.f,fabsf(p.y-y)-(p.z>0?h:h*1.45f),1),leather);
 s=put(s,smx(box(p,v3(0,y,c+2.2f),v3(h+1,h-.4f,1),1.3f),-box(p,v3(0,y,c+4),v3(h*.5f,h*.40f,4),.4f),.5f),metal);return put(s,limb(p,v3(-3,y,c+4),v3(h,y,c+4),1.2f,1.2f),metal);}
static V back(V B,V d){return cross(nrm(B),nrm(d));} // the back of a LEFT fist that points along d with its thumb towards B, e.g. up the blade
static V backr(V B,V d){return cross(nrm(d),nrm(B));} // the same for a right fist
// a skull, about 25 wide, looking along +z; open: how far the jaw hangs; dead: crossed out eyes
static S skull(S s,V q,int bone,int dark,int glow,float open,int dead){if(len(q)>40)return put(s,len(q)-32,bone);V a=v3(fabsf(q.x),q.y,q.z);
 float k=egg(q,v3(0,5,-1),12.8f,12,13.8f);k=smn(k,egg(a,v3(7.4f,-3,8.4f),4.4f,3.2f,4.4f),2);k=smn(k,egg(q,v3(0,-6,8.2f),6.8f,4.6f,5.8f),2);{V z=rz(sub(a,v3(5.4f,6.6f,11)),-.30f);k=smn(k,egg(z,v3(0,0,0),5.6f,1.8f,3),1.5f);}
 {V z=rz(sub(a,v3(5.4f,1.6f,14)),.22f);k=smx(k,-egg(z,v3(0,0,0),4.4f,3.7f,5),1);}k=smx(k,-mn(egg(a,v3(1.1f,-4.4f,15),1.3f,2.3f,4),egg(q,v3(0,-2.6f,15),1.1f,2.4f,4)),.5f);
 float j=smn(limb(a,v3(9.4f,-4,1),v3(8.2f,-12-open*.6f,3.4f),2.6f,2.8f),limb(a,v3(8.2f,-12-open*.6f,3.4f),v3(3,-15.6f-open,10.6f),2.8f,3.2f),1.5f);j=smn(j,egg(q,v3(0,-15.6f-open,10.6f),5,3.1f,3.2f),1.5f);k=mn(k,j);
 for(int i=0;i<3;i++){float x=1.4f+i*2.7f,z=13.4f-.10f*x*x;k=mn(k,limb(a,v3(x,-8.4f,z),v3(x,-10.4f,z),1.25f,1.1f));k=mn(k,limb(a,v3(x,-14-open,z-.6f),v3(x,-12.4f-open,z-.4f),1.2f,1.0f));}
 s=put(s,k,bone);s=put(s,egg(q,v3(0,-1,3.6f),9.6f,10,8.8f),dark);s=put(s,egg(q,v3(0,-11-open*.5f,6),6.4f,3+open*.5f,5.2f),dark);
 if(!dead)return put(s,egg(a,v3(5.2f,1.6f,11.4f),2.5f,2.1f,2),glow);V x=sub(a,v3(5.4f,1.6f,13));return put(s,mn(limb(x,v3(-2.4f,-2.4f,0),v3(2.4f,2.4f,0),1,1),limb(x,v3(-2.4f,2.4f,0),v3(2.4f,-2.4f,0),1,1)),glow);}
static float bell(V p,V c,float R){V q=sub(p,c);float d=ball(q,v3(0,0,0),R);d=smx(d,-q.y-R*.86f,1);V h=v3(q.x,(q.y-R*1.12f)*.92f,q.z);return smn(d,hypotf(hypotf(h.x,h.y)-R*.60f,h.z)-R*.20f,2);} // a kettlebell
static float poly(float x,float y,const float*P,int n){float d=1e9;int in=0;for(int i=0,j=n-1;i<n;j=i++){float ex=P[j*2]-P[i*2],ey=P[j*2+1]-P[i*2+1],wx=x-P[i*2],wy=y-P[i*2+1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);d=mn(d,hypotf(wx-ex*t,wy-ey*t));if((P[i*2+1]>y)!=(P[j*2+1]>y)&&x<ex*(y-P[i*2+1])/ey+P[i*2])in=!in;}return in?-d:d;} // distance to a flat outline
static S crosses(S s,V q,V c,float r,float t,int m){V x=v3(fabsf(q.x)-c.x,q.y-c.y,q.z-c.z);return put(s,mn(limb(x,v3(-r,-r,0),v3(r,r,0),t,t),limb(x,v3(-r,r,0),v3(r,-r,0),t,t)),m);} // the eyes of the beaten
