cd /tmp/claude-0/s/904434158125/scratchpad/au56; while pgrep -f "au.py heroP" >/dev/null; do sleep 3; done

for n in hero serum-a cleanser-a daycream-a oil-a cream-a mask-a hand-a soap-a candle-a heroP evening morning serum-b cleanser-b daycream-b oil-b cream-b mask-b hand-b soap-b candle-b; do s=.8; [ $n = hero ] && s=1; [ -f out/$n.png ] || ../blender-env/bin/python au.py $n $PWD/out/$n.png $s 40 >> r.log 2>&1; done; echo DONE >> r.log
