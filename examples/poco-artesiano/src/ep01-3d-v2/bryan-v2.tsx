import { RoundedBox } from "@react-three/drei";
import React from "react";
import { Euler, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import { ik2 } from "../ep01-3d/math";
import type { BryanView } from "../ep01-3d/bryan";
import { DIM } from "../ep01-3d/bryan";
import type { Pose } from "../ep01-3d/poses";
import { fabricTexture } from "./textures";

// ————— Bryan v2 —————
// Anatomia integrada: cabeça em LatheGeometry (crânio+maxilar+queixo sem costura),
// cabelo coeso (capa deslocada + cachos em anel), mãos com dedos individuais,
// tronco em volumes sobrepostos (busto/abdômen/pelvis) e articulações esféricas.
// Âncoras do esqueleto idênticas à v1 (DIM + ombros em ±0,205 / 0,30 na coluna).

const C = {
  skin: "#e3b58d",
  skinDark: "#c9986f",
  skinInner: "#b37f5c",
  hair: "#5b3d24",
  hairDark: "#57402a",
  hairLight: "#6d4c2e",
  hoodie: "#2c3037",
  hoodieDark: "#22262c",
  jeans: "#39414f",
  jeansDark: "#2f3644",
  shoe: "#d8d9d4",
  shoeSole: "#9fa3a8",
  shoeDark: "#43474d",
  eyeWhite: "#f2efe9",
  iris: "#5f4630",
  pupil: "#17130f",
  mouth: "#6b3531",
  teeth: "#f4f1ea",
  tongue: "#b56b66",
  brow: "#4a3120",
  lash: "#241a12",
};

const std = (color: string, rough = 0.8): React.ReactElement => (
  <meshStandardMaterial color={color} roughness={rough} />
);

const fabricMap = fabricTexture();

// ————— perfil da cabeça (lathe: raio × altura) —————
const HEAD_PROFILE: Vector2[] = [
  new Vector2(0.004, -0.122),
  new Vector2(0.042, -0.119),
  new Vector2(0.072, -0.104),
  new Vector2(0.092, -0.078),
  new Vector2(0.105, -0.046),
  new Vector2(0.113, -0.014),
  new Vector2(0.117, 0.018),
  new Vector2(0.117, 0.048),
  new Vector2(0.112, 0.078),
  new Vector2(0.101, 0.104),
  new Vector2(0.082, 0.122),
  new Vector2(0.052, 0.132),
  new Vector2(0.018, 0.136),
  new Vector2(0.001, 0.1365),
];

// ————— cachos (posições determinísticas na casca) —————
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
  const r = rand(1234);
  const R = 0.1285;
  const rows = [
    { phi: 0.34, n: 7 },
    { phi: 0.58, n: 10 },
    { phi: 0.82, n: 13 },
    { phi: 1.06, n: 15 },
    { phi: 1.3, n: 16 },
    { phi: 1.52, n: 12 },
  ];
  for (const row of rows) {
    const off = r() * Math.PI * 2;
    for (let i = 0; i < row.n; i++) {
      const th = off + (i / row.n) * Math.PI * 2;
      const sx = Math.sin(row.phi) * Math.cos(th);
      const sy = Math.cos(row.phi);
      const sz = Math.sin(row.phi) * Math.sin(th);
      // zona do rosto (frente, abaixo da testa) — livre de cachos
      if (sz > 0.42 && sy < 0.62) continue;
      const px = sx * R;
      const py = sy * R;
      let pz = sz * R;
      // cachos laterais baixos: recuar em z para não cruzarem os olhos
      if (Math.abs(px) > 0.082 && py < 0.105) pz *= 0.3;
      out.push({
        p: [px, py, pz],
        r: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
        s: 0.78 + r() * 0.5,
        c: Math.floor(r() * 3),
      });
    }
  }
  // franja sobre a testa
  for (let i = -3; i <= 3; i++) {
    const t = i / 3;
    out.push({
      p: [0.096 * t, 0.092 + 0.016 * Math.cos(t * 1.7), 0.076 - 0.03 * t * t],
      r: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
      s: 0.72 + r() * 0.34,
      c: Math.floor(r() * 3),
    });
  }
  return out;
})();

// volume entre os cachos
const LUMPS: Curl[] = (() => {
  const out: Curl[] = [];
  const r = rand(777);
  const R = 0.122;
  for (let i = 0; i < 16; i++) {
    const phi = 0.3 + r() * 1.15;
    const th = r() * Math.PI * 2;
    const sx = Math.sin(phi) * Math.cos(th);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(th);
    if (sz > 0.4 && sy < 0.6) continue;
    out.push({
      p: [sx * R, sy * R, sz * R],
      r: [0, 0, 0],
      s: 0.03 + r() * 0.02,
      c: Math.floor(r() * 3),
    });
  }
  return out;
})();

const HAIR_COLORS = [C.hair, C.hairDark, C.hairLight];

// ————— rosto —————
const Head: React.FC<{ p: Pose }> = ({ p }) => {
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
      {/* crânio + maxilar + queixo contínuos */}
      <mesh castShadow receiveShadow scale={[1, 1, 0.96]}>
        <latheGeometry args={[HEAD_PROFILE, 48]} />
        {std(C.skin, 0.62)}
      </mesh>

      {/* orelhas com interior */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.111, -0.006, -0.006]} rotation={[0, 0, s * -0.1]}>
          <mesh scale={[0.38, 1, 0.72]} castShadow>
            <sphereGeometry args={[0.033, 14, 12]} />
            {std(C.skin, 0.62)}
          </mesh>
          <mesh position={[s * 0.011, 0.002, 0.004]} scale={[0.3, 0.75, 0.55]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            {std(C.skinInner, 0.75)}
          </mesh>
        </group>
      ))}

      {/* olhos */}
      {[[-1, lidL], [1, lidR]].map(([side, lid], i) => (
        <group key={i} position={[side as number * 0.049, 0.014, 0.0755]}>
          <mesh scale={[eyeS, eyeS, 0.9]}>
            <sphereGeometry args={[0.0325, 18, 14]} />
            {std(C.eyeWhite, 0.42)}
          </mesh>
          <mesh position={[0, 0, 0.0195]} scale={[eyeS, eyeS, 1]}>
            <sphereGeometry args={[0.0165, 14, 12]} />
            {std(C.iris, 0.4)}
          </mesh>
          <mesh position={[0, 0, 0.0285]}>
            <sphereGeometry args={[0.007, 10, 10]} />
            {std(C.pupil, 0.3)}
          </mesh>
          {/* brilho (catchlight) */}
          <mesh position={[-0.006, 0.007, 0.0335]}>
            <sphereGeometry args={[0.0042, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* pálpebra superior */}
          <group rotation={[(lid as number) * 2.4 - 0.9, 0, 0]}>
            <mesh scale={[1.07, 1.1, 0.95]}>
              <sphereGeometry args={[0.0355, 18, 14, 0, Math.PI * 2, 0, 1.5]} />
              <meshStandardMaterial color={C.skin} roughness={0.62} side={2} />
            </mesh>
          </group>
          {/* cílio: espinhas no canto superior externo */}
          {[0, 1, 2].map((k) => (
            <mesh
              key={k}
              position={[(side as number) * (0.019 + k * 0.005), 0.023 - k * 0.002, 0.019]}
              rotation={[0.35, 0, -(side as number) * (0.55 + k * 0.28)]}
            >
              <coneGeometry args={[0.0032, 0.015, 6]} />
              {std(C.lash, 0.85)}
            </mesh>
          ))}
        </group>
      ))}

      {/* sobrancelhas (mais espessas, arredondadas) */}
      {[[-1, browTilt], [1, browTilt]].map(([side, tilt], i) => (
        <RoundedBox
          key={i}
          args={[0.056, 0.017, 0.017]}
          radius={0.0075}
          smoothness={3}
          position={[
            (side as number) * 0.051 + (side as number) * p.browInner * -0.005,
            browY + p.browInner * 0.007,
            0.1055,
          ]}
          rotation={[0, 0, (side as number) * (tilt as number)]}
          castShadow
        >
          {std(C.brow, 1)}
        </RoundedBox>
      ))}

      {/* nariz: dorso + ponta + narinas */}
      <group position={[0, -0.014, 0]}>
        <mesh position={[0, 0.01, 0.1]} rotation={[0.35, 0, 0]} scale={[0.62, 1, 0.7]}>
          <capsuleGeometry args={[0.017, 0.03, 4, 10]} />
          {std(C.skin, 0.62)}
        </mesh>
        <mesh position={[0, -0.03, 0.106]}>
          <sphereGeometry args={[0.0225, 14, 12]} />
          {std(C.skin, 0.62)}
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.013, -0.042, 0.097]} scale={[1, 0.7, 0.6]}>
            <sphereGeometry args={[0.0068, 8, 8]} />
            {std("#8a5b41", 0.8)}
          </mesh>
        ))}
      </group>

      {/* boca: interior + dentes + língua + cantos */}
      <group position={[0, -0.074, 0.083]} rotation={[-0.1, 0, 0]}>
        <mesh scale={[0.052 * wide, Math.max(0.006, 0.056 * open), 0.024]}>
          <sphereGeometry args={[1, 16, 12]} />
          {std(C.mouth, 0.7)}
        </mesh>
        {/* dentes superiores quando a boca abre */}
        {open > 0.12 && (
          <mesh position={[0, 0.03 * open + 0.002, 0.011]} scale={[wide, Math.min(1, open * 1.5), 1]}>
            <boxGeometry args={[0.062, 0.016, 0.014]} />
            {std(C.teeth, 0.35)}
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
            <sphereGeometry args={[0.011, 10, 8]} />
            {std(C.mouth, 0.7)}
          </mesh>
        ))}
      </group>

      {/* bochechas (rubor sutil) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.072, -0.04, 0.068]} rotation={[0, s * 0.55, 0]}>
          <circleGeometry args={[0.03, 16]} />
          <meshStandardMaterial color="#cf8575" roughness={1} transparent opacity={0.14} />
        </mesh>
      ))}
    </group>
  );
};

// caixa de dentes (mantida para referência do estilo)

// ————— cabelo —————
const Hair: React.FC<{ jiggle: number }> = ({ jiggle }) => (
  <group position={[0, 0.016, -0.012]} rotation={[jiggle * 0.5, 0, jiggle]}>
    {/* casca contínua com deslocamento orgânico (linha do cabelo acima das sobrancelhas) */}
    <mesh castShadow scale={[1.05, 1.06, 1.05]} rotation={[-0.35, 0, 0]}>
      <HairCapMaterial />
      <meshStandardMaterial color={C.hair} roughness={1} />
    </mesh>
    {/* volume entre cachos */}
    {LUMPS.map((l, i) => (
      <mesh key={`l${i}`} position={l.p} scale={l.s / 0.03} castShadow>
        <sphereGeometry args={[0.03, 12, 10]} />
        {std(HAIR_COLORS[l.c], 1)}
      </mesh>
    ))}
    {/* cachos em anel */}
    {CURLS.map((cu, i) => (
      <mesh key={`c${i}`} position={cu.p} rotation={cu.r} scale={cu.s} castShadow>
        <torusGeometry args={[0.021, 0.0105, 8, 16, Math.PI * 1.75]} />
        {std(HAIR_COLORS[cu.c], 1)}
      </mesh>
    ))}
  </group>
);

// material da casca com deslocamento de vértices (ruido determinístico)
const HairCapMaterial: React.FC = () => {
  const geom = React.useMemo(() => {
    const g = new SphereGeometry(0.126, 44, 30, 0, Math.PI * 2, 0, 1.4);
    const pos = g.attributes.position as { count: number; getX: (i: number) => number; getY: (i: number) => number; getZ: (i: number) => number; setXYZ: (i: number, x: number, y: number, z: number) => void };
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
      const n = v.clone().normalize();
      const b =
        (Math.sin(v.x * 58 + 1.3) + Math.sin(v.y * 47 + 2.1) + Math.sin(v.z * 63 + 0.6)) / 3;
      v.addScaledVector(n, b * 0.012);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <primitive object={geom} attach="geometry" />
  );
};

// ————— mão com dedos individuais —————
const FINGERS: { x: number; l1: number; l2: number; r: number }[] = [
  { x: 0.024, l1: 0.03, l2: 0.02, r: 0.0094 }, // indicador (lado do polegar = −side)
  { x: 0.008, l1: 0.033, l2: 0.022, r: 0.0096 },
  { x: -0.008, l1: 0.031, l2: 0.02, r: 0.0092 },
  { x: -0.024, l1: 0.025, l2: 0.016, r: 0.0082 }, // mindinho
];

const Hand: React.FC<{ side: number; grip: number }> = ({ side, grip }) => {
  const knuckleY = -0.08;
  return (
    <group>
      {/* palma */}
      <RoundedBox args={[0.072, 0.088, 0.046]} radius={0.02} smoothness={3} position={[0, -0.043, 0]} castShadow>
        <meshStandardMaterial color={C.skin} roughness={0.62} />
      </RoundedBox>
      {/* entãoar / base dos dedos */}
      {FINGERS.map((f, i) => {
        const curl = 0.14 + grip * (0.88 + 0.1 * i);
        const fx = side * -f.x; // indicador mais perto do polegar (−side)
        return (
          <group key={i} position={[fx, knuckleY, 0.01]} rotation={[0, 0, side * (i - 1.5) * 0.045]}>
            {/* nó do dedo */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[f.r + 0.0015, 8, 8]} />
              {std(C.skin, 0.62)}
            </mesh>
            <group rotation={[-curl * 1.0, 0, 0]}>
              <mesh position={[0, -f.l1 / 2, 0]} castShadow>
                <capsuleGeometry args={[f.r, f.l1 - f.r * 2, 4, 10]} />
                {std(C.skin, 0.62)}
              </mesh>
              <group position={[0, -f.l1, 0]} rotation={[-curl * 1.35, 0, 0]}>
                <mesh>
                  <sphereGeometry args={[f.r * 0.95, 8, 8]} />
                  {std(C.skin, 0.62)}
                </mesh>
                <mesh position={[0, -f.l2 / 2, 0]} castShadow>
                  <capsuleGeometry args={[f.r * 0.92, f.l2 - f.r * 1.8, 4, 10]} />
                  {std(C.skin, 0.62)}
                </mesh>
                <group position={[0, -f.l2, 0]} rotation={[-curl * 0.8, 0, 0]}>
                  <mesh position={[0, -0.007, 0]}>
                    <sphereGeometry args={[f.r * 0.9, 8, 8]} />
                    {std(C.skinDark, 0.62)}
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        );
      })}
      {/* polegar (oponível) */}
      <group position={[side * -0.038, -0.028, 0.012]} rotation={[0.25, 0, side * -0.85]}>
        <mesh>
          <sphereGeometry args={[0.0115, 8, 8]} />
          {std(C.skin, 0.62)}
        </mesh>
        <group rotation={[-(0.14 + grip * 1.0), 0, 0]}>
          <mesh position={[0, -0.017, 0]} castShadow>
            <capsuleGeometry args={[0.0105, 0.02, 4, 10]} />
            {std(C.skin, 0.62)}
          </mesh>
          <group position={[0, -0.033, 0]} rotation={[-(0.1 + grip * 0.9), 0, 0]}>
            <mesh position={[0, -0.014, 0]} castShadow>
              <capsuleGeometry args={[0.0095, 0.016, 4, 10]} />
              {std(C.skin, 0.62)}
            </mesh>
            <mesh position={[0, -0.027, 0]}>
              <sphereGeometry args={[0.009, 8, 8]} />
              {std(C.skinDark, 0.62)}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

// ————— braço —————
const Arm: React.FC<{
  side: number;
  sh: [number, number, number];
  el: number;
  wr: [number, number, number];
  grip: number;
}> = ({ side, sh, el, wr, grip }) => (
  <group position={[side * DIM.shoulderX, DIM.shoulderY, 0]}>
    <mesh castShadow>
      <sphereGeometry args={[0.084, 16, 14]} />
      <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
    </mesh>
    <group rotation={[0, 0, sh[0]]}>
      <group rotation={[sh[1], 0, 0]}>
        {/* braço superior (cilindro cônico) */}
        <mesh position={[0, -DIM.upper / 2, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.058, DIM.upper - 0.04, 14]} />
          <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
        </mesh>
        <group position={[0, -DIM.upper, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
          </mesh>
          <group rotation={[el, 0, 0]}>
            {/* antebraço */}
            <mesh position={[0, -DIM.fore / 2, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.046, DIM.fore - 0.04, 14]} />
              <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
            </mesh>
            {/* punho + mão */}
            <group position={[0, -DIM.fore, 0]} rotation={[wr[0], wr[1], wr[2]]}>
              <mesh position={[0, -0.012, 0]}>
                <sphereGeometry args={[0.043, 12, 10]} />
                {std(C.skin, 0.62)}
              </mesh>
              <group position={[0, -0.03, 0]}>
                <Hand side={side} grip={grip} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

// ————— perna —————
const Leg: React.FC<{
  hipX: number;
  ik: { root: number; mid: number; abd: number };
  roll: number;
}> = ({ hipX, ik, roll }) => (
  <group position={[hipX, 0, 0]}>
    <mesh castShadow>
      <sphereGeometry args={[0.085, 14, 12]} />
      <meshStandardMaterial color={C.jeans} roughness={0.95} />
    </mesh>
    <group rotation={[0, 0, ik.abd]}>
      <group rotation={[ik.root, 0, 0]}>
        <mesh position={[0, -DIM.thigh / 2 + 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.082, 0.066, DIM.thigh - 0.06, 16]} />
          <meshStandardMaterial color={C.jeans} roughness={0.95} />
        </mesh>
        <group position={[0, -DIM.thigh, 0]}>
          <group rotation={[ik.mid, 0, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.074, 14, 12]} />
              <meshStandardMaterial color={C.jeans} roughness={0.95} />
            </mesh>
            <mesh position={[0, -DIM.shin / 2, 0]} castShadow>
              <cylinderGeometry args={[0.062, 0.05, DIM.shin - 0.05, 16]} />
              <meshStandardMaterial color={C.jeans} roughness={0.95} />
            </mesh>
            <group position={[0, -DIM.shin, 0]}>
              {/* tornozelo (fecho entre cano e sapato) */}
              <mesh position={[0, -0.012, 0]} castShadow>
                <sphereGeometry args={[0.055, 12, 10]} />
                <meshStandardMaterial color={C.jeans} roughness={0.95} />
              </mesh>
              <group rotation={[-(ik.root + ik.mid) + roll, 0, 0]}>
                {/* sapato: sola + corpo + bico + cadarços */}
                <RoundedBox args={[0.106, 0.03, 0.258]} radius={0.012} smoothness={3}
                  position={[0, -0.06, 0.046]} castShadow>
                  {std(C.shoeSole, 0.7)}
                </RoundedBox>
                <RoundedBox args={[0.098, 0.068, 0.24]} radius={0.03} smoothness={3}
                  position={[0, -0.03, 0.042]} castShadow>
                  {std(C.shoe, 0.72)}
                </RoundedBox>
                <mesh position={[0, -0.036, 0.148]} scale={[0.9, 0.75, 0.6]} castShadow>
                  <sphereGeometry args={[0.05, 14, 10]} />
                  {std(C.shoe, 0.72)}
                </mesh>
                {[0.0, 0.03, 0.06].map((z, i) => (
                  <mesh key={i} position={[0, -0.006 - i * 0.004, 0.02 + z]} rotation={[0.5, 0, 0]}>
                    <boxGeometry args={[0.052, 0.007, 0.016]} />
                    {std(C.shoeDark, 0.9)}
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
export const BryanV2: React.FC<{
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
      {/* pelvis integrado (não gira com a coluna) */}
      <RoundedBox args={[0.34, 0.2, 0.25]} radius={0.075} smoothness={4} position={[0, 0.03, 0]} castShadow>
        <meshStandardMaterial color={C.jeans} roughness={0.95} />
      </RoundedBox>

      <Leg hipX={DIM.hipHalf} ik={ikL} roll={footL.roll} />
      <Leg hipX={-DIM.hipHalf} ik={ikR} roll={footR.roll} />

      {/* coluna */}
      <group position={[0, DIM.spineY, 0]} rotation={[pose.spine, pose.spineYaw, pose.spineRoll]}>
        {/* abdômen */}
        <RoundedBox args={[0.35, 0.24, 0.245]} radius={0.09} smoothness={4} position={[0, 0.06, 0]} castShadow>
          <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
        </RoundedBox>
        {/* busto */}
        <RoundedBox args={[0.42, 0.32, 0.275]} radius={0.11} smoothness={4} position={[0, 0.27, 0]} castShadow>
          <meshStandardMaterial color={C.hoodie} roughness={0.95} map={fabricMap} />
        </RoundedBox>
        {/* bolso canguru */}
        <RoundedBox args={[0.25, 0.14, 0.05]} radius={0.032} smoothness={3} position={[0, 0.1, 0.13]} castShadow>
          <meshStandardMaterial color={C.hoodieDark} roughness={0.95} map={fabricMap} />
        </RoundedBox>
        {/* capuz atrás do pescoço */}
        <RoundedBox args={[0.27, 0.16, 0.12]} radius={0.055} smoothness={3}
          position={[0, 0.42, -0.14]} rotation={[0.55, 0, 0]} castShadow>
          <meshStandardMaterial color={C.hoodieDark} roughness={0.95} map={fabricMap} />
        </RoundedBox>
        {/* cordões */}
        {[-0.036, 0.036].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.3, 0.145]} rotation={[0.12, 0, 0]} castShadow>
              <cylinderGeometry args={[0.0065, 0.0055, 0.15, 8]} />
              {std("#a8adb5", 0.9)}
            </mesh>
            <mesh position={[x, 0.222, 0.156]}>
              <sphereGeometry args={[0.007, 8, 8]} />
              {std("#8f939a", 0.6)}
            </mesh>
          </group>
        ))}

        <Arm side={1} sh={pose.shL} el={pose.elL} wr={pose.wrL} grip={gripL} />
        <Arm side={-1} sh={pose.shR} el={pose.elR} wr={pose.wrR} grip={gripR} />

        {/* pescoço curto e integrado */}
        <mesh position={[0, 0.425, 0]}>
          <capsuleGeometry args={[0.056, 0.03, 6, 14]} />
          {std(C.skin, 0.62)}
        </mesh>

        {/* cabeça */}
        <group position={[0, 0.47, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
          <group position={[0, 0.09, 0]}>
            <Head p={pose} />
            <Hair jiggle={hairJiggle} />
          </group>
        </group>
      </group>
    </group>
  );
};

export type { BryanView };
