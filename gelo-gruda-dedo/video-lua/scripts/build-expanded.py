from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2]; sr=24000
old= json.loads((p/'video-lua/src/ice-data.json').read_text()); audio,rate=sf.read(p/'video-lua/public/audio/master.wav',dtype='float32'); assert rate==sr
hook_end=old['scenes'][0]['end']; hook=audio[:round(hook_end*sr)]
parts=[
['A nossa pele parece seca,','mas tem uma camada muito fina','de umidade, formada principalmente','por suor e água.','Você quase não percebe,','mas ela está lá,','sobre a superfície do dedo.'],
['Quando o dedo encosta num cubo','que acabou de sair do congelador,','existe uma grande diferença','de temperatura.','O calor passa da pele,','que está mais quente,','para o gelo, que está mais frio.','Assim, aquela película de água','esfria muito depressa.'],
['Se o gelo estiver frio o bastante,','parte dessa água congela','no ponto de contato.','Ela forma uma pequena ponte sólida,','que adere ao dedo e ao cubo','ao mesmo tempo.','É essa ligação que faz','o gelo parecer colado!'],
['A quantidade de umidade','e a temperatura fazem diferença:','quanto mais frio o objeto','e mais úmida a pele,','maior pode ser a aderência.','Com o tempo, o calor do dedo','pode derreter a ligação,','mas não é seguro contar','apenas com isso.'],
['Se algo congelado grudar na pele,','não puxe à força:','isso pode machucar.','Use água morna,','nunca muito quente,','para soltar com cuidado.','Se a pele estiver ferida','ou muito dolorida,','procure atendimento de saúde.','Comenta aí se isso','já aconteceu com você!']]
scenes=[{'start':0,'end':hook_end}]; caps=[c for c in old['caps'] if c['start']<hook_end]; chunks=[hook]; cursor=len(hook)/sr
for i,lines in enumerate(parts):
 a,rate=sf.read(p/'audio'/f'ampliado-{i+1:02d}.wav',dtype='float32');assert rate==sr
 duration=len(a)/sr; end=cursor+duration+.25; scenes.append({'start':round(cursor,3),'end':round(end,3)})
 energy=np.array([np.sqrt(np.mean(a[j:j+480]**2)) for j in range(0,len(a),480)])
 weights=[sum(c.isalnum() for c in x) for x in lines]; bounds=[.04];acc=0
 for w in weights[:-1]:
  acc+=w;target=duration*acc/sum(weights);lo=max(int((target-.34)*50),int(bounds[-1]*50)+13);hi=min(len(energy)-1,int((target+.34)*50)); b=(lo+int(np.argmin(energy[lo:hi])))/50 if hi>lo else max(target,bounds[-1]+.26);bounds.append(b)
 bounds.append(duration-.04)
 for j,line in enumerate(lines):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.02,2),'text':line})
 chunks.extend([a,np.zeros(int(.25*sr),np.float32)]);cursor=end
mix=np.concatenate(chunks);frames=int(np.ceil(len(mix)/sr*30));mix=np.pad(mix,(0,frames*800-len(mix)));sf.write(p/'video-lua/public/audio/master.wav',mix,sr,subtype='PCM_16')
speech=[round(float(np.clip((np.sqrt(np.mean(mix[i*800:(i+1)*800]**2))-.013)*7,0,1)),3) for i in range(frames)]
(p/'video-lua/src/ice-data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duração',frames/30,scenes)
