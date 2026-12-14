from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[['Uau! Por que minha barriga','dá esse friozinho','quando o elevador desce?'],['Quando o elevador está parado,','a gravidade puxa você para baixo','e o chão empurra seus pés para cima.','Os dois efeitos se equilibram,','então você sente','seu peso normal.'],['Agora, quando o elevador','começa a descer,','ele acelera para baixo.','Por um instante, o chão empurra','seus pés com menos força.','Você e os órgãos','dentro da sua barriga','acompanham essa mudança','de movimento.'],['É como se seu corpo ficasse','um pouquinho mais leve!','A mudança de pressão','e as sensações de movimento','ajudam a criar','aquele friozinho estranho.','Não é que sua barriga','fique flutuando de verdade.'],['Quando o elevador continua descendo','numa velocidade constante,','a aceleração acaba','e a sensação volta ao normal.','Já quando ele freia para parar,','a aceleração aponta para cima','e você pode se sentir','um pouquinho mais pesado.'],['Algo parecido acontece na arrancada','ou na frenagem de outros movimentos,','como numa montanha-russa.','O friozinho costuma ser','rápido e normal.','Se você sentir dor forte','ou mal-estar persistente,','procure orientação de saúde.'],['E você, também sente','esse friozinho no elevador?','Me conta nos comentários!']]
scenes=[]; caps=[];lead=3.3; silence=np.zeros(int(lead*sr),dtype='float32')
def sound(at,dur,fn):
 n=int(dur*sr);t=np.arange(n)/sr;i=int(at*sr);silence[i:i+n]+=fn(t).astype('float32')
sound(.95,.09,lambda t:.055*np.sin(2*np.pi*850*t)*np.exp(-35*t));sound(1.85,.95,lambda t:.012*np.sin(2*np.pi*(75*t+14*t*t))*np.sin(np.pi*t/.95)**2)
chunks=[silence];cursor=lead
for i,lines in enumerate(parts):
 x,s=sf.read(p/'audio'/f'{i+1:02}.wav',dtype='float32');assert s==sr
 dur=len(x)/sr;begin=0 if i==0 else cursor;end=cursor+dur+.25;scenes.append({'start':round(begin,3),'end':round(end,3)})
 energy=np.array([np.sqrt(np.mean(x[j:j+480]**2)) for j in range(0,len(x),480)]);weights=[sum(c.isalnum() for c in line) for line in lines];bounds=[.04];acc=0
 for w in weights[:-1]:
  acc+=w;target=dur*acc/sum(weights);lo=max(int((target-.36)*50),int(bounds[-1]*50)+13);hi=min(len(energy)-1,int((target+.36)*50));bounds.append((lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.26))
 bounds.append(dur-.04)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.extend([x,np.zeros(int(.25*sr),dtype='float32')]);cursor=end
mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/800));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)];(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print(scenes,frames/30)
