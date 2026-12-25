import sys,numpy as np,torch
from PIL import Image
from spandrel import ModelLoader
torch.set_num_threads(4); m=ModelLoader('cpu').load_from_file('up/x2.pth').eval()
for f in sys.argv[1:]:
    a=torch.from_numpy(np.asarray(Image.open(f).convert('RGB')).copy()).permute(2,0,1)[None].float()/255
    with torch.inference_mode(): o=m(a)
    Image.fromarray((o.clamp(0,1)[0].permute(1,2,0).numpy()*255).round().astype('uint8')).save(f.replace('gifneu/','gifneu/u_')); print(f,flush=True)
