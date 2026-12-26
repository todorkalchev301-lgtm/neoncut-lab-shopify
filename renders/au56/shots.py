# the sun stands behind and to the left, so every colour falls towards the viewer
HT={'cleanser':.21,'serum':.125,'daycream':.14,'oil':.125,'cream':.066,'mask':.049,'hand':.16,'soap':.06,'candle':.094}
k,_,v=SHOT.partition('-')
if k in COL and v=='a':
    stage(az=-34,el=27);put(k,0,0);h=HT[k];d=.18+h*2.75;cam((.10*d,-d,.62*d+h*.3),(.018+h*.10,-.02-h*.12,h*.36),70)
if k in COL and v=='b':
    stage(az=-34,el=20);h=HT[k]
    put(k,0,0,-.38) if k not in('soap',) else put(k,0,0,-.5)
    cam((-.16,-.34,h*.9+.19),(.012,-.01,h*.58),62,fs=5.6,foc=(0,-.02,h*.6))
if k=='hero':
    stage(az=-28,el=17)
    for n,x,y in(('candle',-.40,.05),('hand',-.285,-.02),('cream',-.19,.03),('cleanser',-.085,.05),('serum',-.012,-.045),('oil',.07,.03),('mask',.165,-.04),('daycream',.235,.06),('soap',.35,.0)):put(n,x,y,.0 if n!='soap' else -.2)
    cam((.06,-1.45,.92),(.0,-.075,.045),62,(2200,1240),shift=.02)
if k=='heroP':
    stage(az=-28,el=20)
    for n,x,y in(('candle',-.10,.14),('cleanser',-.02,.17),('hand',.075,.12),('cream',-.095,.0),('oil',-.005,.03),('daycream',.075,.0),('mask',-.07,-.13),('serum',.035,-.11)):put(n,x,y)
    cam((.05,-1.1,.86),(.0,-.02,.045),70,(1080,1500))
if k=='evening':
    stage(col='#E3CBBF',sun=5.5,el=15,az=-48,sc_='#FFB27A',fill=.34,wc='#A79BC4')
    for n,x,y in(('candle',-.10,.05),('oil',.0,-.02),('cream',.095,.03)):put(n,x,y,.1)
    cam((.05,-.85,.55),(.0,-.02,.04),70,(1500,1500))
if k=='morning':
    stage(az=-30,el=25)
    for n,x,y in(('cleanser',-.09,.05),('serum',.0,-.03),('daycream',.085,.04)):put(n,x,y,.1)
    cam((.05,-.95,.60),(.01,-.03,.06),70,(1500,1500))
