import json,numpy as np
exec(open('/tmp/claude-0/s/057311950301/scratchpad/mund_ton.py').read().split("rows=[]")[0])
T=json.load(open(S+'fm/words.json'))
def runs(b):
    o=[];s=None
    for i,x in enumerate(list(b)+[False]):
        if x and s is None: s=i
        if not x and s is not None: o.append((s/50,i/50)); s=None
    return o
for n,o in sorted(A.items()):
    v=np.array([x[0] if x else 0 for x in o]); e=env(S+f'sync3/ton/{n}.wav'); e=20*np.log10(e/np.percentile(e,95)+1e-4); m=np.interp(np.arange(len(e))/50,np.arange(len(v))/25,v)*100
    q=np.convolve(e,np.ones(3)/3,'same'); D=len(e)/50
    a=[r for r in runs((q<-30)&(m>2.2)) if r[1]-r[0]>=.16]; b=[r for r in runs((q>-12)&(m<.6)) if r[1]-r[0]>=.16]
    f=lambda L:' '.join('%.2f-%.2f(%s)'%(x,y,next((w for w,c,d in T[n] if c<=x<d),'')) for x,y in L)
    if a or b: print('%-9s %.2fs | offen bei Stille: %s | zu beim Sprechen: %s'%(n,D,f(a),f(b)))
