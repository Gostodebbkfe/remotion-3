from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Olha! Aquela estrela caiu do céu?','O que é uma estrela cadente?'],['Apesar do nome,','uma estrela cadente','não é uma estrela caindo!','Na maioria das vezes,','tudo começa com um pedacinho','de rocha ou metal','viajando pelo espaço.','Esse pedacinho é chamado','de meteoroide.'],['Quando ele entra na atmosfera','da Terra em altíssima velocidade,','encontra o ar pelo caminho.','O ar à frente fica comprimido','e muito quente,','enquanto a superfície do objeto','também aquece e libera material.'],['O gás quente e o material','ao redor brilham,','formando aquele risco rápido no céu.','Esse fenômeno luminoso é o meteoro:','a estrela cadente','que a gente vê daqui!'],['A maioria desses pedacinhos','é bem pequena','e se desfaz na atmosfera.','Mas, se algum fragmento','sobreviver à viagem','e chegar ao chão,','ele ganha outro nome: meteorito.'],['Então lembra: meteoroide no espaço,','meteoro brilhando na atmosfera','e meteorito se um pedaço','chegar ao solo.','Três nomes para etapas diferentes','dessa viagem!'],['Você já viu uma estrela cadente?','Conta pra mim nos comentários!']]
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
