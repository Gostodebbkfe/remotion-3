from pathlib import Path
import numpy as np, soundfile as sf, subprocess, json, tempfile, os, shutil
r=Path(__file__).resolve().parents[2];sr=24000;ff=os.environ.get('FFMPEG_BINARY') or shutil.which('ffmpeg') or str(Path(__file__).resolve().parents[1]/'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg')
bounds=[[0,3.25,9.0,15.1,21.44],[0,5.3,11.25,17.7,23.24],[0,5.85,12.22,17.34,23.8],[0,6.02,12.66,19.55,28.48]]
texts=[['Como um avião tão pesado consegue voar?','A resposta não é que ele fica mais leve: quatro forças atuam nele durante o voo.','O peso puxa o avião para baixo, enquanto a sustentação atua principalmente para cima.','Os motores produzem empuxo para a frente, e a resistência do ar age contra o movimento.'],['Para decolar, o avião acelera pela pista, impulsionado pelos motores.','Com velocidade suficiente, as asas interagem com o ar e produzem sustentação.','Vamos olhar de perto: a asa tem um formato próprio e encontra o ar com um ângulo de ataque.','Ao passar pela asa, o ar muda de direção e é desviado também para baixo.'],['Ao mudar o movimento do ar, a asa recebe uma força em sentido oposto: para cima.','Ao mesmo tempo, há diferença de pressão entre as superfícies da asa, contribuindo para a sustentação.','Não é verdade que o ar de cima e o de baixo precise se encontrar ao mesmo tempo.','Formato, ângulo e velocidade influenciam a sustentação; não é apenas o formato da asa.'],['Na decolagem e no pouso, os flapes alteram a asa para ajudar em velocidades menores.','Durante o voo, o piloto ajusta a trajetória com superfícies móveis e controla a potência dos motores.','Se o ângulo de ataque ficar grande demais, o escoamento pode se separar e a asa perder sustentação: é o estol.','Então o avião voa graças à interação das asas com o ar, enquanto motores e controles ajudam a manter o voo.']]
# Four continuous recordings retain natural speech; modest uniform acceleration fits 90 s.
voice=np.zeros(sr*90,dtype=np.float32);caps=[];cursor=.1; speed=1.11
with tempfile.TemporaryDirectory() as d:
 for k in range(4):
  src=r/'audio'/f'parte{k+1}.wav';out=Path(d)/f'{k}.wav';subprocess.run([str(ff),'-hide_banner','-loglevel','error','-y','-i',str(src),'-af',f'atempo={speed}',str(out)],check=True)
  a,s=sf.read(out,dtype='float32');a=a.mean(axis=1) if a.ndim>1 else a
  if s!=sr:
   from scipy.signal import resample_poly
   a=resample_poly(a,sr,s)
  start=int(cursor*sr);n=min(len(a),len(voice)-start);voice[start:start+n]=a[:n]
  for j in range(4):caps.append({'start':round(cursor+bounds[k][j]/speed+.1,2),'end':round(cursor+bounds[k][j+1]/speed-.06,2),'text':texts[k][j]})
  cursor+=len(a)/sr+.20
# Put the complete takeoff passage directly after the hook, preserving 90 s.
# All splice points fall in quiet gaps; captions follow the same sample-exact edit.
cut1, cut2, cut3 = (int(round(frame / 30 * sr)) for frame in (93, 585, 893))
voice = np.concatenate([voice[:cut1], voice[cut2:cut3], voice[cut1:cut2], voice[cut3:]])
newcaps=[]
for i in [0,4,5,1,2,3,*range(6,16)]:
 c=caps[i].copy()
 shift = -16.4 if i in (4,5) else 308/30 if i in (1,2,3) else 0
 c['start']=round(c['start']+shift,3); c['end']=round(c['end']+shift,3)
 newcaps.append(c)
caps=newcaps
print('ends',cursor, caps)
t=np.arange(len(voice))/sr;music=np.zeros_like(voice)
notes=[196,246.94,293.66,329.63,220,261.63,293.66,246.94]
for k in range(180):
 i=int(k*.5*sr);n=min(sr,len(voice)-i);u=np.arange(n)/sr;music[i:i+n]+=(.003*np.exp(-u*4)*np.sin(2*np.pi*notes[k%8]*u)).astype('float32')
sf.write(r/'video/public/audio/master.wav',np.clip(voice+music,-.98,.98),sr,subtype='PCM_16');(r/'video/src/data/captions.json').write_text(json.dumps(caps,ensure_ascii=False,indent=2))
