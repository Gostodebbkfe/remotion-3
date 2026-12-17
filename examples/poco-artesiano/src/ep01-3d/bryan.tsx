import { RoundedBox } from "@react-three/drei";
import React from "react";
import { Euler, Quaternion, Vector3 } from "three";
import { ik2, Vec3 } from "./math";
import type { Pose } from "./poses";

// ————— Bryan: personagem cartoon 3D procedural com esqueleto (rig) real —————
// Identidade aprovada: 20 anos, cabelo castanho cacheado, sem barba, moletom escuro.
// O esqueleto é uma hierarquia de grupos (quadril→coluna→cabeça, braços, pernas);
// as pernas são resolvidas por IK de 2 ossos a partir de metas de contato com o chão
// (passos plantados no mundo → pé deslizante ZERO por construção).

export const DIM = {
  hipY: 0.95,
  hipHalf: 0.1,
  thigh: 0.445,
  shin: 0.435,
  ankleH: 0.075,
  spineY: 0.1,
  shoulderY: 0.3, // relativo ao pivô da coluna
  shoulderX: 0.205,
  upper: 0.3,
  fore: 0.27,
  headR: 0.118,
};

export type FootState = { target: Vec3; roll: number };

export type BryanView = {
  rootPos: Vec3;
  rootYaw: number;
  rootPitch: number;
  pose: Pose;
  footL: FootState;
  footR: FootState;
};

// Paleta (coerente com a folha oficial + direção sombria)
const C = {
  skin: "#e3b58d",
  skinDark: "#cfa077",
  hair: "#5b3d24",
  hairDark: "#4a3120",
  hoodie: "#2c3037",
  hoodieDark: "#23262c",
  jeans: "#39414f",
  shoe: "#d8d9d4",
  shoeSole: "#9fa3a8",
  eyeWhite: "#f2efe9",
  iris: "#5f4630",
  pupil: "#17130f",
  mouth: "#7e4a44",
  brow: "#4a3120",
};

const std = (color: string, rough = 0.85): React.ReactElement => (
  <meshStandardMaterial color={color} roughness={rough} />
);

// ————— Cabeça + expressões —————
const Head: React.FC<{ p: Pose }> = ({ p }) => {
  const lidL = p.lidL;
  const lidR = p.lidR;
  const browY = 0.064 + p.browInner * 0.012 - p.browFurrow * 0.01;
  // Mesma inclinação nos dois lados (rotation.z = side·tilt = simetria).
  // Sinal calibrado empiricamente: browInner > 0 → pontas internas para CIMA (preocupado).
  const browTiltL = p.browInner * 0.85 + p.browOuter * 0.35 - p.browFurrow * 0.15;
  const browTiltR = browTiltL;
  const open = p.mouthOpen;
  const wide = 1 + p.mouthWide * 0.2;
  const eyeS = 1 + p.eyeWide * 0.18;
  return (
    <group>
      {/* crânio */}
      <mesh castShadow scale={[1, 1.04, 0.97]}>
        <sphereGeometry args={[DIM.headR, 24, 18]} />
        {std(C.skin, 0.9)}
      </mesh>
      {/* maxilar suave (leve Volumecartoon) */}
      <mesh position={[0, -0.045, 0.012]} scale={[0.86, 0.7, 0.92]} castShadow>
        <sphereGeometry args={[DIM.headR * 0.92, 18, 14]} />
        {std(C.skin, 0.9)}
      </mesh>

      {/* cabelo castanho cacheado — touca + cachos */}
      <mesh position={[0, 0.024, -0.008]} scale={[1.045, 1.02, 1.03]} rotation={[0.35, 0, 0]} castShadow>
        <sphereGeometry args={[DIM.headR, 22, 16, 0, Math.PI * 2, 0, 1.75]} />
        {std(C.hair, 1)}
      </mesh>
      {[
        [0, 0.105, 0.02, 0.048], [-0.06, 0.095, 0.045, 0.044], [0.06, 0.098, 0.04, 0.046],
        [-0.095, 0.06, 0.0, 0.042], [0.095, 0.062, -0.01, 0.043], [-0.04, 0.1, -0.05, 0.05],
        [0.045, 0.1, -0.055, 0.048], [0, 0.085, -0.09, 0.05], [-0.085, 0.075, -0.06, 0.045],
        [0.088, 0.07, -0.055, 0.045], [-0.105, 0.035, 0.03, 0.038], [0.105, 0.035, 0.02, 0.038],
        [0, 0.115, 0.075, 0.042], [-0.03, 0.065, 0.1, 0.03],
      ].map((c, i) => (
        <mesh key={i} position={[c[0], c[1], c[2]]} scale={[1, 0.92, 1]} castShadow>
          <sphereGeometry args={[c[3], 12, 10]} />
          {std(i % 3 === 0 ? C.hairDark : C.hair, 1)}
        </mesh>
      ))}

      {/* olhos */}
      {[[-1, lidL], [1, lidR]].map(([side, lid], i) => (
        <group key={i} position={[side as number * 0.052, 0.012, 0.088]}>
          <mesh scale={[eyeS, eyeS, 1]}>
            <sphereGeometry args={[0.0305, 16, 14]} />
            {std(C.eyeWhite, 0.5)}
          </mesh>
          <mesh position={[0, 0, 0.015]} scale={[eyeS, eyeS, 1]}>
            <sphereGeometry args={[0.013, 12, 10]} />
            {std(C.iris, 0.45)}
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <sphereGeometry args={[0.005, 8, 8]} />
            {std(C.pupil, 0.3)}
          </mesh>
          {/* pálpebra (concha com cílios) — encobre TODO o olho quando fechada */}
          <group rotation={[(lid as number) * 2.4 - 0.9, 0, 0]}>
            <mesh scale={[1, 1.05, 0.86]}>
              <sphereGeometry args={[0.038, 18, 14, 0, Math.PI * 2, 0, 2.1]} />
              {std(C.skin, 0.9)}
            </mesh>
            <mesh position={[0, -0.019, 0.033]} rotation={[0.6, 0, 0]}>
              <boxGeometry args={[0.05, 0.008, 0.012]} />
              <meshStandardMaterial color="#241a12" roughness={0.9} />
            </mesh>
          </group>
        </group>
      ))}

      {/* sobrancelhas */}
      {[[-1, browTiltL], [1, browTiltR]].map(([side, tilt], i) => (
        <RoundedBox
          key={i}
          args={[0.05, 0.013, 0.014]}
          radius={0.006}
          smoothness={2}
          position={[(side as number) * 0.053 + (side as number) * p.browInner * -0.004, browY + (i === 0 ? p.browInner * 0.006 : p.browInner * 0.006), 0.098]}
          rotation={[0, 0, (side as number) * (tilt as number)]}
          castShadow
        >
          {std(C.brow, 1)}
        </RoundedBox>
      ))}

      {/* boca: oval de abertura + cantos (sorriso/fúria por rotação contínua) */}
      <group position={[0, -0.052, 0.093]}>
        <mesh scale={[0.055 * wide, Math.max(0.007, 0.05 * open), 0.02]}>
          <sphereGeometry args={[1, 14, 10]} />
          {std(C.mouth, 0.7)}
        </mesh>
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            scale={Math.min(1, Math.max(0, open * 3))}
            position={[s * 0.032 * wide, (open < 0.15 ? -0.001 : 0) - p.mouthFrown * 0.014 + open * 0.006, 0.004]}
            rotation={[0, 0, s * (-0.55 - p.mouthFrown * 1.1)]}
          >
            <torusGeometry args={[0.022, 0.0075, 6, 10, Math.PI * 0.7]} />
            {std(C.mouth, 0.7)}
          </mesh>
        ))}
      </group>
      {/* nariz */}
      <mesh position={[0, -0.018, 0.104]} scale={[0.7, 0.75, 0.7]}>
        <sphereGeometry args={[0.023, 10, 8]} />
        {std(C.skinDark, 0.9)}
      </mesh>
      {/* orelhas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.113, -0.005, 0.005]} scale={[0.5, 1, 0.7]} castShadow>
          <sphereGeometry args={[0.032, 10, 8]} />
          {std(C.skin, 0.9)}
        </mesh>
      ))}
    </group>
  );
};

// ————— Mão com dedos (curvatura = grip) —————
const Hand: React.FC<{ side: number; grip: number }> = ({ side, grip }) => (
  <group>
    <RoundedBox args={[0.075, 0.095, 0.05]} radius={0.022} smoothness={3} position={[0, -0.048, 0]} castShadow>
      {std(C.skin, 0.9)}
    </RoundedBox>
    {/* polegar */}
    <RoundedBox args={[0.03, 0.055, 0.032]} radius={0.014} smoothness={2}
      position={[side * -0.042, -0.04, 0.012]} rotation={[0.3, 0, side * 0.55]} castShadow>
      {std(C.skin, 0.9)}
    </RoundedBox>
    {/* dedos (curvam em torno do eixo local-z, apanhando a borda) */}
    <group position={[0, -0.092, 0]} rotation={[0, 0, side * -grip * 1.35]}>
      <RoundedBox args={[0.068, 0.062, 0.045]} radius={0.02} smoothness={3} position={[0, -0.03, 0.004]} castShadow>
        {std(C.skin, 0.9)}
      </RoundedBox>
    </group>
  </group>
);

// ————— Perilno/monstro: perna com IK —————
const Leg: React.FC<{
  side: number; // +1 esquerda (+x), -1 direita (-x)
  hipX: number;
  ik: { root: number; mid: number; abd: number };
  roll: number;
}> = ({ hipX, ik, roll }) => (
  <group position={[hipX, 0, 0]}>
    <group rotation={[0, 0, ik.abd]}>
      <group rotation={[ik.root, 0, 0]}>
        {/* coxa */}
        <mesh position={[0, -DIM.thigh / 2 + 0.02, 0]} castShadow>
          <capsuleGeometry args={[0.078, DIM.thigh - 0.14, 6, 12]} />
          {std(C.jeans, 0.95)}
        </mesh>
        <group position={[0, -DIM.thigh, 0]}>
          <group rotation={[ik.mid, 0, 0]}>
            {/* joelho */}
            <mesh castShadow>
              <sphereGeometry args={[0.07, 12, 10]} />
              {std(C.jeans, 0.95)}
            </mesh>
            {/* canela */}
            <mesh position={[0, -DIM.shin / 2 + 0.02, 0]} castShadow>
              <capsuleGeometry args={[0.058, DIM.shin - 0.12, 6, 12]} />
              {std(C.jeans, 0.95)}
            </mesh>
            <group position={[0, -DIM.shin, 0]}>
              <group rotation={[-(ik.root + ik.mid) + roll, 0, 0]}>
                {/* sapato */}
                <RoundedBox args={[0.1, 0.075, 0.245]} radius={0.03} smoothness={3}
                  position={[0, -0.037, 0.045]} castShadow>
                  {std(C.shoe, 0.75)}
                </RoundedBox>
                <RoundedBox args={[0.104, 0.022, 0.25]} radius={0.01} smoothness={2}
                  position={[0, -0.064, 0.045]} castShadow>
                  {std(C.shoeSole, 0.85)}
                </RoundedBox>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

const Arm: React.FC<{
  side: number; // +1 esquerda, -1 direita
  sh: [number, number, number];
  el: number;
  wr: [number, number, number];
  grip: number;
}> = ({ side, sh, el, wr, grip }) => (
  <group position={[side * DIM.shoulderX, DIM.shoulderY, 0]}>
    {/* ombro (bola do moletom) */}
    <mesh castShadow>
      <sphereGeometry args={[0.082, 14, 12]} />
      {std(C.hoodie, 0.95)}
    </mesh>
    <group rotation={[0, 0, sh[0]]}>
      <group rotation={[sh[1], 0, 0]}>
        {/* braço superior */}
        <mesh position={[0, -DIM.upper / 2 + 0.01, 0]} castShadow>
          <capsuleGeometry args={[0.06, DIM.upper - 0.11, 6, 12]} />
          {std(C.hoodie, 0.95)}
        </mesh>
        <group position={[0, -DIM.upper, 0]}>
          <group rotation={[el, 0, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.055, 10, 8]} />
              {std(C.hoodie, 0.95)}
            </mesh>
            {/* antebraço */}
            <mesh position={[0, -DIM.fore / 2 + 0.01, 0]} castShadow>
              <capsuleGeometry args={[0.05, DIM.fore - 0.1, 6, 12]} />
              {std(C.hoodie, 0.95)}
            </mesh>
            <group position={[0, -DIM.fore, 0]} rotation={[wr[0], wr[1], wr[2]]}>
              <Hand side={side} grip={grip} />
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

// ————— Montagem completa —————
export const Bryan: React.FC<{
  view: BryanView;
  gripL: number;
  gripR: number;
}> = ({ view, gripL, gripR }) => {
  const { rootPos, rootYaw, rootPitch, pose, footL, footR } = view;

  const qRoot = new Quaternion().setFromEuler(new Euler(rootPitch, rootYaw, 0, "YXZ"));
  const solveFoot = (foot: FootState, hipX: number) => {
    const qInv = qRoot.clone().invert();
    const t = new Vector3(foot.target[0], foot.target[1], foot.target[2])
      .sub(new Vector3(rootPos[0], rootPos[1], rootPos[2]))
      .applyQuaternion(qInv)
      .sub(new Vector3(hipX, 0, 0));
    const ik = ik2(DIM.thigh, DIM.shin, t.z, t.y, true);
    const abd = Math.atan2(t.x, Math.max(0.02, -t.y));
    return { root: ik.root, mid: ik.mid, abd: Math.max(-0.6, Math.min(0.6, abd)) };
  };

  const ikL = solveFoot(footL, DIM.hipHalf);
  const ikR = solveFoot(footR, -DIM.hipHalf);

  return (
    <group position={[rootPos[0], rootPos[1], rootPos[2]]} rotation={[rootPitch, rootYaw, 0]} rotation-order="YXZ">
      {/* — esqueleto: quadril — */}
      {/* pernas (IK) */}
      <Leg side={1} hipX={DIM.hipHalf} ik={ikL} roll={footL.roll} />
      <Leg side={-1} hipX={-DIM.hipHalf} ik={ikR} roll={footR.roll} />

      {/* — coluna — */}
      <group position={[0, DIM.spineY, 0]} rotation={[pose.spine, pose.spineYaw, pose.spineRoll]}>
        {/* tronco (moletom) */}
        <RoundedBox args={[0.4, 0.47, 0.26]} radius={0.09} smoothness={4}
          position={[0, 0.2, 0]} castShadow>
          {std(C.hoodie, 0.95)}
        </RoundedBox>
        {/* capuz atrás do pescoço */}
        <RoundedBox args={[0.26, 0.15, 0.11]} radius={0.05} smoothness={3}
          position={[0, 0.4, -0.145]} rotation={[0.5, 0, 0]} castShadow>
          {std(C.hoodieDark, 0.95)}
        </RoundedBox>
        {/* bolso canguru */}
        <RoundedBox args={[0.24, 0.14, 0.045]} radius={0.03} smoothness={3}
          position={[0, 0.055, 0.125]} castShadow>
          {std(C.hoodieDark, 0.95)}
        </RoundedBox>
        {/* cordões */}
        {[-0.035, 0.035].map((x) => (
          <mesh key={x} position={[x, 0.3, 0.135]} rotation={[0.15, 0, 0]} castShadow>
            <cylinderGeometry args={[0.006, 0.006, 0.13, 6]} />
            {std("#c9ccd2", 0.9)}
          </mesh>
        ))}

        {/* braços */}
        <Arm side={1} sh={pose.shL} el={pose.elL} wr={pose.wrL} grip={gripL} />
        <Arm side={-1} sh={pose.shR} el={pose.elR} wr={pose.wrR} grip={gripR} />

        {/* pescoço */}
        <mesh position={[0, 0.44, 0]} castShadow>
          <capsuleGeometry args={[0.045, 0.04, 4, 10]} />
          {std(C.skin, 0.9)}
        </mesh>

        {/* cabeça */}
        <group position={[0, 0.5, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
          <group position={[0, 0.1, 0]}>
            <Head p={pose} />
          </group>
        </group>
        {/* rotação do pescoço acompanha a cabeça */}
        <group position={[0, 0.44, 0]} rotation={[pose.neck * 0.4, 0, 0]} />
      </group>
    </group>
  );
};
