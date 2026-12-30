# srt + scene start times for the YouTube chapters
import json,sys;sys.path.insert(0,'.')
from frames import info
D={'rente':'rente-arbeiten','telefonbetrug':'telefonbetrug','vermieter':'vermieter-schluessel'}
f=lambda s:f"{int(s//3600):02d}:{int(s//60%60):02d}:{int(s%60):02d},{int(round(s%1*1000))%1000:03d}"
for n,d in D.items():
    T,O,S,tot=info(n);i=0;out=[]
    for k in sorted(T,key=int):
        o,l=O[int(k)]
        for x in T[k]: i+=1;b=(o+l)/30;out.append(f"{i}\n{f(b+x['start'])} --> {f(b+x['end'])}\n{x['text']}\n")
    open(f'/home/user/agent-video-toolkit/brands/alltag-klar/videos/{d}-2027/untertitel_de.srt','w').write('\n'.join(out))
    print(n,round(tot/30),{k:f'{int(o/30)//60}:{int(o/30)%60:02d}' for k,(o,l) in O.items()})
    z=lambda sc,i:(lambda s:f'{int(s)//60}:{int(s)%60:02d}')((O[sc][0]+O[sc][1])/30+T[str(sc)][i]['start'])
    P={'rente':[(2,3),(3,1),(3,11),(3,14),(4,1),(5,4),(5,7)],'telefonbetrug':[(4,6),(5,4),(5,8),(6,4),(6,9)],'vermieter':[(3,2),(3,6),(3,14),(4,4)]}[n]
    print('   ',{f'{a}-{b}':z(a,b)+' '+T[str(a)][b]['text'][:40] for a,b in P})
