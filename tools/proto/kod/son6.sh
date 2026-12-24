cd /tmp/yeni
is(){ a=$1; j="$(grep "^$a|" hep3.txt | cut -d'|' -f3)"; OMP_NUM_THREADS=1 python3 -W ignore proto.py $a ${a%%4*} "$j" cik $2 > $a-$2.plog 2>&1 || echo HATA $a $2; }
export -f is
printf '%s\n' "k4i 0,3" "k4o 0,3" "k4u 0,3" "k4i 6,1" "k4o 1,2,4" "k4o 5,6,7" "k4o 8,9" "k4o 10,11" "k4u 6" "k4m 0" | xargs -P 4 -I{} bash -c 'is {}'
echo TAMAM
