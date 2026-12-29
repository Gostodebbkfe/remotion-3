import type { Vec3 } from "./animation";

// Layout do "mapa-mesa": 1 unidade ≈ 400 km. Tudo é constante e compartilhado por câmera,
// rótulos e objetos, para que um enquadramento novo não desalinhe nada.
//
// Vista de cima (x → leste, z → sul/câmera):
//
//   ┌──────────────────────────────────────────────┐
//   │  AMÉRICA (oeste)              EUROPA (leste) │
//   │   UCLA ●───● SRI                 ●           │
//   │     │  ╲  ╱  │                   │           │
//   │   UCSB ●──● UTAH      oceano     ●           │
//   │                                              │
//   └──────────────────────────────────────────────┘

export const BOARD = { w: 15, d: 9.4, thickness: 0.34, y: 0 } as const;

export type NodeSpec = { id: string; name: string; x: number; z: number; scale: number };

/** Nós da rede: os quatro da ARPANET (1969) e os que entram depois, na malha. */
export const NODES: readonly NodeSpec[] = [
  { id: "ucla", name: "UCLA", x: -5.0, z: 2.0, scale: 1 },
  { id: "sri", name: "SRI", x: -2.7, z: 1.0, scale: 1 },
  { id: "ucsb", name: "UCSB", x: -5.3, z: -0.7, scale: 0.95 },
  { id: "utah", name: "UTAH", x: -2.2, z: -1.8, scale: 0.95 },
  { id: "n5", name: "", x: -0.4, z: 2.5, scale: 0.8 },
  { id: "n6", name: "", x: 0.8, z: 0.3, scale: 0.8 },
  { id: "n7", name: "", x: -0.8, z: -2.7, scale: 0.8 },
  { id: "n8", name: "", x: 2.3, z: 1.7, scale: 0.8 },
  { id: "n9", name: "", x: 2.7, z: -1.5, scale: 0.8 },
];

export const nodeById = (id: string): NodeSpec => NODES.find((n) => n.id === id) ?? NODES[0];

/** Arestas da malha (pares de ids). A ordem define as rotas que os pacotes percorrem. */
export const WIRES: readonly [string, string][] = [
  ["ucla", "sri"],
  ["ucla", "ucsb"],
  ["sri", "utah"],
  ["ucsb", "utah"],
  ["sri", "n5"],
  ["sri", "n6"],
  ["utah", "n7"],
  ["n5", "n8"],
  ["n6", "n9"],
  ["n8", "n9"],
  ["n6", "n7"],
  ["ucla", "n7"],
];

export const posOf = (id: string): Vec3 => {
  const n = nodeById(id);
  return [n.x, 0.06, n.z];
};

/** Rotas usadas pelos pacotes (caminhos de nós, em ordem). */
export const ROUTES = {
  direct: ["ucla", "sri"],
  north: ["ucla", "sri", "n5", "n8"],
  south: ["ucla", "ucsb", "utah", "n7"],
  detour: ["ucla", "n7", "n6", "sri"],
  toGize: ["ucla", "n5", "n8", "n9"],
} as const;

/** Ponto sobre uma rota (t 0..1) — interpolação linear entre nós. */
export const routePoint = (route: readonly string[], t: number, y = 0.42): Vec3 => {
  const pts = route.map((id) => posOf(id));
  if (pts.length === 1) return [pts[0][0], y, pts[0][2]];
  const segs = pts.length - 1;
  const q = Math.min(1, Math.max(0, t)) * segs;
  const i = Math.min(segs - 1, Math.floor(q));
  const f = q - i;
  const a = pts[i];
  const b = pts[i + 1];
  return [a[0] + (b[0] - a[0]) * f, y, a[2] + (b[2] - a[2]) * f];
};

/** O oceano entre os continentes (onde passa o cabo submarino). */
export const OCEAN = { fromX: -1.2, toX: 4.2, z: -1.2 } as const;

/** Envelope do roteador central (cena 4). */
export const ROUTER: Vec3 = [0.3, 0.42, 0.9];

/** Torre de camadas (cena 6) e bancada de remontagem. */
export const STACK = { x: 0, z: 0.2 } as const;
export const BENCH: Vec3 = [2.4, 0.12, 0.9];

/** Agenda HOSTS.TXT (cena 7) e páginas (cena 8). */
export const BOOK: Vec3 = [0, 0.0, 0.3];
export const PAGES = { x: 0, z: 0 } as const;

/** Celular e antena do wi-fi (cena 10). */
export const PHONE: Vec3 = [-1.35, 0.75, 0.75];
export const ANTENNA: Vec3 = [1.35, 0.0, 0.15];

/** Navio-cabo e globo final. */
export const SHIP: Vec3 = [0, 0.24, 2.3];
export const GLOBE = { radius: 2.3, y: 2.6 } as const;
