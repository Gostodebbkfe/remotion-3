import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Figura low-poly (0,7 u3d = 1,75 m) instanciada: pernas com pés (balançam no quadril quando `stride` > 0), tronco com
// ombros e pescoço, cinto + tanga (accent), cabeça com tom de pele e faixa (operários maias), braços com cotovelo dobrado
// para a frente e mão; ferramentas como malhas instanciadas próprias (martelo de pedra, vara, cinzel, tábua de reboco),
// carga nas costas (bloco com alça na testa / cesto). Braços giram no ombro — ÂNGULO POSITIVO = MÃO PARA A FRENTE/CIMA
// (a figura olha para +z local); o tronco inclina no quadril (`bend`, positivo = à frente). Tudo por matriz por instância,
// função pura do frame (determinístico). Usada pelos operários da pedreira/rampa/reboco, restauradores (andaimes) e multidão.

export type Tool = 0 | 1 | 3 | 4 | 5; // nenhuma · martelo de pedra · vara comprida · cinzel · tábua/desempenadeira
export type FigurePose = {
  x: number; y: number; z: number; yaw: number; scale?: number; robe: number; hat?: 0 | 1 | 2;
  bend?: number; // inclinação do tronco à frente (rad)
  rArm?: number; // ângulo do braço direito (rad; 0 = pendurado, positivo = à frente/cima, negativo = para trás)
  rTool?: Tool; lArm?: number; lTool?: Tool;
  bare?: boolean; // tronco e braços em pele, tanga no lugar da roupa (operários maias)
  accent?: number; // índice da cor do cinto/tanga/faixa (0–3)
  load?: 0 | 1 | 2; // 0 nada · 1 bloco de pedra nas costas (com alça na testa) · 2 cesto
  stride?: number; // amplitude do passo (rad; 0 = parado)
  walk?: number; // fase da passada (rad)
};

// 0–9: tons de terra (operários, arqueólogos); 10–19: roupas claras/coloridas de turista (cena 8)
export const ROBE_COLORS = ["#3b3a44", "#5a4a3a", "#2f3f5f", "#6b5a48", "#8a3a3a", "#4a5a3a", "#2a2a2a", "#7a6a5a", "#c9b8a0", "#5f3a6a",
  "#e94e4e", "#f2b134", "#3fa9f5", "#8e5bd1", "#2ec4b6", "#ff7ab6", "#f4f4f4", "#2b2b2b", "#f28c28", "#4caf50"];
const SKIN = ["#b97a4e", "#c98f63", "#8d5a3b"];                 // três tons de pele
const LEG_COLORS = ["#3a3438", "#4a4038", "#5a5245", "#2c3340", "#6b5a48", "#2a2a2a", "#8a7a60", "#5a4a3a", "#a09080", "#3f3a4a"]; // calças
const ACCENT = ["#2e8b57", "#c0392b", "#d9a441", "#f1e8d6"];      // jade · vermelho · ocre · branco (cinto/tanga/faixa)

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};
/** Origem nos pés; a figura olha para +z local. Quadril em y = 0,30; ombros em (±0,15, 0,54, 0). */
const ELBOW_Y = -0.17;
const FORE = 0.55; // dobra do cotovelo para a frente (rad)
const dirRot = new THREE.Matrix4().makeRotationX(-FORE); // negativo = para a frente (+z)
const elbowT = new THREE.Matrix4().makeTranslation(0, ELBOW_Y, 0);
/** Caixa ao longo do antebraço, da distância d0 até d1 a partir do cotovelo (lado do ombro = origem). */
const along = (w: number, d0: number, d1: number, t = w) => {
  const g = new THREE.BoxGeometry(w, d1 - d0, t);
  g.translate(0, -(d0 + d1) / 2, 0);
  g.applyMatrix4(dirRot);
  g.applyMatrix4(elbowT);
  return g;
};
/** Caixa transversal (cabeça do martelo) a d do cotovelo. */
const cross = (w: number, h: number, d: number, at: number) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, -at, 0);
  g.applyMatrix4(dirRot);
  g.applyMatrix4(elbowT);
  return g;
};
// pernas: pivô no quadril (origem), pé incluso
const legGeometry = (side: number) => mergeGeometries([box(0.085, 0.3, 0.1, side * 0.055, -0.15, 0), box(0.085, 0.05, 0.14, side * 0.055, -0.275, 0.03)]);
const torsoGeometry = () => mergeGeometries([box(0.2, 0.26, 0.13, 0, 0.43, 0), box(0.26, 0.09, 0.14, 0, 0.545, 0), box(0.055, 0.07, 0.055, 0, 0.6, 0)]);
const beltGeometry = () => box(0.22, 0.06, 0.15, 0, 0.31, 0);
const loinclothGeometry = () => mergeGeometries([box(0.1, 0.15, 0.03, 0, 0.215, 0.07), box(0.1, 0.12, 0.03, 0, 0.23, -0.07)]);
const headGeometry = () => {
  const g = new THREE.SphereGeometry(0.058, 8, 6);
  g.translate(0, 0.655, 0);
  return g;
};
const headbandGeometry = () => {
  const g = new THREE.CylinderGeometry(0.061, 0.061, 0.03, 10, 1, true);
  g.translate(0, 0.67, 0);
  return g;
};
const hatGeometries = () => [
  new THREE.BufferGeometry(), // 0 = sem chapéu (vazia → nunca desenhada)
  (() => { const g = mergeGeometries([new THREE.CylinderGeometry(0.078, 0.068, 0.045, 8).translate(0, 0.715, 0), new THREE.CylinderGeometry(0.115, 0.115, 0.012, 10).translate(0, 0.693, 0)]); return g; })(), // chapéu de aba (boina/aba curta)
  (() => { const g = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.06, 0.13, 8).translate(0, 0.765, 0), new THREE.CylinderGeometry(0.09, 0.09, 0.018, 8).translate(0, 0.7, 0)]); return g; })(), // cartola
];
/** Braço (ombro → cotovelo → mão), pivô no ombro; sem ferramenta. */
const armGeometry = () => mergeGeometries([box(0.06, 0.17, 0.06, 0, -0.085, 0), along(0.055, 0, 0.15, 0.055), along(0.062, 0.13, 0.19, 0.062)]);
/** Ferramentas na mão direita/esquerda (mesmo referencial do braço). */
const toolGeometries = () => ({
  1: mergeGeometries([along(0.04, 0.17, 0.5, 0.04), cross(0.24, 0.11, 0.11, 0.44)]), // martelo de pedra
  3: along(0.035, 0.15, 1.15, 0.035), // vara comprida (fogo do forno)
  4: along(0.06, 0.19, 0.52, 0.06), // cinzel
  5: mergeGeometries([along(0.035, 0.19, 0.3, 0.035), cross(0.2, 0.03, 0.14, 0.33)]), // tábua de reboco
});
/** Cargas nas costas: bloco (alça da testa inclusa) e cesto. */
const loadGeometries = () => ({
  1: mergeGeometries([box(0.34, 0.24, 0.22, 0, 0.5, -0.2), box(0.035, 0.035, 0.22, 0, 0.7, -0.1)]),
  2: new THREE.CylinderGeometry(0.14, 0.11, 0.24, 8).translate(0, 0.4, -0.17),
});

type Props = { poses: FigurePose[] };
const std = (color: string, roughness = 0.92) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
const HIDDEN_SCALE = 0.0001;
const HIP_Y = 0.3;
const SH_R = new THREE.Vector3(0.13, 0.54, 0);
const SH_L = new THREE.Vector3(-0.13, 0.54, 0);

export const FigureSet: React.FC<Props> = ({ poses }) => {
  const frame = useCurrentFrame();
  const n = poses.length;
  const geos = useMemo(
    () => ({ legL: legGeometry(-1), legR: legGeometry(1), torso: torsoGeometry(), belt: beltGeometry(), cloth: loinclothGeometry(), head: headGeometry(), band: headbandGeometry(), hats: hatGeometries(), arm: armGeometry(), tools: toolGeometries(), loads: loadGeometries() }),
    [],
  );
  const mats = useMemo(
    () => ({
      leg: std("#ffffff", 0.95), torso: std("#ffffff"), head: std("#ffffff", 0.9), hat: std("#23222a", 0.95), arm: std("#ffffff"),
      accent: std("#ffffff", 0.9), tool: std("#4e3f2e", 0.85), stone: std("#45474c", 0.75), board: std("#e9e4d6", 0.8),
      block: std("#d8d0bd", 0.9), basket: std("#a8864a", 0.95),
    }),
    [],
  );
  const colors = useMemo(() => ({ robe: ROBE_COLORS.map((c) => new THREE.Color(c)), skin: SKIN.map((c) => new THREE.Color(c)), leg: LEG_COLORS.map((c) => new THREE.Color(c)), accent: ACCENT.map((c) => new THREE.Color(c)) }), []);
  const refs = {
    legL: useRef<THREE.InstancedMesh>(null), legR: useRef<THREE.InstancedMesh>(null), torso: useRef<THREE.InstancedMesh>(null), head: useRef<THREE.InstancedMesh>(null),
    belt: useRef<THREE.InstancedMesh>(null), cloth: useRef<THREE.InstancedMesh>(null), band: useRef<THREE.InstancedMesh>(null),
    hat1: useRef<THREE.InstancedMesh>(null), hat2: useRef<THREE.InstancedMesh>(null), armR: useRef<THREE.InstancedMesh>(null), armL: useRef<THREE.InstancedMesh>(null),
    tHammer: useRef<THREE.InstancedMesh>(null), tPole: useRef<THREE.InstancedMesh>(null), tChisel: useRef<THREE.InstancedMesh>(null), tBoard: useRef<THREE.InstancedMesh>(null),
    tHammerL: useRef<THREE.InstancedMesh>(null), tChiselL: useRef<THREE.InstancedMesh>(null), tBoardL: useRef<THREE.InstancedMesh>(null), loadBlock: useRef<THREE.InstancedMesh>(null), loadBasket: useRef<THREE.InstancedMesh>(null),
  };
  const colored = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
  const R = (a: number) => new THREE.Matrix4().makeRotationX(a);

  useLayoutEffect(() => {
    if (n === 0) return;
    const all = Object.values(refs).map((r) => r.current);
    if (all.some((p) => !p)) return;
    const set = (mesh: THREE.InstancedMesh | null, i: number, mat: THREE.Matrix4) => mesh!.setMatrixAt(i, mat);
    poses.forEach((p, i) => {
      const k = Math.max(0.001, p.scale ?? 1);
      q.setFromAxisAngle(up, p.yaw);
      v.set(p.x, p.y, p.z);
      s.set(k, k, k);
      const M = m.compose(v, q, s).clone();
      const hidden = M.clone().scale(new THREE.Vector3(HIDDEN_SCALE, HIDDEN_SCALE, HIDDEN_SCALE));
      const pick = (on: boolean, mat: THREE.Matrix4) => (on ? mat : hidden);
      // pernas balançam no quadril quando anda
      const sw = (p.stride ?? 0) * Math.sin(p.walk ?? 0);
      const hip = T(0, HIP_Y, 0);
      const hipInv = T(0, -HIP_Y, 0);
      // geometria da perna é relativa ao quadril (pivô na origem): posicionar no quadril e girar
      set(refs.legL.current, i, M.clone().multiply(hip).multiply(R(sw)));
      set(refs.legR.current, i, M.clone().multiply(hip).multiply(R(-sw)));
      // tronco/cabeça/chapéu/carga: inclinação no quadril
      const bend = p.bend ?? 0;
      const upper = bend !== 0 ? M.clone().multiply(hip).multiply(R(bend)).multiply(hipInv) : M;
      set(refs.torso.current, i, upper);
      set(refs.head.current, i, upper);
      set(refs.belt.current, i, upper);
      const bare = p.bare ?? false;
      set(refs.cloth.current, i, pick(bare, upper));
      const hat = p.hat ?? 0;
      set(refs.band.current, i, pick(bare && hat === 0, upper));
      set(refs.hat1.current, i, pick(hat === 1, upper));
      set(refs.hat2.current, i, pick(hat === 2, upper));
      set(refs.loadBlock.current, i, pick(p.load === 1, upper));
      set(refs.loadBasket.current, i, pick(p.load === 2, upper));
      // braços e ferramentas: rotação no ombro (positivo = mão para a frente/cima)
      // geometria do braço é relativa ao ombro (pivô na origem): posicionar no ombro e girar; `upper` faz o braço acompanhar a inclinação do tronco
      const armM = (sh: THREE.Vector3, angle: number) => upper.clone().multiply(T(sh.x, sh.y, sh.z)).multiply(R(-angle));
      const aR = p.rArm ?? 0;
      const aL = p.lArm ?? 0;
      const MR = armM(SH_R, aR);
      const ML = armM(SH_L, aL);
      set(refs.armR.current, i, MR);
      set(refs.armL.current, i, ML);
      const rTool = p.rTool ?? 0;
      const lTool = p.lTool ?? 0;
      set(refs.tHammer.current, i, pick(rTool === 1, MR));
      set(refs.tPole.current, i, pick(rTool === 3, MR));
      set(refs.tChisel.current, i, pick(rTool === 4, MR));
      set(refs.tBoard.current, i, pick(rTool === 5, MR));
      set(refs.tHammerL.current, i, pick(lTool === 1, ML));
      set(refs.tChiselL.current, i, pick(lTool === 4, ML));
      set(refs.tBoardL.current, i, pick(lTool === 5, ML));
      if (!colored.current) {
        const skin = colors.skin[p.robe % colors.skin.length];
        const robe = bare ? skin : colors.robe[p.robe % colors.robe.length];
        const accent = colors.accent[(p.accent ?? p.robe) % colors.accent.length];
        const leg = bare ? skin : colors.leg[p.robe % colors.leg.length];
        refs.legL.current!.setColorAt(i, leg);
        refs.legR.current!.setColorAt(i, leg);
        refs.head.current!.setColorAt(i, skin);
        for (const mesh of [refs.torso.current!, refs.armR.current!, refs.armL.current!]) mesh.setColorAt(i, robe);
        for (const mesh of [refs.belt.current!, refs.cloth.current!, refs.band.current!]) mesh.setColorAt(i, accent);
      }
    });
    if (!colored.current) {
      for (const r of Object.values(refs)) if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    for (const r of Object.values(refs)) r.current!.instanceMatrix.needsUpdate = true;
  }, [frame, poses, n]);

  if (n === 0) return null;
  const inst = (ref: React.RefObject<THREE.InstancedMesh | null>, geo: THREE.BufferGeometry, mat: THREE.Material, shadow = false) => (
    <instancedMesh ref={ref} args={[geo, mat, n]} castShadow={shadow} />
  );
  return (
    <group>
      {inst(refs.legL, geos.legL, mats.leg, true)}
      {inst(refs.legR, geos.legR, mats.leg, true)}
      {inst(refs.torso, geos.torso, mats.torso, true)}
      {inst(refs.belt, geos.belt, mats.accent)}
      {inst(refs.cloth, geos.cloth, mats.accent)}
      {inst(refs.head, geos.head, mats.head)}
      {inst(refs.band, geos.band, mats.accent)}
      {inst(refs.hat1, geos.hats[1], mats.hat)}
      {inst(refs.hat2, geos.hats[2], mats.hat)}
      {inst(refs.armR, geos.arm, mats.arm, true)}
      {inst(refs.armL, geos.arm, mats.arm, true)}
      {inst(refs.tHammer, geos.tools[1], mats.stone)}
      {inst(refs.tPole, geos.tools[3], mats.tool)}
      {inst(refs.tChisel, geos.tools[4], mats.stone)}
      {inst(refs.tBoard, geos.tools[5], mats.board)}
      {inst(refs.tHammerL, geos.tools[1], mats.stone)}
      {inst(refs.tChiselL, geos.tools[4], mats.stone)}
      {inst(refs.tBoardL, geos.tools[5], mats.board)}
      {inst(refs.loadBlock, geos.loads[1], mats.block, true)}
      {inst(refs.loadBasket, geos.loads[2], mats.basket)}
    </group>
  );
};
