cd /tmp/yeni
is(){ a=$1; j="$(grep "^$a|" hep3.txt | cut -d'|' -f3)"; OMP_NUM_THREADS=1 python3 -W ignore proto.py $a ${a%%4*} "$j" cik $2 > $a-$2.plog 2>&1 || echo HATA $a $2; }
export -f is
printf '%s\n' "e4i 0" "e4i 3" "k4i 0" "k4i 3" | xargs -P 4 -I{} bash -c 'is {}'
