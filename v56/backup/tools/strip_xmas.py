#!/usr/bin/env python3
"""Remove the expired Christmas 2025 sale branches from Liquid files (the flag can only be false). Usage: strip_xmas.py FILE..."""
import re, sys

GATE = re.compile(r"^[ \t]*assign xmas = false\n|^[ \t]*if today <= 20251231\n[ \t]*assign xmas = true\n[ \t]*endif\n", re.M)
TOK = re.compile(r"(\{%.*?%\})", re.S)
OPEN = ('if', 'unless', 'case', 'for', 'capture', 'form', 'comment', 'tablerow', 'paginate', 'raw')

def const(word, cond):
    """Value of a condition that depends on xmas: True, False or None (unrelated)."""
    c = cond.strip().replace('today <= 20251231', 'xmas')
    if not re.search(r'\bxmas\b', c):
        return None
    if c == 'xmas' or re.fullmatch(r'xmas and [^\n]*', c) and ' or ' not in c:
        v = False
    elif c in ('xmas == false', 'xmas != true'):
        v = True
    else:
        raise SystemExit('unhandled condition: ' + c)
    return v if word == 'if' else not v

def walk(items, name_of, emit_cut):
    """Drop dead branches from a flat list of items. name_of(item) -> (word, rest) or (None, '')."""
    out, stack = [], []   # stack frames: [kind, value, keeping]
    for it in items:
        word, rest = name_of(it)
        live = all(f[2] for f in stack)
        if word in OPEN:
            v = const(word, rest) if word in ('if', 'unless') else None
            if v is None:
                stack.append([word, None, True])
                if live: out.append(it)
            else:
                stack.append([word, v, v])
                if live: emit_cut(out, it)
            continue
        if word and word.startswith('end') and stack and word[3:] == stack[-1][0]:
            f = stack.pop()
            if all(g[2] for g in stack):
                out.append(it) if f[1] is None else emit_cut(out, it)
            continue
        if word in ('else', 'elsif') and stack and stack[-1][1] is not None:
            if word == 'elsif': raise SystemExit('elsif on a sale branch')
            stack[-1][2] = not stack[-1][1]
            if all(g[2] for g in stack[:-1]): emit_cut(out, it)
            continue
        if live: out.append(it)
    if stack: raise SystemExit('unbalanced: %r' % stack)
    return out

def do_liquid_block(tag):
    head, body, tail = re.fullmatch(r"(\{%-?\s*liquid\n)(.*?)(\n\s*-?%\})", tag, re.S).groups()
    body = GATE.sub('', body + '\n')
    def name(line):
        s = line.strip().split(' ', 1)
        return (s[0] or None, s[1] if len(s) > 1 else '')
    lines = walk(body.rstrip('\n').split('\n'), name, lambda o, i: None)
    return head + '\n'.join(lines) + tail

def name_tag(it):
    m = re.fullmatch(r"\{%-?\s*(\w+)\s*(.*?)\s*-?%\}", it, re.S)
    return (m.group(1), m.group(2)) if m else (None, '')

def cut(out, tag):
    # keep the whitespace trimming a removed tag used to do
    if tag.startswith('{%-') and out and isinstance(out[-1], str) and not out[-1].startswith('{%'): out[-1] = out[-1].rstrip()
    out.append(('', tag.endswith('-%}')))

for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    toks = [t for t in TOK.split(src) if t]
    toks = [do_liquid_block(t) if re.match(r"\{%-?\s*liquid\n", t) else t for t in toks]
    res = walk(toks, lambda it: name_tag(it) if it.startswith('{%') else (None, ''), cut)
    text, trim = [], False
    for r in res:
        if isinstance(r, tuple):
            trim = trim or r[1]
            continue
        if trim: r = r.lstrip(); trim = not r
        text.append(r)
    out = ''.join(text)
    if not re.search(r"\b(?:if|unless|elsif|when) [^\n%]*\btoday\b|= today\b|\{\{-?\s*today\b", out):
        out = re.sub(r"\{%-?\s*assign today = [^%]*?-?%\}|^[ \t]*assign today = 'now' \| date: '%Y%m%d' \| plus: 0\n", '', out, flags=re.M)
    left = re.findall(r'.{0,40}\b(?:if|unless) [^\n%]*xmas.{0,20}', out)
    open(path, 'w', encoding='utf-8').write(out)
    print(path, len(src), '->', len(out), 'left', left)
