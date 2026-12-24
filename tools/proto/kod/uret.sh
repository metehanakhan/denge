cd /tmp/yeni; mkdir -p cik
xargs -d '\n' -P 4 -I{} python3 -c "
import subprocess,sys,os
a,c,j=sys.argv[1].split('|'); e=dict(os.environ,OMP_NUM_THREADS='1')
r=subprocess.run(['python3','-W','ignore','proto.py',a,c,j,'cik']+([os.environ['KARE']] if os.environ.get('KARE') else []),env=e,stdout=open(a+'.plog','w'),stderr=subprocess.STDOUT); print(a,r.returncode,flush=True)" {}
