from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2]
audio,sr=sf.read(p/'video/public/audio/master.wav',dtype='float32')
data=json.loads((p/'video/src/data.json').read_text())
# Three seconds of action before the original question; the remainder of the narration is unchanged.
lead=5.2; intro=np.zeros(int(sr*lead),dtype='float32')
# Subtle deterministic foley: latch, door and small ice clink. It ends before speech.
def sound(at,dur,signal):
 n=int(sr*dur); t=np.arange(n)/sr; i=int(sr*at); intro[i:i+n]+=signal(t).astype('float32')
sound(.78,.09,lambda t:.075*np.exp(-t*45)*(np.sin(2*np.pi*620*t)+.35*np.sin(2*np.pi*1130*t)))
sound(.87,.60,lambda t:.026*np.sin(2*np.pi*(105*t+18*t*t))*np.sin(np.pi*t/.60)**2)
sound(3.45,.32,lambda t:.05*np.exp(-t*12)*(np.sin(2*np.pi*1550*t)+.45*np.sin(2*np.pi*2410*t)))
mix=np.concatenate([intro,audio]);sf.write(p/'video-lua/public/audio/master.wav',mix,sr,subtype='PCM_16')
for i,sc in enumerate(data['scenes']):
 if i: sc['start']=round(sc['start']+lead,3)
 sc['end']=round(sc['end']+lead,3)
for c in data['caps']: c['start']=round(c['start']+lead,2);c['end']=round(c['end']+lead,2)
data['frames']+=int(lead*30);data['speech']=[0]*int(lead*30)+data['speech']
(p/'video-lua/src/ice-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
print('duration',len(mix)/sr, data['scenes'])
