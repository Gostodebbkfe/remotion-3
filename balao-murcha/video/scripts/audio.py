from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Ué! Meu balão estava','tão cheio ontem!','Por que ele ficou murcho,','se eu nem soltei o nó?'],['Mesmo bem amarrado,','um balão de látex','não é uma barreira perfeita.','O ar é feito de moléculas','muito pequenas,','que estão sempre em movimento.','Algumas delas conseguem atravessar','lentamente o material elástico','do balão e escapar para o ambiente.','Esse processo é chamado de difusão.','Com menos gás lá dentro,','o balão vai diminuindo aos poucos.','Se o balão estiver em um lugar frio,','o gás também ocupa menos espaço,','e ele pode parecer menor.','Ao voltar a esquentar,','pode recuperar parte do tamanho.','Já o gás que escapou','não volta sozinho.','Balões com hélio também murcham,','e o tempo depende do material','e do tamanho do balão.','Por isso, até com o nó bem apertado,','aquele balão de festa','não fica cheio para sempre!']]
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
