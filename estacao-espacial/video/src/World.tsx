import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WalkerModel} from './components/models/WalkerCartoon';

// Estação Espacial: o Téo NÃO narra (voz off) — ele encena cada verso flutuando em gravidade zero.
// Coreografia por versos: `line` = verso atual da legenda, `progress` = progresso dentro dele.
type V = [number, number, number];
type Face = 'smile' | 'surprised' | 'worried' | 'tired' | 'panic' | 'angry';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeIO = (t: number) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const M = ({c, rough = 0.9, op = 1}: {c: string; rough?: number; op?: number}) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} transparent={op < 1} opacity={op} />
);
const bez = (a: V, b: V, c: V, t: number): V => [
  (1-t)*(1-t)*a[0] + 2*(1-t)*t*b[0] + t*t*c[0],
  (1-t)*(1-t)*a[1] + 2*(1-t)*t*b[1] + t*t*c[1],
  (1-t)*(1-t)*a[2] + 2*(1-t)*t*b[2] + t*t*c[2]];

function Box({p, size, c, r = [0,0,0]}: {p: V; size: V; c: string; r?: V}) {
  return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={size}/><M c={c}/></mesh>;
}

function Camera({s, u, frame}: {s: number; u: number; frame: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let p: V = [0, 2.6, 9.8], look: V = [0, 1.3, -0.3];
    if (s === 0) { const q = sm((u - 1.6) / 3.2); p = [mix(-1.05, 0, q), mix(2.3, 2.95, q), mix(3.1, 9.8, q)]; look = [mix(-1.45, 0, q), mix(2.15, 1.55, q), mix(0.3, 0, q)]; }
    if (s === 1) { p = [-0.2 + Math.sin(frame * 0.008) * 0.06, 2.4, 9.8]; look = [-0.1, 1.5, -0.3]; }
    if (s === 2) { p = [0.3, 2.3, 9.4]; look = [0.1, 1.5, -0.2]; }
    if (s === 3) { p = [0.45, 2.25, 9.3]; look = [0.5, 1.55, -0.6]; }
    if (s === 4) { p = [-0.15, 2.3, 9.6]; look = [-0.1, 1.45, -0.4]; }
    if (s === 5) { p = [0.2, 2.45, 9.8]; look = [0.25, 1.6, -0.7]; }
    if (s === 6) { p = [0, 2.5, 11.2]; look = [0.2, 1.15, -1]; }
    camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix();
  }, [camera, s, u, frame]);
  return null;
}

function Teo({p = [0,0,0], frame, scale = 1, yaw = 0, look = 0, pitch = 0, roll = 0, curious = 0.18, walk = 0, jump = 0, point = 0, pointShip = 0, air = 0, land = 0, sitting = 0, yawn = 0, helmet = false, face = 'smile' as Face, fly = 0, sweat = false, shadow = true, inspect = 0, towel = false, lean = 0, squash = 0, free = 0, crack = 0, ice = false, helmetScale = 1, variant = 'heroA' as 'heroA' | 'walkerB'}: {
  p?: V; frame: number; scale?: number; yaw?: number; look?: number; pitch?: number; roll?: number; curious?: number;
  walk?: number; jump?: number; point?: number; pointShip?: number; air?: number; land?: number; sitting?: number; yawn?: number; helmet?: boolean;
  face?: Face; fly?: number; sweat?: boolean; shadow?: boolean; inspect?: number; towel?: boolean; lean?: number; squash?: number; free?: number; crack?: number; ice?: boolean; helmetScale?: number; variant?: 'heroA' | 'walkerB';
}) {
  const hip = 0.82 * scale;
  // Regra de cena: ao apontar, o Téo OLHA para onde aponta (braço sobe -> cabeça gira junto).
  const pAmt = clamp(point), sAmt = clamp(pointShip);
  const effLook = mix(mix(look, 38, pAmt), -38, sAmt);
  const effPitch = mix(mix(pitch, 22, pAmt), 10, sAmt);
  const effRoll = mix(mix(roll, -8, pAmt), 8, sAmt);
  const effYaw = mix(mix(yaw, 0.5, pAmt), -0.5, sAmt);
  return <>
    <group position={[p[0], p[1] + jump, p[2]]} rotation={[0, effYaw, lean]} scale={[1, 1 - squash, 1]}>
      <group position={[0, hip, 0]} rotation={[-0.95 * fly, 0, 0.18 * fly * Math.sin(frame * 0.06)]}>
        <WalkerModel variant={variant} position={[0, -hip, 0]} frame={frame} scale={scale} yaw={0} speech={0} face={face}
          curious={curious} headYawDeg={effLook} headPitchDeg={effPitch} headRollDeg={effRoll} walkAmp={walk} walkPhase={frame * 0.14}
          pointSky={point} pointShip={pointShip} airPose={air} landingPose={land} freefallPose={free} sitting={sitting} yawn={yawn} icePose={ice} inspectHand={inspect} bathTowel={towel} showGroundShadow={shadow && jump < 0.02} />
        {(helmet || sweat) && <group position={[0, 0.72 * scale, 0]} scale={[helmetScale, helmetScale, helmetScale]} rotation={[-effPitch * Math.PI / 180, effLook * Math.PI / 180, effRoll * Math.PI / 180]}>
          {helmet && <>
            <mesh position={[0, 0.27 * scale, 0]}><sphereGeometry args={[0.47 * scale, 12, 8]}/><meshStandardMaterial color="#bfe9ff" transparent opacity={0.16} roughness={0.15} depthWrite={false} flatShading/></mesh>
            <mesh position={[0, -0.12 * scale, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.37 * scale, 0.055 * scale, 6, 14]}/><M c="#e8e2d4"/></mesh>
            {crack > 0.01 && <group position={[0.02 * scale, 0.35 * scale, 0.45 * scale]} scale={crack}>
              <Box p={[0,0,0]} size={[0.26*scale,0.052*scale,0.02]} c="#ffffff" r={[0,0,0.55]}/>
              <Box p={[0.09*scale,-0.09*scale,0]} size={[0.22*scale,0.052*scale,0.02]} c="#ffffff" r={[0,0,-0.85]}/>
              <Box p={[0.17*scale,-0.2*scale,0]} size={[0.2*scale,0.052*scale,0.02]} c="#ffffff" r={[0,0,0.45]}/>
            </group>}
          </>}
          {sweat && [0,1].map(i => (
            <mesh key={i} position={[(i===0?-0.45:0.45) * scale, (0.55 + 0.035 * Math.sin(frame * 0.18 + i * 2.1)) * scale, 0.05 * scale]} scale={[0.65,1.2,0.65]}>
              <sphereGeometry args={[0.06 * scale, 8, 6]}/><meshBasicMaterial color="#7cc8f5"/>
            </mesh>
          ))}
        </group>}
      </group>
    </group>
  </>;
}

function Earth({p, s = 1}: {p: V; s?: number}) {
  return <group position={p} scale={s}>
    <mesh><sphereGeometry args={[0.34,10,7]}/><M c="#2f7df6" rough={0.5}/></mesh>
    <mesh position={[-0.08,0.1,0.29]} scale={[0.55,0.35,0.12]}><icosahedronGeometry args={[0.18,0]}/><M c="#3fbf72"/></mesh>
    <mesh position={[0.14,-0.08,0.28]} scale={[0.45,0.3,0.12]}><icosahedronGeometry args={[0.15,0]}/><M c="#67d68a"/></mesh>
  </group>;
}

// Interior do módulo: paredes claras, escotilhas, racks, corrimãos amarelos e placa
function StationRoom({frame, hidePortholeEarth = false}: {frame: number; hidePortholeEarth?: boolean}) {
  const porthole = (x: number, key: string, earth: boolean) => (
    <group key={key} position={[x, 2.95, -2.86]}>
      <mesh position={[0,0,-0.01]}><circleGeometry args={[0.8,20]}/><meshBasicMaterial color="#0a1626"/></mesh>
      {earth && <>
      <mesh position={[0.12,-0.08,0.005]}><circleGeometry args={[0.42,14]}/><meshBasicMaterial color="#2f7df6"/></mesh>
      <mesh position={[0.0,0.02,0.008]}><circleGeometry args={[0.14,8]}/><meshBasicMaterial color="#3fbf72"/></mesh>
      <mesh position={[0.22,-0.18,0.008]}><circleGeometry args={[0.1,8]}/><meshBasicMaterial color="#67d68a"/></mesh>
      </>}
      {[[0.45,0.3],[-0.4,0.35],[-0.15,-0.45],[0.55,-0.35]].map(([sx,sy],i) => (
        <mesh key={i} position={[sx,sy,0.006]}><circleGeometry args={[0.022,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>
      ))}
      <mesh position={[0,0,0.02]}><torusGeometry args={[0.82,0.09,8,22]}/><M c="#9fb2c4" rough={0.5}/></mesh>
    </group>
  );
  const rack = (x: number, key: string) => (
    <group key={key} position={[x, 0, -2.35]}>
      <Box p={[0,1.5,0]} size={[1.05,3.0,0.5]} c="#c7d2dd"/>
      {[0,1,2,3].map(i => <Box key={i} p={[0, 0.65 + i * 0.68, 0.27]} size={[0.85,0.55,0.05]} c={['#8fa6ba','#a7bccf','#93a9bd','#b4c6d6'][i]}/>)}
      {[0,1,2].map(i => <mesh key={i} position={[-0.3 + i * 0.3, 2.72, 0.3]}><sphereGeometry args={[0.045,6,5]}/><meshBasicMaterial color={Math.sin(frame * 0.12 + (x > 0 ? 2 : 0) + i * 1.7) > 0 ? '#7dff9a' : '#2e7d4f'}/></mesh>)}
      <mesh position={[(x > 0 ? -0.55 : 0.55), 2.18, 1.55]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.05,0.05,2.7,8]}/><M c="#f2c14e" rough={0.5}/></mesh>
      <Box p={[(x > 0 ? -0.55 : 0.55), 2.18, 0.3]} size={[0.16,0.3,0.12]} c="#5d7186"/>
      <Box p={[0,0.12,0.2]} size={[0.7,0.16,0.3]} c="#5d7186"/>
    </group>
  );
  const particles = Array.from({length:12},(_,i) => {
    const px = -2.6 + ((i * 0.83) % 5.2) + Math.sin(frame * 0.01 + i * 2.1) * 0.12;
    const py = 0.7 + ((i * 0.57) % 3.2) + Math.cos(frame * 0.008 + i * 1.3) * 0.1;
    return <mesh key={i} position={[px, py, -1.6 + (i % 3) * 0.9]}><sphereGeometry args={[0.018,6,5]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.5}/></mesh>;
  });
  return <>
    <color attach="background" args={['#2a3644']}/>
    <Box p={[0,-0.05,0.5]} size={[13,0.1,11]} c="#9fb0c0"/>
    <Box p={[0,4.45,0.5]} size={[13,0.12,11]} c="#c3cfdb"/>
    {[-1.6,0,1.6].map((x,i) => <mesh key={i} position={[x,4.38,0.4]}><boxGeometry args={[1.3,0.05,0.5]}/><meshBasicMaterial color="#fff3cf"/></mesh>)}
    <Box p={[0,2.2,-3]} size={[13,4.6,0.25]} c="#e6ecf1"/>
    {[-3.2,-1.07,1.07,3.2].map((x,i) => <Box key={i} p={[x,2.2,-2.86]} size={[0.06,4.6,0.03]} c="#c3cedb"/>)}
    <Box p={[-4.4,2.2,0.5]} size={[0.25,4.6,11]} c="#d7e0e9"/>
    <Box p={[4.4,2.2,0.5]} size={[0.25,4.6,11]} c="#d7e0e9"/>
    {porthole(-1.9,'pl',!hidePortholeEarth)}{porthole(1.9,'pr',false)}
    {rack(-2.35,'rl')}{rack(2.35,'rr')}
    {[0.55,3.9].map((y,i) => <mesh key={i} position={[0,y,-2.68]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.045,0.045,7.4,8]}/><M c="#f2c14e" rough={0.5}/></mesh>)}
    {[-1.35,3.05,0].map((x,i) => i < 2 && <mesh key={i} position={[x as number, 3.05, -2.68]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.045,0.045,0.35,8]}/><M c="#f2c14e" rough={0.5}/></mesh>)}
    <group position={[-0.45,3.35,-2.84]}>
      <Box p={[0,0,0]} size={[1.3,0.4,0.07]} c="#f3ead8"/>
      <Box p={[-0.2,0.02,0.045]} size={[0.7,0.12,0.02]} c="#e4573d"/>
      <Box p={[-0.2,-0.12,0.045]} size={[0.7,0.08,0.02]} c="#6b7a86"/>
      <Box p={[0.44,0,0.045]} size={[0.26,0.26,0.02]} c="#2f7df6"/>
    </group>
    <Box p={[-2.3,0.32,1.3]} size={[0.85,0.6,0.7]} c="#7d94a9" r={[0,0.4,0.08]}/>
    <Box p={[2.35,0.28,1.15]} size={[0.75,0.52,0.65]} c="#8fa6ba" r={[0,-0.3,-0.06]}/>
    <Box p={[-2.25,0.85,1.25]} size={[0.6,0.45,0.55]} c="#a7bccf" r={[0.15,0.7,0.2]}/>
    {particles}
  </>;
}

function Intro({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.03) * 0.06;
  const spinYaw = line < 4 ? 0.55 : line === 4 ? 0.55 + progress * Math.PI * 2 : 0.5;
  const drift = line < 5 ? 0 : line === 5 ? 1.15 * sm(clamp01(progress / 0.55)) - 0.3 * sm(clamp01((progress - 0.55) / 0.25)) : 0.85;
  const bump = line === 5 ? Math.sin(clamp01((progress - 0.5) / 0.28) * Math.PI) : 0;
  const face: Face = line === 0 ? 'surprised' : line === 3 ? 'worried' : line === 4 ? 'surprised' : line === 5 ? (progress > 0.5 ? 'angry' : 'surprised') : 'angry';
  const pointShip = clamp01(sm((lu - 1.1) * 3) - sm((lu - 2.55) * 3));
  const knocked = line === 5 ? sm(clamp01((progress - 0.55) / 0.45)) : line >= 6 ? 1 : 0;
  const toolPos: V = [-0.15 + knocked * 1.5, 2.75 + knocked * 0.55 + Math.sin(frame * 0.03) * 0.05, 0.45];
  return <>
    <StationRoom frame={frame}/>
    <group position={toolPos} rotation={[0.3, frame * 0.01 + knocked * 5, 0.8 + knocked * 7]}>
      <Box p={[0,0,0]} size={[0.55,0.09,0.05]} c="#9fb2c4"/>
      <mesh position={[0.3,0,0]}><torusGeometry args={[0.09,0.035,6,12]}/><M c="#9fb2c4"/></mesh>
    </group>
    <Teo frame={frame} p={[-1.52 + drift, 0.82 + (line < 5 ? bob * 0.35 : bob) + (line === 5 ? 0.3 * sm(clamp01(progress / 0.55)) - 0.22 * sm(clamp01((progress - 0.55) / 0.25)) - bump * 0.04 : line === 6 ? 0.08 : 0), 0.3]} yaw={spinYaw + (line === 5 ? Math.sin(progress * Math.PI) * 0.3 : 0)} curious={0.14}
      face={face} pointShip={pointShip}
      look={line === 4 ? 0 : 14} pitch={line === 0 ? -6 : 4} fly={0.22} air={0.32 + 0.12 * Math.sin(frame * 0.05) + (line === 5 ? Math.sin(progress * Math.PI) * 0.2 : 0)} squash={bump * 0.16 + (line === 4 ? Math.sin(clamp01((progress - 0.65) / 0.35) * Math.PI) * 0.04 : 0)}
      lean={line < 5 ? -0.1 : line === 5 ? -0.1 + Math.sin(progress * Math.PI) * 0.35 - bump * 0.25 : -0.1 + Math.sin(frame * 0.12) * 0.06}
      roll={(line === 5 ? sm((progress - 0.5) * 4) : line === 6 ? 1 - sm((progress - 0.6) * 3) : 0) * Math.sin(frame * 0.85) * 7}
      inspect={line === 3 ? 1 : line === 5 ? sm((progress - 0.5) * 5) : line === 6 ? 1 - sm((progress - 0.7) * 3) : 0} walk={line === 5 ? 0.3 : 0} shadow={false}/>
  </>;
}

function Floats({frame, line, progress, u}: {frame: number; line: number; progress: number; u: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.025) * 0.06;
  // Ref. vídeo NASA do Dominick (2025): UM empurrão -> voo longo, reto e prone com as mãos soltas,
  // atravessando o módulo inteiro até ficar "no meio da sala" (linha 3) — sem ir de rack em rack.
  const glideT = clamp01(lu / 2.9);
  const glideEase = glideT * 0.65 + glideT * glideT * (3 - 2 * glideT) * 0.35; // quase linear: velocidade constante, só macia nas pontas
  const px = mix(-1.35, 0.05, glideEase);
  const py = mix(1.0, 1.12, glideEase) + Math.sin(glideEase * Math.PI) * 0.22 + bob;
  const prone = lu < 2.6 ? sm((lu - 0.25) * 2.2) : 1 - sm((lu - 2.6) * 2.2); // deita no voo; ereto de novo no meio da sala
  const pushCrouch = lu < 0.45 ? Math.sin(clamp01(lu / 0.45) * Math.PI) : 0;
  const tearAmt = line < 4 ? 0 : line === 4 ? sm((progress - 0.35) * 2.5) : 1;
  const face: Face = line === 1 || line === 3 ? 'surprised' : line >= 4 ? 'worried' : 'smile';
  const item = (i: number) => {
    const x = -3.2 + ((u * 0.32 + i * 2.4) % 6.4);
    const y = [1.95, 1.35, 2.4][i] + Math.sin(frame * 0.02 + i * 1.7) * 0.12;
    return [-3.2 + ((u * 0.32 + i * 2.4) % 6.4), y, -0.6 - i * 0.35] as V;
  };
  return <>
    <StationRoom frame={frame}/>
    <group position={item(0)} rotation={[Math.sin(frame * 0.02) * 0.4, frame * 0.005, Math.cos(frame * 0.017) * 0.3]}>
      <Box p={[0,0,0]} size={[0.36,0.44,0.1]} c="#f2ead8"/>
      <Box p={[0,0.1,0.055]} size={[0.36,0.14,0.01]} c="#e4573d"/>
    </group>
    <group position={item(1)} rotation={[0.3, frame * 0.008, 0.8 + Math.sin(frame * 0.013) * 0.3]}>
      <Box p={[0,0,0]} size={[0.55,0.09,0.05]} c="#9fb2c4"/>
      <mesh position={[0.3,0,0]}><torusGeometry args={[0.09,0.035,6,12]}/><M c="#9fb2c4"/></mesh>
    </group>
    <mesh position={item(2)} scale={[1, 0.85 + 0.18 * Math.sin(frame * 0.06), 0.9]}>
      <sphereGeometry args={[0.17,10,8]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.55} roughness={0.15} depthWrite={false} flatShading/>
    </mesh>
    {line >= 4 && <mesh position={[px + 0.15, py + 1.54, 0.66]} scale={[0.55 + tearAmt * 0.3, 0.8 + tearAmt * (0.85 + 0.18 * Math.sin(frame * 0.2)), 0.55]}>
      <sphereGeometry args={[0.06,8,6]}/><meshBasicMaterial color="#7cc8f5"/>
    </mesh>}
    <Teo frame={frame} p={[px, py, 0.35]} yaw={line === 4 ? mix(0.8, 0.3, sm(progress)) : mix(0.3, 0.55, prone)} curious={0.14} face={face}
      look={line === 4 ? -12 : line === 3 ? -18 : line === 2 ? 14 : line === 1 ? -14 : 18} pitch={line === 2 ? 12 : line === 3 ? -6 : 4}
      fly={0.22 + prone * 0.5} air={0.3 + prone * 0.25} walk={0}
      lean={line <= 3 ? -prone * 0.8 + Math.sin(frame * 0.11) * 0.05 : line === 4 ? Math.sin(frame * 0.11) * 0.06 : 0}
      squash={pushCrouch * 0.14 + (lu > 2.9 && lu < 3.4 ? Math.sin(clamp01((lu - 2.9) / 0.5) * Math.PI) * 0.05 : 0)}
      inspect={line === 4 ? 1 : lu < 0.5 ? sm((lu - 0.1) * 7) * (1 - sm((lu - 0.32) * 7)) : line >= 5 ? sm((lu - 5.15) * 3) : 0} shadow={false}/>
  </>;
}

function Food({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.025) * 0.05;
  let packetA: V = [-0.2, 1.04, 0.3];
  let packetAScale = 1;
  if (line === 1) { const e = easeIO(progress); packetA = [mix(-0.2, -0.98, sm((progress - 0.12) * 1.9)), mix(1.04, 1.52, e) + Math.sin(e * Math.PI) * 0.25, mix(0.3, 1.0, sm(progress * 3.5))]; }
  else if (line === 2) { const e = sm(progress * 2.6); packetA = [mix(-0.98, -0.85, e), mix(1.52, 1.92, e), mix(1.0, 1.02, e)]; }
  else if (line === 3) { const e = sm(progress * 2.2); packetA = [mix(-0.85, -0.92, e), mix(1.92, 1.5, e), mix(1.02, 0.98, e)]; }
  else if (line === 4) { const e = sm(progress * 1.8); packetA = [mix(-0.92, 0.5, e), mix(1.5, 1.3, e) + Math.sin(e * Math.PI) * 0.22, mix(0.98, 0.08, sm((e - 0.45) * 2.2))]; }
  else if (line === 5) { const e = easeIO(progress); packetA = [mix(0.5, 0.85, e), mix(1.3, 2.72, e) + Math.sin(e * Math.PI) * 0.35, mix(0.08, -1.15, e)]; packetAScale = 1 - e * 0.15; }
  else if (line >= 6) packetA = [0.95 + Math.sin(frame * 0.02) * 0.08, 2.8 + Math.sin(frame * 0.025) * 0.06, -1.25];
  const squeeze = line === 2 ? 1 - 0.42 * (0.5 + 0.5 * Math.sin(frame * 0.45)) : 1;
  const face: Face = line === 3 ? 'surprised' : line >= 6 ? 'tired' : line >= 5 ? 'worried' : 'smile';
  return <>
    <StationRoom frame={frame}/>
    <group position={[0.45, 1.0 + Math.sin(frame * 0.018) * 0.03, 0.1]}>
      <Box p={[0,0,0]} size={[1.7,0.07,1.05]} c="#dfe7ee"/>
      <Box p={[0,0.07,-0.5]} size={[1.7,0.1,0.05]} c="#9fb2c4"/>
      <Box p={[0,0.07,0.5]} size={[1.7,0.1,0.05]} c="#9fb2c4"/>
      <Box p={[0,-0.12,0]} size={[0.5,0.18,0.5]} c="#5d7186"/>
    </group>
    {line === 4 && progress > 0.5 && <Box p={[0.52, 1.32, 0.05]} size={[0.1, 0.16, 1.15]} c="#e4573d"/>}
    {line === 3 && <group position={[mix(-2.5, 2.7, easeIO(progress)), 2.05 + Math.sin(progress * Math.PI) * 0.4, 0.55]} rotation={[frame * 0.012, 0.4, -0.55]} scale={[1.35, 1.35, 1.35]}>
      <Box p={[0, -0.12, 0]} size={[0.05, 0.5, 0.03]} c="#7d94a9"/>
      <Box p={[0, 0.2, 0]} size={[0.15, 0.16, 0.03]} c="#7d94a9"/>
      {[-0.05, 0, 0.05].map((tx, i) => <Box key={i} p={[tx, 0.36, 0]} size={[0.025, 0.18, 0.03]} c="#7d94a9"/>)}
    </group>}
    <group position={packetA} rotation={line === 4 ? [0, 0.3, 0.08] : line === 5 ? [progress * 6, progress * 4, progress * 8] : line >= 6 ? [6, 4, 8 + frame * 0.006] : [0, 0.3 + (line === 2 ? Math.sin(frame * 0.2) * 0.15 : 0), line === 2 ? 0.28 : 0.15]} scale={[squeeze * packetAScale, packetAScale, packetAScale]}>
      <Box p={[0,0,0]} size={[0.36,0.44,0.1]} c="#f2ead8"/>
      <Box p={[0,0.1,0.055]} size={[0.36,0.14,0.01]} c="#e4573d"/>
      <Box p={[0,-0.12,0.055]} size={[0.24,0.1,0.01]} c="#3f8f6b"/>
    </group>
    {line >= 5 && <mesh position={[packetA[0], packetA[1] - 0.35, packetA[2]]} scale={[1,1.6,1]}><sphereGeometry args={[0.05,8,6]}/><meshBasicMaterial color="#c98a4b"/></mesh>}
    {line === 2 && <mesh position={[-0.76, 1.8, 0.95]} scale={[0.8, 0.7 + 1.1 * (0.5 + 0.5 * Math.sin(frame * 0.45)), 0.8]}><sphereGeometry args={[0.045, 8, 6]}/><meshBasicMaterial color="#c98a4b"/></mesh>}
    <Teo frame={frame} p={[-0.95 + (lu > 4 ? sm((lu - 4) * 1.2) * 0.3 : 0) + (lu > 5 ? sm((lu - 5.1) * 1.5) * 0.4 : 0) + (line === 4 ? -Math.sin(progress * Math.PI) * 0.15 : 0), 0.55 + bob + (line === 4 ? Math.sin(progress * Math.PI) * 0.45 : 0) + (line === 5 ? Math.sin(progress * Math.PI) * 0.25 : 0), 0.55]} yaw={0.35 + (line === 4 ? Math.sin(progress * Math.PI) * 0.55 : line === 5 ? Math.sin(progress * Math.PI) * 0.5 : 0)} curious={0.14}
      face={face} look={line === 3 ? Math.sin(frame * 0.5) * 15 : line >= 4 ? 26 : 10} pitch={line === 2 ? -10 : line === 4 ? -8 : line >= 5 ? 14 : 2}
      inspect={line === 2 ? 1 : line === 4 ? sm(progress * 2.2) * (1 - sm((progress - 0.65) * 3)) : line >= 5 ? sm((lu - 5.15) * 3) : line === 1 ? sm(progress * 3) : 0} fly={0.2 + (line === 4 ? Math.sin(progress * Math.PI) * 0.35 : 0)} air={0.3} squash={line === 4 ? Math.sin(Math.min(1, progress * 2.5) * Math.PI) * 0.12 : 0} lean={line === 4 ? -0.45 * Math.sin(progress * Math.PI) : 0} shadow={false}/>
  </>;
}

function DaySleep({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.02) * 0.05;
  const cycleAmt = 1 - sm((lu - 3.2) * 2);
  const a = frame * 0.055;
  const sunScale = Math.max(0.001, clamp01((Math.sin(a) + 0.3) * 3)) * cycleAmt;
  const nightAmt = clamp01(-Math.sin(a)) * 0.8 * cycleAmt;
  const inBag = lu >= 3.9;
  const bagBob = inBag ? Math.sin(frame * 0.02) * 0.05 * sm((lu - 3.9) * 3) : 0;
  const enterRaw = clamp01((progress - 0.12) / 0.88);
  const enterT = line === 3 ? enterRaw * 0.7 + enterRaw * enterRaw * (3 - 2 * enterRaw) * 0.3 : lu > 3.9 ? 1 : 0;
  const wingAmt = sm((lu - 5.2) * 3);
  const teoPos: V = line <= 2 ? [-0.55, 0.85 + bob, 0.3] : line === 3
    ? [mix(-0.55, 1.72, enterT), mix(0.85, 0.68, enterT) + bob + Math.sin(enterT * Math.PI) * 0.35 - Math.sin(Math.min(1, progress * 2.2) * Math.PI) * 0.08, mix(0.3, -1.62, enterT)]
    : [1.72, 0.68 + bob, -1.62];
  const face: Face = inBag ? 'tired' : line === 2 ? 'surprised' : 'smile';
  return <>
    <StationRoom frame={frame}/>
    <mesh position={[1.9, 2.95, -2.83]}><circleGeometry args={[0.78,20]}/><meshBasicMaterial color="#000000" transparent opacity={nightAmt}/></mesh>
    <mesh position={[1.9 + Math.cos(a) * 0.6, 2.95 + Math.sin(a) * 0.48, -2.8]} scale={[sunScale, sunScale, sunScale]}>
      <sphereGeometry args={[0.2,10,8]}/><meshBasicMaterial color="#ffd166"/>
    </mesh>
    <group position={[1.72, 1.32 + bagBob, -1.7]}>
      <mesh castShadow><cylinderGeometry args={[0.5,0.53,1.7,12,1,true]}/><M c="#3f8f6b" rough={0.85}/></mesh>
      <mesh position={[0,-0.85,0]}><sphereGeometry args={[0.53,10,7]}/><M c="#357a5a"/></mesh>
      <mesh position={[0,0.86,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.5,0.05,6,18]}/><M c="#2e6b4f"/></mesh>
      <Box p={[0,0.1,0.51]} size={[0.66,0.18,0.04]} c="#f2c14e"/>
      <Box p={[0,0.62,-0.58]} size={[0.18,0.14,1.15]} c="#5d7186"/>
    </group>
    {inBag && wingAmt > 0.01 && <group position={[1.72, 1.32 + bagBob, -1.7]}>
      {[-1, 1].map(sd => <group key={sd} position={[sd * 0.5, 0.55, 0]} rotation={[0, 0, sd * (0.15 + 0.55 * Math.sin(frame * 0.35)) * wingAmt]}>
        <mesh position={[sd * 0.4, 0, 0]} castShadow><boxGeometry args={[0.8, 0.32, 0.04]}/><M c="#2e6b4f" rough={0.85}/></mesh>
        <mesh position={[sd * 0.66, -0.19, 0]} rotation={[0, 0, sd * 0.5]} castShadow><boxGeometry args={[0.3, 0.2, 0.04]}/><M c="#2e6b4f" rough={0.85}/></mesh>
      </group>)}
    </group>}
    {inBag && [0,1,2].map(i => {
      const ph = (frame * 0.006 + i / 3) % 1;
      return <mesh key={i} position={[1.85 + ph * 0.3, 2.55 + ph * 0.65, -1.5]} scale={[1,1,1]}>
        <sphereGeometry args={[0.045 + ph * 0.07, 8, 6]}/><meshBasicMaterial color="#ffffff" transparent opacity={(1 - ph) * 0.8}/>
      </mesh>;
    })}
    <Teo frame={frame} p={teoPos} yaw={line === 3 ? 0.35 + Math.sin(enterT * Math.PI) * 0.8 : 0.35} curious={0.14} face={face}
      point={line === 2 ? 1 : 0} look={line <= 2 ? 22 : 0} pitch={line <= 2 ? 14 : inBag ? -4 : 4}
      yawn={line === 3 ? sm(progress * 5) * (1 - sm((progress - 0.5) * 5)) : 0}
      roll={inBag ? Math.sin(frame * 0.06) * 4 : 0}
      lean={line === 3 ? Math.sin(enterT * Math.PI) * 0.45 + Math.sin(frame * 0.08) * 0.08 : 0}
      inspect={line === 3 ? sm((lu - 3.8) * 4) * (1 - sm((lu - 4.6) * 3)) : 0}
      walk={line === 3 ? 0.35 * Math.sin(enterT * Math.PI) : 0}
      squash={line === 3 ? Math.sin(Math.min(1, progress * 2.2) * Math.PI) * 0.16 : 0}
      fly={inBag ? 0.12 : 0.22 + (line === 3 ? Math.sin(enterT * Math.PI) * 0.45 : 0)} air={inBag ? 0.08 : line === 3 ? 0.55 + Math.sin(enterT * Math.PI) * 0.3 : 0.3} shadow={false}/>
  </>;
}

function Bath({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.025) * 0.05;
  const tankFill = lu < 2 ? 0.3 : lu < 3.6 ? mix(0.3, 1, sm((lu - 2) * 0.9)) : 1;
  const cupFill = sm((lu - 3) * 1.5);
  let cupPos: V = [1.4, 1.06, -1.9];
  if (lu >= 3) { const e = sm((lu - 3) * 1.7); cupPos = bez([1.4, 1.06, -1.9], [0.25, 2.15, -0.35], [-0.48, 1.82, 0.8], e); }
  if (lu >= 4) { const e2 = sm((lu - 4) * 2.6); cupPos = bez([-0.48, 1.82, 0.8], [-0.62, 1.68, 0.92], [-0.8, 1.9, 0.85], e2); }
  const catchDip = lu >= 3.55 && lu < 3.95 ? Math.sin((lu - 3.55) / 0.4 * Math.PI) * 0.07 : 0;
  cupPos = [cupPos[0], cupPos[1] - catchDip, cupPos[2]];
  const bathExc = lu >= 3 && lu < 4 ? Math.sin((lu - 3) * Math.PI) : 0;
  const wipeAway = sm((lu - 2.7) * 1.5);
  const wipePos: V = [mix(-0.58 + Math.sin(frame * 0.3) * 0.2, -2.3, wipeAway), mix(2.12 + Math.cos(frame * 0.39) * 0.15, 3.1, wipeAway), mix(0.88, -0.8, wipeAway)];
  const face: Face = lu < 1 ? 'worried' : lu < 3 ? 'tired' : lu < 4 ? 'worried' : 'smile';
  return <>
    <StationRoom frame={frame}/>
    <mesh position={[1.88, 0.92, -1.9]} castShadow><cylinderGeometry args={[0.42,0.42,1.7,12]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.45} roughness={0.25} flatShading/></mesh>
    <mesh position={[1.88, 0.1 + 0.8 * tankFill, -1.9]} scale={[1, tankFill, 1]}><cylinderGeometry args={[0.35,0.35,1.55,12]}/><meshStandardMaterial color="#4aa8dd" transparent opacity={0.75} flatShading/></mesh>
    {[0,1,2,3].map(i => {
      const ph = (frame * 0.005 + i * 0.23) % 1;
      return <mesh key={i} position={[1.88 + Math.sin(i * 2.4) * 0.16, 0.3 + ph * 1.3 * tankFill, -1.9 + Math.cos(i * 1.7) * 0.16]}><sphereGeometry args={[0.03,6,5]}/><meshBasicMaterial color="#dff4ff" transparent opacity={0.8}/></mesh>;
    })}
    <mesh position={[1.88,1.8,-1.9]}><cylinderGeometry args={[0.44,0.44,0.07,12]}/><M c="#6b7a86"/></mesh>
    <mesh position={[1.6,1.55,-1.9]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.05,0.05,0.5,6]}/><M c="#6b7a86"/></mesh>
    <group position={cupPos} rotation={[lu >= 4 ? -0.45 * sm((lu - 4.2) * 3) + Math.sin(frame * 0.25) * 0.05 : 0, 0, 0]}>
      <mesh position={[0,0.13,0]} castShadow><cylinderGeometry args={[0.14,0.115,0.26,8]}/><M c="#e9e2d2"/></mesh>
      <mesh position={[0,0.1 + 0.13 * cupFill,0]} scale={[1, Math.max(0.05, cupFill), 1]}><cylinderGeometry args={[0.115,0.115,0.05,8]}/><M c="#6b4a2f"/></mesh>
    </group>
    {lu >= 1 && lu < 4.6 && <mesh position={wipePos} rotation={[frame * 0.01, 0.3, Math.sin(frame * 0.3) * 0.45]} scale={Math.max(0.001, sm((lu - 1) * 4) * (1 - wipeAway) * (1 - sm((lu - 4.1) * 3)))}><boxGeometry args={[0.4,0.3,0.03]}/><M c="#ffffff" rough={0.6}/></mesh>}
    <Teo frame={frame} p={[-0.85 + bathExc * 0.55, 0.55 + bob + bathExc * 0.3, 0.5]} yaw={0.35 + bathExc * 0.45} curious={0.14} face={face}
      look={line === 0 ? Math.sin(frame * 0.5) * 16 * (1 - progress * 0.5) : lu < 2.7 ? -8 : lu < 4 ? 24 : 16}
      pitch={line === 0 ? 0 : lu < 3 ? -8 + Math.sin(frame * 0.3) * 2 : lu < 4 ? -16 : 4}
      inspect={lu >= 1 && lu < 3 ? 1 : lu >= 3 ? sm((lu - 3) * 2.5) : 0}
      jump={line === 5 ? Math.sin(Math.min(1, progress * 1.5) * Math.PI) * 0.16 : 0} lean={bathExc * 0.55} fly={0.2 + bathExc * 0.4} air={0.3} shadow={false}/>
    {line === 5 && [-0.35, -0.02, 0.32].map((dx, i) => {
      const ss = Math.max(0.001, sm((lu - 5.05) * 4)) * (1 + 0.15 * Math.sin(frame * 0.3 + i * 1.3));
      return <mesh key={i} position={[-0.85 + dx + 0.62, 2.8 - Math.abs(dx) * 0.3, 0.78]} rotation={[frame * 0.04, frame * 0.06, 0]} scale={[ss, ss, ss]}>
        <octahedronGeometry args={[0.09, 0]}/><meshBasicMaterial color="#ffd166"/>
      </mesh>;
    })}
  </>;
}

function Vista({frame, line, progress, u}: {frame: number; line: number; progress: number; u: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.025) * 0.05;
  const exercising = line >= 4;
  const bounce = exercising ? Math.abs(Math.sin(frame * 0.35)) * 0.09 * sm((lu - 4) * 3) : 0;
  const toPlat = sm((lu - 3.15) * 1.5);
  const slide = line === 3 ? Math.sin(clamp01((lu - 3.15) / 0.85) * Math.PI) : 0;
  const teoPos: V = [mix(-1.25, -0.2, toPlat), mix(0.85 + bob, 0.55 + bounce, toPlat) + slide * 0.4, mix(-0.2, 0.3, toPlat)];
  const phE = u * 0.13 + Math.max(0, lu - 2) * 1.1;
  // Terra FIXA na janela (nunca atravessa a nave): só balanço mínimo de paralaxe + rotação no próprio eixo.
  const ex = 1.55 + Math.sin(phE * 0.3) * 0.1;
  const ey = 2.72 + Math.cos(phE * 0.23) * 0.07;
  const rotY = u * 0.3 + Math.max(0, lu - 2) * 0.55;
  const flashPh = (u * 0.45) % 1;
  const cord = (anchor: V, hip: V, key: number) => {
    const dir = new THREE.Vector3(hip[0] - anchor[0], hip[1] - anchor[1], hip[2] - anchor[2]);
    const len = Math.max(0.1, dir.length());
    return <mesh key={key} position={[(anchor[0] + hip[0]) / 2, (anchor[1] + hip[1]) / 2, (anchor[2] + hip[2]) / 2]}
      quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())}>
      <cylinderGeometry args={[0.022, 0.022, len, 6]}/><M c="#e4573d"/>
    </mesh>;
  };
  const face: Face = line === 0 ? 'surprised' : line === 3 ? 'worried' : line <= 3 ? 'smile' : 'tired';
  return <>
    <StationRoom frame={frame} hidePortholeEarth/>
    <mesh position={[1.55, 2.72, -2.85]}><circleGeometry args={[1.18,24]}/><meshBasicMaterial color="#0a1626"/></mesh>
    <group position={[ex, ey, -2.74]} scale={[2.6, 2.6, 2.6]} rotation={[0.18, rotY, 0.04]}>
      <mesh><sphereGeometry args={[0.34,14,10]}/><M c="#2f7df6" rough={0.5}/></mesh>
      {[[0.5,0.08,0.17,'#3fbf72'],[1.8,-0.1,0.14,'#67d68a'],[3.2,0.05,0.18,'#2ea85c'],[4.7,-0.06,0.13,'#3fbf72'],[5.9,0.12,0.12,'#67d68a']].map(([a,yy,ss,cc],i) => (
        <mesh key={i} position={[Math.sin(a as number)*0.325, yy as number, Math.cos(a as number)*0.325]} rotation={[0, a as number, 0]} scale={[1,0.65,0.4]}>
          <icosahedronGeometry args={[ss as number,0]}/><M c={cc as string} rough={0.7}/>
        </mesh>
      ))}
      {[[1.1,0.18],[2.7,-0.02],[4.2,0.14],[5.5,-0.16]].map(([a,yy],i) => (
        <mesh key={'c'+i} position={[Math.sin(a)*0.345, yy, Math.cos(a)*0.345]} rotation={[0, a, 0.25]} scale={[1.5,0.35,0.3]}>
          <icosahedronGeometry args={[0.13,0]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.75}/>
        </mesh>
      ))}
    </group>
    <mesh position={[1.55, 2.72, -2.7]}><circleGeometry args={[1.18,24]}/><meshBasicMaterial color="#ffd166" transparent opacity={Math.exp(-flashPh * 7) * 0.3}/></mesh>
    <mesh position={[1.55, 2.72, -2.68]}><torusGeometry args={[1.2,0.1,8,28]}/><M c="#9fb2c4" rough={0.5}/></mesh>
    {exercising && <>
      <Box p={[-0.2,0.42,0.3]} size={[2.3,0.14,0.95]} c="#5d7186"/>
      <Box p={[-0.2,0.52,0.3]} size={[2.0,0.06,0.7]} c="#31435c"/>
      {cord([-0.95,4.35,0.3], [teoPos[0] - 0.24, teoPos[1] + 1.02, teoPos[2]], 0)}
      {cord([0.55,4.35,0.3], [teoPos[0] + 0.24, teoPos[1] + 1.02, teoPos[2]], 1)}
      {[0,1,2,3,4,5].map(i => {
        const ph = (frame * 0.009 + i / 6) % 1;
        const ang = i * 2.4 + frame * 0.002;
        return <mesh key={i} position={[teoPos[0] - 0.22 + Math.cos(ang) * ph * 1.25, teoPos[1] + 1.6 + Math.sin(ang) * ph * 0.7 + ph * 0.35, teoPos[2] + 0.22]} scale={[1 - ph * 0.4, 1 - ph * 0.4, 1 - ph * 0.4]}>
          <sphereGeometry args={[0.05,8,6]}/><meshBasicMaterial color="#7cc8f5" transparent opacity={(1 - ph) * 0.9}/>
        </mesh>;
      })}
    </>}
    <Teo frame={frame} p={teoPos} yaw={line >= 4 ? mix(0.5, 0.15, sm((lu - 4) * 2)) : line === 3 ? 0.5 + slide * 0.5 : 0.5} curious={0.14} face={face}
      point={line >= 1 && line <= 2 ? 1 : 0} look={exercising ? 0 : line === 0 ? 20 : 0} pitch={exercising ? -4 : 8}
      squash={line === 3 ? 0.15 * Math.sin(frame * 0.55) * (0.35 + 0.65 * progress) : 0}
      roll={line === 3 ? Math.sin(frame * 0.4) * 3 : 0}
      lean={line === 3 ? slide * -0.5 : 0}
      inspect={line === 3 ? sm((lu - 3.55) * 3) * (1 - sm((lu - 4.05) * 3)) : 0}
      walk={exercising ? 0.95 : 0} fly={exercising ? -0.38 : 0.22 + slide * 0.6} air={exercising ? 0.15 : 0.3} shadow={false}/>
  </>;
}

function Spacewalk({frame, line, progress, u}: {frame: number; line: number; progress: number; u: number}) {
  const lu = line + progress;
  const bob = Math.sin(frame * 0.02) * 0.07 * (line >= 6 ? 1.7 : 1);
  const shiver = line === 2 ? 1 : 0;
  const appT = sm((lu - 4) * 1.5);
  const basePos: V = [mix(0.1, 0.45, appT) + Math.sin(frame * 2.1) * 0.015 * shiver * (1 - appT) + (lu > 3 ? sm((lu - 3) * 1.1) * 1.3 : 0) + ((line === 3 || line === 4) ? Math.pow(Math.sin(frame * 0.22), 2) * 0.16 : 0), mix(0.95, 1.1, appT) + bob, mix(-0.6, 0.5, appT)];
  // Saída da nave (ref. v11): emerge devagar da escotilha, sai num arco pra fora/cima e só
  // então faz a cambalhota no meio do arco — assenta em pé pendurado na treliça.
  const exitP = clamp01(progress);
  const exitT = easeIO(clamp01((exitP - 0.08) / 0.92));
  const teoPos: V = line === 0 ? bez([2.5, 2.05, -1.95], [2.05, 2.65, -0.65], [basePos[0], basePos[1], basePos[2]], exitT) : basePos;
  const flipT = clamp01((exitP - 0.18) / 0.72);
  const spinLean = line === 0 ? easeIO(flipT) * Math.PI * 2 : line === 1 ? (1 - sm(progress * 2)) * 0.35 : 0;
  const anchor: V = [-0.7, 3.12, -2.15];
  const waist: V = [teoPos[0] - 0.18, teoPos[1] + 1.0, teoPos[2]];
  const tDir = new THREE.Vector3(waist[0] - anchor[0], waist[1] - anchor[1], waist[2] - anchor[2]);
  const tLen = Math.max(0.1, tDir.length());
  const stars = Array.from({length:44},(_,i) => {
    const sx = Math.sin(i * 12.9898) * 9.5;
    const sy = Math.cos(i * 7.233) * 6.5 + 2.2;
    return <mesh key={i} position={[sx, sy, -9 - (i % 5) * 1.6]}><sphereGeometry args={[0.035 + (i % 3) * 0.012,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>;
  });
  const face: Face = line === 0 ? (progress > 0.3 && progress < 0.8 ? 'panic' : 'surprised') : line === 3 ? 'worried' : line >= 6 ? 'worried' : 'smile';
  return <>
    <color attach="background" args={['#04060e']}/>
    {stars}
    <group position={[2.4,-3.6,-7]} rotation={[0, u * 0.06, 0]}>
      <mesh><sphereGeometry args={[3.06,18,12]}/><M c="#2f7df6" rough={0.5}/></mesh>
      <mesh position={[-0.5,1.0,2.65]} scale={[0.8,0.5,0.25]}><icosahedronGeometry args={[1.1,1]}/><M c="#3fbf72"/></mesh>
      <mesh position={[0.7,0.2,2.8]} scale={[0.6,0.4,0.2]}><icosahedronGeometry args={[0.9,1]}/><M c="#67d68a"/></mesh>
    </group>
    <mesh position={[2.4,-3.6,-7]}><sphereGeometry args={[3.3,18,12]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.14} roughness={0.4} depthWrite={false}/></mesh>
    <group position={[-3.1,3.15,-2.2]}>
      <Box p={[0,0,0]} size={[2.6,1.5,0.07]} c="#274b7a"/>
      {[-0.65,0,0.65].map((x,i) => <Box key={i} p={[x,0,0.045]} size={[0.05,1.5,0.01]} c="#3f6db3"/>)}
      <Box p={[0,0.78,0]} size={[2.7,0.09,0.09]} c="#cfd6da"/>
      <Box p={[0,-0.78,0]} size={[2.7,0.09,0.09]} c="#cfd6da"/>
    </group>
    <Box p={[-0.2,3.15,-2.2]} size={[5.4,0.3,0.3]} c="#9fb2c4"/>
    {[0,1,2,3,4,5].map(i => <Box key={i} p={[-2.2 + i * 0.85, 3.15, -2.2]} size={[0.55,0.09,0.09]} c="#cfd6da" r={[0,0,(i % 2 ? -1 : 1) * 0.6]}/>)}
    <Box p={[3.35,2.3,-2.2]} size={[1.5,2.1,1.5]} c="#e6ecf1"/>
    <Box p={[3.35,2.75,-1.42]} size={[0.9,0.5,0.06]} c="#31435c"/>
    <Box p={[2.57,2.25,-2.2]} size={[0.12,1.0,1.0]} c="#5d7186"/>
    <Box p={[2.52,2.25,-2.2]} size={[0.14,0.78,0.78]} c="#0a1420"/>
    <mesh position={[(anchor[0] + waist[0]) / 2, (anchor[1] + waist[1]) / 2, (anchor[2] + waist[2]) / 2]}
      quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tDir.normalize())}>
      <cylinderGeometry args={[0.022, 0.022, tLen, 6]}/><M c="#ffd166"/>
    </mesh>
    <Teo frame={frame} p={teoPos} yaw={line === 0 ? 0.35 + Math.sin(exitP * Math.PI) * 0.45 : line >= 3 ? 0.08 + ((line === 3 || line === 4) ? Math.sin(frame * 0.22) * 0.4 : 0) : 0.35} curious={0.14} face={face} helmet helmetScale={Math.max(0.001, sm((lu - 0.7) * 3.5))}
      look={line <= 2 ? 18 : line === 5 ? 4 : 0} pitch={line === 2 ? -10 : line === 5 ? -20 : line <= 2 ? 12 : 2}
      inspect={line === 0 ? 0 : line === 3 || line === 4 ? Math.pow(Math.sin(frame * 0.22), 2) : line <= 2 || line >= 5 ? 1 : 0}
      roll={line === 2 ? Math.sin(frame * 1.9) * 3 : line === 3 ? Math.sin(frame * 0.8) * 3 : line >= 6 ? Math.sin(frame * 0.09) * 7 : line <= 2 ? Math.sin(frame * 0.3) * 5 : 0}
      walk={line === 0 ? Math.sin(exitP * Math.PI) * 0.5 : 0} squash={line === 0 ? Math.sin(clamp01(exitP / 0.22) * Math.PI) * 0.1 : 0} fly={0.18 + (line === 0 ? Math.sin(exitP * Math.PI) * 0.5 : 0) + ((line === 3 || line === 4) ? Math.pow(Math.sin(frame * 0.22), 2) * 0.45 : 0)} lean={spinLean + ((line === 3 || line === 4) ? Math.sin(frame * 0.22) * 0.5 : 0)} air={line === 0 ? 0.5 : line === 3 || line === 4 ? 0.55 : 0.28} shadow={false}/>
  </>;
}

export function World({s, u, frame, line, progress, lineU}: {s: number; u: number; frame: number; line: number; progress: number; lineU: number}) {
  return <>
    <ambientLight intensity={0.95}/>
    <directionalLight position={[4,8,6]} intensity={1.7} castShadow shadow-mapSize={[1024,1024]}/>
    <directionalLight position={[-6,4,3]} intensity={0.5}/>
    <Camera s={s} u={u} frame={frame}/>
    {s === 0 && <Intro frame={frame} line={line} progress={progress}/>}
    {s === 1 && <Floats frame={frame} line={line} progress={progress} u={u}/>}
    {s === 2 && <Food frame={frame} line={line} progress={progress}/>}
    {s === 3 && <DaySleep frame={frame} line={line} progress={progress}/>}
    {s === 4 && <Bath frame={frame} line={line} progress={progress}/>}
    {s === 5 && <Vista frame={frame} line={line} progress={progress} u={u}/>}
    {s === 6 && <Spacewalk frame={frame} line={line} progress={progress} u={u}/>}
  </>;
}
