import re,json,math,subprocess,glob,os
s=open('src/filmShots.ts').read(); q=s[s.index('export const SHOTS'):s.index('// Faces stay')]; t=json.load(open('public/audio/film/timing.json')); h={0:24,7:165}
D={os.path.basename(f)[:-4]:float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f])) for f in glob.glob('public/lena/*.mp4')}
bad=0
for n in range(8):
    b=re.search(rf"\n  {n}: \[(.*)\],",q)[1]; L=re.findall(r"\[([\d.]+), '(\w+)'(?:, '(\w+)')?(?:, ([\d.]+))?\]",b)
    ln=(math.ceil(t[str(n)][-1]['end']*30)+h.get(n,14))/30
    for i,(a,c,k,st) in enumerate(L):
        T=lambda x:0 if x==0 else (t[str(n)][-1]['end']+.6 if x>=len(t[str(n)]) else t[str(n)][int(x)]['start']+(x%1)*(t[str(n)][int(x)]['end']-t[str(n)][int(x)]['start'])); a=float(a); a0=T(a); e=T(float(L[i+1][0])) if i+1<len(L) else ln
        av=min(D[c],D.get(k,99) if k and len(k)>5 else 99)-0.1-float(st or 0); r=av/(e-a0)
        if r<0.98: bad+=1; print(n,a,c,k,st,'braucht %.1f hat %.1f Tempo %.2f'%(e-a0,av,r))
print('zu langsam:',bad)
