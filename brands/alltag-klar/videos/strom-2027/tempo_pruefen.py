# Checks every shot of the film: clip long enough (no slow motion), lip-synced clips cover their line, clip not repeated too often.
import re,json,math,subprocess,glob,os,sys,collections
s=open('src/filmShots.ts').read(); q=s[s.index('export const SHOTS'):s.index('export const CROP')]; t=json.load(open('public/audio/film/timing.json')); h={0:63,6:165}
D={f[len('public/lena/'):-4]:float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f])) for f in glob.glob('public/lena/**/*.mp4',recursive=True)}
D.update({'sync/'+k[5:]:v for k,v in list(D.items()) if k.startswith('wide/s')}); bad=0; use=collections.defaultdict(list); off=0; st_=[]
own=lambda c:int(c.split('_')[1])
for n in range(7):
    b=re.search(rf"\n  {n}: \[(.*)\],",q)[1]; L=[(float(a),c,k,z) for a,c,k,z in re.findall(r"\[([\d.]+), '([\w/]+)'(?:, '([\w/]+)')?(?:, ([\d.]+))?\]",b)]
    tt=t[str(n)]; ln=math.ceil(tt[-1]['end']*30)+h.get(n,14)
    def T(x): return 0 if x==0 else tt[-1]['end']+.6 if x>=len(tt) else tt[int(x)]['start']+(x%1)*(tt[int(x)]['end']-tt[int(x)]['start'])
    def cut(i):
        if i>=len(L): return ln/30
        a,c,k,_=L[i]; y=[z for z in(c,k) if z.startswith('sync/')]; return max(0,T(a)-(4/30 if y and own(y[0])==a else 0))
    for i,(a,c,k,z) in enumerate(L):
        A,E=cut(i),cut(i+1); st_.append(f"{off+int((A+E)/2*30)} {n}_{a:05.2f}")
        for y in [c]+([k] if len(k)>5 else []):
            use[y].append(f'{n}.{a:g}')
            if y.startswith('img/'): continue
            if y.startswith('sync/'):
                if E-(max(0,tt[own(y)]['start']-.12))>D[y]+.25: bad+=1; print(n,a,y,'endet zu frueh')
            else:
                r=(D.get(y,5)-0.1-float(z or 0))/(E-A)
                if r<0.98: bad+=1; print(n,a,y,z,'braucht %.1f, Tempo %.2f'%(E-A,r))
    off+=ln
print('zu langsam:',bad)
print({k:v for k,v in sorted(use.items(),key=lambda x:-len(x[1])) if len(v)>2 and not k.startswith('sync/')})
if len(sys.argv)>1: open(sys.argv[1],'w').write('frame name\n'+'\n'.join(st_)+'\n')
