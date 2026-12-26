cd /tmp/claude-0/s/904434158125/scratchpad/or56; mkdir -p out
P=../blender-env/bin/python
$P scene.py hero a $PWD/out/hero.png .9; $P scene.py trio a $PWD/out/trio.png .95
for v in a b; do for n in cerrado guji huila nyeri antigua house; do $P scene.py $n $v $PWD/out/$n-$v.png .95; done; done; echo DONE
