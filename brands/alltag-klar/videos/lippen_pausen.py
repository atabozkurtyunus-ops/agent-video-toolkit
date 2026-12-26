# Closes the mouth of a lip-synced clip wherever the voice is silent (free, local). SoulX sometimes leaves it open in pauses.
# A closed-mouth frame of the same clip is aligned to each silent frame and faded in around the mouth.
# GANZ=1 closes the mouth in the whole clip: the speaker becomes a listener for reverse shots.
# usage: lippen_pausen.py <clips> <wav folder> <mouth json: per clip and frame [opening, width, x, y, face height]> <out>
import cv2,json,numpy as np,wave,sys,os,subprocess
C,WV,J,O=sys.argv[1:5]; A=json.load(open(J)); os.makedirs(O,exist_ok=True); only=sys.argv[5:]
def quiet(f):
    w=wave.open(f); sr=w.getframerate(); x=np.frombuffer(w.readframes(10**9),'<i2').astype(float).reshape(-1,w.getnchannels()).mean(1); h=sr//50
    e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); e=20*np.log10(e/np.percentile(e,95)+1e-4); return np.convolve(e,np.ones(3)/3,'same')<-30
for n in sorted(A):
    if only and n not in only: continue
    c=cv2.VideoCapture(f'{C}/{n}.mp4'); F=[]
    while True:
        k,i=c.read()
        if not k: break
        F.append(i)
    HH,WW=F[0].shape[:2]; fh=[x[4] for x in A[n] if x and len(x)>4]; k=(sorted(fh)[len(fh)//2]/300 if fh else 1); K=lambda *a:tuple(int(round(b*k)) for b in a)
    v=[(x or [9,0,0,0]) for x in A[n]]; op=np.array([x[0]*100 for x in v]); q=quiet(f'{WV}/{n}.wav'); s=np.array([bool(q[min(len(q)-1,int(i*2))]) for i in range(len(F))]); W=np.zeros(len(F)); i=0; hit=0
    while i<len(F):
        if not s[i]: i+=1; continue
        j=i
        while j<len(F) and s[j]: j+=1
        last=j>=len(F)-1
        if op[i:j].max()>1.6 and j-i>=4:
            hit+=1
            for t in range(i,j): W[t]=min(1,(t-i+1)/4,1 if last else (j-t)/3)
        i=j
    if os.environ.get('GANZ'): W[:]=1; hit=1
    if not hit: continue
    g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]; cl=[t for t in range(len(F)) if op[t]<.35]
    for t in np.nonzero(W)[0]:
        x,y=int(v[t][2]),int(v[t][3]); X0,Y0,X1,Y1=max(0,x-K(150)[0]),max(0,y-K(170)[0]),min(WW,x+K(150)[0]),min(HH,y+K(130)[0]); best=None
        for d in sorted(cl,key=lambda d:(abs(v[d][2]-x)+abs(v[d][3]-y))+abs(d-t)*.05)[:3]:
            M=np.float32([[1,0,v[d][2]-x],[0,1,v[d][3]-y]]); m=np.full((HH,WW),255,np.uint8); cv2.ellipse(m,(int(v[d][2]),int(v[d][3])+K(22)[0]),K(78,72),0,0,360,0,-1)
            T=M.copy(); T[0,2]+=M[0,0]*X0; T[1,2]+=Y0
            try: r,T=cv2.findTransformECC(g[t][Y0:Y1,X0:X1],g[d],T,cv2.MOTION_AFFINE,(3,40,1e-4),m,5)
            except cv2.error: continue
            if best is None or r>best[0]: best=(r,d,T)
        if best is None or best[0]<float(os.environ.get('MIN',.9)): print(n,t,'nicht passend',best and round(best[0],2)); continue
        p=cv2.warpAffine(F[best[1]],best[2],(X1-X0,Y1-Y0),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); a=F[t][Y0:Y1,X0:X1].astype(np.float32)
        m=np.zeros(a.shape[:2],np.float32); cv2.ellipse(m,(x-X0,y-Y0+K(16)[0]),K(58,52),0,0,360,1,-1); ring=cv2.dilate(m,np.ones((25,25)))-m
        p+=((a-p)*ring[...,None]).sum((0,1))/ring.sum(); m=cv2.GaussianBlur(m,(0,0),max(3,9*k))[...,None]*W[t]; F[t][Y0:Y1,X0:X1]=np.clip(a*(1-m)+p*m,0,255).astype(np.uint8)
    pr=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{WW}x{HH}','-r','25','-i','-','-c:v','libx264','-preset','fast','-crf','10','-pix_fmt','yuv420p',f'{O}/{n}.mp4'],stdin=subprocess.PIPE); [pr.stdin.write(f.tobytes()) for f in F]; pr.stdin.close(); pr.wait(); print(n,hit,'Pausen',int((W>0).sum()),'Bilder',flush=True)
