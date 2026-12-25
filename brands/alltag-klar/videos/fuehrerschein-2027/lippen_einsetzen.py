# Puts the 640x640 lip-sync faces back into the full-frame pictures (soft edge, colour matched), full HD, 25 fps.
# usage: einsetzen.py <folder with the clips>
import sys,csv,subprocess,os,re
from concurrent.futures import ThreadPoolExecutor as P
H=os.path.dirname(os.path.abspath(__file__)); src=sys.argv[1]; R='/home/user/agent-video-toolkit/projects/fuehrerschein-2027/remotion/public'
SQ=eval(re.search(r'SQ=(\{.*?\})',open(H+'/'+('lippen_paket.py' if os.path.exists(H+'/lippen_paket.py') else 'mksync2.py')).read())[1]); os.makedirs(R+'/lena/sync',exist_ok=True); os.makedirs(R+'/lena_bg/sync',exist_ok=True)
def one(n):
    k=n.split('_')[2]; f,x,y,q=SQ[k]; W,HH=(1080,1030) if k=='LP' else (1920,1080); e=q//12
    # no soft edge where the square touches the border of the picture
    L=f'if(lt(X,{e}),X/{e},1)' if x>0 else '1'; Ri=f'if(gt(X,{q-e}),({q}-X)/{e},1)' if x+q<W else '1'; T=f'if(lt(Y,{e}),Y/{e},1)' if y>0 else '1'; B=f'if(gt(Y,{q-e}),({q}-Y)/{e},1)' if y+q<HH else '1'
    m=f'{R}/img/_mask_{k}.png'
    if not os.path.exists(m): subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i',f'color=black:s={q}x{q}','-frames:v','1','-vf',f"format=gray,geq=lum='255*{L}*{Ri}*{T}*{B}'",m],check=True)
    d=subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=duration','-select_streams','v','-of','csv=p=0',f'{src}/{n}.mp4'],text=True).strip()
    end='scale=1408:1344' if k=='LP' else ('hflip' if k=='LT' else 'null')
    o=f'{R}/lena/sync/{n}.mp4' if k=='LP' else f'{R}/lena/wide/{n}.mp4'
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'{src}/{n}.mp4','-loop','1','-i',f'{R}/{f}','-loop','1','-i',m,'-filter_complex',f'[0:v]scale={q}:{q}:flags=lanczos,unsharp=5:5:0.5,format=yuv444p[a];[2:v]format=gray[m];[a][m]alphamerge[c];[1:v]format=yuv444p[b];[b][c]overlay={x}:{y}:shortest=1,{end},format=yuv420p','-t',d,'-r','25','-an','-c:v','libx264','-preset','fast','-crf','14','-g','12',o],check=True)
    if k=='LP': subprocess.run(['ffmpeg','-y','-v','error','-i',o,'-vf','scale=240:-2,gblur=sigma=6,eq=brightness=-0.06','-c:v','libx264','-crf','14','-g','12',f'{R}/lena_bg/sync/{n}.mp4'],check=True)
    return n
names=[f[:-4] for f in sorted(os.listdir(src)) if f.endswith('.mp4')]
for k in {n.split('_')[2] for n in names}: one(next(n for n in names if n.split('_')[2]==k))
print(len(list(P(4).map(one,names))),'eingesetzt')
