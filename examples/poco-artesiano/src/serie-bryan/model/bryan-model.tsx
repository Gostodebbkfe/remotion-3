import { RoundedBox } from "@react-three/drei";
import React from "react";
import { Euler, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import { ik2 } from "../../ep01-3d/math";
import type { BryanView } from "../../ep01-3d/bryan";
// DIM LOCAL — proporções cartoon da revisão artística (não usar o DIM de
// ep01-3d/bryan, que pertence às versões v1–v4 preservadas): pernas mais
// curtas, ombros levemente mais largos, braços compactos.
// Contrato: rootY de pé = hipY =0.875 (alvos de pé em MUNDO, y=0.075).
const DIM = {
  hipY: 0.875,
  hipHalf: 0.1,
  thigh: 0.4,
  shin: 0.395,
  ankleH: 0.075,
  spineY: 0.1,
  shoulderY: 0.3,
  shoulderX: 0.21,
  upper: 0.285,
  fore: 0.255,
  headR: 0.125,
};
import type { Pose } from "../../ep01-3d/poses";

// ————— BRYAN · MODELO 3D CANÔNICO (serie-bryan/3d-base) —————
// Fonte única do personagem para toda a série. Referência aprovada:
// references/bryan-approved-style.png — cabelo castanho-escuro angular,
// sobrancelhas expressivas, moletom escuro com cordões brancos,
// calça KHAKI, tênis PRETO e BRANCO. Low poly controlado, flatShading.
// Derivado da v4 (testes EP01) com os deltas da referência + canal de olhos.
// Princípios da nova direção:
//  · TODOS os materiais com flatShading (facetas visíveis = assinatura low poly)
//  · sem "boneco articulado": ombros/cotovelos/joelhos viram capuz/dobra de tecido
//    (anéis faceted na cor da roupa), nunca bolas expostas
//  · tronco em volume único cônico (hoodie) + cintura (calça) — sem caixas empilhadas
//  · cabeça em lathe faceted (18 segmentos), traços simples e expressivos
//  · cabelo em cachos chunky (toros 6×8 + icosaedros) — leitura de mecha, não de bolinhas
// Âncoras do esqueleto idênticas à v1/v2 (DIM + ombros ±0,205/0,30 na coluna),
// portanto a animação/IK/câmeras continuam válidos.

const C = {
  skin: "#e8bd97",
  skinDark: "#d0a37c",
  skinInner: "#bd8a65",
  hair: "#5b3d24",
  hairDark: "#4a331f",
  hairLight: "#6d4c2e",
  hoodie: "#282b33",
  hoodieDark: "#1e2127",
  hoodieRib: "#333944",
  jeans: "#a08557",
  jeansDark: "#7f6642",
  jeansLite: "#b59b6d",
  shoe: "#1b1c20",
  shoeSole: "#e8e9ec",
  shoeDark: "#eceef2",
  eyeWhite: "#f2efe9",
  iris: "#5f4630",
  pupil: "#17130f",
  mouth: "#6b3531",
  teeth: "#f4f1ea",
  brow: "#4a3120",
  lash: "#241a12",
};

// material flat (faceting) — assinatura da direção
const F = (color: string, rough = 0.9): React.ReactElement => (
  <meshStandardMaterial color={color} roughness={rough} flatShading />
);

// ————— perfil da cabeça (lathe com poucos segmentos → facetas) —————
const HEAD_PROFILE: Vector2[] = [
  new Vector2(0.004, -0.122),
  new Vector2(0.046, -0.118),
  new Vector2(0.076, -0.1),
  new Vector2(0.094, -0.074),
  new Vector2(0.106, -0.044),
  new Vector2(0.113, -0.012),
  new Vector2(0.117, 0.02),
  new Vector2(0.116, 0.05),
  new Vector2(0.11, 0.08),
  new Vector2(0.099, 0.106),
  new Vector2(0.079, 0.124),
  new Vector2(0.05, 0.133),
  new Vector2(0.016, 0.1365),
  new Vector2(0.001, 0.1368),
];

// ————— cachos faceted (determinísticos) —————
type Curl = { p: [number, number, number]; r: [number, number, number]; s: number; c: number };
const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t = Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
};

const CURLS: Curl[] = (() => {
  const out: Curl[] = [];
  const r = rand(20261216);
  const R = 0.128;
  const rows = [
    { phi: 0.30, n: 7 },
    { phi: 0.50, n: 10 },
    { phi: 0.70, n: 12 },
    { phi: 0.90, n: 14 },
    { phi: 1.10, n: 16 },
    { phi: 1.30, n: 18 },
    { phi: 1.46, n: 18 },
  ];
  for (const row of rows) {
    const off = r() * Math.PI * 2;
    for (let i = 0; i < row.n; i++) {
      const th = off + (i / row.n) * Math.PI * 2;
      const sx = Math.sin(row.phi) * Math.cos(th);
      const sy = Math.cos(row.phi);
      const sz = Math.sin(row.phi) * Math.sin(th);
      if (sz > 0.42 && sy < 0.62) continue; // zona do rosto
      const px = sx * R;
      const py = sy * R;
      let pz = sz * R;
      if (Math.abs(px) > 0.082 && py < 0.105) pz *= 0.3;
      out.push({
        p: [px, py, pz],
        r: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
        s: 0.8 + r() * 0.5,
        c: Math.floor(r() * 3),
      });
    }
  }
  // franja angular sobre a testa (mais cheia, com cachos maiores nas têmporas)
  for (let i = -3; i <= 3; i++) {
    const t = i / 3;
    out.push({
      p: [0.098 * t, 0.092 + 0.016 * Math.cos(t * 1.9), 0.076 - 0.030 * t * t],
      r: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
      s: 0.78 + r() * 0.34 + (Math.abs(t) > 0.6 ? 0.16 : 0),
      c: Math.floor(r() * 3),
    });
  }
  // cachos de relevo internos (profundidade da massa capilar)
  for (let i = 0; i < 22; i++) {
    const phi = 0.34 + r() * 1.02;
    const th = r() * Math.PI * 2;
    const sx = Math.sin(phi) * Math.cos(th);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(th);
    if (sz > 0.4 && sy < 0.58) continue;
    const Ri = R * 0.88;
    out.push({
      p: [sx * Ri, sy * Ri, sz * Ri],
      r: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
      s: 0.55 + r() * 0.3,
      c: Math.floor(r() * 3),
    });
  }
  return out;
})();

// aglomerados de volume (icosaedros)
const LUMPS: Curl[] = (() => {
  const out: Curl[] = [];
  const r = rand(70707);
  const R = 0.122;
  for (let i = 0; i < 19; i++) {
    const phi = 0.32 + r() * 1.05;
    const th = r() * Math.PI * 2;
    const sx = Math.sin(phi) * Math.cos(th);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(th);
    if (sz > 0.4 && sy < 0.6) continue;
    out.push({ p: [sx * R, sy * R, sz * R], r: [r() * 3, r() * 3, r() * 3], s: 0.026 + r() * 0.018, c: Math.floor(r() * 3) });
  }
  return out;
})();

const HAIR_COLORS = [C.hair, C.hairDark, C.hairLight];

// espinhos angulares (silhueta volumosa e pontuda da referência aprovada)
const TUFTS: { p: [number, number, number]; rot: [number, number, number]; s: number; c: number }[] = (() => {
  const out: { p: [number, number, number]; rot: [number, number, number]; s: number; c: number }[] = [];
  const r = rand(515151);
  const R = 0.112;
  const rows = [
    { phi: 0.4, n: 6 },
    { phi: 0.7, n: 8 },
    { phi: 1.0, n: 9 },
    { phi: 1.28, n: 9 },
    { phi: 1.46, n: 8 },
  ];
  const up = new Vector3(0, 1, 0);
  for (const row of rows) {
    const off = r() * Math.PI * 2;
    for (let i = 0; i < row.n; i++) {
      const th = off + (i / row.n) * Math.PI * 2;
      const sx = Math.sin(row.phi) * Math.cos(th);
      const sy = Math.cos(row.phi);
      const sz = Math.sin(row.phi) * Math.sin(th);
      // franja: só exclui a janela do rosto (frontal baixo, centro)
      if (sz > 0.62 && sy < 0.22 && Math.abs(sx) < 0.55) continue;
      if (Math.abs(sx * R) > 0.085 && sy < 0.14) continue;
      const dir = new Vector3(sx, sy, sz).normalize();
      const q = new Quaternion().setFromUnitVectors(up, dir);
      const e = new Euler().setFromQuaternion(q);
      e.x += (r() - 0.5) * 0.5;
      e.z += (r() - 0.5) * 0.5;
      out.push({
        p: [sx * R, sy * R, sz * R],
        rot: [e.x, e.y, e.z],
        s: 0.85 + r() * 0.85,
        c: Math.floor(r() * 3),
      });
    }
  }
  return out;
})();

// ————— rosto simples e expressivo —————
const Head: React.FC<{ p: BryanPose }> = ({ p }) => {
  const lidL = p.lidL;
  const lidR = p.lidR;
  const browY = 0.047 + p.browInner * 0.014 - p.browFurrow * 0.008;
  const browTilt = p.browInner * 0.85 + p.browOuter * 0.35 - p.browFurrow * 0.15;
  const open = p.mouthOpen;
  const wide = 1 + p.mouthWide * 0.18;
  const eyeS = 1 + p.eyeWide * 0.16;
  const frown = p.mouthFrown;

  return (
    <group>
      {/* crânio+maxilar+queixo em peça única, faceted */}
      <mesh castShadow receiveShadow scale={[1, 1, 0.96]}>
        <latheGeometry args={[HEAD_PROFILE, 18]} />
        {F(C.skin, 0.85)}
      </mesh>

      {/* orelhas chunky */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.11, -0.006, -0.006]} rotation={[0, 0, s * -0.1]}>
          <mesh scale={[0.4, 1, 0.7]} castShadow>
            <sphereGeometry args={[0.033, 7, 5]} />
            {F(C.skin, 0.85)}
          </mesh>
          <mesh position={[s * 0.011, 0.002, 0.004]} scale={[0.3, 0.7, 0.5]}>
            <sphereGeometry args={[0.02, 6, 4]} />
            {F(C.skinInner, 0.9)}
          </mesh>
        </group>
      ))}

      {/* olhos */}
      {[[-1, lidL], [1, lidR]].map(([side, lid], i) => (
        <group key={i} position={[side as number * 0.048, 0.013, 0.0735]}>
          <mesh scale={[eyeS, eyeS, 0.9]}>
            <sphereGeometry args={[0.027, 10, 7]} />
            {F(C.eyeWhite, 0.65)}
          </mesh>
          <group rotation={[(p.eyePitch ?? 0), (p.eyeYaw ?? 0), 0]}>
            <mesh position={[0, 0, 0.019]} scale={[eyeS, eyeS, 1]}>
              <sphereGeometry args={[0.0152, 8, 6]} />
              {F(C.iris, 0.6)}
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <sphereGeometry args={[0.0064, 6, 5]} />
              {F(C.pupil, 0.5)}
            </mesh>
            <mesh position={[-0.006, 0.007, 0.033]}>
              <sphereGeometry args={[0.0034, 5, 4]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
          {/* pálpebra (cap faceted) */}
          <group rotation={[(lid as number) * 2.4 - 0.9, 0, 0]}>
            <mesh scale={[1.07, 1.1, 0.95]}>
              <sphereGeometry args={[0.0308, 10, 7, 0, Math.PI * 2, 0, 1.5]} />
              <meshStandardMaterial color={C.skin} roughness={0.85} flatShading side={2} />
            </mesh>
            <mesh position={[0, 0.012, 0.030]}>
              <boxGeometry args={[0.051, 0.010, 0.010]} />
              {F(C.lash, 0.95)}
            </mesh>
          </group>
          {/* cílio: espinhas no canto superior externo (recolhem com o olho fechado) */}
          {[0, 1].map((k) => (
            <mesh
              key={k}
              position={[(side as number) * (0.02 + k * 0.007), 0.023 - k * 0.002, 0.019]}
              rotation={[0.35, 0, -(side as number) * (0.6 + k * 0.3)]}
              scale={Math.max(0, Math.min(1, (0.7 - (lid as number)) / 0.4))}
            >
              <coneGeometry args={[0.0038, 0.016, 4]} />
              {F(C.lash, 0.9)}
            </mesh>
          ))}
        </group>
      ))}

      {/* sobrancelhas: barras facetadas grossas */}
      {[[-1, browTilt], [1, browTilt]].map(([side, tilt], i) => (
        <mesh
          key={i}
          position={[
            (side as number) * 0.051 + (side as number) * p.browInner * -0.005,
            browY + p.browInner * 0.007,
            0.104,
          ]}
          rotation={[0, 0, (side as number) * (tilt as number)]}
          castShadow
        >
          <boxGeometry args={[0.05, 0.013, 0.015]} />
          {F(C.brow, 1)}
        </mesh>
      ))}
      {[[-1, browTilt], [1, browTilt]].map(([side, tilt], i) => (
        <mesh
          key={`t${i}`}
          position={[(side as number) * 0.088, browY - 0.007, 0.101]}
          rotation={[0, 0, (side as number) * ((tilt as number) + 0.5)]}
          castShadow
        >
          <boxGeometry args={[0.027, 0.010, 0.014]} />
          {F(C.brow, 1)}
        </mesh>
      ))}

      {/* nariz: pirâmide baixa (5 lados) */}
      <group position={[0, -0.02, 0.098]} rotation={[0.5, 0, 0]}>
        <mesh scale={[0.9, 1, 0.85]}>
          <coneGeometry args={[0.018, 0.04, 5]} />
          {F(C.skin, 0.85)}
        </mesh>
      </group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.013, -0.044, 0.092]} scale={[1, 0.7, 0.6]}>
          <sphereGeometry args={[0.0066, 5, 4]} />
          {F("#8a5b41", 0.95)}
        </mesh>
      ))}

      {/* boca */}
      <group position={[0, -0.074, 0.083]} rotation={[-0.1, 0, 0]}>
        <mesh scale={[0.05 * wide, Math.max(0.006, 0.054 * open), 0.024]}>
          <sphereGeometry args={[1, 10, 7]} />
          {F(C.mouth, 0.85)}
        </mesh>
        {open > 0.12 && (
          <mesh position={[0, 0.03 * open + 0.002, 0.011]} scale={[wide, Math.min(1, open * 1.5), 1]}>
            <boxGeometry args={[0.057, 0.014, 0.014]} />
            {F(C.teeth, 0.55)}
          </mesh>
        )}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.04 * wide, 0.002 - frown * 0.005 + open * 0.003, 0.004]}
            scale={[
              1.15 * Math.min(1, 0.35 + open * 2.2),
              0.55 * Math.min(1, 0.4 + open * 2.4),
              1,
            ]}
          >
            <sphereGeometry args={[0.011, 6, 5]} />
            {F(C.mouth, 0.85)}
          </mesh>
        ))}
      </group>

      {/* bochecha (rubor sutil) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.072, -0.04, 0.068]} rotation={[0, s * 0.55, 0]}>
          <circleGeometry args={[0.03, 7]} />
          <meshStandardMaterial color="#cf8575" roughness={1} flatShading transparent opacity={0.14} />
        </mesh>
      ))}
    </group>
  );
};

// ————— cabelo: cap faceted + cachos chunky —————
const HairCap: React.FC = () => {
  const geom = React.useMemo(() => {
    const g = new SphereGeometry(0.132, 16, 9, 0, Math.PI * 2, 0, 1.48);
    const pos = g.attributes.position as { count: number; getX: (i: number) => number; getY: (i: number) => number; getZ: (i: number) => number; setXYZ: (i: number, x: number, y: number, z: number) => void };
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
      const n = v.clone().normalize();
      const b = (Math.sin(v.x * 34 + 1.3) + Math.sin(v.y * 29 + 2.1) + Math.sin(v.z * 37 + 0.6)) / 3;
      v.addScaledVector(n, b * 0.019);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return <primitive object={geom} attach="geometry" />;
};

const Hair: React.FC<{ jiggle: number }> = ({ jiggle }) => (
  <group position={[0, 0.016, -0.012]} rotation={[jiggle * 0.5, 0, jiggle]}>
    <mesh castShadow scale={[1.05, 1.06, 1.05]} rotation={[-0.35, 0, 0]}>
      <HairCap />
      <meshStandardMaterial color={C.hair} roughness={1} flatShading />
    </mesh>
    {LUMPS.map((l, i) => (
      <mesh key={`l${i}`} position={l.p} rotation={l.r} scale={l.s / 0.026} castShadow>
        <icosahedronGeometry args={[0.03, 0]} />
        {F(HAIR_COLORS[l.c], 1)}
      </mesh>
    ))}
    {CURLS.map((cu, i) => (
      <mesh key={`c${i}`} position={cu.p} rotation={cu.r} scale={cu.s} castShadow>
        <torusGeometry args={[0.026, 0.015, 6, 8, Math.PI * 1.7]} />
        {F(HAIR_COLORS[cu.c], 1)}
      </mesh>
    ))}
    {TUFTS.map((t, i) => (
      <mesh key={`t${i}`} position={t.p} rotation={t.rot} scale={[t.s, t.s * (0.9 + (i % 3) * 0.25), t.s]} castShadow>
        <coneGeometry args={[0.048, 0.14, 5]} />
        {F(HAIR_COLORS[t.c], 1)}
      </mesh>
    ))}
  </group>
);

// ————— mão chunky com dedos definidos (2 segmentos) —————
const FINGERS: { x: number; l1: number; l2: number; w: number }[] = [
  { x: 0.023, l1: 0.03, l2: 0.021, w: 0.0135 },
  { x: 0.008, l1: 0.033, l2: 0.023, w: 0.014 },
  { x: -0.008, l1: 0.031, l2: 0.021, w: 0.0132 },
  { x: -0.023, l1: 0.025, l2: 0.017, w: 0.0115 },
];

const Hand: React.FC<{ side: number; grip: number }> = ({ side, grip }) => (
  <group>
    {/* palma: bloco chanfrado */}
    <RoundedBox args={[0.074, 0.086, 0.05]} radius={0.014} smoothness={1} position={[0, -0.043, 0]} castShadow>
      <meshStandardMaterial color={C.skin} roughness={0.85} flatShading />
    </RoundedBox>
    {FINGERS.map((f, i) => {
      const curl = 0.14 + grip * (1.12 + 0.12 * i);
      const fx = side * -f.x;
      return (
        <group key={i} position={[fx, -0.083, 0.012]} rotation={[0, 0, side * (i - 1.5) * 0.05]}>
          <mesh position={[0, -0.005, -0.016]}>
            <boxGeometry args={[f.w, 0.015, 0.011]} />
            {F(C.skin, 0.85)}
          </mesh>
          <group rotation={[-curl * 1.0, 0, 0]}>
            <mesh position={[0, -f.l1 / 2, 0]} castShadow>
              <boxGeometry args={[f.w, f.l1, f.w]} />
              {F(C.skin, 0.85)}
            </mesh>
            <group position={[0, -f.l1, 0]} rotation={[-curl * 1.3, 0, 0]}>
              <mesh position={[0, -f.l2 / 2, 0]} castShadow>
                <boxGeometry args={[f.w * 0.9, f.l2, f.w * 0.9]} />
                {F(C.skinDark, 0.85)}
              </mesh>
            </group>
          </group>
        </group>
      );
    })}
    {/* polegar */}
    <group position={[side * -0.038, -0.03, 0.014]} rotation={[0.25, 0, side * -0.85]}>
      <group rotation={[-(0.14 + grip * 1.0), 0, 0]}>
        <mesh position={[0, -0.016, 0]} castShadow>
          <boxGeometry args={[0.016, 0.032, 0.016]} />
          {F(C.skin, 0.85)}
        </mesh>
        <group position={[0, -0.032, 0]} rotation={[-(0.1 + grip * 0.9), 0, 0]}>
          <mesh position={[0, -0.014, 0]} castShadow>
            <boxGeometry args={[0.014, 0.028, 0.014]} />
            {F(C.skinDark, 0.85)}
          </mesh>
        </group>
      </group>
    </group>
  </group>
);

// dobra de tecido no cotovelo/joelho (substitui a bola articulada)
const Fold: React.FC<{ r: number; tube: number; color: string }> = ({ r, tube, color }) => (
  <mesh rotation={[Math.PI / 2, 0, 0]}>
    <torusGeometry args={[r, tube, 6, 9]} />
    <meshStandardMaterial color={color} roughness={1} flatShading />
  </mesh>
);

// ————— braço (manga encorpada + dobra) —————
const Arm: React.FC<{
  side: number;
  sh: [number, number, number];
  el: number;
  wr: [number, number, number];
  grip: number;
}> = ({ side, sh, el, wr, grip }) => (
  <group position={[side * DIM.shoulderX, DIM.shoulderY, 0]}>
    {/* capuz da manga (ombro) */}
    <mesh castShadow>
      <sphereGeometry args={[0.086, 8, 6]} />
      <meshStandardMaterial color={C.hoodie} roughness={1} flatShading />
    </mesh>
    <group rotation={[0, 0, sh[0]]}>
      <group rotation={[sh[1], 0, 0]}>
        {/* braço superior: cone de manga */}
        <mesh position={[0, -DIM.upper / 2 + 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.058, DIM.upper - 0.06, 7]} />
          <meshStandardMaterial color={C.hoodie} roughness={1} flatShading />
        </mesh>
        <group position={[0, -DIM.upper, 0]}>
          {/* dobra do cotovelo + prega de tecido */}
          <Fold r={0.058} tube={0.010} color={C.hoodie} />
          <mesh position={[0.028, -0.012, 0.03]} rotation={[0.4, 0, 0.5]}>
            <boxGeometry args={[0.026, 0.05, 0.012]} />
            <meshStandardMaterial color={C.hoodieDark} roughness={1} flatShading />
          </mesh>
          <group rotation={[el, 0, 0]}>
            <mesh position={[0, -DIM.fore / 2 + 0.01, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.047, DIM.fore - 0.05, 7]} />
              <meshStandardMaterial color={C.hoodie} roughness={1} flatShading />
            </mesh>
            {/* punho + mão */}
            {/* canela na MANGA (fixa no antebraço — não acompanha a torção do punho) */}
            <mesh position={[0, -DIM.fore + 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0455, 0.005, 6, 9]} />
              <meshStandardMaterial color={C.hoodieRib} roughness={1} flatShading />
            </mesh>
            <group position={[0, -DIM.fore, 0]} rotation={[wr[0], wr[1], wr[2]]}>
              <group position={[0, -0.014, 0]}>
                <Hand side={side} grip={grip} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

// ————— perna (calça encorpada + dobra) —————
const Leg: React.FC<{
  hipX: number;
  ik: { root: number; mid: number; abd: number };
  roll: number;
}> = ({ hipX, ik, roll }) => (
  <group position={[hipX, 0, 0]}>
    {/* quadril da calça */}
    <mesh castShadow>
      <sphereGeometry args={[0.088, 8, 6]} />
      <meshStandardMaterial color={C.jeans} roughness={1} flatShading />
    </mesh>
    <group rotation={[0, 0, ik.abd]}>
      <group rotation={[ik.root, 0, 0]}>
        <mesh position={[0, -DIM.thigh / 2 + 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.072, DIM.thigh - 0.05, 7]} />
          <meshStandardMaterial color={C.jeans} roughness={1} flatShading />
        </mesh>
        <mesh position={[Math.sign(hipX) * 0.077, -DIM.thigh / 2 + 0.01, 0]}>
          <boxGeometry args={[0.012, DIM.thigh - 0.12, 0.028]} />
          <meshStandardMaterial color={C.jeansLite} roughness={1} flatShading />
        </mesh>
        <group position={[0, -DIM.thigh, 0]}>
          {/* dobra do joelho */}
          <Fold r={0.065} tube={0.007} color={C.jeans} />
          <group rotation={[ik.mid, 0, 0]}>
            <mesh position={[0, -DIM.shin / 2, 0]} castShadow>
              <cylinderGeometry args={[0.067, 0.055, DIM.shin - 0.04, 7]} />
              <meshStandardMaterial color={C.jeans} roughness={1} flatShading />
            </mesh>
            <group position={[0, -DIM.shin, 0]}>
              {/* tornozelo: barra de calça (sem bola exposta) */}
              <mesh position={[0, -0.01, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.05, 0.05, 7]} />
                <meshStandardMaterial color={C.jeansDark} roughness={1} flatShading />
              </mesh>
              <group rotation={[-(ik.root + ik.mid) + roll, 0, 0]}>
                {/* sapato chunky: sola + corpo + bico */}
                <RoundedBox args={[0.115, 0.05, 0.27]} radius={0.01} smoothness={1}
                  position={[0, -0.05, 0.046]} castShadow>
                  <meshStandardMaterial color={C.shoeSole} roughness={0.8} flatShading />
                </RoundedBox>
                <RoundedBox args={[0.104, 0.072, 0.24]} radius={0.014} smoothness={1}
                  position={[0, -0.02, 0.042]} castShadow>
                  <meshStandardMaterial color={C.shoe} roughness={0.8} flatShading />
                </RoundedBox>
                <mesh position={[0, -0.03, 0.15]} scale={[0.86, 0.7, 0.55]} castShadow>
                  <icosahedronGeometry args={[0.052, 0]} />
                  <meshStandardMaterial color={C.shoe} roughness={0.8} flatShading />
                </mesh>
                {[0.02, 0.055, 0.09].map((z, i) => (
                  <mesh key={i} position={[0, 0.004 - i * 0.005, 0.02 + z]} rotation={[0.5, 0, 0]}>
                    <boxGeometry args={[0.05, 0.007, 0.016]} />
                    {F(C.shoeDark, 0.95)}
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

// ————— montagem —————
export const BryanModel: React.FC<{
  view: BryanView;
  gripL: number;
  gripR: number;
  hairJiggle: number;
}> = ({ view, gripL, gripR, hairJiggle }) => {
  const { rootPos, rootYaw, rootPitch, pose, footL, footR } = view;

  const qRoot = new Quaternion().setFromEuler(new Euler(rootPitch, rootYaw, 0, "YXZ"));
  const solveFoot = (foot: { target: Vector3 | [number, number, number] }, hipX: number) => {
    const t = foot.target as [number, number, number];
    const qInv = qRoot.clone().invert();
    const v = new Vector3(t[0], t[1], t[2])
      .sub(new Vector3(rootPos[0], rootPos[1], rootPos[2]))
      .applyQuaternion(qInv)
      .sub(new Vector3(hipX, 0, 0));
    const ik = ik2(DIM.thigh, DIM.shin, v.z, v.y, true);
    const abd = Math.atan2(v.x, Math.max(0.02, -v.y));
    return { root: ik.root, mid: ik.mid, abd: Math.max(-0.6, Math.min(0.6, abd)) };
  };

  const ikL = solveFoot(footL, DIM.hipHalf);
  const ikR = solveFoot(footR, -DIM.hipHalf);

  return (
    <group position={[rootPos[0], rootPos[1], rootPos[2]]} rotation={[rootPitch, rootYaw, 0]} rotation-order="YXZ">
      {/* cintura da calça (volume único, sem caixas empilhadas) */}
      <mesh position={[0, 0.03, 0]} scale={[1, 1, 0.78]} castShadow>
        <cylinderGeometry args={[0.168, 0.158, 0.2, 9]} />
        <meshStandardMaterial color={C.jeans} roughness={1} flatShading />
      </mesh>

      <Leg hipX={DIM.hipHalf} ik={ikL} roll={footL.roll} />
      <Leg hipX={-DIM.hipHalf} ik={ikR} roll={footR.roll} />

      {/* coluna */}
      <group position={[0, DIM.spineY, 0]} rotation={[pose.spine, pose.spineYaw, pose.spineRoll]}>
        {/* hoodie: tronco cônico único */}
        <mesh position={[0, 0.2, 0]} scale={[1, 1, 0.7]} castShadow>
          <cylinderGeometry args={[0.205, 0.17, 0.45, 9]} />
          <meshStandardMaterial color={C.hoodie} roughness={1} flatShading />
        </mesh>
        {/* barra de boloira (ribana) */}
        <mesh position={[0, -0.012, 0]} scale={[1, 1, 0.7]} castShadow>
          <cylinderGeometry args={[0.176, 0.172, 0.06, 9]} />
          <meshStandardMaterial color={C.hoodieRib} roughness={1} flatShading />
        </mesh>
        {/* costuras laterais */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.176, 0.2, 0]} scale={[1, 1, 0.7]}>
            <boxGeometry args={[0.012, 0.4, 0.024]} />
            <meshStandardMaterial color={C.hoodieDark} roughness={1} flatShading />
          </mesh>
        ))}
        {/* bolso canguru (plano chanfrado) + fenda */}
        <mesh position={[0, 0.09, 0.128]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.24, 0.13, 0.02]} />
          <meshStandardMaterial color={C.hoodieDark} roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 0.15, 0.133]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.2, 0.016, 0.018]} />
          <meshStandardMaterial color={C.hoodieRib} roughness={1} flatShading />
        </mesh>
        {/* capuz atrás do pescoço */}
        <mesh position={[0, 0.415, -0.14]} rotation={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.26, 0.16, 0.12]} />
          <meshStandardMaterial color={C.hoodieDark} roughness={1} flatShading />
        </mesh>
        {/* cordões */}
        {[-0.034, 0.034].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.3, 0.145]} rotation={[0.1, 0, 0]} castShadow>
              <cylinderGeometry args={[0.007, 0.006, 0.19, 5]} />
              {F("#eceef2", 0.95)}
            </mesh>
            <mesh position={[x, 0.2, 0.156]}>
              <icosahedronGeometry args={[0.0075, 0]} />
              {F("#8f939a", 0.7)}
            </mesh>
          </group>
        ))}

        <Arm side={1} sh={pose.shL} el={pose.elL} wr={pose.wrL} grip={gripL} />
        <Arm side={-1} sh={pose.shR} el={pose.elR} wr={pose.wrR} grip={gripR} />

        {/* pescoço curto */}
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[0.054, 0.058, 0.07, 8]} />
          {F(C.skin, 0.85)}
        </mesh>

        {/* cabeça */}
        <group position={[0, 0.47, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
          <group position={[0, 0.085, 0]} scale={1.07}>
            <Head p={pose} />
            <Hair jiggle={hairJiggle} />
          </group>
        </group>
      </group>
    </group>
  );
};

export type { BryanView };
export type BryanPose = Pose & { eyeYaw?: number; eyePitch?: number };
