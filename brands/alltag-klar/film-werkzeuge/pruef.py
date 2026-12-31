import re,json,collections,os,sys
R='/home/user/agent-video-toolkit/projects/'
for n in sys.argv[1:] or ['rente','telefonbetrug','vermieter']:
    t=open(f'{n}/filmShots.ts').read();T=json.load(open(f'{R}{n}-2027/remotion/public/audio/film/timing.json'))
    b=t[t.index('export const SHOTS'):];b=b[:b.index('\n};')];C=collections.Counter();U=set()
    def at(sc,s):
        q=T[str(sc)]
        if s>=len(q): return q[-1]['end']
        return 0 if s==0 else q[int(s)]['start']+(s%1)*(q[int(s)]['end']-q[int(s)]['start'])
    print('##',n)
    for m in re.finditer(r'^  (\d): \[(.*)\],$',b,re.M):
        sc=int(m[1]);S=[(float(a),c,k,float(st or 0)) for a,c,k,st in re.findall(r"\[([\d.]+), '([^']+)'(?:, '([^']*)')?(?:, ([\d.]+))?\]",m[2])]
        for i,(a,c,k,st) in enumerate(S):
            e=at(sc,S[i+1][0]) if i+1<len(S) else T[str(sc)][-1]['end']+.5
            d=e-at(sc,a)
            if k!='title': C[c]+=1
            U.add((c,k))
            if not c.startswith('img') and d+st>4.95: print('  LANG',sc,a,c,round(d+st,1))
            if d<.8: print('  kurz',sc,a,c,round(d,1))
            if d>5.5: print('  >5.5',sc,a,c,round(d,1))
    print('  oft:',{c:v for c,v in C.items() if v>3},'verschieden',len(C))
    for key in ('KEY','SOURCES'):
        x=t[t.index(f'const {key}:'):];x=x[:x.index('};')]
        for a,i,v in re.findall(r"'(\d)-(\d+)': '([^']*)'",x):
            if key=='KEY' and v not in T[a][int(i)]['text']: print('  KEY fehlt',a,i,v,T[a][int(i)]['text'])
    json.dump(sorted(U),open(f'{n}/used.json','w'))
