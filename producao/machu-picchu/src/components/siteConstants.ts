// Geometria do diorama do Taj Mahal (1 u3d = 1 m). Eixos: x = leste (+) / oeste (−); z = sul (+) / norte (−); y = cima.
// Medidas reais (fontes em roteiro.md §5.1): pedestal de mármore 95 m de lado e 7 m de altura; túmulo 57 m de lado com os
// cantos chanfrados; domo externo 44 m / interno 24 m de altura; 73 m até o pináculo; minaretes de 40 m nos cantos do pedestal;
// charbagh de 300 m de lado; mesquita (oeste) e jawab (leste) ladeando o pedestal; portão ao sul. A pedreira de Makrana
// (400 km) e a rota dos elefantes são ESQUEMÁTICAS (declaradas no roteiro): aparecem a oeste, dentro do diorama.
import type { Vec3 } from "../utils/animation";

/** Rio Yamuna, correndo de leste a oeste ao norte do conjunto; superfície da água em y = 0. */
export const RIVER = { z0: -270, z1: -140, y: 0 } as const;
/** Margem natural (plano de Agra) em y = 1; o terraço de arenito sobe até TERRACE.top. */
export const GROUND_Y = 1;
/** Terraço de arenito vermelho que contém o conjunto todo (jardim + pedestal), com muros de contenção. */
export const TERRACE = { x0: -150, x1: 150, z0: -140, z1: 310, top: 4 } as const;
/** Pedestal de mármore: 95 m de lado, 7 m de altura, sobre o terraço; o túmulo fica no centro dele. */
export const PLINTH = { half: 47.5, z: -60, top: 11 } as const;
/** Túmulo: planta quadrada de 57 m com cantos chanfrados; a cobertura (linha do telhado) em TOMB.roof. */
export const TOMB = { x: 0, z: -60, half: 28.5, chamfer: 7, roof: 40 } as const;
/** Domo: tambor até drumTop, casca externa (bulbo) até crown, pináculo até finialTop; casca interna até innerCrown. */
export const DOME = { drumTop: 47, crown: 65, finialTop: 77, innerCrown: 35, radius: 14, innerRadius: 8.8 } as const;
/** Chhatris (quiosques abobadados) nos quatro cantos do telhado. */
export const CHHATRIS: [number, number][] = [[-21, -81], [21, -81], [-21, -39], [21, -39]];
/** Minaretes nos cantos do pedestal; altura MINARET_H acima do pedestal (topo em PLINTH.top + MINARET_H). */
export const MINARETS: [number, number][] = [[-40, -100], [40, -100], [-40, -20], [40, -20]];
export const MINARET_H = 40;
/** Charbagh (jardim de quatro quadrantes) ao sul do pedestal; espelho d'água no eixo e canal transversal em CROSS_Z. */
export const GARDEN = { x0: -150, x1: 150, z0: 10, z1: 300 } as const;
export const TANK = { halfW: 7, z0: 20, z1: 300 } as const;
export const CROSS_Z = 160;
/** Portão (Darwaza) ao sul, fechando o eixo; mesquita a oeste e jawab a leste do pedestal. */
export const GATEWAY = { x: 0, z: 310, w: 30, d: 18, h: 22 } as const;
export const MOSQUE = { x: -95, z: -60, w: 46, d: 24, h: 18 } as const;
export const JAWAB = { x: 95, z: -60, w: 46, d: 24, h: 18 } as const;
/** Poços de fundação: grade de 7 × 5 sob o pedestal, da margem (GROUND_Y) até a camada firme (WELL_BOTTOM). */
export const WELLS = { nx: 7, nz: 5, dx: 12, dz: 18, r: 3, bottom: -8 } as const;
/** Bloco de solo da margem mostrado em corte na cena 3 (a face norte fica logo à frente da primeira fileira de poços). */
export const SOIL = { x0: -150, x1: 150, z0: -104, z1: 10, bottom: -8 } as const;
/** Pedreira de Makrana (esquemática) e a rota dos elefantes até a obra. */
export const QUARRY: Vec3 = [-240, GROUND_Y, 40];
/** Shah Jahan em pessoa (cena 2): parado na margem, ao norte do futuro pedestal, apontando para o terreno da obra. */
export const SHAH: Vec3 = [0, GROUND_Y, -128];
/** Terraço de arenito construído em faixas (norte → sul), cada faixa em 10 blocos; `terraceLift` dá a altura já erguida
 *  (0–1) do ponto z do terraço para a trilha terrace.build (0–1). */
export const TERRACE_STRIPS = 8;
export const terraceLift = (t: number, z: number): number => {
  const j = Math.max(0, Math.min(TERRACE_STRIPS - 1, Math.floor(((z - TERRACE.z0) / (TERRACE.z1 - TERRACE.z0)) * TERRACE_STRIPS)));
  const delay = (j / TERRACE_STRIPS) * 0.75;
  return Math.max(0, Math.min(1, (t - delay) / 0.25));
};
export const ROUTE: Vec3[] = [[-240, GROUND_Y, 40], [-170, GROUND_Y, 40], [-110, GROUND_Y, -10], [-60, GROUND_Y, -20]];
/** Cidade de Agra (ao sul do portão) e o forte de Agra (a leste, na mesma margem). */
export const AGRA = { x0: -480, x1: 480, z0: 330, z1: 600 } as const;
export const FORT = { x0: 540, x1: 700, z0: -130, z1: -10, h: 20 } as const;
/** Rampa de terra (esquemática) encostada na face sul do túmulo: do terraço (z = RAMP.z0, y = TERRACE.top) até a linha do telhado (z = RAMP.z1, y = TOMB.roof). */
export const RAMP = { z0: 30, z1: -31, w: 14 } as const;

/** Ponto da rota (polilinha) em s ∈ [0, 1] por comprimento de arco. */
export const routePoint = (s: number): Vec3 => {
  const segs: number[] = [0];
  for (let i = 1; i < ROUTE.length; i++) segs.push(segs[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][2] - ROUTE[i - 1][2]));
  const total = segs[segs.length - 1];
  const d = Math.max(0, Math.min(1, s)) * total;
  for (let i = 1; i < ROUTE.length; i++) {
    if (d <= segs[i]) {
      const t = (d - segs[i - 1]) / (segs[i] - segs[i - 1]);
      return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * t, ROUTE[i - 1][1], ROUTE[i - 1][2] + (ROUTE[i][2] - ROUTE[i - 1][2]) * t];
    }
  }
  return ROUTE[ROUTE.length - 1];
};
