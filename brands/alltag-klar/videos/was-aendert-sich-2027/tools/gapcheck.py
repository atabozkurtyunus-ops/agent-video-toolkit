# For every sentence boundary: peak in the gap of the voice track and of the final mix; loudness per sentence.
import json, subprocess, numpy as np, sys, math
P=sys.argv[1]; FINAL=sys.argv[2]; N=int(sys.argv[3])
def load(f, start=None, dur=None):
    cmd=['ffmpeg','-v','error']+(['-ss',str(start)] if start is not None else [])+['-i',f]+(['-t',str(dur)] if dur else [])+['-ac','1','-ar','48000','-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,dtype=np.float32)
db=lambda x: 20*math.log10(max(x,1e-9))
FPS=30; T=[json.load(open(f'{P}/remotion/public/audio/{n:02d}-timing.json')) for n in range(N)]
off=0; loud=[]; issues=[]
mix=load(FINAL)
for n in range(N):
    v=load(f'{P}/remotion/public/audio/{n:02d}.mp3')
    for i,s in enumerate(T[n]):
        a=v[int(s['start']*48000):int(s['end']*48000)]
        if len(a): loud.append((n,i,db(np.sqrt(np.mean(a**2))),s['text'][:50]))
        if i+1<len(T[n]):
            g0,g1=s['end'],T[n][i+1]['start']
            gv=v[int(g0*48000):int(g1*48000)]
            gm=mix[int((off+g0)*48000):int((off+g1)*48000)]
            # high-frequency transient energy: diff signal
            pv=db(np.max(np.abs(np.diff(gv)))) if len(gv)>2 else -120
            pm=db(np.max(np.abs(np.diff(gm)))) if len(gm)>2 else -120
            issues.append((pm,pv,n,i,round(off+g0,2)))
    off+=math.ceil(T[n][-1]['end']*FPS)/FPS+(165 if n==N-1 else 12)/FPS
issues.sort(reverse=True)
print('Lauteste Sprünge in den Pausen (Mix dB, Stimme dB, Kapitel/Satz, Zeit):')
for x in issues[:12]: print(f'  mix {x[0]:6.1f}  stimme {x[1]:6.1f}  {x[2]}/{x[3]:02d}  {int(x[4]//60)}:{x[4]%60:05.2f}')
L=np.array([x[2] for x in loud]); med=np.median(L)
print(f'RMS pro Satz: Median {med:.1f} dB, Spanne {L.min()-med:+.1f} .. {L.max()-med:+.1f}')
for x in sorted(loud,key=lambda x:abs(x[2]-med),reverse=True)[:10]: print(f'  {x[0]}/{x[1]:02d} {x[2]-med:+.1f} dB | {x[3]}')
