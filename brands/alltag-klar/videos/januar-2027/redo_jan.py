# Re-voice rising sentences: 4 takes each, keep the one whose end falls most (and is not much quieter).
import sys, os, json, shutil, subprocess, glob, importlib.util
ROOT='/home/user/agent-video-toolkit'; S=f'{ROOT}/projects/alltag-2027-januar/audio/sent'
spec=importlib.util.spec_from_file_location('p', f'{ROOT}/brands/alltag-klar/videos/was-aendert-sich-2027/tools/pitch.py')
src=open(spec.origin).read().split('rows = []')[0]; ns={}; exec(src, ns); end_rise=ns['end_rise']
targets=sys.argv[1:]  # like 01/008
R=f'{ROOT}/projects/alltag-2027-januar/audio/redo'
for t in targets:
    ch,i=t.split('/'); txt=open(f'{S}/{ch}/{i}.txt').read()
    d=f'{R}/{ch}_{i}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for k in range(4): open(f'{d}/{k:03d}.txt','w').write(txt)
    r=subprocess.run(['uv','run','tools/voiceover.py','--provider','qwen3','--brand','alltag-klar','--cloud','modal','--scene-dir',d,'--json'],cwd=ROOT,capture_output=True,text=True)
    res=json.loads(r.stdout)
    best=None
    for sc in res['scenes']:
        if not sc.get('success'): continue
        v=end_rise(sc['output']); print(t,os.path.basename(sc['output']),None if v is None else round(v,1),flush=True)
        if v is not None and (best is None or v<best[0]): best=(v,sc)
    orig=end_rise(f'{S}/{ch}/{i}.mp3')
    if best and best[0] < min(orig, 1.0):
        shutil.copy(f'{S}/{ch}/{i}.mp3', f'{d}/orig.mp3')
        shutil.copy(best[1]['output'], f'{S}/{ch}/{i}.mp3'); json.dump(best[1], open(f'{S}/{ch}/{i}.json','w'))
        print(t,'ERSETZT',round(orig,1),'->',round(best[0],1),flush=True)
    else: print(t,'BEHALTEN',orig, best and best[0],flush=True)
