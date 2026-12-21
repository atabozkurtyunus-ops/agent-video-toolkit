# Tone per sentence: median F0, F0 range (p90-p10), words per second. Flags sentences far from the video's norm.
import glob, math, statistics, parselmouth, sys, os, json
S=sys.argv[1]; rows=[]
for d in sorted(glob.glob(S+'/0*')):
    for m in sorted(glob.glob(d+'/[0-9]*.mp3')):
        snd=parselmouth.Sound(m); p=snd.to_pitch(time_step=0.01,pitch_floor=120,pitch_ceiling=450)
        f=sorted(v for v in p.selected_array['frequency'] if v>0)
        if len(f)<15: continue
        st=lambda x:12*math.log2(x/100)
        med=st(f[len(f)//2]); rng=st(f[int(len(f)*.9)])-st(f[int(len(f)*.1)])
        txt=open(m[:-4]+'.txt').read().strip(); wps=len(txt.split())/snd.duration
        rows.append(dict(id=d[-2:]+'/'+m[-7:-4],med=med,rng=rng,wps=wps,q=txt.endswith('?'),t=txt))
M=statistics.median([r['med'] for r in rows]); R=statistics.median([r['rng'] for r in rows]); W=statistics.median([r['wps'] for r in rows])
print(f'Norm: Tonhöhe {M:.1f} st, Spannweite {R:.1f} st, {W:.2f} Wörter/s')
out=[]
for r in rows:
    score=abs(r['med']-M)/2.0+abs(r['rng']-R)/3.0+abs(r['wps']-W)/0.6
    if r['q']: score*=0.5
    out.append((score,r))
out.sort(key=lambda x:-x[0])
for s,r in out[:int(sys.argv[2]) if len(sys.argv)>2 else 15]:
    print(f"{r['id']} score {s:.1f} | Ton {r['med']-M:+.1f} Spanne {r['rng']-R:+.1f} Tempo {r['wps']-W:+.2f} | {r['t'][:60]}")
json.dump([r['id'] for s,r in out if s>=2.2 and not r['q']],open('/tmp/claude-0/s/057311950301/scratchpad/tone_bad.json','w'))
