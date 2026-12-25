# Same cellar in every picture: the wooden door of Lena's talking shot also stands at the end of the corridor.
import numpy as np
from PIL import Image,ImageFilter,ImageOps,ImageDraw,ImageEnhance
U='/tmp/claude-0/s/057311950301/scratchpad/up/'; G='/home/user/agent-video-toolkit/projects/strom-2027/gemini/'; R='/home/user/agent-video-toolkit/projects/strom-2027/remotion/public/img/'
import onnxruntime as ort
rv=ort.InferenceSession('/tmp/claude-0/s/057311950301/scratchpad/bg/rvm_resnet50_fp32.onnx')
def matte(im):
    a=(np.asarray(im).astype('f4')/255).transpose(2,0,1)[None]; r=[np.zeros((1,1,1,1),'f4')]*4
    for _ in range(6): fg,p,*r=rv.run(None,dict(src=a,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4],'f4')))
    return fg[0].transpose(1,2,0),p[0,0]
door=Image.open(G+'s7_lena_keller.jpg').convert('RGB').crop((560,138,746,576))
_d=np.asarray(door).copy(); _d[290:,152:186]=_d[290:,118:152]; door=Image.fromarray(_d)  # Lena's sleeve covered this corner
def with_door(im,x,y,h,blur):
    w=round(h*door.width/door.height); d=ImageEnhance.Brightness(door.resize((w,h),Image.LANCZOS)).enhance(.86).filter(ImageFilter.GaussianBlur(blur)); m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rectangle((2,2,w-3,h-1),fill=255); m=m.filter(ImageFilter.GaussianBlur(1.2))
    o=im.copy(); sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).rectangle((x-7,y-5,x+w+7,y+h+3),fill=70); o=Image.composite(ImageEnhance.Brightness(o).enhance(.55),o,sh.filter(ImageFilter.GaussianBlur(7))); o.paste(d,(x,y),m); return o
z=Image.open(G+'s1_zaehler.jpg').convert('RGB'); fg,p=matte(z)
X,Y,H=1032,212,366
zd=with_door(z,X,Y,H,.9); a=np.asarray(zd).astype('f4')/255; o=fg*p[...,None]+a*(1-p[...,None]); z2=Image.fromarray((o.clip(0,1)*255).round().astype('uint8'))
# enlarge: the already sharpened picture everywhere, the door area from here
big=Image.open(U+'st_s1_zaehler.png').convert('RGB'); up=z2.resize(big.size,Image.LANCZOS); m=Image.new('L',z.size,0); ImageDraw.Draw(m).rectangle((X-22,Y-20,X+H*door.width//door.height+22,Y+H+12),fill=255); m=np.asarray(m.filter(ImageFilter.GaussianBlur(5)).resize(big.size)).astype('f4')/255; pb=np.asarray(Image.fromarray((p*255).astype('uint8')).resize(big.size,Image.LANCZOS)).astype('f4')/255
k=(m*(1-pb))[...,None]; Image.fromarray((np.asarray(up)*k+np.asarray(big)*(1-k)).round().astype('uint8')).resize((1920,1080),Image.LANCZOS).save(R+'zaehler.png')
room=ImageOps.mirror(with_door(ImageOps.mirror(Image.open(G+'raum_leer.png').convert('RGB')),X,Y,H,.9)); n=Image.open(G+'s6_nachbar_keller_alt.jpg').convert('RGB'); fg,p=matte(n)
bn=Image.open(U+'st_s6_nachbar_keller.png').convert('RGB'); W=bn.size; bg=np.asarray(room.resize(W,Image.LANCZOS).filter(ImageFilter.GaussianBlur(9))).astype('f4'); P=np.asarray(Image.fromarray((p*255).astype('uint8')).resize(W,Image.LANCZOS)).astype('f4')[...,None]/255
Image.fromarray((np.asarray(bn)*P+bg*(1-P)).clip(0,255).round().astype('uint8')).resize((1920,1080),Image.LANCZOS).save(R+'n6.png')
Image.open(U+'st_s4_haushalt.png').convert('RGB').crop((300,560,1740,1370)).resize((1920,1080),Image.LANCZOS).save(R+'wasserkocher.png')
