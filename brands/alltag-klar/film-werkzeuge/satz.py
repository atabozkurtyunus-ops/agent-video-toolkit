# satz.py <film> <mp4> <out.jpg>: one frame per spoken line, to compare picture and sentence
import sys,subprocess as sp,glob,os
from frames import info
from concurrent.futures import ThreadPoolExecutor as P
n,F,o_=sys.argv[1:4];T,O,S,t=info(n);J=[];d=f'l_{n}';os.makedirs(d,exist_ok=True)
for k in sorted(T,key=int):
  o,l=O[int(k)]
  for i,x in enumerate(T[k]):J.append((f'{d}/{k}_{i:02d}.jpg',(o+l)/30+(x['start']+x['end'])/2))
list(P(6).map(lambda j:sp.run(['ffmpeg','-nostdin','-y','-v','error','-ss',f'{j[1]:.2f}','-i',F,'-frames:v','1','-vf','scale=400:-2',j[0]],check=True),J))
sp.run(['montage']+[j[0] for j in J]+['-tile','9x','-geometry','270x152+2+2',o_],check=True);print(len(J),round(t/30,1))
