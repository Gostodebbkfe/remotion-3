import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WalkerModel} from './components/models/WalkerCartoon';

// Navio Pirata: o Téo NÃO narra (voz off) — ele encena cada verso a bordo do galeão.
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
const mixHex = (a: string, b: string, t: number) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)); const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(mix(v, pb[i], t))).join(',')})`; };

function Box({p, size, c, r = [0,0,0]}: {p: V; size: V; c: string; r?: V}) {
  return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={size}/><M c={c}/></mesh>;
}

function Rope({a, b, r = 0.025, c = '#d9b77c', op = 1}: {a: V; b: V; r?: number; c?: string; op?: number}) {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(0.05, dir.length());
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]}
    quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())}>
    <cylinderGeometry args={[r, r, len, 6]}/><M c={c} op={op}/>
  </mesh>;
}

function Barrel({p, ry = 0}: {p: V; ry?: number}) {
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.475, 0]} castShadow receiveShadow><cylinderGeometry args={[0.34, 0.34, 0.95, 12]}/><M c="#8a5a33"/></mesh>
    {[0.25, 0.72].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.035, 6, 16]}/><M c="#4a3421"/></mesh>
    ))}
    <mesh position={[0, 0.97, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.05, 12]}/><M c="#a06a3c"/></mesh>
  </group>;
}

function Crate({p, ry = 0}: {p: V; ry?: number}) {
  return <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.4, 0]} size={[0.8, 0.8, 0.8]} c="#9a6b3f"/>
    <Box p={[0, 0.74, 0.41]} size={[0.8, 0.1, 0.03]} c="#7a4a21"/>
    <Box p={[0, 0.06, 0.41]} size={[0.8, 0.1, 0.03]} c="#7a4a21"/>
    <Box p={[0, 0.4, 0.41]} size={[0.95, 0.13, 0.03]} c="#7a4a21" r={[0, 0, 0.78]}/>
    <Box p={[0, 0.4, 0.41]} size={[0.95, 0.13, 0.03]} c="#7a4a21" r={[0, 0, -0.78]}/>
  </group>;
}

function Mug({p, rx = 0, rz = 0}: {p: V; rx?: number; rz?: number}) {
  return <group position={p} rotation={[rx, 0, rz]}>
    <mesh position={[0, 0.09, 0]} castShadow><cylinderGeometry args={[0.1, 0.085, 0.18, 10]}/><M c="#e9e2d2"/></mesh>
    <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.018, 6, 14]}/><M c="#b03a2e"/></mesh>
  </group>;
}

function Lantern({p, swing, hang = 1.2}: {p: V; swing: number; hang?: number}) {
  return <group position={p} rotation={[0, 0, swing]}>
    <mesh position={[0, -hang / 2, 0]}><cylinderGeometry args={[0.02, 0.02, hang, 6]}/><M c="#4a3421"/></mesh>
    <group position={[0, -hang, 0]}>
      <mesh position={[0, 0.16, 0]}><coneGeometry args={[0.15, 0.14, 8]}/><M c="#4a3421"/></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[0.17, 0.24, 0.17]}/><meshBasicMaterial color="#ffd166"/></mesh>
      <Box p={[0, -0.16, 0]} size={[0.2, 0.05, 0.2]} c="#4a3421"/>
      {[[0.095, 0.095], [-0.095, 0.095], [0.095, -0.095], [-0.095, -0.095]].map(([dx, dz], i) => (
        <Box key={i} p={[dx, 0, dz]} size={[0.03, 0.26, 0.03]} c="#4a3421"/>
      ))}
    </group>
  </group>;
}

function Sea({frame, dark = false, big = false, dim = 0}: {frame: number; dark?: boolean; big?: boolean; dim?: number}) {
  const geoRef = React.useRef<THREE.PlaneGeometry | null>(null);
  if (!geoRef.current) {
    const g = new THREE.PlaneGeometry(70, 55, 84, 64);
    g.rotateX(-Math.PI / 2);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    geoRef.current = g;
  }
  const geo = geoRef.current;
  const dimF = dark ? 1 : dim;
  const amp = (big ? 1.75 : 1) * (1 + dim * 0.7);
  const t = frame / 30;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const deep = new THREE.Color(mixHex('#0d5fae', '#0d3a5f', dimF));
  const crest = new THREE.Color(mixHex('#2f8fe8', '#1c5a8c', dimF));
  const foamC = new THREE.Color(mixHex('#eaf7ff', '#cfe4f5', dimF));
  const hor = new THREE.Color(mixHex('#7fb2dd', '#1e3049', dimF));
  const foamAmt = big ? 0.95 : 0.55 + dim * 0.3;
  const tmp = new THREE.Color();
  const hAt = (x: number, z: number) => {
    let h = Math.sin(z * 0.55 - t * 1.7 + Math.sin(x * 0.22 + t * 0.4) * 0.8) * 0.16
      + Math.sin(x * 0.35 + z * 0.75 - t * 2.4) * 0.11
      + Math.sin(x * 1.15 + z * 0.3 - t * 2.9) * 0.05
      + Math.sin(x * 2.3 - t * 4.2) * Math.sin(z * 1.9 + t * 3.3) * 0.02;
    const dx = Math.max(0, Math.abs(x) - 8), dz = Math.max(0, -5.5 - z);
    return h * amp * (0.35 + 0.65 * clamp01((dx + dz) / 3));
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = hAt(x, z);
    pos.setY(i, h);
    const hn = clamp01(0.5 + h / (0.6 * amp));
    tmp.copy(deep).lerp(crest, sm(hn));
    const foam = sm((hn - 0.74) / 0.26) * foamAmt * (1 - 0.5 * sm((-z - 10) / 25));
    tmp.lerp(foamC, foam);
    tmp.lerp(hor, sm((-z - 16) / 30) * 0.9);
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  geo.computeVertexNormals();
  return <mesh geometry={geo} position={[0, -1.62, -21.5]} receiveShadow>
    <meshStandardMaterial vertexColors roughness={0.5} metalness={0.05}/>
  </mesh>;
}

function Clouds({frame, shade = 0}: {frame: number; shade?: number}) {
  const col = mixHex('#ffffff', '#7d8ea3', shade);
  return <>{[0, 1, 2, 3].map(i => (
    <group key={i} position={[-4.5 + i * 3.1 + Math.sin(frame * 0.002 + i * 2) * 0.5, 4.6 + (i % 2) * 0.9, -10 - (i % 3) * 1.5]}>
      <mesh scale={[1.5, 0.62, 0.9]}><sphereGeometry args={[0.7, 12, 9]}/><meshStandardMaterial color={col} roughness={1} transparent opacity={0.95}/></mesh>
      <mesh position={[0.55, 0.08, 0.1]} scale={[1.1, 0.5, 0.75]}><sphereGeometry args={[0.55, 12, 9]}/><meshStandardMaterial color={col} roughness={1} transparent opacity={0.95}/></mesh>
      <mesh position={[-0.55, 0.02, -0.05]} scale={[1.1, 0.5, 0.75]}><sphereGeometry args={[0.5, 12, 9]}/><meshStandardMaterial color={col} roughness={1} transparent opacity={0.95}/></mesh>
    </group>
  ))}</>;
}

function Sun({frame}: {frame: number}) {
  return <mesh position={[-3.6 + Math.sin(frame * 0.001) * 0.1, 5.3, -10]}>
    <sphereGeometry args={[0.55, 12, 9]}/><meshBasicMaterial color="#ffd166"/>
  </mesh>;
}

function Gull({frame, phase}: {frame: number; phase: number}) {
  const a = frame * 0.009 + phase;
  const flap = 0.45 + Math.sin(frame * 0.28 + phase * 10) * 0.5;
  return <group position={[Math.cos(a) * 3.8, 6.4 + Math.sin(frame * 0.012 + phase) * 0.35, -7.5 + Math.sin(a) * 1.2]} rotation={[0, -a, 0]} scale={[0.8, 0.8, 0.8]}>
    <mesh scale={[0.7, 0.55, 1.6]}><sphereGeometry args={[0.14, 8, 6]}/><M c="#ffffff"/></mesh>
    <mesh position={[0, 0.02, -0.3]}><boxGeometry args={[0.2, 0.03, 0.22]}/><M c="#dfe9f2"/></mesh>
    <mesh position={[0, 0.03, 0.26]} rotation={[Math.PI / 2.3, 0, 0]}><coneGeometry args={[0.045, 0.16, 6]}/><M c="#f2a541"/></mesh>
    <mesh position={[0.3, 0.06, 0]} rotation={[0, 0, flap]}><boxGeometry args={[0.55, 0.03, 0.2]}/><M c="#eef3f8"/></mesh>
    <mesh position={[-0.3, 0.06, 0]} rotation={[0, 0, -flap]}><boxGeometry args={[0.55, 0.03, 0.2]}/><M c="#eef3f8"/></mesh>
  </group>;
}

function Island({p}: {p: V}) {
  return <group position={p}>
    <mesh><coneGeometry args={[1.7, 0.75, 10]}/><M c="#e8d29a"/></mesh>
    <group position={[0.2, 0.3, 0.1]} rotation={[0, 0, 0.32]}>
      <mesh position={[0, 0.85, 0]} castShadow><cylinderGeometry args={[0.09, 0.13, 1.7, 8]}/><M c="#7a4a21"/></mesh>
      {[0, 1, 2, 3, 4].map(i => (
        <Box key={i} p={[Math.cos(i * 1.26) * 0.55, 1.78 - Math.abs(Math.sin(i * 1.26)) * 0.12, Math.sin(i * 1.26) * 0.55]}
          size={[1.05, 0.05, 0.3]} c="#3f9e4d" r={[0, -i * 1.26, 0.45]}/>
      ))}
      <mesh position={[0.12, 1.62, 0.05]}><sphereGeometry args={[0.13, 8, 6]}/><M c="#5d4128"/></mesh>
      <mesh position={[-0.1, 1.58, -0.08]}><sphereGeometry args={[0.12, 8, 6]}/><M c="#5d4128"/></mesh>
    </group>
  </group>;
}

// Convés do galeão (dentro do grupo que balança): mastros, velas, cordame, barris.
function Deck({frame, flap = 0}: {frame: number; flap?: number}) {
  const rig: [V, V][] = [
    [[1.8, 6.85, -1.8], [-3.4, 1.15, -2.55]],
    [[1.8, 6.85, -1.8], [3.8, 1.15, -2.55]],
    [[-2.6, 4.4, -2.0], [1.8, 6.85, -1.8]],
    [[-2.6, 4.4, -2.0], [-3.8, 1.15, -2.55]],
    [[1.8, 6.85, -1.8], [-2.6, 4.4, -2.0]],
  ];
  return <>
    <Box p={[0, -0.08, -0.1]} size={[9, 0.16, 5.6]} c="#8a5a33"/>
    {[-3.15, -2.25, -1.35, -0.45, 0.45, 1.35, 2.25, 3.15].map((x, i) => (
      <Box key={i} p={[x, 0.005, -0.1]} size={[0.06, 0.02, 5.6]} c="#6e4525"/>
    ))}
    <Box p={[0, -0.62, 2.5]} size={[9, 1.1, 0.28]} c="#5d3a1e"/>
    {/* guarda-corpo de trás */}
    <Box p={[0, 1.06, -2.55]} size={[8.8, 0.13, 0.15]} c="#6b4a2f"/>
    <Box p={[0, 0.62, -2.55]} size={[8.8, 0.09, 0.11]} c="#7a5636"/>
    {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x, i) => (
      <Box key={i} p={[x, 0.55, -2.55]} size={[0.13, 1.1, 0.13]} c="#6b4a2f"/>
    ))}
    {/* mastro principal + vela grande */}
    <mesh position={[1.8, 3.5, -1.8]} castShadow><cylinderGeometry args={[0.09, 0.13, 7, 10]}/><M c="#6b4a2f"/></mesh>
    <mesh position={[1.8, 5.3, -1.8]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.055, 0.055, 5.6, 8]}/><M c="#6b4a2f"/></mesh>
    <group position={[1.8, 4.18, -1.88]} rotation={[0, Math.sin(frame * 0.16) * 0.12 * flap, 0]}>
      <Box p={[0, 0, 0]} size={[3.9, 2.25, 0.06]} c="#f2ead8"/>
      {[0.45, -0.35].map((y, i) => <Box key={i} p={[0, y, 0.045]} size={[3.9, 0.07, 0.02]} c="#ddd2b8"/>)}
      <Box p={[-1.55, -0.82, 0.045]} size={[0.32, 0.32, 0.02]} c="#c9a86a"/>
    </group>
    <group position={[1.8, 7.02, -1.8]} rotation={[0, Math.sin(frame * 0.2) * 0.35 * (0.4 + flap), 0]}>
      <Box p={[0.42, 0, 0]} size={[0.85, 0.34, 0.04]} c="#b03a2e"/>
      <mesh position={[0.65, 0, 0.03]}><sphereGeometry args={[0.08, 8, 6]}/><M c="#ffffff"/></mesh>
    </group>
    {/* mastro da proa */}
    <mesh position={[-2.6, 2.3, -2.0]} castShadow><cylinderGeometry args={[0.07, 0.1, 4.6, 10]}/><M c="#6b4a2f"/></mesh>
    <mesh position={[-2.6, 3.72, -2.0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.045, 0.045, 3.4, 8]}/><M c="#6b4a2f"/></mesh>
    <group position={[-2.6, 2.95, -2.07]} rotation={[0, Math.sin(frame * 0.14 + 2) * 0.1 * flap, 0]}>
      <Box p={[0, 0, 0]} size={[2.3, 1.5, 0.06]} c="#ede3cc"/>
    </group>
    {rig.map(([a, b], i) => <Rope key={i} a={a} b={b} r={0.022} c="#a8875a"/>)}
    {/* roda do leme */}
    <group position={[-3.1, 1.25, -2.25]} rotation={[0.25, 0.3, 0]}>
      <mesh><torusGeometry args={[0.42, 0.05, 8, 18]}/><M c="#7a4a21"/></mesh>
      {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((r, i) => (
        <mesh key={i} rotation={[0, 0, r]}><cylinderGeometry args={[0.025, 0.025, 1.15, 6]}/><M c="#7a4a21"/></mesh>
      ))}
    </group>
    <Barrel p={[-3.3, 0, -1.1]} ry={0.4}/>
    <Barrel p={[3.35, 0, -1.3]} ry={1.1}/>
    <Crate p={[-3.25, 0, 0.9]} ry={0.3}/>
    <Crate p={[3.3, 0, 0.7]} ry={-0.2}/>
  </>;
}

function Camera({s, u, frame}: {s: number; u: number; frame: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let p: V = [0, 2.6, 9.8], look: V = [0, 1.3, -0.3];
    if (s === 0) { const q = sm((u - 1.4) / 3.4); p = [mix(-0.85, 0, q), mix(2.05, 2.6, q), mix(3.1, 8.9, q)]; look = [mix(-1.1, 0, q), mix(1.8, 1.5, q), mix(0.35, -0.3, q)]; }
    if (s === 1) { p = [-0.15 + Math.sin(frame * 0.008) * 0.06, 2.5, 8.8]; look = [0.05, 1.5, -0.3]; }
    if (s === 2) { p = [0.25, 2.35, 8.6]; look = [0, 1.55, -0.2]; }
    if (s === 3) { p = [0.15, 2.45, 9.2]; look = [0, 1.55, -0.7]; }
    if (s === 4) { p = [-0.1, 2.45, 8.9]; look = [-0.2, 1.55, -0.4]; }
    if (s === 5) { p = [0, 2.55, 9.9]; look = [0.25, 1.5, -0.6]; }
    if (s === 6) { p = [0, 2.5, 9.5]; look = [0.1, 1.5, -0.5]; }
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
      <group position={[0, hip, 0]} rotation={[-1.45 * fly, 0, 0.1 * fly * Math.sin(frame * 0.06)]}>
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

// Chapéu preso à cabeça do Téo (mesma cadeia de transformações do capacete da Teo).
function HeadHat({p, frame, yaw, lean, pitch, look, roll, fly}: {p: V; frame: number; yaw: number; lean: number; pitch: number; look: number; roll: number; fly: number}) {
  return <group position={p} rotation={[0, yaw, lean]}>
    <group position={[0, 0.82, 0]} rotation={[-1.45 * fly, 0, 0.1 * fly * Math.sin(frame * 0.06)]}>
      <group position={[0, 0.72, 0]} rotation={[-pitch * Math.PI / 180, look * Math.PI / 180, roll * Math.PI / 180]}>
        <group position={[0, 0.5, 0]} rotation={[0, 0.15, 0.06]}>
          <mesh castShadow><cylinderGeometry args={[0.37, 0.39, 0.05, 14]}/><M c="#4a3421"/></mesh>
          <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.2, 0.22, 0.2, 10]}/><M c="#5d4128"/></mesh>
          <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.225, 0.225, 0.07, 10]}/><M c="#b03a2e"/></mesh>
          <mesh position={[0.14, 0.1, 0.16]}><sphereGeometry args={[0.05, 8, 6]}/><meshBasicMaterial color="#ffd166"/></mesh>
        </group>
      </group>
    </group>
  </group>;
}

function Zzz({p, frame, on}: {p: V; frame: number; on: number}) {
  if (on <= 0.01) return null;
  return <>{[0, 1, 2].map(i => {
    const ph = (frame * 0.005 + i / 3) % 1;
    return <mesh key={i} position={[p[0] + ph * 0.3, p[1] + ph * 0.7, p[2]]} scale={[on, on, on]}>
      <sphereGeometry args={[0.06 + ph * 0.1, 8, 6]}/><meshBasicMaterial color="#ffffff" transparent opacity={(1 - ph) * 0.95}/>
    </mesh>;
  })}</>;
}

function Intro({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const slide = line === 5 ? sm(clamp01((progress - 0.08) / 0.75)) : line > 5 ? 1 : 0;
  const bump = line === 5 ? Math.sin(clamp01((progress - 0.78) / 0.22) * Math.PI) : 0;
  const punchT = line === 5 ? sm((progress - 0.8) * 5) : 0;
  const roll = -0.03 - 0.08 * sm((lu - 4) * 1.5) - 0.1 * sm((lu - 5) * 1.5) + Math.sin(frame * 0.05) * (0.025 + 0.045 * sm((lu - 4) * 1.5));
  const teoX = -1.05 + slide * 1.6 - bump * 0.15;
  const face: Face = line === 0 ? 'surprised' : line === 3 || line === 4 ? 'worried' : line === 5 ? (progress > 0.78 ? 'angry' : 'panic') : 'smile';
  return <>
    <color attach="background" args={['#7fb2dd']}/>
    <Sun frame={frame}/>
    <Clouds frame={frame}/>
    <Sea frame={frame}/>
    <group rotation={[0, 0, roll]}>
      <Deck frame={frame} flap={0.25}/>
      <Gull frame={frame} phase={0}/>
      <Barrel p={[1.08, 0, 0.55]} ry={0.7}/>
      <Teo frame={frame} p={[teoX, 0, 0.35]} yaw={0.35} curious={line === 0 ? 0.45 : 0.14}
        face={face} point={line === 1 ? 1 : 0}
        look={line === 2 ? 34 : line === 5 ? 10 : 8} pitch={line === 2 ? 18 : line === 0 ? 2 : 6}
        inspect={line === 3 ? 1 : punchT}
        roll={punchT * Math.sin(frame * 0.85) * 7}
        lean={-roll * 0.9 - bump * 0.3 - punchT * 0.3 + Math.sin(frame * 0.07) * 0.05 + (line === 4 ? Math.sin(frame * 0.11) * 0.16 * (0.4 + 0.6 * progress) : 0)}
        squash={bump * 0.14}
        walk={line === 4 ? 0.55 * sm(progress * 2.5) * (1 - sm((progress - 0.85) * 5)) : line === 5 ? Math.sin(slide * Math.PI) * 0.5 : 0}
        air={line === 4 ? 0.95 : line === 5 ? 0.6 : 0.15}/>
    </group>
  </>;
}

function Balanco({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const roll = -(0.05 + 0.11 * sm((lu - 4) * 1.2)) + Math.sin(frame * 0.05) * (0.035 + 0.03 * sm((lu - 3) * 1.5));
  const walkT = sm((lu - 0.8) / 2.8);
  let teoX = mix(-1.15, 0.6, walkT);
  if (line === 3) teoX -= Math.sin(progress * Math.PI) * 0.25;
  if (line === 4) teoX += 0.15 * sm(progress);
  if (line === 5) teoX += 0.4 * easeIO(progress);
  const bump = line === 5 ? Math.sin(clamp01((progress - 0.8) / 0.2) * Math.PI) : 0;
  const mugX = -1.38 + Math.sin(frame * 0.033) * 0.12 * (lu < 3 ? 1 : 0.3);
  const face: Face = line === 1 ? 'surprised' : line === 5 ? (progress > 0.8 ? 'angry' : 'panic') : line >= 2 ? 'worried' : 'smile';
  return <>
    <color attach="background" args={['#7fb2dd']}/>
    <Sun frame={frame}/>
    <Clouds frame={frame}/>
    <Sea frame={frame}/>
    <group rotation={[0, 0, roll]}>
      <Deck frame={frame} flap={0.4}/>
      <Lantern p={[-0.4, 5.25, -1.75]} swing={0.55 * Math.sin(frame * 0.04)} hang={1.25}/>
      <group position={[1.3, 2.2, -1.3]} rotation={[0, 0, 0.4 * Math.sin(frame * 0.05)]}>
        <mesh position={[0, -0.375, 0]}><cylinderGeometry args={[0.02, 0.02, 0.75, 6]}/><M c="#a8875a"/></mesh>
        <mesh position={[0, -0.88, 0]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.34, 10]}/><M c="#7d94a9"/></mesh>
      </group>
      <Crate p={[-1.55, 0, 0.55]} ry={0.2}/>
      <Mug p={[mugX, 0.82, 0.55]} rz={Math.sin(frame * 0.033 + 1) * 0.18}/>
      <Crate p={[1.62, 0, 0.55]} ry={-0.15}/>
      <Teo frame={frame} p={[teoX - bump * 0.12, 0, 0.4]} yaw={0.55} curious={0.14}
        face={face}
        look={line === 1 ? 24 : line === 5 ? 16 : 6} pitch={line === 1 ? 20 : 4}
        roll={line === 3 ? Math.sin(frame * 0.55) * 7 * (1 - progress * 0.6) : 0}
        lean={-roll * 0.7 + Math.sin(frame * 0.16) * 0.16 * (lu < 3.4 ? 1 : 0.4) - sm((lu - 4) * 1.5) * 0.3 - bump * 0.32}
        squash={bump * 0.14}
        walk={0.3 + 0.55 * sm(lu * 2) * (1 - sm((lu - 3.8) * 2.5))} air={lu >= 3 ? 0.65 : 0.3}/>
    </group>
  </>;
}

function Food({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const roll = -0.04 + Math.sin(frame * 0.04) * 0.02;
  const mouth: V = [-0.99, 1.68, 0.84];
  const biteT = line === 1 ? sm((progress - 0.15) * 2.2) : lu > 1 ? 1 : 0;
  const bitePos: V = bez([-0.28, 1.18, 0.3], [-0.9, 1.55, 0.75], mouth, biteT);
  const biteShake = line === 1 && progress > 0.45 ? (progress - 0.45) * 2 : 0;
  const crackT = line === 2 ? sm(progress * 2.2) : lu > 2 ? 1 : 0;
  const settleT = sm((lu - 2.6) * 2);
  const halfA: V = [mix(mouth[0] - crackT * 0.28, -1.5, settleT), mix(mouth[1] - crackT * 0.5, 0.07, settleT), mix(mouth[2] + crackT * 0.12, 1.08, settleT)];
  const halfB: V = [mix(mouth[0] + crackT * 0.3, -0.95, settleT), mix(mouth[1] - crackT * 0.72, 0.07, settleT), mix(mouth[2] + crackT * 0.15, 1.18, settleT)];
  const forkPos: V = line === 3
    ? [mix(-0.5, 2.4, easeIO(progress)), 1.15 + Math.sin(progress * Math.PI) * 1.3 - progress * 2.4, mix(0.3, 0.55, progress)]
    : [-0.5, 1.1, 0.32];
  const ropeT = sm((lu - 4) * 3);
  const mugEsc = line === 5 ? easeIO(progress) : lu > 5 ? 1 : 0;
  const mugPos: V = lu < 5
    ? [-0.08 + Math.sin(frame * 0.04) * 0.02 + ropeT * Math.sin(frame * 0.4) * 0.03, 1.04, 0.25]
    : [mix(-0.08, 1.32, mugEsc), mix(1.04, 0.13, sm((progress - 0.35) * 1.8)) + Math.sin(clamp01(progress) * Math.PI) * 0.22 * (1 - progress), mix(0.25, 0.75, mugEsc)];
  const face: Face = line === 2 ? (progress > 0.5 ? 'worried' : 'panic') : line === 5 ? 'worried' : line === 6 ? 'tired' : line === 1 ? 'worried' : line === 3 ? 'surprised' : 'smile';
  return <>
    <color attach="background" args={['#8fc3e8']}/>
    <Sun frame={frame}/>
    <Clouds frame={frame}/>
    <Sea frame={frame}/>
    <group rotation={[0, 0, roll]}>
      <Deck frame={frame} flap={0.3}/>
      <Barrel p={[-0.5, 0, -0.1]} ry={0.3}/>
      {/* prato: porco salgado + biscoitos */}
      <mesh position={[-0.5, 1.02, 0.05]} castShadow><cylinderGeometry args={[0.36, 0.3, 0.06, 14]}/><M c="#f6f1e7"/></mesh>
      {[0, 1, 2].map(i => (
        <Box key={i} p={[-0.62 + i * 0.13, 1.1, -0.05 + (i % 2) * 0.12]} size={[0.2, 0.09, 0.15]} c="#e58aa5" r={[0, i * 0.5, 0.06]}/>
      ))}
      {[0, 1].map(i => (
        <mesh key={i} position={[-0.3 + i * 0.03, 1.07 + i * 0.05, 0.18]} castShadow><cylinderGeometry args={[0.14, 0.14, 0.045, 12]}/><M c="#d9b77c"/></mesh>
      ))}
      {/* garfo */}
      <group position={forkPos} rotation={line === 3 ? [progress * 9, progress * 5, progress * 7] : [-0.9, 0.4, 0.15]} scale={line > 3 ? [0.001, 0.001, 0.001] : [0.8, 0.8, 0.8]}>
        <Box p={[0, -0.14, 0]} size={[0.05, 0.32, 0.03]} c="#9fb2c4"/>
        <Box p={[0, 0.08, 0]} size={[0.16, 0.14, 0.03]} c="#9fb2c4"/>
        {[-0.06, -0.02, 0.02, 0.06].map((tx, i) => <Box key={i} p={[tx, 0.22, 0]} size={[0.022, 0.16, 0.025]} c="#9fb2c4"/>)}
      </group>
      {/* biscoito mordido + pedaços */}
      {lu >= 1.15 && lu < 2 && <group position={bitePos} rotation={[0.3, 0.4, Math.sin(frame * 1.3) * 0.25 * biteShake]}>
        <mesh castShadow><cylinderGeometry args={[0.15, 0.15, 0.055, 12]}/><M c="#d9b77c"/></mesh>
        <mesh position={[0.1, 0.02, 0.05]}><sphereGeometry args={[0.03, 6, 5]}/><M c="#a87f42"/></mesh>
        <mesh position={[-0.07, -0.02, -0.06]}><sphereGeometry args={[0.025, 6, 5]}/><M c="#a87f42"/></mesh>
      </group>}
      {lu >= 2 && <>
        <Box p={halfA} size={[0.2, 0.055, 0.16]} c="#d9b77c" r={[0.2, 0.4, crackT * 1.1 + settleT * 0.4]}/>
        <Box p={halfB} size={[0.2, 0.055, 0.16]} c="#d9b77c" r={[-0.15, 0.2, -crackT * 1.6 - settleT * 0.6]}/>
      </>}
      {/* caneca amarrada → foge */}
      {lu >= 4 && progress < 1 && line <= 4 && ropeT > 0.02 && <Rope a={[-0.08, 1.08, 0.25]} b={[-0.5, 0.78, 0.3]} r={0.02} op={ropeT}/>}
      {lu >= 5 && <group position={[0.28, 0, 0.6]}>
        <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0.4]}><torusGeometry args={[0.12, 0.032, 6, 14]}/><M c="#d9b77c"/></mesh>
        <mesh position={[0.02, 0.1, 0.01]} rotation={[Math.PI / 2, 0, 0.9]}><torusGeometry args={[0.1, 0.03, 6, 14]}/><M c="#c9a86a"/></mesh>
      </group>}
      <Mug p={mugPos} rz={lu >= 5 ? -mugEsc * 9 : Math.sin(frame * 0.4) * 0.12 * ropeT} rx={0.35}/>
      {line === 5 && progress > 0.15 && progress < 0.92 && [0, 1, 2, 3, 4].map(i => (
        <mesh key={i} position={[mugPos[0] - 0.16 - i * 0.09, mugPos[1] + 0.1 + Math.sin(frame * 0.3 + i) * 0.05, mugPos[2] - i * 0.03]}>
          <sphereGeometry args={[0.035, 6, 5]}/><meshBasicMaterial color="#7cc8f5"/>
        </mesh>
      ))}
      <Teo frame={frame} p={[-1.18, 0, 0.5]} yaw={0.5} curious={0.14}
        face={face} point={line === 0 ? 1 : 0}
        look={line === 3 ? 28 : line >= 4 ? 26 : 8} pitch={line === 1 ? -14 + Math.sin(frame * 1.3) * 3 * biteShake : line === 2 ? 14 : line === 3 ? 16 : line === 0 ? -12 : line >= 4 ? -12 : 2}
        inspect={line >= 1 && line <= 4 ? 1 : line === 5 ? sm((lu - 5) * 2.5) : line === 6 ? 1 : 0}
        lean={line === 4 ? -Math.sin(progress * Math.PI) * 0.22 : line === 5 ? -Math.sin(progress * Math.PI) * 0.32 : 0}
        roll={line === 3 ? Math.sin(frame * 0.5) * 7 * (1 - progress * 0.4) : 0}
        air={0.25} squash={line === 4 ? Math.sin(progress * Math.PI) * 0.16 : 0}/>
    </group>
  </>;
}

function HammockSegs({cx, cy, cz, len, wid, cols, dip = 0}: {cx: number; cy: number; cz: number; len: number; wid: number; cols: string[]; dip?: number}) {
  const n = 5;
  return <>{Array.from({length: n}, (_, i) => {
    const k = i - (n - 1) / 2;
    return <Box key={i} p={[cx + k * (len / n), cy + Math.abs(k) * Math.abs(k) * 0.045 - dip * Math.pow(1 - Math.abs(k) / 2.5, 2), cz]} size={[len / n + 0.03, 0.07, wid]} c={cols[i % cols.length]} r={[0, 0, k * 0.17]}/>;
  })}</>;
}

function Sleep({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const roll = -(0.03 + 0.02 * sm((lu - 2) * 1.2) + 0.09 * sm((lu - 4) * 1.5)) + Math.sin(frame * 0.04) * (0.03 + 0.05 * sm((lu - 4) * 1.5));
  const walkT = sm((lu - 1) * 1.8);
  const toEdge = sm((lu - 1.85) * 2.4);
  const lieAmt = sm((lu - 2.55) * 2.2);
  const sitAmt = sm((lu - 1.95) * 2.4);
  const flyAmt = lieAmt;
  const dip = 0.055 * lieAmt + 0.012 * Math.sin(frame * 0.09) * lieAmt;
  const hop = Math.sin(clamp01((lu - 1.85) / 0.8) * Math.PI) * toEdge * (1 - lieAmt);
  let teoPos: V = [mix(-1.45, -0.95, walkT), 0, mix(0.65, 0.05, walkT)];
  teoPos = [mix(teoPos[0], -0.15, toEdge), mix(teoPos[1], 0.18, toEdge) + hop * 0.16, mix(teoPos[2], 0.02, toEdge)];
  teoPos = [mix(teoPos[0], 0.05, lieAmt), mix(teoPos[1], 0.20 - dip * 0.6, lieAmt), mix(teoPos[2], -0.35, lieAmt)];
  const teoYaw = mix(mix(0.45, 0.12, toEdge), 1.52, lieAmt) + (line === 5 ? Math.sin(progress * Math.PI * 2) * 0.16 * lieAmt : 0);
  const sitPose = sitAmt * (1 - lieAmt) + lieAmt * 0.22;
  const airPose = 0.5 * sitAmt * (1 - lieAmt) + 0.38 * lieAmt;
  const onHammock = sm((lu - 2.15) * 2);
  const zzzOn = flyAmt > 0.5 ? 1 : 0;
  const face: Face = line === 3 ? 'surprised' : line >= 4 ? (line === 4 ? 'worried' : 'tired') : line === 2 ? 'tired' : line === 0 ? 'tired' : 'smile';
  return <>
    <color attach="background" args={['#0d1622']}/>
    <group rotation={[0, 0, roll]}>
      {/* camarote */}
      <Box p={[0, -0.09, -0.5]} size={[9, 0.18, 6.4]} c="#5d4128"/>
      {[-3.15, -2.25, -1.35, -0.45, 0.45, 1.35, 2.25, 3.15].map((x, i) => (
        <Box key={i} p={[x, 0.005, -0.5]} size={[0.06, 0.02, 6.4]} c="#4a3421"/>
      ))}
      <Box p={[0, 2.2, -2.95]} size={[9, 4.4, 0.2]} c="#4a3421"/>
      {[-3.15, -2.25, -1.35, -0.45, 0.45, 1.35, 2.25, 3.15].map((x, i) => (
        <Box key={i} p={[x, 2.2, -2.84]} size={[0.07, 4.4, 0.03]} c="#3c2a18"/>
      ))}
      <Box p={[0, 3.95, -0.5]} size={[9, 0.18, 6.4]} c="#3c2a18"/>
      {[-2.4, -0.9, 0.6].map((z, i) => <Box key={i} p={[0, 3.78, z]} size={[7.4, 0.18, 0.22]} c="#553a20"/>)}
      {/* escotilha com lua */}
      <group position={[0, 2.75, -2.83]}>
        <mesh><circleGeometry args={[0.62, 20]}/><meshBasicMaterial color="#0a1a30"/></mesh>
        <mesh position={[0.18, 0.15, 0.005]}><circleGeometry args={[0.2, 14]}/><meshBasicMaterial color="#f4f1de"/></mesh>
        {[[0.4, -0.25], [-0.3, 0.35], [-0.45, -0.2]].map(([sx, sy], i) => (
          <mesh key={i} position={[sx, sy, 0.006]}><circleGeometry args={[0.025, 6, 5]}/><meshBasicMaterial color="#ffffff"/></mesh>
        ))}
        <mesh position={[0, 0, 0.015]}><torusGeometry args={[0.64, 0.07, 8, 22]}/><M c="#8a6a42"/></mesh>
      </group>
      {/* redes dos outros marinheiros (fundo) */}
      {[-2.2, 2.2].map((x, i) => (
        <group key={i}>
          <HammockSegs cx={x} cy={1.12} cz={-2.25} len={2.2} wid={0.85} cols={['#33506e', '#2b435e']}/>
          <mesh position={[x + 0.2, 1.32, -2.25]} scale={[1.5, 0.55, 0.8]}><sphereGeometry args={[0.32, 10, 7]}/><M c="#3d5a7d"/></mesh>
          <mesh position={[x - 0.72, 1.44, -2.25]}><sphereGeometry args={[0.17, 10, 8]}/><M c="#f1c29b"/></mesh>
          <mesh position={[x - 0.78, 1.52, -2.25]} scale={[1, 0.62, 1]}><sphereGeometry args={[0.17, 10, 8]}/><M c="#2c221e"/></mesh>
        </group>
      ))}
      {/* postes + viga (os "dois mastros") */}
      {[-1.55, 1.55].map((x, i) => (
        <mesh key={i} position={[x, 1.9, -0.35]} castShadow><cylinderGeometry args={[0.11, 0.13, 3.8, 10]}/><M c="#6b4a2f"/></mesh>
      ))}
      <Box p={[0, 3.35, -0.35]} size={[3.5, 0.18, 0.2]} c="#6b4a2f"/>
      {/* rede principal */}
      <HammockSegs cx={0} cy={0.92} cz={-0.35} len={3.0} wid={1.0} cols={['#c96f4a', '#f2ead8', '#c96f4a', '#f2ead8', '#c96f4a']} dip={dip}/>
      {[-1, 1].map(sd => (
        <group key={sd}>
          <Rope a={[sd * 1.5, 1.16, -0.35]} b={[sd * 1.55, 1.72, -0.35]} r={0.028}/>
          <mesh position={[sd * 1.55, 1.68, -0.35]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.14, 0.035, 6, 14]}/><M c="#a8875a"/></mesh>
        </group>
      ))}
      <Lantern p={[0.85, 3.3, -1.5]} swing={0.4 * Math.sin(frame * 0.04) * (1 + sm((lu - 4) * 1.5))} hang={0.95}/>
      <Barrel p={[2.5, 0, -1.6]} ry={0.5}/>
      <Crate p={[-2.55, 0, -1.2]} ry={0.4}/>
      <Zzz p={[-0.95, 1.5, -0.35]} frame={frame} on={zzzOn}/>
      <Teo frame={frame} p={teoPos} yaw={teoYaw} curious={0.14}
        face={face} point={line === 0 ? 1 : 0}
        look={line === 3 ? Math.sin(frame * 0.35) * 28 : line <= 1 ? 14 : 0}
        pitch={line <= 1 ? -10 : 4}
        yawn={line === 0 ? sm((progress - 0.45) * 6) * (1 - sm((progress - 0.78) * 6)) : 0}
        inspect={line === 1 ? sm(progress * 3) * (1 - sm((progress - 0.7) * 3)) : 0}
        walk={line === 1 ? 0.5 * sm(progress * 2.5) * (1 - sm((progress - 0.8) * 4)) : 0}
        fly={flyAmt} sitting={sitPose} air={airPose}
        lean={Math.sin(frame * 0.05) * 0.05 * onHammock * (1 - lieAmt) + Math.sin(frame * 0.04) * 0.1 * lieAmt + (line === 5 ? Math.sin(frame * 0.3) * 0.06 * lieAmt : 0)}/>
    </group>
  </>;
}

function Bath({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const roll = -0.05 + Math.sin(frame * 0.04) * 0.03;
  const darkT = sm((lu - 5) * 1.1);
  const yawBath = mix(0.4, -0.45, sm((lu - 1) * 2) * (1 - sm((lu - 1.9) * 2)));
  const tipT = sm((lu - 3.9) * 2);
  const bucketSwing = 0.32 * Math.sin(frame * 0.038) + tipT * 0.5;
  const scrubbing = lu >= 2 && lu < 4.2;
  const spongeBase: V = [-0.62, 1.58, 0.88];
  const spongePos: V = scrubbing
    ? [spongeBase[0] + Math.sin(frame * 0.32) * 0.1, spongeBase[1] + Math.cos(frame * 0.32) * 0.05 - (lu >= 4 ? sm((lu - 4) * 2) * 0.42 : 0), spongeBase[2]]
    : [-0.45, 1.2, 0.85];
  const spongeScale = lu < 1.9 ? Math.max(0.001, sm((lu - 1.9) * 4)) : lu > 4.6 ? Math.max(0.001, 1 - sm((lu - 4.6) * 3)) : 1;
  const foamAmt = Math.max(0.001, sm((lu - 2) * 2.5) * (1 - sm((lu - 4.2) * 2) * 0.7) * (1 - sm((lu - 5) * 3)));
  const yawR = 0.4;
  const foamAt = (dx: number, dy: number, dz: number): V => {
    const wx = dx * Math.cos(yawR) + dz * Math.sin(yawR);
    const wz = -dx * Math.sin(yawR) + dz * Math.cos(yawR);
    return [-0.55 + wx, dy, 0.55 + wz];
  };
  const headC = foamAt(0, 1.95, 0.22);
  const starT = line === 6 ? sm((lu - 6.05) * 4) : 0;
  const face: Face = line === 0 ? 'worried' : line === 5 ? (progress > 0.5 ? 'smile' : 'worried') : line === 6 ? 'smile' : lu >= 2 && lu < 3 ? 'worried' : 'smile';
  return <>
    <color attach="background" args={[mixHex('#8fc3e8', '#31465f', darkT)]}/>
    {darkT < 0.98 && <Sun frame={frame}/>}
    <Clouds frame={frame} shade={darkT}/>
    {darkT > 0.03 && [[-2.5, 4.9, -7], [0.5, 5.35, -8], [3, 4.8, -7]].map(([cx, cy, cz], i) => (
      <mesh key={i} position={[cx, cy, cz]} scale={[darkT * 2.2, darkT * 0.8, darkT * 1.2]}>
        <sphereGeometry args={[0.8, 12, 9]}/><meshStandardMaterial color="#54687f" roughness={1} transparent opacity={0.95}/>
      </mesh>
    ))}
    <Sea frame={frame} dim={darkT}/>
    <group rotation={[0, 0, roll]}>
      <Deck frame={frame} flap={0.35 + darkT * 0.4}/>
      <Barrel p={[-1.45, 0, -0.9]} ry={0.5}/>
      {/* balde pendurado */}
      <group position={[-1.55, 3.72, -2.0]} rotation={[0, 0, bucketSwing]}>
        <mesh position={[0, -0.85, 0]}><cylinderGeometry args={[0.025, 0.025, 1.7, 6]}/><M c="#a8875a"/></mesh>
        <group position={[0, -1.78, 0]}>
          <mesh castShadow><cylinderGeometry args={[0.27, 0.2, 0.44, 12]}/><M c="#7d94a9"/></mesh>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.23, 0.23, 0.04, 12]}/><M c="#4aa8dd" rough={0.4}/></mesh>
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.025, 6, 16]}/><M c="#5d7186"/></mesh>
        </group>
      </group>
      {line === 4 && [0, 1, 2, 3, 4].map(i => {
        const ph = (frame * 0.03 + i / 5) % 1;
        return <mesh key={i} position={[-0.85 + ph * 0.35, 1.95 - ph * 0.85 - ph * ph * 0.3, -0.95 + ph * 1.15]} scale={[1 - ph * 0.4, 1 - ph * 0.4, 1 - ph * 0.4]}>
          <sphereGeometry args={[0.05, 7, 6]}/><meshBasicMaterial color="#7cc8f5"/>
        </mesh>;
      })}
      {/* esponja + espuma */}
      <group position={spongePos} rotation={[0.2, 0.3, Math.sin(frame * 0.32) * 0.5]} scale={[spongeScale, spongeScale, spongeScale]}>
        <Box p={[0, 0, 0]} size={[0.24, 0.15, 0.11]} c="#ffd166"/>
      </group>
      {foamAmt > 0.02 && [[-0.16, 1.9, 0.24], [-0.02, 1.99, 0.26], [0.13, 1.92, 0.24], [0.03, 1.84, 0.27]].map(([dx, dy, dz], i) => (
        <mesh key={i} position={foamAt(dx, dy, dz)} scale={[foamAmt, foamAmt, foamAmt]}>
          <sphereGeometry args={[0.075 + (i % 2) * 0.02, 8, 6]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.95}/>
        </mesh>
      ))}
      {line === 5 && progress < 0.85 && [0, 1, 2, 3, 4, 5].map(i => {
        const ph = (frame * 0.028 + i / 6) % 1;
        const ang = i * 1.05;
        return <mesh key={i} position={[headC[0] + Math.cos(ang) * ph * 0.55, headC[1] + ph * 0.3 - ph * ph * 0.5, headC[2] + Math.sin(ang) * ph * 0.55]} scale={[1 - ph * 0.5, 1 - ph * 0.5, 1 - ph * 0.5]}>
          <sphereGeometry args={[0.04, 7, 6]}/><meshBasicMaterial color="#bfe9ff"/>
        </mesh>;
      })}
      <Teo frame={frame} p={[-0.55, 0, 0.55]} yaw={yawBath} curious={0.14}
        face={face}
        look={line === 1 ? -18 : 6} pitch={line === 1 ? 14 : scrubbing ? -8 + Math.sin(frame * 0.32) * 3 : -2}
        roll={line === 0 ? Math.sin(frame * 0.5) * 7 * (1 - progress * 0.5) : line === 5 ? Math.sin(frame * 0.9) * 8 * (1 - progress) : 0}
        inspect={scrubbing || line === 6 ? 1 : 0}
        jump={line === 6 ? Math.sin(Math.min(1, progress * 1.5) * Math.PI) * 0.16 : 0}/>
      {starT > 0.01 && [-0.35, -0.02, 0.32].map((dx, i) => {
        const ss = Math.max(0.001, starT) * (1 + 0.15 * Math.sin(frame * 0.3 + i * 1.3));
        return <mesh key={i} position={[-0.55 + dx + 0.35, 2.72 - Math.abs(dx) * 0.3, 0.85]} rotation={[frame * 0.04, frame * 0.06, 0]} scale={[ss, ss, ss]}>
          <octahedronGeometry args={[0.09, 0]}/><meshBasicMaterial color="#ffd166"/>
        </mesh>;
      })}
    </group>
  </>;
}

function Storm({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const stormAmt = sm((lu - 0.3) * 0.9);
  const roll = -(0.08 + 0.14 * sm((lu - 1) * 1.2)) + Math.sin(frame * 0.04) * (0.04 + 0.07 * sm((lu - 1) * 1.2));
  const toMast = sm((lu - 1) * 1.6);
  const teoPos: V = [mix(-1.2, 1.05, toMast), 0, mix(0.5, -1.12, toMast)];
  const tieT = sm((lu - 3) * 3);
  const waveAmt = sm((lu - 1.75) * 2) * (1 - sm((lu - 2.75) * 1.8));
  const hatT = sm((lu - 4.55) * 2.2);
  const teoYaw = 0.6;
  const teoLean = Math.sin(frame * 0.045) * 0.16 * stormAmt + (line === 2 ? -Math.sin(progress * Math.PI) * 0.3 : 0) - 0.22 * sm((lu - 3.8) * 2.5);
  const teoPitch = line === 0 ? 18 : line === 2 ? 8 : -4;
  const teoLook = line === 0 ? -18 + Math.sin(frame * 0.05) * 8 : line === 2 ? 30 : 4;
  const headApprox: V = [teoPos[0] + 0.12, 2.0, teoPos[2] + 0.18];
  const hatPos: V = bez(headApprox, [1.8, 2.8, -0.5], [teoPos[0] + 0.3, 2.24, teoPos[2] + 0.26], hatT);
  const landT = sm((lu - 0.1) * 1.4);
  const hatFlyPos: V = bez([3.2, 3.8, -0.4], [2.3, 3.1, -1.1], headApprox, landT);
  const freeHat = (pos: V, spin: number) => (
    <group position={pos} rotation={[0.3 * Math.sin(frame * 0.3), spin + 0.4, spin * 0.6 + Math.sin(frame * 0.4) * 0.2]}>
      <mesh castShadow><cylinderGeometry args={[0.37, 0.39, 0.05, 14]}/><M c="#4a3421"/></mesh>
      <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.2, 0.22, 0.2, 10]}/><M c="#5d4128"/></mesh>
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.225, 0.225, 0.07, 10]}/><M c="#b03a2e"/></mesh>
    </group>
  );
  const face: Face = line === 0 ? 'worried' : line === 5 ? (progress > 0.65 ? 'smile' : 'angry') : line === 4 ? 'angry' : line >= 1 && line <= 2 ? 'panic' : 'worried';
  return <>
    <color attach="background" args={[mixHex('#31465f', '#131e2c', stormAmt)]}/>
    <Sea frame={frame} dark big/>
    {/* chuva (fora do balanço do navio) */}
    {stormAmt > 0.02 && Array.from({length: 36}, (_, i) => (
      <mesh key={i} position={[-3 + ((i * 0.37) % 6), 4.4 - ((frame * 0.45 + i * 0.83) % 4.8), -2.5 + ((i * 0.61) % 4)]}
        rotation={[0, 0, 0.28]}>
        <boxGeometry args={[0.018, 0.5, 0.018]}/><meshBasicMaterial color="#bfe3ff" transparent opacity={0.55 * stormAmt}/>
      </mesh>
    ))}
    <group rotation={[0.045 * Math.sin(frame * 0.031) * stormAmt, 0, roll]}>
      <Deck frame={frame} flap={1}/>
      {/* onda gigante */}
      {waveAmt > 0.02 && <group position={[1.35, 0.05 - (1 - waveAmt) * 1.9, mix(-5.4, -3.0, waveAmt)]} rotation={[0.25 + Math.sin(frame * 0.037) * 0.05, 0.3, -0.5 + Math.sin(frame * 0.05) * 0.07]} scale={[1.35 + Math.sin(frame * 0.07) * 0.05, waveAmt * 1.12, 1.1]}>
        <mesh><coneGeometry args={[1.3, 4.6, 8]}/><M c="#1d6fc0" rough={0.45}/></mesh>
        <mesh position={[0.3, 1.5, 0.4]} rotation={[0.95, 0, 0.35]} scale={[0.8, 1.15, 0.8]}><coneGeometry args={[0.85, 2.6, 8]}/><M c="#2b84e8" rough={0.45}/></mesh>
        {[0, 1, 2].map(i => (
          <mesh key={i} position={[-0.4 + i * 0.4, 1.95 + Math.sin(frame * 0.18 + i * 2.1) * 0.09, 0.15]} scale={[0.65 + Math.sin(frame * 0.15 + i * 1.7) * 0.08, 0.3, 0.65]}><sphereGeometry args={[0.45, 8, 6]}/><M c="#eaf6ff"/></mesh>
        ))}
        {[0, 1, 2, 3, 4].map(i => (
          <mesh key={`b${i}`} position={[-1 + i * 0.5, -2.0 + Math.sin(frame * 0.22 + i * 1.3) * 0.07, 0.55]} scale={[0.55, 0.22, 0.4]}><sphereGeometry args={[0.4, 7, 6]}/><M c="#dff2ff"/></mesh>
        ))}
      </group>}
      {line === 2 && waveAmt > 0.05 && [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const ph = (frame * 0.02 + i / 8) % 1;
        return <mesh key={i} position={[2.1 - ph * 0.8, 1.0 + ph * 1.4, -1.7 + (i % 3) * 0.3]} scale={[1 - ph * 0.4, 1 - ph * 0.4, 1 - ph * 0.4]}>
          <sphereGeometry args={[0.055, 7, 6]}/><meshBasicMaterial color="#dff4ff"/>
        </mesh>;
      })}
      {/* cordas ao mastro */}
      {tieT > 0.02 && <>
        <Rope a={[1.72, 1.52, -1.66]} b={[teoPos[0] - 0.26, 0.95, teoPos[2] + 0.3]} r={0.042} c="#e8cf9a" op={tieT}/>
        <Rope a={[1.72, 1.52, -1.66]} b={[teoPos[0] + 0.28, 0.95, teoPos[2] + 0.3]} r={0.042} c="#e8cf9a" op={tieT}/>
      </>}
      <Teo frame={frame} p={teoPos} yaw={teoYaw} curious={0.14}
        face={face} point={line === 5 ? 1 : 0}
        look={teoLook} pitch={teoPitch}
        lean={teoLean}
        inspect={line === 4 ? sm((lu - 4) * 2) * (1 - sm((lu - 4.7) * 3)) : 0}
        walk={line === 1 ? 0.65 * sm(progress * 2.5) * (1 - sm((progress - 0.85) * 4)) : 0}
        air={line === 5 ? 0.7 : line === 1 ? 0.6 : 0.35}/>
      {/* chapéu: na cabeça até voar; depois seguro em cima */}
      {lu < 1.25 && landT < 1 ? freeHat(hatFlyPos, (1 - landT) * frame * 0.06)
        : lu < 4.55 ? <HeadHat p={[teoPos[0], teoPos[1], teoPos[2]]} frame={frame} yaw={teoYaw} lean={teoLean} pitch={teoPitch} look={teoLook} roll={0} fly={0}/>
        : freeHat(hatPos, (1 - hatT) * frame * 0.04)}
    </group>
  </>;
}

function Treasure({frame, line, progress}: {frame: number; line: number; progress: number}) {
  const lu = line + progress;
  const roll = -0.035 + Math.sin(frame * 0.04) * 0.018 - 0.05 * sm((lu - 6) * 3);
  const toBarrel = sm((lu - 1) * 1.8);
  const toPile = sm((lu - 2) * 1.6);
  const toFront = sm((lu - 3) * 2);
  let teoPos: V = [mix(-1.25, -0.85, toBarrel), 0, mix(0.45, 0.3, toBarrel)];
  teoPos = [mix(teoPos[0], 0.45, toPile), teoPos[1], mix(teoPos[2], 0.85, toPile)];
  teoPos = [mix(teoPos[0], -0.3, toFront), teoPos[1], mix(teoPos[2], 0.5, toFront)];
  const digT = line === 2 ? 1 : 0;
  const chestT = sm((lu - 2.45) * 3);
  const openT = sm((lu - 2.65) * 2.5);
  const sandT = sm((lu - 1.9) * 2);
  const cloudT = sm((lu - 6) * 3) * (1 - sm((lu - 6.7) * 2));
  const face: Face = line === 6 ? 'smile' : line === 2 ? (progress > 0.6 ? 'smile' : 'worried') : line === 0 ? 'surprised' : 'smile';
  return <>
    <color attach="background" args={['#7fb2dd']}/>
    <Sun frame={frame}/>
    <Clouds frame={frame}/>
    <Sea frame={frame}/>
    <Island p={[2.35, -1.45, -7]}/>
    <Gull frame={frame} phase={2.5}/>
    <group rotation={[0, 0, roll]}>
      <Deck frame={frame} flap={0.3}/>
      <Barrel p={[-0.3, 0, -0.4]} ry={0.2}/>
      {/* mapa com X */}
      <group position={[-0.3, 1.0, -0.4]} rotation={[0, 0.15, 0]}>
        <Box p={[0, 0, 0]} size={[1.05, 0.035, 0.7]} c="#f3ead8"/>
        {[0, 1, 2, 3, 4].map(i => (
          <mesh key={i} position={[-0.38 + i * 0.14, 0.025, 0.18 - Math.sin(i * 0.9) * 0.22]}><sphereGeometry args={[0.022, 6, 5]}/><M c="#6b5a44"/></mesh>
        ))}
        <Box p={[0.3, 0.025, -0.05]} size={[0.36, 0.02, 0.07]} c="#c0392b" r={[0, 0.7, 0]}/>
        <Box p={[0.3, 0.025, -0.05]} size={[0.36, 0.02, 0.07]} c="#c0392b" r={[0, -0.7, 0]}/>
      </group>
      {/* pá: encostada → cavando */}
      <group position={digT ? [1.08, 0.3 - Math.abs(Math.sin(frame * 0.3)) * 0.14, 0.68] : [0.62, 0.02, -0.3]}
        rotation={digT ? [-0.3, 0, 0.62 + Math.sin(frame * 0.3) * 0.22] : [0.12, 0, 0.85]}>
        <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.032, 0.032, 0.82, 8]}/><M c="#9a6b3f"/></mesh>
        <Box p={[0, 0.1, 0]} size={[0.24, 0.3, 0.045]} c="#9fb2c4" r={[0.3, 0, 0]}/>
        <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.09, 0.025, 6, 12]}/><M c="#7a4a21"/></mesh>
      </group>
      {/* monte de areia + partículas de terra */}
      {sandT > 0.02 && <group position={[1.18, 0, 0.6]} scale={[sandT, sandT, sandT]}>
        <mesh position={[0, 0.21, 0]} castShadow><coneGeometry args={[0.5, 0.42, 12]}/><M c="#e0c48a"/></mesh>
      </group>}
      {digT === 1 && progress < 0.92 && [0, 1, 2, 3, 4, 5].map(i => {
        const ph = (frame * 0.025 + i / 6) % 1;
        return <mesh key={i} position={[1.1 + Math.sin(i * 2.1) * ph * 0.4, 0.25 + Math.sin(ph * Math.PI) * 0.45, 0.55 + Math.cos(i * 2.1) * ph * 0.4]}>
          <sphereGeometry args={[0.04, 6, 5]}/><M c="#a87f42"/>
        </mesh>;
      })}
      {/* baú */}
      {chestT > 0.02 && <group position={[1.18, 0.14 - (1 - chestT) * 0.25, 0.62]} rotation={[0, -0.4, 0]} scale={[chestT, chestT, chestT]}>
        <Box p={[0, 0.22, 0]} size={[0.85, 0.45, 0.55]} c="#7a4a21"/>
        {[-0.25, 0.25].map((x, i) => <Box key={i} p={[x, 0.22, 0.29]} size={[0.09, 0.45, 0.02]} c="#4a3421"/>)}
        <group position={[0, 0.45, -0.27]} rotation={[-1.85 * openT, 0, 0]}>
          <Box p={[0, 0.13, 0.27]} size={[0.85, 0.28, 0.55]} c="#8a5a33"/>
        </group>
        {[0, 1, 2, 3].map(i => (
          <mesh key={i} position={[-0.25 + i * 0.17, 0.48, (i % 2) * 0.16 - 0.08]} scale={[openT, openT, openT]}>
            <icosahedronGeometry args={[0.11, 0]}/><meshBasicMaterial color="#ffd166"/>
          </mesh>
        ))}
        <Box p={[0, 0.3, 0.3]} size={[0.14, 0.18, 0.05]} c="#ffd166"/>
      </group>}
      {line === 3 && [0, 1, 2].map(i => {
        const ss = Math.max(0.001, (0.6 + 0.4 * Math.sin(frame * 0.2 + i * 2.1)) * sm((lu - 2.9) * 3));
        return <mesh key={i} position={[0.95 + i * 0.25, 1.05 + (i % 2) * 0.25, 0.7]} rotation={[frame * 0.04, frame * 0.05, 0]} scale={[ss, ss, ss]}>
          <octahedronGeometry args={[0.08, 0]}/><meshBasicMaterial color="#ffd166"/>
        </mesh>;
      })}
      {/* nuvemzinha de garoa final */}
      {cloudT > 0.02 && <group position={[1.45, 3.55, -1.4]}>
        {[0, 1, 2].map(i => (
          <mesh key={i} position={[-0.5 + i * 0.5, (i % 2) * 0.15, 0]} scale={[1.3, 0.7, 0.9]}>
            <icosahedronGeometry args={[0.45, 0]}/><M c="#8fa3b8" op={cloudT}/>
          </mesh>
        ))}
        {Array.from({length: 8}, (_, i) => (
          <mesh key={i} position={[-0.7 + i * 0.2, -0.6 - ((frame * 0.3 + i * 0.4) % 1.2), 0.1]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.016, 0.3, 0.016]}/><meshBasicMaterial color="#bfe3ff" transparent opacity={0.6 * cloudT}/>
          </mesh>
        ))}
      </group>}
      <Teo frame={frame} p={teoPos} yaw={line === 3 ? 0.1 : line === 0 ? 0.85 : line === 1 ? 0.4 : 0.35} curious={line === 3 ? 0.5 : 0.25}
        face={face}
        point={line === 0 ? 1 : 0}
        look={line === 0 ? 0 : line === 1 ? -8 : 6} pitch={line === 0 ? 12 : line === 1 ? -18 : line === 2 ? -14 : line === 3 ? -6 : line === 5 ? -20 : 4}
        inspect={line === 1 || line === 3 ? 1 : 0}
        roll={line === 4 ? Math.sin(frame * 0.5) * 6 * (1 - progress * 0.5) : 0}
        jump={line === 6 && progress > 0.45 && progress < 0.9 ? Math.sin((progress - 0.45) / 0.45 * Math.PI) * 0.13 : 0}
        squash={line === 2 ? Math.abs(Math.sin(frame * 0.3)) * 0.12 : 0}
        lean={line === 2 ? Math.sin(frame * 0.3) * 0.14 : line === 6 ? Math.sin(frame * 0.09) * 0.12 : 0}
        walk={digT ? 0.3 : 0.5 * sm(lu * 1.8) * (1 - sm((lu - 1.8) * 3))}
        air={line === 4 ? 0.85 : line === 6 ? 0.5 : 0.2} fly={line === 5 ? 0.3 : 0}/>
    </group>
  </>;
}

export function World({s, u, frame, line, progress, lineU}: {s: number; u: number; frame: number; line: number; progress: number; lineU: number}) {
  return <>
    <ambientLight intensity={0.95}/>
    <directionalLight position={[4,8,6]} intensity={1.7} castShadow shadow-mapSize={[1024,1024]}/>
    <directionalLight position={[-6,4,3]} intensity={0.5}/>
    <Camera s={s} u={u} frame={frame}/>
    {s === 0 && <Intro frame={frame} line={line} progress={progress}/>}
    {s === 1 && <Balanco frame={frame} line={line} progress={progress}/>}
    {s === 2 && <Food frame={frame} line={line} progress={progress}/>}
    {s === 3 && <Sleep frame={frame} line={line} progress={progress}/>}
    {s === 4 && <Bath frame={frame} line={line} progress={progress}/>}
    {s === 5 && <Storm frame={frame} line={line} progress={progress}/>}
    {s === 6 && <Treasure frame={frame} line={line} progress={progress}/>}
  </>;
}
