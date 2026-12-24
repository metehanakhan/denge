#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define W 2160
#define H 1240
static unsigned char id[W*H]; static float din[W*H],db[W*H],h[W*H],o[W*H*3];
static void edt(float*f){ // kare uzaklık
  int N=W>H?W:H;
  #pragma omp parallel
  { float*d=malloc(4*N),*z=malloc(4*(N+1)),*g=malloc(4*N);int*v=malloc(4*N);
  #pragma omp for
  for(int x=0;x<W;x++){int k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(int q=0;q<H;q++)g[q]=f[q*W+x];for(int q=1;q<H;q++){float s;while(1){s=((g[q]+(float)q*q)-(g[v[k]]+(float)v[k]*v[k]))/(2*q-2*v[k]);if(s<=z[k]&&k>0)k--;else break;}if(s<=z[k]){v[0]=q;z[1]=1e20;k=0;continue;}k++;v[k]=q;z[k]=s;z[k+1]=1e20;}k=0;for(int q=0;q<H;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(float)(q-v[k])+g[v[k]];}for(int q=0;q<H;q++)f[q*W+x]=d[q];}
  #pragma omp for
  for(int y=0;y<H;y++){float*r=f+y*W;int k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;memcpy(g,r,4*W);for(int q=1;q<W;q++){float s;while(1){s=((g[q]+(float)q*q)-(g[v[k]]+(float)v[k]*v[k]))/(2*q-2*v[k]);if(s<=z[k]&&k>0)k--;else break;}if(s<=z[k]){v[0]=q;z[1]=1e20;k=0;continue;}k++;v[k]=q;z[k]=s;z[k+1]=1e20;}k=0;for(int q=0;q<W;q++){while(z[k+1]<q)k++;r[q]=(q-v[k])*(float)(q-v[k])+g[v[k]];}} }
}
static float ha(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static float gn(float x,float y){int i=floorf(x),j=floorf(y);float a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (ha(i,j)*(1-a)+ha(i+1,j)*a)*(1-b)+(ha(i,j+1)*(1-a)+ha(i+1,j+1)*a)*b;}
static float fbm(float x,float y,int n){float s=0,a=.5;for(int i=0;i<n;i++){s+=a*gn(x,y);x*=2.03f;y*=2.03f;a*=.5f;}return s;}
static float sm(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
static float al(float x,float y){int i=x,j=y;if(i<0||j<0||i>=W-1||j>=H-1)return 0;float a=x-i,b=y-j;float*p=h+j*W+i;return(p[0]*(1-a)+p[1]*a)*(1-b)+(p[W]*(1-a)+p[W+1]*a)*b;}
int main(int c,char**v){ int tip=atoi(v[1]); FILE*f=fopen("id.raw","rb");fread(id,1,W*H,f);fclose(f);
  for(int i=0;i<W*H;i++){din[i]=id[i]?1e12:0;db[i]=1e12;} for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;if(id[i]&&((id[i+1]&&id[i+1]!=id[i])||(id[i+W]&&id[i+W]!=id[i])))db[i]=0;} edt(din);edt(db);
  float off[82];for(int p=0;p<82;p++)off[p]=(ha(p*7+3,p*13+5)-.5f)*2;
  for(int i=0;i<W*H;i++)din[i]=sqrtf(din[i]);for(int t=0;t<4;t++){memcpy(db,din,sizeof din);for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;din[i]=(db[i]*4+(db[i-1]+db[i+1]+db[i-W]+db[i+W])*2+db[i-W-1]+db[i-W+1]+db[i+W-1]+db[i+W+1])/16;}}
  static float z[(W/2)*(H/2)];f=fopen("z.raw","rb");if(!fread(z,4,(W/2)*(H/2),f))return 1;fclose(f);int w2=W/2,h2=H/2; float olc=atof(v[3]),T=atof(v[4]);
  // kıyı dışına taşır
  for(int t=0;t<6;t++){static float b[(W/2)*(H/2)];memcpy(b,z,sizeof z);for(int y=1;y<h2-1;y++)for(int x=1;x<w2-1;x++){int i=y*w2+x;if(z[i]<=0){float s=0;int c=0;for(int a=-1;a<2;a++)for(int e=-1;e<2;e++)if(b[i+a*w2+e]>0){s+=b[i+a*w2+e];c++;}if(c)z[i]=s/c;}}}
  #pragma omp parallel for
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;float a=din[i];float wall=(fbm(x*.018f,y*.018f,5)-.5f)*1.1f+(fbm(x*.23f,y*.23f,3)-.5f)*.4f;if(!id[i]&&a<.02f){h[i]=wall;continue;}
    float u=x*.5f-.25f,q=y*.5f-.25f;int X=floorf(u),Y=floorf(q);float s=0,ww=0;for(int e=-1;e<3;e++)for(int g=-1;g<3;g++){int xx=X+g,yy=Y+e;if(xx<0||yy<0||xx>=w2||yy>=h2)continue;float dx=fabsf(u-xx),dy=fabsf(q-yy);
      #define KB(d) ((d)<1?(4-6*(d)*(d)+3*(d)*(d)*(d))/6:(d)<2?(2-(d))*(2-(d))*(2-(d))/6:0)
      float w=KB(dx)*KB(dy);if(z[yy*w2+xx]<=0)continue;s+=w*z[yy*w2+xx];ww+=w;}
    float zz=ww>0?s/ww:0; zz=13500*powf(zz/13500,.86f); h[i]=wall*(1-sm(0,3,a))+T*sm(0,5,a)+zz*olc*sm(-6,12,a)+(fbm(x*.16f,y*.16f,4)-.5f)*(.25f+zz*olc*.022f)*2; }
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;float nx=(h[i-1]-h[i+1])*.5f,ny=(h[i-W]-h[i+W])*.5f,nz=1.15f,l=sqrtf(nx*nx+ny*ny+nz*nz);nx/=l;ny/=l;nz/=l;
    float isik=0,sp=0;int NS=12;for(int k=0;k<NS;k++){float ang=(-148+(k-5.5f)*2.4f+(ha(x+k*17,y)-.5f)*2)*M_PI/180,el=(35+(k%4)*3)*M_PI/180;float lx=cosf(el)*cosf(ang),ly=cosf(el)*sinf(ang),lz=sinf(el);float s=1,t=1.5f+ha(x,y+k*31)*1.5f;float tz=tanf(el);float dx=cosf(ang),dy=sinf(ang);for(int q=0;q<60;q++){float hh=h[i]+t*tz;if(hh>T+75)break;float d=al(x+dx*t,y+dy*t)-hh;if(d>0){s=0;break;}t*=1.09f;t+=.7f;}
      float nl=nx*lx+ny*ly+nz*lz;if(nl<0)nl=0;isik+=s*nl;float hx=lx,hy=ly,hz=lz+1,hl=sqrtf(hx*hx+hy*hy+hz*hz);float nh=(nx*hx+ny*hy+nz*hz)/hl;if(nh<0)nh=0;float r=tip==0?.46f:.6f,a2=r*r*r*r,dn=nh*nh*(a2-1)+1;sp+=s*nl*a2/(M_PI*dn*dn);}
    isik/=NS;sp/=NS; float ao=0;for(int k=0;k<16;k++){float an=k*M_PI/8+ha(x,y)*.4f,mx=0;for(int q=1;q<=5;q++){float t=q*q*2.2f;float e=(al(x+cosf(an)*t,y+sinf(an)*t)-h[i])/t;if(e>mx)mx=e;}ao+=1-mx/sqrtf(1+mx*mx);}ao/=16;
    o[i*3]=isik;o[i*3+1]=sp;o[i*3+2]=ao; }
  f=fopen(v[2],"wb");fwrite(o,4,W*H*3,f);fclose(f);return 0;}
