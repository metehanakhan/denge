cd /tmp/yeni
is(){ a=$1; j="$(grep "^$a|" hep3.txt | cut -d'|' -f3)"; OMP_NUM_THREADS=1 python3 -W ignore proto.py $a ${a%%4*} "$j" cik $2 > $a-$2.plog 2>&1 || echo HATA $a $2; }
export -f is
printf '%s\n' "e4o 0,3" "k4o 0,3" "e4i 0,3" "k4i 0,3" "e4u 0,3" "k4u 0,3" "e4a 0" "e4m 0" "k4a 0" "k4m 0" "k4i 6" "e4i 6" "e4o 1,2,4,5" "k4o 1,2,4,5" "e4o 6,7,8" "k4o 6,7,8" "e4o 9,10,11" "k4o 9,10,11" | xargs -P 4 -I{} bash -c 'is {}'
echo TAMAM
