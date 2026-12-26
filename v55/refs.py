import re,sys,glob,os
P=re.compile(r"безплатн\w*|\bfree\b(?! of| to| ship|dom)|website-preview|концепци\w*|\bconcept\w*|homepage preview|personali[sz]ed preview|\bpreview\b(?= (of|before|link|page|first))",re.I)
SK=('svc-commercials','svc-video','svc-social','svc-presenter','svc-monthly','svc-editing','svc-dubbing','fr.schema','en.default')
def segs(t):
    # изречения/сегменти между Liquid/HTML граници
    return re.split(r'(\{%-? *(?:if bg|else|endif|elsif|assign|capture|endcapture)[^%]*%\}|</?[a-z][^>]*>|\n)',t)
for f in sys.argv[1:]:
    if any(s in f for s in SK): continue
    t=open(f,encoding='utf-8').read(); seen=set(); out=[]
    for i,l in enumerate(t.split('\n'),1):
        for s in re.split(r'\{%-? *(?:if|else|endif|elsif|endcapture|capture)[^%]*%\}|</?[a-z][^>]*>',l) + re.findall(r'(?:href|content|aria-label|data-[a-z]+)="[^"]*"',l):
            s=s.strip()
            if P.search(s) and s not in seen:
                seen.add(s); 
                if len(s)>420:
                    s=' … '.join(s[max(0,m.start()-110):m.end()+110] for m in P.finditer(s))
                out.append(f'{i}: {s}')
    if out: print('\n##',f); print('\n'.join(out))
