from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Ahhh... Por que a gente boceja','tanto quando está com sono?'],['Quando o sono chega,','nosso corpo começa','a mudar de ritmo.','O estado de alerta diminui,','as pálpebras pesam','e... lá vem aquele bocejo!'],['No bocejo, a boca se abre bastante,','puxamos o ar numa inspiração longa','e depois soltamos.','Ao mesmo tempo, músculos do rosto','e da mandíbula se alongam.','É quase um espreguiçamento da cara!'],['Mas por que ele aparece','quando estamos com sono?','A ciência ainda não tem','uma resposta definitiva.','Uma ideia é que o bocejo','esteja ligado a mudanças','no estado de alerta,','como na passagem entre ficar acordado','e adormecer.'],['E não é simplesmente','porque faltou oxigênio!','Estudos não confirmaram','essa explicação.','Outra curiosidade: ver ou ouvir','alguém bocejando pode fazer','você bocejar também.','Até falar sobre isso pode dar vontade!'],['Bocejar de vez em quando é normal.','Mas, se for excessivo','e vier com outros sintomas,','vale conversar com','um profissional de saúde.'],['Fala a verdade:','você bocejou também?','Conta aí nos comentários!']]
scenes=[]; caps=[];chunks=[np.zeros(2*sr,dtype='float32')];cursor=2
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{i+1:02}.wav',dtype='float32');assert s==sr
 dur=len(x)/sr;begin=0 if i==0 else cursor;end=cursor+dur+.28;scenes.append({'start':round(begin,3),'end':round(end,3)})
 energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.04];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.34)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.34)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(dur-.04)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.extend([x,np.zeros(int(.28*sr),dtype='float32')]);cursor=end
mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print(scenes,frames/30)
