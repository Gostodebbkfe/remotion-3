from pathlib import Path
import json,subprocess,tempfile,soundfile as sf,numpy as np
p=Path(__file__).resolve().parents[2];ff=str(p/'video/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');sr=24000
chunks=[['Você já puxou a cordinha do ônibus','e ouviu aquele aviso?','Mas como ela conta pro motorista','que você quer descer?'],['Parece mágica, mas em muitos ônibus','a cordinha faz parte de um circuito elétrico','bem simples.'],['Quando o Téo puxa a corda,','ela aciona um interruptor.','Lá dentro, duas peças de metal se encostam','e fecham o circuito.'],['Com o circuito fechado,','o sinal elétrico percorre os fios','até o sistema de aviso, perto do motorista.'],['Aí toca a campainha e acende o letreiro','de parada solicitada.','Assim, o motorista sabe que alguém quer descer','no próximo ponto.'],['Ao soltar a cordinha,','o interruptor volta ao lugar.','O aviso é reiniciado pelo sistema do ônibus,','normalmente depois da parada.','O mecanismo pode mudar conforme o modelo!']]
audio=[];scenes=[];caps=[];cursor=0
with tempfile.TemporaryDirectory() as d:
 for i,parts in enumerate(chunks):
  dst=Path(d)/'a.wav';subprocess.run([ff,'-v','error','-y','-i',str(p/'audio'/f'{i+1:02}.wav'),'-ar',str(sr),'-ac','1',str(dst)],check=True)
  a,_=sf.read(dst,dtype='float32');dur=len(a)/sr;scenes.append({'start':round(cursor,3),'end':round(cursor+dur+.15,3)})
  # Locate natural short pauses around proportional speech positions.
  energy=np.array([np.sqrt(np.mean(a[j:j+480]**2)) for j in range(0,len(a),480)])
  weights=[len(x) for x in parts];bounds=[.10];acc=0
  for w in weights[:-1]:
   acc+=w; target=dur*acc/sum(weights);lo=max(int((target-.38)*50),int(bounds[-1]*50)+12);hi=min(len(energy)-1,int((target+.38)*50));b=(lo+int(np.argmin(energy[lo:hi]))) /50 if hi>lo else target;bounds.append(b)
  bounds.append(dur-.05)
  for j,part in enumerate(parts):caps.append({'start':round(cursor+bounds[j],2),'end':round(cursor+bounds[j+1]-.025,2),'text':part})
  audio.extend([a,np.zeros(int(.15*sr),np.float32)]);cursor+=dur+.15
mix=np.concatenate(audio)
# Chime at the first pull and when the stop indicator is explained.
for at in (1.25, scenes[4]['start']+.24):
 n=int(sr*.48); t=np.arange(n)/sr; bell=.095*np.exp(-t*7)*(np.sin(2*np.pi*880*t)+.5*np.sin(2*np.pi*1320*t)); k=int(at*sr); mix[k:k+n]+=bell.astype('float32')
mix=np.clip(mix,-.98,.98);frames=int(np.ceil(len(mix)/sr*30));mix=np.pad(mix,(0,int(frames/30*sr)-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
speech=[]
for i in range(frames):
 x=mix[i*800:(i+1)*800];r=np.sqrt(np.mean(x*x)) if len(x) else 0;speech.append(round(float(np.clip((r-.013)*7,0,1)),3))
(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('frames',frames,'scenes',scenes)
