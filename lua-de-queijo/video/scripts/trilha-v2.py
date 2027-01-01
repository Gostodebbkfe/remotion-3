import numpy as np,wave,pathlib
sr=22050;duration=2064/30;n=int(sr*duration);audio=np.zeros(n);notes=[130.81,164.81,196,246.94,174.61,220,196,164.81];rng=np.random.default_rng(13)
for i in range(int(duration*2)):
 start=int(i*.5*sr);count=min(int(.42*sr),n-start);t=np.arange(count)/sr;f=notes[i%len(notes)];audio[start:start+count]+=.034*np.exp(-5*t)*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t))
def pop(at):
 start=int(at*sr);t=np.arange(int(.45*sr))/sr;audio[start:start+len(t)]+=.085*np.sin(2*np.pi*(400*t-190*t*t))*np.exp(-8*t)
for at in [6.4,15,24,36,51,54,63]:pop(at)
t=np.arange(int(1.2*sr))/sr;env=np.sin(np.pi*t/1.2)**2;noise=rng.normal(0,1,len(t));phase=2*np.pi*(280*t+420*t*t);start=int(4.1*sr);audio[start:start+len(t)]+=.034*noise*env+.045*np.sin(phase)*env
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha-v2.wav'
with wave.open(str(p),'w') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(sr);out.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
