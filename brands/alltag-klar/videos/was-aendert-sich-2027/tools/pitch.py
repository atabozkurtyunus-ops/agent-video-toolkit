# Satz-Ende messen: steigt die Tonhöhe am Ende eines Aussagesatzes wie bei einer Frage?
# Vergleicht den Median-F0 der letzten 0,35 s stimmhafter Sprache mit dem Median des Satzes davor (in Halbtönen).
import sys, glob, os, json, math
import parselmouth
def end_rise(path):
    snd = parselmouth.Sound(path)
    p = snd.to_pitch(time_step=0.01, pitch_floor=120, pitch_ceiling=450)
    f = [(t, v) for t, v in zip(p.xs(), p.selected_array['frequency']) if v > 0]
    if len(f) < 20: return None
    tend = f[-1][0]
    tail = sorted(v for t, v in f if t >= tend - 0.35)
    body = sorted(v for t, v in f if t < tend - 0.35)
    if len(tail) < 5 or len(body) < 5: return None
    med = lambda a: a[len(a)//2]
    return 12 * math.log2(med(tail) / med(body))
rows = []
for d in sorted(glob.glob(sys.argv[1] + '/*')):
    for m in sorted(glob.glob(d + '/[0-9]*.mp3')):
        txt = open(m[:-4] + '.txt').read().strip()
        r = end_rise(m)
        rows.append((os.path.basename(d), os.path.basename(m)[:3], r, txt))
th = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
bad = [x for x in rows if x[2] is not None and x[2] > th and not x[3].endswith('?')]
print(f'{len(rows)} Sätze gemessen, {len(bad)} Aussagesätze steigen am Ende um mehr als {th} Halbtöne')
for c, i, r, t in bad: print(f'  {c}/{i} +{r:.1f} st  {t}')
json.dump([x[:3] for x in bad], open('/tmp/claude-0/s/057311950301/scratchpad/pitch_bad.json', 'w'))
