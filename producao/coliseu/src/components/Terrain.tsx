// O vale do Coliseu: solo (disco com bacia do lago de Nero no centro), água que drena, leito de argila, anel de concreto
// de 12 m (visível com o solo translúcido), a Domus Aurea de Nero (só na cena 2), as três colinas (com árvores e o templo
// do Palatino), a cidade ao redor (insulas em malha de ruas, com telhados de 4 águas ou laje, e o teatro de Marcelo),
// a Via Tiburtina para leste com a jazida de travertino de Tívoli (morro em terraços, com rampa) e, na cena 7, os
// palácios de Roma que recebem a pedra do anel sul.
import { useMemo } from "react";
import * as THREE from "three";
import { Bar } from "./Bar";
import { MATTE, PALETTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { Instanced, PYRAMID, PYRAMID_HALF, UNIT_BOX, UNIT_CONE, UNIT_CYLINDER, ringGeometry, ringSectorGeometry, sectorGeometry, type Instance } from "./Instanced";
import { ARENA_A, ARENA_B, FOUNDATION_A, FOUNDATION_B, FOUNDATION_DEPTH, FOUNDATION_WIDTH, LAKE_A, LAKE_B, LAKE_Y, PALACES, QUARRY, QUARRY_FOOT, QUARRY_LEVELS } from "./siteConstants";

export type TerrainProps = {
  lakebed: number; // 1 = bacia do lago aberta (cena 2); 0 = vale aterrado
  lake: number; // nível da água 1 → 0 (drenagem)
  xray: number; // solo translúcido para ver o anel de concreto
  foundation: number; // anel de concreto despejado (0 → 1)
  drains: number; // emissários visíveis
  domus: number; // Domus Aurea (portico + pavilhão)
  city: number; // cidade ao redor
  road: number; // Via Tiburtina
  quarry: number; // jazida de travertino em atividade
  palaces: number; // palácios de Roma (cena 7)
  arenaOpen: number; // 0 = o solo sob a arena está fechado (antes da obra); 1 = aberto (o hipogeu aparece pelo buraco do solo)
};

/** Ângulos de MUNDO do quadrante cortado pelo raio-x (sudeste: x > 0, z > 0). */
const CUT0 = -0.2;
const CUT1 = Math.PI / 2 + 0.2;

const HILLS: { p: Vec3; s: Vec3 }[] = [
  { p: [-230, -8, 150], s: [170, 52, 120] }, // Palatino (sudoeste) — templo no topo
  { p: [300, -8, 190], s: [120, 36, 90] }, // Célio (sudeste, baixo: não pode fechar o primeiro plano das câmeras do sul)
  { p: [250, -8, -255], s: [190, 58, 125] }, // Esquilino (nordeste): a jazida de Tívoli é um esporão do pé dele, não dentro
];

/** Malha de ruas da cidade (rad): as insulas ficam alinhadas a ela, com um leve desalinhamento em relação ao Coliseu. */
const STREET_GRID = 0.38;
const GRID_STEP = 30;

/** Testa se um ponto (x, z) fica numa zona limpa (sem casa): lago, colinas, corredores de câmera, estrada, jazida, palácios. */
const clearOf = (x: number, z: number): boolean => {
  if ((x * x) / (LAKE_A * LAKE_A) + (z * z) / (LAKE_B * LAKE_B) < 1.6) return false;
  if (HILLS.some((h) => Math.hypot(x - h.p[0], z - h.p[2]) < h.s[0] * 0.75)) return false;
  const dxr = QUARRY_FOOT[0] - 118;
  const dzr = QUARRY_FOOT[2] + 58;
  const tr = ((x - 118) * dxr + (z + 58) * dzr) / (dxr * dxr + dzr * dzr);
  if (tr > -0.05 && tr < 1.1 && Math.abs((x - 118) * dzr - (z + 58) * dxr) / Math.hypot(dxr, dzr) < 26) return false; // corredor da Via Tiburtina
  if (Math.hypot(x - PALACES[0], z - PALACES[2]) < 70) return false; // área dos palácios (cena 7)
  if (x > 230 && z < -70 && z > -200) return false; // área da jazida (cena 3): o morro de travertino e o entorno ficam limpos
  const dist = Math.hypot(x, z);
  if (dist > 320 && (z > 60 || x < -150)) return false; // deixa limpo o primeiro plano das câmeras do sul/sudeste e da oeste
  if (x < -120 && Math.abs(z) < 160) return false; // corredor do eixo maior a oeste (câmera da cena 8)
  if (Math.abs(x) < 150 && z < -40 && z > -460) return false; // corredor da praça norte (câmeras das cenas 4 e 5)
  if (Math.abs(x + 185) < 50 && Math.abs(z - 95) < 45) return false; // teatro de Marcelo
  return true;
};

/** Clareia (f > 1) ou escurece (f < 1) uma cor hex — variação de tom por segmento de frente de corte. */
const tint = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

export const Terrain: React.FC<TerrainProps> = ({ lakebed, lake, xray, foundation, drains, domus, city, road, quarry, palaces, arenaOpen }) => {
  const mats = useMemo(
    () => ({
      ground: new THREE.MeshStandardMaterial({ color: "#9aa86a", ...MATTE, transparent: true }),
      groundPatch: new THREE.MeshStandardMaterial({ color: "#9aa86a", ...MATTE, transparent: true }),
      clay: new THREE.MeshStandardMaterial({ color: "#8b7355", ...MATTE }),
      bank: new THREE.MeshStandardMaterial({ color: "#8f9a60", ...MATTE }),
      water: new THREE.MeshStandardMaterial({ color: "#4a8aa8", ...MATTE, transparent: true, opacity: 0.85 }),
      concrete: new THREE.MeshStandardMaterial({ color: "#8f877a", ...MATTE }),
      drain: new THREE.MeshStandardMaterial({ color: "#4a4a48", ...MATTE }),
      stucco: new THREE.MeshStandardMaterial({ color: "#c9a97a", ...MATTE }),
      marble: new THREE.MeshStandardMaterial({ color: "#e2d8c6", ...MATTE }),
      roof: new THREE.MeshStandardMaterial({ color: "#a3553a", ...MATTE }),
      hill: new THREE.MeshStandardMaterial({ color: PALETTE.grassDark, ...MATTE }),
      block: new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }),
      travertine: new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }),
      sand: new THREE.MeshStandardMaterial({ color: "#c9b58a", ...MATTE }),
      gravel: new THREE.MeshStandardMaterial({ color: "#cdbf9c", ...MATTE }),
      palace: new THREE.MeshStandardMaterial({ color: "#d9c8a6", ...MATTE }),
      tuff: new THREE.MeshStandardMaterial({ color: "#8d7a66", ...MATTE }),
      wood: new THREE.MeshStandardMaterial({ color: "#7a5a38", ...MATTE }),
    }),
    [],
  );
  mats.ground.opacity = 1 - 0.78 * xray;
  mats.water.opacity = 0.85 * Math.max(0, lake);
  mats.groundPatch.opacity = 1 - Math.max(0, Math.min(1, arenaOpen));
  const waterY = LAKE_Y + 2.0 - lake * 2.0;

  const groundGeo = useMemo(() => ringGeometry(820, 820, ARENA_A - 1, ARENA_B - 1, 0.3, 96), []); // vale aterrado, com um buraco sob a arena (o hipogeu fica abaixo do solo)
  const arenaPatchGeo = useMemo(() => sectorGeometry(ARENA_A - 1, ARENA_B - 1, 0, Math.PI * 2, 0.3), []); // tampa do buraco enquanto não há obra (senão se vê o céu pelo buraco)
  const groundRingGeo = useMemo(() => ringGeometry(820, 820, LAKE_A, LAKE_B, 0.3, 96), []); // disco com a bacia do lago
  const bankGeo = useMemo(() => ringGeometry(LAKE_A, LAKE_B, LAKE_A - 0.6, LAKE_B - 0.6, 2.6, 96).translate(0, -2.6, 0), []);
  const bedGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, 0, Math.PI * 2, 0.2).translate(0, -2.6, 0), []);
  const waterGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, 0, Math.PI * 2, 0.08), []);
  const ringGeo = useMemo(() => ringGeometry(FOUNDATION_A, FOUNDATION_B, FOUNDATION_A - FOUNDATION_WIDTH, FOUNDATION_B - FOUNDATION_WIDTH, FOUNDATION_DEPTH, 96), []);
  // corte do solo (raio-x): o quadrante SE (ângulos de MUNDO CUT0..CUT1) some para ver o anel de concreto de perfil
  const groundCutGeo = useMemo(() => ringSectorGeometry(820, 820, LAKE_A, LAKE_B, CUT1, Math.PI * 2 + CUT0, 0.3), []);
  const bedCutGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, -(Math.PI * 2 + CUT0), -CUT1, 0.2).translate(0, -2.6, 0), []);
  const bankCutGeo = useMemo(() => ringSectorGeometry(LAKE_A, LAKE_B, LAKE_A - 0.6, LAKE_B - 0.6, CUT1, Math.PI * 2 + CUT0, 2.6).translate(0, -2.6, 0), []);
  const earth = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4634", ...MATTE, side: THREE.DoubleSide }), []);
  const pitBottomGeo = useMemo(() => sectorGeometry(LAKE_A + 40, LAKE_B + 40, 0, Math.PI * 2, 0.2), []); // fundo da escavação sob o leito removido

  /**
   * Cidade ao redor: insulas em uma malha de ruas (alinhadas, com leve jitter), corpos de estuque com telhado de 4 águas
   * (telhado de barro) ou laje; algumas com um segundo pavimento recuado. Três InstancedMesh: corpos, telhados, lajes.
   */
  const cityModel = useMemo(() => {
    const bodies: Instance[] = [];
    const roofs: Instance[] = [];
    const flats: Instance[] = [];
    const appear = Math.max(0, Math.min(1, city)); // a trilha `city` faz a cidade entrar (aleatória, estável)
    const stucco = ["#d8c8a8", "#c9b08a", "#e0d2b8", "#b89a74", "#d2b894", "#e6d6bb", "#c4a97f", "#cbb79b"];
    const tiles = ["#a3553a", "#b8603f", "#8f4a30", "#c47a52", "#9e5a3a", "#b2663f"];
    const n = Math.round(GRID_STEP * 15.5);
    const cg = Math.cos(STREET_GRID);
    const sg = Math.sin(STREET_GRID);
    for (let u = -n; u <= n; u += GRID_STEP) {
      for (let v = -n; v <= n; v += GRID_STEP) {
        const key = `${u}|${v}`;
        if (rand("city-e" + key) < 0.22) continue; // quintais e praças vazias
        if (rand("city-k" + key) >= appear) continue;
        const ju = u + (rand("city-ju" + key) - 0.5) * 7;
        const jv = v + (rand("city-jv" + key) - 0.5) * 7;
        const x = ju * cg - jv * sg;
        const z = ju * sg + jv * cg;
        if (!clearOf(x, z)) continue;
        const dist = Math.hypot(x, z);
        if (dist < 150 || dist > 470) continue;
        const big = rand("city-big" + key) < 0.18;
        const w = (big ? 20 : 12) + (big ? 4 : 10) * rand("city-w" + key);
        const d = (big ? 16 : 10) + 10 * rand("city-dd" + key);
        const h = 6 + 14 * Math.pow(rand("city-h" + key), 1.4) + (big ? 4 : 0);
        const yaw = STREET_GRID + (rand("city-r" + key) - 0.5) * 0.08;
        const c = stucco[Math.floor(rand("city-c" + key) * stucco.length)];
        bodies.push({ p: [x, h / 2, z], r: [0, yaw, 0], s: [w, h, d], c });
        const rc = tiles[Math.floor(rand("city-rc" + key) * tiles.length)];
        if (rand("city-kind" + key) < 0.6) {
          const rh = 1.2 + 0.16 * Math.min(w, d); // telhado de 4 águas, baixo
          roofs.push({ p: [x, h - 0.05, z], r: [0, yaw, 0], s: [(w + 1.6) * PYRAMID_HALF, rh, (d + 1.6) * PYRAMID_HALF], c: rc });
        } else {
          flats.push({ p: [x, h + 0.35, z], r: [0, yaw, 0], s: [w + 1.0, 0.7, d + 1.0], c: rc }); // laje com beiral de barro
          if (rand("city-up" + key) < 0.5) {
            const h2 = 3 + 3 * rand("city-h2" + key);
            bodies.push({ p: [x + (rand("city-ux" + key) - 0.5) * 3, h + 0.7 + h2 / 2, z + (rand("city-uz" + key) - 0.5) * 3], r: [0, yaw, 0], s: [w * 0.5, h2, d * 0.5], c }); // pavimento superior recuado
            roofs.push({ p: [bodies[bodies.length - 1].p[0], h + 0.7 + h2, bodies[bodies.length - 1].p[2]], r: [0, yaw, 0], s: [(w * 0.5 + 1.2) * PYRAMID_HALF, 1.4, (d * 0.5 + 1.2) * PYRAMID_HALF], c: rc });
          }
        }
      }
    }
    return { bodies, roofs, flats };
  }, [city]);

  /** Árvores: ciprestes e pinheiros nas colinas e pelos quintais da cidade. */
  const trees = useMemo(() => {
    const cypress: Instance[] = [];
    const pines: Instance[] = [];
    const trunks: Instance[] = [];
    HILLS.forEach((h, hi) => {
      for (let k = 0; k < 34; k++) {
        const lx = (rand(`tree-u-${hi}-${k}`) * 2 - 1) * 0.8;
        const lz = (rand(`tree-v-${hi}-${k}`) * 2 - 1) * 0.8;
        const rr = lx * lx + lz * lz;
        if (rr > 0.6) continue;
        const x = h.p[0] + lx * h.s[0];
        const z = h.p[2] + lz * h.s[2];
        if (hi === 0 && Math.hypot(x - h.p[0], z - h.p[2]) < 26) continue; // área do templo no Palatino
        const y = h.p[1] + h.s[1] * Math.sqrt(Math.max(0, 1 - rr));
        const s = 0.8 + 0.6 * rand(`tree-s-${hi}-${k}`);
        if (k % 3 === 0) {
          trunks.push({ p: [x, y + 3.5 * s, z], s: [0.55 * s, 7 * s, 0.55 * s], c: "#5a4030" });
          pines.push({ p: [x, y + 7.2 * s, z], s: [6 * s, 3 * s, 6 * s], c: k % 2 ? "#4f7a35" : "#5b8a3c" });
        } else {
          cypress.push({ p: [x, y + 4.5 * s, z], s: [1.5 * s, 9 * s, 1.5 * s], c: k % 2 ? "#3f6b2f" : "#4a7a35" });
        }
      }
    });
    for (let k = 0; k < 70; k++) {
      const ang = rand("ctree-a" + k) * Math.PI * 2;
      const dist = 170 + 280 * rand("ctree-d" + k);
      const x = Math.cos(ang) * dist * 1.1;
      const z = Math.sin(ang) * dist;
      if (!clearOf(x, z) || Math.hypot(x, z) > 470) continue;
      const s = 0.8 + 0.5 * rand("ctree-s" + k);
      if (k % 2) cypress.push({ p: [x, 4.5 * s, z], s: [1.5 * s, 9 * s, 1.5 * s], c: "#3f6b2f" });
      else {
        trunks.push({ p: [x, 3.5 * s, z], s: [0.55 * s, 7 * s, 0.55 * s], c: "#5a4030" });
        pines.push({ p: [x, 7.2 * s, z], s: [6 * s, 3 * s, 6 * s], c: "#4f7a35" });
      }
    }
    return { cypress, pines, trunks };
  }, []);

  /** Via Tiburtina: do canteiro até o pé da rampa da jazida. */
  const roadItems = useMemo((): Instance[] => {
    if (road <= 0.02) return [];
    const a: Vec3 = [118, 0.12, -58];
    const b: Vec3 = [QUARRY_FOOT[0], 0.12, QUARRY_FOOT[2]];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    return [{ p: [(a[0] + b[0]) / 2, 0.12, (a[2] + b[2]) / 2], r: [0, yaw, 0], s: [len, 0.2, 9] as Vec3 }];
  }, [road]);

  /**
   * Jazida de Tívoli: um morro de travertino em três terraços (cada parede com duas camadas), poço de corte no topo,
   * blocos aparelhados nos bancos e no pé da rampa, e a rampa que liga a estrada ao primeiro banco.
   */
  const quarryModel = useMemo(() => {
    const walls: Instance[] = [];
    const blocks: Instance[] = [];
    const Q = QUARRY;
    const bands = ["#e6dcc4", "#cfc0a0", "#efe6d2"];
    const t = 1.2;
    const levels = [
      { w: 52, d: 38, y: 0, h: QUARRY_LEVELS[0] },
      { w: 40, d: 27, y: QUARRY_LEVELS[0], h: QUARRY_LEVELS[1] - QUARRY_LEVELS[0] },
      { w: 28, d: 16, y: QUARRY_LEVELS[1], h: QUARRY_LEVELS[2] - QUARRY_LEVELS[1] },
    ];
    // paredes em segmentos (3 por lado) com tons levemente diferentes: frente de corte em blocos, não extrusão lisa
    const segs = [0.3, 0.4, 0.3];
    const face = (len: number, y: number, h: number, c: string, axis: "x" | "z", pos: number, seed: string) => {
      let u = -len / 2;
      segs.forEach((sg, j) => {
        const L = len * sg;
        const cc = tint(c, 0.93 + 0.14 * rand(seed + j));
        walls.push(axis === "x" ? { p: [Q[0] + u + L / 2, y, pos], s: [L - 0.25, h, t], c: cc } : { p: [pos, y, Q[2] + u + L / 2], s: [t, h, L - 0.25], c: cc });
        u += L;
      });
    };
    levels.forEach((lv, k) => {
      if (k < 2) walls.push({ p: [Q[0], lv.y + lv.h - 0.15, Q[2]], s: [lv.w, 0.3, lv.d], c: bands[0] }); // laje do banco
      for (let b = 0; b < 3; b++) {
        const yb = lv.y + lv.h * (b + 0.5) / 3;
        const hb = lv.h / 3;
        const c = bands[b];
        face(lv.w, yb, hb, c, "x", Q[2] + lv.d / 2 - t / 2, `qf${k}${b}s`);
        face(lv.w, yb, hb, c, "x", Q[2] - lv.d / 2 + t / 2, `qf${k}${b}n`);
        face(lv.d - 2 * t, yb, hb, c, "z", Q[0] + lv.w / 2 - t / 2, `qf${k}${b}e`);
        face(lv.d - 2 * t, yb, hb, c, "z", Q[0] - lv.w / 2 + t / 2, `qf${k}${b}w`);
      }
    });
    // topo (3º nível, 28 × 16): moldura em volta do poço de corte (12 × 8), do topo até 5 m abaixo
    const top = QUARRY_LEVELS[2];
    const pw = 12;
    const pd = 8;
    const pitD = 5;
    walls.push({ p: [Q[0], top - 0.15, Q[2] + (pd + 16) / 4], s: [28, 0.3, (16 - pd) / 2], c: bands[0] });
    walls.push({ p: [Q[0], top - 0.15, Q[2] - (pd + 16) / 4], s: [28, 0.3, (16 - pd) / 2], c: bands[0] });
    walls.push({ p: [Q[0] + (pw + 28) / 4, top - 0.15, Q[2]], s: [(28 - pw) / 2, 0.3, pd], c: bands[0] });
    walls.push({ p: [Q[0] - (pw + 28) / 4, top - 0.15, Q[2]], s: [(28 - pw) / 2, 0.3, pd], c: bands[0] });
    for (let b = 0; b < 3; b++) {
      const yb = top - pitD * (b + 0.5) / 3;
      const hb = pitD / 3;
      const c = bands[b];
      walls.push({ p: [Q[0], yb, Q[2] + pd / 2 + t / 2 - 0.2], s: [pw + 2 * t - 0.4, hb, t], c });
      walls.push({ p: [Q[0], yb, Q[2] - pd / 2 - t / 2 + 0.2], s: [pw + 2 * t - 0.4, hb, t], c });
      walls.push({ p: [Q[0] + pw / 2 + t / 2 - 0.2, yb, Q[2]], s: [t, hb, pd], c });
      walls.push({ p: [Q[0] - pw / 2 - t / 2 + 0.2, yb, Q[2]], s: [t, hb, pd], c });
    }
    walls.push({ p: [Q[0], top - pitD - 0.15, Q[2]], s: [pw, 0.3, pd], c: bands[1] }); // fundo do poço
    // blocos aparelhados: fileiras nos bancos 1 e 2, no chão junto ao pé da rampa e dentro do poço (sendo cortados)
    const y1 = QUARRY_LEVELS[0] + 0.8;
    const y2 = QUARRY_LEVELS[1] + 0.8;
    for (let k = 0; k < 11; k++) blocks.push({ p: [Q[0] - 17 + k * 3.4, y1, Q[2] + 14.2], r: [0, 0.04 * (k % 2), 0], s: [2.6, 1.6, 1.8], c: bands[k % 2] });
    for (let k = 0; k < 6; k++) blocks.push({ p: [Q[0] - 22.2, y1, Q[2] - 8 + k * 3.4], r: [0, Math.PI / 2, 0], s: [2.6, 1.6, 1.8], c: bands[(k + 1) % 2] });
    for (let k = 0; k < 7; k++) blocks.push({ p: [Q[0] - 10 + k * 3.4, y2, Q[2] + 9.6], r: [0, 0.03 * (k % 2), 0], s: [2.6, 1.6, 1.8], c: bands[k % 2] });
    for (let k = 0; k < 4; k++) blocks.push({ p: [Q[0] - 15.2, y2, Q[2] - 4 + k * 3.4], r: [0, Math.PI / 2, 0], s: [2.6, 1.6, 1.8], c: bands[k % 2] });
    const fx = QUARRY_FOOT[0] - 4;
    const fz = QUARRY_FOOT[2] + 9;
    for (let k = 0; k < 8; k++) blocks.push({ p: [fx - 6 + k * 2.0, 0.8 + (k % 3 === 0 ? 1.65 : 0), fz + (k % 2) * 2.2], r: [0, -0.24, 0], s: [2.6, 1.6, 1.8], c: bands[k % 2] });
    for (let k = 0; k < 4; k++) blocks.push({ p: [Q[0] - 3.5 + k * 2.3, top - pitD + 0.8, Q[2] + 1.4], r: [0, 0.05 * k, 0], s: [2.0, 1.5, 1.6], c: bands[k % 2] });
    // trincheiras de corte (canais escuros em volta dos blocos ainda presos à rocha), no topo e no fundo do poço
    const trench = "#8f8066";
    for (let k = 0; k < 5; k++) walls.push({ p: [Q[0] - 10 + k * 2.6, top + 0.02, Q[2] - 5.2], s: [0.18, 0.06, 2.4], c: trench });
    for (let k = 0; k < 3; k++) walls.push({ p: [Q[0] + 8.4 + k * 2.4, top + 0.02, Q[2]], s: [0.18, 0.06, 6.5], c: trench });
    for (let k = 0; k < 4; k++) walls.push({ p: [Q[0] - 4.2 + k * 2.2, top - pitD + 0.02, Q[2] - 2.6], s: [0.18, 0.06, 2.2], c: trench });
    walls.push({ p: [Q[0] + 0.5, top - pitD + 0.02, Q[2] - 1.4], s: [10, 0.06, 0.18], c: trench });
    // entulho solto (cascalho) no pé das faces sul e oeste
    const scree = ["#d8ccb0", "#c4b596", "#a89880", "#e0d6bf"];
    for (let k = 0; k < 34; k++) {
      const side = k % 2;
      const u = (rand(`scr-u${k}`) - 0.5) * 50;
      const off = 2.5 + 7 * rand(`scr-o${k}`);
      const s = 0.5 + 1.3 * rand(`scr-s${k}`);
      blocks.push(side ? { p: [Q[0] - 26 - off, s * 0.35, Q[2] + u * 0.7], r: [0.3 * rand(`scr-r${k}`), 6.28 * rand(`scr-r${k}`), 0], s: [s, s * 0.7, s], c: scree[k % 4] } : { p: [Q[0] + u, s * 0.35, Q[2] + 19 + off], r: [0.3 * rand(`scr-r${k}`), 6.28 * rand(`scr-r${k}`), 0], s: [s, s * 0.7, s], c: scree[(k + 1) % 4] });
    }
    return { walls, blocks };
  }, []);

  /** Escada de mão encostada na face sul do 2º nível e um andaime de madeira na face oeste do 1º nível. */
  const quarryTimber = useMemo(() => {
    const [y1, y2] = QUARRY_LEVELS;
    return {
      ladder: { a: [QUARRY[0] + 6, y1, QUARRY[2] + 13.6] as Vec3, b: [QUARRY[0] + 6, y2 + 0.2, QUARRY[2] + 9.6] as Vec3 },
      legs: [
        { a: [QUARRY[0] - 26.6, 0, QUARRY[2] - 4], b: [QUARRY[0] - 26.6, y1 + 2.5, QUARRY[2] - 4] },
        { a: [QUARRY[0] - 26.6, 0, QUARRY[2] + 4], b: [QUARRY[0] - 26.6, y1 + 2.5, QUARRY[2] + 4] },
      ] as { a: Vec3; b: Vec3 }[],
      deck: [QUARRY[0] - 26.6, y1 + 2.6, QUARRY[2]] as Vec3,
    };
  }, []);

  /** Rampa da jazida: do pé (chão) ao primeiro banco, na direção da estrada. */
  const ramp = useMemo(() => {
    const a = new THREE.Vector3(QUARRY_FOOT[0], 0.1, QUARRY_FOOT[2]);
    const b = new THREE.Vector3(QUARRY[0] - 18, QUARRY_LEVELS[0], QUARRY[2] - 5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return { q: [q.x, q.y, q.z, q.w] as [number, number, number, number], len, mid: [mid.x, mid.y, mid.z] as Vec3 };
  }, []);

  return (
    <group>
      {/* solo: disco sólido ↔ disco com a bacia do lago (cena 2); com o raio-x, o quadrante SE é cortado */}
      {xray > 0.02 ? (
        <group>
          <mesh geometry={groundCutGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
          <mesh geometry={bankCutGeo} material={mats.bank} />
          <mesh geometry={bedCutGeo} material={mats.clay} receiveShadow />
          <mesh geometry={pitBottomGeo} material={earth} position={[0, -12.4, 0]} />
          {/* paredes de terra das seções */}
          {[CUT0, CUT1].map((tw, i) => (
            <mesh key={"cut" + i} position={[Math.cos(tw) * 250, -6.15, Math.sin(tw) * 250]} rotation={[0, -tw, 0]} material={earth}>
              <planeGeometry args={[500, 12.7]} />
            </mesh>
          ))}
          {drains > 0.02 ? (
            <group>
              <Bar a={[-110, -2.2, 0]} b={[110, -2.2, 0]} r={0.7} color="#4a4a48" />
              <Bar a={[0, -2.2, -80]} b={[0, -2.2, 80]} r={0.7} color="#4a4a48" />
            </group>
          ) : null}
        </group>
      ) : lakebed > 0.02 ? (
        <group>
          <mesh geometry={groundRingGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
          <mesh geometry={bankGeo} material={mats.bank} />
          <mesh geometry={bedGeo} material={mats.clay} receiveShadow />
          {lake > 0.02 ? <mesh geometry={waterGeo} material={mats.water} position={[0, waterY, 0]} /> : null}
          {/* emissários no fundo da bacia */}
          {drains > 0.02 ? (
            <group>
              <Bar a={[-110, -2.2, 0]} b={[110, -2.2, 0]} r={0.7} color="#4a4a48" />
              <Bar a={[0, -2.2, -80]} b={[0, -2.2, 80]} r={0.7} color="#4a4a48" />
            </group>
          ) : null}
        </group>
      ) : (
        <group>
          <mesh geometry={groundGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
          {arenaOpen < 0.98 ? <mesh geometry={arenaPatchGeo} material={mats.groundPatch} position={[0, -0.3, 0]} receiveShadow /> : null}
        </group>
      )}
      {/* anel de concreto de 12 m (despejado de baixo para cima), sob o muro externo */}
      {foundation > 0.01 ? (
        <group position={[0, -FOUNDATION_DEPTH, 0]} scale={[1, Math.max(0.001, foundation), 1]}>
          <mesh geometry={ringGeo} material={mats.concrete} position={[0, 0, 0]} />
        </group>
      ) : null}
      {/* Domus Aurea: pórtico com colunas ao norte do lago + pavilhão */}
      {domus > 0.02 ? (
        <group scale={[1, domus, 1]}>
          {Array.from({ length: 22 }, (_, k) => -105 + k * 10).map((x) => (
            <mesh key={"dc" + x} position={[x, 4.5, -118]} material={mats.marble}>
              <cylinderGeometry args={[0.7, 0.8, 9, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 9.8, -118]} material={mats.stucco} castShadow>
            <boxGeometry args={[214, 1.6, 5]} />
          </mesh>
          <mesh position={[0, 11.4, -118]} material={mats.roof}>
            <boxGeometry args={[216, 1.6, 7]} />
          </mesh>
          <mesh position={[-80, 8, -150]} material={mats.stucco} castShadow>
            <boxGeometry args={[64, 16, 30]} />
          </mesh>
          <mesh position={[-80, 17, -150]} material={mats.roof} castShadow>
            <boxGeometry args={[66, 2.4, 32]} />
          </mesh>
          <mesh position={[70, 6, -146]} material={mats.stucco} castShadow>
            <boxGeometry args={[40, 12, 26]} />
          </mesh>
          <mesh position={[70, 13, -146]} material={mats.roof} castShadow>
            <boxGeometry args={[42, 2.2, 28]} />
          </mesh>
        </group>
      ) : null}
      {/* três colinas + templo no Palatino (olhando para o anfiteatro) */}
      {HILLS.map((h, i) => (
        <mesh key={i} position={h.p} scale={h.s} material={mats.hill}>
          <sphereGeometry args={[1, 20, 12]} />
        </mesh>
      ))}
      <group position={[HILLS[0].p[0], HILLS[0].p[1] + HILLS[0].s[1] - 1.6, HILLS[0].p[2]]} rotation={[0, 2.15, 0]}>
        <mesh position={[0, 1.2, 0]} material={mats.tuff} castShadow receiveShadow>
          <boxGeometry args={[42, 2.4, 26]} />
        </mesh>
        <mesh position={[0, 3.3, 0]} material={mats.marble} castShadow>
          <boxGeometry args={[34, 1.8, 18]} />
        </mesh>
        <mesh position={[0, 11.5, 0]} material={mats.stucco} castShadow>
          <boxGeometry args={[24, 13, 12]} />
        </mesh>
        {[-12, -7.2, -2.4, 2.4, 7.2, 12].map((x) => (
          <mesh key={"tc" + x} position={[x, 11.5, 8]} material={mats.marble} castShadow>
            <cylinderGeometry args={[0.9, 1.0, 13, 8]} />
          </mesh>
        ))}
        {[-14.5, 14.5].map((x) =>
          [-4, 1, 6].map((z) => (
            <mesh key={"tl" + x + z} position={[x, 11.5, z]} material={mats.marble} castShadow>
              <cylinderGeometry args={[0.9, 1.0, 13, 8]} />
            </mesh>
          )),
        )}
        <mesh position={[0, 18.9, 0]} material={mats.marble} castShadow>
          <boxGeometry args={[32, 1.6, 19]} />
        </mesh>
        <mesh geometry={PYRAMID} position={[0, 19.7, 0]} scale={[17 * PYRAMID_HALF, 5, 11 * PYRAMID_HALF]} material={mats.roof} castShadow />
      </group>
      {/* teatro de Marcelo (sudoeste): arco de dois pisos de arcadas + cavea + palco */}
      <group position={[-185, 0, 95]} rotation={[0, 2.05, 0]}>
        {Array.from({ length: 11 }, (_, k) => {
          const a = -Math.PI / 2 + (k / 10) * Math.PI;
          return (
            <group key={"th" + k} position={[Math.sin(a) * 30, 0, Math.cos(a) * 30]} rotation={[0, a, 0]}>
              <mesh position={[0, 5, 0]} material={mats.marble} castShadow>
                <boxGeometry args={[9.4, 10, 5]} />
              </mesh>
              <mesh position={[0, 14.5, 0]} material={mats.tuff} castShadow>
                <boxGeometry args={[9.4, 9, 4.4]} />
              </mesh>
              <mesh position={[0, 19.6, 0]} material={mats.marble}>
                <boxGeometry args={[9.8, 1.2, 4.8]} />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, 9, 0]} material={mats.tuff}>
          <cylinderGeometry args={[27, 27, 18, 24, 1, false, -Math.PI / 2, Math.PI]} />
        </mesh>
        <mesh position={[0, 11, -10]} material={mats.stucco} castShadow>
          <boxGeometry args={[44, 22, 12]} />
        </mesh>
        <mesh position={[0, 22.8, -10]} material={mats.roof} castShadow>
          <boxGeometry args={[46, 1.6, 14]} />
        </mesh>
      </group>
      {/* cidade (corpos, telhados de 4 águas, lajes), árvores */}
      <Instanced items={cityModel.bodies} geometry={UNIT_BOX} material={mats.block} color={null} />
      <Instanced items={cityModel.roofs} geometry={PYRAMID} material={mats.block} color={null} />
      <Instanced items={cityModel.flats} geometry={UNIT_BOX} material={mats.block} color={null} />
      <Instanced items={trees.cypress} geometry={UNIT_CONE} material={mats.block} color={null} />
      <Instanced items={trees.pines} geometry={UNIT_CONE} material={mats.block} color={null} />
      <Instanced items={trees.trunks} geometry={UNIT_CYLINDER} material={mats.block} color={null} />
      {/* Via Tiburtina e jazida de Tívoli */}
      {roadItems.length ? (
        <group>
          <Instanced items={roadItems} geometry={UNIT_BOX} material={mats.sand} />
          <mesh position={ramp.mid} quaternion={ramp.q} material={mats.gravel} receiveShadow>
            <boxGeometry args={[ramp.len, 0.5, 6]} />
          </mesh>
        </group>
      ) : null}
      {quarry > 0.02 ? <Instanced items={quarryModel.walls} geometry={UNIT_BOX} material={mats.travertine} color={null} shadow /> : null}
      {quarry > 0.02 ? <Instanced items={quarryModel.blocks} geometry={UNIT_BOX} material={mats.travertine} color={null} shadow /> : null}
      {quarry > 0.02 ? (
        <group>
          <Bar a={quarryTimber.ladder.a} b={quarryTimber.ladder.b} r={0.1} color="#7a5a38" />
          <Bar a={[quarryTimber.ladder.a[0] + 0.9, quarryTimber.ladder.a[1], quarryTimber.ladder.a[2]]} b={[quarryTimber.ladder.b[0] + 0.9, quarryTimber.ladder.b[1], quarryTimber.ladder.b[2]]} r={0.1} color="#7a5a38" />
          {[0.15, 0.35, 0.55, 0.75, 0.95].map((u) => {
            const la = quarryTimber.ladder.a;
            const lb = quarryTimber.ladder.b;
            const ra: Vec3 = [la[0] + (lb[0] - la[0]) * u, la[1] + (lb[1] - la[1]) * u, la[2] + (lb[2] - la[2]) * u];
            const rb: Vec3 = [ra[0] + 0.9, ra[1], ra[2]];
            return <Bar key={"rung" + u} a={ra} b={rb} r={0.06} color="#7a5a38" />;
          })}
          {quarryTimber.legs.map((l, i) => (
            <Bar key={"sleg" + i} a={l.a} b={l.b} r={0.12} color="#7a5a38" />
          ))}
          <mesh position={quarryTimber.deck} material={mats.wood} castShadow>
            <boxGeometry args={[1.6, 0.16, 8.6]} />
          </mesh>
        </group>
      ) : null}
      {/* palácios de Roma (cena 7): a pedra do anel sul vira estes blocos */}
      {palaces > 0.02 ? (
        <group>
          {([
            { p: [100, 13, 118], s: [30, 26, 24] },
            { p: [138, 11, 128], s: [38, 22, 22] },
            { p: [112, 12, 158], s: [36, 24, 20] },
          ] as { p: Vec3; s: Vec3 }[]).map((b, i) => (
            <group key={i} position={[b.p[0], 0, b.p[2]]} scale={[1, palaces, 1]}>
              <mesh position={[0, b.s[1] / 2, 0]} material={mats.palace} castShadow receiveShadow>
                <boxGeometry args={[b.s[0], b.s[1], b.s[2]]} />
              </mesh>
              <mesh position={[0, b.s[1] + 0.8, 0]} material={mats.roof}>
                <boxGeometry args={[b.s[0] + 1.5, 1.6, b.s[2] + 1.5]} />
              </mesh>
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};
