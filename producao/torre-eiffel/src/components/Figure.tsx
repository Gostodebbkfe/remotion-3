import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Figura low-poly genérica (0,7 u3d = 1,75 m), instanciada: pernas, tronco, cabeça, chapéu (3 variantes), braço
// direito com ferramenta (nenhuma · martelo · tenaz · pá) e braço esquerdo. Braços giram no ombro e o tronco
// inclina no quadril (bend) — tudo por matriz por instância, função pura do frame (determinístico).
// Usada pela turma de rebites (cena 6), escavadores da cápsula (cena 4), operários e multidão.

export type Tool = 0 | 1 | 2 | 3; // nenhuma · martelo · tenaz · pá
export type FigurePose = {
  x: number; y: number; z: number; yaw: number; scale?: number; robe: number; hat?: 0 | 1 | 2;
  bend?: number; // inclinação do tronco à frente (rad)
  rArm?: number; // ângulo do braço direito (rad; 0 = pendurado, positivo = à frente/cima)
  rTool?: Tool; lArm?: number;
};

export const ROBE_COLORS = ["#3b3a44", "#5a4a3a", "#2f3f5f", "#6b5a48", "#8a3a3a", "#4a5a3a", "#2a2a2a", "#7a6a5a", "#c9b8a0", "#5f3a6a"];

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};
/** Origem nos pés; a figura olha para +z local. Quadril em y = 0,30; ombros em (±0,15, 0,54, 0). */
const legsGeometry = () => mergeGeometries([box(0.09, 0.3, 0.1, -0.06, 0.15, 0), box(0.09, 0.3, 0.1, 0.06, 0.15, 0)]);
const torsoGeometry = () => mergeGeometries([box(0.24, 0.26, 0.14, 0, 0.43, 0), box(0.06, 0.06, 0.06, 0, 0.57, 0)]);
const headGeometry = () => {
  const g = new THREE.SphereGeometry(0.075, 8, 6);
  g.translate(0, 0.64, 0);
  return g;
};
const hatGeometries = () => [
  new THREE.BufferGeometry(), // 0 = sem chapéu (vazia → nunca desenhada)
  (() => { const g = new THREE.CylinderGeometry(0.1, 0.09, 0.05, 8); g.translate(0, 0.71, 0); return g; })(), // bonete/boina
  (() => { const g = mergeGeometries([new THREE.CylinderGeometry(0.075, 0.075, 0.15, 8).translate(0, 0.77, 0), new THREE.CylinderGeometry(0.11, 0.11, 0.02, 8).translate(0, 0.7, 0)]); return g; })(), // cartola
];
/** Braço com pivô no ombro: origem no ombro, braço desce até −0,28; ferramenta na mão. */
const armGeometry = (tool: Tool) => {
  const parts: THREE.BufferGeometry[] = [box(0.065, 0.28, 0.065, 0, -0.14, 0)];
  if (tool === 1) parts.push(box(0.045, 0.3, 0.045, 0, -0.43, 0), box(0.17, 0.085, 0.085, 0, -0.58, 0));
  if (tool === 2) parts.push(box(0.025, 0.42, 0.025, -0.035, -0.49, 0), box(0.025, 0.42, 0.025, 0.035, -0.49, 0));
  if (tool === 3) parts.push(box(0.04, 0.95, 0.04, 0, -0.75, 0), box(0.15, 0.2, 0.03, 0, -1.28, 0));
  return mergeGeometries(parts);
};

type Props = { poses: FigurePose[] };
const HIDDEN_SCALE = 0.0001;
const HIP = new THREE.Vector3(0, 0.3, 0);
const SH_R = new THREE.Vector3(0.15, 0.54, 0);
const SH_L = new THREE.Vector3(-0.15, 0.54, 0);

export const FigureSet: React.FC<Props> = ({ poses }) => {
  const frame = useCurrentFrame();
  const n = poses.length;
  const geos = useMemo(
    () => ({ legs: legsGeometry(), torso: torsoGeometry(), head: headGeometry(), hats: hatGeometries(), arms: [armGeometry(0), armGeometry(1), armGeometry(2), armGeometry(3)] }),
    [],
  );
  const mats = useMemo(
    () => ({
      legs: new THREE.MeshStandardMaterial({ color: "#3a3438", roughness: 0.95, flatShading: true }),
      torso: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true }),
      head: new THREE.MeshStandardMaterial({ color: "#d9a77a", roughness: 0.9, flatShading: true }),
      hat: new THREE.MeshStandardMaterial({ color: "#23222a", roughness: 0.95, flatShading: true }),
      arm: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true }),
    }),
    [],
  );
  const robeColors = useMemo(() => ROBE_COLORS.map((c) => new THREE.Color(c)), []);
  const refs = {
    legs: useRef<THREE.InstancedMesh>(null), torso: useRef<THREE.InstancedMesh>(null), head: useRef<THREE.InstancedMesh>(null),
    hat1: useRef<THREE.InstancedMesh>(null), hat2: useRef<THREE.InstancedMesh>(null),
    armR: useRef<THREE.InstancedMesh>(null), armR1: useRef<THREE.InstancedMesh>(null), armR2: useRef<THREE.InstancedMesh>(null), armR3: useRef<THREE.InstancedMesh>(null),
    armL: useRef<THREE.InstancedMesh>(null),
  };
  const colored = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useLayoutEffect(() => {
    if (n === 0) return;
    const parts = Object.values(refs).map((r) => r.current);
    if (parts.some((p) => !p)) return;
    const torso = refs.torso.current!;
    const armR = refs.armR.current!;
    const armL = refs.armL.current!;
    const set = (mesh: THREE.InstancedMesh, i: number, mat: THREE.Matrix4) => mesh.setMatrixAt(i, mat);
    poses.forEach((p, i) => {
      const k = Math.max(0.001, p.scale ?? 1);
      q.setFromAxisAngle(up, p.yaw);
      v.set(p.x, p.y, p.z);
      s.set(k, k, k);
      const M = m.compose(v, q, s).clone();
      set(refs.legs.current!, i, M);
      // tronco/cabeça/chapéu: inclinação no quadril
      const bend = p.bend ?? 0;
      const upper = bend !== 0 ? M.clone().multiply(new THREE.Matrix4().makeTranslation(HIP.x, HIP.y, HIP.z)).multiply(new THREE.Matrix4().makeRotationX(bend)).multiply(new THREE.Matrix4().makeTranslation(-HIP.x, -HIP.y, -HIP.z)) : M;
      set(torso, i, upper);
      set(refs.head.current!, i, upper);
      const hat = p.hat ?? 0;
      set(refs.hat1.current!, i, hat === 1 ? upper : M.clone().scale(new THREE.Vector3(HIDDEN_SCALE, HIDDEN_SCALE, HIDDEN_SCALE)));
      set(refs.hat2.current!, i, hat === 2 ? upper : M.clone().scale(new THREE.Vector3(HIDDEN_SCALE, HIDDEN_SCALE, HIDDEN_SCALE)));
      // braços: rotação no ombro
      const tool = p.rTool ?? 0;
      const armM = (shoulder: THREE.Vector3, angle: number) =>
        M.clone().multiply(new THREE.Matrix4().makeTranslation(shoulder.x, shoulder.y, shoulder.z)).multiply(new THREE.Matrix4().makeRotationX(angle)).multiply(new THREE.Matrix4().makeTranslation(-shoulder.x, -shoulder.y, -shoulder.z));
      const aR = p.rArm ?? 0;
      const hidden = M.clone().scale(new THREE.Vector3(HIDDEN_SCALE, HIDDEN_SCALE, HIDDEN_SCALE));
      set(armR, i, tool === 0 ? armM(SH_R, aR) : hidden);
      set(refs.armR1.current!, i, tool === 1 ? armM(SH_R, aR) : hidden);
      set(refs.armR2.current!, i, tool === 2 ? armM(SH_R, aR) : hidden);
      set(refs.armR3.current!, i, tool === 3 ? armM(SH_R, aR) : hidden);
      set(armL, i, armM(SH_L, p.lArm ?? 0));
      if (!colored.current) {
        torso.setColorAt(i, robeColors[p.robe % robeColors.length]);
        for (const a of [armR, refs.armR1.current!, refs.armR2.current!, refs.armR3.current!, armL]) a.setColorAt(i, robeColors[p.robe % robeColors.length]);
      }
    });
    if (!colored.current) {
      for (const mesh of [torso, armR, refs.armR1.current!, refs.armR2.current!, refs.armR3.current!, armL]) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    for (const p of parts) p!.instanceMatrix.needsUpdate = true;
  }, [frame, poses, n]);

  if (n === 0) return null;
  return (
    <group>
      <instancedMesh ref={refs.legs} args={[geos.legs, mats.legs, n]} castShadow />
      <instancedMesh ref={refs.torso} args={[geos.torso, mats.torso, n]} castShadow />
      <instancedMesh ref={refs.head} args={[geos.head, mats.head, n]} />
      <instancedMesh ref={refs.hat1} args={[geos.hats[1], mats.hat, n]} />
      <instancedMesh ref={refs.hat2} args={[geos.hats[2], mats.hat, n]} />
      <instancedMesh ref={refs.armR} args={[geos.arms[0], mats.arm, n]} />
      <instancedMesh ref={refs.armR1} args={[geos.arms[1], mats.arm, n]} castShadow />
      <instancedMesh ref={refs.armR2} args={[geos.arms[2], mats.arm, n]} />
      <instancedMesh ref={refs.armR3} args={[geos.arms[3], mats.arm, n]} />
      <instancedMesh ref={refs.armL} args={[geos.arms[0], mats.arm, n]} />
    </group>
  );
};
