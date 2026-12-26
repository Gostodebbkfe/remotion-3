from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['E se a Terra parasse de girar','por apenas um segundo?','Parece pouco, né?','Mas, nessa experiência imaginária,','um segundo seria tempo suficiente','para muita confusão!']),('02',['Antes de apertar o botão imaginário,','olha só: a Terra gira,','e nós, os oceanos e a atmosfera','giramos junto com ela.','Perto do equador, o chão se move','a cerca de mil seiscentos e setenta','quilômetros por hora.','Em direção aos polos,','essa velocidade diminui.']),('03',['Agora, suponha que apenas a Terra sólida','pare de repente,','enquanto o ar, a água e os objetos soltos','mantenham inicialmente seu movimento.','É como frear um ônibus:','as coisas continuam indo para a frente.','Isso acontece por causa da inércia.']),('04',['Em relação ao chão parado,','objetos soltos avançariam para leste.','O ar continuaria se movendo,','causando ventos devastadores.','E a água dos oceanos','também continuaria em movimento,','podendo provocar ondas enormes','e inundações.','Os efeitos exatos dependeriam do lugar','e de como essa parada acontecesse.']),('05',['E quando a Terra voltasse a girar,','um segundo depois?','O chão mudaria de velocidade outra vez,','enquanto ar e água não voltariam','ao normal imediatamente.','Ah, e a gravidade não sumiria:','ela continuaria puxando tudo para a Terra!']),('06',['Mas pode respirar aliviado:','isso é apenas uma hipótese.','Não existe um botão para parar a Terra,','e não há motivo para esperar','uma parada súbita assim.','E você: que outra pergunta impossível','quer ver o Téo investigar?','Conta nos comentários!'])]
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
