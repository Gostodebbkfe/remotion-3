from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Como será viajar','em um trem-bala tão rápido?'],['Téo chega à estação','e confere a plataforma','antes de embarcar.','A bordo, ele guarda a bagagem,','encontra seu lugar','e se senta junto à janela.','As portas se fecham,','e o trem começa a acelerar','de forma gradual.','Em alguns serviços','de alta velocidade,','ele pode ultrapassar','trezentos quilômetros por hora!','Ainda assim, dentro do vagão,','você não sente a velocidade constante','como um vento no rosto.','É na mudança de velocidade','e nas curvas','que o movimento fica mais perceptível.','Lá fora, a paisagem passa depressa.','Trilhos bem cuidados','e sistemas de suspensão','ajudam a manter a viagem confortável.','Ao entrar em um túnel,','o barulho e a pressão','podem mudar por um instante.','Antes de chegar, o trem desacelera,','para na plataforma e abre as portas.','Téo desembarca:','uma viagem rápida,','com tempo para observar o caminho!']]
chunks=[np.zeros(int(.2*sr),dtype='float32')];cursor=.2;caps=[]
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{i+1:02}.wav',dtype='float32'); assert s==sr
 if i:chunks.append(np.zeros(int(.35*sr),dtype='float32'));cursor+=.35
 dur=len(x)/sr; energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.02];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.32)*50),int(bounds[-1]*50)+13);hi=min(len(energy)-1,int((target+.32)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.26))
 bounds.append(dur-.03)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.append(x);cursor+=dur
chunks.append(np.zeros(int(.6*sr),dtype='float32'));mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duration',frames/30);print('\n'.join(f"{c['start']:5.2f} {c['text']}" for c in caps))
