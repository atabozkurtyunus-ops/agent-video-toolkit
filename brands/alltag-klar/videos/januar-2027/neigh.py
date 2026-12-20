import glob, math, statistics, parselmouth, sys
S=sys.argv[1]
for d in sorted(glob.glob(S+'/0*')):
    rows=[]
    for m in sorted(glob.glob(d+'/[0-9]*.mp3')):
        p=parselmouth.Sound(m).to_pitch(time_step=0.01,pitch_floor=120,pitch_ceiling=450)
        f=[v for v in p.selected_array['frequency'] if v>0]
        if len(f)<10: continue
        rows.append((m[-7:-4], 12*math.log2(statistics.median(f)/100)))
    med=statistics.median(r[1] for r in rows)
    for i,(n,v) in enumerate(rows):
        nb=[rows[j][1] for j in (i-1,i+1) if 0<=j<len(rows)]
        dev=v-statistics.mean(nb)
        if abs(v-med)>2.0 and abs(dev)>2.0: print(d[-2:]+'/'+n, f'{v-med:+.1f} st vs Kapitel, {dev:+.1f} vs Nachbarn')
print('done')
