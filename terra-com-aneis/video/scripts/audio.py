from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['E se a Terra tivesse anéis como Saturno?','Imagine olhar para cima','e ver uma faixa gigante atravessando o céu!','Mas será que isso mudaria só a paisagem?','O Téo vai descobrir!']),('02',['Primeiro, anéis não são discos sólidos.','Os de Saturno são formados','por incontáveis pedaços de gelo e rocha,','cada um orbitando o planeta.','Se a Terra tivesse anéis,','eles poderiam ser feitos de fragmentos rochosos,','organizados ao redor do equador.']),('03',['A vista dependeria de onde você estivesse.','Perto do equador,','os anéis poderiam parecer uma linha fina no céu.','Em outras latitudes,','poderiam formar um arco imenso sobre o horizonte.','E à noite, as partículas iluminadas pelo Sol','poderiam brilhar!']),('04',['Mas nem tudo seria um espetáculo.','Dependendo da posição do Sol','e da densidade dos anéis,','eles poderiam projetar sombras','sobre partes da Terra.','Isso poderia alterar a luz recebida','e afetar o clima,','mas os efeitos dependeriam','de como esses anéis fossem.']),('05',['E os satélites?','A presença de tantos fragmentos','também poderia complicar algumas órbitas','e missões espaciais.','Tudo isso é uma hipótese:','a Terra não tem um sistema de anéis','como o de Saturno.','Agora me conta: você gostaria de ver anéis no céu?','Comente anéis!'])]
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
