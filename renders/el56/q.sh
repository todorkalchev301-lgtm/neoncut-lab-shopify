cd /tmp/claude-0/s/904434158125/scratchpad
for s in bowl polish bath; do blender-env/bin/python el56/still.py $s $PWD/el56/out/$s.png 1 44 > el56/l-$s.txt 2>&1; echo $s >> el56/q.log; done
