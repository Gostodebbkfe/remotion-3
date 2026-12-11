from pathlib import Path
import json,subprocess,tempfile,soundfile as sf,numpy as np,re
p=Path(__file__).resolve().parents[2];ff=str(Path(__file__).resolve().parents[1]/'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');sr=24000
texts=['Ai! Por que eu levei um choque só de encostar na maçaneta?', 'Isso pode acontecer quando cargas elétricas se acumulam no seu corpo. E uma pista pode estar bem debaixo dos seus pés.', 'Ao caminhar de meias sobre um tapete, os materiais entram em contato e se separam várias vezes. Nesse processo, elétrons podem passar de um material para o outro.', 'Elétrons têm carga negativa. Se você recebe elétrons extras, seu corpo fica com excesso de carga negativa. Se perde elétrons, fica com carga positiva.', 'Essa carga pode permanecer por um tempo, especialmente quando o ar está seco e você está isolado do chão por certos materiais.', 'Quando seu dedo chega perto da maçaneta metálica, as cargas se reorganizam. O campo elétrico no pequeno espaço entre os dois fica intenso.', 'Às vezes, antes mesmo do toque, uma faísca atravessa o ar. A carga se redistribui rapidamente: é a descarga eletrostática que você sente como um estalinho.', 'Em dias secos, esse choque pode acontecer mais. A umidade facilita a dissipação gradual das cargas, dificultando seu acúmulo.', 'Para reduzir os sustos, umidifique o ambiente quando estiver muito seco e experimente trocar o calçado ou evitar arrastar os pés no tapete.', 'Esse pequeno choque estático é diferente de um choque causado pela rede elétrica. Nunca toque em fios expostos ou aparelhos danificados!']
audio=[];caps=[];scenes=[];cursor=0
with tempfile.TemporaryDirectory() as d:
 for i,text in enumerate(texts):
  dst=Path(d)/'a.wav';subprocess.run([ff,'-v','error','-y','-i',str(p/'audio'/f'{i+1:02}.wav'),'-af','atempo=1.10','-ar',str(sr),'-ac','1',str(dst)],check=True)
  a,_=sf.read(dst,dtype='float32');dur=len(a)/sr;scenes.append({'start':round(cursor,3),'end':round(cursor+dur+.20,3)})
  parts=re.split(r'(?<=[.!?])\s+',text);w=[len(x) for x in parts];pos=cursor
  for sentence,n in zip(parts,w):
   span=dur*n/sum(w);caps.append({'start':round(pos,3),'end':round(pos+span-.04,3),'text':sentence});pos+=span
  audio.extend([a,np.zeros(int(.20*sr),np.float32)]);cursor+=dur+.20
mix=np.concatenate(audio);frames=int(np.ceil(len(mix)/sr*30));mix=np.pad(mix,(0,int(frames/30*sr)-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16');
speech=[]
for i in range(int(scenes[0]['end']*30)+1):
 x=mix[i*800:(i+1)*800];r=np.sqrt(np.mean(x*x)) if len(x) else 0;speech.append(round(float(np.clip((r-.013)*7,0,1)),3))
# Sentence timing checked against pauses in the synthesized master.
bounds=[(.20,.65),(.97,3.55),(4.24,8.12),(8.62,11.54),(12.21,17.87),(18.30,21.90),(22.58,24.42),(24.90,29.34),(29.78,32.42),(33.13,40.42),(41.08,45.49),(45.94,49.60),(50.34,54.66),(55.35,62.08),(62.79,65.55),(65.95,70.56),(71.25,79.46),(80.17,84.34),(84.75,87.90)]
for c,(start,end) in zip(caps,bounds):c['start']=start;c['end']=end
i=next(i for i,c in enumerate(caps) if c['text'].startswith('Para reduzir'));caps[i:i+1]=[{'start':71.25,'end':75.32,'text':'Para reduzir os sustos, umidifique o ambiente quando estiver muito seco'},{'start':75.64,'end':79.46,'text':'e experimente trocar o calçado ou evitar arrastar os pés no tapete.'}]
(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duration',frames/30,'frames',frames);print(scenes)
