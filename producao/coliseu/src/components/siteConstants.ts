// Geometria do diorama do Coliseu (1 u3d = 1 m). Medidas reais: elipse externa 189 × 156 m, muro externo de 48 m,
// arena 87 × 55 m (fontes em roteiro.md §5.1). O eixo MAIOR fica no eixo x; sul = +z, norte = −z (como nos vídeos anteriores).
// O anel externo que desabou em 1349 é o da face SUL (z > 0); o norte (z < 0) é o que ainda está de pé.

export const COLOSSEUM_A = 94.5; // semieixo maior externo (m)
export const COLOSSEUM_B = 78; // semieixo menor externo (m)
export const COLOSSEUM_H = 48; // altura do muro externo (ático incluído)
export const ARENA_A = 43.5; // arena: 87 × 55 m
export const ARENA_B = 27.5;
export const PODIUM_Y = 5; // muro da arena (podium) — 5 m
export const LEVEL_Y = [0, 10.5, 22.25, 33.85, COLOSSEUM_H] as const; // 3 arcadas + ático
export const INNER_A = 72; // anel interno (segunda fachada, a que hoje aparece no lado sul)
export const INNER_B = 55.5;
export const BAYS = 80; // 80 arcos por andar (76 numerados + 4 portas principais)
export const BAY_ANGLE = (Math.PI * 2) / BAYS;
export const FOUNDATION_DEPTH = 12; // anel de concreto: 12 m de profundidade
export const FOUNDATION_WIDTH = 31; // ...e 31 m de largura
export const FOUNDATION_A = COLOSSEUM_A - 2; // borda externa do anel (quase sob o muro externo)
export const FOUNDATION_B = COLOSSEUM_B - 2;
export const HYPOGEUM_Y = -7; // hipogeu: 2 andares de 3,5 m
export const MASTS = 240; // mastros do velário (3 por vão)
export const MAST_H = 6;
export const QUARRY = [330, 0, -110] as const; // jazida de travertino (Tívoli, a leste/nordeste): morro de travertino em terraços
export const QUARRY_FOOT = [296, 0, -102] as const; // pé da rampa da jazida: onde a Via Tiburtina do diorama termina
export const QUARRY_LEVELS = [3.5, 7, 10] as const; // alturas dos três bancos de corte (m)
export const PALACES = [120, 0, 120] as const; // palácios de Roma que recebem a pedra (cena 7; a sudeste, no enquadramento da câmera)
export const LAKE_A = 110; // lago artificial de Nero (bacia)
export const LAKE_B = 85;
export const LAKE_Y = -2.2; // nível da água antes da drenagem

/** Ponto da elipse de semieixos (a, b) no parâmetro θ (θ = 0 no extremo leste, cresce para o sul/+z). */
export const ell = (a: number, b: number, t: number, y = 0): [number, number, number] => [a * Math.cos(t), y, b * Math.sin(t)];
/** Normal externa (horizontal, unitária) da elipse em θ. */
export const ellNormal = (a: number, b: number, t: number): [number, number, number] => {
  const nx = Math.cos(t) / a;
  const nz = Math.sin(t) / b;
  const l = Math.hypot(nx, nz);
  return [nx / l, 0, nz / l];
};
/** Ângulo (yaw) da normal externa, para orientar um objeto "de frente" para fora. */
export const ellYaw = (a: number, b: number, t: number) => Math.atan2(...(() => { const n = ellNormal(a, b, t); return [n[0], n[2]] as const; })());
/** true se o vão de índice i fica na metade SUL (z > 0) — a que perdeu o anel externo em 1349. */
export const bayIsSouth = (i: number) => Math.sin((i + 0.5) * BAY_ANGLE) > 0;
