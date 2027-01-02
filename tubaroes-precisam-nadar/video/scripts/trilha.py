import numpy as np,wave,pathlib
sr=22050;dur=72;n=int(sr*dur);rng=np.random.default_rng(114);a=np.zeros(n)
# Camada discreta de água filtrada por interpolação lenta.
noise=rng.normal(0,1,int(dur*80)+2);ambient=np.interp(np.arange(n)/sr,np.arange(len(noise))/80,noise);a+=.009*ambient
notes=[110,138.59,164.81,196,146.83,174.61,164.81,138.59]
for i in range(int(dur*2)):
 start=int(i*.5*sr);count=min(int(.48*sr),n-start);t=np.arange(count)/sr;f=notes[i%8];vol=.022 if start/sr>7 else .014;a[start:start+count]+=vol*np.exp(-4*t)*(np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))
def tone(at,f=100,d=.3,vol=.04):
 start=int(at*sr);t=np.arange(int(d*sr))/sr;count=min(len(t),n-start);t=t[:count];a[start:start+count]+=vol*np.sin(2*np.pi*f*t)*np.exp(-9*t)
for at in [4.1,4.43,5.2,5.53,6.3,6.63]:tone(at,62,.23,.06)
for at in [13.8,22,31,36.1,48,54,64.1]:tone(at,280,.3,.035)
for at in [9,17,24,29,39,45,56,61,67]:tone(at,530,.17,.022)
p=pathlib.Path(__file__).parents[1]/'public/audio/trilha.wav'
with wave.open(str(p),'w') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
