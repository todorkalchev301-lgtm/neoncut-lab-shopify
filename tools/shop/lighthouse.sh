cd /tmp/claude-0/s/904434158125/scratchpad
P="home=/ work=/pages/work blueprint=/pages/website-blueprint premium=/pages/premium-website origin=/pages/demo-origin torq=/pages/demo-torq solvara=/pages/demo-solvara aurel=/pages/demo-aurel vertex=/pages/construction-demo revive=/pages/demo-revive care=/pages/demo-care optimize=/pages/demo-optimize nexora=/pages/demo-nexora estora=/pages/demo-estora elorisse=/pages/demo-elorisse"
for r in 1 2 3; do bash lh56/run.sh m $r $P; bash lh56/run.sh d $r $P; done; echo ALLDONE
