// Cross-bilateral à trous filter using the Cycles diffuse colour and normal passes.
// Wrap longitude across the back of the camera.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
using namespace std;
struct RGB{
 float r,g,b;
 RGB operator+(RGB a)const{return {r+a.r,g+a.g,b+a.b};}
 RGB operator-(RGB a)const{return {r-a.r,g-a.g,b-a.b};}
 RGB operator*(float a)const{return {r*a,g*a,b*a};}
 float sq()const{return r*r+g*g+b*b;}
};
int main(){
 const int w=2048,h=1024,n=w*h;
 vector<unsigned char> bytes(3*n);
 auto read=[&](){
  vector<RGB> out(n);
  if(fread(bytes.data(),1,3*n,stdin)!=3*n)exit(2);
  for(int i=0;i<n;i++)out[i]={float(bytes[3*i]),float(bytes[3*i+1]),float(bytes[3*i+2])};
  return out;
 };
 auto a=read(),color=read(),normal=read();vector<RGB> b(n);
 const float sigmas[]={500,120,52,25,12};
 const int steps[]={1,1,2,4,8};
 for(int pass=0;pass<5;pass++){
  const int s=steps[pass];float ks=1/(3*sigmas[pass]*sigmas[pass]);
  #pragma omp parallel for
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   int i=x+w*y;
   RGB sum{};float wt=0;
   for(int v=-2;v<=2;v++){
    int row=clamp(y+v*s,0,h-1)*w;
    for(int u=-2;u<=2;u++){
     int j=row+((x+u*s+w)&(w-1));
     float delta=(color[j]-color[i]).sq()*.0022f+(normal[j]-normal[i]).sq()*.00047f;
     float t=1+delta+min(2.7f,(a[j]-a[i]).sq()*ks);
     float f=(3-abs(u))*(3-abs(v))/(t*t);
     sum=sum+a[j]*f;wt+=f;
    }
   }
   b[i]=sum*(1/wt);
  }
  a.swap(b);
 }
 for(int i=0;i<n;i++){
  bytes[3*i]=clamp(a[i].r+.5f,0.f,255.f);bytes[3*i+1]=clamp(a[i].g+.5f,0.f,255.f);bytes[3*i+2]=clamp(a[i].b+.5f,0.f,255.f);
 }
 fwrite(bytes.data(),1,3*n,stdout);
}
