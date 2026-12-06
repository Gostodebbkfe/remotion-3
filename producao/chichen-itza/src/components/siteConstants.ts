// Constantes geométricas de Chichén Itzá no diorama (escala declarada: 1 u3d = 1 m).
// Valores reais (Wikipedia / INAH / UNESCO): El Castillo 24 m até a plataforma + 6 m de templo = 30 m; base 55,3 m;
// 9 terraços, 4 escadas de 91 degraus; cabeças de serpente no pé da escada norte. Cenote sagrado: ~60 m de diâmetro,
// água ~20 m abaixo da borda, a 300 m ao norte (distância real: 1 u3d = 1 m).
// Mundo: centro da base na origem; NORTE = −z (escada norte, cenote, sacbe); pedreira a LESTE (+x); cidade ao SUL (+z).

export const U = 1; // metros por unidade 3D
export const M = (meters: number) => meters / U;

/** Meia-largura da base (55,3 m / 2) e alturas. */
export const PYRAMID_HALF = M(27.65);
export const TIERS = 9;
export const PLATFORM_Y = M(24);
export const TEMPLE_Y = M(30);
/** Pontos de referência (câmeras, rótulos 2D, sondas). */
export const PYRAMID_TARGET: [number, number, number] = [0, 12, 0];
export const PYRAMID_TOP: [number, number, number] = [0, TEMPLE_Y, 0];
/** Pé da escada norte, entre as cabeças de serpente. */
export const NORTH_STAIRS: [number, number, number] = [0, 2.5, -29];
/** Cenote sagrado, à distância real do sacbe (300 m ao norte). */
export const CENOTE_CENTER: [number, number, number] = [0, 0, -300];
/** Alvo da câmera dentro do poço (olhando a água). */
export const CENOTE_INNER: [number, number, number] = [0, -14.5, -300];
export const CENOTE_R = 30;
export const CENOTE_WATER_Y = -20;
/** Pedreira de sascab a leste da praça (cena 3). */
export const QUARRY_TARGET: [number, number, number] = [72, 2, 14.5];
/** Sacbe (caminho branco elevado) da pirâmide ao cenote; cidade de palha ao sul. */
export const SACBE_Z0 = -29;
export const SACBE_Z1 = -270;
export const CITY_Z = 62;
/** Progresso da construção (trilha pyramid.build): altura já erguida, dos terraços ao templo. */
export const buildHeight = (build: number) => Math.min(1, Math.max(0, build)) * TEMPLE_Y;
