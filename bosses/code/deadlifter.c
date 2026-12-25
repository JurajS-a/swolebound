// The Deadlifter: a necromancer who lifts the dead. His plates are gravestones.
#include "human.h"
enum{SKIN,ROBE,LINING,BONE,DARK,GLOW,LEATHER,GOLD,IRON,STONE,MOSS,ROPE};
static const ARM L[5]={{{59,90,2},{46,68,27},{-.08f,-1,.2f},{0,.1f,1},1},{{68,82,14},{47,101,33},{-.05f,.6f,.7f},{0,-.7f,.6f},1},{{58,98,22},{40,92,52},{-.05f,-.2f,1},{0,1,.2f},1},{{66,98,-2},{66,72,18},{.1f,-.6f,.7f},{0,.7f,.6f},.5f},{{66,104,-12},{72,72,-16},{.1f,-1,0},{0,0,-1},.2f}};
static const ARM R[5]={{{-59,90,2},{-46,68,27},{.08f,-1,.2f},{0,.1f,1},1},{{-68,82,14},{-47,101,33},{.05f,.6f,.7f},{0,-.7f,.6f},1},{{-58,98,22},{-40,92,52},{.05f,-.2f,1},{0,1,.2f},1},{{-68,108,-2},{-76,134,12},{0,1,.2f},{-.3f,-.2f,-.9f},.2f},{{-62,112,4},{-44,96,23},{.8f,-.5f,.2f},{0,.3f,1},.2f}};
static S grave(S s,V q,int seed){ // stands in the xy plane, foot at y -24
 if(len(q)>48)return put(s,len(q)-40,STONE);float ax=fabsf(q.x);float f=q.y<4?ax-18:hypotf(q.x,q.y-4)-18;float d=smx(smx(f,-q.y-24,1.5f),fabsf(q.z)-5.f,1.5f)+(nz(add(mul(q,.22f),v3(seed*9,0,0)))-.5f)*2.f;
 float fr=smx(q.y<4?ax-13.5f:hypotf(q.x,q.y-4)-13.5f,-q.y-18,1);if(q.z>0)d=smx(d,-smx(fr,-(q.z-3.6f),.4f),.5f);
 if(q.z>3){float t=1e9;V k=v3(ax,q.y,0);t=mn(t,mn(box(k,v3(0,3,0),v3(1.4f,8.5f,9),.2f),box(k,v3(0,6,0),v3(5.4f,1.4f,9),.2f)));t=mn(t,mn(box(k,v3(0,-10,0),v3(7,.9f,9),.1f),box(k,v3(0,-14,0),v3(4.4f,.9f,9),.1f)));if(q.z<5.5f)d=mx(d,-t);}
 int m=q.y/24+nz(add(mul(q,.2f),v3(3,seed,0)))*1.2f>1.25f||q.y<-17+nz(mul(q,.3f))*8?MOSS:STONE;return put(s,d*.8f,m);}
static S bar(S s,V p,V a,V d,V fr,float len_){V q=local(p,a,cross(fr,d),fr);q=v3(dot(sub(p,a),nrm(d)),q.y,q.z);s=put(s,limb(q,v3(-len_-9,0,0),v3(len_+9,0,0),2.7f,2.7f),IRON);
 for(int i=-1;i<=1;i+=2){V z=sub(q,v3(i*len_,-2,0));z=ry(z,i*.42f);s=grave(s,z,i+2);s=put(s,smx(hypotf(q.y,q.z)-5,fabsf(fabsf(q.x)-len_+14)-2.4f,.6f),GOLD);}return s;}
static S body(V p){S s={1e9,SKIN};float bb=len(sub(p,v3(0,85,0)))-108;if(bb>25){s.d=bb;return s;}V m=v3(fabsf(p.x),p.y,p.z);ARM l=L[POSE],r=R[POSE];
 float t=chest(p,1.16f,23);V sl=v3(41,108,-3),sr=v3(-41,108,-3);float A=mn(marm(p,sl,l.e,l.w,1.14f,1),marm(p,sr,r.e,r.w,1.14f,-1));A=smn(A,mn(hand(p,l.w,l.d,l.n,l.c,1,1.05f),hand(p,r.w,r.d,r.n,r.c,-1,1.05f)),2.5f);
 float t0=t;t=smn(t,limb(p,v3(0,116,-4),v3(0,132,8),13,9),7);t=smn(t,A,4);s=put(s,t+(nz(mul(p,.14f))-.5f)*.6f,SKIN);
 // robe: skirt to the floor, torn; open at the chest; sleeveless
 {float an=atan2f(p.x,p.z);float hem=(DOWN?6:3)+ragged(an,1,4)*1.1f;float r0=skirt(p,25.5f,20.5f,66,.0098f,7,2.6f);s=put(s,smx(fabsf(r0)-1.5f,smx(p.y-68,hem-p.y,1),1)*.75f,ROBE);
  s=put(s,smx(skirt(p,24,19,66,.0098f,7,2.6f),smx(p.y-60,hem+3-p.y,1),1)*.75f,DARK);
  float v=smx(t0-2.4f,-(t0+1),.4f);float open=9+cl((p.y-66)*.16f,0,20)-(p.z<4)*60;v=smx(v,open-fabsf(p.x),1);v=smx(v,smx(fabsf(p.x)-34+(p.y>112)*2,60-p.y,1),1);s=put(s,v,fabsf(p.x)<open+3.2f&&p.z>4?GOLD:ROBE);}
 s=belt(s,p,28.5f,22.5f,68,6.4f,LEATHER,GOLD);
 // chain with a little kettlebell
 {for(int i=0;i<13;i++){float a=-1.05f+i*.175f;V c=v3(sinf(a)*21,113-cosf(a)*17,21.5f+cosf(a)*6);s=put(s,ball(p,c,2.1f),IRON);}V k=v3(0,88,29);s=put(s,smn(ball(p,k,5.2f),hypotf(hypotf(p.x-k.x,p.y-k.y-6)-3.4f,p.z-k.z)-1.3f,1),GOLD);}
 // wraps
 {V w[2]={l.w,r.w},e[2]={l.e,r.e};for(int i=0;i<2;i++)for(int k=0;k<4;k++)s=put(s,ring(p,add(w[i],mul(nrm(sub(e[i],w[i])),1+k*3.6f)),nrm(sub(add(e[i],v3(0,k%2?3:-3,0)),w[i])),7.4f+k*.5f,2.0f),ROPE);}
 // hood, skull
 V hd=DOWN?v3(2,141,-4):v3(0,139,14),q=sub(p,hd);if(DOWN){q=ry(q,-1.05f);q=rz(q,.22f);}else{q=ry(q,.06f);q=rx(q,P4(.05f,-.12f,.12f,-.25f));}V a=v3(fabsf(q.x),q.y,q.z);
 float sk=egg(q,v3(0,3,0),12.5f,12.5f,13.5f);sk=smn(sk,egg(a,v3(7,-3,8),4.6f,3.6f,4.6f),2);sk=smn(sk,egg(q,v3(0,-9,7),7,5.5f,6.5f),2);sk=smx(sk,-ball(a,v3(5.3f,2,14.2f),4.4f),1);sk=smx(sk,-egg(q,v3(0,-3.4f,15),1.9f,2.8f,3),.6f);sk=smx(sk,-smx(fabsf(q.y+9.4f+(DOWN||POSE==STRIKE)*1.5f)-.9f-(DOWN||POSE==STRIKE)*2.6f,mx(fabsf(q.x)-6,8-q.z),.5f),.4f);
 if(q.z>8&&q.y<-6&&q.y>-14&&fabsf(fmodf(q.x+30,3)-1.5f)<.45f)sk+=.8f;s=put(s,sk,BONE);s=put(s,egg(q,v3(0,-1,4),9.5f,10,8.6f),DARK);
 if(!DOWN)s=put(s,egg(a,v3(5.2f,2,11.4f),2.7f,2.4f,2),GLOW);else{V x=sub(a,v3(5.3f,2,12.4f));s=put(s,mn(limb(x,v3(-2.2f,-2.2f,0),v3(2.2f,2.2f,0),1,1),limb(x,v3(-2.2f,2.2f,0),v3(2.2f,-2.2f,0),1,1)),GLOW);}
 {float h=egg(q,v3(0,4,-3),18.5f,20,19.5f);h=smn(h,limb(q,v3(0,17,-6),v3(0,25,-17),10,3),6);h=smn(h,egg(q,v3(0,-15,-3),24,10,20),8);h=smx(fabsf(h)-1.5f,-(egg(q,v3(0,-1,14),12.8f,15.5f,16)),2);h+=(nz(mul(q,.16f))-.5f)*1.6f;s=put(s,h*.8f,egg(q,v3(0,-1,14),15.6f,18.4f,20)<0?GOLD:ROBE);}
 return s;}
S scene(V p){
 if(!DOWN){p=bend(p,10,-26,20);V q=ry(p,.46f);S s=body(q);ARM l=L[POSE],r=R[POSE];V gl=grip(l,1.05f),gr=grip(r,1.05f);
  if(POSE==HURT)return bar(s,q,v3(20,44,46),v3(1,-.22f,.1f),v3(.1f,.2f,1),62);return bar(s,q,mix3(gl,gr,.5f),nrm(sub(gl,gr)),v3(0,0,1),66);}
 V w=ry(p,.17f),q=v3(w.z,w.x+72,w.y-23);S s=body(q);s=grave(s,ry(rz(sub(p,v3(80,25,-34)),-.16f),-.25f),1);s=grave(s,rx(ry(sub(p,v3(-58,7,52)),.3f),1.35f),3);return put(s,limb(p,v3(-22,4,58),v3(62,4,44),2.8f,2.8f),IRON);}
int main(int n,char**a){return draw(n,a,.10f);}
