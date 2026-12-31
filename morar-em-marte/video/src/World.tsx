import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WalkerModel} from './components/models/WalkerCartoon';

// Escala do mundo: Téo ≈ 1.98u ≈ 1,8 m (1u ≈ 0,91 m). Móveis/portas em tamanho real.
// O Téo NÃO narra: sem lip-sync (speech = 0) — ele só reage/encena as piadas em silêncio.
type V = [number, number, number];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const M = ({c, rough = 0.9, op = 1}: {c: string; rough?: number; op?: number}) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} transparent={op < 1} opacity={op} />
);

function Box({p, size, c, r = [0,0,0]}: {p: V; size: V; c: string; r?: V}) {
  return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={size}/><M c={c}/></mesh>;
}
function Rock({p, s = 1, c = '#8f452c', r = [0,0,0]}: {p: V; s?: number; c?: string; r?: V}) {
  return <mesh position={p} rotation={r} scale={[s, s * 0.72, s * 0.85]} castShadow receiveShadow><icosahedronGeometry args={[0.42, 0]}/><M c={c}/></mesh>;
}
function Trail({points, c = '#ffe1ad'}: {points: V[]; c?: string}) {
  return <>{points.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.05, 8, 6]}/><meshBasicMaterial color={c}/></mesh>)}</>;
}

function Camera({s, u, frame}: {s: number; u: number; frame: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let p: V = [0, 3.2, 10], look: V = [0, 1.3, 0];
    if (s === 0) { const q = sm((u - 2.1) / 4.4); p = [0, mix(1.62, 2.95, q), mix(2.75, 9.4, q)]; look = [0, mix(1.48, 1.05, q), 0]; }
    if (s === 1) { const cyc=(u%5)/5; const fwd=cyc<0.5; const seg=fwd?cyc*2:(1-cyc)*2; const tx=mix(-2.1,1.75,seg); p=[tx*0.5, 3.1, 11.6]; look=[tx*0.72, 1.7, -0.2]; }
    if (s === 2) { p = [0, 3.0, 9.2]; look = [0, 1.3, -0.3]; }
    if (s === 3) { const sh = Math.sin(frame * 0.65) * 0.035; p = [sh, 2.5 + Math.sin(frame * 0.9) * 0.03, 8.8]; look = [0, 1.25, 0]; }
    if (s === 4) { const q = sm(u / 12); p = [mix(-0.6, 0.4, q), mix(2.7, 2.35, q), mix(9.6, 8.4, q)]; look = [0.1, 1.25, -0.5]; }
    if (s === 5) { p = [-0.35, 2.3, 9.6]; look = [-0.3, 1.2, -0.4]; }
    if (s === 6) { const q = sm(u / 11); p = [mix(0, 0.4, q), mix(3.4, 2.7, q), mix(10.4, 8.8, q)]; look = [0, 1.1, 0]; }
    camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix();
  }, [camera, s, u, frame]);
  return null;
}

function Teo({p = [0,0,0], frame, scale = 1, yaw = 0, look = 0, pitch = 0, roll = 0, curious = 0.18, walk = 0, jump = 0, point = 0, pointShip = 0, air = 0, land = 0, sitting = 0, yawn = 0, helmet = false, face = 'smile' as 'smile' | 'surprised' | 'worried' | 'tired' | 'panic', fly = 0, sweat = false, shadow = true, variant = 'heroA' as 'heroA' | 'walkerB'}: {
  p?: V; frame: number; scale?: number; yaw?: number; look?: number; pitch?: number; roll?: number; curious?: number;
  walk?: number; jump?: number; point?: number; pointShip?: number; air?: number; land?: number; sitting?: number; yawn?: number; helmet?: boolean;
  face?: 'smile' | 'surprised' | 'worried' | 'tired' | 'panic'; fly?: number; sweat?: boolean; shadow?: boolean; variant?: 'heroA' | 'walkerB';
}) {
  const hip = 0.82 * scale;
  return <>
    <group position={[p[0], p[1] + jump, p[2]]} rotation={[0, yaw, 0]}>
      <group position={[0, hip, 0]} rotation={[-0.95 * fly, 0, 0.18 * fly * Math.sin(frame * 0.06)]}>
        <WalkerModel variant={variant} position={[0, -hip, 0]} frame={frame} scale={scale} yaw={0} speech={0} face={face}
          curious={curious} headYawDeg={look} headPitchDeg={pitch} headRollDeg={roll} walkAmp={walk} walkPhase={frame * 0.14}
          pointSky={point} pointShip={pointShip} airPose={air} landingPose={land} sitting={sitting} yawn={yawn} showGroundShadow={shadow && jump < 0.02} />
      </group>
    </group>
    {sweat && [0,1].map(i => (
      <mesh key={i} position={[p[0] + (i===0?-0.44:0.44) * scale, p[1] + jump + (2.18 + Math.sin(frame*0.18 + i*2.1)*0.035) * scale, p[2] + 0.05 * scale]} scale={[0.6,1.15,0.6]}>
        <sphereGeometry args={[0.05 * scale, 8, 6]}/><meshBasicMaterial color="#7cc8f5"/>
      </mesh>
    ))}
    {helmet && <group position={[p[0], p[1] + 1.72 * scale, p[2]]} rotation={[0, yaw, 0]}>
      <mesh><sphereGeometry args={[0.42 * scale, 12, 8]}/><meshStandardMaterial color="#bfe9ff" transparent opacity={0.16} roughness={0.15} depthWrite={false} flatShading/></mesh>
      <mesh position={[0, -0.32 * scale, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.38 * scale, 0.04 * scale, 6, 14]}/><M c="#e8e2d4"/></mesh>
    </group>}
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

function Rover({p = [2.2,0,-2.2], yaw = -0.5}: {p?: V; yaw?: number}) {
  return <group position={p} rotation={[0,yaw,0]}>
    <Box p={[0,1.05,0]} size={[2.7,0.65,1.45]} c="#d8cfc0"/>
    <Box p={[-0.35,1.55,0]} size={[1.15,0.38,1.0]} c="#e4573d"/>
    <Box p={[0.7,1.42,0.4]} size={[0.9,0.16,0.7]} c="#274b7a" r={[0,0,0.15]}/>
    {[-1.0,1.0].map((x,i) => [-1,1].map((sd,j) => (
      <group key={`${i}${j}`} position={[x,0.46,sd*0.8]}>
        <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[0.46,0.46,0.28,12]}/><M c="#33302e"/></mesh>
        <mesh rotation={[Math.PI/2,0,0]} position={[0,0,sd*0.16]}><cylinderGeometry args={[0.18,0.18,0.04,8]}/><M c="#cfd8e3"/></mesh>
      </group>
    )))}
    <Box p={[-1.0,0.85,0.72]} size={[0.9,0.12,0.12]} c="#6b5a4e" r={[0,0,0.3]}/>
    <Box p={[1.0,0.85,-0.72]} size={[0.9,0.12,0.12]} c="#6b5a4e" r={[0,0,-0.3]}/>
    <mesh position={[0.95,1.95,0]} rotation={[0,0,-0.15]}><cylinderGeometry args={[0.045,0.045,1.35,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[0.95,2.65,0]} size={[0.58,0.34,0.42]} c="#8ed9f3"/>
    <mesh position={[1.45,0.75,0.35]} rotation={[0,0,0.9]}><cylinderGeometry args={[0.07,0.07,0.85,6]}/><M c="#d8cfc0"/></mesh>
    <mesh position={[1.8,0.45,0.35]} rotation={[0.4,0,0.4]}><cylinderGeometry args={[0.06,0.06,0.7,6]}/><M c="#d8cfc0"/></mesh>
    <Box p={[1.95,0.28,0.35]} size={[0.3,0.18,0.3]} c="#6b5a4e"/>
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

function Clock({u}: {u: number}) {
  const minute = -u * 1.9, hour = -0.8 - u * 0.16;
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

function Opening({u, frame}: {u: number; frame: number}) {
  return <>
    <MarsBase/><Habitat p={[-1.95,0,-3.6]} scale={0.95} yaw={0.3}/>
    <RocketLanded p={[2.1,0,-4.8]} scale={0.75}/>
    <Earth p={[2.5,4.3,-9]} s={0.6}/>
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
    <Teo frame={frame} p={[0,0,0.2]} scale={1.05} yaw={0.12} curious={0.12} face={u < 2.2 ? 'surprised' : 'smile'} point={sm((u-3)/1.2)} look={-10} roll={3}/>
  </>;
}

function Jump({u, frame}: {u: number; frame: number}) {
  const cyc = (u % 5) / 5;
  const forward = cyc < 0.5;
  const seg = forward ? cyc * 2 : (1 - cyc) * 2;
  const x0 = -2.1, x1 = 1.75, y0 = 2.24, y1 = 0.64;
  const x = mix(x0, x1, seg);
  const y = mix(y0, y1, seg) + Math.sin(Math.PI * seg) * 1.55;
  const hAbove = Math.sin(Math.PI * seg);
  const fly = sm((seg - 0.12) / 0.22) * (1 - sm((seg - 0.8) / 0.16));
  const squash = Math.max(0, 1 - Math.abs(seg - 1) * 7) * (forward ? 1 : 0) + Math.max(0, 1 - seg * 7) * (forward ? 0 : 1);
  const trailPts = Array.from({length:11},(_,i) => { const t=i/10; return [mix(x0,x1,t), mix(y0,y1,t) + Math.sin(Math.PI*t)*1.55 + 0.15, -0.4] as V; });
  return <>
    <MarsBase/><Fridge p={[-2.35,0,-0.8]}/><Sofa p={[1.8,0,0.25]} squash={clamp(squash)}/>
    <Trail points={trailPts}/>
    <mesh position={[x,0.03,0.1]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.3 + hAbove*0.5,14]}/><meshBasicMaterial color="#3a1408" transparent opacity={0.45 - hAbove*0.22} depthWrite={false}/></mesh>
    <mesh position={[x1,0.62,0.3]} scale={[1,0.4,1]}><sphereGeometry args={[0.24 + clamp(squash)*0.22,8,6]}/><meshBasicMaterial color="#e8d9b0" transparent opacity={clamp(squash)*0.55}/></mesh>
    <Teo frame={frame} p={[x,y,0]} yaw={forward ? 1.35 : -1.35} air={fly*0.85} fly={fly} shadow={false} face={fly > 0.25 ? 'panic' : 'surprised'} land={hAbove<0.2?0.45:0} curious={0.1} jump={0}/>
  </>;
}

function ClockScene({u, frame}: {u: number; frame: number}) {
  const sx = mix(-4.2, 4.2, clamp(u/10));
  const sy = 2.9 + Math.sin(clamp(u/10) * Math.PI) * 1.1;
  const cyc = u % 4.5;
  const yawn = cyc < 1 ? sm(cyc) : cyc < 3.2 ? 1 : 1 - sm((cyc - 3.2) / 1.2);
  return <>
    <MarsBase/><Habitat p={[-3.3,0,-3.6]} scale={0.8} yaw={0.35}/>
    <Clock u={u}/>
    <mesh position={[sx,sy,-6.8]}><sphereGeometry args={[0.3,9,7]}/><meshBasicMaterial color="#ffd166"/></mesh>
    <Trail points={Array.from({length:9},(_,i) => { const t=i/8; return [mix(-4.2,4.2,t), 2.9+Math.sin(t*Math.PI)*1.1, -6.9] as V; })} c="#ffe1ad"/>
    <Earth p={[-2.6,4.0,-8.5]} s={0.55}/>
    <group position={[-1.5,0,0.3]} rotation={[0,0.2,0]}>
      <Box p={[0,0.55,0]} size={[1.7,0.12,0.75]} c="#7a5238"/>
      {[[-0.7,0],[0.7,0]].map(([x,z],i) => <Box key={i} p={[x,0.27,z]} size={[0.12,0.55,0.6]} c="#5e3d29"/>)}
    </group>
    {[0,1,2].map(i => <Box key={i} p={[-2.5,0.2+i*0.17,1.1]} size={[0.85-i*0.08,0.15,0.6]} c={i===1?'#f3ead8':'#d8cfc0'} r={[0,0.2+i*0.15,0]}/>)}
    <Teo frame={frame} p={[-1.5,0,0.32]} yaw={0.45} sitting={1} yawn={yawn*0.9} face="tired" pitch={-6} curious={0.08} look={-6}/>
  </>;
}

function Storm({u, frame}: {u: number; frame: number}) {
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
    return <mesh key={i} position={[x,0.5,-3.4+i*0.55]} rotation={[0,0,-u*2+i]}><icosahedronGeometry args={[0.55+(i%3)*0.15,0]}/><meshStandardMaterial color="#a55a34" transparent opacity={0.55} flatShading roughness={1}/></mesh>;
  });
  const shiver = Math.sin(frame * 2.3) * 0.02;
  return <>
    <MarsBase storm/><Habitat p={[-3.4,0,-4.2]} scale={0.85} yaw={0.3}/>
    <Rover p={[2.4,0,-2.9]} yaw={-0.5}/>
    {dust}{streaks}{rollers}
    <mesh position={[1.15,0.8,-0.6]} rotation={[0,0,-0.35]}><cylinderGeometry args={[0.05,0.05,1.7,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[1.35,1.5,-0.6]} size={[0.7,0.4,0.04]} c="#e4573d" r={[0,0.2,-0.4+Math.sin(u*9)*0.15]}/>
    <Rock p={[-6 + (u*2.2 % 12), 0.25, 1.5]} s={0.6} c="#8a4430" r={[0,0,-u*3]}/>
    <Teo frame={frame} p={[0.15 + shiver,0,0.15]} yaw={0.2} helmet face="worried" sweat curious={0.1} look={-12} roll={5}/>
  </>;
}

function Sunset({u, frame}: {u: number; frame: number}) {
  const sunY = mix(1.95, 0.95, sm(u/10));
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[90,90]}/><M c="#7a4438"/></mesh>
    {[[-4.2,1.2,-13,3.0,2.6],[4.4,1.4,-14,3.4,3.0]].map(([x,y,z,r,h],i) => (
      <mesh key={i} position={[x,y-0.3,z]}><coneGeometry args={[r,h,9]}/><M c="#453650"/></mesh>
    ))}
    <mesh position={[1.15,sunY,-7.8]}><icosahedronGeometry args={[0.55,1]}/><meshBasicMaterial color="#2f8fff"/></mesh>
    <Earth p={[-1.35,4.4,-9]} s={0.45}/>
    <mesh position={[-2.7,3.3,-7]} scale={[1.25,0.8,0.85]}><icosahedronGeometry args={[0.4,0]}/><M c="#8a7f78"/></mesh>
    <Habitat p={[-2.8,0,-3.2]} scale={0.8} yaw={0.35}/>
    <Rock p={[2.8,0.14,0.7]} s={0.9}/>
    <Teo frame={frame} p={[-0.55,0,0.15]} yaw={0.3} curious={0.12} face={u<5.5?'smile':u<9.5?'worried':'surprised'} point={sm((u-2)/1.5)} look={14}/>
    <Teo frame={frame} variant="walkerB" p={[1.55,0,-1.2]} scale={0.7} yaw={-0.35} point={sm((u-5)/1.5)} look={-10}/>
  </>;
}

function Interior({u, frame}: {u: number; frame: number}) {
  const stars = Array.from({length:16},(_,i) => [0.6 + ((i*0.33)%1.4), 3.15 - ((i*0.47)%0.95), -2.5] as V);
  return <>
    <color attach="background" args={['#201713']}/>
    <Box p={[0,3,-2.7]} size={[13,9,0.3]} c="#d8cfc0"/>
    <Box p={[-4.4,3,0.5]} size={[0.3,9,8]} c="#cbbfa9"/>
    <Box p={[0,-0.04,2]} size={[14,0.08,14]} c="#8a6a52"/>
    <mesh position={[-0.4,0.012,1.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.5,18]}/><meshStandardMaterial color="#b8542f" flatShading roughness={1}/></mesh>
    <mesh position={[-0.4,0.02,1.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.05,18]}/><meshStandardMaterial color="#e08a4f" flatShading roughness={1}/></mesh>
    <Box p={[1.35,2.75,-2.52]} size={[1.95,1.4,0.1]} c="#101827"/>
    <Box p={[1.35,2.14,-2.5]} size={[1.95,0.22,0.11]} c="#bb5f36"/>
    {stars.map((p,i) => <mesh key={i} position={p}><sphereGeometry args={[0.022,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>)}
    <mesh position={[1.85,2.98,-2.48]}><sphereGeometry args={[0.14,9,7]}/><meshBasicMaterial color="#e4573d"/></mesh>
    <Box p={[1.35,2.72,-2.42]} size={[2.1,0.09,0.04]} c="#e5383b" r={[0,0,0.62]}/>
    <Box p={[1.35,2.72,-2.42]} size={[2.1,0.09,0.04]} c="#e5383b" r={[0,0,-0.62]}/>
    <group position={[-2.0,3.3,-2.5]} rotation={[0,0,u*2.2]}>
      <mesh><torusGeometry args={[0.5,0.05,6,18]}/><M c="#6b7a86"/></mesh>
      {[0,1,2].map(i => <Box key={i} p={[0,0,0.02]} size={[0.11,0.88,0.03]} c="#9cc8ef" r={[0,0,i*Math.PI/3]}/>)}
      <mesh position={[0,0,0.04]}><sphereGeometry args={[0.09,8,6]}/><M c="#6b7a86"/></mesh>
    </group>
    <Box p={[-2.7,1.68,-2.45]} size={[1.9,0.09,0.42]} c="#7a5238"/>
    {[0,1,2,3].map(i => <Box key={i} p={[-3.25+i*0.38,1.97,-2.45]} size={[0.26,0.5,0.3]} c={['#e4573d','#f2c14e','#3f8f6b','#2f7df6'][i]} r={[0,0,i===3?0.18:0]}/>)}
    <group position={[-1.3,0,0.78]}>
      <Box p={[0,0.64,0]} size={[0.98,0.09,0.88]} c="#7a5238"/>
      {[[-0.4,-0.35],[0.4,-0.35],[-0.4,0.35],[0.4,0.35]].map(([x,z],i) => <Box key={i} p={[x,0.31,z]} size={[0.1,0.62,0.1]} c="#5e3d29"/>)}
    </group>
    <Teo frame={frame} p={[-1.3,0,0.8]} yaw={0.55} sitting={1} curious={0.22} face="tired" pitch={-10} look={-10}/>
    <Box p={[0.45,0.8,0.1]} size={[2.6,0.12,1.05]} c="#7a5238"/>
    {[[-0.75,-0.4],[1.65,-0.4],[-0.75,0.6],[1.65,0.6]].map(([x,z],i) => <Box key={i} p={[x,0.39,z]} size={[0.12,0.78,0.12]} c="#5e3d29"/>)}
    <group position={[-0.35,0.86,0.05]} rotation={[0,0.4,0.12]}>
      <mesh position={[0,0.26,0]} castShadow><cylinderGeometry args={[0.095,0.12,0.52,8]}/><M c="#f2c14e"/></mesh>
      <mesh position={[0,0.58,0]} rotation={[0,0,0.3]}><coneGeometry args={[0.09,0.18,8]}/><M c="#e4573d"/></mesh>
    </group>
    <mesh position={[0.35,0.97,0.35]} rotation={[0,0.6,Math.PI/2]} castShadow><cylinderGeometry args={[0.09,0.11,0.48,8]}/><M c="#8ed9f3"/></mesh>
    <group position={[1.05,0.86,0.3]}>
      <mesh position={[0,0.13,0]} castShadow><cylinderGeometry args={[0.145,0.12,0.26,8]}/><M c="#e9e2d2"/></mesh>
      <mesh position={[0.06,0.34,0]} rotation={[0,0,-0.35]}><cylinderGeometry args={[0.024,0.024,0.42,6]}/><M c="#e4573d"/></mesh>
      <mesh position={[0.17,0.5,0]} rotation={[0,0,1.0]}><cylinderGeometry args={[0.024,0.024,0.26,6]}/><M c="#e4573d"/></mesh>
    </group>
    <group position={[1.55,0.86,-0.15]}>
      <mesh position={[0,0.11,0]}><cylinderGeometry args={[0.13,0.1,0.22,8]}/><M c="#b8542f"/></mesh>
      {[0,1,2].map(i => <mesh key={i} position={[(i-1)*0.09,0.26,0]} rotation={[0,0,(i-1)*0.75]}><coneGeometry args={[0.05,0.34,6]}/><M c="#5a8a4f"/></mesh>)}
    </group>
    {u > 3 && [0,1,2].map(i => <mesh key={i} position={[-1.65+i*0.15, 3.0-i*0.35, -2.2]} rotation={[0,0,-0.5]}><boxGeometry args={[0.7,0.035,0.035]}/><meshBasicMaterial color="#bfe6ff" transparent opacity={0.7}/></mesh>)}
    <mesh position={[1.62,0.82,-1.3]} castShadow><cylinderGeometry args={[0.4,0.4,1.6,12]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.5} roughness={0.25} flatShading/></mesh>
    <mesh position={[1.62,0.5,-1.3]}><cylinderGeometry args={[0.34,0.34,0.95,12]}/><meshStandardMaterial color="#4aa8dd" transparent opacity={0.75} flatShading/></mesh>
    <mesh position={[1.62,1.66,-1.3]}><cylinderGeometry args={[0.42,0.42,0.08,12]}/><M c="#6b7a86"/></mesh>
    <mesh position={[1.62,1.5,-1.9]} rotation={[Math.PI/2.6,0,0]}><cylinderGeometry args={[0.035,0.035,1.3,6]}/><M c="#6b7a86"/></mesh>
  </>;
}

function Closing({u, frame}: {u: number; frame: number}) {
  return <>
    <MarsBase/><Habitat p={[-1.35,0,-4.2]} scale={0.85} yaw={0.2}/>
    <Rover p={[0.9,0,-4.0]} yaw={-0.55}/>
    <Earth p={[2.4,4.0,-9]} s={0.55}/>
    <Teo frame={frame} p={[0,0,0.3]} yaw={0.05} curious={0.3} point={sm((u-5)/1.6)} look={-8}/>
    <Teo frame={frame} variant="walkerB" p={[-1.55,0,-0.8]} scale={0.72} yaw={0.45} point={sm((u-2.5)/1.5)} look={12}/>
  </>;
}

export function World({s, u, frame}: {s: number; u: number; frame: number}) {
  const bg = s === 3 ? '#8a4a2b' : s === 4 ? '#2d4f7d' : s === 5 ? '#201713' : '#e59a63';
  return <>
    <Camera s={s} u={u} frame={frame}/>
    <color attach="background" args={[bg]}/>
    {s === 3 && <fog attach="fog" args={['#a05a34', 7, 24]}/>}
    {s === 4 && <fog attach="fog" args={['#35557d', 12, 32]}/>}
    <ambientLight intensity={s === 5 ? 1.0 : s === 3 ? 0.72 : 0.85}/>
    <hemisphereLight args={[s === 4 ? '#bfe6ff' : '#ffe0bd', '#7a3b28', s === 5 ? 0.55 : 0.8]}/>
    <directionalLight position={[6,12,8]} intensity={s === 3 ? 1.25 : s === 4 ? 1.35 : 2.0} color={s === 4 ? '#bfe6ff' : '#ffe3b3'} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20}/>
    {s === 0 && <Opening u={u} frame={frame}/>}
    {s === 1 && <Jump u={u} frame={frame}/>}
    {s === 2 && <ClockScene u={u} frame={frame}/>}
    {s === 3 && <Storm u={u} frame={frame}/>}
    {s === 4 && <Sunset u={u} frame={frame}/>}
    {s === 5 && <Interior u={u} frame={frame}/>}
    {s === 6 && <Closing u={u} frame={frame}/>}
  </>;
}
