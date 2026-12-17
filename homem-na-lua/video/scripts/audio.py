from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Como foi que o homem', 'conseguiu chegar até a Lua?', 'E como voltou para casa?'], ['Em dezesseis de julho', 'de mil novecentos e sessenta e nove,', 'a missão Apollo onze decolou da Terra.', 'A bordo estavam Neil Armstrong,', 'Buzz Aldrin e Michael Collins.'], ['O foguete Saturno cinco era enorme.', 'Seus motores lançaram gases para baixo,', 'impulsionando o foguete para cima.', 'Para ficar mais leve,', 'ele foi descartando etapas vazias', 'durante a subida.'], ['Depois de entrar em órbita da Terra,', 'o último estágio ligou novamente', 'e colocou a nave no caminho da Lua.', 'Após cerca de três dias de viagem,', 'outro motor freou a nave', 'para entrar em órbita lunar.'], ['Perto da Lua, Armstrong e Aldrin', 'entraram no módulo lunar,', 'chamado Águia.', 'Collins permaneceu no módulo de comando,', 'em órbita.', 'O motor da Águia freou a descida', 'até pousar suavemente.'], ['Em vinte de julho, Armstrong', 'deu os primeiros passos', 'na superfície lunar.', 'Aldrin desceu em seguida.', 'Eles coletaram amostras,', 'fizeram experimentos', 'e fincaram a bandeira.'], ['Para voltar, a parte de cima', 'do módulo lunar decolou', 'e se encontrou com Collins em órbita.', 'Depois, os três seguiram', 'rumo à Terra.', 'A cápsula entrou na atmosfera', 'protegida por um escudo térmico', 'e abriu paraquedas', 'antes de pousar no oceano.'], ['Que viagem incrível!', 'Você gostaria de conhecer a Lua?', 'Conta aqui nos comentários!']]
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
