# Lip sync package of the licence film: 640x640 face squares cut from the full-frame pictures; einsetzen.py puts them back.
import json,subprocess,csv,os
R='/home/user/agent-video-toolkit/projects/fuehrerschein-2027/remotion/public'; S='/tmp/claude-0/s/057311950301/scratchpad/sync2'
os.makedirs(S+'/bild',exist_ok=True); os.makedirs(S+'/ton',exist_ok=True); t=json.load(open(R+'/audio/film/timing.json'))
SQ={'N':('img/n1.png',440,0,1000),'NH':('img/n5.png',460,0,680),'S':('img/s4.png',290,0,960),'LA':('img/l4.png',870,0,860),'LT':('img/l1_gespiegelt.png',280,30,900),'LP':('img/lp.png',28,0,1024)}
subprocess.run(['ffmpeg','-y','-v','error','-ss','0.75','-i',R+'/lena/nk_q_ruhig.mp4','-frames:v','1','-vf','crop=1080:1030:0:302',R+'/img/lp.png'],check=True)
for n,(f,x,y,q) in SQ.items(): subprocess.run(['ffmpeg','-y','-v','error','-i',f'{R}/{f}','-vf',f'crop={q}:{q}:{x}:{y},scale=640:640:flags=lanczos',f'{S}/bild/{n}.png'],check=True)
T=[(1,2,3,'N'),(1,4,4,'LT'),(1,5,6,'N'),(1,7,8,'LT'),(1,9,10,'N'),(3,2,2,'LP'),(3,7,7,'LP'),(4,0,0,'S'),(4,1,1,'LA'),(4,2,2,'S'),(4,3,3,'LA'),(4,4,4,'S'),(4,6,7,'S'),(4,8,8,'LA'),(4,9,9,'S'),(4,11,11,'LA'),(4,12,12,'S'),(4,13,13,'LA'),(4,14,14,'S'),(5,0,0,'NH'),(5,1,1,'LT'),(5,2,5,'NH'),(5,6,6,'LT'),(5,7,8,'NH')]
tot=0; rows=[]
for sc,a,b,im in T:
    s=t[str(sc)][a]['start']; e=t[str(sc)][b]['end']; n=f's{sc}_{a:02d}_{im}'
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(max(0,s-.12)),'-to',str(e+.3),'-i',f'{R}/audio/film/{sc}.mp3','-ar','16000','-ac','1',f'{S}/ton/{n}.wav'],check=True)
    d=e+.3-max(0,s-.12); rows.append([n,f'bild/{im}.png',f'ton/{n}.wav',640,640,round(d,2),' '.join(x['text'] for x in t[str(sc)][a:b+1])]); tot+=d
csv.writer(open(f'{S}/liste.csv','w')).writerows([['name','bild','ton','breite','hoehe','sekunden','text']]+rows); print(len(T),'Einstellungen',round(tot,1),'s')
