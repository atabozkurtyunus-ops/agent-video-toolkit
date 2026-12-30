# flick.py <film> <old> <new> sc,a,b [sc,a,b ...] : re-render only these line ranges and splice them in, then set the sound to -14 LUFS
import sys,subprocess as sp,json
from frames import info,at
n,old,new=sys.argv[1:4];T,O,S,tot=info(n);D=f'/home/user/agent-video-toolkit/projects/{n}-2027/remotion/';B=f'/tmp/claude-0/s/057311950301/scratchpad/bau/b_{n}'
R=[]
for x in sys.argv[4:]:
    sc,a,b=x.split(',');sc=int(sc);q=len(T[str(sc)]);e=(O[sc+1][0] if sc+1 in O else tot) if float(b)>=q else at(T,O,sc,float(b));R.append((at(T,O,sc,float(a)),e-1))
R.sort();print(R)
for i,(a,b) in enumerate(R): sp.run(['npx','remotion','render',B,'Film',f'out/f{i}.mp4',f'--frames={a}-{b}','--muted','--concurrency=4','--crf=17','--log=error'],cwd=D,check=True,stdin=sp.DEVNULL)
m=len(R);f=f'[0:v]split={m+1}'+''.join(f'[m{i}]' for i in range(m+1))+';';pos=0;lab=''
for i,(a,b) in enumerate(R):
    f+=f'[m{i}]trim=start_frame={pos}:end_frame={a},setpts=PTS-STARTPTS[p{i}];[{i+1}:v]setpts=PTS-STARTPTS[q{i}];';lab+=f'[p{i}][q{i}]';pos=b+1
f+=f'[m{m}]trim=start_frame={pos},setpts=PTS-STARTPTS[p{m}];{lab}[p{m}]concat=n={2*m+1}:v=1:a=0[w]'
o=D+'out/';src=o+f'{n}-film-{old}.mp4';dst=o+f'{n}-film-{new}.mp4'
e=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',src,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(e[e.rindex('I:'):].split()[1]);g=-14-I;print('LUFS',I)
sp.run(['ffmpeg','-nostdin','-y','-v','error','-i',src]+sum([['-i',o+f'f{i}.mp4'] for i in range(m)],[])+['-filter_complex',f+f';[0:a]volume={g:.2f}dB,alimiter=limit=0.78:attack=2:release=50:level=disabled[s]','-map','[w]','-map','[s]','-r','30','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',dst],check=True)
sp.run(['ffmpeg','-nostdin','-y','-v','error','-i',dst,'-vf','scale=1280:-2','-c:v','libx264','-preset','veryfast','-crf','25','-c:a','aac','-b:a','128k','-movflags','+faststart',dst[:-4]+'-izle.mp4'],check=True);print('fertig')
