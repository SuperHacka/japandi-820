// Offline soft visibility and task lighting, generated once with Embree 4.
#include <cmath>
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <array>
#include <algorithm>
#include <cassert>
#if __has_include(<embree4/rtcore.h>)
#include <embree4/rtcore.h>
#else
using RTCScene=void*;
struct alignas(16) RTCRay {float x,y,z,near,dx,dy,dz,time,tfar;unsigned mask,id,flags;};
enum : unsigned {RTC_GEOMETRY_TYPE_TRIANGLE=0, RTC_BUFFER_TYPE_VERTEX=1, RTC_BUFFER_TYPE_INDEX=0, RTC_FORMAT_FLOAT3=0x9003, RTC_FORMAT_UINT3=0x5003};
extern "C"{
void* rtcNewDevice(const char*); void* rtcNewScene(void*); void* rtcNewGeometry(void*,unsigned);
void* rtcSetNewGeometryBuffer(void*,unsigned,unsigned,unsigned,size_t,size_t);
void rtcCommitGeometry(void*); unsigned rtcAttachGeometry(void*,void*); void rtcCommitScene(void*);
void rtcOccluded1(void*,RTCRay*,const void*); int rtcGetDeviceError(void*);
}
#endif
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator*(float f)const{return{x*f,y*f,z*f};}
 float dot(V v)const{return x*v.x+y*v.y+z*v.z;}
 V cross(V b)const{return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/max(.00001f,sqrt(dot(*this))));}
};
RTCScene scene;
bool openRay(V p,V d,float dist){
 RTCRay ray={p.x,p.y,p.z,.42f,d.x,d.y,d.z,0.f,dist,~0u,0,0};rtcOccluded1(scene,&ray,nullptr);return ray.tfar>=0;
}
float sq(float a){return a*a;}
float sat(float a){return clamp(a,0.f,1.f);}
int main(int argc,char**argv){
 int N=argc>1?atoi(argv[1]):192;
 auto dev=rtcNewDevice(nullptr);scene=rtcNewScene(dev);
 auto mesh=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 int nv,nt;assert(fread(&nv,4,1,stdin)==1);assert(fread(&nt,4,1,stdin)==1);
 auto pv=(V*)rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,nv);
 auto tri=rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,nt);
 vector<V> pn(nv);vector<unsigned char> tags(nv);
 assert(fread(pv,12,nv,stdin)==size_t(nv));assert(fread(pn.data(),12,nv,stdin)==size_t(nv));assert(fread(tags.data(),1,nv,stdin)==size_t(nv));assert(fread(tri,12,nt,stdin)==size_t(nt));
 rtcCommitGeometry(mesh);rtcAttachGeometry(scene,mesh);rtcCommitScene(scene);assert(!rtcGetDeviceError(dev));
 vector<V> hemi,sun,day;vector<float> ranges;
 for(int i=0;i<N;i++){
  float a=i*2.39996323f,f=(i+.5f)/N,r=sqrt(f),t=fmod(.37f+i*.75487766f,1.f);
  hemi.push_back({cos(a)*r,sin(a)*r,sqrt(1.f-f)});ranges.push_back(15+4500*t*t*t);
  if(i<N/4){
    r*=.21;
    sun.push_back(V{.78f+r*cos(a),.56f+r*sin(a),-.34f+r*cos(a*2)}.unit());
    day.push_back(V{.16f+r*cos(a),.48f+r*sin(a),-.88f}.unit());
  }
 }
 vector<array<unsigned char,3>> rgb(nv);
 #pragma omp parallel for schedule(dynamic,320)
 for(int i=0;i<nv;i++){
  V n=pn[i],p=pv[i]+n*1.12f;
  V u=n.cross(fabs(n.y)>.96f?V{0,0,1}:V{0,1,0}).unit(),v=n.cross(u);
  float ao=0,sky=0,beam=0;
  for(int k=0;k<N;k++){
   V s=hemi[k],d=u*s.x+v*s.y+n*s.z;
   if(openRay(p,d,ranges[k])){ao++;sky+=max(0.f,d.y);}
  }
  ao/=N;sky/=N;
  bool kit=p.z>8060&&p.x<6960;
  for(auto d:kit?sun:day)if(d.dot(n)>0&&openRay(p,d,6900))beam+=d.dot(n);
  beam/=sun.size();
  float gain=(.19f+.74f*ao+.13f*sky)*(.85f+.19f*n.y-.05f*n.z-.035f*n.x);
  if(tags[i]==1)gain=.42f+.58f*gain;
  float glow=0;
  if(kit){
   float width=sat((p.x-2950)/310)*sat((5980-p.x)/350);
   V l=V{0,1534-p.y,9560-p.z}.unit();
   if(p.y<1551&&p.y>838&&p.z>9060)
      glow=width*(.25f+.66f*max(l.dot(n),0.f))*exp(-sq((p.z-9590)/562)-sq((p.y-1535)/927))*(.44f+.56f*ao);
   gain+=.23f*exp(-sq((p.x-3190)/1470)-sq((p.y-1360)/1650))*ao;
  }else if(p.x>=5610&&p.z<8000){
   gain+=.30f*exp(-sq((p.z-1120)/2350))*ao;
   glow=.43f*exp(-sq((p.z-6200)/1030)-sq((p.x-7810)/1510)-sq((p.y-1420)/1640))*ao;
   glow+=.29f*exp(-sq((p.z-2480)/1170)-sq((p.x-5750)/420)-sq(p.y/410))*ao;
  }
  gain+=.38f*beam;
  if(tags[i]>=3){gain=tags[i]==3?1.10f:1.38f;glow=beam=0;}
  auto enc=[](float c){return (unsigned char)clamp(int(sqrt(c)*154.f+.5f),1,255);};
  rgb[i]={enc(gain+1.4f*glow+.06f*beam),enc(gain*.977f+.91f*glow),enc(gain*.941f+.46f*glow-.078f*beam)};
 }
 fwrite(rgb.data(),3,nv,stdout);
}
