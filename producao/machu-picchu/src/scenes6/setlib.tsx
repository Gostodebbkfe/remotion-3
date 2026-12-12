import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { SCENE_FRAMES } from "../utils/timing";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { Instanced, PYRAMID, UNIT_BOX, UNIT_CONE, UNIT_CYLINDER, segment, type Instance } from "../components/Instanced";
import { grassTex, modTex, pathTex, stoneTex } from "../components/textures";
import { Figure, type FigureMode } from "../components/People";

// Peças 3D compartilhadas pelos OITO SETS FECHADOS do v6 (src/scenes6/). Regra de ouro do v6:
// TODO prop é ancorado ao chão do próprio set (y >= 0, exceto cortes que escavam para baixo) e
// o set inteiro cabe no trilho curto da sua câmera — nada de mundo contínuo entre cenas.
// 1 u3d = 1 m; x = leste, z = sul; y = 0 no chão do set.

const hash = (k: string) => rand(k);

/** Início (frame GLOBAL) da cena i — os sets leem trilhas globais (track6) somando ao frame local. */
export const G6 = SCENE_FRAMES.map((sc) => sc.from);

/** Frame GLOBAL dentro do set da cena `i` (useCurrentFrame é local ao <Sequence> da cena). */
export const useGFrame = (i: number) => G6[i] + useCurrentFrame();

export const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ ...MATTE, color, ...extra });

export const MAT = {
  grass: mat(PALETTE.terraceGreen, { map: grassTex(PALETTE.terraceGreen, 8) ?? undefined }),
  stone: mat(PALETTE.stone, { map: stoneTex(PALETTE.stone, true, 3) ?? undefined }),
  granite: mat(PALETTE.granite, { map: modTex(11, 3) ?? undefined }),
  soil: mat(PALETTE.soil),
  sand: mat(PALETTE.sand),
  gravel: mat(PALETTE.gravel),
  chips: mat(PALETTE.chips),
  thatch: mat(PALETTE.thatch),
  path: mat("#b08954", { map: pathTex("#b08954", 4) ?? undefined }),
  jungle: mat(PALETTE.jungle),
  jungleDark: mat(PALETTE.jungleDark),
  trunk: mat(PALETTE.trunk),
  crop: mat(PALETTE.crop),
  water: mat(PALETTE.pool, { roughness: 0.25, metalness: 0.05 }),
  rock: mat(PALETTE.graniteDark),
  ghost: mat("#e9f2ff", { transparent: true, opacity: 0.42, depthWrite: false }),
  ghostRoof: mat(PALETTE.thatch, { transparent: true, opacity: 0.3, depthWrite: false }),
  /** Verde-escuro da saia das montanhas (sets fechados). */
  skirt: mat("#4f6b3a"),
};

/** Base do set: platô com saia íngreme (parece topo de montanha, não placa flutuante). */
export const Ground: React.FC<{ r?: number; skirt?: number; color?: THREE.Material; top?: THREE.Material }> = ({ r = 60, skirt = 26, top = MAT.grass, color = MAT.skirt }) => (
  <group>
    <mesh geometry={UNIT_CYLINDER} material={top} position={[0, -0.25, 0]} scale={[r * 2, 0.5, r * 2]} receiveShadow />
    {/* borda do platô na cor da saia (esconde a lateral clara do disco) */}
    <mesh geometry={UNIT_CYLINDER} material={color} position={[0, -1.0, 0]} scale={[r * 2, 1.6, r * 2]} />
    {/* saia da montanha: cone com a BASE larga no topo (y 0) afinando para baixo */}
    <mesh geometry={UNIT_CONE} material={color} position={[0, -skirt / 2, 0]} rotation={[Math.PI, 0, 0]} scale={[r * 2, skirt, r * 2]} />
  </group>
);

/** Silhueta de cristas ao fundo (norte, z<0): cones baixos escuros — profundidade sem mundo aberto. */
export const RidgeBackdrop: React.FC<{ z?: number; seed?: string }> = ({ z = -66, seed = "r" }) => {
  const items = useMemo(() => {
    const out: Instance[] = [];
    const peaks: Array<[number, number, number]> = [
      [-22, 18, 20],
      [-6, 26, 24],
      [9, 21, 21],
      [22, 15, 18],
      [-32, 12, 16],
      [32, 11, 15],
    ];
    peaks.forEach(([x, h, w], i) => {
      out.push({ p: [x, h / 2 - 0.4, z - hash(`${seed}${i}`) * 8], s: [w, h, w * 0.8], c: i % 2 ? PALETTE.jungleDark : "#3a5a33" });
    });
    return out;
  }, [z, seed]);
  return <Instanced items={items} geometry={UNIT_CONE} material={mat("#ffffff")} color={null} />;
};

export type HouseSpec = { p: Vec3; w: number; d: number; h: number; yaw?: number };

/** Casas do setor urbano: caixa de pedra + telhado de palha (pirâmide de 4 águas). */
export const Houses: React.FC<{ houses: HouseSpec[]; roofs?: number; ghost?: number; seed?: string }> = ({ houses, roofs = 1, ghost = 0, seed = "h" }) => {
  const bodies = useMemo<Instance[]>(() => houses.map((b, i) => ({ p: [b.p[0], b.h / 2, b.p[2]], s: [b.w, b.h, b.d], r: [0, b.yaw ?? hash(`${seed}r${i}`) * 0.5 - 0.25, 0] })), [houses, seed]);
  const roofItems = useMemo<Instance[]>(
    () =>
      houses.map((b, i) => {
        const rh = Math.max(b.w, b.d) * 0.55;
        // PYRAMID tem RAIO 1: meia-largura do telhado = w*1,18/2 (beiral pequeno sobre as paredes)
        return { p: [b.p[0], b.h, b.p[2]], s: [(b.w * 1.18) / 2, rh * roofs, (b.d * 1.18) / 2], r: [0, b.yaw ?? hash(`${seed}r${i}`) * 0.5 - 0.25, 0] };
      }),
    [houses, roofs, seed],
  );
  if (ghost > 0.02) {
    return (
      <group>
        <Instanced items={bodies} geometry={UNIT_BOX} material={MAT.ghost} color={null} />
        <Instanced items={roofItems} geometry={PYRAMID} material={MAT.ghostRoof} color={null} />
      </group>
    );
  }
  return (
    <group>
      <Instanced items={bodies} geometry={UNIT_BOX} material={MAT.stone} color={null} shadow />
      {roofs > 0.02 ? <Instanced items={roofItems} geometry={PYRAMID} material={MAT.thatch} color={null} shadow /> : null}
    </group>
  );
};

/** Árvore de nuvem: tronco + 2 cones. `t` 0→1 faz brotar (escala do solo para cima). */
export const Trees: React.FC<{ spots: Array<[number, number]>; t: number; seed?: string; h?: number }> = ({ spots, t, seed = "t", h = 5 }) => {
  const trunks = useMemo<Instance[]>(() => spots.map(([x, z]) => ({ p: [x, (h * 0.3 * t) / 2, z], s: [0.5, h * 0.3 * t, 0.5] })), [spots, t, h]);
  const crowns = useMemo<Instance[]>(
    () =>
      spots.flatMap(([x, z], i) => {
        const hh = h * (0.8 + hash(`${seed}${i}`) * 0.5);
        const r = hh * (0.42 + hash(`${seed}b${i}`) * 0.16);
        return [
          { p: [x, h * 0.3 * t + (hh * 0.5 * t), z], s: [r, hh * t, r], c: PALETTE.jungle },
          { p: [x, h * 0.3 * t + hh * 0.78 * t, z], s: [r * 0.62, hh * 0.6 * t, r * 0.62], c: PALETTE.jungleDark },
        ] as Instance[];
      }),
    [spots, t, seed, h],
  );
  if (t <= 0.01) return null;
  return (
    <group>
      <Instanced items={trunks} geometry={UNIT_CYLINDER} material={MAT.trunk} color={null} shadow />
      <Instanced items={crowns} geometry={UNIT_CONE} material={mat("#ffffff")} color={null} shadow />
    </group>
  );
};

/** Tufo de cultivo (terraços): cone pequeno verde-claro. spots = [x, y, z] (y = base do tufo). */
export const CropTufts: React.FC<{ spots: Array<[number, number, number]>; t: number; seed?: string }> = ({ spots, t, seed = "c" }) => {
  const items = useMemo<Instance[]>(
    () => spots.map(([x, y, z], i) => ({ p: [x, y + 0.45 * t, z], s: [0.5 + hash(`${seed}${i}`) * 0.3, 0.9 * t, 0.5 + hash(`${seed}z${i}`) * 0.3] })),
    [spots, t, seed],
  );
  if (t <= 0.01) return null;
  return <Instanced items={items} geometry={UNIT_CONE} material={MAT.crop} color={null} shadow />;
};

/** Filete de água: cilindro fino entre dois pontos (canais, jorros das fontes). */
export const WaterSegment: React.FC<{ a: Vec3; b: Vec3; r?: number; opacity?: number }> = ({ a, b, r = 0.16, opacity = 1 }) => {
  const s = useMemo(() => segment(a as Vec3, b as Vec3, r), [a, b, r]);
  if (opacity <= 0.02) return null;
  return <Instanced items={[s]} geometry={UNIT_CYLINDER} material={opacity < 1 ? mat("#2f7f8f", { transparent: true, opacity: opacity * 0.8, roughness: 0.12 }) : MAT.water} color={null} />;
};

/** Pessoa que anda ao longo de um caminho: posição interpolada + yaw do trecho, passo na cadência real. */
export const walkPoint = (pts: Vec3[], u: number): { p: Vec3; yaw: number } => {
  const t = clamp(u, 0, 0.9999) * (pts.length - 1);
  const i = Math.floor(t);
  const a = pts[i];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  const f = t - i;
  return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) };
};

export const Walker: React.FC<{
  pts: Vec3[];
  u: number;
  color: string;
  skin?: string;
  mode?: FigureMode;
  ph?: number;
  moving?: number;
  rate?: number;
  opacity?: number;
  sc?: number;
}> = ({ pts, u, color, skin = "#b5793f", mode = "walk", ph = 0, moving = 1, rate = 2.6, opacity = 1, sc = 0.54 }) => {
  // sc 0,54: o Figure do v5 nasce em escala de MAQUETE (1,85×); nos sets v6 (câmeras de 25–60 m)
  // as pessoas têm tamanho REAL (~1,85 m) — gente que anda a 1,1 m/s, não gigantes.
  const frame = useCurrentFrame(); // LOCAL à cena (cada set é montado dentro do próprio <Sequence>)
  const { p, yaw } = walkPoint(pts, u);
  if (opacity <= 0.02) return null;
  return <Figure p={p} yaw={yaw} color={color} skin={skin} mode={mode} ph={ph} frame={frame} moving={moving} rate={rate} sc={sc} />;
};
