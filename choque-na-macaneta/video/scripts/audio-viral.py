from pathlib import Path
import json,subprocess,tempfile,soundfile as sf,numpy as np
p=Path(__file__).resolve().parents[2];ff=str(Path(__file__).resolve().parents[1]/'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');sr=24000
texts=['Ai! Por que eu levei choque na maçaneta?','Parece mágica, mas a resposta pode estar debaixo dos seus pés!','Ao andar pelo tapete, o contato com seus pés pode transferir elétrons, pequenas partículas com carga elétrica.','Aí seu corpo acumula eletricidade estática. Quando o ar está seco, essa carga pode ficar ali por mais tempo.','Mas quando seu dedo chega perto da maçaneta de metal, acontece isto!','Uma faísca minúscula pode pular pelo ar e redistribuir a carga. É esse estalinho que você sente!','Quer diminuir os sustos? Evite arrastar os pés e mantenha a umidade do ambiente moderada.','Mas atenção! Esse choque estático não é igual ao da tomada. Nunca toque em fios expostos!']
audio=[];scenes=[];cursor=0
with tempfile.TemporaryDirectory() as d:
 for i,text in enumerate(texts):
  dst=Path(d)/'a.wav';subprocess.run([ff,'-v','error','-y','-i',str(p/'audio'/f'viral-{i+1:02}.wav'),'-af','atempo=1.06','-ar',str(sr),'-ac','1',str(dst)],check=True)
  a,_=sf.read(dst,dtype='float32');dur=len(a)/sr;scenes.append({'start':round(cursor,3),'end':round(cursor+dur+.12,3)});audio.extend([a,np.zeros(int(.12*sr),np.float32)]);cursor+=dur+.12
mix=np.concatenate(audio);frames=int(np.ceil(len(mix)/sr*30));mix=np.pad(mix,(0,int(frames/30*sr)-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
speech=[]
for i in range(int(scenes[0]['end']*30)+1):
 x=mix[i*800:(i+1)*800];r=np.sqrt(np.mean(x*x)) if len(x) else 0;speech.append(round(float(np.clip((r-.013)*7,0,1)),3))
# Manually aligned to the spoken pauses in this exact master.
caps=[
 {'start':.22,'end':.74,'text':'Ai!'},
 {'start':1.16,'end':3.05,'text':'Por que eu levei choque na maçaneta?'},
 {'start':3.73,'end':4.87,'text':'Parece mágica,'},
 {'start':5.14,'end':7.98,'text':'mas a resposta pode estar debaixo dos seus pés!'},
 {'start':8.55,'end':9.94,'text':'Ao andar pelo tapete,'},
 {'start':10.17,'end':13.16,'text':'o contato com seus pés pode transferir elétrons,'},
 {'start':13.44,'end':15.80,'text':'pequenas partículas com carga elétrica.'},
 {'start':16.49,'end':19.32,'text':'Aí seu corpo acumula eletricidade estática.'},
 {'start':19.77,'end':23.20,'text':'Quando o ar está seco, essa carga pode ficar ali por mais tempo.'},
 {'start':23.87,'end':27.10,'text':'Mas quando seu dedo chega perto da maçaneta de metal,'},
 {'start':27.37,'end':28.47,'text':'acontece isto!'},
 {'start':29.16,'end':33.90,'text':'Uma faísca minúscula pode pular pelo ar e redistribuir a carga.'},
 {'start':34.23,'end':36.0,'text':'É esse estalinho que você sente!'},
 {'start':36.57,'end':38.0,'text':'Quer diminuir os sustos?'},
 {'start':38.30,'end':42.7,'text':'Evite arrastar os pés e mantenha a umidade do ambiente moderada.'},
 {'start':43.30,'end':44.21,'text':'Mas atenção!'},
 {'start':44.58,'end':47.36,'text':'Esse choque estático não é igual ao da tomada.'},
 {'start':47.72,'end':49.8,'text':'Nunca toque em fios expostos!'},
]
(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':frames,'speech':speech},ensure_ascii=False,indent=2));print('duration',frames/30,'frames',frames);print(scenes)
