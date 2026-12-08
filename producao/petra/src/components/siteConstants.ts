// Geometria do diorama de Petra (1 u3d = 1 m). Eixos: x = leste (+) / oeste (−); z = sul (+) / norte (−); y = cima.
// Medidas reais (fontes em roteiro.md §5.1); o Siq (1,2 km) e a distância ao Mosteiro são comprimidos no diorama —
// declarado no roteiro. Tudo que é "rupestre" é relevo sobre a face de um maciço; o que é "construído" fica no vale.
import type { Vec3 } from "../utils/animation";

/** Siq: fenda ao longo do eixo x, do leste (boca externa, x = SIQ_X1) até a praça do Tesouro (x = SIQ_X0). */
export const SIQ_HALF = 6; // meia-largura no diorama (real: 3 m no ponto mais estreito)
export const SIQ_X0 = 240;
export const SIQ_X1 = 900;
export const CLIFF_H = 80; // paredes do Siq

/** Praça (Outer Siq) na saída do Siq; o Tesouro está na parede OESTE da praça, de frente para +x. */
export const PLAZA = { x0: 60, x1: 240, z0: -90, z1: 100 } as const;
export const TREASURY = { x: 60, z: -20, w: 25, h: 39, lowerH: 15.6, yaw: Math.PI / 2 } as const;

/** Corredor (Rua das Fachadas) da praça para o vale central, entre z = 60 e z = 100. */
export const CORRIDOR = { x0: -80, x1: 60, z0: 60, z1: 100 } as const;

/** Vale central: cidade construída. Rua colonnada ao longo de z = STREET_Z. */
export const CITY = { x0: -560, x1: -80, z0: 40, z1: 260 } as const;
export const STREET_Z = 150;
export const STREET_X0 = -110; // Porta do Temenos (leste)
export const STREET_X1 = -470; // fim da rua, diante do Qasr al-Bint
export const TEMENOS_X = -110;
export const QASR: Vec3 = [-495, 0, 190];
export const QASR_H = 23;
export const TWL: Vec3 = [-470, 0, 108]; // Templo dos Leões Alados (norte da rua, em frente ao Qasr)
export const GREAT_TEMPLE: Vec3 = [-330, 0, 232]; // sul da rua
export const THEATRE: Vec3 = [-200, 0, 262]; // orquestra na borda sul da rua; a cavea sobe para sul, na encosta
/** Túmulos antigos cortados pelo teatro: fachadas rupestres na parede do fundo da reentrância (deslocamentos em x). */
export const TOMB_CUT = [-16, 0, 16] as const;
export const THEATRE_ROWS = 45;

/** Parede norte do vale: Túmulos Reais (de frente para +z). Ordem leste → oeste. */
export const ROYAL_Z = 40;
export const ROYAL: { name: string; x: number; w: number; h: number; cols: number }[] = [
  { name: "Urna", x: -150, w: 26, h: 16, cols: 4 },
  { name: "Seda", x: -190, w: 12, h: 14, cols: 2 },
  { name: "Coríntio", x: -235, w: 24, h: 26, cols: 4 },
  { name: "Palácio", x: -290, w: 30, h: 28, cols: 4 },
];

/** Mosteiro (Ad-Deir) na face LESTE do maciço oeste, no alto (y = 60), de frente para +x; escadaria sobe do vale. */
export const MONASTERY = { x: -560, y: 60, z: -60, w: 48, h: 47, lowerH: 19, yaw: Math.PI / 2 } as const;
export const MONASTERY_STEPS: [Vec3, Vec3] = [[-505, 0, 30], [-545, 60, -5]];

/** Boca do Siq: represa Bab as-Siq e túnel de desvio Al-Mudhlim (para a garganta lateral de Wadi Mudhlim). */
export const DAM = { x: 905, h: 13, len: 14, t: 4 } as const;
export const TUNNEL: [Vec3, Vec3] = [[905, 3, -7], [855, 1, -96]];
export const MUDHLIM = { x0: 840, x1: 870, z0: -170, z1: -20 } as const;
export const WADI = { x0: 909, x1: 1000, half: 6 } as const; // wadi a leste da represa (onde a enchente represa)

/** Rota da caravana (leste → portão da represa), no leito do wadi. */
export const ROUTE: Vec3[] = [[1380, 0, 1], [1180, 0, -2], [1060, 0, 3], [1015, 0, 0]];
export const GATE_X = 1012; // portão do pedágio na entrada do wadi aberto, logo a leste da boca do Siq

/** Wadi Musa (cidade de hoje) no platô leste. */
export const WADI_MUSA = { x0: 1010, x1: 1320, z0: -170, z1: 170, y: 24 } as const;
export const VISITOR_CENTER: Vec3 = [1000, 0, 40];

/** Trincheira de escavação (hoje) na praça do Tesouro: centro, comprimento (x), largura (z) e profundidade (m). */
export const TRENCH: Vec3 = [170, 0, 70];
export const TRENCH_LEN = 26;
export const TRENCH_WID = 7;
export const TRENCH_DEPTH = 2.6;

/** Ponto da rota (polilinha) em s ∈ [0, 1] por comprimento de arco. */
export const routePoint = (s: number): Vec3 => {
  const segs: number[] = [0];
  for (let i = 1; i < ROUTE.length; i++) segs.push(segs[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][2] - ROUTE[i - 1][2]));
  const total = segs[segs.length - 1];
  const d = Math.max(0, Math.min(1, s)) * total;
  for (let i = 1; i < ROUTE.length; i++) {
    if (d <= segs[i]) {
      const t = (d - segs[i - 1]) / (segs[i] - segs[i - 1]);
      return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * t, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * t, ROUTE[i - 1][2] + (ROUTE[i][2] - ROUTE[i - 1][2]) * t];
    }
  }
  return ROUTE[ROUTE.length - 1];
};

/** Maciços de rocha (planta x/z, altura, camadas de cor): o Siq, a praça e o vale são os vazios entre eles. */
export type Massif = { poly: [number, number][]; h: number; layers: number; tint: number };

export const MASSIFS: Massif[] = [
  // M1a — parede NORTE do Siq (80 m), com a garganta de Wadi Mudhlim aberta para o norte
  { poly: [[1000, -6], [1000, -450], [870, -450], [870, -20], [840, -20], [840, -450], [240, -450], [240, -6]], h: CLIFF_H, layers: 8, tint: 0 },
  // M1b — norte da praça, parede do Tesouro (x = 60), norte do corredor, parede dos Túmulos Reais (z = 40)
  // o entalhe x −560…−380 / z −130…40 é o pátio do Mosteiro (aberto para a cidade pelo sul; o Ad-Deir fica na face leste do maciço oeste)
  { poly: [[240.5, -90], [60, -90], [60, 60], [-80, 60], [-80, 40], [-380, 40], [-380, -130], [-560.5, -130], [-560.5, -450], [240.5, -450]], h: 70, layers: 7, tint: 1 },
  // M2 — parede SUL do Siq, sul da praça, sul do corredor, parede sul do vale (com a reentrância onde o teatro é cortado)
  { poly: [[1000, 6], [1000, 450], [-560.5, 450], [-560.5, 260], [-262, 260], [-262, 326], [-138, 326], [-138, 260], [-80, 260], [-80, 100], [240, 100], [240, 6]], h: 70, layers: 7, tint: 0 },
  // M3 — maciço oeste (face leste recebe o Mosteiro, no alto)
  { poly: [[-560, -450], [-900, -450], [-900, 450], [-560, 450]], h: 100, layers: 10, tint: 1 },
  // M5 — platô leste, de cada lado do wadi (onde hoje fica Wadi Musa)
  { poly: [[1000.5, 40], [1400, 40], [1400, 450], [1000.5, 450]], h: 24, layers: 3, tint: 0 },
  { poly: [[1000.5, -450], [1400, -450], [1400, -40], [1000.5, -40]], h: 24, layers: 3, tint: 1 },
];

