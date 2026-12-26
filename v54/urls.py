import json,sys
S='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/toolu_01XdiBx2xmWXupDWzPdSaqFC.txt'
T=[t['url'] for t in json.load(open(S))['data']['stagedUploadsCreate']['stagedTargets']]
mp=json.load(open('slots.json'))
for f in sys.argv[1:]: print(f, T[mp[f]].split('?')[0].split('/files/')[1])
