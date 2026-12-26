# Free placeholder voices for a preview (Piper, runs on this machine). Never for the published film.
import subprocess,sys,wave,os
from piper import PiperVoice
S='/tmp/claude-0/s/057311950301/scratchpad/piper/'; R='/home/user/agent-video-toolkit/'
v={k:PiperVoice.load(f'{S}{n}/{n}.onnx') for k,n in (('L','de-kerstin-low'),('N','de-thorsten-low'),('P','de-karlsson-low'),('T','de-eva_k-x-low'))}
import unicodedata
def fix(x):
    old=x.phonemize; x.phonemize=lambda t:[list(unicodedata.normalize('NFC',''.join(q))) for q in old(t)]
for x in v.values(): fix(x)
o=R+'projects/telefonbetrug-2027/audio/film/sent'; os.makedirs(o,exist_ok=True)
for l in subprocess.check_output(['python3',R+'brands/alltag-klar/videos/telefonbetrug-2027/film_tts.py','list'],text=True).splitlines():
    sc,i,w,t=l.split(' ',3); f=f'{o}/{int(sc):02d}_{int(i):03d}'
    with wave.open(f+'.wav','wb') as h: v[w].synthesize_wav(t.replace('110','eins eins null'),h)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f+'.wav',f+'.mp3'],check=True)
