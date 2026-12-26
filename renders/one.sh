# one.sh <kind> <name> : renders one missing picture to a temp name, then moves it
S=/tmp/claude-0/s/904434158125/scratchpad; B=$S/blender-env/bin/python; k=$1; n=$2
case $k in rv) d=rv56; f=out/m$n.png;; vx) d=vx56; f=out/f-$n.png;; es) d=es56; f=out/$n.png;; sv) d=sv56; f=out/$n.png;; esac
cd $S/$d; [ -f $f ] && exit 0; T=$PWD/out/tmp-$n.png
case $k in rv) a="garden.py $n $T .9 26";; vx) a="ren.py $n $T .8 26";; es) case $n in *-b|*-d) a="home.py $n $T .6 20";; *) a="home.py $n $T .7 24";; esac;; sv) a="hotel.py $n $T .82 40";; esac
timeout 2400 $B $a > $S/log-$k-$n.txt 2>&1; [ -f $T ] && mv $T $PWD/$f; echo "$k $n $(date +%T) $([ -f $f ] && echo ok || echo FAIL)" >> $S/all.log
