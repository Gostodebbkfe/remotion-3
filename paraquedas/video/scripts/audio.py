from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['Como um paraquedas consegue','deixar uma queda tão rápida mais devagar?']),('02',['Imagine uma queda acompanhada por profissionais','e com equipamento apropriado.','Ao sair do avião,','a gravidade puxa a pessoa para baixo.','Conforme ela ganha velocidade,','o ar empurra no sentido contrário.']),('03',['Esse empurrão do ar é chamado','de resistência do ar.','Na queda, ele aumenta com a velocidade','e pode acabar equilibrando o peso.','Nesse ponto, a pessoa continua descendo,','mas sem acelerar.']),('04',['Quando o paraquedas abre,','sua copa se enche de ar','e apresenta uma área muito maior.','A resistência do ar aumenta bastante','e, por um instante, supera o peso.','A pessoa continua descendo,','só que desacelera.']),('05',['Com a velocidade menor,','a resistência diminui','até equilibrar o peso novamente.','Agora a descida acontece','a uma velocidade bem mais baixa.','As cordas levam a força da copa','até o equipamento preso à pessoa.']),('06',['Perto do chão,','o paraquedista conduz a copa','para um pouso controlado.','Não é que a gravidade desapareça:','o paraquedas muda a maneira','como o ar age durante a queda!'])]
chunks=[np.zeros(int(.2*sr),dtype='float32')];cursor=.2;caps=[];sections=[]
for i,(name,lines) in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{name}.wav',dtype='float32');assert s==sr
 if i:chunks.append(np.zeros(int(.18*sr),dtype='float32'));cursor+=.18
 sections.append(round(cursor,2));dur=len(x)/sr;energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.02];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.28)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.28)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(dur-.03)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.append(x);cursor+=dur
chunks.append(np.zeros(int(.6*sr),dtype='float32'));mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'sections':sections,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duration',frames/30);print('\n'.join(f"{i:2d} {c['start']:5.2f} {c['text']}" for i,c in enumerate(caps)))
