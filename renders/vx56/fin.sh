cd /tmp/claude-0/s/904434158125/scratchpad/vx56; B=../blender-env/bin/python
while pgrep -f "tq.sh fbefore" >/dev/null; do sleep 3; done
for s in $1; do [ -f out/f-$s.png ] || { timeout 2400 $B ren.py $s $PWD/out/f-$s.png .8 26 > l-$s.txt 2>&1; echo $s $(date +%T) >> fin.log; }; done; echo FDONE >> fin.log
