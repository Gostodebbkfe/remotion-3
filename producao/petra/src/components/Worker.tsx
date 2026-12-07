import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ROBE_COLORS, type FigurePose } from "./Figure";

// Trabalhador de Petra — figura instanciada própria do vídeo (o Figure do motor fica intocado): mesma escala
// (0,7 u = 1,75 m), mesmas convenções (origem nos pés, olha para +z, quadril em 0,30, ombros em ±0,13/0,54, braço com
// pivô no ombro e ângulo positivo = mão para a frente) e os mesmos campos de pose do Figure, para o People.tsx continuar
// montando as cenas do mesmo jeito. O que mudou para as câmeras próximas (represa, banqueta do Tesouro, Qasr, trincheira):
// túnica até o joelho com cinto e nó, faixa a tiracolo, mangas curtas com antebraço e mão em pele, cabelo e barba,
// lenço de cabeça com ponta e cordão (ou turbante, ou chapéu), sandálias, maço de madeira e cesto na cabeça além das
// ferramentas e cargas do Figure. As cores por instância são refeitas a cada quadro (no Figure eram fixadas no 1º
// quadro: quando o número de figuras mudava — grupos ligando e desligando — as novas saíam brancas).
export type Tool = 0 | 1 | 3 | 4 | 5 | 6 | 7; // nenhuma · martelo de pedra · vara · cinzel/ponteira · tábua · maço de madeira · embrulho na mão
export type Hat = 0 | 1 | 2 | 3 | 4; // nenhum (cabelo + barba) · chapéu de aba · cartola · lenço de cabeça · turbante
export type Load = 0 | 1 | 2 | 3; // nada · bloco nas costas (alça na testa) · cesto nas costas · cesto na cabeça
export type WorkerPose = Omit<FigurePose, "hat" | "rTool" | "lTool" | "load"> & {
  hat?: Hat;
  rTool?: Tool;
  lTool?: Tool;
  load?: Load;
  beard?: boolean; // barba (padrão: sim)
  sash?: boolean; // faça a tiracolo (padrão: sim quando não está despido)
  hair?: number; // índice da cor do cabelo/barba (0–3; padrão = robe)
};

const SKIN = ["#b97a4e", "#c98f63", "#8d5a3b", "#a66b45"]; // quatro tons de pele
const LEG_COLORS = ["#3a3438", "#4a4038", "#5a5245", "#2c3340", "#6b5a48", "#2a2a2a", "#8a7a60", "#5a4a3a", "#a09080", "#3f3a4a"]; // calças
const ACCENT = ["#b7452f", "#d9a441", "#f1e8d6", "#3a5f7a"]; // vermelho · ocre · creme · azul (cinto, tanga, cordão)
const CLOTH = ["#efe3c8", "#e2d2ad", "#d2be92", "#f4ecd9"]; // lenços de cabeça e turbantes (creme/areia)
const HAIR = ["#2a1d14", "#3b2a1a", "#4d4a46", "#1b1b1b"];

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};
/** Origem nos pés; a figura olha para +z local. Quadril em y = 0,30; ombros em (±0,13, 0,54, 0). */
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
/** Esfera na mão (embrulho) — mesmo referencial do braço. */
const handBall = (r: number) => {
  const g = new THREE.SphereGeometry(r, 8, 6);
  g.translate(0, -0.24, 0);
  g.applyMatrix4(dirRot);
  g.applyMatrix4(elbowT);
  return g;
};
// pernas: pivô no quadril (origem), pé incluso; sandálias em malha própria (cor fixa), com a mesma matriz da perna
const legGeometry = (side: number) => mergeGeometries([box(0.085, 0.3, 0.1, side * 0.055, -0.15, 0), box(0.085, 0.045, 0.14, side * 0.055, -0.2675, 0.03)]);
const sandalGeometry = (side: number) => box(0.1, 0.02, 0.17, side * 0.055, -0.29, 0.035);
// tronco com ombros, pescoço e a barra da túnica até o joelho
const torsoGeometry = () => mergeGeometries([box(0.2, 0.26, 0.13, 0, 0.43, 0), box(0.26, 0.09, 0.14, 0, 0.545, 0), box(0.055, 0.07, 0.055, 0, 0.6, 0), box(0.23, 0.14, 0.15, 0, 0.24, 0)]);
// cinto com nó
const beltGeometry = () => mergeGeometries([box(0.235, 0.06, 0.16, 0, 0.31, 0), box(0.05, 0.05, 0.04, 0.06, 0.31, 0.085)]);
const loinclothGeometry = () => mergeGeometries([box(0.1, 0.15, 0.03, 0, 0.215, 0.07), box(0.1, 0.12, 0.03, 0, 0.23, -0.07)]);
/** Faixa a tiracolo: do ombro direito ao quadril esquerdo, sobre a túnica. */
const sashGeometry = () => {
  const g = new THREE.BoxGeometry(0.07, 0.36, 0.025);
  g.translate(0, 0, 0.072);
  g.rotateZ(0.55);
  g.translate(0, 0.435, 0);
  return g;
};
const headGeometry = () => {
  const g = new THREE.SphereGeometry(0.058, 10, 8);
  g.scale(1, 1.08, 1);
  g.translate(0, 0.655, 0);
  return g;
};
const hairGeometry = () => mergeGeometries([box(0.125, 0.045, 0.125, 0, 0.697, -0.004), box(0.125, 0.06, 0.05, 0, 0.66, -0.042)]);
const beardGeometry = () => box(0.078, 0.062, 0.045, 0, 0.612, 0.038);
/** Lenço de cabeça: faixa em volta da cabeça, topo fechado e ponta solta atrás. */
const scarfGeometry = () =>
  mergeGeometries([
    new THREE.CylinderGeometry(0.0665, 0.0665, 0.055, 10, 1, true).translate(0, 0.685, 0),
    new THREE.CylinderGeometry(0.0665, 0.03, 0.03, 10, 1, false).translate(0, 0.727, 0),
    box(0.065, 0.2, 0.028, 0, 0.6, -0.075),
    box(0.06, 0.03, 0.03, 0, 0.7, -0.068),
  ]);
const turbanGeometry = () => mergeGeometries([new THREE.CylinderGeometry(0.072, 0.064, 0.075, 10, 1, false).translate(0, 0.69, 0), box(0.05, 0.04, 0.05, 0.03, 0.737, 0.01)]);
/** Cordão do lenço / faixa de testa (por cima do lenço ou do cabelo). */
const bandGeometry = () => {
  const g = new THREE.CylinderGeometry(0.069, 0.069, 0.028, 10, 1, true);
  g.translate(0, 0.672, 0);
  return g;
};
const hatGeometries = () => [
  new THREE.BufferGeometry(), // 0 = sem chapéu (vazia → nunca desenhada)
  (() => { const g = mergeGeometries([new THREE.CylinderGeometry(0.078, 0.068, 0.045, 8).translate(0, 0.715, 0), new THREE.CylinderGeometry(0.115, 0.115, 0.012, 10).translate(0, 0.693, 0)]); return g; })(), // chapéu de aba
  (() => { const g = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.06, 0.13, 8).translate(0, 0.765, 0), new THREE.CylinderGeometry(0.09, 0.09, 0.018, 8).translate(0, 0.7, 0)]); return g; })(), // cartola
];
/** Braço em duas malhas com a mesma matriz (pivô no ombro): manga curta (cor da roupa) e antebraço + mão (pele). */
const sleeveGeometry = () => box(0.064, 0.17, 0.064, 0, -0.085, 0);
const forearmGeometry = () => mergeGeometries([along(0.052, 0, 0.15, 0.052), along(0.06, 0.13, 0.19, 0.06)]);
/** Ferramentas na mão direita/esquerda (mesmo referencial do braço). */
const toolGeometries = () => ({
  1: mergeGeometries([along(0.04, 0.17, 0.5, 0.04), cross(0.24, 0.11, 0.11, 0.44)]), // martelo de pedra
  3: along(0.035, 0.15, 1.15, 0.035), // vara comprida
  4: mergeGeometries([along(0.045, 0.19, 0.5, 0.045), box(0.03, 0.1, 0.03, 0, -0.52, 0).applyMatrix4(dirRot).applyMatrix4(elbowT)]), // ponteira/cinzel comprido
  5: mergeGeometries([along(0.035, 0.19, 0.3, 0.035), cross(0.2, 0.03, 0.14, 0.33)]), // tábua
  6: mergeGeometries([along(0.04, 0.17, 0.46, 0.04), cross(0.16, 0.12, 0.12, 0.4)]), // maço de madeira
  7: handBall(0.1), // embrulho de pano na mão
});
/** Cargas: bloco (alça da testa inclusa), cesto nas costas, cesto na cabeça. */
const loadGeometries = () => ({
  1: mergeGeometries([box(0.34, 0.24, 0.22, 0, 0.5, -0.2), box(0.035, 0.035, 0.22, 0, 0.7, -0.1)]),
  2: new THREE.CylinderGeometry(0.14, 0.11, 0.24, 8).translate(0, 0.4, -0.17),
  3: new THREE.CylinderGeometry(0.13, 0.1, 0.22, 8).translate(0, 0.83, 0),
});

type Props = { poses: WorkerPose[] };
const std = (color: string, roughness = 0.92) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
const HIDDEN_SCALE = 0.0001;
const HIP_Y = 0.3;
const SH_R = new THREE.Vector3(0.13, 0.54, 0);
const SH_L = new THREE.Vector3(-0.13, 0.54, 0);

export const WorkerSet: React.FC<Props> = ({ poses }) => {
  const frame = useCurrentFrame();
  const n = poses.length;
  const geos = useMemo(
    () => ({
      legL: legGeometry(-1), legR: legGeometry(1), footL: sandalGeometry(-1), footR: sandalGeometry(1), torso: torsoGeometry(), belt: beltGeometry(), cloth: loinclothGeometry(),
      sash: sashGeometry(), head: headGeometry(), hair: hairGeometry(), beard: beardGeometry(), scarf: scarfGeometry(), turban: turbanGeometry(), band: bandGeometry(), hats: hatGeometries(),
      sleeve: sleeveGeometry(), fore: forearmGeometry(), tools: toolGeometries(), loads: loadGeometries(),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      leg: std("#ffffff", 0.95), torso: std("#ffffff"), head: std("#ffffff", 0.9), hat: std("#23222a", 0.95), sleeve: std("#ffffff"), fore: std("#ffffff", 0.9),
      accent: std("#ffffff", 0.9), cloth: std("#ffffff", 0.95), hair: std("#ffffff", 0.95), sandal: std("#4a3222", 0.95),
      tool: std("#4e3f2e", 0.85), stone: std("#45474c", 0.75), board: std("#e9e4d6", 0.8), wood: std("#6b4a2b", 0.85),
      block: std("#d8d0bd", 0.9), basket: std("#a8864a", 0.95), bundle: std("#c9b48a", 0.95),
    }),
    [],
  );
  const colors = useMemo(
    () => ({ robe: ROBE_COLORS.map((c) => new THREE.Color(c)), skin: SKIN.map((c) => new THREE.Color(c)), leg: LEG_COLORS.map((c) => new THREE.Color(c)), accent: ACCENT.map((c) => new THREE.Color(c)), cloth: CLOTH.map((c) => new THREE.Color(c)), hair: HAIR.map((c) => new THREE.Color(c)) }),
    [],
  );
  const refs = {
    legL: useRef<THREE.InstancedMesh>(null), legR: useRef<THREE.InstancedMesh>(null), footL: useRef<THREE.InstancedMesh>(null), footR: useRef<THREE.InstancedMesh>(null),
    torso: useRef<THREE.InstancedMesh>(null), head: useRef<THREE.InstancedMesh>(null), belt: useRef<THREE.InstancedMesh>(null), cloth: useRef<THREE.InstancedMesh>(null),
    sash: useRef<THREE.InstancedMesh>(null), hair: useRef<THREE.InstancedMesh>(null), beard: useRef<THREE.InstancedMesh>(null), scarf: useRef<THREE.InstancedMesh>(null),
    turban: useRef<THREE.InstancedMesh>(null), band: useRef<THREE.InstancedMesh>(null), hat1: useRef<THREE.InstancedMesh>(null), hat2: useRef<THREE.InstancedMesh>(null),
    armR: useRef<THREE.InstancedMesh>(null), armL: useRef<THREE.InstancedMesh>(null), foreR: useRef<THREE.InstancedMesh>(null), foreL: useRef<THREE.InstancedMesh>(null),
    tHammer: useRef<THREE.InstancedMesh>(null), tPole: useRef<THREE.InstancedMesh>(null), tChisel: useRef<THREE.InstancedMesh>(null), tBoard: useRef<THREE.InstancedMesh>(null), tMallet: useRef<THREE.InstancedMesh>(null), tBundle: useRef<THREE.InstancedMesh>(null),
    tHammerL: useRef<THREE.InstancedMesh>(null), tChiselL: useRef<THREE.InstancedMesh>(null), tBoardL: useRef<THREE.InstancedMesh>(null), tMalletL: useRef<THREE.InstancedMesh>(null),
    loadBlock: useRef<THREE.InstancedMesh>(null), loadBasket: useRef<THREE.InstancedMesh>(null), loadHead: useRef<THREE.InstancedMesh>(null),
  };
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const hiddenV = useMemo(() => new THREE.Vector3(HIDDEN_SCALE, HIDDEN_SCALE, HIDDEN_SCALE), []);
  const col = useMemo(() => new THREE.Color(), []);
  const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
  const R = (a: number) => new THREE.Matrix4().makeRotationX(a);

  useLayoutEffect(() => {
    if (n === 0) return;
    const all = Object.values(refs).map((r) => r.current);
    if (all.some((p) => !p)) return;
    const set = (mesh: THREE.InstancedMesh | null, i: number, mat: THREE.Matrix4) => mesh!.setMatrixAt(i, mat);
    const tint = (mesh: THREE.InstancedMesh | null, i: number, c: THREE.Color) => mesh!.setColorAt(i, c);
    poses.forEach((p, i) => {
      const k = Math.max(0.001, p.scale ?? 1);
      q.setFromAxisAngle(up, p.yaw);
      v.set(p.x, p.y, p.z);
      s.set(k, k, k);
      const M = m.compose(v, q, s).clone();
      const hidden = M.clone().scale(hiddenV);
      const pick = (on: boolean, mat: THREE.Matrix4) => (on ? mat : hidden);
      // pernas (com sandálias) balançam no quadril quando anda
      const sw = (p.stride ?? 0) * Math.sin(p.walk ?? 0);
      const hip = T(0, HIP_Y, 0);
      const hipInv = T(0, -HIP_Y, 0);
      const LL = M.clone().multiply(hip).multiply(R(sw));
      const LR = M.clone().multiply(hip).multiply(R(-sw));
      set(refs.legL.current, i, LL);
      set(refs.legR.current, i, LR);
      set(refs.footL.current, i, LL);
      set(refs.footR.current, i, LR);
      // tronco/cabeça/chapéu/carga: inclinação no quadril
      const bend = p.bend ?? 0;
      const upper = bend !== 0 ? M.clone().multiply(hip).multiply(R(bend)).multiply(hipInv) : M;
      const bare = p.bare ?? false;
      const hat = p.hat ?? 0;
      set(refs.torso.current, i, upper);
      set(refs.belt.current, i, upper);
      set(refs.cloth.current, i, pick(bare, upper));
      set(refs.sash.current, i, pick(p.sash ?? !bare, upper));
      set(refs.head.current, i, upper);
      set(refs.hair.current, i, pick(hat !== 3 && hat !== 4, upper));
      set(refs.beard.current, i, pick(p.beard ?? true, upper));
      set(refs.scarf.current, i, pick(hat === 3, upper));
      set(refs.turban.current, i, pick(hat === 4, upper));
      set(refs.band.current, i, pick(hat === 0 || hat === 3, upper));
      set(refs.hat1.current, i, pick(hat === 1, upper));
      set(refs.hat2.current, i, pick(hat === 2, upper));
      const load = p.load ?? 0;
      set(refs.loadBlock.current, i, pick(load === 1, upper));
      set(refs.loadBasket.current, i, pick(load === 2, upper));
      set(refs.loadHead.current, i, pick(load === 3, upper));
      // braços e ferramentas: rotação no ombro (positivo = mão para a frente/cima), acompanhando a inclinação do tronco
      const armM = (sh: THREE.Vector3, angle: number) => upper.clone().multiply(T(sh.x, sh.y, sh.z)).multiply(R(-angle));
      const MR = armM(SH_R, p.rArm ?? 0);
      const ML = armM(SH_L, p.lArm ?? 0);
      set(refs.armR.current, i, MR);
      set(refs.armL.current, i, ML);
      set(refs.foreR.current, i, MR);
      set(refs.foreL.current, i, ML);
      const rT = p.rTool ?? 0;
      const lT = p.lTool ?? 0;
      set(refs.tHammer.current, i, pick(rT === 1, MR));
      set(refs.tPole.current, i, pick(rT === 3, MR));
      set(refs.tChisel.current, i, pick(rT === 4, MR));
      set(refs.tBoard.current, i, pick(rT === 5, MR));
      set(refs.tMallet.current, i, pick(rT === 6, MR));
      set(refs.tBundle.current, i, pick(rT === 7, MR));
      set(refs.tHammerL.current, i, pick(lT === 1, ML));
      set(refs.tChiselL.current, i, pick(lT === 4, ML));
      set(refs.tBoardL.current, i, pick(lT === 5, ML));
      set(refs.tMalletL.current, i, pick(lT === 6, ML));
      // cores por instância (toda hora, porque as figuras mudam de grupo e de quantidade entre quadros)
      const skin = colors.skin[p.robe % colors.skin.length];
      const robe = bare ? skin : colors.robe[p.robe % colors.robe.length];
      const accent = colors.accent[(p.accent ?? p.robe) % colors.accent.length];
      const leg = bare ? skin : colors.leg[p.robe % colors.leg.length];
      const hair = colors.hair[(p.hair ?? p.robe) % colors.hair.length];
      for (const mesh of [refs.legL.current!, refs.legR.current!]) tint(mesh, i, leg);
      for (const mesh of [refs.torso.current!, refs.armR.current!, refs.armL.current!]) tint(mesh, i, robe);
      for (const mesh of [refs.head.current!, refs.foreR.current!, refs.foreL.current!]) tint(mesh, i, skin);
      for (const mesh of [refs.belt.current!, refs.cloth.current!]) tint(mesh, i, accent);
      tint(refs.sash.current, i, colors.accent[((p.accent ?? p.robe) + 2) % colors.accent.length]);
      tint(refs.band.current, i, accent);
      tint(refs.hair.current, i, hair);
      tint(refs.beard.current, i, hair);
      tint(refs.scarf.current, i, col.copy(colors.cloth[(p.robe * 7 + (p.accent ?? 0)) % colors.cloth.length]));
      tint(refs.turban.current, i, col.copy(colors.cloth[(p.robe * 3 + 1) % colors.cloth.length]));
    });
    for (const r of Object.values(refs)) {
      r.current!.instanceMatrix.needsUpdate = true;
      if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true;
    }
  }, [frame, poses, n, colors]);

  if (n === 0) return null;
  const inst = (ref: React.RefObject<THREE.InstancedMesh | null>, geo: THREE.BufferGeometry, mat: THREE.Material, shadow = false) => (
    <instancedMesh ref={ref} args={[geo, mat, n]} castShadow={shadow} frustumCulled={false} />
  );
  return (
    <group>
      {inst(refs.legL, geos.legL, mats.leg, true)}
      {inst(refs.legR, geos.legR, mats.leg, true)}
      {inst(refs.footL, geos.footL, mats.sandal)}
      {inst(refs.footR, geos.footR, mats.sandal)}
      {inst(refs.torso, geos.torso, mats.torso, true)}
      {inst(refs.belt, geos.belt, mats.accent)}
      {inst(refs.cloth, geos.cloth, mats.accent)}
      {inst(refs.sash, geos.sash, mats.accent)}
      {inst(refs.head, geos.head, mats.head)}
      {inst(refs.hair, geos.hair, mats.hair)}
      {inst(refs.beard, geos.beard, mats.hair)}
      {inst(refs.scarf, geos.scarf, mats.cloth)}
      {inst(refs.turban, geos.turban, mats.cloth)}
      {inst(refs.band, geos.band, mats.accent)}
      {inst(refs.hat1, geos.hats[1], mats.hat)}
      {inst(refs.hat2, geos.hats[2], mats.hat)}
      {inst(refs.armR, geos.sleeve, mats.sleeve, true)}
      {inst(refs.armL, geos.sleeve, mats.sleeve, true)}
      {inst(refs.foreR, geos.fore, mats.fore)}
      {inst(refs.foreL, geos.fore, mats.fore)}
      {inst(refs.tHammer, geos.tools[1], mats.stone)}
      {inst(refs.tPole, geos.tools[3], mats.tool)}
      {inst(refs.tChisel, geos.tools[4], mats.stone)}
      {inst(refs.tBoard, geos.tools[5], mats.board)}
      {inst(refs.tMallet, geos.tools[6], mats.wood)}
      {inst(refs.tBundle, geos.tools[7], mats.bundle)}
      {inst(refs.tHammerL, geos.tools[1], mats.stone)}
      {inst(refs.tChiselL, geos.tools[4], mats.stone)}
      {inst(refs.tBoardL, geos.tools[5], mats.board)}
      {inst(refs.tMalletL, geos.tools[6], mats.wood)}
      {inst(refs.loadBlock, geos.loads[1], mats.block, true)}
      {inst(refs.loadBasket, geos.loads[2], mats.basket)}
      {inst(refs.loadHead, geos.loads[3], mats.basket)}
    </group>
  );
};
