// Constantes geométricas da oficina (cenas 2 e 4), sem imports — usadas por Studio.tsx, HeadPieces.tsx,
// pelas camadas 2D das cenas e por data/scenes.ts (poses de câmera). Evita import circular.
// 1 u3d = 3,75 m: o modelo de gesso de 4 m tem 1,07 u3d; a oficina fica no céu, acima do diorama (y = 70).
export const STUDIO_Y = 70;
export const MODEL_SCALE = 4 / 30;
export const MODEL_H = 8.0 * MODEL_SCALE;
export const BENCH_H = 0.24;
/** Pés do modelo de 4 m (sobre o banco). */
export const MODEL_BASE: [number, number, number] = [0, STUDIO_Y + BENCH_H, 0];
export const MODEL_TARGET: [number, number, number] = [0, STUDIO_Y + BENCH_H + MODEL_H * 0.5, 0];
/** Alvo do plano médio dos arames: o peito do modelo (cabeça + tronco inteiros na tela, braços saem de lado). */
export const WIRES_TARGET: [number, number, number] = [0, STUDIO_Y + BENCH_H + MODEL_H * 0.8, 0];
/** Ponto de um arame no tronco (à esquerda, de onde o rótulo ARAMES sai). */
export const WIRE_POINT: [number, number, number] = [-0.15, STUDIO_Y + BENCH_H + 3.4 * MODEL_SCALE, 0.12];
/** Folha quadriculada pregada na parede do fundo, ATRÁS do modelo (desenho da estátua em 100 quadrados). */
export const WALL_Z = -1.34;
export const GRID_POINT: [number, number, number] = [-0.35, STUDIO_Y + 1.05, WALL_Z];
export const GRID_SIZE: [number, number] = [1.3, 1.9];
/** Ponto do rótulo QUADRICULADO: a cabeça do Cristo desenhado na folha (pés a 0,45 u3d da base, 0,95 u3d de altura). */
export const PAPER_POINT: [number, number, number] = [GRID_POINT[0] - 0.1, GRID_POINT[1] - GRID_SIZE[1] / 2 + 0.45 + 7.5 * (0.95 / 8), WALL_Z];
/** Tanque de argamassa (0,8 × 0,6, altura 0,5) e banco do negativo (cena 4). */
export const VAT_POS: [number, number, number] = [1.05, STUDIO_Y, -0.55];
export const BENCH2: [number, number, number] = [1.85, STUDIO_Y + BENCH_H, -0.35];
/** Alvo do plano do tanque: meio entre tanque e banco. */
export const VAT_TARGET: [number, number, number] = [(VAT_POS[0] + BENCH2[0]) / 2, STUDIO_Y + 0.5, -0.45];
