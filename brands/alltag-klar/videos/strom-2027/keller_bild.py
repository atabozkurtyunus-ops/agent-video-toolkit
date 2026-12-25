# Neighbour in the cellar: own cut-out in front of the cleaned, mirrored room with the German meter cabinet.
import numpy as np,torch,onnxruntime as ort
from PIL import Image,ImageFilter,ImageOps
G='/home/user/agent-video-toolkit/projects/strom-2027/gemini/'; B='/tmp/claude-0/s/057311950301/scratchpad/bg/'
torch.set_num_threads(2)
rv=ort.InferenceSession(B+'rvm_resnet50_fp32.onnx')
def matte(im):
    a=(np.asarray(im).astype('f4')/255).transpose(2,0,1)[None]; r=[np.zeros((1,1,1,1),'f4')]*4
    for _ in range(6): fg,p,*r=rv.run(None,dict(src=a,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4],'f4')))
    return fg[0].transpose(1,2,0),p[0,0]
z=Image.open(G+'s1_zaehler.jpg').convert('RGB'); _,p=matte(z)
M=Image.fromarray((p*255).astype('uint8')).point(lambda v:255*(v>20)).filter(ImageFilter.MaxFilter(25))
W,H=z.size; w,h=W//8*8,H//8*8; m=torch.jit.load(B+'big-lama.pt',map_location='cpu').eval()
i=torch.from_numpy(np.asarray(z.crop((0,0,w,h))).astype('f4')/255).permute(2,0,1)[None]; k=torch.from_numpy((np.asarray(M.crop((0,0,w,h)))>0).astype('f4'))[None,None]
with torch.no_grad(): o=m(i,k)[0].permute(1,2,0).numpy()
room=ImageOps.mirror(Image.fromarray((o*255).clip(0,255).astype('uint8')).resize((W,H)))
room.save(G+'raum_leer.png')
n=Image.open(G+'s6_nachbar_keller_alt.jpg').convert('RGB'); fg,p=matte(n)
bg=np.asarray(room.filter(ImageFilter.GaussianBlur(4.5))).astype('f4')/255
c=fg*p[...,None]+bg*(1-p[...,None]); Image.fromarray((c.clip(0,1)*255).round().astype('uint8')).save(G+'s6_nachbar_keller.png')
