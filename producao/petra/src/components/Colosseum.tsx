// O Coliseu (Amphitheatrum Flavium) em low-poly, 1 u3d = 1 m. Tudo aqui lê props 0–1 vindas das trilhas (World.tsx):
//   build     — a obra sobe: varredura angular × andar (vão i do andar L aparece quando build ≥ τ(i, L))
//   ruin      — anel externo SUL desabado (terremoto de 1349): os vãos sul caem em cascata e vira entulho
//   floor     — piso da arena (tábuas + areia); floorCut — quarto SE removido para ver o hipogeu
//   masts     — 240 mastros do velário erguidos; velarium — lona estendida em 24 setores
//   crowd     — plateia (instanciada, enche em ordem aleatória); weed — mato na arquibancada
//   lift      — jaula do leão subindo pelo alçapão (cena 6); show — gladiadores na arena
//   buttress  — contrafortes de tijolo (Stern 1820 / Valadier 1826) nos tocos do anel norte
//   modernFloor — plataforma moderna parcial na arena (hoje)
import { useMemo } from "react";
import * as THREE from "three";
import { Bar } from "./Bar";
import { FigureSet, type FigurePose } from "./Figure";
import { MATTE } from "../theme";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CONE, UNIT_CYLINDER, UNIT_SPHERE, ringGeometry, ringSectorGeometry, sectorGeometry, segment, yawTilt, type Instance } from "./Instanced";
import { Lion } from "./Lion";
import {
  ARENA_A, ARENA_B, BAY_ANGLE, BAYS, COLOSSEUM_A, COLOSSEUM_B, COLOSSEUM_H, HYPOGEUM_Y, INNER_A, INNER_B, LEVEL_Y, MASTS, MAST_H, PODIUM_Y,
  bayIsSouth, ell, ellNormal,
} from "./siteConstants";

const LEVEL_H = [0, 1, 2, 3].map((L) => LEVEL_Y[L + 1] - LEVEL_Y[L]);
const FACADE_DEPTH = 1.6;
const BAY_W = 6.8;

/** Jaulas do hipogeu ao longo do corredor central (alternando os lados); `lionYaw` = para onde o leão olha. A cela (8,5 · 4,5) é do poço do elevador. */
const HYPO_CAGES: { x: number; z: number; lion: boolean; lionYaw: number }[] = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11].map((k) => ({
  x: -30 + k * 5.5,
  z: k % 2 ? 4.5 : -4.5,
  lion: k === 3 || k === 5 || k === 9,
  lionYaw: k === 9 ? 2.6 : -2.2,
}));
/** Paredes do poço do elevador (centro [6, ·, 6.5]; vão interno 3,8 × 3,8), do fundo do hipogeu até a arena. */
const SHAFT: { p: Vec3; s: Vec3 }[] = [
  { p: [6, HYPOGEUM_Y / 2, 6.5 - 2.25], s: [5.2, -HYPOGEUM_Y, 0.7] },
  { p: [6, HYPOGEUM_Y / 2, 6.5 + 2.25], s: [5.2, -HYPOGEUM_Y, 0.7] },
  { p: [6 + 2.25, HYPOGEUM_Y / 2, 6.5], s: [0.7, -HYPOGEUM_Y, 3.8] },
  { p: [6 - 2.25, HYPOGEUM_Y / 2, 6.5], s: [0.7, -HYPOGEUM_Y, 3.8] },
];
/** Amarração das 4 cordas da jaula (cantos do topo, em coordenadas locais). */
const LIFT_ROPES: [number, number][] = [
  [-1.2, -1.2],
  [1.2, -1.2],
  [-1.2, 1.2],
  [1.2, 1.2],
];

const rectWithHole = (w: number, h: number, hole: (p: THREE.Path) => void, depth: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  const p = new THREE.Path();
  hole(p);
  s.holes.push(p);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
};

/** Vão de arcada: retângulo W×11 com arco de 4,2 × 7,05 m (medidas reais do térreo). */
const useArcadeGeometry = () =>
  useMemo(() => {
    const aw = 4.2;
    const ah = 7.05;
    return rectWithHole(BAY_W, 11, (p) => {
      p.moveTo(-aw / 2, 0);
      p.lineTo(-aw / 2, ah - aw / 2);
      p.absarc(0, ah - aw / 2, aw / 2, Math.PI, 0, true);
      p.lineTo(aw / 2, 0);
      p.closePath();
    }, FACADE_DEPTH);
  }, []);
/** Ático: retângulo W×14,15 com uma janela quadrada. */
const useAtticGeometry = () =>
  useMemo(() => {
    const ww = 1.5;
    const wh = 2.2;
    const cy = 8.5;
    return rectWithHole(BAY_W, LEVEL_H[3], (p) => {
      p.moveTo(-ww / 2, cy - wh / 2);
      p.lineTo(ww / 2, cy - wh / 2);
      p.lineTo(ww / 2, cy + wh / 2);
      p.lineTo(-ww / 2, cy + wh / 2);
      p.closePath();
    }, FACADE_DEPTH);
  }, []);

/**
 * Movimento de um vão que cai (0 ≤ fall ≤ 1): fase 1 (0–0,3) o vão tomba para fora (inclina até 0,22 rad sobre a base);
 * fase 2 (0,3–1) despenca: voa para fora (mais longe nos andares de cima), gira até ~1,5 rad e afunda abaixo do solo.
 */
const fallMotion = (fall: number, L: number) => {
  const u = clamp((fall - 0.3) / 0.7, 0, 1);
  const lean = clamp(fall / 0.3, 0, 1);
  return {
    tilt: -(0.22 * lean + 1.25 * u),
    push: 0.8 * lean + u * (7 + 4 * L),
    drop: u * u * (LEVEL_Y[L] + 13),
    twist: u * 0.3 * (L % 2 ? 1 : -1),
    roll: u * 0.2 * (L % 2 ? -1 : 1),
    shrink: 1 - 0.3 * u,
  };
};

/**
 * Vãos de uma fachada em elipse (a, b): 80 vãos × 3 arcadas + ático. A obra sobe por varredura (vão i do andar L aparece
 * quando build ≥ τ(i, L)); no anel externo sul (outer = true), `ruin` derruba os vãos em cascata de leste para oeste.
 */
const bays = (a: number, b: number, mode: "outer" | "inner" | "none", lead: number, attic: boolean, build: number, ruin: number): Instance[] => {
  const out: Instance[] = [];
  for (let L = 0; L < 4; L++) {
    if ((L === 3) !== attic) continue;
    const sy = L === 3 ? 1 : LEVEL_H[L] / 11;
    for (let i = 0; i < BAYS; i++) {
      const t0 = i * BAY_ANGLE;
      const t1 = t0 + BAY_ANGLE;
      const tm = (t0 + t1) / 2;
      const p0 = ell(a, b, t0);
      const p1 = ell(a, b, t1);
      const chord = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
      const n = ellNormal(a, b, tm);
      const pm = ell(a, b, tm);
      const tau = 0.04 + 0.92 * ((L + i / BAYS) / 4) - lead;
      const g = clamp((build - tau) / 0.05, 0, 1);
      if (g <= 0) continue;
      // cascata do desabamento (terremoto de 1349): leste → oeste, andares de cima primeiro;
      // no anel interno só caem o 3º andar e o ático, um pouco depois do externo (fica a "carcaça" de parede radial)
      const south = mode !== "none" && bayIsSouth(i) && (mode === "outer" || L >= 2);
      const delay = (i / BAYS) * 0.5 + (3 - L) * 0.05 + (mode === "inner" ? 0.3 : 0);
      const fall = south ? clamp((ruin * 1.5 - delay) / 0.45, 0, 1) : 0;
      if (fall >= 1) continue;
      const m = fallMotion(fall, L);
      const yaw = Math.atan2(-n[0], -n[2]);
      out.push({
        p: [pm[0] + n[0] * m.push, LEVEL_Y[L] - m.drop, pm[2] + n[2] * m.push],
        q: yawTilt(yaw + m.twist, m.tilt, m.roll),
        s: [(chord / BAY_W) * m.shrink, sy * g * m.shrink, 1],
      });
    }
  }
  return out;
};

export type ColosseumProps = {
  build: number;
  ruin: number;
  floor: number;
  floorCut: number;
  masts: number;
  velarium: number;
  crowd: number;
  weed: number;
  lift: number;
  show: number;
  buttress: number;
  modernFloor: number;
};

/** Degraus da arquibancada (cavea): 3 maeniana separados por corredores (praecinctiones). Cada item = anel [u0,u1] na altura y. */
const CAVEA = (() => {
  const rows: { run: number; rise: number }[] = [];
  const push = (n: number, run: number, rise: number) => {
    for (let k = 0; k < n; k++) rows.push({ run, rise });
  };
  push(20, 0.8, 0.45);
  rows.push({ run: 2.5, rise: 0 });
  push(22, 0.55, 0.45);
  rows.push({ run: 2.5, rise: 0 });
  push(16, 0.45, 0.45);
  const a0 = ARENA_A + 1;
  const b0 = ARENA_B + 1;
  const a1 = INNER_A - 1.2;
  const b1 = INNER_B - 1.2;
  const total = rows.reduce((acc, r) => acc + r.run, 0);
  let r = 0;
  let y = PODIUM_Y;
  const out: { a0: number; b0: number; a1: number; b1: number; y: number; h: number; tier: number }[] = [];
  let tier = 0;
  for (const row of rows) {
    const ua = r / total;
    r += row.run;
    const ub = r / total;
    const h = row.rise > 0 ? row.rise : 0.12;
    out.push({ a0: a0 + ua * (a1 - a0), b0: b0 + ua * (b1 - b0), a1: a0 + ub * (a1 - a0), b1: b0 + ub * (b1 - b0), y, h, tier });
    y += row.rise;
    if (row.rise === 0) tier++;
  }
  return { rows: out, top: y, a0, b0, a1, b1 };
})();

export const Colosseum: React.FC<ColosseumProps> = ({ build, ruin, floor, floorCut, masts: mastsProp, velarium, crowd, weed, lift, show, buttress, modernFloor }) => {
  const arcade = useArcadeGeometry();
  const attic = useAtticGeometry();

  const mats = useMemo(
    () => ({
      travertine: new THREE.MeshStandardMaterial({ color: "#dccfb4", ...MATTE }),
      travertineDark: new THREE.MeshStandardMaterial({ color: "#c9bb9c", ...MATTE }),
      tuff: new THREE.MeshStandardMaterial({ color: "#8d7a66", ...MATTE }), // tufo cinza-pardo
      brick: new THREE.MeshStandardMaterial({ color: "#9c5a3c", ...MATTE }),
      pit: new THREE.MeshStandardMaterial({ color: "#3e3a36", ...MATTE }),
      concrete: new THREE.MeshStandardMaterial({ color: "#9a9283", ...MATTE }),
      marble: new THREE.MeshStandardMaterial({ color: "#e6dfd0", ...MATTE }),
      sand: new THREE.MeshStandardMaterial({ color: "#d6bd8c", ...MATTE, transparent: true }),
      sandCut: new THREE.MeshStandardMaterial({ color: "#d6bd8c", ...MATTE, transparent: true }),
      wood: new THREE.MeshStandardMaterial({ color: "#7a5a38", ...MATTE }),
      canvas: new THREE.MeshStandardMaterial({ color: "#ece2cb", ...MATTE, side: THREE.DoubleSide, transparent: true }),
      rope: new THREE.MeshStandardMaterial({ color: "#c9b48a", ...MATTE }),
      ropeDark: new THREE.MeshStandardMaterial({ color: "#a08a62", ...MATTE }),
      iron: new THREE.MeshStandardMaterial({ color: "#3a3d42", ...MATTE }),
      rubble: new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }),
      dust: new THREE.MeshStandardMaterial({ color: "#d9cdb2", ...MATTE, transparent: true, opacity: 0.45, depthWrite: false }),
      dustSoft: new THREE.MeshStandardMaterial({ color: "#e4dac4", ...MATTE, transparent: true, opacity: 0.22, depthWrite: false }),
      woodDark: new THREE.MeshStandardMaterial({ color: "#5e452b", ...MATTE }),
      weed: new THREE.MeshStandardMaterial({ color: "#5f8a3c", ...MATTE }),
      crowd: new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }),
      lion: new THREE.MeshStandardMaterial({ color: "#c9924a", ...MATTE }),
      mane: new THREE.MeshStandardMaterial({ color: "#7a4b22", ...MATTE }),
      platform: new THREE.MeshStandardMaterial({ color: "#8d6a44", ...MATTE, transparent: true }),
    }),
    [],
  );

  const outerArcade = useMemo(() => bays(COLOSSEUM_A, COLOSSEUM_B, "outer", 0, false, build, ruin), [build, ruin]);
  const outerAttic = useMemo(() => bays(COLOSSEUM_A, COLOSSEUM_B, "outer", 0, true, build, ruin), [build, ruin]);
  const innerArcade = useMemo(() => bays(INNER_A, INNER_B, "inner", 0.04, false, build, ruin), [build, ruin]);
  const innerAttic = useMemo(() => bays(INNER_A, INNER_B, "inner", 0.04, true, build, ruin), [build, ruin]);

  /** Meias-colunas engastadas nos pilares (3 andares). */
  const columns = useMemo(() => {
    const out: Instance[] = [];
    for (let L = 0; L < 3; L++) {
      const h = LEVEL_H[L] - 1.8;
      for (let i = 0; i < BAYS; i++) {
        const t = i * BAY_ANGLE;
        const tau = 0.04 + 0.92 * ((L + (i - 0.5) / BAYS) / 4);
        const g = clamp((build - tau) / 0.05, 0, 1);
        if (g <= 0) continue;
        const p = ell(COLOSSEUM_A, COLOSSEUM_B, t);
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
        if (bayIsSouth(i)) {
          // as meias-colunas do anel sul caem junto com os vãos (mesma cascata, levemente antes)
          const fall = clamp((ruin * 1.5 - ((i - 0.5) / BAYS) * 0.5 - (3 - L) * 0.05 - 0.03) / 0.45, 0, 1);
          if (fall >= 1) continue;
          const m = fallMotion(fall, L);
          const cx = p[0] - n[0] * 0.35;
          const cz = p[2] - n[2] * 0.35;
          const hh = h * g;
          const cy = LEVEL_Y[L] + hh / 2;
          // o centro da coluna acompanha a inclinação sobre a base
          const half = hh / 2;
          const ox = -Math.sin(m.tilt) * half; // deslocamento do topo no plano local (n → para fora)
          out.push({ p: [cx + n[0] * (m.push + ox), cy - m.drop + (Math.cos(m.tilt) - 1) * half, cz + n[2] * (m.push + ox)], q: yawTilt(Math.atan2(-n[0], -n[2]), m.tilt, 0), s: [0.55 * m.shrink, hh * m.shrink, 0.55 * m.shrink] });
          continue;
        }
        out.push({ p: [p[0] - n[0] * 0.35, LEVEL_Y[L] + (h * g) / 2, p[2] - n[2] * 0.35], s: [0.55, h * g, 0.55] });
      }
    }
    return out;
  }, [build, ruin]);

  /** Lajes dos ambulatórios no lado sul: um trecho por vão, que despenca junto com o vão externo (as abóbadas vão com a fachada). */
  const slabSouth = useMemo(() => {
    const out: Instance[] = [];
    for (let L = 1; L < 4; L++) {
      for (let i = 0; i < BAYS; i++) {
        if (!bayIsSouth(i)) continue;
        const tm = (i + 0.5) * BAY_ANGLE;
        const po = ell(COLOSSEUM_A - FACADE_DEPTH, COLOSSEUM_B - FACADE_DEPTH, tm);
        const pi = ell(INNER_A + 0.6, INNER_B + 0.6, tm);
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, tm);
        const len = Math.hypot(po[0] - pi[0], po[2] - pi[2]);
        const chord = 2 * Math.sin(BAY_ANGLE / 2) * Math.hypot(COLOSSEUM_A * Math.sin(tm), COLOSSEUM_B * Math.cos(tm));
        const delay = (i / BAYS) * 0.5 + (3 - L) * 0.05 + 0.03;
        const fall = clamp((ruin * 1.5 - delay) / 0.45, 0, 1);
        if (fall >= 1) continue;
        const m = fallMotion(fall, L);
        out.push({
          p: [(po[0] + pi[0]) / 2 + n[0] * m.push, LEVEL_Y[L] - 0.25 - m.drop, (po[2] + pi[2]) / 2 + n[2] * m.push],
          q: yawTilt(Math.atan2(-n[0], -n[2]) + m.twist, m.tilt, m.roll),
          s: [chord * 0.98 * m.shrink, 0.5 * m.shrink, len * m.shrink],
        });
      }
    }
    return out;
  }, [ruin]);

  /** Fragmentos (blocos de travertino/tufa) que se soltam dos vãos sul durante a queda e giram até o chão. */
  const fragments = useMemo(() => {
    const out: Instance[] = [];
    for (let L = 0; L < 4; L++) {
      for (let i = 0; i < BAYS; i++) {
        if (!bayIsSouth(i)) continue;
        const delay = (i / BAYS) * 0.5 + (3 - L) * 0.05;
        const fall = clamp((ruin * 1.5 - delay) / 0.45, 0, 1);
        if (fall <= 0.02 || fall >= 1) continue;
        const m = fallMotion(fall, L);
        const tm = (i + 0.5) * BAY_ANGLE;
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, tm);
        const tg: [number, number, number] = [-n[2], 0, n[0]];
        const pm = ell(COLOSSEUM_A - 0.8, COLOSSEUM_B - 0.8, tm);
        for (let k = 0; k < 2; k++) {
          const r1 = rand(`fr-a${L}${i}${k}`);
          const r2 = rand(`fr-b${L}${i}${k}`);
          const u = clamp((fall - 0.3) / 0.7, 0, 1);
          const off = (k ? 1 : -1) * (0.9 + 1.6 * r1) + u * (r2 - 0.5) * 4;
          const s = 1.2 + 1.4 * r2;
          out.push({
            p: [pm[0] + tg[0] * off + n[0] * (m.push + 1.5 + u * (4 + 8 * r1)), LEVEL_Y[L] + 4 + 4 * r2 - u * u * (LEVEL_Y[L] + 9 + 6 * r1), pm[2] + tg[2] * off + n[2] * (m.push + 1.5 + u * (4 + 8 * r1))],
            q: yawTilt(Math.atan2(-n[0], -n[2]) + u * (r1 - 0.5) * 3, -u * (0.8 + 2.2 * r2), u * (r2 - 0.5) * 3),
            s: [s * 1.3, s * 0.7, s],
            c: k ? "#d8ccb0" : "#cdbfa0",
          });
        }
      }
    }
    return out;
  }, [ruin]);

  /** 80 paredes radiais (tufa) entre o anel interno e o externo, um trecho por andar — a "seção" que aparece no lado sul. */
  const radial = useMemo(() => {
    const out: Instance[] = [];
    for (let L = 0; L < 3; L++) {
      for (let i = 0; i < BAYS; i++) {
        const t = i * BAY_ANGLE;
        const tau = 0.04 + 0.92 * ((L + i / BAYS) / 4) + 0.03;
        if (build < tau) continue;
        const po = ell(COLOSSEUM_A - FACADE_DEPTH, COLOSSEUM_B - FACADE_DEPTH, t);
        const pi = ell(INNER_A, INNER_B, t);
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
        const len = Math.hypot(po[0] - pi[0], po[2] - pi[2]);
        out.push({ p: [(po[0] + pi[0]) / 2, LEVEL_Y[L] + LEVEL_H[L] / 2, (po[2] + pi[2]) / 2], r: [0, Math.atan2(-n[2], n[0]), 0], s: [len, LEVEL_H[L], 0.9] });
      }
    }
    return out;
  }, [build]);

  /** Entulho do anel sul (dentro e fora do antigo anel externo). */
  const rubble = useMemo(() => {
    const out: Instance[] = [];
    const n = Math.floor(ruin * 340);
    for (let k = 0; k < n; k++) {
      const t = 0.04 + (Math.PI - 0.08) * rand("rub-t" + k);
      // montão: distância (m) à linha do antigo anel externo, de −18 (dentro, sobre o ambulado) a +16 (fora)
      const d = (rand("rub-d" + k) - 0.5) * 34 + 2;
      const p = ell(COLOSSEUM_A + d, COLOSSEUM_B + d, t);
      const hmax = 4.2 * Math.exp(-(d * d) / 110);
      const s = 1.0 + 2.2 * Math.pow(rand("rub-s" + k), 1.5);
      const tones = ["#d8ccb0", "#cdbfa0", "#9a8a74", "#b5a58a", "#c9bb9c", "#7d6c58"];
      out.push({ p: [p[0], 0.3 + rand("rub-y" + k) * hmax, p[2]], r: [0.3 * rand("rub-rx" + k), 6.28 * rand("rub-r" + k), 0.3 * rand("rub-rz" + k)], s: [s * 1.3, s * 0.7, s], c: tones[k % tones.length] });
    }
    return out;
  }, [ruin]);

  /** Poeira do desabamento: nuvens que sobem e crescem ao longo da base sul enquanto o anel cai (sin(π·ruin)). */
  const dust = useMemo((): { dense: Instance[]; soft: Instance[] } => {
    if (ruin <= 0.001 || ruin >= 0.999) return { dense: [], soft: [] };
    const dense: Instance[] = [];
    const soft: Instance[] = [];
    for (let k = 0; k < 96; k++) {
      const q = clamp((ruin - rand("dust-d" + k) * 0.5) / 0.45, 0, 1);
      if (q <= 0 || q >= 1) continue;
      const t = 0.06 + (Math.PI - 0.12) * rand("dust-t" + k);
      const off = 1 + 16 * rand("dust-o" + k) + 6 * q;
      const p = ell(COLOSSEUM_A + off, COLOSSEUM_B + off, t);
      // camada densa (pequenas, baixas) + camada difusa (grandes, mais altas) — juntas leem como nuvem, não como pedra
      const big = k % 3 === 0;
      const s = big ? 9 + 14 * q : 3 + 7 * q;
      (big ? soft : dense).push({ p: [p[0], (big ? 5 : 2) + (big ? 16 : 7) * q, p[2]], s: [s, s * 0.65, s] });
    }
    return { dense, soft };
  }, [ruin]);

  /** Mastros (240, inclinados 15° para fora) e cordas até o solo. */
  const mastData = useMemo(() => {
    const mastList: Instance[] = [];
    const ropes: Instance[] = [];
    if (mastsProp <= 0.001) return { masts: mastList, ropes };
    const tilt = -0.26;
    for (let k = 0; k < MASTS; k++) {
      const t = (Math.floor(k / 3) + ((k % 3) + 0.5) / 3) * BAY_ANGLE;
      if (bayIsSouth(Math.floor(k / 3)) && ruin > 0.35) continue;
      const base = ell(COLOSSEUM_A - 0.8, COLOSSEUM_B - 0.8, t, COLOSSEUM_H);
      const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, Math.atan2(-n[0], -n[2]), 0, "YXZ"));
      const e = new THREE.Euler().setFromQuaternion(q, "XYZ");
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      const len = MAST_H * mastsProp;
      mastList.push({ p: [base[0] + up.x * (len / 2), base[1] + up.y * (len / 2), base[2] + up.z * (len / 2)], r: [e.x, e.y, e.z], s: [0.2, len, 0.2] });
      if (mastsProp > 0.95) {
        const top: Vec3 = [base[0] + up.x * len, base[1] + up.y * len, base[2] + up.z * len];
        const anchor = ell(COLOSSEUM_A + 15, COLOSSEUM_B + 15, t, 0.5);
        ropes.push(segment(top, anchor, 0.06));
      }
    }
    return { masts: mastList, ropes };
  }, [mastsProp, ruin]);

  /** Lona do velário: 24 setores cônicos do topo dos mastros a um anel central (oculus aberto). */
  const velariumGeo = useMemo(() => new THREE.CylinderGeometry(0.42, 1, 1, 4, 1, true, 0, (Math.PI * 2) / 24), []);
  const velariumSectors = useMemo(() => Array.from({ length: Math.floor(velarium * 24 + 1e-6) }, (_, k) => k), [velarium]);

  /** Plateia: uma "pessoa" (caixa) a cada ~2,4 m de cada degrau, cores por faixa social; enche em ordem aleatória. */
  const seats = useMemo(() => {
    const out: { p: Vec3; c: string; k: number }[] = [];
    const palette = ["#e9e3d6", "#d9cfbb", "#efe7d8", "#b8452f", "#c98a3b", "#8c5a3c", "#5a6f8a", "#a4432e", "#d2b07a", "#6d5a48"];
    CAVEA.rows.forEach((row, idx) => {
      if (row.h < 0.3) return;
      const am = (row.a0 + row.a1) / 2;
      const bm = (row.b0 + row.b1) / 2;
      const per = Math.PI * (3 * (am + bm) - Math.sqrt((3 * am + bm) * (am + 3 * bm)));
      const n = Math.floor(per / 2.4);
      for (let j = 0; j < n; j++) {
        const t = (j / n) * Math.PI * 2 + rand("seat-j" + idx) * 0.01;
        const p = ell(am, bm, t, row.y + row.h + 0.42);
        const tier = row.tier;
        const c = tier === 0 ? palette[Math.floor(rand("seat-c" + idx + j) * 3)] : palette[3 + Math.floor(rand("seat-c" + idx + j) * 7)];
        out.push({ p, c, k: rand("seat-k" + idx + "-" + j) });
      }
    });
    out.sort((x, y) => x.k - y.k);
    return out;
  }, []);
  const crowdItems = useMemo((): Instance[] => seats.slice(0, Math.floor(crowd * seats.length)).map((s): Instance => ({ p: s.p, s: [0.5, 0.84, 0.4] as Vec3, c: s.c })), [crowd, seats]);

  /** Mato na arquibancada abandonada. */
  const weedItems = useMemo(() => {
    const n = Math.floor(weed * 340);
    const out: Instance[] = [];
    for (let k = 0; k < n; k++) {
      const row = CAVEA.rows[Math.floor(rand("weed-r" + k) * CAVEA.rows.length)];
      const t = rand("weed-t" + k) * Math.PI * 2;
      const p = ell((row.a0 + row.a1) / 2, (row.b0 + row.b1) / 2, t, row.y + row.h + 0.9);
      const s = 1.2 + 1.6 * rand("weed-s" + k);
      out.push({ p, s: [s, s * 1.6, s] });
    }
    return out;
  }, [weed]);

  const cavea = useMemo(
    () => CAVEA.rows.map((row) => ringGeometry(row.a1, row.b1, row.a0, row.b0, row.h, 72)),
    [],
  );
  const podiumGeo = useMemo(() => ringGeometry(ARENA_A + 1.3, ARENA_B + 1.3, ARENA_A, ARENA_B, PODIUM_Y, 96), []); // 0,3 m a mais: cobre a emenda com a cavea
  const floorFull = useMemo(() => sectorGeometry(ARENA_A, ARENA_B, 0, Math.PI * 2, 0.12), []);
  const floorCutGeo = useMemo(() => sectorGeometry(ARENA_A, ARENA_B, -Math.PI * 2, -Math.PI / 2, 0.12), []); // mundo: ângulos [π/2, 2π] — falta o quadrante SE
  const modernGeo = useMemo(() => sectorGeometry(ARENA_A - 1, ARENA_B - 1, Math.PI * 0.55, Math.PI * 1.45, 0.5), []);
  const hypoFloorGeo = useMemo(() => sectorGeometry(ARENA_A - 0.6, ARENA_B - 0.6, 0, Math.PI * 2, 0.3), []);
  const pitFloorGeo = useMemo(() => sectorGeometry(ARENA_A + 2, ARENA_B + 2, 0, Math.PI * 2, 0.2), []);
  const pitWallGeo = useMemo(() => ringGeometry(ARENA_A, ARENA_B, ARENA_A - 0.8, ARENA_B - 0.8, -HYPOGEUM_Y), []);
  const slabs = useMemo(
    () => [1, 2, 3].map((L) => ringSectorGeometry(COLOSSEUM_A - FACADE_DEPTH, COLOSSEUM_B - FACADE_DEPTH, INNER_A + 0.6, INNER_B + 0.6, Math.PI, Math.PI * 2, 0.5, 64).translate(0, LEVEL_Y[L] - 0.5, 0)), // só o lado norte fica em pé
    [],
  );

  /** Barras das jaulas do hipogeu (4 cantos + 5 barras por lado + moldura do topo, por jaula). */
  const hypoCageBars = useMemo((): Instance[] => {
    const out: Instance[] = [];
    HYPO_CAGES.forEach((c) => {
      const y = HYPOGEUM_Y + 1.2;
      [-1.2, 1.2].forEach((dx) =>
        [-0.9, 0.9].forEach((dz) => out.push({ p: [c.x + dx, y, c.z + dz], s: [0.07, 2.2, 0.07] })),
      );
      for (let b = 0; b < 5; b++) {
        const u = -0.8 + b * 0.4;
        out.push({ p: [c.x + u, y, c.z + 0.9], s: [0.04, 2.1, 0.04] });
        out.push({ p: [c.x + u, y, c.z - 0.9], s: [0.04, 2.1, 0.04] });
      }
      for (let b = 0; b < 3; b++) {
        const u = -0.45 + b * 0.45;
        out.push({ p: [c.x + 1.2, y, c.z + u], s: [0.04, 2.1, 0.04] });
        out.push({ p: [c.x - 1.2, y, c.z + u], s: [0.04, 2.1, 0.04] });
      }
      out.push(segment([c.x - 1.2, y + 1.1, c.z + 0.9], [c.x + 1.2, y + 1.1, c.z + 0.9], 0.05));
      out.push(segment([c.x - 1.2, y + 1.1, c.z - 0.9], [c.x + 1.2, y + 1.1, c.z - 0.9], 0.05));
      out.push(segment([c.x + 1.2, y + 1.1, c.z - 0.9], [c.x + 1.2, y + 1.1, c.z + 0.9], 0.05));
      out.push(segment([c.x - 1.2, y + 1.1, c.z - 0.9], [c.x - 1.2, y + 1.1, c.z + 0.9], 0.05));
    });
    return out;
  }, []);
  /** Barras da jaula do elevador (5 por lado + moldura do topo), em coordenadas locais da jaula. */
  const cageBars = useMemo((): Instance[] => {
    const out: Instance[] = [];
    for (let b = 0; b < 5; b++) {
      const u = -0.8 + b * 0.4;
      out.push({ p: [u, 0.3, 1.2], s: [0.045, 2.3, 0.045] });
      out.push({ p: [u, 0.3, -1.2], s: [0.045, 2.3, 0.045] });
    }
    for (let b = 0; b < 4; b++) {
      const u = -0.6 + b * 0.4;
      out.push({ p: [1.2, 0.3, u], s: [0.045, 2.3, 0.045] });
      out.push({ p: [-1.2, 0.3, u], s: [0.045, 2.3, 0.045] });
    }
    out.push(segment([-1.2, 1.45, 1.2], [1.2, 1.45, 1.2], 0.05));
    out.push(segment([-1.2, 1.45, -1.2], [1.2, 1.45, -1.2], 0.05));
    out.push(segment([1.2, 1.45, -1.2], [1.2, 1.45, 1.2], 0.05));
    out.push(segment([-1.2, 1.45, -1.2], [-1.2, 1.45, 1.2], 0.05));
    out.push(segment([-1.2, -0.75, 1.2], [1.2, -0.75, 1.2], 0.05));
    out.push(segment([-1.2, -0.75, -1.2], [1.2, -0.75, -1.2], 0.05));
    return out;
  }, []);

  // gladiadores na arena (cena 6)
  const gladiators: FigurePose[] = useMemo(
    () =>
      show <= 0.02
        ? []
        : [
            { x: 14, y: 0.05, z: -6, yaw: 2.6, scale: 2.5, robe: 0, hat: 1, bend: 0.15, rArm: 1.3, rTool: 3, lArm: 0.8, lTool: 4, bare: true, accent: 2 },
            { x: 18, y: 0.05, z: -11, yaw: 2.2, scale: 2.5, robe: 3, hat: 1, bend: 0.2, rArm: 1.0, rTool: 4, lArm: 1.1, lTool: 5, bare: true, accent: 5 },
          ],
    [show],
  );

  mats.sand.opacity = clamp(floor, 0, 1) * (1 - floorCut);
  mats.sandCut.opacity = floorCut * Math.max(clamp(floor, 0, 1), modernFloor > 0.5 ? 0 : 0.0001);
  mats.platform.opacity = modernFloor;
  mats.canvas.opacity = 0.96;
  const crateY = -5.2 + lift * 5.9;
  const crateAt: Vec3 = [6, crateY, 6.5]; // no quarto SE aberto pelo floorCut
  const mastCountVisible = mastData.masts.length;
  /** Contraforte (Stern 1820 / Valadier 1826): cunha de tijolo — 16 m de base até 5 m no topo, 24 m de altura, 12 m de espessura. */
  const buttressGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(16, 0);
    s.lineTo(5, 24);
    s.lineTo(0, 24);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: false });
    g.translate(0, 0, -6);
    return g;
  }, []);
  const buttressCapGeo = useMemo(() => new THREE.BoxGeometry(5.6, 0.6, 12.4), []);

  return (
    <group>
      {/* fachada externa: 3 arcadas + ático (anel norte de pé; anel sul cai com ruin) */}
      <Instanced items={outerArcade} geometry={arcade} material={mats.travertine} shadow />
      <Instanced items={outerAttic} geometry={attic} material={mats.travertineDark} shadow />
      {/* meias-colunas */}
      <Instanced items={columns} geometry={UNIT_CYLINDER} material={mats.travertineDark} />
      {/* anel interno (segunda fachada) */}
      <Instanced items={innerArcade} geometry={arcade} material={mats.tuff} />
      <Instanced items={innerAttic} geometry={attic} material={mats.brick} />
      {/* lajes dos ambulatórios + paredes radiais */}
      <group visible={build > 0.97}>
        {slabs.map((g, i) => (
          <mesh key={"slab" + i} geometry={g} material={mats.concrete} />
        ))}
        <Instanced items={slabSouth} geometry={UNIT_BOX} material={mats.concrete} />
      </group>
      {fragments.length ? <Instanced items={fragments} geometry={UNIT_BOX} material={mats.rubble} color={null} /> : null}
      <Instanced items={radial} geometry={UNIT_BOX} material={mats.tuff} />
      {/* muro do podium + arquibancada (aparece de baixo para cima no fim da obra) */}
      <mesh geometry={podiumGeo} material={mats.marble} visible={build > 0.7} receiveShadow />
      {cavea.map((g, i) => (
        <mesh key={"cavea" + i} geometry={g} material={mats.marble} visible={build > 0.72 + (0.22 * i) / cavea.length} receiveShadow />
      ))}
      {/* piso da arena (cheio ↔ 3/4 com corte) */}
      {floor > 0.02 && floorCut < 0.98 && build > 0.02 ? <mesh geometry={floorFull} material={mats.sand} position={[0, 0, 0]} /> : null}
      {floorCut > 0.02 && build > 0.02 ? <mesh geometry={floorCutGeo} material={mats.sandCut} position={[0, 0.001, 0]} /> : null}
      {modernFloor > 0.02 && build > 0.02 ? <mesh geometry={modernGeo} material={mats.platform} position={[0, 0.02, 0]} /> : null}
      {/* alçapão do guincho (quadrado escuro no piso) */}
      {floor > 0.5 && floorCut < 0.5 && build > 0.02 ? (
        <mesh position={[6, 0.13, 6.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.iron}>
          <planeGeometry args={[2.8, 2.8]} />
        </mesh>
      ) : null}
      {/* hipogeu: 2 andares de túneis, jaulas, guinchos e a jaula do leão no elevador */}
      <group visible={build > 0.02 && !(floor > 0.98 && floorCut < 0.02 && lift < 0.01)}>
        <mesh position={[0, HYPOGEUM_Y / 2, 0]} material={mats.brick} castShadow receiveShadow>
          <boxGeometry args={[72, -HYPOGEUM_Y, 1.2]} />
        </mesh>
        {[-17, -9, 9, 17].map((z) => (
          <mesh key={"hw" + z} position={[0, HYPOGEUM_Y / 2, z]} material={mats.brick}>
            <boxGeometry args={[Math.abs(z) > 10 ? 56 : 66, -HYPOGEUM_Y, 1.2]} />
          </mesh>
        ))}
        {Array.from({ length: 13 }, (_, k) => -33 + k * 5.5).map((x) => (
          <mesh key={"cx" + x} position={[x, HYPOGEUM_Y / 2, 0]} material={mats.tuff}>
            <boxGeometry args={[1.2, -HYPOGEUM_Y, 18]} />
          </mesh>
        ))}
        {Array.from({ length: 10 }, (_, k) => -27.5 + k * 6.1).map((x) => (
          <mesh key={"co" + x} position={[x, HYPOGEUM_Y / 2, 0]} material={mats.tuff}>
            <boxGeometry args={[1.2, -HYPOGEUM_Y, 34]} />
          </mesh>
        ))}
        <mesh geometry={hypoFloorGeo} material={mats.concrete} position={[0, -3.5, 0]} />
        <mesh geometry={pitFloorGeo} material={mats.pit} position={[0, HYPOGEUM_Y - 0.2, 0]} receiveShadow />
        <mesh geometry={pitWallGeo} material={mats.tuff} position={[0, HYPOGEUM_Y, 0]} />
        {/* jaulas do hipogeu: piso de madeira, canto e barras de ferro, moldura no topo; leões em três delas */}
        <Instanced items={hypoCageBars} geometry={UNIT_CYLINDER} material={mats.iron} />
        {HYPO_CAGES.map((c) => (
          <mesh key={"cagebase" + c.x} position={[c.x, HYPOGEUM_Y + 0.1, c.z]} material={mats.woodDark} receiveShadow>
            <boxGeometry args={[2.6, 0.2, 2.0]} />
          </mesh>
        ))}
        {HYPO_CAGES.filter((c) => c.lion).map((c) => (
          <group key={"lion" + c.x} position={[c.x, HYPOGEUM_Y + 0.2, c.z]}>
            <Lion yaw={c.lionYaw} scale={0.62} />
          </group>
        ))}
        {[-14, 24].map((x) => (
          <group key={"cap" + x} position={[x, HYPOGEUM_Y, 4.5]}>
            <mesh position={[0, 0.7, 0]} material={mats.wood}>
              <cylinderGeometry args={[0.9, 1.0, 1.4, 8]} />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <Bar key={k} a={[0, 1.3, 0]} b={[Math.cos((k * Math.PI) / 2) * 2.4, 1.3, Math.sin((k * Math.PI) / 2) * 2.4]} r={0.08} color="#8a6a44" />
            ))}
          </group>
        ))}
        {/* poço do elevador: paredes de tufa do fundo do hipogeu até o nível da arena; a jaula sobe dentro dele */}
        {SHAFT.map((w, i) => (
          <mesh key={"shaft" + i} position={w.p} material={mats.tuff} castShadow receiveShadow>
            <boxGeometry args={w.s} />
          </mesh>
        ))}
        {/* guincho do elevador: tambor em cavaletes na cela vizinha, corda até a polia na borda do poço */}
        <group position={[12.3, HYPOGEUM_Y, 13]}>
          <Bar a={[-1.6, 0, 0]} b={[-1.2, 2.4, 0]} r={0.14} color="#7a5a38" />
          <Bar a={[1.6, 0, 0]} b={[1.2, 2.4, 0]} r={0.14} color="#7a5a38" />
          <Bar a={[-1.6, 0, 0]} b={[1.6, 0, 0]} r={0.12} color="#7a5a38" />
          <Bar a={[-1.4, 2.4, 0]} b={[1.4, 2.4, 0]} r={0.1} color="#7a5a38" />
          {/* tambor com corda enrolada (3 anéis) e a manivela */}
          <mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.wood} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 2.6, 10]} />
          </mesh>
          {[-0.7, 0, 0.7].map((x) => (
            <mesh key={"coil" + x} position={[x, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} material={x === 0 ? mats.ropeDark : mats.rope}>
              <cylinderGeometry args={[0.5, 0.5, 0.5, 10]} />
            </mesh>
          ))}
          <Bar a={[1.35, 1.9, 0]} b={[1.35, 3.0, 0]} r={0.07} color="#7a5a38" />
          <Bar a={[1.35, 3.0, 0]} b={[1.35, 3.0, 0.7]} r={0.06} color="#7a5a38" />
          <Bar a={[0, 2.4, 0]} b={[-6.3, 6.7, -4.2]} r={0.05} color="#c9b48a" />
          <FigureSet
            poses={[
              { x: 0, y: 0, z: 2.2, yaw: Math.PI, scale: 2.5, robe: 4, bare: true, bend: 0.25, rArm: 1.3, lArm: 0.9 },
              { x: 0, y: 0, z: -2.2, yaw: 0, scale: 2.5, robe: 1, bare: true, bend: 0.25, rArm: 0.9, lArm: 1.3 },
            ]}
          />
        </group>
        {/* polia na borda do poço */}
        <mesh position={[6, 0.35, 8.8]} material={mats.wood} castShadow>
          <boxGeometry args={[1.2, 0.5, 0.8]} />
        </mesh>
        {/* elevador: 4 cordas até a polia + jaula de barras com piso de tábuas e o leão */}
        {lift > 0.01 ? (
          <group>
            {LIFT_ROPES.map((r, i) => (
              <Bar key={"rope" + i} a={[crateAt[0] + r[0], crateAt[1] + 1.55, crateAt[2] + r[1]]} b={[6 + r[0] * 0.3, 0.55, 8.6]} r={0.045} color="#c9b48a" />
            ))}
            <group position={crateAt}>
              {[-1.04, -0.52, 0, 0.52, 1.04].map((z, k) => (
                <mesh key={"plank" + k} position={[0, -0.86, z]} material={k % 2 ? mats.wood : mats.woodDark} castShadow receiveShadow>
                  <boxGeometry args={[2.6, 0.12, 0.48]} />
                </mesh>
              ))}
              {[-1.2, 1.2].map((x) =>
                [-1.2, 1.2].map((z) => (
                  <mesh key={"post" + x + z} position={[x, 0.3, z]} material={mats.iron}>
                    <boxGeometry args={[0.14, 2.4, 0.14]} />
                  </mesh>
                )),
              )}
              <Instanced items={cageBars} geometry={UNIT_CYLINDER} material={mats.iron} />
              <Bar a={[-1.35, 1.5, 0]} b={[1.35, 1.5, 0]} r={0.09} color="#7a5a38" />
              <Bar a={[0, 1.5, -1.35]} b={[0, 1.5, 1.35]} r={0.09} color="#7a5a38" />
              <Lion yaw={-2.36} scale={0.78} />
            </group>
          </group>
        ) : null}
      </group>
      <FigureSet poses={gladiators} />
      {/* entulho do anel sul, poeira do desabamento e contrafortes de tijolo (cunhas encostadas nos tocos do anel norte) */}
      <Instanced items={rubble} geometry={UNIT_BOX} material={mats.rubble} color={null} shadow />
      {dust.dense.length ? <Instanced items={dust.dense} geometry={UNIT_SPHERE} material={mats.dust} /> : null}
      {dust.soft.length ? <Instanced items={dust.soft} geometry={UNIT_SPHERE} material={mats.dustSoft} /> : null}
      {buttress > 0.02 ? (
        <group>
          {[-1, 1].map((s) => (
            <group key={"bt" + s} position={[s * (COLOSSEUM_A - 0.6), 0, 0]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[1, buttress, 1]}>
              <mesh geometry={buttressGeo} material={mats.brick} castShadow receiveShadow />
              <mesh geometry={buttressCapGeo} material={mats.travertineDark} position={[0, 24, 0]} />
            </group>
          ))}
        </group>
      ) : null}
      {/* plateia e mato */}
      <Instanced items={crowdItems} geometry={UNIT_BOX} material={mats.crowd} color={null} />
      <Instanced items={weedItems} geometry={UNIT_CONE} material={mats.weed} />
      {/* velário: mastros, cordas e lona */}
      {mastCountVisible > 0 ? (
        <group>
          <Instanced items={mastData.masts} geometry={UNIT_CYLINDER} material={mats.wood} />
          <Instanced items={mastData.ropes} geometry={UNIT_CYLINDER} material={mats.rope} />
          {velariumSectors.map((k) => (
            <mesh
              key={"vel" + k}
              geometry={velariumGeo}
              material={mats.canvas}
              position={[0, COLOSSEUM_H + 4.6, 0]}
              rotation={[0, Math.PI / 2 - ((k + 0.5) * Math.PI * 2) / 24, 0]}
              scale={[COLOSSEUM_A + 0.5, 5, COLOSSEUM_B + 0.5]}
            />
          ))}
        </group>
      ) : null}
    </group>
  );
};
