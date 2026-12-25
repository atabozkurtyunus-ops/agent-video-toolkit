# Lena without her background: 1140x1080 colour + alpha as raw npz, one clip per call
import sys,subprocess,numpy as np,onnxruntime as ort
n,src,vf,fps=sys.argv[1:5]; W,H=1140,1080
o=ort.SessionOptions(); o.intra_op_num_threads=1
s=ort.InferenceSession('bg/rvm_mobilenetv3_fp32.onnx' if len(sys.argv)<6 else 'bg/rvm_resnet50_fp32.onnx',o)
r=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
v=np.frombuffer(r,np.uint8).reshape(-1,H,W,3); rec=[np.zeros((1,1,1,1),'f4')]*4; dr=np.array([.4],'f4')
def step(f):
    global rec
    a=(f.astype('f4')/255).transpose(2,0,1)[None]; fg,p,*rec=s.run(None,dict(src=a,r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=dr)); return fg,p
for _ in range(4): step(v[0])
w=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',fps,'-i','-','-c:v','ffv1','-pix_fmt','bgra',f'matte/{n}.mkv'],stdin=subprocess.PIPE)
for f in v:
    fg,p=step(f); w.stdin.write((np.concatenate([fg[0],p[0]]).transpose(1,2,0).clip(0,1)*255).round().astype('uint8').tobytes())
w.stdin.close(); w.wait(); print(n,len(v))
