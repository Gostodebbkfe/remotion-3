from pathlib import Path
import json, numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2]; sr=24000
f=p/'video-lua/src/ice-data.json';d=json.loads(f.read_text()); audio,rate=sf.read(p/'video-lua/public/audio/master.wav',dtype='float32'); assert rate==sr
cut=84.55; a=audio[:round(cut*sr)].copy(); a[-480:]*=np.linspace(1,0,480)
voice,rate=sf.read(p/'audio/final-personagem.wav',dtype='float32');assert rate==sr
start=cut+.25; mix=np.concatenate([a,np.zeros(round(.25*sr),np.float32),voice,np.zeros(round(.3*sr),np.float32)])
frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video-lua/public/audio/master.wav',mix,sr,subtype='PCM_16')
d['scenes']=d['scenes'][:6];d['scenes'][5]['end']=round(start,3);d['scenes'].append({'start':round(start,3),'end':round(len(mix)/sr,3)})
d['caps']=[c for c in d['caps'] if c['start']<84.47];d['caps'][-1]['end']=84.4
for lo,hi,text in [(0.05,1.50,'E com você?'),(1.5,4.38,'Já aconteceu de um gelo grudar no seu dedo?'),(4.38,6.16,'Conta pra mim nos comentários!')]:d['caps'].append({'start':round(start+lo,2),'end':round(start+hi,2),'text':text})
d['frames']=frames;d['speech']=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];f.write_text(json.dumps(d,ensure_ascii=False,indent=2));print(d['scenes'],frames/30)
