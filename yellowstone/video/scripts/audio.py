from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['E se o vulcão de Yellowstone acordasse?','Será que ele explodiria de uma vez,','como nos filmes?','Calma! A história real é muito mais interessante.']),('02',['Primeiro, ele nem está dormindo!','Yellowstone é um sistema vulcânico ativo','nos Estados Unidos.','O calor subterrâneo aquece a água','e alimenta gêiseres e fontes termais.','Sua caldeira é uma enorme depressão,','não uma montanha em forma de cone.']),('03',['Lá embaixo, existe uma região de rocha quente','com partes de magma','entre muita rocha sólida.','Os cientistas acompanham terremotos,','movimentos do solo e gases.','Até agora, não há sinais de erupção iminente.','Vulcões não seguem um relógio!']),('04',['Se houver atividade no futuro,','há cenários diferentes.','Uma explosão hidrotermal envolve água e vapor,','não necessariamente magma,','e pode lançar água quente e pedras.','Se ocorrer uma erupção vulcânica,','um fluxo de lava é mais provável','que uma supererupção.']),('05',['Agora, o cenário extremo','e muito menos provável:','uma grande erupção explosiva.','Perto do vulcão, correntes quentes','de cinzas e gases seriam devastadoras.','Cinzas poderiam cair em regiões distantes,','atrapalhando transportes, agricultura','e a respiração.','A distribuição dependeria','da erupção e dos ventos.']),('06',['Gases liberados na atmosfera','também poderiam resfriar','o clima temporariamente.','Mas os efeitos exatos não podem ser previstos.','Yellowstone é monitorado,','e não há sinais de erupção iminente.','Em qualquer emergência,','siga as orientações das autoridades.','E você, quer conhecer outro vulcão?','Comenta Yellowstone!'])]
chunks=[np.zeros(int(3.2*sr),dtype='float32')];cursor=3.2;caps=[];sections=[]
for i,(name,lines) in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{name}.wav',dtype='float32');assert s==sr
 if i:chunks.append(np.zeros(int(.18*sr),dtype='float32'));cursor+=.18
 sections.append(round(cursor,2));dur=len(x)/sr;energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.02];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.28)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.28)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(dur-.03)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.append(x);cursor+=dur
chunks.append(np.zeros(int(.6*sr),dtype='float32'))
mix=np.concatenate(chunks)
frames=int(np.ceil(len(mix)/800))
mix=np.pad(mix,(0,frames*800-len(mix)))
# Lip movement follows narration, not the added sound effect.
speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)]
# Original subtle score and effects; narration remains in the foreground.
rng=np.random.default_rng(47)
n=len(mix); tt=np.arange(n,dtype=np.float32)/sr
score=np.zeros(n,dtype=np.float32)
def ramp(a,b): return np.clip((tt-a)/(b-a),0,1)
# Quiet sustained minor harmony, with a stronger but still restrained hypothetical section.
envelope=ramp(0,2)*(1-ramp(111,115))*(.48+.52*ramp(67,72)*(1-ramp(96,101)))
for freq,amp in [(55,.006),(82.407,.0036),(110,.003),(130.813,.0022)]:
 score+=amp*np.sin(2*np.pi*freq*tt+0.09*np.sin(2*np.pi*.08*tt))*envelope
# soft heartbeat-like pulses, intensifying only during the hypothetical eruption
for at in np.arange(67.8,80.0,1.3):
 for offset in (0,.19):
  start=int((at+offset)*sr);count=int(.32*sr);x=np.arange(count)/sr
  score[start:start+count]+=(.020 if offset==0 else .012)*np.sin(2*np.pi*(62*x-24*x*x))*np.exp(-x*13)
# Low, short rumble at the fictional eruption; filtered noise and a descending tone.
start=int(72.7*sr);count=int(4.4*sr);x=np.arange(count)/sr
noise=rng.normal(0,1,count);smooth=np.convolve(noise,np.ones(180)/180,mode='same')
score[start:start+count]+=(.10*smooth+.012*np.sin(2*np.pi*(48*x-1.8*x*x)))*np.exp(-x*.9)
# Airy ash/wind texture, faded under the voice.
start=int(80.5*sr);count=int(11.0*sr);x=np.arange(count)/sr
noise=rng.normal(0,1,count);smooth=np.convolve(noise,np.ones(24)/24,mode='same')
score[start:start+count]+=.012*smooth*np.minimum(x/1.5,1)*np.minimum((11-x)/2,1)
mix=np.clip(mix+score,-.96,.96)
sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'sections':sections,'frames':frames,'speech':speech},ensure_ascii=False,indent=2))
print('duration',frames/30)
print('\n'.join(f"{i:2d} {c['start']:5.2f} {c['text']}" for i,c in enumerate(caps)))
