# Word times per chapter (whisper), for zooms that land on the spoken word. Usage: words.py <public/audio dir>
import whisper, glob, json, sys, re
m = whisper.load_model('small')
for f in sorted(glob.glob(sys.argv[1] + '/[0-9][0-9].mp3')):
    r = m.transcribe(f, language='de', fp16=False, temperature=0, word_timestamps=True)
    w = [{'w': x['word'].strip(), 't': round(float(x['start']), 2)} for s in r['segments'] for x in s['words']]
    json.dump(w, open(f[:-4] + '-words.json', 'w'), ensure_ascii=False); print(f[-6:], len(w))
