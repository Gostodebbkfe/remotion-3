from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Olha meus dedos!', 'Por que eles ficam enrugados', 'quando eu passo um tempão na água?'], ['Depois de alguns minutos na água,', 'as pontas dos dedos podem ficar', 'cheias de dobrinhas.', 'Mas isso não acontece só porque', 'a pele absorveu água e inchou.'], ['A água afeta a camada externa da pele.', 'Isso ajuda a ativar uma resposta', 'do sistema nervoso,', 'que faz pequenos vasos sanguíneos', 'se estreitarem nas pontas dos dedos.'], ['Com menos volume de sangue', 'nesses vasinhos,', 'o tecido abaixo da pele diminui', 'um pouco de volume.', 'Então a superfície se dobra,', 'formando as famosas rugas.'], ['Uma ideia é que essas dobrinhas', 'possam ajudar a segurar', 'objetos molhados,', 'como os sulcos de um pneu.', 'Mas as pesquisas ainda não chegaram', 'a uma resposta definitiva', 'sobre essa vantagem.'], ['Depois que você sai da água e se seca,', 'os vasos voltam ao normal', 'e as rugas desaparecem aos poucos.', 'Normalmente, isso é temporário', 'e não faz mal.'], ['Seu corpo faz tudo isso', 'sem você perceber!', 'Já reparou nos seus dedos', 'depois do banho?', 'Conta aqui!']]
scenes=[];caps=[];lead=3.;silence=np.zeros(int(lead*sr),dtype='float32');chunks=[silence];cursor=lead
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{i+1:02}.wav',dtype='float32');assert s==sr
 dur=len(x)/sr;begin=0 if i==0 else cursor;end=cursor+dur+.25;scenes.append({'start':round(begin,3),'end':round(end,3)})
 energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.04];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.35)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.35)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(dur-.04)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.extend([x,np.zeros(int(.25*sr),dtype='float32')]);cursor=end
mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print(scenes,frames/30)
