import numpy as np,wave,pathlib
sr=22050;dur=2427/30;n=int(sr*dur);a=np.zeros(n);notes=[130.81,164.81,196,246.94,174.61,220,196,164.81]
for i in range(int(dur*2)):
 start=int(i*.5*sr);count=min(int(.42*sr),n-start);t=np.arange(count)/sr;f=notes[i%len(notes)];a[start:start+count]+=.026*np.exp(-5*t)*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t))
def tone(at,f,d=.25,vol=.07):
 start=int(at*sr);t=np.arange(int(d*sr))/sr;a[start:start+len(t)]+=vol*np.sin(2*np.pi*f*t)*np.exp(-8*t)
for i,f in enumerate([659,880,1175]):tone(3+i*.11,f,.5,.045)
for at in [26.36,27.61,65.0,66.56]:tone(at,420,.25,.085);tone(at,730,.22,.04)
for at in [31.3,42.1,55.6,69.3]:tone(at,330,.32,.035)
for i,f in enumerate([660,880,1046]):tone(80+i*.12,f,.4,.04)
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha-v5.wav'
with wave.open(str(p),'w') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(sr);out.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
