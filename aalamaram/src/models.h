#pragma once
#include "base.h"
// ================= timeline =================
const float DUR=108;
static Keys kH{{0,logf(1.5e-5)},{5,logf(2.6e-5)},{8.5f,logf(7.2e-5)},{13,logf(1.25e-4)},{16,logf(3.4e-4)},{19,logf(1.9e-3)},{23,logf(3.6e-3)},{28,logf(7e-3)},{32,logf(1.8e-2)},{37,logf(3.8e-2)},{41,logf(6.5e-2)},{45,logf(.13)},{50,logf(.5)},{55,logf(1.55)},{61,logf(3.7)},{66,logf(6.4)},{72,logf(10.5)},{78,logf(18)},{84,logf(32)},{89,logf(50)},{93,logf(135)},{97,logf(330)},{102,logf(680)},{108,logf(860)}};
static Keys kAz{{0,-30},{14,25},{22,4},{30,-8},{41,24},{50,40},{61,28},{72,10},{84,-12},{93,-20},{108,-3}};
static Keys kEl{{0,14},{14,8},{20,14},{33,5},{41,9},{45,7},{50,3},{55,-2},{61,-3},{66,-2.5f},{72,-6.f},{78,-8.f},{84,-9.6f},{89,8},{93,48},{96,58},{100,31},{104,15},{108,11}};
static Keys kTy{{0,0},{27,0},{33,-.12f},{38,-.02f},{41,.12f},{45,.24f},{50,.30f},{55,.33f},{61,.33f},{66,.31f},{72,.31f},{78,.31f},{84,.31f},{89,.24f},{93,.06f},{100,0},{108,-.02f}};
static Keys kS{{32,logf(.0008f)},{37,logf(.0065f)},{40.5f,logf(.0140f)},{43,logf(.029f)},{45.6f,logf(.038f)},{50,logf(.24f)},{55,logf(.95f)},{61,logf(2.5f)},{66,logf(4.7f)},{72,logf(8.6f)},{78,logf(13.8f)},{84,logf(17.5f)},{90,logf(20.5f)},{108,logf(21)}};
const float SMAX=21,TOP=.012f,FOVT=.36397f; // tan 20deg
inline float viewH(float t){return expf(kH(t));}
struct Cam{V3 o,tg,f,r,u;float D,H;};
inline Cam camAt(float t){Cam c;c.H=viewH(t);c.D=c.H/(2*FOVT);float a=kAz(t)*PI/180,e=kEl(t)*PI/180;c.tg=V3(0,kTy(t)*c.H,0);
 // a slow breath in the hand, proportional to scale
 a+=.012f*sinf(t*.7f);e+=.008f*sinf(t*.53f+1);
 c.o=c.tg+V3(sinf(a)*cosf(e),sinf(e),cosf(a)*cosf(e))*c.D;c.f=norm(c.tg-c.o);c.r=norm(cross(c.f,V3(0,1,0)));c.u=cross(c.r,c.f);return c;}
struct LightK{float t;V3 dir,sun,zen,hor;float fog;/*1/m*/float mist,rain,cloud;};
static const LightK LK[]={
 {0,{.45f,.7f,.6f},{2.4f,1.7f,1.0f},{.03f,.08f,.10f},{.05f,.11f,.11f},0,0,0,0},
 {24,{.45f,.72f,.6f},{3.4f,2.4f,1.4f},{.06f,.13f,.16f},{.12f,.17f,.16f},0,0,0,0},
 {36,{-.35f,.42f,.8f},{2.2f,1.5f,1.1f},{.07f,.13f,.22f},{.28f,.26f,.30f},.004f,.004f,0,.3f},
 {42,{-.72f,.36f,.60f},{6.6f,3.7f,1.75f},{.20f,.31f,.54f},{1.15f,.76f,.54f},.003f,.006f,0,.4f},
 {50,{-.72f,.60f,.42f},{5.4f,4.2f,2.7f},{.17f,.35f,.70f},{.72f,.76f,.74f},.002f,.004f,0,.4f},
 {55.5f,{-.7f,.7f,.3f},{.55f,.6f,.65f},{.13f,.17f,.21f},{.27f,.33f,.36f},.010f,.006f,1,1},
 {60,{-.7f,.75f,.2f},{.9f,.9f,.9f},{.15f,.20f,.25f},{.33f,.40f,.43f},.010f,.006f,.8f,1},
 {64,{-.72f,.66f,.02f},{6.0f,5.1f,3.7f},{.15f,.34f,.72f},{.66f,.80f,.86f},.002f,.007f,0,.5f},
 {73,{-.70f,.60f,-.36f},{6.0f,4.7f,3.0f},{.17f,.34f,.66f},{.80f,.78f,.68f},.0018f,.007f,0,.45f},
 {84,{-.62f,.42f,-.66f},{7.8f,4.3f,1.7f},{.22f,.30f,.45f},{1.10f,.72f,.42f},.0006f,.0028f,0,.5f},
 {96,{-.55f,.34f,-.76f},{7.4f,4.0f,1.75f},{.20f,.28f,.48f},{1.1f,.66f,.42f},.00005f,.0014f,0,.6f},
 {108,{.012f,.076f,-.995f},{8.6f,3.7f,1.25f},{.17f,.22f,.44f},{1.15f,.50f,.28f},.000045f,.0030f,0,.75f}};
inline LightK lightAt(float t){int n=sizeof(LK)/sizeof(LK[0]);if(t>=DUR)t=DUR;int i=0;while(i<n-2&&t>LK[i+1].t)i++;const LightK&a=LK[i],&b=LK[i+1];float s=sstep(a.t,b.t,t);LightK r;r.t=t;r.dir=norm(mix(norm(a.dir),norm(b.dir),s));r.sun=mix(a.sun,b.sun,s);r.zen=mix(a.zen,b.zen,s);r.hor=mix(a.hor,b.hor,s);r.fog=mixf(a.fog,b.fog,s);r.mist=mixf(a.mist,b.mist,s);r.rain=mixf(a.rain,b.rain,s);r.cloud=mixf(a.cloud,b.cloud,s);return r;}
// ================= terrain =================
inline float riverZ(float x){return -430+85*sinf(x/250+.6f)+30*sinf(x/97);}
inline float riverMask(float x,float z){return 1-sstep(24,44,fabsf(z-riverZ(x)));}
inline bool paddy(float x,float z){return z<riverZ(x)-62&&z>-1000&&x>-330+40*sinf(z/60)&&x<430+50*sinf(z/80);}
inline float ground(float x,float z){float r=sqrtf(x*x+z*z);float y=TOP;
 if(r<4){float w=.003f*(noise({x*170,3,5})-noise({0,3,5}))*(1-sstep(.03f,.09f,r))+.012f*(noise({x*22,8,5})-noise({0,8,5}))*(1-sstep(.2f,.6f,r));float kk=1+x*x*260;float s=sstep(-.00486f*kk,.0151f*kk,z+w);s*=(1-sstep(.4f,2.5f,z))*(1-sstep(.12f,.7f,fabsf(x)));y-=.08f*s;
  y+=.0016f*(noise({x*160,1,z*160})-.5f)*sstep(.008f,.03f,r)+.012f*(noise({x*14,2,z*14})-.5f)*sstep(.05f,.4f,r);}
 if(r>30){y+=9*(fbm({x/170,.5f,z/170},3)-.45f)*sstep(40,260,r);
  bool pd=z<-380&&z>-1100;if(pd){float k=sstep(-380,-470,z)*sstep(-1100,-950,z);y=mixf(y,1.5f,k*.9f);}
  y=mixf(y,-3.5f,riverMask(x,z));
  float m=std::max(sstep(-1700,-3700,z),.75f*sstep(1500,3800,fabsf(x)));if(m>0){float q=fbm({x/900+3.1f,1.5f,z/900},5);float rd=1-fabsf(2*fbm({x/1300+7,4,z/1300},4)-1);y+=m*(70+620*q*rd*rd);}}
 return y;}
// ================= SDF animals =================
struct Bone{V3 a,b;float ra,rb,sx;int mat;};
inline float sdBone(const Bone&B,V3 p){V3 c=(B.a+B.b)*.5f;float dx=p.x-c.x;float ax=B.a.x-c.x;V3 q((dx)/B.sx,p.y,p.z),a(ax/B.sx,B.a.y,B.a.z),b(-ax/B.sx,B.b.y,B.b.z);V3 ab=b-a,ap=q-a;float h=clampf(dot(ap,ab)/std::max(dot(ab,ab),1e-9f));float d=len(ap-ab*h)-mixf(B.ra,B.rb,h);return d*(B.sx<1?mixf(B.sx,1,.5f):1);}
struct Beast{Mesh rest;vector<Bone>B;vector<uint8_t>bi;vector<float>bw;/*4 per vert*/
 void make(float cell,float k){V3 lo(1e9f),hi(-1e9f);for(auto&b:B){float r=std::max(b.ra,b.rb)*1.1f+cell*2;lo=vmin(lo,vmin(b.a,b.b)-V3(r));hi=vmax(hi,vmax(b.a,b.b)+V3(r));}
  int nx=(hi.x-lo.x)/cell+2,ny=(hi.y-lo.y)/cell+2,nz=(hi.z-lo.z)/cell+2;vector<float>F((size_t)nx*ny*nz);
  auto f=[&](V3 p){float d=1e9f;for(auto&b:B){float e=sdBone(b,p);float kk=std::min(k,2.5f*std::min(b.ra,b.rb)+.002f);float h=std::max(kk-fabsf(d-e),0.f)/kk;d=std::min(d,e)-h*h*kk*.25f;}return d;};
  auto I=[&](int x,int y,int z){return(size_t)x+nx*((size_t)y+ny*(size_t)z);};
  for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++)F[I(x,y,z)]=f(lo+V3(x,y,z)*cell);
  vector<int>id((size_t)nx*ny*nz,-1);
  for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){float c[8];int s=0;for(int i=0;i<8;i++){c[i]=F[I(x+(i&1),y+(i>>1&1),z+(i>>2))];s+=c[i]<0;}if(s==0||s==8)continue;V3 P(0);int n=0;
   for(int i=0;i<8;i++)for(int a=1;a<8;a<<=1)if(!(i&a)){int j=i|a;if((c[i]<0)!=(c[j]<0)){float h=c[i]/(c[i]-c[j]);V3 u(i&1,i>>1&1,i>>2),v(j&1,j>>1&1,j>>2);P+=mix(u,v,h);n++;}}
   P=lo+(V3(x,y,z)+P/n)*cell;id[I(x,y,z)]=rest.add(P);}
  auto quad=[&](int a,int b,int c,int d,bool fl){if(a<0||b<0||c<0||d<0)return;if(fl)std::swap(b,d);rest.tri(a,b,c);rest.tri(a,c,d);};
  for(int z=1;z<nz-1;z++)for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){float c=F[I(x,y,z)];bool in=c<0;
   if(in!=(F[I(x+1,y,z)]<0))quad(id[I(x,y-1,z-1)],id[I(x,y,z-1)],id[I(x,y,z)],id[I(x,y-1,z)],!in);
   if(in!=(F[I(x,y+1,z)]<0))quad(id[I(x-1,y,z-1)],id[I(x-1,y,z)],id[I(x,y,z)],id[I(x,y,z-1)],!in);
   if(in!=(F[I(x,y,z+1)]<0))quad(id[I(x-1,y-1,z)],id[I(x,y-1,z)],id[I(x,y,z)],id[I(x-1,y,z)],!in);}
  size_t nv=rest.p.size();rest.n.resize(nv);bi.resize(nv*4);bw.resize(nv*4);vector<uint8_t>vm(nv);
  for(size_t i=0;i<nv;i++){V3 p=rest.p[i];float e=cell*.7f,d=f(p);rest.n[i]=norm(V3(f(p+V3(e,0,0))-d,f(p+V3(0,e,0))-d,f(p+V3(0,0,e))-d));
   vector<std::pair<float,int>>q;for(size_t j=0;j<B.size();j++)q.push_back({sdBone(B[j],p),(int)j});std::partial_sort(q.begin(),q.begin()+std::min<size_t>(4,q.size()),q.end());float s=0;
   for(int j=0;j<4;j++){int g=std::min<int>(j,q.size()-1);float w=j<(int)q.size()?expf(-(q[g].first-q[0].first)/(k*.45f)):0;bi[i*4+j]=q[g].second;bw[i*4+j]=w;s+=w;}for(int j=0;j<4;j++)bw[i*4+j]/=s;vm[i]=B[q[0].second].mat;}
  for(size_t i=0;i<rest.t.size();i++)rest.m[i]=vm[rest.t[i].a];}
 void skin(const vector<Bone>&Q,Mesh&O)const{size_t nb=B.size();vector<M34>X(nb);for(size_t i=0;i<nb;i++){V3 up(1,0,0);auto fr=[&](V3 d){d=norm(d);V3 u=fabsf(d.x)>.95f?V3(0,1,0):up;M34 m=frameM(V3(0),d,u,1);return m;};M34 r=fr(B[i].b-B[i].a),q=fr(Q[i].b-Q[i].a);M34 m;auto ap=[&](V3 v){V3 l(dot(v,r.x),dot(v,r.y),dot(v,r.z));return q.v(l);};m.x=ap({1,0,0});m.y=ap({0,1,0});m.z=ap({0,0,1});m.p=Q[i].a-m.v(B[i].a);X[i]=m;}
  O.p.resize(rest.p.size());O.n.resize(rest.p.size());O.r=rest.p;O.u=rest.u;O.w=rest.w;O.t=rest.t;O.m=rest.m;
  for(size_t i=0;i<rest.p.size();i++){V3 P(0),N(0);for(int j=0;j<4;j++){float w=bw[i*4+j];if(w<.01f)continue;const M34&m=X[bi[i*4+j]];P+=m.pt(rest.p[i])*w;N+=m.v(rest.n[i])*w;}O.p[i]=P;O.n[i]=norm(N);}}};
struct Quad{Beast bs;int leg[4];int neck,head0,head1,trunk=-1,tail;float duty=.64f,stride;float bend[2];float lift;
 // legs: LF RF LH RH ; bone leg[i]=thigh, +1 = shin
 vector<Bone>pose(float dist,float neckP,float headP,float tm,float seed,float str=0,float dut=0)const{vector<Bone>Q=bs.B;float stride=str>0?str:this->stride,duty=dut>0?dut:this->duty;float ph0=dist/stride;static const float off[4]={.75f,.25f,0,.5f};
  float bob=.012f*bs.B[0].a.y*sinf(ph0*4*PI);for(size_t i=0;i<Q.size();i++){Q[i].a.y+=bob;Q[i].b.y+=bob;}
  for(int l=0;l<4;l++){int b=leg[l];V3 hip=Q[b].a,ft0=bs.B[b+1].b;float ph=ph0+off[l];ph-=floorf(ph);float z,y=0;float R=stride*duty;if(stride<=0)R=0;if(ph<duty)z=R*(.5f-ph/duty);else{float s=(ph-duty)/(1-duty);float e=s*s*(3-2*s);z=R*(e-.5f);y=lift*sinf(PI*s);}
   if(dist==0){z=0;y=0;}V3 ft=ft0+V3(0,y,z);V3 rk=bs.B[b].b;float L1=len(rk-bs.B[b].a),L2=len(ft0-rk);V3 d=ft-hip;float dl=len(d),mx=(L1+L2)*.999f;if(dl>mx){d=d*(mx/dl);dl=mx;ft=hip+d;}
   float ca=clampf((L1*L1+dl*dl-L2*L2)/(2*L1*dl),-1,1);float an=acosf(ca)*bend[l/2];V3 k=hip+rotAxis(norm(d),V3(1,0,0),-an)*L1;Q[b].b=k;Q[b+1].a=k;Q[b+1].b=ft;}
  // neck chain
  V3 pv=Q[neck].a;auto rot=[&](V3 p,V3 c,float a){return c+rotAxis(p-c,V3(1,0,0),a);};
  for(int i=neck;i<=head1;i++){Q[i].a=rot(Q[i].a,pv,neckP);Q[i].b=rot(Q[i].b,pv,neckP);}V3 hv=Q[head0].a;for(int i=head0;i<=head1;i++){Q[i].a=rot(Q[i].a,hv,headP);Q[i].b=rot(Q[i].b,hv,headP);}
  if(trunk>=0){V3 p=Q[trunk].a;for(int i=0;i<5;i++){V3 d=bs.B[trunk+i].b-bs.B[trunk+i].a;float a=(.10f+.10f*i)*sinf(tm*1.1f+seed-i*.5f);d=rotAxis(d,V3(1,0,0),a-.05f*i);d=rotAxis(d,V3(0,0,1),.07f*i*sinf(tm*.7f+seed*2-i*.4f));Q[trunk+i].a=p;p=p+d;Q[trunk+i].b=p;}}
  return Q;}};
inline void legPair(vector<Bone>&B,int*leg,int o,V3 h,V3 k,V3 f,float rh,float rk,float rf,int mat){for(int s=0;s<2;s++){float g=s?-1:1;leg[o+s]=B.size();B.push_back({{h.x*g,h.y,h.z},{k.x*g,k.y,k.z},rh,rk,1,mat});B.push_back({{k.x*g,k.y,k.z},{f.x*g,f.y,f.z},rk,rf,1,mat});}}
inline void sym(vector<Bone>&B,Bone b){B.push_back(b);b.a.x*=-1;b.b.x*=-1;B.push_back(b);}
inline void makeElephant(Quad&q){auto&B=q.bs.B;int E=ELEPH;B.push_back({{0,1.72f,-.95f},{0,1.80f,.50f},.68f,.68f,.82f,E});B.push_back({{0,1.40f,-.55f},{0,1.42f,.35f},.60f,.58f,.86f,E});B.push_back({{0,2.12f,-.25f},{0,2.05f,.35f},.42f,.42f,.8f,E});
 legPair(B,q.leg,0,{.36f,1.5f,.55f},{.36f,.82f,.62f},{.36f,.17f,.55f},.29f,.20f,.21f,E);legPair(B,q.leg,2,{.36f,1.5f,-.85f},{.36f,.80f,-.74f},{.36f,.17f,-.92f},.36f,.21f,.20f,E);
 q.neck=B.size();B.push_back({{0,1.95f,.65f},{0,2.12f,1.2f},.52f,.42f,.85f,E});q.head0=B.size();B.push_back({{0,2.2f,1.3f},{0,2.0f,1.62f},.40f,.30f,.9f,E});sym(B,{{.14f,2.44f,1.36f},{.13f,2.38f,1.46f},.22f,.2f,1,E});
 sym(B,{{.44f,2.28f,1.22f},{.60f,1.95f,1.02f},.27f,.27f,.16f,E});sym(B,{{.52f,2.0f,1.12f},{.58f,1.68f,1.06f},.2f,.12f,.18f,E});
 sym(B,{{.19f,1.82f,1.72f},{.25f,1.50f,2.12f},.055f,.022f,1,TUSK});q.trunk=B.size();V3 T[6]={{0,1.98f,1.76f},{0,1.62f,1.98f},{0,1.22f,2.06f},{0,.86f,2.08f},{0,.54f,2.12f},{0,.32f,2.24f}};float R[6]={.21f,.165f,.13f,.105f,.085f,.07f};for(int i=0;i<5;i++)B.push_back({T[i],T[i+1],R[i],R[i+1],1,E});q.head1=B.size()-1;
 q.tail=B.size();B.push_back({{0,1.9f,-1.58f},{0,1.05f,-1.78f},.055f,.03f,1,E});q.stride=1.9f;q.lift=.14f;q.bend[0]=1;q.bend[1]=1;q.bs.make(.042f,.24f);}
inline void makeDeer(Quad&q,bool stag){auto&B=q.bs.B;int E=DEER;B.push_back({{0,.80f,-.40f},{0,.83f,.30f},.185f,.19f,.74f,E});B.push_back({{0,.74f,-.1f},{0,.76f,.2f},.17f,.18f,.78f,E});
 legPair(B,q.leg,0,{.09f,.72f,.30f},{.09f,.38f,.32f},{.09f,.03f,.30f},.085f,.030f,.020f,E);legPair(B,q.leg,2,{.09f,.74f,-.40f},{.09f,.40f,-.50f},{.09f,.03f,-.42f},.13f,.032f,.020f,E);
 q.neck=B.size();B.push_back({{0,.90f,.38f},{0,1.24f,.64f},.115f,.062f,.8f,E});q.head0=B.size();B.push_back({{0,1.29f,.66f},{0,1.20f,.88f},.07f,.032f,.85f,E});sym(B,{{.07f,1.35f,.62f},{.17f,1.41f,.58f},.03f,.014f,1,E});
 if(stag){sym(B,{{.035f,1.35f,.62f},{.19f,1.66f,.44f},.013f,.012f,1,TUSK});sym(B,{{.19f,1.66f,.44f},{.17f,1.98f,.56f},.012f,.007f,1,TUSK});sym(B,{{.05f,1.40f,.60f},{.09f,1.55f,.76f},.010f,.006f,1,TUSK});}q.head1=B.size()-1;
 q.tail=B.size();B.push_back({{0,.86f,-.55f},{0,.66f,-.64f},.03f,.02f,1,E});q.stride=.9f;q.lift=.10f;q.bend[0]=1;q.bend[1]=-1;q.bs.make(.0125f,.09f);}
inline void makeTiger(Quad&q){auto&B=q.bs.B;int E=TIGER;B.push_back({{0,.70f,-.62f},{0,.72f,.38f},.19f,.22f,.74f,E});B.push_back({{0,.62f,-.2f},{0,.64f,.25f},.18f,.19f,.8f,E});B.push_back({{0,.84f,.36f},{0,.82f,.45f},.12f,.12f,.9f,E});
 legPair(B,q.leg,0,{.12f,.62f,.40f},{.12f,.32f,.40f},{.12f,.06f,.46f},.125f,.068f,.062f,E);legPair(B,q.leg,2,{.12f,.64f,-.60f},{.12f,.34f,-.70f},{.12f,.06f,-.60f},.15f,.062f,.06f,E);
 q.neck=B.size();B.push_back({{0,.76f,.48f},{0,.84f,.78f},.17f,.135f,.9f,E});q.head0=B.size();B.push_back({{0,.86f,.84f},{0,.80f,1.02f},.145f,.085f,.95f,E});sym(B,{{.09f,.99f,.82f},{.10f,1.02f,.81f},.035f,.03f,1,E});q.head1=B.size()-1;
 q.tail=B.size();B.push_back({{0,.76f,-.78f},{0,.44f,-1.08f},.045f,.04f,1,E});B.push_back({{0,.44f,-1.08f},{0,.34f,-1.40f},.04f,.036f,1,E});B.push_back({{0,.34f,-1.40f},{0,.52f,-1.66f},.036f,.03f,1,E});q.stride=1.25f;q.lift=.09f;q.bend[0]=-1;q.bend[1]=-1;q.bs.make(.02f,.12f);}
inline void wingSheet(Mesh&M,V3 root,float span,float chord,float a1,float a2,float sweep,int mat,int side,float round=.6f){ // two hinged panels
 int nu=10,nv=5;int b=M.p.size();for(int i=0;i<=nu;i++){float s=(float)i/nu;float in=std::min(s,.45f),out=std::max(0.f,s-.45f);V3 e(side*(in*cosf(a1)+out*cosf(a2)),in*sinf(a1)+out*sinf(a2),0);float c=chord*powf(std::max(0.f,1-powf(s,3.2f)),round);for(int j=0;j<=nv;j++){float v=(float)j/nv;V3 P=root+e*span+V3(0,.04f*chord*sinf(PI*v),(.35f-v)*c-sweep*s*s*span);M.add(P,s,v);}}
 for(int i=0;i<nu;i++)for(int j=0;j<nv;j++){int q=b+i*(nv+1)+j;M.tri(q,q+1,q+nv+2,mat);M.tri(q,q+nv+2,q+nv+1,mat);}}
inline void blob(Mesh&M,std::initializer_list<Bone>L,float cell,float k){Beast b;b.B=L;b.make(cell,k);int o=M.p.size();for(size_t i=0;i<b.rest.p.size();i++)M.add(b.rest.p[i]);for(size_t i=0;i<b.rest.t.size();i++){auto q=b.rest.t[i];M.tri(o+q.a,o+q.b,o+q.c,b.rest.m[i]);}}
// ================= trees =================
struct Node{V3 p;int par;float s;/*path*/float R;int kids;V3 d;};
struct Skel{vector<Node>N;
 // space colonisation: branches compete for open air, as real crowns do
 void grow(vector<Node>trunk,vector<V3>A,float step,float infl,float kill,Rng&g,int maxit=140){N=trunk;vector<int>alive(A.size(),1);int first=0;vector<int>nn(A.size(),-1);vector<float>nd(A.size(),1e9f);
  for(int it=0;it<maxit;it++){int n0=N.size();for(size_t i=0;i<A.size();i++)if(alive[i])for(int j=first;j<n0;j++){float d=len(A[i]-N[j].p);if(d<nd[i]){nd[i]=d;nn[i]=j;}}
   vector<V3>D(n0,V3(0));vector<int>c(n0,0);for(size_t i=0;i<A.size();i++)if(alive[i]&&nd[i]<infl){D[nn[i]]+=norm(A[i]-N[nn[i]].p);c[nn[i]]++;}
   int add=0;for(int j=0;j<n0;j++)if(c[j]&&N[j].kids<3){V3 d=norm(norm(D[j]/c[j])+N[j].d*.45f+g.sph()*.18f+V3(0,.04f,0));N[j].kids++;N.push_back({N[j].p+d*step,j,N[j].s+step,0,0,d});add++;}
   first=n0;for(size_t i=0;i<A.size();i++)if(alive[i]){for(int j=first;j<(int)N.size();j++)if(len(A[i]-N[j].p)<kill){alive[i]=0;break;}}if(!add)break;}
 }
 void radii(float tip,float ex){for(auto&n:N)n.R=0;for(int i=N.size()-1;i>=0;i--){if(N[i].R==0)N[i].R=powf(tip,ex);if(N[i].par>=0)N[N[i].par].R+=N[i].R;}for(auto&n:N)n.R=powf(n.R,1/ex);}};
inline void leafQuad(Mesh&M,V3 p,V3 d,V3 up,float L,float W,int mat){V3 x=norm(cross(up,d));V3 u=cross(d,x);int a=M.add(p,0,.5f),b=M.add(p+d*L*.5f+x*W*.5f+u*W*.15f,.5f,0),c=M.add(p+d*L,1,.5f),e=M.add(p+d*L*.5f-x*W*.5f+u*W*.15f,.5f,1);M.tri(a,b,c,mat);M.tri(a,c,e,mat);}
inline void forestTree(Mesh&M,int kind,uint32_t seed){Rng g(seed);// ~14 m tree; several crown habits
 float th=kind==0?4:kind==1?5.5f:kind==2?3:7;V3 c;V3 ax;if(kind==0){c={0,10,0};ax={6.2f,4.2f,6.2f};}else if(kind==1){c={0,12,0};ax={4.2f,6.2f,4.2f};}else if(kind==2){c={0,8.5f,0};ax={7.4f,2.9f,7.4f};}else{c={0,14.5f,0};ax={5,5,5};}
 vector<Node>T;V3 p(0,-.6f,0),d(0,1,0);T.push_back({p,-1,0,0,1,d});while(p.y<th){d=norm(d+g.sph()*.09f+V3(0,.2f,0));p=p+d*.6f;T.back().kids=1;T.push_back({p,(int)T.size()-1,T.back().s+.6f,0,0,d});}
 vector<V3>A;while(A.size()<620){V3 q=g.sph()*powf(g.f(),.28f);if(q.y<-.55f)continue;float lump=.75f+.5f*noise(q*2.3f+V3(seed));A.push_back(c+q*ax*lump);}
 Skel S;S.grow(T,A,.6f,7,.9f,g);S.radii(.022f,2.3f);
 for(size_t i=1;i<S.N.size();i++){auto&n=S.N[i];auto&q=S.N[n.par];if(n.R<.03f)continue;float r0=n.par==0?q.R*1.5f:q.R;tube(M,{q.p,n.p},{std::min(r0,n.R*1.25f),n.R},n.R>.12f?8:4,BARK,n.s);}
 for(size_t i=1;i<S.N.size();i++){auto&n=S.N[i];if(n.R>.075f||n.p.y<th*.8f)continue;int k=n.kids==0?16:9;for(int j=0;j<k;j++){V3 o=g.sph()*g.r(.1f,.75f);V3 dr=norm(o*.8f+norm(n.p-c)*.6f+g.sph()*.5f+V3(0,-.15f,0));leafQuad(M,n.p+o,dr,norm(V3(0,1,0)+g.sph()*.55f),g.r(.36f,.55f),g.r(.2f,.3f),FLEAF);}}
 M.avg=V3(.05f,.085f,.025f);M.normals();
 for(size_t i=0;i<M.t.size();i++)if(M.m[i]==FLEAF)for(uint32_t v:{M.t[i].a,M.t[i].b,M.t[i].c})M.n[v]=norm(M.n[v]*(dot(M.n[v],V3(0,1,0))<0?-1.f:1.f)*.6f+norm((M.p[v]-c)/ax)*.8f);}
inline void palmyra(Mesh&M,uint32_t seed){Rng g(seed);vector<V3>P;vector<float>R;float h=15;for(int i=0;i<=14;i++){float s=i/14.f;P.push_back({.5f*s*s,h*s-.5f,.3f*sinf(s*2)});R.push_back(.24f*(1+.7f*expf(-s*14))-.05f*s);}tube(M,P,R,9,BARK);V3 c=P.back();
 for(int i=0;i<46;i++){V3 d=g.sph();if(d.y<-.55f)d.y=-d.y;d=norm(d);float pl=g.r(.8f,1.2f);V3 b=c+d*pl;V3 x=anyPerp(d),u=cross(x,d);x=rotAxis(x,d,g.f()*6.28f);u=cross(x,d);float L=g.r(.9f,1.25f);int o=M.add(b,0,.5f);tube(M,{c,b},{.03f,.02f},3,PALM);for(int k=0;k<=16;k++){float a=(k/16.f-.5f)*4.0f;float q=k&1?L:L*.68f;V3 e=d*cosf(a)*q+x*sinf(a)*q+V3(0,-.10f*q*q,0)+u*((k&1)?.07f:-.07f);M.add(b+e,q/L,k/16.f);}int f=M.p.size()-17;for(int k=0;k<16;k++)M.tri(o,f+k,f+k+1,PALM);}
 M.avg=V3(.05f,.08f,.03f);M.normals();}
inline void clump(Mesh&M,uint32_t seed){Rng g(seed);// distant canopy: a patch of ~14 leafy crowns
 for(int i=0;i<15;i++){V3 c(g.r(-21,21),g.r(6,11),g.r(-21,21));float R=g.r(5,8);int o=M.p.size();ico(M,3,FLEAF);for(size_t k=o;k<M.p.size();k++){V3 q=M.p[k];float n=noise(q*3.1f+V3(i*7+seed))*.55f+noise(q*7.7f+V3(i*3))*.38f;M.p[k]=c+q*V3(R,R*.8f,R)*(.55f+n*.75f);M.u[k]=h1(k);M.w[k]=.5f;}}M.avg=V3(.05f,.085f,.025f);M.normals();}
inline void grassTuft(Mesh&M,uint32_t seed,int n){Rng g(seed);for(int i=0;i<n;i++){float a=g.f()*6.28f,r=.25f*sqrtf(g.f());V3 b(r*cosf(a),-.03f,r*sinf(a));V3 d=norm(V3(cosf(a)*g.r(.1f,.6f),1,sinf(a)*g.r(.1f,.6f)));float L=g.r(.45f,1),w=g.r(.012f,.022f);V3 x=norm(cross(d,V3(cosf(a+1),0,sinf(a+1))));V3 p=b;int o=M.p.size();for(int k=0;k<=4;k++){float s=k/4.f;float ww=w*(1-s*s*.98f);M.add(p-x*ww,s,0);M.add(p+x*ww,s,1);d=norm(d+V3(cosf(a)*.16f,-.10f*s*2,sinf(a)*.16f));p=p+d*(L/4);}for(int k=0;k<4;k++){int q=o+k*2;M.tri(q,q+1,q+3);M.tri(q,q+3,q+2);}}M.mat=GRASS;for(auto&m:M.m)m=GRASS;M.avg=V3(.07f,.11f,.03f);M.normals();}
inline void leafMesh(Mesh&M,int nu,int nv,int mat,float w=.30f){// ovate leaf with a drip tip, length 1 along +z, fold at midrib
 for(int i=0;i<=nu;i++){float s=(float)i/nu;float ww=w*powf(sinf(PI*powf(s,.72f)),.85f)*(1-.25f*s)+(.004f);for(int j=0;j<=nv;j++){float v=2.f*j/nv-1;V3 P(v*ww,.16f*fabsf(v)*ww/w*.6f-.22f*s*s+.012f*sinf(s*28)*fabsf(v),s);M.add(P,s,v*.5f+.5f);}}for(int i=0;i<nu;i++)for(int j=0;j<nv;j++){int q=i*(nv+1)+j;M.tri(q,q+nv+1,q+nv+2,mat);M.tri(q,q+nv+2,q+1,mat);}M.normals();for(auto&n:M.n)if(n.y<0)n=-n;}
inline void gopuram(Mesh&M){// stepped temple tower, 1 unit = 1 m
 auto box=[&](V3 c,V3 h){int o=M.p.size();for(int f=0;f<6;f++){int ax=f/2;float s=f&1?1:-1;V3 n;(&n.x)[ax]=s;V3 u,v;(&u.x)[(ax+1)%3]=1;(&v.x)[(ax+2)%3]=1;for(int k=0;k<4;k++){V3 q=n+u*(k==1||k==2?1.f:-1.f)+v*(k>=2?1.f:-1.f);M.p.push_back(c+q*h);M.n.push_back(n);M.u.push_back(0);M.w.push_back(0);}M.tri(o+f*4,o+f*4+1,o+f*4+2);M.tri(o+f*4,o+f*4+2,o+f*4+3);}};
 M.mat=STONE;box({0,5,0},{16,5.5f,11});float y=10.5f,w=14.5f,d=9.5f;for(int i=0;i<9;i++){float h=5.4f-i*.22f;box({0,y+h*.40f,0},{w,h*.40f,d});box({0,y+h*.88f,0},{w*1.05f,h*.10f,d*1.06f});int n=7-i/2;for(int k=0;k<n;k++){float x=(k-(n-1)*.5f)*(2*w/n);for(int s=-1;s<=1;s+=2){box({x,y+h*.42f,s*d*1.03f},{w/n*.55f,h*.36f,.5f});box({x,y+h*1.06f,s*d*.96f},{w/n*.35f,h*.14f,.5f});}}for(int k=0;k<4;k++)for(int s=-1;s<=1;s+=2)box({s*w*1.02f,y+h*.42f,(k-1.5f)*d*.48f},{.5f,h*.34f,d*.16f});y+=h;w*=.885f;d*=.87f;}
 // barrel roof with finials
 int o=M.p.size();int S=14;for(int e=0;e<2;e++)for(int i=0;i<=S;i++){float a=PI*i/S;M.p.push_back({(e?1:-1)*w*1.05f,y+sinf(a)*4.2f,cosf(a)*d*1.1f});M.n.push_back({0,sinf(a),cosf(a)});M.u.push_back(0);M.w.push_back(0);}for(int i=0;i<S;i++){M.tri(o+i,o+i+1,o+S+1+i);M.tri(o+i+1,o+S+2+i,o+S+1+i);}for(int e=0;e<2;e++)for(int i=1;i<S;i++)M.tri(o+e*(S+1),o+e*(S+1)+i,o+e*(S+1)+i+1);for(int k=0;k<7;k++)box({(k-3)*w*.32f,y+5.0f,0},{.22f,1.1f,.22f});M.avg=V3(.35f,.28f,.2f);}
