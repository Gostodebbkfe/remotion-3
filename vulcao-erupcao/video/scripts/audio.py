from pathlib import Path
import json,numpy as np,soundfile as sf
p=Path(__file__).resolve().parents[2];sr=24000
parts=[('01',['Como um vulcão entra em erupção?','Será que a Terra está espremendo','um tubo gigante de pasta de dente?']),('02',['Téo observa uma imagem de um vulcão','em um centro de visitantes,','longe da área de perigo.','Por baixo da superfície, existe magma:','uma mistura de rocha derretida,','cristais e gases.']),('03',['Em algumas regiões, o magma pode se acumular','em reservatórios abaixo do vulcão.','Como é menos denso que muitas rochas ao redor,','ele pode subir por fraturas na crosta.']),('04',['Enquanto o magma sobe,','a pressão ao redor diminui,','e os gases dissolvidos formam bolhas','que se expandem.','Imagine uma bebida com gás ao abrir a tampa,','mas com rocha quente!']),('05',['Se o magma e os gases encontram caminho','até a superfície, acontece uma erupção.','Quando o magma sai para fora,','passa a ser chamado de lava.','E sim: lava é quentíssima!']),('06',['Algumas erupções deixam a lava escorrer.','Outras podem ser explosivas,','lançando cinzas, gases','e fragmentos de rocha.','A quantidade de gás e a facilidade','com que o magma flui','ajudam a fazer essa diferença.']),('07',['Vulcões são fascinantes, mas perigosos:','siga sempre os alertas das autoridades','e fique longe das áreas interditadas.','E você? Qual parte de um vulcão','mais chamou sua atenção?','Comenta vulcão!'])]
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
