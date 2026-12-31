import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WalkerModel} from './components/models/WalkerCartoon';

// Escala: Téo ≈ 1.98u ≈ 1,8 m. O Téo NÃO narra (voz off) — ele encena cada verso em silêncio.
// Coreografia por versos: `line` = verso atual da legenda, `progress` = progresso dentro dele.
type V = [number, number, number];
type Face = 'smile' | 'surprised' | 'worried' | 'tired' | 'panic';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeIO = (t: number) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const M = ({c, rough = 0.9, op = 1}: {c: string; rough?: number; op?: number}) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} transparent={op < 1} opacity={op} />
);
function arcPos(a: V, b: V, h: number, t: number): V {
  const e = easeIO(t);
  return [mix(a[0], b[0], e), mix(a[1], b[1], e) + Math.sin(Math.PI * e) * h, mix(a[2], b[2], e)];
}

// Coreografia do voo por versos (cena da gravidade)
const FRIDGE_TOP: V = [-2.3, 2.22, -0.7];
const SOFA_TOP: V = [1.8, 0.64, 0.25];
const ORBIT_END: V = [0.6, 1.6, 0];
const LAND_PREP: V = [-2.0, 2.5, -0.7]; // fim do pulinho: descendo de volta p/ a geladeira
const HOVER: V = [0.9, 0.9, 0.9];
const GROUND: V = [0.9, 0, 0.9];
function jumpPos(line: number, p: number): {pos: V; fly: number; face: Face; crouch?: number} {
  const ramp = sm((p - 0.05) / 0.3);
  switch (line) {
    case 0: {
      // Agacha pega impulso (p<0.35), solta os pés e descobre que voou alto à toa (p>0.35)
      if (p < 0.35) { const c = easeIO(p / 0.35); return {pos: [FRIDGE_TOP[0], FRIDGE_TOP[1] - 0.12 * c, FRIDGE_TOP[2]], fly: -0.32 * c, face: 'worried', crouch: c}; }
      const q = (p - 0.35) / 0.65; const e = 1 - (1 - q) * (1 - q);
      return {pos: [mix(FRIDGE_TOP[0], LAND_PREP[0], e), mix(FRIDGE_TOP[1] - 0.12, LAND_PREP[1], e) + Math.sin(q * Math.PI) * 0.75, FRIDGE_TOP[2]], fly: 0.38 * sm((p - 0.35) / 0.3), face: 'surprised', crouch: 1 - sm((p - 0.35) / 0.18)};
    }
    case 1: {
      if (p < 0.16) { const c = sm(p / 0.16); return {pos: [mix(LAND_PREP[0], FRIDGE_TOP[0], c), mix(LAND_PREP[1], FRIDGE_TOP[1] - 0.18, c), LAND_PREP[2]], fly: -0.3 * c, face: 'worried', crouch: c}; }
      if (p < 0.3) { const c = 1 - sm((p - 0.16) / 0.14); return {pos: [FRIDGE_TOP[0], mix(FRIDGE_TOP[1] - 0.18, FRIDGE_TOP[1], sm((p - 0.16) / 0.14)), FRIDGE_TOP[2]], fly: -0.32 * c, face: 'worried', crouch: c}; }
      const q = (p - 0.3) / 0.7; return {pos: arcPos(FRIDGE_TOP, SOFA_TOP, 1.5, q), fly: sm((p - 0.3) / 0.2), face: 'panic', crouch: 0};
    }
    case 2: {
      const ab = p < 0.35 ? Math.sin(p / 0.35 * Math.PI) : 0;
      const reb = p > 0.4 && p < 0.62 ? Math.sin((p - 0.4) / 0.22 * Math.PI) : 0;
      return {pos: [SOFA_TOP[0], SOFA_TOP[1] - 0.16 * ab + 0.09 * reb, SOFA_TOP[2]], fly: (1 - sm(p / 0.22)) * 0.9, face: p < 0.3 ? 'panic' : 'surprised', crouch: ab};
    }
    case 3: {
      if (p < 0.3) { const c = easeIO(p / 0.3); return {pos: [SOFA_TOP[0], SOFA_TOP[1] - 0.1 * c, SOFA_TOP[2]], fly: -0.32 * c, face: 'worried', crouch: c}; }
      const q = (p - 0.3) / 0.7; return {pos: arcPos(SOFA_TOP, FRIDGE_TOP, 1.3, q), fly: sm((p - 0.3) / 0.25), face: 'panic', crouch: 1 - sm((p - 0.3) / 0.15)};
    }
    case 4: {
      if (p < 0.25) { const c = easeIO(p / 0.25); return {pos: [FRIDGE_TOP[0], FRIDGE_TOP[1] - 0.12 * c, FRIDGE_TOP[2]], fly: -0.32 * c, face: 'worried', crouch: c}; }
      const q = (p - 0.25) / 0.75; return {pos: arcPos(FRIDGE_TOP, ORBIT_END, 2.05, q), fly: sm((p - 0.25) / 0.2), face: 'panic', crouch: 1 - sm((p - 0.25) / 0.15)};
    }
    case 5: return {pos: arcPos(ORBIT_END, HOVER, 0.3, p), fly: 1 - sm((p - 0.55) / 0.45), face: 'panic'};
    default: {
      const bounce = p > 0.85 ? Math.sin((p - 0.85) / 0.15 * Math.PI) * 0.1 : 0;
      const ab = p > 0.85 ? Math.sin((p - 0.85) / 0.15 * Math.PI) : 0;
      return {pos: [GROUND[0], mix(HOVER[1], 0, easeIO(p)) + bounce, GROUND[2]], fly: 0, face: p > 0.85 ? 'surprised' : 'tired', crouch: ab * 0.9};
    }
  }
}

function Box({p, size, c, r = [0,0,0]}: {p: V; size: V; c: string; r?: V}) {
  return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={size}/><M c={c}/></mesh>;
}
function Rock({p, s = 1, c = '#8f452c', r = [0,0,0]}: {p: V; s?: number; c?: string; r?: V}) {
  return <mesh position={p} rotation={r} scale={[s, s * 0.72, s * 0.85]} castShadow receiveShadow><icosahedronGeometry args={[0.42, 0]}/><M c={c}/></mesh>;
}
function Trail({points, c = '#ffe1ad'}: {points: V[]; c?: string}) {
  return <>{points.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.05, 8, 6]}/><meshBasicMaterial color={c}/></mesh>)}</>;
}

function Camera({s, u, frame, line, progress}: {s: number; u: number; frame: number; line: number; progress: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let p: V = [0, 3.2, 10], look: V = [0, 1.3, 0];
    if (s === 0) { const q = sm((u - 1.3) / 2.2); p = [0, mix(1.62, 2.95, q), mix(2.75, 9.4, q)]; look = [0, mix(1.48, 1.05, q), 0]; }
    if (s === 1) { const jp = jumpPos(line, progress); p = [jp.pos[0] * 0.5, 3.0 + jp.pos[1] * 0.16, 11.6]; look = [jp.pos[0] * 0.75, 1.45 + jp.pos[1] * 0.25, -0.2]; }
    if (s === 2) { p = [0, 3.0, 9.2]; look = [0, 1.3, -0.3]; }
    if (s === 3) { const sh = Math.sin(frame * 0.65) * 0.035; p = [sh, 2.5 + Math.sin(frame * 0.9) * 0.03, 8.8]; look = [0, 1.25, 0]; }
    if (s === 4) { const q = sm(u / 12); p = [mix(-0.6, 0.4, q), mix(2.7, 2.35, q), mix(9.6, 8.4, q)]; look = [0.1, 1.25, -0.5]; }
    if (s === 5) { p = [-0.15, 2.3, 9.6]; look = [-0.1, 1.2, -0.4]; }
    if (s === 6) { const q = sm((line + progress) / 7); p = [mix(0, 0.4, q), mix(3.4, 2.7, q), mix(10.4, 8.8, q)]; look = [0, 1.1, 0]; }
    camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix();
  }, [camera, s, u, frame, line, progress]);
  return null;
}

function Teo({p = [0,0,0], frame, scale = 1, yaw = 0, look = 0, pitch = 0, roll = 0, curious = 0.18, walk = 0, jump = 0, point = 0, pointShip = 0, air = 0, land = 0, sitting = 0, yawn = 0, helmet = false, face = 'smile' as Face, fly = 0, sweat = false, shadow = true, inspect = 0, towel = false, lean = 0, squash = 0, free = 0, crack = 0, variant = 'heroA' as 'heroA' | 'walkerB'}: {
  p?: V; frame: number; scale?: number; yaw?: number; look?: number; pitch?: number; roll?: number; curious?: number;
  walk?: number; jump?: number; point?: number; pointShip?: number; air?: number; land?: number; sitting?: number; yawn?: number; helmet?: boolean;
  face?: Face; fly?: number; sweat?: boolean; shadow?: boolean; inspect?: number; towel?: boolean; lean?: number; squash?: number; free?: number; crack?: number; variant?: 'heroA' | 'walkerB';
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
          pointSky={point} pointShip={pointShip} airPose={air} landingPose={land} freefallPose={free} sitting={sitting} yawn={yawn} inspectHand={inspect} bathTowel={towel} showGroundShadow={shadow && jump < 0.02} />
        {(helmet || sweat) && <group position={[0, 0.72 * scale, 0]} rotation={[-effPitch * Math.PI / 180, effLook * Math.PI / 180, effRoll * Math.PI / 180]}>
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

function MarsBase({storm = false}: {storm?: boolean}) {
  const rocks: [V, number, string][] = [
    [[-4.6,0.14,-3.4],1.1,'#9a4a2e'],[[-3.2,0.1,-1.2],0.65,'#7d3b26'],[[4.2,0.16,-2.8],1.25,'#92502f'],
    [[5.2,0.1,0.8],0.7,'#a85a34'],[[-5.4,0.12,1.2],0.9,'#8a4430'],[[2.6,0.08,-4.6],0.6,'#7d3b26'],
    [[-1.8,0.09,2.4],0.55,'#a85a34'],[[3.6,0.09,2.2],0.6,'#8f452c'],[[-2.4,0.12,3.4],1.0,'#8a4430'],[[2.5,0.1,3.6],0.8,'#9a4a2e'],
  ];
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[90,90]}/><M c={storm ? '#9c5233' : '#bb5f36'}/></mesh>
    {[[-3,0.015,-1],[3.4,0.016,1.4],[0.5,0.014,-4.5]].map(([x,y,z], i) => (
      <mesh key={i} position={[x,y,z]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,7]}/><meshStandardMaterial color="#8a4430" flatShading roughness={1}/></mesh>
    ))}
    {rocks.map(([p,s,c],i) => <Rock key={i} p={p} s={s} c={c} r={[0,i*0.7,i*0.2]}/>)}
    {[[-3.8,-14],[3.6,-15],[0,-24]].map(([x,z],i) => (
      <group key={i}>{[[-1.6,2.2,0.9],[0,3.0,1.25],[1.7,2.0,0.8]].map(([dx,h,rs],j) => (
        <mesh key={j} position={[x+dx,h/2-0.25,z+j*0.7]} rotation={[0,(i+j)*0.55,0]} scale={[1,1,0.62]} castShadow><coneGeometry args={[3.3*rs,h,9]}/><M c={(i+j)%2 ? '#93462c' : '#7d3b28'}/></mesh>
      ))}</group>
    ))}
  </>;
}

function Habitat({p = [-2.6,0,-2.8], scale = 1, yaw = 0.22}: {p?: V; scale?: number; yaw?: number}) {
  return <group position={p} rotation={[0,yaw,0]} scale={scale}>
    <mesh position={[0,1.45,0]} rotation={[0,0,Math.PI/2]} castShadow receiveShadow><cylinderGeometry args={[1.3,1.3,5.6,12]}/><M c="#e9e2d2" rough={0.65}/></mesh>
    <mesh position={[-2.8,1.45,0]} scale={[0.5,1,1]} castShadow><sphereGeometry args={[1.3,12,8]}/><M c="#d8cfc0"/></mesh>
    <mesh position={[2.8,1.45,0]} scale={[0.5,1,1]} castShadow><sphereGeometry args={[1.3,12,8]}/><M c="#d8cfc0"/></mesh>
    {[-1.7,1.7].map((x,i) => (
      <mesh key={i} position={[x,1.45,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.33,1.33,0.55,12,1,true]}/><M c="#e4573d"/></mesh>
    ))}
    <Box p={[-1.5,1.85,1.12]} size={[0.72,0.52,0.1]} c="#ffd166"/>
    <Box p={[1.5,1.85,1.12]} size={[0.72,0.52,0.1]} c="#ffd166"/>
    <Box p={[0,1.05,1.22]} size={[0.98,2.06,0.12]} c="#b94a35"/>
    <mesh position={[0,1.58,1.3]}><circleGeometry args={[0.19,12]}/><meshBasicMaterial color="#ffe9a8"/></mesh>
    <Box p={[0.34,1.05,1.32]} size={[0.07,0.22,0.06]} c="#e8e2d4"/>
    <Box p={[0,0.1,1.75]} size={[1.25,0.2,0.75]} c="#6b5a4e"/>
    {[[-1.9,-0.8],[1.9,-0.8],[-1.9,0.8],[1.9,0.8]].map(([x,z],i) => <Box key={i} p={[x,0.3,z]} size={[0.18,0.75,0.18]} c="#6b5a4e" r={[z>0?-0.25:0.25,0,x>0?-0.2:0.2]}/>)}
    <mesh position={[-1.9,3.25,-0.3]} rotation={[0.7,0,-0.5]} castShadow><coneGeometry args={[0.62,0.42,12,1,true]}/><M c="#cfd6da"/></mesh>
    <mesh position={[-1.9,2.85,-0.3]} rotation={[0,0,0.3]}><cylinderGeometry args={[0.045,0.045,0.95,6]}/><M c="#6b5a4e"/></mesh>
    <group position={[-3.6,0,-0.4]} rotation={[0,0.3,0]}>
      <mesh position={[0,0.55,0]}><cylinderGeometry args={[0.06,0.09,1.1,6]}/><M c="#6b5a4e"/></mesh>
      <Box p={[0,1.35,0]} size={[2.5,0.08,1.5]} c="#274b7a" r={[-0.5,0,0.1]}/>
      {[-0.85,-0.3,0.3,0.85].map((x,i) => <Box key={i} p={[x,1.28,-0.2-Math.abs(x)*0.1]} size={[0.06,0.1,1.35]} c="#9cc8ef" r={[-0.5,0,0.1]}/>)}
    </group>
  </group>;
}

function Earth({p, s = 1}: {p: V; s?: number}) {
  return <group position={p} scale={s}>
    <mesh><sphereGeometry args={[0.34,10,7]}/><M c="#2f7df6" rough={0.5}/></mesh>
    <mesh position={[-0.08,0.1,0.29]} scale={[0.55,0.35,0.12]}><icosahedronGeometry args={[0.18,0]}/><M c="#3fbf72"/></mesh>
    <mesh position={[0.14,-0.08,0.28]} scale={[0.45,0.3,0.12]}><icosahedronGeometry args={[0.15,0]}/><M c="#67d68a"/></mesh>
  </group>;
}

function RocketLanded({p = [2.6,0,-4.2], scale = 0.85}: {p?: V; scale?: number}) {
  return <group position={p} scale={scale} rotation={[0,-0.3,0.05]}>
    <mesh position={[0,0.07,0]} receiveShadow><cylinderGeometry args={[1.7,1.85,0.14,14]}/><M c="#6b5a4e"/></mesh>
    <mesh position={[0,1.9,0]} castShadow><cylinderGeometry args={[0.5,0.56,2.3,10]}/><M c="#e9e2d2" rough={0.5}/></mesh>
    <mesh position={[0,1.05,0]}><cylinderGeometry args={[0.58,0.58,0.34,10,1,true]}/><M c="#e4573d"/></mesh>
    <mesh position={[0,3.5,0]} castShadow><coneGeometry args={[0.5,0.95,10]}/><M c="#e4573d"/></mesh>
    <mesh position={[0,2.65,0.53]}><circleGeometry args={[0.19,12]}/><meshBasicMaterial color="#8ed9f3"/></mesh>
    {[0,1,2].map(i => (
      <group key={i} rotation={[0,i*Math.PI*2/3,0]}>
        <Box p={[0,0.85,0.55]} size={[0.09,1.0,0.5]} c="#e4573d" r={[0.35,0,0]}/>
        <mesh position={[0,0.45,0.75]} rotation={[0.7,0,0]}><cylinderGeometry args={[0.05,0.05,1.1,6]}/><M c="#6b5a4e"/></mesh>
      </group>
    ))}
  </group>;
}

function Rover({p = [2.2,0,-2.2], yaw = -0.5, scale = 1}: {p?: V; yaw?: number; scale?: number}) {
  // Mars Rover estilo Perseverance: corpo, mastro com câmeras, suspensão rocker-bogie e 6 rodas (frente = +x)
  const wheels: [number, number][] = [[0.95, 0.34], [0.05, 0.44], [-0.85, 0.34]];
  return <group position={p} rotation={[0,yaw,0]} scale={[scale,scale,scale]}>
    <Box p={[0,1.18,0]} size={[1.5,0.55,1.05]} c="#e8e2d4"/>
    <Box p={[-0.2,1.52,0]} size={[0.9,0.14,0.8]} c="#d9a441"/>
    <Box p={[0.45,1.52,0.2]} size={[0.4,0.14,0.4]} c="#274b7a"/>
    <mesh position={[-0.45,1.68,0]} rotation={[-0.7,0,0.4]}><coneGeometry args={[0.3,0.16,12,1,true]}/><M c="#cfd6da"/></mesh>
    <mesh position={[0.62,1.85,0]}><cylinderGeometry args={[0.055,0.07,0.85,8]}/><M c="#8a4430"/></mesh>
    <Box p={[0.62,2.32,0]} size={[0.26,0.2,0.52]} c="#e8e2d4"/>
    {[-0.14,0.14].map((z,i) => <mesh key={i} position={[0.76,2.32,z]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[0.055,0.055,0.05,10]}/><M c="#1a1f2b"/></mesh>)}
    {[-1,1].map(sd => <group key={sd}>
      <Box p={[0.5,0.95,sd*0.68]} size={[1.05,0.11,0.09]} c="#9a8f7d" r={[0,0,-0.42]}/>
      <Box p={[-0.42,0.92,sd*0.68]} size={[0.95,0.11,0.09]} c="#9a8f7d" r={[0,0,0.38]}/>
      <Box p={[0.08,0.72,sd*0.68]} size={[0.1,0.55,0.09]} c="#9a8f7d"/>
      {wheels.map(([x,y],i) => <group key={i} position={[x,y,sd*0.72]}>
        <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[0.34,0.34,0.17,14]}/><M c="#33302e"/></mesh>
        <mesh rotation={[Math.PI/2,0,0]} position={[0,0,sd*0.09]}><cylinderGeometry args={[0.15,0.15,0.04,10]}/><M c="#cfd8e3"/></mesh>
        {[0,1,2].map(k => <Box key={k} p={[Math.cos(k*2.1)*0.2, Math.sin(k*2.1)*0.2, sd*0.1]} size={[0.07,0.07,0.03]} c="#8a8f96"/>)}
      </group>)}
    </group>)}
    <Box p={[0.85,0.85,0.25]} size={[0.55,0.11,0.11]} c="#e8e2d4" r={[0,0,0.5]}/>
    <Box p={[1.05,0.55,0.25]} size={[0.11,0.5,0.11]} c="#d8cfc0"/>
    <Box p={[-0.9,1.25,0]} size={[0.35,0.5,0.55]} c="#5a4632" r={[0,0,0.35]}/>
  </group>;
}

function Sofa({p = [1.8,0,0.25], squash = 0}: {p?: V; squash?: number}) {
  return <group position={p}>
    <Box p={[0,0.32,0]} size={[2.3,0.42,1.0]} c="#3f8f6b"/>
    <group position={[0,0.56,0.08]} scale={[1,1-squash*0.45,1]}>
      <Box p={[-0.45,0,0]} size={[0.82,0.16,0.8]} c="#35915f"/>
      <Box p={[0.45,0,0]} size={[0.82,0.16,0.8]} c="#35915f"/>
    </group>
    <Box p={[0,0.82,-0.42]} size={[2.3,0.68,0.26]} c="#357a5b"/>
    <Box p={[-1.15,0.62,0]} size={[0.3,0.62,1.0]} c="#2f6e50"/>
    <Box p={[1.15,0.62,0]} size={[0.3,0.62,1.0]} c="#2f6e50"/>
    <Box p={[-0.5,0.72,-0.18]} size={[0.55,0.38,0.16]} c="#f2c14e" r={[0.15,0,0.1]}/>
    <Box p={[0.55,0.72,-0.18]} size={[0.55,0.38,0.16]} c="#f08080" r={[0.15,0,-0.1]}/>
  </group>;
}

function Fridge({p = [-2.2,0,-0.7]}: {p?: V}) {
  return <group position={p} rotation={[0,0.18,0]}>
    <Box p={[0,1.12,0]} size={[1.05,2.2,0.85]} c="#a8c8d8"/>
    <Box p={[0,1.68,0.44]} size={[0.95,0.06,0.03]} c="#6b7a86"/>
    <Box p={[0.4,1.35,0.47]} size={[0.07,0.5,0.06]} c="#6b5a4e"/>
    <Box p={[0.4,1.95,0.47]} size={[0.07,0.3,0.06]} c="#6b5a4e"/>
    {[[-0.3,1.5,'#e4573d'],[-0.15,1.25,'#f2c14e'],[0.05,1.55,'#3fbf72'],[-0.35,1.05,'#2f7df6']].map(([x,y,c],i) => (
      <Box key={i} p={[x as number,y as number,0.44]} size={[0.16,0.2,0.02]} c={c as string} r={[0,0,i*0.4]}/>
    ))}
    <Box p={[0,0.06,0.1]} size={[0.9,0.12,0.7]} c="#6b5a4e"/>
  </group>;
}

function Clock({u, frame, fast}: {u: number; frame: number; fast: boolean}) {
  const minute = fast ? -frame * 0.05 : -u * 0.5;
  const hour = fast ? -0.8 - frame * 0.0045 : -0.8 - u * 0.045;
  return <group position={[1.5,0,-2.2]} rotation={[0,-0.15,Math.sin(u*22)*0.012]}>
    <Box p={[0,0.1,0]} size={[0.7,0.2,0.5]} c="#6b5a4e"/>
    <mesh position={[0,0.95,0]} castShadow><cylinderGeometry args={[0.09,0.11,1.6,8]}/><M c="#6b5a4e"/></mesh>
    <group position={[0,2.3,0]}>
      <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[0.82,0.82,0.16,18]}/><M c="#f3ead8" rough={0.55}/></mesh>
      <mesh position={[0,0,0.09]}><circleGeometry args={[0.7,18]}/><meshBasicMaterial color="#fff8e8"/></mesh>
      {Array.from({length:12},(_,i) => { const a=i*Math.PI/6; return <mesh key={i} position={[Math.sin(a)*0.58,Math.cos(a)*0.58,0.11]} rotation={[0,0,-a]}><boxGeometry args={[0.05,0.13,0.02]}/><meshBasicMaterial color="#7a3b2e"/></mesh>; })}
      <group position={[0,0,0.13]} rotation={[0,0,hour]}><mesh position={[0,0.2,0]}><boxGeometry args={[0.09,0.42,0.03]}/><meshBasicMaterial color="#33302e"/></mesh></group>
      <group position={[0,0,0.15]} rotation={[0,0,minute]}><mesh position={[0,0.3,0]}><boxGeometry args={[0.055,0.62,0.03]}/><meshBasicMaterial color="#e4573d"/></mesh></group>
      <mesh position={[0,0,0.18]}><sphereGeometry args={[0.07,8,6]}/><meshBasicMaterial color="#e4573d"/></mesh>
    </group>
  </group>;
}

function Opening({u, frame, line, progress}: {u: number; frame: number; line: number; progress: number}) {
  const face: Face = line === 2 || line === 3 || line === 7 ? 'worried' : line === 0 || line === 4 || line === 5 ? 'surprised' : 'smile';
  const dotP = line === 4 ? progress * 0.33 : line === 5 ? 0.33 + progress * 0.33 : line === 6 ? 0.66 + progress * 0.34 : line > 6 ? 1 : 0;
  const earthS = line === 6 ? 0.6 + 0.09 * Math.sin(frame * 0.2) : 0.6;
  const envY = line === 2 ? mix(2.7, 1.18, easeIO(progress)) : line === 3 ? 1.18 : 0;
  const signS = line === 0 ? 0 : line === 1 ? sm(progress * 3) : 1;
  return <>
    <MarsBase/><Habitat p={[-1.95,0,-3.6]} scale={0.95} yaw={0.3}/>
    <RocketLanded p={[2.1,0,-4.8]} scale={0.75}/>
    <Earth p={[2.5,4.3,-9]} s={earthS}/>
    {dotP > 0 && Array.from({length:10},(_,i) => {
      const t = i / 9;
      return t <= dotP ? <mesh key={i} position={[mix(0,2.5,t), mix(2.3,4.3,t), mix(0.2,-9,t)]}><sphereGeometry args={[0.06,8,6]}/><meshBasicMaterial color="#ffe1ad"/></mesh> : null;
    })}
    <group position={[0.85,0,0.9]} rotation={[0,0.45,0]}>
      <Box p={[0,0.32,0]} size={[0.9,0.62,0.68]} c="#c9a06a"/>
      <Box p={[-0.28,0.72,0]} size={[0.5,0.05,0.6]} c="#b98d54" r={[0,0,0.5]}/>
      <Box p={[0.3,0.72,0]} size={[0.5,0.05,0.6]} c="#b98d54" r={[0,0,-0.45]}/>
      <Box p={[0,0.64,0]} size={[0.92,0.1,0.14]} c="#e8dcc0"/>
    </group>
    <group position={[-0.9,0,0.85]} rotation={[0,-0.3,0]}>
      <Box p={[0,0.3,0]} size={[0.62,0.58,0.28]} c="#ef476f"/>
      <Box p={[0,0.62,0]} size={[0.3,0.08,0.08]} c="#6b5a4e"/>
      <Box p={[0,0.3,0.15]} size={[0.5,0.08,0.02]} c="#e8e2d4"/>
    </group>
    {signS > 0.01 && <group position={[-1.02,0,-1.05]} rotation={[0,0.35,-0.06]} scale={signS * 1.12}>
      <mesh position={[0,0.55,0]}><cylinderGeometry args={[0.04,0.05,1.1,6]}/><M c="#6b5a4e"/></mesh>
      <Box p={[0,1.35,0]} size={[0.95,0.6,0.06]} c="#f3ead8"/>
      <Box p={[0,1.48,0.04]} size={[0.7,0.13,0.02]} c="#e4573d"/>
      <Box p={[0,1.3,0.04]} size={[0.55,0.07,0.02]} c="#6b7a86"/>
      <Box p={[0,1.18,0.04]} size={[0.62,0.07,0.02]} c="#6b7a86"/>
    </group>}
    {(line === 2 || line === 3) && <group position={[0.72,envY,1.6]} rotation={[0.3,0.4,(1-progress) * 1.8 * (line===2?1:0)]} scale={1.15}>
      <Box p={[0,0,0]} size={[0.66,0.44,0.05]} c="#ffffff"/>
      <Box p={[0,0.12,0.03]} size={[0.6,0.26,0.02]} c="#e8e2d4" r={[0.5,0,0]}/>
      <Box p={[0.22,0.13,0.04]} size={[0.16,0.18,0.02]} c="#e5383b"/>
      <Box p={[-0.18,0,0.04]} size={[0.34,0.05,0.02]} c="#6b7a86"/>
      <Box p={[-0.18,-0.11,0.04]} size={[0.26,0.05,0.02]} c="#6b7a86"/>
    </group>}
    <Teo frame={frame} p={[0,0,0.2]} scale={1.05} yaw={0.12} curious={0.12} helmet face={face}
      point={line === 6 ? sm(progress * 2) : 0} pointShip={line === 1 ? sm(progress * 3) : 0}
      look={line === 4 || line === 5 ? 22 : line === 7 ? -14 : -8} roll={line === 7 ? Math.sin(frame * 0.18) * 6 : 3}/>
  </>;
}

function Jump({frame, line, progress, lineU}: {frame: number; line: number; progress: number; lineU: number}) {
  const jp = jumpPos(line, progress);
  const squash = line === 2 ? Math.max(0, 1 - lineU * 2.2) : 0;
  const land = jp.crouch !== undefined ? jp.crouch * 1.3 : line === 2 ? 0.5 * (1 - progress) : line === 6 && progress > 0.8 ? 0.5 : 0;
  const pitch = (jp.crouch ? -16 * jp.crouch : 0) + (line === 0 && progress > 0.6 ? 10 * sm((progress - 0.62) / 0.38) : 0);
  const jpNext = jumpPos(line, Math.min(1, progress + 0.05)).pos;
  const slope = Math.atan2(jpNext[1] - jp.pos[1], Math.hypot(jpNext[0] - jp.pos[0], jpNext[2] - jp.pos[2]) + 1e-4);
  const flying = jp.fly > 0.05 && (line === 0 || line === 1 || line === 3 || line === 4);
  const flyEff = flying ? Math.max(0.08, Math.min(1.05, 0.62 - slope * 0.5)) : jp.fly;
  const boost = flying && jp.fly < 0.45 ? (0.45 - jp.fly) * 1.6 : 0;
  const airEff = flying ? Math.max(0, Math.min(1.15, 0.55 + 0.28 * Math.sin(frame * 0.16) + boost)) : jp.fly * 0.85 + (line === 2 ? (jp.crouch ?? 0) * Math.sin(frame * 0.45) * 0.45 : 0);
  const freeEff = flying ? clamp(jp.fly) * 0.8 + 0.12 * Math.sin(frame * 0.13) : 0;
  const walkEff = flying ? 0.3 * clamp(jp.fly) : 0;
  const pitchEff = pitch + (flying ? Math.max(-22, Math.min(22, slope * 28)) : 0);
  const landEff = Math.max(0, Math.min(1.4, land - boost * 0.45));
  const sofaSq = line === 2 ? clamp(Math.max(jp.crouch ?? 0, Math.max(0, 1 - lineU * 2.2)) * 0.95) : clamp(squash);
  const trailPts = (line === 1 ? Array.from({length:11},(_,i) => arcPos(FRIDGE_TOP, SOFA_TOP, 1.5, i/10))
    : line === 4 ? Array.from({length:11},(_,i) => arcPos(FRIDGE_TOP, ORBIT_END, 2.05, i/10)) : []);
  const yaw = line === 1 ? 1.35 : line === 3 ? -1.35 : line === 4 ? 1.1 : line === 5 ? 0.8 : 0.2;
  return <>
    <MarsBase/><Fridge p={[-2.35,0,-0.8]}/><Sofa p={[1.8,0,0.25]} squash={sofaSq}/>
    {trailPts.length > 0 && <Trail points={trailPts.map(([x,y,z]) => [x, y + 0.15, z + 0.3] as V)}/>}
    <mesh position={[jp.pos[0],0.03,jp.pos[2]+0.1]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.3 + jp.pos[1]*0.12,14]}/><meshBasicMaterial color="#3a1408" transparent opacity={Math.max(0.15, 0.45 - jp.pos[1]*0.08)} depthWrite={false}/></mesh>
    {line === 2 && squash > 0.05 && <mesh position={[SOFA_TOP[0],0.62,SOFA_TOP[2]]} scale={[1,0.4,1]}><sphereGeometry args={[0.24 + squash*0.22,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={squash*0.55}/></mesh>}
    {line === 6 && progress > 0.82 && <mesh position={[GROUND[0],0.1,GROUND[2]]} scale={[1,0.4,1]}><sphereGeometry args={[0.2 + (progress-0.82)*1.4,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={0.5}/></mesh>}
    {line === 0 && progress > 0.33 && progress < 0.72 && (() => { const pt = (progress - 0.33) / 0.39; return <mesh position={[FRIDGE_TOP[0], FRIDGE_TOP[1] + 0.08, FRIDGE_TOP[2] + 0.15]} scale={[1 + pt * 1.7, 0.45, 1 + pt * 1.2]}><sphereGeometry args={[0.24,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={(1 - pt) * 0.55}/></mesh>; })()}
    {line === 1 && progress > 0.28 && progress < 0.52 && (() => { const pt = (progress - 0.28) / 0.24; return <mesh position={[FRIDGE_TOP[0], FRIDGE_TOP[1] + 0.06, FRIDGE_TOP[2] + 0.15]} scale={[1 + pt * 1.9, 0.45, 1 + pt * 1.3]}><sphereGeometry args={[0.24,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={(1 - pt) * 0.6}/></mesh>; })()}
    {line === 2 && progress < 0.32 && (() => { const pt = progress / 0.32; return <mesh position={[SOFA_TOP[0], SOFA_TOP[1] + 0.04, SOFA_TOP[2] + 0.2]} scale={[1 + pt * 2.2, 0.4, 1 + pt * 1.4]}><sphereGeometry args={[0.26,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={(1 - pt) * 0.55}/></mesh>; })()}
    {line === 0 && progress > 0.55 && [[-0.42, 2.08, 0.25], [0.38, 2.22, 0.1], [0.02, 2.34, 0.3]].map(([dx, dy, dz], i) => (
      <mesh key={i} position={[jp.pos[0] + dx, jp.pos[1] + dy, jp.pos[2] + dz]} scale={1 + 0.35 * Math.sin(frame * 0.3 + i * 2.1)}><icosahedronGeometry args={[0.06, 0]}/><meshBasicMaterial color="#fff3b0"/></mesh>
    ))}
    <Teo frame={frame} p={jp.pos} yaw={yaw} air={airEff} fly={flyEff} free={freeEff} walk={walkEff} shadow={false} face={jp.face} land={landEff} curious={0.1} jump={0} pitch={pitchEff} squash={jp.crouch !== undefined ? 0.18 * jp.crouch : 0} helmet/>
  </>;
}

function ClockScene({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const sunT = clamp((line + progress) / 6);
  const sx = mix(-4.2, 4.2, sunT);
  const sy = 2.9 + Math.sin(sunT * Math.PI) * 1.1;
  const yawn = line === 2 ? sm(progress) : line === 3 ? 1 : line === 4 ? 1 - progress * 0.55 : line === 5 ? 0.45 * (1 - progress) : 0;
  const pitch = line === 3 ? -12 : line === 4 ? -16 : line === 5 ? 8 * (1 - progress) : -4;
  const face: Face = line === 5 ? 'surprised' : 'tired';
  return <>
    <MarsBase/><Habitat p={[-3.3,0,-3.6]} scale={0.8} yaw={0.35}/>
    <Clock u={line + progress} frame={frame} fast={line >= 1 && line <= 3}/>
    <mesh position={[sx,sy,-6.8]}><sphereGeometry args={[0.3,9,7]}/><meshBasicMaterial color="#ffd166"/></mesh>
    <Trail points={Array.from({length:9},(_,i) => { const t=i/8; return [mix(-4.2,4.2,t), 2.9+Math.sin(t*Math.PI)*1.1, -6.9] as V; })} c="#ffe1ad"/>
    <Earth p={[-2.6,4.0,-8.5]} s={0.55}/>
    <group position={[-1.5,0,0.3]} rotation={[0,0.2,0]}>
      <Box p={[0,0.55,0]} size={[1.7,0.12,0.75]} c="#7a5238"/>
      {[[-0.7,0],[0.7,0]].map(([x,z],i) => <Box key={i} p={[x,0.27,z]} size={[0.12,0.55,0.6]} c="#5e3d29"/>)}
    </group>
    {[0,1,2].map(i => <Box key={i} p={[-2.5,0.2+i*0.17,1.1]} size={[0.85-i*0.08,0.15,0.6]} c={i===1?'#f3ead8':'#d8cfc0'} r={[0,0.2+i*0.15,0]}/>)}
    <Teo frame={frame} p={[-1.5,0,0.32]} yaw={0.45} sitting={1} helmet yawn={yawn*0.95} face={face} pitch={pitch} curious={0.08} look={line >= 1 ? 16 : 0}/>
  </>;
}

function Thermometer({dropT, frame}: {dropT: number; frame: number}) {
  const h = mix(1.45, 0.06, dropT);
  const col = dropT > 0.55 ? '#2f8fff' : '#e5383b';
  return <group position={[-1.35, 0, -0.55]} rotation={[0, 0.25, 0]}>
    <Box p={[0,1.22,-0.07]} size={[0.38,2.0,0.06]} c="#274b7a"/>
    <mesh position={[0,0.35,0]}><cylinderGeometry args={[0.05,0.07,0.7,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[0,0.04,0]} size={[0.4,0.08,0.3]} c="#6b5a4e"/>
    <mesh position={[0,0.62,0]}><sphereGeometry args={[0.15,10,8]}/><meshStandardMaterial color={col} flatShading roughness={0.4}/></mesh>
    <mesh position={[0,0.62+h/2,0]} castShadow><cylinderGeometry args={[0.085,0.085,h,8]}/><meshStandardMaterial color="#eef6fb" roughness={0.35} transparent opacity={0.85} flatShading/></mesh>
    <mesh position={[0,0.62+h/2,0.075]}><cylinderGeometry args={[0.045,0.045,h,6]}/><meshBasicMaterial color={col}/></mesh>
    {Array.from({length:6},(_,i) => {
      const frozen = dropT > (i + 1) / 6;
      const warm = ['#e5383b','#f4842b','#f26b3a','#f2c14e','#ffd166','#ffe29a'][i];
      return <Box key={i} p={[0.135,0.82+i*0.24,0.02]} size={[0.11,0.17,0.03]} c={frozen ? '#7cc8f5' : warm}/>;
    })}
    {dropT < 0.98 && <group position={[0,2.42-0.4*dropT+Math.sin(frame*0.25)*0.03,0.15]}>
      <mesh position={[0,0.12,0]}><cylinderGeometry args={[0.045,0.045,0.3,6]}/><M c="#2f8fff"/></mesh>
      <mesh position={[0,-0.12,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.11,0.22,8]}/><M c="#2f8fff"/></mesh>
    </group>}
    <mesh position={[0,2.15,0]}><coneGeometry args={[0.13,0.22,8]}/><M c="#e4573d"/></mesh>
    {dropT > 0.75 && [0,1,2].map(i => <mesh key={i} position={[(i-1)*0.16,0.55+((frame*0.02+i*0.3)%0.5),0.12]}><icosahedronGeometry args={[0.05,0]}/><meshBasicMaterial color="#dff4ff"/></mesh>)}
  </group>;
}

function Storm({u, frame, line, progress}: {u: number; frame: number; line: number; progress: number}) {
  const dust = Array.from({length:30},(_,i) => {
    const speed = 2.0 + (i % 5) * 0.45;
    const x = -8 + ((i * 1.37 + u * speed) % 16);
    const y = 0.3 + ((i * 0.73) % 3.0);
    const z = -3.2 + ((i * 0.91) % 6.4);
    return <Rock key={i} p={[x,y,z]} s={0.1 + (i%4)*0.04} c={i%3?'#d98a52':'#b96a3a'} r={[i,i*0.4,0]}/>;
  });
  const streaks = Array.from({length:12},(_,i) => {
    const x = -7 + ((i * 1.9 + u * 5.2) % 14);
    const y = 0.45 + (i % 4) * 0.4;
    return <Box key={i} p={[x,y,-1.8+(i%3)*0.5]} size={[1.1,0.045,0.045]} c="#f2c078" r={[0,0,-0.12]}/>;
  });
  const rollers = Array.from({length:5},(_,i) => {
    const x = -8 + ((i * 3.1 + u * 2.6) % 16);
    return <mesh key={i} position={[x,0.35,-4.6+i*0.5]} rotation={[0,0,-u*2+i]}><icosahedronGeometry args={[0.38+(i%3)*0.12,0]}/><meshStandardMaterial color="#8f4f30" flatShading roughness={1}/></mesh>;
  });
  const dropT = line === 0 ? progress * 0.45 : line === 1 ? 0.45 + progress * 0.55 : 1;
  // Téo: lê o termômetro (esq.) -> vento chega -> agarra a placa (dir.) p/ não voar
  const toSign = line < 2 ? 0 : line === 2 ? easeIO(progress) : 1;
  const tempX = line === 0 ? -0.1 : line === 1 ? mix(-0.1, 0.08, progress) : 0.08;
  const teoX = mix(tempX, 0.84, toSign) + Math.sin(frame * 2.3) * 0.02;
  const teoZ = mix(0.15, -0.02, toSign);
  const yaw = mix(-0.3, 0.25, toSign);
  const lean = line >= 2 ? -0.06 - 0.16 * toSign + Math.sin(frame * 1.6) * 0.018 : 0;
  const crunch = line === 5 ? Math.sin(Math.min(1, progress * 1.5) * Math.PI) : 0;
  const face: Face = line === 0 ? 'surprised' : line === 1 ? (progress > 0.35 ? 'panic' : 'surprised') : line === 5 ? (crunch > 0.45 ? 'panic' : 'surprised') : line === 3 ? 'surprised' : 'worried';
  const look = line <= 1 ? -34 : line === 2 ? mix(-34, 20, progress) : 18;
  const pitch = line <= 1 ? 16 : line === 2 ? mix(16, -2, progress) : -2;
  const grip = line < 2 ? 0 : line === 2 ? sm(progress * 2) : 1;
  const air = line === 1 ? 0.35 * progress : line === 5 ? 0.15 + 0.55 * crunch : 0.15;
  const wob = Math.sin(u * (line >= 2 ? 14 : 9)) * (line >= 2 ? 0.22 : 0.12);
  const roverX = line < 3 ? 2.3 : line === 3 ? mix(2.3, 1.55, easeIO(progress)) : 1.55;
  return <>
    <MarsBase storm/><Habitat p={[-3.4,0,-4.2]} scale={0.85} yaw={0.3}/>
    <Thermometer dropT={dropT} frame={frame}/>
    <Rover p={[roverX,0,-3.3]} yaw={2.25} scale={0.8}/>
    {dust}{streaks}{rollers}
    <mesh position={[1.12,0.8,-0.15]} rotation={[0,0,-0.35]}><cylinderGeometry args={[0.05,0.05,1.7,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[1.32,1.62,-0.15]} size={[0.7,0.4,0.04]} c="#e4573d" r={[0,0.2,-0.4+wob]}/>
    <Rock p={[-6 + (u*2.2 % 12), 0.25, 1.5]} s={0.6} c="#8a4430" r={[0,0,-u*3]}/>
    {[0,1].map(i => (
      <mesh key={i} position={[teoX + (i===0?-0.14:0.16), 1.78, teoZ + 0.57]} scale={[0.7,0.7 + 0.3*Math.sin(frame*0.16+i*3),0.7]}>
        <sphereGeometry args={[0.09,8,6]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.45}/>
      </mesh>
    ))}
    {line >= 5 && <group position={[teoX + 0.16, 1.92, teoZ + 0.33]} scale={sm(progress*2.2)*1.15}>
      <mesh scale={[1,1,0.4]}><icosahedronGeometry args={[0.17,0]}/><M c="#8a5a34"/></mesh>
      <mesh position={[0.13,-0.1,0.02]} scale={[0.6,0.6,0.3]}><icosahedronGeometry args={[0.11,0]}/><M c="#7a4a2a"/></mesh>
      <mesh position={[-0.14,-0.07,0.05]} scale={[0.6,1.15*sm((progress-0.25)*3),0.35]}><icosahedronGeometry args={[0.09,0]}/><M c="#8a5a34"/></mesh>
      <mesh position={[0.2,-0.05,0.04]} scale={[0.55,0.95*sm((progress-0.4)*3),0.35]}><icosahedronGeometry args={[0.08,0]}/><M c="#7a4a2a"/></mesh>
    </group>}
    {line >= 5 && progress > 0.15 && [0,1,2].map(i => {
      const fp = ((progress - 0.15) * 1.6 + i * 0.37) % 1;
      return <mesh key={i} position={[teoX + 0.1 + (i-1) * 0.16, 1.95 - fp * 0.85, teoZ + 0.38]}><icosahedronGeometry args={[0.045,0]}/><meshBasicMaterial color="#a9713d" transparent opacity={(1-fp)*0.9}/></mesh>;
    })}
    <Teo frame={frame} p={[teoX,0,teoZ]} yaw={yaw} lean={lean} helmet face={face} sweat curious={0.1} look={look} pitch={pitch - crunch * 10} air={air} inspect={grip} land={crunch * 0.9} squash={crunch * 0.14} crack={line === 5 ? sm((progress - 0.4) * 3.5) : 0} roll={line===4?9:5}/>
  </>;
}

function Sunset({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const sunT = clamp((line + progress) / 8);
  const sunY = mix(2.1, 0.85, sm(sunT));
  const face: Face = line === 3 || line === 4 ? 'worried' : line === 5 ? 'tired' : line === 6 ? 'surprised' : 'smile';
  const heartS = line === 6 ? sm((progress - 0.5) * 2.5) : line === 7 ? 1 + 0.18 * Math.sin(frame * 0.12) : 0;
  const msgT = line === 4 ? progress * 0.45 : line === 5 ? 0.45 + progress * 0.4 : line === 6 ? 0.85 + progress * 0.15 : line === 7 ? 1 : -1;
  const earthS = line < 4 ? 0 : line === 4 ? sm(progress * 2.5) : 1;
  const phoneOn = line >= 3 && line <= 6;
  const recvFace: Face = line === 7 ? 'smile' : line === 6 && progress > 0.12 ? 'surprised' : 'tired';
  const recvHop = line === 6 && progress > 0.12 ? Math.abs(Math.sin((progress - 0.12) * Math.PI * 2)) * 0.09 : 0;
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[90,90]}/><M c="#7a4438"/></mesh>
    {[[-4.2,1.2,-13,3.0,2.6],[4.4,1.4,-14,3.4,3.0]].map(([x,y,z,r,h],i) => (
      <mesh key={i} position={[x,y-0.3,z]}><coneGeometry args={[r,h,9]}/><M c="#453650"/></mesh>
    ))}
    <mesh position={[1.15,sunY,-7.8]}><icosahedronGeometry args={[0.55,1]}/><meshBasicMaterial color="#2f8fff"/></mesh>
    {line === 1 && Array.from({length:6},(_,i) => {
      const a = frame * 0.05 + i * Math.PI / 3;
      return <mesh key={i} position={[1.15 + Math.cos(a)*0.85, sunY + Math.sin(a)*0.6, -7.7]}><sphereGeometry args={[0.045,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>;
    })}
    <Habitat p={[-2.8,0,-3.2]} scale={0.8} yaw={0.35}/>
    <Rock p={[2.8,0.14,0.7]} s={0.9}/>
    {/* Terra em miniatura: só aqui o segundo personagem aparece — recebendo a mensagem */}
    {earthS > 0.01 && <group position={[1.55,1.25,-2.2]} scale={earthS}>
      <Earth p={[0,0,0]} s={1.7}/>
      <group position={[-0.38,0.44,-0.12]}>
        <Box p={[0,0.1,0]} size={[0.36,0.2,0.3]} c="#f2c14e"/>
        <mesh position={[0,0.27,0]}><coneGeometry args={[0.28,0.18,4]}/><M c="#e4573d"/></mesh>
      </group>
      <Teo frame={frame} variant="walkerB" p={[0.18,0.5,0.05]} scale={0.34} yaw={-0.55} curious={0.3} face={recvFace} jump={recvHop}
        inspect={line < 7 ? 1 : 0} pointShip={line === 7 ? 1 : 0} look={line === 7 ? 0 : 14} pitch={line === 7 ? 12 : -10}/>
      {line < 7 && <group position={[0.3,0.97,0.17]} rotation={[-0.2,-0.55,0]}>
        <Box p={[0,0,0]} size={[0.06,0.11,0.014]} c="#263238"/>
        <mesh position={[0,0,0.009]}><boxGeometry args={[0.048,0.09,0.006]}/><meshBasicMaterial color="#aee6ff"/></mesh>
      </group>}
    </group>}
    {line === 6 && progress > 0.55 && progress < 0.98 && Array.from({length:4},(_,i) => {
      const a = frame * 0.12 + i * Math.PI / 2;
      const ds = sm((progress - 0.55) * 5) * (1 - sm((progress - 0.8) * 3));
      return <mesh key={i} position={[1.9 + Math.cos(a)*0.38, 2.5 + Math.sin(a)*0.28, -2.05]} scale={Math.max(0.01, ds)}><icosahedronGeometry args={[0.06,0]}/><meshBasicMaterial color="#fff3b0"/></mesh>;
    })}
    {msgT >= 0 && !(line === 7 && progress > 0.4) && <mesh position={[mix(-0.2, 1.95, easeIO(msgT)), mix(1.58, 2.3, msgT) + Math.sin(msgT * Math.PI) * 0.35, mix(0.3, -2.05, msgT)]}><sphereGeometry args={[0.07,8,6]}/><meshBasicMaterial color="#ffffff"/></mesh>}
    {heartS > 0.01 && <group position={[0.85, 2.5 + Math.sin(frame*0.08)*0.05, -1.0]} scale={heartS}>
      <mesh position={[-0.13,0.08,0]}><sphereGeometry args={[0.16,8,6]}/><meshBasicMaterial color="#ff6b8a"/></mesh>
      <mesh position={[0.13,0.08,0]}><sphereGeometry args={[0.16,8,6]}/><meshBasicMaterial color="#ff6b8a"/></mesh>
      <mesh position={[0,-0.12,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.27,0.36,8]}/><meshBasicMaterial color="#ff6b8a"/></mesh>
    </group>}
    {phoneOn && <group position={[-0.22,1.43,0.26]} rotation={[-0.18,0.42,0.05]}>
      <Box p={[0,0,0]} size={[0.19,0.32,0.035]} c="#263238"/>
      <mesh position={[0,0,0.022]}><boxGeometry args={[0.14,0.25,0.012]}/><meshBasicMaterial color="#aee6ff"/></mesh>
      <Box p={[0,0.05,0.032]} size={[0.09,0.045,0.008]} c="#ffffff"/>
      <Box p={[-0.02,-0.04,0.032]} size={[0.09,0.045,0.008]} c="#ffffff"/>
    </group>}
    <Teo frame={frame} p={[-0.55,0,0.15]} yaw={0.3} curious={0.12} helmet face={face}
      inspect={line >= 3 && line <= 5 ? 1 : line === 6 ? 0.4 : 0}
      point={line <= 2 || line === 7 ? 1 : 0}
      look={line >= 3 && line <= 6 ? 16 : 20} pitch={line >= 3 && line <= 6 ? -8 : 6}/>
  </>;
}

function Interior({u, frame, line, progress}: {u: number; frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
  const bez = (aa: V, bb: V, cc: V, t: number): V => [
    (1-t)*(1-t)*aa[0] + 2*(1-t)*t*bb[0] + t*t*cc[0],
    (1-t)*(1-t)*aa[1] + 2*(1-t)*t*bb[1] + t*t*cc[1],
    (1-t)*(1-t)*aa[2] + 2*(1-t)*t*bb[2] + t*t*cc[2]];
  const stars = Array.from({length:16},(_,i) => [0.6 + ((i*0.33)%1.4), 3.15 - ((i*0.47)%0.95), -2.48] as V);
  // Janela/vácuo: abre em lu~3.0, fecha com batida em lu~4.1
  const openAmt = sm((lu - 2.95) * 3.5) * (1 - sm((lu - 4.02) * 5));
  const slamBounce = lu > 4.22 ? Math.exp(-(lu - 4.22) * 5) * Math.abs(Math.sin((lu - 4.22) * 22)) * 0.35 : 0;
  const xFade = lu < 4.02 ? (lu < 2.95 ? 1 : 1 - sm((lu - 2.95) * 5)) : 1 - openAmt;
  const xScale = Math.max(0.001, xFade) * (line < 2 ? 1 : 1 + slamBounce);
  const towelOn = lu < 3.22;
  const face: Face = lu < 1 ? 'tired' : lu < 2 ? 'smile' : lu < 2.95 ? 'surprised' : lu < 4.15 ? 'panic' : lu < 4.5 ? 'surprised' : 'tired';
  // Téo: banco -> levanta -> anda até a janela -> recua após fechar
  const sitAmt = 1 - sm((lu - 2.25) * 2.5);
  const standAmt = 1 - sitAmt;
  const toWin = sm((lu - 2.35) * 1.7);
  const retreat = sm((lu - 4.08) * 1.7);
  const winPath = bez([-1.3,0,0.8], [-1.5,0,-1.7], [0.95,0,-1.95], toWin);
  const teoPos: V = [mix(winPath[0], 0.15, retreat), 0, mix(winPath[2], -0.85, retreat)];
  const walkBump = (aa: number, bb: number) => { const t = clamp01((lu - aa) / (bb - aa)); return lu > aa && lu < bb ? Math.sin(t * Math.PI) : 0; };
  const walk = Math.max(walkBump(2.35, 2.98), walkBump(4.08, 4.63));
  const yaw = mix(mix(0.55, 2.45, sm((lu - 2.3) * 2)), 0.55, retreat);
  const inspectWin = sm((lu - 2.78) * 4) * (1 - sm((lu - 4.0) * 5));
  const inspectCoffee = sm((lu - 1.22) * 7) * (1 - sm((lu - 1.9) * 4));
  const inspect = Math.min(1, inspectWin + inspectCoffee);
  const point = lu >= 2.16 && lu < 2.5 ? 1 : 0;
  const pitch = lu < 1 ? -4 + Math.sin(frame * 0.07) * 3 : lu < 2 ? -12 + Math.sin(frame * 0.3) * 2 : lu < 2.95 ? mix(10, 16, sm((lu - 2.3) * 2)) : lu < 4.02 ? 16 : 6 - Math.max(0, Math.sin(frame * 0.45)) * 5;
  const look = lu < 1 ? 24 : lu < 2 ? 14 : lu < 2.3 ? 18 : lu < 4.02 ? mix(18, 4, sm((lu - 2.3) * 2)) : lu < 4.1 ? 4 : mix(4, -14, sm((lu - 4.2) * 2));
  const fly = 0.22 * openAmt * (1 - sm((lu - 4.05) * 3));
  const air = 0.45 * openAmt;
  const lean = -0.13 * openAmt;
  const roll = lu > 3 && lu < 4 ? Math.sin(frame * 0.7) * 4 : 0;
  const tankFill = lu < 1 ? 0.25 + 0.75 * progress : 1;
  // Café: voa do balcão em arco girando, ele pega no ar, bebe de canudinho, devolve no balcão
  const cupTable: V = [-0.5, 0.99, 0.42];
  const cupHold: V = [-0.82, 1.34, 0.78];
  let cupPos: V = cupTable;
  let cupSpin: [number, number, number] = [0, 0, 0];
  const cupFlyInT = clamp01((lu - 1.02) / 0.38);
  if (lu >= 1.02 && lu < 1.40) {
    const e = 1 - Math.pow(1 - cupFlyInT, 2);
    cupPos = bez(cupTable, [-0.66, 1.62, 0.8], cupHold, e);
    cupSpin = [(1 - e) * 2.2, 0, (1 - e) * Math.PI * 2.5];
  } else if (lu >= 1.40 && lu < 1.98) {
    cupPos = [cupHold[0], cupHold[1] + Math.sin(frame * 0.14) * 0.012, cupHold[2]];
  } else if (lu >= 1.98 && lu < 2.18) {
    const e = sm((lu - 1.98) * 3.2);
    cupPos = [mix(cupHold[0], cupTable[0], e), mix(cupHold[1], cupTable[1], e), mix(cupHold[2], cupTable[2], e)];
    cupSpin = [0, 0, (1 - e) * 0.6];
  }
  const sipAmt = sm((lu - 1.45) * 4) * (1 - sm((lu - 1.88) * 5));
  const steamOn = lu < 1.0 || (lu >= 1.40 && lu < 1.98) || (lu >= 2.18 && lu < 3.28);
  const mouth: V = [-1.08, 1.55, 1.0];
  const strawTop: V = [cupPos[0] + 0.04, cupPos[1] + 0.28, cupPos[2] + 0.02];
  const sDir = new THREE.Vector3(mouth[0] - strawTop[0], mouth[1] - strawTop[1], mouth[2] - strawTop[2]);
  const sLen = Math.max(0.05, sDir.length());
  const sQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), sDir.normalize());
  // Itens sugados pelo vácuo janela afora
  const winC: V = [1.35, 2.7, -2.42];
  const flyItem = (from: V, ctrl: V, win: V, t0: number) => {
    const f = sm((lu - t0) * 2.4);
    const extra = sm((lu - t0 - 0.42) * 2.2);
    const pp = bez(from, ctrl, win, f);
    return { p: [pp[0] + extra * 0.25, pp[1] + extra * 0.15, pp[2] - extra * 2.6] as V, s: 1 - extra * 0.6, f };
  };
  const plantFly = flyItem([1.55, 0.86, -0.15], [1.7, 1.9, -1.2], [1.5, 2.55, -2.42], 3.02);
  const lampFly = flyItem([-0.35, 0.86, 0.05], [0.5, 2.0, -1.2], [1.3, 2.7, -2.42], 3.12);
  const bottleFly = flyItem([0.35, 0.97, 0.35], [0.9, 1.8, -0.9], [1.45, 2.5, -2.42], 3.2);
  const cupFly = flyItem(cupTable, [1.3, 1.9, -0.8], [1.2, 2.65, -2.42], 3.3);
  const towelFly = flyItem([1.2, 1.8, -2.28], [1.35, 2.3, -2.38], [1.4, 2.6, -2.42], 3.22);
  const towelStretch = sm((lu - 3.02) * 3);
  const squashPop = lu >= 3.22 ? 0.16 * Math.exp(-(lu - 3.22) * 7) : 0;
  const cupNow: V = lu >= 3.3 ? cupFly.p : cupPos;
  const cupRot: [number, number, number] = lu >= 3.3 ? [cupFly.f * 3, cupFly.f * 2, cupFly.f * 4.5] : [cupSpin[0] - sipAmt * 0.14, cupSpin[1], cupSpin[2]];
  const cupScale = lu >= 3.3 ? cupFly.s : 1;
  const foamY = mix(2.02, 1.70, standAmt);
  return <>
    <color attach="background" args={['#201713']}/>
    <Box p={[0,3,-2.7]} size={[13,9,0.3]} c="#d8cfc0"/>
    <Box p={[-4.4,3,0.5]} size={[0.3,9,8]} c="#cbbfa9"/>
    <Box p={[0,-0.04,2]} size={[14,0.08,14]} c="#8a6a52"/>
    <mesh position={[-0.4,0.012,1.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.5,18]}/><meshStandardMaterial color="#b8542f" flatShading roughness={1}/></mesh>
    <mesh position={[-0.4,0.02,1.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.05,18]}/><meshStandardMaterial color="#e08a4f" flatShading roughness={1}/></mesh>
    <Box p={[1.35,2.75,-2.52]} size={[1.95,1.4,0.1]} c="#101827"/>
    <Box p={[1.35,2.14,-2.5]} size={[1.95,0.22,0.11]} c="#bb5f36"/>
    {stars.map((pp,i) => <mesh key={i} position={[pp[0],pp[1],pp[2]]} scale={openAmt > 0.05 ? 1 + 0.4 * Math.sin(frame * 0.3 + i) : 1}><sphereGeometry args={[0.022,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>)}
    <mesh position={[1.85,2.98,-2.44]}><sphereGeometry args={[0.14,9,7]}/><meshBasicMaterial color="#e4573d"/></mesh>
    <group position={[1.35,2.72,-2.4]} scale={xScale}>
      <Box p={[0,0,0]} size={[2.1,0.09,0.04]} c="#e5383b" r={[0,0,0.62]}/>
      <Box p={[0,0,0]} size={[2.1,0.09,0.04]} c="#e5383b" r={[0,0,-0.62]}/>
    </group>
    <group position={[0.38,2.75,-2.44]} rotation={[0, -openAmt * 2.05 + openAmt * 0.03 * Math.sin(frame * 1.7), 0]}>
      <mesh position={[0.97,0,0]}><boxGeometry args={[1.94,1.38,0.04]}/><meshStandardMaterial color="#7fb8d9" transparent opacity={0.18} roughness={0.1} depthWrite={false}/></mesh>
      <Box p={[0.97,0.66,0.02]} size={[1.98,0.1,0.07]} c="#8a6a52"/>
      <Box p={[0.97,-0.66,0.02]} size={[1.98,0.1,0.07]} c="#8a6a52"/>
      <Box p={[0.05,0,0.02]} size={[0.1,1.38,0.07]} c="#8a6a52"/>
      <Box p={[1.9,0,0.02]} size={[0.1,1.38,0.07]} c="#8a6a52"/>
      <mesh position={[0.72,-0.58,0.09]}><sphereGeometry args={[0.065,8,6]}/><M c="#f2c14e"/></mesh>
    </group>
    {openAmt > 0.02 && Array.from({length:12},(_,i) => {
      const sx = -2.6 + ((i * 0.97) % 4.6), sy = 0.5 + ((i * 0.61) % 2.2), sz = -1.4 + ((i * 0.53) % 2.2);
      const ph = (frame * 0.016 + i / 12) % 1;
      const dir = new THREE.Vector3(winC[0] - sx, winC[1] - sy, winC[2] - sz).normalize();
      return <mesh key={i} position={[mix(sx, winC[0], ph), mix(sy, winC[1], ph), mix(sz, winC[2], ph)]}
        quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir)}>
        <boxGeometry args={[0.55, 0.03, 0.03]}/><meshBasicMaterial color="#bfe6ff" transparent opacity={0.7 * openAmt * (1 - ph * 0.4)}/>
      </mesh>;
    })}
    <group position={[-2.0,3.3,-2.5]} rotation={[0,0,u*2.2]}>
      <mesh><torusGeometry args={[0.5,0.05,6,18]}/><M c="#6b7a86"/></mesh>
      {[0,1,2].map(i => <Box key={i} p={[0,0,0.02]} size={[0.11,0.88,0.03]} c="#9cc8ef" r={[0,0,i*Math.PI/3]}/>) }
      <mesh position={[0,0,0.04]}><sphereGeometry args={[0.09,8,6]}/><M c="#6b7a86"/></mesh>
    </group>
    {line >= 2 && [0,1,2].map(i => <mesh key={i} position={[-1.7+i*0.15, 3.0-i*0.35, -2.2]} rotation={[0,0,-0.5]}><boxGeometry args={[0.7,0.035,0.035]}/><meshBasicMaterial color="#bfe6ff" transparent opacity={0.7}/></mesh>)}
    <Box p={[-2.7,1.68,-2.45]} size={[1.9,0.09,0.42]} c="#7a5238"/>
    {[0,1,2,3].map(i => {
      const bf = flyItem([-3.25 + i * 0.38, 1.97, -2.45], [-1.2 + i * 0.2, 2.6, -2.1], [1.35, 2.8, -2.42], 3.28 + i * 0.13);
      return <Box key={i} p={bf.p} size={[0.26,0.5,0.3]} c={['#e4573d','#f2c14e','#3f8f6b','#2f7df6'][i]} r={[bf.f * 2, 0, bf.f * 3 + (i === 3 ? 0.18 : 0)]}/>;
    })}
    <group position={[-1.3,0,0.78]}>
      <Box p={[0,0.64,0]} size={[0.98,0.09,0.88]} c="#7a5238"/>
      {[[-0.4,-0.35],[0.4,-0.35],[-0.4,0.35],[0.4,0.35]].map(([x,z],i) => <Box key={i} p={[x,0.31,z]} size={[0.1,0.62,0.1]} c="#5e3d29"/>)}
    </group>
    <Teo frame={frame} p={teoPos} yaw={yaw} sitting={sitAmt} towel={towelOn} curious={0.22} face={face} pitch={pitch} roll={roll}
      inspect={inspect} point={point} look={look} fly={fly} air={air} lean={lean} walk={walk} squash={squashPop}/>
    {towelOn && <mesh position={[teoPos[0], mix(0.93, 1.0, standAmt), teoPos[2]]} rotation={[Math.PI/2,0,0]} ><torusGeometry args={[0.3,0.05,6,18]}/><M c="#3f8f6b"/></mesh>}
    {towelOn && sitAmt > 0.22 && [[0,2.12,0,0.17],[0.19,2.04,0.08,0.13],[-0.18,2.06,0.05,0.14],[0.07,2.0,0.2,0.12],[-0.08,2.02,-0.16,0.13]].map(([dx,dy,dz,r],i) => {
      const lx = dx as number, lz = dz as number, cy = Math.cos(yaw), sy = Math.sin(yaw);
      const fs = Math.max(0.001, clamp01((sitAmt - 0.2) / 0.65));
      return <mesh key={i} position={[teoPos[0] + lx * cy + lz * sy, foamY + ((dy as number) - 2.02), teoPos[2] - lx * sy + lz * cy]} scale={[fs, fs, fs]}><sphereGeometry args={[r as number,8,6]}/><M c="#f7fffd" rough={0.35}/></mesh>;
    })}
    {lu >= 3.02 && lu < 3.3 && <group position={[mix(0.98, 1.2, towelStretch), mix(1.02, 1.85, towelStretch), mix(-2.02, -2.3, towelStretch)]} rotation={[-0.85 * towelStretch + Math.sin(frame * 0.6) * 0.12, 0, 0.25 * towelStretch]} scale={[1, 0.7 + towelStretch * 1.5, 1]}>
      <Box p={[0,0,0]} size={[0.5,0.62,0.05]} c="#eaf8f5"/>
      <Box p={[0,-0.24,0.01]} size={[0.5,0.13,0.06]} c="#3f8f6b"/>
    </group>}
    {lu >= 3.22 && <group position={towelFly.p} rotation={[Math.sin(frame * 0.45) * 0.5, towelFly.f * 4, towelFly.f * 3]} scale={towelFly.s}>
      <Box p={[0,0,0]} size={[0.55,0.8,0.05]} c="#eaf8f5"/>
      <Box p={[0,-0.28,0.01]} size={[0.55,0.14,0.06]} c="#3f8f6b"/>
    </group>}
    <Box p={[0.45,0.8,0.1]} size={[2.6,0.12,1.05]} c="#7a5238"/>
    {[[-0.75,-0.4],[1.65,-0.4],[-0.75,0.6],[1.65,0.6]].map(([x,z],i) => <Box key={i} p={[x,0.39,z]} size={[0.12,0.78,0.12]} c="#5e3d29"/>)}
    <group position={lampFly.p} rotation={[lampFly.f * 3, lampFly.f * 2, lampFly.f * 5]} scale={lampFly.s}>
      <group position={[0,0,0]} rotation={[0,0.4,0.12]}>
        <mesh position={[0,0.26,0]} castShadow><cylinderGeometry args={[0.095,0.12,0.52,8]}/><M c="#f2c14e"/></mesh>
        <mesh position={[0,0.58,0]} rotation={[0,0,0.3]}><coneGeometry args={[0.09,0.18,8]}/><M c="#e4573d"/></mesh>
      </group>
    </group>
    <mesh position={bottleFly.p} rotation={[bottleFly.f * 4, 0.6, bottleFly.f * 3 + Math.PI / 2]} scale={bottleFly.s} castShadow><cylinderGeometry args={[0.09,0.11,0.48,8]}/><M c="#8ed9f3"/></mesh>
    <group position={cupNow} rotation={cupRot} scale={cupScale}>
      <mesh position={[0,0.13,0]} castShadow><cylinderGeometry args={[0.145,0.12,0.26,8]}/><M c="#e9e2d2"/></mesh>
      <mesh position={[0,0.24,0]}><cylinderGeometry args={[0.12,0.12,0.03,8]}/><M c="#6b4a2f"/></mesh>
    </group>
    {sipAmt > 0.02 && <mesh position={[(strawTop[0]+mouth[0])/2,(strawTop[1]+mouth[1])/2,(strawTop[2]+mouth[2])/2]} quaternion={sQuat} scale={[1, sipAmt, 1]}>
      <cylinderGeometry args={[0.024,0.024,sLen,6]}/><M c="#e5383b"/>
    </mesh>}
    {[0,1,2].map(i => {
      const ph = (frame * 0.008 + i / 3) % 1;
      const ss = steamOn ? 1 : 0.001;
      return <mesh key={i} position={[cupNow[0] + Math.sin(frame*0.05+i*2)*0.05, cupNow[1] + 0.45 + ph*0.5, cupNow[2]]} scale={[ss, ss, ss]}>
        <sphereGeometry args={[0.05 + ph*0.08, 8, 6]}/><meshBasicMaterial color="#ffffff" transparent opacity={(1-ph)*0.65}/>
      </mesh>;
    })}
    <group position={plantFly.p} rotation={[plantFly.f * 3, plantFly.f * 2, plantFly.f * 5]} scale={plantFly.s}>
      <mesh position={[0,0.11,0]}><cylinderGeometry args={[0.13,0.1,0.22,8]}/><M c="#b8542f"/></mesh>
      {[0,1,2].map(i => <mesh key={i} position={[(i-1)*0.09,0.26,0]} rotation={[0,0,(i-1)*0.75]}><coneGeometry args={[0.05,0.34,6]}/><M c="#5a8a4f"/></mesh>) }
    </group>
    <mesh position={[1.62,0.82,-1.3]} castShadow><cylinderGeometry args={[0.4,0.4,1.6,12]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.5} roughness={0.25} flatShading/></mesh>
    <mesh position={[1.62,0.02+0.475*tankFill,-1.3]} scale={[1,tankFill,1]}><cylinderGeometry args={[0.34,0.34,0.95,12]}/><meshStandardMaterial color="#4aa8dd" transparent opacity={0.75} flatShading/></mesh>
    {[0,1,2,3,4].map(i => {
      const ph = (frame * 0.006 + i * 0.21) % 1;
      return <mesh key={i} position={[1.62 + Math.sin(i*2.4)*0.18, 0.25 + ph*1.15, -1.3 + Math.cos(i*1.7)*0.18]}><sphereGeometry args={[0.035,6,5]}/><meshBasicMaterial color="#dff4ff" transparent opacity={0.8}/></mesh>;
    })}
    <mesh position={[1.62,1.66 + (lu < 1 ? Math.abs(Math.sin(frame*1.4))*0.015 : 0),-1.3]}><cylinderGeometry args={[0.42,0.42,0.08,12]}/><M c="#6b7a86"/></mesh>
    <mesh position={[1.62,1.66,-0.87]}><sphereGeometry args={[0.06,8,6]}/><meshBasicMaterial color={lu < 2 && Math.sin(frame*0.4)>0 ? '#7dff9a' : '#2e7d4f'}/></mesh>
    <mesh position={[1.62,1.5,-1.9]} rotation={[Math.PI/2.6,0,0]}><cylinderGeometry args={[0.035,0.035,1.3,6]}/><M c="#6b7a86"/></mesh>
  </>;
}
function Closing({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const hop = line === 0 ? Math.abs(Math.sin((line === 0 ? progress * Math.PI * 3 : 0))) * 0.16 : 0;
  const face: Face = line === 6 ? 'worried' : line === 3 ? 'surprised' : 'smile';
  return <>
    <MarsBase/><Habitat p={[-1.35,0,-4.2]} scale={0.85} yaw={0.2}/>
    <Rover p={[0.9,0,-4.0]} yaw={2.7} scale={0.82}/>
    <Earth p={[2.4,4.0,-9]} s={line === 2 ? 0.55 + 0.07 * Math.sin(frame * 0.18) : 0.55}/>
    {line === 1 && <Rock p={[mix(-4,4,progress), 0.22, 1.4]} s={0.55} c="#8a4430" r={[0,0,-progress*9]}/>}
    {line === 6 && [0,1,2,3].map(i => {
      const dead = i === 3 && progress > 0.55;
      const on = !dead && Math.sin(frame * 0.25 + i * 1.3) > -0.35;
      return <mesh key={i} position={[2.05 + i * 0.22, 3.35, -8.6]}>
        <boxGeometry args={[0.13, 0.16 + i * 0.12, 0.05]}/><meshBasicMaterial color={on ? '#7dff9a' : '#3d6b4a'} transparent opacity={on ? 0.95 : 0.4}/>
      </mesh>;
    })}
    <Teo frame={frame} p={[0,0,0.3]} yaw={0.05} curious={0.15} helmet face={face} jump={hop}
      air={line === 3 ? 0.7 * sm(progress * 3) : 0}
      point={line === 2 ? 1 : 0} pointShip={line === 4 ? 1 : 0}
      pitch={line === 5 ? Math.sin(progress * Math.PI * 3) * 7 : 0} look={line===2?14:-8}/>
  </>;
}

export function World({s, u, frame, line, progress, lineU}: {s: number; u: number; frame: number; line: number; progress: number; lineU: number}) {
  const bg = s === 3 ? '#8a4a2b' : s === 4 ? '#2d4f7d' : s === 5 ? '#201713' : '#e59a63';
  return <>
    <Camera s={s} u={u} frame={frame} line={line} progress={progress}/>
    <color attach="background" args={[bg]}/>
    {s === 3 && <fog attach="fog" args={['#a05a34', 7, 24]}/>}
    {s === 4 && <fog attach="fog" args={['#35557d', 12, 32]}/>}
    <ambientLight intensity={s === 5 ? 1.0 : s === 3 ? 0.72 : 0.85}/>
    <hemisphereLight args={[s === 4 ? '#bfe6ff' : '#ffe0bd', '#7a3b28', s === 5 ? 0.55 : 0.8]}/>
    <directionalLight position={[6,12,8]} intensity={s === 3 ? 1.25 : s === 4 ? 1.35 : 2.0} color={s === 4 ? '#bfe6ff' : '#ffe3b3'} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20}/>
    {s === 0 && <Opening u={u} frame={frame} line={line} progress={progress}/>}
    {s === 1 && <Jump frame={frame} line={line} progress={progress} lineU={lineU}/>}
    {s === 2 && <ClockScene frame={frame} line={line} progress={progress}/>}
    {s === 3 && <Storm u={u} frame={frame} line={line} progress={progress}/>}
    {s === 4 && <Sunset frame={frame} line={line} progress={progress}/>}
    {s === 5 && <Interior u={u} frame={frame} line={line} progress={progress}/>}
    {s === 6 && <Closing frame={frame} line={line} progress={progress}/>}
  </>;
}
