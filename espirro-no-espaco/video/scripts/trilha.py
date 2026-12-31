import numpy as np, wave, pathlib
sr=22050; duration=2472/30; n=int(sr*duration); audio=np.zeros(n); rng=np.random.default_rng(23)
notes=[130.81,164.81,196,246.94,174.61,220,196,164.81]
for i in range(int(duration*2)):
 start=int(i*.5*sr); count=min(int(.42*sr),n-start); t=np.arange(count)/sr; f=notes[i%len(notes)]; audio[start:start+count]+=.035*np.exp(-5*t)*(np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))
def sneeze(at):
 start=int(at*sr); t=np.arange(int(.55*sr))/sr; noise=rng.normal(0,1,len(t)); env=np.exp(-6*t)*np.minimum(1,t*35); audio[start:start+len(t)]+=.10*noise*env+.035*np.sin(2*np.pi*210*t)*env
for at in [9.2+10.2,(276+455+337+358+394)/30+3.8]:sneeze(at)
for at in [2.2,26,51.5,73.8]:
 start=int(at*sr); t=np.arange(int(.4*sr))/sr;audio[start:start+len(t)]+=.04*np.sin(2*np.pi*(390*t-160*t*t))*np.exp(-8*t)
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha.wav';p.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(p),'w') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(sr);out.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
