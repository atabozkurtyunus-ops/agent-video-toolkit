import whisper, glob, os, re, json, difflib, sys
m = whisper.load_model('small')
def norm(s):
    s = s.lower().replace('€', ' euro ').replace('%', ' prozent ')
    s = re.sub(r'(\d)\.(\d{3})', r'\1\2', s); s = re.sub(r'[^\wäöüß ]', ' ', s)
    return ' '.join(s.split())
out = []
for d in sorted(glob.glob(sys.argv[1] + '/*')):
    if not os.path.isdir(d): continue
    for f in sorted(glob.glob(d + '/[0-9]*.mp3')):
        ref = open(f[:-4] + '.txt').read().strip()
        hyp = m.transcribe(f, language='de', fp16=False, temperature=0)['text'].strip()
        r = difflib.SequenceMatcher(None, norm(ref), norm(hyp)).ratio()
        out.append({'id': f'{os.path.basename(d)}/{os.path.basename(f)[:3]}', 'r': round(r, 2), 'ref': ref, 'hyp': hyp})
        print(f"{out[-1]['id']} {r:.2f}", flush=True)
json.dump(out, open('/tmp/claude-0/s/057311950301/scratchpad/asr.json', 'w'), ensure_ascii=False, indent=1)
print('FERTIG')
