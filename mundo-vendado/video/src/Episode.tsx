import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {WalkerModel} from './components/models/WalkerModel';

const Box:React.FC<{p:[number,number,number],s:[number,number,number],c:string,r?:[number,number,number]}> = ({p,s,c,r=[0,0,0]}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={1} flatShading/></mesh>;
const blend=(t:number,a:number,b:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const Camera:React.FC<{t:number}> = ({t})=>{ const c=useThree(s=>s.camera); let x=0,y=1.6,z=5,tx=0,ty=1.35;
 if(t<10){let k=blend(t,5,10); x=-.52+k*.6;y=1.72;z=2.2+k*4.2;tx=x;ty=1.70-k*.4;}
 else if(t<17){x=-.52;y=1.8;z=5.3;tx=-.35;ty=1.35;}
 else if(t<25){let k=blend(t,17,25);x=1.48;y=1.35;z=2.6-k*.35;tx=1.48;ty=1.1;}
 else if(t<33){x=-.52;y=1.72;z=2.65;tx=-.52;ty=1.65;}
 else if(t<40){x=1.52;y=1.4;z=2.6;tx=1.52;ty=1.12;}
 else if(t<50){x=.1;y=1.8;z=6.8;tx=.1;ty=1.28;}
 else if(t<58){x=1.35;y=2.0;z=4.9;tx=1.35;ty=1.65;}
 else if(t<66){let k=blend(t,58,66);x=1.28;y=1.25;z=3.4-k*.65;tx=1.28;ty=1.01;}
 else if(t<75){x=.15;y=1.8;z=6.4;tx=.15;ty=1.28;}
 else if(t<80){x=1.28;y=1.18;z=2.95;tx=1.28;ty=1.03;}
 else if(t<85){x=-1.8;y=1.9;z=3.9-(t-80)*.18;tx=-1.8;ty=1.62;}
 else {x=-.52;y=1.72;z=2.6-(t-85)*.10;tx=-.52;ty=1.65;}
 c.position.set(x,y,z);c.lookAt(tx,ty,0);c.updateProjectionMatrix();return null;};
const Bird:React.FC<{x:number;t:number}> = ({x,t})=>{const quiet=t>=75;const flutter=(t>=10&&t<25)||(!quiet&&t>58&&t<70);return <group position={[x,.90,-.83]} rotation={[0,quiet?0:Math.sin(t*3+x)*.22,0]}><mesh><icosahedronGeometry args={[.095,0]}/><meshStandardMaterial color="#c89449" flatShading/></mesh><mesh position={[0,.05,.06]}><sphereGeometry args={[.052,7,5]}/><meshStandardMaterial color="#e6c17f"/></mesh><mesh position={[0,.04,.12]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.02,.06,4]}/><meshStandardMaterial color="#d48145"/></mesh><mesh position={[.07,0,0]} rotation={[0,0,flutter?Math.sin(t*15)*.8:.1]}><boxGeometry args={[.09,.025,.08]}/><meshStandardMaterial color="#8b6038"/></mesh></group>};
const Scene:React.FC<{t:number;frame:number}> = ({t,frame})=>{const past=t>=10&&t<25;const walk=t>=40&&t<49;const walkX=walk?-.9+(t-40)*.075:-.52;return <>
 <color attach="background" args={['#18242a']}/><fog attach="fog" args={['#273438',7,18]}/><ambientLight intensity={1.15} color="#aebfbd"/><directionalLight position={[3,6,5]} intensity={2} color="#ffe2a8"/><pointLight position={[-2,2,1]} intensity={past?7+2*Math.sin(t*18):7} color="#d6a15d" distance={6}/>
 <Box p={[0,-.09,0]} s={[12,.18,12]} c="#544e3e"/><Box p={[0,2.5,-2.6]} s={[9,5,.2]} c="#444b42"/><Box p={[-3.5,2.5,0]} s={[.2,5,5]} c="#3d4740"/>
 <Box p={[1.65,2.25,-2.46]} s={[1.65,2.1,.08]} c="#aab8a3"/><Box p={[1.65,2.25,-2.37]} s={[1.42,1.87,.05]} c={past?'#9fae9a':'#263c3a'}/>
 {(t<10||t>=50)&&[1.5,1.9,2.3,2.7,3.1].map((y,i)=><Box key={i} p={[1.65,y,-2.28]} s={[1.85,.16,.1]} c={i%2?'#72563c':'#604a36'} r={[0,0,i%2?.10:-.08]}/>)}
 <Box p={[-1.8,2,-2.4]} s={[1.3,3.5,.14]} c="#262e2c"/><Box p={[-1.8,2,-2.28]} s={[1.08,3.2,.1]} c="#66513b"/><Box p={[-1.44,1.5,-2.18]} s={[.09,.09,.08]} c="#b4955d"/>
 <Box p={[1.36,.52,-.9]} s={[1.8,.14,.8]} c="#72563d"/><Box p={[.66,.23,-.9]} s={[.12,.5,.66]} c="#514032"/><Box p={[2.07,.23,-.9]} s={[.12,.5,.66]} c="#514032"/>
 <group position={[1.32,.6,-.83]}><Box p={[0,.025,0]} s={[.7,.05,.5]} c="#99734a"/><Box p={[0,.75,0]} s={[.7,.04,.5]} c="#99734a"/>{[-.32,-.16,0,.16,.32].map((x,i)=><Box key={i} p={[x,.39,.24]} s={[.015,.72,.015]} c="#9eaa91"/>)}{[-.32,.32].map((x,i)=><Box key={i} p={[x,.39,-.24]} s={[.015,.72,.015]} c="#9eaa91"/>)}<Box p={[0,.20,0]} s={[.6,.025,.025]} c="#846542"/></group><Bird x={1.19} t={t}/><Bird x={1.47} t={t}/>
 {/* Rádio e celular: objetos de narrativa em destaque nos planos de corte. */}
 {(t>=10&&t<25)&&<group position={[1.3,.72,-.1]}><Box p={[0,0,0]} s={[.75,.35,.2]} c="#342c26"/><Box p={[-.12,.02,.11]} s={[.37,.19,.025]} c="#bd9a60"/>{[-.24,-.18,-.12,-.06,0].map((x,i)=><Box key={i} p={[x,.02,.13]} s={[.01,.15,.01]} c="#62523e"/>)}<mesh position={[.24,.02,.12]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.06,.06,.025,12]}/><meshStandardMaterial color="#c6ac82"/></mesh></group>}
 {(t>=25&&t<40)&&<group position={[1.5,.7,-.1]} rotation={[-.18,0,0]}><Box p={[0,0,0]} s={[.33,.56,.06]} c="#161d1d"/><Box p={[0,0,.035]} s={[.29,.49,.01]} c="#b04434"/><Box p={[0,.12,.043]} s={[.19,.025,.01]} c="#f4daba"/><Box p={[0,.04,.043]} s={[.22,.014,.01]} c="#e8c8ad"/><Box p={[0,0,.043]} s={[.18,.014,.01]} c="#e8c8ad"/><Box p={[0,-.04,.043]} s={[.20,.014,.01]} c="#e8c8ad"/></group>}
 <WalkerModel blindfold={!past} position={[walkX,0,.1]} frame={frame} walkPhase={walk?(t-40)*4:0} walkAmp={walk?.28:0} headYawDeg={t>75?Math.sin(t*2)*5:Math.sin(t)*3} headRollDeg={t>75?4:0} speech={((t<7.3)||(t>=85&&t<89))?.15+Math.abs(Math.sin(frame*.28))*.55:0}/>
 </>};
const captions:[number,number,string][]=[
 [0,3.2,'VOCÊ CONSEGUIRIA SOBREVIVER'],[3.2,5.1,'SEM ABRIR OS OLHOS?'],[5.1,7.4,'TRÊS DIAS ATRÁS, EU TAMBÉM ACHAVA QUE NÃO.'],
 [10,12.5,'TUDO COMEÇOU COM UM RUÍDO.'],[12.5,15.7,'PRIMEIRO NO RÁDIO, DEPOIS NAS RUAS.'],[15.7,19.1,'QUEM OLHAVA PELA JANELA FICAVA IMÓVEL...'],[19.1,23.2,'COMO SE ESCUTASSE ALGO QUE NINGUÉM MAIS PODIA OUVIR.'],
 [25,27.4,'A ÚLTIMA MENSAGEM DIZIA:'],[27.4,30.7,'CUBRA OS OLHOS.'],[30.7,33.2,'NÃO PROCURE A ORIGEM DO SOM.'],[33.2,35.5,'EU NÃO SABIA O QUE ESTAVA LÁ FORA.'],[35.5,37.5,'SÓ SABIA QUE PRECISAVA OBEDECER.'],
 [40,43.2,'APRENDI A CONTAR MEUS PASSOS,'],[43.2,47.6,'A RECONHECER CADA MÓVEL PELO TOQUE E A GUARDAR ÁGUA.'],[47.6,50,'MINHA CASA VIROU MEU MAPA...'],[50,52.1,'E MINHA VENDA, MINHA PROTEÇÃO.'],
 [58,61,'ENTÃO DESCOBRI QUE NÃO ESTAVA SOZINHO.'],[61,65.4,'ENQUANTO OS PÁSSAROS CANTAVAM, EU SABIA QUE PODIA ME MOVER.'],[65.4,69.8,'QUANDO ALGO SE APROXIMAVA... ELES SE CALAVAM.'],
 [75,79,'E AGORA, DEPOIS DE TRÊS DIAS, ELES FICARAM EM SILÊNCIO.'],[79,81,'TEM ALGUÉM NA PORTA.'],[81,83.6,'A PERGUNTA É...'],[83.6,87,'SERÁ QUE AINDA É ALGUÉM?'],[88,90,'CONTINUA...']];
export const Episode:React.FC=()=>{const frame=useCurrentFrame(),t=frame/24;const cap=captions.find(([a,b])=>t>=a&&t<b)?.[2]??'';const alert=t>=33&&t<40;const flash=t>=10&&t<25;return <AbsoluteFill style={{background:'#172325',fontFamily:'Arial, sans-serif'}}><ThreeCanvas width={1080} height={1920} camera={{fov:40,near:.1,far:100}}><Camera t={t}/><Scene t={t} frame={frame}/></ThreeCanvas>{[0,10,25,40,58,75].map((s,i)=><Sequence key={s} from={s*24}><Audio src={staticFile(`ep1-0${i+1}.mp3`)}/></Sequence>)}<Audio src={staticFile('ep1-ambiente.mp3')} volume={0.42}/><AbsoluteFill style={{pointerEvents:'none',background:'linear-gradient(180deg,rgba(0,0,0,.48),transparent 24%,transparent 68%,rgba(0,0,0,.80))'}}/><div style={{position:'absolute',top:90,left:65,color:'#d5c4a7',letterSpacing:5,fontWeight:800,fontSize:27}}>MUNDO VENDADO <span style={{color:'#c18959'}}> / </span> EPISÓDIO 01</div>{flash&&<div style={{position:'absolute',top:160,left:65,color:'#e2c69e',letterSpacing:3,fontSize:25,fontWeight:700}}>TRÊS DIAS ANTES</div>}{alert&&<div style={{position:'absolute',top:310,left:90,right:90,padding:'22px 25px',textAlign:'center',color:'#fff3da',background:'rgba(117,34,26,.85)',border:'2px solid #e3a676',fontWeight:800,fontSize:31,letterSpacing:2}}>ALERTA DE EMERGÊNCIA<br/><span style={{fontSize:25}}>CUBRA OS OLHOS</span></div>}<div style={{position:'absolute',bottom:240,left:55,right:55,textAlign:'center',color:'#fff6dd',fontWeight:900,fontSize:56,lineHeight:1.16,textShadow:'0 4px 14px #000'}}>{cap}</div><div style={{position:'absolute',bottom:92,left:0,right:0,textAlign:'center',color:'#c8b9a1',letterSpacing:4,fontSize:24}}>O PRIMEIRO DIA</div></AbsoluteFill>};
