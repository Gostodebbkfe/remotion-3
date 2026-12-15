from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Os dinossauros eram gigantes!','Então, como eles desapareceram','da Terra?'],['Há cerca de sessenta e seis milhões de anos,','um asteroide com aproximadamente','dez quilômetros de largura','atingiu a região onde hoje fica','a península de Iucatã, no México.','O impacto abriu uma enorme cratera','chamada Chicxulub.'],['A colisão lançou quantidades gigantescas','de rocha, poeira e gases','para a atmosfera.','Perto do impacto, houve destruição intensa,','incêndios e ondas enormes.','Mas o problema não ficou','só naquele lugar.'],['A poeira e outras partículas','espalhadas pelo planeta','bloquearam parte da luz do Sol.','A Terra esfriou,','e muitas plantas tiveram dificuldade','para fazer fotossíntese.','Sem luz suficiente,','muitas delas morreram.'],['Com menos plantas,','os animais que dependiam delas','ficaram sem alimento.','Depois, os predadores','também foram afetados.','A cadeia alimentar entrou em colapso,','e muitas espécies desapareceram,','incluindo os dinossauros não avianos.'],['Erupções vulcânicas também aconteciam','naquela época','e podem ter contribuído','para mudanças ambientais.','Mas o impacto do asteroide','é considerado o principal fator','da extinção em massa.'],['E tem uma surpresa:','nem todos os dinossauros desapareceram!','Algumas linhagens sobreviveram','e deram origem às aves','que vemos hoje.','Isso mesmo: as aves','são dinossauros vivos!'],['Você sabia que as aves','são dinossauros?','Conta aqui nos comentários!']]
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
