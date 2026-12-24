f=$(basename $1).target; [ -s $f ] || curl -sf -o $f https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/targets/$1.target || echo yok $1
