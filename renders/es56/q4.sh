cd /tmp/claude-0/s/904434158125/scratchpad/es56; while pgrep -f "home.py h5-c" >/dev/null; do sleep 3; done
for s in a5-a a2-a a3-a a4-a a6-a h5-c h6-c a1-b a5-b a2-b a4-b a3-b a6-b h4-d h1-d h5-d h1-b h2-b h3-b h4-b h5-b h6-b; do [ -f out/$s.png ] || ../blender-env/bin/python home.py $s $PWD/out/$s.png .7 24 > r4.log 2>&1; echo $s $(date +%T) >> q4.log; done; echo DONE >> q4.log
