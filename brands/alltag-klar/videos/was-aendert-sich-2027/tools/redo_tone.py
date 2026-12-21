# Re-voice sentences whose tone stands out: 4 takes, keep the one closest to the video's norm
# (median pitch, pitch range, tempo) with a falling end for statements.
import sys, os, json, shutil, subprocess, math, statistics, glob, parselmouth
ROOT='/home/user/agent-video-toolkit'; PRJ=sys.argv[1]; S=f'{ROOT}/projects/{PRJ}/audio/sent'
src=open(f'{ROOT}/brands/alltag-klar/videos/was-aendert-sich-2027/tools/pitch.py').read().split('rows = []')[0]; ns={}; exec(src, ns); end_rise=ns['end_rise']
def feat(m, txt):
    snd=parselmouth.Sound(m); p=snd.to_pitch(time_step=0.01,pitch_floor=120,pitch_ceiling=450)
    f=sorted(v for v in p.selected_array['frequency'] if v>0)
    if len(f)<15: return None
    st=lambda x:12*math.log2(x/100)
    return st(f[len(f)//2]), st(f[int(len(f)*.9)])-st(f[int(len(f)*.1)]), len(txt.split())/snd.duration
allf=[feat(m,open(m[:-4]+'.txt').read()) for m in sorted(glob.glob(S+'/0*/[0-9]*.mp3'))]
allf=[x for x in allf if x]
M=statistics.median(x[0] for x in allf); R=statistics.median(x[1] for x in allf); W=statistics.median(x[2] for x in allf)
score=lambda x: abs(x[0]-M)/2.0+abs(x[1]-R)/3.0+abs(x[2]-W)/0.6
for t in sys.argv[2:]:
    ch,i=t.split('/'); txt=open(f'{S}/{ch}/{i}.txt').read(); q=txt.strip().endswith('?')
    d=f'{ROOT}/projects/{PRJ}/audio/redo/tone_{ch}_{i}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for k in range(4): open(f'{d}/{k:03d}.txt','w').write(txt)
    r=subprocess.run(['uv','run','tools/voiceover.py','--provider','qwen3','--brand','alltag-klar','--cloud','modal','--scene-dir',d,'--json'],cwd=ROOT,capture_output=True,text=True)
    try: scs=[sc for sc in json.loads(r.stdout)['scenes'] if sc.get('success')]
    except Exception: scs=[]
    cands=[(f'{S}/{ch}/{i}.mp3',None)]+[(sc['output'],sc) for sc in scs]
    best=None
    for path,sc in cands:
        x=feat(path,txt); e=end_rise(path)
        if x is None: continue
        if not q and e is not None and e>1.0: continue
        s=score(x)
        if best is None or s<best[0]: best=(s,path,sc)
    s0=score(feat(f'{S}/{ch}/{i}.mp3',txt))
    if best and best[2]:
        shutil.copy(f'{S}/{ch}/{i}.mp3',f'{d}/orig.mp3'); shutil.copy(best[1],f'{S}/{ch}/{i}.mp3'); json.dump(best[2],open(f'{S}/{ch}/{i}.json','w'))
        print(t,f'ERSETZT {s0:.1f} -> {best[0]:.1f}',flush=True)
    else: print(t,f'BEHALTEN {s0:.1f}',flush=True)
