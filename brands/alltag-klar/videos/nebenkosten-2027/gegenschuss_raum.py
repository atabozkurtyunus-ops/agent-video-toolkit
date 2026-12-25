# Reverse angle, step 1: remove the person from a real clip frame (LaMa), so the room behind stays.
import numpy as np,torch,onnxruntime as ort
from PIL import Image,ImageFilter,ImageDraw
S='/tmp/claude-0/s/057311950301/scratchpad/bg/'; m=torch.jit.load(S+'big-lama.pt',map_location='cpu').eval(); seg=ort.InferenceSession(S+'u2net_human_seg.onnx')
def mask(im):
    a=np.asarray(im.resize((320,320))).astype('float32')/255; a=(a-[.485,.456,.406])/[.229,.224,.225]; y=seg.run(None,{seg.get_inputs()[0].name:a.transpose(2,0,1)[None].astype('float32')})[0][0,0]
    return Image.fromarray(((y-y.min())/(y.max()-y.min())*255).astype('uint8')).resize(im.size)
for f,polys in (('nk_a_briefkasten',[[(0,900),(420,980),(1080,900),(1080,1920),(0,1920)]]),('nk_e_verwaltung',[[(0,900),(1080,880),(1080,1920),(0,1920)]])):
    im=Image.open(S+f'f_{f}.png').convert('RGB'); M=mask(im).point(lambda v:255*(v>60)).filter(ImageFilter.MaxFilter(61)); d=ImageDraw.Draw(M)
    im=im.crop((0,0,1080,1208)); M=M.crop((0,0,1080,1208)); w,h=720,808; i=im.resize((w,h)); k=M.resize((w,h)).point(lambda v:255*(v>100))
    a=torch.from_numpy(np.asarray(i).astype('float32')/255).permute(2,0,1)[None]; b=torch.from_numpy((np.asarray(k)>0).astype('float32'))[None,None]
    P=lambda t:torch.nn.functional.pad(t,(0,(8-w%8)%8,0,(8-h%8)%8),mode='reflect')
    with torch.no_grad(): o=m(P(a),P(b))[0,:,:h,:w].permute(1,2,0).numpy()
    Image.fromarray((o*255).clip(0,255).astype('uint8')).resize((1080,1212)).save(S+f'clean_{f}.png')
