from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Ué, cadê meu reflexo?','Por que o espelho fica embaçado','depois do banho?'],['Quando a água quente cai do chuveiro,','parte dela evapora.','Isso significa que moléculas de água','passam para o ar na forma de vapor,','que é invisível.','O ar do banheiro vai ficando','cada vez mais úmido.'],['Enquanto isso, o espelho costuma estar','mais frio que o ar úmido.','Quando o vapor encontra','essa superfície fria,','parte dele vira água líquida de novo,','formando minúsculas gotinhas','sobre o vidro.','Esse processo se chama condensação.'],['Mas por que o reflexo some?','No espelho limpo, a luz volta','de forma organizada','e forma a imagem do seu rosto.','Com muitas gotinhas espalhadas','pelo vidro,','a luz muda de direção','e o reflexo fica borrado!'],['Se você passar a mão,','tira parte das gotinhas','e consegue se ver de novo.','Mas, enquanto o banheiro estiver úmido','e o espelho frio,','ele pode embaçar outra vez.'],['Abrir a janela ou ligar o exaustor','ajuda o ar úmido a sair.','Com menos umidade e o tempo passando,','as gotinhas evaporam','e o espelho pode voltar','a ficar limpinho.'],['Você também já desenhou','no espelho embaçado?','Conta aqui nos comentários!']]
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
