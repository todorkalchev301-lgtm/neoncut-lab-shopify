cd /tmp/claude-0/s/904434158125/scratchpad/sv56; mkdir -p out
for n in dusk salt-a dusk-a loft-a bay-a dinner noon night dawn breakfast court massage bath-a bay-b salt-b dusk-b loft-b dinner2; do ../blender-env/bin/python hotel.py $n $PWD/out/$n.png 1 52 >> r.log 2>&1; done; echo DONE >> r.log
