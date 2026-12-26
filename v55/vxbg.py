# Bulgarian second pass for VERTEX. Run after vx55.py and vx55css.py
import re,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=[('m²','м²'),('Това е жива 3D сцена във вашия браузър, а не видео.','Сцената е истинска 3D графика във вашия браузър.'),('живия модел на проекта','актуалния модел на проекта'),('Жив модел','Актуален модел'),('Прочетете казуса','Прочетете историята')]
def fix(s):
    for a,b in R: s=s.replace(a,b)
    return s
for f in glob.glob('theme/sections/vx-*.liquid')+['theme/layout/vertex.liquid']:
    s=open(f).read()
    n=re.sub(r'(\{%-? if bg -?%\})(.*?)(\{%-? (?:else|endif) -?%\})',lambda m:m[1]+fix(m[2])+m[3],s,flags=re.S)
    n=re.sub(r'"[^"]*[А-Яа-я][^"]*"',lambda m:fix(m[0]),n)
    n=re.sub(r'(>|"|\})Завършен(<|"|~|\{)',r'\1Готова сграда\2',n)
    if n!=s: open(f,'w').write(n);print(f,sum(a!=b for a,b in zip(s.split('\n'),n.split('\n'))))
for f in ('theme/assets/vx.js','theme/assets/vx-3d.js'):
    s=open(f).read();n=s
    n=n.replace("' € на m²'","' € на м²'").replace('Рендерирани изгледи','Готови изображения')
    n=n.replace("fmt(A) + ' m²';","fmt(A) + L(' m²', ' м²');")
    if n!=s: open(f,'w').write(n);print(f)
