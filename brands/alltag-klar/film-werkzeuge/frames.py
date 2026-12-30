import re,json,math,sys
R='/home/user/agent-video-toolkit/projects/'
def info(n):
    t=open(R+f'{n}-2027/remotion/src/filmShots.ts').read();T=json.load(open(R+f'{n}-2027/remotion/public/audio/film/timing.json'))
    g=lambda k:{int(a):int(b) for a,b in re.findall(r'(\d+): (\d+)',re.search(rf'const {k}:[^=]*= \{{(.*?)\}}',t)[1])}
    H,L=g('HOLD'),g('LEAD');off=0;O={}
    for k in sorted(T,key=int): O[int(k)]=(off,L.get(int(k),0));off+=math.ceil(T[k][-1]['end']*30)+L.get(int(k),0)+H.get(int(k),14)
    b=t[t.index('export const SHOTS'):];b=b[:b.index('\n};')];S={}
    for m in re.finditer(r'^  (\d): \[(.*)\],$',b,re.M): S[int(m[1])]=[(float(a),c) for a,c in re.findall(r"\[([\d.]+), '([^']+)'",m[2])]
    return T,O,S,off
def at(T,O,sc,s):
    q=T[str(sc)];o,l=O[sc]
    if s==0: return o
    if s>=len(q): return o+l+round((q[-1]['end']+.6)*30)
    x=q[int(s)];return o+l+round((x['start']+(s%1)*(x['end']-x['start']))*30)
if __name__=='__main__':
    for n in sys.argv[1:]:
        T,O,S,tot=info(n);F=[]
        for sc in S:
            for i,(a,c) in enumerate(S[sc]):
                b=at(T,O,sc,S[sc][i+1][0]) if i+1<len(S[sc]) else (O[sc+1][0] if sc+1 in O else tot)
                f=at(T,O,sc,a);F.append([(f+b)//2,f'{sc}_{a:04.1f}_{c.split("/")[-1]}'])
        json.dump(F,open(f'f_{n}.json','w'));print(n,tot,round(tot/30,1),'s',len(F))
