# Sentence-level TTS per chapter, retry failures, concat with gaps, write timing json.
import json, os, re, subprocess, sys, shutil
ROOT = '/home/user/agent-video-toolkit'
P = f'{ROOT}/projects/alltag-2027-januar/audio'
OUT = f'{ROOT}/projects/alltag-2027-januar/remotion/public/audio'
GAP = 0.35
SPOKEN = {}
NUM = {'2.500': 'zweitausendfünfhundert', '3.539': 'dreitausendfünfhundertneununddreißig', '6.375': 'sechstausenddreihundertfünfundsiebzig', '1.100': 'eintausendeinhundert', '3.000': 'dreitausend', 'EUDI-Wallet': 'E-U-D-I-Wallet', 'Steuer-ID': 'Steuer-Identifikationsnummer'}
def spoken(s):
    for k, v in NUM.items(): s = s.replace(k, v)
    return s
def dur(f):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]).decode())
os.makedirs(f'{P}/sent', exist_ok=True)
for scene in sorted(os.listdir(f'{P}/scenes')):
    if not scene.endswith('.txt'): continue
    n = scene[:-4]
    text = open(f'{P}/scenes/{scene}').read().strip()
    M='Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?!(?:'+M+r')\b)(?=[A-ZÄÖÜ0-9„])', text) if s.strip()]
    d = f'{P}/sent/{n}'; os.makedirs(d, exist_ok=True)
    for i, s in enumerate(sents):
        tf = f'{d}/{i:03d}.txt'
        if os.path.exists(tf) and open(tf).read().strip() != spoken(s):  # text at this index changed: drop the old take
            for ext in ('.mp3', '.json'):
                if os.path.exists(tf[:-4] + ext): os.remove(tf[:-4] + ext)
        open(tf, 'w').write(spoken(s) + '\n')
    for attempt in range(5):
        todo = [f for f in sorted(os.listdir(d)) if f[0].isdigit() and f.endswith('.txt') and not os.path.exists(f'{d}/{f[:-4]}.mp3')]
        if attempt == 0: print(n, 'neu zu sprechen:', len(todo), 'von', len(sents), flush=True)
        if not todo: break
        tmp = f'{d}/_todo'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        for f in todo: shutil.copy(f'{d}/{f}', tmp)
        r = subprocess.run(['uv','run','tools/voiceover.py','--provider','qwen3','--brand','alltag-klar','--cloud','modal','--scene-dir',tmp,'--json'], cwd=ROOT, capture_output=True, text=True)
        try:
            res = json.loads(r.stdout)
            for sc in res['scenes']:
                if sc.get('success'):
                    b = os.path.basename(sc['output']); shutil.move(sc['output'], f'{d}/{b}')
                    json.dump(sc, open(f'{d}/{b[:-4]}.json','w'))
                else: print(n, 'fail', os.path.basename(sc['script']), sc.get('error','')[:80], flush=True)
        except Exception as e: print(n, 'parse error', e, r.stderr[-300:], flush=True)
    mp3s = sorted(f for f in os.listdir(d) if f[0].isdigit() and f.endswith('.mp3'))
    if len(mp3s) != len(sents): print(n, 'MISSING', len(sents)-len(mp3s), flush=True); continue
    timing, t, inputs = [], 0.0, []
    silence = f'{d}/_gap.wav'
    subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(GAP),'-c:a','pcm_s16le',silence])
    lst = f'{d}/_list.txt'
    with open(lst,'w') as L:
        for i, m in enumerate(mp3s):
            w = f'{d}/_{m[:-4]}.wav'
            subprocess.run(['ffmpeg','-y','-v','error','-i',f'{d}/{m}','-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse','-ar','44100','-ac','1','-c:a','pcm_s16le',w], check=True)
            m = subprocess.run(['ffmpeg','-i',w,'-af','ebur128','-f','null','-'], capture_output=True, text=True).stderr
            I = float([l for l in m.splitlines() if l.strip().startswith('I:')][-1].split()[1])
            g = max(-6.0, min(12.0, -24.0 - I))  # every sentence at the same level, so no line drops away
            w2 = w[:-4] + '_n.wav'
            subprocess.run(['ffmpeg','-y','-v','error','-i',w,'-af',f'volume={g:.2f}dB,alimiter=limit=0.95:level=disabled','-c:a','pcm_s16le',w2], check=True)
            os.replace(w2, w)
            d0 = dur(w)  # soft edges: a hard cut into digital silence is heard as a click
            subprocess.run(['ffmpeg','-y','-v','error','-i',w,'-af',f'afade=t=in:st=0:d=0.015,afade=t=out:st={max(0, d0-0.07):.3f}:d=0.07,apad=pad_dur=0.04','-c:a','pcm_s16le',w2], check=True)
            os.replace(w2, w)
            dd = dur(w)
            timing.append({'text': sents[i], 'start': round(t,2), 'end': round(t+dd,2)})
            t += dd + GAP
            L.write(f"file '{w}'\nfile '{silence}'\n")
    out = f'{OUT}/{n}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',lst,'-ar','44100','-ac','1','-b:a','128k',out], check=True)
    json.dump(timing, open(f'{OUT}/{n}-timing.json','w'), ensure_ascii=False, indent=1)
    words = len(text.split()); D = dur(out)
    print(n, f'ok {len(sents)} Sätze, {D:.1f}s {words/D*60:.0f} wpm', flush=True)
print('ALLE FERTIG', flush=True)
