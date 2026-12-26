cd /tmp/claude-0/s/904434158125/scratchpad/sv56; while pgrep -f 'hotel.py salt-a' >/dev/null; do sleep 3; done
for n in dusk-a loft-a bay-a dinner noon night dawn breakfast court massage bath-a bay-b salt-b dusk-b loft-b dinner2; do [ -f out/$n.png ] || ../blender-env/bin/python hotel.py $n $PWD/out/$n.png .82 40 >> r.log 2>&1; done; echo DONE >> r.log
