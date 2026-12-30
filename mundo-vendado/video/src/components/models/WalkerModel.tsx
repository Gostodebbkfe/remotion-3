import * as THREE from "three";
import type React from "react";
import { PALETTE } from "../../theme";
import { clamp, lerp } from "../../utils/animation";

// Personagem 3D low-poly detalhado (walkerA = herói do gancho; walkerB = observador oposto).
// Orientação local: frente = +z, cima = +y, esquerda do personagem = +x.
// Origem y = 0 na sola dos tênis (altura total ≈ 1.98 u3d antes de `scale`).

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
  bathTowel?: boolean;
  inspectHand?: number;
  ballAction?: number;
  shower?: boolean;
  mirrorWipe?: number;
  showGroundShadow?: boolean;
  liftButton?: number;
  yawn?: number;
  icePose?: boolean;
  fridgeAction?: number;
  speech?: number;
  blindfold?: boolean;
  gesture?: "cover" | "reach" | "listen" | "feel" | "mouth";
  gestureSide?: "left" | "right" | "both";
  otherRightGesture?: "cover" | "reach" | "listen" | "feel" | "mouth";
  otherRightAmount?: number;
  noBackpack?: boolean;
  /** Optional episode-specific brown pack and grounded gait, without changing older renders. */
  brownBackpack?: boolean;
  groundedGait?: boolean;
  /** Lean forward to reach low objects while maintaining the existing rig. */
  forwardBend?: number;
  gestureAmount?: number;
  tense?: boolean;
  longBlondHair?: boolean;
  sitAmount?: number;
  blindfoldLift?: number;
  eyeGlow?: number;
  crouchAmount?: number;
  rightHandTarget?: [number, number, number];
  leftHandTarget?: [number, number, number];
  naturalArms?: boolean;
  torsoAccessory?: React.ReactNode;
  fear?: number;
  rightGrip?: number;
  rightHandObject?: React.ReactNode;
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


// Bounded two-bone IK: the forearm and upper arm remain anatomically fixed in length.
const PickupArm: React.FC<{target:[number,number,number];grip:number;jacket:string;skin:string;side?:number;alignHand?:boolean;children?:React.ReactNode}> = ({target,grip,jacket,skin,children,side=-1,alignHand=false}) => {
  const shoulder=new THREE.Vector3(side*.315,.46,0), desired=new THREE.Vector3(...target), delta=desired.clone().sub(shoulder);
  const length=Math.min(.525,Math.max(.025,delta.length())), dir=delta.normalize();
  const wrist=shoulder.clone().addScaledVector(dir,length);
  const bend=new THREE.Vector3(-dir.y,dir.x,0).normalize();
  const elbow=shoulder.clone().add(wrist).multiplyScalar(.5).addScaledVector(bend,side*Math.sqrt(Math.max(0,.27*.27-length*length/4)));
  const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=><mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())}><cylinderGeometry args={[r*.95,r,a.distanceTo(b),8]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>;
  return <group><mesh position={shoulder}><dodecahedronGeometry args={[.09,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.073)}<mesh position={elbow}><dodecahedronGeometry args={[.064,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.057)}<group position={wrist}><group quaternion={alignHand?new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),wrist.clone().sub(elbow).normalize()):new THREE.Quaternion()}><mesh scale={[.07,.055,.04]}><sphereGeometry args={[1,9,7]}/><meshStandardMaterial color={skin} flatShading/></mesh>{[-1.5,-.5,.5,1.5].map(i=><group key={i} position={[i*.025,-.035,.012]} rotation={[grip*.8,0,0]}><mesh position={[0,-.027,0]}><capsuleGeometry args={[.011,.045,3,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group>)}<mesh position={[side*.065,-.02,.025]} rotation={[.4,0,side*(.65+grip*.25)]}><capsuleGeometry args={[.013,.055,3,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group>{children}</group></group>;
};

// Natural two-bone gesture, with the hand aligned to the forearm.
const NaturalArm:React.FC<{side:number;pose:"cover"|"reach"|"listen"|"feel"|"mouth";amount:number;jacket:string;skin:string}>=({side,pose,amount,jacket,skin})=>{
 const a=Math.max(0,Math.min(1,amount)),rest=new THREE.Vector3(side*.35,-.04,.04);
 const goal=pose==='mouth'?new THREE.Vector3(side*.12,.68,.30):pose==='cover'?new THREE.Vector3(side*.15,.78,.26):pose==='listen'?new THREE.Vector3(side*.29,.77,.07):pose==='feel'?new THREE.Vector3(side*.32,.18,.40):new THREE.Vector3(side*.48,.16,.26);
 const v=rest.lerp(goal,a);return <PickupArm side={side} target={[v.x,v.y,v.z]} grip={0} jacket={jacket} skin={skin} alignHand/>;
};

const LiftArm:React.FC<{time:number;breath:number;jacket:string;skin:string}> = ({time,breath,jacket,skin})=>{
 const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const shoulder=new THREE.Vector3(.315,.46,0),rest=new THREE.Vector3(.38,.02,.02),touch=new THREE.Vector3(.674,.1956-breath,.42);
 const k=ease((time-.15)/.7)*(1-ease((time-1.15)/.7)),wrist=rest.clone().lerp(touch,k),delta=wrist.clone().sub(shoulder),dir=delta.clone().normalize(),distance=delta.length();
 const elbow=shoulder.clone().add(wrist).multiplyScalar(.5).addScaledVector(new THREE.Vector3(dir.y,-dir.x,0).normalize(),Math.sqrt(Math.max(.001,.27*.27-distance*distance/4)));
 const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.94,d.length(),8]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>};
 return <group><mesh position={shoulder}><dodecahedronGeometry args={[.092,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.07)}<mesh position={elbow}><dodecahedronGeometry args={[.062,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.057)}<group position={wrist}><mesh><dodecahedronGeometry args={[.055,0]}/><meshStandardMaterial color={skin} flatShading/></mesh><mesh position={[0,0,-.055*k]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.016,.018,.12,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group></group>};

const PointArm:React.FC<{amount:number;jacket:string;skin:string}>=({amount,jacket,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),elbow=new THREE.Vector3(.33,.18,0).lerp(new THREE.Vector3(.44,.63,0),amount),wrist=new THREE.Vector3(.34,-.06,0).lerp(new THREE.Vector3(.55,.84,.03),amount);const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}><cylinderGeometry args={[r,r*.94,a.distanceTo(b),8]}/><meshStandardMaterial color={jacket} flatShading/></mesh>};return <group><mesh position={shoulder}><dodecahedronGeometry args={[.092,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.07)}<mesh position={elbow}><dodecahedronGeometry args={[.06,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.055)}<group position={wrist}><mesh><dodecahedronGeometry args={[.055,0]}/><meshStandardMaterial color={skin} flatShading/></mesh><mesh position={[.025*amount,.045*amount,.01]} rotation={[0,0,-.4]}><cylinderGeometry args={[.014,.017,.09,7]}/><meshStandardMaterial color={skin} flatShading/></mesh></group></group>};

const WipeArm:React.FC<{amount:number;skin:string}>=({amount,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),a=Math.max(0,Math.min(1,amount)),wrist=new THREE.Vector3(.29,.78,.41+.08*a),delta=wrist.clone().sub(shoulder),dir=delta.clone().normalize(),dist=delta.length(),elbow=shoulder.clone().add(wrist).multiplyScalar(.5).add(new THREE.Vector3(.08,-.08,-.05));const bone=(p:THREE.Vector3,q:THREE.Vector3,r:number)=>{const d=q.clone().sub(p);return <mesh position={p.clone().add(q).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.9,r,d.length(),8]}/><meshStandardMaterial color={skin} roughness={.85} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.09,9,7]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.075)}<mesh position={elbow}><sphereGeometry args={[.06,9,7]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.055)}<mesh position={wrist}><sphereGeometry args={[.065,12,8]}/><meshStandardMaterial color={skin}/></mesh></group>};

const InspectArm:React.FC<{amount:number;skin:string}>=({amount,skin})=>{const shoulder=new THREE.Vector3(.315,.46,0),elbow=new THREE.Vector3(.33,.18,0).lerp(new THREE.Vector3(.42,.34,.12),amount),wrist=new THREE.Vector3(.34,-.06,0).lerp(new THREE.Vector3(.45,.57,.16),amount);const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{let d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}><cylinderGeometry args={[r,r*.93,a.distanceTo(b),10]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.088,10,8]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.066)}<mesh position={elbow}><sphereGeometry args={[.06,10,8]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.05)}<group position={wrist}><mesh position={[0,.035,0]} scale={[.065,.07,.025]}><sphereGeometry args={[1,12,9]}/><meshStandardMaterial color={skin}/></mesh>{[-.037,-.012,.012,.037].map((x,i)=><mesh key={i} position={[x,.105+(i===1||i===2?.006:0),0]}><capsuleGeometry args={[.010,.037,4,8]}/><meshStandardMaterial color={skin}/></mesh>)}<mesh position={[-.065,.045,0]} rotation={[0,0,.8]}><capsuleGeometry args={[.012,.04,4,8]}/><meshStandardMaterial color={skin}/></mesh></group></group>};
const BallArm:React.FC<{time:number;breath:number;skin:string}>=({time,breath,skin})=>{const e=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},reach=e((time-.35)/1.8),grip=e((time-2.1)/1.15),lift=e((time-3.5)/2),shoulder=new THREE.Vector3(.315,.46,0),wrist=new THREE.Vector3(.37,.03,.03).lerp(new THREE.Vector3(.69,.04-breath,.13),reach).add(new THREE.Vector3(0,.27*lift,0)),elbow=shoulder.clone().lerp(wrist,.48).add(new THREE.Vector3(-.03,-.12,.04));const bone=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{let d=b.clone().sub(a);return <mesh position={a.clone().add(b).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r*.88,r,d.length(),12]}/><meshStandardMaterial color={skin} roughness={.8}/></mesh>};return <group><mesh position={shoulder}><sphereGeometry args={[.09,12,10]}/><meshStandardMaterial color={skin}/></mesh>{bone(shoulder,elbow,.072)}<mesh position={elbow}><sphereGeometry args={[.065,12,10]}/><meshStandardMaterial color={skin}/></mesh>{bone(elbow,wrist,.057)}<group position={wrist}><mesh position={[.04,0,0]} scale={[.085,.065,.038]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={skin} roughness={.8}/></mesh>{[0,1,2,3].map(i=>{const x=.045+i*.032,y=.055+grip*.058,z=.025+i*.028;return <group key={i}><mesh position={[x,y,z]} rotation={[0,0,-1.05]}><capsuleGeometry args={[.012,.040,5,10]}/><meshStandardMaterial color={skin}/></mesh></group>})}<mesh position={[.075,-.065-grip*.035,.065]} rotation={[0,0,-1.05]}><capsuleGeometry args={[.016,.07,5,10]}/><meshStandardMaterial color={skin}/></mesh></group></group>};
// Individually modelled fingers and mirrored thumbs, connected at the cuff.
const RelaxedHand:React.FC<{skin:string;side:number}> = ({skin,side}) => <group position={[0,-.285,.01]}>
 <mesh scale={[.054,.055,.033]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={skin} roughness={.86} flatShading/></mesh>
 {[-.036,-.012,.012,.036].map((x,i)=><group key={i} position={[x,-.049,0]}><mesh position={[0,-.018,0]}><capsuleGeometry args={[.010,.028,3,7]}/><meshStandardMaterial color={skin} roughness={.88} flatShading/></mesh><mesh position={[0,-.042,.002]}><sphereGeometry args={[.010,7,5]}/><meshStandardMaterial color={skin} roughness={.88} flatShading/></mesh></group>)}
 <mesh position={[-side*.053,-.008,.017]} rotation={[0,0,-side*.6]}><capsuleGeometry args={[.012,.040,3,7]}/><meshStandardMaterial color={skin} roughness={.88} flatShading/></mesh>
 </group>;
// Articulated, sleeved arms: the wrist follows the pose and fingers stay connected.
const StoryArm:React.FC<{side:number; pose:"cover"|"reach"|"listen"|"feel"|"mouth"; amount:number; jacket:string; skin:string}>=({side,pose,amount,jacket,skin})=>{
 const a=Math.max(0,Math.min(1,amount));
 const shoulder=new THREE.Vector3(side*.315,.46,0);
 const rest=new THREE.Vector3(side*.35,-.06,.05);
 const goal=pose==='mouth'?new THREE.Vector3(side*.10,.68,.35):pose==='cover'?new THREE.Vector3(side*.11,.86,.31):pose==='listen'?new THREE.Vector3(side*.26,.83,.10):pose==='feel'?new THREE.Vector3(side*.22,.36,.47):new THREE.Vector3(side*.65,.27,.16);
 const wrist=rest.clone().lerp(goal,a);
 const elbow=shoulder.clone().lerp(wrist,.5).add(new THREE.Vector3(side*.07,-.09,.06));
 const bone=(p:THREE.Vector3,q:THREE.Vector3,r:number)=>{const d=q.clone().sub(p);return <mesh position={p.clone().add(q).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[r,r*.9,d.length(),7]}/><meshStandardMaterial color={jacket} roughness={.9} flatShading/></mesh>};
 return <group><mesh position={shoulder}><dodecahedronGeometry args={[.092,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(shoulder,elbow,.073)}<mesh position={elbow}><dodecahedronGeometry args={[.065,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>{bone(elbow,wrist,.055)}<group position={wrist}><mesh scale={[.07,.065,.035]}><sphereGeometry args={[1,9,7]}/><meshStandardMaterial color={skin} flatShading/></mesh>{[-1.5,-.5,.5,1.5].map((i)=><mesh key={i} position={[i*.024,.066,.006]}><capsuleGeometry args={[.011,.048,3,6]}/><meshStandardMaterial color={skin} flatShading/></mesh>)}<mesh position={[side*-.07,.02,.01]} rotation={[0,0,side*.7]}><capsuleGeometry args={[.013,.052,3,6]}/><meshStandardMaterial color={skin} flatShading/></mesh></group></group>
};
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
  bathTowel: bathTowelProp = false,
  inspectHand = 0,
  ballAction = -1,
  shower = false,
  mirrorWipe = -1,
  showGroundShadow = true,
  liftButton = -1,
  yawn = 0,
  icePose = false,
  fridgeAction = -1,
  speech = 0,
  blindfold = true,
  gesture,
  gestureAmount = 0,
  gestureSide = "both",
  otherRightGesture,
  otherRightAmount = 0,
  noBackpack = true,
  brownBackpack = false,
  groundedGait = false,
  forwardBend = 0,
  tense = false,
  longBlondHair = false,
  sitAmount = 0,
  blindfoldLift = 0,
  eyeGlow = 0,
  crouchAmount = 0,
  rightHandTarget,
  leftHandTarget,
  naturalArms = false,
  torsoAccessory,
  fear = 0,
  rightGrip = 0,
  rightHandObject,
}) => {
  if (scale <= 0.002) return null;

  const bathTowel = bathTowelProp || shower;
  const isA = variant === "heroA";
  const jacket = bathTowel ? PALETTE.walkerASkin : isA ? PALETTE.walkerAJacket : PALETTE.walkerBJacket;
  const jacketDark = bathTowel ? "#dfa87f" : isA ? PALETTE.walkerAJacketDark : PALETTE.walkerBJacketDark;
  const jacketTrim = isA ? "#7fd4ff" : "#fff1b8";
  const pants = bathTowel ? PALETTE.walkerASkin : isA ? PALETTE.walkerAPants : PALETTE.walkerBPants;
  const pantsCuff = bathTowel ? "#d8a47d" : isA ? "#384b6e" : "#3a4a69";
  const shoe = isA ? PALETTE.walkerAShoe : "#3b82f6";
  const skin = isA ? PALETTE.walkerASkin : PALETTE.walkerBSkin;
  const skinShade = isA ? "#dfa87f" : "#c4845a";
  const hair = longBlondHair ? "#d8ad4b" : isA ? PALETTE.walkerAHair : PALETTE.walkerBHair;
  const pack = brownBackpack ? "#79523a" : isA ? PALETTE.walkerAPack : PALETTE.walkerBPack;
  const packAccent = brownBackpack ? "#986b49" : isA ? "#f4a261" : "#f8c815";
  const eyeIris = isA ? "#1e4b7a" : "#3b2417";

  const cur = clamp(curious, 0, 1);
  const amp = clamp(walkAmp, 0, 1.25);

  // Ciclo articulado de caminhada (quadril, joelho, ombro, cotovelo, bob vertical)
  const sit = clamp(sitAmount, 0, 1);
  const crouch = clamp(crouchAmount, 0, 1);
  const strideL = lerp(lerp(Math.sin(walkPhase) * 0.58 * amp, -1.35, sit), -.9, crouch);
  const strideR = lerp(lerp(-Math.sin(walkPhase) * 0.58 * amp, -1.35, sit), -.9, crouch);
  const kneeL = lerp(lerp((groundedGait ? Math.max(0, -Math.sin(walkPhase)) : Math.max(0, -Math.cos(walkPhase))) * 0.52 * amp, 2.55, sit), 1.8, crouch);
  const kneeR = lerp(lerp((groundedGait ? Math.max(0, Math.sin(walkPhase)) : Math.max(0, Math.cos(walkPhase))) * 0.52 * amp, 2.55, sit), 1.8, crouch);
  const bob = groundedGait ? -Math.min(.78-.37*Math.cos(strideL)-.36*Math.cos(strideL+kneeL)-.05, .78-.37*Math.cos(strideR)-.36*Math.cos(strideR+kneeR)-.05) : Math.abs(Math.sin(walkPhase)) * 0.055 * amp;
  const breath = Math.sin(frame * 0.09) * 0.012 + yawn * .018;
  const torsoTwist = Math.sin(walkPhase) * 0.08 * amp;
  const torsoLean = lerp(0.06 * amp, -0.09, cur); // no gancho, inclina levemente para trás admirando a Lua!
  const scarfSway = Math.sin(frame * 0.11 + 0.6) * 0.09 + 0.14 * amp;

  // Braço esquerdo (x = +0.29): balança andando ou relaxado ligeiramente aberto no gancho
  const armLShoulderX = lerp(strideR * 0.85, -0.22, cur);
  const armLShoulderZ = lerp(0.11, 0.22, cur) + yawn*.10;
  const armLElbowX = lerp(-0.18 - Math.max(0, -strideR) * 0.4, -0.45, cur);

  // Braço direito (x = -0.29): no gancho (cur=1), ergue a mão perto do queixo pensando!
  const armRShoulderX = lerp(strideL * 0.85, -1.32, cur);
  const armRShoulderZ = lerp(-0.11, 0.28, cur) - yawn*.10;
  const armRShoulderY = lerp(0, 0.36, cur);
  const armRElbowX = lerp(-0.18 - Math.max(0, -strideL) * 0.4, -1.18, cur);

  // Cabeça (+headPitchDeg olha pra cima => rotação X negativa)
  const headRx = -headPitchDeg * DEG;
  const headRy = headYawDeg * DEG;
  const headRz = headRollDeg * DEG + cur * 0.06 * Math.sin(frame * 0.06);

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
      <group position={[0, bob - .57 * sit - .73*(1-Math.cos(.9*crouch)), 0]}>
        {/* ==================== PERNA ESQUERDA ==================== */}
        <group position={[stanceX, 0.78, 0]} rotation={[strideL, 0, lerp(0, 0.04, cur)]}>
          {/* Coxa */}
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.092, 0.38, 7]} />
            <meshStandardMaterial color={pants} roughness={0.9} flatShading />
          </mesh>
          {/* Bolso cargo lateral */}
          <mesh position={[0.095, -0.2, 0.01]} castShadow>
            <boxGeometry args={[0.04, 0.13, 0.11]} />
            <meshStandardMaterial color={pantsCuff} roughness={0.9} flatShading />
          </mesh>
          {/* Joelho + Canela + Tênis */}
          <group position={[0, -0.37, 0]} rotation={[kneeL, 0, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.088, 0.074, 0.33, 7]} />
              <meshStandardMaterial color={pants} roughness={0.9} flatShading />
            </mesh>
            {/* Barra dobrada da calça */}
            <mesh position={[0, -0.31, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.06, 7]} />
              <meshStandardMaterial color={pantsCuff} roughness={0.88} flatShading />
            </mesh>
            {/* Tênis detalhado */}
            {bathTowel ? <group position={[0,-.36,.05]}><mesh position={[0,-.035,.02]}><boxGeometry args={[.16,.045,.29]}/><meshStandardMaterial color="#66b9bd" roughness={.9}/></mesh><mesh position={[0,.006,.00]}><boxGeometry args={[.14,.07,.22]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh><mesh position={[0,.045,.03]}><boxGeometry args={[.145,.024,.055]}/><meshStandardMaterial color="#eaf8f5" roughness={.9}/></mesh></group> : <group position={[0, -0.36, 0.05]} rotation={[-(strideL+kneeL)*(groundedGait?1:crouch),0,0]}>
              {/* Sola branca */}
              <mesh position={[0, -0.025, 0.01]} castShadow receiveShadow>
                <boxGeometry args={[0.155, 0.05, 0.31]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.75} flatShading />
              </mesh>
              {/* Cabedal */}
              <mesh position={[0, 0.032, -0.01]} castShadow>
                <boxGeometry args={[0.142, 0.08, 0.25]} />
                <meshStandardMaterial color={shoe} roughness={0.8} flatShading />
              </mesh>
              {/* Biqueira branca arredondada */}
              <mesh position={[0, 0.022, 0.125]} castShadow>
                <boxGeometry args={[0.138, 0.055, 0.075]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.75} flatShading />
              </mesh>
              {/* Cadarços */}
              <mesh position={[0, 0.076, 0.045]}>
                <boxGeometry args={[0.085, 0.014, 0.08]} />
                <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
              </mesh>
              {/* Língua / contraforte */}
              <mesh position={[0, 0.07, -0.095]} castShadow>
                <boxGeometry args={[0.12, 0.05, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} flatShading />
              </mesh>
            </group>}
          </group>
        </group>

        {/* ==================== PERNA DIREITA ==================== */}
        <group position={[-stanceX, 0.78, 0]} rotation={[strideR, 0, lerp(0, -0.04, cur)]}>
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.092, 0.38, 7]} />
            <meshStandardMaterial color={pants} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[-0.095, -0.2, 0.01]} castShadow>
            <boxGeometry args={[0.04, 0.13, 0.11]} />
            <meshStandardMaterial color={pantsCuff} roughness={0.9} flatShading />
          </mesh>
          <group position={[0, -0.37, 0]} rotation={[kneeR, 0, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.088, 0.074, 0.33, 7]} />
              <meshStandardMaterial color={pants} roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, -0.31, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.06, 7]} />
              <meshStandardMaterial color={pantsCuff} roughness={0.88} flatShading />
            </mesh>
            {bathTowel ? <group position={[0,-.36,.05]}><mesh position={[0,-.035,.02]}><boxGeometry args={[.16,.045,.29]}/><meshStandardMaterial color="#66b9bd" roughness={.9}/></mesh><mesh position={[0,.006,.00]}><boxGeometry args={[.14,.07,.22]}/><meshStandardMaterial color={skin} roughness={.9} flatShading/></mesh><mesh position={[0,.045,.03]}><boxGeometry args={[.145,.024,.055]}/><meshStandardMaterial color="#eaf8f5" roughness={.9}/></mesh></group> : <group position={[0, -0.36, 0.05]} rotation={[-(strideR+kneeR)*(groundedGait?1:crouch),0,0]}>
              <mesh position={[0, -0.025, 0.01]} castShadow receiveShadow>
                <boxGeometry args={[0.155, 0.05, 0.31]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.75} flatShading />
              </mesh>
              <mesh position={[0, 0.032, -0.01]} castShadow>
                <boxGeometry args={[0.142, 0.08, 0.25]} />
                <meshStandardMaterial color={shoe} roughness={0.8} flatShading />
              </mesh>
              <mesh position={[0, 0.022, 0.125]} castShadow>
                <boxGeometry args={[0.138, 0.055, 0.075]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.75} flatShading />
              </mesh>
              <mesh position={[0, 0.076, 0.045]}>
                <boxGeometry args={[0.085, 0.014, 0.08]} />
                <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
              </mesh>
              <mesh position={[0, 0.07, -0.095]} castShadow>
                <boxGeometry args={[0.12, 0.05, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} flatShading />
              </mesh>
            </group>}
          </group>
        </group>

        {!shower && <>
        {/* ==================== QUADRIL / CINTURA ==================== */}
        <mesh position={[0, 0.79, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.15, 0.25]} />
          <meshStandardMaterial color={pants} roughness={0.9} flatShading />
        </mesh>
        {/* Cinto com fivela */}
        <mesh position={[0, 0.855, 0]}>
          <boxGeometry args={[0.44, 0.05, 0.27]} />
          <meshStandardMaterial color="#1a1f2b" roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 0.855, 0.14]}>
          <boxGeometry args={[0.085, 0.056, 0.02]} />
          <meshStandardMaterial color="#d8e0ec" roughness={0.45} metalness={0.3} flatShading />
        </mesh>

        </>}
        {bathTowel && !shower && <group position={[0,.69,.005]}>
          <mesh castShadow><cylinderGeometry args={[.258,.29,.55,10]} /><meshStandardMaterial color="#f3f6ef" roughness={1} flatShading /></mesh>
          <mesh position={[0,.235,0]}><cylinderGeometry args={[.265,.265,.075,10]}/><meshStandardMaterial color="#d7e8e3" roughness={1} flatShading/></mesh>
          <mesh position={[.105,-.005,.255]} rotation={[0,0,-.06]}><boxGeometry args={[.20,.44,.028]}/><meshStandardMaterial color="#e3efeb" roughness={1} flatShading/></mesh>
          <mesh position={[0,-.205,.272]}><boxGeometry args={[.42,.022,.012]}/><meshStandardMaterial color="#aad6d0" roughness={1}/></mesh>
          <mesh position={[0,-.162,.272]}><boxGeometry args={[.42,.012,.012]}/><meshStandardMaterial color="#aad6d0" roughness={1}/></mesh>
        </group>}
        {shower && <group position={[0,.73,.08]}>
          <mesh scale={[1.3,.9,.65]}><sphereGeometry args={[.255,18,12]}/><meshStandardMaterial color="#edf9f5" roughness={.36}/></mesh>
          {Array.from({length:22},(_,i)=>{const x=((i*37)%23-11)/40,y=((i*17)%11-5)/45;return <mesh key={i} position={[x,y,.13+((i%3)*.015)]}><sphereGeometry args={[.047+(i%4)*.009,12,8]}/><meshStandardMaterial color={i%3===0?"#c8eff3":"#f7fffd"} roughness={.25} metalness={.04}/></mesh>})}
        </group>}
        {/* ==================== TORSO + JAQUETA + MOCHILA + BRAÇOS + CABEÇA ==================== */}
        <group position={[0, 0.88 + breath - .16*forwardBend, 0]} rotation={[torsoLean + 1.0*forwardBend, torsoTwist, 0]}>
          {torsoAccessory}
          {bathTowel ? <group>
            <mesh position={[0,.29,0]} castShadow><cylinderGeometry args={[.24,.25,.46,10]}/><meshStandardMaterial color={skin} roughness={.92} flatShading/></mesh>
            <mesh position={[0,.44,0]} castShadow><boxGeometry args={[.49,.18,.28]}/><meshStandardMaterial color={skin} roughness={.92} flatShading/></mesh>
            <mesh position={[0,.10,.15]}><sphereGeometry args={[.012,8,6]}/><meshStandardMaterial color="#b78364"/></mesh>
          </group> : <>
          {/* Barra da camiseta clara por baixo da jaqueta */}
          <mesh position={[0, 0.03, 0.01]} castShadow>
            <boxGeometry args={[0.45, 0.07, 0.28]} />
            <meshStandardMaterial color="#f5f3ea" roughness={0.88} flatShading />
          </mesh>

          {/* Barra sanfonada inferior da jaqueta */}
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.49, 0.09, 0.31]} />
            <meshStandardMaterial color={jacketDark} roughness={0.85} flatShading />
          </mesh>

          {/* Corpo principal da parka/moletom (trapézio esculpido em 2 faixas) */}
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.28, 0.42, 8]} />
            <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
          </mesh>
          {/* Peitoral / ombros mais estruturados */}
          <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.22, 0.31]} />
            <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
          </mesh>
          {/* Faixa de cor contrastante no peito */}
          <mesh position={[0, 0.36, 0.005]} castShadow>
            <boxGeometry args={[0.505, 0.065, 0.32]} />
            <meshStandardMaterial color={jacketTrim} roughness={0.8} flatShading />
          </mesh>

          {/* Camiseta interna visível no V do zíper + zíper metálico */}
          <mesh position={[0, 0.46, 0.155]}>
            <boxGeometry args={[0.085, 0.14, 0.025]} />
            <meshStandardMaterial color="#f5f3ea" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.24, 0.162]}>
            <boxGeometry args={[0.028, 0.34, 0.02]} />
            <meshStandardMaterial color="#dce6f2" roughness={0.5} metalness={0.25} flatShading />
          </mesh>
          {/* Puxador do zíper */}
          <mesh position={[0, 0.39, 0.178]}>
            <boxGeometry args={[0.028, 0.045, 0.016]} />
            <meshStandardMaterial color={brownBackpack ? "#8c7559" : "#ffd166"} roughness={0.4} flatShading />
          </mesh>

          {/* Bolsos frontais com aba */}
          {[-0.145, 0.145].map((bx, i) => (
            <group key={i} position={[bx, 0.18, 0.158]}>
              <mesh castShadow>
                <boxGeometry args={[0.13, 0.12, 0.036]} />
                <meshStandardMaterial color={jacketDark} roughness={0.86} flatShading />
              </mesh>
              <mesh position={[0, 0.048, 0.012]}>
                <boxGeometry args={[0.138, 0.032, 0.028]} />
                <meshStandardMaterial color={jacketTrim} roughness={0.8} flatShading />
              </mesh>
            </group>
          ))}

          {/* Capuz dobrado nas costas da gola */}
          <mesh position={[0, 0.51, -0.14]} rotation={[0.45, 0, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.16, 7]} />
            <meshStandardMaterial color={jacketDark} roughness={0.86} flatShading />
          </mesh>

          {/* Cachecol amarelo quentinho (herói A) / gola esportiva (walker B) */}
          {isA ? (
            <group position={[0, 0.545, 0.01]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.155, 0.062, 6, 10]} />
                <meshStandardMaterial color={PALETTE.walkerAScarf} roughness={0.88} flatShading />
              </mesh>
              {/* Listrinha do cachecol */}
              <mesh position={[0.11, -0.02, 0.14]} rotation={[0.18, 0.25, -0.12 + scarfSway * 0.4]} castShadow>
                <boxGeometry args={[0.11, 0.24, 0.045]} />
                <meshStandardMaterial color={PALETTE.walkerAScarf} roughness={0.88} flatShading />
              </mesh>
              <mesh position={[0.115, -0.1, 0.155]} rotation={[0.18, 0.25, -0.12 + scarfSway * 0.4]}>
                <boxGeometry args={[0.114, 0.04, 0.048]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} flatShading />
              </mesh>
              {/* Ponta de trás balançando na brisa */}
              <mesh position={[-0.1, -0.05, -0.16]} rotation={[-0.35 - scarfSway, -0.2, 0.15]} castShadow>
                <boxGeometry args={[0.1, 0.22, 0.04]} />
                <meshStandardMaterial color="#e0b20b" roughness={0.88} flatShading />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, 0.535, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.145, 0.052, 6, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} flatShading />
            </mesh>
          )}

          {!noBackpack && <>
          {/* ==================== MOCHILA DETALHADA ==================== */}
          <group position={[0, 0.3, -0.23]} rotation={[brownBackpack ? Math.sin(walkPhase-.4)*amp*.09 : 0, 0, brownBackpack ? Math.sin(walkPhase-.5)*amp*.045 : 0]}>
            {/* Corpo principal */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.36, 0.4, 0.18]} />
              <meshStandardMaterial color={pack} roughness={0.86} flatShading />
            </mesh>
            {/* Tampa superior chanfrada */}
            <mesh position={[0, 0.17, -0.01]} rotation={[0.18, 0, 0]} castShadow>
              <boxGeometry args={[0.375, 0.11, 0.2]} />
              <meshStandardMaterial color={pack} roughness={0.84} flatShading />
            </mesh>
            {/* Bolso frontal da mochila */}
            <mesh position={[0, -0.07, -0.105]} castShadow>
              <boxGeometry args={[0.27, 0.18, 0.07]} />
              <meshStandardMaterial color={packAccent} roughness={0.86} flatShading />
            </mesh>
            {/* Fivelas / tiras de couro */}
            {(brownBackpack ? [0] : [-0.095, 0.095]).map((sx, i) => (
              <group key={i} position={[sx, 0.06, -0.102]}>
                <mesh>
                  <boxGeometry args={[0.036, 0.22, 0.022]} />
                  <meshStandardMaterial color="#5c3828" roughness={0.85} flatShading />
                </mesh>
                <mesh position={[0, -0.03, -0.012]}>
                  <boxGeometry args={[0.044, 0.032, 0.018]} />
                  <meshStandardMaterial color={brownBackpack ? "#8c7559" : "#ffd166"} roughness={0.4} flatShading />
                </mesh>
              </group>
            ))}
            {/* Alça de mão no topo */}
            <mesh position={[0, 0.255, 0.02]}>
              <torusGeometry args={[0.05, 0.015, 5, 8, Math.PI]} />
              <meshStandardMaterial color="#5c3828" roughness={0.85} flatShading />
            </mesh>
            {/* Garrafinha de água no bolso lateral (detalhe charmoso!) */}
            <mesh position={[0.205, -0.03, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.036, 0.15, 7]} />
              <meshStandardMaterial color="#2ec4b6" roughness={0.55} flatShading />
            </mesh>
            <mesh position={[0.205, 0.055, 0]}>
              <cylinderGeometry args={[0.025, 0.032, 0.03, 7]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} flatShading />
            </mesh>
            {/* Patch bordado lunar */}
            {isA && !brownBackpack ? (
              <mesh position={[0, -0.06, -0.144]}>
                <cylinderGeometry args={[0.042, 0.042, 0.01, 8]} />
                <meshStandardMaterial color="#fff3b0" emissive="#ffd166" emissiveIntensity={0.2} roughness={0.7} flatShading />
              </mesh>
            ) : null}
          </group>

          {/* Alças da mochila passando pelos ombros na frente */}
          {[-0.175, 0.175].map((ax, i) => (
            <group key={i}>
              <mesh position={[ax, 0.34, 0.158]} castShadow>
                <boxGeometry args={[0.055, 0.38, 0.028]} />
                <meshStandardMaterial color="#5c3828" roughness={0.88} flatShading />
              </mesh>
              <mesh position={[ax, 0.535, 0]} castShadow>
                <boxGeometry args={[0.058, 0.032, 0.34]} />
                <meshStandardMaterial color="#5c3828" roughness={0.88} flatShading />
              </mesh>
            </group>
          ))}
          </>}

          </>}
          {/* ==================== BRAÇO ESQUERDO ==================== */}
          {leftHandTarget ? <PickupArm side={1} target={leftHandTarget} grip={0} jacket={jacket} skin={skin} alignHand={naturalArms}/> : gesture && gestureSide !== "right" && naturalArms ? <NaturalArm side={1} pose={gesture} amount={gestureAmount} jacket={jacket} skin={skin}/> : gesture && gestureSide !== "right" ? <StoryArm side={1} pose={gesture} amount={gestureAmount} jacket={jacket} skin={skin}/> : ballAction >= 0 ? <BallArm time={ballAction} breath={breath} skin={skin}/> : inspectHand > .001 ? <InspectArm amount={inspectHand} skin={skin}/> : mirrorWipe >= 0 ? <WipeArm amount={mirrorWipe} skin={skin}/> : pointSky > .01 ? <PointArm amount={pointSky} jacket={jacket} skin={skin}/> : liftButton >= 0 ? <LiftArm time={liftButton} breath={breath} jacket={jacket} skin={skin}/> : icePose ? <group position={[.315,.46,0]}>
            {/* The ice-holding arm is attached at the original shoulder. */}
            <mesh position={[0,0,0]}><dodecahedronGeometry args={[.095,0]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>
            <mesh position={[.095,-.055,0]} rotation={[0,0,-2.10]}><cylinderGeometry args={[.074,.066,.23,7]}/><meshStandardMaterial color={jacket} roughness={.84} flatShading/></mesh>
            <mesh position={[.19,-.11,0]}><dodecahedronGeometry args={[.066,0]}/><meshStandardMaterial color={jacket} flatShading/></mesh>
            <mesh position={[.275,-.07,0]} rotation={[0,0,-1.13]}><cylinderGeometry args={[.06,.055,.20,7]}/><meshStandardMaterial color={jacket} flatShading/></mesh>
            <mesh position={[.36,-.03,.01]}><dodecahedronGeometry args={[.06,0]}/><meshStandardMaterial color={skin} flatShading/></mesh>
            <mesh position={[.405,-.025,.03]} rotation={[0,0,-1.45]}><cylinderGeometry args={[.019,.019,.11,6]}/><meshStandardMaterial color={skin} flatShading/></mesh>
            <group position={[.51,-.025,.07]}><mesh><boxGeometry args={[.10,.10,.09]}/><meshStandardMaterial color="#8ed9f3" transparent opacity={.80} roughness={.3} flatShading/></mesh><lineSegments><edgesGeometry args={[new THREE.BoxGeometry(.10,.10,.09)]}/><lineBasicMaterial color="#d6f7ff"/></lineSegments></group>
          </group> : (
          <group position={[0.315, 0.46, 0]} rotation={[armLShoulderX, 0, armLShoulderZ]}>
            {/* Ombro */}
            <mesh castShadow>
              <dodecahedronGeometry args={[0.092, 0]} />
              <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
            </mesh>
            {/* Braço superior */}
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.27, 7]} />
              <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
            </mesh>
            {/* Cotovelo + Antebraço + Mão */}
            <group position={[0, -0.28, 0]} rotation={[armLElbowX, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.24, 7]} />
                <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
              </mesh>
              {/* Punho */}
              <mesh position={[0, -0.23, 0]}>
                <cylinderGeometry args={[0.062, 0.058, 0.05, 7]} />
                <meshStandardMaterial color={jacketDark} roughness={0.88} flatShading />
              </mesh>
              <RelaxedHand skin={skin} side={1}/>
            </group>
          </group>

          )}

          {/* ==================== BRAÇO DIREITO (mão no queixo no gancho!) ==================== */}
          {rightHandTarget ? <PickupArm target={rightHandTarget} grip={rightGrip} jacket={jacket} skin={skin} alignHand={naturalArms}>{rightHandObject}</PickupArm> : otherRightGesture || (gesture && gestureSide !== "left") ? <StoryArm side={-1} pose={otherRightGesture ?? gesture!} amount={otherRightGesture ? otherRightAmount : gestureAmount} jacket={jacket} skin={skin}/> : fridgeAction >= 0 ? <FridgeArm time={fridgeAction} breath={breath} jacket={jacket} skin={skin} yaw={yaw}/> : <group position={[-0.315, 0.46, 0]} rotation={[armRShoulderX, armRShoulderY, armRShoulderZ]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.092, 0]} />
              <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
            </mesh>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.27, 7]} />
              <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[armRElbowX, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.24, 7]} />
                <meshStandardMaterial color={jacket} roughness={0.84} flatShading />
              </mesh>
              <mesh position={[0, -0.23, 0]}>
                <cylinderGeometry args={[0.062, 0.058, 0.05, 7]} />
                <meshStandardMaterial color={jacketDark} roughness={0.88} flatShading />
              </mesh>
              <RelaxedHand skin={skin} side={-1}/>
            </group>
          </group>

          }

          {/* ==================== PESCOÇO + CABEÇA EXPRESSIVA ==================== */}
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.088, 0.14, 7]} />
            <meshStandardMaterial color={skinShade} roughness={0.86} flatShading />
          </mesh>

          <group position={[0, 0.66, 0]} rotation={[headRx, headRy, headRz]}>
            {/* Crânio / rosto estilizado levemente alongado */}
            <mesh position={[0, 0.2-yawn*.008, 0]} scale={[0.96, 1.06+yawn*.12, 0.96]} castShadow receiveShadow>
              <icosahedronGeometry args={[0.255, 1]} />
              <meshStandardMaterial color={skin} roughness={0.82} flatShading />
            </mesh>

            {/* Orelhas */}
            {[-0.24, 0.24].map((ex, i) => (
              <mesh key={i} position={[ex, 0.19, -0.01]} scale={[0.45, 0.72, 0.55]} castShadow>
                <dodecahedronGeometry args={[0.085, 0]} />
                <meshStandardMaterial color={skinShade} roughness={0.84} flatShading />
              </mesh>
            ))}

            {/* Nariz facetado */}
            <mesh position={[0, 0.18, 0.25]} rotation={[0.35, 0, 0]} castShadow>
              <coneGeometry args={[0.036, 0.08, 4]} />
              <meshStandardMaterial color={skinShade} roughness={0.82} flatShading />
            </mesh>

            {/* Bochechas coradas sutis */}
            {[-0.125, 0.125].map((cx, i) => (
              <mesh key={i} position={[cx, 0.135, 0.205]} rotation={[0, cx > 0 ? 0.35 : -0.35, 0]}>
                <circleGeometry args={[0.038, 8]} />
                <meshBasicMaterial color="#f28482" transparent opacity={0.32} />
              </mesh>
            ))}

            {/* Olhos expressivos com esclera, íris, pupila e reflexo da Lua! */}
            {[-0.088, 0.088].map((ox, i) => (
              <group key={i} position={[ox, 0.22, 0.215]} rotation={[0, ox > 0 ? 0.18 : -0.18, 0]} scale={[1,1-yawn*.82,1]}>
                {/* Esclera */}
                <mesh scale={[1, 1.12, 0.48]}>
                  <sphereGeometry args={[0.052, 8, 8]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.35} />
                </mesh>
                {/* Íris (levemente elevada quando curioso olhando a Lua) */}
                <mesh position={[0, 0.008 * cur, 0.022]} scale={[1, 1.08, 0.4]}>
                  <sphereGeometry args={[0.034, 8, 8]} />
                  <meshStandardMaterial color={eyeIris} roughness={0.25} />
                </mesh>
                {/* Pupila */}
                <mesh position={[0, 0.01 * cur, 0.031]} scale={[1, 1, 0.35]}>
                  <sphereGeometry args={[0.019, 8, 8]} />
                  <meshBasicMaterial color="#0b101b" />
                </mesh>
                {eyeGlow>0&&<mesh position={[0,0,.045]} scale={[1,1.05,.3]}><sphereGeometry args={[.047,8,8]}/><meshBasicMaterial color="#69eaff" transparent opacity={Math.min(1,eyeGlow)}/></mesh>}
                {/* Reflexo lunar brilhante */}
                <mesh position={[0.014, 0.018, 0.038]}>
                  <sphereGeometry args={[0.012, 6, 6]} />
                  <meshBasicMaterial color="#fffbe6" />
                </mesh>
              </group>
            ))}

            {/* Faixa de tecido opaca cobrindo os olhos, amarrada atrás da cabeça. */}
            {blindfold && <group position={[0,.23+Math.max(0,Math.min(1,blindfoldLift))*.48,0]} rotation={[-.3*Math.max(0,Math.min(1,blindfoldLift)),0,0]}>
              <mesh position={[0,0,.24]}><boxGeometry args={[.46,.145,.065]}/><meshStandardMaterial color="#493f35" roughness={1}/></mesh>
              {[-1,1].map(side=><mesh key={side} position={[side*.235,0,.02]}><boxGeometry args={[.055,.145,.43]}/><meshStandardMaterial color="#493f35" roughness={1}/></mesh>)}
              <mesh position={[0,0,-.24]}><boxGeometry args={[.47,.14,.04]}/><meshStandardMaterial color="#493f35" roughness={1}/></mesh>
              <mesh position={[0,0,-.27]} scale={[1,.7,.7]}><dodecahedronGeometry args={[.065,0]}/><meshStandardMaterial color="#665747" roughness={1} flatShading/></mesh>
              <mesh position={[.09,-.11,-.26]} rotation={[0,0,.25]}><boxGeometry args={[.08,.24,.035]}/><meshStandardMaterial color="#55483a" roughness={1}/></mesh>
              <mesh position={[-.07,-.10,-.26]} rotation={[0,0,-.25]}><boxGeometry args={[.065,.20,.035]}/><meshStandardMaterial color="#493f35" roughness={1}/></mesh>
              {[-.047,.047].map((y,i)=><mesh key={i} position={[0,y,.276]}><boxGeometry args={[.44,.008,.006]}/><meshStandardMaterial color="#82705a" roughness={1}/></mesh>)}
              {Array.from({length:11},(_,i)=><mesh key={i} position={[-.2+i*.04,-.047,.281]} rotation={[0,0,.5]}><boxGeometry args={[.012,.004,.004]}/><meshStandardMaterial color="#baaa8c" roughness={1}/></mesh>)}
              <mesh position={[.01,.014,.277]} rotation={[0,0,-.03]}><boxGeometry args={[.42,.009,.006]}/><meshStandardMaterial color="#655849" roughness={1}/></mesh>
            </group>}
            {/* Sobrancelhas (uma mais erguida na pose curiosa do gancho!) */}
            <mesh position={[0.09, 0.305 + cur * 0.028, 0.222]} rotation={[0, 0.18, -0.1 + cur * 0.28]}>
              <boxGeometry args={[0.092, 0.024, 0.024]} />
              <meshStandardMaterial color={hair} roughness={0.9} flatShading />
            </mesh>
            <mesh position={[-0.09, 0.302 + cur * 0.006, 0.222]} rotation={[0, -0.18, 0.1 - cur * 0.05]}>
              <boxGeometry args={[0.092, 0.024, 0.024]} />
              <meshStandardMaterial color={hair} roughness={0.9} flatShading />
            </mesh>

            {/* The lower jaw drops as the yawn opens and rises as it closes. */}
            {(cur > 0.35 || speech > .02 || yawn > .02) ? (
              <group position={[0, .095-yawn*.014, .225]}>
                <mesh scale={[1+yawn*.55, .6+speech*1.5+yawn*2.1, .4]}><sphereGeometry args={[.028,12,10]}/><meshBasicMaterial color="#673134"/></mesh>
                {yawn>.18 && <mesh position={[0,-.025*yawn,.014]} scale={[1,.38,.35]}><sphereGeometry args={[.018*yawn,10,8]}/><meshBasicMaterial color="#d57c78"/></mesh>}
              </group>
            ) : fear > .1 ? (
              <mesh position={[0,.09,.235]}><torusGeometry args={[.035,.008,5,12,Math.PI]}/><meshBasicMaterial color="#713b37"/></mesh>
            ) : tense ? (
              <mesh position={[0,.092,.235]}><boxGeometry args={[.065,.012,.01]}/><meshBasicMaterial color="#7a3e38"/></mesh>
            ) : (
              <mesh position={[0, .095, .228]} rotation={[0, 0, Math.PI]}><torusGeometry args={[.036,.009,5,8,Math.PI]}/><meshBasicMaterial color="#7a3e38"/></mesh>
            )}

            {/* ==================== CABELO LOW-POLY ESCULPIDO ==================== */}
            {/* Calota principal */}
            <mesh position={[0, 0.295, -0.025]} scale={[1.08, 0.92, 1.09]} castShadow>
              <icosahedronGeometry args={[0.255, 1]} />
              <meshStandardMaterial color={hair} roughness={0.92} flatShading />
            </mesh>
            {/* Parte traseira / nuca */}
            <mesh position={[0, 0.16, -0.14]} scale={[0.98, 0.88, 0.65]} castShadow>
              <dodecahedronGeometry args={[0.23, 0]} />
              <meshStandardMaterial color={hair} roughness={0.92} flatShading />
            </mesh>
            {/* Costeletas / mechas laterais */}
            <mesh position={[0.21, 0.24, 0.05]} rotation={[0.1, 0, -0.18]} castShadow>
              <boxGeometry args={[0.085, 0.17, 0.14]} />
              <meshStandardMaterial color={hair} roughness={0.92} flatShading />
            </mesh>
            <mesh position={[-0.21, 0.24, 0.05]} rotation={[0.1, 0, 0.18]} castShadow>
              <boxGeometry args={[0.085, 0.17, 0.14]} />
              <meshStandardMaterial color={hair} roughness={0.92} flatShading />
            </mesh>

            {longBlondHair && <group><mesh position={[0,-.02,-.18]} scale={[1,.95,.45]}><dodecahedronGeometry args={[.32,0]}/><meshStandardMaterial color="#c99b3e" roughness={.94} flatShading/></mesh>{[-1,1].map(side=><group key={side}><mesh position={[side*.205,-.03,.02]} rotation={[0,0,side*.08]}><boxGeometry args={[.11,.48,.16]}/><meshStandardMaterial color="#e1b954" flatShading/></mesh><mesh position={[side*.17,-.24,-.12]} rotation={[0,0,-side*.09]}><boxGeometry args={[.12,.37,.13]}/><meshStandardMaterial color="#c99b3e" flatShading/></mesh></group>)}</group>}
            {isA ? (
              /* Topete + franja texturizada em 4 mechas para walkerA (herói do gancho) */
              <group>
                <mesh position={[0.05, 0.41, 0.16]} rotation={[0.55, 0.2, -0.25]} castShadow>
                  <coneGeometry args={[0.11, 0.24, 5]} />
                  <meshStandardMaterial color={hair} roughness={0.9} flatShading />
                </mesh>
                <mesh position={[-0.08, 0.4, 0.17]} rotation={[0.62, -0.25, 0.22]} castShadow>
                  <coneGeometry args={[0.095, 0.2, 5]} />
                  <meshStandardMaterial color="#3c2e28" roughness={0.9} flatShading />
                </mesh>
                <mesh position={[0.15, 0.36, 0.14]} rotation={[0.42, 0.3, -0.45]} castShadow>
                  <coneGeometry args={[0.075, 0.16, 5]} />
                  <meshStandardMaterial color={hair} roughness={0.9} flatShading />
                </mesh>
                <mesh position={[0, 0.49, 0.02]} rotation={[-0.2, 0.4, -0.15]} castShadow>
                  <coneGeometry args={[0.12, 0.16, 5]} />
                  <meshStandardMaterial color="#3c2e28" roughness={0.9} flatShading />
                </mesh>
              </group>
            ) : longBlondHair ? null : (
              /* Gorro estilizado para walkerB (fácil distinção em s4!) */
              <group position={[0, 0.34, -0.01]} rotation={[-0.18, 0, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.245, 0.265, 0.095, 10]} />
                  <meshStandardMaterial color="#e09f1f" roughness={0.92} flatShading />
                </mesh>
                <mesh position={[0, 0.1, -0.01]} scale={[1, 0.85, 1]} castShadow>
                  <icosahedronGeometry args={[0.24, 1]} />
                  <meshStandardMaterial color="#2d9cdb" roughness={0.92} flatShading />
                </mesh>
                <mesh position={[0, 0.29, -0.03]} castShadow>
                  <dodecahedronGeometry args={[0.068, 0]} />
                  <meshStandardMaterial color="#fff1b8" roughness={0.95} flatShading />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
