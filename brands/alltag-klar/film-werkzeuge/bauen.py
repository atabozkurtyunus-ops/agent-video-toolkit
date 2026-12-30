import json,os,shutil,subprocess,glob,concurrent.futures as cf
R='/home/user/agent-video-toolkit/projects/';B='/tmp/claude-0/s/057311950301/scratchpad/'
V=[R+f'{n}-2027/remotion/public/' for n in ('strom','nebenkosten','fuehrerschein')]
jobs=[]
def find(rel):
    for v in V:
        if os.path.exists(v+rel): return v+rel
for n in ['rente','telefonbetrug','vermieter']:
    P=R+f'{n}-2027/remotion/';Q=P+'public/'
    for d in ('src','out','public/lena/wide','public/lena_bg','public/img','public/music'): os.makedirs(P+d,exist_ok=True)
    for f in ('package.json','remotion.config.ts','tsconfig.json'): shutil.copy(R+'strom-2027/remotion/'+f,P)
    if not os.path.lexists(P+'node_modules'): os.symlink(os.path.realpath(R+'strom-2027/remotion/node_modules'),P+'node_modules')
    for f in ('index.ts',): shutil.copy(R+'strom-2027/remotion/src/'+f,P+'src/')
    shutil.copy(B+'bau/Film.tsx',P+'src/');shutil.copy(B+f'bau/{n}/filmShots.ts',P+'src/')
    shutil.copy(R+'strom-2027/remotion/public/music/bed.mp3',Q+'music/');shutil.copy(find('img/kueche_leer.png'),Q+'img/')
    for w in ('ring','klingel','besetzt'): shutil.copy(B+f'bau/{w}.wav',Q+'audio/')
    for c,k in json.load(open(B+f'bau/{n}/used.json')):
        if c.startswith('img/'):
            if not os.path.exists(Q+c+'.png'):
                s=find(c+'.png') or (R+f'telefonbetrug-2027/remotion/public/{c}.png' if os.path.exists(R+f'telefonbetrug-2027/remotion/public/{c}.png') else None)
                if s: shutil.copy(s,Q+c+'.png')
                else: pass
        elif c.startswith('px_') or k in ('w','z'):
            o=Q+f'lena/wide/{c}.mp4'
            if os.path.exists(o): continue
            s=find(f'lena/wide/{c}.mp4');x=B+f'pix3/v/{c[3:]}.mp4'
            if s: shutil.copy(s,o)
            elif os.path.exists(x): jobs.append(['ffmpeg','-y','-v','error','-t','7.5','-i',x,'-an','-vf','scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',o])
            else: print(n,'fehlt',c)
        else:
            for d in ('lena','lena_bg'):
                s=find(f'{d}/{c}.mp4')
                if s: shutil.copy(s,Q+d+'/')
                else: print(n,'fehlt',d,c)
with cf.ThreadPoolExecutor(3) as e: list(e.map(lambda j:subprocess.run(j,check=True),jobs))
