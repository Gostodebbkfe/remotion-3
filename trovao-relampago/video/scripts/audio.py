from pathlib import Path
import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['Por que a gente vê o relâmpago','antes de ouvir o trovão?','Será que a tempestade tem um botão de atraso?']),('02',['Téo observa uma tempestade','de um lugar fechado e seguro.','De repente, um clarão risca o céu!','Alguns segundos depois... bum!','Chega o trovão.','Mas os dois nasceram praticamente juntos.']),('03',['O raio aquece o ar ao seu redor','de forma muito rápida.','Esse ar se expande bruscamente,','produzindo uma onda de choque','que se propaga e chega aos nossos ouvidos','como trovão.','Já o relâmpago é a luz','produzida pela descarga elétrica.']),('04',['A luz viaja tão rápido','que, nessa distância,','parece chegar na mesma hora.','O som também é veloz,','mas viaja pelo ar muito mais devagar.','Por isso ele precisa de mais tempo','para chegar até Téo.']),('05',['Quanto mais distante estiver a descarga,','maior costuma ser o intervalo','entre o clarão e o trovão.','Viu? Não é que o trovão','tenha saído atrasado:','é a luz que ganhou a corrida!','Se ouvir um trovão,','procure abrigo seguro','e fique longe de janelas.']),('06',['E você? Já levou um susto','com um trovão?','Conta pra gente nos comentários:','escreva trovão!'])]
chunks=[np.zeros(int(4.2*sr),dtype='float32')];cursor=4.2;caps=[];sections=[]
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
# Deterministic layered low-frequency rumble and soft transient for an audible thunder effect.
rng=np.random.default_rng(123)
n=int(sr*2.1);times=np.arange(n)/sr
bass=sosfilt(butter(4,[38,175],btype='bandpass',fs=sr,output='sos'),rng.normal(0,1,n))
crackle=sosfilt(butter(3,[180,1000],btype='bandpass',fs=sr,output='sos'),rng.normal(0,1,n))
bass/=max(abs(bass));crackle/=max(abs(crackle))
envelope=(1-np.exp(-times*15))*np.exp(-times*1.5)*(0.7+0.3*np.sin(times*8)**2)
thunder=(.19*bass+.075*crackle*np.exp(-times*5))*envelope
for at,gain in [(3.0,.48),(caps[7]['start']+.35,1.0),(caps[14]['start']+.4,.65)]:
 start=int(sr*at);end=min(len(mix),start+len(thunder));mix[start:end]=np.clip(mix[start:end]+gain*thunder[:end-start],-.98,.98)
sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'sections':sections,'frames':frames,'speech':speech},ensure_ascii=False,indent=2))
print('duration',frames/30)
print('\n'.join(f"{i:2d} {c['start']:5.2f} {c['text']}" for i,c in enumerate(caps)))
