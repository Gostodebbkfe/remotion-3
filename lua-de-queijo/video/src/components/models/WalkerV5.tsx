import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import React, {useMemo} from "react";
import { PALETTE } from "../../theme";
import { clamp, lerp } from "../../utils/animation";

// Personagem 3D low-poly detalhado (walkerA = herói do gancho; walkerB = observador oposto).
// Orientação local: frente = +z, cima = +y, esquerda do personagem = +x.
// Origem y = 0 na sola dos tênis (altura total ≈ 1.98 u3d antes de `scale`).

const RoundedGeom:React.FC<{size:[number,number,number];radius?:number}>=({size,radius=.025})=>{const geometry=useMemo(()=>new RoundedBoxGeometry(size[0],size[1],size[2],4,Math.min(radius,...size.map(x=>x/2-.0005))),[size[0],size[1],size[2],radius]);return <primitive object={geometry} attach="geometry"/>};

export type WalkerVariant = "heroA" | "walkerB";

export type WalkerModelProps = {
  variant?: WalkerVariant;
  position?: [number, number, number];
  /** Rotação Y em radianos (0 = olha para +z, PI/2 = +x, -PI/2 = -x, PI = -z). */
  yaw?: number;
  /** Escala uniforme (0 = oculto). */
  scale?: number;
  /** Inclinação da cabeça para cima em graus (positivo = olhando para o céu). */
  headPitchDeg?: number;
  /** Giro horizontal extra da cabeça em graus (positivo = esquerda do personagem). */
  headYawDeg?: number;
  /** Inclinação lateral curiosa da cabeça em graus. */
  headRollDeg?: number;
  /** 0 = postura relaxada/andando; 1 = pose curiosa do gancho (mão perto do queixo, sobrancelha erguida). */
  curious?: number;
  /** Fase da caminhada em radianos (0 = parado). */
  walkPhase?: number;
  /** Amplitude da caminhada (0 = parado, 1 = passo normal/rápido). */
  walkAmp?: number;
  /** Frame global para micro-respiração e brisa suave no cachecol (100% determinístico). */
  frame?: number;
  /** Multiplicador de tamanho global do personagem (padrão 1). */
  modelScale?: number;
  pointSky?: number;
  pointShip?: number;
  sitting?: number;
  airPose?: number;
  landingPose?: number;
  freefallPose?: number;
  bathTowel?: boolean;
  beachOutfit?: boolean;
  beachRelaxTime?: number;
  inspectHand?: number;
  careAction?: number;
  careTime?: number;
  ballAction?: number;
  shower?: boolean;
  mirrorWipe?: number;
  showGroundShadow?: boolean;
  liftButton?: number;
  yawn?: number;
  icePose?: boolean;
  fridgeAction?: number;
  speech?: number;
  astronaut?: boolean;
  visorReach?: number;
  biscuit?: boolean;
  hugCheese?: number;
};

const DEG = Math.PI / 180;

// Two segment inverse kinematics keeps the shoulder, elbow and hand connected.
const FridgeArm: React.FC<{time:number;breath:number;jacket:string;skin:string;yaw:number}> = ({time,breath,jacket,skin,yaw}) => {
 const ease=(v:number)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 const mix=(a:THREE.Vector3,b:THREE.Vector3,k:number)=>a.clone().lerp(b,k);
 const angle=1.35*ease((Math.min(time,1.15)-.75)/1.15);
 const handle=new THREE.Vector3(1.16-.69*Math.cos(angle)+.055*Math.sin(angle),1.36,.275+.69*Math.sin(angle)+.055*Math.cos(angle));
 const resting=new THREE.Vector3(.26,1.00,.50), reach=new THREE.Vector3(.72,1.28,.34), bump=new THREE.Vector3(.56,1.28,.34), show=new THREE.Vector3(-.40,1.28,.83);
 let world=mix(resting,handle,ease(time/.72));
 if(time>=1.15)world=mix(handle,reach,ease((time-1.15)/1.5));
 if(time>=2.65)world=mix(reach,bump,ease((time-2.65)/.80));
 if(time>=3.45)world=mix(bump,show,ease((time-3.45)/1.55));
 const wrist=new THREE.Vector3((world.x+.03)/.88,world.y/.88-.88-breath,(world.z-.54)/.88).applyAxisAngle(new THREE.Vector3(0,1,0),-yaw);
 const shoulder=new THREE.Vector3(-.315,.46,0), delta=wrist.clone().sub(shoulder),dist=delta.length(),dir=delta.clone().normalize();
 const bend=new THREE.Vector3(-dir.y,dir.x,0).normalize();
 const elbow=shoulder.clone().add(wrist).multiplyScalar(.5).addScaledVector(bend,Math.sqrt(Math.max(.0025,.27*.27-(dist/2)*(dist/2))));
 const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);return <mesh position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.94,d.length(),8]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>};
 return <group><mesh position={shoulder}><dodecahedronGeometry args={[.095,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.072)}<mesh position={elbow}><dodecahedronGeometry args={[.067,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.057)}<group position={wrist} rotation={[0,0,-1.15*ease((time-4.4)/.65)]}><mesh><dodecahedronGeometry args={[.06,0]}/><meshStandardMaterial color={skin} flatShading/></mesh><mesh position={[.04,.015,0]} rotation={[0,0,-1.25]}><cylinderGeometry args={[.018,.018,.10,6]}/><meshStandardMaterial color={skin} flatShading/></mesh>{time>=3.45&&<group position={[.057,.062,-.03]}><mesh><boxGeometry args={[.10,.10,.09]}/><meshStandardMaterial color="#8ed9f3" transparent opacity={.82} roughness={.3} flatShading/></mesh><lineSegments><edgesGeometry args={[new THREE.BoxGeometry(.10,.10,.09)]}/><lineBasicMaterial color="#e5fcff"/></lineSegments></group>}</group></group>;
};

const LiftArm:React.FC<{time:number;breath:number;jacket:string;skin:string}> = ({time,breath,jacket,skin})=>{
 const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const shoulder=new THREE.Vector3(.315,.46,0),rest=new THREE.Vector3(.38,.02,.02),touch=new THREE.Vector3(.674,.1956-breath,.42);
 const k=ease((time-.15)/.7)*(1-ease((time-1.15)/.7)),wrist=rest.clone().lerp(touch,k),delta=wrist.clone().sub(shoulder),dir=delta.clone().normalize(),distance=delta.length();
 const elbow=shoulder.clone().add(wrist).multiplyScalar(.5).addScaledVector(new THREE.Vector3(dir.y,-dir.x,0).normalize(),Math.sqrt(Math.max(.001,.27*.27-distance*distance/4)));
 const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.94,d.length(),8]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>};
 return <group><mesh position={shoulder}><dodecahedronGeometry args={[.092,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.07)}<mesh position={elbow}><dodecahedronGeometry args={[.062,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.057)}<group position={wrist}><mesh><dodecahedronGeometry args={[.055,0]}/><meshStandardMaterial color={skin} flatShading/></mesh><mesh position={[0,0,-.055*k]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.016,.018,.12,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group></group>};

const PointArm:React.FC<{amount:number;jacket:string;skin:string}>=({amount,jacket,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),elbow=new THREE.Vector3(.33,.18,0).lerp(new THREE.Vector3(.44,.63,0),amount),wrist=new THREE.Vector3(.34,-.06,0).lerp(new THREE.Vector3(.55,.84,.03),amount);const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}><cylinderGeometry args={[r,r*.94,a.distanceTo(b),8]}/><meshStandardMaterial color={jacket} flatShading/></mesh>};return <group><mesh position={shoulder}><dodecahedronGeometry args={[.092,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.07)}<mesh position={elbow}><dodecahedronGeometry args={[.06,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.055)}<group position={wrist}><mesh><dodecahedronGeometry args={[.055,0]}/><meshStandardMaterial color={skin} flatShading/></mesh><mesh position={[.025*amount,.045*amount,.01]} rotation={[0,0,-.4]}><cylinderGeometry args={[.014,.017,.09,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group></group>};

// Right arm points over the shoulder toward the ship; the two sleeve segments
// remain connected while the elbow moves outward instead of twisting the wrist.
const ShipPointArm:React.FC<{amount:number;jacket:string;skin:string}>=({amount,jacket,skin})=>{
 const k=Math.max(0,Math.min(1,amount));
 const shoulder=new THREE.Vector3(-.315,.46,0);
 const elbow=new THREE.Vector3(-.33,.18,0).lerp(new THREE.Vector3(-.48,.42,.18),k);
 const wrist=new THREE.Vector3(-.34,-.06,0).lerp(new THREE.Vector3(-.55,.50,.40),k);
 const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.92,r,d.length(),8]}/><meshStandardMaterial color={jacket} flatShading/></mesh>};
 return <group><mesh position={shoulder}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color={jacket}/></mesh>{bone(shoulder,elbow,.07)}<mesh position={elbow}><sphereGeometry args={[.06,10,8]}/><meshStandardMaterial color={jacket}/></mesh>{bone(elbow,wrist,.055)}<group position={wrist} rotation={[1.10*k,0,-.16*k]}><mesh scale={[.046,.052,.033]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={skin}/></mesh><mesh position={[-.025,.069,-.008]}><capsuleGeometry args={[.012,.085,4,8]}/><meshStandardMaterial color={skin}/></mesh>{[0,1,2].map(i=><mesh key={i} position={[-.005+i*.019,.035,.012]}><capsuleGeometry args={[.009,.024,4,8]}/><meshStandardMaterial color={skin}/></mesh>)}<mesh position={[.05,.005,.008]} rotation={[0,0,-.9]}><capsuleGeometry args={[.012,.04,4,8]}/><meshStandardMaterial color={skin}/></mesh></group></group>;
};

const WipeArm:React.FC<{amount:number;skin:string}>=({amount,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),a=Math.max(0,Math.min(1,amount)),wrist=new THREE.Vector3(.29,.78,.41+.08*a),delta=wrist.clone().sub(shoulder),dir=delta.clone().normalize(),dist=delta.length(),elbow=shoulder.clone().add(wrist).multiplyScalar(.5).add(new THREE.Vector3(.08,-.08,-.05));const bone=(p:THREE.Vector3,q:THREE.Vector3,r:number)=>{const d=q.clone().sub(p);return <mesh position={p.clone().add(q).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.9,r,d.length(),8]}/><meshStandardMaterial color={skin} roughness={.85} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.09,9,7]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.075)}<mesh position={elbow}><sphereGeometry args={[.06,9,7]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.055)}<mesh position={wrist}><sphereGeometry args={[.065,12,8]}/><meshStandardMaterial color={skin}/></mesh></group>};

const InspectArm:React.FC<{amount:number;skin:string}>=({amount,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),elbow=new THREE.Vector3(.33,.18,0).lerp(new THREE.Vector3(.42,.34,.12),amount),wrist=new THREE.Vector3(.34,-.06,0).lerp(new THREE.Vector3(.45,.57,.16),amount);const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{let d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}><cylinderGeometry args={[r,r*.93,a.distanceTo(b),10]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.088,10,8]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.066)}<mesh position={elbow}><sphereGeometry args={[.06,10,8]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.05)}<group position={wrist}><mesh position={[0,.035,0]} scale={[.065,.07,.025]}><sphereGeometry args={[1,12,9]}/><meshStandardMaterial color={skin}/></mesh>{[-.037,-.012,.012,.037].map((x,i)=><mesh key={i} position={[x,.105+(i===1||i===2?.006:0),0]}><capsuleGeometry args={[.010,.037,4,8]}/><meshStandardMaterial color={skin}/></mesh>)}<mesh position={[-.065,.045,0]} rotation={[0,0,.8]}><capsuleGeometry args={[.012,.04,4,8]}/><meshStandardMaterial color={skin}/></mesh></group></group>};
const BallArm:React.FC<{time:number;breath:number;skin:string}>=({time,breath,skin})=>{const e=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},reach=e((time-.35)/1.8),grip=e((time-2.1)/1.15),lift=e((time-3.5)/2),shoulder=new THREE.Vector3(.315,.46,0),wrist=new THREE.Vector3(.37,.03,.03).lerp(new THREE.Vector3(.69,.04-breath,.13),reach).add(new THREE.Vector3(0,.27*lift,0)),elbow=shoulder.clone().lerp(wrist,.48).add(new THREE.Vector3(-.03,-.12,.04));const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{let d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.88,r,d.length(),12]}/><meshStandardMaterial color={skin} roughness={.8}/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.09,12,10]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.072)}<mesh position={elbow}><sphereGeometry args={[.065,12,10]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.057)}<group position={wrist}><mesh position={[.04,0,0]} scale={[.085,.065,.038]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={skin} roughness={.8}/></mesh>{[0,1,2,3].map(i=>{const x=.045+i*.032,y=.055+grip*.058,z=.025+i*.028;return <group key={i}><mesh position={[x,y,z]} rotation={[0,0,-1.05]}><capsuleGeometry args={[.012,.040,5,10]}/><meshStandardMaterial color={skin}/></mesh></group>})}<mesh position={[.075,-.065-grip*.035,.065]} rotation={[0,0,-1.05]}><capsuleGeometry args={[.016,.07,5,10]}/><meshStandardMaterial color={skin}/></mesh></group></group>};
const CareBone:React.FC<{a:THREE.Vector3;b:THREE.Vector3;r:number;color:string}>=({a,b,r,color})=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.9,r,d.length(),12]}/><meshStandardMaterial color={color} roughness={.85}/></mesh>};
const CareTargetArm:React.FC<{skin:string;jacket:string;mode:number;time:number}>=({skin,jacket,mode,time})=>{
 const shoulder=new THREE.Vector3(.315,.46,0),elbow=new THREE.Vector3(.37,.22,.03),wrist=new THREE.Vector3(.41,.37,.13);
 const cuff=elbow.clone().lerp(wrist,.24),forearmStart=elbow.clone().lerp(wrist,.29);
 return <group>
  <mesh position={shoulder}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color={jacket}/></mesh>
  <CareBone a={shoulder} b={elbow} r={.076} color={jacket}/>
  <mesh position={elbow}><sphereGeometry args={[.073,16,12]}/><meshStandardMaterial color={jacket}/></mesh>
  <CareBone a={elbow} b={cuff} r={.069} color={jacket}/>
  <CareBone a={cuff.clone().lerp(elbow,.14)} b={forearmStart} r={.076} color="#146198"/>
  <CareBone a={forearmStart} b={wrist} r={.050} color={skin}/>
  <mesh position={[.39,.295,.165]} scale={[.029,.019,.006]} rotation={[0,0,.38]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color="#db8272" roughness={.9}/></mesh>
  <mesh position={[.39,.295,.172]} scale={[.009,.007,.004]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#b85e55"/></mesh>
  <group position={wrist} rotation={[0,0,.20]}>
   <mesh position={[0,.018,0]} scale={[.043,.050,.029]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={skin}/></mesh>
   {[-.029,-.010,.010,.029].map((x,i)=>{const len=[.035,.047,.049,.039][i];return <group key={i} position={[x,.052,.004]} rotation={[0,0,(1.5-i)*.07]}><mesh position={[0,len*.28,0]}><capsuleGeometry args={[.009,len,6,12]}/><meshStandardMaterial color={skin}/></mesh></group>})}
   <mesh position={[-.052,.017,.004]} rotation={[0,0,.90]}><capsuleGeometry args={[.012,.035,6,12]}/><meshStandardMaterial color={skin}/></mesh>
  </group>
 </group>};
const CareArm:React.FC<{mode:number;time:number;jacket:string;skin:string}>=({mode,time,jacket,skin})=>{
 const shoulder=new THREE.Vector3(-.315,.46,0),wave=mode===1?.025*Math.sin(time*7):0,reach=Math.min(1,Math.max(0,time/.95)),k=reach*reach*(3-2*reach),target=new THREE.Vector3(.310+wave,.30,.245),rest=new THREE.Vector3(-.32,.06,.13),wrist=rest.clone().lerp(target,k),elbow=shoulder.clone().lerp(wrist,.44).add(new THREE.Vector3(-.06,-.10,.30));
 const sleeveEnd=elbow.clone().lerp(wrist,.87),cuffEnd=elbow.clone().lerp(wrist,.93);
 return <group><mesh position={shoulder}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color={jacket}/></mesh><CareBone a={shoulder} b={elbow} r={.073} color={jacket}/><mesh position={elbow}><sphereGeometry args={[.070,16,12]}/><meshStandardMaterial color={jacket}/></mesh><CareBone a={elbow} b={sleeveEnd} r={.061} color={jacket}/><CareBone a={sleeveEnd} b={cuffEnd} r={.066} color="#146198"/>
 <group position={wrist}><mesh position={[.008,0,0]} scale={[.056,.043,.032]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={skin}/></mesh>
 {[-.029,-.010,.010,.029].map((y,i)=>{const len=[.040,.052,.054,.045][i];return <group key={i} position={[.048,y,.012]} rotation={[0,0,(i-1.5)*.08]}><mesh position={[len*.28,0,0]} rotation={[0,0,-Math.PI/2]}><capsuleGeometry args={[.009,len,6,12]}/><meshStandardMaterial color={skin}/></mesh><mesh position={[len*.69,0,.008]} scale={[.006,.004,.002]}><sphereGeometry args={[1,12,8]}/><meshBasicMaterial color="#eab49b"/></mesh></group>})}
 <mesh position={[.005,.045,.018]} rotation={[0,0,-.85]}><capsuleGeometry args={[.012,.038,6,12]}/><meshStandardMaterial color={skin}/></mesh>
 {mode===2&&<group position={[.055,-.005,-.045]} rotation={[0,0,-.35]}><mesh><boxGeometry args={[.14,.095,.035]}/><meshStandardMaterial color="#edf9f8" roughness={.95}/></mesh><mesh position={[0,0,.018]}><planeGeometry args={[.12,.075]}/><meshStandardMaterial color="#d6f0f0" roughness={1}/></mesh>{[-.04,0,.04].map((x,i)=><mesh key={i} position={[x,0,.02]}><boxGeometry args={[.004,.07,.003]}/><meshBasicMaterial color="#b3d9e0"/></mesh>)}</group>}</group></group>};
const SunGlasses:React.FC=()=> <group>{[-.098,.098].map((x,i)=><mesh key={i} position={[x,0,0]} scale={[1.2,.90,1]}><circleGeometry args={[.075,16]}/><meshBasicMaterial color="#17333c"/></mesh>)}<mesh position={[0,.005,.003]}><boxGeometry args={[.09,.018,.012]}/><meshBasicMaterial color="#172c32"/></mesh>{[-1,1].map((side,i)=><mesh key={i} position={[side*.195,0,-.035]} rotation={[0,side*.45,0]}><boxGeometry args={[.08,.015,.02]}/><meshBasicMaterial color="#172c32"/></mesh>)}</group>;
const RelaxArm:React.FC<{side:1|-1;time:number;skin:string}>=({side,time,skin})=>{const E=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};const glasses=E((time-.65)/.9)*(1-E((time-2.15)/.55));const drink=E((time-3.0)/.9)*(1-E((time-7.0)/.8));const shoulder=new THREE.Vector3(side*.315,.46,0),rest=new THREE.Vector3(side*.39,-.10,.10),destination=side===-1?new THREE.Vector3(-.246,.92,.31):new THREE.Vector3(.12,.52,.38),factor=side===-1?glasses:drink;const hand=rest.clone().lerp(destination,factor);const elbow=shoulder.clone().lerp(hand,.5).add(new THREE.Vector3(side*.09,-.12,.05));const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number,c:string)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.93,d.length(),8]}/><meshStandardMaterial color={c} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.092,10,8]}/><meshStandardMaterial color="#64c5cf"/></mesh>{bone(shoulder,elbow,.073,skin)}{bone(elbow,hand,.06,skin)}<mesh position={hand}><sphereGeometry args={[.07,10,8]}/><meshStandardMaterial color={skin}/></mesh>{side===-1&&time<1.55&&<group position={hand.clone().add(new THREE.Vector3(.246,0,0))} scale={[1.23,1.19,1.16]}><SunGlasses/></group>}{side===1&&time>2.6&&<group position={hand.toArray()}><mesh position={[.04,.05,.03]} scale={[1,.9,1]}><sphereGeometry args={[.14,12,8]}/><meshStandardMaterial color="#7d9e50" flatShading/></mesh><mesh position={[.04,.17,.03]}><cylinderGeometry args={[.075,.095,.025,10]}/><meshStandardMaterial color="#e8d1a1"/></mesh><mesh position={[-.04,.21,-.025]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-.16,.08,-.11).normalize())}><cylinderGeometry args={[.009,.009,.21,6]}/><meshStandardMaterial color="#f0c768"/></mesh></group>}</group>};
const CheeseArm:React.FC<{side:number;amount:number;jacket:string}>=({side,amount,jacket})=>{const shoulder=new THREE.Vector3(side*.315,.46,0), wrist=new THREE.Vector3(side*(.50-.33*amount),.18+.08*amount,.20+.16*amount),elbow=shoulder.clone().lerp(wrist,.48).add(new THREE.Vector3(side*.12,-.12,.06));const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}><cylinderGeometry args={[r,r*.9,a.distanceTo(b),9]}/><meshStandardMaterial color={jacket} flatShading/></mesh>};const shape=new THREE.Shape();shape.moveTo(-.14,-.09);shape.lineTo(.11,.12);shape.lineTo(.14,-.09);shape.closePath();return <group>{bone(shoulder,elbow,.075)}{bone(elbow,wrist,.06)}<mesh position={elbow}><sphereGeometry args={[.065,9,6]}/><meshStandardMaterial color={jacket}/></mesh><group position={wrist}><mesh><sphereGeometry args={[.065,10,8]}/><meshStandardMaterial color="#edf4f4"/></mesh><group position={[0,.11,.07]}><mesh><shapeGeometry args={[shape]}/><meshBasicMaterial color={side>0?'#f4dfa6':'#eba942'} side={THREE.DoubleSide}/></mesh><mesh position={[.04,-.01,.001]}><circleGeometry args={[.018,8]}/><meshBasicMaterial color="#d3a24b"/></mesh></group></group></group>};
const VisorArm:React.FC<{amount:number;frame:number;biscuit:boolean}>=({amount,frame,biscuit})=>{const k=Math.max(0,Math.min(1,amount)),shoulder=new THREE.Vector3(-.315,.46,0),rest=new THREE.Vector3(-.37,-.06,.03),touch=new THREE.Vector3(-.035+.01*Math.sin(frame*.14),.88+.015*Math.sin(frame*.12),.50),wrist=rest.lerp(touch,k),elbow=shoulder.clone().lerp(wrist,.5).add(new THREE.Vector3(-.14,-.09,.10)),bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.94,d.length(),9]}/><meshStandardMaterial color="#dae8ea" roughness={.9} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.095,10,8]}/><meshStandardMaterial color="#dae8ea"/></mesh>{bone(shoulder,elbow,.078)}<mesh position={elbow}><sphereGeometry args={[.07,10,8]}/><meshStandardMaterial color="#dae8ea"/></mesh>{bone(elbow,wrist,.064)}<group position={wrist}><mesh scale={[.065,.073,.04]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#f3f6f2"/></mesh>{[-.04,-.014,.014,.04].map((x,i)=><mesh key={i} position={[x,.07,.005]}><capsuleGeometry args={[.012,.04,4,7]}/><meshStandardMaterial color="#f3f6f2"/></mesh>)}{biscuit&&<group position={[0,.075,.075]}><mesh><circleGeometry args={[.105,20]}/><meshBasicMaterial color="#dfb476" side={THREE.DoubleSide}/></mesh>{[[-.04,.02],[.03,.035],[.01,-.04],[-.04,-.035],[.05,-.015]].map(([x,y],i)=><mesh key={i} position={[x,y,.001]}><circleGeometry args={[.009,8]}/><meshBasicMaterial color="#9c744b" side={THREE.DoubleSide}/></mesh>)}</group>}</group></group>};

export const WalkerModel: React.FC<WalkerModelProps> = ({
  variant = "heroA",
  position = [0, 0, 0],
  yaw = 0,
  scale = 1,
  headPitchDeg = 0,
  headYawDeg = 0,
  headRollDeg = 0,
  curious = 0,
  walkPhase = 0,
  walkAmp = 0,
  frame = 0,
  modelScale = 1,
  pointSky = 0,
  pointShip = 0,
  sitting = 0,
  airPose = 0,
  landingPose = 0,
  freefallPose = 0,
  bathTowel: bathTowelProp = false,
  beachOutfit = false,
  beachRelaxTime = -1,
  inspectHand = 0,
  careAction = 0,
  careTime = 0,
  ballAction = -1,
  shower = false,
  mirrorWipe = -1,
  showGroundShadow = true,
  liftButton = -1,
  yawn = 0,
  icePose = false,
  fridgeAction = -1,
  speech = 0,
  astronaut = false,
  visorReach = 0,
  biscuit = false,
  hugCheese = -1,
}) => {
  const fabric = useMemo(()=>{const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;const ctx=canvas.getContext("2d")!;ctx.fillStyle="#f5f5f5";ctx.fillRect(0,0,128,128);for(let i=0;i<128;i+=4){ctx.fillStyle="rgba(80,100,115,0.025)";ctx.fillRect(0,i,128,1);ctx.fillStyle="rgba(255,255,255,0.045)";ctx.fillRect(i,0,1,128)}const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,2);return tex},[]);
  if (scale <= 0.002) return null;

  const bathTowel = bathTowelProp || shower || beachOutfit;
  const isA = variant === "heroA";
  const jacket = astronaut ? "#dce9eb" : bathTowel ? PALETTE.walkerASkin : isA ? PALETTE.walkerAJacket : PALETTE.walkerBJacket;
  const jacketDark = astronaut ? "#9db9c0" : bathTowel ? "#dfa87f" : isA ? PALETTE.walkerAJacketDark : PALETTE.walkerBJacketDark;
  const jacketTrim = astronaut ? "#5e90aa" : isA ? "#7fd4ff" : "#fff1b8";
  const pants = astronaut ? "#d3e2e4" : bathTowel ? PALETTE.walkerASkin : isA ? PALETTE.walkerAPants : PALETTE.walkerBPants;
  const pantsCuff = astronaut ? "#7b9da8" : bathTowel ? "#d8a47d" : isA ? "#384b6e" : "#3a4a69";
  const shoe = astronaut ? "#c9dce1" : isA ? PALETTE.walkerAShoe : "#3b82f6";
  const skin = isA ? PALETTE.walkerASkin : PALETTE.walkerBSkin;
  const skinShade = isA ? "#dfa87f" : "#c4845a";
  const hair = isA ? PALETTE.walkerAHair : PALETTE.walkerBHair;
  const pack = isA ? PALETTE.walkerAPack : PALETTE.walkerBPack;
  const packAccent = isA ? "#f4a261" : "#f8c815";
  const eyeIris = isA ? "#1e4b7a" : "#3b2417";

  const cur = clamp(curious, 0, 1);
  const amp = clamp(walkAmp, 0, 1.25);

  // Ciclo articulado de caminhada (quadril, joelho, ombro, cotovelo, bob vertical)
  const strideL = Math.sin(walkPhase) * 0.58 * amp;
  const strideR = -strideL;
  const kneeL = Math.max(0, -Math.cos(walkPhase)) * 0.52 * amp;
  const kneeR = Math.max(0, Math.cos(walkPhase)) * 0.52 * amp;
  const bob = Math.abs(Math.sin(walkPhase)) * 0.055 * amp;
  const breath = Math.sin(frame * 0.09) * 0.012 + yawn * .018;
  const torsoTwist = Math.sin(walkPhase) * 0.08 * amp;
  const torsoLean = lerp(0.06 * amp, -0.09, cur); // no gancho, inclina levemente para trás admirando a Lua!
  const blinkPhase=frame%144;const blink=blinkPhase>=98&&blinkPhase<=104?Math.sin((blinkPhase-98)/6*Math.PI)*.9:0;
  const scarfSway = Math.sin(frame * 0.11 + 0.6) * 0.09 + 0.14 * amp;

  // Braço esquerdo (x = +0.29): balança andando ou relaxado ligeiramente aberto no gancho
  const armLShoulderX = lerp(strideR * 0.85, -0.22, cur);
  const armLShoulderZ = lerp(0.11, 0.22, cur) + yawn*.10 + airPose*1.05;
  const armLElbowX = lerp(-0.18 - Math.max(0, -strideR) * 0.4, -0.45, cur);

  // Braço direito (x = -0.29): no gancho (cur=1), ergue a mão perto do queixo pensando!
  const armRShoulderX = lerp(strideL * 0.85, -1.32, cur);
  const armRShoulderZ = lerp(-0.11, 0.28, cur) - yawn*.10 - airPose*1.05;
  const armRShoulderY = lerp(0, 0.36, cur);
  const armRElbowX = lerp(-0.18 - Math.max(0, -strideL) * 0.4, -1.18, cur);

  // Cabeça (+headPitchDeg olha pra cima => rotação X negativa)
  const headRx = -headPitchDeg * DEG;
  const headRy = headYawDeg * DEG;
  const headRz = headRollDeg * DEG + cur * 0.035 * Math.sin(frame * 0.045) + .008*Math.sin(frame*.025);

  // Posição levemente afastada dos pés quando parado curioso
  const stanceX = lerp(0.125, 0.145, cur);
  const sTot = scale * modelScale;

  return (
    <group position={position} rotation={[0, yaw, 0]} scale={sTot}>
      {/* Sombra de contato macia no chão */}
      {showGroundShadow && <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 16]} />
        <meshBasicMaterial color="#050b14" transparent opacity={0.42} depthWrite={false} />
      </mesh>}

      {/* Raiz do corpo com bob da caminhada */}
      <group position={[0, bob, 0]}>
        {/* ==================== PERNA ESQUERDA ==================== */}
        <group position={[stanceX, 0.78, 0]} rotation={[lerp(strideL, -1.40, sitting) - .50*landingPose - .18*freefallPose, 0, lerp(0, 0.04, cur) + .20*freefallPose]}>
          {/* Coxa */}
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.092, 0.38, 7]} />
            <meshStandardMaterial color={pants} roughness={0.9} />
          </mesh>
          {/* Bolso cargo lateral */}
          <mesh position={[0.095, -0.2, 0.01]} castShadow>
            <boxGeometry args={[0.04, 0.13, 0.11]} />
            <meshStandardMaterial color={pantsCuff} roughness={0.9} />
          </mesh>
          {beachOutfit && <mesh position={[0,-.12,0]}><cylinderGeometry args={[.116,.108,.24,8]}/><meshStandardMaterial color="#245c87" flatShading/></mesh>}
          {/* Joelho + Canela + Tênis */}
          <group position={[0, -0.37, 0]} rotation={[lerp(kneeL, 1.40, sitting) + 1.0*landingPose + .78*freefallPose, 0, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.088, 0.074, 0.33, 7]} />
              <meshStandardMaterial color={pants} roughness={0.9} />
            </mesh>
            {/* Barra dobrada da calça */}
            <mesh position={[0, -0.31, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.06, 7]} />
              <meshStandardMaterial color={pantsCuff} roughness={0.88} />
            </mesh>
            {/* Tênis detalhado */}
            {bathTowel ? <group position={[0,-.36,.05]}><mesh position={[0,-.035,.02]}><boxGeometry args={[.16,.045,.29]}/><meshStandardMaterial color="#66b9bd" roughness={.9}/></mesh><mesh position={[0,.006,.00]}><boxGeometry args={[.14,.07,.22]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh><mesh position={[0,.045,.03]}><boxGeometry args={[.145,.024,.055]}/><meshStandardMaterial color="#eaf8f5" roughness={.9}/></mesh></group> : <group position={[0, -0.36, 0.05]}>
              {/* Sola branca */}
              <mesh position={[0, -0.025, 0.01]} castShadow receiveShadow>
                <boxGeometry args={[0.155, 0.05, 0.31]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.75} />
              </mesh>
              {/* Cabedal */}
              <mesh position={[0, 0.032, -0.01]} castShadow>
                <boxGeometry args={[0.142, 0.08, 0.25]} />
                <meshStandardMaterial color={shoe} roughness={0.8} />
              </mesh>
              {/* Biqueira branca arredondada */}
              <mesh position={[0, 0.022, 0.125]} castShadow>
                <boxGeometry args={[0.138, 0.055, 0.075]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
              </mesh>
              {/* Cadarços */}
              <mesh position={[0, 0.076, 0.045]}>
                <boxGeometry args={[0.085, 0.014, 0.08]} />
                <meshStandardMaterial color="#ffffff" roughness={0.7} />
              </mesh>
              {/* Língua / contraforte */}
              <mesh position={[0, 0.07, -0.095]} castShadow>
                <boxGeometry args={[0.12, 0.05, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} />
              </mesh>
            </group>}
          </group>
        </group>

        {/* ==================== PERNA DIREITA ==================== */}
        <group position={[-stanceX, 0.78, 0]} rotation={[lerp(strideR, -1.40, sitting) - .50*landingPose - .18*freefallPose, 0, lerp(0, -0.04, cur) - .20*freefallPose]}>
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.092, 0.38, 7]} />
            <meshStandardMaterial color={pants} roughness={0.9} />
          </mesh>
          <mesh position={[-0.095, -0.2, 0.01]} castShadow>
            <boxGeometry args={[0.04, 0.13, 0.11]} />
            <meshStandardMaterial color={pantsCuff} roughness={0.9} />
          </mesh>
          {beachOutfit && <mesh position={[0,-.12,0]}><cylinderGeometry args={[.116,.108,.24,8]}/><meshStandardMaterial color="#245c87" flatShading/></mesh>}
          <group position={[0, -0.37, 0]} rotation={[lerp(kneeR, 1.40, sitting) + 1.0*landingPose + .78*freefallPose, 0, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.088, 0.074, 0.33, 7]} />
              <meshStandardMaterial color={pants} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.31, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.06, 7]} />
              <meshStandardMaterial color={pantsCuff} roughness={0.88} />
            </mesh>
            {bathTowel ? <group position={[0,-.36,.05]}><mesh position={[0,-.035,.02]}><boxGeometry args={[.16,.045,.29]}/><meshStandardMaterial color="#66b9bd" roughness={.9}/></mesh><mesh position={[0,.006,.00]}><boxGeometry args={[.14,.07,.22]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh><mesh position={[0,.045,.03]}><boxGeometry args={[.145,.024,.055]}/><meshStandardMaterial color="#eaf8f5" roughness={.9}/></mesh></group> : <group position={[0, -0.36, 0.05]}>
              <mesh position={[0, -0.025, 0.01]} castShadow receiveShadow>
                <boxGeometry args={[0.155, 0.05, 0.31]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.032, -0.01]} castShadow>
                <boxGeometry args={[0.142, 0.08, 0.25]} />
                <meshStandardMaterial color={shoe} roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.022, 0.125]} castShadow>
                <boxGeometry args={[0.138, 0.055, 0.075]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.076, 0.045]}>
                <boxGeometry args={[0.085, 0.014, 0.08]} />
                <meshStandardMaterial color="#ffffff" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.07, -0.095]} castShadow>
                <boxGeometry args={[0.12, 0.05, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} />
              </mesh>
            </group>}
          </group>
        </group>

        {!shower && !beachOutfit && <>
        {/* ==================== QUADRIL / CINTURA ==================== */}
        <mesh position={[0, 0.79, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.15, 0.25]} />
          <meshStandardMaterial color={pants} roughness={0.9} />
        </mesh>
        {/* Cinto com fivela */}
        <mesh position={[0, 0.855, 0]}>
          <boxGeometry args={[0.44, 0.05, 0.27]} />
          <meshStandardMaterial color="#1a1f2b" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.855, 0.14]}>
          <boxGeometry args={[0.085, 0.056, 0.02]} />
          <meshStandardMaterial color="#d8e0ec" roughness={0.45} metalness={0.3} />
        </mesh>

        </>}
        {bathTowel && !shower && !beachOutfit && <group position={[0,.69,.005]}>
          <mesh castShadow><cylinderGeometry args={[.258,.29,.55,10]} /><meshStandardMaterial color="#f3f6ef" roughness={1} /></mesh>
          <mesh position={[0,.235,0]}><cylinderGeometry args={[.265,.265,.075,10]}/><meshStandardMaterial color="#d7e8e3" roughness={1} flatShading/></mesh>
          <mesh position={[.105,-.005,.255]} rotation={[0,0,-.06]}><boxGeometry args={[.20,.44,.028]}/><meshStandardMaterial color="#e3efeb" roughness={1} flatShading/></mesh>
          <mesh position={[0,-.205,.272]}><boxGeometry args={[.42,.022,.012]}/><meshStandardMaterial color="#aad6d0" roughness={1}/></mesh>
          <mesh position={[0,-.162,.272]}><boxGeometry args={[.42,.012,.012]}/><meshStandardMaterial color="#aad6d0" roughness={1}/></mesh>
        </group>}
        {shower && <group position={[0,.73,.08]}>
          <mesh scale={[1.3,.9,.65]}><sphereGeometry args={[.255,18,12]}/><meshStandardMaterial color="#edf9f5" roughness={.36}/></mesh>
          {Array.from({length:22},(_,i)=>{const x=((i*37)%23-11)/40,y=((i*17)%11-5)/45;return <mesh key={i} position={[x,y,.13+((i%3)*.015)]}><sphereGeometry args={[.047+(i%4)*.009,12,8]}/><meshStandardMaterial color={i%3===0?"#c8eff3":"#f7fffd"} roughness={.25} metalness={.04}/></mesh>})}
        </group>}
        {beachOutfit && <mesh position={[0,.76,0]}><cylinderGeometry args={[.23,.24,.18,10]}/><meshStandardMaterial color="#245c87" flatShading/></mesh>}
        {/* ==================== TORSO + JAQUETA + MOCHILA + BRAÇOS + CABEÇA ==================== */}
        <group position={[0, 0.88 + breath, 0]} rotation={[torsoLean, torsoTwist, 0]}>
          {beachOutfit ? <group><mesh position={[0,.29,0]}><cylinderGeometry args={[.255,.27,.48,10]}/><meshStandardMaterial color="#64c5cf" roughness={.9} flatShading/></mesh><mesh position={[0,.44,0]}><boxGeometry args={[.5,.17,.29]}/><meshStandardMaterial color="#64c5cf" roughness={.9}/></mesh><mesh position={[0,.33,.28]}><circleGeometry args={[.075,16]}/><meshBasicMaterial color="#ffdd8c"/></mesh><mesh position={[0,.07,0]}><cylinderGeometry args={[.27,.27,.035,10]}/><meshStandardMaterial color="#419eaf"/></mesh></group> : bathTowel ? <group>
            <mesh position={[0,.29,0]} castShadow><cylinderGeometry args={[.24,.25,.46,10]}/><meshStandardMaterial color={skin} roughness={.92} flatShading/></mesh>
            <mesh position={[0,.44,0]} castShadow><boxGeometry args={[.49,.18,.28]}/><meshStandardMaterial color={skin} roughness={.92} flatShading/></mesh>
            <mesh position={[0,.10,.15]}><sphereGeometry args={[.012,8,6]}/><meshStandardMaterial color="#b78364"/></mesh>
          </group> : <>
          {/* Barra da camiseta clara por baixo da jaqueta */}
          <mesh position={[0, 0.03, 0.01]} castShadow>
            <RoundedGeom size={[0.45, 0.07, 0.28]} radius={.025}/>
            <meshStandardMaterial color="#f5f3ea" roughness={0.88} />
          </mesh>

          {/* Barra sanfonada inferior da jaqueta */}
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <RoundedGeom size={[0.49, 0.09, 0.31]} radius={.025}/>
            <meshStandardMaterial color={jacketDark} map={fabric} roughness={0.9} />
          </mesh>

          {/* Corpo principal da parka/moletom (trapézio esculpido em 2 faixas) */}
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.28, 0.42, 8]} />
            <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
          </mesh>
          {/* Peitoral / ombros mais estruturados */}
          <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
            <RoundedGeom size={[0.52, 0.22, 0.31]} radius={.025}/>
            <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
          </mesh>
          {/* Faixa de cor contrastante no peito */}
          <mesh position={[0, 0.36, 0.005]} castShadow>
            <boxGeometry args={[0.505, 0.065, 0.32]} />
            <meshStandardMaterial color={jacketTrim} roughness={0.8} />
          </mesh>

          {/* Camiseta interna visível no V do zíper + zíper metálico */}
          <mesh position={[0, 0.46, 0.155]}>
            <boxGeometry args={[0.085, 0.14, 0.025]} />
            <meshStandardMaterial color="#f5f3ea" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.24, 0.162]}>
            <boxGeometry args={[0.028, 0.34, 0.02]} />
            <meshStandardMaterial color="#dce6f2" roughness={0.5} metalness={0.25} />
          </mesh>
          {/* Puxador do zíper */}
          <mesh position={[0, 0.39, 0.178]}>
            <boxGeometry args={[0.028, 0.045, 0.016]} />
            <meshStandardMaterial color="#ffd166" roughness={0.4} />
          </mesh>

          {/* Bolsos frontais com aba */}
          {[-0.145, 0.145].map((bx, i) => (
            <group key={i} position={[bx, 0.18, 0.158]}>
              <mesh castShadow>
                <RoundedGeom size={[0.13, 0.12, 0.036]} radius={.025}/>
                <meshStandardMaterial color={jacketDark} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.048, 0.012]}>
                <boxGeometry args={[0.138, 0.032, 0.028]} />
                <meshStandardMaterial color={jacketTrim} roughness={0.8} />
              </mesh>
            </group>
          ))}

          {/* Costuras, fecho e bolsos discretos, sobre o tecido da jaqueta. */}
          <group position={[0,0,.275]}>
            <mesh position={[0,.29,0]}><boxGeometry args={[.014,.42,.009]}/><meshStandardMaterial color="#c0d9e6" roughness={.48} metalness={.22}/></mesh>
            {Array.from({length:13},(_,i)=><mesh key={'zip'+i} position={[0,.105+i*.028,.006]}><boxGeometry args={[.020,.004,.004]}/><meshStandardMaterial color="#8fb6cc" roughness={.5}/></mesh>)}
            <mesh position={[.003,.37,.009]}><boxGeometry args={[.026,.042,.009]}/><meshStandardMaterial color="#e1e9e4" roughness={.4} metalness={.25}/></mesh>
            {[-.14,.14].map((x,i)=><group key={i}><mesh position={[x,.19,0]}><boxGeometry args={[.15,.10,.005]}/><meshStandardMaterial color={jacketDark} roughness={.9}/></mesh><mesh position={[x,.235,.005]}><boxGeometry args={[.15,.008,.004]}/><meshStandardMaterial color="#8ecbe4" roughness={.9}/></mesh>{[-.06,.06].map((dx,j)=><mesh key={j} position={[x+dx,.19,.006]}><boxGeometry args={[.003,.07,.002]}/><meshStandardMaterial color="#72b9db"/></mesh>)}</group>)}
            {[-.22,.22].map((x,i)=><mesh key={'seam'+i} position={[x,.33,0]}><boxGeometry args={[.004,.34,.004]}/><meshStandardMaterial color="#6fb5d5" roughness={1}/></mesh>)}
          </group>
          {/* Capuz dobrado nas costas da gola */}
          <mesh position={[0, 0.51, -0.14]} rotation={[0.45, 0, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.16, 7]} />
            <meshStandardMaterial color={jacketDark} roughness={0.86} />
          </mesh>

          {/* Cachecol amarelo quentinho (herói A) / gola esportiva (walker B) */}
          {isA ? (
            <group position={[0, 0.545, 0.01]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.155, 0.062, 6, 10]} />
                <meshStandardMaterial color={PALETTE.walkerAScarf} map={fabric} roughness={0.9} />
              </mesh>
              {/* Listrinha do cachecol */}
              <mesh position={[0.11, -0.02, 0.14]} rotation={[0.18, 0.25, -0.12 + scarfSway * 0.4]} castShadow>
                <RoundedGeom size={[0.11, 0.24, 0.045]} radius={.018}/>
                <meshStandardMaterial color={PALETTE.walkerAScarf} map={fabric} roughness={0.9} />
              </mesh>
              <mesh position={[0.115, -0.1, 0.155]} rotation={[0.18, 0.25, -0.12 + scarfSway * 0.4]}>
                <boxGeometry args={[0.114, 0.04, 0.048]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} />
              </mesh>
              {/* Ponta de trás balançando na brisa */}
              <mesh position={[-0.1, -0.05, -0.16]} rotation={[-0.35 - scarfSway, -0.2, 0.15]} castShadow>
                <RoundedGeom size={[0.1, 0.22, 0.04]} radius={.016}/>
                <meshStandardMaterial color="#e0b20b" roughness={0.88} />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, 0.535, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.145, 0.052, 6, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
          )}

          {/* ==================== MOCHILA DETALHADA ==================== */}
          <group position={[0, 0.3, -0.23]}>
            {/* Corpo principal */}
            <mesh castShadow receiveShadow>
              <RoundedGeom size={[0.36, 0.4, 0.18]} radius={.025}/>
              <meshStandardMaterial color={pack} roughness={0.86} />
            </mesh>
            {/* Tampa superior chanfrada */}
            <mesh position={[0, 0.17, -0.01]} rotation={[0.18, 0, 0]} castShadow>
              <RoundedGeom size={[0.375, 0.11, 0.2]} radius={.025}/>
              <meshStandardMaterial color={pack} roughness={0.84} />
            </mesh>
            {/* Bolso frontal da mochila */}
            <mesh position={[0, -0.07, -0.105]} castShadow>
              <boxGeometry args={[0.27, 0.18, 0.07]} />
              <meshStandardMaterial color={packAccent} roughness={0.86} />
            </mesh>
            {/* Fivelas / tiras de couro */}
            {[-0.095, 0.095].map((sx, i) => (
              <group key={i} position={[sx, 0.06, -0.102]}>
                <mesh>
                  <boxGeometry args={[0.036, 0.22, 0.022]} />
                  <meshStandardMaterial color="#5c3828" roughness={0.85} />
                </mesh>
                <mesh position={[0, -0.03, -0.012]}>
                  <boxGeometry args={[0.044, 0.032, 0.018]} />
                  <meshStandardMaterial color="#ffd166" roughness={0.4} />
                </mesh>
              </group>
            ))}
            {/* Alça de mão no topo */}
            <mesh position={[0, 0.255, 0.02]}>
              <torusGeometry args={[0.05, 0.015, 5, 8, Math.PI]} />
              <meshStandardMaterial color="#5c3828" roughness={0.85} />
            </mesh>
            {/* Garrafinha de água no bolso lateral (detalhe charmoso!) */}
            <mesh position={[0.205, -0.03, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.036, 0.15, 7]} />
              <meshStandardMaterial color="#2ec4b6" roughness={0.55} />
            </mesh>
            <mesh position={[0.205, 0.055, 0]}>
              <cylinderGeometry args={[0.025, 0.032, 0.03, 7]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            {/* Patch bordado lunar */}
            {isA ? (
              <mesh position={[0, -0.06, -0.144]}>
                <cylinderGeometry args={[0.042, 0.042, 0.01, 8]} />
                <meshStandardMaterial color="#fff3b0" emissive="#ffd166" emissiveIntensity={0.2} roughness={0.7} />
              </mesh>
            ) : null}
          </group>

          {/* Alças da mochila passando pelos ombros na frente */}
          {[-0.175, 0.175].map((ax, i) => (
            <group key={i}>
              <mesh position={[ax, 0.34, 0.158]} castShadow>
                <boxGeometry args={[0.055, 0.38, 0.028]} />
                <meshStandardMaterial color="#5c3828" roughness={0.88} />
              </mesh>
              <mesh position={[ax, 0.535, 0]} castShadow>
                <boxGeometry args={[0.058, 0.032, 0.34]} />
                <meshStandardMaterial color="#5c3828" roughness={0.88} />
              </mesh>
            </group>
          ))}

          </>}
          {/* ==================== BRAÇO ESQUERDO ==================== */}
          {hugCheese >= 0 ? <CheeseArm side={1} amount={hugCheese} jacket={jacket}/> : beachRelaxTime >= 0 ? <RelaxArm side={1} time={beachRelaxTime} skin={astronaut ? "#ecf3f3" : skin}/> : careAction > 0 ? <CareTargetArm skin={astronaut ? "#ecf3f3" : skin} jacket={jacket} mode={careAction} time={careTime}/> : ballAction >= 0 ? <BallArm time={ballAction} breath={breath} skin={astronaut ? "#ecf3f3" : skin}/> : inspectHand > .001 ? <InspectArm amount={inspectHand} skin={astronaut ? "#ecf3f3" : skin}/> : mirrorWipe >= 0 ? <WipeArm amount={mirrorWipe} skin={astronaut ? "#ecf3f3" : skin}/> : pointSky > .01 ? <PointArm amount={pointSky} jacket={jacket} skin={astronaut ? "#ecf3f3" : skin}/> : liftButton >= 0 ? <LiftArm time={liftButton} breath={breath} jacket={jacket} skin={astronaut ? "#ecf3f3" : skin}/> : icePose ? <group position={[.315,.46,0]}>
            {/* The ice-holding arm is attached at the original shoulder. */}
            <mesh position={[0,0,0]}><dodecahedronGeometry args={[.095,0]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>
            <mesh position={[.095,-.055,0]} rotation={[0,0,-2.10]}><cylinderGeometry args={[.074,.066,.23,7]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>
            <mesh position={[.19,-.11,0]}><dodecahedronGeometry args={[.066,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>
            <mesh position={[.275,-.07,0]} rotation={[0,0,-1.13]}><cylinderGeometry args={[.06,.055,.20,7]}/><meshStandardMaterial color={jacket} flatShading/></mesh>
            <mesh position={[.36,-.03,.01]}><dodecahedronGeometry args={[.06,0]}/><meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} flatShading/></mesh>
            <mesh position={[.405,-.025,.03]} rotation={[0,0,-1.45]}><cylinderGeometry args={[.019,.019,.11,6]}/><meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} flatShading/></mesh>
            <group position={[.51,-.025,.07]}><mesh><boxGeometry args={[.10,.10,.09]}/><meshStandardMaterial color="#8ed9f3" transparent opacity={.80} roughness={.3} flatShading/></mesh><lineSegments><edgesGeometry args={[new THREE.BoxGeometry(.10,.10,.09)]}/><lineBasicMaterial color="#d6f7ff"/></lineSegments></group>
          </group> : (
          <group position={[0.315, 0.46, 0]} rotation={[armLShoulderX, 0, armLShoulderZ]}>
            {/* Ombro */}
            <mesh castShadow>
              <sphereGeometry args={[0.092, 20, 14]} />
              <meshStandardMaterial color={beachOutfit ? "#64c5cf" : jacket} map={fabric} roughness={0.88} />
            </mesh>
            {/* Braço superior */}
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.27, 7]} />
              <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
            </mesh>
            {beachOutfit && <mesh position={[0,-.07,0]}><cylinderGeometry args={[.096,.086,.17,8]}/><meshStandardMaterial color="#64c5cf" flatShading/></mesh>}
            {/* Cotovelo + Antebraço + Mão */}
            <group position={[0, -0.28, 0]} rotation={[armLElbowX, 0, 1.48*freefallPose]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.24, 7]} />
                <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
              </mesh>
              {/* Punho */}
              <mesh position={[0, -0.23, 0]}>
                <cylinderGeometry args={[0.062, 0.058, 0.05, 7]} />
                <meshStandardMaterial color={jacketDark} roughness={0.88} />
              </mesh>
              {/* Mão + polegar */}
              <mesh position={[0, -0.282, 0.01]} scale={[.049,.049,.035]} castShadow>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} roughness={0.85} />
              </mesh>
              {[-.032,-.011,.011,.032].map((x,i)=><mesh key={i} position={[x,-.326-(i===1||i===2?.005:0),.013]}><capsuleGeometry args={[.009,.024,4,8]}/><meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} roughness={.85}/></mesh>)}
              <mesh position={[-0.04, -0.28, 0.045]}>
                <boxGeometry args={[0.028, 0.045, 0.03]} />
                <meshStandardMaterial color={astronaut ? "#b3ccd0" : skinShade} roughness={0.85} />
              </mesh>
            </group>
          </group>

          )}

          {/* ==================== BRAÇO DIREITO (mão no queixo no gancho!) ==================== */}
          {hugCheese >= 0 ? <CheeseArm side={-1} amount={hugCheese} jacket={jacket}/> : astronaut && visorReach > .001 ? <VisorArm amount={visorReach} frame={frame} biscuit={biscuit}/> : beachRelaxTime >= 0 ? <RelaxArm side={-1} time={beachRelaxTime} skin={astronaut ? "#ecf3f3" : skin}/> : pointShip > .001 ? <ShipPointArm amount={pointShip} jacket={jacket} skin={astronaut ? "#ecf3f3" : skin}/> : careAction > 0 ? <CareArm mode={careAction} time={careTime} jacket={jacket} skin={astronaut ? "#ecf3f3" : skin}/> : fridgeAction >= 0 ? <FridgeArm time={fridgeAction} breath={breath} jacket={jacket} skin={astronaut ? "#ecf3f3" : skin} yaw={yaw}/> : <group position={[-0.315, 0.46, 0]} rotation={[armRShoulderX, armRShoulderY, armRShoulderZ]}>
            <mesh castShadow>
              <sphereGeometry args={[0.092, 20, 14]} />
              <meshStandardMaterial color={beachOutfit ? "#64c5cf" : jacket} map={fabric} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.27, 7]} />
              <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
            </mesh>
            {beachOutfit && <mesh position={[0,-.07,0]}><cylinderGeometry args={[.096,.086,.17,8]}/><meshStandardMaterial color="#64c5cf" flatShading/></mesh>}
            <group position={[0, -0.28, 0]} rotation={[armRElbowX, 0, -1.48*freefallPose]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.24, 7]} />
                <meshStandardMaterial color={jacket} map={fabric} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.23, 0]}>
                <cylinderGeometry args={[0.062, 0.058, 0.05, 7]} />
                <meshStandardMaterial color={jacketDark} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.282, 0.01]} scale={[.049,.049,.035]} castShadow>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} roughness={0.85} />
              </mesh>
              {[-.032,-.011,.011,.032].map((x,i)=><mesh key={i} position={[x,-.326-(i===1||i===2?.005:0),.013]}><capsuleGeometry args={[.009,.024,4,8]}/><meshStandardMaterial color={astronaut ? "#ecf3f3" : skin} roughness={.85}/></mesh>)}
              <mesh position={[0.04, -0.28, 0.045]}>
                <boxGeometry args={[0.028, 0.045, 0.03]} />
                <meshStandardMaterial color={astronaut ? "#b3ccd0" : skinShade} roughness={0.85} />
              </mesh>
            </group>
          </group>

          }

          {/* ==================== PESCOÇO + CABEÇA EXPRESSIVA ==================== */}
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.088, 0.14, 7]} />
            <meshStandardMaterial color={skinShade} roughness={0.86} />
          </mesh>

          <group position={[0, 0.66, 0]} rotation={[headRx, headRy, headRz]} scale={[1.23, 1.19, 1.16]}>
            {/* Crânio / rosto estilizado levemente alongado */}
            <mesh position={[0, 0.2-yawn*.008, 0]} scale={[0.96, 1.06+yawn*.12, 0.96]} castShadow receiveShadow>
              <icosahedronGeometry args={[0.255, 3]} />
              <meshStandardMaterial color={skin} roughness={0.72} />
            </mesh>

            {/* Orelhas */}
            {[-0.24, 0.24].map((ex, i) => (
              <mesh key={i} position={[ex, 0.19, -0.01]} scale={[0.45, 0.72, 0.55]} castShadow>
                <sphereGeometry args={[0.085, 20, 14]} />
                <meshStandardMaterial color={skinShade} roughness={0.84} />
              </mesh>
            ))}

            {/* Nariz facetado */}
            <mesh position={[0, 0.18, 0.25]} rotation={[0.35, 0, 0]} castShadow>
              <sphereGeometry args={[0.027, 20, 16]} />
              <meshStandardMaterial color={skinShade} roughness={0.82} />
            </mesh>

            {/* Bochechas coradas sutis */}
            {[-0.125, 0.125].map((cx, i) => (
              <mesh key={i} position={[cx, 0.135, 0.205]} rotation={[0, cx > 0 ? 0.35 : -0.35, 0]}>
                <circleGeometry args={[0.031, 24]} />
                <meshBasicMaterial color="#fb807c" transparent opacity={0.32} />
              </mesh>
            ))}

            {/* Olhos expressivos com esclera, íris, pupila e reflexo da Lua! */}
            {[-0.098, 0.098].map((ox, i) => (
              <group key={i} position={[ox, 0.22, 0.215]} rotation={[0, ox > 0 ? 0.18 : -0.18, 0]} scale={[1.23,1.22*Math.max(.08,1-yawn*.82-blink),1]}>
                {/* Esclera */}
                <mesh scale={[1, 1.12, 0.48]}>
                  <sphereGeometry args={[0.052, 16, 12]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.35} />
                </mesh>
                {/* Íris (levemente elevada quando curioso olhando a Lua) */}
                <mesh position={[0, 0.008 * cur, 0.022]} scale={[1, 1.08, 0.4]}>
                  <sphereGeometry args={[0.034, 16, 12]} />
                  <meshStandardMaterial color={eyeIris} roughness={0.25} />
                </mesh>
                {/* Pupila */}
                <mesh position={[0, 0.01 * cur, 0.031]} scale={[1, 1, 0.35]}>
                  <sphereGeometry args={[0.019, 14, 10]} />
                  <meshBasicMaterial color="#0b101b" />
                </mesh>
                <mesh position={[-.010,-.009,.039]} scale={[1,.8,.4]}><sphereGeometry args={[.005,10,8]}/><meshBasicMaterial color="#9ed7f0"/></mesh>
                {/* Reflexo lunar brilhante */}
                <mesh position={[0.014, 0.018, 0.038]}>
                  <sphereGeometry args={[0.012, 6, 6]} />
                  <meshBasicMaterial color="#fffbe6" />
                </mesh>
              </group>
            ))}

            {beachRelaxTime >= 1.55 && <group position={[0,.22,.268]}><SunGlasses/></group>}
            {/* Sobrancelhas (uma mais erguida na pose curiosa do gancho!) */}
            <mesh position={[0.09, 0.318 + cur * 0.032, 0.222]} rotation={[0, 0.18, -0.1 + cur * 0.28]}>
              <boxGeometry args={[0.092, 0.024, 0.024]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>
            <mesh position={[-0.09, 0.315 + cur * 0.006, 0.222]} rotation={[0, -0.18, 0.1 - cur * 0.05]}>
              <boxGeometry args={[0.092, 0.024, 0.024]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>

            {/* The lower jaw drops as the yawn opens and rises as it closes. */}
            {(cur > 0.35 || speech > .02 || yawn > .02) ? (
              <group position={[0, .095-yawn*.014, .225]}>
                <mesh scale={[1.25+yawn*.55, .72+speech*1.9+yawn*2.1, .4]}><sphereGeometry args={[.028,12,10]}/><meshBasicMaterial color="#673134"/></mesh>
                {(yawn>.18 || speech>.08) && <mesh position={[0,-.012,.013]} scale={[1,.35,.32]}><sphereGeometry args={[.016,12,8]}/><meshBasicMaterial color="#d57c78"/></mesh>}
              </group>
            ) : (
              <mesh position={[0, .095, .228]} rotation={[0, 0, Math.PI]}><torusGeometry args={[.036,.009,5,8,Math.PI]}/><meshBasicMaterial color="#7a3e38"/></mesh>
            )}

            {/* ==================== CABELO LOW-POLY ESCULPIDO ==================== */}
            {/* Calota principal */}
            <mesh position={[0, 0.31, -0.065]} scale={[1.08, 0.92, 1.02]} castShadow>
              <sphereGeometry args={[0.255, 32, 24]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>
            {/* Parte traseira / nuca */}
            <mesh position={[0, 0.16, -0.14]} scale={[0.98, 0.88, 0.65]} castShadow>
              <sphereGeometry args={[0.23, 28, 20]} />
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>
            {/* Costeletas / mechas laterais */}
            <mesh position={[0.21, 0.24, 0.05]} rotation={[0.1, 0, -0.18]} castShadow>
              <RoundedGeom size={[0.085, 0.17, 0.14]} radius={.035}/>
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>
            <mesh position={[-0.21, 0.24, 0.05]} rotation={[0.1, 0, 0.18]} castShadow>
              <RoundedGeom size={[0.085, 0.17, 0.14]} radius={.035}/>
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>

            {isA ? (
              /* Topete + franja texturizada em 4 mechas para walkerA (herói do gancho) */
              <group>
                <mesh position={[0.05, 0.36, 0.16]} rotation={[0.55, 0.2, -0.25]} scale={[.09,.09,.055]} castShadow>
                  <sphereGeometry args={[1, 24, 18]} />
                  <meshStandardMaterial color={hair} roughness={0.9} />
                </mesh>
                <mesh position={[-0.08, 0.36, 0.17]} rotation={[0.62, -0.25, 0.22]} scale={[.08,.08,.055]} castShadow>
                  <sphereGeometry args={[1, 24, 18]} />
                  <meshStandardMaterial color={hair} roughness={0.9} />
                </mesh>
                <mesh position={[0.15, 0.34, 0.14]} rotation={[0.42, 0.3, -0.45]} scale={[.065,.07,.055]} castShadow>
                  <sphereGeometry args={[1, 24, 18]} />
                  <meshStandardMaterial color={hair} roughness={0.9} />
                </mesh>
                <mesh position={[0, 0.43, 0.02]} rotation={[-0.2, 0.4, -0.15]} scale={[.12,.08,.105]} castShadow>
                  <sphereGeometry args={[1, 24, 18]} />
                  <meshStandardMaterial color={hair} roughness={0.9} />
                </mesh>
              </group>
            ) : (
              /* Gorro estilizado para walkerB (fácil distinção em s4!) */
              <group position={[0, 0.34, -0.01]} rotation={[-0.18, 0, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.245, 0.265, 0.095, 10]} />
                  <meshStandardMaterial color="#e09f1f" roughness={0.92} />
                </mesh>
                <mesh position={[0, 0.1, -0.01]} scale={[1, 0.85, 1]} castShadow>
                  <icosahedronGeometry args={[0.24, 1]} />
                  <meshStandardMaterial color="#2d9cdb" roughness={0.92} />
                </mesh>
                <mesh position={[0, 0.29, -0.03]} castShadow>
                  <dodecahedronGeometry args={[0.068, 0]} />
                  <meshStandardMaterial color="#fff1b8" roughness={0.95} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
