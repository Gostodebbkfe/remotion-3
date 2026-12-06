import type { Vec3 } from "../utils/animation";
import { rand } from "../utils/animation";

// Geometria do diorama da Muralha (vídeo 3). Unidade u3d: 1 u3d = 2,5 m (escala RELATIVA declarada —
// as montanhas e o mar são esquematizados; a muralha e as torres guardam as proporções reais entre si).
// Eixo x = leste–oeste (leste positivo, onde fica Shanhaiguan e o mar); z = norte–fora (negativo) /
// sul–dentro (positivo, onde fica a capital); y = altura. A muralha corre pela crista das montanhas (z = 0).

export const SCALE_M = 2.5;

/** Muralha Ming (Badaling): ≈7,5 m de altura, 6,5 m na base, 5,8 m no topo (fontes no roteiro §5). */
export const WALL = { height: 3.0, baseWidth: 2.6, topWidth: 2.3, merlon: 0.55, towerHeight: 4.8, towerSize: 4.0 } as const;

/** A muralha assenta na crista com uma pequena folga (mesmo valor de BASE_DROP em Wall.tsx). */
export const BASE_DROP = 0.2;
/** Altura da base e do topo (passeio) da muralha em x. */
export const wallBaseY = (x: number) => crest(x) - BASE_DROP;
export const wallTopY = (x: number) => wallBaseY(x) + WALL.height;

/** Perfil da crista: [x, altura] — picos nas torres, descendo até a fortaleza (x = 40). */
export const CREST: [number, number][] = [
  [-70, 8], [-40, 14], [-22, 11], [-4, 16], [14, 9], [30, 7], [36, 1.6], [40, 1.2], [46, 0.6],
];

/** Altura da crista em x (interpolação suave entre os pontos de controle). */
export const crest = (x: number) => {
  if (x <= CREST[0][0]) return CREST[0][1];
  for (let i = 0; i < CREST.length - 1; i++) {
    const [x0, y0] = CREST[i];
    const [x1, y1] = CREST[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
      return y0 + (y1 - y0) * s;
    }
  }
  return CREST[CREST.length - 1][1];
};

/** Altura do terreno em (x, z): crista atenuada para os lados + ruído determinístico de baixa amplitude. */
export const terrain = (x: number, z: number) => {
  const az = Math.abs(z);
  const fall = 1 / (1 + Math.pow(az / 15, 2.4));
  let y = crest(x) * fall;
  // cristas secundárias ao norte (onde está a horda) e colinas ao sul (onde está a capital)
  y += (3.2 + 1.4 * Math.sin(x * 0.09 + 1.3)) / (1 + Math.pow((z + 48) / 16, 2));
  y += (2.0 + 1.0 * Math.sin(x * 0.07 - 0.4)) / (1 + Math.pow((z - 52) / 18, 2));
  const edge = Math.min(1, Math.max(0, (az - 2.2) / 6));
  y += (rand(`t:${Math.round(x * 2)},${Math.round(z * 2)}`) - 0.5) * 1.1 * edge;
  // o mar: a leste de SEA_X o terreno afunda (praia em rampa) para o plano do mar aparecer
  const sea = Math.min(1, Math.max(0, (x - (SEA_X - 6)) / 8));
  y -= 2.2 * sea * sea;
  return y - 0.15;
};

/** Torres de vigia ao longo da crista (x, y da base). O espaçamento real era de km — aqui, esquematizado. */
export const TOWERS = [
  { x: -40, y: crest(-40) },
  { x: -22, y: crest(-22) },
  { x: -4, y: crest(-4) },
  { x: 14, y: crest(14) },
  { x: 30, y: crest(30) },
] as const;

/** Índice da torre da sentinela (a mais alta, no centro) e posição do corte transversal (entre T1 e T0, com a
 * muralha recuando ao fundo vista de leste). */
export const SENTRY_INDEX = 2;
export const CUT_X = -31;

/** Torre da sentinela (cenas 1–2). */
export const SENTRY_TOWER: Vec3 = [-4, 16, 0];
export const SENTRY_TARGET: Vec3 = [-4, 20.2, 0];
/** Fileira de braseiros na borda sul da torre da sentinela (close da cena 2): z = 1,6, x = -5,4..-2,6. */
export const BRAZIER_Z = 1.6;
export const brazierX = (towerIndex: number, b: number) => TOWERS[towerIndex].x - 1.4 + b * 0.7;
export const FIRE_TARGET: Vec3 = [-4, 21.4, BRAZIER_Z];
/** Corte transversal da muralha (cena 6) — visto de leste, olhando para oeste ao longo do muro (a torre da
 * sentinela fica a leste do corte: as poses ficam ao sul da linha torre→corte para não ser bloqueadas). */
export const CUT_TARGET: Vec3 = [CUT_X, crest(CUT_X) + 2.2, 0];
/** Fortaleza de Shanhaiguan, no leste (x = 36..44, z = -5..5); o portão-túnel corre ao longo de z (fora = norte,
 * dentro = sul), com as portas na face sul — a que a câmera vê. */
export const GATE: Vec3 = [40, 0, 0];
export const GATE_SIZE = { x0: 36, x1: 44, z0: -5, z1: 5, height: 5.2 } as const;
export const GATE_TARGET: Vec3 = [40, 4.2, 3];
/** Trecho restaurado "Badaling" com turistas (cena 8, hoje): passeio entre as torres 3 e 4 (x 14..30). */
export const TODAY_TARGET: Vec3 = [22, 11, 0];
/** Capital (ao sul, dentro da muralha, no vale): conjunto low-poly de telhados. */
export const CAPITAL: Vec3 = [22, 0, 30];
export const CAPITAL_SIZE = { x0: 14, x1: 30, z0: 25, z1: 35 } as const;
/** Cabeça da sentinela (para rótulos). */
export const SENTRY_POINT: Vec3 = [-2.5, 22.3, 0.2];
/** Centro da horda no horizonte norte. */
export const HORDE_POINT: Vec3 = [-1, 4.2, -34];
/** Horda de cavaleiros no horizonte norte (x -4..28): visível por cima da crista baixa (x > 6) nos planos gerais altos. */
export const HORDE_Z = -30;
export const HORDE_X0 = -6;
/** O mar começa neste x (leste). */
export const SEA_X = 72;
/** Extensão do muro (termina na fortaleza). */
export const WALL_X = [-64, 36] as const;

/** Topo da torre i (plataforma). */
export const towerTop = (i: number): Vec3 => [TOWERS[i].x, TOWERS[i].y + WALL.towerHeight, 0];
