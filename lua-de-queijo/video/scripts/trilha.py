import numpy as np,wave,pathlib
sr=22050;duration=1991/30;n=int(sr*duration);audio=np.zeros(n);notes=[130.81,164.81,196,246.94,174.61,220,196,164.81]
for i in range(int(duration*2)):
 start=int(i*.5*sr);count=min(int(.42*sr),n-start);t=np.arange(count)/sr;f=notes[i%len(notes)];audio[start:start+count]+=.034*np.exp(-5*t)*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t))
def pop(at):
 start=int(at*sr);t=np.arange(int(.45*sr))/sr;audio[start:start+len(t)]+=.085*np.sin(2*np.pi*(400*t-190*t*t))*np.exp(-8*t)
for at in [4,12,21,33,48,51,60]:pop(at)
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha.wav'
with wave.open(str(p),'w') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(sr);out.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
