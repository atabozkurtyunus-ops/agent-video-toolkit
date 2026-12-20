# Splits VOICEOVER-SCRIPT.md into chapter texts and writes placeholder timing + silent audio
# (until the real voice exists). Same sentence splitter as the TTS runner.
import re,json,os,subprocess
s=open('brands/alltag-klar/videos/januar-2027/VOICEOVER-SCRIPT.md').read()
P='projects/alltag-2027-januar'
os.makedirs(f'{P}/audio/scenes',exist_ok=True); os.makedirs(f'{P}/remotion/public/audio',exist_ok=True)
M='Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
for n,block in enumerate(re.split(r'\n## ',s)[1:]):
    paras=[p.strip() for p in block.split('\n\n')[1:] if p.strip() and not p.startswith('Bild:')]
    text=' '.join(paras)
    open(f'{P}/audio/scenes/{n:02d}.txt','w').write(text+'\n')
    sents=[x.strip() for x in re.split(r'(?<=[.?!])\s+(?!(?:'+M+r')\b)(?=[A-ZÄÖÜ0-9„])', text) if x.strip()]
    t=0; tm=[]
    for x in sents:
        d=max(1.0,len(x.split())*0.38); tm.append({'text':x,'start':round(t,3),'end':round(t+d,3)}); t+=d+0.35
    json.dump(tm,open(f'{P}/remotion/public/audio/{n:02d}-timing.json','w'),ensure_ascii=False,indent=1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t',str(round(t,2)),'-c:a','libmp3lame','-b:a','64k',f'{P}/remotion/public/audio/{n:02d}.mp3'])
    print(f'{n:02d}: {len(sents)} Sätze, ~{t:.0f}s')
