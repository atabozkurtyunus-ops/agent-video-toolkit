import sys,glob,os,numpy as np,torch
from PIL import Image
from spandrel import ModelLoader
torch.set_num_threads(4); G='/home/user/agent-video-toolkit/projects/fuehrerschein-2027/gemini/'
m=ModelLoader('cpu').load_from_file('up/x2.pth').eval()
for f in sorted(glob.glob(G+'fs_*.jpg')):
    o='up/'+os.path.basename(f)[:-4]+'.png'
    if os.path.exists(o): continue
    a=torch.from_numpy(np.asarray(Image.open(f).convert('RGB')).copy()).permute(2,0,1)[None].float()/255; _,_,H,W=a.shape; out=torch.zeros(1,3,H*2,W*2); T,p=252,12
    with torch.inference_mode():
        for y in range(0,H,T):
            for x in range(0,W,T):
                y0,x0,y1,x1=max(0,y-p),max(0,x-p),min(H,y+T+p),min(W,x+T+p); y0-=y0%2;x0-=x0%2
                r=m(a[:,:,y0:y1,x0:x1]); ye,xe=min(H,y+T),min(W,x+T)
                out[:,:,y*2:ye*2,x*2:xe*2]=r[:,:,(y-y0)*2:(ye-y0)*2,(x-x0)*2:(xe-x0)*2]
    # half model, half plain enlargement: keeps skin natural
    pl=torch.nn.functional.interpolate(a,scale_factor=2,mode='bicubic'); Image.fromarray(((out*.65+pl*.35).clamp(0,1)[0].permute(1,2,0).numpy()*255).round().astype('uint8')).save(o); print(o,flush=True)
