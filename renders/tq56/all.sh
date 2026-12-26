cd /tmp/claude-0/s/904434158125/scratchpad/tq56; mkdir -p out; while ! grep -q '^DONE' ../or56/all.log; do sleep 4; done
for n in hero heroP brakes disc engine valve chain electric susp care tools gasket wheel battery; do ../blender-env/bin/python parts.py $n $PWD/out/$n.png 1 56 >> r.log 2>&1; done; echo DONE >> r.log
