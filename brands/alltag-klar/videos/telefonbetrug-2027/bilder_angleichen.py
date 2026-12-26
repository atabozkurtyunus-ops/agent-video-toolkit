# Matches the living-room pictures to the earlier films: neighbour's skin less red, hair whiter, blurred shoulders in the right colour.
import cv2,numpy as np,os
G='projects/telefonbetrug-2027/gemini/'; O='projects/telefonbetrug-2027/remotion/public/img/'; os.makedirs(O,exist_ok=True)
def ell(s,c,ax,a=0,b=18):
    m=np.zeros(s[:2],np.float32); cv2.ellipse(m,c,ax,a,0,360,1,-1); return cv2.GaussianBlur(m,(0,0),b)
def poly(s,p,b=5):
    m=np.zeros(s[:2],np.float32); cv2.fillPoly(m,[np.array(p,np.int32)],1); return cv2.GaussianBlur(m,(0,0),b)
def man(n,face,hair):
    im=cv2.imread(G+n+'.png'); lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,a,b=cv2.split(lab)
    skin=ell(im.shape,*face)*np.clip((a-6)/6,0,1); hi=np.clip((a-14)/10,0,1)
    a2=a-skin*(1.5+6*hi); b2=b-skin*1.0; L2=L+skin*1.5
    chroma=np.sqrt(a*a+b*b); h=ell(im.shape,*hair)*np.clip((13-chroma)/6,0,1)*np.clip((L-35)/20,0,1)
    L2=L2+h*np.minimum(9,(97-L2)*.35); a2-=h*a2*.4; b2-=h*b2*.35
    return np.clip(cv2.cvtColor(cv2.merge([L2,a2,b2]).astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255)
def tint(im,m,ab,dl=0):
    lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,a,b=cv2.split(lab); m=np.clip(m,0,1)
    return np.clip(cv2.cvtColor(cv2.merge([L+m*dl,a*(1-m)+ab[0]*m,b*(1-m)+ab[1]*m]).astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255)
x=man('t2_nachbar_gespraech',((670,330),(175,255),-8),((620,200),(230,180),0)); H,W=x.shape[:2]
x=tint(x,poly(x.shape,[(1478,H),(1520,885),(1600,765),(1655,665),(W+40,620),(W+40,H+40),(1478,H+40)],7),(26,17),-7); cv2.imwrite(O+'wn.png',x)
cv2.imwrite(O+'schock.png',man('t1_nachbar_schock',((625,370),(170,240),-5),((590,220),(220,170),0)).astype(np.uint8))
l=cv2.imread(G+'t3_lena_wohnzimmer.png').astype(np.float32); H,W=l.shape[:2]
cv2.imwrite(O+'wl.png',tint(l,poly(l.shape,[(0,320),(25,400),(90,560),(150,720),(205,860),(225,H),(0,H)],7),(12,20),-8))
