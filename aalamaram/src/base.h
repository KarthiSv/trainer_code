#pragma once
#include <cmath>
#include <vector>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <algorithm>
#include <functional>
#include <string>
#include <embree4/rtcore.h>
using std::vector;
struct V3{float x,y,z;V3(){x=y=z=0;}V3(float a):x(a),y(a),z(a){}V3(float a,float b,float c):x(a),y(b),z(c){}};
inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V3 operator-(V3 a){return{-a.x,-a.y,-a.z};}
inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
inline V3 operator*(V3 a,float b){return{a.x*b,a.y*b,a.z*b};}
inline V3 operator*(float b,V3 a){return a*b;}
inline V3 operator/(V3 a,float b){return a*(1.f/b);}
inline V3 operator/(V3 a,V3 b){return{a.x/b.x,a.y/b.y,a.z/b.z};}
inline V3&operator+=(V3&a,V3 b){a=a+b;return a;}
inline V3&operator*=(V3&a,V3 b){a=a*b;return a;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return sqrtf(dot(a,a));}
inline V3 norm(V3 a){float l=len(a);return l>1e-30f?a/l:V3(0,1,0);}
inline float mixf(float a,float b,float t){return a+(b-a)*t;}
inline V3 mix(V3 a,V3 b,float t){return a+(b-a)*t;}
inline float clampf(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}
inline float sstep(float a,float b,float x){float t=clampf((x-a)/(b-a));return t*t*(3-2*t);}
inline V3 vmin(V3 a,V3 b){return{std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}
inline V3 vmax(V3 a,V3 b){return{std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
inline V3 rotAxis(V3 v,V3 k,float a){float c=cosf(a),s=sinf(a);return v*c+cross(k,v)*s+k*(dot(k,v)*(1-c));}
inline V3 anyPerp(V3 d){return norm(cross(d,fabsf(d.y)<.9f?V3(0,1,0):V3(1,0,0)));}
const float PI=3.14159265f;
// ---- hashing / noise
inline uint32_t hu(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
inline float h1(uint32_t x){return (hu(x*2654435761u+17)>>8)*(1.f/16777216);}
inline float h3i(int x,int y,int z){return (hu((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u)>>8)*(1.f/16777216);}
inline float noise(V3 p){float fx=floorf(p.x),fy=floorf(p.y),fz=floorf(p.z);int x=(int)fx,y=(int)fy,z=(int)fz;
 float u=p.x-fx,v=p.y-fy,w=p.z-fz;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 return mixf(mixf(mixf(h3i(x,y,z),h3i(x+1,y,z),u),mixf(h3i(x,y+1,z),h3i(x+1,y+1,z),u),v),
  mixf(mixf(h3i(x,y,z+1),h3i(x+1,y,z+1),u),mixf(h3i(x,y+1,z+1),h3i(x+1,y+1,z+1),u),v),w);}
inline float fbm(V3 p,int o=4){float a=.5,s=0;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03f+V3(17.1f,3.7f,9.2f);a*=.5f;}return s;}
struct Rng{uint32_t s;Rng(uint32_t a=1):s(hu(a)|1){}float f(){s=s*747796405u+2891336453u;uint32_t w=((s>>((s>>28)+4))^s)*277803737u;w=(w>>22)^w;return (w>>8)*(1.f/16777216);}
 float r(float a,float b){return a+(b-a)*f();}V3 sph(){float z=r(-1,1),a=f()*2*PI,q=sqrtf(std::max(0.f,1-z*z));return{q*cosf(a),q*sinf(a),z};}};
// ---- affine
struct M34{V3 x,y,z,p;M34():x(1,0,0),y(0,1,0),z(0,0,1),p(0){}
 V3 v(V3 a)const{return x*a.x+y*a.y+z*a.z;}V3 pt(V3 a)const{return v(a)+p;}};
inline M34 frameM(V3 pos,V3 fwd,V3 up,float s){M34 m;V3 z=norm(fwd),x=norm(cross(up,z)),y=cross(z,x);m.x=x*s;m.y=y*s;m.z=z*s;m.p=pos;return m;}
inline M34 frameM(V3 pos,V3 fwd,V3 up,V3 s){M34 m=frameM(pos,fwd,up,1);m.x=m.x*s.x;m.y=m.y*s.y;m.z=m.z*s.z;return m;}
inline M34 rotY(V3 pos,float a,float s,float sy=0){M34 m;float c=cosf(a)*s,q=sinf(a)*s;m.x={c,0,-q};m.y={0,sy>0?sy:s,0};m.z={q,0,c};m.p=pos;return m;}
// ---- keyframes: monotone cubic, so nothing overshoots and velocity stays continuous
struct Keys{vector<float>t,v;Keys(std::initializer_list<std::pair<float,float>>l){for(auto&a:l){t.push_back(a.first);v.push_back(a.second);}}
 float sl(int i)const{return(v[i+1]-v[i])/(t[i+1]-t[i]);}
 float tan_(int i)const{int n=t.size();if(i==0||i==n-1)return 0;float a=sl(i-1),b=sl(i);if(a*b<=0)return 0;float h0=t[i]-t[i-1],h1=t[i+1]-t[i];float w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/a+w2/b);}
 float operator()(float x)const{int n=t.size();if(x<=t[0])return v[0];if(x>=t[n-1])return v[n-1];int i=0;while(x>t[i+1])i++;float h=t[i+1]-t[i],s=(x-t[i])/h;
  float s2=s*s,s3=s2*s;return(2*s3-3*s2+1)*v[i]+(s3-2*s2+s)*h*tan_(i)+(-2*s3+3*s2)*v[i+1]+(s3-s2)*h*tan_(i+1);}};
// ---- meshes
enum Mat:uint8_t{BARK,LEAF,FLEAF,SOIL,GRAIN,MEMB,NUC,PLAST,DNA,COAT,ROOT,STEM,GRASS,DEER,TIGER,ELEPH,TUSK,PEA,TRAIN,DOVE,WING,EGRET,ANT,WORM,MICRO,DIATOM,RAIN,WATER,STONE,DEW,HAIR,PALM};
struct Tri{uint32_t a,b,c;};
struct Mesh{vector<V3>p,n,r;vector<float>u,w;vector<Tri>t;vector<uint8_t>m;uint8_t mat=0;V3 avg=V3(.1f,.14f,.05f);bool trans=false;RTCScene sc=nullptr;
 int add(V3 P,float U=0,float W=0){p.push_back(P);u.push_back(U);w.push_back(W);return p.size()-1;}
 void tri(int a,int b,int c,int mm=-1){t.push_back({(uint32_t)a,(uint32_t)b,(uint32_t)c});m.push_back(mm<0?mat:mm);}
 void normals(){n.assign(p.size(),V3(0));for(auto&q:t){V3 g=cross(p[q.b]-p[q.a],p[q.c]-p[q.a]);n[q.a]+=g;n[q.b]+=g;n[q.c]+=g;}for(auto&a:n)a=norm(a);}
 void build(RTCDevice d,bool fast=false){if(n.size()!=p.size())normals();if(sc)rtcReleaseScene(sc);sc=rtcNewScene(d);rtcSetSceneBuildQuality(sc,fast?RTC_BUILD_QUALITY_LOW:RTC_BUILD_QUALITY_MEDIUM);
  p.push_back(V3());RTCGeometry g=rtcNewGeometry(d,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,p.data(),0,12,p.size()-1);
  rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,t.data(),0,12,t.size());rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);rtcCommitScene(sc);p.pop_back();}
 ~Mesh(){if(sc)rtcReleaseScene(sc);}Mesh(){}Mesh(const Mesh&)=delete;};
inline void tube(Mesh&M,const vector<V3>&P,const vector<float>&R,int sides,int mat,float u0=0,std::function<float(int,float)>mod=nullptr){
 if(P.size()<2)return;V3 d=norm(P[1]-P[0]),x=anyPerp(d);int prev=-1;float L=u0;for(size_t i=0;i<P.size();i++){V3 dd=norm(i+1<P.size()?(i?P[i+1]-P[i-1]:P[1]-P[0]):P[i]-P[i-1]);x=norm(x-dd*dot(x,dd));V3 y=cross(dd,x);
  if(i)L+=len(P[i]-P[i-1]);int b=M.p.size();for(int k=0;k<=sides;k++){float a=2*PI*(k%sides)/sides;float r=R[i]*(mod?mod(i,a):1);M.add(P[i]+(x*cosf(a)+y*sinf(a))*r,L,(float)k/sides);}
  if(prev>=0)for(int k=0;k<sides;k++){M.tri(prev+k,b+k,b+k+1,mat);M.tri(prev+k,b+k+1,prev+k+1,mat);}prev=b;}
 int c=M.add(P.back(),L,.5f);for(int k=0;k<sides;k++)M.tri(prev+k,c,prev+k+1,mat);}
inline void ico(Mesh&M,int sub,int mat){float g=1.618034f;V3 b[12]={{-1,g,0},{1,g,0},{-1,-g,0},{1,-g,0},{0,-1,g},{0,1,g},{0,-1,-g},{0,1,-g},{g,0,-1},{g,0,1},{-g,0,-1},{-g,0,1}};
 int f[20][3]={{0,11,5},{0,5,1},{0,1,7},{0,7,10},{0,10,11},{1,5,9},{5,11,4},{11,10,2},{10,7,6},{7,1,8},{3,9,4},{3,4,2},{3,2,6},{3,6,8},{3,8,9},{4,9,5},{2,4,11},{6,2,10},{8,6,7},{9,8,1}};
 vector<V3>P(b,b+12);for(auto&q:P)q=norm(q);vector<Tri>T;for(auto&q:f)T.push_back({(uint32_t)q[0],(uint32_t)q[1],(uint32_t)q[2]});
 for(int s=0;s<sub;s++){vector<Tri>N;std::vector<std::pair<uint64_t,uint32_t>>dummy;struct H{size_t operator()(uint64_t k)const{return k*0x9E3779B97F4A7C15ull>>20;}};
  vector<std::pair<uint64_t,uint32_t>>E;for(auto&q:T){uint32_t v[3]={q.a,q.b,q.c};for(int i=0;i<3;i++){uint64_t a=v[i],c=v[(i+1)%3];if(a>c)std::swap(a,c);E.push_back({a<<32|c,0});}}
  std::sort(E.begin(),E.end());E.erase(std::unique(E.begin(),E.end()),E.end());for(auto&e:E){e.second=P.size();P.push_back(norm(P[e.first>>32]+P[e.first&0xffffffff]));}
  auto mid=[&](uint64_t a,uint64_t c){if(a>c)std::swap(a,c);return std::lower_bound(E.begin(),E.end(),std::make_pair(a<<32|c,0u))->second;};
  for(auto&q:T){uint32_t x=mid(q.a,q.b),y=mid(q.b,q.c),z=mid(q.c,q.a);N.push_back({q.a,x,z});N.push_back({q.b,y,x});N.push_back({q.c,z,y});N.push_back({x,y,z});}T=N;}
 int o=M.p.size();for(auto&q:P)M.add(q);for(auto&q:T)M.tri(o+q.a,o+q.b,o+q.c,mat);}
