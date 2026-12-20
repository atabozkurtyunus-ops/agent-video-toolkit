# Re-voice sentences whose pitch stands out from their neighbours: 4 takes, keep the one closest to the neighbours
# with a falling end.
import sys, os, json, shutil, subprocess, math, statistics, parselmouth
ROOT='/home/user/agent-video-toolkit'; S=f'{ROOT}/projects/alltag-2027-januar/audio/sent'
src=open(f'{ROOT}/brands/alltag-klar/videos/was-aendert-sich-2027/tools/pitch.py').read().split('rows = []')[0]; ns={}; exec(src, ns); end_rise=ns['end_rise']
def med(m):
    f=[v for v in parselmouth.Sound(m).to_pitch(time_step=0.01,pitch_floor=120,pitch_ceiling=450).selected_array['frequency'] if v>0]
    return 12*math.log2(statistics.median(f)/100) if len(f)>=10 else None
for t in sys.argv[1:]:
    ch,i=t.split('/'); n=int(i); txt=open(f'{S}/{ch}/{i}.txt').read()
    nb=[med(f'{S}/{ch}/{j:03d}.mp3') for j in (n-1,n+1) if os.path.exists(f'{S}/{ch}/{j:03d}.mp3')]
    target=statistics.mean([x for x in nb if x is not None])
    d=f'{ROOT}/projects/alltag-2027-januar/audio/redo/nb_{ch}_{i}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for k in range(4): open(f'{d}/{k:03d}.txt','w').write(txt)
    r=subprocess.run(['uv','run','tools/voiceover.py','--provider','qwen3','--brand','alltag-klar','--cloud','modal','--scene-dir',d,'--json'],cwd=ROOT,capture_output=True,text=True)
    cands=[(f'{S}/{ch}/{i}.mp3',None)]+[(sc['output'],sc) for sc in json.loads(r.stdout)['scenes'] if sc.get('success')]
    best=None
    for path,sc in cands:
        m=med(path); e=end_rise(path)
        if m is None: continue
        if e is not None and e>1.0 and not txt.strip().endswith('?'): continue
        dist=abs(m-target)
        if best is None or dist<best[0]: best=(dist,path,sc)
        print(t,os.path.basename(path) if sc else 'alt',f'{m-target:+.1f}',None if e is None else round(e,1),flush=True)
    if best and best[2]:
        shutil.copy(f'{S}/{ch}/{i}.mp3',f'{d}/orig.mp3'); shutil.copy(best[1],f'{S}/{ch}/{i}.mp3'); json.dump(best[2],open(f'{S}/{ch}/{i}.json','w'))
        print(t,'ERSETZT',flush=True)
    else: print(t,'BEHALTEN',flush=True)
