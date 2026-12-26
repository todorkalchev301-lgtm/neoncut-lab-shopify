cd /tmp/claude-0/s/904434158125/scratchpad/vx56; B=../blender-env/bin/python
[ -f out/f-dusk.png ] || $B ren.py dusk $PWD/out/f-dusk.png .8 26 > l-dusk.txt 2>&1; echo dusk $(date +%T) >> fin2.log
[ -f out/f-loft.png ] || $B loft.py $PWD/out/f-loft.png 1 40 > l-loft.txt 2>&1; echo loft $(date +%T) >> fin2.log
for s in fbefore fafter northgate; do [ -f out/f-$s.png ] || $B ren.py $s $PWD/out/f-$s.png .8 26 > l-$s.txt 2>&1; echo $s $(date +%T) >> fin2.log; done; echo F2DONE >> fin2.log
