cd /tmp/claude-0/s/904434158125/scratchpad; while pgrep -f "garden.py 6 " >/dev/null; do sleep 2; done
for m in 6 5 7 4 8 10 9 3 11 12 1 2; do [ -f rv56/out/m$m.png ] || blender-env/bin/python rv56/garden.py $m $PWD/rv56/out/m$m.png .9 26 >rv56/l$m.txt 2>&1; echo $m $(date +%T) >> rv56/q.log; done; echo DONE >> rv56/q.log
