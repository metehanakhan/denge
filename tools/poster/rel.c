#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define W 4320
#define H 7680
#define N ((long)W*H)
static float ha(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static float gn(float x,float y){int i=floorf(x),j=floorf(y);float a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (ha(i,j)*(1-a)+ha(i+1,j)*a)*(1-b)+(ha(i,j+1)*(1-a)+ha(i+1,j+1)*a)*b;}
static float fbm(float x,float y,int n){float s=0,a=.5;for(int i=0;i<n;i++){s+=a*gn(x,y);x*=2.03f;y*=2.03f;a*=.5f;}return s;}
static float*rd(const char*p){float*a=malloc(4*N);FILE*f=fopen(p,"rb");if(!f||fread(a,4,N,f)!=N)exit(1);fclose(f);return a;}
static float*h;static float al(float x,float y){int i=x,j=y;if(i<0||j<0||i>=W-1||j>=H-1)return -99;return h[(long)j*W+i];}
int main(){float*R=rd("R.f32"),*L=rd("G.f32"),*u=calloc(N,4),*b=calloc(N,4);
 #define G(a,q) ({float d=(R[q]-R[a]);float k=fabsf(d)/1000;float g=(d>0?1:d<0?-1:0)*(.8f*(1-expf(-fabsf(d)/9))+3.6f*sqrtf(fminf(k,1.2f)));g+(L[q]-L[a])*1.7f;})
 #pragma omp parallel for
 for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){long i=(long)y*W+x;b[i]=G(i-1,i)-G(i,i+1)+G(i-W,i)-G(i,i+W);}
 float lam=.0007f;for(int t=0;t<360;t++)for(int p=0;p<2;p++){
  #pragma omp parallel for
  for(int y=1;y<H-1;y++)for(int x=1+((y+p)&1);x<W-1;x+=2){long i=(long)y*W+x;float n=(u[i-1]+u[i+1]+u[i-W]+u[i+W]+b[i])/(4+lam);u[i]+=1.94f*(n-u[i]);}}
 // kenarları yumuşat, taş dokusu
 for(int t=0;t<2;t++){memcpy(b,u,4*N);
  #pragma omp parallel for
  for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){long i=(long)y*W+x;u[i]=(b[i]*4+(b[i-1]+b[i+1]+b[i-W]+b[i+W])*2+b[i-W-1]+b[i-W+1]+b[i+W-1]+b[i+W+1])/16;}}
 h=u;
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)u[(long)y*W+x]=u[(long)y*W+x]*3.9f+(fbm(x*.07f,y*.07f,4)-.5f)*1.1f;
 float*o=calloc(N*3/4,4);int w=W/2;
 #pragma omp parallel for schedule(dynamic,16)
 for(int yy=0;yy<H/2;yy++)for(int xx=0;xx<w;xx++){float I=0,sp=0,ao=0;for(int s=0;s<4;s++){int x=xx*2+(s&1),y=yy*2+(s>>1);if(x<1||y<1||x>W-2||y>H-2)continue;long i=(long)y*W+x;float nx=(h[i-1]-h[i+1])*.5f,ny=(h[i-W]-h[i+W])*.5f,nz=1.05f,l=1/sqrtf(nx*nx+ny*ny+nz*nz);nx*=l;ny*=l;nz*=l;
   float an=(-142+(ha(x,y)-.5f)*16)*M_PI/180,el=(31+(ha(y,x)-.5f)*8)*M_PI/180;float lx=cosf(el)*cosf(an),ly=cosf(el)*sinf(an),lz=sinf(el),tz=tanf(el),c=cosf(an),d=sinf(an);float sh=1,t=1.5f;for(int q=0;q<26;q++){float dd=al(x+c*t,y+d*t)-(h[i]+t*tz);if(dd>0){sh=fmaxf(0,1-dd*.8f);if(sh<=0)break;}t*=1.16f;t+=.6f;}
   float nl=fmaxf(0,nx*lx+ny*ly+nz*lz);I+=sh*nl;float hz=lz+1,hl=1/sqrtf(lx*lx+ly*ly+hz*hz);float nh=fmaxf(0,(nx*lx+ny*ly+nz*hz)*hl);float a2=.045f,dn=nh*nh*(a2-1)+1;sp+=sh*nl*a2/(M_PI*dn*dn);
   if(s==0||s==3){float a=0;for(int k=0;k<12;k++){float w=k*M_PI/6+ha(x,y)*.5f,m=0;for(int q=1;q<=5;q++){float t2=q*q*2.4f;float e=(al(x+cosf(w)*t2,y+sinf(w)*t2)-h[i])/t2;if(e>m)m=e;}a+=1-m/sqrtf(1+m*m);}ao+=a/12;}}
  long j=((long)yy*w+xx)*3;o[j]=I/4;o[j+1]=sp/4;o[j+2]=ao/2;}
 FILE*f=fopen("afis.f32","wb");fwrite(o,4,N*3/4,f);fclose(f);}
