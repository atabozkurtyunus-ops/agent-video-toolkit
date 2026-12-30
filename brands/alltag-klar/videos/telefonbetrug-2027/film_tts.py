# Film dialogue: one file per sentence, each speaker with an own voice, levelled, joined per scene with timing.
# usage: film_tts.py gen <L|N> | film_tts.py join
import json,os,re,subprocess,sys,shutil
ROOT='/home/user/agent-video-toolkit'; P=f'{ROOT}/projects/telefonbetrug-2027'; O=f'{P}/audio/film'; SRC=f'{ROOT}/brands/alltag-klar/videos/telefonbetrug-2027/DREHBUCH-FILM.md'
# N keeps his voice from the earlier films. P and T: designed voices, picked by the user on 30.12.2026. T is slowed down on request.
REF={'N':("Meiner kam erst im Januar, viel zu spät! Danach darf er meistens nichts mehr nachfordern.",f'{ROOT}/brands/alltag-klar/assets/voice-nachbar-ref.wav'),
     'P':("Hier spricht die Polizei. Ihre Tochter hatte einen schweren Unfall. Bitte bleiben Sie am Apparat und hören Sie mir genau zu.",f'{ROOT}/brands/alltag-klar/assets/voice-anrufer-ref.wav'),
     'T':("Hallo Papa, ich bin bei der Arbeit. Ist etwas passiert? Mir geht es gut, mach dir keine Sorgen.",f'{ROOT}/brands/alltag-klar/assets/voice-tochter-ref.wav')}
M='Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
def lines():
    out=[]; sc=-1
    for l in open(SRC):
        if (m:=re.match(r'## (\d)\. ',l)): sc=int(m[1])
        elif l.startswith('## '): sc=-1
        elif sc>=0 and (m:=re.match(r'\| ([LNPT]) \| (.*?) \|',l)):
            for s in re.split(r'(?<=[.?!])\s+(?!(?:'+M+r')\b)(?=[A-ZÄÖÜ0-9])',m[2].strip()): out.append((sc,m[1],s))
    cnt={}; r=[]
    for sc,w,s in out: i=cnt.get(sc,0); cnt[sc]=i+1; r.append((sc,i,w,s))
    return r
spoken=lambda s:s.replace('110','eins eins null').replace('4a','vier a').replace('vor 1953','vor neunzehnhundertdreiundfünfzig').replace('bis 2033','bis zweitausenddreiunddreißig').replace('i-Kfz-App','I-Ka-Eff-Zett-App').replace('25 Euro 50','fünfundzwanzig Euro fünfzig').replace('26 Euro 50','sechsundzwanzig Euro fünfzig').replace('6 Euro 50','sechs Euro fünfzig')
def path(sc,i): return f'{O}/sent/{sc:02d}_{i:03d}.mp3'
os.makedirs(f'{O}/sent',exist_ok=True); L=lines()
if sys.argv[1]=='list': [print(*x) for x in L]
if sys.argv[1]=='gen':
    w=sys.argv[2]
    for a in range(14):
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
                subprocess.run(['ffmpeg','-y','-v','error','-i',path(sc,i),'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,atempo='+({'L':'0.95','P':'0.94','T':'0.84'}.get(w,'1.0'))+(',highpass=f=300,lowpass=f=3400' if w in 'PT' else '')  # caller voices come out of the phone
               ,'-ar','44100','-ac','1','-c:a','pcm_s16le',a+'.a.wav'],check=True)
                m=subprocess.run(['ffmpeg','-i',a+'.a.wav','-af','silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.08,volumedetect','-f','null','-'],capture_output=True,text=True).stderr
                g=max(-10,min(14,-22-float([l for l in m.splitlines() if 'mean_volume' in l][-1].split('mean_volume:')[1].split()[0])))
                d0=dur(a+'.a.wav')
                subprocess.run(['ffmpeg','-y','-v','error','-i',a+'.a.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.95:level=disabled,afade=t=in:st=0:d=0.015,afade=t=out:st={max(0,d0-0.07):.3f}:d=0.07,adelay={int(gap*1000)}','-c:a','pcm_s16le',a],check=True)
                d1=dur(a); tm.append({'w':w,'text':s,'start':round(t+gap,2),'end':round(t+d1,2)}); t+=d1; F.write(f"file '{a}'\n")
        subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',lst,'-ar','44100','-ac','1','-b:a','160k',f'{pub}/{sc}.mp3'],check=True); all_[sc]=tm; print(sc,round(t,1),'s',flush=True)
    json.dump(all_,open(f'{pub}/timing.json','w'),ensure_ascii=False,indent=1)
