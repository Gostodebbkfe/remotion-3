// Constantes geométricas da Torre Eiffel no diorama (escala declarada: 1 u3d = 2,5 m).
// Valores reais (site oficial / Wikipedia): base 125 m em quadrado, 300 m em 1889 (312 m com a bandeira),
// 1º andar 57 m, 2º andar 115 m, topo 276 m; antena atual 330 m. Câmeras e rótulos 2D apontam para estes pontos.
// Mundo: centro da base na origem; Sena ao NORTE (−z), Trocadéro além do rio, Champ de Mars ao SUL (+z).

export const U = 2.5; // metros por unidade 3D
export const M = (meters: number) => meters / U;

/** Altura da estrutura de ferro em 1889 (300 m). */
export const TOWER_HEIGHT_U = M(300);
/** Meia-largura da base (125 m / 2) — borda externa das pernas em ±25. */
export const TOWER_HALF_BASE_U = M(62.5);
/** Altura dos pavimentos (do solo). */
export const LEVEL1_Y = M(57);
export const LEVEL2_Y = M(115);
export const TOP_Y = M(276);
/** Ponta da bandeira em 1889 (312 m) e topo da antena hoje (330 m). */
export const FLAG_Y = M(312);
export const ANTENNA_Y = M(330);
/** Topo dos pilares de alvenaria (7,5 m) — o ferro começa aqui. */
export const PIER_TOP = 3;
/** Centro das pernas na base (50 m do eixo) e meia-largura da perna na base (12,5 m). */
export const LEG_C0 = 20;
export const LEG_H0 = 5;
/** Meia-largura dos pilares de alvenaria (13,75 m). */
export const PIER_HALF = 5.5;

const K_W = Math.log(TOWER_HALF_BASE_U / 14) / (LEVEL1_Y - PIER_TOP); // 25 → 14 no 1º andar
const K_H = Math.log(LEG_H0 / 3) / (LEVEL1_Y - PIER_TOP); // 5 → 3 no 1º andar

/** Meia-largura EXTERNA da silhueta da torre na altura y (curva exponencial de Eiffel; fuste quase vertical no topo). */
export const halfWidth = (y: number) => {
  const e = TOWER_HALF_BASE_U * Math.exp(-K_W * (y - PIER_TOP));
  return y > LEVEL2_Y ? Math.max(e, 1.6 + 0.012 * (y - LEVEL2_Y)) : e;
};
/** Meia-largura da seção de cada perna na altura y. */
export const legHalf = (y: number) => LEG_H0 * Math.exp(-K_H * (y - PIER_TOP));
/** Distância do eixo ao centro de cada perna na altura y. */
export const legCenter = (y: number) => halfWidth(y) - legHalf(y);
/** Os 4 pilares (x, z) — NO = (−20, −20) é o do lado do Sena que recebe o corte das cápsulas (cena 4). */
export const PIERS: [number, number][] = [[-LEG_C0, -LEG_C0], [LEG_C0, -LEG_C0], [LEG_C0, LEG_C0], [-LEG_C0, LEG_C0]];

/** Pontos de referência do mundo (para câmeras, rótulos e sondas). */
export const TOWER_TARGET: [number, number, number] = [0, LEVEL1_Y * 0.5, 0];
export const TOWER_MID: [number, number, number] = [0, LEVEL2_Y, 0];
export const TOWER_TOP: [number, number, number] = [0, TOP_Y, 0];
/** Pátio de montagem a sul da torre (peças pré-fabricadas, desenhos) — cena 5. */
export const YARD_TARGET: [number, number, number] = [-6, 3, 72];
/** Turma de rebites na borda leste do 1º andar — cena 6. */
export const RIVET_TARGET: [number, number, number] = [14.6, LEVEL1_Y + 0.8, 3.6];
/** Sena (faixa norte), Trocadéro (colinas além do rio), Champ de Mars (lawn sul), École Militaire (sul, longe). */
export const SEINE_Z = -66;
export const SEINE_HALF = 8;
export const TROCADERO_Z = -118;
export const CHAMP_Z = 90;
export const ÉCOLE_Z = 200;
/** Corte do solo da cena 4 (cápsula de ar comprimido sob o pilar NO): região escavada e profundidade. */
export const CUT = { x0: -48, x1: -2, z0: -56, z1: -13, floorY: -6.5, depth: 5 };
/** Progresso da construção (trilha tower.build): ≤ 0,04 = pilares de alvenaria; 0,08–1 = ferro de 0 m ao topo. */
export const BUILD_PIERS = 0.04;
export const BUILD_IRON0 = 0.08;
/** Altura do ferro já montado (y absoluto) para um valor de tower.build. */
export const ironHeight = (build: number) => {
  const k = Math.min(1, Math.max(0, (build - BUILD_IRON0) / (1 - BUILD_IRON0)));
  return PIER_TOP + k * (FLAG_Y - PIER_TOP);
};
