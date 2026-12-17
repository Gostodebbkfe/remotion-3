from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Ué! Se ainda é dia,','por que a Lua está no céu?','Ela não aparece só de noite?'],['A Lua não tem horário marcado','para aparecer.','Ela está sempre orbitando a Terra','e reflete a luz do Sol.','Conforme a Terra gira','e a Lua se desloca em sua órbita,','ela pode ficar acima do horizonte','durante o dia ou durante a noite.','Quando está no céu de dia,','a Lua costuma ser mais discreta','porque a luz do Sol ilumina a atmosfera,','deixando o céu azul e brilhante.','Mesmo assim, a superfície lunar','reflete luz suficiente','para que possamos enxergá-la muitas vezes.','Na Lua nova, ela fica perto','da direção do Sol','e sua face iluminada está voltada','para o outro lado,','por isso é difícil vê-la.','Já perto da Lua cheia,','ela geralmente nasce','perto do pôr do sol','e aparece mais à noite.','Então, da próxima vez','que olhar para o céu de dia,','procure a Lua:','ela pode estar lá,','mesmo com o Sol brilhando!']]
chunks=[np.zeros(int(.35*sr),dtype="float32")];caps=[];cursor=.35
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{i+1:02}.wav',dtype='float32');assert s==sr
 if i:chunks.append(np.zeros(int(.4*sr),dtype='float32'));cursor+=.4
 dur=len(x)/sr;energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.02];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.25)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.25)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.24))
 bounds.append(dur-.03)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.append(x);cursor+=dur
chunks.append(np.zeros(int(.6*sr),dtype='float32'));mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duration',frames/30);print([(x['start'],x['text']) for x in caps])
