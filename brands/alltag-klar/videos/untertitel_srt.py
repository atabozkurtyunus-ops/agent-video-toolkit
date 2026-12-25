import json,math,sys
for p,last,o in (('fuehrerschein-2027',6,'fuehrerschein'),('nebenkosten-2027',7,'nebenkosten')):
    t=json.load(open(f'projects/{p}/remotion/public/audio/film/timing.json')); f=0; n=0; out=[]
    T=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s%1*1000)%1000)
    for k in t:
        X=t[k]
        for i,x in enumerate(X):
            n+=1; a=f/30+x['start']; e=f/30+min(x['end']+.25,X[i+1]['start'] if i+1<len(X) else 1e9); out.append(f"{n}\n{T(a)} --> {T(e)}\n{x['text']}\n")
        f+=math.ceil(X[-1]['end']*30)+({0:24,last:165}.get(int(k),14))
    open(f'/tmp/claude-0/s/057311950301/scratchpad/upload/{o}/untertitel_de.srt','w').write('\n'.join(out)); print(o,n,'Zeilen, Ende',f/30)
