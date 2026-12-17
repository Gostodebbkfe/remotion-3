from pathlib import Path
import json,subprocess,tempfile,soundfile as sf,numpy as np,re
p=Path(__file__).resolve().parents[2]; ff=str(Path(__file__).resolve().parents[1]/'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg'); sr=24000
texts=['Ué! Ontem esse pão estava macio e a bolacha crocante. Por que agora o pão ficou duro e a bolacha ficou mole?', 'Os dois mudam com o tempo, mas por motivos diferentes. Vamos olhar primeiro para dentro do pão.', 'Quando a massa assa, o amido absorve água e sua estrutura se desorganiza. É parte do que deixa o miolo macio.', 'Depois que o pão esfria, as cadeias de amido começam a se reorganizar. Aos poucos, o miolo fica mais firme. Esse processo se chama retrogradação.', 'A água também pode mudar de lugar dentro do pão ou escapar para o ar. Mas ele pode endurecer mesmo quando quase não perde água.', 'Já uma bolacha crocante começa bem seca. Se ficar exposta em um ambiente úmido, ela absorve água do ar.', 'Essa umidade deixa a estrutura menos quebradiça. Por isso, em vez de fazer aquele creque, ela amolece.', 'Para conservar a crocância, guarde as bolachas em um pote bem fechado. Já o pão pode ser embalado e congelado para durar mais tempo.', 'Aquecer o pão pode amaciar o miolo por um tempo, mas não recupera alimento estragado. Se tiver mofo, descarte o pão inteiro.', 'Então é isso: no pão, o amido se reorganiza; na bolacha crocante, a umidade do ar pode entrar. Mesma cozinha, mudanças diferentes!']
audio=[]; caps=[];scenes=[];cursor=0
with tempfile.TemporaryDirectory() as d:
 for i,text in enumerate(texts):
  dst=Path(d)/'a.wav';subprocess.run([ff,'-v','error','-y','-i',str(p/'audio'/f'{i+1:02}.wav'),'-af','atempo=1.08','-ar',str(sr),'-ac','1',str(dst)],check=True)
  a,_=sf.read(dst,dtype='float32');dur=len(a)/sr;scenes.append({'start':round(cursor,3),'end':round(cursor+dur+.22,3)})
  sentences=re.split(r'(?<=[.!?])\s+',text); weights=[len(x) for x in sentences];pos=cursor
  for sentence,w in zip(sentences,weights):
   span=dur*w/sum(weights);caps.append({'start':round(pos,3),'end':round(pos+span-.04,3),'text':sentence});pos+=span
  audio.extend([a,np.zeros(int(.22*sr),dtype=np.float32)]);cursor+=dur+.22
mix=np.concatenate(audio);total=int(np.ceil(len(mix)/sr*30)/30*sr);mix=np.pad(mix,(0,total-len(mix)));sf.write(p/'video/public/audio/master.wav',mix,sr,subtype='PCM_16')
(p/'video/src/data.json').write_text(json.dumps({'scenes':scenes,'caps':caps,'frames':int(total/sr*30)},ensure_ascii=False,indent=2));print('duration',total/sr,'frames',int(total/sr*30));print(scenes)
