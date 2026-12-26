# prints every Bulgarian string of a demo (for proofreading)
import re,sys
for d in sys.argv[1:]:
    s=''.join(open(f'src/{d}/{f}').read() for f in ('page.html',d+'.js'))
    seen=[]
    for m in re.finditer(r"\|\|(.*?)\]\]|'((?:[^'\\]|\\.)*[А-Яа-я](?:[^'\\]|\\.)*)'",s,re.S):
        t=re.sub(r'<[^>]+>',' ',(m[1] or m[2] or '')).strip()
        if re.search('[А-Яа-я]',t) and t not in seen: seen.append(t)
    x=' ¦ '.join(seen);print('=====',d,len(x));print(x) if len(sys.argv)==2 else None
