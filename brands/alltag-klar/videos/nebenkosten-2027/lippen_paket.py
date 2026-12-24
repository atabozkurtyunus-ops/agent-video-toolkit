import json,subprocess,csv
S='/tmp/claude-0/s/057311950301/scratchpad/sync'; t=json.load(open('public/audio/film/timing.json'))
# name: clip, second, crop top share, size, mirrored
IMG={ 'B1':('nk_u_beraterin_neu',2.75,.36,0),'B2':('nk_u_beraterin_neu',1.75,.36,0),'LB':('nk_w_lena_buero',.5,.36,1),'LT':('nk_x_lena_treppe',2.0,.38,0),
 'V':('nk_r_vermieter_telefon',.25,.4,0),'LP':('nk_q_lena_telefon',.75,.34,0),'LK':('arme',1.0,.34,0)}
for n,(c,s,y,m) in IMG.items():
    h=1031
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(s),'-i',f'public/lena/{c}.mp4','-frames:v','1','-vf',f'crop=1080:{h}:0:{round((1920-h)*y)}'+(',hflip' if m else ''),f'{S}/bild/{n}.png'],check=True)
# calm neighbour, mirrored so he looks right at Lena; name: second, crop width, x, y
for n,(sec,w,x,y) in {'N1':(.5,800,160,350),'N2':(2.0,704,200,410),'N3':(4.6,800,160,350)}.items():
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(sec),'-i','public/lena/nk_z_nachbar_ruhig.mp4','-frames:v','1','-vf',f'crop={w}:{round(w*672/704)}:{x}:{y},hflip',f'{S}/bild/{n}.png'],check=True)
# closer second framings, so one speaker does not always look the same
for n,(src,w,x,y) in {'B2':('B2',820,110,70),'LP2':('LP',820,170,0)}.items():
    q=f'{S}/bild/{src}.png'; subprocess.run(['ffmpeg','-y','-v','error','-i',q,'-vf',f'crop={w}:{round(w*672/704)}:{x}:{y}',f'{S}/bild/_t.png'],check=True); subprocess.run(['mv',f'{S}/bild/_t.png',f'{S}/bild/{n}.png'],check=True)
T=[(1,7,8,'N1'),(1,9,10,'LT'),(1,11,11,'N2'),(1,12,12,'N1'),(1,13,13,'LT'),(1,14,16,'N3'),(1,17,19,'LK'),(2,9,9,'V'),(2,10,11,'LP'),(3,0,0,'LP'),(3,1,2,'V'),(3,3,6,'LP'),(3,7,7,'V'),(3,8,10,'LP2'),(3,11,11,'V'),
 (4,3,7,'B1'),(4,8,9,'LB'),(4,10,13,'B2'),(4,14,14,'LB'),(5,0,0,'LB'),(5,1,3,'B1'),(5,4,4,'LB'),(5,5,8,'B2'),(6,4,4,'N3'),(6,7,10,'N1')]
tot=0; rows=[]
for sc,a,b,im in T:
    s=t[str(sc)][a]['start']; e=t[str(sc)][b]['end']; n=f's{sc}_{a:02d}_{im}'; w,h=(704,672)
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(max(0,s-.12)),'-to',str(e+.3),'-i',f'public/audio/film/{sc}.mp3','-ar','16000','-ac','1',f'{S}/ton/{n}.wav'],check=True)
    rows.append([n,f'bild/{im}.png',f'ton/{n}.wav',w,h,round(e-s+.42,2),' '.join(x['text'] for x in t[str(sc)][a:b+1])]); tot+=e-s+.42
csv.writer(open(f'{S}/liste.csv','w')).writerows([['name','bild','ton','breite','hoehe','sekunden','text']]+rows); print(len(T),'Einstellungen',round(tot,1),'s, etwa $%.2f reine Rechenzeit'%(tot*.0024))
