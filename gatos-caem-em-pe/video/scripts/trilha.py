import numpy as np, wave, pathlib
sr=22050;duration=2614/30;n=int(sr*duration);audio=np.zeros(n);rng=np.random.default_rng(8)
notes=[146.83,185,220,246.94,196,220,164.81,220]
for i in range(int(duration*2)):
 start=int(i*.5*sr);count=min(int(.40*sr),n-start);t=np.arange(count)/sr;f=notes[i%len(notes)];audio[start:start+count]+=.036*np.exp(-5*t)*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t))
def pop(at):
 start=int(at*sr);t=np.arange(int(.45*sr))/sr;audio[start:start+len(t)]+=.075*np.sin(2*np.pi*(410*t-220*t*t))*np.exp(-8*t)
for at in [5.5,9,24,39,61,77,85]:pop(at)
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha.wav';p.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(p),'w') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(sr);out.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
