# Lip sync package of the electricity film: 640x640 face squares cut from the full-frame pictures; einsetzen.py puts them back.
import json,subprocess,csv,os
R='/home/user/agent-video-toolkit/projects/strom-2027/remotion/public'; S='/tmp/claude-0/s/057311950301/scratchpad/sync3'
os.makedirs(S+'/bild',exist_ok=True); os.makedirs(S+'/ton',exist_ok=True); t=json.load(open(R+'/audio/film/timing.json'))
SQ={'N':('img/n6.png',180,0,900),'L':('img/l7.png',910,40,940),'B':('img/b8.png',300,0,900),'LB':('img/lb.png',760,60,900),'NT':('img/n1.png',440,0,1000),'LT':('img/l1_gespiegelt.png',280,30,900),'NB':('img/nb.png',240,0,720)}
for n,(f,x,y,q) in SQ.items(): subprocess.run(['ffmpeg','-y','-v','error','-i',f'{R}/{f}','-vf',f'crop={q}:{q}:{x}:{y},scale=640:640:flags=lanczos',f'{S}/bild/{n}.png'],check=True)
T=[(0,2,2,'N'),(0,3,3,'B'),(1,2,3,'N'),(1,4,4,'L'),(1,5,6,'N'),(1,7,7,'L'),(1,8,8,'N'),(1,10,10,'L'),(1,11,11,'N'),(1,12,12,'L'),(3,1,2,'B'),(3,3,3,'LB'),(3,4,5,'B'),(3,6,6,'LB'),(3,7,8,'B'),(3,10,10,'LB'),(3,11,11,'B'),(3,12,12,'LB'),(3,13,14,'B'),(3,15,15,'LB'),(3,16,17,'B'),(3,18,18,'LB'),(4,0,0,'LB'),(4,1,1,'B'),(4,3,4,'B'),(4,5,5,'LB'),(4,6,6,'B'),(4,7,7,'LB'),(4,9,9,'B'),(5,0,0,'NT'),(5,1,2,'LT'),(5,3,3,'NB'),(5,4,4,'LT'),(5,5,5,'NT'),(5,6,7,'LT'),(5,8,8,'NT')]
tot=0; rows=[]
for sc,a,b,im in T:
    s=t[str(sc)][a]['start']; e=t[str(sc)][b]['end']; n=f's{sc}_{a:02d}_{im}'
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(max(0,s-.12)),'-to',str(e+.3),'-i',f'{R}/audio/film/{sc}.mp3','-ar','16000','-ac','1',f'{S}/ton/{n}.wav'],check=True)
    d=e+.3-max(0,s-.12); rows.append([n,f'bild/{im}.png',f'ton/{n}.wav',640,640,round(d,2),' '.join(x['text'] for x in t[str(sc)][a:b+1])]); tot+=d
csv.writer(open(f'{S}/liste.csv','w')).writerows([['name','bild','ton','breite','hoehe','sekunden','text']]+rows); print(len(T),'Einstellungen',round(tot,1),'s')
