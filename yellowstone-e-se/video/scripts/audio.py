from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['E se Yellowstone acordasse?','Imagine o chão tremendo,','os gêiseres mudando','e cientistas olhando para os instrumentos.','Seria o começo de uma supererupção?','Calma! Vamos investigar essa hipótese com o Téo.']),('02',['Primeiro, um detalhe importante:','Yellowstone não está dormindo.','Ele é um sistema vulcânico ativo.','Terremotos e mudanças no terreno','podem acontecer sem uma erupção.','E, segundo o Serviço Geológico','dos Estados Unidos,','não há sinais de erupção iminente.']),('03',['Agora, vamos imaginar','uma mudança importante no sistema.','Se magma começasse a subir,','os cientistas procurariam conjuntos de sinais,','como terremotos intensos','e deformação do solo.','Eles analisariam os dados','e as autoridades poderiam atualizar alertas','e orientar a população.']),('04',['E se o magma chegasse à superfície?','Um cenário possível seria uma erupção','com fluxo de lava.','Também podem ocorrer explosões hidrotermais,','causadas por água quente e vapor,','sem que o magma precise chegar à superfície.','São fenômenos diferentes!']),('05',['Mas e se acontecesse uma supererupção?','Esse é um cenário extremo','e muito menos provável.','Perto da erupção, correntes de cinzas','e gases quentes seriam devastadoras.','Mais longe, a queda de cinzas','poderia afetar a respiração,','a agricultura e os transportes.','A quantidade dependeria da erupção','e dos ventos.']),('06',['Gases liberados na atmosfera','poderiam até resfriar o clima temporariamente,','mas ninguém consegue prever','exatamente todos os efeitos.','O mais importante: isso é uma hipótese,','não uma previsão.','Yellowstone é monitorado.','Em uma emergência real,','siga os alertas das autoridades.','E se pudéssemos explorar outro vulcão?','Comente qual!'])]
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
sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'sections':sections,'frames':frames,'speech':speech},ensure_ascii=False,indent=2))
print('duration',frames/30)
print('\n'.join(f"{i:2d} {c['start']:5.2f} {c['text']}" for i,c in enumerate(caps)))
