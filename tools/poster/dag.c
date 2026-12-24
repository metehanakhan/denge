#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define W 1080
#define H 620
#define N (W*H)
static unsigned char id2[N*4],m[N];static float z[N],U[N],z0[N],ar[N];static int rec[N],st[N],cnt[N+1],don[N];static float px[400],py[400],pz[400];
static float ha(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static float gn(float x,float y){int i=floorf(x),j=floorf(y);float a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (ha(i,j)*(1-a)+ha(i+1,j)*a)*(1-b)+(ha(i,j+1)*(1-a)+ha(i+1,j+1)*a)*b;}
static float fbm(float x,float y,int n){float s=0,a=.5;for(int i=0;i<n;i++){s+=a*gn(x,y);x=x*2.03f+17;y=y*2.03f+5;a*=.5f;}return s;}
typedef struct{float z;int i;}Q;static Q hp[N*2];static int hn;
static void it(float a,int i){int k=hn++;while(k&&hp[(k-1)/2].z>a){hp[k]=hp[(k-1)/2];k=(k-1)/2;}hp[k].z=a;hp[k].i=i;}
static Q ce(){Q r=hp[0],l=hp[--hn];int k=0;for(;;){int c=2*k+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].z<hp[c].z)c++;if(hp[c].z>=l.z)break;hp[k]=hp[c];k=c;}hp[k]=l;return r;}
int main(){FILE*f=fopen("id.raw","rb");if(!fread(id2,1,N*4,f))return 1;fclose(f);int n=0;f=fopen("nokta.txt","r");while(fscanf(f,"%f %f %f",px+n,py+n,pz+n)==3)n++;fclose(f);
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;m[i]=id2[(y*2)*W*2+x*2]>0;float wx=x+(fbm(x*.02f,y*.02f,4)-.5f)*46,wy=y+(fbm(x*.02f+50,y*.02f,4)-.5f)*46,s=0,t=0;for(int k=0;k<n;k++){float dx=(wx-px[k])*.72f,dy=(wy-py[k])*1.2f,d=dx*dx+dy*dy+20;float w=1/(d*sqrtf(d)*sqrtf(sqrtf(d)));s+=w*pz[k];t+=w;}z0[i]=s/t;}
 // yükselme: hedef yükseklikle oranlı, taban pürüzlü
 for(int i=0;i<N;i++){int x=i%W,y=i/W;z[i]=m[i]?z0[i]*.75f+fbm(x*.05f,y*.05f,6)*260:0;U[i]=m[i]?powf(z0[i]/1000,1.35f)*(.45f+1.1f*fbm(x*.03f+7,y*.03f,5)):0;}
 int dx[8]={1,-1,0,0,1,1,-1,-1},dy[8]={0,0,1,-1,1,-1,1,-1};static unsigned char g[N];
 for(int it2=0;it2<70;it2++){hn=0;memset(g,0,N);int so=0;
  for(int i=0;i<N;i++){int x=i%W,y=i/W;if(!m[i]||x==0||y==0||x==W-1||y==H-1){g[i]=1;rec[i]=i;continue;}for(int k=0;k<8;k++)if(!m[i+dy[k]*W+dx[k]]){g[i]=1;rec[i]=i;it(z[i],i);break;}}
  while(hn){Q q=ce();int i=q.i;st[so++]=i;for(int k=0;k<8;k++){int j=i+dy[k]*W+dx[k];if(!g[j]){g[j]=1;rec[j]=i;float a=z[j];if(a<=q.z)a=q.z+.01f;it(a,j);}}}
  // en dik iniş (sel sırası korunur)
  for(int q=0;q<so;q++){ar[st[q]]=1;} for(int q=so-1;q>=0;q--){int i=st[q];if(rec[i]!=i)ar[rec[i]]+=ar[i];}
  float dt=1,Kf=.021f;
  for(int q=0;q<so;q++){int i=st[q],r=rec[i];if(r==i){z[i]=z[i]*.98f+z0[i]*.25f*.02f;continue;}float d=(abs(i%W-r%W)+abs(i/W-r/W))>1?1.414f:1;float F=Kf*sqrtf(ar[i])*dt/d;z[i]=(z[i]+U[i]*17*dt+F*z[r])/(1+F);}
  if(it2%2==0){static float y2[N];memcpy(y2,z,sizeof z);for(int i=W;i<N-W;i++)if(m[i]){float s=0;int c=0;for(int k=0;k<4;k++){int j=i+dy[k]*W+dx[k];if(m[j]){s+=y2[j]-y2[i];c++;}}z[i]+=s*.06f;}}
 }
 float mx=0;for(int i=0;i<N;i++)if(z[i]>mx)mx=z[i];printf("en yuksek %f\n",mx);f=fopen("z.raw","wb");fwrite(z,4,N,f);fclose(f);}
