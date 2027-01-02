# worte.py <film> ... : start time of every spoken word (Whisper, aligned to the script) -> public/audio/film/worte.json
import json,re,sys,difflib
import torch;torch.set_num_threads(4)
import whisper
m=whisper.load_model('small');R='/home/user/agent-video-toolkit/projects/'
n=lambda s:re.sub(r'[^a-zäöüß0-9]','',s.lower())
for film in sys.argv[1:]:
    P=f'{R}{film}-2027/remotion/public/audio/film/';T=json.load(open(P+'timing.json'));out={};hit=tot=0
    for sc,X in T.items():
        W=[w for s in m.transcribe(f'{P}{sc}.mp3',language='de',fp16=False,temperature=0,word_timestamps=True)['segments'] for w in s['words']]
        rows=[]
        for x in X:
            words=x['text'].split();L=[max(2,len(n(w))) for w in words];d=x['end']-x['start'];tot+=len(words)
            pos=[x['start']+d*sum(L[:i])/sum(L) for i in range(len(L))]          # estimate by length
            H=[w for w in W if x['start']-.25<=(w['start']+w['end'])/2<=x['end']+.25]
            got={}
            for b in difflib.SequenceMatcher(None,[n(w) for w in words],[n(w['word']) for w in H],False).get_matching_blocks():
                for k in range(b.size): got[b.a+k]=max(x['start'],min(x['end']-.05,H[b.b+k]['start']))
            hit+=len(got)
            if got:                                                               # fill gaps between known words
                K=sorted(got)
                for i in range(len(words)):
                    if i in got: continue
                    a=max([k for k in K if k<i],default=None);b=min([k for k in K if k>i],default=None)
                    t0,p0=(got[a],pos[a]) if a is not None else (x['start'],pos[0]);t1,p1=(got[b],pos[b]) if b is not None else (x['end'],x['end'])
                    pos[i]=t0+(t1-t0)*(pos[i]-p0)/max(.01,p1-p0)
                for k,v in got.items(): pos[k]=v
            pos[0]=x['start']
            for i in range(1,len(pos)): pos[i]=max(pos[i],pos[i-1]+.04)
            rows.append([round(p,2) for p in pos])
        out[sc]=rows
    json.dump(out,open(P+'worte.json','w'));print(film,f'{hit}/{tot} Worte erkannt',flush=True)
