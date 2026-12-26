import json,numpy as np,wave
S='/tmp/claude-0/s/057311950301/scratchpad/'
def env(f):
    w=wave.open(f); sr=w.getframerate(); x=np.frombuffer(w.readframes(10**9),'<i2').astype(float).reshape(-1,w.getnchannels()).mean(1); h=sr//50
    return np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)])
z=lambda v:(v-v.mean())/(v.std()+1e-9); A=json.load(open(S+'fm/mund.json')); rows=[]
for n,o in sorted(A.items()):
    v=np.array([x[0] if x else np.nan for x in o]); v=np.where(np.isnan(v),np.nanmean(v),v)
    e=env(S+f'sync3/ton/{n}.wav'); e=20*np.log10(e/ e.max()+1e-3); e=np.convolve(np.clip(e,-40,0),np.ones(5)/5,'same'); m=np.interp(np.arange(len(e))/50,np.arange(len(v))/25,v); R={}
    for L in range(-15,16):
        a,b=m[max(0,L):len(m)+min(0,L)],e[max(0,-L):len(e)+min(0,-L)]; R[L*20]=float((z(a)*z(b)).mean())
    k=max(R,key=R.get); sp=e>-25; rows.append((n,k,R[k],R[0],100*np.percentile(m[sp],90),100*(m[sp]>.012).mean()))
for r in rows: print('%-10s Versatz %+4d ms  r %.2f (bei 0: %.2f)  Öffnung %4.1f  offen beim Sprechen %3.0f%%'%r)
