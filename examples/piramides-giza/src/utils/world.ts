import type { Vec3 } from "./animation";

// Layout do diorama (1 unidade ≈ 40 m). Tudo é constante: a câmera, os rótulos e os
// objetos compartilham as mesmas coordenadas, então um enquadramento novo não
// desalinha o que está ancorado no mundo.
//
// Vista de cima (x → leste, z → sul/câmera):
//
//        NILO  ∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿   z ≈ -10,6
//   pedreira ▢▢        Quéops ▲           Gizé
//     (7,4)            (0,6 | 0,6)
//                       Quéfren ▲   Menkaure ▲
//                        (-4,2)      (-7,4)
//              vila ▫▫        trenó/rampa
//              (-4,6 | 5,2)

export const PLATEAU = { w: 16, d: 12.5, thickness: 1.9, cx: 0, cz: -0.6 } as const;

export type PyramidSpec = {
  id: "khufu" | "khafre" | "menkaure";
  x: number;
  z: number;
  side: number;
  height: number;
  /** Fração do topo que ainda tem revestimento de calcário (Quéfren tem o topo branco). */
  casingTop: number;
};

/** Proporções reais: 230 × 147 m, 215 × 143 m, 103 × 65 m. */
export const PYRAMIDS: readonly PyramidSpec[] = [
  { id: "khufu", x: 0.8, z: 0.9, side: 4.6, height: 2.94, casingTop: 0 },
  { id: "khafre", x: -3.8, z: -2.6, side: 4.1, height: 2.72, casingTop: 0.18 },
  { id: "menkaure", x: -6.6, z: 0.9, side: 2.0, height: 1.26, casingTop: 0 },
];

export const KHUFU = PYRAMIDS[0];

/** Rio Nilo: faixa atrás do planalto, um degrau abaixo da areia. */
export const NILE = { z: -8.8, width: 3.2, y: -0.55, length: 30 } as const;

/** Pedreira de calcário local (a leste): degraus de onde saem os blocos. */
export const QUARRY = { x: 6.6, z: -3.4, size: 3.0 } as const;

/** Caminho de areia do porto fluvial até a base de Quéops. */
export const PATH = { from: [4.6, 0.02, -6.2] as Vec3, to: [4.6, 0.02, 2.4] as Vec3 };

/** Aldeia dos trabalhadores (sudeste da pirâmide). */
export const VILLAGE = { x: -3.4, z: 4.2 } as const;

export const apex = (p: PyramidSpec): Vec3 => [p.x, p.height, p.z];
export const baseCorner = (p: PyramidSpec, i: number): Vec3 => {
  const h = p.side / 2;
  const xs = [p.x - h, p.x + h, p.x + h, p.x - h];
  const zs = [p.z + h, p.z + h, p.z - h, p.z - h];
  return [xs[i], 0, zs[i]];
};

/** Ponto do caminho (0 = porto, 1 = base da pirâmide). */
export const pathPoint = (t: number, y = 0): Vec3 => [
  PATH.from[0] + (PATH.to[0] - PATH.from[0]) * t,
  y,
  PATH.from[2] + (PATH.to[2] - PATH.from[2]) * t,
];
