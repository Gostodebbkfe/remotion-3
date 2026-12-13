from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Uau! Por que o céu fica','laranja e vermelho','no pôr do sol?'],['A luz do Sol parece branca,','mas é uma turma de cores','viajando juntinha!','Quando ela chega aqui,','encontra o ar que envolve a Terra.'],['As moléculas do ar','espalham mais a luz azul,','mandando ela para todo lado.','É como se o azul resolvesse brincar','de esconde-esconde pelo céu!','Por isso a gente vê o céu azul','durante o dia.'],['Quando o Sol está baixinho,','a luz faz uma viagem','bem mais longa pelo ar.','No caminho, muito do azul','se espalha e sai da direção','dos nossos olhos.'],['Aí as cores quentinhas,','como amarelo, laranja e vermelho,','aparecem mais na luz','que chega até nós.','E elas ainda iluminam as nuvens,','pintando o céu!'],['Cada pôr do sol é diferente,','porque o ar e as nuvens','também mudam!','Mas atenção: nunca olhe','diretamente para o Sol,','nem quando ele estiver','perto do horizonte.'],['E você, já viu um pôr do sol','dessas cores?','Conta pra mim nos comentários!']]
scenes=[]; caps=[]; silence=np.zeros(2*sr,dtype='float32'); chunks=[silence];cursor=2
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/(f'v2-{i+1:02}.wav' if 1<=i<=5 else f'{i+1:02}.wav'),dtype='float32');assert s==sr
 duration=len(x)/sr; begin=0 if i==0 else cursor;end=cursor+duration+.25;scenes.append({'start':round(begin,3),'end':round(end,3)})
 energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]); weights=[sum(c.isalnum() for c in t) for t in lines];bounds=[.04];acc=0
 for w in weights[:-1]:
  acc+=w;target=duration*acc/sum(weights);lo=max(int((target-.30)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.30)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(duration-.04)
 for j,text in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':text})
 chunks.extend([x,np.zeros(int(.25*sr),dtype='float32')]);cursor=end
mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print(scenes,frames/30)
