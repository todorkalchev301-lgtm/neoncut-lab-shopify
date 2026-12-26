# prints every Bulgarian string of the demos for a reading pass: python3 tools/bgtext.py origin torq
import re,sys
for d in sys.argv[1:]:
    t=open(f'src/{d}/page.html').read()+open(f'src/{d}/{d}.js').read()
    L=re.findall(r"\|\|((?:(?!\]\]).)*)\]\]",t,re.S)+[m[1] for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'",t) if re.search('[а-яА-Я]',m[1])]
    s=[]
    for x in L:
        x=re.sub('<[^>]+>','',x).strip()
        if x and '||' not in x and x not in s and re.search('[а-яА-Я]{2}',x):s.append(x)
    print('##',d);print(' | '.join(s))
