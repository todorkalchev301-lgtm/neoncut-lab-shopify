cd /tmp/claude-0/s/904434158125/scratchpad/vx56; B=../blender-env/bin/python
for s in "$@"; do timeout 900 $B ren.py $s $PWD/out/t-$s.png .36 12 > l-$s.txt 2>&1; echo $s $(date +%T) >> tq.log; done; echo TDONE >> tq.log
