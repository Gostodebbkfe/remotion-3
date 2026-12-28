import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import type { PyramidSpec } from "../utils/world";
import { masonryTexture, quarryTexture } from "./Textures";
import { Toon } from "./Toon";

// Pirâmide low poly montada à mão (BufferGeometry não indexada, uma cor por faceta).
// O mesmo gerador serve para três usos:
//  - corpo fechado (as 4 faces) do diorama;
//  - versão "cortada" (2 faces frontais omitidas, material das faces internas visível)
//    para o plano do interior na cena 9;
//  - casca de revestimento (frustum) que desce do ápice na cena 10.

const UV_SCALE = 1.55; // 1 tile ≈ 1,55 unidade: blocos maiores, menos juntas por pixel (menos moiré)

type Faces = { positions: number[]; uvs: number[] };

const push = (out: Faces, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, uvA: number[], uvB: number[], uvC: number[]) => {
  out.positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  out.uvs.push(...uvA, ...uvB, ...uvC);
};

const baseCorners = (side: number) => {
  const h = side / 2;
  return [
    new THREE.Vector3(-h, 0, h),
    new THREE.Vector3(h, 0, h),
    new THREE.Vector3(h, 0, -h),
    new THREE.Vector3(-h, 0, -h),
  ];
};

const build = (faces: Faces) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(faces.positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(faces.uvs, 2));
  geo.computeVertexNormals();
  return geo;
};

/** Pirâmide de base quadrada. `omit` são as faces laterais 0..3 (0 = z+, 1 = x+). */
export const pyramidGeometry = (side: number, height: number, omit: number[] = [], withBase = true) => {
  const faces: Faces = { positions: [], uvs: [] };
  const b = baseCorners(side);
  const top = new THREE.Vector3(0, height, 0);
  const uMax = side / UV_SCALE;
  const vMax = height / UV_SCALE;
  for (let i = 0; i < 4; i++) {
    if (omit.includes(i)) continue;
    const p = b[i];
    const q = b[(i + 1) % 4];
    push(faces, p, q, top, [0, 0], [uMax, 0], [uMax / 2, vMax]);
  }
  // base (para baixo): desligada quando a pirâmide é apoiada no platô — a face inferior
  // ficava coplanar com o topo da areia (y = 0) e brigava por z-buffer na base.
  if (omit.length === 0 && withBase) {
    push(faces, b[0], b[3], b[2], [0, 0], [0, side / UV_SCALE], [side / UV_SCALE, side / UV_SCALE]);
    push(faces, b[0], b[2], b[1], [0, 0], [side / UV_SCALE, side / UV_SCALE], [side / UV_SCALE, 0]);
  }
  return build(faces);
};

/** Tronco de pirâmide COM tampa no topo: é a forma da pirâmide em obras — o topo plano
 *  é onde a equipe assenta os blocos e onde a rampa chega. */
export const truncatedGeometry = (side: number, height: number, t: number, omit: number[] = []) => {
  const cut = buildFrustum(side, height, 0, t, omit);
  // tampa (quad, virada para cima)
  const h = (side * (1 - t)) / 2;
  const y = height * t;
  const uMax = (side * (1 - t)) / UV_SCALE;
  cut.positions.push(-h, y, h, h, y, h, h, y, -h);
  cut.positions.push(-h, y, h, h, y, -h, -h, y, -h);
  cut.uvs.push(0, 0, uMax, 0, uMax, uMax, 0, 0, uMax, uMax, 0, uMax);
  return build(cut);
};

/** Mesma malha de frustumGeometry, mas devolvendo os buffers para receber a tampa. */
const buildFrustum = (side: number, height: number, fromT: number, toT: number, omit: number[] = []): Faces => {
  const faces: Faces = { positions: [], uvs: [] };
  const y0 = height * fromT;
  const y1 = height * toT;
  const c0 = baseCorners(side * (1 - fromT)).map((v) => v.setY(y0));
  const c1 = baseCorners(side * (1 - toT)).map((v) => v.setY(y1));
  const uTop = (side * (1 - toT)) / UV_SCALE;
  const uBottom = (side * (1 - fromT)) / UV_SCALE;
  for (let i = 0; i < 4; i++) {
    if (omit.includes(i)) continue;
    const j = (i + 1) % 4;
    push(faces, c0[i], c0[j], c1[j], [0, 0], [uBottom, 0], [uTop, 1]);
    push(faces, c0[i], c1[j], c1[i], [0, 0], [uTop, 1], [0, 1]);
  }
  return faces;
};

/** Casca de tronco de pirâmide entre duas alturas relativas (0 = base, 1 = ápice). */
export const frustumGeometry = (side: number, height: number, fromT: number, toT: number) => {
  const faces: Faces = { positions: [], uvs: [] };
  const y0 = height * fromT;
  const y1 = height * toT;
  const k0 = 1 - fromT;
  const k1 = 1 - toT;
  const c0 = baseCorners(side * k0).map((v) => v.setY(y0));
  const c1 = baseCorners(side * k1).map((v) => v.setY(y1));
  const uTop = (side * k1) / UV_SCALE;
  const uBottom = (side * k0) / UV_SCALE;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    // dois triângulos por face (quad)
    push(faces, c0[i], c0[j], c1[j], [0, 0], [uBottom, 0], [uTop, 1]);
    push(faces, c0[i], c1[j], c1[i], [0, 0], [uTop, 1], [0, 1]);
  }
  return build(faces);
};

export type PyramidProps = {
  spec: PyramidSpec;
  color?: string;
  /** Fração coberta pelo revestimento branco, do ápice para baixo (0..1). */
  casing?: number;
  casingColor?: string;
  /** Vista de corte: remove as 2 faces voltadas para a câmera. */
  cut?: boolean;
  /** faces laterais omitidas no corte (0 = z+, 1 = x+, 2 = z−, 3 = x−) */
  cutFaces?: number[];
  glow?: number;
  scale?: number;
  position?: [number, number, number];
  visible?: boolean;
  /** 0..1 — fração já construída (escala vertical: a base não muda, o topo sobe). */
  build?: number;
};

/** Número de degraus do revestimento: a casca "cresce" em 16 faixas discretas,
 *  o que combina com o estilo em bandas e evita gerar geometria a cada frame. */
const CASING_STEPS = 16;
const casingCache = new Map<string, THREE.BufferGeometry>();
const casingShell = (spec: PyramidSpec, step: number) => {
  const key = `${spec.id}-${step}`;
  const hit = casingCache.get(key);
  if (hit) return hit;
  const geo = frustumGeometry(spec.side * 1.004, spec.height, 1 - step / CASING_STEPS, 1);
  casingCache.set(key, geo);
  return geo;
};

export const Pyramid: React.FC<PyramidProps> = ({
  spec,
  color = PALETTE.pyramid,
  casing = 0,
  casingColor = "#fffaf0",
  cut = false,
  cutFaces = [0, 1],
  glow = 0,
  scale = 1,
  position = [spec.x, 0, spec.z],
  visible = true,
  build = 1,
}) => {
  const rising = Math.min(1, Math.max(0, build));
  // quantizado em 1/28 (degraus de fiada) para a geometria ser memoizada — gerar malha por frame é caro
  const stepBuild = Math.round(rising * 28) / 28;
  const done = stepBuild >= 0.999;
  const body = useMemo(
    () => {
      const omit = cut ? cutFaces : [];
      return done ? pyramidGeometry(spec.side, spec.height, omit, false) : truncatedGeometry(spec.side, spec.height, stepBuild, omit);
    },
    [spec.side, spec.height, cut, cutFaces, done, stepBuild],
  );
  const stone = masonryTexture();
  const covered = Math.max(casing, spec.casingTop);
  const step = Math.min(CASING_STEPS, Math.round(covered * CASING_STEPS));
  return (
    <group position={[position[0], position[1] + 0.004, position[2]]} scale={scale} visible={visible && rising > 0.002}>
      <Toon color={color} map={stone} doubleSide={cut} outline={0.022} emissive={PALETTE.sandLight} emissiveIntensity={glow * 0.35}>
        <primitive object={body} attach="geometry" />
      </Toon>
      {step > 0 && done ? (
        // calcário de Tura polido: SEM textura de juntas (é o "espelho" da narração) e com
        // emissivo alto — antes ele herdava a alvenaria e lia como pirâmide de papel.
        <Toon color={casingColor} outline={0.011} emissive={PALETTE.casing} emissiveIntensity={0.14 + glow * 0.3}>
          <primitive object={casingShell(spec, step)} attach="geometry" />
        </Toon>
      ) : null}
    </group>
  );
};

/** Bloco de pedra (unidade de tudo no vídeo).
 *  `map="quarry"` é o bloco monolítico (o herói de 2,5 t): sem juntas, porque um bloco
 *  único com 12 tijolinhos desenhados contradizia a narração. */
export const Block: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
  rotation?: [number, number, number];
  outline?: number;
  glow?: number;
  map?: "masonry" | "quarry";
}> = ({ position, size = [0.34, 0.22, 0.24], color = PALETTE.limestone, rotation, outline = 0.03, glow = 0, map = "masonry" }) => (
  <Toon
    color={color}
    map={map === "quarry" ? quarryTexture() : masonryTexture()}
    position={position}
    rotation={rotation}
    outline={outline}
    emissive={PALETTE.gold}
    emissiveIntensity={glow}
  >
    <boxGeometry args={size} />
  </Toon>
);

/** Pilha de blocos (pedreira, barco, canteiro) com pequena variação determinística. */
export const BlockStack: React.FC<{
  position: [number, number, number];
  rows?: number;
  cols?: number;
  size?: [number, number, number];
  color?: string;
  rotation?: [number, number, number];
  glow?: number;
}> = ({ position, rows = 2, cols = 3, size = [0.3, 0.2, 0.22], color = PALETTE.limestone, rotation, glow = 0 }) => (
  <group position={position} rotation={rotation}>
    {Array.from({ length: rows }).map((_, r) =>
      Array.from({ length: cols }).map((__, c) => (
        <Block
          key={`${r}-${c}`}
          position={[c * (size[0] + 0.04) - ((cols - 1) * (size[0] + 0.04)) / 2, size[1] / 2 + r * (size[1] + 0.02), ((r + c) % 3) * 0.012]}
          size={size}
          color={color}
          rotation={[0, ((r + c) % 4) * 0.03, 0]}
          glow={glow}
        />
      )),
    )}
  </group>
);
