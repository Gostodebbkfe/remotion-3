import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WalkerModel} from './components/models/WalkerCartoon';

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
  return <>{points.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.045, 8, 6]}/><meshBasicMaterial color={c}/></mesh>)}</>;
}

function Camera({s, u, frame}: {s: number; u: number; frame: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let p: V = [0, 3.4, 11], look: V = [0, 1.3, 0];
    if (s === 0) { const q = sm((u - 2.1) / 4.4); p = [0, mix(1.62, 2.85, q), mix(2.75, 7.6, q)]; look = [0, mix(1.48, 1.05, q), 0]; }
    if (s === 1) { p = [0.15, 4.1, 13.2]; look = [0.15, 1.2, 0]; }
    if (s === 2) { p = [0, 3.3, 10.0]; look = [0, 1.35, -0.4]; }
    if (s === 3) { const sh = Math.sin(frame * 0.65) * 0.035; p = [sh, 2.7 + Math.sin(frame * 0.9) * 0.03, 9.2]; look = [0, 1.2, 0]; }
    if (s === 4) { const q = sm(u / 12); p = [mix(-0.6, 0.4, q), mix(2.9, 2.5, q), mix(10.4, 9.2, q)]; look = [0.1, 1.25, -0.5]; }
    if (s === 5) { p = [-0.1, 2.5, 10.2]; look = [-0.15, 1.2, -0.5]; }
    if (s === 6) { const q = sm(u / 13); p = [mix(0, 0.5, q), mix(3.6, 2.55, q), mix(10.0, 7.8, q)]; look = [0, 1.1, 0]; }
    camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix();
  }, [camera, s, u, frame]);
  return null;
}

function Teo({p = [0,0,0], frame, scale = 1, yaw = 0, speech = 0, look = 0, roll = 0, curious = 0.12, walk = 0, jump = 0, point = 0, pointShip = 0, air = 0, land = 0, sitting = 0, helmet = false, variant = 'heroA' as 'heroA' | 'walkerB'}: {
  p?: V; frame: number; scale?: number; yaw?: number; speech?: number; look?: number; roll?: number; curious?: number;
  walk?: number; jump?: number; point?: number; pointShip?: number; air?: number; land?: number; sitting?: number; helmet?: boolean; variant?: 'heroA' | 'walkerB';
}) {
  return <>
    <WalkerModel variant={variant} position={[p[0], p[1] + jump, p[2]]} frame={frame} scale={scale} yaw={yaw} speech={speech}
      curious={curious} headYawDeg={look} headRollDeg={roll} walkAmp={walk} walkPhase={frame * 0.14}
      pointSky={point} pointShip={pointShip} airPose={air} landingPose={land} sitting={sitting} showGroundShadow={jump < 0.02} />
    {helmet && <group position={[p[0], p[1] + 1.68 * scale, p[2]]} rotation={[0, yaw, 0]}>
      <mesh><sphereGeometry args={[0.4 * scale, 12, 8]}/><meshStandardMaterial color="#bfe9ff" transparent opacity={0.16} roughness={0.15} depthWrite={false} flatShading/></mesh>
      <mesh position={[0, -0.3 * scale, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36 * scale, 0.035 * scale, 6, 14]}/><M c="#e8e2d4"/></mesh>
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
    {[[-3,0.015,-1,3.6,1.8],[3.4,0.016,1.4,2.8,1.4],[0.5,0.014,-4.5,5,2]].map(([x,y,z,w,d], i) => (
      <mesh key={i} position={[x as number,y as number,z as number]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,7]}/><meshStandardMaterial color="#8a4430" flatShading roughness={1}/></mesh>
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
    <mesh position={[0,1.05,0]} rotation={[0,0,Math.PI/2]} castShadow receiveShadow><cylinderGeometry args={[0.88,0.88,3.1,10]}/><M c="#e9e2d2" rough={0.65}/></mesh>
    <mesh position={[-1.55,1.05,0]} scale={[0.45,1,1]} castShadow><sphereGeometry args={[0.88,10,7]}/><M c="#d8cfc0"/></mesh>
    <mesh position={[1.55,1.05,0]} scale={[0.45,1,1]} castShadow><sphereGeometry args={[0.88,10,7]}/><M c="#d8cfc0"/></mesh>
    <Box p={[-0.55,1.28,0.86]} size={[0.42,0.3,0.07]} c="#ffd166"/>
    <Box p={[0.62,1.28,0.86]} size={[0.42,0.3,0.07]} c="#ffd166"/>
    <Box p={[0,0.78,0.88]} size={[0.58,1.15,0.08]} c="#b94a35"/>
    <mesh position={[0,1.08,0.93]}><circleGeometry args={[0.13,10]}/><meshBasicMaterial color="#ffe9a8"/></mesh>
    {[-1.25,-0.45,0.45,1.25].map((x,i) => <Box key={i} p={[x,0.22,i%2?0.45:-0.35]} size={[0.16,0.45,0.16]} c="#6b5a4e"/>)}
    <mesh position={[-1.2,2.25,-0.2]} rotation={[0.7,0,-0.5]} castShadow><coneGeometry args={[0.5,0.35,10,1,true]}/><M c="#cfd6da"/></mesh>
    <mesh position={[-1.2,1.95,-0.2]} rotation={[0,0,0.35]}><cylinderGeometry args={[0.035,0.035,0.8,6]}/><M c="#6b5a4e"/></mesh>
  </group>;
}

function Earth({p, s = 1}: {p: V; s?: number}) {
  return <group position={p} scale={s}>
    <mesh><sphereGeometry args={[0.34,10,7]}/><M c="#2f7df6" rough={0.5}/></mesh>
    <mesh position={[-0.08,0.1,0.29]} scale={[0.55,0.35,0.12]}><icosahedronGeometry args={[0.18,0]}/><M c="#3fbf72"/></mesh>
    <mesh position={[0.14,-0.08,0.28]} scale={[0.45,0.3,0.12]}><icosahedronGeometry args={[0.15,0]}/><M c="#67d68a"/></mesh>
  </group>;
}

function Rocket({u}: {u: number}) {
  const bob = Math.sin(u * 1.7) * 0.12;
  return <group position={[1.75, 2.75 + bob, -5.4]} rotation={[0, -0.25, -0.55]} scale={0.82}>
    <mesh castShadow><cylinderGeometry args={[0.2,0.26,1.15,8]}/><M c="#e9e2d2" rough={0.5}/></mesh>
    <mesh position={[0,0.78,0]} castShadow><coneGeometry args={[0.2,0.45,8]}/><M c="#e4573d"/></mesh>
    <mesh position={[0,0.1,0.24]}><circleGeometry args={[0.09,10]}/><meshBasicMaterial color="#8ed9f3"/></mesh>
    {[-1,1].map((x,i) => <Box key={i} p={[x*0.26,-0.45,0]} size={[0.16,0.5,0.05]} c="#e4573d" r={[0,0,x*0.5]}/>)}
    <mesh position={[0,-0.72,0]}><coneGeometry args={[0.11,0.35,8]}/><meshBasicMaterial color="#ffb347"/></mesh>
  </group>;
}

function Rover({p = [2.9,0,-1.6], yaw = -0.4}: {p?: V; yaw?: number}) {
  return <group position={p} rotation={[0,yaw,0]}>
    <Box p={[0,0.52,0]} size={[1.35,0.42,0.78]} c="#d8cfc0"/>
    <Box p={[-0.2,0.82,0]} size={[0.75,0.22,0.55]} c="#e4573d"/>
    <mesh position={[-0.35,1.12,0]} rotation={[0,0,0.25]}><cylinderGeometry args={[0.035,0.035,0.65,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[-0.48,1.42,0]} size={[0.28,0.18,0.28]} c="#8ed9f3"/>
    {[-0.5,0,0.5].map((x,i) => [-1,1].map((sd,j) => (
      <mesh key={`${i}${j}`} position={[x,0.24,sd*0.42]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[0.24,0.24,0.13,8]}/><M c="#33302e"/></mesh>
    )))}
  </group>;
}

function Sofa({p = [1.95,0,0.25]}: {p?: V}) {
  return <group position={p}>
    <Box p={[0,0.38,0]} size={[1.9,0.5,0.95]} c="#3f8f6b"/>
    <Box p={[0,0.85,-0.42]} size={[1.9,0.95,0.24]} c="#357a5b"/>
    <Box p={[-1.0,0.66,0]} size={[0.28,0.75,0.95]} c="#2f6e50"/>
    <Box p={[1.0,0.66,0]} size={[0.28,0.75,0.95]} c="#2f6e50"/>
    <Box p={[-0.45,0.68,0.12]} size={[0.62,0.16,0.62]} c="#f2c14e"/>
    <Box p={[0.45,0.68,0.12]} size={[0.62,0.16,0.62]} c="#f08080"/>
  </group>;
}

function Clock({u}: {u: number}) {
  const minute = -u * 0.52, hour = -0.8 - u * 0.045;
  return <group position={[1.25,2.05,-2.2]} rotation={[0,-0.12,0]} scale={0.88}>
    <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[1.25,1.25,0.18,14]}/><M c="#f3ead8" rough={0.55}/></mesh>
    <mesh position={[0,0,0.11]}><circleGeometry args={[1.08,14]}/><meshBasicMaterial color="#fff8e8"/></mesh>
    {Array.from({length:12},(_,i) => { const a=i*Math.PI/6; return <mesh key={i} position={[Math.sin(a)*0.92,Math.cos(a)*0.92,0.13]} rotation={[0,0,-a]}><boxGeometry args={[0.07,0.18,0.02]}/><meshBasicMaterial color="#7a3b2e"/></mesh>; })}
    <group position={[0,0,0.16]} rotation={[0,0,hour]}><mesh position={[0,0.34,0]}><boxGeometry args={[0.11,0.68,0.03]}/><meshBasicMaterial color="#33302e"/></mesh></group>
    <group position={[0,0,0.18]} rotation={[0,0,minute]}><mesh position={[0,0.46,0]}><boxGeometry args={[0.07,0.92,0.03]}/><meshBasicMaterial color="#e4573d"/></mesh></group>
    <mesh position={[0,0,0.21]}><sphereGeometry args={[0.09,8,6]}/><meshBasicMaterial color="#e4573d"/></mesh>
    <Box p={[0,-1.45,-0.1]} size={[0.22,0.55,0.22]} c="#6b5a4e"/>
  </group>;
}

function Opening({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const trail = Array.from({length:9},(_,i) => { const t=i/8; return [mix(2.7,2.0,t), mix(3.9,2.95,t)+Math.sin(t*3)*0.12, -5.4] as V; });
  return <>
    <MarsBase/><Habitat p={[-2.0,0,-3.2]} scale={0.8} yaw={0.3}/>
    <Rocket u={u}/><Trail points={trail}/><Earth p={[2.2,3.7,-8]} s={0.75}/>
    <Rock p={[-3.8,0.18,1.6]} s={1.15} c="#7d3b26"/><Rock p={[3.9,0.14,1.4]} s={0.9}/>
    <Teo frame={frame} speech={speech} scale={1.08} curious={0.55} point={sm((u-3)/1.2)} look={-8} roll={4}/>
  </>;
}

function Jump({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const cyc = (u % 4.6) / 4.6;
  const forward = cyc < 0.5;
  const seg = forward ? cyc * 2 : (1 - cyc) * 2;
  const x = mix(-1.65, 1.2, forward ? seg : seg);
  const h = 1.65 * Math.sin(Math.PI * seg);
  const trail = Array.from({length:11},(_,i) => { const t=i/10; return [mix(-1.65,1.2,t), 0.55 + 1.5*Math.sin(Math.PI*t), -0.3] as V; });
  return <>
    <MarsBase/>
    <Sofa/><Trail points={trail}/>
    <mesh position={[x,0.025,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.55 + h*0.12,14]}/><meshBasicMaterial color="#3a1408" transparent opacity={0.42 - h*0.1} depthWrite={false}/></mesh>
    <mesh position={[-1.65,0.02,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.65,14]}/><meshBasicMaterial color="#ffd166" transparent opacity={0.35} depthWrite={false}/></mesh>
    <Teo frame={frame} speech={speech} p={[x,0,0]} jump={h} yaw={forward ? Math.PI*0.38 : -Math.PI*0.38} air={Math.sin(Math.PI*seg)*0.85} land={h < 0.3 ? 0.35 : 0} walk={h < 0.08 ? 0.4 : 0} curious={0.25}/>
  </>;
}

function ClockScene({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const sx = mix(-4.4, 4.4, clamp(u/12.5));
  const sy = 2.7 + Math.sin(clamp(u/12.5) * Math.PI) * 1.05;
  return <>
    <MarsBase/><Habitat p={[-2.9,0,-3.4]} scale={0.72} yaw={0.4}/>
    <Clock u={u}/>
    <mesh position={[sx,sy,-6.5]}><sphereGeometry args={[0.42,9,7]}/><meshBasicMaterial color="#ffd166"/></mesh>
    <Trail points={Array.from({length:9},(_,i) => { const t=i/8; return [mix(-4.4,4.4,t), 2.7+Math.sin(t*Math.PI)*1.05, -6.6] as V; })} c="#ffe1ad"/>
    <Earth p={[-2.7,3.9,-8]} s={0.65}/>
    <Teo frame={frame} speech={speech} p={[-1.3,0,0.2]} yaw={0.35} curious={0.35} point={sm((u-2)/1.4)} look={18} roll={3}/>
    {[0,1,2].map(i => <Box key={i} p={[-2.2,0.45+i*0.16,-1.5]} size={[1.05-i*0.12,0.13,0.55]} c={i===1?'#f3ead8':'#d8cfc0'} r={[0,0.15,0]}/>)}
  </>;
}

function Storm({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const dust = Array.from({length:34},(_,i) => {
    const speed = 1.15 + (i % 5) * 0.28;
    const x = -8 + ((i * 1.37 + u * speed) % 16);
    const y = 0.3 + ((i * 0.73) % 3.1);
    const z = -3.2 + ((i * 0.91) % 6.4);
    return <Rock key={i} p={[x,y,z]} s={0.12 + (i%4)*0.045} c={i%3?'#d98a52':'#b96a3a'} r={[i,i*0.4,0]}/>;
  });
  const streaks = Array.from({length:12},(_,i) => {
    const x = -7 + ((i * 1.9 + u * 3.4) % 14);
    const y = 0.7 + (i % 5) * 0.55;
    return <Box key={i} p={[x,y,-1.5+(i%4)*0.8]} size={[1.15,0.045,0.045]} c="#f2c078" r={[0,0,-0.12]}/>;
  });
  return <>
    <MarsBase storm/><Habitat p={[-2.7,0,-3.0]} scale={0.85} yaw={0.3}/>
    <Rover p={[2.1,0,-1.7]} yaw={-0.5}/>
    {dust}{streaks}
    <mesh position={[1.85,1.0,-0.9]} rotation={[0,0,-0.5]}><cylinderGeometry args={[0.045,0.045,2.0,6]}/><M c="#6b5a4e"/></mesh>
    <Box p={[2.2,1.82,-0.9]} size={[0.65,0.36,0.04]} c="#e4573d" r={[0,0.2,-0.45]}/>
    <Teo frame={frame} speech={speech} p={[0.1,0,0.25]} yaw={0.18} helmet curious={0.2} look={-12} roll={6}/>
  </>;
}

function Sunset({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const sunY = mix(2.05, 0.95, sm(u/9));
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[90,90]}/><M c="#7a4438"/></mesh>
    {[[-4,1.5,-13,2.8,2.6],[4.2,1.7,-14,3.2,3.0]].map(([x,y,z,r,h],i) => (
      <mesh key={i} position={[x,y-0.3,z]}><coneGeometry args={[r,h,9]}/><M c="#4a3650"/></mesh>
    ))}
    <mesh position={[1.15,sunY,-7.8]}><icosahedronGeometry args={[0.5,1]}/><meshBasicMaterial color="#7cc4ff"/></mesh>
    <Earth p={[-1.35,4.45,-8]} s={0.48}/>
    <mesh position={[-3.5,2.7,-6.8]} scale={[1.25,0.8,0.85]}><icosahedronGeometry args={[0.42,0]}/><M c="#8a7f78"/></mesh>
    <Habitat p={[-2.6,0,-3.2]} scale={0.68} yaw={0.4}/>
    <Rock p={[2.7,0.14,0.6]} s={0.9}/>
    <Teo frame={frame} speech={speech} p={[-0.55,0,0.15]} yaw={0.3} curious={0.3} pointShip={sm((u-3)/1.5)} look={16}/>
    <Teo frame={frame} variant="walkerB" p={[1.72,0,-1.2]} scale={0.68} yaw={-0.35} point={sm((u-6)/1.5)} look={-10}/>
  </>;
}

function Interior({u, frame, speech}: {u: number; frame: number; speech: number}) {
  const stars = Array.from({length:18},(_,i) => [0.55 + ((i*0.37)%1.5), 2.95 - ((i*0.53)%1.15), -2.26] as V);
  return <>
    <color attach="background" args={['#201713']}/>
    <Box p={[0,2.6,-2.55]} size={[12,7,0.28]} c="#d8cfc0"/>
    <Box p={[0,-0.02,2]} size={[12,0.08,13]} c="#8a6a52"/>
    <Box p={[1.25,2.55,-2.38]} size={[1.95,1.55,0.08]} c="#101827"/>
    <Box p={[1.25,1.92,-2.36]} size={[1.95,0.3,0.09]} c="#bb5f36"/>
    {stars.map((p,i) => <mesh key={i} position={p}><sphereGeometry args={[0.025,6,5]}/><meshBasicMaterial color="#ffffff"/></mesh>)}
    <mesh position={[1.85,2.78,-2.33]}><sphereGeometry args={[0.17,9,7]}/><meshBasicMaterial color="#e4573d"/></mesh>
    <group position={[-1.9,3.15,-2.36]} rotation={[0,0,u*1.8]}>
      <mesh><torusGeometry args={[0.42,0.045,6,16]}/><M c="#6b7a86"/></mesh>
      {[0,1,2].map(i => <Box key={i} p={[0,0,0.01]} size={[0.1,0.72,0.03]} c="#9cc8ef" r={[0,0,i*Math.PI/3]}/>)}
    </group>
    <Box p={[0.55,0.78,0.15]} size={[2.7,0.14,1.1]} c="#7a5238"/>
    {[[-0.65,-0.25],[1.75,-0.25],[-0.65,0.55],[1.75,0.55]].map(([x,z],i) => <Box key={i} p={[x,0.38,z]} size={[0.12,0.76,0.12]} c="#5e3d29"/>)}
    <group position={[-0.15,1.08,0.05]} rotation={[0,0.3,0.35]}>
      <mesh><cylinderGeometry args={[0.1,0.12,0.48,8]}/><M c="#f2c14e"/></mesh>
      <mesh position={[0,0.3,0]}><coneGeometry args={[0.09,0.16,8]}/><M c="#e4573d"/></mesh>
    </group>
    <group position={[0.95,0.98,0.35]}>
      <mesh><cylinderGeometry args={[0.14,0.11,0.24,8]}/><M c="#e9e2d2"/></mesh>
      <mesh position={[0.08,0.22,0]} rotation={[0,0,-0.5]}><cylinderGeometry args={[0.025,0.025,0.38,6]}/><M c="#e4573d"/></mesh>
      <mesh position={[0.2,0.36,0]} rotation={[0,0,1.05]}><cylinderGeometry args={[0.025,0.025,0.3,6]}/><M c="#e4573d"/></mesh>
    </group>
    <mesh position={[1.45,1.15,-1.3]} castShadow><cylinderGeometry args={[0.42,0.42,1.7,10]}/><meshStandardMaterial color="#7cc8f5" transparent opacity={0.62} roughness={0.25} flatShading/></mesh>
    <mesh position={[1.45,1.45,-0.87]} scale={[0.16,0.2,0.05]}><icosahedronGeometry args={[0.35,0]}/><M c="#bfe9ff"/></mesh>
    <Box p={[-1.5,0.31,0.65]} size={[0.95,0.62,0.8]} c="#3f8f6b"/>
    <Teo frame={frame} speech={speech} p={[-1.5,0.02,0.78]} yaw={0.55} sitting={1} curious={0.18} look={-8}/>
    <Box p={[-2.1,1.15,-2.2]} size={[1.7,0.12,0.4]} c="#7a5238"/>
    {[0,1,2].map(i => <Box key={i} p={[-2.55+i*0.45,1.45,-2.2]} size={[0.3,0.48,0.28]} c={['#e4573d','#f2c14e','#3f8f6b'][i]}/>)}
  </>;
}

function Closing({u, frame, speech}: {u: number; frame: number; speech: number}) {
  return <>
    <MarsBase/><Habitat p={[-1.35,0,-3.1]} scale={1} yaw={0.18}/>
    <Rover p={[1.55,0,-2.6]} yaw={-0.55}/>
    <Earth p={[3.2,4.0,-8]} s={0.65}/>
    <Teo frame={frame} speech={speech} p={[0,0,0.3]} yaw={0} curious={0.45} point={sm((u-2)/1.6)} look={-6}/>
    <Teo frame={frame} variant="walkerB" p={[-1.35,0,-0.7]} scale={0.72} yaw={0.45} point={sm((u-4)/1.5)} look={12}/>
  </>;
}

export function World({s, u, frame, speech}: {s: number; u: number; frame: number; speech: number}) {
  const bg = s === 3 ? '#8a4a2b' : s === 4 ? '#2d4f7d' : s === 5 ? '#201713' : '#e59a63';
  return <>
    <Camera s={s} u={u} frame={frame}/>
    <color attach="background" args={[bg]}/>
    {s === 3 && <fog attach="fog" args={['#a05a34', 7, 24]}/>}
    {s === 4 && <fog attach="fog" args={['#35557d', 12, 32]}/>}
    <ambientLight intensity={s === 5 ? 1.0 : s === 3 ? 0.72 : 0.85}/>
    <hemisphereLight args={[s === 4 ? '#bfe6ff' : '#ffe0bd', '#7a3b28', s === 5 ? 0.55 : 0.8]}/>
    <directionalLight position={[6,12,8]} intensity={s === 3 ? 1.25 : s === 4 ? 1.35 : 2.0} color={s === 4 ? '#bfe6ff' : '#ffe3b3'} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20}/>
    {s === 0 && <Opening u={u} frame={frame} speech={speech}/>}
    {s === 1 && <Jump u={u} frame={frame} speech={speech}/>}
    {s === 2 && <ClockScene u={u} frame={frame} speech={speech}/>}
    {s === 3 && <Storm u={u} frame={frame} speech={speech}/>}
    {s === 4 && <Sunset u={u} frame={frame} speech={speech}/>}
    {s === 5 && <Interior u={u} frame={frame} speech={speech}/>}
    {s === 6 && <Closing u={u} frame={frame} speech={speech}/>}
  </>;
}
