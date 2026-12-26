cd /tmp/claude-0/s/904434158125/scratchpad/nx56
for s in all tower office homes hotel clinic; do [ -f out/$s.png ] || ../blender-env/bin/python nx.py $s $PWD/out/$s.png 1 48 >> r.log 2>&1; done; echo DONE >> r.log
