# Film dialogue: one file per sentence, each speaker with an own voice, levelled, joined per scene with timing.
# usage: film_tts.py gen <L|M> | film_tts.py join
import json,os,re,subprocess,sys,shutil
ROOT='/home/user/agent-video-toolkit'; P=f'{ROOT}/projects/mieter-kosten-2027'; O=f'{P}/audio/film'; SRC=f'{ROOT}/brands/alltag-klar/videos/mieter-kosten-2027/DREHBUCH-FILM.md'
REF={'N':("Meiner kam erst im Januar, viel zu spät! Danach darf er meistens nichts mehr nachfordern.",f'{ROOT}/brands/alltag-klar/assets/voice-nachbar-ref.wav'),
     'V':("Ach, Sie sind schon da. Ich wollte nur kurz nachsehen, ob alles in Ordnung ist. Das ist doch mein Haus!",f'{ROOT}/brands/alltag-klar/assets/voice-vermieter-ref.wav')}
M='Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
def lines():
    out=[]; sc=-1
    for l in open(SRC):
        if (m:=re.match(r'## (\d)\. ',l)): sc=int(m[1])
        elif l.startswith('## '): sc=-1
        elif sc>=0 and (m:=re.match(r'\| ([LNVR]) \| (.*?) \|',l)):
            buf=''
            for s in re.split(r'(?<=[.?!])\s+(?!(?:'+M+r')\b)(?=[A-ZÄÖÜ0-9])',m[2].strip()):
                buf=(buf+' '+s).strip()
                if len(buf.split())>=5: out.append((sc,m[1],buf)); buf=''
            if buf:
                if out and out[-1][0]==sc and out[-1][1]==m[1] and m[2].strip()!=buf and not m[2].strip().startswith(buf): out[-1]=(sc,m[1],out[-1][2]+' '+buf)
                else: out.append((sc,m[1],buf))
    cnt={}; r=[]
    for sc,w,s in out: i=cnt.get(sc,0); cnt[sc]=i+1; r.append((sc,i,'L' if w=='R' else w,s))
    return r
ZAHL={'3.273': 'dreitausendzweihundertdreiundsiebzig', '3.125': 'dreitausendeinhundertfünfundzwanzig', '2.435': 'zweitausendvierhundertfünfunddreißig', '1.655': 'eintausendsechshundertfünfundfünfzig', '950': 'neunhundertfünfzig', '780': 'siebenhundertachtzig', '705': 'siebenhundertfünf', '690': 'sechshundertneunzig', '645': 'sechshundertfünfundvierzig', '600': 'sechshundert', '345': 'dreihundertfünfundvierzig', '300': 'dreihundert', '148': 'einhundertachtundvierzig', '100': 'hundert', '60': 'sechzig', '48': 'achtundvierzig', '45': 'fünfundvierzig'}
def spoken(s):
    for k,v in ZAHL.items(): s=s.replace(k,v)
    return s
def path(sc,i): return f'{O}/sent/{sc:02d}_{i:03d}.mp3'
os.makedirs(f'{O}/sent',exist_ok=True); L=lines()
if sys.argv[1]=='list': [print(*x) for x in L]
if sys.argv[1]=='gen':
    w=sys.argv[2]
    for a in range(12):
        todo=[x for x in L if x[2]==w and not (os.path.exists(path(x[0],x[1])) and os.path.exists(path(x[0],x[1])[:-4]+'.txt') and open(path(x[0],x[1])[:-4]+'.txt').read()==w+'|'+x[3])]
        print(w,'offen',len(todo),flush=True)
        if not todo: break
        if w=='L':
            todo=todo[:8]  # larger batches ran into the endpoint's time limit
            t=f'{O}/_L'; shutil.rmtree(t,ignore_errors=True); os.makedirs(t)
            for x in todo: open(f'{t}/{x[0]:02d}_{x[1]:03d}.txt','w').write(spoken(x[3])+'\n')
            r=subprocess.run(['uv','run','tools/voiceover.py','--provider','qwen3','--brand','alltag-klar','--cloud','modal','--scene-dir',t,'--json'],cwd=ROOT,capture_output=True,text=True)
            if r.returncode: print(r.stdout[-300:],r.stderr[-300:],flush=True)
            for x in todo:
                f=f'{t}/{x[0]:02d}_{x[1]:03d}.mp3'
                if os.path.exists(f): shutil.move(f,path(x[0],x[1])); open(path(x[0],x[1])[:-4]+'.txt','w').write(w+'|'+x[3])
        else:
            for x in todo:
                o=path(x[0],x[1]); r=subprocess.run(['uv','run','tools/qwen3_tts.py','--cloud','modal','--language','german','--ref-audio',REF[w][1],'--ref-text',REF[w][0],'--text',spoken(x[3]),'--output',o,'--json'],cwd=ROOT,capture_output=True,text=True)
                if r.returncode==0 and os.path.exists(o): open(o[:-4]+'.txt','w').write(w+'|'+x[3])
                else: print('fehlt',x[:2],r.stdout[-150:],r.stderr[-150:],flush=True)
if sys.argv[1]=='join':
    pub=f'{P}/remotion/public/audio/film'; os.makedirs(pub,exist_ok=True); w_=f'{O}/_w'; os.makedirs(w_,exist_ok=True); all_={}
    dur=lambda f: float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    for sc in sorted({x[0] for x in L}):
        t=0.0; tm=[]; lst=f'{w_}/{sc}.txt'; X=[x for x in L if x[0]==sc]; prev=None
        with open(lst,'w') as F:
            for _,i,w,s in X:
                gap=0 if prev is None else (0.42 if prev!=w else 0.34); prev=w
                a=f'{w_}/{sc}_{i}.wav'
                subprocess.run(['ffmpeg','-y','-v','error','-i',path(sc,i),'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,atempo='+({'L':'0.95','V':'0.96'}.get(w,'1.0'))
                    +(',highpass=f=220,lowpass=f=4200' if w=='S' and (sc==3 or (sc==0 and 'Kontrolle' in s)) else ''),'-ar','44100','-ac','1','-c:a','pcm_s16le',a+'.a.wav'],check=True)
                m=subprocess.run(['ffmpeg','-i',a+'.a.wav','-af','silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.08,volumedetect','-f','null','-'],capture_output=True,text=True).stderr
                g=max(-10,min(14,-22-float([l for l in m.splitlines() if 'mean_volume' in l][-1].split('mean_volume:')[1].split()[0])))
                d0=dur(a+'.a.wav')
                subprocess.run(['ffmpeg','-y','-v','error','-i',a+'.a.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.95:level=disabled,afade=t=in:st=0:d=0.015,afade=t=out:st={max(0,d0-0.07):.3f}:d=0.07,adelay={int(gap*1000)}','-c:a','pcm_s16le',a],check=True)
                d1=dur(a); tm.append({'w':w,'text':s,'start':round(t+gap,2),'end':round(t+d1,2)}); t+=d1; F.write(f"file '{a}'\n")
        subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',lst,'-ar','44100','-ac','1','-b:a','160k',f'{pub}/{sc}.mp3'],check=True); all_[sc]=tm; print(sc,round(t,1),'s',flush=True)
    json.dump(all_,open(f'{pub}/timing.json','w'),ensure_ascii=False,indent=1)
