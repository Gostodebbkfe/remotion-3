from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Pai, como um navio tão pesado,', 'cheio de contêineres,', 'consegue boiar sem afundar?'], ['O segredo começa com a água', 'que o navio empurra para os lados', 'e para baixo.', 'Ao entrar na água,', 'o casco desloca', 'uma grande quantidade dela.', 'E a água empurra o navio', 'de volta para cima:', 'essa força é chamada de empuxo.', 'O navio afunda até que o empuxo', 'fique igual ao peso total dele,', 'incluindo a carga.', 'Embora seja feito de aço,', 'o casco é grande', 'e tem muito espaço cheio de ar.', 'Assim, considerando o navio inteiro,', 'sua densidade média fica menor', 'que a da água.', 'Se mais carga entra,', 'ele afunda um pouco mais,', 'desloca mais água', 'e o empuxo aumenta.', 'Mas existe um limite:', 'carga demais,', 'ou água entrando no casco,', 'pode fazer o navio afundar.', 'Por isso, os marinheiros', 'controlam a carga', 'e observam a marca de segurança', 'na lateral.', 'Incrível, né?', 'Não é o peso sozinho que decide:', 'é o equilíbrio entre o peso', 'e o empuxo!']]
chunks=[np.zeros(int(1.5*sr),dtype="float32")];caps=[];cursor=1.5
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
