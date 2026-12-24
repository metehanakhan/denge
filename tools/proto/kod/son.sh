cd /tmp/yeni
is(){ a=$1; j="$(grep "^$a|" hep3.txt | cut -d'|' -f3)"; OMP_NUM_THREADS=1 python3 -W ignore proto.py $a ${a%%3*} "$j" cik $2 > $a-$2.plog 2>&1 || echo HATA $a $2; }
export -f is
printf '%s\n' "e3o 0,1,2" "k3o 0,1,2" "e3o 3,4,5" "k3o 3,4,5" "e3i 0,3" "e3u 0,3" "k3i 0,3" "k3u 0,3" "e3o 6,7,8" "k3o 6,7,8" "e3o 9,10,11" "k3o 9,10,11" | xargs -P 4 -I{} bash -c 'is {}'
echo TAMAM
